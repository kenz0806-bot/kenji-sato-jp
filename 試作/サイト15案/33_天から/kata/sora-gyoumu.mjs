// 業務の側の、頭の空。1ページ1行。書き方は kimari.md の「空の値」
const mono = (e, w, y, o = {}) => ({ e, x: .735, y, w, ...o });
export default {
  services: { x: .73, mono: [mono('tsutsumi3', .30, -.02, { k: [0, 0, .335, 1], x: .585, y: .40, ay: .06, jikan: 1.9, xs: .20, ws: .34, ys: .42 }), mono('tsutsumi3', .32, -.02, { k: [.335, 0, .33, 1], x: .745, y: .20, ay: .06, jikan: 1.3, okure: .15, isou: 1.2, xs: .54, ws: .36, ys: .20 }), mono('tsutsumi3', .30, -.02, { k: [.665, 0, .335, 1], x: .895, y: .47, ay: .08, jikan: 2.3, okure: .3, isou: 2.1, xs: .84, ws: .34, ys: .50 })] },
  'closing-improvement': { x: .735, mono: [mono('nittei', .74, -.03, { ay: .08, tsuna: 0, jikan: 3.2, kyori: .62, yure: .07, shuuki: 3.6, gen: .5, owari: 5, ws: .80 })] },
  'jsox-ipo': { x: .74, mono: [mono('akari', .62, .20, { ay: .13, jikan: 1.5, yure: .06, shuuki: 2.6 })], kurasa: [.42, .84, .20] },
  'ipo-preparation': { x: .735, mono: [mono('hashigo', .46, -.10, { ay: 0, tsuna: 0, jikan: 1.7, kyori: 1.05, yure: .02 })] },
  'consolidated-closing': { x: .74, mono: [mono('hako3', .62, .10, { ay: .09, jikan: 1.8, yure: .015 })] },
  'internal-audit': { x: .735, mono: [mono('sagefuri', .42, .10, { ay: .07, tsuna: 3, jikan: 1.4, yure: .075, shuuki: 2.4, gen: .62, owari: 5 })] },
  'lease-accounting': { x: .735, mono: [mono('kagi', .58, .12, { ay: .06, tsuna: 4, jikan: 1.3, yure: .05, shuuki: 1.7 })] },
  'outside-cfo': { x: .735, mono: [mono('isu', .56, .12, { ay: .10, jikan: 2.2, yure: .015 })] },
  'fraud-investigation': { x: .735, mono: [mono('lantan', .50, .13, { ay: .06, jikan: 2.0, yure: .02 })] },
  aup: { x: .74, mono: [mono('futou', .66, .24, { ay: .13, jikan: 1.6, yure: .04 })] },
  ai: { x: .735, mono: [mono('jabara', .46, .02, { ay: .07, jikan: 1.8, yure: .02 })] },
  online: { x: .735, mono: [mono('juwaki', .52, .12, { ay: .06, tsuna: 3, jikan: 1.4, yure: .08, shuuki: 2.1 })] },
  osaka: { x: .74, mono: [mono('kaban', .68, .20, { ay: .10, jikan: 1.9, yure: .02 })] },
  about: { x: .735, hito: { x: .735, y: .165, h: .90, kyori: .27, iro: 1 } },
  profile: { x: .735, hito: { x: .735, y: .165, h: .90, kyori: .27, iro: 1 } },
  office: { x: .735, mono: [mono('hyousatsu', .32, .06, { ay: .04, tsuna: 4, jikan: 1.6, yure: .02 })] },
  candidate: { x: .74, mono: [mono('sekifuda', .70, .30, { ay: .16, jikan: 1.6, yure: .02 })] },
  auditor: { x: .735, noru: { y: .20, h: .60, kyori: .30 }, mono: [mono('isu', .50, .205, { ay: .10, tsuna: 0, noru: 1, yure: 0, jikan: 6.7 })],
    kumo: [{ e: 'migi', x: 1.0, y: -.05, w: .60, usu: .1, ware: -.26, oku: .72 }, { e: 'umi', x: .74, y: .87, W: .95, oku: 1 }, { e: 'nori', x: .745, y: .555, w: .74, noru: 1, mae: 1 }] },
  'outside-auditor': { x: .735, mono: [mono('rupe', .54, .12, { ay: .05, jikan: 1.5, yure: .05 })] },
};
