import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Floating dark magnetic hamburger button and right-side curved SVG drawer
 * with elastic bowing-to-flat left curve, active route dots, and CONNECT links.
 */
export function initDrawer() {
  const burgerBtn = document.getElementById('floating-burger');
  const drawer = document.getElementById('nav-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const curvePath = document.getElementById('drawer-curve-path');
  const navItems = document.querySelectorAll('.drawer-nav-item');

  if (!burgerBtn || !drawer || !backdrop || !curvePath) {
    return { syncRoute: () => {}, close: () => {} };
  }

  const bowedPath = 'M100 0 L100 1000 L100 1000 Q-120 500 100 0 Z';
  const flatPath = 'M100 0 L100 1000 L100 1000 Q100 500 100 0 Z';

  let isOpen = false;
  let isPastHero = false;
  let currentRoute = 'home';
  let heroTrigger = null;

  gsap.set(burgerBtn, { scale: 0, autoAlpha: 0 });
  gsap.set(drawer, { xPercent: 100, x: 110, autoAlpha: 0 });
  gsap.set(backdrop, { autoAlpha: 0 });
  gsap.set(curvePath, { attr: { d: bowedPath } });

  const updateBurgerVisibility = (show) => {
    gsap.to(burgerBtn, {
      scale: show ? 1 : 0,
      autoAlpha: show ? 1 : 0,
      duration: show ? 0.45 : 0.25,
      ease: show ? 'back.out(1.6)' : 'power2.in',
      overwrite: true,
    });
  };

  const openDrawer = () => {
    if (isOpen) return;
    isOpen = true;
    burgerBtn.classList.add('is-open');
    burgerBtn.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    updateBurgerVisibility(true);

    gsap.set(drawer, { autoAlpha: 1 });
    const tl = gsap.timeline();
    tl.to(backdrop, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0)
      .to(drawer, { xPercent: 0, x: 0, duration: 0.72, ease: 'power3.inOut' }, 0)
      .fromTo(
        curvePath,
        { attr: { d: bowedPath } },
        { attr: { d: flatPath }, duration: 0.9, ease: 'power3.out' },
        0.05
      )
      .fromTo(
        navItems,
        { x: 56, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.55, stagger: 0.05, ease: 'power3.out' },
        0.2
      );
  };

  const closeDrawer = () => {
    if (!isOpen) return;
    isOpen = false;
    burgerBtn.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(drawer, { autoAlpha: 0 });
        if (!isPastHero) {
          updateBurgerVisibility(false);
        }
      },
    });

    tl.to(backdrop, { autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, 0)
      .to(drawer, { xPercent: 100, x: 110, duration: 0.65, ease: 'power3.inOut' }, 0)
      .to(curvePath, { attr: { d: bowedPath }, duration: 0.65, ease: 'power3.inOut' }, 0);
  };

  const syncRoute = (routeKey) => {
    currentRoute = routeKey;
    heroTrigger?.kill();
    heroTrigger = null;

    document.querySelectorAll('[data-route-indicator]').forEach((link) => {
      const active = link.dataset.route === routeKey;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const hero = document.getElementById('hero');
    if (routeKey === 'home' && hero) {
      isPastHero = window.scrollY > hero.offsetHeight * 0.75;
      updateBurgerVisibility(isOpen || isPastHero);

      heroTrigger = ScrollTrigger.create({
        trigger: hero,
        start: 'bottom 18%',
        onEnter: () => {
          isPastHero = true;
          updateBurgerVisibility(true);
        },
        onLeaveBack: () => {
          isPastHero = false;
          if (!isOpen) {
            updateBurgerVisibility(false);
          }
        },
      });
    } else {
      // On subpages, show the floating burger only after scrolling past the inline navbar
      isPastHero = window.scrollY > 120;
      updateBurgerVisibility(isOpen || isPastHero);

      heroTrigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: '120px top',
        onEnter: () => {
          isPastHero = true;
          updateBurgerVisibility(true);
        },
        onLeaveBack: () => {
          isPastHero = false;
          if (!isOpen) {
            updateBurgerVisibility(false);
          }
        },
      });
    }
  };

  burgerBtn.addEventListener('click', () => {
    if (isOpen) closeDrawer();
    else openDrawer();
  });

  backdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeDrawer();
    }
  });

  return { syncRoute, close: closeDrawer };
}
