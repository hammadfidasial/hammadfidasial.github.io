import gsap from 'gsap';

let isWiping = false;

/**
 * Curved black SVG page-wipe transition for client-side route switches.
 * Enters from bottom with a curved arc, displays "• <RouteLabel>" at center,
 * invokes `onSwap` while covered, then exits upward with a curved bottom arc.
 * @param {Object} options
 * @param {string} options.label
 * @param {Function} options.onSwap
 * @param {import('lenis').default} [options.lenis]
 */
export function runPageWipe({ label, onSwap, lenis } = {}) {
  const overlay = document.getElementById('page-wipe');
  const svgEl = document.getElementById('page-wipe-svg');
  const pathEl = document.getElementById('page-wipe-path');
  const labelWrap = document.getElementById('page-wipe-label-wrap');
  const labelEl = document.getElementById('page-wipe-label');

  const motionPaused =
    document.documentElement.classList.contains('motion-paused') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!overlay || !svgEl || !pathEl || !labelWrap || !labelEl || motionPaused) {
    onSwap?.();
    return;
  }

  if (isWiping) return;
  isWiping = true;

  const w = window.innerWidth;
  const h = window.innerHeight;
  const curveDepth = Math.min(280, Math.round(h * 0.28));
  const topBase = 300;
  const botBase = topBase + h;

  svgEl.setAttribute('viewBox', `0 0 ${w} ${h + 600}`);

  const enterCurvedPath = `M0 ${topBase} Q${w / 2} ${topBase - curveDepth} ${w} ${topBase} L${w} ${botBase} Q${w / 2} ${botBase} 0 ${botBase} Z`;
  const flatFullPath = `M0 ${topBase} Q${w / 2} ${topBase} ${w} ${topBase} L${w} ${botBase} Q${w / 2} ${botBase} 0 ${botBase} Z`;
  const exitCurvedPath = `M0 ${topBase} Q${w / 2} ${topBase} ${w} ${topBase} L${w} ${botBase} Q${w / 2} ${botBase + curveDepth} 0 ${botBase} Z`;

  labelEl.textContent = label || 'Home';
  lenis?.stop();

  overlay.style.display = 'flex';
  overlay.setAttribute('aria-hidden', 'false');

  gsap.set(overlay, { y: h + topBase });
  gsap.set(pathEl, { attr: { d: enterCurvedPath } });
  gsap.set(labelWrap, { opacity: 0, y: 16 });

  const tl = gsap.timeline({
    onComplete: () => {
      overlay.style.display = 'none';
      overlay.setAttribute('aria-hidden', 'true');
      isWiping = false;
      lenis?.start();
    },
  });

  // 1. Enter from bottom with curved top edge -> settle flat
  tl.to(overlay, { y: 0, duration: 0.55, ease: 'power3.inOut' }, 0)
    .to(pathEl, { attr: { d: flatFullPath }, duration: 0.55, ease: 'power3.inOut' }, 0)
    .to(labelWrap, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.28)
    // 2. Swap DOM while screen is covered
    .add(() => {
      onSwap?.();
    }, 0.56)
    // 3. Exit upward with bowed bottom curve flattening as it clears viewport
    .to(labelWrap, { opacity: 0, y: -18, duration: 0.25, ease: 'power2.in' }, 0.72)
    .set(pathEl, { attr: { d: exitCurvedPath } }, 0.72)
    .to(overlay, { y: -(h + topBase), duration: 0.65, ease: 'power3.inOut' }, 0.75)
    .to(pathEl, { attr: { d: flatFullPath }, duration: 0.65, ease: 'power3.inOut' }, 0.75);
}
