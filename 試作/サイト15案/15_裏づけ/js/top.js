// トップの動き。1場面＝1画面。変わる所だけを紙に切り、画面の対角で一対にして、同時に裏返す。
// 静かな時に見えているのは、いつも HTML の字。返る間と、押している間だけ、同じ画面を刷った紙に入れかわる。
// 動きを減らす設定・「動きを止める」・WebGL2 が無い時は、場面が縦に積まれた普通のページのまま、押す道具だけが働く。
import { kami } from './kami.js';
import { suri, aika } from './suri.js';
import { mukai } from './mukai.js';
import * as K from './kigen.js';

const d = document, R = d.documentElement, KS = window.KS, URA = window.URA;
const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const osae = (x, a, b) => (x < a ? a : x > b ? b : x), name = x => (x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x));
const ba = $$('.ba').map((el, i) => ({ el, i, id: el.id, men: $('.men', el), ver: 0 })), ban = Object.fromEntries(ba.map(b => [b.id, b.i]));
const ue = $('.obi-ue'), shita = $('.obi-shita'), toi = $('.toi');

let G = null, ugoku = false, cv, W = 0, H = 0, B = 0, D = 1, teika = 1;      // 描く道具と、寸法
let hajimeta = false, ima = 0, hen = null, kao = null, Y = [], L = [];                         // いまの場面、返っている最中の紙、代表の写真、場面の位置
const dai2 = d.createElement('canvas').getContext('2d', { willReadFrequently: false }), han = new Map();

/* ── 版：場面を1枚ずつ刷って、持っておく ───────────────────── */
function hanwo(i, chi = ba[i].chi) {
  const b = ba[i], key = i + ':' + b.ver + (chi ? 'c' : ''), h = han.get(key); if (h) { han.delete(key); han.set(key, h); return h; }
  if (han.size > 5) for (const [k, t] of han) { if (hen && (t === hen.o || t === hen.u || t === hen.dai)) continue; G.suteru(t); han.delete(k); break; }
  const m = R.dataset.ba, c = b.men.classList.contains('chiru'); R.dataset.ba = b.id; b.men.classList.add('hakaru'); b.men.classList.toggle('chiru', !!chi);
  suri(dai2, [b.men, ue, shita], { W, H, D });
  b.men.classList.remove('hakaru'); b.men.classList.toggle('chiru', c); R.dataset.ba = m;
  const t = G.han(); G.suru(t, dai2.canvas); han.set(key, t); return t;
}
const hansute = () => { for (const t of han.values()) G.suteru(t); han.clear(); };

/* ── 切り方：前と後の面をくらべ、色のちがう所だけを、点対称の2枚ずつに切る ───────── */
const men = i => $$('.p,.c-fuda,.tobira', ba[i].men).map(p => { const r = p.getBoundingClientRect(), s = getComputedStyle(p); return r.width > .5 && r.height > .5 && s.visibility !== 'hidden' && !p.closest('.t-rei:not([open])') ? { a: r.left, b: r.top, c: r.right, d: r.bottom, ai: aika(s) } : null; }).filter(Boolean);
const maru = v => Math.round(v*D)/D;
const iro = (m, x, y) => { for (let i = m.length - 1; i >= 0; i--) { const p = m[i]; if (x > p.a && x < p.c && y > p.b && y < p.d) return p.ai; } return false; };
const sha = i => { const m = $('.hito', ba[i].men); if (!m) return null; const r = m.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
// j：返る軸（x＝横の軸、y＝縦の軸、なし＝長い辺）、c：ずれの大きさ、n：順（0が先）、x・y：かならず切る所（0〜1）、z：全部返す、m：'soto' なら外の辺から起きる、T：一度に返す時の秒数
const naka = (x, y) => Math.hypot(x, y)/1.42, soto = (x, y) => 1 - naka(x, y), yoko = x => Math.abs(x), tatte = (x, y) => Math.abs(y);
const KIRI = {
  'top dogu': { j: 'x', c: 0, y: [.5], T: 1.15 },
  'dogu works': { c: 1.1, T: 1.3 },
  'works tosei': { j: 'x', c: .5, n: tatte, x: [.5], T: 1.05 },
  'tosei jojo': { j: 'x', c: .7, n: x => 1 - Math.abs(x), x: [.25, .5, .75], g: 'tate', m: 'soto', T: 1.15 },
  'jojo hoka': { j: 'y', c: .9, n: tatte, y: [1/8, 2/8, 3/8, 4/8, 5/8, 6/8, 7/8], g: 'yoko', T: 1.2 },
  'hoka about': { j: 'x', c: .9, n: tatte, y: [1/8, 2/8, 3/8, 4/8, 5/8, 6/8, 7/8], g: 'yoko', T: 1.2 },
  'about auditor': { j: 'y', c: 0, T: 1.15 },
  'auditor notes': { c: .8, n: soto, g: 'tate', T: 1.2 },
  'notes flow': { j: 'y', c: 1.2, n: yoko, g: 'tate', T: 1.3 },
  'flow contact': { j: 'x', c: .25, n: naka, T: 1.1 },
};
function kiru(i, j, k) {
  const A = men(i), C = men(j), b0 = B, b1 = H - B, sa = sha(i), sc = sha(j), p = !!sa !== !!sc ? sa || sc : null, h = b1 - b0;
  const sen = (v, o, e) => { v = [o, e, ...v.filter(q => q > o + .6 && q < e - .6)]; v = [...v, ...v.map(q => o + e - q)].sort((a, b) => a - b); v = v.map(maru); return v.filter((q, n) => !n || q - v[n - 1] > .6); };
  const X = sen([...A, ...C].flatMap(q => [q.a, q.c]).concat((k.x || []).map(q => q*W), p ? [p[0], p[0] + p[2]] : []), 0, W), Z = sen([...A, ...C].flatMap(q => [q.b, q.d]).concat((k.y || []).map(q => b0 + q*h), p ? [p[1], p[1] + p[3]] : []), b0, b1);
  const nx = X.length - 1, ny = Z.length - 1, kx = new Set((k.x || []).map(q => X.findIndex(v => Math.abs(v - q*W) < 1.2))), ky = new Set((k.y || []).map(q => Z.findIndex(v => Math.abs(v - b0 - q*h) < 1.2)));
  const S = Array.from({ length: ny }, (_, r) => Array.from({ length: nx }, (_, c) => { const x = (X[c] + X[c + 1])/2, y = (Z[r] + Z[r + 1])/2; return !!k.z || iro(A, x, y) !== iro(C, x, y) || !!p && x > p[0] && x < p[0] + p[2] && y > p[1] && y < p[1] + p[3]; }));
  const M = [], nokoru = (c, r) => S[r] && S[r][c];
  const toru = (c0, r0, c1, r1) => { for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) S[r][c] = false; M.push({ x: X[c0], y: Z[r0], w: X[c1] - X[c0], h: Z[r1] - Z[r0] }); };
  const mina = (c0, r0, c1, r1) => { for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) if (!nokoru(c, r)) return false; return true; };
  for (let n = 0; n < nx*ny && M.length < 120; n++) {
    const c = n % nx, r = n/nx | 0; if (!S[r][c]) continue; let e = c + 1, f = r + 1;
    const x1 = () => { while (e < nx && !kx.has(e) && mina(e, r, e + 1, f)) e++; }, y1 = () => { while (f < ny && !ky.has(f) && mina(c, f, e, f + 1)) f++; };
    if (k.g === 'tate') { y1(); x1(); } else { x1(); y1(); }
    toru(c, r, e, f); if (mina(nx - e, ny - f, nx - c, ny - r)) toru(nx - e, ny - f, nx - c, ny - r);
  }
  return M.map(m => sheet(m, k));
}
function sheet(m, k) {
  const cx = m.x + m.w/2 - W/2, cy = m.y + m.h/2 - H/2, s = k.m === 'soto' ? -1 : 1;
  m.tate = k.j === 'x' ? true : k.j === 'y' ? false : m.w > m.h; m.saki = (m.tate ? (cy < -1 ? 1 : cy > 1 ? -1 : cx < 0 ? 1 : -1) : (cx < -1 ? 1 : cx > 1 ? -1 : cy < 0 ? 1 : -1))*s;
  m.neji = (cx + cy < 0 ? 1 : -1)*.035; m.d = osae((k.n || naka)(cx/W*2, cy/(H - 2*B)*2), 0, 1); m.kaesu = true; return m;
}

/* ── 91枚：はじめは散らかっていて、触れると、両端から順に片づく ─────────────── */
const w = ban.works, wm = ba[w].men, fuda = []; let katazuita = true;
const tatteiru = () => !wm.classList.contains('rei');
const tatsu = () => { const m = $('.w-46', wm).getBoundingClientRect(), x = innerWidth > 760 ? W/13 : W/7, y = (H - 2*B)/(innerWidth > 760 ? 7 : 13); return { x: W/2 - x/2, y: (m.top + m.bottom)/2 - y/2, w: x, h: y, tate: false, saki: 1, nuki: true, tatsu: true, d: 0 }; };
function narabe() {                                     // 札91枚の要素を、いまの列の数で作りなおす
  const sp = innerWidth <= 760; if (fuda.length && fuda.sp === sp) return; fuda.length = 0; fuda.sp = sp;
  let o = $('.w-fuda', wm); if (!o) { o = d.createElement('div'); o.className = 'w-fuda'; o.setAttribute('aria-hidden', 'true'); $('.w-chi', wm).after(o); } o.textContent = '';
  let s = 45; const ra = () => (s = s*16807 % 2147483647)/2147483647, n = (l, k) => (sp ? (l - 1)*7 + k - 1 : (l - 1)*7 + k - 1);      // l：何列め（スマホは何段め）、k：その中の何番め
  const ji = {}, ai = {}, sei = {}, okite = (r, c) => (sp ? n(r, c) : n(c, r)), dan = sp ? 10 : 4, retsu = sp ? 1 : 8;                                                          // okite：上から r 段め、左から c 番め
  if (sp) [...'決算・開示支援'].forEach((c, i) => { ji[okite(2, i + 1)] = c; }); else ['決算・', '開示支援'].forEach((b, i) => [...b].forEach((c, k) => { ji[okite(2 + i, 2 + k)] = c; }));
  ['担当者に', '聞かないと、', '分からない。'].forEach((b, i) => [...b].forEach((c, k) => { ji[okite(dan + i, retsu + k)] = c; ai[okite(dan + i, retsu + k)] = true; }));
  if (sp) { for (let k = 1; k < 8; k++) { ai[n(1, k)] = true; sei[n(1, k)] = 1; } for (let k = 1; k < 4; k++) { ai[n(7, k)] = true; sei[n(7, k)] = 1; } }
  else { for (let c = 1; c < 7; c++) { ai[okite(1, c)] = true; sei[okite(1, c)] = 1; } ai[okite(3, 7)] = true; }
  for (const r of sp ? [3, 4] : [4, 5]) for (let c = 1; c < (sp ? 8 : 7); c++) { ai[okite(r, c)] = true; sei[okite(r, c)] = 1; }      // 見出しと文が乗る段は、はじめからそろえておく
  for (let i = 0; i < 91; i++) {
    const j = 90 - i, m = Math.min(i, j), t = { i, l: i/7 | 0, k: i % 7, ji: ji[i] || '' };
    if (i <= 45) { t.ai = ai[i] !== undefined ? ai[i] : ai[j] !== undefined ? !ai[j] : ra() < .5; t.dx = (ra() - .5)*.11; t.dy = (ra() - .5)*.11; t.rz = (ra() - .5)*.095; if (Math.abs(t.rz) < .012) t.rz *= 3; if (ji[i] || ji[j]) { t.rz = 0; t.dx *= .4; t.dy *= .4; } if (sei[i] || sei[j]) t.dx = t.dy = t.rz = 0; }
    else { const q = fuda[j]; t.ai = !q.ai; t.dx = -q.dx; t.dy = -q.dy; t.rz = q.rz; }
    t.saigo = i < 45; t.d = m/45; fuda.push(t); if (i === 45) continue;
    const e = d.createElement('i'); e.className = 'p ' + (t.ai ? 'ai' : 'ka'); e.textContent = t.ji; e.style.cssText = `--l:${t.l + 1};--k:${t.k + 1};--dx:${(t.dx*100).toFixed(2)}%;--dy:${(t.dy*100).toFixed(2)}%;--rz:${t.rz.toFixed(4)}rad`; o.append(e);
  }
  $('.w-45', wm).style.setProperty('--rz', fuda[44].rz.toFixed(4) + 'rad'); $('.w-45', wm).style.setProperty('--dx', (fuda[44].dx*100).toFixed(2) + '%'); $('.w-45', wm).style.setProperty('--dy', (fuda[44].dy*100).toFixed(2) + '%');
}
// 片方が散らかっている時の91枚。i：いまの場面、j：次の場面。ci・cj：それぞれ散らかっているか
function mai91(i, j, ci, cj) {
  const sp = fuda.sp, x = W/(sp ? 7 : 13), y = (H - 2*B)/(sp ? 13 : 7), A = ci ? null : men(i), C = cj ? null : i === j ? null : men(j);
  return fuda.map(t => {
    if (t.i === 45) { const m = tatsu(); m.kara = i === w ? .5 : 0; m.made = j === w ? .5 : 1; return m; }
    const c = sp ? t.k : t.l, r = sp ? t.l : t.k, x0 = maru(c*x), y0 = maru(B + r*y), m = { x: x0, y: y0, w: maru(c*x + x) - x0, h: maru(B + r*y + y) - y0, t }, cx = m.x + x/2, cy = m.y + y/2;
    const mi = (P, u, v) => iro(P, cx + u*x*.36, cy + v*y*.36), S5 = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]], chigau = S5.some(([u, v]) => (ci ? t.ai : mi(A, u, v)) !== (cj ? t.ai : C ? mi(C, u, v) : t.saigo));
    m.kaesu = chigau || i === j && !!t.ji; m.tate = true; m.saki = t.i < 45 ? 1 : -1; m.d = 1 - Math.abs(1 - t.d); m.shinari = .06; m.k0 = ci ? 1 : 0; m.k1 = cj ? 1 : 0; return m;
  });
}

/* ── 返す：巻物（スクロールに付いてくる）か、一度に（押した時・遠くへ飛ぶ時） ──────────── */
function kumu(i, j, k) {
  const ci = !!ba[i].chi, cj = !!ba[j].chi, h = { a: i, b: j, k, o: hanwo(i), u: hanwo(j) }; hen = h;
  if (i === w && ci || j === w && cj) { h.mai = mai91(i, j, ci, cj); h.dai = cj ? hanwo(w, false) : h.u; }
  else { h.mai = kiru(i, j, k); if ((i === w || j === w) && tatteiru()) { const m = tatsu(); m.kara = i === w ? .5 : 0; m.made = j === w ? .5 : 1; h.mai.push(m); } }
  if ((i === ban.contact) !== (j === ban.contact)) [$('.na', ue), toi].forEach((e, n) => { const w = e.offsetWidth; h.mai.push(Object.assign(sheet({ x: n*(W - w), y: n*(H - B), w, h: B }, { j: 'x' }), { d: 0 })); });
  const p = sha(i), q = sha(j); h.hito = p || q ? { tex: kao, r: q || p, omote: !!p, ura: !!q } : null; return h;
}
const kata = (i, j) => KIRI[ba[Math.min(i, j)].id + ' ' + ba[Math.max(i, j)].id] || { c: .5, n: naka, T: .95 };
function maki(a) { const h = kumu(a, a + 1, kata(a, a + 1)); h.x = ima === a ? 0 : 1; h.v = 0; }
function toki(j, T) { const k = kata(ima, j), h = kumu(ima, j, k); h.toki = 0; h.x = 0; h.T = T || k.T; miseru(j); mawase(); }
function katachi(h, x) {
  const c = h.k.c || 0;
  for (const m of h.mai) {
    const q = osae(x*(1 + c) - m.d*c, 0, 1);
    if (m.tatsu) { m.p = m.kara + (m.made - m.kara)*name(x*1.15); continue; }
    m.p = m.kaesu ? q : 0; m.f = m.kaesu ? 0 : name(q);
    if (m.t) { const s = m.k0 + (m.k1 - m.k0)*name(q); m.dx = m.t.dx*m.w*s; m.dy = m.t.dy*m.h*s; m.rz = m.t.rz*s; m.uki = 4*s + (m.kaesu ? 0 : 3*Math.sin(Math.PI*q)); m.atsu = s; }
  }
}
// 場面の中の一部を返す。mono：返る面の要素、kaete：中身を変える関数
function kaeru(i, mono, kaete, k = {}) {
  if (!ugoku || ima !== i) { kaete(); ba[i].ver++; return; }
  if (hen) tsuku(true); if (hen || ima !== i) { kaete(); ba[i].ver++; return; }
  const t0 = tatteiru(), o = hanwo(i), r = mono.map(e => (e.getBoundingClientRect ? e.getBoundingClientRect() : e)).map(q => ({ x: q.left, y: q.top, w: q.width, h: q.height }));
  hen = { o }; kaete(); ba[i].ver++; const u = hanwo(i), p = sha(i);
  hen = { a: i, b: i, k, o, u, x: 0, toki: 0, T: k.T || .85, mai: r.map(m => sheet(m, k)), hito: p ? { tex: kao, r: p, omote: true, ura: true } : null };
  if (i === w && (t0 || tatteiru())) { const m = tatsu(); m.kara = t0 ? .5 : 0; m.made = tatteiru() ? .5 : 0; hen.mai.push(m); }
  mawase();
}
function katazukeru() {                                 // 散らかった91枚を、片づける
  if (!ba[w].chi || katazuita) return; katazuita = true;
  if (!ugoku || ima !== w || hen) { ba[w].chi = false; wm.classList.remove('chiru'); return; }
  const o = hanwo(w, true), u = hanwo(w, false), mai = mai91(w, w, true, false); ba[w].chi = false; wm.classList.remove('chiru');
  hen = { a: w, b: w, k: { c: 1.5 }, o, u, x: 0, toki: 0, T: 1.45, mai }; mawase();
}

/* ── いまの場面を見せる ──────────────────────────── */
function miseru(i) { if (!ba[i].el.classList.contains('ima')) { $$('.ba.ima').forEach(e => e.classList.remove('ima')); ba[i].el.classList.add('ima'); } R.dataset.ba = ba[i].id; saki(i); }
function saki(i) { if (toi) toi.setAttribute('href', 'contact.html' + (i === ban.dogu && dogu.saki ? '#' + dogu.saki : '')); }
function tsuku(isogu) {                                 // 着地
  const h = hen; if (!h) return; const j = h.toki !== undefined ? h.b : h.x > .5 ? h.b : h.a; hen = null; ima = j; miseru(j); if (atode) { atode = false; hakaru(); }
}

/* ── スクロールの位置から、いまどこを読んでいるかを決める ──────────────── */
const nav0 = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], modotta = !!nav0 && nav0.type !== 'navigate';                 // 読み直しか、戻ってきた時
let mita = 0, yasumi = 1, furi = null, muki = 1, maeY = 0, nagai = true, kashira = 0, furete = false, atode = false;
const okure = i => (i === w && nagai ? .52 : .06), shiki = i => { const y = scrollY; let n = 0; while (n < ba.length - 1 && y >= Y[n + 1] - .5) n++; return n; };
function mato() {
  const n = shiki(), q = osae((scrollY - Y[n])/L[n], 0, 1), o = okure(n), t = n === ba.length - 1 ? 0 : osae((q - o)/(1 - o), 0, 1), g = n + name(t);
  if (furi && Math.floor(furi.g) !== n) furi = null;
  if (yasumi > .14 && g !== n && (!furi || furi.g !== g)) { const p = g - n; furi = { g, v: n + (muki > 0 ? (p > .1 ? 1 : 0) : (p < .9 ? 0 : 1)) }; }      // 手が止まったら、返り切るか、戻るか
  if (!furi) return g; const { g: a, v } = furi; return g >= a ? v + (n + 1 - v)*(g - a)/Math.max(1e-6, n + 1 - a) : n + (v - n)*(g - n)/Math.max(1e-6, a - n);
}

// 落ち着いたら、巻物の位置を、いまの場面の頭にそろえる（見えている物は変わらない）。次の場面へは、いつも同じ手の動きで行ける
function soroeru() {
  if (furete || ima === ba.length - 1) return; if (nagai && !ba[w].chi) { nagai = false; ba[w].el.style.setProperty('--naga', '86svh'); ichi(); kashira = -1; }
  if (ima === kashira) return; kashira = ima; furi = null; scrollTo({ top: Y[ima] + (ima ? 1 : 0), behavior: 'instant' }); maeY = scrollY;
}

/* ── 押した所が沈み、画面を180度回した所が、同じだけ浮く ─────────────── */
const yubi = { x: 0, y: 0, a: 0, v: 0, m: 0 };
function osu(e) {
  if (!ugoku || e.button || e.target.closest('input,select,option,.menyu,.kigen-fuda,.ashi') || R.classList.contains('menyu-ake') || scrollY > Y[ba.length - 1] + 4) return;
  if (ima === w && ba[w].chi) return; if (ima === ban.about) return;                       // 代表の場面だけは、押しても何も動かない
  yubi.x = e.clientX; yubi.y = e.clientY; yubi.m = Math.min(30, Math.min(W, H)*.036); mawase();
  const hanasu = () => { yubi.m = 0; removeEventListener('pointerup', hanasu); removeEventListener('pointercancel', hanasu); mawase(); }; addEventListener('pointerup', hanasu); addEventListener('pointercancel', hanasu);
}

/* ── 1コマ ────────────────────────────────── */
let mieru = false, mawatte = false, hayasa = [];
function utsusu() {
  const h = hen; if (!kao && (h ? h.hito : sha(ima))) return; if (h && h.hito) h.hito.tex = kao;      // 写真が読めるまでは紙に刷らず、HTML のまま見せる
  if (h) { katachi(h, h.x); const m = Math.min(h.x, 1 - h.x), oshi = name(m*7); G.draw({ mai: h.mai, o: h.o, u: h.u, dai: h.dai, utsu: h.x, oshi, yubi: [yubi.x, yubi.y, yubi.a], hito: h.hito }); }
  else { const p = sha(ima), t = ima === w && tatteiru() ? Object.assign(tatsu(), { p: .5 }) : null; G.draw({ mai: t ? [t] : [], o: hanwo(ima), oshi: 0, yubi: [yubi.x, yubi.y, yubi.a], hito: p ? { tex: kao, r: p, omote: true, ura: true } : null }); }
  if (!mieru) { mieru = true; cv.classList.remove('kie'); cv.classList.add('on'); clearTimeout(cv._t); }
}
function kesu() { if (!mieru) return; mieru = false; cv.classList.add('kie'); clearTimeout(cv._t); cv._t = setTimeout(() => { if (!mieru) cv.classList.remove('on', 'kie'); }, 170); }
function hitokoma(dt) {
  if (!ugoku) return false; let tsuzuku = false; yasumi += dt; const kizami = f => { for (let i = 0, n = Math.ceil(dt/.017); i < n; i++) f(dt/n); };
  // 押し込み
  if (yubi.m || yubi.a) { const k = yubi.m ? 420 : 90, c = yubi.m ? 34 : 13; kizami(s => { yubi.v += ((yubi.m - yubi.a)*k - yubi.v*c)*s; yubi.a += yubi.v*s; }); if (!yubi.m && Math.abs(yubi.a) < .12 && Math.abs(yubi.v) < 3) yubi.a = yubi.v = 0; tsuzuku = true; }
  if (hen && hen.toki !== undefined) {
    hen.toki += dt/hen.T; hen.x = osae(hen.toki, 0, 1); tsuzuku = true; utsusu(); if (hen.x >= 1) { tsuku(); furi = null; }
    return true;
  }
  const g = mato();
  if (!hen) {
    const r = g - ima;
    if (Math.abs(r) >= 1) { const n = Math.floor(g), p = g - n, j = n + (p && (muki > 0 ? p > .1 : p >= .9) ? 1 : 0); if (j !== ima) { toki(j, .85); return true; } }
    else if (Math.abs(r) > .0005) { maki(r > 0 ? ima : ima - 1); }
    else if (ima === w && ba[w].chi) { mita += dt; if (mita > .6) katazukeru(); return true; }      // 着いて少し間をおき、ひとりでに片づく
  }
  if (hen) {
    const m = osae(g - hen.a, 0, 1), hanare = Math.abs(g - hen.a - hen.x), o = hanare > 1.2 ? 24 : m === 0 || m === 1 ? 11 : 17;
    kizami(s => { hen.v += ((m - hen.x)*o*o - hen.v*2*o)*s; hen.x += hen.v*s; }); if (hen.x < 0 || hen.x > 1) { hen.x = osae(hen.x, 0, 1); hen.v = 0; }
    utsusu(); tsuzuku = true; if ((m === 0 || m === 1) && Math.abs(hen.x - m) < .004) { hen.x = m; tsuku(); }
    else if (Math.abs(hen.x - m) < .0004 && Math.abs(hen.v) < .002 && yasumi > .2) tsuzuku = false;
    return tsuzuku || yasumi < .3;
  }
  if (yubi.a || yubi.m) utsusu(); else kesu();
  if (!tsuzuku && yasumi > .3) { soroeru(); mae_suri(); return false; } return true;
}
function mawase() { if (mawatte || window.__manual || !ugoku) return; mawatte = true; URA.ugokasu(dt => { const t0 = performance.now(), c = hitokoma(dt); if (hen && dt < .5) hayasa.push(dt); if (!c) { mawatte = false; hakaru_hayasa(); } return c; }); }
// 遅い端末では、紙の細かさを下げる
function hakaru_hayasa() { if (hayasa.length > 40 || hayasa.reduce((a, b) => a + b, 0) > 1.2) { const s = hayasa.sort((a, b) => a - b)[hayasa.length >> 1]; hayasa = []; if (s > .024 && teika > .5) { teika *= s > .09 ? .5 : .72; arakusuru(); } } }
// 大きさを変えた絵は、次に描くまで黒い。だから、絵が消えきってから変える
let araban = 0;
function arakusuru() { clearTimeout(araban); araban = setTimeout(() => { if (hen || mieru) arakusuru(); else if (ugoku && hakaru()) mae_suri(); }, 300); }
let suriban = 0;
function mae_suri() { const n = ++suriban; (window.requestIdleCallback || (f => setTimeout(f, 60)))(() => { if (n !== suriban || hen || !ugoku || window.__manual) return; hanwo(ima); if (ima === w && ba[w].chi) hanwo(w, false); for (const j of [ima + 1, ima - 1]) if (ba[j]) { hanwo(j); if (j === w && ba[w].chi) hanwo(w, false); } }); }

/* ── 寸法と、始めと終わり ─────────────────────────── */
const ichi = () => { Y = ba.map(q => q.el.offsetTop - B); L = ba.map(q => q.el.offsetHeight); };
function hakaru() {
  const x = R.clientWidth, h = innerHeight, b = ue.offsetHeight, s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(7e6/(x*h)))*teika;
  if (x === W && h === H && b === B && Math.abs(s - D) < .001) { ichi(); return false; } if (hen) tsuku(true);
  W = x; H = h; B = b; D = s; ichi(); narabe(); dai2.canvas.width = Math.round(W*D); dai2.canvas.height = Math.round(H*D); hansute(); mieru = false; clearTimeout(cv._t); cv.classList.remove('on', 'kie'); G.obi = B; G.resize(W, H, D); cv.style.width = W + 'px'; cv.style.height = H + 'px'; return true;
}
const yoi = () => innerHeight >= (innerWidth < 380 ? 700 : innerWidth < 761 ? 620 : 560) && innerWidth >= 300 && !matchMedia('(forced-colors:active)').matches && URA.ugoki() && !/[?&]sei\b/.test(location.search);
function iku(i, sugu) {                                 // その場面へ。途中を飛ばして、1回だけ返す
  if (!ugoku) return; if (hen) tsuku(true); scrollTo({ top: Y[i] + (i ? 1 : 0), behavior: 'instant' }); furi = null; yasumi = 1; maeY = scrollY; kashira = i; if (i === ima) { mawase(); return; } if (sugu) { ima = i; miseru(i); } else toki(i);
}
const mezasu = () => { const t = location.hash && d.getElementById(decodeURIComponent(location.hash.slice(1))), b = t && t.closest('.ba'); return b ? ban[b.id] : undefined; };       // 住所の # が指す場面
async function hajimeru() {
  if (ugoku || !yoi()) { R.classList.remove('mae'); return; }
  if (!G) { cv = d.createElement('canvas'); cv.className = 'e'; cv.setAttribute('aria-hidden', 'true'); try { G = kami(cv); } catch (e) { G = null; } if (!G) { R.classList.remove('mae'); return; } d.body.append(cv); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); yameru(); G = null; cv.remove(); }); }
  const i0 = () => { const y = scrollY; let n = 0; ba.forEach((b, i) => { if (b.el.offsetTop - ue.offsetHeight*2 <= y) n = i; }); return n; }, oboe = !hajimeta && !location.hash && modotta && KS ? ban[KS.toki('top-ba')] : undefined, m = hajimeta ? undefined : mezasu(), q = m !== undefined ? m : oboe !== undefined ? oboe : scrollY < 8 ? 0 : i0(); hajimeta = true; if (q > w) katazuita = true;
  ba[w].chi = !katazuita; wm.classList.toggle('chiru', !katazuita); R.classList.add('ugoku'); ugoku = true; history.scrollRestoration = 'manual'; ima = q; miseru(q); hakaru(); if (q || scrollY) scrollTo({ top: Y[q], behavior: 'instant' });
  const img = $('.hito'); if (!kao) (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => { if (G) { kao = G.shashin(img); } });
}
function yameru() { if (!ugoku) return; const i = ima; ugoku = false; history.scrollRestoration = 'auto'; hen = null; mieru = false; cv.classList.remove('on', 'kie'); R.classList.remove('ugoku'); delete R.dataset.ba; ba[w].el.style.removeProperty('--naga'); nagai = true; ba[w].chi = false; katazuita = true; wm.classList.remove('chiru'); $$('.ba.ima').forEach(e => e.classList.remove('ima')); if (toi) toi.setAttribute('href', 'contact.html'); scrollTo({ top: ba[i].el.offsetTop - ue.offsetHeight, behavior: 'instant' }); }

/* ── 押す道具。動く版でも、止めた版でも、同じように働く ─────────────────── */
const live = d.createElement('p'); live.className = 'vh'; live.setAttribute('aria-live', 'polite');
const dogu = { saki: '' };
{ // 一言と、その裏づけ
  const M = ba[ban.dogu].men, L0 = $$('.d-moto li', M).map(li => ({ koto: $('.d-koto', li).innerHTML, ura: $('.d-ura p', li).textContent, a: $('.d-ura a', li) })), S = [{ n: 0, ura: false }, { n: L0.length - 1, ura: true }]; let tsugi = 1;
  const E = S.map(() => { const e = d.createElement('div'); M.append(e); return e; }), Z = S.map(() => { const e = d.createElement('i'); M.append(e); return e; }), nagasa = h => Math.max(...h.split('<br>').map(t => { t = t.replace(/<[^>]+>/g, ''); return t.length + (/[、。]$/.test(t) ? 0 : .5); })); M.append(live);
  const kaku = i => {
    const s = S[i], m = L0[s.n], e = E[i]; if (!i) { const h = $('.d-dai', M); h.classList.toggle('o', !s.ura); h.classList.toggle('u', s.ura); } e.className = 'd-hako p ' + (s.ura ? 'ai' : 'ka'); Z[i].className = `d-kado p d-k${i + 1} ` + (s.ura ? 'ka' : 'ai');
    if (!s.ura) { e.innerHTML = '<button class="d-osu" type="button"><span></span><i class="shirushi"></i></button>'; $('span', e).innerHTML = m.koto; $('button', e).style.setProperty('--n', nagasa(m.koto)); return; }
    e.innerHTML = '<p class="d-moto-bun"></p><p class="d-kotae"></p><p class="d-iku"><a class="iku"></a></p>'; $('.d-moto-bun', e).innerHTML = m.koto; $('.d-kotae', e).textContent = m.ura; const a = $('a', e); a.textContent = m.a.textContent; a.href = m.a.getAttribute('href'); dogu.saki = m.a.dataset.okuruSaki;
  };
  S.forEach((_, i) => kaku(i)); dogu.saki = '';
  M.addEventListener('click', e => {
    const b = e.target.closest('.d-osu'); if (!b) return; const i = E.indexOf(b.parentElement);
    kaeru(ban.dogu, [...E, ...Z], () => { S[i].ura = true; S[1 - i] = { n: tsugi, ura: false }; tsugi = (tsugi + 1) % L0.length; kaku(1 - i); kaku(i); saki(ima); if (!e.detail) $('.d-osu', E[1 - i]).focus({ preventScroll: true }); live.textContent = E[i].textContent; }, { j: 'x', T: .95 });
  });
}
{ // 決算月と、期限の札
  const s = $('#w-tsuki'), oboe = KS && KS.toki('tsuki'); if (oboe) s.value = oboe;
  const hi = () => { const t = +s.value, k = K.kyou(window.__kyou); let y = K.bun(k).y - 1; while (K.matsu(y, t + 3) < k) y++; const f = n => { const b = K.bun(n); return `${b.m}月${b.d}日（${K.YOBI[b.w]}）`; }; return [f(K.matsu(y, t) + 45), f(K.matsu(y, t + 3))]; };
  const kaku = () => { const [a, b] = hi(); $('.w-d45', wm).textContent = a; $('.w-d91', wm).textContent = b; };
  kaku();
  const kawaru = () => { if (ba[w].chi) { kaku(); ba[w].ver++; return; } const a = $('.w-45', wm).getBoundingClientRect(), h = a.height, r = q => ({ left: q[0], top: q[1], width: a.width, height: h }), sp = innerWidth <= 760, m = sp ? [] : [r([a.left, a.top]), r([W - a.right, H - a.bottom]), r([W - a.width, H - B - h]), r([0, B]), r([W - a.width*2, H - B - h]), r([a.width, B])]; kaeru(w, m, kaku, { j: 'x', T: .7 }); };
  s.addEventListener('change', () => { if (KS) KS.toki('tsuki', s.value); kawaru(); d.dispatchEvent(new CustomEvent('kessan-tsuki', { detail: +s.value })); katazukeru(); });
  d.addEventListener('kessan-tsuki', e => { if (s.value !== String(e.detail)) { s.value = e.detail; kawaru(); } });
  wm.addEventListener('pointerdown', e => { if (!e.target.closest('select,label')) katazukeru(); }); wm.addEventListener('focusin', e => { if (e.target !== s) katazukeru(); }); s.addEventListener('keydown', katazukeru);
}
{ // 内部統制の6つの面：押した面だけが返る
  const M = ba[ban.tosei].men, H6 = $$('.s-heya li', M), ue6 = $$('.s-na,.s-uri,.s-ima summary,.s-yuku,.s-iku', M);
  const nuru = () => ue6.forEach(e => { const r = e.getBoundingClientRect(), x = r.left + 9, y = r.top + 9, h = H6.find(l => { const q = l.getBoundingClientRect(); return x > q.left && x < q.right && y > q.top && y < q.bottom; }); if (h) e.style.color = h.classList.contains('ai') ? 'var(--ka)' : 'var(--ai)'; });
  H6.forEach(l => $('button', l).addEventListener('click', () => { const on = !l.classList.contains('ura'); kaeru(ban.tosei, [l], () => { l.classList.toggle('ura', on); l.classList.toggle('ai'); l.classList.toggle('ka'); $('button', l).setAttribute('aria-expanded', String(on)); nuru(); }, { j: 'x' }); }));
}
{ // ご相談の例：場面ごと2枚が返って、裏に出る
  for (const x of $$('.t-rei')) {
    const b = x.closest('.ba'), i = ban[b.id], M = ba[i].men, s = $('summary', x), n = $('.t-rei-naka', x), m = d.createElement('i'), j = d.createElement('span'); m.className = 'shirushi'; j.className = 't-rei-ji'; j.setAttribute('aria-hidden', 'true'); j.innerHTML = '<b>開く</b><b>閉じる</b>'; s.append(j, m);
    for (const c of ['p ai t-rei-b', 'p ka t-rei-a']) { const e = d.createElement('i'); e.className = c; n.prepend(e); }
    const hiraku = v => { x.open = v; M.classList.toggle('rei', v); }, h = () => { const r = M.getBoundingClientRect(), t = innerWidth <= 760, w = t ? r.width : r.width/2, g = t ? r.height/2 : r.height; return [{ left: r.left, top: r.top, width: w, height: g }, { left: r.left + (t ? 0 : w), top: r.top + (t ? g : 0), width: w, height: g }]; };
    x.addEventListener('toggle', () => { if (M.classList.contains('rei') === x.open) return; M.classList.toggle('rei', x.open); if (x.open && ba[i].chi) { katazuita = true; ba[i].chi = false; M.classList.remove('chiru'); } ba[i].ver++; });
    s.addEventListener('click', e => { if (!ugoku) return; e.preventDefault(); kaeru(i, h(), () => hiraku(!x.open), { j: innerWidth <= 760 ? 'x' : 'y', T: 1.05 }); });
    x.addEventListener('keydown', e => { if (e.key === 'Escape' && x.open) { s.focus({ preventScroll: true }); s.click(); } }); if (x.open) hiraku(true);
  }
}
{ // ご相談の一文
  const q = $('#q'), F = $('.c-kaku'); if (modotta && KS && !q.value) q.value = KS.toki('hitokoto') || ''; q.addEventListener('input', () => { if (KS) KS.toki('hitokoto', q.value || null); });
  mukai(q, null, v => { ba[ban.contact].ver++; F.classList.toggle('ka-ita', !!v); });
  $('.c-kaku').addEventListener('submit', e => { e.preventDefault(); if (KS && q.value.trim()) KS.okuru(q.value); location.href = 'contact.html#form'; });
}

/* ── つなぐ ───────────────────────────────── */
addEventListener('scroll', () => { const y = scrollY; if (y === maeY) return; if (Math.abs(y - maeY) > .5) muki = y > maeY ? 1 : -1; maeY = y; yasumi = 0; mawase(); }, { passive: true });
addEventListener('resize', () => { if (!ugoku) { hajimeru(); return; } if (!yoi()) { yameru(); return; } if (hen && furete) { atode = true; return; } const i = ima; if (hakaru()) { if (Math.abs(scrollY - Y[i]) > L[i]) scrollTo({ top: Y[i], behavior: 'instant' }); mawase(); } });
for (const [n, v] of [['touchstart', 1], ['touchend', 0], ['touchcancel', 0]]) addEventListener(n, e => { furete = !!v || e.touches.length > 0; if (!furete) mawase(); }, { passive: true });
d.addEventListener('pointerdown', osu, { passive: true });
d.addEventListener('focusin', e => { const b = ugoku && e.target.closest && e.target.closest('.ba'); if (!b) return; const i = ban[b.id]; if (i !== (hen ? hen.toki !== undefined ? hen.b : ima : ima)) iku(i); });
d.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || !ugoku || a.pathname !== location.pathname) return; const t = d.getElementById(decodeURIComponent(a.hash.slice(1))), b = t && t.closest('.ba'); if (!b) { if (a.hash === '#main') { e.preventDefault(); iku(0); } return; } e.preventDefault(); history.replaceState(null, '', a.hash); iku(ban[b.id]); });
d.addEventListener('ks:ugoki', e => { if (e.detail) hajimeru(); else yameru(); });
if (d.fonts && d.fonts.addEventListener) d.fonts.addEventListener('loadingdone', () => { if (!ugoku || hen) { ba.forEach(b => b.ver++); return; } hansute(); });
if (window.IntersectionObserver) new IntersectionObserver(([e]) => R.classList.toggle('shimai', e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: '-50% 0px -50% 0px' }).observe(ba[ban.contact].el);      // 止めた版でも、最後の場面では帯の2つの角の色が入れかわる
addEventListener('beforeprint', yameru); addEventListener('pagehide', () => { if (KS) KS.toki('top-ba', ba[ima].id); });
window.__tick = (dt = 1/60, n = 1) => { for (let i = 0; i < n; i++) hitokoma(dt); if (G) G.gl.finish(); return hen ? +hen.x.toFixed(3) : ima; };
window.__koma = (i, x) => { if (hen) tsuku(true); ima = i; miseru(i); maki(i); hen.x = x; utsusu(); G.gl.finish(); return hen.mai.length; };
window.__G = () => G;
window.__iku = i => iku(typeof i === 'string' ? ban[i] : i);

/* ── 始める：上が紙、下が藍の形から、2枚が同時に返って組み上がる ─────────────── */
(async () => {
  narabe(); const maku = R.classList.contains('mae') && scrollY < 8; katazuita = !URA.ugoki() || !!$('.t-rei[open]', wm); if (!maku) R.classList.remove('mae');
  const matsu = ms => new Promise(r => setTimeout(r, ms));
  // 最初の画面に要る字だけを待つ。間に合わない回線でも、1.1秒で先へ進む
  if (maku && d.fonts) { const t = ($('.na', ue).textContent + ba[0].el.textContent).replace(/\s+/g, ''); await Promise.race([Promise.all(['700 64px "Zen Old Mincho"', '500 16px "Zen Kaku Gothic New"', '700 16px "Zen Kaku Gothic New"'].map(f => d.fonts.load(f, t))).catch(() => {}), matsu(1100)]); }
  const hiraku = maku && scrollY < 8; if (maku && !hiraku) R.classList.remove('mae');
  await hajimeru();
  if (ugoku && hiraku && !hen && R.classList.contains('mae')) {                       // 返る前の一言を、読むだけの間をおいてから
    const hajime = (performance.getEntriesByType('paint')[0] || {}).startTime || 0; await matsu(osae(hajime + 760 - performance.now(), 140, 760)); const b = ba[0], o = (b.ver = 'm', hanwo(0)); R.classList.remove('mae'); b.ver = 0; const u = hanwo(0), k = { j: 'x', T: 1.2 };
    hen = { a: 0, b: 0, k, o, u, x: 0, toki: 0, T: 1.2, mai: $$('.p', b.men).map(e => e.getBoundingClientRect()).map(r => sheet({ x: r.left, y: r.top, w: r.width, h: r.height }, k)) }; mawase();
  } else R.classList.remove('mae');
  if (ugoku) mae_suri(); window.__ready = true;
  const m = mezasu(), sorou = () => { if (ugoku && ima === m && !hen) iku(m, true); }; if (m !== undefined) { if (d.readyState === 'complete') sorou(); else addEventListener('load', () => setTimeout(sorou, 60)); }
})();
