#!/usr/bin/env node
// 1つの案の、全ページの HTML を書き出す。使い方は 使い方.md
//   node kakidashi.mjs <案のフォルダ> [--page=close-faster,contact | --gawa=gyoumu | --gawa=yomu | --gawa=top]
// 中身：naiyou/（正本）、見た目：<案>/kata/bubun.mjs（頭・メニュー・足）と <案>/kata/kata.mjs（下層の中身）
import { rogoIreru } from './rogo.mjs';
import { hondanaIreru } from './hondana.mjs';
import { iikae } from './iikae.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as T from './buhin.mjs';
import { kiru } from './bunsetsu.mjs';
import { ORANAI, JO } from './oranai.mjs';

const { esc, attr, at, text, nb, hi, mado, a, gazou, kashira } = T;
const KOKO = path.dirname(fileURLToPath(import.meta.url)), NAIYOU = path.join(KOKO, 'naiyou');
const HONBAN = 'https://www.kenji-sato.jp/';
// 図の既定の見た目（zu.css）。その図の決まりが案のCSSに無いときだけ、ページの頭に入れる（見出しの !番号 の案には入れない。+ の図には、先に @moto を入れる）
const ZU = Object.fromEntries(!fs.existsSync(path.join(KOKO, 'zu.css')) ? [] : fs.readFileSync(path.join(KOKO, 'zu.css'), 'utf8').split('/* @').slice(1).map(x => { const d = x.slice(0, x.indexOf('*/')).split(' '); return [d[0], { shita: d.includes('+'), nai: d.filter(y => /^!\d\d$/.test(y)).map(y => y.slice(1)), css: x.slice(x.indexOf('*/') + 2).trim() }]; }));
const ZU_ME = { 'r-map': /class="b-zu b-danzu r-map"[^]*?<svg viewBox="0 0 100 44"/ }; // 名の前に別の札が付く図
const zuIreru = (html, css, no) => { const k = Object.keys(ZU).filter(k => k !== 'moto' && !ZU[k].nai.includes(String(no)) && (ZU_ME[k] || new RegExp(`class="b-zu ${k}["\\s]`)).test(html) && !css.includes('.' + k) && !new RegExp(`<style[^>]*>[^<]*\\.${k}`).test(html)), m = k.filter(k => ZU[k].shita).map(k => '.' + k);
  const s = [...(m.length ? [ZU.moto.css.replaceAll('ZU', m.join())] : []), ...k.map(k => ZU[k].css)].join('\n'); return s ? html.replace('</head>', () => `<style>\n${s}\n</style>\n</head>`) : html; };
// 途中で折らない： 「J-SOX」「PwC Japan」「有価証券報告書」「キャッシュ・フロー」など（小さい「ャ」が行の頭に来るのを防ぐ）と、文の終わりのひとまとまり（行の終わりに1〜2文字だけ残るのを防ぐ）。
// 見出し・ボタン・表・図の中と、折れないように組んである字（.nb）は、そのまま。<o-n> は「折らない」だけの印で、見た目も意味も持たない
const TOBASU = '<(script|style|svg|h[1-4]|button|title|option|textarea|select|label|nav|code|table)\\b[^>]*>[\\s\\S]*?<\\/\\1>';
const JSOX = new RegExp(TOBASU + '|<span class="nb">[^<]*<\\/span>|<o-n>[^<]*<\\/o-n>|<[^>]*>|J-SOX|PwC Japan|佐藤健司(?!公認会計士事務所)|有価証券報告書|キャッシュ・フロー|(?<=キャッシュ・フロー)計算書|セーフティーネット|コストセンター|リースの識別|オンラインにも', 'g');
const OWARI = new RegExp(TOBASU + '|<figure\\b[^>]*>(?=<p>)|(?<=<figure\\b[^>]*><p>(?:(?!<\\/?p>)[\\s\\S])*<\\/p>)[\\s\\S]*?(?=<figcaption|<\\/figure>)|<figure\\b[\\s\\S]*?(?=<figcaption|<\\/figure>)|([^<>]{2,})((?:<\\/(?:span|strong|em|a)>)*<(?:\\/(p|dd|li|figcaption|summary)|br\\s*\\/?)>)', 'g');
const shu = c => /[ァ-ヶー]/.test(c) ? 1 : /[ぁ-ん]/.test(c) ? 2 : /[一-龥々]/.test(c) ? 3 : /[0-9A-Za-z]/.test(c) ? 4 : 5;
const kugiri = o => { const d = /でしょうか。?$/.exec(o); if (d) return d[0]; const c = [...o], n = c.length; for (let i = n - 4; i >= n - 10 && i > 0; i--) if (shu(c[i]) !== shu(c[i - 1]) && shu(c[i]) !== 2 && shu(c[i]) !== 5 && shu(c[i - 1]) !== 5) return c.slice(i).join(''); return shu(c[n - 5]) === 3 ? '' : c.slice(-5).join(''); };
const owari = (z, bun, ato, tag) => { const s = (bun || '').trimEnd(), n = [...s].length; if (!bun || /[&\n]/.test(s.slice(-14)) || tag === 'li' && !s.endsWith('。')) return z;
  const k = kiru(s); let o = k.pop(); while (k.length && [...o].length < 4) o = k.pop() + o; if ([...o].length > 10) o = kugiri(o); o = o.trimStart();
  return n < 11 && !s.endsWith('。') || o.length < 2 || /[0-9A-Za-z]$/.test(s.slice(0, s.length - o.length)) && /^[0-9A-Za-z]/.test(o) ? z : s.slice(0, s.length - o.length) + '<o-n>' + o + '</o-n>' + bun.slice(s.length) + ato; };
// 文の中の部品（リンクなど）が1つだけの時は、印を外す。案のCSSの「子が1つだけ」の決まり（リンクの押す所を広げる、など）を変えないため。小さい字（small）には、その決まりが無いので外さない
const TAGU = /<!--[^]*?-->|<(script|style|svg)\b[^>]*>[^]*?<\/\1>|<(\/?)([a-z][\w-]*)(?:"[^"]*"|'[^']*'|[^'">])*?\/?>/gi, KARA = /^(br|wbr|img|input|hr|source|link|meta|embed|col|area|base|track)$/;
const hodoku = html => { const tsumi = [{ ko: 0, on: [] }], nuku = []; let m; TAGU.lastIndex = 0;
  while ((m = TAGU.exec(html))) { const o = tsumi.at(-1), t = (m[3] || '').toLowerCase();
    if (m[1]) o.ko++; else if (!t) continue;
    else if (m[2]) { if (o.t !== t) continue; tsumi.pop(); if (t === 'o-n') tsumi.at(-1).on.at(-1).push([m.index, m[0].length]); else if (o.ko === 1 && !o.br) nuku.push(...o.on.flat()); }
    else { if (t === 'o-n') o.on.push([[m.index, m[0].length]]); else { o.ko++; if (/^(w?br|small)$/.test(t)) o.br = 1; } if (!KARA.test(t)) tsumi.push({ t, ko: 0, on: [] }); } }
  return nuku.sort((a, b) => b[0] - a[0]).reduce((h, [i, n]) => h.slice(0, i) + h.slice(i + n), html); };
// リンクのすぐ後ろに「）」「、」などが続く所の印（data-ts）。PDFや外部の札が箱のままだと、その字だけが次の行の頭に落ちるので、札を文字と同じ扱いにする
const FUDA = /(<a\b[^>]*)(>(?:(?!<\/?a\b)[^])*<\/a>(?:<\/(?:span|strong|em|b|small|cite)>)*)(?=[）」』】〉》、。，．・])/g;
const ON = 'o-n{display:contents!important;white-space:nowrap}';
// 文に「PDF」とあるリンクの印（data-mei）。案の css は、この印のあるリンクに「PDF」の札を重ねない
const MEI = /(<a\b(?![^>]*\sdata-mei)[^>]*\sdata-pdf)([^>]*>)((?:(?!<\/?a\b)[^])*)(?=<\/a>)/g, mei = html => html.replace(MEI, (m, a, b, n) => /PDF/.test(n.replace(/<[^>]+>/g, '')) ? `${a} data-mei${b}${n}` : m);
const SEN = /(?<!<span class="j-fuda">)(<a\b(?![^>]*\sdata-mei)[^>]*\sdata-pdf data-ts>)((?:(?!<\/?a\b)[^])*)(?=<\/a>)/g;
const fudaToji = (html, an) => { let h = mei(html).replace(FUDA, '$1 data-ts$2'); if (an.fudaSen) h = h.replace(SEN, '$1<span class="sn">$2</span>'); return h === html ? h : h.replace(ON, () => ON + 'a[data-ts]:is([data-pdf],[data-soto])::after{display:inline!important}'); };
// 候補者のページの題： 名前と肩書きが「佐藤 健司社外監査役」とくっつかないように、名前のあとで行を変える
const NAMAE = /(<h1\b[^>]*>\s*<span class="nb)(">佐藤 健司 ?<\/span>)(?=(?:<wbr>)?<span class="nb">)/;
const namae = html => html.replace(NAMAE, '$1" style="display:block$2');
// 言葉の一覧（oranai.mjs）も使う案（設定に oranai）では、札の中と、もう包んである所はそのままにして、札のすぐ後ろの助詞は札の中へ入れる
const FUDA_O = '<span (?:class="(?:nw|kz|owari)[^"]*"|data-o(?:="")?)>', FUDA_JO = new RegExp(`(${FUDA_O}[^<]{1,24})</span>(${JO.slice(0, -1)})`, 'g');
const KUWASHIKU = new RegExp(TOBASU.replace('|table', '') + `|<span class="nb">[^<]*</span>|<o-n>[^<]*</o-n>|${FUDA_O}[^<]*</span>|<[^>]*>|(?:一時差異|たどり(?:ます)?|たどれる|いくつか|その後(?:[のにもはで]|から)?|段階\\d\\d|食い違(?:う|い|って|った)|受け持(?:って|った|つ|ち)|担当部門(?:が|の|に|を|は|と)?|\\d+か月前(?:ごろ)?に?)|${ORANAI}`, 'g');
const kuwashiku = html => html.replace(/<main\b[^]*?<\/main>/, z => z.replace(FUDA_JO, '$1$2</span>').replace(KUWASHIKU, m => m[0] === '<' ? m : m.split(/(?<=フロー)(?=計算書)/).map(x => `<o-n>${x}</o-n>`).join('<wbr>')));
const orenai = (html, an) => { const i = html.indexOf('<body'), k = an.oranai ? kuwashiku : h => h; return html.slice(0, i) + (an.oranai ? h => h : hodoku)(k(bunsetsu(html.slice(i))).replace(JSOX, m => m[0] === '<' ? m : `<o-n>${m}</o-n>`).replace(OWARI, (z, _, bun, ato, tag) => owari(z, bun, ato, tag))); };
// お問い合わせの頭の2文と、入力欄の案内は、言葉の途中で折れないように、文節ごとに印を付ける（「|」の所だけで折れる）
const ORE_BUN = ['いまの状況を、|正確な言葉にして|お返しします。', '（30〜60分・|オンライン）に、|費用は|いただいて|おりません。', '一文でも|構いません|（5〜4,000文字）。', '関係者の|氏名は|書かずに|お送りください。'];
const ORE_ME = new RegExp('<(script|style|svg|textarea|title|option)\\b[^>]*>[^]*?<\\/\\1>|<[^>]*>|' + ORE_BUN.map(b => b.replaceAll('|', '')).join('|').replace(/[()]/g, '\\$&'), 'g');
const bunsetsu = html => html.replace(ORE_ME, m => m[0] === '<' ? m : ORE_BUN.find(b => b.replaceAll('|', '') === m).split('|').map(x => `<o-n>${x}</o-n>`).join('<wbr>'));
const yomu = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const L = x => x || [];

// ── ページの順番・種類・短い題 ───────────────────────────
// [名前, 種類, メニューでの題]。種類は data-shurui に入る
export const KUMI = [
  { na: '業務内容', en: 'Services', oya: 'services', p: [['services', 'gyoumu-ichiran', '業務内容の一覧'], ['closing-improvement', 'gyoumu', '決算・開示支援'], ['jsox-ipo', 'gyoumu', '内部統制・J-SOX'], ['ipo-preparation', 'gyoumu', 'IPO準備支援'], ['consolidated-closing', 'gyoumu', '連結決算の支援'], ['internal-audit', 'gyoumu', '内部監査'], ['lease-accounting', 'gyoumu', '新リース会計基準の対応支援'], ['outside-cfo', 'gyoumu', '社外CFO'], ['fraud-investigation', 'gyoumu', '不正調査・不正対応'], ['aup', 'gyoumu', 'AUP業務（合意された手続）'], ['ai', 'gyoumu', 'AI・ITの活用'], ['online', 'gyoumu', '全国の会社への支援（オンラインと出張）'], ['osaka', 'gyoumu', '大阪の会社へのご支援']] },
  { na: '代表ノート', en: 'Journal', oya: 'journal', p: [['journal', 'note-ichiran', '代表ノートの一覧'], ['close-faster', 'note', '決算早期化の進め方'], ['closing-outsourcing', 'note', '決算期だけ、経理業務を外部に委託するとき'], ['consolidation-package', 'note', '連結パッケージの増減分析を、どう設計するか'], ['intercompany-balances', 'note', '連結決算で、親会社と子会社の残高が合わないとき'], ['subsidiary-closing', 'note', '子会社の決算と内部統制は、どこから確かめるか'], ['accounting-changes-2027', 'note', '2027年4月から、決算と開示で変わること'], ['jsox-guide', 'note', 'J-SOX対応の進め方'], ['jsox-outsourcing', 'note', 'J-SOXの外部委託で会社に残る責任'], ['ipo-audit-prep', 'note', 'ショートレビューと会計監査の違い（IPO準備）'], ['ipo-internal-control', 'note', '上場準備の内部統制は、どこから始めるか'], ['sample-closing', 'mihon', '決算スケジュール表（説明用サンプル）'], ['sample-jsox', 'mihon', '現状診断の成果物（説明用サンプル）']] },
  { na: '事務所について', en: 'About', oya: 'about', p: [['about', 'jimusho', '事務所について'], ['profile', 'hito', 'プロフィール'], ['office', 'jimusho', '事務所案内'], ['news', 'shirase', 'お知らせ']] },
  { na: '社外監査役', en: 'Outside Auditor', oya: 'auditor', p: [['auditor', 'kansayaku', '社外監査役について'], ['outside-auditor', 'kansayaku', '就任のご相談'], ['candidate', 'hito', '候補者のプロフィール']] },
  { na: 'お問い合わせ', en: 'Contact', oya: 'contact', p: [['contact', 'soudan', 'お問い合わせ'], ['sitemap', 'chizu', 'サイトマップ']] },
];
const SHURUI = { index: 'top', 404: 'nashi' }, MIJIKAI = { index: 'トップページ', 404: 'ページが見つかりません' }, KUMIDE = {};
for (const k of KUMI) for (const [n, s, t] of k.p) { SHURUI[n] = s; MIJIKAI[n] = t; KUMIDE[n] = k; }
const JUN = KUMI.flatMap(k => k.p.map(x => x[0]));
export const SHURUI_NA = { top: 'トップページ', 'gyoumu-ichiran': '業務内容', gyoumu: '業務内容', 'note-ichiran': '代表ノート', note: '代表ノート', mihon: '見本', jimusho: '事務所について', hito: '事務所について', kansayaku: '社外監査役', soudan: 'お問い合わせ', shirase: 'お知らせ', chizu: 'サイトマップ', nashi: '' };

// ── リンクを、案の中で閉じる形にそろえる ─────────────────────
export function saki(href) {
  let h = String(href ?? '');
  if (h.startsWith(HONBAN)) h = h.slice(HONBAN.length) || './';
  if (/^(https?:|mailto:|tel:|#)/.test(h)) return h;
  h = h.replace(/^\/(?!\/)/, '').replace(/^\.\//, '');
  if (h === '') return 'index.html';
  if (h[0] === '#') return 'index.html' + h;
  if (/\.pdf($|#)/.test(h)) return HONBAN + h;
  return h;
}
const soto = h => /^https?:/.test(h);
export function linkNaosu(html) {
  return String(html).replace(/<a\b([^>]*)>/g, (m, z) => {
    const g = /\shref="([^"]*)"/.exec(z); if (!g) return m;
    const h = saki(g[1].replace(/&amp;/g, '&')), pdf = /\.pdf($|#)/.test(h), n = /^([a-z0-9-]+)\.html/.exec(h);
    let y = z.replace(/\shref="[^"]*"/, '').replace(/\sdownload(="[^"]*")?/, '');
    if (soto(h)) { y = y.replace(/\s(target|rel)="[^"]*"/g, ''); y += ' target="_blank" rel="noopener"' + (pdf ? ' data-pdf' : ' data-soto'); }
    else if (n && !/\sdata-p=/.test(y)) y += ` data-p="${n[1]}"`;
    return `<a href="${attr(h)}"${y}>`;
  }).replace(/(<img\b[^>]*\ssrc=")(?!data:|https?:|img\/)([^"]+)/g, (m, x, s) => x + 'img/' + s.split('/').pop());
}

// ── 正本を読む ────────────────────────────────
const K = yomu(path.join(NAIYOU, 'kyotsu.json'));
const HEN = fs.existsSync(path.join(NAIYOU, 'hensyu.json')) ? yomu(path.join(NAIYOU, 'hensyu.json')) : { pages: [] };
const P = {};
for (const f of fs.readdirSync(path.join(NAIYOU, 'pages')).filter(f => f.endsWith('.json')).sort()) {
  const p = yomu(path.join(NAIYOU, 'pages', f)); if (p.raw !== undefined) continue;
  p.name = p.name || f.replace(/\.json$/, ''); if (p.hero && !p.hero.kire && p.hero.h1Kire) p.hero.kire = p.hero.h1Kire; P[p.name] = p;
  if (p.name === 'contact') for (const s of L(p.sections)) for (const b of L(s.blocks)) for (const r of L(b.fields)) if (L(r.hint).length > 1) r.hint.reverse();   // 迎える文を先に、書かないでほしい物を後に
}
// 相談の文例68（お問い合わせの正本から）。k は飛び先の名（#ask-close の ask-close）、l 札、m 見出し、b 文、s もとの分類
const BUN = (() => { const o = []; if (P.contact) JSON.stringify(P.contact.sections, (k, v) => { if (v && v.type === 'form') L(v.ask).forEach(x => o.push({ k: x.hash, l: text(x.label), m: text(x.subject).replace(/^ご相談：/, ''), b: text(x.body), s: x.kind || x.key })); return v; }); return o; })();
// 部品の中の文字を、順に集める
export function moji(x) {
  if (x === null || x === undefined) return ''; if (typeof x === 'string') return text(x); if (typeof x !== 'object') return '';
  if (Array.isArray(x)) return x.map(moji).filter(Boolean).join(' ');
  if (x.type === 'form' || x.type === 'html') return text(x.html);
  if (x.type === 'figure' && x.blocks) x = { ...x, html: undefined }; // 図の html は blocks と同じ中身
  return Object.entries(x).filter(([k, v]) => !/^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|fold|figure|unordered|start|w|h|svgSp|deco|label|desc|groupStart|rowIds|no|figureAt|authorAt|img|kire|moto|alt|titleId|tId|download|nameHref|state|carry|dir|part|marks?|groupLabel)$/.test(k) || k === 'figure' && typeof v === 'object').map(([, v]) => moji(v)).filter(Boolean).join(' ');
}
const setsuZenbu = p => { const o = []; const f = (s, oya) => { o.push({ ...s, oya }); L(s.children).forEach(c => f(c, s)); }; L(p.sections).forEach(s => f(s, null)); return o; };
const HTML_KARA = (html, na) => { const o = []; String(html).replace(/href="([^"]+)"/g, (m, h) => { const n = /^([a-z0-9-]+)\.html/.exec(saki(h)); if (n && n[1] !== na && P[n[1]]) o.push(n[1]); }); return o; };

for (const n of Object.keys(P)) {
  const p = P[n];
  p.shurui = SHURUI[n] || 'nashi'; p.mijikai = MIJIKAI[n] || text(p.hero.h1); p.kumi = KUMIDE[n] || null;
  p.hensyu = L(HEN.pages).find(x => x.file.replace(/\.html$/, '') === n) || null;
  const i = JUN.indexOf(n); p.jun = i;
  p.mae = i > 0 ? JUN[i - 1] : null; p.tsugi = i >= 0 && i < JUN.length - 1 ? JUN[i + 1] : null;
  p.setsu = setsuZenbu(p);
  p.jisuu = moji([p.hero.lead, p.sections]).replace(/\s/g, '').length;
  p.fun = Math.max(1, Math.round(p.jisuu / 600));                         // 読む時間（分）。1分600字
  p.kazu = { setsu: p.sections.length, toi: 0, hyou: 0, zu: 0, dan: 0 };
  JSON.stringify(p.sections, (k, v) => { if (v && v.type) { if (v.type === 'faq') p.kazu.toi += v.items.length; if (v.type === 'table') p.kazu.hyou++; if (v.type === 'figure') p.kazu.zu++; if (v.type === 'steps') p.kazu.dan++; } return v; });
}
// 1行の説明：一覧のページ（業務内容・代表ノート）にある補足の文から拾う。無ければ主役の1文
for (const oya of ['journal', 'services', 'about', 'auditor', 'sitemap']) if (P[oya]) JSON.stringify(P[oya], (k, v) => {
  if (v && typeof v === 'object' && v.href && (v.sub || v.html)) { const n = /^([a-z0-9-]+)\.html(#.*)?$/.exec(saki(v.href)); if (n && P[n[1]] && !P[n[1]].hito) { const s = text(v.sub || v.html); if (s && s.length < 70 && s !== text(v.t)) P[n[1]].hito = s; } }
  return v;
});
for (const n of Object.keys(P)) if (!P[n].hito) P[n].hito = P[n].hensyu ? P[n].hensyu.shuyaku : text(P[n].head.description || '');
// 関係のあるページ：本文のリンクを数える（どちら向きでも1つ）
const KANKEI = {};
{
  const W = {}; const tasu = (x, y, w) => { W[x] = W[x] || {}; W[x][y] = (W[x][y] || 0) + w; };
  for (const n of Object.keys(P)) for (const m of HTML_KARA(JSON.stringify([P[n].hero, P[n].sections, P[n].after]).replace(/\\"/g, '"') + ' ' + [...JSON.stringify([P[n].hero, P[n].sections, P[n].after]).matchAll(/"href":"([^"]+)"/g)].map(m => `href="${m[1]}"`).join(' '), n)) { tasu(n, m, 1); tasu(m, n, .6); }
  for (const n of Object.keys(P)) KANKEI[n] = Object.entries(W[n] || {}).filter(([m]) => !/^(index|sitemap|404|contact)$/.test(m)).sort((x, y) => y[1] - x[1]).map(x => x[0]);
}

// ── 案の型に渡す道具 H ────────────────────────────
function dougu(an, kata) {
  const H = { an, K, P, KUMI, KANKEI, BUNREI: BUN, esc, attr, at, text, nb, kiru, hi, mado, gazou, kashira, saki, a, SHURUI_NA };
  H.dai = kata.dai || ((s, kire) => T.kirenb(s, kire));
  const { block, blocks, naka, moto } = T.tsukuru(kata.buhin || {}, H); Object.assign(H, { block, blocks, naka, moto });
  H.p = n => P[n];
  H.link = (n, naka, o = {}) => `<a${at({ href: n + '.html' + (o.hash ? '#' + o.hash : ''), 'data-p': n, class: o.class, 'aria-current': o.ima && o.ima === n ? 'page' : undefined, ...o.at })}>${naka ?? (P[n] ? P[n].mijikai : MIJIKAI[n] || n)}</a>`;
  H.kankei = (p, k = 3) => KANKEI[p.name].slice(0, k).map(n => P[n]);
  // いつも同じ「でたらめ」。ページの名前から決まるので、書き出すたびに変わらない
  H.tane = na => { let h = 2166136261; for (const c of String(na)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  H.mokuji = p => p.toc.length ? p.toc.map(t => ({ href: saki(t.href), t: t.t })) : p.sections.filter(s => s.id && s.title).map(s => ({ href: '#' + s.id, t: s.title }));
  // 節。出典（after.sources）を、もとの場所に戻してから書く
  H.naka1 = (p, s) => { const bl = [...s.blocks]; for (const b of L(p.after.sources).filter(b => b.at === s.id && s.id).sort((x, y) => y.pos - x.pos)) bl.splice(b.pos, 0, b); return bl; };
  H.midashi = (s, lv = 2) => s.title ? `<h${lv}${at({ class: 's-midashi', id: s.titleId })}>${s.no ? `<span class="s-bangou">${s.no}</span> ` : ''}${H.dai(s.title, s.kire)}${s.en ? ` <span class="s-en" lang="en">${s.en}</span>` : ''}</h${lv}>` : '';
  H.setsu = (p, s, lv = 2) => kata.setsu && lv === 2 ? kata.setsu(p, s, H) : H.setsu0(p, s, lv);
  const linkOoi = h => { const mj = x => x.replace(/<[^>]+>/g, '').replace(/\s+/g, '').length, zen = mj(h), l = [...h.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].reduce((n, m) => n + mj(m[1]), 0); return zen > 0 && zen < 900 && l / zen > .15; };
  H.setsu0 = (p, s, lv = 2) => { const naka = H.blocks(H.naka1(p, s)), e = linkOoi(naka) ? 'section' : 'div'; return `<section${at({ id: s.id, class: 's s' + lv, lang: s.lang, 'data-setsu': lv === 2, 'aria-label': s.title ? undefined : s.label })}>${mado(s.ids)}${H.midashi(s, lv)}\n<${e} class="s-naka">${naka}</${e}>\n${L(s.children).map(c => H.setsu0(p, c, lv + 1)).join('\n')}</section>`; };
  H.setsuZenbu = p => p.sections.map(s => H.setsu(p, s)).join('\n');
  // 頭：いる場所・題・導入・書いた人・図
  H.michi = p => p.crumbs.length ? `<nav class="d-michi" aria-label="いまの位置"><ol>${p.crumbs.map(c => c.href ? `<li><a${at({ href: c.href })}>${c.t}</a></li>` : `<li><span aria-current="page">${c.t}</span></li>`).join('')}</ol></nav>` : '';
  H.dai1 = p => { const h = p.hero, vh = h.vh ? `<span class="vh"${h.enMain ? ' lang="ja"' : ''}>${h.vh}</span>` : ''; return (h.label ? `<p class="d-label" lang="en">${h.label}</p>` : '') + (h.enMain ? `<h1 class="d-dai" lang="en">${h.en}${vh}</h1>${h.h1 ? `<p class="d-dai2">${H.dai(h.h1, h.h1Kire || h.kire)}</p>` : ''}` : `<h1 class="d-dai">${H.dai(h.h1, h.h1Kire || h.kire)}${vh}</h1>${h.k2 ? `<p class="d-dai2">${H.dai(h.k2, h.k2Kire)}</p>` : ''}${h.en ? `<p class="d-en" lang="en">${h.en}</p>` : ''}`); };
  H.lead = p => H.blocks(p.hero.lead);
  H.chosha = p => { const h = p.hero, d = h.dates; if (!h.author && !d) return ''; const hidzuke = d ? [d.published && `${hi(d.published)} 公開`, d.updated && `${hi(d.updated)} 更新`].filter(Boolean).join('<br>') : ''; return h.author ? H.block({ type: 'person', ...h.author, career: hidzuke || h.author.career }) : `<p class="d-hi">${hidzuke}</p>`; };
  H.atamazu = p => p.hero.figure ? H.block(p.hero.figure) : '';
  H.mokujiNav = p => { const m = H.mokuji(p); return m.length ? `<nav class="d-mokuji"${at({ id: p.tocId, 'aria-label': p.tocLabel || 'このページの目次' })} data-mokuji><ol>${m.map(t => `<li><a${at({ href: t.href })}>${t.t}</a></li>`).join('')}</ol></nav>` : ''; };
  // 終わり：関連・お問い合わせの帯・次のページ（いまのサイトにある分）
  H.kanren = p => {
    const r = p.after.relatedHead || {}; if (!L(p.after.related).length) return '';
    const g = []; for (const i of p.after.related) { const l = g[g.length - 1]; if (l && l.g === i.group && l.gl === i.groupLabel && !i.ids) l.i.push(i); else g.push({ g: i.group, gl: i.groupLabel, same: l && l.g === i.group, i: [i] }); }
    return `<section${at({ class: 'd-kanren', id: r.id })}>${mado(r.ids)}${r.title ? `<h2 class="s-midashi">${r.no ? `<span class="s-bangou">${r.no}</span> ` : ''}${H.dai(r.title, r.kire)}${r.en ? ` <span class="s-en" lang="en">${r.en}</span>` : ''}</h2>` : ''}${g.map(x => `${x.g && !x.same ? `<h3 class="b-h">${x.g}</h3>` : ''}${H.block({ type: 'links', label: x.gl, items: x.i })}`).join('\n')}</section>`;
  };
  H.cta = p => L(p.after.cta).length ? `<section class="d-cta" aria-label="お問い合わせ">${H.blocks(p.after.cta)}</section>` : '';
  H.tsugi = p => { const x = p.after.next; return x ? `<p class="d-tsugi"><a${at({ href: x.href })}><span class="s-fuda">${x.label || ''}</span>${x.group ? `<span class="s-soe">${x.group}</span>` : ''}<strong class="s-dai">${H.dai(x.t, x.kire)}</strong></a></p>` : ''; };
  // 既定の並び。kata.mjs の page が無いときに使う（全部の文が出る）
  H.main = p => `<header class="d-atama">${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}</div>${H.chosha(p)}${H.atamazu(p)}</header>\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
  // トップの「ご相談の例」。いまのトップにある3つを、閉じた1行にする（開くと、例・読む先・相談の文例）。na は stock・control・ipo
  H.rei = na => {
    const s = L(P.index && P.index.sections).find(x => x.id === 'examples'), i = s && L(s.blocks).flatMap(b => L(b.items)).find(x => x.id === 'example-' + na); if (!i) return '';
    const michi = i.a.find(b => b.type === 'steps'), yomuSaki = i.a.find(b => b.type === 'links' && b.role !== 'end'), sou = i.a.find(b => b.type === 'links' && b.role === 'end');
    return `<details class="t-rei" id="${i.id}">\n<summary><span class="t-rei-fuda">${s.title}</span><span class="t-rei-dai">${nb(i.sub)}</span></summary>\n<div class="t-rei-naka">\n${michi ? `<p class="t-rei-michi">${michi.items.map(x => `<span>${x.title}</span>`).join('')}</p>\n` : ''}${i.a.filter(b => b.type === 'p').map(b => `<p>${b.html}</p>`).join('\n')}\n${yomuSaki ? `<ul class="t-rei-saki">${yomuSaki.items.map(x => `<li><a${at({ href: x.href })}><span class="s-fuda">${x.kind || ''}</span><span class="s-dai">${nb(x.t)}</span></a></li>`).join('')}</ul>\n` : ''}${sou ? `<p class="t-rei-soudan"><a${at({ href: sou.items[0].href })}>${sou.items[0].t}</a></p>\n` : ''}</div>\n</details>`;
  };
  // 相談の文例（分類つき）
  H.bunreiNo = (re) => BUN.filter(b => re.test(b.k));
  return H;
}

// ── 1ページを組み立てる ────────────────────────────
function head(p, an, H, css, js) {
  const h = p.head, m = o => `<meta${at(o)}>`, dai = h.title;
  const setsumei = text(h.description || '') || p.hito;
  const sagasu = `佐藤健司公認会計士事務所（京都）のサイトの「${p.mijikai}」のページ。${setsumei.slice(0, 220)}${an.mie ? ' ' + an.mie : ''}`;
  return ['<meta charset="utf-8">', `<title>${dai}</title>`, m({ name: 'claude:search', content: sagasu.slice(0, 560) }),
    '<meta name="viewport" content="width=device-width,initial-scale=1">', `<script>document.documentElement.classList.add('js')</script>`,
    h.description !== undefined && `<meta name="description" content="${attr(text(h.description))}">`, m({ name: 'robots', content: 'noindex' }),
    m({ name: 'theme-color', content: an.themeColor }), m({ name: 'color-scheme', content: an.colorScheme || 'light' }),
    h.canonical && `<link${at({ rel: 'canonical', href: h.canonical })}>`,
    m({ property: 'og:type', content: p.name === 'index' ? 'website' : 'article' }), m({ property: 'og:title', content: (h.og && h.og['og:title']) || text(dai) }), m({ property: 'og:description', content: setsumei }),
    fs.existsSync(path.join(an.dir, 'img/ogp.png')) && m({ property: 'og:image', content: 'img/ogp.png' }), m({ name: 'twitter:card', content: 'summary_large_image' }),
    fs.existsSync(path.join(an.dir, 'img/shirushi.svg')) && '<link rel="icon" href="img/shirushi.svg" type="image/svg+xml">',
    L(an.fonts).length && '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    ...L(an.fonts).map(f => `<link${at({ rel: 'stylesheet', href: f })}>`), ...css.map(f => `<link${at({ rel: 'stylesheet', href: f })}>`),
    `<style>html,body{background:${an.bg}}:root{color-scheme:${an.colorScheme || 'light'}}${ON}</style>`,
    ...js.map(f => `<script${at({ src: f, defer: true })}></script>`),
    ...L(h.jsonld).map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].filter(Boolean).join('\n');
}
// Safari は、見た目（css）が届く前に部品（js）を動かすことがある。ページの終わりに1行置いておくと、どのブラウザでも、見た目がそろってから動く
const sorou = t => t.replace(/(?:<script>0<\/script>\n)?<\/body>(?![\s\S]*<\/body>)/, '<script>0</script>\n</body>');
const zokusei = (p, an) => at({ lang: 'ja', 'data-an': an.no, 'data-p': p.name, 'data-shurui': p.shurui });

async function main() {
  const [dirArg, ...opt] = process.argv.slice(2);
  if (!dirArg) { console.error('案のフォルダを渡してください'); process.exit(1); }
  const dir = path.resolve(dirArg), gawa = (opt.find(o => o.startsWith('--gawa=')) || '').slice(7), YOMU = /^(note-ichiran|note|mihon|shirase|chizu|nashi)$/;
  const only = gawa ? Object.keys(P).filter(n => gawa === 'top' ? n === 'index' : n !== 'index' && YOMU.test(P[n].shurui) === (gawa === 'yomu')) : (opt.find(o => o.startsWith('--page=')) || '').slice(7).split(',').filter(Boolean);
  const yomikomi = async f => fs.existsSync(path.join(dir, 'kata', f)) ? import(pathToFileURL(path.join(dir, 'kata', f)).href + '?t=' + Date.now()) : {};
  fs.mkdirSync(path.join(dir, 'kata'), { recursive: true });
  if (!fs.existsSync(path.join(dir, 'kata/kata.mjs'))) for (const f of ['kata.mjs', 'gyoumu.mjs', 'yomu.mjs']) if (!fs.existsSync(path.join(dir, 'kata', f))) fs.copyFileSync(path.join(KOKO, 'hinagata', f), path.join(dir, 'kata', f));
  const bubun = await yomikomi('bubun.mjs'), kata = await yomikomi('kata.mjs');
  if (!bubun.an) { console.error(`${dir}/kata/bubun.mjs に an がありません`); process.exit(1); }
  const an = { css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'], ...bubun.an, dir };
  const p1 = (x, p) => typeof x === 'function' ? x(p) : x, aru = f => fs.existsSync(path.join(dir, f));
  // 共通の部品とデータを写す
  for (const d of ['js', 'data', 'css', 'img']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.copyFileSync(path.join(KOKO, 'kyotsu.js'), path.join(dir, 'js/kyotsu.js'));
  fs.writeFileSync(path.join(dir, 'data/bunrei.json'), iikae(JSON.stringify(BUN)));
  fs.writeFileSync(path.join(dir, 'data/kankei.json'), iikae(JSON.stringify(KANKEI)));
  fs.writeFileSync(path.join(dir, 'data/sagasu.json'), iikae(JSON.stringify(sakuin())));
  for (const f of fs.readdirSync(path.join(KOKO, 'img'))) if (!fs.existsSync(path.join(dir, 'img', f))) fs.copyFileSync(path.join(KOKO, 'img', f), path.join(dir, 'img', f));
  const naosu = s => linkNaosu(s);
  const anCss = fs.readdirSync(path.join(dir, 'css')).filter(f => f.endsWith('.css')).map(f => fs.readFileSync(path.join(dir, 'css', f), 'utf8')).join('\n');
  let kaita = 0, dame = [];
  for (const n of Object.keys(P)) {
    if (only.length && !only.includes(n)) continue; const p = P[n]; let H, css, js;
    try { H = dougu(an, n === 'index' ? {} : { ...kata, buhin: p1(kata.buhin, p) }); css = [...an.css, ...(n === 'index' ? [] : L(p1(kata.css, p)).filter(aru))]; js = [...an.js, ...(n === 'index' ? [] : L(p1(kata.js, p)).filter(aru))]; }
    catch (e) { const s = String(e.message || e).slice(0, 300); if (!dame.includes(s)) dame.push(s); continue; }
    if (n === 'index') {   // トップは手で書いてある。目印のあいだだけ書き入れる
      const f = path.join(dir, 'index.html'); if (!fs.existsSync(f)) { dame.push('index.html がまだ無い'); continue; }
      let t = fs.readFileSync(f, 'utf8'); const nai = [];
      const ireru = (na, s) => { const re = new RegExp(`(<!--kata:${na}-->)[\\s\\S]*?(<!--/kata:${na}-->)`); if (!re.test(t)) { nai.push(na); return; } t = t.replace(re, (m, x, y) => `${x}\n${s}\n${y}`); };
      ireru('head', head(p, an, H, an.css, an.js)); if (bubun.atama) ireru('atama', naosu(bubun.atama(p, H))); if (bubun.menyu) ireru('menyu', naosu(bubun.menyu(p, H))); if (bubun.ashi) ireru('ashi', naosu(bubun.ashi(p, H)));
      const reiNai = []; for (const r of ['stock', 'control', 'ipo']) { const k = nai.length; ireru('rei-' + r, naosu(H.rei(r))); if (nai.length > k) { nai.pop(); if (!t.includes(`id="example-${r}"`)) reiNai.push('rei-' + r); } }
      t = t.replace(/<html\b[^>]*>/, m => { const c = /\sclass="[^"]*"/.exec(m); return `<html${zokusei(p, an)}${c ? c[0] : ''}>`; });
      t = rogoIreru(t, dir, true); fs.writeFileSync(f, iikae(sorou(t))); kaita++; if (nai.length) dame.push('index.html に目印が無い：' + nai.join('、'));
      if (reiNai.length) dame.push(`【お願い】トップの3つの業務の中に、「ご相談の例」の目印を1つずつ置く：${reiNai.map(r => `<!--kata:${r}--><!--/kata:${r}-->`).join(' ')}（決算・開示＝stock、内部統制＝control、IPO＝ipo）。いまのトップにある例3つで、下層の記事から #example-stock・#example-control が指されている。中身は道具が入れる。ふだんは題の1行だけが見え、押すと開く。見た目は .t-rei で、この案の世界に合わせる（使い方.md の2）`);
      continue;
    }
    let naka, ue, naka2, shita; try { naka = (kata.page ? kata.page(p, H) : null) ?? H.main(p); ue = bubun.atama ? naosu(bubun.atama(p, H)) : ''; naka2 = bubun.menyu ? naosu(bubun.menyu(p, H)) : ''; shita = bubun.ashi ? naosu(bubun.ashi(p, H)) : ''; } catch (e) { dame.push(`${n}：${decodeURIComponent(e.stack.split('\n').slice(0, 3).join(' ').replace(/file:\/\/\S*\//g, '')).slice(0, 260)}`); continue; }
    const iro = kata.an ? { ...an, ...(typeof kata.an === 'function' ? kata.an(p) : kata.an) } : an;   // 地の色などを、ページごとに変えたい案だけ
    const t = `<!DOCTYPE html>\n<html${zokusei(p, an)}>\n<head>\n${head(p, iro, H, css, js)}\n</head>\n<body>\n<a class="skip" href="#main">本文へ</a>\n<span id="top"></span>\n${ue}\n<main id="main" class="m m-${p.shurui}">\n${naosu(naka)}\n</main>\n${naka2}\n${shita}\n<script>0</script>\n</body>\n</html>\n`;
    fs.writeFileSync(path.join(dir, n + '.html'), iikae(fudaToji(namae(orenai(zuIreru(hondanaIreru(rogoIreru(t, dir), dir, n), anCss, an.no), an)), an))); kaita++;
  }
  // 担当への知らせ：全ページの土台（kihon.css）に、見た目がまだ無い既定の部品
  if (gawa !== 'gyoumu' && gawa !== 'yomu') {
    const kc = aru('css/kihon.css') ? fs.readFileSync(path.join(dir, 'css/kihon.css'), 'utf8') : '', km = aru('kata/kimari.md') ? fs.readFileSync(path.join(dir, 'kata/kimari.md'), 'utf8') : '';
    const nai = 'b-h b-ul b-ol b-dl b-hyou b-dan k-no k-toki k-dai k-soe k-fuda b-kurabe b-kashira b-toi b-zu b-chu b-shutten b-saki b-kubari b-hito b-in s-midashi d-atama d-dai d-lead d-mokuji d-kanren d-cta d-tsugi f-ran f-hissu f-machigai f-bunrei f-rei f-okuru f-todoita f-mail'.split(' ').filter(c => !new RegExp('\\.' + c + '(?![a-z0-9-])').test(kc));
    if (nai.length) dame.push(`【先にお願い】css/kihon.css に見た目が無い既定の部品：${nai.join(' ')} → 下層の2人（業務の側・読む側）が同じ土台で作れるように、いま足す（使い方.md の3）`);
    if (/shita\.(css|js)/.test(km)) dame.push('kimari.md の shita.css / shita.js は、kata/gyoumu.mjs・css/gyoumu.css・js/gyoumu.js（業務の側）と kata/yomu.mjs・css/yomu.css・js/yomu.js（読む側）に書きかえる（下層は2人で分けて作る。使い方.md の3と7）');
  }
  console.log(`${path.basename(dir)}：${kaita}ページを書いた`); for (const d of dame) console.log('  ！ ' + d); if (dame.length) process.exitCode = 2;
}

// 探すための索引。n 名前、t 題、k 種類、s [{i id, t 見出し, x 本文, q 質問か}]
const sakuinBun = s => s.replace('Accounting by Design. 情報を整理すると、もっと自由になれる。 ', '').replace('構造を見つけるKeyStructure足さないKeep itSimple', '構造を見つける。足さない。');
export function sakuin() {
  const o = [];
  for (const n of ['index', ...JUN]) {
    const p = P[n]; if (!p) continue; const s = [{ i: '', t: text(p.hero.h1 || p.mijikai), x: sakuinBun(moji(p.hero.lead)).slice(0, 400) }];
    for (const x of p.setsu) {
      const toi = []; const nuku = b => { if (b.type === 'faq') { b.items.forEach(i => toi.push({ i: i.id || x.id || (x.oya && x.oya.id) || '', t: text(i.q), x: moji(i.a).slice(0, 500), q: 1 })); return false; } return true; };
      const nokori = L(x.blocks).filter(nuku), id = x.id || (x.oya && x.oya.id) || '';
      if (x.title || nokori.length) s.push({ i: id, t: text(x.title || p.mijikai), x: sakuinBun(moji(nokori)).slice(0, 700) });
      s.push(...toi);
    }
    o.push({ n, t: p.mijikai, k: SHURUI_NA[p.shurui] || '', s });
  }
  return o;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
