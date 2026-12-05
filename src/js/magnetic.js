import gsap from 'gsap';

/**
 * Initializes magnetic pointer attraction via gsap.quickTo on [data-magnetic]
 * elements, inner parallax on [data-magnetic-text], and reliable circular
 * bottom-to-top #455CE9 hover fills on .magnetic-fill-btn elements.
 * Safe to re-run after dynamic route transitions (skips already-bound elements).
 * @param {ParentNode} [root=document]
 */
export function initMagnetic(root = document) {
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const elements = root.querySelectorAll('[data-magnetic]');

  elements.forEach((el) => {
    if (el.dataset.magneticBound === '1') return;
    el.dataset.magneticBound = '1';

    const textEl = el.querySelector('[data-magnetic-text]');
    const fillEl = el.querySelector('.btn-fill');
    const strength = parseFloat(el.dataset.magneticStrength || '0.35');
    const textStrength = parseFloat(el.dataset.magneticTextStrength || String(strength * 0.65));

    if (supportsFinePointer) {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.85, ease: 'elastic.out(1, 0.3)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.85, ease: 'elastic.out(1, 0.3)' });

      const textXTo = textEl
        ? gsap.quickTo(textEl, 'x', { duration: 0.85, ease: 'elastic.out(1, 0.3)' })
        : null;
      const textYTo = textEl
        ? gsap.quickTo(textEl, 'y', { duration: 0.85, ease: 'elastic.out(1, 0.3)' })
        : null;

      el.addEventListener('mousemove', (e) => {
        if (document.documentElement.classList.contains('motion-paused')) return;
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);

        xTo(relX * strength);
        yTo(relY * strength);

        if (textXTo && textYTo) {
          textXTo(relX * textStrength);
          textYTo(relY * textStrength);
        }
      });

      el.addEventListener('mouseleave', () => {
        xTo(0);
        yTo(0);
        if (textXTo && textYTo) {
          textXTo(0);
          textYTo(0);
        }
      });
    }

    if (fillEl) {
      gsap.set(fillEl, { yPercent: 100 });

      el.addEventListener('mouseenter', () => {
        gsap.killTweensOf(fillEl);
        gsap.fromTo(
          fillEl,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.4, ease: 'power2.out' }
        );
      });

      el.addEventListener('mouseleave', () => {
        gsap.killTweensOf(fillEl);
        gsap.to(fillEl, {
          yPercent: -100,
          duration: 0.35,
          ease: 'power2.in',
          onComplete: () => gsap.set(fillEl, { yPercent: 100 }),
        });
      });

      el.addEventListener('pointercancel', () => {
        gsap.killTweensOf(fillEl);
        gsap.set(fillEl, { yPercent: 100 });
      });
    }
  });
}
