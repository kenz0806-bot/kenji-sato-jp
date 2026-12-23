// 下層の入口。業務の側（gyoumu.mjs）と、読む側（yomu.mjs）に分けてある。片方が書きかけで壊れていても、もう片方は書き出せる
import { SOE } from './kotoba.mjs';
const yomikomu = async f => { try { return await import(f + '?t=' + Date.now()); } catch (e) { return { kowareta: `${f} が読み込めない：${String(e.stack || e).split('\n').slice(0, 2).join(' ')}` }; } };
const gyoumu = await yomikomu('./gyoumu.mjs'), yomu = await yomikomu('./yomu.mjs');
const YOMU = new Set(['note-ichiran', 'note', 'mihon', 'shirase', 'chizu', 'nashi']);
const dochira = p => { const m = YOMU.has(p.shurui) ? yomu : gyoumu; if (m.kowareta) throw new Error(m.kowareta); return m; };
export const css = p => dochira(p).css || [];
export const js = p => dochira(p).js || [];
export const buhin = p => dochira(p).buhin || {};
export const setsu = (p, s, H) => dochira(p).setsu ? dochira(p).setsu(p, s, H) : H.setsu0(p, s);
const soeru = (h, s) => h && s ? h.replace('<div class="d-lead"', `<p class="d-soe">${s}</p><div class="d-lead"`) : h;      // 題に1行を添える
export const page = (p, H) => dochira(p).page ? soeru(dochira(p).page(p, H), SOE[p.name]) : null;
