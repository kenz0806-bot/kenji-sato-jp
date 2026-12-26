// 頭・枠（トンボと柱とノンブル）・総目次・足。全部のページに同じ形で入る（共通/kakidashi.mjs が呼ぶ）
import { readFileSync, writeFileSync } from 'node:fs';
import { toiHako } from './toi.mjs';
import { kaki, tsuzuki, uri } from './kotoba.mjs';

export const an = {
  no: '16', na: '筋', dai: tsuzuki.join(''),
  mie: '上の隅に線の入った白い校正紙の上に、大きな明朝の活字の文と、青鉛筆の線と問いが入っている。色は紙の白・墨・青の3つだけ。',
  themeColor: '#fcfcfa', bg: '#fcfcfa}</style>\n<link rel="expect" href="#main" blocking="render">\n<style>html{background:#fcfcfa', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;700&family=Zen+Kaku+Gothic+New:wght@300;400&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/enpitsu.js', 'js/kihon.js'],
};

// トップの題と、最後の場面の言葉を、kotoba.mjs から入れる
const ireru = () => {
  const f = new URL('../index.html', import.meta.url), t = readFileSync(f, 'utf8'), nb = x => `<span class="nb">${x}</span>`, moji = x => x.replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>|\s+/g, '');
  const ku = x => x.replace(/[、。]/g, '<span class="ku">$&</span>');
  const u = t.replace(/(<span class="dai-o">)[\s\S]*?(<\/span><\/h1>)/, (m, a, z) => a + nb(ku(kaki)) + nb(tsuzuki.map(x => nb(ku(x))).join('')) + z).replace(/(<label for="q">)[^<]*/, (m, a) => a + kaki);
  if (u !== t) writeFileSync(f, u); const nai = uri.filter(x => !moji(u).includes(moji(x))); if (nai.length) console.log(`  ！ トップに見えていない文（kata/kotoba.mjs）：${nai.join('／')}`);
};
ireru();

const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
const oya = p => p.kumi ? p.kumi.oya : '';

// ノンブル。トップが1、あとは総目次の並びのとおり。404 には無い
export const nonburu = (n, H) => n === 'index' ? 1 : H.P[n] && H.P[n].jun >= 0 ? H.P[n].jun + 2 : 0;
// 紙の上での場所。9枚の紙の、何枚目の、どちら側か
export const men = n => { const s = n <= 18 ? n : 37 - n; return { mai: Math.ceil(s / 2), migi: n % 2 === 1, omote: (n % 2 === 1) === (n <= 18) }; };
const menzu = n => { if (!n) return ''; const m = men(n); let s = ''; for (let i = 1; i <= 9; i++) for (let k = 0; k < 2; k++) { const ima = i === m.mai && (k === 1) === m.migi; s += `<rect x="${k * 8 + .5}" y="${(i - 1) * 4 + .5}" width="7" height="3"${ima ? ` class="${m.omote ? 'omote' : 'ura'}"` : ''}/>`; } return `<svg class="mentsuke" viewBox="0 0 16 36" width="16" height="36" aria-hidden="true">${s}</svg>`; };

// 四隅の線。仕上がりの角から、塗り足し（升の半分）だけ離した2本
const kado = c => `<svg class="tonbo t-${c}" viewBox="0 0 54 54" aria-hidden="true"><path d="M18 54H45V18M54 18V45H18"/></svg>`;
export const waku = (p, H) => {
  const n = nonburu(p.name, H);
  return `<div class="waku" aria-hidden="true">
${['ha', 'hm', 'ka', 'km'].map(kado).join('')}<i class="naka-h"></i><i class="naka-m"></i>
${n ? `<i class="sehyou" style="--n:${n}"></i>` : ''}<span class="yomi-sen"></span>
<p class="nonburu">${n || ''}${menzu(n)}</p>
</div>`;
};

export function atama(p, H) {
  const o = oya(p), top = p.name === 'index';
  return `<header class="ten" id="ten" data-n="${nonburu(p.name, H)}">
<a class="ten-na" href="index.html" data-p="index"${top ? ' aria-current="page"' : ''}><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></a>
<p class="ten-hashira"${top ? ' hidden' : ''} aria-hidden="true"><span>${H.esc(p.mijikai)}</span></p>
<nav class="ten-nav" aria-label="おもなページ"><ul>
${NAV.map(([n, t]) => `<li>${H.link(n, `<span>${t}</span>`, { at: { 'aria-current': n === p.name ? 'page' : n === o ? 'true' : undefined } })}</li>`).join('\n')}
</ul></nav>
<a class="ten-soudan" href="contact.html#form"${p.name === 'contact' ? ' aria-current="page"' : ''}><span>お問い合わせ</span></a>
<a class="ten-menyu" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span class="tm-a">メニュー</span><span class="tm-b">閉じる</span></a>
</header>
<script>addEventListener('pagereveal',function(e){var v=e.viewTransition,n;try{n=+sessionStorage.getItem('ks16-n')}catch(x){}if(v&&v.types&&n>${nonburu(p.name, H) || 99})v.types.add('modoru')})</script>
${waku(p, H)}
${toiHako(p, H)}`;
}

// 総目次。題・点線・ノンブル
export function menyu(p, H) {
  const gyo = ([n, , t], i, L) => `<li>${H.link(n, `<span class="mo-dai">${H.esc(t)}</span><i class="mo-ten"></i><span class="mo-no" aria-hidden="true">${nonburu(n, H)}</span>`, { ima: p.name, class: 'mo-gyo' })}</li>`;
  return `<nav class="menyu" id="menyu" aria-label="すべてのページ" tabindex="-1">
<div class="me-kami">
<form class="me-sagasu" role="search" action="sitemap.html"><label for="me-q">このサイトの中を探す</label><input id="me-q" type="search" autocomplete="off" enterkeyhint="search"><p class="me-kazu" role="status" aria-live="polite"></p></form>
<ol class="me-kekka"></ol>
<div class="me-mokuji">
${H.KUMI.map(k => `<section class="me-kumi k-${k.oya}"><h2 class="me-na">${k.na}</h2><ol>${k.p.map(gyo).join('\n')}</ol></section>`).join('\n')}
</div>
</div>
</nav>`;
}

// 奥付
export function ashi(p, H) {
  const f = H.K.footer;
  return `<footer class="oku" id="ashi">
<div class="oku-kami">
<p class="oku-na"><a href="index.html" data-p="index">佐藤健司公認会計士事務所</a></p>
<div class="oku-kaki">
<p><span class="nb">京都市</span>　<span class="nb">公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
<p>公認会計士法と税理士法による守秘義務を負っています。</p>
</div>
<nav class="oku-nav" aria-label="ページの案内">
${f.cols.map(c => `<div><p class="oku-oya"><a href="${c.href}">${c.t}</a></p><ul>${c.items.map(i => `<li><a href="${i.href}">${i.t}</a></li>`).join('')}</ul></div>`).join('\n')}
</nav>
<ul class="oku-sue"><li><a href="sitemap.html">サイトマップ</a></li><li><a href="about.html#terms">お取引にあたって</a></li><li><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul>
</div>
</footer>`;
}
