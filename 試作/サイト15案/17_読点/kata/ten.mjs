// 点と、読点ぞろえ。題・節の題・主役の1文を、読点の位置で軸にぶら下げる。
//   page の先頭で shitaku(p, H) を1回だけ呼ぶ（H.dai が、軸ぞろえの組み方に替わる）
//   ten(p)          そのページの点の形の値（読点の数 → 太り、1息の長さ → 傾き）
//   sokubun(文)      読点ぞろえの1文（前半 .mae ／ 点 .tou ／ 後半 .ato）
//   tsumeru(html)   1字ずつの詰め
//   ookiiTen(p)     ページの頭に置く、巨大な点
import fs from 'node:fs';
import '../js/ten.js';
import { ATAMA } from './kotoba.mjs';
const { Ten } = globalThis;
const TSUME = JSON.parse(fs.readFileSync(new URL('./tsume.json', import.meta.url), 'utf8'));

/* ---------- 点の形 ---------- */
const kioku = new Map();
export function ten(p) {
  if (kioku.has(p.name)) return kioku.get(p.name);
  const t = p.bunTen || (p.bunTen = honbun(p)), n = (t.match(/、/g) || []).length, k = (t.match(/。/g) || []).length;
  const iki = Math.min(26, Math.max(13, t.length / Math.max(1, n + k)));                    // 点から点までの、1息の字数
  const v = {
    hutori: +(.238 + .107 * Math.pow(Math.min(1, n / 224), .62)).toFixed(4),                // 読点が多いページほど、腹が太る
    owari: +(59 + 25 * (iki - 13) / 13).toFixed(2),                                         // 1息が長いページほど、まっすぐ下を向く
    iri: +(34.5 - 5.5 * (iki - 13) / 13).toFixed(2)
  };
  const r = { v, n, k, iki: +iki.toFixed(2), ...Ten.michi(v) }; kioku.set(p.name, r); return r;
}
const NUKU = /^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|fold|figure|unordered|start|w|h|svgSp|svg|deco|label|desc|groupStart|rowIds|no|figureAt|authorAt|img|alt|kire|moto|titleId)$/;
const moji = h => String(h ?? '').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, '・');
function hirou(x) { if (x == null || typeof x === 'number' || typeof x === 'boolean') return ''; if (typeof x === 'string') return moji(x); if (Array.isArray(x)) return x.map(hirou).join(''); if (x.type === 'form' || x.type === 'html') return moji(x.html); return Object.entries(x).filter(([k, v]) => !NUKU.test(k) || k === 'figure' && v && typeof v === 'object').map(([, v]) => hirou(v)).join(''); }
export const honbun = p => hirou([p.hero && p.hero.lead, p.sections]).replace(/\s/g, '');

/* ---------- 1字ずつの詰め ----------
   字の右の余白と、次の字の左の余白を測って、その間だけを詰める。class t1〜t40（百分の一em） */
const ryou = (a, b) => (TSUME[a] ? TSUME[a][1] : 0) + (TSUME[b] ? TSUME[b][0] : 0);
const nami = v => { const n = v / 10; return n <= 16 ? Math.round(n) : Math.min(40, Math.round(n / 4) * 4); };
export function tsumeru(html, o = {}) {
  const T = String(html).split(/(<[^>]+>)/), L = [];
  T.forEach((t, i) => { if (t[0] !== '<') for (const m of t.matchAll(/&[#a-z0-9]+;|[\s\S]/gi)) L.push({ i, c: m[0] }); });
  const out = T.map(t => t[0] === '<' ? t : ''); let haba = 0, tate = 0;
  L.forEach((x, k) => {
    const tsugi = L[k + 1] && L[k + 1].c, n = tsugi ? nami(ryou(x.c, tsugi)) : 0, hirai = TSUME[x.c];
    tate += /[ -~]/.test(x.c) ? .8 : .97;
    haba += (hirai ? 1 : x.c === ' ' ? .25 : /[A-Z]/.test(x.c) ? .68 : /[0-9]/.test(x.c) ? .5 : /[a-z]/.test(x.c) ? .48 : /[\u3000-\uffff]/.test(x.c) ? 1 : .35) - n / 100;
    out[x.i] += hirai || o.zenbu ? `<i${n ? ` class="t${n}"` : ''}>${x.c}</i>` : n ? `<i class="t${n}">${x.c}</i>` : x.c;
  });
  return { html: out.join(''), haba: +haba.toFixed(2), tate: +tate.toFixed(2), ji: L.length };
}

/* ---------- 読点ぞろえ ---------- */
export const chiisaiTen = '<svg class="ten" viewBox="0 0 1100 1000" aria-hidden="true"><use href="#ten"/></svg>';
export function sokubun(html, o = {}) {
  const s = String(html), i = kiru1(s);
  if (i < 0) { const a = tsumeru(s, o); return `<span class="jk nashi"${o.oya ? ` data-oya="${o.oya}"` : ''}><span class="tou" aria-hidden="true">${chiisaiTen}</span><span class="ato"><span class="ato-n">${a.html}</span></span></span>`; }
  const mae = tsumeru(tojiru(s.slice(0, i)), o), ato = tsumeru(karaNuki(hiraku(s.slice(0, i)) + s.slice(i + 1)), o);
  return `<span class="jk"><span class="mae">${mae.html}</span><span class="tou"><span class="tou-ji">、</span>${chiisaiTen}</span><span class="ato"><span class="ato-n">${ato.html}</span></span></span>`;
}
// 最初の読点の場所。かぎ括弧の中の読点は、文の切れ目ではないので数えない
function kiru1(s) { let f = 0, tag = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '<') tag = true; else if (c === '>') tag = false; else if (!tag) { if ('「『（'.includes(c)) f++; else if ('」』）'.includes(c)) f--; else if (c === '、' && f <= 0) return i; } } return -1; }
// 読点をまたいで開いているタグを、前半で閉じて、後半で開き直す
const mochi = s => { const st = []; s.replace(/<(\/?)([a-z0-9]+)([^>]*)>/gi, (m, e, n, z) => { if (/^(br|img|wbr)$/i.test(n)) return; if (e) st.pop(); else st.push([n, m]); }); return st; };
const tojiru = s => s + mochi(s).reverse().map(x => `</${x[0]}>`).join('');
const hiraku = s => mochi(s).map(x => x[1]).join('');
const karaNuki = s => s.replace(/<span class="nb"><\/span>/g, '');

/* ---------- ページの支度 ----------
   題の左に置く名：読点のある題は、前半そのもの。無い題は、いる場所の名（パンくずの親） */
export const oya = p => { const k = p.kumi && p.kumi.na, d = moji(p.hero.h1); return !k || k === d || p.name === 'sitemap' || p.name === 'services' ? '佐藤健司公認会計士事務所' : k; };
export function shitaku(p, H) {
  H._p = p; if (H._ten) return H; H._ten = true;
  const moto = H.dai, g = aki(p); let hajime = !p.hero.enMain;
  H.dai = (s, kire) => { const h = hajime; hajime = false; if (h && g > 0) return kumu(H.nb(s.slice(0, g)), H.nb(s.slice(g + 1)), ' '); return sokubun(moto(s, kire), h ? { oya: oya(p) } : {}); };
  return H;
}
// はじめから空きで2つに分かれている題（「決算スケジュール表 説明用サンプル」など）は、その空きに点が入る
const aki = p => { const h = p.hero, L = h.h1Lines, d = String(h.h1 || ''); return !d.includes('、') && L && L.length > 1 && d.startsWith(L[0] + ' ') ? L[0].length : -1; };
const kumu = (mae, ato, ji, o) => `<span class="jk"><span class="mae">${tsumeru(mae, o).html}</span><span class="tou"><span class="tou-ji">${ji}</span>${chiisaiTen}</span><span class="ato"><span class="ato-n">${tsumeru(ato, o).html}</span></span></span>`;

/* ---------- 面の割り ----------
   面は、軸と、点の入りの高さの2本でしか割れない。左上・右上・左下・右下の順に、m 松葉・t 鴇・k 紙。
   点の色は、右下の面で決まる（松葉の上では鴇、ほかでは松葉）。章の頭の面は、動かない点のまわりを、4分の1ずつ回る */
export const MEN = {
  services: 'ttkk', 'closing-improvement': 'mtmt', 'jsox-ipo': 'tmtm', 'ipo-preparation': 'ttmm', 'consolidated-closing': 'tkkt', 'internal-audit': 'mkmk', 'lease-accounting': 'mmkk', 'outside-cfo': 'kkmm',
  'fraud-investigation': 'ktkt', aup: 'tktk', ai: 'kttk', online: 'kmmk', osaka: 'mkkm',
  journal: 'kktt', 'close-faster': 'kmkm', 'closing-outsourcing': 'mkkk', 'consolidation-package': 'ttmt', 'intercompany-balances': 'tmmt', 'subsidiary-closing': 'mttm', 'accounting-changes-2027': 'mmtt',
  'jsox-guide': 'kkkt', 'jsox-outsourcing': 'tttm', 'ipo-audit-prep': 'kkmk', 'ipo-internal-control': 'tktt', 'sample-closing': 'mmmt', 'sample-jsox': 'mtkk',
  about: 'tmmm', profile: 'ktkk', office: 'tttk', candidate: 'kmkk', auditor: 'kkkm', 'outside-auditor': 'mkmm', contact: 'tkkk', news: 'tmtt', sitemap: 'kktk', 404: 'tttt'
};
const IRO = { m: ['matsu', 'toki', 'toki-ko'], t: ['toki', 'matsu', 'hojo'], k: ['kami', 'matsu', 'hojo'] };      // 面・字・補助の字
export const menwari = p => MEN[p.name] || 'tttt';
export const mawasu = (c, n) => { for (n &= 3; n > 0; n--) c = c[2] + c[0] + c[3] + c[1]; return c; };
export const menStyle = c => [...c].map((x, i) => ['c', 'j', 'h'].map((k, n) => `--${k}${i + 1}:var(--${IRO[x][n]})`).join(';')).join(';');
/* 点の大きさ（画面の高さの百分の一）。墨の面積が、そのページ（その章）の字の量に比例する */
const OOKISA = { 404: 72 };
export const ookisa = (n, min = 18) => +Math.max(min, .64 * Math.sqrt(n)).toFixed(1);
export const tenTakasa = p => OOKISA[p.name] || ookisa((p.bunTen || (p.bunTen = honbun(p))).length);

/* ---------- 巨大な点 ---------- */
export const kigou = p => { const t = ten(p), k = Ten.michi({ saki: .06, hutori: .32, owari: 66, iri: 35 }); return `<svg class="kigou" aria-hidden="true" width="0" height="0"><symbol id="ten" viewBox="0 0 1100 1000" overflow="visible"><path d="${k.d}"/></symbol><symbol id="ten-o" viewBox="0 0 ${Math.ceil(t.haba * 1000)} 1000" overflow="visible"><path d="${t.d}"/></symbol></svg>`; };
export const ookiiTen = (p, o = {}) => { const t = ten(p), g = o.tag || 'div'; return `<${g} class="oten" style="--hb:${t.haba.toFixed(4)}" data-v="${[t.v.hutori, t.v.owari, t.v.iri].join(' ')}" data-men="${o.men || 't'}" aria-hidden="true"><svg viewBox="0 0 ${Math.ceil(t.haba * 1000)} 1000"><use href="#ten-o"/></svg></${g}>`; };

/* 題の長さ（em）。前半が左の余白から軸まで、後半が軸から右の余白までに、ちょうど入る大きさを CSS が決める
     --m --a 横に組んだときの前半・後半、--mv --av 縦に組んだとき（スマホ） */
export function daiSun(p) {
  const h = p.hero, dai = h.enMain ? h.h1 : h.h1, i = aki(p) > 0 ? aki(p) : kiru1(dai), mae = i < 0 ? (h.enMain ? '' : h.k2 || oya(p)) : dai.slice(0, i), ato = i < 0 ? dai : dai.slice(i + 1), m = tsumeru(mae), a = tsumeru(ato);
  const en = h.enMain ? h.en.length * .47 : 0;                       // 英語の題は、左に小さめに置く
  return `--m:${Math.max(3, m.haba, en).toFixed(2)};--a:${Math.max(4, a.haba).toFixed(2)};--mv:${Math.max(3, m.tate, en).toFixed(2)};--av:${Math.max(3, a.tate).toFixed(2)}`;
}

/* ---------- 両側で同じ形にする部品 ---------- */
// 質問：問いに読点があれば、その読点も軸にぶら下げる
export const buhinKyotsu = {
  faq: (b, H, moto) => moto(b).replace(/<strong class="k-dai">([\s\S]*?)<\/strong>/g, (m, q) => `<strong class="k-dai">${H.dai(q)}</strong>`),
};
// 導入：はじめの段落（合わせて110字まで）を .l1、残りを .l2 に分ける。スマホでは .l1 が点の右上に入る
const HAKO = /<(p|dl|ul|ol|div|h3|blockquote|figure|table)\b[\s\S]*?<\/\1>/g;
export function dounyu(p, H) {
  const zen = H.lead(p); if (!zen) return ''; const l = []; let n = 0, i = 0;
  for (const m of zen.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>|<(?!\/)[\s\S]/g)) { if (!m[0].startsWith('<p') || m.index !== i + (zen.slice(i, m.index).trim() ? -1 : zen.slice(i, m.index).length)) break; const k = moji(m[0]).replace(/\s/g, '').length; if (l.length && n + k > 110) break; l.push(m[0]); n += k; i = m.index + m[0].length; }
  return `<div class="d-lead"><div class="l1">${zen.slice(0, i)}</div>${zen.slice(i).trim() ? `<div class="l2">${zen.slice(i)}</div>` : ''}</div>`;
}
// 頭：いる場所｜札 → 題（点を軸に）→ 左に、だれが・いつ → 導入
export const atama0 = (p, H, naka = '', men = menwari(p)) => `<header class="d-atama men-${men[3]}" style="${daiSun(p)};--hb:${ten(p).haba.toFixed(3)};--tk:${tenTakasa(p)};${menStyle(men)}">
<div class="d-men">${H.michi(p)}${H.dai1(p)}${ookiiTen(p, { men: men[3] })}<div class="d-soba">${H.chosha(p)}${naka}</div>${ATAMA[p.name] ? `<p class="d-hitokoto">${[].concat(ATAMA[p.name]).map((s, i, L) => L.length > 1 ? `<span class="nb">${s}</span>` : s).join('')}</p>` : ''}</div>
${dounyu(p, H)}${H.atamazu(p)}</header>`;
/* ---------- 章の頭の面 ----------
   はじめの章を除き、字の量の多い章から2つ（できるだけ、となり合わない）を選び、題を大きく、点を大きく、面を敷く。点の大きさは、その章の字の量。
   題が左右に分かれる所：読点があれば、そこ。無ければ WAKE（そこに点を打っても意味が変わらない所だけを、1つずつ読んで決めた。左に入る字の数）。
   どちらも無ければ、左にそのページの名を置く。節に id が無いときの鍵は、i と何番目か（0 から） */
const WAKE = {
  'accounting-changes-2027': { s2: 12, s4: 12 }, auditor: { i2: 8 }, candidate: { s2: 7 }, 'close-faster': { s2: 4, s5: 10 }, 'closing-outsourcing': { s2: 5, s4: 9 },
  'intercompany-balances': { s2: 11, s5: 12 }, 'ipo-audit-prep': { s2: 4, s4: 8 }, 'ipo-internal-control': { s3: 6, s5: 4 }, 'jsox-guide': { s5: 7 }, 'jsox-outsourcing': { s4: 7 },
  office: { s3: 11, s6: 7 }, 'outside-auditor': { s6: 8 }, 'subsidiary-closing': { s2: 7, s4: 11 }
};
const SHOU = { 'intercompany-balances': ['s2', 's5'], osaka: ['s2', 's4'] };      // 字の量で選ばずに、手で選んだページ
const hidariNa = p => { const k = String(p.mijikai || '').replace(/（[^）]*）/g, '').replace(/の一覧$/, ''); return k && k.length <= 12 ? k : oya(p); };
export function shou(html, p, H, erabu = SHOU[p.name]) {
  const zen2 = [...html.matchAll(/<section(?: id="[^"]*")? class="s s2/g)].map(m => m.index), owari = html.indexOf('d-kanren') > 0 ? html.indexOf('d-kanren') : html.length;
  const re = /<section(?: id="([^"]*)")? class="s s2([^"]*)"([^>]*)>((?:<span class="b-id"[^>]*><\/span>)*)<h2 class="s-midashi([^"]*)"([^>]*)>([\s\S]*?)<\/h2>/g, L = [...html.matchAll(re)];
  for (const m of L) { m.i = zen2.indexOf(m.index); m.id = m[1] || 'i' + m.i; m.n = moji(html.slice(m.index, zen2[m.i + 1] || owari)).replace(/\s/g, '').length; }
  let E = erabu ? L.filter(m => erabu.includes(m.id)) : [];
  if (!erabu) { const K = L.filter(m => m.i > 0 && !/lang="en"/.test(m[3]) && !/自主点検表|関連する/.test(moji(m[7]))).sort((a, b) => b.n - a.n); for (const hanare of [1, 0]) for (const m of K) if (E.length < 2 && !E.includes(m) && E.every(e => Math.abs(e.i - m.i) > hanare)) E.push(m); }
  E.sort((a, b) => a.i - b.i); const hidari = hidariNa(p), men0 = menwari(p); let k = -1;
  return html.replace(re, (zen, id, c, z, bid, c2, z2, naka) => {
    const m = L[++k], n = E.indexOf(m); if (n < 0) return zen;
    const men = mawasu(men0, n + 1), dai = moji(naka.replace(/<span class="s-en"[\s\S]*$/, '')), i = dai.indexOf('、'), w = i < 0 && WAKE[p.name] && WAKE[p.name][m.id] || 0;
    if (w) naka = wakeru(naka, w); const nashi = naka.includes('jk nashi'), mae = tsumeru(nashi ? hidari : dai.slice(0, w || i)), ato = tsumeru(nashi ? dai : dai.slice(w || i + 1));
    return `<section${id ? ` id="${id}"` : ''} class="s s2 s-men men-${men[3]}${c}" style="--m:${Math.max(3, mae.haba).toFixed(2)};--a:${Math.max(4, ato.haba).toFixed(2)};--mv:${mae.tate};--av:${ato.tate};--hb:${ten(p).haba.toFixed(3)};--tk:${ookisa(m.n, 15)};${menStyle(men)}"${z}>${bid}<h2 class="s-midashi${c2}"${z2}>${naka.replace('<span class="jk nashi">', `<span class="jk nashi" data-oya="${hidari}">`)}${ookiiTen(p, { tag: 'span', men: men[3] })}</h2>`;
  });
}
// 読点の無い題を、w 字めの後ろで左右に分ける。文節の切れ目でなければ、分けない
function wakeru(naka, w) {
  const re = /<span class="jk nashi"[\s\S]*?<span class="ato-n">([\s\S]*)<\/span><\/span><\/span>(?=<span class="s-en"|$)/, m = naka.match(re); if (!m) return naka; const L = m[1].match(/<span class="nb">(?:(?!<\/span>)[\s\S])*<\/span>/g) || []; let n = 0, k = 0;
  while (k < L.length && n < w) n += moji(L[k++]).length;
  if (n !== w || k === L.length) { console.warn('章の題を分けられない：', moji(m[1]), w); return naka; }
  const kumi = (mae, ato) => `<span class="jk"><span class="mae">${mae}</span><span class="tou">${chiisaiTen}</span><span class="ato"><span class="ato-n">${ato}</span></span></span>`;
  return naka.replace(re, kumi(L.slice(0, k).join(''), L.slice(k).join('')));
}
// 仕上げ：page の返り値は、かならずこれを通す。
//   章の頭の面を敷き、相談の入口の1文を、軸ぞろえにする。o.shou に節の id の並びを渡すと、面を敷く章を自分で選べる（[] で無し）
/* 長い文節の中の、切ってよい所（終わりから何字か）。「します」「からです」「ください」の頭か、漢字の頭。熟語・片仮名の語・数と単位は割らない */
const KAN = /[一-龠々]/, HITOTSU = [/[ァ-ヶー]/, /[a-z0-9]/i, KAN], KASHIRA = /^(?:[一-龠々]され|.(?:しま|した|しな|する|くださ|いただ|から|まで|でし|です|でき|かも|かで)|[てで][いおあくみ]|[にくとう]な[りらる]|[はがもでて]あ[りる])/;
const TSUNAGI = /[一-龠々0-9,.:．〜]\|[一-龠々0-9,.:．]|\|の[0-9]|[0-9]か\|月/;      // 文節の切れ目でも、離さない所
function kireme(t) {
  const c = [...t], n = c.length;
  const yoi = i => { const a = c[n - i - 1], b = c[n - i]; return i < n && !HITOTSU.some(r => r.test(a) && r.test(b)) && !/[0-9〜,.:第（「『・／]/.test(a) && !/[ぁぃぅぇぉっゃゅょァィゥェォッャュョー,.:、。）」』・／]/.test(b) && !(/[おご]/.test(a) && KAN.test(b)); };
  return [4, 5, 6, 7].find(i => yoi(i) && KASHIRA.test(c.slice(n - i - 1).join(''))) || [4, 5, 6, 7, 3].find(i => yoi(i) && KAN.test(c[n - i])) || [4, 5, 6, 7].find(yoi) || 0;
}
export function shiage(html, H, o = {}) {
  // 段落の終わりは、語の途中で切れずに、まとまって次の行へ移る。長い文節は、パソコンでは丸ごと（.ob）、スマホでは終わりの語だけ（.ow）
  const zoroe = s => sokubun(H.nb(s)), ow = (m, a, b) => {
    const c = [...a]; if (c.length < 6 || /[&;]/.test(c.slice(-14).join(''))) return m;
    const L = H.kiru(c.slice(-30).join('')); let t = ''; while (L.length && ([...t].length < 4 || TSUNAGI.test(L.at(-1).slice(-2) + '|' + t.slice(0, 2)))) t = L.pop() + t;
    const n = [...t].length, k = n > 7 ? kireme(t) : 0; if (n > 12 && !k) return m;
    const p = /<\/p>$/.test(b), o = [...t].slice(-k).join('').split(/[\s　]/).pop();
    if (!/[^\x00-\x7f]/.test(o) || /^[a-z]/i.test(o) && /[a-z]$/i.test(a.slice(0, a.length - o.length))) return m;
    const mae = p && k && n < 13 ? t.slice(0, t.length - o.length) : '';
    return `${a.slice(0, a.length - mae.length - o.length)}${mae ? `<span class="ob">${mae}` : ''}<span class="ow">${o}</span>${mae ? '</span>' : ''}${b}`;
  };
  return shou(String(html), H._p, H, o.shou)
    .replace(/<section class="d-cta"[\s\S]*?<\/section>/, m => m      // 相談の入口の1文は、先に軸ぞろえにする
      .replace(/<span class="s-dai">([^<]*、[^<]*)<\/span>/, (a, s) => `<span class="s-dai c-dai">${zoroe(s)}</span>`)
      .replace(/<p class="r-state">([^<]*、[^<]*)<\/p>/, (a, s) => `<p class="r-state c-dai">${zoroe(s)}</p>`))
    .replace(/<(p|dt|dd)((?:\s+id="[^"]*")?)>([^<]{0,5}<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>[^<]{0,5})<\/\1>/g, '<$1$2 class="p-a">$3</$1>')      // リンクだけの行は、押せる高さを持つ
    .replace(/(<figure\b[^>]*?) role="group"([^>]*>(?:(?!<\/figure>)[\s\S])*<figcaption)/g, '$1$2')      // 説明のある図は、そのまま図として読まれる
    .replace(/(<div class="d-hon"[\s\S]*)$/, m => m.replace(/<img (?![^>]*loading=)/g, '<img loading="lazy" '))      // 下の写真は、近づいてから読む
    .replace(/>([^<>]*（(?:PDF|A4)[^<>（）]{0,12}）[^<>]*)</g, (m, x) => `>${x.replace(/（(?:PDF|A4)[^（）]{0,12}）/g, k => `<span class="ow">${k}</span>`)}<`)      // 札は、途中で折らない
    .replace(/([^<>\n]+)(<br\b)/g, ow)
    .replace(/([^<>\n]+)((?:<\/(?:a|strong|b|em|small|span|time)>)*<\/(?:p|li|dd|figcaption|blockquote)>)/g, ow)
    .replace(/(<a\b[^>]*\bhref="(?:https?:\/\/|[^"]*\.pdf)[^>]*>)([^<>\n]+)(<\/a>)/g, (m, h, a, b) => h + ow(a + b, a, b))      // 「外部」「PDF」の札は、リンクの終わりの語から離れない
    .replace(/<(p|dd|li)(\s[^>]*)?>((?:(?!<\/?(?:p|dd|li|div|ul|ol|dl|dt|figure|table|details|h\d)\b)[\s\S])*)<\/\1>/g, (m, t, z = '', naka) => {      // 短い文は、文節で折る。長い段落は、行の右端がそろうほうを取る
      const L = naka.split(/<br\b[^>]*>/).map(x => moji(x).length); if (Math.max(...L) > 46 || Math.max(...L) < 9) return m;
      return `<${t}${/\bclass="/.test(z) ? z.replace(/\bclass="/, 'class="mj ') : z + ' class="mj"'}>${naka}</${t}>`;
    });
}
export const ateru = (p, H) => `${atama0(p, H)}
${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}`;
export { Ten };
