// The five worlds. Each has a sticky stage with one frame; scrolling through its story moves the frame
// between full bleed and the right column (desktop), and changes the photo at each beat with the
// world's own transition. The last beat of each world turns into the first photo of the next world,
// so the next stage takes over on identical pixels.
import { S, onFrame, onMeasure, clamp, lerp, smooth, easeInOut, reduce, finePointer, docTop } from './core';
import type { Engine } from './gl/engine';

type Key = { y: number; img: number; mode: number };
type Seg = { y: number; f: number };
type W = {
  el: HTMLElement; stage: HTMLElement; frame: HTMLElement; glBox: HTMLElement;
  pics: HTMLElement[]; imgs: HTMLImageElement[]; focus: [number, number][];
  beats: HTMLElement[]; out: HTMLElement; tail: HTMLElement; first: boolean; last: boolean;
  mode: number; nextMode: number; N: number;
  top: number; bottom: number; keys: Key[]; segs: Seg[];
  cur: number; inc: number; mix: number; tmode: number; f: number; eager: boolean; rectKey: string; sw: number; sh: number;
  rect: [number, number, number, number]; wait: boolean | null; dusk: number;
};

export function initWorlds(hero: { progress: () => number }) {
  const els = [...document.querySelectorAll<HTMLElement>('[data-world]')];
  const worlds: W[] = els.map((el, i) => {
    const frame = el.querySelector<HTMLElement>('[data-frame]')!;
    const pics = [...frame.querySelectorAll<HTMLElement>('.pic[data-i]')].sort((a, b) => +a.dataset.i! - +b.dataset.i!);
    const imgs = pics.map((p) => p.querySelector('img')!) as HTMLImageElement[];
    return {
      el, frame, stage: el.querySelector<HTMLElement>('[data-stage]')!, glBox: el.querySelector<HTMLElement>('[data-gl]')!,
      pics, imgs, focus: imgs.map((im) => [+(im.dataset.fx || .5), +(im.dataset.fy || .5)] as [number, number]),
      beats: [...el.querySelectorAll<HTMLElement>('[data-beat]')], out: el.querySelector<HTMLElement>('[data-out]')!,
      tail: el.querySelector<HTMLElement>('[data-tail]')!, first: i === 0, last: i === els.length - 1,
      mode: +(el.dataset.mode || 0), nextMode: els[i + 1] ? +(els[i + 1].dataset.mode || 0) : +(el.dataset.mode || 0),
      N: el.querySelectorAll('.pic[data-i]:not([data-join])').length,
      top: 0, bottom: 0, keys: [], segs: [], cur: 0, inc: -1, mix: 0, tmode: 0, f: 1, eager: false, rectKey: '', sw: 0, sh: 0,
      rect: [0, 0, 0, 0], wait: null, dusk: 0,
    };
  });

  onMeasure(() => {
    for (const w of worlds) {
      w.top = docTop(w.el); w.bottom = w.top + w.el.offsetHeight;
      w.sw = w.stage.clientWidth; w.sh = w.stage.clientHeight;
      const vh = S.vh;
      const keys: Key[] = [];
      for (const b of w.beats) keys.push({ y: docTop(b) - 0.32 * vh, img: +b.dataset.beat!, mode: w.mode });
      keys.push({ y: docTop(w.out) - 0.2 * vh, img: w.N - 1, mode: w.mode });
      if (!w.last) keys.push({ y: docTop(w.tail) - vh * 1.02, img: w.N, mode: w.nextMode });
      keys.sort((a, b) => a.y - b.y);
      w.keys = keys;
      const segs: Seg[] = [{ y: -1e9, f: 1 }];
      // text never crosses the photo: the frame reaches its column before the first paragraph comes up,
      // and grows back to full width only once the last card has left the top of the screen
      const afterCard = (y: number, prev?: HTMLElement) => {
        const c = prev?.querySelector<HTMLElement>('.beat__card');
        return c ? Math.max(y, docTop(c) + c.offsetHeight + 0.24 * vh) : y;
      };
      w.beats.forEach((b, j) => {
        const full = b.hasAttribute('data-full');
        let y = docTop(b) - (j === 0 ? 0.98 : 0.5) * vh;
        if (full && j > 0) y = afterCard(y, w.beats[j - 1]);
        segs.push({ y, f: full ? 1 : 0 });
      });
      const lastB = w.beats[w.beats.length - 1];
      segs.push({ y: lastB && !lastB.hasAttribute('data-full') ? afterCard(docTop(w.out) - 0.5 * vh, lastB) : docTop(w.out) - 0.5 * vh, f: 1 });
      w.segs = segs;
      w.rectKey = '';
    }
  });

  // ---- GL (loaded after the first interaction or when idle; the DOM photos are the fallback) ----
  let gl: Engine | null = null;
  let glTried = false;
  const loadGL = () => {
    if (glTried || reduce) return; glTried = true;
    import('./gl/engine').then(({ Engine }) => { try { gl = new Engine(); document.documentElement.classList.add('gl-ready'); } catch { gl = null; } });
  };
  if (!reduce) {
    const kick = () => { loadGL(); removeEventListener('pointerdown', kick); removeEventListener('wheel', kick); removeEventListener('touchstart', kick); removeEventListener('keydown', kick); };
    addEventListener('pointerdown', kick, { passive: true }); addEventListener('wheel', kick, { passive: true });
    addEventListener('touchstart', kick, { passive: true }); addEventListener('keydown', kick);
    addEventListener('scroll', kick, { passive: true, once: true });
    if ('requestIdleCallback' in window) (window as any).requestIdleCallback(() => setTimeout(loadGL, 2500), { timeout: 6000 });
    else setTimeout(loadGL, 5000);
  }
  let owner: W | null = null;
  let ptrOn = 0;

  const setCls = (w: W) => {
    w.pics.forEach((p, i) => {
      const on = i === w.cur, nx = i === w.inc && w.mix > 0;
      p.classList.toggle('on', on);
      p.classList.toggle('nx', nx);
      p.style.zIndex = on ? '1' : nx ? '2' : '';
    });
  };

  onFrame(() => {
    const y = S.y, vh = S.vh;
    let newOwner: W | null = null;
    for (const w of worlds) {
      const near = y + vh * 2.2 > w.top && y < w.bottom + vh;
      if (!near) continue;
      if (!w.eager) { w.eager = true; w.imgs.forEach((im) => (im.loading = 'eager')); }

      // stage of a later world appears only once it is pinned (the previous frame shows the same photo until then)
      if (!w.first) {
        const wait = w.top - y > 0.5;
        if (wait !== w.wait) { w.wait = wait; w.stage.classList.toggle('wait', wait); }
      }
      // which photo, and how far into the change to the next one
      let k = -1;
      for (let i = 0; i < w.keys.length; i++) if (w.keys[i].y <= y) k = i;
      const cur = k >= 0 ? w.keys[k].img : 0;
      const nk = w.keys[k + 1];
      const T = 0.42 * vh;
      const mix = nk ? easeInOut(clamp((y - (nk.y - T)) / T)) : 0;
      const inc = nk && mix > 0 ? nk.img : -1;
      const changed = cur !== w.cur || inc !== w.inc || (mix > 0) !== (w.mix > 0);
      w.cur = cur; w.inc = inc; w.mix = mix; w.tmode = nk ? nk.mode : w.mode;
      if (changed) setCls(w);
      if (inc >= 0) w.pics[inc].style.setProperty('--mx', mix.toFixed(3));

      // frame geometry (desktop): full bleed ↔ right column
      let f = 1;
      if (S.desktop && !(w.first && hero.progress() < 1)) {
        f = w.segs[0].f;
        // reduced motion: the frame changes place in one step instead of travelling
        if (reduce) { for (let i = 1; i < w.segs.length; i++) if (w.segs[i].y <= y) f = w.segs[i].f; }
        else for (let i = 1; i < w.segs.length; i++) f = lerp(f, w.segs[i].f, smooth(w.segs[i].y - 0.24 * vh, w.segs[i].y + 0.24 * vh, y));
      }
      w.f = f;
      const sw = w.sw, sh = w.sh;
      const g = 1 - easeInOut(f);
      const rx = lerp(0, sw / 2 + 5, g), ry = lerp(0, 10, g), rw = lerp(sw, sw / 2 - 15, g), rh = lerp(sh, sh - 20, g);
      w.rect = [rx, ry, rw, rh];
      const key = `${rx.toFixed(1)},${ry.toFixed(1)},${rw.toFixed(1)},${rh.toFixed(1)}`;
      if (key !== w.rectKey) { w.rectKey = key; const s = w.frame.style; s.left = rx + 'px'; s.top = ry + 'px'; s.width = rw + 'px'; s.height = rh + 'px'; }

      // the last world fades into the ink of the next section
      if (w.last) {
        const d = smooth(docTop(w.tail) - vh * 0.9, docTop(w.tail) - vh * 0.2, y);
        if (Math.abs(d - w.dusk) > 0.001) { w.dusk = d; w.frame.style.opacity = String(1 - d); }
      }
      if (w.top <= y + 0.5 && w.bottom - y > 0) newOwner = w;
    }

    // GL renders the frame of the world that owns the screen
    if (!gl) return;
    if (newOwner !== owner) {
      owner?.el.classList.remove('glw');
      owner = newOwner;
    }
    if (!owner) return;
    const w = owner;
    if (w.first && hero.progress() < 1) { w.el.classList.remove('glw'); return; }
    gl.mount(w.glBox);
    gl.resize(w.sw, w.sh, S.dpr);
    // keep the photos around the current beat uploaded
    const want = [w.cur, w.inc, ...w.keys.filter((k) => k.y > S.y).slice(0, 2).map((k) => k.img)];
    for (const i of want) if (i >= 0 && w.imgs[i]) gl.want(w.imgs[i]);
    const recentPtr = finePointer && performance.now() - S.pmove < 1600;
    ptrOn += ((recentPtr ? 1 : 0) - ptrOn) * 0.05;
    const night = w.mode === 4 ? clamp((S.y - w.top) / Math.max(1, w.bottom - w.top - S.vh)) * 0.9 : 0;
    const idleMode = w.cur === w.N ? w.nextMode : w.mode;
    const ok = gl.draw({
      rect: w.rect, a: w.imgs[w.cur], b: w.inc >= 0 ? w.imgs[w.inc] : null, mix: w.mix,
      fa: w.focus[w.cur], fb: w.inc >= 0 ? w.focus[w.inc] : w.focus[w.cur],
      mode: w.mix > 0 ? w.tmode : idleMode, vel: S.vel, night: w.cur === w.N ? 0 : night, dusk: w.dusk,
      ptr: [S.px, S.py], ptrOn,
    });
    w.el.classList.toggle('glw', ok);
  });
}
