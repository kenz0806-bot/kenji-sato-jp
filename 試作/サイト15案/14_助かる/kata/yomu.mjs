// 読む側：journal・記事10本・見本2つ・news・sitemap・404
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
// 代表ノート：立てる1語を2行に組んで、本棚の左、棚の上に立たせる（本棚は 共通/hondana.json）
import { go } from './katachi.mjs';
export const e = { journal: (p, H, m) => `<div class="men-go hd-go" aria-hidden="true">${['そんな', 'とき'].map(x => go(x, { h: m.uki })).join('')}</div>` };
export const page = (p, H) => H.main(p);
