// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { readFileSync } from 'node:fs';
import * as naka from './naka.mjs';
const { soe } = JSON.parse(readFileSync(new URL('./an.json', import.meta.url), 'utf8')), N = p => naka.NAKA[p.name];
export const an = p => N(p) ? naka.an : {};
export const css = p => N(p) ? naka.css : [], js = p => N(p) ? naka.js : [];
export const buhin = p => N(p) ? naka.buhin : {};
export const setsu = (p, s, H) => N(p) ? naka.setsu(p, s, H) : H.setsu0(p, s);
// 題のすぐ下に、1行を添える。4ページだけ
export const page = (p, H) => N(p) ? naka.page(p, H) : soe[p.name] ? H.main(p).replace(/<\/h1>(<p class="d-dai2">.*?<\/p>)?/, m => `${m}<p class="d-soe">${soe[p.name]}</p>`) : H.main(p);
