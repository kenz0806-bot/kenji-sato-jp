// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// ここは出発点。O.main は「幅いっぱいの題と相談文の帯」の頭＋既定の並び。kata/kimari.md の版面の骨子にそって、種類ごとに作り込む
import * as O from './obi.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
export const page = (p, H) => O.main(p, H);
