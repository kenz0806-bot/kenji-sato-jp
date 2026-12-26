// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { main1 } from './atama.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
export const page = (p, H) => main1(p, H);
