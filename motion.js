/* Motion layer for the landing page. Loaded in <head> so the intro can hold the hero
   until the curtain lifts. Does nothing when the visitor asks for reduced motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let introDone = Promise.resolve();
  if (reduce) { window.introDone = introDone; return; }
  document.documentElement.classList.add('mo');

  /* intro curtain: once per visit, about 0.6s */
  let seen = false;
  try { seen = sessionStorage.getItem('dm-intro') === '1'; sessionStorage.setItem('dm-intro', '1'); } catch (e) {}
  if (!seen && !location.hash) {
    introDone = new Promise(res => {
      document.addEventListener('DOMContentLoaded', () => {
        const c = document.createElement('div');
        c.className = 'curtain'; c.setAttribute('aria-hidden', 'true');
        c.innerHTML = '<div class="c-in"><span class="dev" lang="mr">ज्ञानेश्वरी</span><span class="ct">visual portfolio</span></div>';
        document.body.appendChild(c);
        const lift = () => { c.classList.add('out'); setTimeout(res, 350); setTimeout(() => c.remove(), 1100); };
        const t = setTimeout(lift, 600);
        c.addEventListener('click', () => { clearTimeout(t); lift(); }, { once: true });
      });
    });
  }
  window.introDone = introDone;

  /* coming back from a case page: the header shrinks back into its card */
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return;
    let from = '';
    try { from = sessionStorage.getItem('vt-from') || ''; } catch (err) {}
    const prev = (window.navigation && navigation.activation && navigation.activation.from && navigation.activation.from.url) || '';
    if (!from || !prev.split(/[?#]/)[0].endsWith('/' + from)) return;
    const a = document.querySelector(`a.chap[href="${from}"], a.story[href="${from}"]`);
    if (!a) return;
    const r = a.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    a.style.viewTransitionName = 'case-card';
    e.viewTransition.finished.finally(() => { a.style.viewTransitionName = ''; });
  });

  document.addEventListener('DOMContentLoaded', () => {
    const $ = (s, r = document) => [...r.querySelectorAll(s)];
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const once = (els, cb, opts = { threshold: .2 }) => {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } }), opts);
      els.forEach(el => io.observe(el));
    };

    /* scroll progress */
    const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);

    /* headings: split each line so it can rise out of a mask */
    $('h2.big').forEach(h => {
      const lines = h.innerHTML.split(/<br\s*\/?>/i);
      h.innerHTML = lines.map((l, i) => `<span class="ln"><span style="--i:${i}">${l}</span></span>`).join('');
      h.classList.add('split');
      if (!h.classList.contains('rv')) once([h], el => el.classList.add('in'));
    });

    /* wipe-in images */
    const wipes = $('.more figure, .about-band img, .tools .win img');
    wipes.forEach(w => w.classList.add('wipe'));
    once(wipes, el => el.classList.add('in'), { threshold: .25 });

    /* toolkit: two rows that drift on their own and speed up with the scroll.
       Scrolling up flips them (pattern: "Scroll Based Velocity" on 21st.dev) */
    const tracks = $('.marquee-track').map(t => {
      const clone = [...t.children].map(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; });
      t.append(...clone);
      const m = { el: t, dir: +t.dataset.dir || 1, x: 0, hover: false, k: 1 };
      t.parentElement.addEventListener('pointerenter', () => m.hover = true);
      t.parentElement.addEventListener('pointerleave', () => m.hover = false);
      return m;
    });
    let lastY = scrollY, vel = 0, flip = 1;

    /* experience: a beam fills the line as you read, each dot lights when it passes */
    const tl = document.querySelector('.timeline');
    const tlItems = $('.timeline .tl-item, .timeline .tl-role');


    /* say hi: giant wordmark */
    const hi = document.querySelector('.hi .wrap');
    const foot = hi && hi.querySelector('.foot');
    if (foot) {
      const g = document.createElement('div');
      g.className = 'giant'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = [...'Dnyaneshwari'].map((c, i) => `<i class="${i === 2 || i === 3 ? 's' : ''}" style="--i:${i}">${c}</i>`).join('');
      hi.insertBefore(g, foot);
      once([g], el => el.classList.add('in'), { threshold: .3 });
    }

    /* 1. card to case page: the card you click grows into the case page's header, and its
       picture flies to the same picture there (cross-document view transition) */
    const clearVT = () => $('[data-vt]').forEach(el => { el.style.viewTransitionName = ''; el.removeAttribute('data-vt'); });
    const nameVT = (el, n) => { if (el) { el.style.viewTransitionName = n; el.setAttribute('data-vt', ''); } };
    document.addEventListener('click', e => {
      const a = e.target.closest('a.chap, a.story, a.wh-card');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      clearVT();
      const img = a.querySelector('.vis img, .pic img, img');
      nameVT(a, 'case-card'); nameVT(img, 'case-img');
      try {
        sessionStorage.setItem('vt-img', img ? img.src.split('/').pop() : '');
        sessionStorage.setItem('vt-from', a.getAttribute('href'));
      } catch (err) {}
    });
    addEventListener('pageshow', clearVT);

    /* about: work strip drops in the first time it is seen */
    once($('.strip'), el => el.classList.add('in'), { threshold: .2 });

    /* 2. about: the highlight paints across "stayed." and the figures count up */
    const about = document.querySelector('.about .copy');
    if (about) {
      about.querySelectorAll('p').forEach(p => {
        p.innerHTML = p.innerHTML.replace(/(\d[\d,]*)(\+|-odd)/g, (m, num, sfx) => `<span class="cnt" data-to="${num.replace(/,/g, '')}">${num}</span>${sfx}`);
      });
      const mk = about.querySelector('.mark'); if (mk) mk.classList.add('draw');
      const cnts = $('.cnt', about);
      cnts.forEach(c => c.textContent = '0');
      once([about], () => {
        if (mk) mk.classList.add('in');
        const t0 = performance.now();
        const run = now => {
          const k = Math.min(1, (now - t0) / 1600), e = 1 - Math.pow(1 - k, 4);
          cnts.forEach(c => c.textContent = Math.round(+c.dataset.to * e).toLocaleString('en-IN'));
          if (k < 1) requestAnimationFrame(run);
        };
        setTimeout(() => requestAnimationFrame(run), 300);
      }, { threshold: .35 });
    }

    /* 3. work stories: text lines rise in as a card arrives; the pictures inside drift
       slower than the card (stacking itself is handled on the page) */
    const chapEls = $('.chap');
    once(chapEls, el => el.classList.add('in'), { threshold: .3 });
    const chapVis = chapEls.map(c => ({ c, layers: [...c.querySelectorAll('.vis > .px')] }));

    /* 4. say hi: email copies to the clipboard with a small note */
    const toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
    let toastT = 0;
    const say = msg => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2200); };
    $('a[href^="mailto:"]').forEach(a => a.addEventListener('click', () => {
      const mail = a.getAttribute('href').slice(7);
      if (navigator.clipboard) navigator.clipboard.writeText(mail).then(() => say('Email copied: ' + mail), () => {});
    }));
    const footSpan = document.querySelector('.hi .foot span');
    if (footSpan) footSpan.innerHTML = footSpan.innerHTML.replace(/([\w.+-]+@[\w-]+\.[\w.]+)/, '<button type="button" class="copy-mail" title="Copy email">$1</button>');
    const cm = document.querySelector('.copy-mail');
    if (cm) cm.addEventListener('click', () => navigator.clipboard && navigator.clipboard.writeText(cm.textContent).then(() => say('Email copied: ' + cm.textContent), () => {}));
    const giantL = $('.giant i');

    /* 5. nav: slips away while reading down, returns on the way up; a pill marks the section */
    const navEl = document.getElementById('nav');
    const navLinks = navEl ? [...navEl.querySelectorAll('.links a[href^="#"]')] : [];
    const navPill = document.createElement('span'); navPill.className = 'nav-pill';
    if (navLinks.length) navLinks[0].parentNode.appendChild(navPill);
    const navSecs = navLinks.map(a => document.querySelector(a.getAttribute('href')));
    let navY = scrollY, navOn = null;

    /* 6. Devanagari name writes itself: outline first, ink follows */
    const dev = null; // the hero name is animated by helix.js
    if (dev) {
      const t = dev.textContent.trim();
      dev.innerHTML = `<span class="dv-o" aria-hidden="true">${t}</span><span class="dv-f">${t}</span>`;
      dev.classList.add('write');
    }

    /* 8. process: a line runs through the steps as you read them */
    const procLine = document.createElement('div'); procLine.className = 'proc-line'; procLine.setAttribute('aria-hidden', 'true');
    const stepsEl = document.querySelector('.proc .steps');
    if (stepsEl) stepsEl.prepend(procLine);
    const stepEls = stepsEl ? [...stepsEl.querySelectorAll('.step')] : [];

    /* custom cursor */
    let cx = -100, cy = -100, px = -100, py = -100;
    let cur;
    if (fine) {
      cur = document.createElement('div'); cur.className = 'cur'; cur.innerHTML = '<b></b>'; document.body.appendChild(cur);
      const label = cur.firstChild;
      addEventListener('pointermove', e => { cx = e.clientX; cy = e.clientY; }, { passive: true });
      document.addEventListener('pointerover', e => {
        const t = e.target.closest('.chap, .story, .more figure, .wh-card');
        const drag = !!t && t.classList.contains('wh-card');
        cur.classList.toggle('view', drag); if (drag) label.textContent = 'drag';
        cur.classList.toggle('ring', !!t && !drag);   /* over a card the dot opens into a thin ring, no label */
      });
      document.addEventListener('pointerdown', () => cur.classList.add('down'));
      document.addEventListener('pointerup', () => cur.classList.remove('down'));

      /* cards lean towards the pointer: the picture drifts the other way and a soft light follows it */
      let act = null, raf = 0, lx = 0, ly = 0;
      const lean = (el, x, y) => {
        el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3));
        el.style.setProperty('--mx', ((x + 1) * 50).toFixed(1) + '%'); el.style.setProperty('--my', ((y + 1) * 50).toFixed(1) + '%');
      };
      const apply = () => {
        raf = 0; if (!act) return;
        const r = act.getBoundingClientRect();
        lean(act, Math.max(-1, Math.min(1, (lx - r.left) / r.width * 2 - 1)), Math.max(-1, Math.min(1, (ly - r.top) / r.height * 2 - 1)));
      };
      const settle = () => { if (act) { act.style.setProperty('--px', 0); act.style.setProperty('--py', 0); } act = null; };
      document.addEventListener('pointermove', e => {
        lx = e.clientX; ly = e.clientY;
        const t = e.target.closest('.chap, .story');
        if (t !== act) { settle(); act = t; }
        if (act && !raf) raf = requestAnimationFrame(apply);
      }, { passive: true });
      document.addEventListener('pointerleave', settle);
      document.addEventListener('pointerleave', () => cur.classList.add('hide'));
      document.addEventListener('pointerenter', () => cur.classList.remove('hide'));
    }

    /* one loop for everything tied to scroll or pointer */
    let fr = 0;
    const tick = () => {
      fr++;
      const vh = innerHeight, y = scrollY;

      /* ---- read phase: every layout read happens here, before any style write, so the
         browser lays the page out once per frame instead of once per element ---- */
      const chapR = chapVis.map(({ c }, i) => {
        const r = c.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return null;
        const next = chapEls[i + 1];
        return { r, h: c.offsetHeight, nextTop: next ? next.getBoundingClientRect().top : null };
      });
      const giantR = giantL.length && fine ? [...giantL].map(l => l.getBoundingClientRect()) : null;
      const navTops = navEl ? navSecs.map(sec => sec ? sec.getBoundingClientRect().top : Infinity) : null;
      const stepsR = stepsEl ? stepsEl.getBoundingClientRect() : null;
      const tlR = tl ? tl.getBoundingClientRect() : null;
      const tlTops = tl ? tlItems.map(it => it.getBoundingClientRect().top) : null;
      const maxScroll = document.documentElement.scrollHeight - vh;

      /* ---- write phase ---- */
      bar.style.setProperty('--p', clamp(y / maxScroll));

      // stories: pictures drift slower than the card while it comes in and while the next covers it
      chapVis.forEach(({ layers }, i) => {
        const d = chapR[i]; if (!d) return;
        const enter = clamp((vh - d.r.top) / vh);
        const cover = d.nextTop !== null ? clamp(1 - (d.nextTop - 84) / d.h) : 0;
        layers.forEach((l, j) => {
          const m = [1, .55, 1.35][j % 3];
          l.style.translate = `0 ${(((1 - enter) * 70 - cover * 50) * m).toFixed(1)}px`;
        });
      });

      // footer wordmark: letters near the cursor swell and lift
      if (giantR) {
        giantL.forEach((l, i) => {
          const r = giantR[i];
          if (r.bottom < 0 || r.top > vh) return;
          const d = Math.hypot(cx - (r.left + r.width / 2), (cy - (r.top + r.height / 2)) * 1.4);
          const k = Math.max(0, 1 - d / 260), e = k * k * (3 - 2 * k);
          const cur0 = +(l.dataset.k || 0), nk = cur0 + (e - cur0) * .18;
          l.dataset.k = nk.toFixed(3);
          l.style.scale = (1 + nk * .22).toFixed(3);
          l.style.translate = `0 ${(-nk * 14).toFixed(1)}px`;
        });
      }

      // nav
      if (navEl) {
        const dy = y - navY; navY = y;
        if (y < vh * .6 || dy < -4) navEl.classList.remove('away');
        else if (dy > 6 && !document.body.classList.contains('menu-open')) navEl.classList.add('away');
        let on = -1;
        navTops.forEach((top, i) => { if (top < vh * .45) on = i; });
        if (on !== navOn) {
          navOn = on;
          navLinks.forEach((a, i) => a.classList.toggle('on', i === on));
          if (on < 0) navPill.style.opacity = 0;
          else {
            const a = navLinks[on];
            navPill.style.opacity = 1;
            navPill.style.width = a.offsetWidth + 'px';
            navPill.style.transform = `translateX(${a.offsetLeft}px)`;
          }
        }
      }

      // process line
      if (stepsR) {
        const pr = clamp((vh * .8 - stepsR.top) / (vh * .6));
        procLine.style.setProperty('--p', pr.toFixed(3));
        stepEls.forEach((st, i) => st.classList.toggle('lit', pr >= (i + .5) / stepEls.length));
      }

      // marquee
      const dy = y - lastY; lastY = y;
      vel += (dy - vel) * .12;
      if (Math.abs(dy) > 1) flip = dy > 0 ? 1 : -1;
      tracks.forEach(m => {
        if (!m.w || fr % 90 === 0) m.w = m.el.scrollWidth / 2; const w = m.w; if (!w) return;
        m.k += ((m.hover ? 0 : 1) - m.k) * .08;
        m.x -= (0.45 + Math.min(Math.abs(vel), 60) * .12) * m.dir * flip * m.k;
        if (m.x <= -w) m.x += w; if (m.x > 0) m.x -= w;
        m.el.style.transform = `translate3d(${m.x.toFixed(2)}px,0,0)`;
      });

      // timeline beam
      if (tlR) {
        const reach = vh * .62 - tlR.top;
        tl.style.setProperty('--beam', clamp(reach / tlR.height).toFixed(3));
        tlItems.forEach((it, i) => it.classList.toggle('lit', tlTops[i] - tlR.top < reach));
      }

      if (cur) {
        px += (cx - px) * .22; py += (cy - py) * .22;
        cur.style.transform = `translate(${px}px,${py}px)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
})();
