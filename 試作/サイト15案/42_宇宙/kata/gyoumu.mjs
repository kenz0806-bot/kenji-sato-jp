// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { readFileSync } from 'node:fs';
import { ireru } from './obi.mjs';
const { soe } = JSON.parse(readFileSync(new URL('./an.json', import.meta.url), 'utf8'));
export const css = ['css/obi.css'], js = ['js/obi.js'];
export const buhin = {};
// 題のすぐ下に、1行を添える。5ページだけ
export const page = (p, H) => ireru(p, naka(p, H));
const naka = (p, H) => soe[p.name] ? H.main(p).replace(/<\/h1>(<p class="d-dai2">.*?<\/p>)?/, m => `${m}<p class="d-soe">${soe[p.name]}</p>`) : H.main(p);
