// 字の形と、よく使う形を、SVG の部品として返す。data-h（浮き＋／くぼみ−。px）が付いた形が、低い灯りで立つ
// 使い方：import { go } from './katachi.mjs';  go('説明できる', { h: 10 })
import fs from 'node:fs';
const JI = JSON.parse(fs.readFileSync(new URL('./ji.json', import.meta.url), 'utf8'));       // 字 → [左, 右, 送り, 輪郭]（1000分の1字。0＝字の下の線。足すときは work/14/a/ji_json.py）
const MA = 50;                                                                              // 黒みと黒みの間（0.05字）
const tate = new Map();
const jouge = c => {                                                                         // 字の黒みの上と下
  if (tate.has(c)) return tate.get(c);
  let x = 0, y = 0, x0 = 0, y0 = 0, a = 1e9, b = -1e9; const K = JI[c][3].match(/[a-z]|-?\d+/gi) || []; let i = 0, k = ''; const n = () => +K[i++], mi = v => { a = Math.min(a, v); b = Math.max(b, v); };
  while (i < K.length) { if (/[a-z]/i.test(K[i])) k = K[i++]; if (k === 'M') { x = x0 = n(); y = y0 = n(); mi(y); } else if (k === 'h') x += n(); else if (k === 'v') { y += n(); mi(y); } else if (k === 'l') { x += n(); y += n(); mi(y); } else if (k === 'q') { const px = x + n(), py = y + n(), ex = x + n(), ey = y + n(); for (const t of [.25, .5, .75]) mi((1 - t) * (1 - t) * y + 2 * t * (1 - t) * py + t * t * ey); x = ex; y = ey; mi(y); } else { x = x0; y = y0; } }
  tate.set(c, [a, b]); return [a, b];
};
/* 詰めた並び。{ ji:[{c, x, d}], haba, ue, shita }（1000分の1字） */
export const narabe = (bun, ma = MA) => {
  let x = 0, ue = 1e9, shita = -1e9, mae = false; const ji = [];
  for (const c of bun) {
    if (c === ' ' || c === '　') { x += 300; mae = false; continue; }
    const g = JI[c]; if (!g) throw new Error(`字の形が無い：「${c}」。kata/ji.json に足す（work/14/a/ji_json.py）`);
    if (mae) x += ma; const [a, b] = jouge(c); ue = Math.min(ue, a); shita = Math.max(shita, b); ji.push({ c, x: x - g[0], d: g[3] }); x += g[1] - g[0]; mae = true;
  }
  return { ji, haba: x, ue, shita };
};
export const haba = (bun, ma) => narabe(bun, ma).haba / 1000;                                // 何字ぶんの幅か
export const okisa = (bun, waku, jougen) => Math.min(jougen, Math.floor(waku / haba(bun)));  // 幅に合わせた大きさ
/* 1行ぶんの字。CSS の --e が1字の大きさ（px）。class に go が付く */
export const go = (bun, { h = 8, cls = '', ma, soto = '', yoko } = {}) => {
  const n = narabe(bun, ma), w = Math.round(yoko || n.haba), t = Math.round(n.shita - n.ue);
  return `<svg class="go${cls ? ' ' + cls : ''}" viewBox="0 ${Math.round(n.ue)} ${w} ${t}" style="--w:${(w / 1000).toFixed(3)};--t:${(t / 1000).toFixed(3)}"${soto} aria-hidden="true" focusable="false">${n.ji.map(j => `<path data-h="${h}" transform="translate(${Math.round(j.x)})" d="${j.d}"/>`).join('')}</svg>`;
};
/* ほかの SVG の中に、字を置くときの部品（x, y＝字の下の線, em＝大きさ。SVG の単位） */
export const jiG = (bun, x, y, em, { h = 8, ma, cls } = {}) => `<g${cls ? ` class="${cls}"` : ''} transform="translate(${x} ${y}) scale(${(em / 1000).toFixed(5)})">${narabe(bun, ma).ji.map(j => `<path data-h="${h}" transform="translate(${Math.round(j.x)})" d="${j.d}"/>`).join('')}</g>`;
/* よく使う形（SVG の単位） */
export const hako = (x, y, w, t, h, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${t}" data-h="${h}"${o}/>`;
export const maru = (x, y, r, h, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" data-h="${h}"${o}/>`;
export const mizo = (d, h = -3, sen = 3, o = '') => `<path d="${d}" data-h="${h}" data-sen="${sen}" fill="none"${o}/>`;                       // 溝の線。sen＝太さ（画面の px）
export const waku = (x, y, w, t, h = -3, sen = 3, o = '') => mizo(`M${x} ${y}h${w}v${t}h${-w}z`, h, sen, o);                                  // 溝の枠
