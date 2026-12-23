// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// ここは土台。版面の骨子は kimari.md の「種類ごとの版面」。部品は bubun.mjs から取って使う
import { buhinKyotsu, narabi, setsu as setsu0 } from './bubun.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = { ...buhinKyotsu };
export const setsu = (p, s, H) => setsu0(p, s, H);
export const page = (p, H) => narabi(p, H);
