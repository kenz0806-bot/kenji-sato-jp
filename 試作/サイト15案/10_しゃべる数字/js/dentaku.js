// 電卓の絵を組み立てる部品。太い線とベタだけで描く（ぼかし・濃淡・影のにじみは使わない）。
// 書き出しの型（kata/*.mjs）からも、ブラウザからも読める。
//
//   import { dentaku, svg, denHTML } from '../js/dentaku.js';
//   const d = dentaku({ kata: 'takujou', iro: 'momo' });     // 型は KATA、色は IRO の名前
//   svg(d, { suji: '45' })                                   // SVG の文字列
//   denHTML({ kata, iro, suji: '45', kotoba: '決算短信は、|期末から|45日以内が|目安。' })
//                                                            // 窓に言葉まで入った、そのまま置けるひとかたまり
//   d.mado … 表示窓 {x,y,w,h}　d.ikoru … = の鍵 {x,y,w,h}（どちらも絵の座標。絵の大きさは d.w × d.h）

export const SUMI = '#14142B', KAMI = '#FFFDF7', KAMIK = '#D9D1BE', AI = '#0A4EA0', AIK = '#06336B';
// 1台につき、面・厚み・つやの3色
export const IRO = {
  momo: { men: '#FF6FAE', kage: '#CF3F86', tsuya: '#FFC9E0' },
  sora: { men: '#39C2FF', kage: '#148CCB', tsuya: '#BFECFF' },
  fuji: { men: '#2F55E8', kage: '#1B38A8', tsuya: '#A6C8FF' },   // 群青
  mint: { men: '#3ED9A4', kage: '#15A277', tsuya: '#C2F7E3' },
  lemon: { men: '#FFE04A', kage: '#DDBB1E', tsuya: '#FFF8D2' },
  kami: { men: '#FFFDF7', kage: '#D9D1BE', tsuya: '#FFFFFF' },
  sumi: { men: '#2D2D52', kage: '#14142B', tsuya: '#6F6FA3' },
};
// 窓は2種類。液晶（灰緑に濃い字）と、蛍光（暗い窓に青緑の字）
export const MADO = {
  eki: { ji: '#C6D3B2', kie: '#B9C7A4', ten: '#1A2030', kage: '#A6B590', tsuya: '#D8E2C9' },
  kei: { ji: '#0F1728', kie: '#1A2A3A', ten: '#5DF3D7', kage: '', tsuya: '#22354A' },
};
const FUTO = 6, HOSO = 3;                       // 外の線は太く、中の線は細く
// = の2本の棒。長さ：太さ：あいだ ＝ 8：2：1.5（どの大きさでも、この比のまま使う）
export const IKORU = { naga: 8, futo: 2, aida: 1.5 };

// ── 形
const n = v => Math.round(v * 10) / 10;
// 角を丸めた多角形。p = [[x, y, 丸み?], …]（時計まわり）
export function katachi(p, r = 0) {
  const L = p.length, o = [];
  for (let i = 0; i < L; i++) {
    const a = p[(i + L - 1) % L], b = p[i], c = p[(i + 1) % L];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const q = Math.min(b[2] ?? (Array.isArray(r) ? r[i] : r), la / 2, lc / 2);
    const s = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], e = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q];
    o.push(`${i ? 'L' : 'M'}${n(s[0])} ${n(s[1])}`);
    if (q > .05) o.push(`C${n(s[0] + (b[0] - s[0]) * .56)} ${n(s[1] + (b[1] - s[1]) * .56)} ${n(e[0] + (b[0] - e[0]) * .56)} ${n(e[1] + (b[1] - e[1]) * .56)} ${n(e[0])} ${n(e[1])}`);
  }
  return o.join('') + 'Z';
}
export function kaku(x, y, w, h, r = 0) {
  r = Math.min(r, w / 2, h / 2); if (r < .3) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
  const a = n(w - 2 * r), b = n(h - 2 * r), q = n(r), A = `a${q} ${q} 0 0 1 `;
  return `M${n(x + r)} ${n(y)}h${a}${A}${q} ${q}v${b}${A}${-q} ${q}h${-a}${A}${-q} ${-q}v${-b}${A}${q} ${-q}z`;
}
export const maru = (cx, cy, rx, ry = rx) => `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 0 1 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 0 1 ${n(cx - rx)} ${n(cy)}Z`;
const sen = (...p) => p.map((q, i) => `${i ? 'L' : 'M'}${n(q[0])} ${n(q[1])}`).join('');
// 下へ dy だけ押し出した、厚みの形
function oshidashi(p, dy, r) {
  let l = 0, m = 0; const L = p.length, R = i => p[i][2] ?? (Array.isArray(r) ? r[i] : r);
  p.forEach((q, i) => { if (q[0] < p[l][0] || q[0] === p[l][0] && q[1] > p[l][1]) l = i; if (q[0] > p[m][0] || q[0] === p[m][0] && q[1] > p[m][1]) m = i; });
  if (Math.max(R(l), R(m)) > dy * 1.3) {                     // 角の丸みが厚みより大きいときは、下の角もその丸みのまま
    const [a, b] = [hashi(p, l, R(l), -1), hashi(p, m, R(m), 1)];
    return katachi(p.map((q, i) => [q[0], q[1] + dy, R(i)])) + sen(a, b, [b[0], b[1] + dy], [a[0], a[1] + dy]) + 'Z';
  }
  const o = [];
  for (let i = l; ; i = (i + 1) % L) { if (i !== l && i !== m) o.push([p[i][0], p[i][1], R(i)]); else o.push([p[i][0], p[i][1], 0]); if (i === m) break; }
  for (let i = m; ; i = (i + 1) % L) { o.push([p[i][0], p[i][1] + dy, R(i)]); if (i === l) break; }
  return katachi(o, 0);
}
// 丸めた角の、いちばん外の点（muki -1 左、1 右）
function hashi(p, i, r, muki) {
  const L = p.length, a = p[(i + L - 1) % L], b = p[i], c = p[(i + 1) % L], la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, q = Math.min(r, la / 2, lc / 2);
  const s = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], e = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q], x = [s, [s[0] + (b[0] - s[0]) * .56, s[1] + (b[1] - s[1]) * .56], [e[0] + (b[0] - e[0]) * .56, e[1] + (b[1] - e[1]) * .56], e];
  let y = s; for (let t = 0; t <= 1.0001; t += .05) { const u = 1 - t, z = [0, 1].map(k => u * u * u * x[0][k] + 3 * u * u * t * x[1][k] + 3 * u * t * t * x[2][k] + t * t * t * x[3][k]); if (z[0] * muki > y[0] * muki) y = z; } return y;
}

// ── 鍵に刷る字（丸い端の線で描く。10×14 の箱）
const JI = {
  0: 'M5 0C8.3 0 9.6 2.4 9.6 7C9.6 11.6 8.3 14 5 14C1.7 14 .4 11.6 .4 7C.4 2.4 1.7 0 5 0Z', 1: 'M2.2 2.8L6 0V14',
  2: 'M.8 4C.8 1.6 2.5 0 5 0C7.6 0 9.3 1.6 9.3 3.9C9.3 6 8 7.3 6.2 8.9L.6 14H9.7', 3: 'M.9 2.6C1.6 .9 3.1 0 4.9 0C7.4 0 9 1.4 9 3.4C9 5.4 7.4 6.6 5 6.6C7.9 6.6 9.6 8.1 9.6 10.2C9.6 12.4 7.8 14 5 14C2.8 14 1.1 13 .4 11.2',
  4: 'M7.2 14V0L.2 9.8H10', 5: 'M8.8 0H2.1L1.3 6.5C2.3 5.7 3.5 5.3 5 5.3C7.8 5.3 9.6 7 9.6 9.6C9.6 12.2 7.7 14 4.9 14C2.8 14 1.1 13.1 .4 11.4',
  6: 'M8.5 1.7C7.7 .6 6.6 0 5.3 0C2.1 0 .4 2.9 .4 7.6C.4 11.8 2.1 14 5 14C7.8 14 9.6 12.1 9.6 9.6C9.6 7 7.8 5.3 5.2 5.3C2.8 5.3 .9 6.7 .4 9', 7: 'M.4 0H9.6L3.9 14',
  8: 'M5 0C7.4 0 9 1.4 9 3.3C9 5.2 7.4 6.6 5 6.6C2.6 6.6 1 5.2 1 3.3C1 1.4 2.6 0 5 0ZM5 6.6C7.8 6.6 9.6 8.1 9.6 10.3C9.6 12.5 7.8 14 5 14C2.2 14 .4 12.5 .4 10.3C.4 8.1 2.2 6.6 5 6.6Z',
  9: 'M1.5 12.3C2.3 13.4 3.4 14 4.7 14C7.9 14 9.6 11.1 9.6 6.4C9.6 2.2 7.9 0 5 0C2.2 0 .4 1.9 .4 4.4C.4 7 2.2 8.7 4.8 8.7C7.2 8.7 9.1 7.3 9.6 5',
  '+': 'M5 2.4V11.6M.4 7H9.6', '-': 'M.4 7H9.6', x: 'M1.5 3.5L8.5 10.5M8.5 3.5L1.5 10.5', '/': 'M.4 7H9.6M5 2.6V2.8M5 11.2V11.4',
  '.': 'M5 12.9V13.1', '%': 'M8.8 1L1.2 13M2.4 1.2C3.6 1.2 4.4 2.1 4.4 3.4C4.4 4.7 3.6 5.6 2.4 5.6C1.2 5.6 .4 4.7 .4 3.4C.4 2.1 1.2 1.2 2.4 1.2ZM7.6 8.4C8.8 8.4 9.6 9.3 9.6 10.6C9.6 11.9 8.8 12.8 7.6 12.8C6.4 12.8 5.6 11.9 5.6 10.6C5.6 9.3 6.4 8.4 7.6 8.4Z',
  C: 'M9.4 3C8.5 1.1 7 0 5.1 0C2.1 0 .4 2.6 .4 7C.4 11.4 2.1 14 5.1 14C7 14 8.5 12.9 9.4 11', '>': 'M2 2.6L8 7L2 11.4', r: 'M0 7.6L2.6 7.6L5 13L8.6 1H11',
};
// 線の字を、場所と大きさに合わせる
function utsushi(s, k, x, y) {
  return s.replace(/([MLCHVZ])([^MLCHVZ]*)/g, (m, c, a) => {
    if (c === 'Z') return 'Z'; const v = a.trim().split(/[\s,]+/).map(Number);
    if (c === 'H') return 'H' + n(v[0] * k + x); if (c === 'V') return 'V' + n(v[0] * k + y);
    return c + v.map((q, i) => n(i % 2 ? q * k + y : q * k + x)).join(' ');
  });
}
export const ji = (c, cx, cy, h) => JI[c] ? utsushi(JI[c], h / 14, cx - h / 14 * 5, cy - h / 2) : '';
// = の2本。箱の幅いっぱいを長さ8として描く
export function ikoruSen(cx, cy, naga) {
  const t = naga * IKORU.futo / IKORU.naga, g = naga * IKORU.aida / IKORU.naga;
  return kaku(cx - naga / 2, cy - g / 2 - t, naga, t, t * .12) + kaku(cx - naga / 2, cy + g / 2, naga, t, t * .12);
}

// ── 7本の画素
// 1桁は、幅1・高さ1.8。画素の太さ ht、すきま hg
const HT = .205, HG = .026, KH = 1.8, KATA_ = .1;       // KATA_ は右への傾き
const GASO = (() => {
  const t = HT, g = HG, m = KH / 2, h = KH;
  return {
    a: [[g, 0], [1 - g, 0], [1 - t - g, t], [t + g, t]], d: [[t + g, h - t], [1 - t - g, h - t], [1 - g, h], [g, h]],
    f: [[0, g], [t, t + g], [t, m - t / 2 - g], [t / 2, m - g], [0, m - g]], b: [[1 - t, t + g], [1, g], [1, m - g], [1 - t / 2, m - g], [1 - t, m - t / 2 - g]],
    e: [[0, m + g], [t / 2, m + g], [t, m + t / 2 + g], [t, h - t - g], [0, h - g]], c: [[1 - t, m + t / 2 + g], [1 - t / 2, m + g], [1, m + g], [1, h - g], [1 - t, h - t - g]],
    g: [[t / 2 + g, m], [t + g, m - t / 2], [1 - t - g, m - t / 2], [1 - t / 2 - g, m], [1 - t - g, m + t / 2], [t + g, m + t / 2]],
    // 割合の印と、点
    p1: [[.02, .1], [.42, .1], [.42, .62], [.02, .62]], p2: [[.58, 1.18], [.98, 1.18], [.98, 1.7], [.58, 1.7]], p3: [[.78, .1], [.98, .1], [.22, 1.7], [.02, 1.7]],
    k: [[.4, h - .2], [.6, h - .2], [.6, h], [.4, h]],
  };
})();
const TENKA = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', n: 'ceg', N: 'ceg', E: 'adefg', ' ': '' };
// 数字の並びを、窓の中の画素の並びにする。右づめ。使わない桁は、消えた跡として残す
// 返るもの：[{ d, on, keta, na }]（keta は左から数えた桁、na は画素の名前）
export function gaso(suji, m, { ato = true, takasa = .8, tate = false } = {}) {
  const s = String(suji ?? '');
  if (tate) return gasoTate(s, m);
  const H0 = m.h * takasa;
  let w = H0 / KH, okuri = 1.24; const yoko = m.w - m.h * .26;
  const kazu = Math.max(1, s.replace('.', '').length);
  if (w * (1 + (kazu - 1) * okuri + KH * KATA_) > yoko) w = yoko / (1 + (kazu - 1) * okuri + KH * KATA_);
  const H = w * KH, migi = m.x + m.w - (m.w - yoko) / 2 - H * KATA_ * .5, y0 = m.y + (m.h - H) / 2;
  const out = [], put = (na, x, on, keta) => out.push({ d: katachi(GASO[na].map(q => [x + q[0] * w + (KH / 2 - q[1]) * w * KATA_, y0 + q[1] * w]), on ? w * .022 : 0), on, keta, na });
  const mei = s.split(''); let x = migi - w, i = 0;
  for (let k = mei.length - 1; k >= 0; k--) {
    const c = mei[k];
    if (c === '.') { put('k', x + w * okuri * .5 + w * .02, true, k); continue; }
    if (c === '%') { for (const q of ['p1', 'p3', 'p2']) put(q, x, true, k); }
    else for (const q of 'abcdefg') { const on = (TENKA[c] || '').includes(q); if (on || ato) put(q, x, on, k); }
    x -= w * okuri; i++;
  }
  if (ato) { const hidari = m.x + (m.w - yoko) / 2 - w * .2; for (let k = -1; x > hidari && k > -12; k--, x -= w * okuri) for (const q of 'abcdefg') put(q, x, false, k); }
  out.w = w; out.h = H; out.x = migi - w; out.y = y0; out.okuri = w * okuri;
  return out;
}

// 縦長の窓では、数字を上から積む
function gasoTate(s, m) {
  const w = m.w * .56, H = w * KH, out = [], x = m.x + (m.w - w) / 2, tobi = H * 1.16; let i = 0;
  for (let y = m.y + w * .34; y + H < m.y + m.h; y += tobi, i++) for (const q of 'abcdefg') out.push({ d: katachi(GASO[q].map(p => [x + p[0] * w + (KH / 2 - p[1]) * w * KATA_, y + p[1] * w]), w * .022), on: (TENKA[s[i]] || '').includes(q), keta: i, na: q });
  out.w = w; out.h = H; return out;
}

// ── 言葉を窓に組む
// 「|」で区切った文節を、字がいちばん大きくなる行の数に割る
export function kumi(kotoba, m, { saidai = Infinity, tate = false, yohaku = .09 } = {}) {
  const B = String(kotoba).split('|').filter(Boolean), nagasa = s => [...s].reduce((a, c) => a + (/[ -~]/.test(c) ? .5 : 1), 0);
  const W = (tate ? m.h : m.w) - Math.min(m.w, m.h) * yohaku * 2, H = (tate ? m.w : m.h) - Math.min(m.w, m.h) * yohaku * 1.5;
  let yoi = null;
  const L = B.length;
  for (let bit = 0; bit < 1 << Math.max(0, L - 1); bit++) {
    const g = [B[0]]; for (let i = 1; i < L; i++) if (bit >> (i - 1) & 1) g.push(B[i]); else g[g.length - 1] += B[i];
    const mx = Math.max(...g.map(x => nagasa(x.replace(/[、。]$/, 'x')))), f = Math.min(W / mx, H / (g.length * 1.16 - .16), saidai);
    const sa = mx * g.length - g.reduce((a, x) => a + nagasa(x), 0);              // 行の長さがそろうほうを選ぶ
    if (!yoi || f > yoi.f * 1.02 || f > yoi.f * .98 && sa < yoi.sa) yoi = { f, gyou: g, sa };
  }
  return yoi;
}

// ── 絵を組み立てる
class E {
  constructor(w, h) { this.w = w; this.h = h; this.sou = []; this.kasane('do'); }
  kasane(na, o = {}) { this.k = { na, soto: [], op: [], ...o }; this.sou.push(this.k); return this; }         // 層をかさねる
  soto(d) { this.k.soto.push(d); return this; }                                                              // 外を太い線で囲む形
  nuri(d, c) { this.k.op.push({ d, c }); return this; }
  sen(d, c = SUMI, w = HOSO, dash) { const m = this.k.op[this.k.op.length - 1]; if (m && m.d === d && m.c && !m.s && !dash) { m.s = c; m.w = w; } else this.k.op.push({ d, s: c, w, dash }); return this; }   // すぐ前に塗った形と同じなら、1つにまとめる
  katamari(d, c, w = HOSO) { this.soto(d).nuri(d, c); if (w) this.sen(d, SUMI, w); return this; }             // 1枚ものの部品
  hako(p, r, dy, c, { men = c.men, kage = c.kage } = {}) {                                                   // 厚みのある箱
    const a = oshidashi(p, dy, r), t = katachi(p, r);
    return this.soto(a).soto(t).nuri(a, kage).nuri(t, men).sen(t, SUMI, HOSO);
  }
  tsuya(x, y, w, c, t = 5) { return this.sen(sen([x, y], [x + w * .66, y]) + sen([x + w * .8, y], [x + w, y]), c, t); }   // つや：長い線と、少し離れた短い線
  mado(x, y, w, h, shu = 'eki', { waku = 12, r = 14, tate = false } = {}) {                                   // 窓と、墨の枠
    const p = kaku(x - waku, y - waku, w + waku * 2, h + waku * 2, r + waku * .4);
    this.nuri(p, SUMI).sen(kaku(x - waku + 4.5, y - waku + 4.5, w + waku * 2 - 9, h + waku * 2 - 9, r), '#3C3C66', 2);
    this.nuri(kaku(x, y, w, h, Math.min(r * .5, 7)), MADO[shu].ji);
    this.madoBasho = { x, y, w, h, shu, tate }; return this;
  }
  taiyou(x, y, w, h) {                                                                                       // 光で動く板。4つのます
    this.nuri(kaku(x, y, w, h, 4), SUMI); const u = (w - 10) / 4;
    for (let i = 0; i < 4; i++) this.nuri(kaku(x + 5 + i * u + 1, y + 5, u - 2, h - 10, 1.5), '#3A2F55');
    let d = ''; for (let i = 0; i < 4; i++) d += sen([x + 5 + i * u + 4, y + h - 8], [x + 5 + i * u + u - 5, y + 8]); return this.sen(d, '#7D6BA8', 2);
  }
  kagi(L) {                                                                                                  // 鍵。色ごとにまとめて描く
    const g = (k, f) => { const M = new Map(); for (const q of L) if (!q.ik) M.set(q[k], (M.get(q[k]) || '') + f(q)); return M; };
    const zen = q => q.maru ? oshimaru(q) : kaku(q.x, q.y, q.w, q.h, q.r), ue = q => q.maru ? maru(q.x + q.w / 2, q.y + (q.h - q.a) / 2, q.w / 2, (q.h - q.a) / 2) : kaku(q.x, q.y, q.w, q.h - q.a, q.r);
    for (const [c, d] of g('k', q => q.a ? zen(q) : '')) if (d) this.nuri(d, c).sen(d, SUMI, HOSO);
    for (const [c, d] of g('c', ue)) this.nuri(d, c).sen(d, SUMI, HOSO);
    for (const [c, d] of g('mc', q => q.m ? ji(q.m, q.x + q.w / 2, q.y + (q.h - q.a) / 2, Math.min((q.h - q.a) * (q.ms || .5), q.w * .62)) : '')) if (d) this.sen(d, c, Math.max(2.2, Math.min(5.4, (L[0].h - L[0].a) * .088)));
    const ik = L.find(q => q.ik);
    if (ik) {
      this.ikoru = { x: ik.x, y: ik.y, w: ik.w, h: ik.h }; const hon = this.k;
      this.kasane('ikk').nuri(zen(ik), AIK).sen(zen(ik), SUMI, HOSO);
      this.kasane('ikm').nuri(ue(ik), AI).sen(ue(ik), SUMI, HOSO).nuri(ikoruSen(ik.x + ik.w / 2, ik.y + (ik.h - ik.a) / 2, Math.min(ik.w * .62, (ik.h - ik.a) * .98)), KAMI);
      this.k.a = ik.a; this.kasane('ue'); void hon;
    }
    return this;
  }
}
const oshimaru = q => { const rx = q.w / 2, ry = (q.h - q.a) / 2, cx = q.x + rx, cy = q.y + ry; return `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 0 1 ${n(cx + rx)} ${n(cy)}V${n(cy + q.a)}A${n(rx)} ${n(ry)} 0 0 1 ${n(cx - rx)} ${n(cy + q.a)}Z`; };
// 手前ほど広がる鍵の置き場所。(列, 段, 横にいくつ, 縦にいくつ) → 場所
function ban(ax0, ax1, ay, bx0, bx1, by, nx, ny, gx, gy) {
  const k = (bx1 - bx0) / (ax1 - ax0), v = []; for (let r = 0; r < ny; r++) v.push(1 + (k - 1) * (r + .5) / ny);
  const u = (by - ay - gy * (ny - 1)) / v.reduce((a, b) => a + b, 0), ys = []; let y = ay; for (const q of v) { ys.push([y, q * u]); y += q * u + gy; }
  return (c, r, cs = 1, rs = 1) => {
    const y0 = ys[r][0], e = ys[r + rs - 1], y1 = e[0] + e[1], t = ((y0 + y1) / 2 - ay) / (by - ay), xa = ax0 + (bx0 - ax0) * t, xb = ax1 + (bx1 - ax1) * t, w = (xb - xa - gx * (nx - 1)) / nx;
    return { x: xa + c * (w + gx), y: y0, w: w * cs + gx * (cs - 1), h: y1 - y0 };
  };
}
// 鍵の色の組
const KY = c => ({ kazu: { c: KAMI, k: KAMIK, mc: SUMI }, kigou: { c: c.tsuya, k: c.kage, mc: SUMI }, sumi: { c: '#2D2D52', k: '#0B0B1C', mc: KAMI }, lemon: { c: '#FFE04A', k: '#DDBB1E', mc: SUMI }, momo: { c: '#FF6FAE', k: '#CF3F86', mc: SUMI }, ik: { ik: true } });
// 並べ方を文字で書く：'789/C' のような段の並び。段は配列、鍵は [字, 横, 縦, 色]
function naraberu(b, dan, Y, { a = 7, r = 8, ms = .5, maru = false } = {}) {
  const o = []; dan.forEach((g, gy) => { let x = 0; for (const q of g) { const [m, cs = 1, rs = 1, iro] = Array.isArray(q) ? q : [q]; if (m === null) { x += cs; continue; } const z = iro || (m === '=' ? 'ik' : /^\d$|^\.$|^z$/.test(m) ? 'kazu' : m === 'C' ? 'lemon' : 'kigou'); o.push({ ...b(x, gy, cs, rs), a, r, ms, maru, m: m === '=' || m === '_' ? '' : m, ...Y[z] }); x += cs; } }); return o;
}

// ── 型。どれも、いまの仕事場で数字を出している窓
export const KATA = {
  // 窓の大きい卓上
  takujou(c) {
    const e = new E(440, 490), Y = KY(c);
    e.katamari(kaku(66, 460, 58, 20, 6), SUMI, 0).katamari(kaku(316, 460, 58, 20, 6), SUMI, 0);
    e.kasane('do').hako([[46, 226], [394, 226], [430, 434], [10, 434]], [10, 10, 36, 36], 28, c);
    e.nuri(katachi([[64, 252], [376, 252], [399, 418], [41, 418]], [12, 12, 20, 20]), '#2D2D52').sen(katachi([[64, 252], [376, 252], [399, 418], [41, 418]], [12, 12, 20, 20]));
    e.tsuya(40, 447, 120, c.tsuya, 5);
    e.kagi(naraberu(ban(76, 364, 262, 56, 384, 410, 5, 4, 8, 6), [['7', '8', '9', '/', 'C'], ['4', '5', '6', 'x', '%'], ['1', '2', '3', '-', ['+', 1, 2]], ['0', 'z', '.', '=']], Y, { a: 7, r: 8 }));
    e.kasane('atama').hako([[44, 12], [396, 12], [416, 222], [24, 222]], [54, 54, 24, 24], 20, c);
    e.mado(74, 52, 292, 136, 'eki', { waku: 13, r: 18 });
    e.sen('M45 156L52 74C54 48 66 30 94 26H186M202 26H226', c.tsuya, 5);
    e.nuri(kaku(318, 206, 44, 10, 5), SUMI).nuri(kaku(340, 203, 18, 15, 4), KAMI).sen(kaku(340, 203, 18, 15, 4), SUMI, 2.4);
    e.sen('M84 211H132M142 211H150', c.kage, 4);
    return e;
  },
  // 計算の紙が出る。o.naga 紙を上へ伸ばす長さ、o.haba 紙を広げる幅、o.muji 字を刷らない
  tape(c, suji, { naga = 0, haba = 0, muji = false } = {}) {
    const e = new E(484, 600), Y = KY(c), kn = Math.round((210 + haba) / 15), kx = 223 - kn * 7.5, kw = kn * 15, ky = 34 - naga;
    // 横のつまみ
    e.katamari(kaku(446, 306, 30, 82, 9), '#2D2D52'); let gi = ''; for (let i = 0; i < 7; i++) gi += sen([458, 316 + i * 10.4], [476, 316 + i * 10.4]); e.sen(gi, '#6F6FA3', 2.4);
    // 紙の巻き
    e.kasane('maki').katamari(kaku(kx - 26, 206, kw + 52, 80, 36), KAMIK); e.sen(maru(kx + 10, 246, 24) + maru(kx + 10, 246, 12) + maru(kx + 10, 246, 2.5), SUMI, 2.4);
    e.kasane('do').hako([[36, 262], [448, 262], [470, 512], [14, 512]], [30, 30, 38, 38], 38, c);
    e.nuri(kaku(kx - 14, 276, kw + 28, 18, 9), SUMI);
    // 紙。上はぎざぎざの切り口
    let d = `M${kx} 286V${ky}`; for (let i = 0; i < kn; i++) d += `L${n(kx + i * 15 + 7.5)} ${ky - 12}L${n(kx + (i + 1) * 15)} ${ky}`; d += 'V286Z';
    e.kasane('kami').katamari(d, KAMI).nuri(`M${kx + kw - 18} ${ky + 2}L${kx + kw - 7.5} ${ky - 10}L${kx + kw} ${ky}V284H${kx + kw - 18}Z`, KAMIK).sen(d);
    const G = muji ? [] : ['16', '23', '41', '51', '78', '85'];
    G.forEach((s, i) => { const y = 66 + i * 34; let q = ''; [...s].forEach((m, k) => { q += ji(m, 262 + k * 17 - (s.length - 1) * 17, y, 18); }); e.sen(q, SUMI, i === 2 ? 5.4 : 3); e.sen(ji(i === 5 ? 'x' : '+', 288, y, 12), '#9A93A8', 2.4); });
    if (!muji) e.sen(sen([138, 117.5], [196, 117.5]) + sen([138, 151.5], [196, 151.5]), '#C9C1B0', 2.4);
    e.kasane('ue').nuri(kaku(kx - 12, 284, kw + 24, 12, 6), c.kage).sen(sen([kx - 12, 285], [kx + kw + 12, 285]), SUMI, 3);
    e.mado(62, 318, 360, 62, 'kei', { waku: 12, r: 12 });
    if (haba < 60) e.tsuya(364, 280, 56, c.tsuya, 5);
    e.tsuya(44, 526, 150, c.tsuya, 5);
    e.kagi(naraberu(ban(50, 434, 404, 38, 446, 502, 8, 3, 8, 6), [[['>', 1, 1, 'sumi'], ['_', 1, 1, 'momo'], '7', '8', '9', '/', 'C', ['+', 1, 2]], [['_', 1, 1, 'sumi'], ['%', 1, 1, 'momo'], '4', '5', '6', 'x', '-'], [['_', 1, 1, 'sumi'], ['0'], '1', '2', '3', '.', ['=', 2]]], Y, { a: 7, r: 7 }));
    return e;
  },
  // 決済の端末。上から差したカードの点は、数字と同じ数
  ookagi(c, suji) {
    const e = new E(352, 470), Y = KY(c), K = c === IRO.sora ? IRO.momo : IRO.sora, kazu = Math.max(1, Math.min(16, parseInt(suji, 10) || 8));
    e.kasane('kado').katamari(kaku(84, 8, 184, 150, 13), K.men).nuri(kaku(84, 30, 184, 20, 0), SUMI).nuri(kaku(104, 66, 32, 24, 5), KAMI).sen(kaku(104, 66, 32, 24, 5), SUMI, 2.6).sen(sen([104, 78], [114, 78]) + sen([126, 78], [136, 78]) + sen([114, 66], [114, 90]) + sen([126, 66], [126, 90]), SUMI, 2);
    { let d = ''; for (let i = 0; i < kazu; i++) d += maru(152 + (i % 8) * 12 + (i % 8 > 3 ? 7 : 0), 74 + Math.floor(i / 8) * 11, 3.2); e.nuri(d, SUMI); }
    e.kasane('do').hako([[34, 104], [318, 104], [340, 418], [12, 418]], [34, 34, 48, 48], 34, c);
    e.nuri(kaku(74, 112, 204, 11, 5.5), SUMI); e.mado(62, 146, 228, 74, 'eki', { waku: 13, r: 13 }); e.sen('M44 196L51 138', c.tsuya, 5); e.tsuya(52, 435, 110, c.tsuya, 5);
    e.kagi(naraberu(ban(48, 304, 244, 38, 314, 408, 3, 4, 13, 7), [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', 'C', '=']], Y, { a: 9, r: 14, ms: .62 }));
    return e;
  },
  // 開いたノートパソコン。右の表は 10×10 のます。数字のぶんだけ塗る
  futaori(c, suji, { muji = false } = {}) {
    const e = new E(588, 392), Y = KY(c), men = c === IRO.sumi ? IRO.sora : c;
    e.kasane('oku').katamari(kaku(58, 8, 472, 262, 22), c.men).sen(sen([76, 24], [76, 120]), c.tsuya, 5).nuri(kaku(74, 22, 440, 236, 10), SUMI).sen(kaku(79, 27, 430, 226, 7), '#3C3C66', 2);
    e.mado(92, 42, muji ? 404 : 278, 198, 'eki', { waku: 4, r: 10 });
    if (!muji) { const v = Math.max(0, Math.min(100, parseInt(String(suji).replace(/[^0-9]/g, ''), 10) || 0)), P = 11.4, X = 386, Y0 = 44; e.nuri(kaku(X, Y0, 114, 194, 5), KAMI); let q = '', w = ''; for (let i = 0; i < 100; i++) { const x = X + i % 10 * P, y = Y0 + Math.floor(i / 10) * 19.4; if (i < v) q += kaku(x, y, P, 19.4, 0); } for (let i = 1; i < 10; i++) { w += sen([X + i * P, Y0 + 2], [X + i * P, Y0 + 192]) + sen([X + 2, Y0 + i * 19.4], [X + 112, Y0 + i * 19.4]); } if (q) e.nuri(q, '#FF6FAE'); e.sen(w, '#BDB4A2', 1.8).sen(kaku(X, Y0, 114, 194, 5), SUMI, 3); }
    e.kasane('do').katamari(kaku(116, 262, 356, 22, 5), SUMI, 0).hako([[56, 280], [532, 280], [574, 362], [14, 362]], [10, 10, 16, 16], 16, c);
    const H = (k, m, w = 1) => [m, w, 1, k], dan = [[...'7894'].map(m => m), []]; void dan; void H;
    e.kagi(naraberu(ban(76, 512, 288, 54, 534, 354, 14, 3, 5, 5), [[['_', 1, 1, 'sumi'], '_', '_', '_', '_', '_', '_', '_', '_', '7', '8', '9', '/', 'C'], [['_', 2, 1, 'sumi'], '_', '_', '_', '_', '_', '_', '_', '4', '5', '6', 'x', '-'], [['_', 1, 1, 'sumi'], '_', ['_', 5], '_', ['_', 1, 1, 'sumi'], '1', '2', '3', ['=', 2]]], Y, { a: 4, r: 5, ms: .6 }).map(k => k.c === c.tsuya && !k.m ? { ...k, c: KAMI, k: KAMIK } : k)); void men;
    return e;
  },
  // いまのレジ。上はお客さんの側の表示、まん中は触る画面（品の鍵は27）、右からレシート
  reji(c, suji) {
    const e = new E(446, 624), Y = KY(c);
    // レシート
    let d = 'M344 420V246'; for (let i = 0; i < 6; i++) d += `L${344 + i * 14 + 7} ${234}L${344 + (i + 1) * 14} 246`; d += 'V420Z';
    e.kasane('fuda').katamari(d, KAMI).nuri('M418 248L421 239L428 246V420H418Z', KAMIK).sen(d); { const f = String(suji || '27').replace(/[^0-9]/g, '').slice(-3) || '27'; let q = ''; [...f].forEach((m, k) => { q += ji(m, 381 + (k - (f.length - 1) / 2) * 17, 274, 20); }); e.sen(q, SUMI, 4.4).sen(sen([357, 298], [405, 298]) + sen([357, 311], [396, 311]) + sen([357, 324], [405, 324]) + sen([357, 337], [388, 337]), '#BDB4A2', 3); }
    e.kasane('insatsu').hako([[330, 372], [436, 372], [440, 476], [326, 476]], 13, 14, IRO.sumi); e.nuri(kaku(340, 381, 88, 11, 5.5), SUMI).sen(sen([346, 412], [346, 446]), '#6F6FA3', 4).nuri(maru(420, 424, 5), '#5DF3D7');
    // 首と、お客さんの側の表示
    e.kasane('do').katamari(katachi([[166, 214], [212, 214], [220, 322], [158, 322]], 4), '#2D2D52').sen(sen([178, 236], [175, 300]), '#6F6FA3', 4);
    e.kasane('atama').hako([[36, 22], [342, 22], [342, 206], [36, 206]], [34, 34, 28, 28], 18, c);
    e.mado(70, 58, 238, 112, 'kei', { waku: 15, r: 15 }); e.sen('M48 150V66C48 46 60 34 82 34H150M168 34H186', c.tsuya, 5); e.sen('M92 196H150M160 196H170', c.kage, 4);
    // 触る画面
    e.kasane('men').hako([[34, 306], [318, 306], [338, 468], [14, 468]], [18, 18, 22, 22], 15, IRO.sumi);
    e.nuri(katachi([[50, 319], [302, 319], [318, 456], [34, 456]], 8), '#0F1728');
    const b = ban(58, 294, 327, 44, 308, 449, 9, 4, 5, 6), I = [KAMI, c.tsuya, '#FFE04A'], P = [[], [], []]; for (let r = 0; r < 3; r++) for (let q = 0; q < 9; q++) { const k = b(q, r); P[(q < 3 ? 0 : q < 6 ? 1 : 2)].push(kaku(k.x, k.y, k.w, k.h, 4)); } P.forEach((x, i) => e.nuri(x.join(''), I[i]));
    { const k = b(5, 3, 4), z = b(0, 3, 5); e.nuri(kaku(z.x, z.y + 3, z.w, z.h - 6, 5), '#22354A').sen(sen([z.x + 14, z.y + z.h / 2], [z.x + z.w * .6, z.y + z.h / 2]), '#5DF3D7', 4); e.kagi([{ ...k, a: 5, r: 7, ...Y.ik }]); }
    // 引き出し
    e.kasane('hiki').hako([[20, 494], [376, 494], [390, 578], [6, 578]], 13, 24, c); e.sen(kaku(42, 508, 314, 54, 8), c.kage, 3.4);
    e.nuri(kaku(128, 522, 126, 24, 12), SUMI).sen(sen([144, 530], [206, 530]), '#6F6FA3', 4); e.nuri(maru(312, 535, 10), SUMI).sen(sen([312, 531], [312, 539]), KAMIK, 3); e.tsuya(36, 591, 130, c.tsuya, 5);
    return e;
  },
  // 改札。言うあいだ、扉が左右へ開く。光る矢印は、数字と同じ数（多くて5つ）
  kaisatsu(c, suji) {
    const e = new E(616, 350), Y = KY(c), T = c === IRO.momo ? IRO.lemon : IRO.momo, kz = String(suji ?? '3').replace(/[^0-9]/g, ''), kazu = +kz >= 1 && +kz <= 5 ? +kz : 3;
    e.katamari(kaku(10, 312, 596, 26, 7), SUMI, 0);
    e.kasane('tobirah').katamari(katachi([[84, 128], [153, 142], [161, 152], [161, 244], [153, 254], [84, 268]], 9), T.men).sen(sen([112, 151], [138, 157]), T.tsuya, 5).sen(sen([147, 168], [147, 228]), T.kage, 4);
    e.kasane('tobiram').katamari(katachi([[248, 128], [179, 142], [171, 152], [171, 244], [179, 254], [248, 268]], 9), T.men).sen(sen([194, 158], [220, 152]), T.tsuya, 5).sen(sen([185, 168], [185, 228]), T.kage, 4);
    // 左の細い1本
    e.kasane('hidari').hako([[18, 60], [100, 60], [104, 290], [14, 290]], [30, 30, 12, 12], 28, c); e.nuri(kaku(32, 78, 54, 54, 17), SUMI).sen(maru(59, 105, 15), '#5DF3D7', 6.5); e.sen(sen([31, 158], [29, 262]), c.tsuya, 5);
    // 右の太い1本。上の斜めの面の、光る輪が、かざす所
    e.kasane('do').katamari(katachi([[262, 14], [578, 14], [600, 104], [238, 104]], [26, 26, 8, 8]), '#2D2D52');
    e.nuri(katachi([[280, 27], [430, 27], [434, 92], [264, 92]], 12), T.men).sen(katachi([[280, 27], [430, 27], [434, 92], [264, 92]], 12)).nuri(maru(350, 60, 58, 25), SUMI).sen(maru(350, 60, 46, 17), '#5DF3D7', 6);
    e.nuri(kaku(458, 38, 104, 14, 7), SUMI).sen(kaku(458, 38, 104, 14, 7), '#6F6FA3', 2.4).sen(sen([462, 74], [534, 74]), '#6F6FA3', 4);
    e.hako([[234, 104], [604, 104], [608, 290], [230, 290]], [6, 6, 14, 14], 28, c);
    e.mado(262, 130, 256, 102, 'eki', { waku: 12, r: 12 }); e.tsuya(256, 304, 130, c.tsuya, 5);
    e.nuri(kaku(250, 252, 280, 28, 8), '#0F1728'); { let q = ''; for (let i = 0; i < kazu; i++) q += sen([268 + i * 26, 259], [276 + i * 26, 266], [268 + i * 26, 273]); e.sen(q, '#5DF3D7', 5.5).sen(sen([276 + kazu * 26, 266], [514, 266]), '#22354A', 5); }
    e.kagi([{ x: 541, y: 128, w: 53, h: 60, a: 8, r: 12, m: '', ...Y.ik }]); e.sen(sen([546, 214], [592, 214]) + sen([546, 230], [592, 230]) + sen([546, 246], [576, 246]), c.kage, 4);
    return e;
  },
  // 腕につける画面。ふちの目盛りは60本
  tokei(c) {
    const e = new E(236, 640), Y = KY(c);
    e.katamari(katachi([[76, 14], [160, 14], [184, 216], [52, 216]], [30, 30, 6, 6]), c.men).sen(sen([88, 40], [76, 176]), c.tsuya, 5).sen(sen([102, 34], [134, 34]), c.kage, 5);
    e.kasane('shita').katamari(katachi([[52, 418], [184, 418], [164, 580], [118, 626], [72, 580]], [6, 6, 26, 40, 26]), c.men).sen(sen([76, 452], [90, 566]), c.tsuya, 5); let a = ''; for (let i = 0; i < 4; i++) a += maru(118, 484 + i * 28, 7); e.nuri(a, SUMI);
    e.kasane('botan').katamari(kaku(210, 262, 20, 48, 9), '#2D2D52').sen(sen([223, 272], [223, 300]), '#6F6FA3', 3).katamari(kaku(208, 344, 13, 54, 6), c.kage);
    e.kasane('do').hako([[14, 188], [214, 188], [214, 434], [14, 434]], 58, 14, c); e.nuri(kaku(25, 199, 178, 224, 48), '#0F1728').sen(kaku(25, 199, 178, 224, 48));
    { // 角の丸い四角の上に、60本を等しい間で並べる
      const X = 32, Y0 = 206, W = 164, H = 210, R = 42, A = W - 2 * R, B = H - 2 * R, Q = Math.PI * R / 2, L = 2 * (A + B) + 4 * Q; let t = '', o = '';
      for (let i = 0; i < 60; i++) { let s = (i / 60 * L + A / 2) % L, x, y, n; const U = [[A, k => [X + R + k, Y0, 0, 1]], [Q, k => { const r = k / R; return [X + W - R + Math.sin(r) * R, Y0 + R - Math.cos(r) * R, -Math.sin(r), Math.cos(r)]; }], [B, k => [X + W, Y0 + R + k, -1, 0]], [Q, k => { const r = k / R; return [X + W - R + Math.cos(r) * R, Y0 + H - R + Math.sin(r) * R, -Math.cos(r), -Math.sin(r)]; }], [A, k => [X + W - R - k, Y0 + H, 0, -1]], [Q, k => { const r = k / R; return [X + R - Math.sin(r) * R, Y0 + H - R + Math.cos(r) * R, Math.sin(r), -Math.cos(r)]; }], [B, k => [X, Y0 + H - R - k, 1, 0]], [Q, k => { const r = k / R; return [X + R - Math.cos(r) * R, Y0 + R - Math.sin(r) * R, Math.cos(r), Math.sin(r)]; }]]; for (const [l, f] of U) { if (s <= l) { [x, y, n] = [f(s)[0], f(s)[1], [f(s)[2], f(s)[3]]]; break; } s -= l; } if (!n) continue; const z = i % 5 ? 5 : 9, q = sen([x, y], [x + n[0] * z, y + n[1] * z]); if (i % 5) t += q; else o += q; }
      e.sen(t, '#4A5A72', 2).sen(o, '#5DF3D7', 3); }
    e.mado(48, 226, 132, 94, 'kei', { waku: 0, r: 8 });
    e.kagi(naraberu(ban(52, 176, 330, 52, 176, 404, 3, 3, 8, 6), [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '=']], Y, { a: 0, r: 9, ms: .66 }).map(k => k.ik ? { ...k, a: 4 } : k));
    return e;
  },
  // カードの形の小型。本人を確かめる番号が出る
  meishi(c) {
    const e = new E(384, 262), Y = KY(c);
    e.hako([[12, 14], [372, 14], [372, 228], [12, 228]], 22, 14, c); e.sen(kaku(21, 23, 342, 196, 15), c.kage, 2.6);
    e.mado(48, 48, 208, 52, 'eki', { waku: 11, r: 10 });
    { const q = kaku(286, 38, 62, 48, 9); e.nuri(q, '#FFE04A').sen(q).sen(sen([286, 54], [304, 54]) + sen([286, 70], [304, 70]) + sen([330, 54], [348, 54]) + sen([330, 70], [348, 70]) + kaku(304, 38, 26, 48, 7), SUMI, 2.6); } e.sen('M288 102H346', c.kage, 3.6);
    e.kagi(naraberu(ban(36, 350, 126, 36, 350, 211, 6, 2, 10, 9), [['1', '2', '3', '4', '5', 'C'], ['6', '7', '8', '9', '0', '=']], Y, { a: 5, r: 11, ms: .52 }));
    return e;
  },
  // 台に立てたスマホ。まるい鍵は9つ
  sumaho(c) {
    const e = new E(300, 620), Y = KY(c);
    e.hako([[70, 556], [230, 556], [256, 596], [44, 596]], [8, 8, 12, 12], 14, IRO.sumi);
    e.kasane('botan').katamari(kaku(272, 168, 14, 66, 6), c.kage).katamari(kaku(14, 138, 14, 40, 6), c.kage).katamari(kaku(14, 190, 14, 40, 6), c.kage);
    e.kasane('do').hako([[22, 10], [278, 10], [278, 566], [22, 566]], 46, 9, c); e.nuri(kaku(34, 22, 232, 532, 36), '#0F1728').sen(kaku(34, 22, 232, 532, 36)); e.sen('M29 300V56C29 34 42 19 62 17', c.tsuya, 4);
    e.nuri(kaku(116, 32, 68, 17, 8.5), SUMI).sen(sen([56, 44], [84, 44]), '#5DF3D7', 4).sen(kaku(222, 38, 24, 12, 3), '#4A5A72', 2.6).nuri(kaku(225, 41, 13, 6, 1), '#5DF3D7');
    e.mado(50, 72, 200, 156, 'kei', { waku: 0, r: 10 });
    e.sen(sen([56, 246], [244, 246]), '#22354A', 3);
    const K = []; [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3']].forEach((g, r) => g.forEach((m, q) => K.push({ x: 56 + q * 66, y: 264 + r * 66, w: 56, h: 58, a: 5, maru: true, r: 0, ms: .5, m, ...Y.kazu })));
    K.push({ x: 56, y: 470, w: 188, h: 58, a: 8, r: 17, m: '', ...Y.ik }); e.kagi(K); e.nuri(kaku(112, 538, 76, 6, 3), '#4A5A72');
    return e;
  },
  // 値札の液晶。黒い縦じまは20本
  nefuda(c, suji) {
    const e = new E(500, 430), Y = KY(c), kazu = parseInt(suji, 10) >= 6 && parseInt(suji, 10) <= 24 ? +suji : 20;
    e.katamari(katachi([[120, 392], [380, 392], [404, 418], [96, 418]], 8), SUMI, 0).kasane('ashi').katamari(kaku(236, 236, 28, 166, 5), '#2D2D52').sen(sen([244, 250], [244, 384]), '#6F6FA3', 4);
    e.kasane('do').hako([[12, 12], [488, 12], [488, 238], [12, 238]], 24, 16, c); e.nuri(kaku(28, 28, 444, 194, 14), KAMI).sen(kaku(28, 28, 444, 194, 14));
    e.mado(52, 50, 288, 122, 'eki', { waku: 10, r: 10 }); e.sen(sen([54, 204], [186, 204]) + sen([204, 204], [250, 204]), '#BDB4A2', 6);
    { let q = ''; for (let i = 0; i < kazu; i++) { const w = [2.4, 4.4, 2.4, 6][(i * 7 + (i >> 2)) % 4]; q += kaku(366 + i * 88 / kazu, 44, Math.min(w, 88 / kazu * .72), 88, 0); } e.nuri(q, SUMI); }
    e.kagi([{ x: 366, y: 150, w: 88, h: 56, a: 8, r: 11, m: '', ...Y.ik }]); e.sen('M20 200V44C20 30 28 22 42 20', c.tsuya, 5);
    return e;
  },
  // 話しかける、丸いスピーカー。光の輪も、電気のひもも、1本
  maru(c) {
    const e = new E(330, 338), Y = KY(c), cx = 154, cy = 164, R = 150;
    const H = `M${cx + 40} 315H270C300 315 314 299 305 280C298 264 304 254 322 252`; e.sen(H, SUMI, 19).sen(H, '#2D2D52', 8);
    e.kasane('do').katamari(katachi([[cx - 74, 296], [cx + 74, 296], [cx + 64, 326], [cx - 64, 326]], [4, 4, 10, 10]), SUMI, 0);
    const D = `M${n(cx - 72)} ${n(cy + 131.6)}A${R} ${R} 0 1 1 ${n(cx + 72)} ${n(cy + 131.6)}Q${cx} ${n(cy + 146)} ${n(cx - 72)} ${n(cy + 131.6)}Z`;
    e.soto(D).nuri(D, c.kage).nuri(maru(cx - 5, cy - 7, R - 9), c.men);
    { let q = ''; for (let r = 0; r < 27; r++) for (let k = -13; k <= 13; k++) { const x = cx - 5 + (k + (r % 2) * .5) * 12, y = 30 + r * 10.4, a = Math.hypot(x - cx + 5, y - cy + 7); if (a > R - 20 || Math.hypot((x - cx) / 80, (y - 60) / 28) < 1 || y > 104 && y < 212 && Math.abs(x - cx) < 104 || Math.hypot(x - cx, y - 250) < 42) continue; q += maru(x, y, 1.9); } e.nuri(q, c.kage); }
    e.sen(D, SUMI, HOSO);
    e.nuri(maru(cx, 60, 70, 20), SUMI).sen(maru(cx, 60, 58, 13), '#5DF3D7', 5);
    e.mado(cx - 84, 124, 168, 70, 'eki', { waku: 13, r: 20 }); e.sen(`M${cx - 133} 158C${cx - 132} 124 ${cx - 118} 94 ${cx - 96} 70M${cx - 86} 60L${cx - 82} 57`, c.tsuya === '#FFFFFF' ? c.kage : c.tsuya, 5);
    e.kagi([{ x: cx - 32, y: 216, w: 64, h: 68, a: 9, maru: true, r: 0, m: '', ...Y.ik }]);
    return e;
  },
  // 画面に書くペン。にぎる所のみぞは、数字と同じ数（多くて12本）
  pen(c, suji) {
    const e = new E(212, 780), Y = KY(c), mizo = Math.max(4, Math.min(12, parseInt(suji, 10) || 10));
    e.kasane('nokku').katamari(kaku(58, 12, 78, 92, 26), c.tsuya === '#FFFFFF' ? '#FF6FAE' : '#FF6FAE').sen(sen([76, 32], [76, 58]), '#FFC9E0', 6);
    e.kasane('oku').katamari(katachi([[36, 640], [158, 640], [110, 758, 10], [84, 758, 10]], 8), KAMI).sen(sen([54, 668], [140, 668]), KAMIK, 3.4).nuri(katachi([[82, 734], [112, 734], [104, 762, 7], [90, 762, 7]], 3), SUMI);
    e.kasane('do').katamari(katachi([[28, 82], [166, 82], [166, 648], [28, 648]], [20, 20, 12, 12]), c.men).nuri(kaku(149, 94, 13, 542, 6), c.kage); e.nuri(kaku(28, 84, 138, 24, 10), KAMI).sen(kaku(28, 84, 138, 24, 10));
    e.mado(46, 130, 98, 292, 'eki', { waku: 9, r: 13, tate: true });
    e.kasane('kurippu').katamari(katachi([[160, 114], [196, 114], [196, 372], [179, 392], [162, 368]], 9), KAMI).sen(sen([175, 134], [175, 338]), KAMIK, 5);
    { let q = ''; for (let i = 0; i < mizo; i++) { const y = 536 + i * 92 / (mizo - 1 || 1); q += sen([46, y], [138, y]); } e.kasane('ue').sen(q, c === IRO.sumi ? '#6F6FA3' : c.kage, 4); }
    e.kagi([{ x: 50, y: 448, w: 90, h: 62, a: 8, r: 16, m: '', ...Y.ik }]);
    return e;
  },
};
export const KATA_NA = Object.keys(KATA);
const BETSUMEI = { soroban: 'kaisatsu', temawashi: 'sumaho', yokonaga: 'nefuda' };          // 前の名で呼ばれても、いまの絵を返す

// 1台を組む。kata 型、iro 色
export function dentaku({ kata = 'takujou', iro = 'momo', suji, betsu } = {}) {
  kata = BETSUMEI[kata] || kata; const e = KATA[kata](IRO[iro] || iro, suji, betsu);
  return { kata, iro, w: e.w, h: e.h, sou: e.sou.filter(s => s.soto.length || s.op.length), mado: e.madoBasho, ikoru: e.ikoru };
}

// 12の型のほかに、1枚だけの絵を描く。f(e, 色, 部品) の中で e に足していく
export function jiyuu(w, h, iro, f) {
  const c = IRO[iro] || iro, e = new E(w, h); f(e, c, { katachi, kaku, maru, sen, ban, naraberu, KY: KY(c), ji });
  return { kata: 'jiyuu', iro, w, h, sou: e.sou.filter(s => s.soto.length || s.op.length), mado: e.madoBasho, ikoru: e.ikoru };
}

// ── SVG の文字列にする
const at = (k, v) => v === undefined || v === '' ? '' : ` ${k}="${v}"`;
export function souSVG(s, k = 1) {
  const soto = s.soto.join('');
  return `${soto ? `<path d="${soto}" fill="${SUMI}" stroke="${SUMI}" stroke-width="${n(FUTO * 2 * k)}"/>` : ''}${s.op.map(o => `<path d="${o.d}" fill="${o.c || 'none'}"${o.s ? ` stroke="${o.s}" stroke-width="${n(o.w * k)}"${o.dash ? ` stroke-dasharray="${o.dash.join(' ')}"` : ''}` : ''}/>`).join('')}`;
}
// 窓の中：消えた画素の跡、画素の落とす影、点いた画素（1本ずつ。--i は消える順番）
export function madoSVG(m, suji) {
  const c = MADO[m.shu], G = gaso(suji, m, { tate: m.tate }), on = G.filter(g => g.on).sort((a, b) => a.keta - b.keta), id = 0; void id;
  return `<g class="den-kazu"><path class="den-kie" d="${G.filter(g => !g.on).map(g => g.d).join('')}" fill="${c.kie}"/>${c.kage ? `<path class="den-kage" d="${on.map(g => g.d).join('')}" fill="${c.kage}" transform="translate(${n(G.w * .05)} ${n(G.w * .06)})"/>` : ''}${on.map((g, i) => `<path class="den-g" style="--i:${i}" d="${g.d}" fill="${c.ten}"/>`).join('')}</g>`;
}
export function svg(d, { suji = '', cls = '', sen: k = 1, title = '' } = {}) {
  const S = d.sou.map(s => s.na === 'ikm' ? `<g class="den-ikm">${souSVG(s, k)}</g>` : /^(den-|fuda$|kado$|nokku$|tobira[hm]$)/.test(s.na) ? `<g class="${s.na.replace(/^(?!den-)/, 'den-')}">${souSVG(s, k)}</g>` : souSVG(s, k)).join('');
  return `<svg class="den-e${cls ? ' ' + cls : ''}" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}"${title ? ` role="img" aria-label="${title}"` : ' aria-hidden="true"'} focusable="false" stroke-linejoin="round" stroke-linecap="round">${S}${suji !== '' ? madoSVG(d.mado, suji) : ''}</svg>`;
}

// ── 窓に言葉まで入った、ひとかたまりの HTML
// suji 数字、kotoba 言葉（文節を | で区切る）、yomi 読み上げ用の数字（無ければ suji）、oshi=false で = のボタンを置かない
export function denHTML({ kata, iro, suji = '', kotoba = '', yomi, oshi = true, cls = '', sen: k = 1, at: zokusei = '', betsu, e }) {
  const d = e || dentaku({ kata, iro, suji, betsu }), m = d.mado, q = kumi(kotoba, m, { tate: m.tate }), pc = (v, z) => n(v / z * 100) + '%';
  const oki = (r) => `left:${pc(r.x, d.w)};top:${pc(r.y, d.h)};width:${pc(r.w, d.w)};height:${pc(r.h, d.h)}`;
  // 押す所は、鍵のまん中から広げて、小さい絵でも 44px を下回らない
  const oshidokoro = r => `left:${pc(r.x + r.w / 2, d.w)};top:${pc(r.y + r.h / 2, d.h)};width:max(${pc(r.w, d.w)},44px);height:max(${pc(r.h, d.h)},44px);transform:translate(-50%,-50%)`;
  return `<div class="den den-${d.kata} den-${m.shu}${m.tate ? ' den-tate' : ''}${cls ? ' ' + cls : ''}" data-den data-suji="${suji}" style="--w:${d.w};--h:${d.h}"${zokusei}>${svg(d, { suji, sen: k })}` +
    `<p class="den-k" style="${oki(m)};--f:${n(q.f / d.w * 1000) / 10}cqw"><span class="vh">${yomi ?? suji}　</span>${q.gyou.map((g, i) => `<span class="den-gyou${/[、。]$/.test(g) ? ' is-ten' : ''}" style="--i:${i}">${g}</span>`).join('')}</p>` +
    (oshi && d.ikoru ? `<button type="button" class="den-i" style="${oshidokoro(d.ikoru)}" aria-label="もう一度、${yomi ?? suji}"></button>` : '') + `</div>`;
}
