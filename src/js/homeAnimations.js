import gsap from 'gsap';
import { initMarquee } from './marquee.js';

let cleanups = [];

/**
 * Cleans up any active Home page GSAP tweens, ScrollTriggers, and listeners.
 */
export function destroyHomeAnimations() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

/**
 * Initializes Phase 2 Home page body animations:
 * - Intro scroll-reveal & "About me" parallax
 * - Full-width Services blue-flood hover rows (zero stuck state)
 * - Desktop project lanes and mobile card reveals
 */
export function initHomeAnimations() {
  destroyHomeAnimations();
  cleanups.push(initMarquee());

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 0. Hero Portrait vertical depth parallax + Hero ↘ inner glyph scroll rotation
  const heroSection = document.getElementById('hero');
  const heroPortraitWrap = document.getElementById('hero-portrait-wrap');
  const heroArrowIcon = document.getElementById('hero-about-arrow-icon');

  if (heroSection && heroPortraitWrap && !reducedMotion()) {
    const heroPortraitParallax = gsap.fromTo(
      heroPortraitWrap,
      { yPercent: 0 },
      {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    cleanups.push(() => {
      heroPortraitParallax.scrollTrigger?.kill();
      heroPortraitParallax.kill();
    });
  }

  if (heroSection && heroArrowIcon && !reducedMotion()) {
    const heroArrowTween = gsap.fromTo(
      heroArrowIcon,
      { rotate: 0 },
      {
        rotate: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    cleanups.push(() => {
      heroArrowTween.scrollTrigger?.kill();
      heroArrowTween.kill();
    });
  }

  // 1. Intro section scroll-reveal + "About me" circular button parallax
  const introSection = document.getElementById('about-intro');
  const introReveals = document.querySelectorAll('.intro-reveal');
  const aboutBtnWrap = document.getElementById('about-cta-wrap');

  if (introSection && introReveals.length && !reducedMotion()) {
    const revealTween = gsap.fromTo(
      introReveals,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: introSection,
          start: 'top 82%',
          once: true,
        },
      }
    );
    cleanups.push(() => {
      revealTween.scrollTrigger?.kill();
      revealTween.kill();
    });
  }

  if (aboutBtnWrap && introSection && !reducedMotion()) {
    const parallaxTween = gsap.to(aboutBtnWrap, {
      y: -44,
      ease: 'none',
      scrollTrigger: {
        trigger: introSection,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
    cleanups.push(() => {
      parallaxTween.scrollTrigger?.kill();
      parallaxTween.kill();
    });
  }

  // 2. Full-width Services blue-flood hover rows
  const serviceRows = document.querySelectorAll('.service-flood-row');
  serviceRows.forEach((row) => {
    const bg = row.querySelector('.service-flood-bg');
    if (!bg) return;

    gsap.set(bg, { yPercent: 100 });

    if (!supportsFinePointer) return;

    const onEnter = () => {
      gsap.killTweensOf(bg);
      row.classList.add('is-hovered');
      gsap.fromTo(bg, { yPercent: 100 }, { yPercent: 0, duration: 0.4, ease: 'power2.out' });
    };

    const onLeave = () => {
      gsap.killTweensOf(bg);
      row.classList.remove('is-hovered');
      gsap.to(bg, {
        yPercent: -100,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => gsap.set(bg, { yPercent: 100 }),
      });
    };

    const onCancel = () => {
      gsap.killTweensOf(bg);
      row.classList.remove('is-hovered');
      gsap.set(bg, { yPercent: 100 });
    };

    row.addEventListener('mouseenter', onEnter);
    row.addEventListener('mouseleave', onLeave);
    row.addEventListener('pointercancel', onCancel);

    cleanups.push(() => {
      row.removeEventListener('mouseenter', onEnter);
      row.removeEventListener('mouseleave', onLeave);
      row.removeEventListener('pointercancel', onCancel);
      gsap.killTweensOf(bg);
    });
  });

  // Only animate the layout that is visible. Revert on rotation or route change.
  const projects = document.getElementById('selected-projects');
  if (!projects) return;

  const media = gsap.matchMedia();
  media.add('(width < 48rem) and (prefers-reduced-motion: no-preference)', () => {
    projects.querySelectorAll('.grid > .project-card').forEach((card) => {
      gsap.from(card, {
        y: 18,
        opacity: 0,
        duration: 0.48,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: card, start: 'top 94%', once: true },
      });
    });
  });

  media.add('(width >= 48rem) and (prefers-reduced-motion: no-preference)', () => {
    const animateLane = (id, from, to) => {
      const lane = document.getElementById(id);
      if (!lane) return;
      gsap.fromTo(lane, { xPercent: from }, {
        xPercent: to,
        ease: 'none',
        scrollTrigger: {
          trigger: projects,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    };
    animateLane('projects-lane-1', 2.5, -3.5);
    animateLane('projects-lane-2', -3.5, 2.5);
  });
  cleanups.push(() => media.revert());
}
