// Loaded in <head> of each case page on the site, so the handlers exist before the first
// paint. The page holds that paint until the header is parsed (link rel=expect).

// arriving from a card on the landing page: the card grows into this header and its picture
// flies to the same picture here; leaving for the landing page reverses it
(() => {
  const H = () => document.querySelector('header.hero, header#cover');
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    let src = '';
    try { src = sessionStorage.getItem('vt-img'); sessionStorage.removeItem('vt-img'); } catch (err) {}
    if (src === null || src === undefined) return;
    const head = H(); if (!head) return;
    head.style.viewTransitionName = 'case-card';
    const img = src && [...document.images].find(i => i.src.split('/').pop() === src && i.getBoundingClientRect().top < innerHeight);
    if (img) img.style.viewTransitionName = 'case-img';
    e.viewTransition.finished.finally(() => { head.style.viewTransitionName = ''; if (img) img.style.viewTransitionName = ''; });
  });
  addEventListener('pageswap', e => {
    if (!e.viewTransition || !e.activation) return;
    const to = e.activation.entry.url.split(/[?#]/)[0];
    const head = H();
    if (!head || !/\/(index\.html)?$/.test(to) || head.getBoundingClientRect().bottom < 0) return;
    head.style.viewTransitionName = 'case-card';
  });
  addEventListener('pageshow', () => { const head = H(); if (head) head.style.viewTransitionName = ''; });
})();
