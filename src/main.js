import './styles/main.css';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initMedia } from './modules/media.js';
import { initChrome } from './modules/chrome.js';
import { initMotion } from './modules/motion.js';
import { fitText } from './modules/fit.js';

gsap.registerPlugin(ScrollTrigger);

const doc = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Clips start paused for visitors who asked for reduced motion; the header
// switch lets anyone opt in or out at any time.
let paused = reduceMotion.matches;
const motionAllowed = () => !paused;
doc.classList.toggle('is-paused', paused);

/* ---------- Smooth scroll (off when reduced motion is requested) ---------- */
let lenis = null;
const lenisRaf = (time) => lenis && lenis.raf(time * 1000);
function startLenis() {
  if (lenis || reduceMotion.matches) return;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(lenisRaf);
  gsap.ticker.lagSmoothing(0);
}
function stopLenis() {
  if (!lenis) return;
  gsap.ticker.remove(lenisRaf);
  lenis.destroy();
  lenis = null;
}

/* ---------- Modules ---------- */
const ready = () => doc.classList.add('is-ready');
const media = initMedia({ allowed: motionAllowed });
const chrome = initChrome({
  getLenis: () => lenis,
  motionAllowed,
  onMotionChange() {
    paused = !paused;
    doc.classList.toggle('is-paused', paused);
    media.sync();
  },
});

fitText();
startLenis();

let motion = null;
const onRefreshInit = () => fitText();
ScrollTrigger.addEventListener('refreshInit', onRefreshInit);

document.fonts.ready.then(() => {
  fitText();
  motion = initMotion({ motionAllowed, onReady: ready });
  ScrollTrigger.refresh();
  media.sync();
});

const onReduceChange = () => {
  if (reduceMotion.matches) stopLenis();
  else startLenis();
};
reduceMotion.addEventListener('change', onReduceChange);

/* ---------- Teardown (Vite hot reload) ---------- */
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    motion && motion.destroy();
    media.destroy();
    chrome.destroy();
    stopLenis();
    ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
    reduceMotion.removeEventListener('change', onReduceChange);
  });
}
