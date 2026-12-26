// 「思いきり、跳べる。」— 白い表計算の画面に「会社」が落ちる。平らなシートは、実は青空に張った網だった。
import * as THREE from './three.module.min.js';
import * as N from './net.js';
import { solid, glyphGeo, block, faceTexture, FONT, PW, PH, PD } from './solids.js';
THREE.ColorManagement.enabled = false;                       // 決めた色を、そのまま画面に出す

/* ───────── 小道具 ───────── */
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const D = Math.PI / 180, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
const up = n => n * N.CD;                                    // 高さも深さも、シートの行で数える
let seed = 11; const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
const el = (tag, text, style) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (style) Object.assign(e.style, style); return e; };
const tog = (e, c, v) => { if (e.classList.contains(c) !== v) e.classList.toggle(c, v); };

/* ───────── 数式バー：見ている場所に応じて、続きが打ち替わる ───────── */
const f2 = $('#f2'), refEl = $('#ref'), bar = $('#bar'), tabBar = $('#tabs'), tabs = $$('#tabs a'), F = { text: null, full: '', n: 0, t: 0 };
function formula(text, cell, now) {
  if (cell && refEl.textContent !== cell) refEl.textContent = cell;
  if (text !== F.text) { F.text = text; F.full = text ? `"${text}")` : '"'; F.n = F.t = 0; }      // 空なら、続きを待つ形で止める
  if (now) { F.n = F.full.length; f2.textContent = F.full; }
}
function typeOn(dt) {
  if (F.n >= F.full.length) return; F.t += dt * 30;
  const n = Math.min(F.full.length, 1 + Math.floor(F.t)); if (n !== F.n) f2.textContent = F.full.slice(0, F.n = n);
}
const tabFor = id => { for (const a of tabs) a.dataset.s.split(' ').includes(id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); };

/* ───────── お問い合わせの一文（この画面の中だけ。送信も保存もしない） ───────── */
const q = $('#q'), hot = window.claude?.hot;
hot?.snapshot?.(() => ({ q: q.value })); hot?.ready?.(d => { if (d?.q) q.value = d.q; });
const askText = () => q.value.trim().replace(/[。．.]$/, '');
$('#ask').addEventListener('submit', e => e.preventDefault());

/* ───────── 白いシート：列と行の見出し、ポインタの下の選択枠 ───────── */
const sheet = $('#sheet'), HEAD = 26, FIRST = 24; let ROW = 32;
const rowAt = e => FIRST + Math.max(0, Math.floor((e.getBoundingClientRect().top - sheet.getBoundingClientRect().top - HEAD) / ROW));
const cellOf = s => s.dataset.ref || 'B' + rowAt(sheet.contains(s) ? s.querySelector('h2') : s);
{
  const hc = el('div'), hr = el('div'), sel = $('#sel'); hc.className = 'hc'; hr.className = 'hr'; hc.ariaHidden = hr.ariaHidden = 'true'; sheet.append(hc, hr);
  const cols = () => innerWidth > 900 ? 12 : innerWidth > 600 ? 6 : 4, side = () => innerWidth > 900 ? 44 : 0;
  const fill = () => {
    ROW = parseFloat(getComputedStyle(root).getPropertyValue('--row')) || 32;
    if (hc.childElementCount !== cols()) hc.replaceChildren(...Array.from({ length: cols() }, (_, i) => el('span', 'ABCDEFGHIJKL'[i])));
    const n = Math.floor((sheet.offsetHeight - HEAD) / ROW); if (hr.childElementCount !== n) hr.replaceChildren(...Array.from({ length: n }, (_, i) => el('span', FIRST + i)));
  };
  fill(); addEventListener('resize', fill); addEventListener('load', fill); document.fonts?.ready.then(fill);
  sheet.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const b = sheet.getBoundingClientRect(), cw = (innerWidth - side()) / cols(), x = e.clientX - side(), y = e.clientY - b.top - HEAD;
    sel.style.opacity = x > 0 && y > 0 && !e.target.closest('.fill,.list,h2,p,img,a') ? 1 : 0;
    sel.style.transform = `translate(${side() + Math.floor(x / cw) * cw}px,${HEAD + Math.floor(y / ROW) * ROW}px)`;
  });
  sheet.addEventListener('pointerleave', () => sel.style.opacity = 0);
}

/* ───────── 動く版か、静かな版か ───────── */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, canvas = $('#sky');
let R = null; try { const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' }); if (context) R = new THREE.WebGLRenderer({ canvas, context, antialias: true }); } catch { R = null; }
if (R) boot().catch(e => { console.error(e); quiet(); }); else quiet();

// 静かな版：全部の内容を、ふつうの縦の紙面で読める形にする
function quiet() {
  window.__boot = true; root.classList.remove('live', 'paper', 'inked'); formula('思いきり、跳べる。', 'B4', true);
  const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const s = e.target.closest('section'); formula(e.target.dataset.f || '', cellOf(s), true); tabFor(s.id); } }, { rootMargin: '-45% 0px -45% 0px' });
  $$('[data-f]').forEach(e => seen.observe(e)); window.__ready = true;
}

async function boot() {
  window.__boot = true;
  if (still) root.classList.remove('live', 'paper', 'inked'); else { root.classList.add('live', 'paper', 'inked'); formula('', 'B4', true); }
  R.outputColorSpace = THREE.LinearSRGBColorSpace;
  // 立体の面に書く字を先に読み込む（遅いときは待ち切らずに始める）
  const all = [...new Set(document.body.textContent + 'いま目指す状態会社0123456789,※')].join(''), wait = ms => new Promise(r => setTimeout(r, ms));
  await Promise.race([Promise.all([document.fonts.load(`900 90px ${FONT}`, all), document.fonts.load(`700 40px ${FONT}`, all), document.fonts.load(`500 15px ${FONT}`, all), document.fonts.load('500 16px "IBM Plex Mono"', '0123456789,')]), wait(2600)]);

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .4, 400); cam.rotation.order = 'YXZ';

  /* ═════════ 物をつくる ═════════ */

  // 空：上は深く、地平はすこし明るい。光の来る側だけ、ほのかに明るむ
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { uIP: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() } },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `uniform mat4 uIP,uIV;varying vec2 p;
void main(){
  vec4 v=uIP*vec4(p,1.,1.);vec3 d=normalize((uIV*vec4(v.xyz/v.w,0.)).xyz);
  vec3 far=vec3(.150,.445,.830),up=vec3(.026,.225,.505),down=vec3(.020,.180,.420);
  vec3 c=d.y>0.?mix(far,up,1.-exp(-d.y*3.1)):mix(far,down,1.-exp(d.y*3.4));
  float s=max(dot(d,normalize(vec3(-.55,.42,-.72))),0.);c+=vec3(.09,.14,.16)*pow(s,5.)*smoothstep(-.35,.25,d.y);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`
  })); sky.frustumCulled = false; sky.renderOrder = -10;

  // シートに入れる数字の絵と、落ちてくる「会社」の影の絵
  const numC = el('canvas'), numT = new THREE.CanvasTexture(numC), shC = el('canvas'), shT = new THREE.CanvasTexture(shC); numT.anisotropy = 8; shC.width = 1024; shC.height = 512;
  const shadowOf = draw => {                                 // 同じ形を少しずつずらして重ね、ぼかす
    const g = shC.getContext('2d'); g.clearRect(0, 0, 1024, 512); g.fillStyle = 'rgba(0,0,0,.034)';
    for (let r = 0; r < 7; r++) for (let a = 0; a < 14; a++) { g.save(); g.translate(512 + Math.cos(a / 14 * 6.283 + r) * r * 6, 256 + Math.sin(a / 14 * 6.283 + r) * r * 6); draw(g); g.restore(); }
    shT.needsUpdate = true;
  };
  shadowOf(g => { g.font = `900 400px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('会社', 0, 6); });

  const paper = N.makePaper(numT, shT), glow = N.makeGlow(), lines = N.makeLines(), knots = N.makeKnots(), cur = N.makeCursor();
  glow.renderOrder = 2; lines.renderOrder = 3; knots.renderOrder = 4; cur.frame.renderOrder = 5;
  const paperSh = paper.material.uniforms.uShadow.value, shade = glow.material.uniforms.uShade.value, dark = glow.material.uniforms.uDark;
  scene.add(sky, paper, glow, lines, knots, cur.frame);

  // 会社：白い紙の上では青、青空の中では白
  const LS = 5, HALF = LS * .47, coMat = solid('#ffffff', '#b4cff6', '#3a74cd'), co = new THREE.Group();
  const blueSet = ['#1557b4', '#0A4EA0', '#052c60'].map(c => new THREE.Color(c)), whiteSet = ['#ffffff', '#b4cff6', '#3a74cd'].map(c => new THREE.Color(c));
  ['会', '社'].forEach((ch, i) => { const m = new THREE.Mesh(glyphGeo(ch, LS, 1.6, .07), coMat); m.position.x = (i - .5) * LS; co.add(m); }); scene.add(co);
  const tint = k => ['uLit', 'uMid', 'uDark'].forEach((u, i) => coMat.uniforms[u].value.lerpColors(blueSet[i], whiteSet[i], k));

  // 数字：着地のたびに舞い、減っていく。残るのは最初の1つだけ
  const ink = [solid('#ffffff', '#b4cff6', '#3a74cd'), solid('#d4e5fd', '#86b2ee', '#2a62b8')], shapes = {}, FIG = '037491582614037698520137';
  const digits = [...FIG].map((ch, i) => {
    const m = new THREE.Mesh(shapes[ch] ||= glyphGeo(ch, 1.6, .56, .035), ink[i % 4 === 1 ? 1 : 0]); m.rotation.order = 'ZXY'; m.visible = false; scene.add(m);
    return { i, m, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: rnd(-1, 1), rz: 0, wx: 0, wy: 0, wz: 0, s: i ? rnd(.82, 1.14) : .86, wait: 0, see: 1, home: 0, go: false, on: false };
  });

  // 主な支援の塊：表は黒い「いま」、裏は白い「目指す状態」。右から左へ並べる
  const WX = [14, 0, -14], WAZ = [-14, 12, -10], AXIS = ['x', 'y', 'x'], TURN = [1, 1, -1], TWIST = [.32, -.3, .3], TILT = [.05, -.055, .045], HB = PH / 2;
  const blocks = [
    [['担当者に聞かないと、', '分からない。'], ['担当が替わっても、', '説明できる。']],
    [['監査で不備を指摘された。', '手順を変える必要があるか。'], ['記録と手順が、', '翌期も社内で使える。']],
    [['何から始めるか、', '決めかねている。'], ['正確な情報を、', '適時に開示できる。']]
  ].map(([a, b], k) => {
    const o = block({ t: faceTexture('いま', a, '#ffffff') }, { t: faceTexture('目指す状態', b, '#0A4EA0') }, AXIS[k]); o.rotation.order = 'YXZ'; o.visible = false; scene.add(o);
    return { o, k, st: 0, y: 24, v: 0, c: 0, l: 0, r: 0, lean: 0, f: 0, touch: 0, go: false };
  });
  let word = null;                                           // お問い合わせで打った言葉の塊

  // 進め方の道のり：[行の数, 横幅の割合]。沈む・跳ぶ、を3回。1行ごとに、目盛りを1つ残す
  const WAVE = [[-3, .13], [3, .15], [-6, .165], [6, .19], [-12, .235], [12, .26]], path = WAVE.map(([n]) => ({ a: 0, b: 0, h: up(n) })), marks = [];
  {
    const g = new THREE.BoxGeometry(.62, .1, .1), m = solid('#ffffff', '#ffffff', '#cfe1fb');
    WAVE.forEach(([n], i) => { n = Math.abs(n); for (let j = 0; j < n; j++) for (const back of i === 5 ? [0] : [0, 1]) { const e = Math.asin((j + .5) / n) / Math.PI, o = new THREE.Mesh(g, m); o.visible = false; scene.add(o); marks.push({ o, i, e: back ? 1 - e : e }); } });
  }

  /* ═════════ 画面の寸法と、カメラの置き場所 ═════════ */
  const L = { keys: [], oy: 0 }, heads = $('#heads'), [colsEl, rowsEl, corner] = heads.children;
  const sec = {}; for (const id of ['top', 'message', 'works', 'sheet', 'flow', 'notes', 'contact']) sec[id] = { e: $('#' + id), y: 0, h: 0 };
  const E = { stage: $('.hero .stage'), if: $('#if'), ans: $('#answer'), intro: $('.intro'), ms: $('.message .stage'), m1: $('.m1'), m2: $('.m2'), m3: $('.m3'), sig: $('.sig'), wh: $('.works-h'), track: $('#works .track'), works: $$('.work'), ws: $('#workStage'), fs: $('#flowStage'), ftrack: $('#flow .track'), fh: $('.flow h2'), steps: $$('.step'), nh: $('.notes h2'), nu: $('.notes ul'), c: $('#contactStage'), desk: $('.desk'), go: $('.go') };
  let dpr = 1, dprMax = 9;

  // 焦点 c を画面の (px,py) に、1単位を pxu ピクセルの大きさで置くカメラ
  // 返す値：[中心x,y,z, 距離, 仰角, 方位, 首の上げ下げ, 画角, 横のずらし, 縦のずらし, 傾き]
  const aim = (c, pxu, elev, az, fov, px, py, roll = 0) => { const k = L.h / 2 / Math.tan(fov * D / 2); return [...c, k / pxu, elev, az, Math.atan((py - L.h / 2) / k) / D, fov, px / L.w * 2 - 1, 0, roll]; };
  const fovAt = (dist, pxu) => 2 * Math.atan(L.h / 2 / (dist * pxu)) / D;                             // その距離から見て、1単位が pxu ピクセルになる画角

  function layout() {
    L.w = canvas.clientWidth || innerWidth; L.h = canvas.clientHeight || innerHeight; L.tall = L.w <= L.h; const P = L.tall ? (a, b) => b : a => a;                 // P(横長, 縦長)
    const css = getComputedStyle(root), num = n => parseFloat(css.getPropertyValue(n)), side = L.w > 900 ? 44 : 0; L.bar = still ? 0 : num('--bar'); L.tabs = still ? 0 : num('--tabs');
    dpr = Math.min(devicePixelRatio || 1, L.w < 900 ? 1.75 : 2, dprMax); R.setPixelRatio(dpr); R.setSize(L.w, L.h, false); cam.aspect = L.w / L.h;
    N.U.uRes.value.set(L.w * dpr, L.h * dpr); N.U.uDpr.value = dpr; L.soft = L.w <= 600 ? 64 : 210; N.U.uSoft.value = L.soft * dpr;
    const vh = L.vh = still ? L.h : E.c.offsetHeight || L.h, bot = vh - L.tabs;

    // 真上から見たときの1マスを、表計算らしい大きさにそろえる。罫線は行・列の見出しの端にぴったり合わせる
    const T = Math.tan(18 * D), ppu = Math.max((L.w <= 600 ? 88 : L.w < 1000 ? 104 : 118) / N.CW, L.w / 53, L.h / 33), top = L.bar + HEAD, cw = N.CW * ppu, cd = N.CD * ppu;
    const nx = Math.round(((side - L.w / 2) / ppu - N.X0) / N.CW), nz = Math.round(((top - L.h / 2) / ppu - N.Z0) / N.CD);
    L.hc = L.h / 2 / ppu / T; L.cx = N.X0 + nx * N.CW - (side - L.w / 2) / ppu; L.cz = N.Z0 + nz * N.CD - (top - L.h / 2) / ppu; L.top = [L.cx, 0, L.cz, L.hc, 90, 0, 0, 36, 0, 0, 0];
    colsEl.replaceChildren(...Array.from({ length: Math.ceil(L.w / cw) }, (_, i) => el('span', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] || '', { left: side + i * cw + 'px', width: cw + 'px' })));
    rowsEl.replaceChildren(...Array.from({ length: side ? Math.ceil(L.h / cd) : 0 }, (_, j) => el('span', j + 1, { top: HEAD + j * cd + 'px', height: cd + 'px' }))); rowsEl.style.display = corner.style.display = side ? '' : 'none';
    const last = Math.floor((bot - top) / cd + .2) - 1; drawNumbers(nx, nz, Math.ceil(L.w / cw) + 1, Math.ceil(L.h / cd) + 1, cw, cd, last);
    if (!still) {                                            // お問い合わせの場所は、表のマス目にぴったり重ねる
      const nc = L.w <= 900 ? 0 : Math.floor((L.w - side - cw * .4) / cw) - 1, rows = last - 1, set = (k, v) => E.c.style.setProperty(k, v);
      set('--dl', (nc ? side + cw : 0) + 'px'); set('--dw', nc ? nc * cw + 'px' : '100%'); set('--in', (nc >= 9 ? cw : nc ? cw / 2 : 16) + 'px'); set('--u', cd + 'px');
      const kids = [...E.desk.children], free = rows - 5 - Math.max(1, Math.ceil(E.go.lastElementChild.offsetHeight / cd - .15)), full = !nc && kids.reduce((v, e) => v + e.offsetHeight, 0) + (kids.length - 1) * parseFloat(getComputedStyle(E.desk).rowGap) > rows * cd - 14 ? 1 : 0;
      set('--dt', top + cd * (1 - full) + 'px'); set('--dh', (rows + full) * cd + 'px');
      set('--g1', Math.max(0, free > 3 ? Math.floor((free - 1) / 2) : free > 2 ? 1 : 0)); set('--g2', free > 0 ? 1 : 0); set('--g3', free > 1 ? 1 : 0);
    }

    // 各場面の始まりと長さ
    const topOf = e => e.getBoundingClientRect().top + scrollY; for (const s of Object.values(sec)) { s.y = topOf(s.e); s.h = s.e.offsetHeight; }
    L.my = sec.message.y; L.ml = sec.message.h - vh; L.wy = topOf(E.track); L.wx = L.tall ? 0 : vh * .5; L.wl = (E.track.offsetHeight - vh - L.wx) / 3; L.fy = topOf(E.ftrack); L.fl = E.ftrack.offsetHeight - vh; L.ny = sec.notes.y; L.cy = sec.contact.y; L.cl = sec.contact.h - vh;

    // 見出しを必ず全部読めるように、「会社」が跳ぶ場所を先に決める（横長＝見出しの右、縦長＝見出しの下）
    const s0 = E.stage.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return { l: r.left - s0.left, r: r.right - s0.left, t: r.top - s0.top, b: r.bottom - s0.top }; }, CH = LS * .94, CWD = LS * 1.96;
    const ans = box(E.ans.lastElementChild), introT = E.intro.offsetHeight ? E.intro.offsetTop : bot - 10, k36 = L.h / 2 / T, k46 = L.h / 2 / Math.tan(23 * D); L.headR = Math.max(...$$('#answer b').map(b => box(b).r));
    let px, py, pxu, low = 8, ceil;
    if (L.tall) {
      px = L.w / 2; ceil = ans.b + L.h * .012; L.ls = Math.min(1, .86 * L.w / (CWD * ppu)); const foot = introT - L.h * .014;
      pxu = Math.min((foot - ceil) / (up(2) + CH * L.ls + .25), .8 * L.w / (CWD * L.ls)); py = foot - up(1) * pxu;
    } else {
      const x0 = L.headR + L.w * .018, x1 = L.w * .985; px = (x0 + x1) / 2; py = L.h * .815; pxu = k36 / 22.5; ceil = L.bar + 12; L.ls = 1;
      for (let i = 0; i < 4; i++) { L.ls = Math.min(1, (x1 - x0) / (CWD * 1.01 * pxu)); pxu = Math.min(k36 / 22.5, (py - ceil) / (up(6) + CH * L.ls + .1)); }
      const horizon = clamp(ans.b + L.h * .012, L.h * .5, L.h * .74), deg = y => Math.atan((y - L.h / 2) / k36) / D; low = clamp(deg(py) - deg(horizon), 3.6, 7.5);                   // 見出しが空の中に収まる仰角
    }
    const hx = L.tall ? .5 : .62, hy = L.tall ? .62 : .56; L.ix = L.cx + (hx - .5) * L.w / ppu; L.iz = L.cz + (hy - .5) * L.h / ppu;
    const c0 = [L.ix, 0, L.iz], fov = P(36, 46); L.hero = aim(c0, pxu, low, 0, fov, px, py); L.back = P(11, 17);
    { const u = Math.min(pxu, (bot - 6 - ceil) / (up(12) + CH * L.ls + .2)); L.far = aim(c0, u, P(3.6, 6), 0, fov, px, bot - 6 - up(6) * u); }                                 // 着地の直後は、沈む底も跳ぶ頂も、両方見せる
    const near = aim(c0, pxu * 1.15, 4, 0, fov, px, py);
    { const e = P(55, 56), half = P(7.7, 5.35 * L.h / L.w), r = (up(12) + .8 * L.ls + 1.2) / Math.sin(e * D), v = 2 * Math.atan(half / r) / D; L.pit = aim([L.ix, -2.4, L.iz], L.h / 2 / Math.tan(v * D / 2) / r, e, 0, v, L.w * P(.56, .5), L.h * .56); }
    L.zx = L.ix - 7.7 * L.ls; L.zz = L.iz - 4.5;                                                                                                          // 最後に残る数字の持ち場

    // 網の下。去りぎわに、網を抜けて上へ出る
    const ku = L.h / 2 / Math.tan(23 * D), textTop = E.m1.getBoundingClientRect().top - E.ms.getBoundingClientRect().top; let du = 26;
    const sunk = d => L.h / 2 - ku * Math.tan(Math.atan((d * Math.sin(13 * D) - up(6)) / (d * Math.cos(13 * D))) - 13 * D + Math.atan(.265 * L.h / ku)); while (L.tall && du < 40 && sunk(du) > textTop - 12) du++;                      // 縦長では、半期ぶん沈んでも言葉に届かない距離まで離れる
    const un = P(aim(c0, ku / 18.5, -12.5, -5, 46, L.w * .58, L.h * .245), aim(c0, ku / du, -13, 0, 46, L.w * .5, L.h * .235)), un2 = P(aim(c0, ku / 17, -13, 4, 46, L.w * .58, L.h * .235, 1.4), aim(c0, ku / (du - 1.5), -13.5, 3, 46, L.w * .5, L.h * .225, 1.4));

    // 主な支援：沈んだ底から浮いた天井までが、画面に収まる大きさにする
    const st = E.ws.getBoundingClientRect().top, wt = P(L.bar + L.h * .02, Math.max(...E.works.map(e => e.firstElementChild.getBoundingClientRect().bottom)) - st + 14), wb = P(bot - 4, Math.min(...E.works.map(e => e.lastElementChild.getBoundingClientRect().top)) - st - 10);
    L.bp = Math.min(P(L.w * .5, Math.min(L.w * .9, 640)) / (PW + 1.1), (wb - wt) / (PH + up(6) + 1)); const wy = wt + ((wb - wt) / L.bp - PH - up(6) - 1) * L.bp * .5 + (PH + up(3) + .6) * L.bp;
    const work = (k, s) => aim([WX[k], 0, 0], L.bp, P(10, 11), WAZ[k] * s * P(1, .7), P(36, 46), P(L.w * .672, L.w * .5), wy), row3 = aim([0, 0, 0], L.w * .84 / (WX[0] - WX[2] + PW + 1), 12, 0, 36, L.w * .5, L.h * .7);

    // 進め方：真横から見て、沈む底と跳ぶ頂を1枚に収める
    const ft = P(L.bar + 14, E.fh.getBoundingClientRect().bottom - E.fs.getBoundingClientRect().top + 8), fb = P(bot - 10, bot - Math.max(...E.steps.map(e => e.offsetHeight)) - 16); L.fs = P(.92, 1.45);
    L.fp = Math.min((fb - ft) / (up(24) + CH * L.fs + .5), P(L.w / 46, 99)); L.fg = ft + ((fb - ft) - (up(24) + CH * L.fs + .5) * L.fp) / 2 + (up(12) + CH * L.fs + .25) * L.fp;
    { const x0 = P(-.385, -.62) * L.w / L.fp, len = P(.69, 1.24) * L.w / L.fp; let x = x0; WAVE.forEach(([, w], i) => { path[i].a = x; path[i].b = x += w * len; }); L.x0 = x0; L.x1 = x0 + len; }
    for (const m of marks) { const p = path[m.i]; m.o.position.set(mix(p.a, p.b, m.e), p.h * Math.sin(Math.PI * m.e), 0); m.o.scale.setScalar(P(1, 1.5)); }
    const flow = aim([0, 0, 0], L.fp, 0, 0, fovAt(P(33, 38), L.fp), L.w * .5, L.fg);

    // 空の上：跳んだ頂のまま、カメラだけが上がる。そして見下ろして、はじめのシートへ
    const peak = [L.x1, up(12) + HALF * L.fs, 0], sp = P(L.w * .27, L.w * .56) / (CWD * L.fs), high = (e, a) => aim(peak, sp, e, a, P(36, fovAt(42, sp)), P(L.w * .79, L.w * .5), P(L.h * .5, Math.max(vh * .235, L.bar + L.w * .155 + 10))), dive = [L.cx, 0, L.cz, Math.max(62, L.hc * 2.2), 62, -30, 0, 36, 0, 0, -12];
    const k = L.keys = [[0, L.hero], [vh * .42, L.hero], [L.my - vh * .28, near], [L.my + L.ml * .04, un], [L.my + L.ml * .94, un2]];
    for (let i = 0; i < 3; i++) k.push([L.wy + L.wl * (i + (i ? .06 : -.02)), work(i, 1)], [L.wy + L.wl * (i + .84), work(i, .5)]);
    if (!L.tall) k.push([L.wy + L.wl * 3 + L.wx * .8, row3]);
    k.push([sec.sheet.y + sec.sheet.h * .5, flow], [L.fy, flow], [L.fy + L.fl, flow], [L.ny + vh * .06, high(17, -10)], [L.ny + sec.notes.h - vh * .85, high(13, 4)], [L.cy + L.cl * .16, dive], [L.cy + L.cl * .6, L.top], [L.cy + L.cl, L.top], [1e9, L.top]); k.sort((a, b) => a[0] - b[0]);
  }

  // 表計算らしい中身（数字は架空の例）。縦にも、月をまたいでも、足し引きが合うようにつくる
  function drawNumbers(nx, nz, nc, nr, cw, cd, note) {
    const s = Math.min(dpr, 4096 / (nc * cw), 4096 / (nr * cd)), g = numC.getContext('2d'); numC.width = Math.round(nc * cw * s); numC.height = Math.round(nr * cd * s); g.scale(s, s); g.fillStyle = '#fff'; g.fillRect(0, 0, nc * cw, nr * cd); g.textBaseline = 'middle';
    let r = 5; const rn = (a, b) => Math.round(a + (b - a) * ((r = r * 48271 % 2147483647) / 2147483647)), size = L.w <= 600 ? 13 : 15;
    const names = ['', '売上高', '売上原価', '売上総利益', '販売費', '一般管理費', '営業利益', '受取利息', '支払利息', '経常利益', '', '現金及び預金', '売掛金', '棚卸資産', '前払費用', '建物', '機械装置', '土地', '資産合計', '', '買掛金', '未払金', '借入金', '資本金', '利益剰余金', '負債純資産合計'];
    const book = []; let kept = 21400, house = 9640, tool = 6320;
    for (let i = 0; i < nc; i++) {
      const sale = rn(11800, 16400), cost = Math.round(sale * rn(618, 652) / 1000), sell = rn(1480, 1920), adm = rn(2240, 2580), got = rn(6, 21), paid = rn(34, 48), gross = sale - cost, op = gross - sell - adm, ord = op + got - paid; kept += ord; house -= 32; tool -= 61;
      const debt = [rn(5200, 6900), rn(1300, 1900), 8000 - i * 100, 10000, kept], sum = debt.reduce((a, b) => a + b), other = [rn(9400, 12600), rn(4100, 5600), rn(240, 420), house, tool, 7800], cash = sum - other.reduce((a, b) => a + b);
      book.push([, sale, cost, gross, sell, adm, op, got, paid, ord, , cash, ...other, sum, , ...debt, sum]);
    }
    const put = (t, x, y, right, col, font) => { g.font = `500 ${size}px ${font}`; g.fillStyle = col; g.textAlign = right ? 'right' : 'left'; g.fillText(t, x, y); };
    for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
      const y = (j + .52) * cd, v = i && book[i - 1][j];
      if (j === note && i < 2) { if (!i) put('※数字は架空の例です', 8, y, false, '#66758e', FONT); }
      else if (!i) { if (names[j]) put(names[j], 8, y, false, '#66758e', FONT); }
      else if (!j) put((i + 2) % 12 + 1 + '月', (i + 1) * cw - 10, y, true, '#66758e', FONT);
      else if (v !== undefined) put(v.toLocaleString('en-US'), (i + 1) * cw - 10, y, true, '#8d9bb1', '"IBM Plex Mono",monospace');
    }
    numT.dispose(); numT.needsUpdate = true; paper.material.uniforms.uReg.value.set(N.X0 + nx * N.CW, N.Z0 + nz * N.CD, nc * N.CW, nr * N.CD);
  }

  /* ═════════ 状態と、カメラ ═════════ */
  const S = { t: 0, y: 0, phase: 'type', born: 0, uT: -1, load: 0, damp: 4, mode: 'hero', wk: 0, px: -1, py: 0, down: false, press: 0, mx: 0, mz: 0, over: false, shake: 0, jolt: 0, joltV: 0, joltS: '', stop: 0, sec: '', toss: -1, frame: 0, g: 0, left: 0 };
  const pose = new Float32Array(11), v3 = new THREE.Vector3(), ray = new THREE.Vector3(), pushes = [], keep = [];
  const FALL = .46, REL = .58, PASS = .3, LAND = 1.66, BACK = .4;       // 落ちる長さ／はじき返す時刻／画面を抜けるまで／戻って着地する時刻／戻りの長さ（秒）

  function poseAt(y) {
    const k = L.keys; let i = 0; while (i < k.length - 2 && y > k[i + 1][0]) i++;
    const a = k[i], b = k[i + 1], t = io(clamp((y - a[0]) / Math.max(1, b[0] - a[0]))); for (let j = 0; j < 11; j++) pose[j] = mix(a[1][j], b[1][j], t);
  }
  function applyPose() {
    const p = pose, e = p[4] * D, az = p[5] * D, k = S.shake; cam.position.set(p[0] + p[3] * Math.cos(e) * Math.sin(az), p[1] + p[3] * Math.sin(e), p[2] + p[3] * Math.cos(e) * Math.cos(az));
    cam.rotation.set(-e + p[6] * D + k * Math.sin(S.t * 47) * .009, az + k * Math.sin(S.t * 39 + 1.3) * .005, p[10] * D + k * Math.sin(S.t * 31) * .008);
    cam.fov = p[7]; cam.updateProjectionMatrix(); const m = cam.projectionMatrix.elements; m[8] = -p[8]; m[9] = -p[9]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    N.U.uFocal.value = L.h * dpr / 2 / Math.tan(cam.fov * D / 2);
  }
  const screenOf = p => { v3.copy(p).project(cam); const m = cam.matrixWorldInverse.elements; return { x: (v3.x + 1) / 2 * L.w, y: (1 - v3.y) / 2 * L.h, u: L.h / 2 * cam.projectionMatrix.elements[5] / Math.max(.5, -(m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14])) }; };      // 画面の位置と、そこでの1単位の大きさ
  function groundAt(sx, sy) {
    ray.set(sx / L.w * 2 - 1, 1 - sy / L.h * 2, .5).unproject(cam).sub(cam.position); if (Math.abs(ray.y) < 1e-4) return false;
    const t = -cam.position.y / ray.y; if (t < 0 || t > 90) return false; S.mx = cam.position.x + ray.x * t; S.mz = cam.position.z + ray.z * t; return Math.abs(S.mx) < 27.5 && Math.abs(S.mz) < 17;
  }

  /* ═════════ 力：網に当たる・跳ねる ═════════ */
  // 当たった所からマス目が光り、輪になって外へ走る。強いときは、画面の道具立ても揺れる
  function hit(x, z, power, r = 4.5) {
    N.ripple(x, z, power); if (power < .3) return;
    N.ringKick(x, z, r + 1, 1.5, power * 15); S.shake = Math.max(S.shake, power); S.joltV += power * 170;
  }
  // 沈みこみの形：速く沈み、底でこらえ、一気に返す（0→1→0）
  const dip = u => u < .42 ? 1 - (1 - u / .42) ** 2 : u < .58 ? 1 : 1 - ((u - .58) / .42) ** 1.9;

  // 「会社」の弾み。沈む深さと跳ぶ高さは、どちらも h。だんだん小さく、だんだんゆっくりになる
  const B = { s: 'air', y: 0, wide: 0, t: 0, a: .2, b: .4, h: up(3), r: 3, g: 28, v: 0, d: 0, n: 0, want: 0, rz: 0, ry: 0, tz: 0, ty: 0 };
  const lower = r => r > 6 ? 6 : r > 3 ? 3 : 1, pull = r => r >= 12 ? 64 : r >= 5 ? 42 : r >= 2 ? 28 : Math.max(3.6, 13 * .7 ** B.n), POW = r => r >= 12 ? 1.2 : r >= 5 ? .95 : r >= 2 ? .5 : .15;
  function amp(r) { B.n = r > 1 ? 0 : B.n + 1; B.r = r; B.h = up(r); B.g = pull(r); }
  function peakOf(r) { amp(r); B.s = 'air'; B.y = B.h; B.t = Math.sqrt(2 * B.h / B.g); }      // 跳んだ頂から始める
  function bounce(dt, x, z) {
    const grip = S.down && !B.want && (S.over || B.s === 'held' || B.s === 'drop'); B.t += dt;
    if ((grip || B.want) && B.s !== 'held' && B.s !== 'more' && B.s !== 'drop') { if (B.y > .02) { B.s = 'drop'; B.v = -4; } else if (B.want) press(); else { B.s = 'held'; B.d = Math.max(0, -B.y); } }
    if (B.s === 'drop') { B.v -= 90 * dt; B.y += B.v * dt; if (B.y <= 0) { B.y = B.d = 0; hit(x, z, .3, 4.4 * L.ls); if (B.want) press(); else B.s = 'held'; } }
    else if (B.s === 'held') { if (grip) { B.d += (up(6) - B.d) * (1 - Math.exp(-dt * 1.7)); B.y = -B.d; } else { B.want = B.d > up(3) ? 6 : 3; press(); } }
    else if (B.s === 'more') { const u = Math.min(1, B.t / B.a); B.y = -mix(B.d, B.h, Math.sin(u * Math.PI / 2)); if (B.t >= B.a + .04) free(); }
    else if (B.s === 'in') { B.y = -B.h * Math.sin(Math.min(1, B.t / B.a) * Math.PI / 2); if (B.t >= B.a + (B.r >= 5 ? .07 : 0)) free(); }
    else if (B.s === 'out') { const u = Math.min(1, B.t / B.b); B.y = -B.h * Math.cos(u * Math.PI / 2); if (u >= 1) { B.s = 'air'; B.t = 0; const k = Math.min(1, B.r / 5); B.tz = rnd(-.09, .09) * k; B.ty = rnd(-.3, .3) * (.4 + .6 * k); if (B.r >= 5) hit(x, z, .4, 4.4 * L.ls); } }
    else { const T = 2 * Math.sqrt(2 * B.h / B.g), u = B.t / T; B.y = 4 * B.h * u * (1 - u); if (u >= 1) { const v = 4 * B.h / T; amp(lower(B.r)); land(v, x, z); } }
    const k = 1 - Math.exp(-dt * 3.4); B.rz += (B.tz - B.rz) * k; B.ry += (B.ty - B.ry) * k;
  }
  function land(v, x, z) { B.s = 'in'; B.t = B.y = 0; B.a = clamp(1.5708 * B.h / v, .1, .8); B.tz *= .3; hit(x, z, POW(B.r), 4.4 * L.ls); }
  function press() { amp(B.want); B.want = 0; B.s = 'more'; B.t = 0; B.a = .06 + (B.h - B.d) * .017; }
  function free() { B.s = 'out'; B.t = 0; B.b = 1.5708 * B.h / Math.sqrt(2 * B.g * B.h); }
  const stand = (x, z, s = L.ls) => { co.visible = true; co.scale.setScalar(s); co.position.set(x, B.y + HALF * s, z); co.rotation.set(0, B.ry, B.rz); if (B.y < .15) pushes.push([x, z, LS * .9 * s, .82 * s, B.y, 0]); };

  /* ═════════ 見出しの字：着地で下から放り上げられ、押して離すと、いっしょに跳ねる ═════════ */
  const chars = $$('#answer b').map((e, i) => ({ e, i, t: 9, p: 0, r: 0, on: false, s: '' })), KA = .1, KB = .27, KC = .5;
  function hopLetters(k) { for (const c of chars) if (c.on && c.t > KA + KB + KC) { c.t = -c.i * .018; c.p = k; c.r = 0; } }
  function moveLetters(dt, since) {
    for (const c of chars) {
      if (!c.on) { if (since < LAND + .04 + c.i * .04) continue; c.on = true; c.t = KA; c.p = .56; c.r = rnd(-20, 20); }
      c.t += dt; const t = c.t, u = clamp((t - KA) / KB), y = t <= 0 ? 0 : t < KA ? Math.sin(t / KA * Math.PI / 2) : t < KA + KB ? Math.cos(u * Math.PI) : ss(0, 1, (t - KA - KB) / KC) - 1, a = c.r ? clamp((t - KA) / .06) : 1;
      const done = t > KA + KB + KC, s = done ? '' : `translateY(${(y * c.p).toFixed(3)}em) rotate(${(c.r * (1 - ss(0, 1, (t - KA) / (KB + KC)))).toFixed(2)}deg)`; if (s !== c.s || !done) { c.s = s; c.e.style.transform = s; c.e.style.opacity = a; }
    }
  }

  /* ═════════ 数字 ═════════ */
  function burst(x, z) {                                     // 着地の点から、はじけさせる
    const n = digits.length; for (const d of digits) { const a = d.i * 2.39996, r = 2 + (d.i * .618034 + .35) % 1 * 12; d.x = clamp(x + Math.cos(a) * r, -26, 26); d.z = clamp(z + Math.sin(a) * r * .8, -16, 9); d.y = .4; d.vx = Math.cos(a) * rnd(2, 8); d.vz = Math.sin(a) * rnd(1, 5); d.vy = rnd(17, 36) * (1 - r / 30); d.wx = rnd(-3, 3); d.wy = rnd(-2, 2); d.wz = rnd(-2, 2); d.wait = r / 25; d.see = 1; d.on = true; d.go = false; d.home = 0; }
    S.left = n;
  }
  function moveDigits(dt, scale) {
    const since = S.t - S.born, settled = S.mode === 'hero' && S.phase === 'live' && since >= LAND;
    if (settled) S.left = Math.min(S.left, B.r > 6 ? 6 : B.r > 1 ? B.r : L.tall ? 0 : 1); else if (S.mode !== 'hero' && S.mode !== 'contact') S.left = 0;
    if (S.mode === 'hero' && settled && !L.tall && !digits[0].on) { const d = digits[0]; Object.assign(d, { on: true, go: false, x: L.zx, z: L.zz, home: 1, see: 0, wait: 0, y: 1, rx: 0, rz: 0 }); S.left = 1; }
    for (const d of digits) {
      if (!d.on || scale < .02) { d.m.visible = false; continue; } if (d.wait > 0) { d.wait -= dt; d.m.visible = false; continue; }
      const r = .62 * d.s; let see = 1;
      if (d.i >= S.left && !d.go) { d.go = true; if (d.i) { d.vy = Math.max(d.vy, rnd(26, 40)); const f = Math.hypot(d.x - L.ix, d.z - L.iz) || 1; d.vx += (d.x - L.ix) / f * 9; d.vz += (d.z - L.iz) / f * 5; d.wx += rnd(-6, 6); } }      // 役目を終えた数字は、着地の勢いで空へ抜ける
      if (d.go) { d.vy -= (d.i ? 9 : 0) * dt; if (!d.i) { see = 0; if (d.see < .02) d.on = false; } if (d.y > 34 || d.y < -30) { d.on = false; d.m.visible = false; continue; } } else d.vy -= 30 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const h = N.heightAt(d.x, d.z);
      if (!d.go && d.home < .5 && d.y - r < h) { const rel = d.vy - N.speedAt(d.x, d.z); d.y = h + r; if (rel < 0) { N.kick(d.x, d.z, Math.max(rel, -16) * .34); d.vy = Math.min(24, Math.max(-rel * .7, 7)); d.vx = clamp(d.vx * .5 + rnd(-2, 2), -6, 6); d.vz = clamp(d.vz * .5 + rnd(-2, 2), -4, 4); d.wx = rnd(-1, 1); d.wy = rnd(-1, 1); d.wz = rnd(-.6, .6); } }
      if (settled && !d.i && !d.go) {                         // 残った1つは持ち場に寄り、「会社」と向かい合わせに上下する
        d.home = Math.min(1, d.home + dt / 1.5); const k = ss(0, 1, d.home), q = 1 - Math.exp(-dt * 4 * d.home), y = -B.y; d.vx *= 1 - q; d.vz *= 1 - q; d.x += (L.zx - d.x) * q; d.z += (L.zz - d.z) * q; d.y = mix(d.y, y + r, k); if (k > .5) d.vy = 0;
        d.rx += -d.rx * q; d.rz += (Math.sin(S.t * .7) * .1 - d.rz) * q; d.ry += (Math.sin(S.t * .5) * .5 - d.ry) * q; d.wx = d.wy = d.wz = 0; if (k > .6 && y < .1) pushes.push([d.x, d.z, .72, .5, y, 0]);
      } else { d.rx += d.wx * dt; d.ry += d.wy * dt; d.rz += d.wz * dt; }
      d.m.position.set(d.x, d.y, d.z); const c = screenOf(d.m.position), rad = d.s * (d.i ? .95 : .5) * c.u;                          // 文字の上に来た数字は、姿を消す
      for (const b of keep) if (c.x + rad > b.left - 8 && c.x - rad < b.right + 8 && c.y + rad > b.top - 4 && c.y - rad < b.bottom + 4) see = 0;
      d.see += (see - d.see) * (1 - Math.exp(-dt * (see ? 7 : 26))); d.m.visible = d.see * scale > .03; d.m.rotation.set(d.rx, d.ry, d.rz); d.m.scale.setScalar(d.s * scale * d.see);
    }
  }

  /* ═════════ 冒頭：落ちる → 深く沈む → 画面を突き抜ける → 戻った着地で見出しが出る ═════════ */
  function opening() {
    const y = S.y, vh = L.vh, T = L.top, H = up(12), flat = .8 * L.ls;
    if (S.phase !== 'live' && y > vh * .6) { S.phase = 'live'; S.born = S.t - 9; N.U.uHit.value.set(L.ix, L.iz, 25); for (const c of chars) c.on = true; peakOf(3); S.left = 1; return; }       // 途中まで読んだ所から開いたとき
    if (S.phase === 'type') { S.uT = -1; S.damp = 8; co.visible = false; if (S.t > .3) formula('思いきり、跳べる。', 'B4'); if (S.t > .62) { S.phase = 'fall'; S.born = S.t; } for (let i = 0; i < 11; i++) pose[i] = T[i]; return; }
    if (S.phase === 'fall') {
      const u = clamp((S.t - S.born) / FALL), w = u * u * .9 + u * .1; for (let i = 0; i < 11; i++) pose[i] = T[i]; pose[3] += Math.sin(u * Math.PI) * .8;
      co.visible = true; co.scale.setScalar(L.ls); co.position.set(L.ix, mix(L.hc * 1.34, flat, w), L.iz); co.rotation.set(-Math.PI / 2, 0, (1 - u) * .24); tint(0); paperSh.set(L.ix, L.iz, mix(30, 12.6 * L.ls, w), ss(0, 1, u) * .64);
      if (u >= 1) { S.phase = 'live'; S.born = S.t; S.stop = .055; S.uT = 0; paperSh.w = 0; N.U.uHit.value.set(L.ix, L.iz, 25); hit(L.ix, L.iz, 1.3, 5); burst(L.ix, L.iz); }
      return;
    }
    const s = S.t - S.born; if (s > LAND + .02 || s < 0) return;
    // カメラ：真上 → 穴をのぞき込む → 地平まで振り下ろす
    const a = out(clamp(s / .44)), b = io(clamp((s - .7) / .86)), away = ss(vh * .1, vh * .6, y); for (let i = 0; i < 11; i++) pose[i] = mix(mix(mix(T[i], L.pit[i], a), L.far[i], b), pose[i], away);
    co.visible = true; co.scale.setScalar(L.ls); tint(ss(.24, .46, s)); const p = L.pit, e = p[4] * D;
    if (s < REL) {                                           // 深く沈み、底でこらえる
      const u = s / REL, low = -H * dip(u); co.position.set(L.ix, low + flat, L.iz); co.rotation.set(-Math.PI / 2 + .12 * ss(.3, 1, u), 0, Math.sin(u * 7) * .05); pushes.push([L.ix, L.iz, LS * .96 * L.ls, LS * .46 * L.ls, low, 0]);
    } else if (s < REL + PASS * 1.3) {                       // 画面へ向かって跳ね上がり、突き抜ける
      if (!S.shot) { S.shot = true; hit(L.ix, L.iz, 1.1, 5); }
      const u = Math.min(1, (s - REL) / PASS), f = u ** 1.1; co.position.set(mix(L.ix, p[0], f), H * f + flat, mix(L.iz, p[2] + p[3] * Math.cos(e) - .5, f)); co.rotation.set(mix(-Math.PI / 2 + .12, -e, Math.min(1, u * 1.4)), 0, u * .1);
      if (u > .92 && !S.pass) { S.pass = true; S.joltV -= 420; }                                                                                  // 上下の帯を外へ押しのける
    } else {                                                 // 頭の上から戻ってくる
      const u = clamp((s - (LAND - BACK)) / BACK); co.visible = u > 0; co.position.set(L.ix, H * (1 - u * u) + HALF * L.ls, L.iz + L.back * (1 - u)); co.rotation.set((1 - u) * -.5, (1 - u) * .5, (1 - u) * .22);
      if (s >= LAND) { Object.assign(B, { rz: 0, ry: 0, tz: .03, ty: .12, want: 0, wide: 1 }); amp(6); land(2 * H / BACK, L.ix, L.iz); }
    }
    if (S.mode !== 'hero') co.visible = false;
  }

  /* ═════════ 場面ごとの動き ═════════ */
  // 網の下から見上げる：入るときに一度高く跳んで戻り、頭の上で受けとめられる。去るときは、いちばん深く沈んで空へ抜ける
  const under = { st: 0, at: 9e9 };
  function company(dt, m) {
    const inU = S.mode === 'under';
    if (inU && under.st === 0) { if (m > .5) { under.st = 1; under.at = S.t - 9; peakOf(m > .9 ? 3 : 6); } else { under.st = 1; under.at = 9e9; B.want = 12; } }
    if (under.st === 1 && under.at > 8e9 && !B.want && B.s === 'air' && B.r === 12) under.at = S.t;                    // 高く跳んでいる間に、言葉を出す
    if (inU && under.st === 1 && m > .87 && S.t - under.at > 1.2) { under.st = 2; B.want = 12; }
    if (under.st === 2 && B.s === 'air' && B.r === 12 && B.t > Math.sqrt(2 * B.h / B.g)) { under.st = 3; }       // 頂まで上がったら、もう見えない
    if (inU && under.st === 3 && m < .8) { under.st = 1; peakOf(12); }
    if (S.mode === 'hero') under.st = 0; else if (!inU && under.st !== 2) under.st = 0;
    if (S.mode === 'hero' || under.st === 1 || under.st === 2) { bounce(dt, L.ix, L.iz); stand(L.ix, L.iz); } else co.visible = false;
  }

  // 主な支援：重い黒が落ちて沈み、力をためて跳ね、裏返ると白く軽くなって浮く
  const DEEP = up(3), REST = up(2);
  function worksScene(dt, w) {
    dark.value = 0; const on = S.mode === 'works', past = S.y > L.wy; if (!on) { for (const p of blocks) { p.o.visible = false; if (!past) p.st = 0; else if (p.st < 2) { p.st = 2; p.l = 9; p.r = 1; p.y = DEEP; } p.go = false; p.f = 0; } return; }
    for (const p of blocks) {
      const u = w - p.k, o = p.o, x = WX[p.k], now = p.k === S.wk;
      if (u < -.14) { if (p.st && p.st !== 3) { p.st = 3; p.v = 0; } } else if (p.st === 0 || p.st === 3) { p.st = 1; p.c = -1; p.y = p.st === 3 ? p.y : 22; p.v = -24; p.r = 0; p.f = 0; p.go = false; }
      if (p.st === 1) {                                      // 黒：重い。沈んだまま、網が支える
        if (p.c < 0) { p.v -= 80 * dt; p.y += p.v * dt; p.r = Math.max(0, p.r - dt / .3); if (p.y <= 0) { p.c = p.y = 0; hit(x, 0, 1.1, 5.2); } }
        else {
          p.c += dt; const grip = S.down && now; if (grip) p.f = Math.min(1, p.f + dt / .42); else if (p.f > 0) { p.go ||= S.letGo; p.f = p.go ? Math.min(1, p.f + dt / .1) : Math.max(0, p.f - dt / .2); } p.touch += ((now && S.onBlock ? .16 : 0) - p.touch) * (1 - Math.exp(-dt * 14));
          const c = p.c, rest = c < .2 ? DEEP * (1 - (1 - c / .2) ** 2) : REST + (DEEP - REST) * Math.exp(-4 * (c - .2)) * Math.cos(8 * (c - .2)), pull = c < .2 ? 0 : Math.max(ss(.2, .42, u), ss(0, 1, p.f), p.touch); p.y = -mix(rest, DEEP, pull); p.r = 0;
          if (c > .36 && pull > .999 && (u > .44 || p.go && !grip)) { p.st = 2; p.l = 0; hit(x, 0, 1, 5); }
        }
        p.lean += (TILT[p.k] * (p.c < 0 ? 2 : 1) - p.lean) * (1 - Math.exp(-dt * 6));
      } else if (p.st === 2) {                               // 白：軽い。速く上がり、長く静かに止まって浮く
        p.l += dt; const k = 1 - Math.exp(-5.6 * p.l); p.y = mix(-DEEP, DEEP, k) - .07 * (1 - Math.cos((p.l - 1.2) * 1.25)) * ss(1.2, 2.4, p.l); p.r = io(clamp(p.l / .95)); p.lean += (0 - p.lean) * (1 - Math.exp(-dt * 4));
        if (u < .38 && !p.go) { p.st = 1; p.c = -1; p.v = 0; }
      } else if (p.st === 3) { p.v += 74 * dt; p.y += p.v * dt; if (p.y > 24) p.st = 0; }
      o.visible = p.st > 0 && p.y < 24; if (!o.visible) continue;
      const calm = p.st === 2 ? ss(1, 2.2, p.l) : 0, turn = Math.PI * TURN[p.k] * p.r, open = L.tall ? 0 : ss(3, 3.4, w), face = pose[5] * D + TWIST[p.k] * (L.tall ? .8 : 1) * (1 - open);
      o.position.set(x, p.y + HB, 0); o.rotation.set((AXIS[p.k] === 'x' ? turn : 0) + Math.sin(S.t * .9) * .014 * calm, face + (AXIS[p.k] === 'y' ? turn : 0), p.lean + Math.sin(S.t * .8 + 1) * .008 * calm);
      if (p.y < .4) pushes.push([x, 0, PW * .49, PD * .52, p.y, 0]);
      if (now) { shade.set(x, 0, PW * .5, PD * .6); dark.value = p.st === 1 ? .5 * clamp(1 - p.y / 9) : .2 * clamp(1 - p.y / 9); }
    }
  }

  // 進め方：道のりを、読み進めた分だけたどる
  const along = y => clamp(((y - L.fy) / L.fl - .05) / .87);
  const where = t => { const x = mix(L.x0, L.x1, t); let i = 0; while (i < 5 && x > path[i].b) i++; const p = path[i], e = clamp((x - p.a) / (p.b - p.a)); return { x, y: p.h * Math.sin(Math.PI * e), g: i + e, tilt: Math.cos(Math.PI * e) * p.h / 12 }; };
  function flowScene(dt, y) {
    const t = along(y), c = where(t), was = S.g, g = S.g = c.g, s = L.fs, low = c.y; co.visible = true; co.scale.setScalar(s); co.position.set(c.x, low + HALF * s - (t >= 1 ? .1 * (1 - Math.cos(S.t * .9)) : 0), 0); co.rotation.set(0, mix(-.42, .3, t) + (S.mode === 'sky' ? Math.sin(S.t * .4) * .12 : 0), c.tilt * .16);
    if (low < .15) pushes.push([c.x, 0, LS * .9 * s, .9, low, 0]);
    for (const [k, r] of [[2, 6], [4, 12]]) if (was < k && g >= k && g - was < 1.5) hit(c.x, 0, r > 6 ? .8 : .5, 3.5);        // 網に戻った所
    const keepMark = L.tall ? 1 - ss(L.fy + L.fl, L.ny - L.vh * .35, y) : 1; for (const m of marks) { m.o.visible = keepMark > .02 && m.i + m.e < g - .02; m.o.scale.setScalar(keepMark * (L.tall ? 1.5 : 1)); }      // 縦長では、一覧の文字に重なる前に目盛りを消す
    if (S.mode === 'flow') { if (L.tall) pose[0] += (c.x - (mix(.3, .66, t) - .5) * L.w / L.fp) * ss(L.fy - L.vh, L.fy, y) * (1 - ss(L.fy + L.fl, L.ny, y)); pose[9] -= 2 * clamp(L.fy - scrollY, 0, L.vh) / L.h; }      // この場面の絵は、紙面と一緒に下から上がってくる
    if (L.tall) { const d = clamp(scrollY - L.ny, 0, L.vh); pose[9] += 2 * d * (1 - ss(L.cy - L.vh * .8, L.cy, y)) / L.h; if (d > L.vh * .45) co.visible = false; }                                                    // 縦長では、一覧と一緒に上へ送る
  }

  // お問い合わせ：空から見下ろして降りると、散った紙のマスが集まり、はじめのシートに戻る
  function contactScene(dt, p) {
    let shown = 1; N.U.uHit.value.set(L.cx, L.cz, 25);
    if (S.toss < 0) { S.uT = mix(2.5, -.35, ss(.14, .68, p)); shown = 0; S.damp = 3 + 4 * (1 - clamp(S.uT)); co.visible = p < .16 && !L.tall; return shown; }
    // 打った言葉が、塊になって落ち、紙を散らして沈み、読める高さまで跳んで、また紙に戻る
    S.toss += dt; const FL = .44, SK = .6, TOP = up(12), t = S.toss, v = t - FL, sc = word.scale.x, flat = PD / 2 * sc; word.visible = true; co.visible = false;
    if (v < 0) { const u = t / FL, w = u * u * .9 + u * .1; word.position.set(L.cx, mix(L.hc * 1.4, flat, w), L.cz); word.rotation.set(-Math.PI / 2, 0, (1 - u) * .2); S.uT = -1; paperSh.set(L.cx, L.cz, mix(26, PW * sc * 1.24, w), ss(0, 1, u) * .6); S.low = null; return 0; }
    if (!S.tossed) { S.tossed = true; S.stop = .05; paperSh.w = 0; hit(L.cx, L.cz, 1.3, 5); burst(L.cx, L.cz); }
    let low, spin = 1; if (v < SK) { low = -TOP * dip(v / SK); spin = 0; pushes.push([L.cx, L.cz, PW * .49 * sc, PH * .49 * sc, low, 0]); } else { low = TOP * (1 - Math.exp(-(v - SK) * 5.2)); spin = io(clamp((v - SK) / .95)); }
    S.uT = v; S.damp = 2; const back = v - SK - 3.7;
    if (back > 0) { const u = clamp(back / 1.5); low *= 1 - io(clamp((u - .1) / .9)); S.uT = mix(2.5, -.35, ss(0, .8, u)); S.damp = 6; S.left = 0; if (back > 1.35) E.c.classList.remove('away'); if (back > 2.3) endToss(); }
    const live = spin * (1 - ss(0, .6, back)); word.position.set(L.cx, low + flat, L.cz); word.rotation.set(-Math.PI / 2 + spin * Math.PI * 2 + Math.sin(v * 1.1) * .03 * live, Math.sin(v * .9) * .05 * live, 0); S.low = low;
    return shown;
  }
  function endToss() { S.toss = -1; S.tossed = false; S.low = null; if (word) word.visible = false; E.c.classList.remove('away'); }

  /* ═════════ 1コマ ═════════ */
  let acc = 0;
  function world(dt, y) {
    const vh = L.vh; pushes.length = 0; S.shake *= Math.exp(-dt * 6); S.damp = 2; S.uT = S.phase === 'live' ? Math.min(9, S.t - S.born) : -1;
    const w = (y - L.wy) / L.wl, m = (y - L.my) / L.ml, before = S.mode; S.wk = clamp(Math.floor(w + .03), 0, 2);
    S.mode = y < L.my - vh * .5 ? 'hero' : y < L.my + L.ml + vh * .5 ? 'under' : y < sec.sheet.y + vh * .2 ? 'works' : y < L.ny - vh * .55 ? 'flow' : y < L.cy - vh * .2 ? 'sky' : 'contact';
    if (S.mode !== before) { if (S.mode === 'hero' && before !== 'under') peakOf(3); if (before === 'contact' && S.toss >= 0) endToss(); if (word && S.mode !== 'contact') word.visible = false; }
    if (S.phase === 'live' && S.mode !== 'hero' && S.t - S.born < 3.4) S.born -= dt * 9;                 // 幕開けの途中で読み進めたら、残りを早送りする（次の見出しにかからないように）
    poseAt(y); for (const q of marks) q.o.visible = false; if (S.mode !== 'hero') { paperSh.w = 0; tint(1); }
    const since = S.t - S.born, live = S.phase === 'live' && since >= LAND; let shown = 1;
    if (live && S.mode === 'hero') { const h = B.s === 'held' ? B.d : B.want ? up(B.want) : B.h, to = clamp((h - up(1.6)) / up(3.4)); B.wide += (to - B.wide) * (1 - Math.exp(-dt * (to > B.wide ? 5 : 1.05))); const k = ss(0, 1, B.wide) * (1 - ss(0, vh * .42, y)); for (let i = 0; i < 11; i++) pose[i] = mix(pose[i], L.far[i], k); }      // 大きく弾む間はカメラが引き、静まるにつれて寄っていく
    if (S.phase !== 'live' || since < LAND + .02) opening();
    worksScene(dt, w);
    if (live) { if (S.mode === 'flow' || S.mode === 'sky' || S.mode === 'contact') flowScene(dt, y); else company(dt, m); }
    { const k = S.mode === 'flow' || S.mode === 'sky' ? 1 - ss(L.fy + L.fl + vh * .06, L.ny, y) : 0; N.U.uBand.value = mix(80, 2.2, 1 - (1 - k) ** 3); lines.material.uniforms.uW.value = mix(.05, .085, k); }      // 進め方では地面を一本の線に絞り、空へ上がるときに網へ広げる
    if (S.mode === 'contact') { shown = contactScene(dt, clamp((y - L.cy) / L.cl)); pose[9] += 2 * clamp(scrollY - L.cy - L.cl, 0, vh) / L.h; }      // 足元の帯が上がる分だけ、表も一緒に送る
    applyPose();

    // 指とポインタ：触れたマスが選ばれてわずかに沈み、押すと深く沈み、離すと跳ね返る
    const free = S.px >= 0 && live && since > LAND + .5 && S.toss < 0 && S.uT > .4, bouncing = S.mode === 'hero' || S.mode === 'under';
    let onCo = false; if (free && bouncing && co.visible) { const c = screenOf(co.position); onCo = Math.abs(S.px - c.x) < LS * L.ls * c.u && Math.abs(S.py - c.y) < HALF * L.ls * c.u * 1.05; if (onCo) { S.mx = L.ix; S.mz = L.iz; } }
    S.onBlock = false; if (free && S.mode === 'works') { const p = blocks[S.wk]; if (p.o.visible) { const c = screenOf(p.o.position); S.onBlock = Math.abs(S.px - c.x) < PW * .5 * c.u && Math.abs(S.py - c.y) < HB * c.u; } }
    S.over = free && !S.onBlock && (onCo || groundAt(S.px, S.py));
    const was = S.press; S.press = S.over ? S.press + ((S.down ? 1 : .1) - S.press) * (1 - Math.exp(-dt * (S.down ? 5 : 30))) : 0;
    const i = Math.floor((S.mx - N.X0) / N.CW), jz = Math.floor((S.mz - N.Z0) / N.CD), pr = N.U.uPress.value; cur.frame.visible = S.over && !onCo; cur.cell.set(N.X0 + i * N.CW, N.Z0 + jz * N.CD, N.CW, N.CD);
    if (S.over && !onCo) pr.set(S.down ? S.mx : cur.cell.x + N.CW / 2, S.down ? S.mz : cur.cell.y + N.CD / 2, S.down ? mix(.6, 4.4, S.press) : .55, S.down ? .35 + S.press * .75 : .42); else pr.w = 0;
    if (S.letGo) { S.letGo = false; if (was > .12) { hit(S.mx, S.mz, .4 + was * .6, 2.6); if (S.mode === 'hero') hopLetters(.04 + was * .16); } }

    // 網を進める
    acc = Math.min(acc + dt, .06); const h = 1 / 120, sunk = bouncing ? Math.max(B.s === 'held' ? B.d : 0, up(3) * S.press) : up(3) * S.press;
    while (acc >= h) { acc -= h; N.step(h, 0, S.damp); for (const p of pushes) N.pushBox(p[0], p[1], p[2], p[3], p[4], p[5]); if (S.over && !onCo && S.press > .03) N.pushRound(S.mx, S.mz, mix(2.4, 7, S.press), S.down ? sunk : .62); }
    N.tex.needsUpdate = true; N.U.uT.value = S.uT; N.U.uNow.value = S.t; paper.visible = S.uT < 3.2; glow.visible = S.uT > 0; if (S.frame++ % 4 === 0) keepOut(since); moveDigits(dt, shown); hush(dt, since, w);
  }

  // 数字を通さない四角：いま見えている文字の場所
  function keepOut(since) { keep.length = 0; if (since > LAND && S.mode === 'hero') for (const e of [E.if, E.ans, E.intro]) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < L.h) keep.push({ left: r.left, right: r.right, top: r.top - L.oy, bottom: r.bottom - L.oy }); } }

  // 文字の後ろの網を、空に溶かす
  const calm = [{ e: null, k: 0 }, { e: null, k: 0 }];
  function hush(dt, since, w) {
    const list = S.mode === 'hero' ? since > LAND + (L.tall ? 1.8 : .8) && S.phase === 'live' ? [E.intro] : [] : S.mode === 'works' && w > -.3 && w < 3.05 ? [E.works[S.wk].firstElementChild, E.works[S.wk].lastElementChild] : S.mode === 'sky' ? [E.nh, E.nu] : [];
    calm.forEach((c, i) => {
      const want = list[i] || null; if (c.e !== want && c.k < .03) c.e = want; c.k += ((c.e && c.e === want ? 1 : 0) - c.k) * (1 - Math.exp(-dt * 7)); if (i) N.U.uQuietK.value.y = c.k; else N.U.uQuietK.value.x = c.k;
      if (c.e) { const b = c.e.getBoundingClientRect(), l = b.left < L.w * .3 ? -L.w * .3 : b.left, r = L.tall ? L.w * 1.3 : b.right - L.soft * .45, t = b.top - L.oy + L.soft * .2, f = b.bottom - L.oy > L.vh * .8 ? L.h * 1.3 : b.bottom - L.oy; N.U.uQuiet.value[i].set((l + r) / 2 * dpr, (L.h - (t + f) / 2) * dpr, (r - l) / 2 * dpr, (f - t) / 2 * dpr); }
    });
  }

  /* ═════════ 文字の側 ═════════ */
  const parts = $$('main section').map(e => ({ e, y: 0, cell: '' })), measure = () => { for (const p of parts) { p.y = p.e.getBoundingClientRect().top + scrollY; p.cell = cellOf(p.e); } };
  function dom(dt, y) {
    const vh = L.vh, since = S.phase === 'live' ? S.t - S.born : -1;
    // 題名とシート見出しは、衝撃で上下に揺れる
    S.joltV += (-S.jolt * 430 - S.joltV * 15) * dt; S.jolt += S.joltV * dt; const j = Math.abs(S.jolt) > .1 ? S.jolt.toFixed(1) : ''; if (j !== S.joltS) { S.joltS = j; bar.style.transform = j && `translateY(${j}px)`; tabBar.style.transform = j && `translateY(${-j}px)`; }
    if (since >= 0 && y < vh * 1.6) moveLetters(dt, since); tog(E.intro, 'aside', L.tall && (y > vh * .41 || S.mode === 'hero' && B.y < -up(1.4)));
    const back = S.mode === 'contact' && S.toss < 0 ? S.uT < .3 : S.toss >= 0 && S.uT < 0;
    tog(root, 'inked', since < LAND - .5); tog(root, 'paper', since < .06 || back); if (since > LAND + (L.tall ? 2.05 : 1)) tog(root, 'ready', true);
    const m = (y - L.my) / L.ml, at = under.st === 1 ? S.t - under.at : -1, stay = S.mode === 'under' && under.st < 2 && m < (L.tall ? 1.06 : 1.14); tog(E.m1, 'on', stay && at > 0); tog(E.m2, 'on', stay && at > .1); tog(E.m3, 'on', stay && at > .6); tog(E.sig, 'on', stay && at > 1.15);
    const inW = S.mode === 'works' && y > L.wy - vh * .16, w = (y - L.wy) / L.wl, past = p => !L.tall || p.st === 2 || p.st === 1 && p.y < up(3.4); tog(E.wh, 'on', inW && past(blocks[S.wk])); E.works.forEach((e, i) => { tog(e, 'on', inW && past(blocks[i]) && w >= (i ? i - .03 : -1) && w < i + (i > 1 ? 1.05 : L.tall ? .94 : .86)); tog(e, 'caught', blocks[i].st === 2); });
    const t = along(y), g = where(t).g, st = clamp(Math.floor(g / 2 + .02), 0, 2), inF = y > L.fy - vh * .3 && y < L.fy + L.fl + vh * .16; E.steps.forEach((e, i) => tog(e, 'now', inF && i === st));
    tog(E.c, 'on', S.mode === 'contact' && y > L.cy + L.cl * .7); const off = S.mode === 'contact' ? -Math.round(Math.max(0, scrollY - L.cy - L.cl)) : 0; if (off !== S.foot) rowsEl.style.marginTop = (S.foot = off) + 'px';
    // いまの場所を、数式とシート見出しに出す
    const mid = scrollY + vh * .5; let p = parts[0]; for (const s of parts) if (s.y <= mid) p = s; const id = p.e.id; let f = p.e.dataset.f, cell = p.cell;
    if (id === 'works') { f = inW && blocks[S.wk].st === 2 ? E.works[S.wk].dataset.f : ''; cell = 'D' + (14 + S.wk * 3); }
    if (id === 'flow') f = E.steps[st].dataset.f; if (id === 'contact') f = askText() || '＿＿＿＿';
    if (S.phase === 'live' || id !== 'top') formula(f, cell); if (id !== S.sec) tabFor(S.sec = id); typeOn(dt);
  }

  function tick(dt) {
    if (S.stop > 0) { S.stop -= dt; dt *= .06; }             // 当たった一瞬だけ、時間を止める
    S.t += dt; const sy = scrollY, gap = sy - S.y; if (Math.abs(gap) > L.vh * 2.4) S.y = sy - Math.sign(gap) * L.vh * .8; S.y += (sy - S.y) * (1 - Math.exp(-dt * 9)); if (Math.abs(sy - S.y) < .3) S.y = sy;
    world(dt, S.y); dom(dt, S.y);
  }
  const render = () => { const u = sky.material.uniforms; u.uIP.value.copy(cam.projectionMatrixInverse); u.uIV.value.copy(cam.matrixWorld); R.render(scene, cam); };

  /* ═════════ 静かな版：いちばん良い一瞬を1枚だけ描いて、止める ═════════ */
  if (still) {
    root.classList.add('still');
    const shot = () => {
      layout(); L.oy = canvas.getBoundingClientRect().top; L.keys = [[0, L.hero], [9e9, L.hero]]; for (const k of ['my', 'wy', 'ny', 'cy', 'fy']) L[k] = 9e8; sec.sheet.y = 9e8; L.ml = L.wl = L.cl = L.fl = 1; seed = 23; N.flat();
      Object.assign(S, { t: 40, phase: 'live', born: 0, mode: 'hero' }); peakOf(3); for (let i = 0; i < 600 && !(i > 240 && B.s === 'air' && B.t > Math.sqrt(2 * B.h / B.g)); i++) world(1 / 60, 0); S.shake = 0; applyPose(); render();
    };
    shot(); let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(shot, 200); }); quiet(); root.classList.add('still'); return;
  }

  /* ═════════ 触る・移動する ═════════ */
  const inUI = e => e.target.closest?.('a,button,input,label,.bar,.tabs,.sheet,.cell,.last');
  addEventListener('pointermove', e => { S.px = inUI(e) && !S.down ? -1 : e.clientX; S.py = e.clientY; }, { passive: true });
  addEventListener('pointerdown', e => { if (inUI(e) || e.button) return; S.px = e.clientX; S.py = e.clientY; S.down = true; }, { passive: true });
  const lift = e => { if (S.down) S.letGo = e.type === 'pointerup'; S.down = false; if (e.pointerType !== 'mouse') setTimeout(() => { if (!S.down) S.px = -1; }, 60); };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift); document.addEventListener('pointerleave', () => { S.px = -1; S.down = false; });

  const jump = y => scrollTo({ top: y, behavior: 'instant' }), flowAt = i => L.fy + L.fl * [.24, .56, .95][i];
  document.addEventListener('click', e => {                  // ページ内の移動：立体の場面は、いちばん読める位置へ送る
    const a = e.target.closest?.('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1), s = document.getElementById(id); if (!s) return; e.preventDefault();
    jump(id === 'contact' ? L.cy + L.cl : id === 'top' ? 0 : s.getBoundingClientRect().top + scrollY - (s.closest('.sheet') ? L.bar : 0)); s.tabIndex = -1; s.focus({ preventScroll: true });
  });
  E.works.forEach((e, i) => e.addEventListener('focusin', () => { if (!e.classList.contains('on')) jump(L.wy + L.wl * (i + .74)); }));      // Tabキーで来たときも、その場面を出す
  E.steps.forEach((e, i) => e.addEventListener('focusin', () => { if (!e.classList.contains('now')) jump(flowAt(i)); }));
  E.c.addEventListener('focusin', () => { if (!E.c.classList.contains('on')) jump(L.cy + L.cl); });

  $('#ask').addEventListener('submit', () => {               // 打った言葉を、塊にして落とす
    if (S.toss >= 0 || S.mode !== 'contact') return; const s = (askText() || '＿＿＿＿') + '。', cut = s.search(/[、，]/); q.blur();
    const at = s.length <= 9 ? 0 : cut > 1 && cut < s.length - 3 ? cut + 1 : Math.ceil(s.length / 2); if (word) { scene.remove(word); word.userData.free(); }
    word = block({ t: faceTexture('佐藤健司公認会計士事務所がいれば、', at ? [s.slice(0, at), s.slice(at)] : [s], '#0A4EA0'), white: true }); const wide = (L.tall ? .86 : .64) * L.w; word.scale.setScalar(wide * (L.hc - up(12)) / (PW * L.h / 2 / Math.tan(18 * D) + wide * PD)); word.visible = false; scene.add(word);
    shadowOf(g => g.fillRect(-400, -178, 800, 356)); E.c.classList.add('away'); S.toss = 0; S.tossed = false;
  });

  /* ═════════ まわす ═════════ */
  const fit = () => { layout(); measure(); }; fit(); addEventListener('load', fit); document.fonts.ready.then(fit); let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (canvas.clientWidth !== L.w || Math.abs(canvas.clientHeight - L.h) > 2) fit(); }, 140); });
  S.y = scrollY; let last = 0, raf = 0, slow = 16, n = 0; const covered = () => { const b = sheet.getBoundingClientRect(); return b.top <= L.bar && b.bottom >= innerHeight - L.tabs; };
  function frame(now) {
    raf = requestAnimationFrame(frame); const ms = now - last; last = now; if (window.__manual) return; tick(clamp(ms / 1000, .001, .045)); if (!covered()) render();          // 白いシートを読んでいる間は、描くのを休む
    slow += (Math.min(ms, 80) - slow) * .05; if (++n > 90 && slow > 24 && dpr > 1) { dprMax = Math.max(1, dpr - .25); n = 0; slow = 16; layout(); }                              // 重い端末では、描く細かさを下げる
  }
  const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  document.addEventListener('visibilitychange', run); tick(1 / 60); render(); root.classList.add('drawn'); run();
  // 検査用：時間を手で進める／いまの高さを読む
  window.__tick = (dt, times = 1, each) => { for (let i = 0; i < times; i++) { tick(dt); each?.(); } render(); };
  const boxOf = (o, w, h) => { const c = screenOf(o.position); return [c.x - w * c.u, c.y - h * c.u, c.x + w * c.u, c.y + h * c.u]; };
  window.__step = tick; window.__S = S; window.__now = () => ({ mode: S.mode, box: co.visible ? boxOf(co, LS * .96 * co.scale.y, HALF * co.scale.y) : null, bk: blocks.map(p => p.o.visible ? boxOf(p.o, PW / 2, HB) : null), s: S.phase === 'live' ? S.t - S.born : -1, b: B.s, r: B.r, co: co.visible ? co.position.y - (S.phase !== 'live' || S.t - S.born < REL + PASS * 1.3 ? .8 * L.ls : HALF * co.scale.y) : null, net: co.visible ? N.heightAt(co.position.x, co.position.z) : null, zero: digits[0].on ? digits[0].y - .62 * digits[0].s : null, blocks: blocks.map(p => p.o.visible ? p.y : null), g: S.g, word: S.toss >= 0 ? S.low : null, left: digits.filter(d => d.on && d.m.visible).length });
  window.__info = () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, dpr, ls: L.ls, fp: L.fp, bp: L.bp, wl: L.wl, pose: [...pose].map(v => +v.toFixed(2)) }); window.__ready = true;
}
