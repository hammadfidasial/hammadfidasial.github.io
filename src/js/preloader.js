import gsap from 'gsap';

const PRELOADER_SEEN_KEY = 'hh_preloader_seen';

/**
 * First-visit-only fullscreen dark (#141517) intro preloader (~2.4s total).
 * Skipped on subsequent reloads in the same tab session, internal route transitions,
 * or prefers-reduced-motion. Ends with an Arabic RTL hold on "السلام عليكم".
 * @param {Object} options
 * @param {string[]} options.greetings
 * @param {import('lenis').default} [options.lenis]
 * @param {Function} [options.onComplete]
 */
export function initPreloader({ greetings = [], lenis, onComplete } = {}) {
  const overlay = document.getElementById('preloader');
  const textEl = document.getElementById('preloader-text');
  const pathEl = document.getElementById('preloader-path');
  const svgEl = document.getElementById('preloader-svg');

  if (!overlay || !textEl || !pathEl || !svgEl) {
    onComplete?.();
    return;
  }

  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(PRELOADER_SEEN_KEY) === '1';
  } catch {
    alreadySeen = false;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (alreadySeen || prefersReducedMotion) {
    overlay.style.display = 'none';
    overlay.setAttribute('aria-hidden', 'true');
    lenis?.start();
    onComplete?.();
    return;
  }

  try {
    sessionStorage.setItem(PRELOADER_SEEN_KEY, '1');
  } catch {
    // Ignore storage restriction
  }

  if (lenis) {
    lenis.stop();
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const curveDepth = Math.min(260, Math.round(h * 0.26));

  svgEl.setAttribute('viewBox', `0 0 ${w} ${h + curveDepth}`);

  const curvedPath = `M0 0 L${w} 0 L${w} ${h} Q${w / 2} ${h + curveDepth} 0 ${h} L0 0`;
  const flatPath = `M0 0 L${w} 0 L${w} ${h} Q${w / 2} ${h} 0 ${h} L0 0`;

  gsap.set(pathEl, { attr: { d: curvedPath } });

  const list = greetings.length ? greetings : ['Hello'];
  let index = 0;

  const setGreetingDisplay = (greeting) => {
    const isArabic = /[\u0600-\u06FF]/.test(greeting);
    textEl.textContent = greeting;
    if (isArabic) {
      textEl.setAttribute('dir', 'rtl');
      textEl.setAttribute('lang', 'ar');
      textEl.style.fontFamily = '"Plus Jakarta Sans", "Segoe UI", Tahoma, Arial, sans-serif';
    } else {
      textEl.removeAttribute('dir');
      textEl.removeAttribute('lang');
      textEl.style.fontFamily = '';
    }
  };

  setGreetingDisplay(list[0]);

  const finishPreloader = () => {
    const tl = gsap.timeline({
      onComplete: () => {
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden', 'true');
        lenis?.start();
        onComplete?.();
      },
    });

    tl.to(
      textEl.parentElement,
      {
        opacity: 0,
        y: -18,
        duration: 0.25,
        ease: 'power2.in',
      },
      0
    )
      .to(
        overlay,
        {
          y: -(h + curveDepth),
          duration: 0.58,
          ease: 'power3.inOut',
        },
        0.06
      )
      .to(
        pathEl,
        {
          attr: { d: flatPath },
          duration: 0.58,
          ease: 'power3.inOut',
        },
        0.06
      );
  };

  gsap.fromTo(
    textEl.parentElement,
    { opacity: 0, y: 10 },
    {
      opacity: 1,
      y: 0,
      duration: 0.22,
      ease: 'power2.out',
      onComplete: () => {
        const cycleNext = () => {
          index += 1;
          if (index >= list.length) {
            finishPreloader();
            return;
          }
          setGreetingDisplay(list[index]);
          const isFinal = index === list.length - 1;
          gsap.delayedCall(isFinal ? 0.55 : 0.27, cycleNext);
        };
        gsap.delayedCall(list.length === 1 ? 0.55 : 0.28, cycleNext);
      },
    }
  );
}
