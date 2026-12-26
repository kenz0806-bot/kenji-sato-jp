/* mune.js — 最初の画面の壁。いつ、どこにあるか。
 * 言葉の両わきに立つ2枚の板が左右へひらき、壁がまっすぐすべり出て、間取りになる。壁は傾けず、言葉の上を通さない */
import { SE } from './kabe.js';
export const T = { tatsu: .4, hanasu: .6, owari: 2.1 };
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
/** 緩急（css の cubic-bezier と同じ） */
export const kankyu = (a, b, c, d) => { const f = (p, q, s) => ((1 - 3 * q + 3 * p) * s + (3 * q - 6 * p)) * s * s + 3 * p * s; return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, s = x; for (let i = 0; i < 18; i++) { const v = f(a, c, s); if (Math.abs(v - x) < 1e-4) break; if (v < x) lo = s; else hi = s; s = (lo + hi) / 2; } return f(b, d, s); }; };
const suberu = kankyu(.3, .03, .1, 1), nobiru = kankyu(.4, 0, .2, 1);

/** R：できあがりの壁の四角（画面の数。hashira 門の柱か、kado 右の端が縦の壁に当たるか）。x, xe：板の立つ所（言葉の真ん中と、そこから内側の面まで）。ue：板の上の端 */
export function kumitate(R, { x, xe, ue, h }) {
  const s = r => r.x0 + r.x1 < x * 2 ? 0 : 1, ITA = [0, 1].map(i => R.find(r => !r.hashira && r.y1 - r.y0 > r.x1 - r.x0 && s(r) === i)), W = ITA[0].x1 - ITA[0].x0, y1 = ITA[0].y0 - 1;
  const A = [x - xe - W, x + xe], uwa = r => r.y0 < y1, ban = r => [...new Set(R.filter(q => !q.hashira && !ITA.includes(q) && uwa(q) === uwa(r)).map(q => Math.round(q.y0)))].sort((a, b) => a - b).indexOf(Math.round(r.y0));
  const L = R.map(r => ({ r, i: s(r), n: ban(r), o: {} }));
  /** t 秒のときの壁。画面に出ているものだけ */
  return t => {
    const a = t - T.hanasu, hiraki = suberu(clamp(a / .62)), ita = ITA.map((r, i) => mix(A[i], r.x0, hiraki)), D = [];
    for (const { r, i, n, o } of L) {
      let { x0, y0, x1, y1 } = r, k = 1;
      if (r === ITA[i]) { x0 = ita[i]; x1 = x0 + W; y0 = a < 0 ? mix(y1, ue, nobiru(clamp(t / T.tatsu))) : mix(ue, y0, hiraki); }                        // 言葉の両わきの板
      else if (r.hashira) { k = suberu(clamp((a - .34) / .9)); y1 = mix(y0, y1, k); }                                                                  // 門の柱：上から下へ
      else if (uwa(r)) { k = suberu(clamp((a - n * .07) / .76)); const c = A[i] + W / 2; x0 = mix(c, x0, k); x1 = mix(c, x1, k); }                       // 上の横の壁：板の所から、外へ
      else { k = suberu(clamp((a - .26 - n * .09) / .72)); if (i) { x1 = ita[1]; x0 = mix(x1, x0, k); } else { x0 = ita[0] + W; x1 = mix(x0, x1, k); } }  // 言葉のあいだの仕切り：板から、横へ
      if (x1 - x0 < .5 || y1 - y0 < .5) continue;
      o.x = (x0 + x1) / 2; o.y = (y0 + y1) / 2; o.r = 0; o.l = x1 - x0; o.t = (y1 - y0) / SE; o.h = h; o.kado = r.kado ? clamp((k - .9) / .1) : 0; D.push(o);
    }
    return D;
  };
}
