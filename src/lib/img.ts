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
export const srcset = (m: Img, fmt: 'avif' | 'webp') => m.widths.map((w) => `/img/${m.key}-${w}.${fmt} ${w}w`).join(', ');
export const fallback = (m: Img, w = 1080) => {
  const best = m.widths.filter((x) => x <= w).pop() ?? m.widths[0];
  return `/img/${m.key}-${best}.webp`;
};
export const pos = (m: Img) => `${(m.focus[0] * 100).toFixed(1)}% ${(m.focus[1] * 100).toFixed(1)}%`;
