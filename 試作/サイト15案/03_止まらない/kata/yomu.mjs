// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { kire, shiage } from './ji.mjs';                          // kire：題を正しい所で折る。shiage：折らない語と、1行だけのリンク（kimari.md の「文字の折れ方」）
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
export const page = (p, H) => { kire(H); return shiage(H.main(p)); };
