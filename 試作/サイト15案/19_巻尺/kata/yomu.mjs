// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { kao, hon, ita, dougu, KAZU, HG } from './hagane.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
export const buhin = {};
// close-faster：1つめの節の最後に、5つの日付の道具を置く（トップと同じ部品。トップの完全版にするのは、この下の文と並べ方）
export const setsu = (p, s, H) => p.name === 'close-faster' && s.id === 's1' ? H.setsu0(p, s).replace(/<\/div>\s*<\/section>\s*$/, m => dougu() + m) : H.setsu0(p, s);
export const page = (p, H) => hon(p, H);
