// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { honbun } from './bubun.mjs';
import { atama } from './kotoba.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
// 題のすぐ下に、1行を添える（決算・内部統制・IPO・お問い合わせ・事務所について）
const soe = (html, p, H) => atama[p.name] ? html.replace(/<\/h1>(?:<p class="d-dai2">[\s\S]*?<\/p>)?/, m => `${m}<p class="d-soe" data-fuchi>${H.dai(atama[p.name])}</p>`) : html;
export const page = (p, H) => soe(honbun(H.main(p), p), p, H);
