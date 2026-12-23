// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { honbun } from './bubun.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
export const page = (p, H) => honbun(H.main(p), p);
