// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { erabu } from './hone.mjs';
import { figure } from './zu.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = { figure };
export const page = (p, H) => erabu(p, H);
