// Hero: the slogan lights word by word (her timings), the stack leans to the cursor / phone tilt,
// letters near the pointer rise toward you, the O of WORLD is a window into the five worlds,
// and scrolling dives through that O into the first world.
import { S, onFrame, onMeasure, clamp, lerp, smooth, easeInOut, reduce, finePointer } from './core';
import TYPE from '../content/type.json';

const O = TYPE.O; // em metrics of the Fahkwang O: inner counter bbox (y up from baseline)
const OCX = (O.inner[0] + O.inner[2]) / 2, OCY = (O.inner[1] + O.inner[3]) / 2;
const ORX = (O.inner[2] - O.inner[0]) / 2 + 0.012, ORY = (O.inner[3] - O.inner[1]) / 2 + 0.012;

type L = { el: HTMLElement; cx: number; cy: number; z: number; vz: number; rx: number; vrx: number; ry: number; vry: number; o: boolean };

export function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return { progress: () => 1 };
  const sheet = hero.querySelector<HTMLElement>('[data-sheet]')!;
  const inner = hero.querySelector<HTMLElement>('[data-hero-inner]')!;
  const slogan = hero.querySelector<HTMLElement>('[data-slogan]')!;
  const mark = hero.querySelector<HTMLElement>('[data-mark]')!;
  const badge = hero.querySelector<HTMLElement>('[data-badge]')!;
  const world = hero.closest('[data-world]') as HTMLElement;
  const frame = world.querySelector<HTMLElement>('[data-frame]')!;
  const framePics = [...frame.querySelectorAll<HTMLElement>('.pic')];
  const cars = [...frame.querySelectorAll<HTMLElement>('.pic.car')];
  const letters: L[] = [...slogan.querySelectorAll<HTMLElement>('[data-ch]')].map((el) => ({
    el, cx: 0, cy: 0, z: 0, vz: 0, rx: 0, vrx: 0, ry: 0, vry: 0, o: el.classList.contains('ch--o'),
  }));
  const oL = letters.find((l) => l.o)!;

  let heroTop = 0, heroH = 0, fs = 80, baseFromTop = 0; // baseline offset inside the O box (px)
  let oBox = { x: 0, y: 0, w: 0, h: 0 }; // untransformed O box in viewport px at scroll 0
  let tiltX = 0, tiltY = 0, vtx = 0, vty = 0;
  let p = 0, done = false;

  const stageEl = hero.querySelector<HTMLElement>('.hero__stage')!;
  const portrait = matchMedia('(max-width: 767px), (max-aspect-ratio: 11/10)');
  // layout position (ignores transforms) of an element inside the hero stage
  const lay = (el: HTMLElement) => {
    let x = 0, y = 0, n: HTMLElement | null = el;
    while (n && n !== stageEl) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  onMeasure(() => {
    heroTop = hero.getBoundingClientRect().top + S.y;
    heroH = hero.offsetHeight;
    fs = parseFloat(getComputedStyle(slogan).fontSize);
    const lh = parseFloat(getComputedStyle(slogan).lineHeight) || fs * 0.94;
    const c = document.createElement('canvas').getContext('2d')!;
    c.font = `400 ${fs}px Fahkwang`;
    const m = c.measureText('O');
    const asc = m.fontBoundingBoxAscent || fs * 1.008, desc = m.fontBoundingBoxDescent || fs * 0.292;
    baseFromTop = (lh - (asc + desc)) / 2 + asc;
    letters.forEach((l) => { const r = lay(l.el); l.cx = r.x + r.w / 2; l.cy = r.y + r.h / 2; });
    oBox = lay(oL.el);
    const sl = lay(slogan);
    // portrait screens: the badge sits midway between the slogan's last baseline and the wordmark
    if (portrait.matches) {
      const base = oBox.y + baseFromTop, mk = lay(mark).y;
      badge.style.top = ((base + mk) / 2 - badge.offsetHeight / 2).toFixed(1) + 'px';
      badge.style.bottom = 'auto';
    } else { badge.style.top = ''; badge.style.bottom = ''; }
    slogan.style.transformOrigin = `${(oBox.x + OCX * fs - sl.x).toFixed(1)}px ${(oBox.y + baseFromTop - OCY * fs - sl.y).toFixed(1)}px`;
  });

  // phone tilt, in screen axes whichever way the phone is turned, around the angle it is held at
  // (iOS asks on a tap while the hero is on screen, and asks again until it gets an answer)
  let n0x: number | null = null, n0y = 0;
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null) return;
    const ang = ((screen.orientation?.angle ?? (window as any).orientation ?? 0) + 360) % 360;
    let x: number, yv: number;
    if (ang === 90) { x = e.beta; yv = -e.gamma; }
    else if (ang === 270) { x = -e.beta; yv = e.gamma; }
    else if (ang === 180) { x = -e.gamma; yv = -e.beta; }
    else { x = e.gamma; yv = e.beta; }
    if (n0x === null) { n0x = x; n0y = clamp(yv, 20, 70); }
    // the rest position follows slowly, so a phone held flat or lying down still has room to lean
    n0x += (x - n0x) * 0.0025; n0y += (clamp(yv, 10, 80) - n0y) * 0.0025;
    S.hasTilt = true;
    S.tiltX = clamp((x - n0x) / 24, -1, 1);
    S.tiltY = clamp((yv - n0y) / 24, -1, 1);
  };
  addEventListener('orientationchange', () => { n0x = null; });
  const DOE = (window as any).DeviceOrientationEvent;
  if (!reduce && DOE) {
    if (typeof DOE.requestPermission === 'function') {
      let asking = false;
      const ask = () => {
        if (asking || p >= 1) return;
        asking = true;
        DOE.requestPermission().then((s: string) => {
          removeEventListener('touchend', ask);
          if (s === 'granted') addEventListener('deviceorientation', onOrient);
        }).catch(() => {}).finally(() => { asking = false; });
      };
      addEventListener('touchend', ask, { passive: true });
    } else addEventListener('deviceorientation', onOrient, { passive: true });
  }
  // touch drag also moves the light
  let touchT = 0;
  hero.addEventListener('touchmove', (e) => { const t = e.touches[0]; S.px = t.clientX; S.py = t.clientY; touchT = performance.now(); }, { passive: true });

  // the O window: cycle through the five worlds
  let carI = -1, carT = 0;
  const cycle = () => {
    if (p > 0.004) return;
    cars.forEach((c) => c.classList.remove('on'));
    carI = (Math.max(carI, -1) + 1) % (cars.length + 1); // -2 (cleared after the dive) restarts at the first world
    cars[carI]?.classList.add('on');
  };

  if (reduce) {
    // static: the O shows the first world as a small still window, no dive, no tilt
    hero.classList.add('still');
    return { progress: () => 1 };
  }
  const t0 = performance.now();
  // once the words have landed, drop the finished CSS animation so nothing stays on its own layer
  const lastWord = slogan.querySelectorAll('.sw__lit')[4];
  lastWord?.addEventListener('animationend', () => slogan.classList.add('lit'), { once: true });

  function hole(cx: number, cy: number, rx: number, ry: number) {
    const w = S.vw, h = S.lvh + 2;
    sheet.style.clipPath = `path(evenodd, "M0 0H${w}V${h}H0Z M${(cx - rx).toFixed(1)} ${cy.toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(2 * rx).toFixed(1)} 0a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(-2 * rx).toFixed(1)} 0Z")`;
  }

  // frame the world image so that what shows in the hole is the middle of the photo
  function place(e: number, _g: number, k: number, cx?: number, cy?: number) {
    const fw = frame.clientWidth, fh = frame.clientHeight;
    const ox = cx ?? fw / 2, oy = cy ?? fh / 2;
    const tx = lerp(ox, fw / 2, e) - k * fw / 2, ty = lerp(oy, fh / 2, e) - k * fh / 2;
    const tr = k > 0.9995 ? '' : `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${k.toFixed(5)})`;
    for (const pic of framePics) { pic.style.transformOrigin = '0 0'; pic.style.transform = tr; }
  }

  onFrame(() => {
    const y = S.y - heroTop;
    p = clamp(y / Math.max(1, heroH - S.lvh));
    const active = y < heroH && !(done && p >= 1);
    if (p >= 1) {
      if (!done) { done = true; cars.forEach((c) => c.classList.remove('on')); carI = -2; sheet.style.visibility = 'hidden'; inner.style.opacity = '0'; inner.style.pointerEvents = 'none'; mark.style.visibility = 'hidden'; badge.style.visibility = 'hidden'; place(1, 1, 1); world.classList.add('dove'); }
      return;
    }
    if (done) { done = false; sheet.style.visibility = ''; inner.style.opacity = ''; inner.style.pointerEvents = ''; mark.style.visibility = ''; badge.style.visibility = ''; world.classList.remove('dove'); }
    if (!active) return;

    // carousel in the O
    if (S.t - carT > 1500) { carT = S.t; cycle(); }
    if (p > 0.004 && carI !== -2) { cars.forEach((c) => c.classList.remove('on')); carI = -2; }
    if (p <= 0.004 && carI === -2) carI = -1;

    // pointer / tilt target
    const now = performance.now();
    let tx: number, ty: number, lx: number, ly: number;
    const pointerFresh = (finePointer && now - S.pmove < 4000) || now - touchT < 1500;
    if (S.hasTilt) { tx = S.tiltX; ty = S.tiltY; lx = S.vw * (0.5 + S.tiltX * 0.45); ly = S.vh * (0.5 + S.tiltY * 0.4); }
    else if (pointerFresh) { tx = (S.px / S.vw) * 2 - 1; ty = (S.py / S.vh) * 2 - 1; lx = S.px; ly = S.py; }
    else { // idle: a slow wandering light so the type breathes on its own
      const a = now / 4200;
      tx = Math.sin(a) * 0.5; ty = Math.sin(a * 1.37 + 1) * 0.4;
      lx = S.vw * (0.5 + Math.sin(a * 0.9) * 0.32); ly = S.vh * (0.48 + Math.sin(a * 1.21 + 2) * 0.22);
    }
    // springs
    vtx += (tx - tiltX) * 0.035; vtx *= 0.82; tiltX += vtx;
    vty += (ty - tiltY) * 0.035; vty *= 0.82; tiltY += vty;

    const e = easeInOut(p);
    const diving = p > 0.002;
    if (diving !== hero.classList.contains('diving')) hero.classList.toggle('diving', diving);
    // dive: everything scales around the O counter
    const r0 = ORY * fs;
    const R = Math.hypot(S.vw, S.lvh) * 1.05;
    const g = Math.pow(R / r0, e); // growth of the hole and of the O
    const calm = 1 - smooth(0, 0.25, p);
    slogan.style.transform = diving ? `scale(${g.toFixed(4)})` : `rotateX(${(-tiltY * 7).toFixed(3)}deg) rotateY(${(tiltX * 9).toFixed(3)}deg)`;

    // letters near the light rise toward you
    const R2 = fs * 1.25;
    for (const l of letters) {
      const dx = lx - l.cx, dy = ly - l.cy;
      const w = Math.exp(-(dx * dx + dy * dy) / (R2 * R2)) * calm;
      const tz = w * fs * 0.85, trx = (-dy / R2) * w * 22, try_ = (dx / R2) * w * 22;
      l.vz += (tz - l.z) * 0.09; l.vz *= 0.78; l.z += l.vz;
      l.vrx += (trx - l.rx) * 0.09; l.vrx *= 0.78; l.rx += l.vrx;
      l.vry += (try_ - l.ry) * 0.09; l.vry *= 0.78; l.ry += l.vry;
      const fade = l.o ? 1 - smooth(0.78, 0.98, p) : 1 - smooth(0.1, 0.42, p);
      l.el.style.transform = diving || Math.abs(l.z) + Math.abs(l.rx) + Math.abs(l.ry) < 0.01 ? '' : `translate3d(0,0,${l.z.toFixed(2)}px) rotateX(${l.rx.toFixed(2)}deg) rotateY(${l.ry.toFixed(2)}deg)`;
      l.el.style.opacity = fade < 1 ? fade.toFixed(3) : '';
    }
    // where the O counter is now
    const or = oL.el.getBoundingClientRect();
    const sr = stageEl.getBoundingClientRect();
    const sc = or.width / Math.max(1, oBox.w);
    const ocx = or.left - sr.left + OCX * fs * sc;
    const ocy = or.top - sr.top + (baseFromTop - OCY * fs) * sc;
    const open = easeInOut(clamp((now - t0 - 1250) / 1100)); // the window opens once the words have landed
    const rx = ORX * fs * sc * open, ry = ORY * fs * sc * open;
    hole(ocx, ocy, Math.max(rx, 0.01), Math.max(ry, 0.01));
    slogan.style.setProperty('--gh', String(1 - smooth(0.08, 0.4, p)));

    // the photo: from "seen through the O" to full frame
    const fw = frame.clientWidth, fh = frame.clientHeight;
    const k0 = Math.max((2 * ORX * fs * sc) / fw, (2 * ORY * fs * sc) / fh) * 1.08;
    const k = Math.min(1, k0 * Math.pow(1 / k0, e) * (1 + 0.0 * e));
    place(e, g, k, ocx, ocy);

    mark.style.transform = e > 0 ? `translate3d(0, ${(e * 60).toFixed(2)}%, 0)` : '';
    mark.style.opacity = e > 0 ? String(1 - smooth(0, 0.35, p)) : '';
    badge.style.opacity = p > 0 ? String(1 - smooth(0, 0.2, p)) : '';
  });

  return { progress: () => p };
}
