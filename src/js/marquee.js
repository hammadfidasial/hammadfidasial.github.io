import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let cleanupMarquee = null;

/**
 * Infinite hero marquee that drifts continuously and smoothly reverses
 * direction based on vertical scroll direction via ScrollTrigger.
 * Returns a cleanup callback for route unmounts.
 */
export function initMarquee() {
  if (cleanupMarquee) {
    cleanupMarquee();
    cleanupMarquee = null;
  }

  const track = document.getElementById('hero-marquee-track');
  if (!track) return () => {};

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return () => {};

  let xPercent = 0;
  let direction = -1; // scroll down => -1 (left), scroll up => +1 (right)
  const baseSpeed = 0.045;
  const scrollState = { boost: 0 };

  const trigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 0,
    end: 'max',
    onUpdate(self) {
      if (self.direction !== 0) {
        direction = self.direction * -1;
      }
      const velocityBoost = Math.min(Math.abs(self.getVelocity()) / 900, 1.8);
      gsap.to(scrollState, {
        boost: velocityBoost,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: true,
        onComplete: () => {
          gsap.to(scrollState, {
            boost: 0,
            duration: 0.6,
            ease: 'power2.out',
          });
        },
      });
    },
  });

  const tick = () => {
    if (document.documentElement.classList.contains('motion-paused')) return;
    const dt = gsap.ticker.deltaRatio(60);
    xPercent += (baseSpeed + scrollState.boost * 0.08) * direction * dt;

    if (xPercent <= -50) {
      xPercent += 50;
    } else if (xPercent > 0) {
      xPercent -= 50;
    }

    gsap.set(track, { xPercent });
  };

  gsap.ticker.add(tick);

  cleanupMarquee = () => {
    gsap.ticker.remove(tick);
    trigger.kill();
  };

  return cleanupMarquee;
}
