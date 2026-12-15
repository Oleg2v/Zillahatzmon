// About: the studio photo settles from 1.3 to 1 (her zoom), the "about us" statement lights word by word
// as you read down (her Text Focus), footer wordmark rises, contact photos cycle.
import { S, onFrame, onMeasure, clamp, reduce, docTop } from './core';

export function initAbout() {
  const zoom = document.querySelector<HTMLElement>('[data-zoom]');
  const focus = document.querySelector<HTMLElement>('[data-focus]');
  const words = focus ? [...focus.querySelectorAll<HTMLElement>('.w')] : [];
  let zt = 0, zh = 1, ft = 0, fh = 1, lit = -1;
  onMeasure(() => {
    if (zoom) { zt = docTop(zoom); zh = zoom.offsetHeight; }
    if (focus) { ft = docTop(focus); fh = focus.offsetHeight; }
  });
  if (reduce) { words.forEach((w) => w.classList.add('on')); zoom?.style.setProperty('--zs', '1'); }
  else onFrame(() => {
    const y = S.y, vh = S.vh;
    if (zoom && y + vh > zt && y < zt + zh) {
      const q = clamp((y + vh - zt) / (vh + zh));
      zoom.style.setProperty('--zs', (1.3 - 0.3 * q).toFixed(4));
    }
    if (focus && y + vh > ft - vh && y < ft + fh + vh) {
      const q = clamp((y + vh * 0.82 - ft) / (fh + vh * 0.32));
      const n = Math.round(q * words.length);
      if (n !== lit) { lit = n; words.forEach((w, i) => w.classList.toggle('on', i < n)); }
    }
  });

  // contact photos (her contact page carousel)
  const cyc = document.querySelector<HTMLElement>('[data-cycle]');
  if (cyc && !reduce) {
    const pics = [...cyc.querySelectorAll<HTMLElement>('.pic')];
    let i = 0, vis = false;
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) pics.forEach((p) => p.querySelector('img')!.loading = 'eager'); }).observe(cyc);
    setInterval(() => { if (!vis || document.hidden) return; pics[i].classList.remove('on'); i = (i + 1) % pics.length; pics[i].classList.add('on'); }, 1700);
  }
  // past the middle of the page the root canvas turns ink, so overscroll below the footer is not a white strip
  let half = 0, end: boolean | null = null;
  onMeasure(() => { half = (document.documentElement.scrollHeight - S.vh) / 2; });
  onFrame(() => { const e = S.y > half; if (e !== end) { end = e; document.documentElement.classList.toggle('at-end', e); } });

  const fm = document.querySelector('[data-foot-mark]');
  if (fm) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { fm.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -5% 0px' }).observe(fm);
}
