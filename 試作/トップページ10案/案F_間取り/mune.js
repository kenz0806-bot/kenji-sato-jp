/* mune.js — 棟の形。どの棟も、同じ枚数（MAI）の壁を置き直して建てる。
 * 目盛り：1 = 半間。部屋の内のりは、必ず畳が半端なく敷ける大きさにする。
 * 棟 = { na, h, kamera, oku(i, u, out) … i枚目の壁の置き場所（u=出来事の進みぐあい 0〜1）, tobira, sen, hito, komono } */
const PI = Math.PI;
export const MAI = 52;

/** 長方形 [左,上,右,下,枚数,向き] を、長い辺に沿って等分する */
export function waru(rows) {
  const o = [];
  for (const [x0, y0, x1, y1, n, m = 1] of rows) {
    const yoko = x1 - x0 >= y1 - y0, L = yoko ? x1 - x0 : y1 - y0;
    for (let k = 0; k < n; k++) { const i = m > 0 ? k : n - 1 - k, a = i * L / n, b = (i + 1) * L / n; o.push(yoko ? [x0 + a, y0, x0 + b, y1] : [x0, y0 + a, x1, y0 + b]); }
  }
  return o;
}
const TSUGI = .012;                                                              // 継ぎ目に隙間を出さないための、わずかな重なり
const tatsu = (b, h, o) => { o.x = (b[0] + b[2]) / 2; o.y = (b[1] + b[3]) / 2; o.z = 0; o.w = b[2] - b[0] + TSUGI; o.d = b[3] - b[1] + TSUGI; o.h = h; o.r = 0; o.q = 0; return o; };

/** 扉：x,y=軸 w=幅 r=閉じた向き k=開く向き i=ふだんの開き。mx,my=戸口の真ん中 */
const to = (x, y, w, r, k, i, o = {}) => ({ x, y, w, r, k, i, mx: x + Math.cos(r) * w / 2, my: y + Math.sin(r) * w / 2, ...o });
/** 扉の軌跡（四分の一の円）と、開いた位置の線 */
const kiseki = T => T.filter(d => !d.taore && d.w < 2).flatMap(d => { const p = []; for (let i = 0; i <= 18; i++) { const r = d.r + d.k * i / 18 * PI / 2; p.push([d.x + Math.cos(r) * d.w, d.y + Math.sin(r) * d.w]); } return [{ p, futo: 1.1 }, { p: [[d.x, d.y], p[18]], futo: 1.1 }]; });

// ---------------------------------------------------------------- 間：筆の順に12画
const D = 1 / 3, KAKU = [
  [[-6, -6, -5, 6, 4]],
  [[-5, -6, -1, -16 * D, 2], [-2, -13 * D, -1, -11 * D, 1], [-2, -8 * D, -1, -2, 1]],
  [[-5, -13 * D, -2, -11 * D, 5]],
  [[-5, -8 * D, -2, -2, 4]],
  [[1, -6, 2, -16 * D, 2], [1, -13 * D, 2, -11 * D, 1], [1, -8 * D, 2, -2, 1]],
  [[2, -6, 5, -16 * D, 1], [5, -6, 6, 6, 3], [4, 16 * D, 5, 6, 1]],
  [[2, -13 * D, 5, -11 * D, 4]],
  [[2, -8 * D, 5, -2, 4]],
  [[-3, -1, -2, 5, 5]],
  [[-2, -1, -1, -D, 1], [0, -1, 2, -D, 1], [2, -1, 3, 5, 2]],
  [[-2, 5 * D, 0, 7 * D, 2], [1, 5 * D, 2, 7 * D, 2]],
  [[-2, 13 * D, -1, 5, 2], [0, 13 * D, 2, 5, 3]],
];
const HM = 5 * D;
/** 長方形の列を、高さ h の箱の列に */
const tateru = (rects, h, z = 0) => rects.map(b => ({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z, w: b[2] - b[0], d: b[3] - b[1], h, r: 0, q: 0 }));
const menseki = rects => rects.reduce((s, b) => s + (b[2] - b[0]) * (b[3] - b[1]), 0);
/** 壁の体積の合計。どの棟でも同じ値になる */
export const taiseki = H => H.reduce((s, b) => s + b.w * b.d * b.h, 0);
const utsusu = (b, o) => { o.x = b.x; o.y = b.y; o.z = b.z; o.w = b.w + TSUGI; o.d = b.d + TSUGI; o.h = b.h; o.r = b.r; o.q = b.q; o.yane = b.yane || 0; return o; };
const hako52 = H => { if (H.length !== MAI) throw new Error('壁の枚数 ' + H.length); return H; };

const MA = hako52(tateru(waru(KAKU.flat()), HM)), ZEN = taiseki(MA);
const ma = {
  na: 'ma', h: HM, kabe: () => MA, kamera: { a: -21, e: 58, b: 1, bz: .84 }, senOkure: 0,
  oku: (i, u, o) => utsusu(MA[i], o),
  tobira: [
    to(-1.5, -16 * D, 1, PI / 2, -1, .55), to(-1.5, -11 * D, 1, PI / 2, -1, .26), to(1.5, -16 * D, 1, PI / 2, 1, .2), to(1.5, -11 * D, 1, PI / 2, 1, .6),
    to(-1, -2 * D, 1, 0, -1, .5), to(1, 2, 1, PI, 1, .45), to(0, 14 * D, 1, PI, -1, .7),
  ],
  sen: kiseki, hito: [[-.5, 7.2], [.9, 3.4], [-.9, .6]],
  // 人が進む場所と、そこから次の場所への道。空いたら、一人ずつ進む
  eki: [[-.5, 7.2], [.9, 3.4], [-.9, .6], [-.5, -1.45], [4, .8]], itsu: [0, 1, 2],
  michi: [[[-.5, 5.6], [-.5, 4.1]], [[.5, 2.7], [.5, 1.3]], [[-.5, 0], [-.5, -1.1]], [[2.6, -1.45], [3.9, -1.35]], [[3.5, 4.6], [3.4, 6.6], [2.4, 7.3]]],
};
/** 門の棟：同じ「間」に、手前を閉じる左右の大きな扉がつく */
const mon = { ...ma, na: 'mon', kamera: { a: 0, e: 46, b: 1.06, y: .6 }, kameraT: { a: 0, e: 50, b: 1.02, y: .4 },
  tobira: [...ma.tobira.slice(0, 6), { ...ma.tobira[6], i: 1 }, to(-5, 5.7, 4.5, 0, -1, 0, { t: .3, hiraki: u => u }), to(4, 5.7, 4.5, PI, 1, 0, { t: .3, hiraki: u => u })],
  hito: [[.4, .8], [-.5, 7.6]] };

const T = 2 * D, hayai = (u, a, b) => { const x = (u - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- 決算・開示：閉じた箱の前の面が、四枚、手前へ倒れて開く
const KH = 2.5, KM = [[-6, -19 * D / 2], [-17 * D / 2, -D / 2], [D / 2, 17 * D / 2], [19 * D / 2, 6]];                    // 開口の高さと、4つの間口
const kUshiro = waru([[-6 - T, -2 - T, 6 + T, -2, 13]]), kYoko = waru([[-6 - T, -2, -6, 2, 5], [6, -2, 6 + T, 2, 5]]);
const kHashira = [[-6 - T, 2, -6, 2 + T], ...[-3, 0, 3].map(x => [x - D / 2, 2, x + D / 2, 2 + T]), [6, 2, 6 + T, 2 + T]];
const kMagusa = waru(KM.map(([a, b]) => [a, 2, b, 2 + T, 3])), kYane = waru([[-6 - T, -2 - T, 6 + T, 2 + T, 12]]);
const kA = menseki(kUshiro) + menseki(kYoko) + menseki(kHashira) + menseki(kMagusa), kT = (ZEN + KH * menseki(kMagusa) - 4 * kA) / (menseki(kYane) - kA), kW = 4 - kT;   // 軒の高さは2間。屋根の厚みは、壁の合計が合うように決まる
const KE = hako52([...tateru(kUshiro, kW), ...tateru(kYoko, kW), ...tateru(kHashira, kW), ...tateru(kMagusa, kW - KH, KH), ...tateru(kYane, kT, kW).map(b => ({ ...b, yane: 1 }))]);
const kessan = {
  na: 'kessan', h: 4, kabe: () => KE, yane: [-6, -2, 6, 2 + T, kW], kamera: { a: -21, e: 19, b: 1, y: 1.4 }, kameraT: { a: -30, e: 24, b: .86, y: 1.2 },
  oku: (i, u, o) => utsusu(KE[i], o),
  tobira: KM.map(([a, b], i) => ({ x: (a + b) / 2, y: 2 + T - .1, w: b - a, r: 0, t: .17, taore: true, takasa: KH, mx: 99, my: 99, hiraki: u => u > .16 + i * .15 ? 1 : 0 })),
  komono: [
    { x: 0, y: -1.62, z: 0, w: 11.6, d: .7, h: .5, r: 0, iro: '#cbb48c', kiri: '#cbb48c', zai: 2 },
    ...Array.from({ length: 12 }, (_, i) => ({ x: -5.5 + i, y: -1.6, z: .5, w: .56, d: .5, h: 1.12, r: 0, iro: '#efebe1', kiri: '#f4f1e9', zai: 0 })),
    ...[-4.2, -.7, 2.9].map(x => ({ x, y: .1, z: 0, w: 2.1, d: .95, h: .78, r: 0, iro: '#efebe1', kiri: '#f7f5ee', zai: 0 })),
  ],
  hito: [[-1.9, 1.1], [1.1, 6.3], [3.2, 7.1]],
};

// ---------------------------------------------------------------- 内部統制：敷地に寝ていた壁が起き、部屋が分かれ、扉が閉まる
const jx = [0, 2, 7 * D, 19 * D, 20 * D, 29 * D, 10, 13], Y0 = -13 * D, Y1 = -20 * D;
const jSoto = [                                                                 // 外の壁 [中心の線の始め,終わり, 外向き(0南1西2北3東), 位置, 枚数]
  [-T, .5, 0, 2, 1], [1.5, 13 + T, 0, 2, 9], [Y0 - T, 2, 1, 0, 5], [-T, 6 - T, 2, Y0, 4], [Y1, 2, 3, 13, 6], [6 - T, 13 + T, 2, Y1, 6]];
const jNaka = waru([
  [0, -D, .5, 0, 1], [1.5, -D, 3, 0, 1], [4, -D, 7.5, 0, 2], [8.5, -D, 11, 0, 1], [12, -D, 13, 0, 1],                    // 廊下と部屋の境（戸口つき）
  [2, Y0, 7 * D, -D, 2], [19 * D, Y0, 20 * D, -D, 2], [29 * D, Y0, 10, -D, 2],                                           // 部屋と部屋の境
  [6, Y0 - D, 7, Y0, 1], [8, Y0 - D, 10, Y0, 1], [11, Y0 - D, 13, Y0, 1],                                                // 奥の部屋との境
  [7 * D, Y0, 13 * D, Y0 + 1, 2], [11, Y0, 13, Y0 + 1, 2], [6 - T, Y1 - T, 6, Y0 - 0, 2]]);                              // 物入れと、奥の部屋の西の壁
const JX = -6.5, JY = 2.2;                                                       // 全体を真ん中へ
const jA = jSoto.reduce((s, [a, b]) => s + (b - a) * T, 0) + menseki(jNaka), JH = ZEN / jA;
const JS = [];
for (const [a, b, m, p, n] of jSoto) for (let k = 0; k < n; k++) { const c = a + (b - a) * (k + .5) / n, w = (b - a) / n, s = m === 0 || m === 3 ? 1 : -1, tate = m === 1 || m === 3; JS.push({ soto: 1, m, x: (tate ? p + s * T / 2 : c) + JX, y: (tate ? c : p + s * T / 2) + JY, z: 0, w, d: T, h: JH, r: [0, PI / 2, PI, -PI / 2][m], q: 0, nx: tate ? s : 0, ny: tate ? 0 : s, jun: m === 0 ? .5 : m === 1 ? .1 : m === 2 ? .2 : .36, k }); }
for (const b of tateru(jNaka, JH)) JS.push({ ...b, x: b.x + JX, y: b.y + JY });
hako52(JS);
const jd = (x, y, r, k, i = 0) => to(x + JX, y + JY, 1, r, k, i);
const jsox = {
  na: 'jsox', h: JH, kabe: () => JS, kamera: { a: -24, e: 54, b: .84, y: .2 }, kameraT: { a: -62, e: 58, b: .8 },
  oku(i, u, o) {
    const b = JS[i]; utsusu(b, o);
    if (b.soto) { const f = (1 - hayai(u, b.jun * .5 + b.k * .012, b.jun * .5 + b.k * .012 + .3)) * PI / 2, c = Math.cos(f), s = Math.sin(f); o.x = b.x + b.nx * (1 - c) * T / 2; o.y = b.y + b.ny * (1 - c) * T / 2; o.z = s * T / 2; o.q = -f; }
    else { const p = hayai(u, .42 + (i - 31) * .011, .62 + (i - 31) * .011); o.h = Math.max(.003, b.h * p); }
    return o;
  },
  tobira: [jd(.5, 2 + D, 0, -1), jd(1.5, -D / 2, PI, 1), jd(4, -D / 2, PI, 1), jd(7.5, -D / 2, 0, -1), jd(11, -D / 2, 0, -1), jd(7, Y0 - D / 2, 0, -1), jd(10, Y0 - D / 2, 0, -1)].map((d, i) => ({ ...d, tatsu: .7, hiraki: u => u < .74 + i * .03 ? .9 : u < .8 + i * .03 ? 1 : 0 })),
  sen: () => { const o = []; for (const [x0, y0, x1, y1] of TATAMI) { const a = x0 + JX, b = x1 + JX, c = y0 + JY, d = y1 + JY; o.push({ p: [[a, c], [b, c], [b, d], [a, d], [a, c]], futo: .8, a: .42 }); } return o; },
  hito: [[4.4 + JX, -1.7 + JY], [8.3 + JX, -1.9 + JY], [6.2 + JX, 1 + JY]],
};
/** 畳の敷き方。四つの角が一点に集まらないように敷く */
export const TATAMI = [
  ...Array.from({ length: 13 }, (_, i) => [i, 0, i + 1, 2]),
  ...[[0, 0, 2, 1], [0, 1, 1, 3], [1, 1, 2, 3], [0, 3, 2, 4]].map(b => [b[0], b[1] + Y0, b[2], b[3] + Y0]),
  ...[[2, 0, 4, 1], [0, 1, 1, 3], [0, 3, 2, 4], [1, 1, 3, 2], [1, 2, 3, 3], [3, 1, 4, 3], [2, 3, 4, 4]].map(b => [b[0] + 7 * D, b[1] + Y0, b[2] + 7 * D, b[3] + Y0]),
  ...[[0, 0, 2, 1], [2, 0, 3, 2], [0, 1, 1, 3], [1, 1, 2, 3], [2, 2, 3, 4], [0, 3, 2, 4]].map(b => [b[0] + 20 * D, b[1] + Y0, b[2] + 20 * D, b[3] + Y0]),
  ...[[0, 0, 1, 2], [1, 1, 3, 2], [0, 2, 2, 3], [0, 3, 2, 4], [2, 2, 3, 4]].map(b => [b[0] + 10, b[1] + Y0, b[2] + 10, b[3] + Y0]),
  ...Array.from({ length: 7 }, (_, i) => [6 + i, Y1, 7 + i, Y1 + 2]),
];

// ---------------------------------------------------------------- IPO準備：高い所の門へ、階段が、上から順に架かる
const IK = -8, IP = [], IW = [], iMado = [4, 6.5];                               // 門の壁の位置、階段の板、門の壁
for (let k = 1; k <= 24; k++) IP.push({ x: (k <= 12 ? 6.25 - k * .5 : 4.25 - k * .5), y: 0, z: 0, w: 2, d: .5, h: k / 6, r: PI / 2, q: 0 });
for (let k = 0; k < 4; k++) IP.push({ x: -.25 - k * .5, y: 0, z: 0, w: 2, d: .5, h: 2, r: PI / 2, q: 0 });
const iMen = 10 * 7 - 2 * 2.5, iT = (ZEN - taiseki(IP)) / iMen;
const iw = (y0, y1, z0, z1) => IW.push({ x: IK - iT / 2, y: (y0 + y1) / 2, z: z0, w: iT, d: y1 - y0, h: z1 - z0, r: 0, q: 0 });
for (let c = 0; c < 4; c++) { iw(-5 + c, -4 + c, 0, 3.5); iw(-5 + c, -4 + c, 3.5, 7); iw(1 + c, 2 + c, 0, 3.5); iw(1 + c, 2 + c, 3.5, 7); }
for (let c = 0; c < 2; c++) { iw(-1 + c, c, 0, 2); iw(-1 + c, c, 2, 4); iw(-1 + c, c, 6.5, 6.75); iw(-1 + c, c, 6.75, 7); }
const iJun = [...Array.from({ length: 12 }, (_, i) => 23 - i), 27, 26, 25, 24, ...Array.from({ length: 12 }, (_, i) => 11 - i)], iBan = []; iJun.forEach((k, j) => { iBan[k] = j; });   // 上の段から先に
const ran = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const YAMA = [[-4.4, 5.4], [-.6, 6.6], [3.6, 5.2], [7.6, 6.4]].map(p => ({ p, n: 0 }));
const iChiri = IP.map((b, k) => { const y = YAMA[(k * 3 + (k >> 2)) % 4], n = y.n++, m = (ran(k) - .5) * .5 + (k % 2 ? PI / 2 : 0) + .3; return { x: y.p[0] + (ran(k + 40) - .5) * .7, y: y.p[1] + (ran(k + 80) - .5) * .7, z: n * .5 + .25, r: m, q: PI / 2, cx: Math.sin(m) * b.h / 2, cy: -Math.cos(m) * b.h / 2 }; });
const IS = hako52([...IP, ...IW]);
const ipo = {
  na: 'ipo', h: 7, kabe: () => IS, kamera: { a: 37, e: 27, b: .74, x: 0, y: 1.2 }, kameraT: { a: 48, e: 32, b: .7, x: 0, y: 1.6 },
  oku(i, u, o) {
    const b = IS[i]; utsusu(b, o); if (i >= IP.length) return o;
    const a = .06 + iBan[i] * .026, p = hayai(u, a, a + .17), s = iChiri[i]; if (p >= 1) return o;
    const f = 1 - p; o.x = b.x * p + (s.x - s.cx) * f; o.y = b.y * p + (s.y - s.cy) * f; o.z = s.z * f + p * f * 13; o.r = b.r * p + s.r * f; o.q = s.q * (1 - hayai(p, 0, .6)); return o;
  },
  tobira: [to(IK - iT / 2, -1, 1, PI / 2, 1, 0, { z: 4, takasa: 2.5, t: .14, hiraki: u => u > .93 ? 1 : 0 }), to(IK - iT / 2, 1, 1, -PI / 2, -1, 0, { z: 4, takasa: 2.5, t: .14, hiraki: u => u > .93 ? 1 : 0 })],
  hito: [[7.2, 0], [9.5, 1.5], [9.3, -2.3]], nobori: { u: .95, michi: [[-7.3, 0]] },
  yuka: (x, y) => Math.abs(y) > 1.05 || x > 6 ? 0 : x > 0 ? Math.ceil((6 - x) / .5) / 6 : x > -2 ? 2 : x > -8 ? (12 + Math.ceil((-2 - x) / .5)) / 6 : 4,
};

// ---------------------------------------------------------------- 道具の町家：仕事の数だけ部屋が並び、担当が替わる所にだけ、壁と扉が立つ
const M_T = 1, M_H = .6;                                                          // 外の壁の厚みと、手前の低い壁の高さ
/** n=仕事の数、tan=仕事ごとの担当の番号、mado=窓を開ける部屋（無ければ -1）、aki=扉のふだんの開き */
export function machiya({ n, tan, mado = -1, iro = ['#d8c4a2'], aki = .5 }) {
  const RW = n > 2 ? 4 : 6, X = [], kabeAri = []; let L = 0;
  for (let i = 0; i < n; i++) { if (i && tan[i] !== tan[i - 1]) { kabeAri[i - 1] = L + T / 2; L += T; } X.push(L + RW / 2); L += RW; }
  const c = L / 2; X.forEach((x, i) => { X[i] = x - c; }); kabeAri.forEach((x, i) => { kabeAri[i] = x - c; });
  const ue = waru([[-c - M_T, -2 - M_T, c + M_T, -2, 16]]), shita = waru([[-c - M_T, 2, c + M_T, 2 + M_T, 16]]), yoko = waru([[-c - M_T, -2, -c, 2, 4], [c, -2, c + M_T, 2, 4]]);
  const shikiri = [[-2, 2.5 * D], [-2 + 2.5 * D, 2.5 * D], [-2 + 5 * D, 2.5 * D], [1.5, .5]], aShikiri = 3 * 3 * T;
  const hMado = [], mx = mado >= 0 ? X[mado] : 99; let sage = 0;                   // 窓：うしろの壁の2枚を、腰の高さまで下げる
  if (mado >= 0) { const j = ue.map((b, i) => [Math.abs((b[0] + b[2]) / 2 - mx), i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(a => a[1]); hMado.push(...j); sage = menseki(j.map(i => ue[i])); }
  const H = (ZEN - M_H * menseki(shita) - .95 * sage) / (menseki(ue) - sage + menseki(yoko) + aShikiri);
  const B = [...tateru(ue, H), ...tateru(shita, M_H), ...tateru(yoko, H)]; hMado.forEach(i => { B[i].h = .95; });
  let tsumi = 0;                                                                 // 使っていない壁は、家の脇に寝かせて積んでおく
  for (let k = 0; k < 3; k++) {
    if (kabeAri[k] != null) for (const [y, d] of shikiri) B.push({ x: kabeAri[k], y: y + d / 2, z: 0, w: T, d, h: H, r: 0, q: 0, shikiri: 1 });
    else { let y = -1.5; for (const [, d] of shikiri) { B.push({ x: c + M_T + 1.1 + H, y: y + d / 2, z: T / 2 + tsumi * T, w: d, d: T, h: H, r: PI / 2 * -1, q: PI / 2, shikiri: 1 }); y += d; } tsumi++; }
  }
  hako52(B);
  const G = []; for (let i = 0; i < n; i++) { if (i && tan[i] === tan[i - 1]) G[G.length - 1].push(i); else G.push([i]); }                 // 同じ人が続く部屋のまとまり
  return {
    na: 'machiya', h: H, n, X, RW, G, tan, L, mado, kabe: () => B, motiage: 2.6, kamera: { a: -19, e: 47, b: .86 }, kameraT: { a: 84, e: 56, b: .785, x: 1.6, y: 1.9 }, sen: kiseki,
    oku: (i, u, o) => utsusu(B[i], o),
    tobira: kabeAri.map((x, k) => x == null ? null : to(x, 1.5, 1, -PI / 2, -1, aki, { takasa: H * .8, key: 'to' + k })).filter(Boolean),
    komono: X.flatMap((x, i) => [{ key: 'tk' + i, x, y: -1.15, z: 0, w: 1.7, d: .8, h: .78, r: 0, iro: '#efebe1', kiri: '#f6f3eb', zai: 0 }, { key: 'km' + i, x: x + .28, y: -1.12, z: .78, w: .5, d: .36, h: .05, r: .12, iro: '#fbf9f3', kiri: '#ffffff', zai: 0 }]),
    hito: [...G.map(g => [X[g[0]], .05]), ...(mado >= 0 ? [[(ue[hMado[0]][0] + ue[hMado[1]][0]) / 2 + .55, -4.1]] : [])], iroHito: [...G.map(g => iro[tan[g[0]] % iro.length]), ...(mado >= 0 ? ['#f1eee6'] : [])],
    tsukue: G.map(g => g.map(i => [X[i], .05])),
  };
}

// ---------------------------------------------------------------- 社外監査役：主屋から離れ、向きを変えて建つ、白い小さな一棟。あいだに飛び石
const LX = -16.2, LY = 7.6, LR = .24, lH = 2.1, lc = Math.cos(LR), ls = Math.sin(LR);
const hodo = (x, y) => [LX + x * lc - y * ls, LY + x * ls + y * lc];              // 離れの中の位置を、敷地の位置へ
const lk = (x0, y0, x1, y1, h = lH, o = {}) => { const [x, y] = hodo((x0 + x1) / 2, (y0 + y1) / 2); return { x, y, z: 0, w: x1 - x0, d: y1 - y0, h, r: LR, iro: '#f4f1e8', kiri: '#17181b', zai: 0, ...o }; };
const lDe = hodo(1, 3.1), lIri = [-5.5, 6.2], ISHI = Array.from({ length: 12 }, (_, i) => { const t = (i + .5) / 12, y = (i % 2 ? .24 : -.24), nx = lDe[0] + (lIri[0] - lDe[0]) * t, ny = lDe[1] + (lIri[1] - lDe[1]) * t + Math.sin(t * PI) * 1.5; return [nx + y * .3, ny + y]; });
const hanare = {
  ...jsox, na: 'hanare', kamera: { a: -24, e: 50, b: .8, x: -7.4, y: 3.2 }, kameraT: { a: -46, e: 52, b: .62, x: -9.4, y: 4.4 },
  oku: (i, u, o) => jsox.oku(i, 1, o),
  tobira: [...jsox.tobira.map((d, i) => ({ ...d, tatsu: null, hiraki: null, i: i ? 0 : .92 })), { ...to(...hodo(.5, 1.75), 1, LR, 1, .72), takasa: lH * .93 }],
  komono: [
    lk(-2, -2, 2, -1.5, .9), lk(-2, -1.5, -1.5, 2), lk(1.5, -1.5, 2, 2), lk(-1.5, 1.5, .5, 2),                          // 主屋の側だけ、腰の高さに下げてある
    lk(-1.1, -1.15, .7, -.4, .74, { iro: '#cbb48c', kiri: '#d8c39c', zai: 2 }),
    ...ISHI.map(([x, y], i) => ({ x, y, z: 0, w: .74, d: .6, h: .07, r: LR + (i * 5 % 7 - 3) * .11, iro: '#c9c4b7', kiri: '#d3cec2', zai: 0, maru: 1, okure: .5 + i * .09 })),
  ],
  hito: [[6.2 + JX, 1 + JY], [8.3 + JX, -1.9 + JY], lDe], iroHito: [, , '#f3efe4'],
  tsukue: [null, null, [[...ISHI].reverse().concat([lDe]), [...ISHI, lIri, [-5.5, 3.3]]]],
};
export const MUNE = { ma, mon, kessan, jsox, ipo, hanare };
