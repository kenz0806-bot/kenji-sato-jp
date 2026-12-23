// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// ここは土台。版面の骨子は kimari.md の「種類ごとの版面」。部品は bubun.mjs から取って使う
import { buhinKyotsu, narabi, setsu as setsu0 } from './bubun.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = { ...buhinKyotsu };
export const setsu = (p, s, H) => setsu0(p, s, H);
export const page = (p, H) => narabi(p, H);
