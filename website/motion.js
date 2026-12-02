/* RE:OTAKU — scroll reveal + gentle scroll scrubbing. */
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const root = document.documentElement;
  root.classList.add('motion');

  const targets = Array.from(
    document.querySelectorAll(
      [
        '.section-head',
        '.next-status',
        '.next-card',
        '.next-arch',
        '.next-note',
        '.manga-showcase figure',
        '.manga-showcase > div',
        '.changelog .faq-list details',
        '.download-card',
        '.download-extras',
        '.community-card',
        '.feature-lines > div',
        '.tv-benefits > div',
        '.quick-showcase figure',
        '.cinema',
      ].join(','),
    ),
  );

  targets.forEach((el, i) => {
    el.setAttribute('data-reveal', '');
    el.style.setProperty('--d', `${(i % 6) * 55}ms`);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }

  // Safety net: reveal what is already on screen even if the observer is
  // throttled (background tab) or never fires.
  const revealInView = () => {
    const vh = window.innerHeight || 1;
    for (const el of targets) {
      if (el.classList.contains('is-in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('is-in');
    }
  };

  window.addEventListener('load', () => window.setTimeout(revealInView, 600));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) revealInView();
  });

  const scrubEls = Array.from(document.querySelectorAll('.hero-stage, .manga-showcase figure, .cinema'));
  scrubEls.forEach((el) => el.setAttribute('data-scrub', ''));

  let ticking = false;
  const clamp = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);

  const updateScrub = () => {
    ticking = false;
    const vh = window.innerHeight || 1;
    for (const el of scrubEls) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) continue;
      el.style.setProperty('--scrub', clamp((vh - r.top) / (vh + r.height)).toFixed(4));
    }
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateScrub);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrub();
})();
