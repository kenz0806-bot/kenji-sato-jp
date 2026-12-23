// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { honbun } from './bubun.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
export const page = (p, H) => honbun(H.main(p), p);
