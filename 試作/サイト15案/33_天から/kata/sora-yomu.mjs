// 読む側の、頭の空。1ページ1行。書き方は kimari.md の「空の値」
const mono = (e, w, y, o = {}) => ({ e, x: .76, y, w, ...o });
export default {
  journal: { x: .74, mono: Array.from({ length: 10 }, (_, i) => mono('kami', .15 + .05 * ((i * 7) % 5) / 4, 0, { ay: .04, x: .54 + .043 * i, y: .10 + .46 * ((i * 3) % 10) / 10, tsuna: 2.4, jikan: 1.1 + .13 * ((i * 3) % 10), okure: .05 * i, isou: i, yure: .035, xs: .08 + .094 * i, ws: .22, ys: .08 + .46 * ((i * 3) % 10) / 10 })) },
  'close-faster': { x: .76, mono: [mono('tokei', .56, .12, { ay: .06, tsuna: 4, jikan: 1.5, yure: .07, shuuki: 2.0 })] },
  'closing-outsourcing': { x: .76, mono: [mono('nimotsu', .58, .12, { ay: .06, jikan: 1.8, yure: .02 })] },
  'consolidation-package': { x: .76, mono: [mono('hikidashi', .62, .22, { ay: .10, jikan: 1.7, yure: .015 })] },
  'intercompany-balances': { x: .76, mono: [mono('warifu', .58, .16, { ay: .10, jikan: 1.7, yure: .02 })] },
  'subsidiary-closing': { x: .76, mono: [mono('tsumiki', .42, .02, { ay: .02, jikan: 1.7, yure: .02 })] },
  'accounting-changes-2027': { x: .76, mono: [mono('himekuri', .56, .14, { ay: .08, jikan: 1.5, yure: .04 })] },
  'jsox-guide': { x: .76, mono: [mono('kusari', .36, .00, { ay: .02, tsuna: 4, jikan: 1.4, yure: .03 })] },
  'jsox-outsourcing': { x: .76, mono: [mono('kassha', .46, .08, { ay: .05, jikan: 1.6, yure: .02 })] },
  'ipo-audit-prep': { x: .76, mono: [mono('shorui', .52, .12, { ay: .06, jikan: 1.6, yure: .03 })] },
  'ipo-internal-control': { x: .76, mono: [mono('itomaki', .48, .10, { ay: .08, tsuna: 2, jikan: 1.5, yure: .05 })] },
  'sample-closing': { x: .74, mono: [mono('hyou', .90, .135, { x: .725, ay: .04, tsuna: 0, jikan: 2.4, kyori: 1.0, yure: 0, ws: .86 })] },
  'sample-jsox': { x: .74, mono: [mono('hyou', .84, .135, { x: .735, ay: .04, tsuna: 0, jikan: 2.4, kyori: 1.0, yure: 0, ura: 1, ws: .80 })] },
  news: { x: .76, mono: [mono('fuda', .40, .12, { ay: .12, tsuna: 3, jikan: 1.3, yure: .08, shuuki: 1.9 })] },
  sitemap: { x: .76 },
  404: { x: .735, mono: [mono('wappa', .26, .52, { ay: .09, jikan: 3.4, kyori: 1.0, okure: 1.2, yure: .03 })] },
};
