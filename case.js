// shared behaviour for case wireframes: notes toggle, reveal on scroll, progress bar.
(() => {
  const t = document.getElementById('tgl');
  if (t) t.onclick = () => {
    const on = document.body.classList.toggle('notes');
    t.setAttribute('aria-pressed', on);
    t.textContent = 'notes: ' + (on ? 'on' : 'off');
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.rv,[data-in]').forEach(el => io.observe(el));
  const p = document.querySelector('.cprog');
  const hooks = (window.caseScroll = window.caseScroll || []);
  let tk = false;
  function frame() {
    const H = document.documentElement.scrollHeight - innerHeight;
    if (p) p.style.width = (scrollY / H * 100) + '%';
    hooks.forEach(f => f());
  }
  addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { frame(); tk = false; }); } }, { passive: true });
  addEventListener('resize', frame);
  addEventListener('load', frame);
  window.caseFrame = frame;
})();
// progress 0..1 of an element scrolled through (for pinned sections)
window.pinProgress = el => {
  const r = el.getBoundingClientRect();
  return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
};
window.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
