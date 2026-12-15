// Header bar takes the colours of the section under it, hides while reading down, returns on the way up.
// Menu overlay: her four links, focus kept inside while open, Esc closes.
import { S, onFrame, onMeasure, lenis, scrollToEl, docTop } from './core';

export function initHeader(hero: { progress: () => number }) {
  const hdr = document.querySelector<HTMLElement>('[data-hdr]')!;
  const secs = [...document.querySelectorAll<HTMLElement>('[data-world], [data-svc], [data-about], [data-contact], footer[data-scheme]')];
  let tops: number[] = [];
  onMeasure(() => { tops = secs.map((s) => docTop(s)); });
  let curBg = '', hidden = false, acc = 0;
  const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]')!;
  const menu = document.querySelector<HTMLElement>('[data-menu]')!;
  const label = document.querySelector<HTMLElement>('[data-menu-label]')!;
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a')];
  let open = false;

  onFrame(() => {
    const y = S.y + 19;
    let bg = '#FFFFFF', fg = '#372B29';
    if (hero.progress() >= 0.985) {
      for (let i = 0; i < secs.length; i++) if (tops[i] <= y) { bg = secs[i].dataset.bg || bg; fg = secs[i].dataset.fg || fg; }
    }
    if (open) { bg = '#372B29'; fg = '#FFFFFF'; }
    if (bg !== curBg) { curBg = bg; hdr.style.setProperty('--h-bg', bg); hdr.style.setProperty('--h-fg', fg); }
    // hide when reading down, show when going up
    acc = Math.max(-80, Math.min(80, acc + S.vy));
    const shouldHide = !open && hero.progress() >= 1 && S.y > S.vh && acc > 30;
    const shouldShow = open || acc < -20 || hero.progress() < 1;
    if (shouldHide && !hidden) { hidden = true; hdr.classList.add('hide'); }
    else if (shouldShow && hidden) { hidden = false; hdr.classList.remove('hide'); }
  });

  const setOpen = (v: boolean) => {
    open = v;
    menu.classList.toggle('open', v);
    menu.setAttribute('aria-hidden', String(!v));
    btn.setAttribute('aria-expanded', String(v));
    label.textContent = v ? 'Close menu' : 'Menu';
    links.forEach((a) => (a.tabIndex = v ? 0 : -1));
    if (v) { lenis?.stop(); setTimeout(() => links[0]?.focus({ preventScroll: true }), 300); }
    else { lenis?.start(); }
  };
  btn.addEventListener('click', () => setOpen(!open));
  addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { setOpen(false); btn.focus(); }
    if (e.key === 'Tab') {
      const items = [btn, ...links];
      const i = items.indexOf(document.activeElement as any);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });

  // all in-page links: smooth scroll, then move focus to the target for keyboard and screen reader users
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const id = a.getAttribute('href')!.slice(1);
    const t = id ? document.getElementById(id) : null;
    if (!t && id) return;
    e.preventDefault();
    if (open) setOpen(false);
    const top = t ? docTop(t) : 0;
    scrollToEl(top);
    if (t) { if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); setTimeout(() => t.focus({ preventScroll: true }), 50); }
    history.replaceState(null, '', id ? '#' + id : location.pathname);
  });
}
