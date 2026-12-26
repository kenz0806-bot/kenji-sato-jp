// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { erabu } from './hone.mjs';
import { figure } from './zu.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = { figure };
export const page = (p, H) => erabu(p, H);
