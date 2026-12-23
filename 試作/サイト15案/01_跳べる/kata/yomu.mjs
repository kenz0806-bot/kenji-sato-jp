// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { musubi } from './zu.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
export const page = (p, H) => musubi(H.main(p), H, p);   // どのページも、返す前に musubi を通す
