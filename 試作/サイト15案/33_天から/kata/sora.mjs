// ページの高さと、頭の空。高さは字数から出す（1字＝0.1m）。だから、読み終えた高さが、次のページの頭の高さになる
import gyoumu from './sora-gyoumu.mjs';
import yomu from './sora-yomu.mjs';
let memo = null;
export function takasa(H, n) {
  if (!memo) {
    memo = {}; let m = 0; const L = ['index', ...H.KUMI.flatMap(k => k.p.map(x => x[0]))].filter(x => x !== 'contact' && x !== 'sitemap').reverse();
    for (const x of L) { const s = m; m += (H.P[x].jisuu || 0) / 10; memo[x] = { shita: Math.round(s), ue: Math.round(m) }; }
    memo.contact = { ue: 0, shita: 0 }; memo.sitemap = { ue: memo.index.ue, shita: 0 }; memo[404] = { ue: memo.index.ue, shita: memo.index.ue };
  }
  return memo[n] || { ue: 0, shita: 0 };
}
export const keta = m => String(m).replace(/\B(?=(\d{3})+$)/g, ',');
// 種類ごとの、空の大きさ（--sh）と、題を置く光の扇の右の端
const KATA = { 'gyoumu-ichiran': [.90, .50], gyoumu: [.84, .52], 'note-ichiran': [.80, .52], note: [.72, .54], mihon: [.78, .50], jimusho: [.84, .50], hito: [.84, .50], kansayaku: [.84, .52], shirase: [.66, .54], chizu: [.70, .52], nashi: [1, .52], soudan: [0, 0] };
export const okisa = p => (KATA[p.shurui] || KATA.gyoumu)[0];
/** ページの空の値。sora-gyoumu.mjs / sora-yomu.mjs に書いた行が、ここの既定に重なる */
export function sora(p, H) {
  const j = { ...gyoumu, ...yomu }[p.name]; if (j === null) return null;
  // お問い合わせ：地上。何も刷らない紙の上に、本人だけ。着くと色が差す
  if (p.shurui === 'soudan') return { ue: 0, ten: [.5, -2.4], tane: 1, kurasa: [0, 0, 1], hikari: [], kumo: [], sawaru: 0, hito: { x: .47, y: .13, h: .89, kyori: .30, iro: 1 }, sp: { ten: [.5, -2.4], hikari: [], kumo: [], hito: { x: .60, y: .10, h: .92, kyori: .30, iro: 1 } } };
  const v = j || {}, m = takasa(H, p.name).ue, a = Math.min(1, m / 8421), r = H.tane(p.name), fu = (x, y) => +(x + (y - x) * r()).toFixed(4), x = v.x || .735, hashi = (KATA[p.shurui] || KATA.gyoumu)[1];
  // 天の1点は動かない。低いページほど遠い。空の濃さも、高いほど濃い
  const ten = v.ten || [+(x - .02 + .04 * r()).toFixed(3), +(-.18 - .9 * (1 - a)).toFixed(3)], ku = v.kurasa || [+(.12 + .12 * a).toFixed(3), +(.40 + .40 * a).toFixed(3), +(.24 + .20 * r()).toFixed(3)];
  const hikari = v.hikari || [[-1.2, hashi, .045, 1, 1], [x - .062 - fu(0, .02), x - .012, .02, .8], [x + .034, x + .062 + fu(0, .02), .016, .85], [x + .13 + fu(0, .03), x + .155 + fu(.0, .03), .014, .6]];
  const kumo = v.kumo || [
    { e: 'migi', x: +(x + .24 + fu(0, .03)).toFixed(3), y: +fu(-.10, .06).toFixed(3), w: +fu(.56, .72).toFixed(3), usu: .1, ware: -.26, oku: .72 },
    { e: r() < .5 ? 'hidari' : 'oku', x: +fu(.10, .22).toFixed(3), y: +fu(-.16, -.08).toFixed(3), w: +fu(.5, .62).toFixed(3), ware: .24, oku: .72, ura: r() < .5 },
    { e: 'umi', x: +fu(.72, .80).toFixed(3), y: +fu(.80, .84).toFixed(3), W: +fu(.86, 1.0).toFixed(3), ura: r() < .5, oku: 1 }];
  const sp = v.sp || { x: .5 }, mono = v.mono || [];
  const o = { ue: 72, ten, tane: Math.floor(r() * 90), kurasa: ku, hikari, kumo, mono, shiro: v.shiro || [.90, 1.0], ...(v.hito ? { hito: v.hito } : {}), ...(v.noru ? { noru: v.noru } : {}) };
  // スマホ：物は上、題は下。空は版の上だけに刷る
  o.sp = { ue: 56, ten: [.62, ten[1]], hikari: [[-1.6, .02, .04, .9, 1], [.40, .50, .03, .85], [.64, .74, .03, .8], [.96, 1.04, .03, .6]], shiro: [.86, 1.0],
    kumo: sp.kumo || kumo.map(k => ({ ...k, ...(k.e === 'umi' ? { x: .5, y: .78, W: 2.0 } : k.x > .5 ? { x: 1.02, w: .74, y: -.04, ware: -.2 } : { x: -.04, w: .56, y: -.06, ware: .2 }) })),
    mono: (sp.mono || mono.map(q => ({ ...q, x: q.xs === undefined ? .60 : q.xs, w: q.ws || (q.w || .5) * 1.12, y: q.ys === undefined ? q.y : q.ys }))), ...(v.hito ? { hito: { ...v.hito, ...(sp.hito || { x: .56 }) } } : {}), ...(v.noru ? { noru: v.noru } : {}) };
  return o;
}
/** そのページの物の名前（小さな絵 img/ko/ に使う） */
export const mononoNa = n => { if (n === 'index' || n === 'contact') return 'hito'; const v = { ...gyoumu, ...yomu }[n]; return !v ? '' : v.hito ? 'hito' : v.mono && v.mono[0] ? v.mono[0].e : ''; };
