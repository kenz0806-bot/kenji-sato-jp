#!/usr/bin/env node
// 速さと、読みやすさ（機械で分かる分）を、ブラウザで測る。どこにも送らない。
//   node hayasa.mjs <本番の形に書き出したフォルダ> [--hayasa | --yomi | --js-nashi] [--bun=1/4] [--page=index,contact] [--gamen=sp,pc]
//   --hayasa    Lighthouse：速さ・読みやすさ・作法・検索・AIの道具からの読みやすさ
//   --yomi      axe-core：読みやすさ（WCAG 2.2 AA）を、動きを減らす設定で
//   --js-nashi  JavaScript を切っても、本文が画面に見えるか（全ページ。切ると見えなくなる字だけを数える）
//   書かなければ --hayasa と --yomi。測るのは4枚（トップ・業務・記事・お問い合わせ）× スマホ・PC。--bun=1/4 で4つに分けた1つめ
//   --kiroku=<ファイル>    結果を書きためる（分けて測っても、1つにまとまる）
//   --kuraberu=<ファイル>  書きためた結果（いまのサイトなど）とくらべる
//   --miru                 測らずに、--kiroku に書きためた分を全部ならべて出す（--kuraberu も使える）
//   --dougu=<フォルダ>     lighthouse と axe-core を入れたフォルダ（npm i lighthouse axe-core）。環境の HAKARU でもよい
// 機械が混んでいると、速さの数字は悪く出る。くらべるときは、同じ機械で続けて測る
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KOKO = path.dirname(fileURLToPath(import.meta.url)), opt = process.argv.slice(2), arg = k => (opt.find(o => o.startsWith(`--${k}=`)) || '').slice(k.length + 3), dirArg = opt.find(o => !o.startsWith('--'));
if (!dirArg) { console.error('使い方：node hayasa.mjs <本番の形に書き出したフォルダ> [--hayasa | --yomi | --js-nashi] [--bun=1/4]'); process.exit(1); }
const DIR = path.resolve(dirArg), aru = f => fs.existsSync(f), nani = k => opt.includes('--' + k), DOUGU = path.resolve(arg('dougu') || process.env.HAKARU || KOKO);
let HAYASA = nani('hayasa') || !(nani('yomi') || nani('js-nashi')), YOMI = nani('yomi') || !(nani('hayasa') || nani('js-nashi')), JS = nani('js-nashi'); const MIRU = nani('miru');
const ZEN = fs.readdirSync(DIR).filter(f => /^[a-z0-9-]+\.html$/.test(f) && !/^google[0-9a-f]+\.html$/.test(f)).map(f => f.slice(0, -5)).sort();
const PAGE = arg('page') ? arg('page').split(',') : JS && !HAYASA && !YOMI ? ZEN : ['index', 'closing-improvement', 'close-faster', 'contact'], GAMEN = arg('gamen') ? arg('gamen').split(',') : JS && !HAYASA && !YOMI ? ['sp'] : ['sp', 'pc'];
const [BAN, KAZU] = (arg('bun') || '1/1').split('/').map(Number), SHIGOTO = PAGE.flatMap(p => GAMEN.map(g => ({ p, g }))).filter((x, i) => i % KAZU === BAN - 1);
const KUWA = nani('kuwashiku'), OKURANAI = ['--host-resolver-rules=MAP script.google.com 127.0.0.1:9, MAP script.googleusercontent.com 127.0.0.1:9'];   // お問い合わせの送信先には、つながらない
const MATSU = 5000;                                                         // 読み終わってから、見つづける時間（ミリ秒）。始めの動きのあとのずれも測る
const SOTO = /^https?:\/\/(?!127\.0\.0\.1)/;                               // よそのサイト（書体など）は読まずに測る

// ── 公開先（GitHub Pages）と同じ返し方：縮めて送る・10分おぼえる・無い住所は 404.html ─────────
const TY = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', woff2: 'font/woff2', ico: 'image/x-icon', xml: 'application/xml', txt: 'text/plain; charset=utf-8', pdf: 'application/pdf', mp4: 'video/mp4' };
const server = http.createServer((q, r) => {
  let f = path.join(DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(DIR)) f = DIR;
  if (aru(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!aru(f) && aru(f + '.html')) f += '.html'; const ok = aru(f); if (!ok) f = path.join(DIR, '404.html');
  const ext = f.split('.').pop(), chijimeru = /^(html|css|m?js|json|svg|xml|txt)$/.test(ext) && /gzip/.test(q.headers['accept-encoding'] || ''), b = fs.readFileSync(f), z = chijimeru ? zlib.gzipSync(b) : b;
  r.writeHead(ok ? 200 : 404, { 'content-type': TY[ext] || 'application/octet-stream', 'cache-control': 'max-age=600', 'content-length': z.length, ...(chijimeru ? { 'content-encoding': 'gzip' } : {}) }); r.end(z);
});
await new Promise(k => server.listen(0, '127.0.0.1', k));
const U = p => `http://127.0.0.1:${server.address().port}/${p === 'index' ? '' : p + '.html'}`;

const KEKKA = {}, MAE = arg('kuraberu') ? JSON.parse(fs.readFileSync(arg('kuraberu'), 'utf8')) : {}, oku = (p, g, o) => { const k = `${p}|${g}`; KEKKA[k] = { ...KEKKA[k], ...o }; };
const yomikomu = async na => { for (const d of [DOUGU, KOKO]) { const f = path.join(d, 'node_modules', na); if (aru(f)) return import(pathToFileURL(f)); } console.error(`${na.split('/')[0]} が見つからない。npm i lighthouse axe-core を入れたフォルダを --dougu= で渡す`); process.exit(1); };

// ── 速さ ──────────────────────────────────────
if (HAYASA && !MIRU) {
  const { default: lighthouse, desktopConfig } = await yomikomu('lighthouse/core/index.js'), { launch } = await yomikomu('chrome-launcher/dist/index.js');
  const chrome = await launch({ chromePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium', chromeFlags: ['--headless=new', '--no-sandbox', '--hide-scrollbars', ...OKURANAI], logLevel: 'silent' });
  try {
    for (const { p, g } of SHIGOTO) {
      const { lhr } = await lighthouse(U(p), { port: chrome.port, output: 'json', logLevel: 'silent', blockedUrlPatterns: ['https://*', 'http://*.com/*'], pauseAfterLoadMs: MATSU }, g === 'pc' ? desktopConfig : undefined);
      const A = lhr.audits, v = k => A[k]?.numericValue ?? null, ten = Object.fromEntries(Object.entries(lhr.categories).map(([k, c]) => [k, c.score === null ? null : Math.round(c.score * 100)]));
      const ochita = Object.entries(lhr.categories).flatMap(([c, x]) => c === 'performance' ? [] : x.auditRefs.filter(a => A[a.id]?.score !== null && A[a.id]?.score < 1 && !['notApplicable', 'manual', 'informative'].includes(A[a.id].scoreDisplayMode)).map(a => `${a.id}（${A[a.id].title.replace(/`/g, '')}）`));
      const basho = k => [...new Set((A[k]?.details?.items || []).flatMap(i => [i, ...(i.value?.items || []), ...(i.items || []), ...(i.subItems?.items || [])]).map(i => [typeof i.description === 'string' ? i.description : '', (i.node || i.relatedNode || i).selector].filter(Boolean).join('：')).filter(Boolean))].slice(0, 3);   // 落ちた所（どの決まりに、どの部品が）
      const lcp = (A['lcp-breakdown-insight']?.details?.items || []).map(i => i.selector || i.node?.selector).find(Boolean) || '';
      oku(p, g, { lcp, basho: Object.fromEntries(ochita.map(s => [s, basho(s.split('（')[0])])), ten, LCP: v('largest-contentful-paint'), mita: A.metrics?.details?.items?.[0]?.observedLargestContentfulPaint ?? null, FCP: v('first-contentful-paint'), CLS: v('cumulative-layout-shift'), TBT: v('total-blocking-time'), omosa: v('total-byte-weight'), kikai: Math.round(lhr.environment?.benchmarkIndex || 0), ochita: [...new Set(ochita)], ...(lhr.runtimeError ? { ayamari: lhr.runtimeError.message } : {}) });
    }
  } finally { await chrome.kill(); }
}

// ── 読みやすさ・JavaScript なし ───────────────────────────
const NARABE = { pc: { viewport: { width: 1280, height: 800 } }, sp: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
if ((YOMI || JS) && !MIRU) {
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), hiraku = async (g, o) => { const cx = await b.newContext({ ...NARABE[g], locale: 'ja-JP', reducedMotion: 'reduce', ...o }); await cx.route(SOTO, r => r.abort()); return cx; };
  if (YOMI) {
    const axe = fs.readFileSync([DOUGU, KOKO].map(d => path.join(d, 'node_modules/axe-core/axe.min.js')).find(aru) || (console.error('axe-core が見つからない。--dougu= で渡す'), process.exit(1)), 'utf8');
    for (const { p, g } of SHIGOTO) {
      const cx = await hiraku(g), q = await cx.newPage(); await q.goto(U(p), { waitUntil: 'load' }); await q.waitForTimeout(900); await q.evaluate(axe);
      const r = await q.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], resultTypes: ['violations'] }).then(x => x.violations.map(v => ({ id: v.id, omosa: v.impact, wcag: v.tags.some(t => /^wcag/.test(t)), kazu: v.nodes.length, rei: v.nodes.slice(0, 3).map(n => n.target.join(' ')) }))));
      oku(p, g, { axe: r }); await cx.close();
    }
  }
  if (JS) {
    // 本文の字を1つずつ見る：画面に出ているか、開閉の中か、消えているか。上から下へ送りながら、その字の場所を押したら本当にその字に当たるか で確かめる
    // （透明・大きさ0・画面の外・clip-path や overflow で切られた・字の色が透明 を、全部見つけるため。重なって上に絵があるだけなら、見えると数える）
    const junbi = () => {
      const main = document.querySelector('main') || document.body, w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), M = window.__moji = { zen: 0, naka: 0, L: [] }, S = document.createElement('style'); S.textContent = '*{pointer-events:auto!important;scroll-behavior:auto!important}'; document.head.append(S);
      for (let n; (n = w.nextNode());) { const s = n.data.replace(/\s+/g, ''), e = n.parentElement; if (!s || e.closest('script,style,noscript,template,svg,[hidden],[aria-hidden="true"],.vh,#askForm,#askDone')) continue; M.zen += s.length; const d = e.closest('details:not([open])'); if (d && !e.closest('summary')) M.naka += s.length; else M.L.push({ n, e, s, ok: 0 }); }
      M.miru = m => {
        let a = 1; for (let x = m.e; x; x = x.parentElement) { const c = getComputedStyle(x); a *= +c.opacity; } const c = getComputedStyle(m.e), iro = c.webkitTextFillColor || c.color; if (a <= .1 || c.visibility !== 'visible') return 0;
        if (/, 0\)$|^transparent$/.test(iro) && !parseFloat(c.webkitTextStrokeWidth)) { let nuri = 0; for (let x = m.e, i = 0; x && i < 4; x = x.parentElement, i++) if (/text/.test(getComputedStyle(x).webkitBackgroundClip || '')) nuri = 1; if (!nuri) return 0; }   // 地の模様を字の形にぬく書き方は、見える
        const R = document.createRange(); R.selectNodeContents(m.n); for (const k of [...R.getClientRects()].slice(0, 6)) { if (k.width < 1 || k.height < 3) continue; const y = (k.top + k.bottom) / 2; if (y < 0 || y >= innerHeight) continue; for (const x of [(k.left + k.right) / 2, k.left + 1, k.right - 1]) if (x >= 0 && x < innerWidth && document.elementsFromPoint(x, y).some(z => z === m.e || m.e.contains(z))) return 1; } return 0;
      }; return document.documentElement.scrollHeight;
    };
    const susumu = () => { for (const m of window.__moji.L) if (!m.ok) m.ok = window.__moji.miru(m); };
    const owari = () => {                                                  // 横に送る表など、中で送れる箱の字は、送ってから見る
      const M = window.__moji; for (const m of M.L) if (!m.ok) { const R = document.createRange(); R.selectNodeContents(m.n); let hako = 0; for (let x = m.e; x; x = x.parentElement) { const c = getComputedStyle(x); if (x !== document.body && x !== document.documentElement && /auto|scroll/.test(c.overflowX + c.overflowY)) { const r = R.getBoundingClientRect(), b = x.getBoundingClientRect(); x.scrollLeft += r.left - b.left - 9; x.scrollTop += r.top - b.top - 9; hako = 1; } } if (hako) { scrollTo(0, scrollY + R.getBoundingClientRect().top - innerHeight / 2); m.ok = M.miru(m); } }
      const o = { zen: M.zen, naka: M.naka, mieru: 0, kieta: [], mieta: [] }; for (const m of M.L) if (m.ok) { o.mieru += m.s.length; o.mieta.push(m.s); } else o.kieta.push(m.s); return o;
    };
    const moji = async (q, g) => { const H = await q.evaluate(junbi), h = NARABE[g].viewport.height; for (let y = 0; y < H; y += Math.round(h * .85)) { await q.evaluate(y => scrollTo(0, y), y); await q.waitForTimeout(35); await q.evaluate(susumu); } return q.evaluate(owari); };
    for (const { p, g } of SHIGOTO) {
      const cx = await hiraku(g, { javaScriptEnabled: false, reducedMotion: 'no-preference' }), q = await cx.newPage(); await q.goto(U(p), { waitUntil: 'load' }); await q.waitForTimeout(250); const r = await moji(q, g); await cx.close();
      if (r.kieta.length) {                                                // JavaScript があっても出ない字（スマホでは出さない目次など）と、同じ字がページのほかの所に見えているものは、数えない
        const cy = await hiraku(g), q2 = await cy.newPage(); await q2.goto(U(p), { waitUntil: 'load' }); await q2.waitForTimeout(400); const M = new Set((await moji(q2, g)).mieta); await cy.close();
        const N = new Set(r.mieta), nozoku = s => !M.has(s) || N.has(s), hoka = r.kieta.filter(nozoku); r.kieta = r.kieta.filter(s => !nozoku(s)); r.zen -= hoka.join('').length;
      }
      oku(p, g, { js: { zen: r.zen, mieru: r.mieru, naka: r.naka, kieta: r.kieta.join('').length, rei: r.kieta.filter(s => s.length > 5).slice(0, 4).map(s => s.slice(0, 30)) } });
    }
  }
  await b.close();
}
server.close();
if (MIRU) { Object.assign(KEKKA, JSON.parse(fs.readFileSync(arg('kiroku'), 'utf8'))); [HAYASA, YOMI, JS] = ['ten', 'axe', 'js'].map(k => Object.values(KEKKA).some(x => x[k])); }

// ── 出す ─────────────────────────────────────
const haba = s => [...String(s)].reduce((n, c) => n + (/[\u1100-\u115f\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6×◎△○・→]/.test(c) ? 2 : 1), 0), sorou = (s, n) => s + ' '.repeat(Math.max(1, n - haba(s)));
// 合格の線：LCP 2.5秒・CLS 0.1（Google の「良好」）。操作の遅れ（INP 200ミリ秒）は実際の人の操作でしか測れないので、代わりに TBT 200ミリ秒
const SEN = { LCP: 2500, CLS: .1, TBT: 200 }, byou = v => v === null || v === undefined ? '－' : (v / 1000).toFixed(1) + '秒'; let dame = 0;
const OKURE = 1500;                                                         // 読む量から計算した LCP より、画面で見た時刻がこれだけ遅ければ、始めの動きが題を待たせている
const OSOI = 800;                                                          // 機械の力がこれより低いときの TBT は、参考（△）。合格・不合格を言わない
const shirushi = (k, a, m, kikai) => { if (a === null || a === undefined) return '－'; const s = SEN[k]; if (k === 'TBT' && kikai < OSOI && a > s) return '△'; if (a > s && !(m > s && a <= m * 1.1)) { dame++; return '×'; } return m !== undefined && m !== null && a < m * .85 && m - a > s * .1 ? '◎' : a > s ? '・' : '○'; };
const L = Object.entries(KEKKA).map(([k, x]) => { const [p, g] = k.split('|'); return { k, p, g, x, m: MAE[k] || {} }; });
console.log(`■ ${path.basename(DIR)}　${L.length}件${arg('bun') ? `（${arg('bun')}）` : ''}　× 合格の線を外れた　◎ くらべた相手より良い　・ 相手も同じように外れている`);
if (HAYASA) {
  console.log([['ページ', 24], ['画面', 6], ['主な絵が出るまで LCP', 24], ['ずれ CLS', 12], ['止まる時間 TBT', 18], ['送る量', 10], ['速さ', 6], ['読み', 6], ['作法', 6], ['検索', 6], ['AI', 5]].map(([s, n]) => sorou(s, n)).join(''));
  for (const { p, g, x, m } of L.filter(l => l.x.ten)) { const T = x.ten, mt = m.ten || {}, t = k => T[k] === undefined || T[k] === null ? '－' : `${T[k]}${mt[k] !== undefined && mt[k] !== null && T[k] < mt[k] - 2 ? '↓' : ''}`; console.log([[p, 24], [g === 'sp' ? 'スマホ' : 'PC', 6], [`${shirushi('LCP', x.LCP, m.LCP)}${byou(x.LCP)}${m.LCP ? `（${byou(m.LCP)}）` : ''}`, 24], [`${shirushi('CLS', x.CLS, m.CLS)}${(x.CLS ?? 0).toFixed(3)}`, 12], [`${shirushi('TBT', x.TBT, m.TBT, x.kikai)}${Math.round(x.TBT ?? 0)}ms${m.TBT !== undefined && m.TBT !== null ? `（${Math.round(m.TBT)}）` : ''}`, 18], [`${Math.round((x.omosa || 0) / 1024)}KB`, 10], [t('performance'), 6], [t('accessibility'), 6], [t('best-practices'), 6], [t('seo'), 6], [t('agentic-browsing'), 5]].map(([s, n]) => sorou(s, n)).join('') + (x.ayamari ? ` 測れなかった：${x.ayamari}` : '')); }
  console.log(`  （）＝くらべた相手。よそのサイトの書体は、読まずに測っている。機械の力 ${[...new Set(L.map(l => l.x.kikai).filter(Boolean))].join('・')}（普通のパソコンは1000〜2000。${OSOI} より低いときの「止まる時間」は、混んでいる分だけ悪く出るので、参考の△）`);
  for (const { p, g, x } of L) if (x.LCP > SEN.LCP && x.lcp) console.log(`  主な絵（いちばん遅く出る大きな部品）${p}・${g === 'sp' ? 'スマホ' : 'PC'}：${x.lcp}`);
  for (const { p, g, x } of L) if (x.mita > SEN.LCP && x.mita - x.LCP > OKURE) { dame++; console.log(`  × いちばん大きな部品が、読み終わってもなかなか出ない（始めの動きが待たせている）${p}・${g === 'sp' ? 'スマホ' : 'PC'}：画面で見た時刻 ${byou(x.mita)}（計算では ${byou(x.LCP)}）${x.lcp ? ' ' + x.lcp : ''}`); }
  const G = {}; for (const { p, g, x, m } of L) for (const s of x.ochita || []) (G[s] = G[s] || []).push(`${p}・${g === 'sp' ? 'スマホ' : 'PC'}${m.ochita ? (m.ochita.includes(s) ? '（相手も同じ）' : '（新しく出た）') : ''}`); for (const [s, f] of Object.entries(G)) console.log(`  ${f.some(z => /新しく/.test(z)) || !arg('kuraberu') ? '△' : '・'} ${s}：${f.slice(0, KUWA ? 99 : 4).join(' ')}${!KUWA && f.length > 4 ? ` ほか${f.length - 4}` : ''}${(b => b ? `　場所：${b}` : '')([...new Set(L.flatMap(l => l.x.basho?.[s] || []))].slice(0, KUWA ? 9 : 2).join(' ／ '))}`);
}
if (YOMI) {
  const G = {}; for (const { p, g, x, m } of L) for (const v of x.axe || []) { const mae = (m.axe || []).find(y => y.id === v.id)?.kazu || 0, o = G[v.id] = G[v.id] || { omosa: v.omosa, wcag: v.wcag, kazu: 0, mae: 0, L: [] }; o.kazu += v.kazu; o.mae += mae; o.L.push(`${p}・${g === 'sp' ? 'スマホ' : 'PC'} ${v.kazu}（${v.rei[0]}）`); }
  const N = Object.entries(G).sort((a, b) => b[1].wcag - a[1].wcag || b[1].kazu - a[1].kazu); console.log(`\n読みやすさ（axe）：${N.length ? '' : '○ 問題は無い'}`); for (const [id, o] of N) { const warui = o.wcag && (!arg('kuraberu') || o.kazu > o.mae); if (warui) dame++; console.log(`  ${warui ? '×' : '△'} ${id}（${o.wcag ? 'WCAG' : 'すすめ'}・${o.omosa}）${o.kazu}か所${arg('kuraberu') ? `（相手 ${o.mae}）` : ''}：${o.L.slice(0, KUWA ? 99 : 3).join(' ／ ')}`); }
}
if (JS) {
  console.log('\nJavaScript なしで、本文が見えるか'); let ok = 0; for (const { p, g, x } of L) { const j = x.js; if (!j) continue; const w = (j.mieru + j.naka) / Math.max(1, j.zen); if (w >= .98) { ok++; continue; } const karui = w >= .95; if (!karui) dame++; console.log(`  ${karui ? '△' : '×'} ${sorou(p, 26)}${g === 'sp' ? 'スマホ' : 'PC'}　見えない字 ${j.kieta}／${j.zen}：${j.rei.map(s => `「${s}」`).join(' ')}`); } console.log(`  ○ ${ok}ページは、98%以上の文が見える（閉じた開閉の中は、押せば開くので数えない）。△ は、2〜5%が見えない。JavaScript の部品の説明だけならよい。本文なら直す`);
}
if (arg('kiroku') && !MIRU) { const f = path.resolve(arg('kiroku')), mae = aru(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; for (const [k, v] of Object.entries(KEKKA)) mae[k] = { ...mae[k], ...v }; fs.writeFileSync(f, JSON.stringify(mae, null, 1)); console.log(`  → ${f} に書きためた（${Object.keys(mae).length}件）`); }
console.log(dame ? `直すところ ${dame}件` : '全部よし'); if (dame) process.exitCode = 2;
process.exit();
