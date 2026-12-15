// Services: one scene that changes with scroll. Six photos on the inside of a ring (three.js, loaded
// when the section comes near); the active service is lit in the list and its text rises line by line.
import { S, onFrame, onMeasure, clamp, reduce, docTop } from './core';

export const svcState = { s: 0, visible: false };

export function initServices() {
  const sec = document.querySelector<HTMLElement>('[data-svc]');
  if (!sec) return;
  const track = sec.querySelector<HTMLElement>('[data-svc-track]')!;
  const items = [...sec.querySelectorAll<HTMLElement>('[data-svc-list] li')];
  const descs = [...sec.querySelectorAll<HTMLElement>('[data-svc-desc] p')];
  const pics = [...sec.querySelectorAll<HTMLElement>('[data-svc-img]')];
  const imgs = pics.map((p) => p.querySelector('img')!) as HTMLImageElement[];
  const box = sec.querySelector<HTMLElement>('[data-svc-3d]')!;
  const n = items.length;
  let top = 0, h = 1, idx = 0, loaded = false;
  onMeasure(() => { top = docTop(track); h = track.offsetHeight; });
  const set = (i: number) => {
    idx = i;
    items.forEach((li, j) => li.classList.toggle('on', j === i));
    descs.forEach((d, j) => d.classList.toggle('on', j === i));
    pics.forEach((p, j) => p.classList.toggle('on', j === i));
  };
  onFrame(() => {
    const y = S.y;
    svcState.visible = y + S.vh > top && y < top + h;
    if (!svcState.visible && !(y + S.vh * 2 > top && y < top + h)) return;
    if (!loaded) {
      loaded = true;
      imgs.forEach((im) => (im.loading = 'eager'));
      if (!reduce) import('./services3d').then((m) => m.mount(box, imgs, sec)).catch(() => {});
    }
    const q = clamp((y - top) / Math.max(1, h - S.vh));
    svcState.s = q * (n - 1);
    const i = Math.round(svcState.s);
    if (i !== idx) set(i);
  });
}
