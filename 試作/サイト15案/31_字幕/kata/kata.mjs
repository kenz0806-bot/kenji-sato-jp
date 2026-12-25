// 下層の入口。業務の側（gyoumu.mjs）と、読む側（yomu.mjs）に分けてある。片方が書きかけで壊れていても、もう片方は書き出せる
const yomikomu = async f => { try { return await import(f + '?t=' + Date.now()); } catch (e) { return { kowareta: `${f} が読み込めない：${String(e.stack || e).split('\n').slice(0, 2).join(' ')}` }; } };
const gyoumu = await yomikomu('./gyoumu.mjs'), yomu = await yomikomu('./yomu.mjs');
const YOMU = new Set(['note-ichiran', 'note', 'mihon', 'shirase', 'chizu', 'nashi']);
const dochira = p => { const m = YOMU.has(p.shurui) ? yomu : gyoumu; if (m.kowareta) throw new Error(m.kowareta); return m; };
const ichimai = (x, p) => typeof x === 'function' ? x(p) : x;   // ページごとに変えたい時は、関数で書く
export const an = p => ichimai(dochira(p).an, p) || {};
export const css = p => ichimai(dochira(p).css, p) || [];
export const js = p => ichimai(dochira(p).js, p) || [];
export const buhin = p => ichimai(dochira(p).buhin, p) || {};
export const setsu = (p, s, H) => dochira(p).setsu ? dochira(p).setsu(p, s, H) : H.setsu0(p, s);
export const page = (p, H) => dochira(p).page ? dochira(p).page(p, H) : null;
