// 下層の型（業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact）
// page の先頭の shitaku(p, H) は消さない。題と節の題が、これで軸にぶら下がる。返す文字列は、最後に shiage(…, H) を通す
import { shitaku, ookiiTen, buhinKyotsu, ateru, shiage } from './ten.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = { ...buhinKyotsu };
export const page = (p, H) => {
  shitaku(p, H);
  return shiage(ateru(p, H), H);          // 既定の並び。種類ごとに、ここから組みかえていく（最後は shiage を通す）
};
