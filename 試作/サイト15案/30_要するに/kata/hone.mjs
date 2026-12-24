// 下層の骨。業務の側（gyoumu.mjs）も、読む側（yomu.mjs）も、ここから組む。使い方は kimari.md
import { tsumeru } from './tsume.mjs';
import { YOU, YOU_NASHI, KOTAE, NAGASA, UTSUSU, SOE } from './kotoba.mjs';
export { tsumeru };
// 下層の頭に添える1行（5ページだけ）
export const soe = p => SOE[p.name] ? `<p class="o-soe">${SOE[p.name]}</p>` : '';
const raw = s => String(s).replace(/\s+/g, ''), L = x => x || [];
// 答えの1行：正本の主役の1文
export const kotae = p => KOTAE[p.name] || (p.hensyu && p.hensyu.shuyaku) || '';
export const youAri = p => !YOU_NASHI.has(p.name);
const onaji = (p, H) => raw(H.text(p.hero.h1 || '')) === raw(kotae(p));   // 題が、そのまま答えの1行になっているページ
// 束の高さ（1440×900 のとき）。字数に比例する。桃の面＋束＋台で、いつも画面1枚
export const TABA = .0785;
export const takasa = p => Math.round(p.jisuu * TABA);
// 答えの1行の大きさ：桃の面に収まる、いちばん大きい段（80 → 57 → 40px）
const naga = (p, n, o) => { const aki = 820 - (o.tabaNashi ? 0 : takasa(p)) - 206; for (const [k, z] of [[1, 80], [2, 57], [3, 40]]) if (Math.ceil(n / Math.floor(1280 / (z * .94))) * z * 1.17 <= Math.max(aki, 60) && n * z * .94 <= 1280 * 3.05) return k; return 3; };
export const ichigyou = (p, H, o = {}) => {
  const bun = o.bun || kotae(p), you = o.you ?? youAri(p), n = [...bun].length + (you ? 5 : 0), k = o.naga || naga(p, n, o);
  return `<p class="o-ichi" data-naga="${k}">${tsumeru(`${you ? `<span class="o-you nb">${YOU}</span>` : ''}${H.nb(bun, { nagasa: 13 })}`)}</p>`;
};
// 帯：いまの位置・題・答えの1行。題と答えが同じ文のページは、題を大きく置く
export const obi = (p, H, o = {}) => {
  const h1 = onaji(p, H) && !o.h1Futsuu;
  const naka = h1 ? `${youAri(p) ? `<p class="o-ichi o-mae" data-naga="1">${tsumeru(`<span class="o-you">${YOU}</span>`)}</p>` : ''}<h1 class="d-dai o-ichi" data-naga="1">${tsumeru(H.nb(H.text(p.hero.h1), { nagasa: 13 }))}</h1>` : `${H.dai1(p)}${soe(p)}${o.ichi === false ? '' : ichigyou(p, H, o)}`;
  return `<header class="o" style="--j:${o.tabaNashi ? 0 : p.jisuu}"><div class="o-iro"></div>${H.michi(p)}${naka}${o.sue || ''}</header><div class="o-fuchi"></div>`;
};
// 帯の下：導入と、本文の縮刷（束）。o.bunDake は、導入の文だけ。導入が束の高さに入らないときは、台の下へ回す
const nagai = (p, H) => { const t = raw(H.text(H.lead(p))).length; return Math.ceil(t / 37) * 33 + 88 > Math.max(takasa(p), 0); };
export const shita = (p, H, o = {}) => {
  if (o.bunDake) return `<div class="ue"><div class="u-shita"><div class="d-lead">${H.lead(p)}</div></div></div>`;
  const ue = !nagai(p, H), lead = `<div class="d-lead">${H.lead(p)}</div>`, cho = H.chosha(p);
  return `<div class="ue"><div class="u" style="--j:${p.jisuu}"><div class="u-moji">${ue ? lead : ''}${cho}</div><div class="u-taba"><canvas class="taba" aria-hidden="true"></canvas></div></div>${ue ? '' : `<div class="u-shita">${lead}</div>`}${H.atamazu(p) ? `<div class="u-zu">${H.atamazu(p)}</div>` : ''}${dai(p, H)}</div>`;
};
// 台：読む長さと、写すボタン
export const dai = (p, H) => `<div class="dai"><div class="nagasa"><fieldset class="nagasa-ran"><legend class="vh">読む長さ</legend>${NAGASA.map((n, i) => `<label><input type="radio" name="nagasa" value="${['ichi', 'youten', 'zen'][i]}"${i === 2 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset><p class="nagasa-su" aria-hidden="true"><span class="kazu" data-zen="${p.jisuu}"></span></p><button class="utsusu" type="button">${UTSUSU}</button></div></div>`;
// 目次：節の長さ（字数）が、線の長さと数で分かる。数は CSS で出す
export const mokuji = (p, H) => {
  const m = H.mokuji(p); if (!m.length) return '';
  const ji = {}; const f = s => { const n = raw(H.text(H.blocks(s.blocks))).length + L(s.children).reduce((a, c) => a + f(c), 0); if (s.id) ji['#' + s.id] = n; for (const i of L(s.ids)) ji['#' + i] = n; return n; }; L(p.sections).forEach(f);
  const max = Math.max(1, ...m.map(t => ji[t.href] || 0));
  return `<nav class="d-mokuji"${H.at({ id: p.tocId, 'aria-label': p.tocLabel || 'このページの目次' })} data-mokuji><ol>${m.map(t => `<li><a${H.at({ href: t.href, style: ji[t.href] ? `--n:${(ji[t.href] / max).toFixed(2)}` : undefined, 'data-ji': ji[t.href] ? ji[t.href].toLocaleString('ja-JP') + '字' : undefined })}>${t.t}</a></li>`).join('')}</ol></nav>`;
};
export const owari = (p, H) => `${H.kanren(p)}${H.cta(p)}${H.tsugi(p)}`;
// 既定の1ページ。o.hon で本文だけ差し替えられる
// 下の方の絵は、あとから読む
const ato = s => s.replace(/<img(?![^>]*loading=)/g, '<img loading="lazy"');
export const hone = (p, H, o = {}) => `${obi(p, H, o)}${shita(p, H, o)}${o.moku === false ? '' : mokuji(p, H)}<div class="d-hon"${o.bunDake ? '' : ' data-yomu'}>${ato(o.hon || H.setsuZenbu(p))}</div>${owari(p, H)}`;
// 人のページ（事務所について・プロフィール・候補者）：帯は細く、束は無い。頭の上を、広く空ける
export const hitoNoPage = (p, H, o = {}) => `<header class="o o-hosoi" style="--j:0"><div class="o-iro"></div></header><div class="o-fuchi"></div><div class="hi"><div class="hi-moji">${H.michi(p)}${H.dai1(p)}${soe(p)}${ichigyou(p, H, { you: false, naga: 2 })}<div class="d-lead">${H.lead(p)}</div></div>${H.chosha(p)}${H.atamazu(p)}</div>${o.moku === false ? '' : mokuji(p, H)}<div class="d-hon" data-yomu>${ato(o.hon || H.setsuZenbu(p))}</div>${owari(p, H)}`;
