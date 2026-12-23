// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import * as N from './noren.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
export const page = (p, H) => { N.totonoeru(p); return H.main(p); };      // totonoeru：題を、のれんの枚ごとに割る（必ず先頭で呼ぶ）
