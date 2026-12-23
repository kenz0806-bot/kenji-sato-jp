// 下層の2人が使う、版面の骨。import { jinuno } from './hone.mjs'
// 字の布の面。gyou ＝ 行の配列（1行は PC 11字、スマホ 11字まで。長いほど字が小さくなる）、sp ＝ スマホの分け方（省ける）。
// 高さは糸の間隔いくつ分かで決まり、js が動く前から場所が取れている。文そのものは、必ず近くに DOM の字で置く（これは飾り）
const wariate = (G, hiroi) => { const hp = hiroi ? 32 : 20, zen = 12 * hp, yo = hp / 2, r = Math.min(hiroi ? 46 : 34, Math.floor((zen - yo * 2) / Math.max(...G.map(t => t.length)))), ai = Math.round(r * .34), ue = Math.round(hp * .42); return (G.length * r + (G.length - 1) * ai + ue * 2 + 1) / hp; };
export const jinuno = (gyou, sp, fuda) => `<div class="ori j" data-jinuno="${gyou.join('/')}"${sp ? ` data-sp="${sp.join('/')}"` : ''} style="--jh:${(wariate(gyou, true) + 1.9).toFixed(3)};--js:${(wariate(sp || gyou, false) + 2.2).toFixed(3)}" aria-hidden="true"></div>${fuda ? `\n<p class="j-bun"><span>${fuda}</span>${gyou.join('')}</p>` : ''}`;
