/* What's on my desk: the tools sit on a desk; picking one up opens what it's used for.
   When nobody has touched the desk yet, one tool at a time lifts a little to invite a click. */
(() => {
  const desk = document.getElementById('desk');
  const pop = document.getElementById('toolPop');
  if (!desk || !pop) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // name, mark, tile colour, mark colour, line (her own words), pieces [src, caption], link
  const TOOLS = [
    ['Illustrator', 'Ai', '#FF9A00', '#1a0a00', 'Logos, marks, the one-line wave',
      [['assets/hd/va-logo.webp', 'Valueattics Re mark'], ['assets/hd/lk-logo.webp', 'Lakshya ’25 mark']], ['valueattics.html', 'How the wave was drawn']],
    ['Photoshop', 'Ps', '#31A8FF', '#001e36', 'Ad heroes and retouching',
      [['assets/hd/ad-save-bonus.webp', 'Save your bonus'], ['assets/hd/ad-new-car.webp', 'Buying a new car?'], ['assets/hd/ad-more-coverage.webp', 'More coverage, less expense']], ['motor-ads.html', 'The motor ad system']],
    ['After Effects', 'Ae', '#9999FF', '#00005B', 'Icon loops and ad bumpers', [], null],
    ['Figma', 'Fi', '#F2F0EA', '#171717', 'Master layouts and grids',
      [['assets/hd/ad-expiring.webp', 'One master layout…'], ['assets/hd/ad-credit-score.webp', '…many messages'], ['assets/hd/ad-puc.webp', 'Same bones, new offer']], ['motor-ads.html', 'One layout, many ads']],
    ['Affinity', 'Af', '#7E4DD2', '#fff', 'Print files and packaging',
      [['assets/home/rasotsav-14.jpg', 'Rasotsav snack boxes'], ['assets/more/doc-car.webp', 'Policy document cover']], ['policy-docs.html', 'The policy documents']],
    ['Claude', 'Cl', '#D97757', '#fff', 'Prompt pipeline for the icon family',
      [['assets/hd/3d-firstaid.webp', ''], ['assets/hd/3d-document.webp', ''], ['assets/hd/3d-motor-claim.webp', ''], ['assets/hd/3d-card-shield.webp', '']], ['icons-3d.html', 'The 3D icon family']],
    ['Higgsfield AI', 'Hf', '#D7FF3A', '#111', '3D renders and motion tests',
      [['assets/hd/3d-uncle.webp', ''], ['assets/hd/3d-travel.webp', ''], ['assets/hd/3d-dumbbell.webp', '']], ['icons-3d.html', 'The 3D icon family']],
    ['Canva', 'Ca', '#00C4CC', '#00262a', 'Templates the team can edit', [], null],
    ['Google Stitch', 'St', '#4285F4', '#fff', 'Fast layout drafts', [], null],
    ['Pen + paper', '✎', '#F4B942', '#171717', 'Where every route starts', [], null],
  ];
  // where each one lies on the desk: x%, y%, tilt
  const SPOT = [[11, 30, -9], [30, 24, 6], [49, 31, -4], [68, 22, 8], [82, 44, -6],
                [16, 72, 5], [35, 66, -7], [55, 74, 4], [74, 67, -5], [90, 74, 7]];

  desk.innerHTML = TOOLS.map(([n, m, bg, fg], i) => {
    const [x, y, r] = SPOT[i];
    const pen = m === '✎';
    return `<button type="button" class="tool${pen ? ' pad' : ''}" data-i="${i}" aria-haspopup="dialog"
      style="--x:${x}%;--y:${y}%;--r:${r}deg;--bg:${bg};--fg:${fg}">
      <span class="ic">${pen ? '<i></i><i></i><i></i><em>✎</em>' : m}</span><span class="nm">${n}</span></button>`;
  }).join('') + '<span class="desk-note" aria-hidden="true">kill most<br>routes</span><span class="desk-ring" aria-hidden="true"></span>';

  const tools = [...desk.querySelectorAll('.tool')];
  const chip = pop.querySelector('#tpChip'), nm = pop.querySelector('#tpName'), ln = pop.querySelector('#tpLine');
  const gal = pop.querySelector('#tpGal'), go = pop.querySelector('#tpGo');
  let from = null;

  function open(i) {
    const [n, m, bg, fg, line, pieces, link] = TOOLS[i];
    from = tools[i];
    chip.textContent = m; chip.style.background = bg; chip.style.color = fg;
    nm.textContent = n; ln.textContent = line;
    gal.innerHTML = pieces.length
      ? pieces.map(([src, cap], k) => `<figure style="--k:${k}"><img src="${src}" alt="${cap || n + ' work'}" loading="lazy"${/3d-/.test(src) ? ' class="cut"' : ''}>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`).join('')
      : `<p class="tp-empty">${m === '✎' ? 'Every brief starts as a mess of thumbnails on paper. Most of them never leave the notebook.' : 'Part of the everyday kit.'}</p>`;
    gal.dataset.n = pieces.length;
    if (link) { go.hidden = false; go.href = link[0]; go.textContent = link[1] + ' →'; } else go.hidden = true;
    pop.showModal();
    if (!still) {
      const t = from.getBoundingClientRect(), box = pop.querySelector('.tp-in'), b = box.getBoundingClientRect();
      box.animate([
        { transform: `translate(${t.left + t.width / 2 - (b.left + b.width / 2)}px,${t.top + t.height / 2 - (b.top + b.height / 2)}px) scale(.15)`, opacity: 0 },
        { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    stopHint();
  }
  function close() {
    if (!pop.open) return;
    if (still || !from) { pop.close(); return; }
    const t = from.getBoundingClientRect(), box = pop.querySelector('.tp-in'), b = box.getBoundingClientRect();
    box.animate([{ transform: 'none', opacity: 1 },
      { transform: `translate(${t.left + t.width / 2 - (b.left + b.width / 2)}px,${t.top + t.height / 2 - (b.top + b.height / 2)}px) scale(.15)`, opacity: 0 }],
      { duration: 300, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => pop.close();
  }
  desk.addEventListener('click', e => { const b = e.target.closest('.tool'); if (b) open(+b.dataset.i); });
  pop.addEventListener('click', e => { if (e.target === pop || e.target.closest('.tp-x')) close(); });
  pop.addEventListener('cancel', e => { e.preventDefault(); close(); });
  pop.addEventListener('close', () => { if (from) from.focus({ preventScroll: true }); });

  // invite: one tool at a time lifts until the desk is touched
  let hint = 0, hintT = 0;
  const ring = desk.querySelector('.desk-ring');
  function stopHint() { clearInterval(hintT); hintT = 0; tools.forEach(t => t.classList.remove('nudge')); ring.classList.remove('on'); }
  if (!still) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !hintT && !desk.dataset.touched) {
        hintT = setInterval(() => {
          tools.forEach(t => t.classList.remove('nudge'));
          const t = tools[hint++ % tools.length]; t.classList.add('nudge');
          ring.style.left = t.style.getPropertyValue('--x'); ring.style.top = t.style.getPropertyValue('--y');
          ring.classList.remove('on'); void ring.offsetWidth; ring.classList.add('on');
        }, 2200);
      } else if (!e.isIntersecting) stopHint();
    }), { threshold: .4 });
    io.observe(desk);
    desk.addEventListener('pointerenter', () => { desk.dataset.touched = 1; stopHint(); });
    desk.addEventListener('focusin', () => { desk.dataset.touched = 1; stopHint(); });
  }
})();
