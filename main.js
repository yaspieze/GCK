// Progressive enhancements: the latest upload and gentle, optional motion.
document.addEventListener('DOMContentLoaded', () => {
  initLatestSong();
  initPageMotion();
});

async function initLatestSong() {
  const link = document.querySelector('[data-latest-song]');
  if (!link) return;

  const image = link.querySelector('img');
  const channelId = link.dataset.channelId;
  if (!image || !/^UC[A-Za-z0-9_-]{22}$/.test(channelId)) return;

  // The real thumbnail and watch link in the HTML work immediately if the feed is unavailable.
  let current = {
    videoId: link.dataset.videoId,
    title: link.dataset.videoTitle,
    publishedAt: Date.parse(link.dataset.publishedAt)
  };
  let revision = 0;
  const cacheKey = `gck-latest-youtube-v1:${channelId}`;
  const refreshAfter = 10 * 60 * 1000;

  function isValid(record) {
    return record && /^[A-Za-z0-9_-]{11}$/.test(record.videoId)
      && typeof record.title === 'string' && record.title.length <= 500
      && Number.isFinite(record.publishedAt) && record.publishedAt > 0
      && record.publishedAt <= Date.now() + 5 * 60 * 1000;
  }

  // Only swap the thumbnail AND its destination once a new image has loaded.
  async function show(record) {
    if (!isValid(record) || record.publishedAt < current.publishedAt) return;
    current = record;
    const thisRevision = ++revision;
    const root = `https://i.ytimg.com/vi/${record.videoId}/`;
    for (const filename of ['maxresdefault.jpg', 'sddefault.jpg', 'hqdefault.jpg']) {
      const src = root + filename;
      const loaded = await preloadThumbnail(src);
      if (thisRevision !== revision) return;
      if (!loaded) continue;
      image.src = src;
      image.alt = `Watch ${record.title || 'GlitchecalKatt’s latest video'} on YouTube`;
      link.href = `https://www.youtube.com/watch?v=${record.videoId}`;
      link.dataset.videoId = record.videoId;
      current = record;
      return;
    }
    // Keep the already-visible thumbnail if YouTube's image CDN is unavailable.
  }

  let cached;
  try {
    cached = JSON.parse(localStorage.getItem(cacheKey));
  } catch (_) { /* Storage may be disabled. The section still works. */ }
  if (isValid(cached) && cached.publishedAt >= current.publishedAt) {
    void show(cached);
    const age = Date.now() - cached.checkedAt;
    if (age >= 0 && age < refreshAfter) return;
  }

  // Public YouTube Atom feed, converted to browser-readable JSON. No API key.
  // API reference: https://rss2json.com/docs
  const feed = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(endpoint, {
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) return;
    const data = await response.json();
    if (data.status !== 'ok' || !Array.isArray(data.items)) return;

    const records = data.items.map(item => {
      try {
        const url = new URL(item.link);
        let videoId;
        if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
          videoId = url.searchParams.get('v');
          if (!videoId && url.pathname.startsWith('/shorts/')) videoId = url.pathname.split('/')[2];
        } else if (url.hostname === 'youtu.be') {
          videoId = url.pathname.slice(1);
        }
        let date = String(item.pubDate || '').trim();
        // rss2json returns UTC dates without the timezone suffix.
        if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(date)) date = date.replace(' ', 'T') + 'Z';
        const title = String(item.title || 'GlitchecalKatt’s latest video')
          .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").slice(0, 500);
        return { videoId, title, publishedAt: Date.parse(date) };
      } catch (_) { return null; }
    }).filter(isValid).sort((a, b) => b.publishedAt - a.publishedAt);

    const latest = records[0];
    if (!latest || latest.publishedAt < current.publishedAt) return;
    latest.checkedAt = Date.now();
    try { localStorage.setItem(cacheKey, JSON.stringify(latest)); } catch (_) { /* Optional cache. */ }
    await show(latest);
  } catch (_) {
    // Timeouts, rate limits and offline visits leave the saved thumbnail intact.
  } finally {
    clearTimeout(timeout);
  }
}

function preloadThumbnail(src) {
  return new Promise(resolve => {
    const preview = new Image();
    let settled = false;
    const finish = ok => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      preview.onload = preview.onerror = null;
      resolve(ok);
    };
    const timeout = setTimeout(() => finish(false), 4500);
    // Missing YouTube thumbnails sometimes return a 120px placeholder with HTTP 200.
    preview.onload = () => finish(preview.naturalWidth > 120);
    preview.onerror = () => finish(false);
    preview.src = src;
  });
}

function initPageMotion() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.section-heading, .latest-song-link, .release, .side-pages a, .pagehead, .song, .card');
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
}
