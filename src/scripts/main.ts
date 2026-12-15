import { start, measureAll } from './core';
import { initReveals } from './split';
import { initHero } from './hero';
import { initWorlds } from './worlds';
import { initHeader } from './header';
import { initServices } from './services';
import { initAbout } from './about';

let booted = false;
function boot() {
  if (booted) return; booted = true;
  (window as any).__za = 1;
  initReveals();
  start();
  const hero = initHero();
  initWorlds(hero);
  initHeader(hero);
  initServices();
  initAbout();
  measureAll();
  requestAnimationFrame(() => document.body.classList.add('ready'));
  // re-measure once every image box and font is settled
  addEventListener('load', () => measureAll());
}
const fontReady = (document as any).fonts?.load ? Promise.all([document.fonts.load('400 1em Fahkwang'), document.fonts.load('400 1em Inter')]) : Promise.resolve();
Promise.race([fontReady, new Promise((r) => setTimeout(r, 1200))]).then(boot, boot);
