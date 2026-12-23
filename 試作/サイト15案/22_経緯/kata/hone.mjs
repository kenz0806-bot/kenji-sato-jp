import { kiru } from '../../共通/bunsetsu.mjs';
// 下層の2人が使う、版面の骨。import { jinuno } from './hone.mjs'
// 字の布の面。gyou ＝ 行の配列（1行は PC 11字、スマホ 11字まで。長いほど字が小さくなる）、sp ＝ スマホの分け方（省ける）。
// 高さは糸の間隔いくつ分かで決まり、js が動く前から場所が取れている。文そのものは、必ず近くに DOM の字で置く（これは飾り）
const wariate = (G, hiroi) => { const hp = hiroi ? 32 : 20, zen = 12 * hp, yo = hp / 2, r = Math.min(hiroi ? 46 : 34, Math.floor((zen - yo * 2) / Math.max(...G.map(t => t.length)))), ai = Math.round(r * .34), ue = Math.round(hp * .42); return (G.length * r + (G.length - 1) * ai + ue * 2 + 1) / hp; };
export const jinuno = (gyou, sp, fuda) => `<div class="ori j" data-jinuno="${gyou.join('/')}"${sp ? ` data-sp="${sp.join('/')}"` : ''} style="--jh:${(wariate(gyou, true) + 1.9).toFixed(3)};--js:${(wariate(sp || gyou, false) + 2.2).toFixed(3)}" aria-hidden="true"></div>${fuda ? `\n<p class="j-bun"><span>${fuda}</span>${gyou.join('')}</p>` : ''}`;
// 書き出す前の、ひと通りの手入れ：下の方の絵は、近づいてから読む。図の役は、題のある図では重ねて付けない。まん中で割れると読みにくい言葉は、ひとまとまりにする
// 中で折れると読みにくい言葉。記号をはさむ物は .nk で包み、ほかは、折り目を入れない
const TSUTSUMU = /連結キャッシュ・フロー|J-SOX|e-Gov/g, TANI = '(?:営業日|四半期|か月|か所|か国|週間|ページ|万円|億円|段階|人日|[年月日時分秒期件社人本枚回割倍点番号章条項円%％つ])';
const KATAMARI = new RegExp([
  '連結キャッシュ・フロー(?:計算書)?', 'J-SOX', 'e-Gov', '[A-Za-z0-9][A-Za-z0-9.,/&-]+', '連結(?:グループ|システム|パッケージ|[一-龥]{2,4})', '後発事象', '関連当事者', '関係会社', '有価証券', '決算体制', '直前々?期', '手順書', '年度末', '全体像', '前後関係', '笑顔', 'たたき台', 'たど[らりるれろ]', 'いくつか', 'どうした[いら]', 'その間', 'みなさ', 'けん制', 'はい・いいえ', 'さとう ?けんじ',
  '[0-9]{4}年[0-9]{1,2}月(?:[0-9]{1,2}日|期)?', '[0-9]{1,2}月[0-9]{1,2}日', '第?[0-9]+条(?:の[0-9]+)*', '[0-9]+の[0-9]+(?:第[0-9]+項)?', '[0-9]+分の[0-9]+', `[約第]?[0-9][0-9,.]*${TANI}(?:以内|以上|以後|目|前|間)?`,
].join('|'), 'g');
// 本文に、文節の折り目 <wbr> を入れる。どのブラウザでも同じ所で折れる（CSS は word-break: keep-all）。タグをまたいでも、切れ目は文全体で決める
const KUGIRI = /(<\/?(?:main|header|section|article|aside|div|p|ul|ol|li|dl|dt|dd|table|caption|thead|tbody|tr|th|td|figure|figcaption|details|summary|h[1-6]|nav|form|fieldset|legend|label|button|blockquote|address|br|hr|input|img)\b[^>]*>)/;
const orime = html => {
  const T = html.split(/(<[^>]+>)/), ji = t => t.match(/&[#a-z0-9]+;|[\s\S]/gi) || [], M = T.flatMap((t, k) => k % 2 ? [] : ji(t)); if (M.length < 6 || /class="nb"/.test(html)) return html;
  const s = M.map(c => c.length > 1 ? '&' : c).join(''), K = new Set(); let n = 0; for (const x of kiru(s)) { n += x.length; K.add(n); } K.delete(s.length);
  for (const m of s.matchAll(KATAMARI)) for (let k = m.index + 1; k < m.index + m[0].length; k++) K.delete(k);
  let i = 0; return T.map((t, k) => k % 2 ? t : ji(t).map(c => { i++; return K.has(i) && !/[、。\s]/.test(s[i - 1]) && !/\s/.test(s[i]) ? c + '<wbr>' : c; }).join('')).join('');
};
const orimeZen = t => { const O = []; return t.replace(/<(script|style|svg|textarea|select|title|code)\b[\s\S]*?<\/\1>/g, m => (O.push(m), `<x-${O.length - 1}>`)).split(KUGIRI).map((x, k) => k % 2 ? x : orime(x)).join('').replace(/<x-(\d+)>/g, (m, i) => O[i]); };
export const totonoe = t => orimeZen(t).replace(/<img (?![^>]*loading=)/g, (m, i) => i > 1200 ? '<img loading="lazy" ' : m).replace(/(<figure [^>]*?) role="group"/g, '$1').replace(/<\/span><span class="nb">/g, '</span><wbr><span class="nb">')
  .replace(/<\/?(\w+)[^>]*>[^<]+/g, (m, tag) => /^(text|tspan|textarea|option|title|script|style|code)$/.test(tag) || m.search(TSUTSUMU) < 0 ? m : m.replace(/>[^<]*$/, x => x.replace(TSUTSUMU, w => `<span class="nk">${w}</span>`)));
