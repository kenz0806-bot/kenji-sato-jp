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
const tabFor = id => {
  for (const a of tabs) {
    if (!a.dataset.s.split(' ').includes(id)) { a.removeAttribute('aria-current'); continue; }
    a.setAttribute('aria-current', 'true'); const room = tabBar.clientWidth;                                   // 横に流れる幅のときは、いまの見出しが見えるように送る
    if (tabBar.scrollWidth > room) tabBar.scrollTo({ left: a.offsetLeft - (room - a.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
  }
};

/* ───────── お問い合わせの一文（この画面の中だけ。送信も保存もしない） ───────── */
const q = $('#q'), hot = window.claude?.hot;
hot?.snapshot?.(() => ({ q: q.value })); hot?.ready?.(d => { if (d?.q) q.value = d.q; });
const askText = () => q.value.trim().replace(/[。．.]$/, '');
$('#ask').addEventListener('submit', e => e.preventDefault());

/* ───────── 白いシート：列と行の見出し、ポインタの下の選択枠 ───────── */
const sheet = $('#sheet'), HEAD = 26, ROW = 32;
{
  const hc = el('div'), hr = el('div'), sel = $('#sel'); hc.className = 'hc'; hr.className = 'hr'; hc.ariaHidden = hr.ariaHidden = 'true'; sheet.append(hc, hr);
  const cols = () => innerWidth > 900 ? 12 : innerWidth > 600 ? 6 : 4, side = () => innerWidth > 900 ? 44 : 0;
  const fill = () => {
    if (hc.childElementCount !== cols()) hc.replaceChildren(...Array.from({ length: cols() }, (_, i) => el('span', 'ABCDEFGHIJKL'[i])));
    const n = Math.floor((sheet.offsetHeight - HEAD) / ROW); if (hr.childElementCount !== n) hr.replaceChildren(...Array.from({ length: n }, (_, i) => el('span', 24 + i)));
  };
  fill(); addEventListener('resize', fill); addEventListener('load', fill); document.fonts?.ready.then(fill);
  sheet.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const b = sheet.getBoundingClientRect(), cw = (innerWidth - side()) / cols(), x = e.clientX - side(), y = e.clientY - b.top - HEAD;
    sel.style.opacity = x > 0 && y > 0 && !e.target.closest('.fill,.cells,h2,p,img,a') ? 1 : 0;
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
  window.__boot = true;   root.classList.remove('live', 'paper', 'inked'); formula('思いきり、跳べる。', 'B4', true);
  const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const s = e.target.closest('section'); formula(e.target.dataset.f || '', s.dataset.ref, true); tabFor(s.id); } }, { rootMargin: '-45% 0px -45% 0px' });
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
  const shCompany = g => { g.font = `900 400px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('会社', 0, 6); }; shadowOf(shCompany);

  const paper = N.makePaper(numT, shT), glow = N.makeGlow(), lines = N.makeLines(), knots = N.makeKnots(), cur = N.makeCursor();
  glow.renderOrder = 2; lines.renderOrder = 3; knots.renderOrder = 4; cur.frame.renderOrder = 5;
  const paperSh = paper.material.uniforms.uShadow.value, shade = glow.material.uniforms.uShade.value, dark = glow.material.uniforms.uDark;
  scene.add(sky, paper, glow, lines, knots, cur.frame);

  // 会社：白い紙の上では青、青空の中では白
  const LS = 5, HALF = LS * .47, coMat = solid('#ffffff', '#b4cff6', '#3a74cd'), co = new THREE.Group();
  const blueSet = ['#1557b4', '#0A4EA0', '#052c60'].map(c => new THREE.Color(c)), whiteSet = ['#ffffff', '#b4cff6', '#3a74cd'].map(c => new THREE.Color(c));
  ['会', '社'].forEach((ch, i) => { const m = new THREE.Mesh(glyphGeo(ch, LS, 1.6, .07), coMat); m.position.x = (i - .5) * LS; co.add(m); }); scene.add(co);
  const tint = k => ['uLit', 'uMid', 'uDark'].forEach((u, i) => coMat.uniforms[u].value.lerpColors(blueSet[i], whiteSet[i], k));

  // 数字：互いに離れた持ち場（lane, deep）を持ち、跳ねるたびにそこへ戻っていく
  const ink = [solid('#ffffff', '#b4cff6', '#3a74cd'), solid('#d4e5fd', '#86b2ee', '#2a62b8'), solid('#18202f', '#0c111b', '#05070c', '#4a7cc4')], shapes = {}, digits = [];
  for (let i = 0; i < 30; i++) {
    const ch = '0374915826,140376985201'[i % 23], m = new THREE.Mesh(shapes[ch] ||= glyphGeo(ch, 1.6, .56, .035), ink[i % 9 === 4 ? 2 : i % 4 === 1 ? 1 : 0]); m.rotation.order = 'ZXY'; m.visible = false; scene.add(m);
    digits.push({ i, m, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, tx: 0, tz: 0, k: 1, lane: 0, deep: 0, rx: 0, ry: rnd(-1, 1), rz: 0, wx: 0, wy: 0, wz: 0, min: rnd(7, 12), s: rnd(.8, 1.12), wait: 0, hop: 0, hopV: 0, see: 1, on: false });
  }

  // 主な支援の塊：表は黒い「いま」、裏は白い「目指す状態」。右から左へ並べ、前の塊が文字と反対の側へ抜けるようにする
  const WX = [13.5, 4.5, -4.5, -13.5], WAZ = [-15, 13, -12, 15], TURN = [1, -3, 3, 1], AXIS = ['x', 'y', 'x', 'y'], HB = PH / 2;
  const SAY = [
    [['担当者に聞かないと、', '分からない。'], ['担当が替わっても、', '説明できる。']],
    [['評価の作業まで、', '手が回らない。'], ['記録と手順が、', '翌期も社内で使える。']],
    [['何から始めるか、', '決めかねている。'], ['正確な情報を、', '適時に開示できる。']],
    [['どこまで調べるか、', '迷っている。'], ['事実と再発防止策を、', '説明できる。']]
  ];
  const blocks = SAY.map(([a, b], k) => {
    const o = block({ t: faceTexture('いま', a, '#ffffff') }, { t: faceTexture('目指す状態', b, '#0A4EA0') }, AXIS[k]); o.rotation.order = 'YXZ'; o.visible = false; scene.add(o);
    return { o, k, st: 0, y: 24, v: 0, r: 0, lean: 0, hit: false };
  });
  let word = null;                                           // お問い合わせで打った言葉の塊

  // ホップ・ステップ・ジャンプ：だんだん高くなる3つの弧と、その軌跡
  const ARC = [[-15.4, -8.6, 2.4], [-8.6, 3.2, 4.5], [3.2, 19.4, 19]], trail = [];
  {
    const g = new THREE.BoxGeometry(.44, .13, .13), m = solid('#ffffff', '#ffffff', '#cfe1fb');
    ARC.forEach(([a, b, h], k) => {
      const n = [8, 15, 24][k];
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n; if (k === 2 && u > .5) break;
        const o = new THREE.Mesh(g, m); o.position.set(mix(a, b, u), 4 * h * u * (1 - u) + .3, 0); o.rotation.z = Math.atan2(4 * h * (1 - 2 * u), b - a); o.visible = false; o.userData.t = k + u; scene.add(o); trail.push(o);
      }
    });
  }

  /* ═════════ 画面の寸法と、カメラの置き場所 ═════════ */
  const L = { keys: [], nd: 30 }, heads = $('#heads'), [colsEl, rowsEl, corner] = heads.children;
  const sec = {}; for (const id of ['top', 'message', 'works', 'sheet', 'flow', 'notes', 'contact']) sec[id] = { e: $('#' + id), y: 0, h: 0 };
  const E = { stage: $('.hero .stage'), h1: $('h1'), if: $('#if'), ans: $('#answer'), intro: $('.intro'), hint: $('#hint'), mh: $('.message h2'), m1: $('.m1'), m2: $('.m2'), m3: $('.m3'), wh: $('.works-h'), track: $('#works .track'), works: $$('.work'), ws: $('#workStage'), flow: $('#flow'), fs: $('#flowStage'), ftrack: $('#flow .track'), fh: $('.flow h2'), steps: $$('.step'), nh: $('.notes h2'), nu: $('.notes ul'), np: $('.notes p'), c: $('#contactStage') };
  let dpr = 1, dprMax = 9;

  // 焦点 c を画面の (px,py) に、1単位を pxu ピクセルの大きさで置くカメラ
  // 返す値：[中心x,y,z, 距離, 仰角, 方位, 首の上げ下げ, 画角, 横のずらし, 縦のずらし, 傾き]
  const aim = (c, pxu, elev, az, fov, px, py, roll = 0) => { const k = L.h / 2 / Math.tan(fov * D / 2); return [...c, k / pxu, elev, az, Math.atan((py - L.h / 2) / k) / D, fov, px / L.w * 2 - 1, 0, roll]; };

  function layout() {
    L.w = canvas.clientWidth || innerWidth; L.h = canvas.clientHeight || innerHeight; L.tall = L.w <= L.h; L.sp = L.w <= 600;
    const css = getComputedStyle(root), num = n => parseFloat(css.getPropertyValue(n)), side = L.w > 900 ? 44 : 0; L.bar = still ? 0 : num('--bar'); L.tabs = still ? 0 : num('--tabs');
    dpr = Math.min(devicePixelRatio || 1, L.w < 900 ? 1.75 : 2, dprMax); R.setPixelRatio(dpr); R.setSize(L.w, L.h, false); cam.aspect = L.w / L.h;
    N.U.uRes.value.set(L.w * dpr, L.h * dpr); N.U.uDpr.value = dpr;
    E.flow.classList.toggle('one', L.tall);                   // 縦長の画面では、進め方の説明を1つずつ同じ場所に出す
    for (const [stage, list] of [[E.ws, E.works], [E.fs, E.steps]]) { stage.style.setProperty('--ph', 'auto'); stage.style.setProperty('--ph', Math.max(...list.map(e => e.offsetHeight)) + 'px'); }
    L.nd = L.tall ? 17 : 30; digits.forEach((d, i) => { d.lane = -1 + 2 * (i + .5) / L.nd; d.deep = (i * .618034 + .35) % 1; });

    // 真上から見たときの1マスを、表計算らしい大きさにそろえる。罫線は行・列の見出しの端にぴったり合わせる
    const T = Math.tan(18 * D), ppu = Math.max((L.w <= 600 ? 88 : L.w < 1000 ? 104 : 118) / N.CW, L.w / 53, L.h / 33), top = L.bar + HEAD, cw = N.CW * ppu, cd = N.CD * ppu;
    const nx = Math.round(((side - L.w / 2) / ppu - N.X0) / N.CW), nz = Math.round(((top - L.h / 2) / ppu - N.Z0) / N.CD);
    L.hc = L.h / 2 / ppu / T; L.cx = N.X0 + nx * N.CW - (side - L.w / 2) / ppu; L.cz = N.Z0 + nz * N.CD - (top - L.h / 2) / ppu; L.top = [L.cx, 0, L.cz, L.hc, 90, 0, 0, 36, 0, 0, 0];
    colsEl.replaceChildren(...Array.from({ length: Math.ceil(L.w / cw) }, (_, i) => el('span', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i] || '', { left: side + i * cw + 'px', width: cw + 'px' })));
    rowsEl.replaceChildren(...Array.from({ length: side ? Math.ceil(L.h / cd) : 0 }, (_, j) => el('span', j + 1, { top: HEAD + j * cd + 'px', height: cd + 'px' }))); rowsEl.style.display = corner.style.display = side ? '' : 'none';
    L.foot = still ? 0 : E.c.lastElementChild.offsetHeight; E.c.style.setProperty('--foot', L.foot + 'px'); E.c.style.setProperty('--cd', cd + 'px');
    drawNumbers(nx, nz, Math.ceil(L.w / cw) + 1, Math.ceil(L.h / cd) + 1, cw, cd);

    // 各場面の始まりと長さ
    const vh = L.vh = E.c.offsetHeight || L.h, topOf = e => e.getBoundingClientRect().top + scrollY; for (const s of Object.values(sec)) { s.y = topOf(s.e); s.h = s.e.offsetHeight; }
    L.my = sec.message.y; L.ml = sec.message.h - vh; L.wy = topOf(E.track); L.wl = (E.track.offsetHeight - vh) / 4; L.fy = topOf(E.ftrack); L.fl = E.ftrack.offsetHeight - vh; L.ny = sec.notes.y; L.cy = sec.contact.y; L.cl = sec.contact.h - vh;

    root.style.setProperty('--it', E.stage.offsetHeight - E.intro.offsetTop + 'px');                      // 説明の箱の上端（縦長では、触り方の案内をここに付ける）
    // 見出しを必ず全部読めるように、「会社」が跳ぶ場所を先に決める（横長＝見出しの右、縦長＝見出しの下）
    const s0 = E.stage.getBoundingClientRect(), box = e => { const r = e.getBoundingClientRect(); return { l: r.left - s0.left, r: r.right - s0.left, t: r.top - s0.top, b: r.bottom - s0.top, w: r.width }; };
    const ans = box(E.ans.lastElementChild), hint = E.hint.getBoundingClientRect(); L.headR = Math.max(...$$('#answer b').map(b => box(b).r));
    const k36 = L.h / 2 / T, k46 = L.h / 2 / Math.tan(23 * D); let px, py, pxu, free, low = 8;
    if (L.tall) {
      pxu = k46 / 27; py = hint.width ? hint.top - pxu * .9 : E.intro.offsetTop - L.h * .018; free = py - ans.b - 10; px = L.w / 2;
      L.ls = Math.min(.6 * free / (LS * .94 * pxu), .86 * L.w / (LS * 1.95 * pxu)); L.up = Math.max(.5, (free - LS * .94 * L.ls * pxu) * .82 / pxu);
    } else {
      const x0 = L.headR + L.w * .018, x1 = L.w * .985; px = (x0 + x1) / 2; py = L.h * .815; pxu = k36 / 22.5;
      const sky = clamp(ans.b + L.h * .012, L.h * .5, L.h * .74), deg = y => Math.atan((y - L.h / 2) / k36) / D; low = clamp(deg(py) - deg(sky), 3.6, 7.5);        // 見出しが空の中に収まる仰角
      L.ls = Math.min(1, (x1 - x0) / (LS * 1.98 * pxu)); free = py - L.bar - 14; L.up = Math.max(.8, Math.min(5.4, (free - LS * .94 * L.ls * pxu) / pxu));
    }
    const hx = L.tall ? .5 : .62, hy = L.tall ? .62 : .56; L.ix = L.cx + (hx - .5) * L.w / ppu; L.iz = L.cz + (hy - .5) * L.h / ppu;
    const c0 = [L.ix, 0, L.iz], fov = L.tall ? 46 : 36, P = L.tall ? (a, b) => b : a => a;                 // P(横長, 縦長)
    L.hero = aim(c0, pxu, low, 0, fov, px, py);
    const near = aim(c0, pxu * 1.2, 4, 0, fov, px, py);
    L.pit = aim([L.ix, -2.4, L.iz], (L.tall ? L.h / 2 / Math.tan(26 * D) / 23 : L.h / 2 / Math.tan(22 * D) / 19), 52, 0, L.tall ? 52 : 44, L.w * (L.tall ? .5 : .56), L.h * .56);
    // 網の下
    const ku = L.h / 2 / Math.tan(23 * D), un = P(aim([0, 0, -1], ku / 18.5, -12.5, -5, 46, L.w * .58, L.h * .245), aim([0, 0, -1], ku / 24, -13, 0, 46, L.w * .5, L.h * .235)), un2 = P(aim([0, 0, -1], ku / 16.5, -13, 5, 46, L.w * .58, L.h * .235, 1.6), aim([0, 0, -1], ku / 22, -13.5, 3, 46, L.w * .5, L.h * .225, 1.6));
    // 主な支援：塊の大きさから距離を決める
    const cellTop = L.tall ? Math.min(...E.works.map(e => L.h - (L.h - vh) - L.tabs - e.offsetHeight)) : L.h - L.tabs; L.bp = P(Math.min(L.w * .515, L.h * .9), Math.min(L.w * .9, 620)) / (PW + 1.1);
    L.goal = L.tall ? clamp(1.1 + (cellTop - L.bp * 3.95 - mix(L.bar, cellTop, .37)) / L.bp, 4.75, 7.4) : clamp((L.h * .565 - L.bar) / L.bp - 1.85, 3.9, 4.75);      // 白い塊が浮く高さ（縦長では空いている上のほうまで。横長では上の帯に触れない所まで）
    const work = (k, s) => aim([WX[k], 1, 0], L.bp, P(11, 12), WAZ[k] * s * P(1, .7), P(36, 46), P(L.w * .668, L.w * .5), P(L.h * .565, cellTop - L.bp * 3.95)), over = aim([-2, 0, 0], P(k36 / 27, k46 / 32), 11, -30, P(36, 46), L.w * .5, L.h * .72);
    // 進め方：横長では3つの弧を1枚に収め、縦長では「会社」を追う
    const stepH = Math.max(...E.steps.map(e => e.offsetHeight)); L.fg = L.h - (L.h - vh) - L.tabs - stepH - P(L.h * .045, L.h * .085); L.fp = P(L.w / 37.5, L.w * .54 / (LS * 1.95 * .62));
    {                                                          // 「会社」が上がってよいのは、見出しの下まで。最後のジャンプだけ、横長では見出しの右を抜けて上がる
      const half = HALF * (L.tall ? .62 : .56) * L.fp, y0 = L.fg - half, below = E.fh.getBoundingClientRect().bottom - E.fs.getBoundingClientRect().top + half + L.h * .025;
      L.share = clamp((y0 - below) / (ARC[1][2] * L.fp), .15, L.tall ? .6 : 1); L.ftop = L.tall ? Math.min(y0 - 20, below) : L.bar + (y0 - L.bar) * .3;
    }
    const flow = e => aim([0, 0, 0], L.fp, e, 0, P(36, 46), L.w * .5, L.fg);
    // 空の上、そして見下ろして、はじめのシートへ
    const high = a => aim([4, 0, -14], P(k36 / 66, k46 / 74), 21, a, P(36, 46), L.w * .5, L.h * .86), dive = [L.cx, 0, L.cz, Math.max(62, L.hc * 2.2), 62, -30, 0, 36, 0, 0, -12];
    const k = L.keys = [[0, L.hero], [vh * .5, L.hero], [L.my - vh * .3, near], [L.my + L.ml * .05, un], [L.my + L.ml, un2], [sec.works.y - vh * .02, over]];
    for (let i = 0; i < 4; i++) k.push([L.wy + L.wl * (i + .05), work(i, 1)], [L.wy + L.wl * (i + .88), work(i, .55)]);
    k.push([sec.sheet.y + sec.sheet.h * .5, flow(5)], [L.fy, flow(5)], [L.fy + L.fl, flow(3.5)], [L.ny + vh * .1, high(-14)], [L.ny + sec.notes.h - vh * .8, high(-2)], [L.cy + L.cl * .2, dive], [L.cy + L.cl * .66, L.top], [L.cy + L.cl, L.top]); k.sort((a, b) => a[0] - b[0]);
  }

  // 表計算らしい中身（数字は架空の例）
  function drawNumbers(nx, nz, nc, nr, cw, cd) {
    const s = Math.min(dpr, 4096 / (nc * cw), 4096 / (nr * cd)), g = numC.getContext('2d'); numC.width = Math.round(nc * cw * s); numC.height = Math.round(nr * cd * s); g.scale(s, s); g.fillStyle = '#fff'; g.fillRect(0, 0, nc * cw, nr * cd); g.textBaseline = 'middle';
    const names = ['', '売上高', '売上原価', '売上総利益', '販売費', '一般管理費', '営業利益', '受取利息', '支払利息', '経常利益', '', '現金及び預金', '売掛金', '棚卸資産', '前払費用', '建物', '機械装置', '土地', '', '買掛金', '未払金', '借入金', '資本金', '利益剰余金'], size = L.w <= 600 ? 13 : 15;
    const note = Math.floor(((still ? L.h : E.c.offsetHeight || L.h) - L.bar - HEAD - L.tabs - L.foot) / cd + .2) - 1; let r = 5; const rn = () => (r = r * 48271 % 2147483647) / 2147483647;
    const put = (t, x, y, right, col, font) => { g.font = `500 ${size}px ${font}`; g.fillStyle = col; g.textAlign = right ? 'right' : 'left'; g.fillText(t, x, y); };
    for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
      const y = (j + .52) * cd, v = rn(), name = names[j];
      if (j === note && i < 2) { if (!i) put('※数字は架空の例です', 8, y, false, '#66758e', FONT); }
      else if (!i) { if (name) put(name, 8, y, false, '#66758e', FONT); }
      else if (!j) put((i + 2) % 12 + 1 + '月', (i + 1) * cw - 10, y, true, '#66758e', FONT);
      else if (name || j > 23 && v > .5) put(Math.round(10 ** (2.4 + v * 2)).toLocaleString('en-US'), (i + 1) * cw - 10, y, true, '#8d9bb1', '"IBM Plex Mono",monospace');
    }
    numT.dispose(); numT.needsUpdate = true; paper.material.uniforms.uReg.value.set(N.X0 + nx * N.CW, N.Z0 + nz * N.CD, nc * N.CW, nr * N.CD);
  }

  /* ═════════ 状態と、カメラ ═════════ */
  const S = { t: 0, y: 0, phase: 'type', born: 0, uT: -1, load: 0, damp: 4, mode: 'hero', wk: 0, px: -1, py: 0, down: false, press: 0, mx: 0, mz: 0, over: false, shake: 0, jolt: 0, joltV: 0, joltS: '', stop: 0, fol: 0, folV: 0, g: 0, jx: 0, jy: 0, sec: '', toss: -1, frame: 0 };
  const pose = new Float32Array(11), v3 = new THREE.Vector3(), ray = new THREE.Vector3(), pushes = [], keep = [];
  const FALL = .46, REL = .56, PASS = .3, LAND = 1.62;       // 落下の長さ／はじき返す時刻／画面を突き抜けるまで／戻ってくる時刻（秒）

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
  // 画面の点を、カメラから dist だけ離れた空中の点に直す
  const screenTo = (sx, sy, dist, v) => v.set(sx / L.w * 2 - 1, 1 - sy / L.h * 2, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(dist).add(cam.position);
  function groundAt(sx, sy) {
    ray.set(sx / L.w * 2 - 1, 1 - sy / L.h * 2, .5).unproject(cam).sub(cam.position); if (Math.abs(ray.y) < 1e-4) return false;
    const t = -cam.position.y / ray.y; if (t < 0 || t > 90) return false; S.mx = cam.position.x + ray.x * t; S.mz = cam.position.z + ray.z * t; return Math.abs(S.mx) < 27.5 && Math.abs(S.mz) < 17;
  }

  /* ═════════ 力：網に当たる・跳ねる ═════════ */
  const chars = $$('#answer b').map((e, i) => ({ e, i, y: 0, v: 0, r: 0, a: 1, on: false, s: '' }));

  // 当たった所からマス目が光り、輪になって持ち上がり、外へ走る。画面の道具立ても揺れる
  function hit(x, z, power, r = 4.5) {
    N.ripple(x, z, power); N.ringKick(x, z, r + 1, 1.5, power * 16); S.shake = Math.max(S.shake, power); S.joltV += power * 190;
    if (power < .55) return;
    for (const d of digits) { const far = Math.hypot(d.x - x, d.z - z); if (far < 19) { d.hop = .02 + far / 26; d.hopV = (8 + 12 * power) * (1 - far / 26); } }
    if (S.mode === 'hero') for (const c of chars) if (c.on) c.v -= power * 190;
  }
  // 沈みこみの形：速く沈み、底でこらえ、一気に返す（0→1→0）
  const dip = u => u < .42 ? 1 - (1 - u / .42) ** 2 : u < .58 ? 1 + .03 * Math.sin((u - .42) / .16 * Math.PI) : 1 - ((u - .58) / .42) ** 1.9;

  // ひとりでに弾み続ける「会社」。強く落ちるほど、深く長く沈む
  const B = { y: 0, v: 0, air: true, t: 0, T: .4, A: 0, n: 0, last: -9, rz: 0, ry: 0, tz: 0, ty: 0 }, GB = 42;
  function bounce(dt, x, z, lo, hi, max) {
    if (B.air) {
      B.y += B.v * dt - .5 * GB * dt * dt; B.v -= GB * dt;
      if (B.y <= 0 && B.v < 0) { const v = -B.v; B.air = false; B.t = 0; B.y = 0; B.in = v; B.A = clamp(v * .088, .9, 6.4); B.T = mix(.3, .6, B.A / 6.4); B.last = S.t; hit(x, z, clamp(v / 46, .26, 1.25), 4.4 * L.ls); }
    } else {
      B.t += dt; const u = B.t / B.T; B.y = -B.A * dip(Math.min(1, u));
      if (u >= 1) { B.air = true; B.y = 0; B.n++; B.v = Math.min(max, Math.max(B.n % 4 ? lo : hi, B.in * .55)); B.tz = rnd(-.1, .1); B.ty = rnd(-.32, .32); }
    }
    const k = 1 - Math.exp(-dt * 5); B.rz += (B.tz - B.rz) * k; B.ry += (B.ty - B.ry) * k;
  }

  // 数字の持ち場：場面ごとに決める。塊や「会社」の足もとと、文字の側は空ける
  function home(d) {
    const a = d.lane, b = d.deep; let x, z, k = 1;
    if (S.mode === 'hero') {
      if (L.tall) { x = L.ix + a * 6.6; z = L.iz - 5 - b * 12; k = .72; }
      else { x = L.ix + mix(-8.5, 12.5, (a + 1) / 2); z = L.iz + mix(-15, 4.6, b); if (Math.abs(x - L.ix) < 6.2 * L.ls && z > L.iz - 4) z = L.iz - 5 - b * 10; if (x < L.ix - 5) k = .6; }
    } else if (S.mode === 'under') { x = a * (L.tall ? 9 : 16); z = mix(-14, 4, b); if (Math.abs(x) < 6 && z > -5) z = -7 - b * 7; }
    else if (S.mode === 'works') { const c = WX[S.wk]; x = c + a * (L.tall ? 8 : 13); z = mix(-15, 3.4, b); if (Math.abs(x - c) < 6.8 && z > -5) z = -6.5 - b * 8; k = .85; }
    else { x = a * 18; z = mix(-16, -4.5, b); k = .7; }
    d.tx = clamp(x, -27, 27); d.tz = clamp(z, -16.5, 8); d.k = k;
  }
  function moveDigits(dt, scale) {
    const vm = cam.matrixWorldInverse.elements, zoom = L.h / 2 * cam.projectionMatrix.elements[5], free = S.phase !== 'live' || S.t - S.born < LAND;
    for (const d of digits) {
      if (d.i >= L.nd || !d.on || scale < .02) { d.m.visible = false; continue; } if (d.wait > 0) { d.wait -= dt; d.m.visible = false; continue; }
      home(d);
      if (!free && (Math.abs(d.x - d.tx) > 12 || d.y < -25)) { d.x = d.tx; d.z = d.tz; d.y = 16 + d.deep * 14; d.vx = d.vz = 0; d.vy = -4; d.see = 0; }       // 場面が変わったら、空から降ってくる
      if (d.hop > 0 && (d.hop -= dt) <= 0) d.vy = Math.max(d.vy, d.hopV * d.k);
      d.vy -= 30 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const r = .64 * d.s, h = N.heightAt(d.x, d.z);
      if (d.y - r < h) {
        const up = N.speedAt(d.x, d.z), rel = d.vy - up; d.y = h + r;
        if (rel < 0) {
          N.kick(d.x, d.z, Math.max(rel, -16) * .34); d.vy = Math.min(24, Math.max(up * 1.05 - rel * .6, d.min * d.k)); const air = d.vy / 15;
          d.vx = clamp((d.tx - d.x) / air * .5, -9, 9) + rnd(-.8, .8); d.vz = clamp((d.tz - d.z) / air * .5, -7, 7) + rnd(-.8, .8);
          for (const o of digits) if (o !== d && o.on && o.i < L.nd) { const dx = d.x - o.x, dz = d.z - o.z, q = dx * dx + dz * dz; if (q < 6 && q > .001) { const f = 1.8 / Math.sqrt(q); d.vx += dx * f; d.vz += dz * f; } }     // 近づきすぎたら離れる
          d.wx = rnd(-.4, .3); d.wy = rnd(-.7, .7); d.wz = rnd(-.5, .5); if (d.vy > 13) d.wx -= Math.PI * 2;
        }
      }
      const e = 1 - Math.exp(-dt * 4.2); d.rx += (d.wx - d.rx) * e; d.ry += (d.wy - d.ry) * e; d.rz += (d.wz - d.rz) * e; if (d.rx < -6.1) { d.rx += 6.2832; d.wx += 6.2832; }
      // 文字の上に来た数字は、姿を消す
      v3.set(d.x, d.y, d.z).project(cam); const sx = (v3.x + 1) / 2 * L.w, sy = (1 - v3.y) / 2 * L.h, rad = d.s * .95 * zoom / Math.max(.5, -(vm[2] * d.x + vm[6] * d.y + vm[10] * d.z + vm[14])); let see = 1;
      for (const b of keep) if (!(d.z < b.z) && sx + rad > b.left - 8 && sx - rad < b.right + 8 && sy + rad > b.top - 4 && sy - rad < b.bottom + 4) see = 0;
      d.see += (see - d.see) * (1 - Math.exp(-dt * (see ? 7 : 26)));
      d.m.visible = d.see * scale > .03; d.m.position.set(d.x, d.y, d.z); d.m.rotation.set(d.rx, d.ry, d.rz); d.m.scale.setScalar(d.s * scale * d.see);
    }
  }
  // 着地の点から、数字をはじけさせる
  function burst(x, z) {
    for (const d of digits) { const a = d.lane * Math.PI, r = 2 + d.deep * 12; d.x = clamp(x + Math.cos(a) * r, -26, 26); d.z = clamp(z + Math.sin(a) * r * .8, -16, 9); d.y = .4; d.vx = Math.cos(a) * rnd(2, 8); d.vz = Math.sin(a) * rnd(1, 5); d.vy = rnd(16, 34) * (1 - r / 30); d.wait = r / 25; d.see = 1; d.on = true; }
  }

  /* ═════════ 冒頭：落ちる → 深く沈む → 画面を突き抜ける → 戻った着地で見出しが出る ═════════ */
  function opening(dt) {
    const y = S.y, vh = L.vh, T = L.top;
    if (S.phase !== 'live' && y > vh * .6) { S.phase = 'live'; S.born = S.t - 9; N.U.uHit.value.set(L.ix, L.iz, 25); burst(L.ix, L.iz); for (const c of chars) c.on = true; B.air = true; B.y = 3; B.v = 0; }       // 途中まで読んだ所から開いたとき
    if (S.phase === 'type') { S.uT = -1; S.load = 0; S.damp = 8; co.visible = false; if (S.t > .3) formula('思いきり、跳べる。', 'B4'); if (S.t > .62) { S.phase = 'fall'; S.born = S.t; } for (let i = 0; i < 11; i++) pose[i] = T[i]; return; }
    if (S.phase === 'fall') {
      const u = clamp((S.t - S.born) / FALL), w = u * u * .9 + u * .1; for (let i = 0; i < 11; i++) pose[i] = T[i]; pose[3] += Math.sin(u * Math.PI) * .8;
      co.visible = true; co.scale.setScalar(L.ls); co.position.set(L.ix, mix(L.hc * 1.34, .8 * L.ls, w), L.iz); co.rotation.set(-Math.PI / 2, 0, (1 - u) * .24); tint(0); paperSh.set(L.ix, L.iz, mix(30, 12.6 * L.ls, w), ss(0, 1, u) * .64);
      if (u >= 1) { S.phase = 'live'; S.born = S.t; S.stop = .055; S.uT = 0; paperSh.w = 0; N.U.uHit.value.set(L.ix, L.iz, 25); hit(L.ix, L.iz, 1.3, 5); burst(L.ix, L.iz); }
      return;
    }
    const s = S.t - S.born; if (s > LAND + .02 || s < 0) return;
    // カメラ：真上 → 穴をのぞき込む → 地平まで振り下ろす
    const a = out(clamp(s / .44)), b = io(clamp((s - .68) / .86)), away = ss(vh * .1, vh * .6, y); for (let i = 0; i < 11; i++) pose[i] = mix(mix(mix(T[i], L.pit[i], a), L.hero[i], b), pose[i], away);
    co.visible = true; co.scale.setScalar(L.ls); tint(ss(.24, .46, s)); const flat = .8 * L.ls;
    if (s < REL) {                                           // 深く沈み、底でこらえる
      const u = s / REL, bottom = -8.6 * dip(u); co.position.set(L.ix, bottom + flat, L.iz); co.rotation.set(-Math.PI / 2 + .12 * ss(.3, 1, u), 0, Math.sin(u * 7) * .05); pushes.push([L.ix, L.iz, LS * .96 * L.ls, LS * .46 * L.ls, bottom, 0]);
    } else if (s < REL + PASS * 1.3) {                       // 画面へ向かって跳ね上がり、突き抜ける
      if (!S.shot) { S.shot = true; hit(L.ix, L.iz, 1.1, 5); }
      const u = (s - REL) / PASS, p = L.pit, e = p[4] * D, f = u ** 1.12; v3.set(p[0], p[1] + p[3] * Math.sin(e) + 1.5, p[2] + p[3] * Math.cos(e) - .6); co.position.set(mix(L.ix, v3.x, f), mix(flat, v3.y, f), mix(L.iz, v3.z, f)); co.rotation.set(mix(-Math.PI / 2, -e, Math.min(1, u * 1.4)), 0, u * .1);
      if (u > .92 && !S.pass) { S.pass = true; S.joltV -= 420; }                                                                                  // 上下の帯を外へ押しのける
    } else {                                                 // 空の外から戻ってくる
      const u = (s - (LAND - .38)) / .38; co.visible = u > 0; const y0 = 17 * (1 - u) + 7 * u * (1 - u); co.position.set(L.ix, y0 + HALF * L.ls, L.iz); co.rotation.set(0, (1 - u) * .7, (1 - u) * .3);
      if (s >= LAND) { Object.assign(B, { air: true, y: 0, v: -64, n: 0, tz: .04, ty: .12, rz: 0, ry: 0 }); }
    }
    if (S.mode !== 'hero') co.visible = false;
  }

  /* ═════════ 場面ごとの動き ═════════ */
  const stand = (x, z, s = L.ls) => { co.visible = true; co.scale.setScalar(s); co.position.set(x, B.y + HALF * s, z); co.rotation.set(0, B.ry, B.rz); if (B.y < .35) pushes.push([x, z, LS * .9 * s, .82 * s, B.y, B.air ? B.v : 0]); };
  const jumpV = h => Math.sqrt(2 * GB * h);                  // その高さまで届く速さ

  function heroScene(dt) { bounce(dt, L.ix, L.iz, jumpV(L.up * .42), jumpV(L.up * .8), jumpV(L.up)); stand(L.ix, L.iz); }

  // 網の下から：高い所から落ちた「会社」を、頭の上で受けとめる
  const under = { st: 0, at: 9e9 };
  function underScene(dt, m) {
    if (under.st === 0 && m > .24) { under.st = 1; under.at = 9e9; Object.assign(B, { air: true, y: 21, v: -26, n: 0 }); }
    if (under.st === 1 && m < .17) { under.st = 2; B.air = true; B.v = 44; }
    if (under.st === 2) { B.y += B.v * dt; co.visible = B.y < 26; if (B.y > 26) under.st = 0; }
    if (under.st === 1) { bounce(dt, 0, -1, jumpV(1.5), jumpV(2.6), 31); if (!B.air && under.at > 9e8) under.at = S.t; }
    if (under.st) { const see = co.visible; stand(0, -1, L.ls * (L.tall ? .95 : 1.06)); if (under.st === 2) co.visible = see; co.rotation.y += .16; } else co.visible = false;
  }

  // 重い塊：落ちて網を深く沈ませ、放り上げられて裏返ると、白く軽くなって浮く
  function worksScene(dt, w) {
    dark.value = 0; S.clear = true; let follow = 0; const goal = L.goal;
    for (const p of blocks) {
      const u = w - p.k, o = p.o, on = S.mode === 'works', want = !on || u < -.02 ? 0 : u < (p.st === 2 ? .43 : .47) ? 1 : u < .975 ? 2 : 3;
      if (want !== p.st) {
        if (want === 1) { p.hit = false; if (p.st === 0) { p.y = 21; p.v = -16; p.r = 0; } else if (p.st === 3) { p.y = 21; p.v = -12; p.r = 0; } else p.v = Math.min(p.v, -5); }
        if (want === 2) { if (p.st === 1) { p.v = 47; if (p.y < HB + .5) hit(WX[p.k], 0, 1, 5); } else { p.y = 21; p.v = -10; p.r = 1; } }
        p.st = want;
      }
      const low = p.y - HB, x = WX[p.k];
      if (p.st === 1) {                                      // 黒：重い。沈んだまま、網が支える（読み進めると、さらに沈んで力をためる）
        const rest = -2.4 - .9 * ss(.26, .46, u);
        if (low < 0) { if (!p.hit) { p.hit = true; hit(x, 0, 1.25, 5.4); } p.v += ((rest - low) * 60 - p.v * 5.2) * dt; } else p.v -= 80 * dt;
        p.r = Math.max(0, p.r - dt / .4); p.lean += ([.05, -.06, .045, -.05][p.k] * (low < .5 ? 1 : 2) - p.lean) * (1 - Math.exp(-dt * 6));
      } else if (p.st === 2) {                               // 白：軽い。高く上がり、ふわりと降りて浮く
        p.v += ((goal - p.y) * 10.5 - p.v * 3.5) * dt; p.r = Math.min(1, p.r + dt / .82); p.lean += (0 - p.lean) * (1 - Math.exp(-dt * 4));
      } else p.v += 74 * dt;
      p.y = Math.min(26, p.y + p.v * dt); o.visible = on && p.y < 25 && Math.abs(u - .5) < 1.6; if (!o.visible) continue;
      const calm = p.st === 2 ? clamp(1 - Math.abs(p.v) / 8) : 0, turn = Math.PI * TURN[p.k] * io(p.r), face = pose[5] * D + [.34, -.3, .32, -.32][p.k] * (L.tall ? .8 : 1);
      o.position.set(x, p.y + Math.sin(S.t * 1.5) * .16 * calm, 0); o.rotation.set((AXIS[p.k] === 'x' ? turn : 0) + Math.sin(S.t * 1.1) * .02 * calm, face + (AXIS[p.k] === 'y' ? turn : 0), p.lean + Math.sin(S.t * 1.3 + 1) * .014 * calm);
      if (low < .4) pushes.push([x, 0, PW * .49, PD * .52, low, p.st === 1 ? 0 : p.v]);
      if (p.k !== S.wk && !L.tall) {                         // ほかの塊が文字の側にある間は、次の字を出さない
        v3.copy(o.position).project(cam); const sx = (v3.x + 1) / 2 * L.w, sy = (1 - v3.y) / 2 * L.h, hw = L.bp * PW * .56; if (sx + hw > 0 && sx - hw < L.w * .4 && sy + L.bp * PH * .6 > L.bar) S.clear = false;
      }
      if (p.k === S.wk) { follow = p.st === 1 ? -.35 : p.st === 2 ? (L.tall ? .1 : 1.15) + clamp((p.y - goal) * .16, 0, 1.4) : 0; shade.set(x, 0, PW * .5, PD * .6); dark.value = clamp(1 - low / 9) * (p.st === 1 ? .5 : .16); }
    }
    S.folV += ((follow - S.fol) * 40 - S.folV * 11) * dt; S.fol += S.folV * dt;
  }

  // ホップ・ステップ・ジャンプ：会社が、だんだん高く3回跳ぶ
  const hops = y => clamp((clamp((y - L.fy) / L.fl) - .05) / .85) * 2.5;      // 0〜1 ホップ、1〜2 ステップ、2〜2.5 ジャンプの頂点まで
  function flowScene(y) {
    const g = hops(y), k = Math.min(2, Math.floor(g)), e = g - k, A = ARC[k], s = L.tall ? .62 : .56, was = S.g; S.g = g;
    S.jx = mix(A[0], A[1], e); S.jy = 4 * A[2] * e * (1 - e); const near = Math.min(g, Math.abs(g - 1), Math.abs(g - 2)); let low = S.jy;
    if (near < .07) low -= (g < .5 ? .5 : 1.5) * Math.cos(near / .07 * Math.PI / 2);
    low += 26 * (1 - ss(L.fy - L.vh * .14, L.fy + L.fl * .035, y));                                     // 見出しが上がりきってから、空から降りてくる
    if (Math.floor(g + .001) !== Math.floor(was + .001) && Math.abs(g - was) < .6) hit(ARC[Math.max(1, Math.round(g))]?.[0] ?? S.jx, 0, .62 + .22 * Math.round(g), 3);
    co.visible = true; co.scale.setScalar(s); co.position.set(S.jx, low + HALF * s, 0); co.rotation.set(0, k === 2 ? e * .7 : 0, Math.sin(e * Math.PI * 2) * .15); if (low < .3) pushes.push([S.jx, 0, LS * .9 * s, .9, low, 0]);
    // カメラ：縦長では会社を追いかける。横長では最後のジャンプだけ追い、見出しの右上で全身を見せる。節を抜けるときに手を離すと、会社は画面の上へ跳び去る
    const t = ss(L.fy - L.vh, L.fy - L.vh * .1, y), hold = 1 - ss(L.fy + L.fl, L.ny - L.vh * .57, y);
    const y0 = L.fg - HALF * s * L.fp, at = k === 2 ? mix(y0, L.ftop, ss(0, .5, e)) : y0 - S.jy * L.share * L.fp, rise = (S.jy + HALF * s - (L.fg - at) / L.fp) * hold;
    if (L.tall) { pose[0] += S.jx * t * hold; pose[1] += rise * t; } else pose[1] += rise;
    for (const o of trail) o.visible = o.userData.t < g - .05;
    pose[9] -= 2 * clamp(L.fy - scrollY, 0, L.vh) / L.h;                                                // この場面の絵は、紙面と一緒に下から上がってくる（見出しは、いつも空の上）
  }

  // 空の上：文のない所に浮かぶ
  function skyScene(y) {
    const t = ss(L.ny - L.vh * .55, L.ny + L.vh * .05, y), list = L.ny - y, sx = L.tall ? L.w * .5 : L.w * .795, sy = L.tall ? list + L.vh * .235 : L.h * mix(-.3, .5, t), wide = L.tall ? L.w * .6 : L.w * .275, dist = 20, s = wide * dist / (L.h / 2 * cam.projectionMatrix.elements[5]) / (LS * 1.95);
    screenTo(sx, sy, dist, co.position); co.visible = L.tall ? sy > -L.h * .2 : y < L.cy + L.cl * .04; co.scale.setScalar(s); co.position.y += Math.sin(S.t * 1.1) * .22; co.rotation.set(cam.rotation.x * .7, cam.rotation.y + Math.sin(S.t * .55) * .45 + .1, Math.sin(S.t * .8) * .07);
  }

  // お問い合わせ：空から見下ろして降りると、散った紙のマスが集まり、はじめのシートに戻る
  function contactScene(dt, p) {
    let shown = 1; N.U.uHit.value.set(L.cx, L.cz, 25);
    if (S.toss < 0) { S.uT = mix(2.5, -.35, ss(.3, .72, p)); shown = clamp(S.uT / 1.4); S.load = 3.2 * clamp(S.uT / 1.2); S.damp = 3 + 4 * (1 - clamp(S.uT)); return shown; }
    // 打った言葉が、塊になって落ち、紙を散らして跳ね返り、読める所で止まる
    S.toss += dt; const FL = .44, t = S.toss, v = t - FL, sc = word.scale.x, flat = PD / 2 * sc; word.visible = true;
    if (v < 0) { const u = t / FL, w = u * u * .9 + u * .1; word.position.set(L.cx, mix(L.hc * 1.4, flat, w), L.cz); word.rotation.set(-Math.PI / 2, 0, (1 - u) * .2); S.uT = -1; S.load = 0; paperSh.set(L.cx, L.cz, mix(26, PW * sc * 1.24, w), ss(0, 1, u) * .6); return 0; }
    if (!S.tossed) { S.tossed = true; S.stop = .05; paperSh.w = 0; hit(L.cx, L.cz, 1.3, 5); burst(L.cx, L.cz); }
    const read = L.hc - PW * sc * (L.h / 2 / Math.tan(18 * D)) / (L.w * (L.tall ? .84 : .6)), T = .58; let low;
    if (v < T) { low = -7 * dip(v / T); pushes.push([L.cx, L.cz, PW * .49 * sc, PH * .49 * sc, low, 0]); } else { const u = clamp((v - T) / .8); low = mix(0, read, 1 - Math.exp(-u * 5) * Math.cos(u * 7)) ; if (u >= 1) low = read; low += Math.sin(v * 1.6) * .12 * u; }
    word.position.set(L.cx, low + flat, L.cz); word.rotation.set(-Math.PI / 2 + (v > T ? io(clamp((v - T) / .75)) * Math.PI * 2 : 0) + Math.sin(v * 1.3) * .04, Math.sin(v * 1.05) * .06, 0); S.uT = v; S.load = 3.2; S.damp = 2;
    if (v > 4.3) { const u = clamp((v - 4.3) / 1.4); word.position.y += u * u * 40; S.uT = mix(2.5, -.35, io(u)); S.load = 3.2 * (1 - u); S.damp = 6; shown = 1 - ss(0, .5, u); if (u >= 1) endToss(); }
    return shown;
  }
  function endToss() { S.toss = -1; S.tossed = false; if (word) word.visible = false; E.c.classList.remove('away'); }

  /* ═════════ 1コマ ═════════ */
  let acc = 0;
  function world(dt, y) {
    const vh = L.vh; pushes.length = 0; S.shake *= Math.exp(-dt * 6); S.load = 3.4; S.damp = 2; S.uT = S.phase === 'live' ? Math.min(9, S.t - S.born) : -1;
    const w = (y - L.wy) / L.wl, m = (y - L.my) / L.ml, before = S.mode; S.wk = clamp(Math.floor(w + .02), 0, 3);
    S.mode = y < L.my - vh * .5 ? 'hero' : y < L.my + L.ml + vh * .42 ? 'under' : y < sec.sheet.y + vh * .2 ? 'works' : y < L.ny - vh * .55 ? 'flow' : y < L.cy - vh * .2 ? 'sky' : 'contact';
    if (S.mode !== before) { if (S.mode === 'hero') Object.assign(B, { air: true, y: 9, v: 0 }); if (before === 'under') under.st = 0; if (before === 'contact' && S.toss >= 0) endToss(); if (word && S.mode !== 'contact') word.visible = false; }
    if (S.phase === 'live' && S.mode !== 'hero' && S.t - S.born < 3.4) S.born -= dt * 9;                 // 幕開けの途中で読み進めたら、残りを早送りする（次の見出しにかからないように）
    poseAt(y); for (const o of trail) o.visible = false; if (S.mode !== 'hero') { paperSh.w = 0; tint(1); }
    const since = S.t - S.born; let shown = 1;
    if (S.phase !== 'live' || since < LAND + .02) opening(dt);
    if (S.phase === 'live' && since >= LAND) {
      if (S.mode === 'hero') heroScene(dt); else if (S.mode === 'under') underScene(dt, m); else if (S.mode === 'flow') flowScene(y); else co.visible = false;
    }
    worksScene(dt, w); if (S.mode === 'works') pose[1] += S.fol * ss(-.3, 0, w);
    if (S.mode === 'contact') { co.visible = false; shown = contactScene(dt, clamp((y - L.cy) / L.cl)); }
    applyPose(); if (S.mode === 'sky') skyScene(y);

    // 指とポインタ：触れたマスが選ばれ、押すとまわりごと深く沈み、離すと跳ね返る
    const sheeted = S.uT < .4; S.over = S.px >= 0 && S.phase === 'live' && since > LAND && S.toss < 0 && !sheeted && groundAt(S.px, S.py);
    const was = S.press; S.press = S.over ? S.press + ((S.down ? 1 : .1) - S.press) * (1 - Math.exp(-dt * (S.down ? 6.5 : 30))) : 0;
    const i = Math.floor((S.mx - N.X0) / N.CW), jz = Math.floor((S.mz - N.Z0) / N.CD), pr = N.U.uPress.value; cur.frame.visible = S.over; cur.cell.set(N.X0 + i * N.CW, N.Z0 + jz * N.CD, N.CW, N.CD);
    if (S.over) pr.set(S.down ? S.mx : cur.cell.x + N.CW / 2, S.down ? S.mz : cur.cell.y + N.CD / 2, S.down ? mix(.6, 4.4, S.press) : .55, S.down ? .35 + S.press * .75 : .42); else pr.w = 0;
    if (S.letGo) { S.letGo = false; if (was > .25) { hit(S.mx, S.mz, .45 + was * .75, 2.6); N.ringKick(S.mx, S.mz, 0, 2.8, 26 * was); } }

    // 網を進める
    acc = Math.min(acc + dt, .06); const h = 1 / 120;
    while (acc >= h) { acc -= h; N.step(h, S.load, S.damp); for (const p of pushes) N.pushBox(p[0], p[1], p[2], p[3], p[4], p[5]); if (S.over && S.press > .03) N.pushRound(S.mx, S.mz, mix(2.4, 7, S.press), S.press * 7); }
    N.tex.needsUpdate = true; N.U.uT.value = S.uT; N.U.uNow.value = S.t; paper.visible = S.uT < 3.2; glow.visible = S.uT > 0; if (S.frame++ % 4 === 0) keepOut(since); moveDigits(dt, shown);
  }

  // 数字を通さない四角：いま見えている文字の場所
  function keepOut(since) {
    keep.length = 0; if (since < LAND) return;
    const list = S.mode === 'hero' ? [E.if, E.ans, E.hint] : S.mode === 'under' ? [E.mh, E.m3] : S.mode === 'works' ? [E.wh, E.works[S.wk]] : S.mode === 'flow' ? [E.fh] : S.mode === 'sky' ? [E.nh, E.nu, E.np] : [];
    for (const e of list) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < L.h) keep.push(r); }
    if (S.mode === 'works') { const o = blocks[S.wk].o; v3.copy(o.position).project(cam); const x = (v3.x + 1) / 2 * L.w, y = (1 - v3.y) / 2 * L.h, hw = L.bp * PW * .5, hh = L.bp * PH * .56; if (o.visible) keep.push({ left: x - hw, right: x + hw, top: y - hh, bottom: y + hh, z: 0 }); }        // 塊の面は、その手前に来た数字だけを隠す
  }

  /* ═════════ 文字の側 ═════════ */
  const parts = $$('main section').map(e => ({ e, y: 0 })), measure = () => { for (const p of parts) p.y = p.e.getBoundingClientRect().top + scrollY; };
  function dom(dt, y) {
    const vh = L.vh, since = S.phase === 'live' ? S.t - S.born : -1;
    // 題名とシート見出しは、衝撃で上下に揺れる
    S.joltV += (-S.jolt * 430 - S.joltV * 15) * dt; S.jolt += S.joltV * dt; const j = Math.abs(S.jolt) > .1 ? S.jolt.toFixed(1) : ''; if (j !== S.joltS) { S.joltS = j; bar.style.transform = j && `translateY(${j}px)`; tabBar.style.transform = j && `translateY(${-j}px)`; if (!L.tall) E.hint.style.transform = tabBar.style.transform; }
    // 見出しの字は、「会社」が戻ってきた着地で、下から放り上げられる
    if (since >= 0 && y < vh * 1.6) for (const c of chars) {
      if (!c.on) { if (since < LAND + .03 + c.i * .042) continue; c.on = true; c.y = 250; c.v = -2500 - (c.i === 5 ? 700 : 0); c.r = rnd(-24, 24); c.a = 0; }
      c.v += (-c.y * 200 - c.v * 12.5) * dt; c.y += c.v * dt; c.r -= c.r * 8 * dt; c.a = Math.min(1, c.a + dt * 14);
      const still = Math.abs(c.y) < .15 && Math.abs(c.v) < 4 && c.a >= 1, t = still ? '' : `translateY(${c.y.toFixed(1)}px) rotate(${c.r.toFixed(2)}deg)`; if (t !== c.s || !still) { c.s = t; c.e.style.transform = t; c.e.style.opacity = c.a; }
    }
    const back = S.mode === 'contact' && S.toss < 0 ? S.uT < .3 : S.toss >= 0 && S.uT < 0;
    tog(root, 'inked', since < LAND - .5); tog(root, 'paper', since < .06 || back); if (since > LAND + .55) tog(root, 'ready', true);
    const m = (y - L.my) / L.ml, hitAt = under.st === 1 ? S.t - under.at : -1; tog(E.m1, 'on', m > -.05 && (hitAt < 0 || hitAt > .62)); tog(E.m2, 'on', hitAt > .3); tog(E.m3, 'on', hitAt > .85);
    const inW = S.mode === 'works' && y > L.wy - vh * .1; tog(E.ws, 'in', inW); tog(E.hint, 'on', S.mode === 'hero' && y < vh * .5 || !L.tall && (S.mode === 'under' || S.mode === 'works') && y + vh * .8 < sec.sheet.y); E.works.forEach((e, i) => { tog(e, 'on', inW && i === S.wk && S.clear); tog(e, 'caught', blocks[i].st >= 2); });
    const inF = y > L.fy - vh * (L.tall ? 1.1 : .12) && y < L.ny + vh * .1, g = hops(y), at = clamp(Math.floor(g - .02), 0, 2); tog(E.fs, 'in', inF); E.steps.forEach((e, i) => { tog(e, 'on', inF && g > [.1, 1.02, 2.02][i]); tog(e, 'now', inF && i === at); });
    tog(E.c, 'on', S.mode === 'contact' && y > L.cy + L.cl * .73);
    // いまの場所を、数式とシート見出しに出す
    const mid = scrollY + vh * .5; let p = parts[0]; for (const s of parts) if (s.y <= mid) p = s; const id = p.e.id; let f = p.e.dataset.f, cell = p.e.dataset.ref;
    if (id === 'works') { const b = blocks[S.wk]; f = !inW ? '困りごとは、受けとめる。' : b.st >= 2 ? E.works[S.wk].dataset.f : ''; cell = 'D' + (14 + S.wk * 4); }
    if (id === 'flow') f = E.steps[at].dataset.f; if (id === 'contact') f = askText() || '＿＿＿＿';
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
      layout(); L.keys = [[0, L.hero], [9e9, L.hero]]; for (const k of ['my', 'wy', 'ny', 'cy']) L[k] = 9e8; L.ml = L.wl = L.cl = 1; seed = 23; N.flat();
      Object.assign(S, { t: 20, phase: 'live', born: 0, mode: 'hero' }); burst(L.ix, L.iz); Object.assign(B, { air: true, y: L.up, v: 0, n: 1 }); for (let i = 0; i < 400 && !(i > 200 && B.air && B.v > 0 && B.y > L.up * .3); i++) world(1 / 60, 0); S.shake = 0; applyPose(); render();
    };
    shot(); let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(shot, 200); }); quiet(); root.classList.add('still'); return;
  }

  /* ═════════ 触る・移動する ═════════ */
  const inUI = e => e.target.closest?.('a,button,input,label,.bar,.tabs,.sheet,.cell');
  addEventListener('pointermove', e => { S.px = inUI(e) && !S.down ? -1 : e.clientX; S.py = e.clientY; }, { passive: true });
  addEventListener('pointerdown', e => { if (inUI(e) || e.button) return; S.px = e.clientX; S.py = e.clientY; S.down = true; }, { passive: true });
  const lift = e => { if (S.down) S.letGo = e.type === 'pointerup'; S.down = false; if (e.pointerType !== 'mouse') S.gone = 1; };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift); document.addEventListener('pointerleave', () => { S.px = -1; S.down = false; });

  const jump = y => scrollTo({ top: y, behavior: 'instant' });
  document.addEventListener('click', e => {                  // ページ内の移動：立体の場面は、いちばん読める位置へ送る
    const a = e.target.closest?.('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1), s = document.getElementById(id); if (!s) return; e.preventDefault();
    jump(id === 'contact' ? L.cy + L.cl * .97 : id === 'top' ? 0 : s.getBoundingClientRect().top + scrollY - (s.closest('.sheet') ? L.bar : 0)); s.tabIndex = -1; s.focus({ preventScroll: true });
  });
  E.works.forEach((e, i) => e.addEventListener('focusin', () => { if (!e.classList.contains('on')) jump(L.wy + L.wl * (i + .74)); }));      // Tabキーで来たときも、その場面を出す
  E.c.addEventListener('focusin', () => { if (!E.c.classList.contains('on')) jump(L.cy + L.cl * .97); });

  $('#ask').addEventListener('submit', () => {               // 打った言葉を、塊にして落とす
    if (S.toss >= 0 || S.mode !== 'contact') return; const s = (askText() || '＿＿＿＿') + '。', cut = s.search(/[、，]/); q.blur();
    const at = s.length <= 9 ? 0 : cut > 1 && cut < s.length - 3 ? cut + 1 : Math.ceil(s.length / 2); if (word) { scene.remove(word); word.userData.free(); }
    word = block({ t: faceTexture('佐藤健司公認会計士事務所がいれば、', at ? [s.slice(0, at), s.slice(at)] : [s], '#0A4EA0'), white: true }); word.scale.setScalar(L.tall ? Math.min(1, L.w * .8 / (PW * L.h / 2 / Math.tan(18 * D) / L.hc)) : 1); word.visible = false; scene.add(word);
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
  window.__tick = (dt, times = 1) => { for (let i = 0; i < times; i++) tick(dt); render(); };                                    // 検査用：時間を手で進める
  window.__S = S; window.__info = () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, dpr, ls: L.ls, up: L.up, pose: [...pose].map(v => +v.toFixed(2)) }); window.__ready = true;
}
