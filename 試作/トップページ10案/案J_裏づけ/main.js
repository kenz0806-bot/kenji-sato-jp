// 場面とスクロールと、紙の裏返りをつなぐ。
// 動きを減らす設定・強制配色・WebGL2 のない環境では何もしない（静止の組みがそのまま読める）。
import { kami } from './kami.js';
import { suri } from './suri.js';

const R = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ba = $$('.ba').map((el, i) => ({ el, i, id: el.id, men: $('.men', el), kiri: el.dataset.ba }));
const ue = $('.ue'), shita = $('.shita');
const nameraka = x => (x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x));
const osae = (x, a, b) => (x < a ? a : x > b ? b : x);

const e = document.createElement('canvas');
const suridai = document.createElement('canvas').getContext('2d');
const te = { x: 0, y: 0, ari: false };
const hi = [0, 0];
let k = null, W = 0, H = 0, D = 1, B = 0, P = 1;
let ima = -1;            // いま見えている場面
let hen = null;          // 裏返り中、または持ち上がり中の紙
let raf = 0, toki = 0, kawari = true, kijun = 0, kao = null;

/* 版：場面1つに1枚。新しい5枚だけ持つ */
const han = new Map();
function hanwo(key, ne) {
  let h = han.get(key);
  if (h) { han.delete(key); han.set(key, h); return h; }
  if (han.size > 4) { const [o, t] = han.entries().next().value; k.suteru(t); han.delete(o); }
  suri(suridai, ne, { W, H, D });
  h = k.han(); k.suru(h, suridai.canvas); han.set(key, h);
  return h;
}
const omote = i => hanwo(i + 'o', [ba[i].men, ue, shita]);
function hansute() { for (const t of han.values()) k.suteru(t); han.clear(); }

/* 紙の切り方：次の場面の面の形で切る。点対称の2枚は、必ず同時に、逆へ返る */
function kiru(j) {
  const b = ba[j], h0 = H - 2*B;
  let m = [];
  if (b.kiri === 'kyuju') {
    const s = getComputedStyle(b.el), c = +s.getPropertyValue('--c'), r = +s.getPropertyValue('--r'), w = W/c, h = h0/r;
    for (let q = 0; q < r*c; q++) m.push({ x: (q % c)*w, y: B + Math.floor(q/c)*h, w, h });
  } else {
    m = $$('.p', b.men).map(p => { const a = p.getBoundingClientRect(); return { x: a.left, y: a.top, w: a.width, h: a.height }; });
  }
  const n = m.length;
  m.forEach((a, i) => {
    const cx = a.x + a.w/2 - W/2, cy = a.y + a.h/2 - H/2;
    a.tate = a.w > a.h*1.15 || b.kiri === 'kyuju';
    a.saki = a.tate ? (cy < -1 ? 1 : cy > 1 ? -1 : cx < 0 ? 1 : -1) : (cx < -1 ? 1 : cx > 1 ? -1 : cy < 0 ? 1 : -1);
    a.neji = (cx + cy < 0 ? 1 : -1)*(n < 12 ? .06 : .02);
    let d = 0;
    if (b.kiri === 'kyuju') d = Math.min(i, n - 1 - i)/(n/2)*.62;
    else if (b.kiri === 'obi' || b.kiri === 'tana') d = Math.min(i, n - 1 - i)*.075;
    else if (b.kiri === 'dan') d = (2 - Math.floor((cx + W/2)/W*3))*.12;
    else if (n > 2) d = (1 - Math.min(1, Math.hypot(cx/W, cy/H)*1.6))*.3;
    a.d = Math.max(0, d); a.p = 0;
  });
  return m;
}
// 写真は台の上にあって、動かない。写真のある場面の紙には、その大きさの窓が開いている
const kaoRi = i => { const m = $('img', ba[i].men); if (!m) return null; const a = m.getBoundingClientRect(); return [a.left, a.top, a.width, a.height]; };
function hito(a, b = a) { const ra = kaoRi(a), rb = kaoRi(b); return ra || rb ? { tex: kao, r: rb || ra, omote: !!ra, ura: !!rb } : null; }
const obi = () => [{ x: 0, y: 0, w: W, h: B, p: 0 }, { x: 0, y: H - B, w: W, h: B, p: 0 }];

/* 裏返り */
function yokoku(j) {
  if (hen && hen.j === j && !hen.hashiru) return hen;
  hen = { j, mai: kiru(j), o: omote(ima), u: omote(j), hashiru: false, t: 0, v: 0, me: 0 };
  hen.zen = [...obi(), ...hen.mai]; hen.hito = hito(ima, j);
  return hen;
}
function utsuru(j, T = 1) {
  if (hen?.hashiru) { hen.tsugi = j; hen.haya = 2.6; return; }
  if (j === ima) return;
  const h = yokoku(j);
  h.hashiru = true; h.t = 0; h.T = T; h.haya = 1;
  for (const m of h.mai) m.p0 = m.p;
  mawase();
}
function owari() {
  const h = hen;
  ba[ima]?.el.classList.remove('ima');
  ima = h.j; ba[ima].el.classList.add('ima');
  hen = null; kawari = true; kijun = scrollY;
  const s = h.tsugi !== undefined ? h.tsugi : basho();
  if (s !== ima) utsuru(s, .8);
}

/* スクロールの位置から、場面を決める */
const ichi = i => ba[i].el.offsetTop;
const sakai = (i, muki) => (ichi(i) + ichi(i + muki))/2 + muki*P*.04;
function basho() {
  const y = scrollY; let i = Math.max(0, ima);
  while (i < ba.length - 1 && y > sakai(i, 1)) i++;
  while (i > 0 && y < sakai(i, -1)) i--;
  return i;
}
function okuri() {
  if (ima < 0) return;
  const s = basho(), yuki = hen?.hashiru ? (hen.tsugi ?? hen.j) : ima;
  if (s !== yuki) { utsuru(s, 1); return; }
  if (hen?.hashiru) return;
  const y = scrollY, muki = y > kijun + 4 ? 1 : y < kijun - 4 ? -1 : 0, j = ima + muki;
  if (muki && ba[j]) { const d = sakai(ima, muki) - kijun; yokoku(j).me = nameraka(((y - kijun)/(d || muki) - .1)/.9); mawase(); }
  else if (hen) { hen.me = 0; mawase(); }
}

/* 1コマ。描くものがなくなったら false */
function hitokoma(dt) {
  let ugoku = false;
  const oi = (a, b, r) => { const v = a + (b - a)*(1 - Math.exp(-dt*r)); return Math.abs(v - b) < .0008 ? b : v; };
  const mato = te.ari ? [(te.x/W - .5)*2, (te.y/H - .5)*2] : [0, 0];
  for (const i of [0, 1]) { const a = oi(hi[i], mato[i], 5); if (a !== hi[i]) { hi[i] = a; ugoku = true; } }
  if (hen?.hashiru) {
    hen.t += dt*hen.haya/hen.T;
    let zen = true;
    for (const m of hen.mai) { const q = osae((hen.t - m.d)/.92, 0, 1); m.p = m.p0 + (1 - m.p0)*q; if (q < 1) zen = false; }
    ugoku = true;
    if (zen) owari();
  } else if (hen) {
    const v = hen.v; hen.v = oi(v, hen.me, 9);
    for (const m of hen.mai) m.p = Math.max(0, hen.v*.17 - m.d*.12);
    if (hen.v !== hen.me) ugoku = true;
    if (!hen.v && !hen.me) hen = null;
    kawari = true;
  }
  if (ugoku || kawari) {
    kawari = false;
    if (hen) k.draw({ mai: hen.zen, omote: hen.o, ura: hen.u, hikari: hi, hito: hen.hito });
    else k.draw({ mai: [{ x: 0, y: 0, w: W, h: H, p: 0 }], omote: omote(ima), hikari: hi, hito: hito(ima) });
  }
  return ugoku;
}
function mawase() { if (!raf && !window.__tomaru) { toki = 0; raf = requestAnimationFrame(koma); } }
function koma(t) {
  raf = 0;
  const dt = toki ? Math.min(.05, (t - toki)/1000) : 1/60; toki = t;
  if (hitokoma(dt) || hen?.hashiru) raf = requestAnimationFrame(koma); else mae_suri();
}
// 手のあいている間に、隣の場面を刷っておく
function mae_suri() {
  const f = () => { if (hen?.hashiru) return; for (const j of [ima - 1, ima + 1]) if (ba[j]) omote(j); };
  (window.requestIdleCallback || setTimeout)(f);
}

/* 寸法 */
function hakaru() {
  const w = R.clientWidth, b = ue.offsetHeight, h = ba[0].men.offsetHeight + 2*b, d = Math.min(devicePixelRatio || 1, 3, Math.sqrt(7e6/(w*h)));
  if (w === W && h === H && Math.abs(d - D) < .001) return false;
  W = w; H = h; B = b; D = d; P = ba[0].el.offsetHeight;
  suridai.canvas.width = Math.round(W*D); suridai.canvas.height = Math.round(H*D);
  hansute(); hen = null; k.resize(W, H, D);
  e.style.width = W + 'px'; e.style.height = H + 'px'; kawari = true;
  return true;
}
function iku(i) {
  scrollTo({ top: ichi(i), behavior: 'instant' }); kijun = ichi(i);
  if (i !== (hen?.hashiru ? (hen.tsugi ?? hen.j) : ima)) utsuru(i, 1);
}

async function hajime() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(forced-colors: active)').matches || /[?&]sei\b/.test(location.search)) return;
  try { k = kami(e); } catch { k = null; }
  if (!k) return;
  e.className = 'e'; e.setAttribute('aria-hidden', 'true');
  document.body.prepend(e); R.classList.add('kami');
  const img = $('.men img');
  await Promise.race([Promise.all([document.fonts.ready, img.decode().catch(() => {})]), new Promise(r => setTimeout(r, 2500))]);
  kao = k.shashin(img);
  hakaru(); ima = 0; ima = basho(); kijun = scrollY; ba[ima].el.classList.add('ima'); hitokoma(0);
  addEventListener('scroll', okuri, { passive: true });
  addEventListener('resize', () => { if (hakaru()) { hitokoma(0); mae_suri(); } });
  addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; te.x = v.clientX; te.y = v.clientY; te.ari = true; mawase(); }, { passive: true });
  document.fonts.addEventListener?.('loadingdone', () => { if (hen?.hashiru) return; hansute(); hen = null; kawari = true; mawase(); });
  document.addEventListener('focusin', v => { const b = v.target.closest?.('.ba'); const i = ba.findIndex(a => a.el === b); if (i >= 0 && i !== ima) iku(i); });
  document.addEventListener('click', v => {
    const a = v.target.closest?.('a[href^="#"]'); if (!a) return;
    const i = ba.findIndex(b => '#' + b.id === a.getAttribute('href')); if (i < 0) return;
    v.preventDefault(); history.replaceState(null, '', '#' + ba[i].id); iku(i);
  });
  mae_suri(); window.__ready = true;
}
window.__hitokoma = hitokoma; window.__iku = iku; window.__k = () => k;
hajime();
