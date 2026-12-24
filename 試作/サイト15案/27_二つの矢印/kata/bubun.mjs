// 頭・メニュー・足。全部のページに同じ決まりで入る（共通/kakidashi.mjs が呼ぶ）
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from './kotoba.mjs';
import { PAGE, chiisai } from './katachi.mjs';

export const an = {
  no: '27', na: '二つの矢印', dai: T.tsuduki,
  mie: '緑と黒の2つの矢印が文の同じ1点で合い、広がって画面を2つに割る。縁の線どおりに、題の色が切り替わる。',
  themeColor: '#ffffff', colorScheme: 'light',
  bg: '#fff}</style>\n<link rel="preload" href="moji/midashi.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="expect" href="#menyu" blocking="render">\n<style>html{background:#fff',
  fonts: ['https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@400;700&family=Schibsted+Grotesk:wght@700&display=swap'],
  css: ['css/kihon.css', 'css/ya.css'], js: ['js/kyotsu.js', 'js/ya.js', 'js/awase.js', 'js/kihon.js'],
};

// トップの <!--k:名前-->…<!--/k--> の中へ、kotoba.mjs の言葉を入れる
const nb = a => a.map(x => `<span class="nb">${x}</span>`).join('');
const KOTOBA = { kopi: ['kp1', 'kp2', 'kp3', 'kp4'].map((c, i) => `<span class="kp ${c}">${T.kopi[i]}</span>`).join(''), hitorigoto: T.uri.hitorigoto, soba: T.uri.soba, kotowari: T.annai.kotowari, hanare: T.annai.hanare, zenbun: T.zenbun, naze: nb(T.uri.naze[0]), nazeso: T.uri.naze[1], hajimaru: nb(T.uri.hajimaru[0]), hajimaruso: T.uri.hajimaru[1], botan: T.uri.hajimaru[2], yoin: T.uri.yoin, kimeru: T.awase.kimeru };
T.uri.gyoumu.forEach((g, i) => { KOTOBA['g' + (i + 1)] = g[2].join(''); KOTOBA['o' + (i + 1)] = g[2].join('<br>'); KOTOBA['s' + (i + 1)] = g[3]; });
try { const f = new URL('../index.html', import.meta.url), t = readFileSync(f, 'utf8'), u = t.replace(/<!--k:(\w+)-->[\s\S]*?<!--\/k-->/g, (m, k) => KOTOBA[k] === undefined ? m : `<!--k:${k}-->${KOTOBA[k]}<!--/k-->`); if (u !== t) writeFileSync(f, u); } catch (e) { /* index.html がまだ無いとき */ }

const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
// 事務所の印。先端の合った2つの矢印
export const SHIRUSHI = '<svg class="shirushi" viewBox="-12 0 24 19.1" aria-hidden="true" focusable="false"><path class="s-m" d="M0 0L0 17L-3.9 13.3L-6.3 19.1L-9 18L-6.6 12.2L-12 12Z"/><path class="s-k" d="M0 0L0 17L3.9 13.3L6.3 19.1L9 18L6.6 12.2L12 12Z"/></svg>';

// そのページの形を、小さく。一覧・メニュー・次のページに使う
export const ko = (n, cls = 'ko') => n === '404' || !PAGE[n] || PAGE[n][0] === 'none' ? '' : chiisai(PAGE[n][0], cls);

export function atama(p, H) {
  const o = p.kumi ? p.kumi.oya : '', top = p.name === 'index';
  const saisho = `<script>(function(r){try{var n=performance.getEntriesByType('navigation')[0],k=n?n.type:'';if(location.hash||k==='back_forward'||(k!=='reload'&&document.referrer.indexOf(location.origin)===0)||matchMedia('(prefers-reduced-motion:reduce)').matches||localStorage.getItem('ks27:tomeru')==='true')r.setAttribute('data-men','')}catch(e){r.setAttribute('data-men','')}})(document.documentElement)</script>\n`;
  return `${top ? saisho : ''}<header class="ten" id="ten">
<a class="ten-na" href="index.html" data-p="index"${top ? ' aria-current="page"' : ''}>${SHIRUSHI}<span class="ten-moji"><span class="ten-ya">${T.jimusho}</span><span class="ten-kata">${T.kata}</span></span></a>
<nav class="ten-nav" aria-label="おもなページ"><ul>
${NAV.map(([n, t]) => `<li>${H.link(n, `<span>${t}</span>`, { at: { 'aria-current': n === p.name ? 'page' : n === o ? 'true' : undefined } })}</li>`).join('\n')}
</ul></nav>
<a class="ten-menyu" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span class="tm-sen" aria-hidden="true"><i></i><i></i></span><span class="tm-a">メニュー</span><span class="tm-b">閉じる</span></a>
<a class="tobira" href="contact.html#form" data-p="contact"${p.name === 'contact' ? ' aria-current="page"' : ''}><span><span class="nb">お問い</span><span class="nb">合わせ</span></span></a>
</header>${top ? '\n<div class="men" id="men" aria-hidden="true"></div>' : ''}`;
}

export function menyu(p, H) {
  return `<div class="menyu" id="menyu" tabindex="-1">
<div class="me-m">
<p class="me-na"><a href="index.html" data-p="index">${T.jimusho}</a></p>
<form class="me-sagasu" role="search" action="sitemap.html"><label for="me-q">このサイトの中を探す</label><input id="me-q" name="q" type="search" autocomplete="off" enterkeyhint="search"><p class="me-kazu" role="status" aria-live="polite"></p></form>
<ol class="me-kekka"></ol>
<p class="me-soudan"><a href="contact.html#form" data-p="contact">お問い合わせ</a></p>
</div>
<nav class="me-k" aria-label="すべてのページ">
${H.KUMI.map(k => `<section class="me-kumi"><h2 class="me-dai">${k.na}</h2><ul>
${k.p.map(([n, , t]) => `<li>${H.link(n, `${ko(n, 'me-ko')}<span>${H.esc(t)}</span>`, { ima: p.name })}</li>`).join('\n')}
</ul></section>`).join('\n')}
</nav>
</div>`;
}

export function ashi(p, H) {
  const f = H.K.footer;
  return `<footer class="ashi" id="ashi">
<div class="as-m">
<p class="as-na"><a href="index.html" data-p="index"><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></a></p>
<p class="as-kaki"><span class="nb">京都市</span>　<span class="nb">公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
<p class="as-kaki">公認会計士法と税理士法による守秘義務を負っています。</p>
<p class="as-annai">${T.annai.kotowari}</p>
<p class="as-kirikae"><button type="button" data-hanare>${T.annai.hanare}</button><button type="button" data-ks-tomeru>動きを止める</button></p>
</div>
<div class="as-k">
${p.name === 'index' ? `<p class="as-yoin">${T.uri.yoin}</p>\n` : ''}<div class="as-retsu">
${f.cols.map(c => `<nav class="as-kumi" aria-label="${H.esc(c.t)}の主なページ"><p class="as-dai"><a href="${c.href}">${c.t}</a></p><ul>${c.items.map(i => `<li><a href="${i.href}">${i.t}</a></li>`).join('')}</ul></nav>`).join('\n')}
</div>
<p class="as-kimari">${f.legal.links.map(l => `<a href="${l.href}">${l.t}</a>`).join('')}</p>
<p class="as-kopi">${f.legal.copy}</p>
</div>
</footer>`;
}
