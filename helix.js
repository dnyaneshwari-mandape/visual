/* Landing hero: "I design brands, 3D icon systems and ad campaigns." Scrolling winds the work up a helix around the
   name (cards bent onto a cylinder, riding the spiral like film) while the background warms
   through her palette and darkens into About, which slides up over the end of it.
   Three.js; without WebGL or with reduced motion the page shows the name and About. */
import * as THREE from 'three';

const section = document.querySelector('.hlx');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (section) {
  splitName();
  (window.introDone || Promise.resolve()).then(() => section.classList.add('go'));
  if (!reduce) {
    try { start(); } catch (err) { console.warn('helix off:', err); document.documentElement.classList.remove('hlx-on'); }
  }
}

/* headline letters rise out of a blur, word by word so lines only wrap between words;
   the italic "brands" moves as one piece */
function splitName() {
  let i = 0;
  const word = w => `<span class="word" style="display:inline-block;white-space:nowrap">${[...w].map(c => `<span class="ch" style="--i:${i++}">${c}</span>`).join('')}</span>`;
  section.querySelectorAll('.w-top, .w-bottom').forEach(line => {
    line.innerHTML = [...line.childNodes].map(n => n.nodeType === 3
      ? n.textContent.split(/(\s+)/).map(t => /^\s+$/.test(t) ? ' ' : t ? word(t) : '').join('')
      : `<i class="ch" style="--i:${i++}">${n.textContent}</i>`).join('');
    line.setAttribute('aria-hidden', 'true');
  });
  const h1 = section.querySelector('.hlx-name');
  h1.setAttribute('aria-label', 'I design brands, 3D icon systems and ad campaigns.');
}

function start() {
  const canvas = section.querySelector('.hlx-gl');
  const stage = section.querySelector('.hlx-stage');
  const lineTop = section.querySelector('.w-top'), lineBottom = section.querySelector('.w-bottom');
  const nameBox = section.querySelector('.hlx-name');
  const fades = [...section.querySelectorAll('.hlx-hey, .hlx-intro, .hlx-scroll')];
  const glow = section.querySelector('.hlx-glow');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, .1, 200);
  document.documentElement.classList.add('hlx-on');

  // ---- eleven 16:9 covers: the four projects, four more pieces, and three fillers: [image, link]
  const COVER = {
    va:     ['assets/cards/wide-valueattics.webp', 'valueattics.html'],
    d3:     ['assets/cards/wide-3d-language.webp', 'icons-3d.html'],
    motor:  ['assets/cards/wide-motor.webp', 'motor-ads.html'],
    lak:    ['assets/cards/wide-lakshya.webp', 'lakshya.html'],
    prod:   ['assets/cards/wide-product-design.webp', 'https://dnyaneshwarimandape.in/'],
    ai:     ['assets/cards/wide-ai.webp', null],
    system: ['assets/cards/wide-element-store.webp', null],
    wip:    ['assets/cards/wide-design-in-progress.webp', null],
    icon:   ['assets/cards/wide-icon-system.webp', null],     // fillers, not tied to a project
    wall:   ['assets/cards/wide-brand-wall.webp', null],
    type:   ['assets/cards/wide-type-voice.webp', null],
  };
  // the ribbon runs the set twice; the second pass is shuffled so no two covers sit next to each other twice
  const PASS_ONE = ['va', 'wall', 'd3', 'prod', 'motor', 'icon', 'lak', 'ai', 'type', 'system', 'wip'];
  const PASS_TWO = ['motor', 'type', 'wip', 'va', 'icon', 'prod', 'lak', 'wall', 'ai', 'd3', 'system'];
  const WORK = [...PASS_ONE, ...PASS_TWO].map(k => COVER[k]);

  // ---- helix: radius 12, two turns, rising 28 units; a small dip half way gives it a sway
  const R = 12, TURNS = 2, RISE = 28, Y0 = -16, DIP = 2.5, DIP_AT = 2 * Math.PI;
  const PITCH = RISE / (TURNS * 2 * Math.PI);
  const SEG = Math.sqrt(R * R + PITCH * PITCH);          // arc length per radian
  const LEN = TURNS * 2 * Math.PI * SEG;
  const GAP = .45;
  const CH = 4.3, CW = CH * 16 / 9;                      // every cover is 16:9 and keeps its whole frame
  const helixY = a => { const t = (a - DIP_AT) / 2; return Y0 + a * PITCH - DIP * Math.exp(-t * t); };
  const helixDY = a => { const t = (a - DIP_AT) / 2; return PITCH + DIP * t * Math.exp(-t * t); };
  const PIN = () => innerWidth < 768 ? 2 : 3;            // screens of scroll the hero stays pinned

  // background: canvas, then amber, coral and blue tints, then About's near-black
  // stops are fractions of the way to where About starts rising, so it always arrives on the same dark
  const STOPS = [[0, '#FAFAF8'], [.2, '#FBEFCF'], [.4, '#F9DCCB'], [.6, '#DDE5F7'], [.8, '#4A4E6A'], [.96, '#121214']]
    .map(([p, c]) => [p, new THREE.Color(c)]);
  const bg = new THREE.Color();
  const bgAt = p => {
    for (let i = 1; i < STOPS.length; i++) if (p <= STOPS[i][0]) {
      const [p0, c0] = STOPS[i - 1], [p1, c1] = STOPS[i];
      const t = (p - p0) / (p1 - p0), s = t * t * (3 - 2 * t);
      return bg.copy(c0).lerp(c1, s);
    }
    return bg.copy(STOPS[STOPS.length - 1][1]);
  };

  const cardTexture = (src, tile, aspect) => {
    const c = document.createElement('canvas');
    c.width = aspect > 1 ? 1280 : 640; c.height = Math.round(c.width / aspect);
    const g = c.getContext('2d');
    g.fillStyle = tile || '#E9E4DC'; g.fillRect(0, 0, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      // photos fill the card; cut-out renders sit on their tile with room around them
      const s = tile ? Math.min(c.width / img.width, c.height / img.height) * .78
                     : Math.max(c.width / img.width, c.height / img.height);
      const w = img.width * s, h = img.height * s;
      g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      tex.needsUpdate = true;
      renderer.initTexture(tex);                         // upload now, not mid-scroll
    };
    img.src = src;
    return tex;
  };

  const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const FS = `
    uniform sampler2D uMap; uniform float uOpacity; uniform vec2 uSize; uniform float uRadius;
    varying vec2 vUv;
    void main() {
      if (uOpacity <= 0.001) discard;
      vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
      vec2 p = (vUv - 0.5) * uSize, q = abs(p) - uSize * 0.5 + uRadius;
      float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - uRadius;
      float edge = 1.0 - smoothstep(-0.02, 0.02, d);
      vec4 c = texture2D(uMap, uv);
      gl_FragColor = vec4(c.rgb, c.a * edge * uOpacity);
      #include <colorspace_fragment>
    }`;

  // ---- ribbon cards: a strip of vertices re-laid along the spiral every frame
  const COLS = 64;
  const textures = new Map();                            // the repeat reuses the same eight pictures
  const ribbons = WORK.map(([src, href, tile]) => {
    const cw = CW, ch = CH;
    const geo = new THREE.PlaneGeometry(1, 1, COLS, 1);
    const uv = geo.attributes.uv;
    for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix <= COLS; ix++) uv.setXY(iy * (COLS + 1) + ix, ix / COLS, 1 - iy);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide,
      uniforms: { uMap: { value: textures.get(src) || textures.set(src, cardTexture(src, tile, cw / ch)).get(src) }, uOpacity: { value: 1 }, uSize: { value: new THREE.Vector2(cw, ch) }, uRadius: { value: .22 } },
    });
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false; m.visible = false; m.userData = { href, hover: 1, cw, ch };
    scene.add(m);
    return m;
  });
  const offs = [0];                                      // where each card starts along the ribbon
  ribbons.forEach(m => offs.push(offs[offs.length - 1] + m.userData.cw + GAP));
  const C = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function lay(mesh, pos, k) {
    const { cw, ch } = mesh.userData, P = mesh.geometry.attributes.position, w = cw * k, h = ch * k, startS = pos + cw / 2 - w / 2;
    for (let ix = 0; ix <= COLS; ix++) {
      const a = (startS + ix / COLS * w) / SEG, ca = Math.cos(a), sa = Math.sin(a);
      C.set(R * ca, helixY(a), R * sa);
      T.set(-R * sa, helixDY(a), R * ca).normalize();
      N.copy(UP).addScaledVector(T, -UP.dot(T)).normalize();   // "up" within the cylinder wall
      P.setXYZ(ix, C.x + N.x * h / 2, C.y + N.y * h / 2, C.z + N.z * h / 2);
      P.setXYZ(COLS + 1 + ix, C.x - N.x * h / 2, C.y - N.y * h / 2, C.z - N.z * h / 2);
    }
    P.needsUpdate = true;
    mesh.material.uniforms.uSize.value.set(w, h);
  }

  // ---- layout
  let W = 0, H = 0, pinLen = 1, top = 0, aboutAt = .67;
  function layout() {
    W = innerWidth; H = innerHeight;
    const narrow = W < 768, mid = W < 1200;
    camera.fov = narrow ? 58 : mid ? 54 : 52;
    camera.aspect = W / H;
    camera.position.set(0, 0, narrow ? 30 : mid ? 24 : 22);
    camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    renderer.setSize(W, H, false);
    pinLen = H * PIN();
    section.style.height = pinLen + H + 'px';             // About slides over the last screen
    aboutAt = 1 - H / pinLen;                             // progress at which About starts rising
    top = section.offsetTop;
  }
  layout();
  addEventListener('resize', layout);
  if (document.fonts) document.fonts.ready.then(layout);
  addEventListener('load', layout);

  // ---- hover and click on the ribbon
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let pointer = false, hovered = null;
  stage.addEventListener('pointermove', e => { pointer = true; mouse.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); });
  stage.addEventListener('pointerleave', () => { pointer = false; });
  canvas.addEventListener('click', () => { if (hovered && hovered.userData.href) location.href = hovered.userData.href; });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io3 = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let last = performance.now(), sp = clamp((scrollY - top) / pinLen), parked = false;

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .1); last = now;
    const y = scrollY - top;
    if (y > pinLen + H * 1.5) {                           // well past the hero: stop drawing
      if (!parked) { ribbons.forEach(m => { m.visible = false; }); renderer.render(scene, camera); parked = true; }
      return;
    }
    parked = false;
    // scroll is followed with a little glide so wheel steps don't jump
    const target = clamp(y / pinLen);
    sp += (target - sp) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - sp) < 1e-4) sp = target;
    const p = sp;

    const e = clamp(p / aboutAt);                          // 0 at the top, 1 when About starts rising
    stage.style.backgroundColor = '#' + bgAt(e).getHexString();
    glow.style.opacity = clamp((e - .78) / .2).toFixed(3);

    // ribbon: the train of cards enters at the bottom of the spiral and leaves at the top
    const r = clamp(p / .96);
    const train = offs[WORK.length];
    const lead = -train * .45 + r * (LEN + train * .45);   // half the train is already climbing at the first scroll
    hovered = null;
    if (pointer && p > 0 && p < 1) {
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(ribbons.filter(m => m.visible), false);
      if (hit.length) hovered = hit[0].object;
    }
    canvas.style.cursor = hovered && hovered.userData.href ? 'pointer' : '';
    const ease = 1 - Math.pow(.001, dt);
    ribbons.forEach((m, i) => {
      const pos = lead + offs[i], cw = m.userData.cw;
      m.visible = p > 0 && pos >= 0 && pos <= LEN - cw;
      if (!m.visible) return;
      m.userData.hover += ((m === hovered ? 1.12 : 1) - m.userData.hover) * ease;
      // cards fade in where they enter the spiral and out where they leave it
      m.material.uniforms.uOpacity.value = clamp(pos / 3) * clamp((LEN - cw - pos) / 3);
      lay(m, pos, m.userData.hover);
    });

    // the two lines slide past each other, then clear before the background turns dark
    const slide = io3(clamp(e / .6)), leave = io3(clamp((e - .55) / .35));
    const shift = slide * W * (W < 768 ? .14 : .2) + leave * W * .9;
    lineTop.style.transform = `translate3d(${shift.toFixed(1)}px,0,0)`;
    lineBottom.style.transform = `translate3d(${(-shift).toFixed(1)}px,0,0)`;
    nameBox.style.opacity = (1 - leave).toFixed(3);
    fades.forEach(el => {
      const o = clamp(1 - e * 5);
      if (e > 0) el.classList.add('hlx-fade');
      el.style.opacity = e > 0 ? o.toFixed(3) : '';
      el.style.pointerEvents = o < .2 ? 'none' : '';
    });

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
