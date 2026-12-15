import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://zillah.kikkey.com',
  output: 'static',
  compressHTML: true,
  build: { inlineStylesheets: 'always', assets: 'a' },
  vite: {
    build: { cssCodeSplit: false, assetsInlineLimit: 0, target: 'es2020' },
  },
});
