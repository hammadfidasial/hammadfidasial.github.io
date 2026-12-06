import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { portfolioData } from './data/portfolioData.js';
import { renderShell } from './js/render.js';
import { initPreloader } from './js/preloader.js';
import { initMagnetic } from './js/magnetic.js';
import { initDrawer } from './js/drawer.js';
import { initFooter } from './js/footer.js';
import { initGlobeModal } from './js/globeModal.js';
import { initRouter } from './js/router.js';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Render persistent core shell
renderShell();

// 2. Smooth scroll synchronized with GSAP ticker
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: !prefersReducedMotion,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// 3. Initialize persistent shell controllers
initMagnetic(document);
const drawerApi = initDrawer({ lenis });
const footerApi = initFooter({
  timezone: portfolioData.profile.timezone,
  timezoneLabel: portfolioData.profile.timezoneLabel,
});
initGlobeModal({
  lat: portfolioData.profile.multanGlobe.lat,
  lon: portfolioData.profile.multanGlobe.lon,
  lenis,
});

// 4. Mount client-side router & active route
initRouter({ lenis, drawerApi, footerApi });

// 5. Run initial curved SVG preloader wipe
initPreloader({
  greetings: portfolioData.preloaderGreetings,
  lenis,
  onComplete: () => {
    ScrollTrigger.refresh();
  },
});
