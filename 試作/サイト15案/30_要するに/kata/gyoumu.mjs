// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { hone, hitoNoPage } from './hone.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
export const page = (p, H) => {
  if (['about', 'profile', 'candidate'].includes(p.name)) return hitoNoPage(p, H);
  return hone(p, H, p.name === 'contact' ? { tabaNashi: true, bunDake: true } : {});
};
