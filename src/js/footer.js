import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export const MOTION_STORAGE_KEY = 'hh_motion_paused';

/**
 * Initializes the curved dark footer SVG transition (flattening via ScrollTrigger),
 * live Asia/Karachi (PKT) clock, and localStorage-persisted "Pause motion" toggle.
 * @param {Object} options
 * @param {string} options.timezone
 * @param {string} options.timezoneLabel
 * @param {import('lenis').default} [options.lenis]
 */
export function initFooter({ timezone = 'Asia/Karachi', timezoneLabel = 'PKT', lenis } = {}) {
  const footer = document.getElementById('contact-footer');
  const curvePath = document.getElementById('footer-curve-path');
  const clockEl = document.getElementById('footer-live-clock');
  const pauseBtn = document.getElementById('pause-motion-btn');
  const pauseText = document.getElementById('pause-motion-label');

  let curveTween = null;

  const isMotionPaused = () => document.documentElement.classList.contains('motion-paused');

  const bindFooterCurve = () => {
    curveTween?.scrollTrigger?.kill();
    curveTween?.kill();
    if (!footer || !curvePath) return;

    if (isMotionPaused()) {
      gsap.set(curvePath, { attr: { d: 'M0 0 L1440 0 L1440 0 Q720 0 0 0 Z' } });
      return;
    }

    gsap.set(curvePath, { attr: { d: 'M0 0 L1440 0 L1440 0 Q720 160 0 0 Z' } });

    curveTween = gsap.to(curvePath, {
      attr: { d: 'M0 0 L1440 0 L1440 0 Q720 0 0 0 Z' },
      ease: 'none',
      scrollTrigger: {
        trigger: footer,
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  };

  bindFooterCurve();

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

  syncPauseButton(isMotionPaused());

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
      bindFooterCurve();
      window.dispatchEvent(new CustomEvent('motionpausechange', { detail: { paused } }));
      ScrollTrigger.refresh();
    });
  }

  return { refresh: bindFooterCurve };
}
