// 頭・メニュー・足と、下層の頭に立つ「目」。全部のページに同じ決まりで入る（共通/kakidashi.mjs が呼ぶ）
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from './kotoba.mjs';
import { katachi, me, svg, sen, kokuinHtml, wari } from './me.mjs';

export const an = {
  no: '34', na: '監査の目', dai: T.tsuzuki, mie: T.mie, themeColor: '#0B0B0C', colorScheme: 'light',
  bg: '#0B0B0C}</style>\n<link rel="preload" href="moji/kopi.woff2" as="font" type="font/woff2" crossorigin>\n<style>html{background:#0B0B0C',
  fonts: ['https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500;600&family=M+PLUS+2:wght@400;500&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/me.js', 'js/kihon.js'],
};

// トップの <!--k:名前-->…<!--/k--> の中へ、言葉と「目」を入れる
const san = Object.fromEntries(Object.entries(T.sankumi).map(([k, v]) => [k, v.map(s => T.gyou(s))]));
const KOTOBA = {
  mae: T.gyou(T.uri.mae), soba: T.uri.soba, iriguchi: T.uri.iriguchi, kotowari: T.uri.kotowari, chu1: T.gyou(T.chu[0]), sasoi: T.uri.sasoi, zenbun: T.zenbun, yoin: T.gyou(T.uri.yoin),
  kakidashi: T.gyou('佐藤健司｜がいれば、'), naze1: T.gyou(T.uri.naze[0]), naze2: T.uri.naze[1], naze3: T.gyou(T.uri.naze[2]), hajimaru1: T.gyou(T.uri.hajimaru[0]), hajimaru2: T.uri.hajimaru[1],
  ...Object.fromEntries(T.uri.gyoumu.flatMap(([n, na, h, s], i) => [['g' + (i + 1), T.gyou(h)], ['s' + (i + 1), s]])),
  me: svg({ atsumi: 16.6 }, { h: 536, dx: -193, dy: 94, D: 1400 }) + kokuinHtml().replace('class="me-ita"', 'class="me-ita me-ita0"'),
  mado: T.mado.map((t, i) => `<div class="hm hm${i + 1}"><dt>${t}</dt><dd>${Object.keys(san).map((k, j) => `<span class="hm-b" data-g="${k}"${j ? ' hidden' : ''}>${san[k][i]}</span>`).join('')}</dd></div>`).join(''),
};
try { const f = new URL('../index.html', import.meta.url), t = readFileSync(f, 'utf8'), u = t.replace(/<!--k:(\w+)-->[\s\S]*?<!--\/k-->/g, (m, k) => KOTOBA[k] === undefined ? m : `<!--k:${k}-->${KOTOBA[k]}<!--/k-->`); if (u !== t) writeFileSync(f, u); } catch (e) { /* index.html がまだ無いとき */ }

const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
// 見る位置は、種類で変える。業務＝黒い舞台を右から20度／記事＝白い面に墨の線／見本＝寝かせて上から／人＝白い面に正面／監査役＝離れて立つ
const MIRU = {
  'gyoumu-ichiran': { kaku: -20, h: 420, dx: 420 }, gyoumu: { kaku: -20, h: 420, dx: 420 }, kansayaku: { kaku: 0, h: 300, dx: 500 }, soudan: { kaku: 0, h: 420, dx: 420 }, nashi: { kaku: 0, h: 420, dx: 420 },
  'note-ichiran': { iro: 'sumi', kaku: 90, h: 380, dx: 460 }, note: { iro: 'sumi', kaku: 90, h: 380, dx: 460 }, shirase: { iro: 'sumi', kaku: 90, h: 380, dx: 460 },
  mihon: { iro: 'sumi', kaku: -24, neru: -52, h: 420, dx: 400 }, jimusho: { iro: 'sumi', kaku: 0, h: 380, dx: 440 }, hito: { iro: 'sumi', kaku: 0, h: 380, dx: 440 },
};
export const miru = p => MIRU[p.shurui];

export function atama(p, H) {
  const o = p.kumi ? p.kumi.oya : '', top = p.name === 'index', m = MIRU[p.shurui];
  return `<header class="ten" id="ten"><div class="haba">
<a class="ten-na" href="index.html" data-p="index"${top ? ' aria-current="page"' : ''}><span class="ten-ya">${T.jimusho}</span><span class="ten-kata">${T.shikaku}　${T.tochi}</span></a>
<nav class="ten-nav" aria-label="おもなページ"><ul>
${NAV.map(([n, t]) => `<li>${H.link(n, t, { at: { 'aria-current': n === p.name ? 'page' : n === o ? 'true' : undefined } })}</li>`).join('\n')}
</ul></nav>
<a class="ten-menyu" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span class="tm-pc">探す</span><span class="tm-sp">メニュー</span><span class="tm-to">閉じる</span></a>
<a class="ita" href="contact.html#form" data-p="contact"${p.name === 'contact' ? ' aria-current="page"' : ''}>お問い合わせ</a>
</div></header>
${m ? `<div class="me-ba" aria-hidden="true"><div class="haba">${me(p, m)}</div></div>` : ''}`;
}

export function menyu(p, H) {
  return `<div class="menyu" id="menyu" tabindex="-1"><div class="haba me-n">
<div class="mn-sagasu">
<form role="search" action="sitemap.html"><label for="mn-q">このサイトの中を探す</label><input id="mn-q" name="q" type="search" autocomplete="off" enterkeyhint="search"><p class="mn-kazu" role="status" aria-live="polite"></p></form>
<ol class="mn-kekka"></ol>
<p class="mn-soudan"><a href="contact.html#form" data-p="contact">お問い合わせ</a><span>初回 30〜60分・オンライン</span></p>
</div>
<nav class="mn-k" aria-label="すべてのページ">
${H.KUMI.map(k => `<section class="mn-kumi"><h2 class="mn-dai">${k.na}</h2><ul>
${k.p.map(([n, , t]) => `<li>${H.link(n, `${n === '404' ? '' : sen(H.P[n])}<span>${H.esc(t)}</span>`, { ima: p.name })}</li>`).join('\n')}
</ul></section>`).join('\n')}
</nav>
</div></div>`;
}

export function ashi(p, H) {
  const f = H.K.footer, zen = H.KUMI.flatMap(k => k.p.map(x => x[0])).filter((n, i, a) => H.P[n] && n !== '404' && a.indexOf(n) === i), all = ['index', ...zen.filter(n => n !== 'index')];
  return `<footer class="ashi" id="ashi"><div class="haba">
<p class="as-shima" aria-hidden="true">${all.map(n => `<i${n === p.name ? ' class="ima"' : ''} data-s="${n}" style="--at:${katachi(H.P[n]).atsumi}"></i>`).join('')}</p>
<div class="as-1">
<div class="as-h">
<p class="as-na"><a href="index.html" data-p="index"><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></a></p>
<p class="as-kaki"><span class="nb">京都市</span>　<span class="nb">公認会計士登録番号 <b class="as-ban">40449</b></span>　<span class="nb">近畿税理士会 所属</span></p>
<p class="as-kaki">公認会計士法と税理士法による守秘義務を負っています。</p>
<p class="as-tome"><button type="button" data-ks-tomeru>動きを止める</button></p>
</div>
<div class="as-retsu">
${f.cols.map(c => `<nav class="as-kumi" aria-label="${H.esc(c.t)}の主なページ"><p class="as-dai"><a href="${c.href}">${c.t}</a></p><ul>${c.items.map(i => `<li><a href="${i.href}">${i.t}</a></li>`).join('')}</ul></nav>`).join('\n')}
</div>
</div>
<div class="as-2"><p class="as-kimari">${f.legal.links.map(l => `<a href="${l.href}">${l.t}</a>`).join('')}</p><p class="as-copy">${f.legal.copy}</p><p class="as-ue"><a href="#top">Page Top</a></p></div>
</div></footer>`;
}
