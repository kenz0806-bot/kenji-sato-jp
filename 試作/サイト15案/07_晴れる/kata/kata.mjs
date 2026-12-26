// 下層の入口。業務の側（gyoumu.mjs）と、読む側（yomu.mjs）に分けてある。片方が書きかけで壊れていても、もう片方は書き出せる
const yomikomu = async f => { try { return await import(f + '?t=' + Date.now()); } catch (e) { return { kowareta: `${f} が読み込めない：${String(e.stack || e).split('\n').slice(0, 2).join(' ')}` }; } };
const gyoumu = await yomikomu('./gyoumu.mjs'), yomu = await yomikomu('./yomu.mjs');
import { ATAMA, nb } from './kotoba.mjs';
const YOMU = new Set(['note-ichiran', 'note', 'mihon', 'shirase', 'chizu', 'nashi']);
const dochira = p => { const m = YOMU.has(p.shurui) ? yomu : gyoumu; if (m.kowareta) throw new Error(m.kowareta); return m; };
export const css = p => dochira(p).css || [];
export const js = p => dochira(p).js || [];
export const buhin = p => dochira(p).buhin || {};
export const setsu = (p, s, H) => dochira(p).setsu ? dochira(p).setsu(p, s, H) : H.setsu0(p, s);
// 本文の写真は、近づいてから読む（最初の画面の写真は、すぐ読む）
export const page = (p, H) => {
  const h0 = (dochira(p).page && dochira(p).page(p, H)) ?? H.main(p), h = ATAMA[p.name] ? h0.replace(/<\/h1>(?:<p class="d-dai2">.*?<\/p>)?/s, m => `${m}<p class="d-dai2 d-uri">${nb(ATAMA[p.name])}</p>`) : h0, i = h.indexOf('class="d-hon"');
  return i < 0 ? h : h.slice(0, i) + h.slice(i).replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ');
};
