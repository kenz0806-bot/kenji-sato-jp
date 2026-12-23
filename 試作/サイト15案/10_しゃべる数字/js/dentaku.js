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
  fuji: { men: '#B59CFF', kage: '#8367D8', tsuya: '#E4DBFF' },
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

// ── 形 ───────────────────────────────────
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
  let l = 0, m = 0; const L = p.length;
  p.forEach((q, i) => { if (q[0] < p[l][0] || q[0] === p[l][0] && q[1] > p[l][1]) l = i; if (q[0] > p[m][0] || q[0] === p[m][0] && q[1] > p[m][1]) m = i; });
  const R = i => p[i][2] ?? (Array.isArray(r) ? r[i] : r), o = [];
  for (let i = l; ; i = (i + 1) % L) { if (i !== l && i !== m) o.push([p[i][0], p[i][1], R(i)]); else o.push([p[i][0], p[i][1], 0]); if (i === m) break; }
  for (let i = m; ; i = (i + 1) % L) { o.push([p[i][0], p[i][1] + dy, R(i)]); if (i === l) break; }
  return katachi(o, 0);
}

// ── 鍵に刷る字（丸い端の線で描く。10×14 の箱） ─────────────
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

// ── 7本の画素 ─────────────────────────────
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

// ── 言葉を窓に組む ───────────────────────────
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

// ── 絵を組み立てる ───────────────────────────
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

// ── 12の型 ─────────────────────────────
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
  // 横に長い机上型
  yokonaga(c) {
    const e = new E(640, 268), Y = KY(c);
    e.katamari(kaku(70, 232, 60, 24, 6), SUMI, 0).katamari(kaku(510, 232, 60, 24, 6), SUMI, 0);
    e.kasane('do').hako([[32, 14], [608, 14], [628, 206], [12, 206]], 18, 30, c);
    for (const s of [0, 1]) { const f = x => s ? 640 - x : x, p = [[f(32), 14], [f(62), 14], [f(50), 206], [f(12), 206]]; if (s) p.reverse(); const q = katachi(p, 10); e.nuri(q, '#2D2D52').sen(q); }
    e.sen(sen([40, 34], [27, 168]), '#6F6FA3', 5);
    e.mado(94, 42, 262, 78, 'eki', { waku: 13, r: 13 });
    e.tsuya(84, 24, 120, c.tsuya, 4);
    [[84, 40], [188, 14]].forEach(([x, t]) => { e.nuri(kaku(x, 163, 82, 13, 6.5), SUMI).nuri(kaku(x + t, 153, 26, 34, 6), KAMI).sen(kaku(x + t, 153, 26, 34, 6)).sen(sen([x + t + 13, 160], [x + t + 13, 178])); e.sen(sen([x + 6, 146], [x + 6, 150]) + sen([x + 41, 146], [x + 41, 150]) + sen([x + 76, 146], [x + 76, 150]), SUMI, 2.6); });
    e.kagi(naraberu(ban(394, 566, 34, 386, 584, 194, 5, 4, 8, 7), [['7', '8', '9', '/', 'C'], ['4', '5', '6', 'x', '-'], ['1', '2', '3', ['+', 2]], ['0', 'z', '.', ['=', 2]]], Y, { a: 7, r: 7 }));
    e.kagi([{ x: 294, y: 146, w: 70, h: 48, a: 9, r: 9, m: '%', ms: .62, ...Y.momo }]);
    return e;
  },
  // 大きな鍵。窓は、うしろから立ち上がる
  ookagi(c) {
    const e = new E(352, 470), Y = KY(c);
    e.katamari(kaku(88, 110, 26, 66, 5), '#2D2D52').katamari(kaku(238, 110, 26, 66, 5), '#2D2D52');
    e.kasane('atama').hako([[34, 14], [318, 14], [328, 122], [24, 122]], 26, 16, c);
    e.mado(64, 38, 224, 62, 'eki', { waku: 13, r: 13 }); e.tsuya(60, 22, 100, c.tsuya, 3.6);
    e.kasane('do').hako([[32, 160], [320, 160], [340, 414], [12, 414]], [26, 26, 48, 48], 36, c);
    e.taiyou(196, 174, 108, 26); e.sen('M50 180H112M50 192H88', c.kage, 4); e.tsuya(52, 431, 110, c.tsuya, 5);
    e.kagi(naraberu(ban(46, 306, 212, 36, 316, 404, 3, 4, 13, 8), [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', 'C', '=']], Y, { a: 10, r: 15, ms: .62 }));
    return e;
  },
  // 手帳のように開く
  futaori(c, suji, { muji = false } = {}) {
    const e = new E(588, 392), Y = KY(c);
    e.sen('M284 336C276 356 292 362 282 384M296 336C304 354 292 366 302 380', SUMI, 11).sen('M284 336C276 356 292 362 282 384M296 336C304 354 292 366 302 380', '#FF6FAE', 4.5);
    e.kasane('oku').katamari(kaku(548, 158, 34, 56, 10), c.men).sen(maru(566, 186, 7), SUMI, 3);
    e.kasane('do').hako([[14, 22], [270, 42], [312, 42], [562, 22], [562, 318], [312, 340], [270, 340], [14, 318]], [26, 8, 8, 26, 26, 8, 8, 26], 16, c);
    e.sen(katachi([[23, 33], [262, 51], [262, 330], [23, 309]], 18) + katachi([[320, 51], [553, 33], [553, 309], [320, 330]], 18), c.tsuya, 2.4, [9, 6]);
    e.nuri(katachi([[33, 45], [256, 61], [256, 318], [33, 298]], 13), KAMI).sen(katachi([[33, 45], [256, 61], [256, 318], [33, 298]], 13)).nuri(katachi([[326, 61], [543, 45], [543, 298], [326, 318]], 13), '#2D2D52').sen(katachi([[326, 61], [543, 45], [543, 298], [326, 318]], 13));
    [92, 176, 260].forEach(y => { e.nuri(kaku(278, y, 26, 38, 13), KAMI).sen(kaku(278, y, 26, 38, 13)).sen(sen([286, y + 11], [286, y + 26]), KAMIK, 4); });
    if (muji) e.mado(62, 98, 166, 70, 'eki', { waku: 12, r: 12 }); else e.mado(62, 86, 166, 78, 'eki', { waku: 12, r: 12 });
    if (!muji) [[204, 1], [236, 1], [268, 0]].forEach(([y, v]) => { e.sen(kaku(52, y - 9, 18, 18, 3), SUMI, 2.8).sen(sen([84, y], [v ? 232 : 190, y]), '#BDB4A2', 3); if (v) e.sen(sen([55, y], [60, y + 6], [70, y - 9]), '#CF3F86', 3.6); });
    e.kagi(naraberu(ban(344, 526, 74, 344, 526, 288, 4, 5, 9, 8), [['C', '%', '_', '/'], ['7', '8', '9', 'x'], ['4', '5', '6', '-'], ['1', '2', '3', ['+', 1, 1]], ['0', '.', ['=', 2]]], Y, { a: 6, r: 7 }));
    return e;
  },
  // 札の立つレジ
  reji(c, suji) {
    const e = new E(446, 624), Y = KY(c);
    e.katamari(kaku(318, 400, 70, 24, 5), '#2D2D52').sen(sen([336, 407], [366, 407]), '#6F6FA3', 3.4);
    e.kasane('mawasu', { jiku: [384, 412] }).katamari(katachi([[375, 412], [393, 412], [409, 316], [393, 312]], 6), '#2D2D52').katamari(katachi([[378, 246], [416, 252], [408, 322], [372, 316]], 15), KAMI).sen(sen([384, 268], [408, 272]) + sen([381, 292], [404, 296]), KAMIK, 3.4);
    e.kasane('fuda').katamari(kaku(112, 10, 58, 70, 7), KAMI).katamari(kaku(222, 4, 58, 70, 7), KAMI); { const f = String(suji || '27').replace(/[^0-9]/g, '').padStart(2, '0').slice(-2); e.sen(ji(f[0], 141, 32, 22) + ji(f[1], 251, 26, 22), SUMI, 4); }
    e.kasane('do'); const D = 'M44 486C26 420 84 372 94 282H298C308 372 366 420 348 486Z';
    e.katamari(D, c.men).sen('M66 470C58 418 104 382 114 300M326 470C334 418 288 382 278 300', c.tsuya, 5); e.nuri(maru(384, 412, 21), SUMI).nuri(maru(384, 412, 9), KAMI).soto(maru(384, 412, 21));
    e.kasane('atama').hako((() => { const p = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (1 - i / 14); p.push([196 + Math.cos(t) * 130, 144 - Math.sin(t) * 88]); } return [...p, [326, 276], [66, 276]]; })(), [...Array(15).fill(12), 14, 14], 16, c);
    e.sen('M84 262V146C84 104 132 72 196 72C260 72 308 104 308 146V262', c.kage, 3.4); e.nuri(maru(196, 92, 30, 13), KAMI).sen(maru(196, 92, 30, 13)).sen(sen([180, 92], [212, 92]), SUMI, 3);
    e.mado(100, 134, 192, 92, 'kei', { waku: 14, r: 14 }); e.sen('M88 116C98 100 112 88 130 80', c.tsuya, 5);
    e.kasane('ue');
    const K = [], dan = [[4, 314, 34], [5, 354, 34], [6, 396, 35], [6, 440, 37]]; let i = 0; const M = ['7', '8', '9', 'C', '4', '5', '6', '-', '+', '1', '2', '3', 'x', '/', '%', '0', '.', '_', '_', '_', '='];
    let ashi = ''; dan.forEach(([k, y, r], g) => { for (let q = 0; q < k; q++) { const x = 196 + (q - (k - 1) / 2) * (r + 8); ashi += sen([x, y + 8], [x, y + 28]); const m = M[i++]; K.push({ x: x - r / 2, y: y - r / 2 + 2, w: r, h: r + 3, a: 5, maru: true, r: 0, ms: .5, m: m === '_' || m === '=' ? '' : m, ...(m === '=' ? Y.ik : /\d|\./.test(m) ? Y.kazu : m === 'C' ? Y.lemon : Y.kigou) }); } });
    e.sen(ashi, SUMI, 7).sen(ashi, '#6F6FA3', 2); e.sen('M94 338H298M80 380H312M62 424H330', c.kage, 3.4); e.kagi(K);
    e.kasane('hiki').hako([[18, 486], [374, 486], [388, 574], [4, 574]].map(q => [q[0] + 2, q[1]]), 13, 26, c); e.sen(kaku(40, 502, 316, 56, 8), c.kage, 3.4);
    e.nuri(kaku(128, 516, 120, 25, 12), SUMI).sen(sen([144, 524], [206, 524]), '#6F6FA3', 4); e.nuri(maru(306, 524, 8), SUMI).nuri(katachi([[302, 526], [310, 526], [314, 545], [298, 545]], 2), SUMI); e.tsuya(34, 590, 130, c.tsuya, 5);
    return e;
  },
  // そろばんと一体
  soroban(c, suji) {
    const e = new E(660, 260), Y = KY(c);
    e.kasane('do').hako([[20, 14], [640, 14], [650, 204], [10, 204]], 24, 32, c);
    e.mado(54, 46, 194, 66, 'eki', { waku: 12, r: 12 }); e.tsuya(46, 24, 110, c.tsuya, 3.6);
    e.kagi(naraberu(ban(42, 260, 134, 38, 264, 192, 7, 2, 7, 6), [['7', '8', '9', '4', '5', '6', 'C'], ['1', '2', '3', '0', '.', ['=', 2]]], Y, { a: 6, r: 6 }));
    // そろばん。9本の桁
    e.nuri(kaku(286, 32, 340, 160, 13), SUMI).sen(kaku(290.5, 36.5, 331, 151, 10), '#3C3C66', 2);
    let bo = ''; const X = i => 308 + i * 37; for (let i = 0; i < 9; i++) bo += sen([X(i), 40], [X(i), 184]); e.sen(bo, '#8E86A8', 4);
    e.nuri(kaku(291, 81, 330, 10, 0), KAMI).nuri(maru(X(2), 86, 2.4) + maru(X(5), 86, 2.4) + maru(X(8), 86, 2.4), SUMI);
    const tama = (x, y) => katachi([[x - 9, y], [x + 9, y], [x + 16, y + 9], [x + 9, y + 18], [x - 9, y + 18], [x - 16, y + 9]], 2.5); let fu = '', ag = '', su = '';
    const kz = String(suji ?? '3').replace(/[^0-9]/g, '').padStart(9, '0').slice(-9);
    for (let i = 0; i < 9; i++) { const g = +kz[i] >= 5, v = +kz[i] % 5, gy = g ? 62 : 41; if (g) ag += tama(X(i), gy); else fu += tama(X(i), gy); su += sen([X(i) - 15, gy + 9], [X(i) + 15, gy + 9]); for (let k = 0; k < 4; k++) { const y = k < v ? 93 + k * 18.5 : 185 - (4 - k) * 18.5; if (k < v) ag += tama(X(i), y); else fu += tama(X(i), y); su += sen([X(i) - 15, y + 9], [X(i) + 15, y + 9]); } }
    e.nuri(fu, KAMI).nuri(ag, '#FF6FAE').sen(su, KAMIK, 2.4).sen(fu + ag, SUMI, 2.4); e.tsuya(40, 219, 130, c.tsuya, 5);
    return e;
  },
  // 腕時計
  tokei(c) {
    const e = new E(236, 640), Y = KY(c);
    e.katamari(katachi([[74, 40], [162, 40], [174, 214], [62, 214]], 8), c.men).sen(sen([86, 72], [76, 200]) + sen([150, 72], [160, 200]), c.tsuya, 2.6, [9, 6]);
    e.kasane('bijou').katamari(kaku(56, 12, 124, 58, 14), '#2D2D52').nuri(kaku(76, 28, 84, 28, 5), c.kage).sen(kaku(76, 28, 84, 28, 5)).nuri(kaku(113, 20, 10, 46, 4), KAMI).sen(kaku(113, 20, 10, 46, 4), SUMI, 2.6);
    e.kasane('shita').katamari(katachi([[62, 420], [174, 420], [158, 588], [118, 626], [78, 588]], [4, 4, 22, 34, 22]), c.men).sen(sen([76, 438], [90, 582]) + sen([160, 438], [146, 582]), c.tsuya, 2.6, [9, 6]); let a = ''; for (let i = 0; i < 4; i++) a += maru(118, 480 + i * 30, 6.5); e.nuri(a, SUMI);
    e.kasane('botan').katamari(kaku(212, 254, 18, 36, 6), '#2D2D52').katamari(kaku(212, 366, 18, 36, 6), '#2D2D52').katamari(kaku(6, 254, 18, 36, 6), '#2D2D52').katamari(kaku(6, 366, 18, 36, 6), '#2D2D52');
    e.kasane('do').hako([[48, 196], [188, 196], [220, 228], [220, 414], [188, 446], [48, 446], [16, 414], [16, 228]], 12, 16, c);
    e.sen(katachi([[52, 206], [184, 206], [210, 232], [210, 410], [184, 436], [52, 436], [26, 410], [26, 232]], 10), c.kage, 3);
    e.mado(48, 234, 140, 76, 'eki', { waku: 12, r: 12 });
    e.kagi(naraberu(ban(40, 196, 334, 40, 196, 428, 4, 3, 8, 7), [['7', '8', '9', 'C'], ['4', '5', '6', '-'], ['1', '2', '3', '=']], Y, { a: 5, r: 6 }));
    return e;
  },
  // 名刺の大きさ
  meishi(c) {
    const e = new E(384, 262), Y = KY(c);
    e.hako([[12, 14], [372, 14], [372, 228], [12, 228]], 22, 14, c); e.sen(kaku(21, 23, 342, 196, 15), c.kage, 2.6);
    e.mado(48, 48, 208, 52, 'eki', { waku: 11, r: 10 }); e.taiyou(276, 37, 74, 36); e.sen('M278 90H318M278 102H302', c.kage, 3.6);
    const K = naraberu(ban(36, 350, 126, 36, 350, 210, 7, 3, 9, 8), [['7', '8', '9', '4', '5', '6', 'C'], ['1', '2', '3', '0', '.', '%', '/'], ['_', '_', '-', '+', 'x', ['=', 2]]], Y, { a: 0, r: 9, ms: .58 }); K.forEach(k => { if (k.ik) k.a = 4; }); e.kagi(K);
    return e;
  },
  // 手で回す
  temawashi(c, suji) {
    const e = new E(588, 466), Y = KY(c);
    e.kasane('mawasu', { jiku: [494, 286] }).katamari(katachi([[482, 286], [506, 286], [538, 168], [514, 160]], 7), '#2D2D52').katamari(katachi([[512, 74], [554, 84], [534, 174], [496, 164]], 17), KAMI).sen(sen([522, 102], [544, 107]) + sen([515, 132], [538, 138]), KAMIK, 3.6);
    e.kasane('dai').hako([[36, 392], [470, 392], [490, 428], [16, 428]], 12, 22, IRO.sumi);
    e.kasane('jikuuke').katamari(kaku(440, 252, 66, 68, 22), '#2D2D52').nuri(maru(494, 286, 25), SUMI).soto(maru(494, 286, 25)).nuri(maru(494, 286, 11), KAMI).sen(maru(494, 286, 11));
    e.kasane('do').katamari(katachi([[48, 158], [460, 158], [460, 402], [48, 402]], [40, 40, 62, 62]), c.men); e.sen('M84 168V388M424 168V388', c.kage, 3.6); e.sen('M66 200V330', c.tsuya, 6);
    e.nuri(kaku(102, 214, 304, 150, 18), SUMI).sen(kaku(107, 219, 294, 140, 14), '#3C3C66', 2);
    let mz = '', me = ''; const X = i => 128 + i * 31.5; for (let i = 0; i < 9; i++) { mz += sen([X(i), 236], [X(i), 344]); for (let k = 0; k < 10; k++) me += sen([X(i) - 11, 237 + k * 11.8], [X(i) - 8, 237 + k * 11.8]); } e.sen(mz, '#4A4A78', 5).sen(me, '#8E86A8', 2);
    const kz = String(suji ?? '9').replace(/[^0-9]/g, '').padStart(9, '0').slice(-9);
    for (let i = 0; i < 9; i++) { const v = +kz[i], y = 237 + v * 11.8, q = kaku(X(i) - 11, y - 9, 22, 18, 5); e.nuri(q, v ? '#FFE04A' : KAMI).sen(q, SUMI, 2.6).sen(sen([X(i) - 5, y], [X(i) + 5, y]), SUMI, 2.2); }
    e.kasane('okuri').katamari(kaku(4, 84, 40, 40, 11), '#2D2D52'); e.hako([[30, 40], [452, 40], [452, 160], [30, 160]], 20, 16, c); e.mado(62, 66, 304, 68, 'eki', { waku: 12, r: 13 }); e.tsuya(52, 48, 110, c.tsuya, 3.6);
    { const q = kaku(394, 91, 44, 18, 9) + kaku(407, 78, 18, 44, 9); e.nuri(maru(416, 100, 28), c.kage).nuri(maru(416, 100, 24), KAMI).sen(maru(416, 100, 24)).sen(sen([416, 84], [416, 116]) + sen([400, 100], [432, 100]), SUMI, 6.4).sen(sen([416, 84], [416, 116]) + sen([400, 100], [432, 100]), KAMIK, 2.2); void q; }
    e.kagi([{ x: 214, y: 374, w: 80, h: 42, a: 8, r: 9, ...Y.ik }]);
    return e;
  },
  // 丸い小型
  maru(c) {
    const e = new E(330, 404), Y = KY(c);
    const H = 'M164 58C150 14 206 2 236 24C270 50 240 82 270 104C288 118 306 110 312 96'; e.sen(H, SUMI, 20).sen(H, c.tsuya, 8).sen(H, c.kage, 2, [6, 9]);
    e.kasane('wa').katamari(kaku(146, 50, 38, 44, 12), '#2D2D52');
    e.kasane('do'); const D = `M20 226A145 145 0 0 1 310 226V254A145 145 0 0 1 20 254Z`; e.soto(D).nuri(D, c.kage).nuri(maru(165, 226, 145), c.men).sen(maru(165, 226, 145)).sen(maru(165, 226, 131), c.kage, 3);
    e.mado(88, 132, 154, 66, 'eki', { waku: 13, r: 18 }); e.sen('M40 236C39 210 45 190 55 172M62 160C64 157 66 154 68 152', c.tsuya, 6);
    const K = []; [[['7', '8', '9', 'C'], 242], [['4', '5', '6', '+'], 284], [['1', '=', '0'], 326]].forEach(([g, y]) => g.forEach((m, i) => { const r = 36; K.push({ x: 165 + (i - (g.length - 1) / 2) * 47 - r / 2, y: y - r / 2, w: r, h: r + 5, a: 6, maru: true, r: 0, ms: .5, m: m === '=' ? '' : m, ...(m === '=' ? Y.ik : /\d/.test(m) ? Y.kazu : m === 'C' ? Y.lemon : Y.kigou) }); })); e.kagi(K);
    return e;
  },
  // 筆記具の形
  pen(c) {
    const e = new E(212, 780), Y = KY(c);
    e.kasane('nokku').katamari(kaku(56, 10, 82, 92, 20), '#2D2D52').sen(sen([74, 28], [74, 54]), '#6F6FA3', 6);
    e.kasane('oku').katamari(katachi([[34, 622], [160, 622], [122, 706], [72, 706]], 6), KAMI).sen(sen([46, 648], [148, 648]) + sen([58, 676], [136, 676]), KAMIK, 3.4).katamari(katachi([[82, 706], [112, 706], [101, 764], [93, 764]], 4), SUMI, 0);
    e.kasane('do').katamari(kaku(28, 82, 138, 544, 18), c.men).nuri(kaku(150, 88, 13, 532, 6), c.kage); e.nuri(kaku(28, 82, 138, 24, 7), KAMI).sen(kaku(28, 82, 138, 24, 7));
    e.mado(47, 128, 94, 256, 'eki', { waku: 9, r: 13, tate: true });
    e.kasane('kurippu').katamari(katachi([[160, 112], [196, 112], [196, 344], [179, 364], [162, 340]], 9), KAMI).sen(sen([175, 132], [175, 310]), KAMIK, 5);
    e.kasane('ue').kagi(naraberu(ban(42, 142, 408, 42, 142, 606, 3, 5, 8, 8), [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', '.', 'C'], [['+'], ['=', 2]]], Y, { a: 6, r: 7, ms: .56 }));
    return e;
  },
};
export const KATA_NA = Object.keys(KATA);

// 1台を組む。kata 型、iro 色
export function dentaku({ kata = 'takujou', iro = 'momo', suji, betsu } = {}) {
  const e = KATA[kata](IRO[iro] || iro, suji, betsu);
  return { kata, iro, w: e.w, h: e.h, sou: e.sou.filter(s => s.soto.length || s.op.length), mado: e.madoBasho, ikoru: e.ikoru };
}

// 12の型のほかに、1枚だけの絵を描く。f(e, 色, 部品) の中で e に足していく
export function jiyuu(w, h, iro, f) {
  const c = IRO[iro] || iro, e = new E(w, h); f(e, c, { katachi, kaku, maru, sen, ban, naraberu, KY: KY(c), ji });
  return { kata: 'jiyuu', iro, w, h, sou: e.sou.filter(s => s.soto.length || s.op.length), mado: e.madoBasho, ikoru: e.ikoru };
}

// ── SVG の文字列にする ─────────────────────────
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
  const S = d.sou.map(s => s.na === 'ikm' ? `<g class="den-ikm">${souSVG(s, k)}</g>` : s.na === 'mawasu' ? `<g class="den-mawasu" style="transform-origin:${s.jiku[0]}px ${s.jiku[1]}px">${souSVG(s, k)}</g>` : /^(den-|fuda$|nokku$)/.test(s.na) ? `<g class="${s.na.replace(/^(?!den-)/, 'den-')}">${souSVG(s, k)}</g>` : souSVG(s, k)).join('');
  return `<svg class="den-e${cls ? ' ' + cls : ''}" viewBox="0 0 ${d.w} ${d.h}" width="${d.w}" height="${d.h}"${title ? ` role="img" aria-label="${title}"` : ' aria-hidden="true"'} focusable="false" stroke-linejoin="round" stroke-linecap="round">${S}${suji !== '' ? madoSVG(d.mado, suji) : ''}</svg>`;
}

// ── 窓に言葉まで入った、ひとかたまりの HTML ───────────────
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
