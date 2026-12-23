// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { musubi } from './zu.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
export const page = (p, H) => musubi(H.main(p), H, p);   // どのページも、返す前に musubi を通す
