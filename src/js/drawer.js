import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Floating dark magnetic hamburger button and right-side curved SVG drawer
 * with elastic bowing-to-flat left curve, active route dots, and Lenis scroll lock.
 * @param {Object} [options]
 * @param {import('lenis').default} [options.lenis]
 */
export function initDrawer({ lenis } = {}) {
  const burgerBtn = document.getElementById('floating-burger');
  const drawer = document.getElementById('nav-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const curvePath = document.getElementById('drawer-curve-path');
  const navItems = document.querySelectorAll('.drawer-nav-item');

  if (!burgerBtn || !drawer || !backdrop || !curvePath) {
    return { syncRoute: () => {}, close: () => {} };
  }

  const scrollInner = drawer.querySelector('.drawer-scroll-inner') || drawer;
  const bowedPath = 'M100 0 L100 100 Q-80 50 100 0 Z';
  const flatPath = 'M100 0 L100 100 Q100 50 100 0 Z';

  let isOpen = false;
  let isPastHero = false;
  let currentRoute = 'home';
  let heroTrigger = null;
  let activeTl = null;

  gsap.set(burgerBtn, { scale: 0, autoAlpha: 0 });
  gsap.set(drawer, { xPercent: 100, x: 150, autoAlpha: 0, force3D: true });
  gsap.set(backdrop, { autoAlpha: 0 });
  gsap.set(curvePath, { attr: { d: bowedPath } });

  const updateBurgerVisibility = (show) => {
    gsap.to(burgerBtn, {
      scale: show ? 1 : 0,
      autoAlpha: show ? 1 : 0,
      duration: show ? 0.42 : 0.24,
      ease: show ? 'back.out(1.6)' : 'power2.in',
      overwrite: true,
    });
  };

  const openDrawer = () => {
    if (isOpen) return;
    isOpen = true;
    activeTl?.kill();
    burgerBtn.classList.add('is-open');
    burgerBtn.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    updateBurgerVisibility(true);
    lenis?.stop();
    document.documentElement.classList.add('drawer-scroll-locked');

    gsap.set(drawer, { autoAlpha: 1, xPercent: 100, x: 150, force3D: true });
    gsap.set(curvePath, { attr: { d: bowedPath } });
    const tl = gsap.timeline({
      onComplete: () => {
        activeTl = null;
      },
    });
    activeTl = tl;

    tl.to(backdrop, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0)
      .to(drawer, { xPercent: 0, x: 0, duration: 0.75, ease: 'power4.inOut', force3D: true }, 0)
      .fromTo(
        curvePath,
        { attr: { d: bowedPath } },
        { attr: { d: flatPath }, duration: 0.85, ease: 'power4.inOut' },
        0
      )
      .fromTo(
        navItems,
        { x: 72, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power3.out', force3D: true },
        0.1
      );
  };

  const closeDrawer = ({ resumeScroll = true } = {}) => {
    if (!isOpen) return;
    isOpen = false;
    activeTl?.kill();
    burgerBtn.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');

    const tl = gsap.timeline({
      onComplete: () => {
        activeTl = null;
        gsap.set(drawer, { autoAlpha: 0 });
        document.documentElement.classList.remove('drawer-scroll-locked');
        if (resumeScroll) {
          lenis?.start();
        }
        if (!isPastHero) {
          updateBurgerVisibility(false);
        }
      },
    });
    activeTl = tl;

    tl.to(backdrop, { autoAlpha: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to(drawer, { xPercent: 100, x: 150, duration: 0.6, ease: 'power3.inOut', force3D: true }, 0)
      .to(curvePath, { attr: { d: bowedPath }, duration: 0.6, ease: 'power3.inOut' }, 0);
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

  backdrop.addEventListener('click', () => closeDrawer());
  backdrop.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  scrollInner.addEventListener(
    'wheel',
    (e) => {
      if (scrollInner.scrollHeight <= scrollInner.clientHeight) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeDrawer();
    }
  });

  return { syncRoute, close: closeDrawer };
}
