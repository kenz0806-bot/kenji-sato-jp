// ページごとの面。色・立てる1語（「|」は、スマホで折る所）・灯りの向き。厚み・浮き・目は、中身の字数と節の数から出す
import { go, haba, okisa } from './katachi.mjs';
const T = {
  services: ['#574B6A', '一緒に'], 'closing-improvement': ['#20576C', '説明|できる'], 'consolidated-closing': ['#345474', 'たどれる'], 'jsox-ipo': ['#29513E', '絞る'],
  'ipo-preparation': ['#6F3B4B', '開示|できる', 1], 'lease-accounting': ['#255C62', 'リース'], 'internal-audit': ['#405A42', '誰も|悪者に|ならない'], 'outside-cfo': ['#624864', '決められる'],
  aup: ['#385E55', '結果'], ai: ['#545479', '判断'], 'fraud-investigation': ['#4B5455', '事実'], online: ['#544F6D', '全国'], osaka: ['#60506A', '訪問'],
  'close-faster': ['#DCEAF0', '勝負は|ついて|います'], 'closing-outsourcing': ['#DCEBEF', '会社に|残ります'], 'consolidation-package': ['#E1EDF6', '金額で|決める'], 'intercompany-balances': ['#E1EBF5', '18万円'],
  'subsidiary-closing': ['#DBEAEC', '小規模'], 'accounting-changes-2027': ['#E0E6F2', '2027'], 'jsox-guide': ['#DDEAE3', '当たり前|のこと'], 'jsox-outsourcing': ['#E3EDE3', '経営者|です'],
  'ipo-audit-prep': ['#F2E4EA', '直前|2期分', 1], 'ipo-internal-control': ['#F3E3E5', 'いまの|流れ'], 'sample-closing': ['#DBE8F0', '逆算'], 'sample-jsox': ['#DEEDE9', '優先度'],
  about: ['#C7CBD1', '足さない'], office: ['#C9CFD3', '40449'], journal: ['#D5DDDD', 'そんな|とき'], profile: ['#DBDAE1', '約9年'], sitemap: ['#D9DDE3', 'すべて'], news: ['#E3E1DA', '12.21'], 404: ['#E5E9EF', ''],
  contact: ['#EEF1F5', 'ひと言でも'], auditor: ['#1B1D22', '独立', 1], candidate: ['#1D2925', '伝え|続ける', 1], 'outside-auditor': ['#2C2329', '就任前', 1], index: ['#EEF1F5', '助かる。'],
};
const kagayaki = h => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
/* 面の値。p は書き出しの道具のページ */
export const men = p => {
  const [iro, g, migi] = T[p.name] || T.index, ji = p.name === 'index' ? 1656 : p.jisuu || 0, atsumi = .2 + ji * .000113, kudari = g ? g.split('|') : [], moji = kudari.join('');
  const tate = moji && 350 / haba(moji) < 76;                                                                                          // スマホで折るか
  return { iro, moji, kudari, tate, koi: kagayaki(iro) < .3, migi: !!migi, ji, atsumi, uki: +(5 + atsumi * 7.8).toFixed(1), me: +(2 + (p.setsu || []).length * .3).toFixed(1), haba: moji ? haba(moji) : 0, habaSp: moji ? Math.max(...(tate ? kudari : [moji]).map(x => haba(x))) : 0, okisa: moji ? okisa(moji, 1328, 340) : 0 };
};
/* 下層の頭の帯。e＝その上に足す絵（SVG の文字列。data-h を付けた形が立つ）、soe＝添える1行 */
export const obi = (p, { e = '', soe = '', okori = 'hito' } = {}) => {
  const m = men(p);
  return `<div class="men men-a${m.tate ? ' men-tate' : ''}" style="--w1:${m.haba.toFixed(3)};--w2:${m.habaSp.toFixed(3)};--n:${m.tate ? m.kudari.length : 1}">
<div class="ka" data-ka="ba" data-me="${m.me}" data-okori="${okori}"${m.migi ? ' data-muki="migi"' : ''}${m.iro === T.index[0] ? ' data-fuchi="0 0 40 0"' : ''}></div>
${m.moji ? `<div class="men-go" aria-hidden="true">${(m.tate ? m.kudari : [m.moji]).map(x => go(x, { h: m.uki })).join('')}</div>` : ''}${e}${soe ? `<p class="men-soe">${soe}</p>` : ''}
</div>`;
};
/* css/kihon.css に入る、行き先ごとの色（data-p が付いた要素で使える）：--k 面の色、--ki その上の字の色、--ka 厚み（px） */
export const iroCss = P => Object.keys(T).filter(n => P[n]).map(n => { const m = men(P[n]); return `[data-p="${n}"]{--k:${m.iro};--ki:${m.koi ? '#FAFBFC' : '#111214'};--ka:${Math.round(3 + (m.ji / 7072) * 15)}px;--kj:${m.ji}}`; }).join('\n') + `\n${Object.keys(T).filter(n => T[n][2]).map(n => `html[data-p="${n}"]`).join(',')}{--mx:-1}\n${Object.keys(T).filter(n => P[n] && men(P[n]).koi).map(n => `html[data-p="${n}"]`).join(',')}{--koi:1}`;
