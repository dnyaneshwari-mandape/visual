/* My desk: one top-down desk holds both the toolkit and the way I work.
   The laptop's dock carries the apps; the objects around it are the five steps of the process.
   Everything clickable opens a card. Sizes are in em, and 1em = 1% of the desk's width,
   so the whole scene scales as one picture. */
(() => {
  const desk = document.getElementById('desk');
  const pop = document.getElementById('toolPop');
  if (!desk || !pop) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FIGMA = '<svg viewBox="0 0 38 57" aria-hidden="true"><path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>';

  // ---- what each click opens: name, chip, chip bg, chip fg, line, pieces [src, caption], link, extra art
  const APPS = [
    ['Illustrator', 'Ai', '#330000', '#FF9A00', 'Logos, marks, the one-line wave',
      [['assets/hd/va-logo.webp', 'Valueattics Re mark'], ['assets/hd/lk-logo.webp', 'Lakshya ’25 mark']], ['valueattics.html', 'How the wave was drawn']],
    ['Photoshop', 'Ps', '#001E36', '#31A8FF', 'Ad heroes and retouching',
      [['assets/hd/ad-save-bonus.webp', 'Save your bonus'], ['assets/hd/ad-new-car.webp', 'Buying a new car?'], ['assets/hd/ad-more-coverage.webp', 'More coverage, less expense']], ['motor-ads.html', 'The motor ad system']],
    ['After Effects', 'Ae', '#00005B', '#9999FF', 'Icon loops and ad bumpers', [], null],
    ['Figma', FIGMA, '#1E1E1E', '#fff', 'Master layouts and grids',
      [['assets/hd/ad-expiring.webp', 'One master layout…'], ['assets/hd/ad-credit-score.webp', '…many messages'], ['assets/hd/ad-puc.webp', 'Same bones, new offer']], ['motor-ads.html', 'One layout, many ads']],
    ['Affinity', 'Af', '#2B1B4E', '#B98CFF', 'Print files and packaging',
      [['assets/home/rasotsav-14.jpg', 'Rasotsav snack boxes'], ['assets/more/doc-car.webp', 'Policy document cover']], ['policy-docs.html', 'The policy documents']],
    ['Claude', '✳', '#D97757', '#fff', 'Prompt pipeline for the icon family',
      [['assets/hd/3d-firstaid.webp', ''], ['assets/hd/3d-document.webp', ''], ['assets/hd/3d-motor-claim.webp', ''], ['assets/hd/3d-card-shield.webp', '']], ['icons-3d.html', 'The 3D icon family']],
    ['Higgsfield AI', 'Hf', '#111', '#D7FF3A', '3D renders and motion tests',
      [['assets/hd/3d-uncle.webp', ''], ['assets/hd/3d-travel.webp', ''], ['assets/hd/3d-dumbbell.webp', '']], ['icons-3d.html', 'The 3D icon family']],
    ['Canva', 'Ca', '#00C4CC', '#fff', 'Templates the team can edit', [], null],
    ['Google Stitch', 'St', '#fff', '#4285F4', 'Fast layout drafts', [], null],
  ];
  const STEPS = [
    ['Read the brief twice', '01', 'Then ask the question nobody wrote down.', [], null,
      '<div class="tp-sticky">what does the buyer need to feel?</div>'],
    ['Moodboard', '02', 'Find the feeling before the font.',
      [['assets/va/va04.jpg', 'Valueattics icon tiles'], ['assets/hd/lk-trophy-gold.webp', 'Lakshya trophy'], ['assets/home/rasotsav-14.jpg', 'Rasotsav boxes']], null],
    ['Kill most routes', '03', 'Three or four ideas go up. One survives.', [], null,
      '<div class="tp-routes"><b class="x">A</b><b class="x">B</b><b class="ok">C ✓</b><b class="x">D</b></div>'],
    ['Write the rules', '04', 'So the next 100 pieces don’t need me.', [], ['valueattics.html', 'The Valueattics system'],
      '<svg class="tp-grid" viewBox="0 0 200 120" role="img" aria-label="The Valueattics wave mark on its construction grid"><rect width="200" height="120" fill="#070059"/><g stroke="#5DC0F9" stroke-opacity=".35" stroke-width=".6" fill="none"><path d="M0 30H200M0 60H200M0 90H200M40 0V120M80 0V120M120 0V120M160 0V120"/><circle cx="100" cy="60" r="50"/></g><path d="M52 28 L78 80 Q83 90 88 80 L108 40 Q113 30 118 40 L146 96" fill="none" stroke="#FFBB00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'],
    ['Take it outside', '05', 'Walls, phones, stages, bags. If it breaks, back to step 4.',
      [['assets/va/va01.jpg', 'Valueattics office wall'], ['assets/hd/ad-save-bonus.webp', 'On the phone'], ['assets/hd/lk-stickers.webp', 'At the summit']], null],
  ];
  const PEN = ['Pen + paper', '✎', '#F4B942', '#171717', 'Where every route starts', [], null,
    '<p class="tp-empty">Every brief starts as a mess of thumbnails on paper. Most of them never leave the notebook.</p>'];
  const ITEMS = [...APPS, ...STEPS, PEN];
  const S = APPS.length, P = ITEMS.length - 1;          // first step index, pen index

  const appIcon = ([n, m, bg, fg], i) =>
    `<button type="button" class="app" data-i="${i}" data-n="${n}" aria-label="${n}" aria-haspopup="dialog" style="--bg:${bg};--fg:${fg}">${m}</button>`;
  const tag = (t, cls = '') => `<span class="tag ${cls}" aria-hidden="true">${t}</span>`;

  desk.innerHTML = `
  <div class="scene">
    <div class="obj mat" style="--x:36;--y:50"></div>
    <div class="obj deco plant" style="--x:2;--y:97"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="obj deco ruler" style="--x:34;--y:96;--r:-2"></div>

    <div class="obj lap" style="--x:36;--y:49">
      <div class="lap-screen"><div class="disp">
        <div class="menubar"><i></i><span>Figma</span><span>File</span><span>Edit</span><span>View</span><em>10:24</em></div>
        <div class="win"><div class="wbar"><i></i><i></i><i></i><span>Motor ads · master layout</span></div>
          <div class="wbody"><div class="layers"><i></i><i></i><i></i><i></i><i></i></div>
          <div class="canvas"><img src="assets/hd/ad-save-bonus.webp" alt=""><img src="assets/hd/ad-new-car.webp" alt=""><img src="assets/hd/ad-more-coverage.webp" alt=""></div></div></div>
        <nav class="dock" aria-label="The apps I work in">${APPS.map(appIcon).join('')}</nav>
      </div></div>
      <div class="lap-hinge"></div>
      <div class="lap-base"><div class="keys"></div><div class="pad"></div></div>
      ${tag('the apps I live in ↓', 't-apps')}
    </div>

    <button type="button" class="obj hit cup" data-i="${P}" aria-label="Pen + paper" aria-haspopup="dialog" style="--x:8;--y:22;--r:0">
      <span class="stick pencil" style="--a:-58deg"></span><span class="stick pen" style="--a:-20deg"></span><span class="stick marker" style="--a:-96deg"></span>
      <span class="rim"><i style="--c:#F4B942;--p:28% 40%"></i><i style="--c:#EF6C63;--p:58% 30%"></i><i style="--c:#4F7CFF;--p:44% 62%"></i><i style="--c:#2a2a2a;--p:66% 58%"></i></span>
      ${tag('pen + paper first')}
    </button>

    <button type="button" class="obj hit book" data-i="${S}" aria-label="01 Read the brief twice" aria-haspopup="dialog" style="--x:9;--y:66;--r:-6">
      <span class="spiral"></span>
      <svg class="scrib" viewBox="0 0 100 120" aria-hidden="true"><g fill="none" stroke="#5a6170" stroke-width="1.3" stroke-linecap="round">
        <rect x="10" y="12" width="36" height="28" rx="2"/><rect x="54" y="12" width="36" height="28" rx="2"/><rect x="10" y="50" width="36" height="28" rx="2"/><rect x="54" y="50" width="36" height="28" rx="2"/>
        <path d="M16 30 q8 -14 16 0 t12 -4M60 22h24M60 28h16M16 64c6-8 14 8 22-2M60 70l10-12 10 12"/><path d="M12 92h70M12 100h54M12 108h62" stroke="#c9d6e8"/></g></svg>
      <span class="sticky">what does the buyer need to <u>feel</u>?</span>
      ${tag('01 the brief')}
    </button>

    <button type="button" class="obj hit board" data-i="${S + 1}" aria-label="02 Moodboard" aria-haspopup="dialog" style="--x:72;--y:21;--r:3">
      <span class="pol" style="--r2:-8deg"><img src="assets/va/va04.jpg" alt=""></span>
      <span class="pol" style="--r2:5deg"><img src="assets/hd/lk-trophy-gold.webp" alt=""></span>
      <span class="pol" style="--r2:-2deg"><img src="assets/home/rasotsav-14.jpg" alt=""></span>
      ${tag('02 moodboard')}
    </button>

    <div class="obj deco mug" style="--x:93;--y:17"><span class="coffee"></span><span class="handle"></span><span class="steam"></span></div>

    <button type="button" class="obj hit routes" data-i="${S + 2}" aria-label="03 Kill most routes" aria-haspopup="dialog" style="--x:69;--y:58;--r:-4">
      <span class="card x" style="--r2:-14deg;--dx:-4em">A</span><span class="card x" style="--r2:-5deg;--dx:-1.4em">B</span>
      <span class="card x" style="--r2:6deg;--dx:1.4em">D</span><span class="card ok" style="--r2:-1deg;--dx:0em;--dy:-1.6em">C</span>
      ${tag('03 kill most routes')}
    </button>

    <button type="button" class="obj hit guide" data-i="${S + 3}" aria-label="04 Write the rules" aria-haspopup="dialog" style="--x:77;--y:88;--r:8">
      <svg viewBox="0 0 100 70" aria-hidden="true"><path d="M26 18 L40 46 Q43 52 46 46 L56 26 Q59 20 62 26 L76 54" fill="none" stroke="#FFBB00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <b>Brand guidelines</b><small>v2 · do not improvise</small>
      ${tag('04 write the rules')}
    </button>

    <button type="button" class="obj hit phone" data-i="${S + 4}" aria-label="05 Take it outside" aria-haspopup="dialog" style="--x:90;--y:57;--r:9">
      <span class="glass"><img src="assets/hd/ad-save-bonus.webp" alt=""></span>
      ${tag('05 take it outside')}
    </button>

    <div class="obj deco swatch" style="--x:96;--y:93;--r:-20"><i style="--c:#F4B942;--k:0"></i><i style="--c:#EF6C63;--k:1"></i><i style="--c:#4F7CFF;--k:2"></i><i style="--c:#22B8A2;--k:3"></i><i style="--c:#171717;--k:4"></i></div>
  </div>`;

  // ---- the card
  const chip = pop.querySelector('#tpChip'), nm = pop.querySelector('#tpName'), ln = pop.querySelector('#tpLine');
  const gal = pop.querySelector('#tpGal'), go = pop.querySelector('#tpGo');
  let from = null;

  function open(i, el) {
    const it = ITEMS[i], step = i >= S && i < P;
    const [n, m, bg, fg, line, pieces, link, art] = step ? [it[0], it[1], '#F4B942', '#171717', it[2], it[3], it[4], it[5]] : it;
    from = el;
    chip.innerHTML = m; chip.style.background = bg; chip.style.color = fg;
    chip.classList.toggle('num', step);
    nm.textContent = n; ln.textContent = line;
    const figs = pieces.map(([src, cap], k) => `<figure style="--k:${k}"><img src="${src}" alt="${cap || n}" loading="lazy"${/3d-/.test(src) ? ' class="cut"' : ''}>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`).join('');
    gal.innerHTML = art ? `<div class="tp-art">${art}</div>${figs}` : figs || '<p class="tp-empty">Part of the everyday kit.</p>';
    gal.dataset.n = art ? 1 : pieces.length;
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
  desk.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) open(+b.dataset.i, b); });
  pop.addEventListener('click', e => { if (e.target === pop || e.target.closest('.tp-x')) close(); });
  pop.addEventListener('cancel', e => { e.preventDefault(); close(); });
  pop.addEventListener('close', () => { if (from) from.focus({ preventScroll: true }); });

  // ---- until someone touches the desk, one thing at a time lifts to invite a click
  const hits = [...desk.querySelectorAll('.hit, .app')];
  let hint = 0, hintT = 0;
  function stopHint() { clearInterval(hintT); hintT = 0; hits.forEach(t => t.classList.remove('nudge')); }
  if (!still) {
    const order = [desk.querySelector('.app'), ...desk.querySelectorAll('.hit')];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !hintT && !desk.dataset.touched) {
        hintT = setInterval(() => {
          hits.forEach(t => t.classList.remove('nudge'));
          order[hint++ % order.length].classList.add('nudge');
        }, 1800);
      } else if (!e.isIntersecting) stopHint();
    }), { threshold: .4 });
    io.observe(desk);
    const touch = () => { desk.dataset.touched = 1; stopHint(); };
    desk.addEventListener('pointerenter', touch);
    desk.addEventListener('focusin', touch);
  }
})();
