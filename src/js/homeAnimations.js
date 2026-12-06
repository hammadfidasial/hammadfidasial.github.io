import gsap from 'gsap';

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
 * - Dual-lane opposite-scrolling Selected Projects scrub (respects Pause motion)
 */
export function initHomeAnimations() {
  destroyHomeAnimations();

  const motionPaused = () =>
    document.documentElement.classList.contains('motion-paused') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 0. Hero Portrait vertical depth parallax + Hero ↘ inner glyph scroll rotation
  const heroSection = document.getElementById('hero');
  const heroPortraitWrap = document.getElementById('hero-portrait-wrap');
  const heroArrowIcon = document.getElementById('hero-about-arrow-icon');

  if (heroSection && heroPortraitWrap) {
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

    if (motionPaused()) {
      heroPortraitParallax.scrollTrigger?.disable(false);
      gsap.set(heroPortraitWrap, { yPercent: 0 });
    }

    const onHeroPortraitPause = (e) => {
      if (e.detail?.paused) {
        heroPortraitParallax.scrollTrigger?.disable(false);
        gsap.set(heroPortraitWrap, { yPercent: 0 });
      } else {
        heroPortraitParallax.scrollTrigger?.enable();
      }
    };
    window.addEventListener('motionpausechange', onHeroPortraitPause);

    cleanups.push(() => {
      window.removeEventListener('motionpausechange', onHeroPortraitPause);
      heroPortraitParallax.scrollTrigger?.kill();
      heroPortraitParallax.kill();
    });
  }

  if (heroSection && heroArrowIcon) {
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

    if (motionPaused()) {
      heroArrowTween.scrollTrigger?.disable(false);
      gsap.set(heroArrowIcon, { rotate: 0 });
    }

    const onHeroArrowPause = (e) => {
      if (e.detail?.paused) {
        heroArrowTween.scrollTrigger?.disable(false);
        gsap.set(heroArrowIcon, { rotate: 0 });
      } else {
        heroArrowTween.scrollTrigger?.enable();
      }
    };
    window.addEventListener('motionpausechange', onHeroArrowPause);

    cleanups.push(() => {
      window.removeEventListener('motionpausechange', onHeroArrowPause);
      heroArrowTween.scrollTrigger?.kill();
      heroArrowTween.kill();
    });
  }

  // 1. Intro section scroll-reveal + "About me" circular button parallax
  const introSection = document.getElementById('about-intro');
  const introReveals = document.querySelectorAll('.intro-reveal');
  const aboutBtnWrap = document.getElementById('about-cta-wrap');

  if (introSection && introReveals.length && !motionPaused()) {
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

  if (aboutBtnWrap && introSection) {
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
    if (motionPaused()) {
      parallaxTween.scrollTrigger?.disable(false);
    }
    const onPause = (e) => {
      if (e.detail?.paused) parallaxTween.scrollTrigger?.disable(false);
      else parallaxTween.scrollTrigger?.enable();
    };
    window.addEventListener('motionpausechange', onPause);
    cleanups.push(() => {
      window.removeEventListener('motionpausechange', onPause);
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

  // 3. Dark Selected Projects dual-lane opposite-scrolling scrub
  const projectsSection = document.getElementById('selected-projects');
  const lane1 = document.getElementById('projects-lane-1');
  const lane2 = document.getElementById('projects-lane-2');

  if (projectsSection && lane1 && lane2) {
    const t1 = gsap.fromTo(
      lane1,
      { xPercent: 2.5 },
      {
        xPercent: -3.5,
        ease: 'none',
        scrollTrigger: {
          trigger: projectsSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    const t2 = gsap.fromTo(
      lane2,
      { xPercent: -3.5 },
      {
        xPercent: 2.5,
        ease: 'none',
        scrollTrigger: {
          trigger: projectsSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    if (motionPaused()) {
      t1.scrollTrigger?.disable(false);
      t2.scrollTrigger?.disable(false);
    }

    const onPause = (e) => {
      if (e.detail?.paused) {
        t1.scrollTrigger?.disable(false);
        t2.scrollTrigger?.disable(false);
      } else {
        t1.scrollTrigger?.enable();
        t2.scrollTrigger?.enable();
      }
    };
    window.addEventListener('motionpausechange', onPause);

    cleanups.push(() => {
      window.removeEventListener('motionpausechange', onPause);
      t1.scrollTrigger?.kill();
      t2.scrollTrigger?.kill();
      t1.kill();
      t2.kill();
    });
  }
}
