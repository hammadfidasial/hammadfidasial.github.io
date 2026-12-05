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
    const strength = parseFloat(el.dataset.magneticStrength || '0.3');
    const textStrength = parseFloat(el.dataset.magneticTextStrength || String(strength * 0.65));

    if (supportsFinePointer) {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.42, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.42, ease: 'power3.out' });

      const textXTo = textEl
        ? gsap.quickTo(textEl, 'x', { duration: 0.42, ease: 'power3.out' })
        : null;
      const textYTo = textEl
        ? gsap.quickTo(textEl, 'y', { duration: 0.42, ease: 'power3.out' })
        : null;

      el.addEventListener('mousemove', (e) => {
        if (document.documentElement.classList.contains('motion-paused')) return;
        const rect = el.getBoundingClientRect();
        const curX = Number(gsap.getProperty(el, 'x')) || 0;
        const curY = Number(gsap.getProperty(el, 'y')) || 0;
        const neutralCenterX = rect.left + rect.width / 2 - curX;
        const neutralCenterY = rect.top + rect.height / 2 - curY;

        const relX = e.clientX - neutralCenterX;
        const relY = e.clientY - neutralCenterY;

        const minDim = Math.min(rect.width, rect.height);
        const maxShift = minDim <= 64 ? Math.min(7, Math.floor(minDim * 0.14)) : Math.min(26, Math.floor(minDim * 0.25));

        const targetX = Math.max(-maxShift, Math.min(maxShift, relX * strength));
        const targetY = Math.max(-maxShift, Math.min(maxShift, relY * strength));

        xTo(targetX);
        yTo(targetY);

        if (textXTo && textYTo) {
          textXTo(Math.max(-maxShift, Math.min(maxShift, relX * textStrength)));
          textYTo(Math.max(-maxShift, Math.min(maxShift, relY * textStrength)));
        }
      });

      const resetMagnet = () => {
        xTo(0);
        yTo(0);
        if (textXTo && textYTo) {
          textXTo(0);
          textYTo(0);
        }
      };

      el.addEventListener('mouseleave', resetMagnet);
      el.addEventListener('pointercancel', resetMagnet);
    }

    if (fillEl) {
      let isFillHovered = false;
      gsap.set(fillEl, { yPercent: 100 });

      el.addEventListener('mouseenter', () => {
        if (isFillHovered) return;
        isFillHovered = true;
        gsap.killTweensOf(fillEl);
        gsap.fromTo(
          fillEl,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.38, ease: 'power2.out' }
        );
      });

      el.addEventListener('mouseleave', () => {
        if (!isFillHovered) return;
        isFillHovered = false;
        gsap.killTweensOf(fillEl);
        gsap.to(fillEl, {
          yPercent: -100,
          duration: 0.32,
          ease: 'power2.in',
          onComplete: () => {
            if (!isFillHovered) gsap.set(fillEl, { yPercent: 100 });
          },
        });
      });

      el.addEventListener('pointercancel', () => {
        isFillHovered = false;
        gsap.killTweensOf(fillEl);
        gsap.set(fillEl, { yPercent: 100 });
      });
    }
  });
}
