/* mune.js — 最初の画面の、52枚の壁。いつ、どこにあるか。
 * 両側に立つ2枚の板（26枚ずつ）が言葉をはさみ、触れる寸前で止まり、扉のようにひらいて、間取りになる。途中で、1枚も足さず、1枚も捨てない */
import { SE } from './kabe.js';
export const MAI = 52, T = { iri: .1, tsuku: .92, hanasu: 1.14, tatsu: 2.2, owari: 2.62 };
const PI = Math.PI, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
/** 緩急（css の cubic-bezier と同じ） */
export const kankyu = (a, b, c, d) => { const f = (p, q, s) => ((1 - 3 * q + 3 * p) * s + (3 * q - 6 * p)) * s * s + 3 * p * s; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, s = x; for (let i = 0; i < 18; i++) { const v = f(a, c, s); if (Math.abs(v - x) < 1e-4) break; if (v < x) lo = s; else hi = s; s = (lo + hi) / 2; } return f(b, d, s); }; };
const semaru = kankyu(.6, 0, .1, 1), hodoku = kankyu(.3, .03, .1, 1), maru = kankyu(.4, 0, .3, 1);

/** R：できあがりの壁の四角（画面の数。hidari 左の板から出るか、kado 右の端が縦の壁に当たるか、hashira 門の柱か）。u：1目盛り */
export function kumitate(R, u, w) {
  const L = [], naga = r => Math.max(r.x1 - r.x0, r.y1 - r.y0), hashira = s => R.find(r => r.hashira && r.hidari === s);
  for (const hidari of [true, false]) {
    const S = R.filter(r => r.hidari === hidari), zen = S.reduce((a, r) => a + naga(r), 0), N = S.map(r => Math.max(1, Math.round(naga(r) / zen * MAI / 2)));
    for (let d = N.reduce((a, b) => a + b) - MAI / 2; d; d -= Math.sign(d)) { let k = 0, m = -1e9; S.forEach((r, i) => { const v = (d > 0 ? -1 : 1) * naga(r) / N[i]; if ((d < 0 || N[i] > 1) && v > m) { m = v; k = i; } }); N[k] -= Math.sign(d); }
    const P = [], h = hashira(hidari);
    S.forEach((r, i) => { for (let k = 0; k < N[i]; k++) {
      const yoko = r.x1 - r.x0 > r.y1 - r.y0, n = N[i];                            // 蝶番になる端（hx, hy）と、そこからの向き
      if (yoko) { const a = r.x0 + (r.x1 - r.x0) * k / n, b = r.x0 + (r.x1 - r.x0) * (k + 1) / n; P.push({ hx: hidari ? b : a, hy: (r.y0 + r.y1) / 2, r: hidari ? PI : 0, l: b - a, t: (r.y1 - r.y0) / SE, kado: r.kado && k === n - 1, ya: (r.y0 + r.y1) / 2 }); }
      else { const a = r.y0 + (r.y1 - r.y0) * k / n, b = r.y0 + (r.y1 - r.y0) * (k + 1) / n; P.push({ hx: (r.x0 + r.x1) / 2, hy: a, r: PI / 2, l: (b - a) / SE, t: r.x1 - r.x0, ya: (a + b) / 2 }); }
    } });
    P.sort((a, b) => a.ya - b.ya || (hidari ? b.hx - a.hx : a.hx - b.hx));
    P.forEach((p, k) => { p.hidari = hidari; p.y0 = h.y0 + (h.y1 - h.y0) * k / P.length; p.l0 = (h.y1 - h.y0) / P.length / SE; p.x0 = (h.x0 + h.x1) / 2; p.t0 = h.x1 - h.x0; L.push(p); });
  }
  /** t 秒のときの52枚。xe：板の止まる所（言葉の真ん中からの、内側の面までの長さ） */
  const o = L.map(() => ({}));
  return {
    kazu: L.length, uchi: t => t,
    ita(t, x, xe) {                                                               // 左右の板の、内側の面。真ん中からの長さ
      const h = hashira(true), a = x - h.x1, k = semaru(clamp((t - T.iri) / (T.tsuku - T.iri))), osu = maru(clamp((t - T.tsuku) / (T.hanasu - T.tsuku))) * 3 * u; return a + (xe - a) * k - osu;
    },
    kabe(t, x, xe, yc) {
      const d = this.ita(t, x, xe), k = semaru(clamp((t - T.iri) / (T.tsuku - T.iri))), H0 = 48 * u, hb = H0 + 66 * u * k, tb = w + 8 * u * k;
      L.forEach((p, i) => {
        const s = p.hidari ? -1 : 1, okure = clamp(Math.abs(p.y0 + p.l0 / 2 - yc) / (u * 560)) * .16, b = hodoku(clamp((t - T.hanasu - okure) / (T.tatsu - T.hanasu - .16))), q = o[i];
        const bx = x + s * (d + tb / 2), hx = bx + (p.hx - bx) * b, hy = p.y0 + (p.hy - p.y0) * b, r = PI / 2 + (p.r - PI / 2) * b, l = p.l0 + (p.l - p.l0) * b;
        q.x = hx + Math.cos(r) * l / 2; q.y = hy + Math.sin(r) * l * SE / 2; q.r = r; q.l = l + 1.2; q.t = tb + (p.t - tb) * b; q.h = hb + (H0 - hb) * b; q.kado = p.kado ? clamp((b - .97) / .03) : 0;
      });
      return o;
    },
    hodoke: t => hodoku(clamp((t - T.hanasu) / (T.tatsu - T.hanasu - .16))),
  };
}
