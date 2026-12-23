// 読む側の、頭の空。1ページ1つ。書き方は kimari.md の「空の値」
const m = (e, x, y, w, o = {}) => ({ e, x, y, w, ...o });
const shiroi = (a, b) => [a, b, .045, 1, 1];                                   // 題を置く、何も刷らない所
const kiri = { hanko: [0, 0, .5047, 1], shorui2: [.514, 0, .4766, .9135], shorui: [0, 0, .2302, 1], fuda: [.2348, 0, .1941, .9172], kami: [.4334, 0, .228, .9231], tsuchou: [.6659, 0, .3296, .6923], tachi: [0, 0, .2273, 1], yoko: [.2321, 0, .3708, .7078], kouba: [.6077, 0, .3876, .7532], shigatsu: [0, 0, .6129, 1], sangatsu: [.6221, 0, .3687, .6133], oya: [0, .04, .4985, .86], ko: [.4995, .12, .46, .85] };
const migiue = { e: 'migi', x: 1.02, y: -.12, w: .60, usu: .1, ware: -.26, oku: .72 }, migishita = { e: 'nori', x: .88, y: .64, W: .66, oku: 1 }, hidarishita = { e: 'nori', x: .13, y: .66, W: .60, ura: 1, oku: 1 };
const umi = { kumo: [{ e: 'umi', x: .5, y: .80, W: 1.9, oku: 1 }] };
// 会社8つ。大きさの比は、図の丸と同じ（15・13・11・9.5・8.5・7.5・6.5・5.5）
const KAISHA = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5].map((r, i) => { const k = ['tachi', 'yoko', 'kouba'][i % 3], q = r / 15; return m('kaisha', [.112, .272, .433, .554, .662, .770, .855, .926][i], [.10, .15, .13, .21, .27, .25, .33, .43][i], (k === 'tachi' ? .242 : .335) * q, { k: kiri[k], ay: .03, tsuna: 1.6 + 1.8 * q, jikan: 1.5 + .12 * i, okure: .09 * i, yure: .02 + .004 * i, isou: i, xs: [.13, .40, .72, .90, .16, .41, .64, .86][i], ys: [.10, .08, .12, .10, .47, .50, .49, .52][i], ws: (k === 'tachi' ? .26 : .36) * Math.max(q, .5) * 1.05 }); });
// 課題8つ。高さは工程表の月、濃さは優先度
const KADAI = [[1, 0], [1, 0], [0, 0], [2, 0], [2, 1], [3, 1], [2, 1], [3, 2]].map(([t, y], i) => m('hyou', .515 + .0635 * i, -.02 + .145 * t, .088, { k: [.094 + .1055 * i, .075, .1, .86], ay: .01, tsuna: 2.4, usu: [0, .22, .46][y], jikan: 1.2 + .3 * t, okure: .07 * i, yure: .02, isou: i * 1.7, xs: .10 + .115 * i, ys: -.06 + .15 * t, ws: .092 }));
// 知らせ6つ。古いほど、天に近い
const SHIRASE = [[.505, -.02, .085], [.585, .05, .115], [.695, .17, .225], [.785, .10, .235], [.862, .24, .27], [.945, .36, .34]].map(([x, y, w], i) => m('fuda', x, y, w, { ax: .52, ay: .175, tsuna: 1.2 + .5 * i, usu: i < 2 ? .3 : 0, jikan: 1.7 - .12 * i, okure: .12 * (5 - i), yure: .07, isou: i * 2.1, shuuki: 1.7 + .1 * i, xs: [.10, .22, .42, .58, .74, .90][i], ys: [.02, .04, .16, .08, .22, .30][i], ws: w * .98 })).reverse();
// 記事10本と見本3つの紙。面積は、そのページの文字数
export const KAMI = [[.20, .06], [.47, .02], [.74, .05], [.93, .14], [.30, .27], [.58, .30], [.83, .34], [.18, .50], [.45, .55], [.70, .58]];

export default {
  journal: null,
  // 日付の間隔どおりに、時計が5つ。いちばん広い2日の間だけ、何も刷らない
  'close-faster': { ten: [.70, -.34], hikari: [shiroi(-1.2, .470), [.632, .752, .016, 1]], kumo: [migiue, { ...migishita, x: .93, y: .70, W: .5 }], mono: [
    m('tokei', .548, -.02, .21, { usu: .34 }), m('tokei', .906, .02, .23, { usu: .30, okure: .5 }), m('tokei', .582, .20, .36, { okure: .15 }), m('tokei', .806, .11, .40, { okure: .35 }), m('tokei', .945, .33, .38, { okure: .6 })].map((q, i) => ({ ...q, ax: .47, ay: .06, tsuna: 3.4, jikan: 1.4, yure: .05, isou: i * 1.3, shuuki: 1.9, xs: [.16, .88, .20, .62, .86][i], ys: [-.02, -.02, .24, .10, .36][i], ws: [.24, .24, .40, .46, .40][i] })) },
  // 会社が渡す元資料と、会社が確かめる印
  'closing-outsourcing': { ten: [.235, -.32], hikari: [shiroi(.475, 2.4), [.03, .07, .02, .8]], kumo: [{ ...migiue, ura: 1, x: -.02 }, { ...hidarishita, x: .12, y: .74 }], mono: [m('wakeru', .150, .10, .46, { k: kiri.shorui2, ay: .03, jikan: 1.6, yure: .02, xs: .30, ys: .08, ws: .52 }), m('wakeru', .352, .30, .36, { k: kiri.hanko, ax: .69, ay: .02, jikan: .8, okure: 1.0, yure: .05, xs: .82, ys: .22, ws: .40 })] },
  // 3億円の箱と、80万円の箱。面積の比は、375対1
  'consolidation-package': { ten: [.655, -.40], hikari: [shiroi(-1.2, .455), [.545, .640, .02, 1]], kumo: [{ ...migiue, x: 1.05, y: -.22 }], shiro: [.93, 1], mono: [m('hikidashi', .835, .30, 1.34, { ax: .47, ay: .17, jikan: 2.2, yure: .006, tsuna: 7, xs: .72, ys: .22, ws: 1.36 }), m('hikidashi', .582, .20, 1.34 / 19.36, { ax: .47, ay: .17, jikan: 1.3, okure: 1.1, tsuna: 1.6, yure: .06, M: 2, xs: .14, ys: .30, ws: 1.36 / 19.36 })] },
  // 128万円と110万円。高さの比のまま、画面の両端に
  'intercompany-balances': { ten: [.5, -.48], hikari: [shiroi(.262, .738)], kumo: [{ ...migiue, x: 1.06, y: -.20, w: .5 }, { ...hidarishita, x: .02, y: .84, W: .5 }, { ...migishita, x: 1.0, y: .82, W: .5 }], mono: [m('warifu', .118, .06, .462, { k: kiri.oya, ax: .474, ay: .116, jikan: 1.7, xs: .24, ys: .02, ws: .44 }), m('warifu', .884, .06, .371, { k: kiri.ko, ax: .588, ay: .118, jikan: 1.7, okure: .25, xs: .78, ys: .02, ws: .354 })].map(q => ({ ...q, yure: .018, tsuna: 4 })) },
  'subsidiary-closing': { ten: [.05, -.46], kurasa: [.14, .52, .34], hikari: [[-1.2, -.02, .03, 1, 1], [.888, .964, .02, 1]], kumo: [{ ...migiue, x: 1.04, y: -.24, w: .5 }], shiro: [.50, .62], mono: KAISHA },
  // 期首の1枚と、1年先の1枚
  'accounting-changes-2027': { ten: [.70, -.34], hikari: [shiroi(-1.2, .478), [.842, .872, .014, .9]], kumo: [migiue, { ...migishita, x: .80, y: .74, W: .60 }], mono: [m('koyomi', .925, .16, .205, { k: kiri.sangatsu, ay: .03, usu: .26, tsuna: 1.8, okure: .5, jikan: 1.8, yure: .03, xs: .87, ys: .06, ws: .24 }), m('koyomi', .672, .05, .66, { k: kiri.shigatsu, ay: .03, jikan: 1.5, yure: .035, tsuna: 5, xs: .42, ys: .04, ws: .66 })] },
  // 6つつながった鎖を、画面のまん中に
  'jsox-guide': { ten: [.5, -.62], hikari: [shiroi(-1.2, .405), shiroi(.595, 2.2)], kumo: [{ ...migiue, x: .60, y: -.26, w: .34, usu: 0 }], shiro: [.95, 1.0], mono: [m('kusari', .5, -.05, .47, { ay: .01, tsuna: 6, jikan: 1.7, yure: .012, xs: .5, ys: -.10, ws: .56 })] },
  // 会社と専門家。1つの滑車の、両側
  'jsox-outsourcing': { ten: [.255, -.24], hikari: [shiroi(.505, 2.4), [.02, .05, .02, .8], [.385, .405, .014, .8]], kumo: [{ ...migiue, ura: 1, x: -.04, y: -.2 }, { ...hidarishita, x: .20, y: .80, W: .66 }], mono: [m('kassha', .262, -.03, .60, { ax: .49, ay: .02, jikan: 2.0, yure: .012, tsuna: 6, xs: .52, ys: -.04, ws: .54 })] },
  // 4つの期。監査がいる2期だけ、近くて濃い
  'ipo-audit-prep': { ten: [.755, -.50], hikari: [shiroi(-1.2, .455), [.742, .760, .012, .9]], kumo: [{ ...migiue, x: 1.06, y: -.24, w: .5 }, { ...migishita, x: .76, y: .78, W: .74 }], mono: [m('shorui', .530, .12, .185, { usu: .5, tsuna: 1.8, okure: .55, xs: .10, ys: .06, ws: .18 }), m('shorui', .966, .12, .185, { usu: .5, tsuna: 1.8, okure: .65, xs: .92, ys: .06, ws: .18 }), m('shorui', .655, .10, .43, { xs: .32, ys: .10, ws: .42 }), m('shorui', .848, .10, .43, { okure: .2, xs: .70, ys: .10, ws: .42 })].map((q, i) => ({ ax: .5, ay: .03, jikan: 1.6, yure: .02, isou: i * 2, tsuna: 4.4, ...q })) },
  // 契約から入金まで。4枚が、同じ1本の線の上
  'ipo-internal-control': { ten: [.16, -.36], hikari: [shiroi(-1.2, .395), [.66, .675, .012, .8]], kumo: [{ ...migiue, x: 1.03, y: -.14 }, { ...migishita, x: .66, y: .78, W: .72 }], mono: [m('nagare', .958, .640, .40, { k: kiri.tsuchou, ax: .52, ay: .02, okure: .9, xs: .84, ys: .58, ws: .38 }), m('nagare', .782, .420, .30, { k: kiri.kami, ax: .55, ay: .02, okure: .6, xs: .635, ys: .33, ws: .32 }), m('nagare', .606, .200, .265, { k: kiri.fuda, ax: .52, ay: .12, okure: .3, xs: .41, ys: .13, ws: .28 }), m('nagare', .438, -.008, .29, { k: kiri.shorui, ax: .5, ay: .03, xs: .16, ys: -.05, ws: .31 })].map(q => ({ ...q, tsuna: 5, jikan: 1.3, yure: .012 })) },
  'sample-closing': { ten: [.74, -.34], hikari: [shiroi(-1.2, .440), [.985, 1.02, .016, .9]], kumo: [{ ...migiue, x: 1.06, y: -.22, w: .5 }], shiro: [.92, 1], mono: [m('hyou', .765, .095, 1.13, { ay: .04, tsuna: 0, jikan: 2.4, kyori: 1.0, yure: 0, xs: .56, ys: .03, ws: 1.02 })] },
  'sample-jsox': { ten: [.76, -.42], hikari: [shiroi(-1.2, .455)], kumo: [{ ...migiue, x: 1.07, y: -.26, w: .5 }, { ...migishita, x: .80, y: .82, W: .7 }], mono: KADAI },
  news: { ten: [.60, -.34], hikari: [shiroi(-1.2, .452), [.632, .652, .012, .9]], kumo: [migiue, { ...migishita, x: .74, y: .74, W: .62 }], mono: SHIRASE },
  sitemap: null,
  // だれも乗っていない、小さな台が1つ
  404: { ten: [.735, -.30], hikari: [shiroi(-1.2, .47), [.665, .695, .018, 1], [.772, .800, .018, 1]], mono: [m('dai', .735, .10, .64, { ay: .03, jikan: 3.6, kyori: 1.0, okure: .5, yure: .03, xs: .56, ys: .03, ws: .72 })] },
};
