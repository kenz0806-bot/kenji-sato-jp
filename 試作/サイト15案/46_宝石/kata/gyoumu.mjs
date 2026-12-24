// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { readFileSync } from 'node:fs';
import { kumu } from './atama.mjs';
const { soe } = JSON.parse(readFileSync(new URL('./an.json', import.meta.url), 'utf8'));
export const css = ['css/zu.css'], js = ['js/waza.js'];
export const buhin = {};
// 題のすぐ下に、1行を添える。5ページだけ
export const page = (p, H) => kumu(p, H, soe[p.name]);
