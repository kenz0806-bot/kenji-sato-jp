// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// ここは出発点。O.main は「幅いっぱいの題と相談文の帯」の頭＋既定の並び。kata/kimari.md の版面の骨子にそって、種類ごとに作り込む
import * as O from './obi.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
export const page = (p, H) => O.main(p, H);
