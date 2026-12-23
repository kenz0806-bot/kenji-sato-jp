// 書き出すときに、島を計算して、動かない絵（SVG）にする。js/shima.js と同じ式。使い方は kata/kimari.md の9-3
import fs from 'node:fs'; import vm from 'node:vm';
if (!globalThis.Shima) vm.runInThisContext(fs.readFileSync(new URL('../js/shima.js', import.meta.url), 'utf8'));
export const Shima = globalThis.Shima;
// 等高線だけの地形図。T＝Shima.chikei(...) の返り、o={ kara, made（何段めから何段めまで）, ma（間引き。2〜3で軽い）, at（svg の属性） }
export const sen = (T, o = {}) => {
  let s = ''; for (let c = o.kara || 1; c <= (o.made || 20); c++) { const d = Shima.michi(Shima.tokosen(T, c + .01), 1, o.ma || 2); if (d) s += `<path d="${d}" class="${c % 5 ? 'sen' : 'sen5'}"/>`; }
  return `<svg class="shima-sen" viewBox="0 0 ${T.w} ${T.h}" aria-hidden="true"${o.at || ''}>${s}</svg>`;
};
// 水のある動かない島。w＝水位（0〜20）
export const e = (T, w, at) => Shima.e(T, w, at);
