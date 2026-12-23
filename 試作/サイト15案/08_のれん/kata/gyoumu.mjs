// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import * as N from './noren.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
export const page = (p, H) => {
  N.totonoeru(p);                                                          // 題を、のれんの枚ごとに割る（必ず先頭で呼ぶ）
  if (p.name === 'about') { const hito = N.daihyou(p, H); return H.main(p).replace('</header>', hito + '</header>'); }      // 写真と一文を、布の左に
  return H.main(p);
};
