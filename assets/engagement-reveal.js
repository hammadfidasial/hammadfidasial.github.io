if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const itemObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ target, intersectionRatio }) => {
      if (intersectionRatio < .12) return;
      target.classList.add('has-entered');
      observer.unobserve(target);
    });
  }, { threshold: .12 });

  document.querySelectorAll('[data-engagement-reveal]').forEach((item) => {
    const delay = Number(item.dataset.engagementReveal) * 90;
    item.style.setProperty('--reveal-delay', `${delay}ms`);
    item.classList.add('engagement-reveal');
    itemObserver.observe(item);
  });
}
