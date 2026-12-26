// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { ireru } from './obi.mjs';
export const css = ['css/obi.css'], js = ['js/obi.js'];
export const buhin = {};
export const page = (p, H) => ireru(p, H.main(p));
