import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const MOTION_STORAGE_KEY = 'hh_motion_paused';

/**
 * Initializes Dennis Snellenberg curved white curtain flattening, parallax
 * dark footer reveal (#footer-inner), horizontal "Get in touch" CTA glide
 * (#footer-cta-wrap), corner arrow rotation (#footer-corner-arrow), live PKT
 * clock, and localStorage-persisted "Pause motion" toggle.
 * @param {Object} options
 * @param {string} options.timezone
 * @param {string} options.timezoneLabel
 * @param {import('lenis').default} [options.lenis]
 */
export function initFooter({ timezone = 'Asia/Karachi', timezoneLabel = 'PKT', lenis } = {}) {
  const footer = document.getElementById('contact-footer');
  const curveWrap = document.getElementById('footer-curve-wrap');
  const curtainBelly = document.getElementById('footer-curtain-belly');
  const footerInner = document.getElementById('footer-inner');
  const ctaWrap = document.getElementById('footer-cta-wrap');
  const cornerArrow = document.getElementById('footer-corner-arrow');
  const clockEl = document.getElementById('footer-live-clock');
  const pauseBtn = document.getElementById('pause-motion-btn');
  const pauseText = document.getElementById('pause-motion-label');

  let footerTimeline = null;

  const isStaticMode = () =>
    document.documentElement.classList.contains('motion-paused') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bindFooterAnimations = () => {
    footerTimeline?.scrollTrigger?.kill();
    footerTimeline?.kill();
    footerTimeline = null;

    if (!footer || !curveWrap) return;

    const initialHeight = window.innerWidth >= 768 ? 110 : 60;
    const ctaStartX = window.innerWidth >= 768 ? -85 : -24;

    if (isStaticMode()) {
      gsap.set(curveWrap, { height: 0 });
      if (curtainBelly) gsap.set(curtainBelly, { boxShadow: '0 0px 0px rgba(0, 0, 0, 0)' });
      if (footerInner) gsap.set(footerInner, { yPercent: 0 });
      if (ctaWrap) gsap.set(ctaWrap, { x: 0 });
      if (cornerArrow) gsap.set(cornerArrow, { rotate: 0 });
      return;
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: footer,
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    });

    tl.fromTo(
      curveWrap,
      { height: () => (window.innerWidth >= 768 ? 110 : 60) },
      { height: 0, ease: 'none' },
      0
    );

    if (curtainBelly) {
      tl.fromTo(
        curtainBelly,
        { boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)' },
        { boxShadow: '0 0px 0px rgba(0, 0, 0, 0)', ease: 'none' },
        0
      );
    }

    if (footerInner) {
      tl.fromTo(footerInner, { yPercent: -22 }, { yPercent: 0, ease: 'none' }, 0);
    }

    if (ctaWrap) {
      tl.fromTo(
        ctaWrap,
        { x: () => (window.innerWidth >= 768 ? -85 : -24) },
        { x: 0, ease: 'none' },
        0
      );
    }

    if (cornerArrow) {
      tl.fromTo(cornerArrow, { rotate: -18 }, { rotate: 0, ease: 'none' }, 0);
    }

    // Ensure non-animated start values when above footer initially
    gsap.set(curveWrap, { height: initialHeight });
    if (footerInner) gsap.set(footerInner, { yPercent: -22 });
    if (ctaWrap) gsap.set(ctaWrap, { x: ctaStartX });
    if (cornerArrow) gsap.set(cornerArrow, { rotate: -18 });
    tl.scrollTrigger?.update();

    footerTimeline = tl;
  };

  bindFooterAnimations();
  window.addEventListener('resize', bindFooterAnimations);

  if (clockEl) {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });

    const updateTime = () => {
      clockEl.textContent = `${formatter.format(new Date())} ${timezoneLabel}`;
    };

    updateTime();
    setInterval(updateTime, 1000);
  }

  const syncPauseButton = (paused) => {
    if (!pauseBtn || !pauseText) return;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseText.textContent = paused ? 'Resume motion' : 'Pause motion';
  };

  syncPauseButton(document.documentElement.classList.contains('motion-paused'));

  if (pauseBtn && pauseText) {
    pauseBtn.addEventListener('click', () => {
      const paused = document.documentElement.classList.toggle('motion-paused');
      try {
        localStorage.setItem(MOTION_STORAGE_KEY, String(paused));
      } catch {
        // Ignore storage restriction
      }
      syncPauseButton(paused);
      if (lenis) {
        lenis.options.smoothWheel = !paused;
      }
      bindFooterAnimations();
      window.dispatchEvent(new CustomEvent('motionpausechange', { detail: { paused } }));
      ScrollTrigger.refresh();
    });
  }

  return { refresh: bindFooterAnimations };
}
