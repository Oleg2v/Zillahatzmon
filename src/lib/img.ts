import images from '../content/images.json';

export type Img = {
  key: string; alt: string; focus: [number, number]; w: number; h: number;
  widths: number[]; color: string; lqip: string;
};
const DB = images as unknown as Record<string, Img>;

export function img(key: string): Img {
  const m = DB[key];
  if (!m) throw new Error('unknown image ' + key);
  return m;
}
// files under /img are cached for a year, so each URL carries a fingerprint of the photo it points to
const ver = (m: Img) => { let h = 2166136261; for (const c of m.lqip + m.w + 'x' + m.h) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
export const url = (m: Img, w: number, fmt: 'avif' | 'webp') => `/img/${m.key}-${w}.${fmt}?v=${ver(m)}`;
export const srcset = (m: Img, fmt: 'avif' | 'webp') => m.widths.map((w) => `${url(m, w, fmt)} ${w}w`).join(', ');
export const fallback = (m: Img, w = 1080) => {
  const best = m.widths.filter((x) => x <= w).pop() ?? m.widths[0];
  return url(m, best, 'webp');
};
export const pos = (m: Img) => `${(m.focus[0] * 100).toFixed(1)}% ${(m.focus[1] * 100).toFixed(1)}%`;
