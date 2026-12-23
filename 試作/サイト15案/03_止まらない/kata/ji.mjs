// 1ページに1字。どのページにどの字を、どこに、どの大きさで置くか。字を描く関数もここ。
//   import { ji, kaku, dan, akaku, sayuu, WARIATE } from './ji.mjs';     （gyoumu.mjs・yomu.mjs から使ってよい）
// 赤くなるのは「人」の画（m）だけ。ほかの画（r）は、地が白なら黒、地が黒なら白。
import { JI } from './ji-data.mjs';
export { JI };

// ページ → 字。同じ字は2度使わない（36字＋見つからないページの1字）
export const WARIATE = {
  index: '人',
  services: '任', 'closing-improvement': '信', 'jsox-ipo': '働', 'ipo-preparation': '伸', 'consolidated-closing': '係', 'internal-audit': '内', 'lease-accounting': '借', 'outside-cfo': '側', 'fraud-investigation': '倫', aup: '合', ai: '使', online: '全', osaka: '会',
  journal: '伝', 'close-faster': '促', 'closing-outsourcing': '作', 'consolidation-package': '倍', 'intercompany-balances': '貸', 'subsidiary-closing': '傘', 'accounting-changes-2027': '化', 'jsox-guide': '保', 'jsox-outsourcing': '体', 'ipo-audit-prep': '備', 'ipo-internal-control': '仕', 'sample-closing': '例', 'sample-jsox': '価',
  about: '佐', profile: '健', office: '住', news: '今',
  auditor: '位', 'outside-auditor': '他', candidate: '候',
  contact: '伺', sitemap: '個', 404: '何',
};
// メニューの壁に並べる順（36字。横は 12・6 のどちらでも、左半分と右半分が18字ずつになる）
export const JUN = Object.keys(WARIATE).filter(n => n !== '404');

export const id = c => c.codePointAt(0).toString(16);
export const hito = c => !!(JI[c] && JI[c].m.length);           // 人が入っている字か
const kls = (...a) => a.filter(Boolean).join(' ');

// 小さい字（束 img/ji.svg から引く。人とほかの画は別の use なので、css で人だけ赤くも、動かしもできる）
export const ji = (c, { cls = '' } = {}) => JI[c] ? `<svg class="${kls('mj', JI[c].k && 'mj-' + JI[c].k, cls)}" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">${JI[c].r.length ? `<use class="mj-r" href="img/ji.svg#r${id(c)}"/>` : ''}${JI[c].m.length ? `<use class="mj-m" href="img/ji.svg#m${id(c)}"/>` : ''}</svg>` : '';

// 画を1つずつ持つ字（画ごとに動かす・増やす用）。r＝出す画の数（省けば全部）、m＝人を出すか、ari＝塗る割合（0〜1。画の数が足りないとき）
export const kaku = (c, { cls = '', r = 99, m = true, wariai = 1 } = {}) => {
  const J = JI[c], R = J.r.slice(0, r);
  return `<svg class="${kls('mk', J.k && 'mk-' + J.k, cls)}" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false"><g class="mk-r"${wariai < 1 ? ` style="clip-path:inset(0 0 ${Math.round((1 - wariai) * 100)}% 0)"` : ''}>${R.map((d, i) => `<path style="--i:${i}" d="${d}"/>`).join('')}</g>${m ? `<g class="mk-m">${J.m.map(d => `<path d="${d}"/>`).join('')}</g>` : ''}</svg>`;
};
// 段の絵：n 段で字が1画ずつ増え、最後の段で人が来て字になる。戻り値は n 個の svg の配列
export const dan = (c, n) => Array.from({ length: n }, (_, k) => {
  const R = JI[c].r.length, saigo = k === n - 1;
  return R >= n - 1 ? kaku(c, { r: saigo ? 99 : Math.max(1, Math.round(R * (k + 1) / n)), m: saigo, cls: saigo ? 'mk-tatsu' : '' }) : kaku(c, { wariai: saigo ? 1 : (k + 1) / n, m: saigo, cls: saigo ? 'mk-tatsu' : '' });
});

// 文の中の、人が入っている字だけを、人だけ赤い字に替える（文字は残る。太さ900の文で使う）。saidai＝何人まで
export const akaku = (html, { saidai = 99 } = {}) => {
  let n = 0;
  return String(html).split(/(<[^>]+>)/).map(t => t[0] === '<' ? t : [...t].map(c => hito(c) && n < saidai ? (n++, `<span class="mji">${c}${ji(c)}</span>`) : c).join('')).join('');
};
export const kazoeru = html => [...String(html).replace(/<[^>]+>/g, '')].filter(hito).length;
// 左右の壁の、人の数をそろえる：少ない側に合わせて、同じ数だけ赤くする
export const sayuu = (hidari, migi) => { const n = Math.min(kazoeru(hidari), kazoeru(migi)); return [akaku(hidari, { saidai: n }), akaku(migi, { saidai: n })]; };

// 頭の1字。人は「斜めの画・縦の画・縦の画（もう1本の足）」に分けてあり、走れる
export const ichiji = p => {
  const c = WARIATE[p.name]; if (!c || p.name === 'index') return '';
  const J = JI[c], rnd = tane(p.name), hen = J.k === 'hen';
  const R = J.r.map((d, i) => `<path style="--i:${i};--tx:${Math.round(rnd() * 90 - 20)}px;--ty:${Math.round(rnd() * 70 + 10)}px;--tr:${Math.round(rnd() * 26 - 13)}deg" d="${d}"/>`).join('');
  const M = hen ? `<path class="ij-n" d="${J.m[0]}"/><path class="ij-t" d="${J.m[1]}"/><path class="ij-t ij-t2" d="${J.m[1]}"/>` : J.m.map(d => `<path d="${d}"/>`).join('');
  return `<div class="ichiji ichiji-${J.k}" aria-hidden="true" data-ji="${c}"><svg viewBox="0 0 1000 1000" data-migi="${J.b[2]}" focusable="false"><g class="ij-r">${R}</g><g class="ij-m"><g class="ij-k">${M}</g></g></svg></div>`;
};
function tane(na) { let h = 2166136261; for (const c of String(na)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 題の切れ目：正本には h1Kire という名で入っているので、道具が見る名（kire）へ写す。page() の最初に1度呼ぶ
export const kire = H => {
  for (const q of Object.values(H.P)) if (!q.hero.kire && q.hero.h1Kire) q.hero.kire = q.hero.h1Kire;
  const kiru = (na, k) => { const q = H.P[na]; if (q) q.hero.kire = q.hero.h1Kire = k; };
  kiru('about', ['佐藤健司', '（さとうけんじ）と', '事務所について']); kiru('404', ['お探しのページは、', '見つかりませんでした。']);
};

// 折らない語を包む：数と単位、J-SOX、N-2期、小さいかなの入ったカタカナ語。（文は変わらない）
const ORAZU = /[（「『]?(?:J-SOX|3点セット|N-\d期|連結精算表|連結財務諸表|財務諸表|(?:有価証券|半期|監査|内部統制|事業)報告書|決算短信|計算書類|監査法人|取締役会|監査役会|株主総会|会計監査人|公認会計士|守秘義務|統括主査|\d{4}年\d{1,2}月(?:\d{1,2}日)?|\d{1,2}月\d{1,2}日|(?:約|第)?\d[\d,.]*(?:[〜～]\d[\d,.]*)?(?:か月|カ月|年度|年|月|日|分|時間|時|万円|円|社|件|名|人|回|つ|点|項目|％|%|期|四半期|文字|ページ|週間|週|段階|か所|種類)(?:以内|以上|以下|未満|目)?|[ァ-ヴー]{2,6}・[ァ-ヴー]{2,5}|(?=[ァ-ヴー]{0,9}[ァィゥェォッャュョ])[ァ-ヴー]{3,9})[）」』、。]*/g;
export const orazu = html => {
  let svg = 0, nb = 0;                                       // 属性の中の「>」（data-hito=".b-dan>li" など）では切らない
  return String(html).split(/(<(?:"[^"]*"|[^">])+>)/).map(t => {
    if (t[0] === '<') { if (/^<(svg|script|style|textarea|option)\b/i.test(t) && !/\/>$/.test(t)) svg++; else if (/^<\/(svg|script|style|textarea|option)>/i.test(t)) svg--; else if (/^<span class="nb"/.test(t)) nb = 1; else if (t === '</span>') nb = 0; return t; }
    return svg || nb || !t ? t : t.replace(ORAZU, m => `<span class="ow">${m}</span>`);
  }).join('');
};

// 仕上げ：page() の返り値に、最後に1度かける。文は変わらない
//  ⓪記事は、書いた人と日付を、題のすぐ下へ移す（最初の画面で見える）。英語の題は、読み上げにだけ残す
//  ①リンク1つだけの行に .b-hitotsu（押せる高さにする） ②目次と本文を .d-futatsu に入れる（目次が、本文の終わりで一緒に去る） ③折らない語を包む
const A1 = '<a [^>]*>(?:(?!</a>).)*</a>';
const hitotsu = html => html
  .replace(new RegExp(`<(p|dd|dt)((?: id="[^"]*")?)(?: class="(b-shutten)")?>((?:<span class="s-fuda">[^<]*</span>\\s*)?${A1}。?)</\\1>`, 'g'), (m, e, id, c, naka) => `<${e}${id} class="${c ? c + ' ' : ''}b-hitotsu">${naka}</${e}>`)
  .replace(new RegExp(`(<dd>|<br>)<strong>(${A1})</strong>(?=<br>|</dd>)`, 'g'), '$1<strong class="b-hitotsu">$2</strong>')
  .replace(/(<figure\b[^>]*?) role="group"/g, '$1');                      // figure は、そのままで1つのまとまりとして読まれる
const futatsu = html => {
  const a = html.indexOf('<nav class="d-mokuji"'), b = html.indexOf('<div class="d-hon"'); if (a < 0 || b < a || html.includes('d-futatsu')) return html;
  const T = /<(\/?)div\b[^>]*>/g; T.lastIndex = b; let fukasa = 0, m; while ((m = T.exec(html))) { fukasa += m[1] ? -1 : 1; if (!fukasa) break; } if (!m) return html;
  const e = T.lastIndex; return `${html.slice(0, a)}<div class="d-futatsu">${html.slice(a, e)}</div>${html.slice(e)}`;
};
const kaitahito = html => html.replace(/(<h1 class="d-dai"[^>]*>(?:(?!<\/h1>).)*<\/h1>)(<div class="d-lead">(?:(?!<\/div><div class="b-hito")[\s\S])*<\/div>)(<div class="b-hito"(?:(?!<\/div>)[\s\S])*<\/div>)/, '$1$3$2');
// 英語が先に来る題（業務内容・事務所について・社外監査役）：h1 の文は変えずに、見える所を日本語の題だけにする
const eidai = html => html.replace(/<h1 class="d-dai" lang="en">([^<]*)<span class="vh">([（　])([^<]*?)(）?)<\/span><\/h1><p class="d-dai2">((?:(?!<\/p>).)*)<\/p>/, (m, en, hiraki, ja, toji, naka) => naka.replace(/<[^>]+>/g, '').replace(/\s/g, '') === ja.replace(/\s/g, '') ? `<h1 class="d-dai"><span class="vh" lang="en">${en}</span><span class="vh">${hiraki}</span>${naka}${toji && `<span class="vh">${toji}</span>`}</h1>` : m);
// 最初の画面より下の写真は、近づいてから読む（前に600字より多くある img が対象）
const atomawashi = html => html.replace(/<img (?![^>]*loading=)/g, (m, i, s) => s.slice(0, i).replace(/<[^>]+>|\s+/g, '').length > 600 ? '<img loading="lazy" ' : m);
// 字の無い飾りの絵（jsox-ipo の「ito」。約35KB）は入れない。頭の1字が、その役をする
const kazarinuki = html => html.replace(/<figure class="b-zu m-ito">(?:(?!<\/figure>)[\s\S])*<\/figure>\s*/, '');
export const shiage = html => atomawashi(orazu(futatsu(hitotsu(kaitahito(eidai(kazarinuki(String(html))))))));
