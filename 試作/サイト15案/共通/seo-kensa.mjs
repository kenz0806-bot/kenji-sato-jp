#!/usr/bin/env node
// 検索（SEO）と AI の回答（AEO）のための検査。いまのサイトとくらべる。ブラウザなし・数秒。どこにも送らない。
//   node seo-kensa.mjs <本番の形に書き出したフォルダ> [--kuwashiku] [--page=about,close-faster] [--moto=<いまのサイト>] [--json=<ファイル>]
//   ・案のフォルダ（試作/サイト15案/11_見渡せる など）をそのまま渡してもよい。head だけ、いまのサイトのものと見なす
//   ・いまのサイト（リポジトリ直下）を渡すと、いまの弱い所（・）が出る
// 印：× いまより悪い（直す）　◎ いまより良い　△ 変わった（見て決める）　・ いまのサイトにもある弱い所　○ 同じ
// × が1つでもあれば、終わりの番号が 2 になる。画面の見え方と速さは hayasa.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as Y from './yomitori.mjs';
import { iikae } from './iikae.mjs';

const KOKO = path.dirname(fileURLToPath(import.meta.url)), SITE = 'https://www.kenji-sato.jp/';
const opt = process.argv.slice(2), arg = k => (opt.find(o => o.startsWith(`--${k}=`)) || '').slice(k.length + 3), dirArg = opt.find(o => !o.startsWith('--'));
if (!dirArg) { console.error('使い方：node seo-kensa.mjs <本番の形に書き出したフォルダ> [--kuwashiku]'); process.exit(1); }
const t0 = Date.now(), DIR = path.resolve(dirArg), MOTO = path.resolve(arg('moto') || path.join(KOKO, '../../..')), KUWA = opt.includes('--kuwashiku');
const yomu = f => fs.readFileSync(f, 'utf8'), aru = f => fs.existsSync(f), { tsume, bun, sagasu, hitotsu, cls } = Y;
const PG = fs.readdirSync(MOTO).filter(f => /^[a-z0-9-]+\.html$/.test(f) && !/^google[0-9a-f]+\.html$/.test(f)).map(f => f.slice(0, -5)).sort((a, b) => (b === 'index') - (a === 'index') || a.localeCompare(b));
const MIRU = arg('page') ? arg('page').split(',') : PG;
const TOI = JSON.parse(iikae(yomu(path.join(KOKO, 'naiyou/toi.json'))));      // 検索される問いと、答えの文（192問）
const CHIKAI = 50;                                                       // 「見出しのすぐ下」＝見出しの終わりから、答えの始まりまでが50字以内

// ── 1ページを読む ──────────────────────────────
const MIDASHI = (n, f) => /^(h[1-6]|summary|dt|caption|figcaption)$/.test(n.t) || (n.t === 'th' && n.z.scope === 'row') || cls(n, 't-toi') || cls(n, 'b-h') || (f === 'news' && n.t === 'time');
const saki = (h, f) => {                                                 // リンク先を「ページ名#id」にそろえる。外は null
  if (h.startsWith(SITE)) h = h.slice(SITE.length) || './'; if (/^([a-z]+:|\/\/)/i.test(h)) return null;
  if (h[0] === '#') return [f, h.slice(1)]; const [p, x = ''] = h.replace(/^\.?\//, '').replace(/\?[^#]*/, '').split('#');
  return p === '' || p === 'index.html' ? ['index', x] : /^[a-z0-9-]+\.html$/.test(p) ? [p.slice(0, -5), x] : null;
};
const omosaMemo = new Map();
const omosa = f => { if (!omosaMemo.has(f)) { const b = aru(f) ? fs.readFileSync(f) : Buffer.alloc(0); omosaMemo.set(f, { b: b.length, z: /\.(css|m?js|svg|html)$/.test(f) ? zlib.gzipSync(b).length : b.length, s: /\.m?js$/.test(f) ? b.toString('utf8') : '' }); } return omosaMemo.get(f); };
function yomuPage(dir, f, atama) {
  const file = path.join(dir, f + '.html'); if (!aru(file)) return null;
  const html = yomu(file), ne = Y.ki(html), body = hitotsu(ne, n => n.t === 'body') || ne, main = hitotsu(ne, n => n.t === 'main') || body, p = { f, dir, html, ne, body, main, ids: new Map(), kasanari: [] };
  sagasu(ne, n => { if (n.z.id) p.ids.has(n.z.id) ? p.kasanari.push(n.z.id) : p.ids.set(n.z.id, n); return false; });
  p.mihon = /<meta name="claude:search"|<!--kata:head-->/.test(html);
  const H = hitotsu(p.mihon && atama ? atama.ne : ne, n => n.t === 'head') || ne, metas = sagasu(H, n => n.t === 'meta'), M = k => (metas.find(n => n.z.name === k || n.z.property === k) || { z: {} }).z.content;
  p.head = { dai: (hitotsu(H, n => n.t === 'title') || { k: [] }).k.map(x => x.s).join('').trim(), setsumei: M('description'), robots: M('robots'), canonical: (hitotsu(H, n => n.t === 'link' && n.z.rel === 'canonical') || { z: {} }).z.href, ogp: M('og:title') + '｜' + M('og:description'), e: M('og:image') };
  p.lang = (hitotsu(ne, n => n.t === 'html') || { z: {} }).z.lang || ''; p.jldMoji = Y.jsonld(p.mihon && atama ? atama.ne : ne); p.jld = []; p.jldDame = 0; for (const s of p.jldMoji) try { p.jld.push(...Y.fushi(JSON.parse(s))); } catch { p.jldDame++; }
  p.h = Y.hira(main); p.zen = Y.mojiNo(body, { vh: 1 });
  p.mid = [...p.h.basho].filter(([n]) => MIDASHI(n, f)).map(([n, [a, b]]) => ({ n, a, b })).filter(x => x.b > x.a).sort((x, y) => x.b - y.b || x.a - y.a);
  p.a = sagasu(body, n => n.t === 'a' && n.z.href !== undefined).map(n => ({ n, na: Y.namae(n, p.ids), saki: saki(n.z.href, f), honbun: !!Y.oya(n, x => x === main) }));
  return p;
}
// 案の途中のもの（見本）の head は、いまのサイトのものを借りる（honban.mjs がそうするため）
const IMA = {}, SHIN = {}; for (const f of PG) { IMA[f] = yomuPage(MOTO, f); SHIN[f] = DIR === MOTO ? IMA[f] : yomuPage(DIR, f, IMA[f]); }
const nai = PG.filter(f => !SHIN[f]), mihon = PG.some(f => SHIN[f]?.mihon);

// ── サイト全体のこと：だれがどこを指しているか、@id の名前、画面にある言葉 ─────────
function zentai(P) {
  const z = { kuru: {}, kuruZen: {}, ids: new Map(), kotoba: '', dan: {} };
  for (const f of PG) { z.kuru[f] = new Set(); z.kuruZen[f] = new Set(); }
  for (const f of PG) if (P[f]) for (const a of P[f].a) if (a.saki && a.saki[0] !== f && z.kuru[a.saki[0]]) { z.kuruZen[a.saki[0]].add(f); if (a.honbun) z.kuru[a.saki[0]].add(f); }
  let ima = ['index']; z.dan.index = 0; while (ima.length) { const t = []; for (const f of ima) for (const a of P[f]?.a || []) if (a.saki && z.kuru[a.saki[0]] && z.dan[a.saki[0]] === undefined) { z.dan[a.saki[0]] = z.dan[f] + 1; t.push(a.saki[0]); } ima = t; }
  z.kotoba = PG.map(f => P[f] ? P[f].zen + tsume(P[f].head.dai + '|' + (P[f].head.setsumei || '')) + sagasu(P[f].body, n => n.z.alt || n.z['aria-label']).map(n => tsume(n.z.alt || n.z['aria-label'])).join('|') : '').join('\n');
  const f1 = (x, f) => { if (Array.isArray(x)) return x.forEach(y => f1(y, f)); if (!x || typeof x !== 'object') return; if (x['@id'] && x.name) { const g = z.ids.get(x['@id']) || new Map(), k = tsume([x.name].flat()[0]); g.set(k, [...(g.get(k) || []), f]); z.ids.set(x['@id'], g); } Object.values(x).forEach(y => f1(y, f)); };
  for (const f of PG) if (P[f]) f1(P[f].jld, f); return z;
}
const ZI = zentai(IMA), ZS = DIR === MOTO ? ZI : zentai(SHIN);

// ── 弱い所を集める。いまのサイトと新しい形の両方に、同じものさしを当てる ─────────
// 返すのは [種類, 中身] の並び。種類ごとの数を、いまと新しい形でくらべる
const WAKARANAI = /^(こちら|コチラ|ここ|詳細|詳しく|くわしく|詳しくは|詳しくはこちら|詳しくみる|詳しく見る|くわしく見る|詳細を見る|詳細はこちら|もっと|もっと見る|もっと読む|続き|続きを読む|続きを見る|見る|読む|開く|進む|次へ|前へ|次|前|戻る|リンク|クリック|more|readmore|learnmore|view|viewmore|details?|click|clickhere|here|next|prev|[\s→➔›»＞>↗…・—–\-0-9]+)$/i;
const NIHONGO = /[ぁ-んァ-ヶ一-龠]/, OWATTA = /^(HowTo|SpecialAnnouncement|ClaimReview|CourseInstance|EstimatedSalary|LearningVideo|BookActions?|Quiz|SearchAction|SpeakableSpecification)$/;
const KOTOBA = new Set('name alternateName headline alternativeHeadline jobTitle knowsAbout serviceType addressLocality addressRegion slogan award audienceType credentialCategory roleName value honorificSuffix keywords'.split(' '));
const JISSHITSU = /^(Person|Organization|AccountingService|ProfessionalService|LocalBusiness|Service|Offer|OfferCatalog|PostalAddress|EducationalOccupationalCredential|PropertyValue|OrganizationRole|EmployeeRole|Role|Occupation|OpeningHoursSpecification|WebSite)$/;   // 出典・話題・読む人の説明は、要約なので見ない
const onaji = (a, b) => JSON.stringify(a) === JSON.stringify(b), jst = s => isNaN(Date.parse(s)) ? '' : new Date(Date.parse(s) + 9 * 36e5).toISOString().slice(0, 10), wa = d => { const [y, m, n] = d.split('-').map(Number); return `${y}年${m}月${n}日`; };
// 目次＝「このページの中」「このページの目次」などの名の nav。中の #… を、並んでいる順に
const MOKUJI = /^(このページの(中|目次|項目)|目次)$/, mokuji = p => sagasu(p.body, n => n.t === 'nav' && MOKUJI.test(n.z['aria-label'] || '')).map(v => sagasu(v, n => n.t === 'a' && n.z.href?.[0] === '#').map(n => decodeURIComponent(n.z.href.slice(1))));
function yowai(p, z, P) {
  const o = [], d = (k, m) => o.push([k, m]), kiri = (s, n = 34) => (s = String(s)).length > n ? s.slice(0, n) + '…' : s, B = n => bun(n, { vh: 1 });
  // 見出し
  const hs = sagasu(p.main, n => /^h[1-6]$/.test(n.t) && !Y.kakushi(n) && !Y.oya(n, x => Y.kakushi(x) || x.t === 'noscript')), h1 = sagasu(p.body, n => n.t === 'h1');
  if (h1.length !== 1) d('h1が1つでない', `${h1.length}個`);
  for (const n of h1) {
    const mieru = Y.mojiNo(n), zen = Y.mojiNo(n, { vh: 1 }), yomu = tsume(Y.namae(n, p.ids)); if (!zen && !yomu) d('h1が空', '');
    if (NIHONGO.test(zen) && !NIHONGO.test(mieru)) d('h1の日本語が、見えない文字', kiri(zen));
    const kage = sagasu(n, x => x.z['aria-hidden'] === 'true').map(x => Y.mojiNo(x)).join(''); if (kage && zen !== yomu && tsume(zen.replace(kage, '')) === yomu && !yomu.includes(kage)) d('h1の文が、機械には違って読める', `「${kiri(zen)}」（読み上げは「${kiri(yomu)}」）`);
  }
  let mae = 1; for (const n of hs) { const k = +n.t[1]; if (k > mae + 1) d('見出しの段がとぶ', `h${mae}→h${k}「${kiri(B(n), 20)}」`); mae = k; if (!tsume(B(n))) d('空の見出し', n.t); }
  for (const n of sagasu(p.main, n => /^(h[1-6]|summary)$/.test(n.t))) if (n.k.some((c, i) => c.t !== '#' && i < n.k.length - 1 && /^\d{1,2}$/.test(tsume(B(c))) && !/\s$/.test(c.k.at(-1)?.s || '') && !/^\s/.test(n.k[i + 1].s || '')) || n.k.some((c, i) => i && c.z?.lang === 'en' && !/\s$/.test(n.k[i - 1].s || ''))) d('見出しに番号や英語がくっつく', kiri(Y.mojiNo(n), 24));
  // 表・日付・連絡先
  for (const n of sagasu(p.main, n => n.t === 'table')) {
    const na = [hitotsu(n, x => x.t === 'caption') && B(hitotsu(n, x => x.t === 'caption')), n.z['aria-label'], n.z['aria-labelledby'] && [...n.z['aria-labelledby'].split(/\s+/)].map(i => p.ids.get(i)).filter(Boolean).map(B).join(' '), ...[n.o].filter(x => x && x.z).map(x => x.z['aria-label'] || x.z['aria-labelledby'] && x.z['aria-labelledby'].split(/\s+/).map(i => p.ids.get(i)).filter(Boolean).map(B).join(' '))].filter(x => x && tsume(x) && tsume(x) !== '表');
    const th = sagasu(n, x => x.t === 'th'); if (!na.length) d('名前の無い表', `「${kiri(th.slice(0, 3).map(B).join('・'))}」の表`); if (!th.length) d('見出しの欄（th）が無い表', kiri(B(n), 24)); const s = th.filter(x => !x.z.scope); if (s.length) for (const x of s) d('表の見出しに scope が無い', kiri(B(x), 20));
  }
  if (p.f === 'news') sagasu(p.main, n => { for (const c of n.k) if (c.t === '#' && /^\s*20\d\d[.年/-]\d\d?[.月/-]\d\d?日?\s*$/.test(c.s) && n.t !== 'time' && !Y.oya(c, x => x.t === 'time')) d('日付が time でない', c.s.trim()); return false; });
  for (const n of sagasu(p.main, n => n.t === 'time')) if (!/^\d{4}-\d\d(-\d\d)?(T[\d:]+(Z|[+-]\d\d:\d\d))?$/.test(n.z.datetime || '')) d('time の日付が読めない', B(n)); else { const m = /(20\d\d)\s*[年.\/-]\s*(\d\d?)\s*[月.\/-]\s*(\d\d?)/.exec(B(n)), z = m && [m[1], ...m.slice(2).map(x => x.padStart(2, '0'))].join('-'); if (z && z !== n.z.datetime.slice(0, 10)) d('time の日付が、見える日付とちがう', `${B(n)}（${n.z.datetime}）`); }
  const juusho = /(〒\s*\d{3}|京都市[^、。・（）()\s]{1,4}区|\d丁目|\d番地|(?:TEL|電話番号)\s*[:：]?\s*\d|0\d{1,3}-\d{2,4}-\d{4})/.exec(p.zen); if (juusho) d('住所は京都市まで・電話は出さない', juusho[0]);
  // リンクの文
  for (const a of p.a) { const s = tsume(a.na); if (!s && (a.n.z['aria-hidden'] === 'true' || Y.oya(a.n, x => x.z['aria-hidden'] === 'true'))) continue; if (!s) d('名前の無いリンク', kiri(a.n.z.href, 50)); else if (WAKARANAI.test(s)) d('行き先の分からないリンクの文', `「${a.na}」→ ${kiri(a.n.z.href, 40)}`); }
  { const g = {}; for (const a of p.a) if (a.honbun && a.saki) (g[tsume(a.na)] = g[tsume(a.na)] || new Set()).add(a.saki[0]); for (const [k, s] of Object.entries(g)) if (s.size > 1 && k) d('同じ文で、ちがうページへ行くリンク', `「${kiri(k, 20)}」→ ${[...s].join('・')}`); }
  for (const a of p.a) if (a.saki) { const [g, x] = a.saki, q = P[g]; if (!z.kuru[g]) d('行き先のページが無い', a.n.z.href); else if (q && x && x !== 'top' && !q.ids.has(x) && !(g === 'contact' && /^ask-/.test(x))) d('飛び先が無い', `${g}.html#${x}`); }
  // 図：説明（figcaption）を持つ figure に、別の役割を付けると、図だと分からなくなる（axe の aria-allowed-role。Lighthouse の「AIの道具からの読みやすさ」も落ちる）
  for (const n of sagasu(p.main, n => n.t === 'figure' && n.z.role && !/^(figure|doc-example)$/.test(n.z.role) && n.k.some(c => c.t === 'figcaption'))) d('説明（figcaption）のある図に、role が付いている', `role="${n.z.role}"「${kiri(n.z['aria-label'] || B(n), 24)}」`);
  // 目次：本文と同じ順か（いまいる場所の印が、行ったり来たりしないように。公開前の検査も、ここで止まる）
  { const J = [...p.ids.keys()], g = new Set(); for (const L of mokuji(p)) { let mae = -1; for (const x of L) { const k = J.indexOf(x); if (k < 0) continue; if (k < mae) g.add('#' + x); else mae = k; } } for (const x of g) d('目次の順が、本文とちがう', x); }
  // 絵
  for (const n of sagasu(p.body, n => n.t === 'img')) { const s = (n.z.src || '').split('/').pop().replace(/\?.*/, ''); if (n.z.alt === undefined) d('絵の代わりの文（alt）が無い', s); else if (/^(画像|写真|図|イメージ|image|photo|img)\d*$|\.(png|jpe?g|webp|avif|svg)$/i.test(n.z.alt.trim())) d('絵の代わりの文が、中身を言っていない', n.z.alt); if (!n.z.width || !n.z.height) d('絵の大きさ（width・height）が無い', s); }
  for (const n of sagasu(p.body, n => n.z.role === 'img' && n.t !== 'img' && !Y.oya(n, x => x.z['aria-hidden'] === 'true'))) if (!Y.namae({ ...n, k: [] }, p.ids) && !(hitotsu(n, x => x.t === 'title') || { k: [] }).k.map(x => x.s).join('').trim()) d('絵や図（role=img）の名前が無い', `${n.t}「${kiri(B(n), 24)}」`);
  // id
  for (const i of new Set(p.kasanari)) d('重なった id', '#' + i);
  // 構造化データ
  if (p.jldDame) d('構造化データが読めない', `${p.jldDame}個`);
  const zenbu = [], f1 = (x, k, oyaX) => { if (Array.isArray(x)) return x.forEach(y => f1(y, k, oyaX)); if (x && typeof x === 'object') { zenbu.push([x, k]); for (const [kk, y] of Object.entries(x)) f1(y, kk, x); } else if (typeof x === 'string' && KOTOBA.has(k)) zenbu.push([x, k, oyaX]); }; f1(p.jld, '');
  const teigi = new Set(zenbu.filter(([x]) => typeof x === 'object' && x['@id'] && (x['@type'] || x.name)).map(([x]) => x['@id']));
  for (const [x, k, ox] of zenbu) {
    if (typeof x === 'object') {
      for (const t of [x['@type']].flat()) if (OWATTA.test(t || '')) d('終わった種類の構造化データ', t);
      if (x['@id'] && !x['@type'] && !x.name && !teigi.has(x['@id'])) d('名前の無い参照（@id だけ）', x['@id'].replace(SITE, '/'));
      if (x['@id'] && x.name && z.ids.get(x['@id'])?.size > 1) { const g = [...z.ids.get(x['@id'])].sort((a, b) => b[1].length - a[1].length); if (tsume([x.name].flat()[0]) !== g[0][0]) d('同じ @id の名前が、ページでちがう', `${x['@id'].replace(SITE, '/')}「${kiri(x.name)}」（ほかは「${kiri(g[0][0])}」）`); }
    } else if ([ox?.['@type']].flat().some(y => JISSHITSU.test(y || '')) && k !== 'addressRegion' && !/^(https?:|\d+$)/.test(x) && !z.kotoba.includes(tsume(x)) && !(k === 'name' && z.kotoba.includes(tsume(x).replace(/｜.*/, '')))) d('画面のどこにも無い言葉（構造化データ）', `${ox?.['@type'] ? [ox['@type']].flat()[0] + '.' : ''}${k}「${kiri(x)}」`);
  }
  const J = t => p.jld.filter(x => [x['@type']].flat().some(y => t.test(y || ''))), can = p.head.canonical;
  for (const x of J(/Page$/).filter(x => !/^FAQPage$/.test(x['@type']))) { if (can && x.url !== can) d('ページの住所がちがう（構造化データ）', x.url); if (tsume(x.name || '') !== tsume(p.head.dai)) d('ページの題がちがう（構造化データ）', kiri(x.name)); if (tsume(x.description || '') !== tsume(p.head.setsumei || '')) d('ページの説明がちがう（構造化データ）', kiri(x.description || 'なし')); }
  if (!/^(404)$/.test(p.f) && !J(/Page$/).length) d('ページの情報（WebPage）が無い', '');
  for (const x of J(/^BreadcrumbList$/)) {
    const li = [x.itemListElement].flat().filter(Boolean).sort((a, b) => a.position - b.position); li.forEach((i, n) => { if (!i.name && !i.item?.name || !i.position || !(i.item || n === li.length - 1)) d('パンくずの必須が欠ける', `${n + 1}段目`); });
    const nav = hitotsu(p.body, n => n.t === 'nav' && /いまの位置|パンくず|breadcrumb/i.test(n.z['aria-label'] || '')) || (() => { const c = hitotsu(p.main, n => n.z['aria-current'] === 'page' && Y.oya(n, y => /^(ol|ul)$/.test(y.t))); return c && Y.oya(c, y => /^(ol|ul)$/.test(y.t)); })();
    const g = nav ? sagasu(nav, n => n.t === 'li').map(n => tsume(B(n)).replace(/^[／/›>＞]|[／/›>＞]$/g, '')) : []; if (!nav) d('画面にパンくずが無い', ''); else if (g.join('>') !== li.map(i => tsume(i.name || i.item?.name || '')).join('>')) d('パンくずが、画面とちがう', `画面「${kiri(g.join('>'), 60)}」`);
  }
  for (const x of J(/^FAQPage$/)) for (const q of [x.mainEntity].flat().filter(Boolean)) {
    const n = p.ids.get(String(q.url || '').split('#')[1]), a = tsume(Y.modosu(String(q.acceptedAnswer?.text || '').replace(/<[^>]+>/g, ''))), t = tsume(q.name || ''), au = s => s.includes(t) && s.slice(s.indexOf(t) + t.length).includes(a);
    if (!n) d('問答の飛び先が、画面に無い', kiri(q.name)); else if (!au(Y.mojiNo(n, { vh: 1 }))) d('問答が、画面の文と一致しない', kiri(q.name)); else if (!au(Y.mojiNo(n))) d('問答の一部が、読み上げだけの文字', kiri(q.name));
  }
  for (const x of J(/^Article$/)) {
    if (!x.author?.name || !x.author?.url || !x.headline || !x.datePublished || !x.dateModified || !x.image) d('記事の情報が足りない（構造化データ）', ''); else {
      if (!p.zen.includes(tsume(x.author.name))) d('書いた人の名前が、画面に無い', x.author.name);
      const T = sagasu(p.main, n => n.t === 'time'); for (const [na, k] of [['公開', 'datePublished'], ['更新', 'dateModified']]) { const h = jst(x[k]); if (!h) { d('日付が読めない（構造化データ）', `${k} ${x[k]}`); continue; } const t = T.filter(n => n.z.datetime === h && tsume(B(n)) === wa(h)), s = p.h.s; if (na === '更新' && jst(x.datePublished) === h) continue; if (!t.some(n => { const [a, b] = p.h.basho.get(n) || [0, 0]; return s.slice(b, b + 3).includes(na) || s.slice(Math.max(0, a - 4), a).includes(na); })) d(`${na}日が、画面と構造化データで合わない`, wa(h)); }
      if (tsume(x.headline) !== Y.mojiNo(h1[0] || p.main, { vh: 1 })) d('記事の題が、画面の題（h1）とちがう', `「${kiri(x.headline)}」`);
    }
  }
  const E = (x, k, e = false) => { if (Array.isArray(x)) return x.forEach(y => E(y, k, e)); if (x && typeof x === 'object') { const z = e || x['@type'] === 'ImageObject'; for (const [kk, y] of Object.entries(x)) E(y, kk, /^(image|logo|primaryImageOfPage)$/.test(kk) || (z && /^(url|contentUrl)$/.test(kk))); } else if (e && typeof x === 'string' && x.startsWith(SITE) && /\.(png|jpe?g|webp|svg)/.test(x) && !aru(path.join(p.mihon ? MOTO : p.dir, x.slice(SITE.length).replace(/[?#].*/, '')))) d('絵のファイルが無い（構造化データ）', x.replace(SITE, '/')); }; E(p.jld, '');
  if (p.head.e?.startsWith(SITE) && !aru(path.join(p.mihon ? MOTO : p.dir, p.head.e.slice(SITE.length).replace(/[?#].*/, '')))) d('共有の絵が無い', p.head.e);
  return o;
}

// 質問と答えの組：いまのサイトの details（質問と、開く段階）。答えのすぐ手前（質問の長さ＋40字）に、質問の言葉の半分以上があれば「隣どうし」
const toito = p => sagasu(p.main, n => n.t === 'details' && !Y.oya(n, x => x.t === 'form')).map(n => { const m = hitotsu(n, x => x.t === 'summary'); if (!m) return null; const q = Y.mojiNo(m), a = Y.katamari({ t: 'div', z: {}, k: n.k.filter(c => c !== m) }).map(x => x.s.slice(0, 24)); return q && a.length ? { q, w: Y.katamari(m).flatMap(x => x.fushi).filter(s => NIHONGO.test(s)), a: a.slice(0, 3) } : null; }).filter(Boolean);
const tonari = (p, x) => { const s = p.h.s; for (const a of x.a) for (let k = s.indexOf(a); k >= 0; k = s.indexOf(a, k + 1)) { const mae = s.slice(Math.max(0, k - x.q.length - 40), k); if (x.w.filter(w => mae.includes(w)).length >= x.w.length / 2) return true; } return false; };
// 答えの場所：近い見出しの終わりから、答えの始まりまでの字数（無ければ -1）
const kotae = (p, x) => { const s = p.h.s, k = tsume(x.kotae), n = x.id && p.ids.get(x.id); let i = n && p.h.basho.get(n) ? s.indexOf(k, p.h.basho.get(n)[0]) : -1; if (i < 0) i = s.indexOf(k); if (i < 0) return -1; let m = null; for (const y of p.mid) { if (y.b > i) break; m = y; } return i - (m ? m.b : 0); };
// 見出しの並び：言葉（番号と英語の飾りは除く）と、その上にある見出し
const midashi = p => { const o = [], st = []; for (const n of sagasu(p.main, n => /^h[2-6]$/.test(n.t) && !Y.kakushi(n) && !Y.oya(n, x => Y.kakushi(x) || x.t === 'noscript'))) { const k = +n.t[1], s = Y.mojiNo(n, { vh: 1 }).replace(/[\x00-\x7f]/g, ''); if (s.length < 2) continue; while (st.length && st.at(-1).k >= k) st.pop(); o.push({ s, ue: st.map(x => x.s) }); st.push({ k, s }); } return o; };
// 本文のかたまりごとに、すぐ上の見出し。目次（nav）と見出しそのものは除く。N は、くらべる見出しの言葉（無ければ全部）
const DAI = n => Y.mojiNo(n, { vh: 1 }).replace(/[\x00-\x7f]/g, ''), midashiBasho = p => sagasu(p.main, n => /^h[2-4]$/.test(n.t) && p.h.basho.has(n) && !Y.oya(n, x => x.t === 'nav')).map(n => ({ s: DAI(n), a: p.h.basho.get(n)[0], b: p.h.basho.get(n)[1] })).filter(x => x.s.length > 1);   // 読み上げだけの見出し（.vh）も、区切りとして数える
const honbunL = p => { const o = []; let k = 0; const nuku = [...sagasu(p.main, n => /^(nav|h[1-6]|summary|caption)$/.test(n.t)).map(n => p.h.basho.get(n)).filter(Boolean)]; for (const x of Y.katamari(p.main)) { const i = p.h.s.indexOf(x.s, k); if (i < 0) continue; k = i + x.s.length; if (NIHONGO.test(x.s) && !nuku.some(([a, b]) => i >= a && i < b)) o.push({ s: x.s, i }); } return o; };
const uekara = (M, i) => { let m = null; for (const x of M) { if (x.b > i) break; m = x; } return m; };
const niru = (a, b) => a === b || (a.length > 3 && b.includes(a)) || (b.length > 3 && a.includes(b));
// 「。」で終わる文だけを取り出す（ボタンや札は入らない）
const bunL = p => new Set(Y.katamari(p.main).flatMap(x => x.s.split(/(?<=。)/)).filter(s => s.length >= 12 && s.endsWith('。'))), kai = (s, x) => s.split(x).length - 1;
const IMA_ZENBU = PG.map(f => Y.mojiNo(IMA[f].body, { kakushi: 1, vh: 1 }) + '\n' + tsume([IMA[f].head.setsumei, ...IMA[f].jldMoji].join('\n'))).join('\n') + (aru(path.join(MOTO, 'js')) ? fs.readdirSync(path.join(MOTO, 'js')).filter(f => f.endsWith('.js')).map(f => tsume(yomu(path.join(MOTO, 'js', f)))).join('\n') : '');   // いまのサイトにある、全部の文（相談の文例など、js の中の文も）
const SU = /[\d,.]*\d(?:[〜～-][\d,.]*\d)?(?:百万円|万円|億円|円|年度|年|か月|カ月|月|日|時間|分|秒|件|社|人|名|回|本|枚|つ|項目|営業日|週間|週|歳|%|％|倍|割|ページ|条|項|号|期)/g, SU_IMA = new Set(IMA_ZENBU.match(SU) || []);   // 単位のついた数字
const SOTO_IMA = new Set(PG.flatMap(f => sagasu(IMA[f].body, n => n.t === 'a' && /^https?:/.test(n.z.href || '')).map(n => n.z.href)));   // いまのサイトにある、外へのリンク
const KINSHI = /無料|タダで|(?:費用|料金|報酬|相談料?)は?0円|No\.?\d|№\d|ナンバーワン|日本一|日本初|業界(?:最|トップ|初|唯一)|地域(?:最|一番)|最安|格安|激安|割引|満足度|口コミ|お客様の声|導入事例|受賞|[\d,０-９]+社(?:以上|超)?(?:の|を|へ|に)?(?:支援|実績|導入)|実績[\d０-９,]+|成功率|合格率|必ず(?:上場|成功|解決)|返金|キャンペーン|今だけ|期間限定/g;
// 1ページの重さ：HTML＋css＋js（縮めた大きさ）と、はじめに読む絵。書体と css の絵は入らない（hayasa.mjs が測る）
function omosaPage(p) {
  const L = f => path.join(p.dir, f.replace(/^\//, '').replace(/[?#].*/, '')), mita = new Set(); let z = zlib.gzipSync(p.html).length, e = 0; const soto = new Set();
  const js = f => { if (mita.has(f)) return; mita.add(f); const o = omosa(f); z += o.z; for (const m of o.s.matchAll(/(?:^|[;\n}])\s*(?:import|export)\b[^'"();]*?(?:from\s*)?["'](\.[^"']+)["']/g)) js(path.resolve(path.dirname(f), m[1].replace(/\?.*/, ''))); };
  for (const n of sagasu(p.ne, n => (n.t === 'link' && /stylesheet|modulepreload/.test(n.z.rel || '')) || (n.t === 'script' && n.z.src))) { const u = n.z.href || n.z.src; if (/^(https?:)?\/\//.test(u)) { soto.add(u.split('/')[2]); continue; } js(L(u)); }
  for (const n of sagasu(p.body, n => n.t === 'img' && n.z.src && !/^(data:|https?:)/.test(n.z.src) && n.z.loading !== 'lazy')) if (!mita.has(n.z.src)) { mita.add(n.z.src); e += omosa(L(n.z.src)).z; }
  return { z, e, h: Buffer.byteLength(p.html), soto };
}

// ── ページごとに、いまと新しい形をくらべる ─────────────────────
const SHO = [], sho = (in_, f, k, m = '') => SHO.push({ in: in_, f, k, m }), num = n => n.toLocaleString('ja-JP'), KB = n => Math.round(n / 1024);
const HAKO = { // 弱い所の種類 → 表のどの列に入るか
  見出し: /^(h1|見出しの段|空の見出し|見出しに番号)/, 形: /(表|日付が time|time の日付|住所)/, 文: /(リンク|行き先|飛び先が無い|目次の順)/, 絵: /^絵/, 印: /(構造化データ|参照|@id|パンくず|問答|公開日|更新日|書いた人|記事の題|ページの情報|共有の絵)/, id: /^重なった/,
};
const SASU = {}; for (const m of (PG.map(f => IMA[f].jldMoji.join('\n')).join('\n') + ['llms.txt', 'feed.xml'].map(f => aru(path.join(MOTO, f)) ? yomu(path.join(MOTO, f)) : '').join('\n')).matchAll(/https:\/\/www\.kenji-sato\.jp\/([a-z0-9-]*)(?:\.html)?#([^"\\)\s<]+)/g)) { const g = m[1] || 'index'; (SASU[g] = SASU[g] || new Set()).add(decodeURIComponent(m[2])); }
const HYOU = [];
for (const f of MIRU) {
  const a = IMA[f], b = SHIN[f], g = { ページ: f }; if (!a) { console.error(`${f} は、いまのサイトに無い`); continue; } if (!b) { g.題 = '（無い）'; HYOU.push(g); continue; }
  const top = f === 'index', cell = (k, in_, s = '') => { g[k] = in_ + s; };
  // 題・説明・canonical・robots・共有の情報
  const c = ['dai', 'setsumei', 'canonical', 'robots', 'ogp'].filter(k => (a.head[k] || '') !== (b.head[k] || '')).map(k => ({ dai: '題', setsumei: '説明', canonical: 'canonical', robots: 'robots', ogp: '共有の題・説明' }[k]));
  if (c.length) sho('×', f, '検索の情報が、いまとちがう', c.join('・')); cell('題', c.length ? '×' : '○');
  if (a.lang !== b.lang) sho('×', f, '言語（html の lang）が、いまとちがう', `${a.lang}→${b.lang || 'なし'}`);
  // 弱い所を、種類ごとの数でくらべる
  const ya = yowai(a, ZI, IMA), yb = a === b ? ya : yowai(b, ZS, SHIN), in2 = {}, SHURUI = new Set([...ya, ...yb].map(x => x[0]));
  for (const k of SHURUI) {
    const A = ya.filter(x => x[0] === k).map(x => x[1]), Bb = yb.filter(x => x[0] === k).map(x => x[1]), shin = Bb.filter(x => !A.includes(x)), hako = Object.keys(HAKO).find(h => HAKO[h].test(k)) || '印', karui = /^(同じ文で、ちがうページへ行くリンク|問答の一部が、読み上げだけの文字)$/.test(k), sasai = k === '見出しに番号や英語がくっつく';
    const i = Bb.length > A.length ? (sasai ? '・' : karui ? '△' : '×') : Bb.length < A.length ? '◎' : '・';
    if (Bb.length > A.length) sho(i, f, k, (shin.length ? shin : Bb).join(' ／ ')); else if (Bb.length < A.length) sho('◎', f, `直った：${k}`, `${A.length}→${Bb.length}`); if (Bb.length && Bb.length <= A.length) sho('・', f, k, Bb.join(' ／ '));
    (in2[hako] = in2[hako] || []).push([i, Bb.length]);
  }
  for (const h of Object.keys(HAKO)) { const x = in2[h] || [], i = ['×', '△', '◎', '・'].find(i => x.some(y => y[0] === i)) || '○'; cell(h, i, x.reduce((s, y) => s + y[1], 0) || ''); }
  // 見出しの親子：いまと同じ見出しの下にあるか（段の数字は変わってよい。間に見出しが増えてもよい）
  const ma = midashi(a), mb = midashi(b), betsu = [], agatta = [], yameta = []; if (!top) for (const x of ma) {
    let c = mb.filter(y => y.s === x.s); if (!c.length) c = mb.filter(y => niru(x.s, y.s) && !ma.some(z => z.s === y.s));   // 同じ言葉 → 近い言葉（別の見出しと取りちがえない）
    if (!c.length) { if (!sagasu(b.main, n => /^(li|dt|th|summary|caption)$/.test(n.t) && !Y.oya(n, y => y.t === 'nav') && !sagasu(n, y => y.t === 'a' && y.z.href?.[0] === '#' && Y.mojiNo(y) === Y.mojiNo(n)).length && Y.mojiNo(n, { vh: 1 }).replace(/[\x00-\x7f]/g, '').includes(x.s)).length) yameta.push(`「${x.s.slice(0, 24)}」`); continue; }
    if (c.some(y => x.ue.length ? y.ue.some(u => niru(x.ue.at(-1), u)) : !y.ue.length)) continue; const u = c[0].ue.findLast(u => ma.some(z => niru(z.s, u))) || c[0].ue.at(-1); (u ? betsu : agatta).push(`「${x.s.slice(0, 20)}」${u ? `が「${u.slice(0, 16)}」の下に` : ''}`);
  }
  if (betsu.length) { sho('×', f, '見出しが、ちがう話の下に入った', betsu.join(' ')); g.見出し = '×' + g.見出し.slice(1); } if (agatta.length) sho('△', f, '見出しの上下の関係が、いまとちがう', agatta.join(' ')); if (yameta.length) sho('△', f, '見出しでなくなった', yameta.join(' '));
  // h1 の言葉／見出しと、その下の文の組／節の並び
  if (!top) {
    const h = p => tsume(DAI(hitotsu(p.main, n => n.t === 'h1') || hitotsu(p.body, n => n.t === 'h1') || p.main).slice(0, 200)), ha = h(a), hb = h(b), kakko = s => s.replace(/[（）()「」『』、。・\s]/g, ''); if (ha && !kakko(hb).includes(kakko(ha))) sho('×', f, 'h1（ページの題）の言葉が、いまとちがう', `「${ha.slice(0, 40)}」→「${hb.slice(0, 40)}」`);
    const Ma = midashiBasho(a), Mb0 = midashiBasho(b), Sa = new Set(Ma.map(x => x.s)), Sb = new Set(Mb0.map(x => x.s)), Mb = Mb0.filter(x => Sa.has(x.s)), G = new Map(); for (const x of honbunL(a)) { const m = uekara(Ma, x.i); if (!m || !Sb.has(m.s) || x.s.length < 8) continue; const g = G.get(m.s) || { n: 0, chigau: [], jun: [] }; G.set(m.s, g); g.n++; let ok = 0, aru2 = 0, saki2 = ''; for (let k = b.h.s.indexOf(x.s); k >= 0; k = b.h.s.indexOf(x.s, k + 1)) { aru2 = 1; const y = uekara(Mb, k); if (y && y.s === m.s) { ok = 1; if (x.s.includes('。') && b.h.s.indexOf(x.s, k + 1) < 0) g.jun.push([x.s, k]); break; } saki2 = y ? y.s : ''; } if (aru2 && !ok) g.chigau.push([x.s, saki2]); }
    const zure = [...G].filter(([, g]) => g.chigau.length * 2 > g.n), omoi = ([m, g]) => g.chigau.some(x => x[1]) && !/この記事|要点|まとめ/.test(m);   // ほかの見出しの下へ入ったものは ×。まとめの部品や、見出しより上へ出ただけのものは △
    for (const [i, Z] of [['×', zure.filter(omoi)], ['△', zure.filter(x => !omoi(x))]]) if (Z.length) sho(i, f, '文が、ちがう見出しの下にある', Z.map(([m, g]) => `「${m.slice(0, 18)}」の文「${g.chigau[0][0].slice(0, 24)}」が、${g.chigau[0][1] ? `「${g.chigau[0][1].slice(0, 18)}」の下` : 'どの見出しの下でもない所'}`).join(' ／ '));
    const hitotsuZure = [...G].filter(([, g]) => g.chigau.length && g.chigau.length * 2 <= g.n).flatMap(([m, g]) => g.chigau.filter(x => x[0].includes('。')).map(x => `「${x[0].slice(0, 24)}」（いまは「${m.slice(0, 16)}」の下）→${x[1] ? `「${x[1].slice(0, 16)}」の下` : 'どの見出しの下でもない所'}`)); if (hitotsuZure.length) sho('△', f, '文が、いまとちがう見出しの下へ移った', hitotsuZure.join(' '));
    const irekae = [...G.values()].flatMap(g => g.jun.filter((x, i) => i && x[1] < g.jun[i - 1][1]).map(x => x[0])); if (irekae.length) sho('△', f, '同じ見出しの中で、文の順がいまとちがう', irekae.map(s => `「${s.slice(0, 30)}」が前へ`).join(' '));
    const na = Ma.filter(x => Sb.has(x.s)).map(x => x.s), nb = Mb.map(x => x.s), ui = L => [...new Set(L)], U1 = ui(na), U2 = ui(nb).filter(x => U1.includes(x)), gyaku = U1.filter((x, i) => i && U2.indexOf(x) < U2.indexOf(U1[i - 1])); if (gyaku.length) sho('△', f, '節の並びが、いまとちがう', gyaku.map(x => `「${x.slice(0, 20)}」が前へ`).join(' '));
  }
  // 目次：いまの目次にある節が、新しい目次にもあるか
  { const ma = new Set(mokuji(a).flat()), mb = new Set(mokuji(b).flat()), nai = [...ma].filter(x => !mb.has(x)); if (!top && ma.size) { if (!mb.size) sho('△', f, '目次（このページの中）が無くなった', `いまは ${ma.size}項目`); else if (nai.length) sho('×', f, '目次から、節が落ちた', nai.map(x => '#' + x).join(' ')); const mk = p => new Map(sagasu(p.body, n => n.t === 'nav' && MOKUJI.test(n.z['aria-label'] || '')).flatMap(v => sagasu(v, n => n.t === 'a' && n.z.href?.[0] === '#')).map(n => [decodeURIComponent(n.z.href.slice(1)), tsume(Y.namae(n, p.ids)).replace(/^\d+/, '')])), A = mk(a), B = mk(b), kw = top ? [] : [...A].filter(([k, s]) => B.has(k) && !B.get(k).includes(s) && !s.includes(B.get(k)) && !(b.ids.get(k) && Y.mojiNo(b.ids.get(k), { vh: 1 }).includes(B.get(k)))); if (kw.length) sho('×', f, '目次の言葉が、いまとも、その節の文ともちがう', kw.map(([k, s]) => `「${s}」→「${B.get(k)}」`).join(' ')); } }
  // 字数と、文が全部あるか（JS なし・隠れていない文で）
  const ja = a.h.s.length, jb = b.h.s.length;
  // 英語だけの飾り（Scope など）は数えない。見える文 → 読み上げだけの文字 → 隠れた文 の順に探す
  const K = [...new Map(Y.katamari(a.main).map(x => [x.s, x])).values()].filter(x => NIHONGO.test(x.s) || x.s.length >= 40 || (/\d/.test(x.s) && !/^\d{1,2}[A-Za-z&/\s-]*$/.test(x.s))), Z1 = Y.mojiNo(b.body), Z2 = Y.mojiNo(b.body, { vh: 1 }), Z3 = Y.mojiNo(b.body, { kakushi: 1, vh: 1 }), Z0 = sagasu(b.body, n => n.t === 'noscript').map(n => Y.mojiNo(n, { vh: 1 })).join(''), ochi = [], kakure = [], yomiage = [], kireta = [];
  const Z20 = Z2 + '｜' + Z0, tsuzuku = L => { const P = L.map(x => x.replace(/^\d\d(?=\D)|[A-Za-z&/.\s-]{3,}$/g, '')).filter(x => NIHONGO.test(x) || /\d/.test(x)); if (P.length < 2) return true; for (let i = Z20.indexOf(P[0]); i >= 0; i = Z20.indexOf(P[0], i + 1)) { let p = i + P[0].length, ok = 1; for (const x of P.slice(1)) { const j = Z20.indexOf(x, p); if (j < 0 || j - p > 24) { ok = 0; break; } p = j + x.length; } if (ok) return true; } return false; };
  for (const { s, fushi } of K) { const aru1 = (Z, x) => Z.includes(x) || Z.includes(x.replace(/^\d\d|\d\d$/g, '')), nai1 = aru1(Z1, s) ? [] : fushi.filter(x => (NIHONGO.test(x) || x.length >= 40 || /\d.*\d/.test(x)) && !aru1(Z1, x) && !Z0.includes(x)); if (!nai1.length && !aru1(Z1, s) && !aru1(Z2, s) && !tsuzuku(fushi)) kireta.push(s.slice(0, 60)); if (!nai1.length || /^(目次|もくじ|このページの目次|閉じる|開く|コピー|本文へ|メニュー)$/.test(s)) continue; (nai1.every(x => aru1(Z2, x)) ? yomiage : nai1.every(x => aru1(Z3, x)) ? kakure : ochi).push(nai1[0].slice(0, 40)); }
  const hetta = !(top || f === '404' || f === 'sitemap') && jb < ja * (ochi.length || kakure.length ? .97 : .9); cell('字数', hetta ? '×' : '', `${num(ja)}→${num(jb)}`); if (hetta) sho('×', f, '本文の字数が減った', `${num(ja)}→${num(jb)}`);   // 文が全部あるなら、減ったのは英語の飾りだけ
  const nokori = K.length - ochi.length - kakure.length; cell('全文', top ? '' : ochi.length || kakure.length ? '×' : yomiage.length ? '△' : '○', `${nokori}/${K.length}`);
  const kako = L => L.map(x => `「${x}」`).join(' '); if (top) { if (ochi.length) sho('△', f, 'トップは新しく書いている。前のトップの文で、新しいトップに無いもの', `${ochi.length}`); } else { if (ochi.length) sho('×', f, '本文が落ちた', kako(ochi)); if (kakure.length) sho('×', f, '文はあるが、隠れている（hidden。JS が動くまで読めない）', kako(kakure)); if (yomiage.length) sho('△', f, '見えていた文が、読み上げだけの文字（.vh）になった', kako(yomiage)); }
  if (!top && kireta.length) sho('△', f, '文の部品は全部あるが、いまのようには続いていない（途中の数字や語が変わっていないか、1つずつ見る）', kako(kireta));
  if (!top) {
    const Y1 = Y.mojiNo(b.body, { vh: 1, yomiage: 1 }), Ya = Y.mojiNo(a.body, { vh: 1, yomiage: 1 }), kage = K.filter(x => NIHONGO.test(x.s) && x.s.length >= 8 && Z1.includes(x.s) && !Y1.includes(x.s) && Ya.includes(x.s)); for (const [i, L] of [['×', kage.filter(x => x.s.includes('。'))], ['△', kage.filter(x => !x.s.includes('。'))]]) if (L.length) sho(i, f, '見えている文が、読み上げとAIの道具から隠れている（aria-hidden）', L.map(x => `「${x.s.slice(0, 40)}」`).join(' '));
    // 表：同じ表の欄の中身（短い数字も）が、全部あるか。見出しの欄（th）のままか
    const ran = n => sagasu(n, x => /^t[dh]$/.test(x.t)).map(x => Y.mojiNo(x)).filter(Boolean), kazu = L => { const m = new Map(); for (const x of L) m.set(x, (m.get(x) || 0) + 1); return m; }, TB = sagasu(b.main, n => n.t === 'table').map(n => ({ n, r: ran(n) })), kake = [], thOchi = [];
    for (const n of sagasu(a.main, n => n.t === 'table')) { const r = ran(n), y = TB.map(x => ({ x, k: r.filter(s => x.r.includes(s)).length })).sort((p, q) => q.k - p.k)[0]; if (!y || y.k < r.length * .8) continue; const m = kazu(y.x.r); for (const [s, c] of kazu(r)) if ((m.get(s) || 0) < c && r.filter(z => z.includes(s)).length > y.x.r.filter(z => z.includes(s)).length) kake.push(s); const th = new Set(sagasu(y.x.n, x => x.t === 'th').map(x => Y.mojiNo(x))), td = new Set(sagasu(y.x.n, x => x.t === 'td').map(x => Y.mojiNo(x))); for (const x of sagasu(n, x => x.t === 'th')) { const s = Y.mojiNo(x); if (s && !th.has(s) && td.has(s)) thOchi.push(s); } }
    if (kake.length) sho('×', f, '表の欄の中身が落ちた', kake.map(s => `「${s.slice(0, 24)}」`).join(' ')); if (thOchi.length) sho('×', f, '表の見出しの欄（th）が、ふつうの欄（td）になった', thOchi.map(s => `「${s.slice(0, 20)}」`).join(' '));
  }
  // 絵：同じ絵の代わりの文。足してはいけない言葉。画面に出ない文。外の住所
  if (a !== b) {
    const na = n => (n.z.src || '').split('/').pop().replace(/[?#].*/, '').replace(/\.\w+$/, ''), E = p => sagasu(p.body, n => n.t === 'img').map(n => [na(n), (n.z.alt || '').trim()]), ea = E(a), eb = E(b), kara = [], kara2 = [], kawari = []; for (const [s, t] of new Map(ea.filter(x => x[1]))) { const x = eb.filter(y => y[0] === s); if (!x.length) continue; if (!x.some(y => y[1])) kara.push(`${s}（いまは「${t}」）`); else if (x.filter(y => y[1]).length < Math.min(x.length, ea.filter(y => y[0] === s && y[1]).length)) kara2.push(`${s}（いまは「${t}」）`); else if (!x.some(y => y[1] && IMA_ZENBU.includes(tsume(y[1])) || y[1] === t)) kawari.push(`${s}「${t}」→「${x.find(y => y[1])[1]}」`); } if (kara.length) sho('×', f, '絵の代わりの文（alt）が、空になった', kara.join(' ')); if (kara2.length) sho('△', f, '同じ絵の、片方の代わりの文（alt）が空', kara2.join(' ')); if (kawari.length) sho('△', f, '絵の代わりの文が、いまのサイトのどこにも無い', kawari.join(' '));
    const zen = Y.mojiNo(b.body, { kakushi: 1, vh: 1 }) + '｜' + sagasu(b.body, n => n.z.alt || n.z['aria-label'] || n.z.placeholder || n.z.title || n.t === 'svg').map(n => tsume([n.z.alt, n.z['aria-label'], n.z.placeholder, n.z.title, ...(n.t === 'svg' ? sagasu(n, x => /^(text|title|desc)$/.test(x.t)).map(x => x.k.map(y => y.s || '').join('')) : [])].filter(Boolean).join('｜'))).join('｜'), kin = [...new Set([...zen.matchAll(KINSHI)].map(m => m[0]))].filter(s => !IMA_ZENBU.includes(s)); if (kin.length) sho('×', f, '足してはいけない言葉（無料・No.1・実績の数など）', kin.map(s => { const i = zen.indexOf(s); return `「${zen.slice(Math.max(0, i - 12), i + s.length + 12)}」`; }).join(' '));
    const mieru = Y.mojiNo(b.body), nokori2 = x => { let m = ''; for (let i = 0; i < x.fushi.length; i++) for (let j = i, s = ''; j < x.fushi.length; j++) { s += x.fushi[j]; if (!mieru.includes(s)) break; if (s.length > m.length) m = s; } return x.s.replace(m, '').replace(/[\x00-\x7f]/g, '').length; };   // 見える文の中に「次のページ」などの短い言葉が入っているだけなら、数えない
    const kakure2 = [...new Set(Y.katamari(b.main, { kakushi: 1, vh: 1 }).filter(x => x.s.length >= 12 && NIHONGO.test(x.s) && !IMA_ZENBU.includes(x.s) && !mieru.includes(x.s) && !/^この見本からは/.test(x.s) && nokori2(x) >= 8).map(x => x.s))]; if (kakure2.length) sho('△', f, '画面に出ない文（読み上げだけ・隠れた所）で、いまのサイトのどこにも無いもの。図の説明か、押すと出る文か、1つずつ見る', `${kakure2.length}文：${kakure2.map(s => `「${s.slice(0, 60)}」`).join(' ')}`);
    const sotoB = [...new Set(sagasu(b.body, n => n.t === 'a' && /^https?:/.test(n.z.href || '') && !n.z.href.startsWith(SITE)).map(n => n.z.href))].filter(x => !SOTO_IMA.has(x)); if (sotoB.length) sho('×', f, 'いまのサイトに無い、外へのリンク', sotoB.map(x => x.slice(0, 90)).join(' '));
  }
  // 数字：本文にある、単位のついた数字で、いまのサイトのどこにも無いもの（変わった数字・足した数字）
  if (a !== b) { const L = Y.katamari(b.main).flatMap(x => x.fushi).filter(s => /\d/.test(s)), su = [...new Set(L.flatMap(s => s.match(SU) || []))].filter(x => !SU_IMA.has(x) && !IMA_ZENBU.includes(x)); if (su.length) sho('△', f, '数字が、いまのサイトのどこにも無い（変わったか、足した数字）。1つずつ見る', su.map(x => `「${L.find(s => s.includes(x)).slice(0, 24)}」`).join(' ')); }
  // 押したあとに出る文（送信の案内など）、くり返し出る文、案が足した文
  if (!top) { const mae1 = Y.mojiNo(a.body), Z4 = Y.mojiNo(b.body, { kakushi: 1 }), od = [...new Set(Y.katamari(a.main, { kakushi: 1 }).map(x => x.s))].filter(s => NIHONGO.test(s) && !mae1.includes(s) && !Z3.includes(s) && !Z4.includes(s)); if (od.length) sho('×', f, 'はじめは隠れている文（送ったあとの案内など）が落ちた', kako(od.map(s => s.slice(0, 40)))); const zenbu = p => Y.mojiNo(p.main, { kakushi: 1, vh: 1 }) + sagasu(p.main, n => n.t === 'noscript').map(n => Y.mojiNo(n)).join(''), Za = zenbu(a), Zb = zenbu(b), he = [...bunL(a)].filter(s => { const n = kai(Zb, s); return n && n < kai(Za, s); }); if (he.length) sho('×', f, 'くり返し出る文が、減った', kako(he.map(s => s.slice(0, 40)))); }
  const tashita = a === b ? [] : [...bunL(b)].filter(s => !IMA_ZENBU.includes(s)); if (tashita.length) sho('△', f, 'いまのサイトのどこにも無い文（案が足した）。事実か、1つずつ見る', `${tashita.length}文：${kako(tashita)}`);
  // 検索される問いの答えが、見出しのすぐ下にあるか
  const q = TOI[f] || [], da = q.map(x => kotae(a, x)), db = q.map(x => kotae(b, x)), yoi = d => d >= 0 && d <= CHIKAI, na = da.filter(yoi).length, nb = db.filter(yoi).length; let ki2 = nb > na ? '◎' : '○';
  q.forEach((x, i) => { if (db[i] < 0 && da[i] >= 0) { ki2 = '×'; sho(top ? '△' : '×', f, '問いの答えが、画面に無い', `「${x.kotae.slice(0, 40)}」（問い：${x.toi}）`); if (top) ki2 = '△'; } else if (yoi(da[i]) && !yoi(db[i])) { if (ki2 !== '×') ki2 = '×'; sho('×', f, '答えが、見出しから離れた', `${da[i]}字→${db[i]}字「${x.kotae.slice(0, 26)}」${x.id ? ' #' + x.id : ''}`); } else if (!yoi(da[i]) && yoi(db[i])) sho('◎', f, '答えが、見出しのすぐ下に来た', `「${x.kotae.slice(0, 26)}」`); });
  cell('答え', q.length ? ki2 : '', q.length ? `${na}→${nb}/${q.length}` : '－');
  // 質問と答えが、隣どうしか
  const tt = toito(a), hanare = top ? [] : tt.filter(x => !tonari(b, x)); if (hanare.length) sho('×', f, '質問と答えが離れた', hanare.map(x => `「${x.q.replace(/^\d\d?/, '').slice(0, 26)}」`).join(' ')); cell('問答', !tt.length ? '' : hanare.length ? '×' : top ? '' : '○', tt.length && !top ? `${tt.length - hanare.length}/${tt.length}` : '－');
  // 表・手順・日付の形が、残っているか
  const hyou = p => sagasu(p.main, n => n.t === 'table'), sel = n => sagasu(n, x => /^t[dh]$/.test(x.t)).map(x => Y.mojiNo(x)).filter(s => s.length > 3), SB = new Set(hyou(b).flatMap(sel)), kuzure = hyou(a).filter(t => { const c = sel(t); return c.length && c.filter(s => SB.has(s) || [...SB].some(y => y.includes(s))).length < c.length * .8; });
  if (kuzure.length && !top) { sho('△', f, '表が、表（table）でなくなった', kuzure.map(t => `「${sagasu(t, x => x.t === 'th').slice(0, 3).map(x => bun(x)).join('・')}」`).join(' ')); if (!/^[×]/.test(g.形)) g.形 = '△' + g.形.slice(1); }
  const tejun = p => sagasu(p.main, n => n.t === 'ol' && !Y.oya(n, x => x.t === 'nav')).flatMap(n => n.k.filter(x => x.t === 'li').map(x => Y.mojiNo(x).replace(/^\d\d?/, '').slice(0, 14))).filter(s => s.length > 5), OB = tejun(b).join('|'), LB = sagasu(b.main, n => n.t === 'ol').map(n => Y.mojiNo(n)).join('|'), tj = tejun(a), nashi = tj.filter(s => !OB.includes(s) && !LB.includes(s));
  if (nashi.length && !top) { sho('△', f, '手順が、番号つきの並び（ol）でなくなった', nashi.map(s => `「${s}」`).join(' ')); if (!/^[×]/.test(g.形)) g.形 = '△' + g.形.slice(1); }
  const hi = p => new Set(sagasu(p.main, n => n.t === 'time').map(n => (n.z.datetime || '').slice(0, 10))), HB = hi(b), hn = [...hi(a)].filter(x => !HB.has(x)); if (hn.length && !top) { sho('×', f, '日付（time）が落ちた', hn.join(' ')); g.形 = '×' + g.形.slice(1); }
  // ページどうしのリンク
  const ka = ZI.kuru[f].size, kb = ZS.kuru[f].size, za = ZI.kuruZen[f].size, zb = ZS.kuruZen[f].size, waza = /^(profile|404)$/.test(f); let ik = '○';
  if (waza ? zb > za : (zb < za || (kb < ka - 1 && kb < 3))) { ik = waza ? '△' : '×'; sho(ik, f, waza ? 'わざとつないでいないページへ、リンクが増えた' : 'ほかのページからのリンクが減った', `本文 ${ka}→${kb}、全体 ${za}→${zb}`); } else if (!waza && (kb > ka || zb > za)) ik = '◎'; cell('来る', ik, `${ka}→${kb}`);
  const ho = p => new Set(p.a.filter(x => x.honbun && x.saki && x.saki[0] !== f).map(x => x.saki[0])), hb = ho(b), hz = new Set(b.a.filter(x => x.saki).map(x => x.saki[0])), hx = [...ho(a)].filter(x => !hz.has(x)); if (hx.length) sho('×', f, '本文から行けていたページへ、行けなくなった', hx.join('・')); g.行く = `${ho(a).size}→${hb.size}`;
  // 出典など、外へのリンク。AIと構造化データ・llms.txt・フィードが指している場所（#…）
  const soto = p => new Set(sagasu(p.main, n => n.t === 'a' && /^https?:/.test(n.z.href || '') && !n.z.href.startsWith(SITE)).map(n => n.z.href)), sb = soto(b), so = [...soto(a)].filter(x => !sb.has(x)); if (so.length) sho('×', f, '出典など、外へのリンクが落ちた', so.map(x => x.slice(0, 90)).join(' '));
  const sn = [...SASU[f] || []].filter(x => a.ids.has(x) && !b.ids.has(x)); if (sn.length) sho('×', f, '構造化データ・llms.txt・フィードが指す場所（#）が無い', sn.map(x => '#' + x).join(' '));
  // 重さ
  const oa = omosaPage(a), ob = omosaPage(b), ta = oa.z + oa.e, tb = ob.z + ob.e; let io = '○'; if (ob.h > 2e6) { io = '×'; sho('×', f, 'HTML が2MBを超えた（検索は、先頭の2MBまでしか読まない）', `${KB(ob.h)}KB`); } else if (tb > ta * 2 && tb - ta > 150 * 1024) { io = '△'; sho('△', f, '読む量が、いまの2倍を超えた（KB。HTML・css・js・はじめの絵）', `${KB(ta)}→${KB(tb)}${ob.h > 4e5 ? `（HTML だけで ${KB(ob.h)}）` : ''}`); } else if (tb < ta * .8) io = '◎'; cell('重さ', io, `${KB(ta)}→${KB(tb)}`);
  const sx = [...ob.soto].filter(x => !oa.soto.has(x) && !/fonts\.(googleapis|gstatic)\.com/.test(x)); if (sx.length) sho('△', f, 'よそのサイトから部品を読む', sx.join(' '));
  HYOU.push(g);
}

// ── サイト全体：いまの公開前の検査・llms.txt・サイトマップ・トップからの近さ ─────────
if (!arg('page')) {
  if (nai.length) sho('×', 'サイト全体', '案に無いページ', nai.join(' ')); const todoku = z => PG.filter(f => z.dan[f] === undefined); for (const f of todoku(ZS)) if (!todoku(ZI).includes(f)) sho('×', f, 'トップから、たどり着けない', ''); const fukai = z => PG.reduce((s, f) => s + (z.dan[f] ?? 9), 0); if (fukai(ZS) < fukai(ZI)) sho('◎', 'サイト全体', 'トップから近くなった（全ページまでの押す回数の合計）', `${fukai(ZI)}→${fukai(ZS)}`);
  if (!mihon && aru(path.join(DIR, 'scripts/search-pages.mjs'))) {      // 公開前にいつも通す検査（seo:preflight）の中身だけを当てる。通信も git も使わない
    const code = `import{readFileSync,readdirSync}from'node:fs';import path from'node:path';const S='${SITE}',attr=(t,n)=>t.match(new RegExp('\\\\s'+n+'\\\\s*=\\\\s*["\\']([^"\\']*)["\\']','i'))?.[1];const E=[...readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\\/loc><lastmod>([^<]+)/g)].map(m=>({loc:m[1],lastmod:m[2],file:m[1]===S?'index.html':decodeURIComponent(m[1].slice(S.length))}));const A=(d='')=>readdirSync(d||'.',{withFileTypes:true}).flatMap(e=>/^(\\.git|試作|node_modules)$/.test(e.name)?[]:e.isDirectory()?A(path.posix.join(d,e.name)):[path.posix.join(d,e.name)]);const{checkSearchPages}=await import(process.cwd()+'/scripts/search-pages.mjs'),D=await import(process.cwd()+'/scripts/delivery.mjs');const y=(n,f)=>{try{f();console.log('○\\t'+n)}catch(e){console.log('×\\t'+n+'\\t'+String(e.message).slice(0,300))}};y('robots.txt',()=>D.checkCrawlPolicy(readFileSync('robots.txt','utf8')));y('部品と飛び先',()=>D.dependencies(E,S,new Set(A())));y('題・説明・問答・記事・llms・フィード',()=>checkSearchPages(E,S,attr));`;
    let r = ''; try { r = execFileSync(process.execPath, ['--input-type=module', '-e', code], { cwd: DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { r = '×\t動かない\t' + String(e.stderr || e.message).slice(0, 300); }
    const L = r.trim().split('\n').map(l => l.split('\t')); for (const [i, n, m] of L) if (i === '×') sho('×', 'サイト全体', `公開前の検査（seo:preflight）が止まる：${n}`, m); if (L.every(l => l[0] === '○')) sho('○', 'サイト全体', '公開前の検査（seo:preflight の中身）は、通る', '');
  }
  if (!mihon && DIR !== MOTO) {                                           // 構造化データ・llms.txt が、いまのまま か、上乗せ（uwanose.mjs）の直しだけ か
    const hi = (/^(\d{4}-\d\d-\d\d)T00:00:00\+09:00$/.exec(SHIN.index?.jld.find(x => /Page$/.test([x['@type']].flat()[0]))?.dateModified || '') || [])[1] || '', U = (await import('./uwanose.mjs')).uwanose({ moto: MOTO, hi }), kawatta = [], hen = [], J = s => JSON.stringify(JSON.parse(s.replace(/<\/?script[^>]*>/g, '')));
    for (const f of PG) { if (!SHIN[f] || SHIN[f].jldDame) continue; const a = IMA[f].jldMoji.map(J), b = SHIN[f].jldMoji.map(J), u = U.jld(f + '.html', IMA[f].jldMoji.map(s => `<script type="application/ld+json">${s}</script>`)).map(J); if (onaji(a, b)) continue; if (onaji(u, b)) kawatta.push(f); else hen.push(f); }
    if (hen.length) sho('×', 'サイト全体', '構造化データが、いまのサイトとも、上乗せの直しともちがう', hen.join(' ')); else sho(kawatta.length ? '◎' : '○', 'サイト全体', kawatta.length ? '構造化データの違いは、上乗せの直しだけ' : '構造化データは、いまのサイトと同じ', kawatta.length ? `${kawatta.length}ページ：${kawatta.join(' ')}` : '');
    const la = yomu(path.join(MOTO, 'llms.txt')), lb = aru(path.join(DIR, 'llms.txt')) ? yomu(path.join(DIR, 'llms.txt')) : ''; if (lb !== la && lb !== U.llms(la, { top: SHIN.index?.html })) sho('×', 'サイト全体', 'llms.txt が、いまのサイトとも、上乗せの直しともちがう', '');
  }
  const M = d => aru(path.join(d, 'sitemap.xml')) ? [...yomu(path.join(d, 'sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m => [m[1], m[2]]) : [], mb = M(mihon ? MOTO : DIR), nozoku = PG.filter(f => /noindex/.test(SHIN[f]?.head.robots || '')); const nokke = PG.filter(f => !nozoku.includes(f) && f !== '404' && !mb.some(([u]) => u === SITE + (f === 'index' ? '' : f + '.html'))), yokei = mb.filter(([u]) => nozoku.some(f => u === SITE + f + '.html')); if (nokke.length) sho('×', 'サイト全体', 'サイトマップに無いページ', nokke.join(' ')); if (yokei.length) sho('×', 'サイト全体', '検索に出さないページが、サイトマップにある', yokei.map(x => x[0]).join(' '));
  if (!mihon) for (const [u, l] of mb) { const f = PG.find(f => u === SITE + (f === 'index' ? '' : f + '.html')), w = f && SHIN[f]?.jld.find(x => /Page$/.test([x['@type']].flat()[0] || '') && x.url === u && x.dateModified); if (w && jst(w.dateModified) !== l.slice(0, 10)) sho('×', f, 'ページの更新日が、サイトマップとちがう', `構造化データ ${jst(w.dateModified) || w.dateModified}・サイトマップ ${l}`); }
}

// ── 出す ─────────────────────────────────────
const haba = s => [...String(s)].reduce((n, c) => n + (/[\u1100-\u115f\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6×◎△○・→]/.test(c) ? 2 : 1), 0), sorou = (s, n) => s + ' '.repeat(Math.max(1, n - haba(s)));
const RETSU = [['ページ', 26], ['題', 5], ['見出し', 7], ['字数', 17], ['全文', 11], ['答え', 12], ['問答', 9], ['形', 5], ['文', 5], ['来る', 11], ['行く', 9], ['絵', 5], ['印', 5], ['id', 5], ['重さ', 14]];
const N = i => SHO.filter(x => x.in === i).length;
console.log(`■ ${path.basename(DIR)}${mihon ? '（案の途中のもの。head は、いまのサイトのものと見なす）' : DIR === MOTO ? '（いまのサイト）' : ''}　${HYOU.length}ページ・${((Date.now() - t0) / 1000).toFixed(1)}秒`);
console.log('  題＝題・説明・canonical・robots　答え＝検索される問いの答えが見出しのすぐ下にある数　問答＝質問と答えが隣どうし　形＝表・日付・住所　文＝リンクの文　来る＝本文からリンクしてくるページ数　印＝構造化データ　重さ＝KB');
console.log(RETSU.map(([k, n]) => sorou(k, n)).join('')); for (const g of HYOU) console.log(RETSU.map(([k, n]) => sorou(g[k] ?? '', n)).join(''));
const matome = (i, na, kagiri) => {                                       // 同じ種類は、1行にまとめる
  const L = SHO.filter(x => x.in === i); if (!L.length) return; const G = new Map(); for (const x of L) G.set(x.k, [...(G.get(x.k) || []), x]); console.log(`\n${i} ${na}（${L.length}）`);
  for (const [k, xs] of [...G].sort((a, b) => b[1].length - a[1].length)) { console.log(`  ${k}（${xs.length}ページ）`); for (const x of xs.slice(0, KUWA ? 99 : kagiri)) console.log(`      ${sorou(x.f, 26)}${KUWA ? x.m : x.m.length > 150 ? x.m.slice(0, 150) + '…' : x.m}`); if (!KUWA && xs.length > kagiri) console.log(`      ほか ${xs.length - kagiri}ページ（--kuwashiku で全部）`); }
};
matome('×', 'いまのサイトより悪い所。直す', 8); matome('△', '変わった所。見て決める', 4); matome('◎', 'いまのサイトより良くなった所', 3); if (KUWA || DIR === MOTO) matome('・', 'いまのサイトにもある弱い所', DIR === MOTO ? 12 : 3); matome('○', 'サイト全体', 3);
if (arg('page')) console.log('\n（--page でしぼったので、サイト全体の検査（構造化データが いまのまま か上乗せだけか・llms.txt・サイトマップ・公開前の検査）は、していない）');
console.log(`\n${N('×') ? `直すところ ${N('×')}件` : '悪くなった所は、無い'}　◎ ${N('◎')}　△ ${N('△')}　・ ${N('・')}（いまと同じ弱い所）`);
if (arg('json')) fs.writeFileSync(path.resolve(arg('json')), JSON.stringify({ dir: DIR, hyou: HYOU, sho: SHO }, null, 1));
if (N('×')) process.exitCode = 2;
