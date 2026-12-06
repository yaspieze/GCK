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

  // Latest YouTube upload: official channel RSS, read through a CORS JSON feed.
  const latest = document.getElementById('latest-video');
  if (latest) {
    const img = latest.querySelector('img');
    const CACHE_KEY = 'gk-latest-upload';
    let current = 'ZtXKeUXGTCs'; // fallback baked into the page
    const apply = id => {
      if (!id || id === current) return;
      current = id;
      latest.href = `https://www.youtube.com/watch?v=${id}`;
      img.src = `https://i.ytimg.com/vi/${id}/sddefault.jpg`;
      const high = new Image();
      high.onload = () => { img.src = high.src; };
      high.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    };
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && cached.id && Date.now() - cached.ts < 21600000) apply(cached.id);
    } catch (error) { /* storage unavailable: network refresh still runs */ }
    const feed = encodeURIComponent('https://www.youtube.com/feeds/videos.xml?channel_id=UCCeZXKy2qtYL8LQ_-TcLNIQ');
    fetch(`https://api.rss2json.com/v1/api.json?rss_url=${feed}`)
      .then(response => response.ok ? response.json() : Promise.reject(response.status))
      .then(data => {
        const item = data && data.status === 'ok' && Array.isArray(data.items) ? data.items[0] : null;
        const match = item && String(item.link || '').match(/[?&]v=([\w-]{11})/);
        if (!match) return;
        apply(match[1]);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ id: match[1], ts: Date.now() })); } catch (error) {}
      })
      .catch(() => { /* keep the baked-in latest video */ });
  }

  // Never leave content hidden after a jump to a song.
  const revealHash = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) { target.classList.add('visible'); observer.unobserve(target); }
  };
  revealHash();
  window.addEventListener('hashchange', revealHash);
});
