// Shared state, the single rAF loop, smooth scroll, measuring helpers.
import Lenis from 'lenis';

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

export const S = {
  y: 0, vy: 0, vel: 0, t: 0, dt: 16,
  vw: innerWidth, vh: innerHeight, lvh: innerHeight,
  desktop: innerWidth >= 1024,
  px: innerWidth / 2, py: innerHeight / 2, // pointer, css px
  pmove: 0, // ms timestamp of last pointer move
  tiltX: 0, tiltY: 0, hasTilt: false, // -1..1
  dpr: Math.min(devicePixelRatio || 1, 2),
};

type Fn = () => void;
const frameFns: Fn[] = [];
const measureFns: Fn[] = [];
export const onFrame = (f: Fn) => frameFns.push(f);
export const onMeasure = (f: Fn) => { measureFns.push(f); };

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const docTop = (el: Element) => el.getBoundingClientRect().top + S.y;

export let lenis: Lenis | null = null;

const probe = document.createElement('div');
probe.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:100svh;pointer-events:none;visibility:hidden';
const probeL = document.createElement('div');
probeL.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:100lvh;pointer-events:none;visibility:hidden';

export function measureAll() {
  S.vw = document.documentElement.clientWidth;
  S.vh = probe.offsetHeight || innerHeight;
  S.lvh = probeL.offsetHeight || innerHeight;
  S.desktop = S.vw >= 1024;
  S.y = scrollY;
  for (const f of measureFns) f();
}

let lastY = 0;
function frame(t: number) {
  S.dt = Math.min(64, t - (S.t || t)); S.t = t;
  lenis?.raf(t);
  S.y = scrollY;
  const raw = lenis ? lenis.velocity : S.y - lastY;
  lastY = S.y;
  S.vy = raw;
  S.vel += (raw - S.vel) * 0.12; // smoothed, used by shaders
  requestAnimationFrame(frame); // queued first: one failing step must never freeze the whole page
  for (const f of frameFns) { try { f(); } catch (e) { if (!failed.has(f)) { failed.add(f); console.error(e); } } }
}
const failed = new WeakSet<Fn>();

export function start() {
  document.body.append(probe, probeL);
  if (!reduce) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.085, smoothWheel: true, syncTouch: false, anchors: { offset: 0 } as any });
  }
  history.scrollRestoration = 'manual';
  measureAll();
  let rt = 0, w = S.vw;
  const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => { const nw = document.documentElement.clientWidth; const wChanged = nw !== w; w = nw; measureAll(); if (wChanged) document.dispatchEvent(new CustomEvent('za:reflow')); }, 120); };
  addEventListener('resize', onResize);
  new ResizeObserver(onResize).observe(document.body);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { S.px = e.clientX; S.py = e.clientY; S.pmove = performance.now(); } }, { passive: true });
  requestAnimationFrame(frame);
}

export function scrollToEl(el: Element | number) {
  if (lenis) lenis.scrollTo(el as any, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  else if (typeof el === 'number') scrollTo({ top: el });
  else (el as HTMLElement).scrollIntoView();
}
