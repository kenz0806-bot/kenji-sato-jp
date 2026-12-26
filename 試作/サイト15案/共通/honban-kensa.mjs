#!/usr/bin/env node
// 本番の形に書き出したものを、いまのサイトと直接くらべて検査する。どこにも送らない。
//   node honban-kensa.mjs <書き出した先> [--naka | --mie=1/3 | --fomu | --hoka] [--moto=<いまのサイト>] [--kuwashiku]
//   --naka  URL・題・検索の情報・文・リンク・id・部品の切れ（ブラウザなし。数秒）
//   --mie   全ページを PC とスマホで開き、エラー・読めない部品・はみ出しを見る（1/3 は3つに分けた1つめ）
//   --fomu  お問い合わせの5通り（届いた・欄の直し・混み合い・通信切れ・時間切れ）を、送信先を横取りして試す
//   --hoka  見つからないページ・動きなし（JSなし）・拡張子なしの住所
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const KOKO = path.dirname(fileURLToPath(import.meta.url)), SITE = 'https://www.kenji-sato.jp/';
const opt = process.argv.slice(2), arg = k => (opt.find(o => o.startsWith(`--${k}=`)) || '').slice(k.length + 3), dirArg = opt.find(o => !o.startsWith('--'));
if (!dirArg) { console.error('使い方：node honban-kensa.mjs <書き出した先> [--naka | --mie=1/3 | --fomu | --hoka]'); process.exit(1); }
const dir = path.resolve(dirArg), moto = path.resolve(arg('moto') || path.join(KOKO, '../../..')), kuwa = opt.includes('--kuwashiku'), zenbu = !opt.some(o => /^--(naka|mie|fomu|hoka)/.test(o));
const yomu = f => fs.readFileSync(f, 'utf8'), aru = f => fs.existsSync(f); let dame = 0;
const warui = (s, l = []) => { dame++; console.log('  × ' + s + (l.length ? `（${l.length}）：` + l.slice(0, kuwa ? 200 : 6).join(' ／ ') : '')); }, yoi = s => console.log('  ○ ' + s);
const kiroku = execFileSync('git', ['-C', moto, 'ls-files', '-z'], { maxBuffer: 1 << 26 }).toString('utf8').split('\0').filter(f => f && !f.startsWith('試作/'));
const PG = kiroku.filter(f => /^[a-z0-9-]+\.html$/.test(f) && !/^google[0-9a-f]+\.html$/.test(f));

const DEC = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" }, moji = s => s.replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (m, e) => DEC[e]).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (m, n) => String.fromCodePoint(parseInt(n, 16)));
const tsume = s => moji(s).replace(/[\s\u200b\u00a0\u3000\u2060\ufeff]+/g, '');
const kezuru = h => h.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/g, '');
const BLOCK = /<\/?(?:p|div|li|h[1-6]|td|th|tr|thead|tbody|table|caption|section|article|header|footer|main|nav|aside|dt|dd|dl|ul|ol|figure|figcaption|summary|details|blockquote|button|label|form|hr|br|option|select|textarea|fieldset|legend)\b[^>]*>/gi;
const katamari = h => kezuru(h).replace(BLOCK, '\n').split('\n').map(s => ({ s: tsume(s.replace(/<[^>]+>/g, '')), fushi: s.split(/<(?!wbr)[^>]+>/).map(x => tsume(x.replace(/<wbr>/g, ''))).filter(x => x.length > 1) })).filter(x => x.s.length >= 4);
const atama = t => t.slice(0, t.indexOf('</head>')), main = t => { const m = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(t); return m ? m[1] : t.slice(t.indexOf('<body')); };
const TAGS = h => (h.match(/<(?:meta|link)\b[^>]*>/g) || []).map(x => { const o = {}; for (const m of x.matchAll(/\s([a-z:.-]+)="([^"]*)"/g)) o[m[1]] = m[2]; return o; });
const soroe = (h, koko) => { h = moji(h); if (h.startsWith(SITE)) h = h.slice(SITE.length) || './'; if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(h)) return h; if (h[0] === '#') return (koko ?? 'index.html') + h; h = h.replace(/^\.?\//, '').replace(/^index\.html/, '').replace(/\?[^#]*/, ''); return h === '' || h[0] === '#' ? 'index.html' + h : h; };

if (zenbu || opt.includes('--naka')) {
  console.log('■ URL・検索の情報・中身');
  const nai = kiroku.filter(f => !aru(path.join(dir, f))); nai.length ? warui('いまのサイトにあるのに、無くなったファイル', nai) : yoi(`いまのサイトのファイル ${kiroku.length}件は、全部同じ場所にある`);
  const T = {}, ids = {}, OLD = {}; for (const f of PG) { T[f] = aru(path.join(dir, f)) ? yomu(path.join(dir, f)) : ''; OLD[f] = yomu(path.join(moto, f)); ids[f] = new Set([...kezuru(T[f]).matchAll(/\sid="([^"]+)"/g)].map(m => moji(m[1]))); ids[f].add('top'); }
  // 検索の情報：1文字ずつ同じか（共有の絵の住所と説明だけは、新しくなってよい）
  const chigau = [], jl = [], uwa = [];
  // 構造化データは、いまのまま か、上乗せ（honban.mjs --uwanose）の直しだけ なら、よし。公開する日は、書き出したトップの更新日から読む
  const JLD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g, hi = (/"dateModified":"(\d{4}-\d\d-\d\d)T00:00:00\+09:00"/.exec(atama(T['index.html'] || '')) || [])[1] || '', U = (await import('./uwanose.mjs')).uwanose({ moto, hi });
  for (const f of PG) {
    const a = atama(OLD[f]), b = atama(T[f]), dai = h => (/<title>([\s\S]*?)<\/title>/.exec(h) || [])[1]; if (dai(a) !== dai(b)) chigau.push(`${f} 題`);
    const A = TAGS(a), B = TAGS(b), k = o => o.name || o.property || (/^(canonical|alternate)$/.test(o.rel || '') ? 'link:' + o.rel : ''), REN = /^(description|robots|format-detection|google-site-verification|msvalidate\.01|link:canonical|link:alternate)$|^(og|twitter|article|profile):/;
    for (const x of A.filter(x => REN.test(k(x)))) { const y = B.filter(z => k(z) === k(x)), v = o => o.content ?? o.href; if (!y.length) chigau.push(`${f} ${k(x)} が無い`); else if (y.length > A.filter(z => k(z) === k(x)).length) chigau.push(`${f} ${k(x)} が二重`); else if (!y.some(z => v(z) === v(x))) { if (/image/.test(k(x))) { if (/image$/.test(k(x))) { const g = v(y[0]).replace(SITE, '').replace(/\?.*/, ''); if (!aru(path.join(dir, g))) chigau.push(`${f} 共有の絵が無い ${g}`); } } else chigau.push(`${f} ${k(x)}`); } }
    for (const y of B.filter(x => REN.test(k(x)))) if (!A.some(x => k(x) === k(y))) chigau.push(`${f} ${k(y)} が余計`);
    const J = h => (h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || []).map(x => x.replace(/<\/?script[^>]*>/g, '')); const ja = J(OLD[f]), jb = J(T[f]); const onaji = (p, q) => { try { return p.length === q.length && p.every((x, i) => JSON.stringify(JSON.parse(x)) === JSON.stringify(JSON.parse(q[i]))); } catch { return false; } }; if (!onaji(ja, jb)) (onaji(J(U.jld(f, atama(OLD[f]).match(JLD) || []).join('\n')), jb) ? uwa : jl).push(f);
  }
  chigau.length ? warui('検索の情報がちがう', chigau) : yoi(`題・説明・canonical・robots・OGP・所有者の確認・フィードは、${PG.length}ページとも同じ`); jl.length ? warui('構造化データがちがう', jl) : yoi(uwa.length ? `構造化データは、上乗せの直し（${uwa.length}ページ）のほかは、同じ` : '構造化データは、全ページ同じ');
  // 文：いまのページの本文のかたまりが、新しいページに全部あるか（正本を通さず、HTML どうしを直接くらべる）
  const MUSHI = /^(目次|もくじ|この記事の目次|このページの目次|閉じる|開く|コピー|本文へ|メニュー|ページの先頭へ|前へ|次へ)$/; let n0 = 0; const ochi = [], lo = [], io = [], top = [], kazari = [];
  for (const f of PG) {
    const Z = tsume(T[f].replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '')), mita = new Set();
    for (const { s, fushi } of katamari(main(OLD[f]))) { if (MUSHI.test(s) || mita.has(s)) continue; mita.add(s); n0++; if (Z.includes(s) || Z.includes(s.replace(/^\d\d|\d\d$/g, ''))) continue; const nai = fushi.filter(x => !Z.includes(x) && !Z.includes(x.replace(/^\d\d|\d\d$/g, ''))); if (nai.length) (f === 'index.html' ? top : nai.every(x => /^[\x21-\x7e]{1,39}$/.test(x) && !/\d.*\d/.test(x)) ? kazari : ochi).push(`${f}「${nai[0].slice(0, 44)}」`); }
    const H = h => new Set([...kezuru(h).matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(m => soroe(m[1], f))); const nb = H(T[f]); if (f !== 'index.html') for (const h of H(main(OLD[f]))) if (!nb.has(h)) lo.push(`${f} → ${h.slice(0, 80)}`);
  }
  ochi.length ? warui(`本文 ${n0}かたまりのうち、見つからない文`, ochi) : yoi(`本文 ${n0}かたまりは、全部ある`); lo.length ? warui('本文のリンクで、無くなったもの', lo) : yoi('本文のリンクは、全部ある');
  if (kazari.length) console.log(`  （英語だけの飾りで、新しい画面に無いもの ${kazari.length}${kuwa ? '：' + kazari.join(' ／ ') : ''}）`);
  if (top.length) console.log(`  （トップは新しく書いている。前のトップの文で、新しいトップに無いもの ${top.length}${kuwa ? '：' + top.join(' ／ ') : ''}）`);
  // 飛び先：いまのサイトのどこか・フィード・llms・サイトマップから指されている id と、見出しの id
  const sasu = {}; for (const f of [...PG, 'feed.xml', 'llms.txt', 'sitemap.xml']) if (aru(path.join(moto, f))) for (const m of yomu(path.join(moto, f)).matchAll(/(?:href="|\(|>)((?:https:\/\/www\.kenji-sato\.jp\/|\.?\/)?[a-z0-9-]*(?:\.html)?#[^"<)\s]+)/g)) { const h = soroe(m[1], PG.includes(f) ? f : null), [g, x] = h.split('#'); if (PG.includes(g) && x) (sasu[g] = sasu[g] || new Set()).add(decodeURIComponent(x)); }
  const OID = f => new Set([...kezuru(OLD[f]).matchAll(/\sid="([^"]+)"/g)].map(m => moji(m[1])));
  for (const f of PG) { const o = OID(f); for (const x of sasu[f] || []) if ((o.has(x) || /^ask-/.test(x)) && !ids[f].has(x) && !/^ask-/.test(x)) io.push(`${f}#${x}`); for (const m of kezuru(main(OLD[f])).matchAll(/<(?:section|h[1-6]|article|figure|table|details|dt|li)\b[^>]*\sid="([^"]+)"/g)) if (!ids[f].has(moji(m[1])) && !io.includes(`${f}#${m[1]}`)) io.push(`${f}#${m[1]}`); }
  io.length ? warui('飛び先の id が無くなった', io) : yoi('飛び先の id は、全部ある');
  // 新しいページの中のリンクと部品
  const kire = [], buhin = new Set(), nokori = [];
  for (const f of PG) {
    const t = T[f].replace(/<!--[\s\S]*?-->/g, '');
    for (const m of kezuru(t).matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) { if (m[1].startsWith(SITE) && !/\.(xml|txt)$/.test(m[1])) kire.push(`${f} 外からの形 ${m[1].slice(0, 70)}`); const h = soroe(m[1], f); if (/^(https?:|mailto:|tel:)/.test(h)) continue; const [g, x] = h.split('#'); if (!aru(path.join(dir, g))) kire.push(`${f} → ${h}`); else if (x && ids[g] && !ids[g].has(decodeURIComponent(x)) && !(g === 'contact.html' && /^ask-/.test(x))) kire.push(`${f} → ${h}`); }
    for (const m of t.matchAll(/\s(?:src|poster)="([^"]+)"|<link\b[^>]*\shref="([^"]+)"|\ssrcset="([^"]+)"/g)) for (const u of (m[3] ? m[3].split(',').map(s => s.trim().split(/\s+/)[0]) : [m[1] || m[2]])) { if (/^(https?:|data:|#)/.test(u)) continue; const g = u.replace(/^\//, '').replace(/[?#].*/, ''); if (g && !aru(path.join(dir, g))) buhin.add(`${f} ${u}`); }
    for (const m of t.matchAll(/<link\b[^>]*\shref="([^"?]+\.css)/g)) { if (/^https?:/.test(m[1])) continue; const c = path.join(dir, m[1].replace(/^\//, '')); if (aru(c)) for (const u of yomu(c).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) if (!/^(data:|https?:|#)/.test(u[1]) && !aru(path.resolve(path.dirname(c), u[1].replace(/[?#].*/, '')))) buhin.add(`${path.basename(c)} ${u[1]}`); }
    for (const m of t.matchAll(/claude:search|claude\.ai|127\.0\.0\.1|localhost|この見本|見本からは|実際には送信|試作|アーティファクト|name="robots" content="noindex"/g)) nokori.push(`${f}「${t.slice(Math.max(0, m.index - 12), m.index + 24).replace(/\s+/g, ' ')}」`);
  }
  kire.length ? warui('切れたリンク', [...new Set(kire)]) : yoi('新しいページのリンクは、全部つながっている'); buhin.size ? warui('見つからない部品', [...buhin]) : yoi('css・js・絵は、全部ある'); nokori.length ? warui('見本のための文や印が残っている', nokori) : yoi('見本のための文や印は、残っていない');
}

const { chromium } = createRequire(import.meta.url)('playwright');
// 公開先（GitHub Pages）と同じ返し方をする：無い住所は 404.html を 404 で返す。拡張子なしの住所も開く
const TY = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', ico: 'image/x-icon', xml: 'application/xml', txt: 'text/plain; charset=utf-8', pdf: 'application/pdf', mp4: 'video/mp4' };
const hiraku = async () => { const s = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(dir)) f = dir; if (aru(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!aru(f) && aru(f + '.html')) f += '.html'; const ok = aru(f); if (!ok) f = path.join(dir, '404.html'); r.writeHead(ok ? 200 : 404, { 'content-type': TY[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }); await new Promise(k => s.listen(0, '127.0.0.1', k)); return { s, U: `http://127.0.0.1:${s.address().port}/` }; };
const NARABE = { pc: { viewport: { width: 1280, height: 800 } }, sp: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const miharu = (q, L) => { q.on('pageerror', e => L.push('エラー ' + String(e.message).slice(0, 120))); q.on('console', m => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) L.push('記録 ' + m.text().slice(0, 120)); }); q.on('response', r => { if (r.status() >= 400 && r.url().startsWith('http://127.0.0.1')) L.push(`${r.status()} ${new URL(r.url()).pathname}`); }); };
const FONT = /fonts\.(googleapis|gstatic)\.com/;

const mie = opt.find(o => o.startsWith('--mie'));
if (zenbu || mie) {
  const [i, k] = (arg('mie') || '1/1').split('/').map(Number), P = PG.filter((f, j) => j % k === i - 1), { s, U } = await hiraku(), b = await chromium.launch(), L = []; console.log(`■ 開いてみる（${P.length}ページ × PC・スマホ）`);
  await Promise.all(Object.entries(NARABE).map(async ([na, v]) => { const cx = await b.newContext({ ...v, locale: 'ja-JP' }); await cx.route(FONT, r => r.abort()); const q = await cx.newPage(), E = []; miharu(q, E); for (const f of P) { E.length = 0; await q.goto(U + (f === 'index.html' ? '' : f), { waitUntil: 'load' }); await q.waitForTimeout(350); const w = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) L.push(`${f}（${na}）横に${w}pxはみ出す`); for (const e of new Set(E)) L.push(`${f}（${na}）${e}`); } await cx.close(); }));
  await b.close(); s.close(); L.length ? warui('開いたときの問題', L) : yoi('エラー・読めない部品・横のはみ出しは無い');
}

if (zenbu || opt.includes('--fomu')) {
  console.log('■ お問い合わせ（送信先を横取り。どこにも送らない）'); const { s, U } = await hiraku(), b = await chromium.launch({ args: ['--host-resolver-rules=MAP script.google.com 127.0.0.1:9, MAP script.googleusercontent.com 127.0.0.1:9'] }), L = [], atesaki = (/data-endpoint="([^"]+)"/.exec(yomu(path.join(moto, 'contact.html'))) || [])[1];
  const KASE = { ok: { ok: true }, invalid: { ok: false, error: 'invalid', fields: { email: 'メールアドレスの形をご確認ください。(例: name@example.co.jp)' } }, busy: { ok: false, error: 'busy' }, kire: 'kire', jikan: 'jikan' };
  await Promise.all(Object.entries(NARABE).flatMap(([na, v]) => Object.entries(KASE).map(async ([k, kotae]) => {
    const cx = await b.newContext({ ...v, locale: 'ja-JP' }), okuri = [], E = []; await cx.route(FONT, r => r.abort()); const q = await cx.newPage(); miharu(q, E); const bad = m => L.push(`${na}・${k}：${m}`);
    await cx.route(/script\.google/, async r => { okuri.push({ u: r.request().url(), m: r.request().method(), b: r.request().postData(), c: r.request().headers()['content-type'] }); if (kotae === 'kire') return r.abort(); if (kotae === 'jikan') return; await new Promise(z => setTimeout(z, 1500)); return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(kotae) }); });
    try {
      if (k === 'jikan') await q.clock.install(); await q.goto(U + 'contact.html#ask-close', { waitUntil: 'load' }); await q.waitForFunction(() => document.querySelector('#f-message').value.length > 5, null, { timeout: 8000 }).catch(() => bad('文例が入らない（#ask-close）'));
      const bun = await q.inputValue('#f-message'); await q.evaluate(v => { for (const [i, t] of Object.entries(v)) { const e = document.getElementById(i); e.focus(); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); e.blur(); } }, { 'f-name': '見本 太郎', 'f-email': 'mihon@example.co.jp', 'f-company': '見本株式会社' });
      await q.locator('#askForm button[type=submit]').scrollIntoViewIfNeeded(); await q.locator('#askForm button[type=submit]').click({ timeout: 8000 }); if (k !== 'kire') { await q.waitForTimeout(k === 'jikan' ? 300 : 150); const z = await q.evaluate(() => { const f = document.querySelector('#askForm'); return { o: f.hasAttribute('data-okurichuu'), d: f.querySelector('[type=submit]').disabled, t: f.querySelector('[type=submit]').textContent.trim() }; }); if (!z.o || !z.d) bad('送っている間の印が無い'); if (!/送信/.test(z.t) || z.t === '相談内容を送信する') bad(`送っている間のボタンの文字「${z.t}」`); }
      if (k === 'jikan') await q.clock.fastForward(21000);
      await q.waitForFunction(k => k === 'ok' ? (() => { const d = document.querySelector('#askDone'); return d && !d.hidden && d.getClientRects().length > 0; })() : document.querySelector('#askForm').hasAttribute('data-okurenai'), k, { timeout: 9000 }).catch(() => bad(k === 'ok' ? '「届いた」が出ない' : '「送れなかった」が出ない'));
      const z = await q.evaluate(() => ({ msg: document.querySelector('#askMsg')?.textContent || '', e: document.querySelector('#e-email')?.textContent || '', bun: document.querySelector('#f-message').value, link: !!document.querySelector('#askMsg a[href="#mailAlternative"]'), d: document.querySelector('#askForm [type=submit]').disabled, mail: !!document.querySelector('#mailAlternative')?.getClientRects().length }));
      const MSG = { invalid: '入力をご確認ください。', busy: 'ただいま送信が混み合っています。', kire: '送信結果を確認できませんでした。', jikan: '送信結果を確認できませんでした。' }[k]; if (MSG && !z.msg.startsWith(MSG)) bad(`文がちがう「${z.msg.slice(0, 30)}」`); if (k === 'invalid' && !z.e) bad('欄の直しの文が出ない'); if (k !== 'ok' && z.bun !== bun) bad('書いた内容が残っていない'); if (k !== 'ok' && z.d) bad('もう一度送れない'); if (/busy|kire|jikan/.test(k) && (!z.link || !z.mail)) bad('メールへの案内につながらない');
      if (okuri.length !== 1) bad(`送信の回数 ${okuri.length}`); else { const x = okuri[0], y = JSON.parse(x.b); if (x.u !== atesaki || x.m !== 'POST' || !/^text\/plain/.test(x.c)) bad('送り先か送り方がちがう'); if (Object.keys(y).sort().join() !== 'company,elapsed,email,message,name,token,topic,website') bad('送る項目がちがう ' + Object.keys(y)); if (y.topic !== 'ご相談：決算・開示について' || y.website !== '' || y.token.length !== 24 || typeof y.elapsed !== 'number' || y.email !== 'mihon@example.co.jp') bad('送る中身がちがう'); }
    } catch (e) { bad(String(e.message).split('\n')[0].slice(0, 140)); } for (const e of new Set(E)) bad(e); await cx.close();
  })));
  await b.close(); s.close(); L.length ? warui('お問い合わせの問題', L) : yoi('5通り × PC・スマホの10回とも、いまのサイトと同じ送り先・同じ中身・同じ文');
}

if (zenbu || opt.includes('--hoka')) {
  console.log('■ 見つからないページ・動きなし'); const { s, U } = await hiraku(), b = await chromium.launch(), L = [];
  for (const [na, v] of Object.entries(NARABE)) { const cx = await b.newContext({ ...v, locale: 'ja-JP' }); await cx.route(FONT, r => r.abort()); const q = await cx.newPage(), E = []; miharu(q, E); const r = await q.goto(U + 'nai/fukai/tokoro', { waitUntil: 'load' }); await q.waitForTimeout(700); if (r.status() !== 404) L.push(`${na}：404 で返らない`); if (!/見つかりません/.test(await q.title())) L.push(`${na}：題がちがう`); for (const e of new Set(E)) if (!/nai\/fukai\/tokoro$/.test(e)) L.push(`${na}：深い住所で ${e}`); const x = await q.evaluate(() => document.querySelector('main a[href="/"], a[href="/"]')?.href || ''); if (!x) L.push(`${na}：トップへ戻るリンクが無い`); const r2 = await q.goto(U + 'about', { waitUntil: 'load' }); if (r2.status() !== 200) L.push(`${na}：/about が開かない`); await cx.close();
    const cz = await b.newContext({ ...v, locale: 'ja-JP', javaScriptEnabled: false }); await cz.route(FONT, r => r.abort()); const w = await cz.newPage(); await w.goto(U + 'contact.html', { waitUntil: 'load' }); const g = async c => { const e = await w.$(c); return e ? !!(await e.boundingBox()) : false; }; if (await g('#askForm')) L.push(`${na}：動きなしのとき、送れない欄が見えている`); if (!await g('#formFallback')) L.push(`${na}：動きなしのとき、メールの案内が見えない`); if (!await g('#addr')) L.push(`${na}：動きなしのとき、アドレスが見えない`); await cz.close(); }
  await b.close(); s.close(); L.length ? warui('問題', L) : yoi('深い住所の404・拡張子なし・動きなしの案内は、よし');
}
console.log(dame ? `直すところ ${dame}件` : '全部よし'); if (dame) process.exitCode = 2;
