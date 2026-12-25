// 数字の穴を、底まで下りる
// 数字の穴をくぐって、内訳 → 倉庫 → 現物 → 期限 → 人 へ潜り、最後に一気に地上へ戻る。
import * as THREE from './three.module.min.js';
import { solid, wall, plug, tunnel, outline, bounds, setNumber } from './solid.js';
import { LIGHT, levelUniforms, material } from './shade.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.ugoki === 'tomeru';   // 端末の設定か、足の「動きを止める」
const { PI, sin, cos, exp, log, pow, tan, min, max, abs, sign, round, floor } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const spring = t => { t = clamp(t); const s = t - 1; return 1 + 2.1 * s * s * s + 1.1 * s * s; }; // 少し行き過ぎて止まる

/* ───────── 一文の欄（立体がなくても動く）。頭・メニュー・足は js/kihon.js が受け持つ ───────── */
const rest = $('#rest');
$('#ask').addEventListener('submit', e => { e.preventDefault(); rest.blur(); });
window.claude?.hot?.snapshot?.(() => ({ q: rest.value }));
window.claude?.hot?.ready?.(d => { if (d?.q) { rest.value = d.q; rest.dispatchEvent(new Event('input')); } });

/* ───────── 階の設計図 ─────────
   ake: まわりの黒の明るさ（下りるごとに1段ずつ明るく、底は白い床）
   kiri: 上の階の穴からのぞいた時の霞 [赤, 緑, 青, 濃さ]
   nums: 壁の数字（hero が通り抜ける数字）  hole: くり抜く穴 [どの数字, 何番目の字, 何番目の輪郭] */
const TONE = { dark: 0, light: 1, blue: 2 };
const HAI = [.255, .300, .395, .86], KURAI = [.32, .36, .45, .94];   // 明るい階用と、暗い階用。穴の中が、どの階でも同じくすんだ青灰に見える
const right = (text, edge, y, s) => { const n = setNumber(text, 0, y, s); shift(n, edge - n.w, y); return n; };
function shift(n, x, y) { n.items.forEach(i => { i.x += x - n.x; i.y = y; }); n.x = x; n.y = y; }

const W0 = setNumber('1,284'), W1 = setNumber('406'), S2 = 28.6 / setNumber('196').w;
const levels = [
  { tone: 'dark', nums: { hero: W0, t1: setNumber('406', 0, -6.3, .38), t2: setNumber('196', 14.2, -6.3, .38), t3: setNumber('8', 27.6, -6.3, .38) }, hole: ['hero', 3, 1] },
  { tone: 'light', kiri: HAI, nums: { hero: W1, a: right('768', W1.w, 12.6, .42), b: right('110', W1.w, -6.8, .42), sum: right('1,284', W1.w, -13.6, .42) }, hole: ['hero', 1, 1] },
  { tone: 'dark', ake: .075, kiri: KURAI, nums: { hero: setNumber('196', 0, 0, S2), a: setNumber('210', 0, 10 * S2 + 1.5, .5) }, hole: ['hero', 1, 1] },
  { tone: 'blue', kiri: KURAI, nums: { hero: setNumber('8', 15.8, 0, 1.8) }, hole: ['hero', 0, 1] },
  { tone: 'dark', ake: .165, kiri: [.03, .20, .42, .9], nums: { hero: setNumber('60', 0, 0, 1.45) }, hole: ['hero', 1, 1] },
  { tone: 'light', kiri: HAI, nums: { n1: setNumber('1,284'), n2: setNumber('406'), n3: setNumber('196'), n4: setNumber('8'), n5: setNumber('60') }, hole: null },
];
const SHRINK = .052;    // 底の階は、手前の階の約1/20の大きさで穴の中に入っている（ほかの階は、穴の幅に合わせる）
const WALLT = 1.7;      // 壁の厚み
const AIR = 1.62;       // 穴を抜けてから次の壁までの空き（読む距離の何倍か）
const REST = .1;        // 読む所で、ゆっくり寄り続ける区間
const DRIFT = .075;     // その区間で寄る割合

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .04, 900);
let gl;
try {
  gl = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: true, stencil: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0x11131a);
} catch { gl = null; }

/* ───────── 立体を組む ───────── */
const geoCache = {};
const digit = (ch, open) => geoCache[ch + open] ||= solid(outline(ch, open > 0 ? 1.5 : 3), { open });

// 影のもと：数字の形を描いた絵（赤緑青＝高さの違う3組）
function maskOf(L) {
  const all = Object.values(L.nums).flatMap(n => n.items.map(i => { const b = bounds(outline(i.ch)[0]); return [i.x + b[0] * i.scale, i.y + b[1] * i.scale, i.x + b[2] * i.scale, i.y + b[3] * i.scale]; }));
  const x0 = min(...all.map(b => b[0])) - 5, y0 = min(...all.map(b => b[1])) - 5, w = max(...all.map(b => b[2])) + 5 - x0, h = max(...all.map(b => b[3])) + 5 - y0;
  const k = min(Math.sqrt(1.1e6 / (w * h)), 2048 / max(w, h)), c = L.mask ||= document.createElement('canvas'); c.width = round(w * k); c.height = round(h * k);
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
  for (const [id, n] of Object.entries(L.nums)) {
    g.fillStyle = id === 'hero' || id[0] === 'n' ? '#f00' : id === 'a' || id[0] === 't' ? '#0f0' : '#00f';
    for (const i of n.items) { g.beginPath(); for (const P of outline(i.ch)) { P.forEach((p, j) => g[j ? 'lineTo' : 'moveTo']((i.x + p[0] * i.scale - x0) * k, c.height - (i.y + p[1] * i.scale - y0) * k)); g.closePath(); } g.fill('evenodd'); }
  }
  L.u.uMask.value?.dispose(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  L.u.uMask.value = t; L.u.uRect.value.set(x0, y0, w, h); L.u.uTex.value = k;
}

// 箱の並び。1箱＝1百万円（期限の階は1枚＝1日）
function boxes(L, cells, pitch, x0, y0, kind, hgt) {
  const a = pitch * .41, g = solid([[[-a, -a], [a, -a], [a, a], [-a, a]]], { depth: hgt, bevel: .1, base: -.1, seg: 4 }), ig = new THREE.InstancedBufferGeometry(), order = levels.indexOf(L) * 10;
  ig.index = g.index; for (const k of ['position', 'normal', 'kind']) ig.setAttribute(k, g.attributes[k]);
  const at = new THREE.InstancedBufferAttribute(new Float32Array(cells.flatMap(([c, r, o, f = 0]) => [x0 + (c + .5) * pitch, y0 + (r + .5) * pitch, o, f])), 4);
  ig.setAttribute('cell', at); ig.instanceCount = cells.length; L.u.uBoxH.value = hgt; L.u.uHalf.value = a;
  const m = new THREE.Mesh(ig, material('solid', TONE[L.tone], L.u, { BOX: kind })); m.frustumCulled = false; m.renderOrder = order + 2; L.group.add(m);
  if (L.tone !== 'blue') return;
  const b = a + .95, q = new THREE.InstancedBufferGeometry(); // 青い階だけ、箱が壁に影を落とす
  q.setAttribute('position', new THREE.Float32BufferAttribute([-b, -b, 0, b, -b, 0, b, b, 0, -b, b, 0], 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  q.setAttribute('kind', new THREE.Float32BufferAttribute([0, 0, 0, 0], 1)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('cell', at); q.instanceCount = cells.length;
  const s = new THREE.Mesh(q, material('shade', 2, L.u, { BOX: kind })); s.frustumCulled = false; s.renderOrder = order + 3; L.group.add(s);
}
const hash = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };

function build() {
  levels.forEach((L, i) => {
    L.u = levelUniforms(); L.group = new THREE.Group(); L.group.visible = false; scene.add(L.group); L.u.uDeep.value = WALLT; L.u.uAke.value = L.ake || 0;
    let H = null; const cut = { stencilWrite: true, stencilRef: i + 1 }, order = i * 10, tone = TONE[L.tone];
    if (L.hole) { const [id, k, c] = L.hole, it = L.nums[id].items[k]; H = outline(it.ch, 1.5)[c].map(p => [it.x + p[0] * it.scale, it.y + p[1] * it.scale]); const b = bounds(H); L.hc = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; L.hs = [b[2] - b[0], b[3] - b[1]]; }
    const add = (g, m, o) => { const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = order + o; L.group.add(mesh); return mesh; };
    Object.assign(add(wall(), material('wall', tone, L.u), 1).material, cut, { stencilFunc: THREE.NotEqualStencilFunc });
    if (H) { // 穴の形に型抜きして、内壁をつける
      Object.assign(add(plug(H), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0).material, cut, { stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
      add(tunnel(H, WALLT), material('tube', tone, L.u), 2);
    }
    const mat = material('solid', tone, L.u);
    for (const [id, n] of Object.entries(L.nums)) n.mesh = n.items.map((it, k) => {
      const m = add(digit(it.ch, L.hole && L.hole[0] === id && L.hole[1] === k ? L.hole[2] : -1), mat, 2); m.position.set(it.x, it.y, 0); m.scale.setScalar(it.scale); return m;
    });
    L.plate = (P, d = .5) => add(solid([P], { depth: d, bevel: .07, base: -.1, seg: 3 }), mat, 2); // 罫線や矢印
  });
  levels.slice(0, 5).forEach(maskOf);
  // 2階下：406 = 29列×14段。左15列が第一倉庫の210、右14列が第二倉庫の196
  const c2 = []; for (let c = 0; c < 29; c++) for (let r = 0; r < 14; r++) c2.push([c + (c > 14 ? 1.1 : 0), 13 - r, clamp(c / 29 * .86 + hash(c, r) * .14)]);
  boxes(levels[2], c2, .95, 0, -15.9, 2, .95);
  // 3階下：帳簿の196のうち、現物と合ったのは188。合わない8つが残る
  const odd = new Set(['2,11', '5,3', '6,9', '8,1', '9,12', '11,6', '12,2', '3,6']), c3 = [];
  for (let c = 0; c < 14; c++) for (let r = 0; r < 14; r++) c3.push([c, r, clamp((c + 13 - r) / 26 * .85 + hash(c, r) * .15), odd.has(c + ',' + r) ? 1 : 0]);
  boxes(levels[3], c3, 1, 0, 2, 3, .95);
  // 4階下：審査までの60日。終わりの日から逆に並ぶ
  const c4 = []; for (let d = 0; d < 60; d++) c4.push([d % 20, 2 - floor(d / 20), d / 59]);
  boxes(levels[4], c4, 1.29, .1, -6.9, 4, .95);
  // 1階下の罫線と、地上の道筋（1,284 ↑ 406 ← 196 ← 8）
  const L1 = levels[1], sx = L1.nums.sum.x - .4, n0 = levels[0].nums, y = -4.4;
  L1.bar = L1.plate([[sx, -8.5], [W1.w, -8.5], [W1.w, -8.22], [sx, -8.22]]);
  const arrow = (a, b) => { const x0 = a.x + a.w + 1.1, x1 = b.x - 1.1; return levels[0].plate([[x1, y - .1], [x1, y + .1], [x0 + 1, y + .1], [x0 + 1, y + .72], [x0, y], [x0 + 1, y - .72], [x0 + 1, y - .1]]); };
  levels[0].arrows = [arrow(n0.t1, n0.t2), arrow(n0.t2, n0.t3)];
}

function lowerTrace() {
  const L = levels[0], d = wide ? 0 : -1.7; if (L.drop === d) return; const move = d - (L.drop || 0); L.drop = d;
  for (const k of ['t1', 't2', 't3']) { const n = L.nums[k]; shift(n, n.x, n.y + move); n.mesh.forEach((m, j) => { m.position.y = n.items[j].y; }); } L.arrows.forEach(m => { m.position.y = d; }); maskOf(L);
}
function arrangeAll() { // 底：ここまでの数字を全部そろえる（PCは1列、スマホは2段）
  const L = levels[5], N = Object.values(L.nums), rows = wide ? [N] : [N.slice(0, 2), N.slice(2)], key = String(wide); if (L.set === key) return; L.set = key;
  const gap = wide ? 7 : 5; let W = 0; rows.forEach((r, j) => { let x = 0; r.forEach(n => { shift(n, x, (rows.length - 1 - j) * 13.6); x += n.w + gap; }); W = max(W, x - gap); });
  N.forEach(n => n.mesh.forEach((m, k) => { m.position.x = n.items[k].x; m.position.y = n.items[k].y; })); L.rect = [-.2, -2.2, W + .2, (rows.length - 1) * 13.6 + 10.2]; maskOf(L);
}

/* ───────── お問い合わせの壁。書いた言葉を刻む ───────── */
const carve = {};
function buildCarve() {
  const L = carve.L = { u: levelUniforms(), group: new THREE.Group() }; scene.add(L.group); L.group.visible = false;
  carve.c = document.createElement('canvas'); carve.c.width = 2048; carve.c.height = 1024; carve.g = carve.c.getContext('2d');
  const t = carve.t = new THREE.CanvasTexture(carve.c); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; L.u.uMask.value = t;
  const m = new THREE.Mesh(wall(), material('wall', 0, L.u, { CARVE: 1 })); m.frustumCulled = false; L.group.add(m); writeWall();
}
const END = /[、。，．！？!?」』）]/, KANA = /[ぁ-んー]/, NOHEAD = /[、。，．」』）ーぁぃぅぇぉっゃゅょァィゥェォッャュョ！？]/;
function phrases(s) { // 文節らしい所で分ける：句読点の後と、ひらがなから漢字などへ変わる所
  const out = [];
  for (const ch of s) { const w = out[out.length - 1], p = w ? w[w.length - 1] : ''; if (w && (END.test(ch) || !(END.test(p) || (KANA.test(p) && !KANA.test(ch))))) out[out.length - 1] += ch; else out.push(ch); }
  return out;
}
function writeWall() {
  if (!carve.g) return;
  const g = carve.g, W = 2048, H = 1024, lines = [], words = phrases(rest.value.trim() || $('h1 .ans').textContent), per = innerWidth < 760 ? max(7, min(10, max(...words.map(w => w.length)))) : 14;
  for (let w of words) { // 行に詰める。長い文節だけ途中で割る（句読点や小さい字は行頭に置かない）
    const k = lines.length - 1; if (k >= 0 && lines[k].length + w.length <= per) { lines[k] += w; continue; }
    while (w.length > per) { let n = Math.ceil(w.length / Math.ceil(w.length / per)); while (n > 1 && NOHEAD.test(w[n])) n--; lines.push(w.slice(0, n)); w = w.slice(n); }
    lines.push(w);
  }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#f00'; g.textBaseline = 'middle';
  let size = min(H / (lines.length * 1.2 + .35), 460); const font = () => { g.font = `700 ${size}px "Kaisei Tokumin",serif`; }; font();
  const w = max(...lines.map(l => g.measureText(l).width)); if (w > W * .94) { size *= W * .94 / w; font(); }
  lines.forEach((l, i) => g.fillText(l, W * .03, H / 2 + (i - (lines.length - 1) / 2) * size * 1.2)); carve.t.needsUpdate = true;
}

/* ───────── 画面の大きさと、読む位置 ───────── */
const floors = $$('.floor'), texts = floors.map(f => $('.text', f)), paper = $('.paper'), contact = $('#contact'), gauge = $('.gauge'), mark = $('.gauge i'), gaugeA = $$('.gauge a');
let vw = 1, vh = 1, tops = [], hs = [], wide = true, low = false, tanV = 1, baseFov = 40, dpr = 1, gaugeStep = 56, trace; const frames = [];
function fit(rect, x0, x1, y0, y1, front = 1.9) { // 図の範囲（rect）を、画面の枠（px）に収める読み位置
  const w = rect[2] - rect[0], h = rect[3] - rect[1], hw = (x1 - x0) / vw, hh = (y1 - y0) / vh, a = vw / vh;
  const D = max(w / (2 * tanV * a * hw), h / (2 * tanV * hh)), sx = (x0 + x1) / vw - 1, sy = 1 - (y0 + y1) / vh, cx = (rect[0] + rect[2]) / 2, cy = (rect[1] + rect[3]) / 2;
  return { R: D + front, x: cx - D * tanV * a * sx, y: cy - D * tanV * sy, cx, cy };
}
function textBox(i) { // 文の右端と上端（px）
  const el = texts[i], a = floors[i].getBoundingClientRect(), b = el.getBoundingClientRect();
  return still ? { r: b.right - a.left, t: b.top - a.top } : { r: el.offsetLeft + el.offsetWidth, t: vh - (parseFloat(getComputedStyle(el).bottom) || 0) - el.offsetHeight };
}
function layout() {
  wide = vw > 1000 || vw / vh > 1.25; low = vh < (wide ? 620 : 760); baseFov = vw / vh > 1 ? 38 : 50; tanV = tan(baseFov * PI / 360); arrangeAll(); lowerTrace();
  const m = max(20, min(84, vw * .05)), r5 = levels[5].rect, R = [0, [-.2, -13.8, W1.w + .2, 17], [-.2, -16, 28.8, 10 * S2 + 6.6], [-.2, -.6, 31.6, 18.6], [-.1, -7.2, 26.3, 14.8]], B = texts.map((_, i) => textBox(i));
  if (wide) {
    frames[0] = fit([-.2, -2.1, W0.w + .2, 10.2], m, vw - 130, low ? 102 : 134, B[0].t - vh * .03); trace = fit([-.2, -6.8, W0.w + .2, 10.2], m, vw - 130, low ? 74 : 96, B[6].t - max(38, vh * .05));
    for (let i = 1; i < 5; i++) frames[i] = fit(R[i], B[i].r + vw * .055, vw - 118, vh * .115, vh * .915);
    const h5 = (vw - 130 - m) * (r5[3] - r5[1]) / (r5[2] - r5[0]), y5 = min(126, vh * .14); frames[5] = fit(r5, m, vw - 130, y5, y5 + h5);
    texts[5].style.top = still || low ? '' : `${(y5 + h5 + vh) / 2 + 4}px`;
  } else {
    const y1 = i => max(150, B[i].t - [low ? 18 : 46, 24, 16, 42, 42, 14, 18][i]); texts[5].style.top = '';
    frames[0] = fit([-.2, -2.1, W0.w + .2, 10.2], m, vw - m, 112, y1(0)); trace = fit([-.2, -8.5, W0.w + .2, 10.2], 20, vw - 20, 76, y1(6));
    const air = vw > 620 ? 26 : 0; // 縦置きのタブレットは、上端の事務所名と下の文から数字を離す
    for (let i = 1; i < 5; i++) frames[i] = fit(R[i], m + 4, vw - m - 2, 74 + air, y1(i) - air * .6);
    frames[5] = fit(r5, m + 2, vw - m - 2, 76, y1(5));
  }
  levels.forEach((L, i) => { // 奥の階は、手前から穴をのぞいた時に、見える幅いっぱいの大きさで真ん中に置く
    if (!L.hole) return; const q = frames[i], R1 = frames[i + 1].R, h = levels[i + 1].nums.hero, r = levels[i + 1].rect, c = h ? [h.x + h.w / 2, h.y + h.h / 2] : [(r[0] + r[2]) / 2, -30];
    const near = q.R - 1.9 * L.nums.hero.scale, far = q.R + WALLT, mado = (d, w) => { const a = d - w / 2, b = d + w / 2, t0 = max(a / near, a / far), t1 = min(b / near, b / far); return [(t0 + t1) / 2, t1 - t0]; };   // 手前と奥の縁の間から見える範囲
    const [tx, tw] = mado(L.hc[0] - q.x, L.hs[0]), [ty] = mado(L.hc[1] - q.y, L.hs[1]), f = .92 * tw; L.s = h ? min(.15, f * far / (h.w - f * AIR * R1)) : SHRINK; L.gap = L.s * AIR * R1; const D = far + L.gap;
    L.org = [q.x + tx * D - c[0] * L.s, q.y + ty * D - c[1] * L.s]; L.ax = [(L.hc[0] - L.org[0]) / L.s, (L.hc[1] - L.org[1]) / L.s];
  });
  gaugeStep = wide ? gaugeA[1].offsetTop - gaugeA[0].offsetTop : gaugeA[1].offsetLeft - gaugeA[0].offsetLeft; root.classList.toggle('low', low && !wide);
  gl.setPixelRatio(dpr); gl.setSize(vw, vh, false); cam.aspect = vw / vh; writeWall();
}
function measure() {
  vw = innerWidth; vh = innerHeight; tops = floors.map(f => f.getBoundingClientRect().top + scrollY); hs = floors.map(f => f.offsetHeight); layout();
}

/* ───────── スクロール → 旅の位置 w ─────────
   0〜5＝潜る（整数が各階で読む位置）、5〜6＝逆走、6＝戻ってきた地上。
   穴に近づくと吸い込まれ、読める所まで自分で進む（途中の何もない所で止まらない） */
const pulls = Array.from({ length: 6 }, () => ({ on: 0, from: 0 }));
function where(y) {
  let i = 0; while (i < 6 && y >= tops[i + 1]) i++;
  pulls.forEach((g, k) => { if (k !== i) g.on = g.from = k < i ? 1 : 0; });
  const end = tops[i] + hs[i], g = pulls[i]; if (i === 6 || y < end) { if (g) g.on = g.from = 0; return i + REST * clamp((y - tops[i]) / hs[i]); }
  const t = clamp((y - end) / (tops[i + 1] - end)), reach = i === 5 ? .1 : .42, lean = i === 5 ? .07 : .34; let q;
  if (g.on) { g.from = max(g.from, t); q = (g.from - t) / reach; if (q >= 1) { g.on = 0; g.from = t; q = 0; } }
  else { g.from = min(g.from, t); q = (t - g.from) / reach; if (q >= 1) { g.on = 1; g.from = t; q = 0; } }
  const k = lean * pow(q, 1.5); return i + REST + (1 - REST) * (g.on ? 1 - k : k);
}
const PASS = .62; // 穴を抜けるのは、移動の62%の所。そこまで速くなり続け、抜けたらふっと静かになる
const V = { ref: 0, x: 0, y: 0, z: 30, roll: 0, kick: 0, u: 0, orbit: 1, tone: 'dark', back: false };
function route(w) { // 旅の位置 → カメラ（ref の階の座標で返す）
  let u = w, dr = DRIFT; const back = w > 5 + REST;
  if (back) { const p = clamp((w - 5 - REST) / (1 - REST)); u = 5 * (1 - p * p * (3 - 2 * p)); dr = DRIFT * (1 - smooth(0, .06, p)); }
  const F = k => k || !back ? frames[k] : trace, i = min(5, floor(u + 1e-9)), f = u - i, A = back ? 0 : REST; V.u = u; V.back = back;
  if (i === 5 || f <= A) { // 読む所。止めずに、ゆっくり寄る
    const q = F(i), k = 1 - (i === 5 && back ? dr : back ? 0 : DRIFT * f / REST);
    V.ref = i; V.x = q.cx + (q.x - q.cx) * k; V.y = q.cy + (q.y - q.cy) * k; V.z = q.R * k; V.roll = V.kick = 0; V.orbit = 1; V.tone = levels[i].tone; return V;
  }
  const t = (f - A) / (1 - A), L = levels[i], N = F(i + 1), q = F(i), k = back ? 1 : 1 - DRIFT, gap = L.gap;
  const sx = q.cx + (q.x - q.cx) * k, sy = q.cy + (q.y - q.cy) * k, d0 = q.R * k + WALLT + gap, d1 = L.s * N.R, enter = gap + WALLT + 2.6;
  const ep = log(d0 / (gap + WALLT * .4)) / log(d0 / d1), e = back ? t : t < PASS ? ep * pow(t / PASS, 2.3) : ep + (1 - ep) * (1 - pow(1 - (t - PASS) / (1 - PASS), 2.7)), d = d0 * pow(d1 / d0, e);
  if (d > gap) { // まだ穴の手前か、穴の中
    const a = pow(clamp((d - enter) / (d0 - enter)), 1.75); V.ref = i; V.x = L.hc[0] + (sx - L.hc[0]) * a; V.y = L.hc[1] + (sy - L.hc[1]) * a; V.z = d - WALLT - gap;
  } else { const a = smooth(0, 1, (gap - d) / (gap - d1)); V.ref = i + 1; V.x = mix(L.ax[0], N.x, a); V.y = mix(L.ax[1], N.y, a); V.z = d / L.s; }
  const b = exp(-pow((d - (gap + WALLT)) / (d > gap + WALLT ? 8 : 2.1), 2)); // 穴のそばだけ
  V.roll = (i % 2 ? -1 : 1) * .15 * b; V.kick = 24 * b; V.orbit = clamp(1 - b * 1.6); V.tone = levels[d > gap + WALLT * (L.tone === 'light' ? 1.5 : .55) ? i : i + 1].tone; return V;
}
const OPEN = 2.2, O = {};
function opening(t) { // 最初の2.2秒：引いた全景のまま、光が左から右へなでて、うす暗い数字が順に明るくなる
  const F = frames[0], k = mix(1.045, 1, 1 - pow(1 - clamp(t / OPEN), 3));
  O.z = F.R * k; O.x = F.cx + (F.x - F.cx) * k; O.y = F.cy + (F.y - F.cy) * k; O.roll = O.kick = 0;
  O.glow = mix(.3, 1, smooth(.6, 1.5, t)); O.light = mix(-6, 62, t / 1.8); return O;
}

/* ───────── 壁に添える文字（位置は立体に合わせる） ───────── */
const labels = [], prog = [0, 0, 0, 0, 0, 0, 0]; // prog＝階ごとの演出の進み（0〜1）
function label(lv, at, html, show, o = {}) {
  const el = document.createElement('span'); el.innerHTML = html; el.dataset.tone = levels[lv].tone; if (o.cls) el.className = o.cls; $('#labels').append(el);
  labels.push({ lv, at, el, show, ax: 0, ay: 1, dx: 0, dy: 0, num: $('.n', el), ...o });
}
function buildLabels() {
  const n = i => levels[i].nums, b8 = bounds(outline('8')[0]), x8 = W0.items[3].x + (b8[0] + b8[2]) / 2, n1 = n(1), n0 = n(0), top2 = 10 * S2, still0 = () => smooth(1.4, OPEN, S.o);
  const near = i => { const x = (i === 5 ? S.w : V.u) - i; return V.back && i && i < 5 ? 0 : clamp(1 - (x < 0 ? -x : max(0, x - REST)) / .07); }, first = () => S.w < 1 ? near(0) * still0() : 0, last = () => smooth(5.94, 6, S.w), p = (i, a, b) => near(i) * smooth(a, b, prog[i]);
  label(0, () => [0, 10.2], '棚卸資産（百万円）<small>数字は説明用の例です</small>', () => wide ? first() : 0, { dy: -20 });
  label(0, null, '棚卸資産 1,284 百万円<small>数字は説明用の例です</small>', () => wide ? 0 : first());
  // 穴をくぐる前の問い。3回とも同じ。3つ目だけは遅く出す
  label(0, () => [x8, -.2], '<b class="toi">その根拠は？</b>下へ送ると、見えてきます', () => wide ? first() : 0, { cls: 'hint', ax: .5, ay: 0, dy: 8 });
  label(0, () => [x8, -.2], 'その根拠は？', () => wide || low ? 0 : first(), { cls: 'toi', ax: .5, ay: 0, dy: 8 });
  label(1, () => [levels[1].hc[0], 10], 'その根拠は？', () => wide ? p(1, .5, .7) : 0, { cls: 'toi', ax: .5, dy: -8 });
  label(1, () => [levels[1].hc[0] + 1.6, 0], 'その根拠は？', () => wide || low ? 0 : p(1, .5, .7), { cls: 'toi', ax: 1, ay: 0, dy: 1 });
  label(2, () => [n(2).a.x + n(2).a.w + 1.2, top2 + 1.3], 'その根拠は？', () => low && !wide ? 0 : p(2, .88, 1), { cls: 'toi' });
  [[n1.a, '親会社', .12], [n1.b, '子会社B', .4], [n1.sum, '合計', .7]].forEach(([m, t, k]) => label(1, () => [m.x, m.y + 2.1], t, () => p(1, k, k + .15), { ax: 1, ay: .5, dx: -14 }));
  label(1, () => low && !wide ? [-1.6, 5] : [0, 10], '子会社A', () => p(1, .25, .4), { dy: -8, side: () => low && !wide });
  label(2, () => [0, -2.6], '第一倉庫<b class="n">210</b>', () => p(2, 0, .1), { ay: 1, dy: 2, cls: 'wh', count: () => 210 * clamp((prog[2] * 1.4 - .16) / .56) });
  label(2, () => [15.3, -2.6], '第二倉庫<b class="n">196</b>', () => p(2, 0, .1), { ay: 1, dy: 2, cls: 'wh', count: () => 196 * clamp((prog[2] * 1.4 - .62) / .58) });
  label(3, () => [0, 16], '帳簿<b class="n">196</b>', () => p(3, 0, .12), { dy: -10 });
  label(3, () => [14, 2], '現物<b class="n">188</b>', () => p(3, .05, .2), { ax: 1, ay: 0, dy: 10, count: () => 188 * clamp(prog[3] * 1.5 / 1.28) });
  label(3, () => wide && !low ? [16, 17.4] : [15.05, 9.6], '差', () => p(3, .75, .9), { ay: .5, side: () => 0 });
  label(4, () => [.1, -6.9], '今日', () => p(4, .75, .95), { ay: 0, dy: 10 }); label(4, () => [13.2, -6.9], '逆算', () => wide ? p(4, .4, .6) : 0, { ay: 0, dy: 10, ax: .5 }); label(4, () => [25.9, -6.9], '上場審査まで60日', () => p(4, 0, .15), { ay: 0, dy: 10, ax: 1 });
  Object.values(n(5)).forEach((m, i) => label(5, () => [m.x + .2, m.y], ['合計', '内訳', '倉庫', '現物', '期限'][i], () => wide && !low ? p(5, .1 + i * .13, .3 + i * .13) : 0, { ay: 0, dy: 7, cls: 'cap' }));
  label(0, () => [0, 10.2], '棚卸資産（百万円）', last, { dy: -16 });
  [[n0.t1, '内訳 406', .15], [n0.t2, '倉庫 196', .4], [n0.t3, '差 8', .65]].forEach(([m, t, k]) => label(0, () => [m.x, m.y], t, () => last() * smooth(k, k + .2, prog[6]), { ay: 0, dy: 10 }));
}
const P = new THREE.Vector3();
function put(l, a) { // 札を立体の位置へ
  l.el.style.opacity = a; if (l.num && l.count) { const c = String(round(l.count())); if (l.c !== c) l.num.textContent = l.c = c; }
  if (!l.at) { l.el.style.transform = `translate(${max(20, vw * .05)}px,62px)`; return; }
  const g = levels[l.lv].group, [x, y] = l.at(); P.set(x, y, 0).multiplyScalar(g.scale.x).add(g.position).project(cam);
  l.el.style.transform = `translate(${((P.x + 1) / 2 * vw + l.dx).toFixed(1)}px,${((1 - P.y) / 2 * vh + l.dy).toFixed(1)}px) translate(${-(l.side?.() ? 1 : l.ax) * 100}%,${-(l.side?.() ? .3 : l.ay) * 100}%)`;
}

/* ───────── 1コマ ───────── */
const S = { w: 0, vw: 0, t: 0, o: -.3, push: 0, mx: 0, my: 0, tx: 0, ty: 0, ox: 0, oy: 0, touch: !matchMedia('(hover:hover)').matches, away: false };
if (!still) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { S.touch = false; S.tx = e.clientX / innerWidth * 2 - 1; S.ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });

function follow(dt) { // 目標へ追いつく。加速には限りがあり、吸い込まれるように速くなって、静かに止まる
  const goal = where(scrollY); if (S.away || (S.w > 5.95 && goal < 1)) { S.w = goal; S.vw = 0; return; }
  const x = goal - S.w, run = S.w > 5 + REST - .002 && S.w < 6, cap = run ? .6 : min(3.4, 1.5 + .8 * max(0, abs(x) - .8)), want = clamp(x * (run ? 3.4 : 5.2), -cap, cap), acc = (abs(want) > abs(S.vw) && want * S.vw >= 0 ? (run ? 1.3 : 5) : 40) * dt;
  S.vw += clamp(want - S.vw, -acc, acc); S.w += S.vw * dt;
}
function advance(dt) {
  S.t += dt; S.o = min(OPEN, S.o + dt * (S.w > .03 ? 5 : 1)); follow(dt);
  const auto = S.touch ? 1 : .25, k = 1 - exp(-dt * 4.5); S.mx += ((S.touch ? 0 : S.tx) + sin(S.t * .37) * .5 * auto - S.mx) * k; S.my += ((S.touch ? 0 : S.ty) + sin(S.t * .29 + 1.7) * .45 * auto - S.my) * k;
  route(S.w); const reading = V.kick < .1 && S.o >= OPEN; S.push += reading ? (1 - S.push) * (1 - exp(-dt / 13)) : -S.push * (1 - exp(-dt * 7)); // 読んでいる間も、ごくゆっくり寄り続ける
  const dur = [1, 2.1, 2.7, 2.9, 2.4, 2.5, 2.1];
  for (let i = 1; i < 7; i++) {
    const on = i === 6 ? S.w > 5.86 : V.back || V.u > i - .14, far = i === 6 ? S.w < 5.5 : abs(V.u - i) > .8;
    if (on) prog[i] = V.back && i < 6 ? max(prog[i], .999) : min(1, prog[i] + dt / dur[i]); else if (far) prog[i] = 0;
  }
}
function pose() { // 数字のせり上がりなど、階の中の動き
  const up = (n, r) => n.mesh.forEach((m, k) => { const v = typeof r === 'function' ? r(k) : r; m.position.z = -1.92 * n.scale * (1 - v); m.visible = v > .01; }), H = (i, a, b, c) => levels[i].u.uHigh.value.set(a, b, c), n = i => levels[i].nums;
  let p = prog[6]; const tr = V.back || S.w >= 6, r = [0, .28, .56].map(k => tr ? spring((p - k) / .4) : 0);
  up(n(0).t1, r[0]); up(n(0).t2, r[1]); up(n(0).t3, r[2]); levels[0].arrows.forEach((m, k) => { const v = tr ? spring((p - .2 - k * .28) / .3) : 0; m.position.z = -.62 * (1 - v); m.visible = v > .01; }); H(0, 1.9, tr ? .7 * p : 0, 0); levels[0].u.uTrace.value = p < .29 ? 12.9 : p < .57 ? 26 : 1e4;
  p = prog[1]; const h1 = .45 + .55 * spring((p - .12) / .4), low1 = v => .3 + .7 * v, h2 = low1(spring(p / .4)), h3 = low1(spring((p - .3) / .36)), h4 = low1(spring((p - .62) / .32));   // 内訳は、穴の奥に低く見えている
  up(n(1).hero, h1); up(n(1).a, h2); up(n(1).b, h3); up(n(1).sum, h4); levels[1].bar.position.z = -.6 * (1 - spring((p - .5) / .25)); levels[1].bar.visible = p > .5; H(1, 1.9 * h1, .8 * max(0, h2), .8 * max(0, p < .62 ? h3 : 1));
  p = prog[2]; levels[2].u.uWave.value = p; up(n(2).hero, 1); up(n(2).a, 1); H(2, 1.9 * S2, .95, 0);
  p = prog[3]; levels[3].u.uWave.value = p; const e8 = .34 + .66 * spring((p - .72) / .28); up(n(3).hero, e8); H(3, 3.4 * e8, 0, 0);
  levels[4].u.uWave.value = prog[4]; up(n(4).hero, 1); H(4, 2.7, 0, 0);
  const x5 = levels[5].rect[2], front = !low ? prog[5] >= 1 ? 1e4 : mix(-4, x5 + 16, prog[5]) : -4; // 底：数字が端から順に立ち上がる（低い画面では数字を出さず、白い床と人だけにする）
  Object.values(n(5)).forEach(m => m.mesh.forEach((q, k) => { const v = spring((front - m.items[k].x) / 16); q.position.z = -1.92 * (1 - v); q.visible = v > .01; })); levels[5].u.uReveal.value.set(front, 0); H(5, 1.9, 0, 0);
}
function place() { // 階を、カメラを原点にして並べる
  const o = P.set(-V.x - S.ox, -V.y - S.oy, -V.z); let s = 1, i = V.ref; levels.forEach(L => { L.group.visible = false; });
  for (let k = 0; k < 3 && i < 6; k++, i++) {
    const L = levels[i]; L.group.visible = true; L.group.position.copy(o); L.group.scale.setScalar(s); L.u.uOrg.value.copy(o); L.u.uScl.value = s; if (!L.hole) break;
    o.x += L.org[0] * s; o.y += L.org[1] * s; o.z -= (WALLT + L.gap) * s; s *= L.s;
  }
}
function light() { // 光はポインタの方から来る。触れなくても、ゆっくり動いて面をなでる
  const az = 2.28 - S.mx * 1.25 + S.my * .35, a = wide ? .62 : .34; LIGHT.uKey.value.set(cos(az), sin(az)); LIGHT.uRim.value.set(cos(az + 2.75), sin(az + 2.75)); LIGHT.uSheen.value.set(S.mx * .55 - .12, S.my * .4 + .2);
  LIGHT.uBand.value.set(.88, -.47, a * (S.mx * .75 - S.my * .2 + sin(S.t * .31 - .9) * .42) - a * .12, a * .62);
}
function render() {
  let glow = 1, sweep = 1e4, flare = 0, K = [0, 0, 0, 0];
  if (S.o < OPEN && V.ref === 0 && !V.back) { const o = opening(S.o), q = 1 - smooth(0, .12, S.w); for (const k of ['x', 'y', 'roll', 'kick']) V[k] = mix(V[k], o[k], q); V.z = exp(mix(log(max(V.z, .01)), log(o.z), q)); glow = o.glow; if (o.light < 60) { sweep = o.light; flare = .3; } }
  const amp = max(0, V.z) * .075 * V.orbit, look = max(V.z, .6), F = V.back && !V.ref ? trace : frames[V.ref], near = 1 - (V.ref === 5 ? .01 : .045) * S.push;
  V.x = F.cx + (V.x - F.cx) * near; V.y = F.cy + (V.y - F.cy) * near; V.z *= near; S.ox = S.mx * amp * (S.touch ? .7 : 1.25); S.oy = S.my * amp * .8;
  cam.fov = baseFov + V.kick * (wide ? 1 : .7); cam.updateProjectionMatrix(); cam.rotation.set(-Math.atan2(S.oy, look), Math.atan2(S.ox, look), V.roll + sin(S.t * .23) * .004, 'YXZ'); place(); light();
  const run = V.back ? smooth(5 + REST, 5 + REST + .16, S.w) * (1 - smooth(.88, 1, clamp((S.w - 5 - REST) / (1 - REST)))) : 0; // 逆走の間は白い階を落とし、明滅をやわらげる
  levels.forEach((L, i) => {
    const lit = k => (k ? glow : 1) * (levels[k].tone === 'light' ? 1 - run * .28 : 1); L.u.uGlow.value = lit(i) * (i === 5 ? 1.045 : 1);   // 人のいる部屋を、いちばん明るく
    if (i < 5) L.u.uNext.value.setRGB(...levels[i + 1].kiri.slice(0, 3)).multiplyScalar(lit(i + 1));
    if (L.kiri) { // 奥のさらに奥は、手前の霞に沈む
      const Q = levels[i - 1], z = i === V.ref ? V.z : i === V.ref + 1 ? (V.z + WALLT + Q.gap) / Q.s : 1e4, p = i > V.ref ? K[3] : 0, a = L.kiri[3] * smooth(1, 2.7, z / frames[i].R);
      K = [0, 1, 2].map(j => mix(L.kiri[j] * lit(i), K[j], p)).concat(1 - (1 - a) * (1 - p)); L.u.uKiri.value.set(...K);
    }
    const f = i === V.ref ? F : null; L.u.uPool.value.set((f ? mix(f.cx, V.x, .15) : 14) + S.mx * V.z * .3, (f ? f.cy : 5) + S.my * V.z * .22 + 1, i === 5 ? 110 : L.tone === 'light' ? 34 : max(17, min(30, V.z * .62)));
  });
  levels[0].u.uReveal.value.set(sweep, flare); carve.L.group.visible = false; gl.render(scene, cam);
}
function renderCarve(top) { // お問い合わせの壁は、ページと一緒に流れる
  levels.forEach(L => { L.group.visible = false; }); const L = carve.L, R = 30, ph = 2 * R * tanV / vh, wpx = min(vw * .9, 1180), m = max(20, min(84, vw * .05)); L.group.visible = true;
  cam.fov = baseFov; cam.updateProjectionMatrix(); S.ox = S.mx * 2; S.oy = S.my * 1.2; cam.rotation.set(-Math.atan2(S.oy, R), Math.atan2(S.ox, R), 0, 'YXZ');
  const h2 = $('h2', contact), y0 = h2.offsetTop + h2.offsetHeight, y1 = $('#ask').offsetTop, w = wpx * ph, h = w / 2, x0 = -(vw / 2 - m) * ph - w * .03, cy = (vh / 2 - top - (y0 + y1) / 2) * ph;
  L.group.position.set(-S.ox, -S.oy, -R); L.u.uOrg.value.copy(L.group.position); L.u.uScl.value = 1; L.u.uRect.value.set(x0, cy - h / 2, w, h); L.u.uTex.value = 1024 / h; L.u.uPool.value.set(x0 + w * (.42 + S.mx * .4), cy + S.my * 6 + 1, wide ? 15 : 9);
  light(); gl.render(scene, cam);
}
let lastTone = '', lastG = -1;
function dress(paperTop, contactTop, away) { // 文・札・目盛りの出し入れ
  if (away !== S.gone) { S.gone = away; root.classList.toggle('away', away); }
  texts.forEach((el, i) => {
    let a, s = 1; const x = (i > 4 ? S.w : V.back ? -9 : V.u) - i, o = x - REST;   // 底の文は、帰り始めに静かに消える
    if (i === 6) { a = smooth(-.05, 0, x); s = 1 - clamp(-x, 0, .1) * .8; } else { a = x < 0 ? smooth(-.075, -.008, x) : 1 - smooth(.012, .085, o); s = x < 0 ? 1 + max(-.1, x) * .8 : 1 + max(0, min(.2, o)) * (i === 5 ? -.8 : 2.4); }
    if (away || (i === 0 && S.w >= 1)) a = 0;   // 最初の画面の文は、幕開けを待たずに出ている
    const key = a.toFixed(3) + s.toFixed(3); if (el._k !== key) { el._k = key; el.style.opacity = a; el.style.transform = `scale(${s.toFixed(4)})`; el.classList.toggle('on', a > .5); }
  });
  for (const l of labels) { const a = levels[l.lv].group.visible ? l.show() : 0; if (a > .01) { l.a = a; put(l, a); } else if (l.a) { l.el.style.opacity = l.a = 0; } }
  const kage = q => $(q).getBoundingClientRect().top <= 40, over = paperTop < 40 && contactTop > 40 || kage('#yuka') && !kage('#as'), tone = over ? 'light' : contactTop <= 40 ? 'dark' : V.tone; const mode = tone + over + (contactTop <= 40); if (mode !== lastTone) { lastTone = mode; body.dataset.tone = tone; body.classList.toggle('onpaper', over); body.classList.toggle('onwall', contactTop <= 40 && !over); }
  const g = V.back ? V.u : S.w, step = gaugeStep; mark.style.transform = wide ? `translateY(${(g * step).toFixed(1)}px)` : `translateX(${(g * step).toFixed(1)}px)`;
  const cur = round(clamp(g, 0, 5)); if (cur !== lastG) { lastG = cur; gaugeA.forEach((a, i) => i === cur ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')); }
  gauge.classList.toggle('off', paperTop < vh * .55); root.classList.toggle('opened', S.o > 1.4);
}
function draw() { // 紙に隠れている間は描かない
  const pt = paper.getBoundingClientRect().top, ct = contact.getBoundingClientRect().top, wallIn = ct < vh, hid = pt < 2 && !wallIn; S.away = pt < 2; if (S.away) S.o = OPEN; $('#labels').style.visibility = S.away ? 'hidden' : '';
  if (wallIn) renderCarve(ct); else if (!hid) { pose(); render(); }
  dress(pt, ct, S.away); return !hid;
}
let prev = 0, slow = 0, raf = 0; const cost = window.__cost = [];
function loop(now) {
  const gap = now - prev; prev = now; const t = performance.now(); for (let left = clamp(gap / 1000, 0, .6); left > 1e-4; left -= 1 / 30) advance(min(left, 1 / 30)); const seen = draw(); cost.push(performance.now() - t); if (cost.length > 240) cost.shift();
  if (gap < 200) { slow = slow * .95 + gap * .05; if (slow > 24 && dpr > 1 && S.t > 4) { dpr = max(1, dpr - .25); gl.setPixelRatio(dpr); gl.setSize(vw, vh, false); slow = 16; draw(); } } // 重いときは画素を減らす（大きさを変えた面は空になるので、すぐ描き直す）
  raf = seen ? requestAnimationFrame(loop) : 0;
}
function wake() { if (!raf && !document.hidden && root.classList.contains('is3d')) { prev = performance.now(); raf = requestAnimationFrame(loop); } }

/* ───────── 始める ───────── */
function start() {
  dpr = min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.75 : 2); build(); buildCarve(); buildLabels();
  root.classList.add('is3d'); measure(); document.fonts?.ready.then(measure);
  addEventListener('resize', () => { measure(); wake(); }, { passive: true }); addEventListener('scroll', wake, { passive: true });
  // 隠れている階のリンクにキーボードで入ったら、その階まで進む
  texts.forEach((t, i) => t.addEventListener('focusin', () => { if (abs(where(scrollY) - i - REST / 2) > .06) scrollTo({ top: tops[i] + hs[i] * .4, behavior: 'instant' }); }));
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); raf = 0; wake(); });
  $('#stage').addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); root.classList.remove('is3d'); });
  S.w = where(scrollY); if (S.w > .05) S.o = OPEN; draw(); root.classList.remove('wait'); wake();
  window.__adv = s => { cancelAnimationFrame(raf); raf = 1; for (let t = 0; t < s - 1e-6; t += 1 / 60) advance(1 / 60); draw(); }; window.__S = S; window.__V = V; window.__route = route; // 検査用
}
function stills() { // 動きを減らす設定：各階を1枚の絵にして、普通に縦へ読む
  build(); buildCarve(); buildLabels(); S.o = OPEN; prog.fill(1); dpr = min(devicePixelRatio || 1, 2); root.classList.add('stills');
  const shoot = () => {
    floors.concat(contact).forEach((f, i) => {
      const c = $('.still', f) || f.insertBefore(Object.assign(document.createElement('canvas'), { className: 'still', ariaHidden: 'true' }), f.firstChild); vw = f.offsetWidth; vh = f.offsetHeight; layout(); c.width = vw * dpr; c.height = vh * dpr; $$('.lab', f).forEach(e => e.remove());
      if (i === 7) renderCarve(0); else { S.w = i; route(i === 6 ? 6 : i); pose(); render(); }
      c.getContext('2d').drawImage(gl.domElement, 0, 0, c.width, c.height); if (i === 7) return;
      labels.forEach(l => { const a = levels[l.lv].group.visible && (l.lv === i || (i === 6 && !l.lv)) ? l.show() : 0; if (a > .5) { put(l, 1); const e = l.el.cloneNode(true); e.classList.add('lab'); e.setAttribute('aria-hidden', 'true'); f.append(e); } });
    });
  };
  const saki = setTimeout(shoot, 1200); (document.fonts?.ready || Promise.resolve()).then(() => { clearTimeout(saki); shoot(); }); let q;   // 書体が届いてから1度だけ描く（届くのが遅い時は、先に1度描いておく）
  addEventListener('resize', () => { clearTimeout(q); q = setTimeout(shoot, 200); }); rest.addEventListener('change', shoot);
}
rest.addEventListener('input', writeWall);
if (gl) (still ? stills : start)(); root.classList.remove('wait'); window.__ready = true;
/* 足の「動きを止める」。止まった版と動く版を入れ替えて、同じ所（足）に戻る */
document.addEventListener('ks:ugoki', () => { try { sessionStorage.setItem('ks02:ashi', '1'); } catch (e) { /* 上から読む */ } location.reload(); });
try { if (sessionStorage.getItem('ks02:ashi')) { sessionStorage.setItem('ks02:ashi', ''); requestAnimationFrame(() => $('#as').scrollIntoView({ block: 'end', behavior: 'instant' })); } } catch (e) { /* しまう場所が使えない */ }
