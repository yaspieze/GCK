// Small progressive enhancements; content stays visible without JavaScript.
document.addEventListener('DOMContentLoaded', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.section-heading, .release, .side-pages a, .pagehead, .song, .card');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.04 });
  document.documentElement.classList.add('motion-ready');
  items.forEach((item, i) => {
    item.classList.add('enter');
    item.style.setProperty('--delay', `${(i % 3) * 45}ms`);
    observer.observe(item);
  });
  // Never leave content hidden after a jump to a song.
  const revealHash = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) { target.classList.add('visible'); observer.unobserve(target); }
  };
  revealHash();
  window.addEventListener('hashchange', revealHash);
});
