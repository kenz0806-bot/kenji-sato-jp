// 下層の入口。業務の側（gyoumu.mjs）と、読む側（yomu.mjs）に分けてある。片方が書きかけで壊れていても、もう片方は書き出せる
const yomikomu = async f => { try { return await import(f + '?t=' + Date.now()); } catch (e) { return { kowareta: `${f} が読み込めない：${String(e.stack || e).split('\n').slice(0, 2).join(' ')}` }; } };
const gyoumu = await yomikomu('./gyoumu.mjs'), yomu = await yomikomu('./yomu.mjs');
const YOMU = new Set(['note-ichiran', 'note', 'mihon', 'shirase', 'chizu', 'nashi']);
const dochira = p => { const m = YOMU.has(p.shurui) ? yomu : gyoumu; if (m.kowareta) throw new Error(m.kowareta); return m; };
export const css = p => dochira(p).css || [];
export const js = p => dochira(p).js || [];
export const buhin = p => dochira(p).buhin || {};
export const setsu = (p, s, H) => dochira(p).setsu ? dochira(p).setsu(p, s, H) : H.setsu0(p, s);
// 書き出す前の仕上げ：節の中の写真は、近くまで来てから読む（頭の写真は、すぐ読む）。説明文のある図からは role を外す（図と説明文の組は、それだけで伝わる）
const ato = h => { if (typeof h !== 'string') return h; const i = h.indexOf('</header>');
  if (i >= 0) h = h.slice(0, i) + h.slice(i).replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" ');
  return h.replace(/<figure\b[^>]*>(?:(?!<\/figure>)[\s\S])*?<figcaption/g, m => m.replace(/^<figure\b[^>]*>/, t => t.replace(/ role="group"/, ''))); };
export const page = (p, H) => dochira(p).page ? ato(dochira(p).page(p, H)) : null;
