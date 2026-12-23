// この案の言葉。書き出し・続き・続きの一文・売り方の文は、ここだけに置く。替えるときも、ここだけを直す。
//   替えたあと：1) node kata/kotoba.mjs … トップの見出しと、書く欄の前の言葉（index.html の目印 kotoba の間）が入れ替わる
//             2) 共有の絵 img/ogp.png を撮り直す（やり方は kata/moushiokuri.md）
//   404 と印刷には、この言葉を出していない
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const KOTOBA = {
  kakidashi: ['佐藤健司が', 'いれば、'],
  tsuzuki: [['どこまで', '聞かれても、'], ['平気。']],     // 外側が行、内側が折れてよい所
  jimusho: '佐藤健司公認会計士事務所',                  // 題のそばの小さな1行（短い書き出しには、必ず添える）
  shikaku: '公認会計士・税理士',
  ichibun: '',                                        // 続きの一文。設計書に入ったら書く
  uri: []                                             // 売り方の文。トップの階ごとに { kai: 'works', bun: '…' }
};
export const kakidashi = KOTOBA.kakidashi.join(''), tsuzuki = KOTOBA.tsuzuki.flat().join('');
const w = a => a.map(t => `<span>${t}</span>`).join('');
export const h1 = `<small class="mei">${KOTOBA.jimusho}</small><span class="lead">${KOTOBA.kakidashi.join('<wbr>')}</span><span class="ans">${KOTOBA.tsuzuki.map(w).join('<br>')}</span>`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = fileURLToPath(new URL('../index.html', import.meta.url)); let t = readFileSync(f, 'utf8'), n = 0;
  for (const [na, s] of [['h1', h1], ['rest', KOTOBA.kakidashi.join('<wbr>')]]) t = t.replace(new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`), (m, a, b) => { n++; return a + s + b; });
  writeFileSync(f, t); console.log(`index.html の ${n} か所を「${kakidashi}${tsuzuki}」に入れ替えた`);
}
