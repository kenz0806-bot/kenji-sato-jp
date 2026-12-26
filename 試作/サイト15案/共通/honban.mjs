#!/usr/bin/env node
// 選ばれた1案を、いまのサイトとそのまま差し替えられる形に書き出す。
//   node honban.mjs <案のフォルダ> --out=<出力先> [--hi=2026-12-24] [--e] [--moto=<いまのサイトのフォルダ>]
// いまのサイトを丸ごと写し、その上に案を重ねる。いまのサイトのファイルも、案のフォルダも変えない。
//   引き継ぐ：URL（ファイル名）・題・説明・canonical・robots・OGP・構造化データ・所有者の確認・フィード・PDF・送信先
//   変える　：見た目と動き。古い css・js・絵は残す（前の画面を開いたままの人と、外からの直リンクのため）
//   --hi  サイトマップの更新日を、この日にそろえる（書かなければ、いまのまま）
//   --e   記事の共有用の絵（16:9・4:3・1:1）も、新しい記事ページの画面から作り直す
//   --uwanose  検索とAIのための情報（構造化データ・サイトマップ・llms.txt）の、誤り・抜け・食い違いも直す。文と見た目は変わらない（uwanose.mjs）
//   --profile=nokosu  プロフィール（profile.html）へのリンクを残す。書かなければ、いまのサイトと同じく、どこからもつながず、行き先を about.html#profile に替える
// 確かめるのは honban-kensa.mjs。手順は 差し替えの手順.md
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const KOKO = path.dirname(fileURLToPath(import.meta.url)), SITE = 'https://www.kenji-sato.jp/';
const opt = process.argv.slice(2), arg = k => (opt.find(o => o.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const dirArg = opt.find(o => !o.startsWith('--'));
if (!dirArg || !arg('out')) { console.error('使い方：node honban.mjs <案のフォルダ> --out=<出力先>'); process.exit(1); }
const dir = path.resolve(dirArg), out = path.resolve(arg('out')), moto = path.resolve(arg('moto') || path.join(KOKO, '../../..')), hidzuke = arg('hi');
if (out === moto || moto.startsWith(out + path.sep) || out.startsWith(moto + path.sep)) { console.error('出力先は、いまのサイトのフォルダの外にしてください'); process.exit(1); }
const hash = b => createHash('sha256').update(b).digest('hex').slice(0, 10);
const yomu = f => fs.readFileSync(f, 'utf8'), aru = f => fs.existsSync(f);
const kaku = (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, b); };
const shirase = [], chuui = [];
const { uwanose, ichiran } = opt.includes('--uwanose') ? await import('./uwanose.mjs') : {}, U = uwanose?.({ moto, hi: hidzuke });   // 付けたときだけ効く

// ── 1. いまのサイトを丸ごと写す（記録されているファイルだけ。試作は除く） ──
const kiroku = execFileSync('git', ['-C', moto, 'ls-files', '-z'], { maxBuffer: 1 << 26 }).toString('utf8').split('\0').filter(f => f && !f.startsWith('試作/'));
for (const f of kiroku) kaku(path.join(out, f), fs.readFileSync(path.join(moto, f)));

// ── 2. 案の、公開するファイルを重ねる ──
const NOZOKU = f => /(^|\/)(kata|node_modules)\//.test(f) || /\.(md|mjs|map)$/.test(f) || /(^|\/)\./.test(f) || /[^\x20-\x7e]/.test(f) || f === 'img/ogp.png';
const arau = (d, z = '') => fs.readdirSync(path.join(d, z), { withFileTypes: true }).flatMap(e => e.isDirectory() ? arau(d, z + e.name + '/') : [z + e.name]);
const an = arau(dir).filter(f => !NOZOKU(f)).sort(), kasanari = [];
for (const f of an) {
  const b = fs.readFileSync(path.join(dir, f)), saki = path.join(out, f);
  if (!f.endsWith('.html') && kiroku.includes(f) && !fs.readFileSync(path.join(moto, f)).equals(b)) kasanari.push(f);
  kaku(saki, b);
}
if (kasanari.length) chuui.push(`いまのサイトと同じ名前で、中身がちがうファイル ${kasanari.length}：${kasanari.join(' ')}（新しい方にした）`);
const html = an.filter(f => /^[a-z0-9-]+\.html$/.test(f)), motoHtml = kiroku.filter(f => /^[a-z0-9-]+\.html$/.test(f) && !/^google[0-9a-f]+\.html$/.test(f));
const nai = motoHtml.filter(f => !html.includes(f)); if (nai.length) chuui.push(`案にまだ無いページ ${nai.length}（いまの見た目のまま残る）：${nai.join(' ')}`);

// ── 3. 絵：しるし（favicon）と、共有されたときの絵 ──
const bg = (/html,body\{background:([^}]+)\}/.exec(aru(path.join(dir, 'index.html')) ? yomu(path.join(dir, 'index.html')) : '') || [, '#ffffff'])[1];
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), cx = await b.newContext({ deviceScaleFactor: 1 }), p = await cx.newPage();
const utsusu = async (uri, w, h, o = {}) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}html,body{background:${o.bg || 'transparent'}}img{position:absolute;inset:${o.pad || 0}px;width:${w - 2 * (o.pad || 0)}px;height:${h - 2 * (o.pad || 0)}px;object-fit:${o.fit || 'contain'}}</style><img src="${uri}">`); await p.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0, null, { timeout: 8000 }); return p.screenshot({ type: o.jpeg ? 'jpeg' : 'png', ...(o.jpeg ? { quality: 88 } : {}), omitBackground: !o.bg }); };
const V = {};
const svg = path.join(dir, 'img/shirushi.svg');
if (aru(svg)) {
  const uri = 'data:image/svg+xml;base64,' + fs.readFileSync(svg).toString('base64'), e = {};
  for (const n of [16, 32, 48]) e[n] = await utsusu(uri, n, n);
  // .ico：16・32・48 の PNG を1つにまとめる
  const at = Buffer.alloc(6 + 16 * 3); at.writeUInt16LE(1, 2); at.writeUInt16LE(3, 4); let oku = at.length;
  [16, 32, 48].forEach((n, i) => { const q = 6 + 16 * i; at[q] = n; at[q + 1] = n; at.writeUInt16LE(1, q + 4); at.writeUInt16LE(32, q + 6); at.writeUInt32LE(e[n].length, q + 8); at.writeUInt32LE(oku, q + 12); oku += e[n].length; });
  const ico = Buffer.concat([at, e[16], e[32], e[48]]), apple = await utsusu(uri, 180, 180, { bg, pad: 14 });
  kaku(path.join(out, 'favicon.ico'), ico); kaku(path.join(out, 'img/favicon.png'), e[48]); kaku(path.join(out, 'img/apple-touch-icon.png'), apple);
  V.shirushi = [`<link rel="icon" href="/favicon.ico?v=${hash(ico)}" sizes="16x16 32x32 48x48">`, `<link rel="icon" href="/img/shirushi.svg?v=${hash(fs.readFileSync(svg))}" type="image/svg+xml">`, `<link rel="icon" href="/img/favicon.png?v=${hash(e[48])}" type="image/png" sizes="48x48">`, `<link rel="apple-touch-icon" href="/img/apple-touch-icon.png?v=${hash(apple)}">`];
} else chuui.push('img/shirushi.svg が無い（いまの favicon のまま）');
const ogp = path.join(dir, 'img/ogp.png');
if (aru(ogp)) { const j = await utsusu('data:image/png;base64,' + fs.readFileSync(ogp).toString('base64'), 1200, 630, { jpeg: 1, bg, fit: 'cover' }); kaku(path.join(out, 'img/ogp.jpg'), j); V.ogp = hash(j); }
else chuui.push('img/ogp.png が無い（共有されたときの絵は、いまのまま）');

// ── 4. HTML を、本番の形に直す ──
const nuku = (s, re) => { const o = []; s = s.replace(re, m => { o.push(m); return ''; }); return [s, o]; };
const TAGS = /<(?:meta|link)\b[^>]*>/g, NA = t => (/\s(?:name|property)="([^"]+)"/.exec(t) || [, ''])[1], REL = t => (/\srel="([^"]+)"/.exec(t) || [, ''])[1];
const JLD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
const h1 = (() => { const m = aru(path.join(dir, 'index.html')) && /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(yomu(path.join(dir, 'index.html'))); return m ? m[1].replace(/<br\s*\/?>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, '') : ''; })();
// いまのページの head から、そのまま持ってくるもの
const mochikomi = f => {
  const t = yomu(path.join(moto, f)), h = t.slice(0, t.indexOf('</head>')), tags = h.match(TAGS) || [], o = [];
  const N = /^(robots|description|format-detection|google-site-verification|msvalidate\.01)$|^(og|twitter|article|profile):/;
  for (const x of tags) { if (N.test(NA(x)) && NA(x) !== 'description') o.push(x); else if (/^(canonical|alternate)$/.test(REL(x))) o.push(x); }
  return { tags: o, jld: h.match(JLD) || [], dai: (/<title>([\s\S]*?)<\/title>/.exec(h) || [])[1], setsumei: tags.find(x => NA(x) === 'description'), pdf: [...t.matchAll(/<a\b[^>]*href="([a-z0-9-]+\.pdf)(#[^"]*)?"[^>]*>/g)].map(m => ({ f: m[1], ank: m[2] || '', dl: /\sdownload[=\s>]/.test(m[0]), tab: /target="_blank"/.test(m[0]) })) };
};
const endpoint = (/<form\b[^>]*\sdata-endpoint="([^"]+)"/.exec(yomu(path.join(moto, 'contact.html'))) || [])[1];
const mihon = []; let pro = 0;
for (const f of html) {
  if (!motoHtml.includes(f)) { chuui.push(`${f} は、いまのサイトに無いページ`); continue; }
  const M = mochikomi(f), full = yomu(path.join(dir, f)), k = full.indexOf('</head>'); let head = full.slice(0, k), body = full.slice(k);
  // 見本のための印を外し、いまのページの情報を入れる
  [head] = nuku(head, JLD);
  head = head.replace(TAGS, x => /^(claude:search|robots|format-detection)$|^(og|twitter|article|profile):/.test(NA(x)) || /^(canonical|alternate|icon|apple-touch-icon)$/.test(REL(x)) ? '' : x).replace(/<!--\/?kata:head-->\n?/g, '');
  const tags = M.tags.map(x => {
    if (V.ogp && /^(og:image|twitter:image)$/.test(NA(x)) && x.includes('/img/ogp.jpg')) return x.replace('/img/ogp.jpg', `/img/ogp.jpg?v=${V.ogp}`);
    if (V.ogp && h1 && /^(og|twitter):image:alt$/.test(NA(x)) && /Accounting by Design/.test(x)) return x.replace(/content="[^"]*"/, `content="${h1.replace(/"/g, '&quot;')}"`);
    return x;
  });
  const shin = [...tags, ...(V.shirushi || (yomu(path.join(moto, f)).match(/<link rel="(?:icon|apple-touch-icon)"[^>]*>/g) || [])), f === 'contact.html' && '<noscript><style>#askForm{display:none!important}</style></noscript>'].filter(Boolean).join('\n');
  head = head.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${M.dai}</title>`);
  if (M.setsumei) head = /<meta name="description"[^>]*>/.test(head) ? head.replace(/<meta name="description"[^>]*>/, () => M.setsumei + '\n' + shin) : head.replace('</title>', () => '</title>\n' + M.setsumei + '\n' + shin); else head = head.replace('</title>', () => '</title>\n' + shin);
  if (U) M.jld = U.jld(f, M.jld);
  head = head.trimEnd() + (M.jld.length ? '\n' + M.jld.join('\n') : '') + '\n';
  // トップへのリンクは「./」。PDF は自分の場所のもの
  body = body.replace(/(<a\b[^>]*\shref=")index\.html(#[^"]*)?"/g, (m, x, y) => `${x}./${y || ''}"`);
  body = body.replace(/<a\b[^>]*\shref="https:\/\/www\.kenji-sato\.jp\/([a-z0-9-]+\.pdf)(#[^"]*)?"[^>]*>/g, (m, g, ank) => {
    const s = M.pdf.filter(x => x.f === g && x.ank === (ank || '')), s2 = s.length ? s : M.pdf.filter(x => x.f === g), dl = s2.length > 0 && s2.every(x => x.dl);
    m = m.replace(SITE + g, g); return dl ? m.replace(/\s(target|rel|type|download)="[^"]*"/g, '').replace(/>$/, ` type="application/pdf" download="${g}">`) : m;
  });
  // プロフィールのページは、いまのサイトではどこからもつないでいない（検索にも出さない）。本番も同じにする
  if (arg('profile') !== 'nokosu') body = body.replace(/(<a\b[^>]*\shref=")profile\.html(?:#[^"]*)?"/g, (m, x) => { pro++; return `${x}about.html#profile"`; });
  // 自分のサイトのページへの、頭からの住所は、ほかのリンクと同じ短い形に（公開前に見くらべるとき、いまのサイトへ飛ばないように）
  body = body.replace(/(<a\b[^>]*\shref=")https:\/\/www\.kenji-sato\.jp\/(?:index\.html)?((?:[a-z0-9-]+\.html)?(?:#[^"]*)?)"/g, (m, x, y) => `${x}${/^(#|$)/.test(y) ? './' : ''}${y}"`);
  // 見本からは送らない、という断りを外す
  body = body.replace(/\s*<p\b[^>]*class="[^"]*\bf-mihon\b[^"]*"[^>]*>[\s\S]*?<\/p>/g, m => { mihon.push(f); return ''; });
  // トップ：前のトップにあった飛び先の名を、同じ役目の場所に残す（外から指されているかもしれないため）
  if (f === 'index.html') { const aru1 = x => new RegExp(`\\sid="${x}"`).test(body); for (const [mae, ima] of [['process', 'flow'], ['examples', 'example-stock'], ['experience', 'about'], ['aa-q', 'about'], ['sample-closing-title', 'samples'], ['sample-jsox-title', 'samples']]) { if (aru1(mae)) continue; if (!aru1(ima)) { chuui.push(`トップに #${ima} が無い（前の #${mae} の行き先）`); continue; } body = body.replace(new RegExp(`<[a-z][a-z0-9]*\\b[^>]*\\sid="${ima}"[^>]*>`), m => `<span id="${mae}" class="b-id" aria-hidden="true"></span>${m}`); } }
  if (f === 'contact.html') { if (!endpoint) chuui.push('いまの contact.html に送信先が見つからない'); if (!/<form\b[^>]*\sid="askForm"/.test(body)) chuui.push('contact.html に #askForm が無い'); body = body.replace(/<form\b(?=[^>]*\sid="askForm")(?![^>]*data-endpoint)/, `<form data-endpoint="${endpoint}"`); }
  let t = head.replace(/\n{2,}/g, '\n') + body;
  // css・js は、中身が変わったら読み直されるように印を付ける
  t = t.replace(/(<(?:link|script)\b[^>]*\s(?:href|src)=")((?!https?:|\/\/|data:)[^"?#]+\.(?:css|js))"/g, (m, x, y) => { const g = path.join(out, y); if (!aru(g)) return m; if (/type="module"/.test(m) || /rel="modulepreload"/.test(m)) return m; return `${x}${y}?v=${hash(fs.readFileSync(g))}"`; });
  // 見つからないページは、どの深さの住所でも出る。だから、頭から書いた住所にする
  if (f === '404.html') t = t.replace(/(\s(?:href|src|poster)=")(?!https?:|\/|#|data:|mailto:|tel:)(?:\.\/)?([^"]*)"/g, (m, x, y) => `${x}/${y}"`).replace(/(\ssrcset=")([^"]*)"/g, (m, x, y) => x + y.split(',').map(s => s.trim().replace(/^(?!https?:|\/|data:)/, '/')).join(', ') + '"').replace(/url\((['"]?)(?!https?:|\/|#|data:)([^)'"]+)\1\)/g, 'url($1/$2$1)');
  if (U) t = U.html(f, t);
  kaku(path.join(out, f), t);
}
if (html.includes('contact.html') && !mihon.includes('contact.html')) chuui.push('contact.html に「見本からは送信されません」の段落（p.f-mihon）が見つからなかった。文が別の形で残っていないか確かめる');

if (pro) {   // 「探す」の結果にも出さない
  const g = path.join(out, 'data/sagasu.json'); if (an.includes('data/sagasu.json')) { const d = JSON.parse(yomu(g)); if (Array.isArray(d)) kaku(g, JSON.stringify(d.filter(x => x.n !== 'profile'))); }
  shirase.push(`プロフィールへのリンク ${pro}本の行き先を、about.html#profile に替えた（いまのサイトと同じ。残すときは --profile=nokosu）`);
}

// ── 5. 記事の共有用の絵を、新しい画面から作る（--e のとき） ──
if (opt.includes('--e')) {
  const TY = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2' };
  const s = http.createServer((q, r) => { const f = path.join(out, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(out) || !aru(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise(k => s.listen(0, '127.0.0.1', k)); const U = `http://127.0.0.1:${s.address().port}/`, cy = await b.newContext({ reducedMotion: 'reduce', deviceScaleFactor: 1, locale: 'ja-JP' }); let kazu = 0;
  for (const f of motoHtml) {
    const n = f.replace('.html', ''); if (!html.includes(f) || !kiroku.includes(`img/${n}-16x9.png`)) continue;
    const q = await cy.newPage(); for (const [na, w, h] of [['16x9', 1200, 675], ['4x3', 1200, 900], ['1x1', 1200, 1200]]) { await q.setViewportSize({ width: w, height: h }); await q.goto(U + f, { waitUntil: 'load' }); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(500); kaku(path.join(out, `img/${n}-${na}.png`), await q.screenshot()); kazu++; } await q.close();
  }
  s.close(); shirase.push(`記事の共有用の絵 ${kazu}枚を作り直した`);
}
await b.close();

// ── 6. サイトマップの更新日（--uwanose のときは、案を重ねたページだけ。llms.txt と、公開前の検査の写しも直す） ──
if (U) {
  for (const [f, naosu] of [['sitemap.xml', t => U.sitemap(t, html)], ['llms.txt', t => U.llms(t, { top: html.includes('index.html') ? yomu(path.join(out, 'index.html')) : '' })], ['scripts/search-pages.mjs', t => U.kensa(t, html.filter(f => motoHtml.includes(f)).map(f => [f, yomu(path.join(out, f))]))]]) { const g = path.join(out, f); if (aru(g)) kaku(g, naosu(yomu(g))); else chuui.push(`${f} が無い`); }
  shirase.push(`上乗せで直した所 ${U.naoshita.length}か所：` + [...Map.groupBy(U.naoshita, x => x.nani)].map(([k, v]) => `${k} ${v.length}`).join('、') + '（中身は node uwanose.mjs）'); chuui.push(...U.chuui);
  if (opt.includes('--kuwashiku')) for (const s of ichiran(U.naoshita, true)) shirase.push('  ' + s);
} else if (/^\d{4}-\d\d-\d\d$/.test(hidzuke)) { const f = path.join(out, 'sitemap.xml'); let c = 0; kaku(f, yomu(f).replace(/<lastmod>[^<]*<\/lastmod>/g, () => { c++; return `<lastmod>${hidzuke}</lastmod>`; })); shirase.push(`サイトマップの更新日 ${c}件を ${hidzuke} に`); }

const oko = arau(out).filter(f => !f.startsWith('.git/')).length;
console.log(`${path.basename(dir)} → ${out}\n  いまのサイト ${kiroku.length}ファイルの上に、案の ${an.length}ファイル（HTML ${html.length}枚）を重ねた。合計 ${oko}ファイル`);
for (const s of shirase) console.log('  ' + s); for (const s of chuui) console.log('  ！ ' + s);
if (chuui.length) process.exitCode = 2;
