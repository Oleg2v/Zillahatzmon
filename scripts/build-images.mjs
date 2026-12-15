// Builds AVIF + WebP at several widths into public/img and writes src/content/images.json
import { IMAGES, WIDTHS } from './manifest.mjs';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve('.cache/src');
const OUT = path.resolve('public/img');
await fs.mkdir(OUT, { recursive: true });
sharp.concurrency(2);

const files = await fs.readdir(SRC);
const meta = {};
let i = 0;
for (const im of IMAGES) {
  const file = files.find((f) => f.startsWith(im.key + '.'));
  let base = sharp(path.join(SRC, file), { limitInputPixels: false }).rotate();
  if (im.crop) {
    const o = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
    const [cx, cy, cw, ch] = im.crop;
    const buf = await base.clone().extract({ left: Math.round(cx * o.width), top: Math.round(cy * o.height), width: Math.round(cw * o.width), height: Math.round(ch * o.height) }).toBuffer();
    base = sharp(buf);
  }
  const { width, height } = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
  const widths = WIDTHS.filter((w) => w < width * 0.98);
  if (!widths.includes(Math.min(width, 2400)) && width <= 2400) widths.push(width);
  const made = [];
  for (const w of widths) {
    const h = Math.round((height * w) / width);
    for (const [fmt, opts] of [['avif', { quality: 52, effort: 4, chromaSubsampling: '4:2:0' }], ['webp', { quality: 80, effort: 5 }]]) {
      const out = path.join(OUT, `${im.key}-${w}.${fmt}`);
      try { await fs.access(out); } catch { await base.clone().resize(w, h, { fit: 'fill' })[fmt](opts).toFile(out); }
    }
    made.push(w);
  }
  // dominant / average colour for placeholders
  const { dominant } = await base.clone().resize(64).stats();
  const lq = await base.clone().resize(20).webp({ quality: 40 }).toBuffer();
  meta[im.key] = {
    key: im.key, alt: im.alt, focus: im.focus, w: width, h: height, widths: made,
    color: '#' + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, '0')).join(''),
    lqip: 'data:image/webp;base64,' + lq.toString('base64'),
  };
  console.log(`${++i}/${IMAGES.length} ${im.key} ${width}x${height} -> ${made.join(',')}`);
}
await fs.writeFile(path.resolve('src/content/images.json'), JSON.stringify(meta, null, 1));
