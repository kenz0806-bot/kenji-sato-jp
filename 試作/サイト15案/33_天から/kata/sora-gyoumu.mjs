// 業務の側の、頭の空。書き方は kimari.md の「空の値」。物の数・高さ・光の本数は、本文の数と字数から出す
import fs from 'node:fs';
const yomu = n => JSON.parse(fs.readFileSync(new URL('../../共通/naiyou/pages/' + n + '.json', import.meta.url), 'utf8'));
const ji = h => String(h || '').replace(/<[^>]+>/g, '').replace(/\s/g, '').length;
const hirou = (n, f) => { const o = []; JSON.stringify(yomu(n).sections, (k, v) => { if (v && v.type && f(v)) o.push(v); return v; }); return o; };
const dan = n => (hirou(n, b => b.type === 'steps' && b.role === 'dankai')[0] || { items: [] }).items;     // 支援の段
const nagasa = i => ji(JSON.stringify(i.blocks || [i.html]).replace(/"[a-z]+":/g, ''));                     // 1つの支援の字数
const naraberu = (L, a, b) => { const x = Math.min(...L), y = Math.max(...L); return L.map(v => +(a + (b - a) * (y > x ? (v - x) / (y - x) : .5)).toFixed(3)); };
const mono = (e, w, y, o = {}) => ({ e, x: .735, y, w, ...o });

// 決算・開示：支援の数だけの落下傘。字数の多い支援ほど、近くて低い
const kei = dan('closing-improvement'), keiH = naraberu(kei.map(nagasa), 0, 1);
const keiX = [.585, .955, .655, .80, .555], keiW = [.17, .15, .23, .60, .13], keiY = [.10, .20, .50, .165, .70];
const kasa = kei.map((_, i) => mono('nittei', keiW[i], +(keiY[i] + .05 * keiH[i]).toFixed(3), { x: keiX[i], ay: .08, tsuna: 0, jikan: +(2.2 + 2.2 * keiW[i]).toFixed(2), okure: +(i * .16).toFixed(2), kyori: .5 + .25 * keiH[i], yure: .10 - .06 * keiW[i], shuuki: 2.2 + 2.4 * keiW[i], gen: .5, owari: 4.6, isou: i * 1.3, usu: keiW[i] < .2 ? .22 : 0 })).sort((a, b) => a.w - b.w);
// リース：支援の数だけの鍵。綱の長さは、それぞれの字数
const ri = dan('lease-accounting'), riY = naraberu(ri.map(nagasa), .06, .36);
const kagi = ri.map((_, i) => mono('kagi5', .235, riY[i], { x: +(.545 + i * .092).toFixed(3), k: [i * .2, 0, .2, 1], ay: .075, tsuna: 3, jikan: +(1.2 + riY[i] * 2).toFixed(2), okure: i * .12, yure: .05, shuuki: +(1.2 + riY[i] * 2.4).toFixed(2), isou: i * .9 }));
// 社外CFO：支援の数だけの椅子が並び、空いている所へ1脚
const cf = dan('outside-cfo').length, seki = []; { const n = cf + 1, aki = 4, h = .155; for (let i = 0; i < n; i++) { const x = +(.10 + i * h).toFixed(3); if (i !== aki) seki.push(mono('isu', .275, .565, { x, tsuna: 0, jikan: .01, kyori: 0, yure: 0, katamuki: 0, owari: .1 })); else seki.push(mono('isu', .275, .60, { x, ay: .10, tsuna: 0, jikan: 3.0, kyori: .8, okure: .5, yure: .03, shuuki: 2.4, katamuki: .5 })); } }
// 就任のご相談：確かめる項目の数だけの光が、まだ名前の無い席札へ集まる
const ka = (hirou('outside-auditor', b => b.type === 'ul')[0] || { items: Array(7) }).items.length;
const suji = Array.from({ length: ka }, (_, i) => { const c = .555 + i * (.40 / (ka - 1)), w = .011 + .004 * (i % 3); return [+(c - w).toFixed(4), +(c + w).toFixed(4), .008, .95]; });

export default {
  services: { x: .73, ten: [.735, -1.05], kurasa: [.16, .62, .30],
    mono: [mono('tsutsumi3', .37, .30, { k: [0, 0, .335, 1], x: .580, ay: .06, jikan: 1.9, xs: .20, ws: .36, ys: .44 }), mono('tsutsumi3', .39, .085, { k: [.335, 0, .33, 1], x: .742, ay: .06, jikan: 1.3, okure: .15, isou: 1.2, xs: .52, ws: .38, ys: .17 }), mono('tsutsumi3', .37, .44, { k: [.665, 0, .335, 1], x: .895, ay: .08, jikan: 2.3, okure: .3, isou: 2.1, xs: .82, ws: .36, ys: .50 })],
    kumo: [{ e: 'migi', x: 1.02, y: -.06, w: .56, usu: .1, ware: -.26, oku: .72 }, { e: 'nori', x: .80, y: .78, W: .74, oku: 1 }] },
  'closing-improvement': { x: .735, ten: [.70, -.62], kurasa: [.10, .46, .34], mono: kasa,
    kumo: [{ e: 'nori', x: .80, y: .80, W: .70, usu: .05, mae: 1, oku: 1 }],
    sp: { mono: [mono('nittei', .74, .14, { x: .64, ay: .08, tsuna: 0, jikan: 3.0, kyori: .6, yure: .06, shuuki: 3.6, gen: .5, owari: 4.6 }), mono('nittei', .24, .22, { x: .17, ay: .08, tsuna: 0, jikan: 2.6, kyori: .5, okure: .2, yure: .08, shuuki: 2.6, gen: .5, usu: .2 }), mono('nittei', .17, .60, { x: .30, ay: .08, tsuna: 0, jikan: 2.4, kyori: .5, okure: .3, yure: .09, shuuki: 2.4, gen: .5, usu: .22 })] } },
  'jsox-ipo': { x: .29, ten: [.292, -.02], kurasa: [.80, .93, .05], hikari: [[-.075, .640, .014, 1, 1]], shiro: [.93, 1.0],
    mono: [mono('akari', .36, .115, { x: .292, ay: .03, tsuna: 0, jikan: 1.4, kyori: .5, yure: .05, shuuki: 2.6, xs: .62, ws: .62, ys: .12 })],
    kumo: [{ e: 'migi', x: 1.0, y: .02, w: .70, usu: .02, ware: -.26, oku: .72 }, { e: 'nori', x: .90, y: .60, W: .52, usu: .02, oku: 1 }] },
  'ipo-preparation': { x: .20, ten: [.12, -1.5], kurasa: [.20, .72, .22], hikari: [[.345, 1.6, .035, 1, 1], [.13, .165, .016, .8], [.235, .262, .014, .85]],
    mono: [mono('hashigo', .66, -.17, { x: .205, ay: 0, tsuna: 0, jikan: 1.7, kyori: 1.05, yure: .012, xs: .70, ws: .62, ys: -.20 })],
    kumo: [{ e: 'hidari', x: .02, y: .66, w: .62, mae: 1, ware: .24, oku: 1 }, { e: 'migi', x: 1.04, y: -.16, w: .50, usu: .1, ware: -.26, oku: .72 }] },
  'consolidated-closing': { x: .80, ten: [.60, -.80], kurasa: [.14, .60, .26], mono: [mono('hako3', .84, .10, { x: .775, ay: .075, tsuna: 6, jikan: 2.0, yure: .012, xs: .60, ws: .92, ys: .08 })],
    kumo: [{ e: 'nori', x: .86, y: .79, W: .70, mae: 1, oku: 1 }, { e: 'oku', x: .50, y: .03, w: .40, usu: .2, ura: 1, oku: .72 }] },
  'internal-audit': { x: .5, ten: [.5, -1.7], kurasa: [.55, .90, .10], hikari: [[-3, .432, .006, 1, 1], [.568, 4, .006, 1, 1]], kumo: [], shiro: [.985, 1.0],
    mono: [mono('sagefuri', .33, .40, { x: .5, ay: .055, tsuna: 4, jikan: 1.4, yure: .055, shuuki: 2.4, gen: .62, owari: 5, xs: .5, ws: .44, ys: .22 })], sp: { mono: [mono('sagefuri', .46, .30, { x: .5, ay: .055, tsuna: 4, jikan: 1.4, yure: .10, shuuki: 2.4, gen: .62, owari: 5 })], kumo: [] } },
  'lease-accounting': { x: .735, ten: [.735, -2.4], kurasa: [.12, .58, .30], mono: kagi, hikari: [[-1.2, .485, .03, 1, 1], ...kagi.map(k => [k.x - .017, k.x + .017, .012, .8])],
    kumo: [{ e: 'migi', x: 1.05, y: -.16, w: .52, usu: .1, ware: -.26, oku: .72 }, { e: 'nori', x: .80, y: .80, W: .66, oku: 1 }],
    sp: { mono: kagi.map((k, i) => ({ ...k, x: +(.13 + i * .185).toFixed(3), y: +(k.y * .8 + .10).toFixed(3), w: .30 })) } },
  'outside-cfo': { x: .72, ten: [.72, -.55], kurasa: [.10, .50, .28], mono: seki, hikari: [[-1.6, .60, .05, 1, 1], [.685, .745, .02, .95], [.80, .83, .015, .7]], shiro: [.96, 1.0],
    kumo: [{ e: 'migi', x: 1.02, y: -.09, w: .60, usu: .1, ware: -.26, oku: .72 }, { e: 'umi', x: .5, y: .855, W: 1.10, mae: 1, oku: 1 }],
    sp: { mono: [mono('isu', .46, .36, { x: .16, tsuna: 0, jikan: .01, kyori: 0, yure: 0, katamuki: 0, owari: .1 }), mono('isu', .46, .36, { x: .86, tsuna: 0, jikan: .01, kyori: 0, yure: 0, katamuki: 0, owari: .1 }), mono('isu', .46, .40, { x: .51, ay: .10, tsuna: 0, jikan: 3.0, kyori: .8, okure: .5, yure: .03, shuuki: 2.4, katamuki: .5 })], kumo: [{ e: 'migi', x: 1.02, w: .74, y: -.10, usu: .1, ware: -.2, oku: .72 }, { e: 'umi', x: .5, y: .84, W: 2.0, mae: 1, oku: 1 }] } },
  'fraud-investigation': { x: .70, ten: [.90, -.9], kurasa: [.14, .54, .30], mono: [mono('lantan', .50, .19, { x: .735, ay: .06, jikan: 2.0, yure: .02 })],
    kumo: [{ e: 'nori', x: .73, y: .70, W: .60, oku: 1 }, { e: 'migi', x: 1.04, y: .04, w: .44, usu: .15, ware: -.26, oku: .72 }] },
  aup: { x: .72, ten: [.43, -1.1], kurasa: [.16, .66, .24], mono: [mono('futou', .98, .15, { x: .735, ay: .13, jikan: 1.6, yure: .03, xs: .58, ws: .92, ys: .20 })],
    kumo: [{ e: 'oku', x: .97, y: .02, w: .50, usu: .1, oku: .72 }, { e: 'nori', x: .83, y: .82, W: .60, oku: 1 }] },
  ai: { x: .735, ten: [.80, -1.3], kurasa: [.18, .70, .22], mono: [mono('jabara', .78, -.26, { x: .745, ay: 0, tsuna: 0, jikan: 1.8, kyori: 1.3, yure: .015, xs: .60, ws: .80, ys: -.22 })],
    kumo: [{ e: 'migi', x: 1.04, y: .10, w: .50, usu: .15, ware: -.26, oku: .72 }, { e: 'nori', x: .60, y: .84, w: .40, usu: .05, oku: 1 }] },
  online: { x: .735, ten: [-.14, -.50], kurasa: [.10, .52, .30], hikari: [[-3, .53, .05, 1, 1], [.66, .72, .02, .85], [.84, .87, .016, .8]], mono: [mono('juwaki', .60, .225, { x: .745, ay: .06, tsuna: 3, jikan: 1.4, yure: .03, shuuki: 2.1, katamuki: .22, xs: .62, ws: .62, ys: .20 })],
    kumo: [{ e: 'nori', x: .84, y: .78, W: .62, oku: 1 }] },
  osaka: { x: .745, ten: [.66, -.95], kurasa: [.14, .60, .28], mono: [mono('kaban', .90, .20, { x: .755, ay: .10, jikan: 1.9, yure: .02, xs: .58, ws: .86, ys: .24 })],
    kumo: [{ e: 'migi', x: 1.03, y: -.12, w: .58, usu: .1, ware: -.26, oku: .72 }, { e: 'umi', x: .92, y: .84, W: .92, oku: 1 }] },
  about: { x: .735, hito: { x: .735, y: .125, h: 1.16, kyori: .14, iro: 1, hajime: 1 }, sp: { hito: { x: .56, y: .13, h: 1.02 } },
    kumo: [{ e: 'nori', x: .843, y: .705, w: 1.45, noru: 1 }, { e: 'oku', x: 1.075, y: .722, w: 1.23, mae: 1, ware: -.2, oku: 1.1 }] },
  profile: { x: .27, ten: [.20, -.42], kurasa: [.10, .52, .34], hikari: [[.455, 2.6, .04, 1, 1], [.11, .56, .04, 1], [-.03, .02, .02, .7]], hito: { x: .262, y: .135, h: 1.02, kyori: .14, iro: 1, hajime: 1 }, sp: { hito: { x: .46, y: .13, h: 1.02 } },
    kumo: [{ e: 'hidari', x: .02, y: -.08, w: .66, usu: .1, ware: .26, oku: .72 }, { e: 'nori', x: .345, y: .69, w: 1.16, noru: 1 }, { e: 'hidari', x: -.03, y: .70, w: 1.02, mae: 1, ware: .2, oku: 1.1 }] },
  office: { x: .84, ten: [.84, -1.7], kurasa: [.16, .66, .22], hikari: [[-1.2, .565, .04, 1, 1], [.70, .735, .016, .8], [.925, .955, .014, .85]], mono: [mono('hyousatsu', .43, -.115, { x: .845, ay: .03, tsuna: 0, jikan: 1.6, kyori: 1.2, yure: .008, xs: .74, ws: .40, ys: -.06 })],
    kumo: [{ e: 'nori', x: .69, y: .72, w: .46, oku: 1 }, { e: 'migi', x: 1.03, y: .52, w: .34, usu: .1, mae: 1, ware: -.1, oku: 1 }] },
  candidate: { x: .735, ten: [.735, -1.3], kurasa: [.12, .56, .30], mono: [mono('sekifuda', .92, .22, { ay: .16, jikan: 1.6, yure: .012, xs: .58, ws: .94, ys: .26 })],
    kumo: [{ e: 'nori', x: .75, y: .66, W: .74, oku: 1 }, { e: 'migi', x: 1.03, y: -.10, w: .50, usu: .1, ware: -.26, oku: .72 }] },
  auditor: { x: .735, ten: [.62, -.95], noru: { y: .20, h: .60, kyori: .30 }, mono: [mono('isu', .42, .275, { x: .755, ay: .10, tsuna: 0, noru: 1, yure: 0, jikan: 6.7 })],
    kumo: [{ e: 'oku', x: .60, y: .13, w: .30, usu: .35, oku: .72 }, { e: 'nori', x: .765, y: .585, w: .72, noru: 1, mae: 1 }] },
  'outside-auditor': { x: .735, ten: [.755, -.36], kurasa: [.42, .80, .16], hikari: [[-1.6, .475, .02, 1, 1], ...suji], mono: [mono('sekifuda0', .60, .40, { x: .755, ay: .16, jikan: 1.8, yure: .02, xs: .60, ws: .80, ys: .30 })],
    kumo: [{ e: 'nori', x: .765, y: .70, W: .56, oku: 1 }] },
};
