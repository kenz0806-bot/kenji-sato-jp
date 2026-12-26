// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { hone } from './hone.mjs';
import * as Z from './zu.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
// 図は、名前（b.moto）ごとに描く。ここに無い名前は、文だけの既定の形で出る
const ZU = { ito: () => '',   // 言葉の無い飾りの絵は、出さない
  venn: (b, H, moto) => Z.futatsu(b, moto, ['構造を見つける', 'Key Structure'], ['足さない', 'Keep it Simple'], 'Key Structure（構造を見つける）と Keep it Simple（足さない）の二つが重なるところに、明かり') };
export const buhin = {
  figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H, moto) : moto(b),
  steps: (b, H, moto) => b.role === 'schedule' ? Z.koutei(b) : moto(b),
  person: (b, H, moto) => moto({ ...b, deco: undefined }),        // いまのサイトの飾りの絵は使わない
};
const SORA = { jimusho: 'yoake', hito: 'yoake', soudan: 'shirami' };   // 事務所と人は明け方、相談は白みはじめ。ほかは夜
export const page = (p, H) => hone(p, H, { sora: SORA[p.shurui] });
