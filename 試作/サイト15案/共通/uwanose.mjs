#!/usr/bin/env node
// 上乗せ：見た目も本文も変えずに、検索とAIのための情報の、誤り・抜け・ページどうしの食い違いを直す。
//   node honban.mjs <案のフォルダ> --out=<出力先> --uwanose [--hi=公開する日]   書き出すときに、いっしょに直す
//   node uwanose.mjs [--moto=<いまのサイト>] [--hi=公開する日]                 どこをどう直すかの一覧だけ（何も書かない）
// 決まり
//   ・書くのは、画面か、いまの構造化データにある事実だけ。構造化データの種類も、問答も、足さない
//   ・直すのは、いまの値が思ったとおりのときだけ。ちがっていたら触らずに知らせる（サイトがあとで変わっても、こわさない）
//   ・見える文と、記事の公開日・更新日は変えない
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Y from './yomitori.mjs';

const SITE = 'https://www.kenji-sato.jp/', JIMUSHO = SITE + '#office', DAIHYO = SITE + '#kenji-sato', SHIKAKU = ['公認会計士', '税理士'];
const onaji = (a, b) => JSON.stringify(a) === JSON.stringify(b), TYPE = n => [n['@type']].flat().filter(Boolean);
const aruku = (x, f) => { if (Array.isArray(x)) x.forEach(y => aruku(y, f)); else if (x && typeof x === 'object') { f(x); Object.values(x).forEach(y => aruku(y, f)); } };
const nakami = s => s.replace(/^<script[^>]*>|<\/script>$/g, '');

// 画面のどこにも無い言葉（いまのサイトの全ページで確かめた）
const NAI_KOTOBA = '会計監査人との連携', NAI_KAISETSU = '公認会計士・税理士 佐藤健司による解説';
const TAISHOU = ['対象は、上場企業（グロース市場からプライム市場まで）とその子会社、上場準備企業。', '対象は、上場企業とその子会社、上場準備企業。'];   // 市場の名前は、画面では監査の経験の説明にだけ出る

// moto：いまのサイトのフォルダ　hi：公開する日（2026-12-24 の形。無ければ、日付は触らない）
export function uwanose({ moto, hi = '' }) {
  const yomu = f => fs.readFileSync(path.join(moto, f), 'utf8'), naoshita = [], chuui = [], kirei = f => f.replace('.html', '');
  const kiroku = (f, nani, mae, ato) => naoshita.push({ f: kirei(f), nani, mae: mae === undefined ? '（なし）' : mae, ato: ato === undefined ? '（消す）' : ato });
  if (hi && !/^\d{4}-\d\d-\d\d$/.test(hi)) throw Error('--hi は 2026-12-24 の形で書いてください');

  // ── いまのサイト全体から、@id ごとの正しい名前を集める（持ち主のページに書いてあるもの） ──
  const PG = fs.readdirSync(moto).filter(f => /^[a-z0-9-]+\.html$/.test(f) && !/^google[0-9a-f]+\.html$/.test(f)), TEIGI = new Map(), H1 = {};
  for (const f of PG) {
    const ne = Y.ki(yomu(f)), me = SITE + (f === 'index.html' ? '' : f); H1[f] = Y.bun(Y.hitotsu(ne, n => n.t === 'h1') || ne, { vh: 1 });
    for (const s of Y.jsonld(ne)) aruku(Y.fushi(JSON.parse(s)), n => { if (n['@id']?.split('#')[0] === me && TYPE(n).length && n.name && n.url && (TEIGI.get(n['@id'])?.kazu || 0) < Object.keys(n).length) TEIGI.set(n['@id'], { ...n, kazu: Object.keys(n).length }); });
  }
  const office = TEIGI.get(JIMUSHO), hito = TEIGI.get(DAIHYO); if (!office || !hito) throw Error('トップの構造化データに、事務所か代表の情報が見つからない');
  // ほかのページから指すときの形（種類・名前・住所。代表は資格も）
  const sashikata = id => { const t = TEIGI.get(id); if (!t) return null; return { '@type': id === JIMUSHO ? 'Organization' : t['@type'], '@id': id, name: t.name, ...(id === DAIHYO ? { jobTitle: SHIKAKU } : {}), url: t.url }; };
  // 画面の業務の名前（トップの構造化データの並び。社外監査役だけ、相談の名前から短くする）
  const GYOUMU = (office.hasOfferCatalog?.itemListElement || []).map(x => x.itemOffered?.name).filter(Boolean).map(s => s === '社外監査役の就任のご相談' ? '社外監査役' : s);

  // ── 構造化データ：1ページ分の <script type="application/ld+json"> の並びを受けて、直した並びを返す ──
  function jld(f, narabi) {
    const ARU = new Set(); for (const s of narabi) aruku(JSON.parse(nakami(s)), n => { if (n['@id'] && (n['@type'] || n.name)) ARU.add(n['@id']); });   // このページに中身があるもの
    return narabi.map(moji => {
      const J = JSON.parse(nakami(moji)), mae = JSON.stringify(J), fushi = J['@graph'] || [J], me = SITE + (f === 'index.html' ? '' : f);
      const kaeru = (n, k, ato, nani) => { if (onaji(n[k], ato)) return; kiroku(f, nani, n[k], ato); if (ato === undefined) delete n[k]; else n[k] = ato; };

      // 1. 名前の無い参照（@id だけ）で、このページに中身が無いもの → 種類・名前・住所を足す
      const NASHI = new Set(); aruku(fushi, n => { if (n['@id'] && Object.keys(n).length === 1 && !ARU.has(n['@id'])) NASHI.add(n); });
      for (const n of NASHI) { const s = sashikata(n['@id']); if (!s) { chuui.push(`${f} の参照 ${n['@id']} の中身が、どのページにも無い`); continue; } kiroku(f, '名前の無い参照に、種類・名前・住所を足す', n['@id'].replace(SITE, '/'), s.name); Object.assign(n, s); }

      aruku(fushi, n => {
        const id = n['@id'], t = id && TEIGI.get(id), T = TYPE(n);
        // 2. 同じ @id なのに、名前がちがう → 持ち主のページの名前に
        if (t && n.name && n.name !== t.name) { if (id === DAIHYO || id === JIMUSHO) kaeru(n, 'alternateName', t.alternateName, '別の書き方（英語・かな）を、トップと同じに'); kaeru(n, 'name', t.name, '同じものの名前を、ページどうしでそろえる'); }
        // 3. 代表の資格：画面の署名（公認会計士・税理士）と同じに。書き方も1つに
        if (id === DAIHYO && n.name && n.url && !SHIKAKU.every(s => [n.jobTitle].flat().includes(s))) kaeru(n, 'jobTitle', f === 'profile.html' ? hito.jobTitle : SHIKAKU, '代表の資格を、画面の署名と同じに');
        // 4. 業務の種類：画面に無い英語の名前 → 画面の業務の名前
        if (T.includes('Service') && typeof n.serviceType === 'string') kaeru(n, 'serviceType', n.name === '社外監査役の就任のご相談' ? '社外監査役' : n.name, '業務の種類を、画面の業務の名前に');
        // 5. ページの更新日：公開する日に（リンクと構造化データも変わるので、意味のある更新に当たる）。戻すことはしない
        if (hi && T.some(x => /Page$/.test(x) && x !== 'FAQPage') && n.url === me && n.dateModified && Date.parse(`${hi}T00:00:00+09:00`) > Date.parse(n.dateModified)) kaeru(n, 'dateModified', `${hi}T00:00:00+09:00`, 'ページの更新日（記事の更新日は、そのまま）');
      });

      // 6. ページごとの直し
      const N = id => fushi.find(n => n['@id'] === id && Object.keys(n).length > 3);
      if (f === 'index.html') {
        const o = N(JIMUSHO), p = N(DAIHYO); if (o?.description?.includes(TAISHOU[0])) kaeru(o, 'description', o.description.replace(...TAISHOU), '対象の会社を、画面と同じに'); else if (!o?.description?.includes(TAISHOU[1])) chuui.push('index.html の事務所の説明に「対象は、…」の文が見つからない');
        if (p && GYOUMU.length) kaeru(p, 'knowsAbout', GYOUMU, '専門を、画面の業務の名前に');
      }
      if (f === 'candidate.html') { const p = N(DAIHYO); if (p?.knowsAbout?.includes(NAI_KOTOBA)) kaeru(p, 'knowsAbout', p.knowsAbout.filter(x => x !== NAI_KOTOBA), '画面に無い言葉を外す'); }
      if (f === 'profile.html') {
        const o = N(JIMUSHO), p = N(DAIHYO);
        if (p) { if (GYOUMU.length) kaeru(p, 'knowsAbout', GYOUMU, '専門を、画面の業務の名前に'); if (p.memberOf?.['@id'] === JIMUSHO) kaeru(p, 'memberOf', hito.memberOf, '所属の団体を、トップと同じに'); }
        if (o) { kaeru(o, 'address', office.address, '所在地の書き方を、トップと同じに'); kaeru(o, 'areaServed', office.areaServed, '対応する地域を、トップと同じに（神戸市・大阪市は、画面に無い）'); if (o.member?.['@id'] === DAIHYO) kaeru(o, 'member', undefined, '代表は founder で示してある（二重）'); }
      }
      // 記事の題が画面の h1 とちがう2本：題はそのまま、画面の h1 を別の題として足す。画面に無い別の題は外す
      const a = fushi.find(n => TYPE(n).includes('Article'));
      if (a?.alternativeHeadline === NAI_KAISETSU) kaeru(a, 'alternativeHeadline', undefined, '画面に無い、別の題を外す');
      if (a && H1[f] && Y.tsume(a.headline) !== Y.tsume(H1[f])) kaeru(a, 'alternativeHeadline', H1[f], '画面の題（h1）を、別の題として足す');
      return JSON.stringify(J) === mae ? moji : `<script type="application/ld+json">${JSON.stringify(J).replace(/</g, '\\u003c')}</script>`;
    });
  }

  // ── 見た目の変わらない、HTML の直し：お知らせの日付を time に（もう time の中のものと、図の中の字は触らない） ──
  function html(f, t) {
    if (f !== 'news.html') return t; const k = t.indexOf('<main'); if (k < 0) return t;
    return t.slice(0, k) + t.slice(k).replace(/>(\s*)(20\d\d)\.(\d\d)\.(\d\d)(\s*)</g, (m, a, y, g, d, b, i, s) => { const naka = na => s.lastIndexOf(`<${na}`, i) > s.lastIndexOf(`</${na}>`, i); if (naka('time') || naka('svg')) return m; kiroku(f, '日付を time に', `${y}.${g}.${d}`, `<time datetime="${y}-${g}-${d}">`); return `>${a}<time datetime="${y}-${g}-${d}">${y}.${g}.${d}</time>${b}<`; });
  }

  // ── サイトマップ：更新日は、案を重ねたページの行だけ（中身の変わらない PDF は、そのまま） ──
  function sitemap(t, kaeta) {
    if (!hi) return t; const S = new Set(kaeta.map(f => SITE + (f === 'index.html' ? '' : f))); let c = 0;
    const r = t.replace(/(<loc>([^<]+)<\/loc>\s*<lastmod>)([^<]*)(<\/lastmod>)/g, (m, x, u, d, y) => { if (!S.has(u) || d.slice(0, 10) >= hi) return m; c++; return x + hi + y; });
    if (c) kiroku('sitemap.xml', `更新日（${c}ページ。PDF は、そのまま）`, '', hi); return r;
  }

  // ── llms.txt：画面と食い違う行だけ。文は増やさない。top は、新しいトップの HTML（トップの言葉が変わったときの直し） ──
  function llms(t, { top = '' } = {}) {
    const G = [
      ...(top && !/AccountingbyDesign/i.test(Y.mojiNo(Y.ki(top.slice(top.indexOf('<body'))))) ? [
        ['冒頭のコピーは Accounting by Design.', '原則の言葉は Accounting by Design.', '新しいトップに、この言葉は無い（事務所についてのページの「原則」にある）'],
        ['- Accounting by Design.(冒頭のコピー)', '- Accounting by Design.(原則の言葉)', '新しいトップに、この言葉は無い（事務所についてのページの「原則」にある）']] : []),
      ['は京都市にある公認会計士・税理士の個人事務所です。', 'は京都市の公認会計士・税理士の事務所です。', '「個人事務所」は、画面に無い'],
      [/^- 関西以外の西日本\(中国・四国・九州・沖縄\)や東日本の会社にも、.*\n/m, '', '地方の名前は、画面に無い（「東京を含む全国」の行が、すぐ上にある）'],
      ['- 対象とする会社: 上場企業(グロース市場からプライム市場まで。市場区分を問わない)とその子会社、上場準備企業。', '- 対象とする会社: 上場企業とその子会社、上場準備企業。', '市場の名前は、画面では監査の経験の説明にだけ出る'],
      ['。もっとも共感した本は、岡本太郎『自分の中に毒を持て』', '', '本の話は、画面に無い'],
    ];
    for (const [mae, ato, wake] of G) { const x = typeof mae === 'string' ? (t.includes(mae) ? mae : null) : (t.match(mae) || [null])[0]; if (x === null) { chuui.push(`llms.txt に「${String(mae).slice(0, 30)}…」が見つからない（もう直っているか、文が変わった）`); continue; } t = t.replace(x, () => ato); kiroku('llms.txt', wake, x.trim(), ato || undefined); }
    if (hi) { const [y, g, d] = hi.split('-').map(Number); t = t.replace(/^(- この要約の最終更新: )(.+)$/m, (m, x, s) => { const n = `${y}年${g}月${d}日`; if (s !== n) kiroku('llms.txt', '要約の最終更新', s, n); return x + n; }); }
    return t;
  }

  // ── 公開前の検査（scripts/search-pages.mjs）の写し：画面の形（class の名）ではなく、中身で確かめるように ──
  // いまの検査は、いまの画面の class を目印にしている。新しい画面では止まるので、同じ厳しさのまま、見つけ方だけを変える
  function kensa(t) {
    const kansu = na => { const i = t.indexOf(`function ${na}(`), j = t.indexOf('\n}\n', i); return i < 0 || j < 0 ? null : t.slice(i, j + 3); };
    for (const [na, atarashii] of Object.entries(KENSA)) { const x = kansu(na); if (!x) { chuui.push(`scripts/search-pages.mjs に ${na} が見つからない（検査が変わった。写しを作り直す）`); continue; } if (x === atarashii) continue; t = t.replace(x, () => atarashii); kiroku('scripts/search-pages.mjs', KENSA_WAKE[na], na, '見つけ方だけを変える'); }
    return t;
  }

  return { jld, html, sitemap, llms, kensa, naoshita, chuui, PG };
}

// ── 公開前の検査の、書き換える4つ ─────────────────────────────
const KENSA_WAKE = { checkByline: '署名の日付を、入れ物の名でなく「日付 公開／更新」の並びで見つける', checkJournal: '記事の一覧を、入れ物の名でなく「同じ順に続く10本のリンク」で見つける', checkContents: '目次は、行き先が全部あり、本文と同じ順かを見る（目次に出さない図や道具の区切りがあってよい）', collectAnswers: '問答を、構造化データが指す場所（#…）で見つける' };
const KENSA = {
  checkByline: String.raw`function checkByline(markup, article, attr, file) {
  const published = Date.parse(article.datePublished);
  const modified = Date.parse(article.dateModified);
  if (!(published <= modified)) throw Error(file+' 記事の公開日・更新日を確認してください');
  const first = japanDay.format(published), last = japanDay.format(modified);
  // 署名は、本文のはじめの「<time>…</time> 公開」「<time>…</time> 更新」。入れ物の名（class）には頼らない
  const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
  const times = [...main.matchAll(/(<time\b[^>]*>)((?:(?!<\/time>)[\s\S])*)<\/time>(?:\s|<\/?[a-z][^>]*>)*(公開|更新)/gi)];
  for (const [label,day] of [['公開',first],['更新',last]]) {
    const match = times.find(m=>m[3]===label);
    if (!match && label==='更新' && first===last) continue;
    if (!match) throw Error(file+' 記事の'+label+'日が本文にありません');
    const [year,month,date] = day.split('-').map(Number);
    const visible = clean(match[2].replace(/<[^>]+>/g,''));
    if (attr(match[1],'datetime')!==day || visible!==year+'年'+month+'月'+date+'日') {
      throw Error(file+' 記事の'+label+'日が本文・datetime・構造化データで一致しません（'+day+'）');
    }
  }
}
`,
  checkJournal: String.raw`function checkJournal(markup, page, articles, attr) {
  const items = page?.mainEntity?.itemListElement;
  if (!Array.isArray(items) || items.length!==articles.size || new Set(items.map(i=>i?.url)).size!==articles.size) {
    throw Error('代表ノート一覧の構造化データと記事の件数が一致しません');
  }
  for (const [i,item] of items.entries()) {
    if (item?.position!==i+1 || !articles.has(item.url) || clean(item.name || '')!==clean(articles.get(item.url).headline)) {
      throw Error('代表ノート一覧の順序・記事名・URLを確認してください '+item?.url);
    }
  }
  // 絵と題で2回つないでいる行は、1行と数える。同じ順の一覧が、本文のどこかに続きで1つあること
  const rows = [];
  for (const [link] of markup.matchAll(/<a\s[^>]*>/gi)) {
    const href = attr(link,'href');
    if (!href) continue;
    const url = new URL(href,page.url);
    url.hash = '';
    if (articles.has(url.href) && rows.at(-1)!==url.href) rows.push(url.href);
  }
  if (!rows.some((_,at)=>items.every((item,i)=>rows[at+i]===item.url))) {
    throw Error('代表ノート一覧の本文に、構造化データと同じ順の一覧がありません');
  }
}
`,
  checkContents: String.raw`function checkContents(markup, attr, file) {
  const navs = [...markup.matchAll(/(<nav\b[^>]*>)([\s\S]*?)<\/nav>/gi)]
    .filter(([,tag]) => attr(tag,'aria-label') === 'このページの中');
  if (!navs.length) return;
  const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main || navs.length !== 1) throw Error(file+' 本文と目次を確認してください');
  const ids = [...main.matchAll(/<[a-z][^>]*\sid="[^"]*"[^>]*>/gi)].map(([tag]) => attr(tag,'id'));
  const links = [...navs[0][2].matchAll(/<a\s[^>]*>/gi)].map(([tag]) => attr(tag,'href'));
  if (!links.length) throw Error(file+' 目次が空です');
  let before = -1;
  for (const [i,href] of links.entries()) {
    const at = href?.startsWith('#') ? ids.indexOf(decodeURIComponent(href.slice(1))) : -1;
    if (at<0) throw Error(file+' 目次の'+(i+1)+'番目の行き先が本文にありません（'+(href || 'なし')+'）');
    if (at<=before) throw Error(file+' 目次の'+(i+1)+'番目が本文の順と一致しません（'+href+'）');
    before = at;
  }
}
`,
  collectAnswers: String.raw`function collectAnswers(markup, nodes, attr, loc, answers, page, visibleAnswers) {
  const faq = nodes.filter(n=>n['@type']==='FAQPage');
  const text = s => compact(s.replace(/<[^>]+>/g,''));
  // id の付いた要素の中身（入れ子を数えて、閉じるところまで）
  const inside = id => {
    const open = [...markup.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)].filter(([tag])=>attr(tag,'id')===id);
    if (open.length!==1) return;
    const name = open[0][1], start = open[0].index+open[0][0].length;
    const tags = new RegExp('<(/?)'+name+'\\b[^>]*>','gi');
    tags.lastIndex = start;
    for (let depth=1, m; (m = tags.exec(markup));) {
      depth += m[1] ? -1 : 1;
      if (!depth) return markup.slice(start,m.index);
    }
  };
  if (!faq.length) return;
  // 本文の問答：質問の形（…か。）の見出しを持つ、id 付きの details
  for (const [,tag,title,body] of markup.matchAll(/(<details\b[^>]*>)\s*<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi)) {
    const id = attr(tag,'id'), question = text(title).replace(/^\d+/,'');
    if (!id || !/か。$/.test(question)) continue;
    const answer = body.replace(/(?:<br\s*\/?>|<p\b[^>]*>)\s*<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<\/a>\s*<\/p>(?:\s*<\/(?:div|span)>)*\s*$/i,'');
    visibleAnswers.set(loc+'#'+id,{title:question, answer:text(answer)});
  }
  if (faq.length!==1 || !Array.isArray(faq[0].mainEntity) || !faq[0].mainEntity.length) {
    throw Error('FAQの本文と構造化データを確認してください '+loc);
  }
  if (faq[0]['@id']!==loc+'#faq' || ![page.hasPart].flat().some(part=>part?.['@id']===faq[0]['@id'])) {
    throw Error('FAQが掲載ページに関連付けられていません '+loc);
  }
  for (const q of faq[0].mainEntity) {
    const title = compact(q.name || ''), answer = compact(q.acceptedAnswer?.text || '');
    const at = (q.url || '').startsWith(loc+'#') ? inside(q.url.slice(loc.length+1)) : undefined;
    const shown = at===undefined ? '' : text(at), from = shown.indexOf(title);
    if (!title || !answer || from<0 || !shown.slice(from+title.length).includes(answer)) {
      throw Error('FAQのリンク先・質問・回答が本文と一致しません '+loc+' '+q.name);
    }
    if (answers.has(q.url)) throw Error('FAQのidが重複しています '+q.url);
    const pair = {title, answer};
    answers.set(q.url,pair);
    // 答えの後ろの別リンクを除いても違う文が付いていたら、下の照合で止まる
    if (!visibleAnswers.has(q.url)) visibleAnswers.set(q.url,pair);
  }
}
`,
};

// ── これだけを動かしたとき：直す所の一覧を出す（何も書かない） ─────────────
export function ichiran(naoshita, zenbu = false) {
  const mijikai = v => { const s = typeof v === 'string' ? v : JSON.stringify(v); return !zenbu && s.length > 110 ? s.slice(0, 110) + '…' : s; }, G = new Map();
  for (const x of naoshita) { const k = `${x.nani}\t${mijikai(x.mae)}\t${mijikai(x.ato)}`; G.set(k, [...(G.get(k) || []), x.f]); }
  return [...G].map(([k, fs1]) => { const [nani, mae, ato] = k.split('\t'), u = [...new Set(fs1)]; return `${nani}（${u.length > 5 ? `${u.length}ページ` : u.join('・')}）\n      ${mae || '－'}\n    → ${ato || '－'}`; });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const opt = process.argv.slice(2), arg = k => (opt.find(o => o.startsWith(`--${k}=`)) || '').slice(k.length + 3), moto = path.resolve(arg('moto') || path.join(path.dirname(fileURLToPath(import.meta.url)), '../../..'));
  const U = uwanose({ moto, hi: arg('hi') }), yomu = f => fs.readFileSync(path.join(moto, f), 'utf8');
  for (const f of U.PG) { const t = yomu(f); U.jld(f, t.slice(0, t.indexOf('</head>')).match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []); U.html(f, t); }
  U.sitemap(yomu('sitemap.xml'), U.PG); U.llms(yomu('llms.txt')); U.kensa(yomu('scripts/search-pages.mjs'));
  const L = ichiran(U.naoshita, opt.includes('--kuwashiku')); console.log(`■ 上乗せで直す所 ${U.naoshita.length}か所・${L.length}種類（何も書いていない）`); L.forEach((s, i) => console.log(`  ${i + 1}. ${s}`)); for (const s of U.chuui) console.log('  ！ ' + s);
}
