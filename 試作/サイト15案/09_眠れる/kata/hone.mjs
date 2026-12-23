// 下層1ページの骨。既定の並び（H.main）とのちがいは3つ。
//   1. 頭の図は、夜の壁ではなく、明るい部屋の先頭に置く
//   2. 記事の導入は、「この記事で分かること」だけを窓の中に残し、続きの文は部屋の先頭（.d-hajime）に置く
//   3. 題の中の「説明用サンプル」は、題のうしろの札にする（文はそのまま）
// o.mado＝窓の中（導入のすぐ後ろ）に足すもの、o.hon＝本文の節を自分で組むとき、o.owari＝関連の前に足すもの、o.sora＝空の色（yoru|yoake|shirami|ao）
import { ATAMA } from './kotoba.mjs';
const nagasa = t => Math.max(...[...t.matchAll(/<span class="nb">(.*?)<\/span>/g)].map(m => [...m[1].replace(/<[^>]*>/g, '')].reduce((n, c) => n + (c < '\u0100' ? .58 : 1), 0)), 5);   // 題のいちばん長い文節の、字の数
const dai = (p, H) => { const t = H.dai1(p).replace(/<span class="nb">説明用サンプル<\/span><\/h1>/, '<small class="d-fuda">説明用サンプル</small></h1>').replace('<span class="nb">佐藤 健司</span><span', '<span class="nb">佐藤 健司</span><br><span'); return t.replace('<h1 class="d-dai"', `<h1 class="d-dai" style="--moji:${+nagasa(t).toFixed(1)}"`); };
// 行の折れ方の印だけを付ける（文字は変えない）。J-SOX と、数字と単位（約9年・30〜60分）は切らない。長い書類の名は、切ってよい所を教える
const KIRU = { '連結キャッシュ・フロー計算書': '<wbr>連結<wbr>キャッシュ・<wbr>フロー<wbr>計算書' };
const TOBASU = '<(textarea|option|svg|script|style)\\b[\\s\\S]*?<\\/\\2>|<[^>]*>', KAZU = '(?:約|第)?[0-9][0-9,.]*(?:〜[0-9][0-9,.]*)?(?:年間|年|か月|月|日|時間|分|社|名|件|本|ページ|億円|万円|円|％|%|期|項目|項|条|枚|回|倍|点|つ|人|種類|営業日)';
const SAGASU = new RegExp(`(${TOBASU})|（?J-SOX）?|連結キャッシュ・フロー計算書|${KAZU}`, 'g');
export const totonoeru = s => s.replace(SAGASU, (m, t) => t || KIRU[m] || `<span class="nw">${m}</span>`)
  .replace(/<li><a ([^>]*)>((?:(?!<\/a>)[\s\S])*)<p class="k-ashi">((?:(?!<\/p>)[\s\S])*)<\/p><\/a><\/li>/g, (m, at, naka, x) => `<li class="k-oseru">${naka}<p class="k-ashi"><a ${at.replace(/\s*aria-label="[^"]*"/, '')}>${x}</a></p></li>`)   // 見本のカード：リンクは足の字だけ。押せる範囲は css でカード全体へ広げる
  .replace(/(<(p|dd|dt|li|td|th|span|strong)\b[^>]*>)<a (?=[^>]*>(?:(?!<\/a>).)*<\/a>[。、]?<\/\2>)/g, '$1<a data-hitori ')   // 1本だけのリンクは、押せる範囲を上下に広げる
  .replace(/(<a\b[^>]*>)((?:(?!<\/a>)[\s\S])*<span class="nw">(?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, a, x) => /^<span class="(?!nw)|<(p|d[ltd]|div|[uo]l|table|figure|h[1-6])\b/.test(x) ? m : `${a}<span>${x}</span></a>`)   // 押す所の中の字は、ひとまとめ（段落や表を持つカードは、包まない）
  .replace(/<a\b([^>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, at, x) => /\.pdf\b/.test(at) && !/ data-bun/.test(at) && /PDF/.test(x.replace(/<[^>]*>/g, '')) ? m.replace('<a', '<a data-bun') : m)   // 文に PDF とあれば、印は重ねない
  .replace(/(<figure\b[^>]*?) role="group"/g, '$1');   // figure は、名前（aria-label）だけで図と伝わる
export const hone = (p, H, o = {}) => {
  const L = (p.hero && p.hero.lead) || [], take = L.filter(b => b.role === 'take'), wakeru = p.shurui === 'note' && take.length, nokori = wakeru ? L.filter(b => b.role !== 'take') : [];
  const M = H.mokujiNav(p), mokuji = M.split('<li').length > 2 ? M : '';   // 1行だけの目次は、出さない
  return totonoeru(`<header class="d-atama"${o.sora ? ` data-sora="${o.sora}"` : ''}>${H.michi(p)}${dai(p, H)}${ATAMA[p.name] ? `<p class="d-dai2">${H.nb(ATAMA[p.name])}</p>` : ''}<div class="d-lead">${wakeru ? H.blocks(take) : H.lead(p)}${o.mado || ''}</div>${H.chosha(p)}</header>
<div class="d-naka">${mokuji}
<div class="d-hon" data-yomu>${nokori.length ? `<div class="d-hajime">${H.blocks(nokori)}</div>` : ''}${H.atamazu(p)}${o.hon ?? H.setsuZenbu(p)}</div></div>
${o.owari || ''}${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}`);
};
