// Downloads the original files from her site into .cache/src (not committed).
import { IMAGES, SVGS, FONTS } from './manifest.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('.cache/src');
await fs.mkdir(OUT, { recursive: true });

const IG_DIR = process.env.IG_DIR || '';
async function get(url, file) {
  try { await fs.access(file); return 'cached'; } catch {}
  if (url.startsWith('ig:')) {
    if (!IG_DIR) throw new Error('Set IG_DIR to the folder with Instagram media for ' + url);
    await fs.copyFile(path.join(IG_DIR, url.slice(3)), file);
    return 'copied';
  }
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status + ' ' + url);
      await fs.writeFile(file, Buffer.from(await r.arrayBuffer()));
      return 'ok';
    } catch (e) {
      if (i === 3) throw e;
      await new Promise((res) => setTimeout(res, 1000 * 2 ** i));
    }
  }
}

const jobs = [
  ...IMAGES.map((im) => [im.src, path.join(OUT, im.key + path.extname(im.src.startsWith('ig:') ? im.src : new URL(im.src).pathname))]),
  ...SVGS.map((s) => [s.src, path.join(OUT, s.key + '.svg')]),
  [FONTS.quentin, path.join(OUT, 'quentin.woff2')],
];
let n = 0;
await Promise.all(jobs.map(async ([u, f]) => { const s = await get(u, f); n++; console.log(`${n}/${jobs.length} ${s} ${path.basename(f)}`); }));
