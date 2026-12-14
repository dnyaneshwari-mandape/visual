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


// next-project card grows as it arrives and carries over into the next page's header;
// pictures open larger on click
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nx = document.querySelector('a.next');
  if (nx && !still) {
    nx.classList.add('nx-in');
    const hooks = (window.caseScroll = window.caseScroll || []);
    const step = () => {
      const r = nx.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + 40)));
      nx.style.setProperty('--k', k.toFixed(3));
    };
    hooks.push(step); step();
    nx.addEventListener('click', () => {
      nx.style.viewTransitionName = 'case-card';
      try { sessionStorage.setItem('vt-img', ''); } catch (err) {}
    });
    addEventListener('pageshow', () => { nx.style.viewTransitionName = ''; });
  }

  const pics = [...document.querySelectorAll('main img, section img, figure img')]
    .filter(i => !i.closest('a, button, .cmp, [role="slider"], .msgs, .marq, .track') && i.naturalWidth !== 1);
  if (!pics.length) return;
  const box = document.createElement('div');
  box.className = 'lbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Larger picture');
  box.innerHTML = '<img alt=""><button type="button" aria-label="Close">×</button>';
  document.body.appendChild(box);
  const big = box.querySelector('img'), x = box.querySelector('button');
  let from = null;
  const open = img => {
    from = img; big.src = img.currentSrc || img.src; big.alt = img.alt;
    const r = img.getBoundingClientRect();
    box.classList.add('on');
    if (!still) {
      const b = big.getBoundingClientRect();
      if (b.width) big.animate([
        { transform: `translate(${r.left + r.width / 2 - (b.left + b.width / 2)}px,${r.top + r.height / 2 - (b.top + b.height / 2)}px) scale(${r.width / b.width})`, opacity: .6 },
        { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    x.focus();
  };
  const close = () => { box.classList.remove('on'); if (from) from.focus({ preventScroll: true }); };
  pics.forEach(img => {
    img.classList.add('zoomable'); img.tabIndex = 0;
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
  });
  box.addEventListener('click', e => { if (e.target !== big) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('on')) close(); });
})();
