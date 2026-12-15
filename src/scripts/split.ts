// Splits text into lines / words for reveals, and plays them when they enter the viewport.
import { reduce } from './core';

const originals = new WeakMap<Element, string>();

export function splitLines(el: HTMLElement) {
  if (!originals.has(el)) originals.set(el, el.textContent || '');
  const text = originals.get(el)!.trim().replace(/\s+/g, ' ');
  // tokens break at spaces and after hyphens, since the browser may wrap a line inside "lab-grown"
  const toks: { t: string; sp: boolean }[] = [];
  text.split(' ').forEach((w, i) => w.replace(/-(?=.)/g, '-\n').split('\n').forEach((t, j) => toks.push({ t, sp: i > 0 && j === 0 })));
  el.textContent = '';
  const spans = toks.map((k) => {
    if (k.sp) el.append(' ');
    const s = document.createElement('span');
    s.textContent = k.t;
    el.append(s);
    return s;
  });
  // group by line
  const lines: string[] = [];
  let top = -1e9;
  spans.forEach((s, i) => {
    const t = s.offsetTop;
    if (Math.abs(t - top) > 2) { lines.push(''); top = t; }
    else if (toks[i].sp) lines[lines.length - 1] += ' ';
    lines[lines.length - 1] += toks[i].t;
  });
  el.textContent = '';
  lines.forEach((ws, i) => {
    const ln = document.createElement('span'); ln.className = 'ln';
    const inner = document.createElement('span'); inner.style.setProperty('--i', String(i));
    inner.textContent = ws;
    ln.append(inner);
    el.append(ln);
    if (i < lines.length - 1) el.append(' ');
  });
}

export function initReveals() {
  const lineEls = [...document.querySelectorAll<HTMLElement>('[data-lines], [data-split-lines]')];
  const run = () => lineEls.forEach(splitLines);
  run();
  document.addEventListener('za:reflow', run);
  if (reduce) {
    document.querySelectorAll('[data-lines],[data-fade],[data-letters]').forEach((e) => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  document.querySelectorAll('[data-lines],[data-fade],[data-letters]').forEach((e) => io.observe(e));
}
