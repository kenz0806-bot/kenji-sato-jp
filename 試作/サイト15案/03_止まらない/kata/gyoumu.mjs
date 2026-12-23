// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { kire, shiage } from './ji.mjs';                          // kire：題を正しい所で折る。shiage：折らない語と、1行だけのリンク（kimari.md の「文字の折れ方」）
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
export const page = (p, H) => { kire(H); return shiage(H.main(p)); };
