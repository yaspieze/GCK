// GlitchecalKatt — shared behaviour: reveal, music filter, lightbox
document.addEventListener('DOMContentLoaded', () => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // music filters
  const btns = document.querySelectorAll('.filters button');
  const songs = document.querySelectorAll('[data-cat]');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.remove('on')); b.classList.add('on');
    const f = b.dataset.filter;
    songs.forEach(s => {
      const show = f === 'all' || s.dataset.cat.split(' ').includes(f);
      s.style.display = show ? '' : 'none';
    });
  }));

  // lightbox
  const lb = document.getElementById('lightbox');
  if (lb) {
    const img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
    document.querySelectorAll('.gitem').forEach(g => g.addEventListener('click', () => {
      const im = g.querySelector('img');
      img.src = im.src; img.alt = im.alt;
      cap.textContent = g.querySelector('.cap h3').textContent + ' — ' + g.querySelector('.cap p').textContent;
      lb.classList.add('open');
    }));
    lb.addEventListener('click', () => lb.classList.remove('open'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('open'); });
  }
});
