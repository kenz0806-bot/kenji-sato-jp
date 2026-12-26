// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { URI } from './kotoba.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
// 題のすぐ下に、その面の1行を小さく添える
export const page = (p, H) => { const t = URI.atama[p.name], h = H.main(p); return t ? h.replace('<div class="d-lead">', `<p class="d-uri">${t}</p><div class="d-lead">`) : h; };
