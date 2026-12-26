// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { soe } from './kotoba.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
// 題のすぐ下に、確定版の1行（kotoba.mjs の soe）を添える。5ページだけ
export const page = (p, H) => soe[p.name] ? H.main(p).replace(/<\/h1>(<p class="d-dai2">.*?<\/p>)?/, m => `${m}<p class="d-soe">${soe[p.name]}</p>`) : H.main(p);
