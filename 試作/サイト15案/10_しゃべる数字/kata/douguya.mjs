// 下層の型でくり返し使う形。kata/gyoumu.mjs と kata/yomu.mjs から読む。見た目は css/kihon.css
//   import { SUJI } from './suji.mjs';
//   import { kao, tape, mado, buntan, kagi, den } from './douguya.mjs';
import { SUJI, yomi } from './suji.mjs';
import { denHTML, MADO, gaso, katachi } from '../js/dentaku.js';
void katachi;

// このページの電卓（数字→言葉）。o で上書きできる：den('about', { iro: 'kami' })
export const den = (na, o = {}) => SUJI[na] ? denHTML({ ...SUJI[na], yomi: yomi(na), ...o }) : '';

// 題。見本の2ページは、うしろの「説明用サンプル」だけ小さく組む（文字は変えない）
const dai = (p, H) => H.dai1(p).replace(/<span class="nb">([^<]*?)(説明用サンプル)<\/span>/, '<span class="nb">$1</span><small class="nb">$2</small>');
// 題のいちばん長い文節の字数。字の大きさを、文節が途中で折れない所まで下げるのに使う
const ichiban = (html, H) => { const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html), s = h1 ? h1[1].replace(/<span class="vh">[\s\S]*?<\/span>|<small[\s\S]*?<\/small>/g, '') : ''; const b = [...s.matchAll(/<span class="nb">([\s\S]*?)<\/span>/g)].map(m => H.text(m[1])), a = b.length ? b : [H.text(s)]; return Math.max(6, ...a.map(x => Math.min(15, [...x].reduce((n, c) => n + (/[ -~]/.test(c) ? .62 : /[、。・]/.test(c) ? .6 : 1), 0)))).toFixed(1); };

// ページの頭：左に題、右に主役の電卓。地の色はページの種類で決まる（kihon.css の --ji）
//   migi 右に置くもの（既定はこのページの電卓）、shita 題の下に足すもの
export const kao = (p, H, { migi, shita = '', cls = '' } = {}) => `<header class="d-atama kao${cls ? ' ' + cls : ''}"><div class="kao-naka" style="--mo:${ichiban(dai(p, H), H)}">
<div class="kao-moji">${H.michi(p)}${dai(p, H)}<div class="d-lead">${H.lead(p)}</div>${H.chosha(p)}${shita}</div>
<div class="kao-den">${migi ?? den(p.name)}</div>
</div></header>`;
// 既定の並び（頭だけ kao に替えたもの）
export const narabi = (p, H, o) => `${kao(p, H, o)}
${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.atamazu(p)}${H.setsuZenbu(p)}</div>
${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}`;

// 計算テープ。上下がぎざぎざの紙。中身は何でも（手順・答え・結果）
export const tape = (naka, { cls = '', tag = 'div', at = '' } = {}) => `<${tag} class="tape${cls ? ' ' + cls : ''}"${at}>${naka}</${tag}>`;

// 表示窓だけ（電卓の胴なし）。数字と言葉を必ず組にして置く。shu: 'eki' 液晶、'kei' 蛍光
export const mado = ({ suji, kotoba, shu = 'eki', yomi: y, cls = '', tag = 'p' }) => {
  const m = { x: 0, y: 0, w: 18 * (String(suji).replace('.', '').length * 1.24 + .5), h: 36, shu }, G = gaso(suji, m, { takasa: .86, ato: true }), c = MADO[shu];
  return `<${tag} class="mado mado-${shu}${cls ? ' ' + cls : ''}" data-suji="${suji}"><span class="vh">${y || suji}　</span><svg viewBox="0 0 ${Math.round(m.w)} 36" aria-hidden="true" focusable="false"><path d="${G.filter(g => !g.on).map(g => g.d).join('')}" fill="${c.kie}"/><path d="${G.filter(g => g.on).map(g => g.d).join('')}" fill="${c.ten}"/></svg><span class="mado-k">${kotoba.replace(/\|/g, '')}</span></${tag}>`;
};

// 分担：2つの窓と、あいだの ＋。hidari / migi は { na: 見出し, naka: 中身のHTML }
export const buntan = (hidari, migi, { cls = '' } = {}) => `<div class="buntan${cls ? ' ' + cls : ''}"><div class="bt"><p class="bt-na">${hidari.na}</p><div class="bt-naka">${hidari.naka}</div></div><span class="bt-tasu" aria-hidden="true"></span><div class="bt"><p class="bt-na">${migi.na}</p><div class="bt-naka">${migi.naka}</div></div></div>`;

// 鍵の形のリンク・ボタン。iro: kami（既定）・sumi・ji（ページの地の色）
export const kagi = (naka, { href, iro = 'kami', cls = '', at = '' } = {}) => href ? `<a class="kagi kagi-${iro}${cls ? ' ' + cls : ''}" href="${href}"${at}>${naka}</a>` : `<button type="button" class="kagi kagi-${iro}${cls ? ' ' + cls : ''}"${at}>${naka}</button>`;
