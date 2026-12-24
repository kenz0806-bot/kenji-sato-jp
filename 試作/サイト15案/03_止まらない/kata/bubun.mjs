// 案03 頭・メニュー・足。全ページ（トップも）に同じものが入る。文は共通の正本（H.K）と、下の「画面の文」だけ
import { readFileSync } from 'node:fs';
import { ji, ichiji, akaku, kire, JUN, WARIATE } from './ji.mjs';
import { kaki, tsuzuki, uri } from './kotoba.mjs';

export const an = {
  no: '03', na: '止まらない', dai: tsuzuki,      // na は、置き場所の名前（画面には出ない）
  mie: '1ページに漢字が1字。人偏だけが赤く、走ってきて字が立つ。白と黒と、極太の漢字。',
  themeColor: '#ffffff', colorScheme: 'light',
  bg: '#ffffff}</style>\n<link rel="expect" href="#menyu" blocking="render">\n<style>html{background:#ffffff',   // ページが替わるとき、本文を読み終えてから1枚目を描く（main のすぐ後ろのメニューを待つ）
  fonts: ['https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

const NA = '佐藤健司公認会計士事務所';
// 名前の「佐」と「健」の人だけ赤い
const na2 = `<span>${akaku('佐藤健司')}</span><small>公認会計士事務所</small>`;

// 開いた瞬間の決まり：動きを止める設定を先に読み、人が走る距離と時間（席の右端が、画面の何割の所か）を測る
const hajime = `<script>(function(h,d){var t;try{t=JSON.parse(localStorage.getItem('ks03:tomeru'))}catch(e){}if(t)h.setAttribute('data-ugoki','tomeru');addEventListener('pagereveal',function(e){if(e.viewTransition&&h.getAttribute('data-ugoki')==='tomeru')e.viewTransition.skipTransition()});window.__seki=function(){var s=d.querySelector('.ichiji svg');if(!s)return;var b=s.getBoundingClientRect(),k=b.width/1000,m=+s.getAttribute('data-migi'),W=innerWidth;if(!k)return;h.style.setProperty('--seki',((b.left+m*k)/W).toFixed(4));h.style.setProperty('--haba',(m*k/W).toFixed(4));h.style.setProperty('--hashi',Math.round(b.left/k+m))}})(document.documentElement,document)</script>`;

export const atama = (p, H) => kire(H) ?? `${hajime}
<header class="o-ue">
<a class="o-na" href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}>${na2}</a>
<nav class="o-an" aria-label="${H.K.header.nav.label}"><ul>${H.K.header.nav.items.map(i => { const n = i.contact ? 'contact' : i.href.replace('.html', ''), ima = p.name === n ? 'page' : p.kumi && p.kumi.oya === n ? 'true' : null; return `<li><a${H.at({ href: n + '.html', 'data-p': n, class: i.contact ? 'o-toi' : undefined, 'aria-current': ima })}>${i.t}</a></li>`; }).join('')}</ul></nav>
<button class="o-hiraku" type="button" aria-expanded="false" aria-controls="menyu">メニュー</button>
</header>${p.name === 'index' ? '' : `\n${ichiji(p)}\n<script>__seki()</script>`}`;

export const menyu = (p, H) => {
  const dai = n => n === 'index' ? 'トップページ' : H.P[n].mijikai;
  return `<nav class="o-menyu" id="menyu" aria-label="全ページの案内"><div class="o-m-naka">
<div class="o-m-kabe" aria-hidden="true"><ul>${JUN.map((n, i) => `<li style="--n:${i}">${H.link(n, ji(WARIATE[n]), { ima: p.name, at: { tabindex: '-1', 'data-dai': dai(n) } })}</li>`).join('')}</ul><p class="o-m-dai"></p></div>
<form class="o-m-saga" role="search" action="sitemap.html"><label for="saga">探す</label><input id="saga" type="search" autocomplete="off" enterkeyhint="search" placeholder="連結、J-SOX、費用など"></form>
<div class="o-m-kekka" id="kekka" hidden><p role="status"></p><ul></ul></div>
<div class="o-m-ichi"><p class="o-m-top">${H.link('index', 'トップページ', { ima: p.name })}</p>${H.KUMI.map((k, i) => `<div class="o-m-kumi"><p id="mk${i}">${k.na}</p><ul aria-labelledby="mk${i}">${k.p.map(([n]) => `<li>${H.link(n, dai(n), { ima: p.name })}</li>`).join('')}</ul></div>`).join('')}</div>
<p class="o-m-tome"><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></p>
</div></nav>`;
};

// トップに見えている字が、kotoba.mjs の言葉と同じかを確かめる。ちがえば、書き出しのときに知らせる
const awaseru = () => {
  const t = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, ''), moji = x => x.replace(/<[^>]+>|&nbsp;|\s+/g, '');
  const h1 = (/<h1\b[\s\S]*?<\/h1>/.exec(t) || [''])[0], yomi = (/<h1\b[^>]*aria-label="([^"]*)"/.exec(t) || [])[1];
  const nai = [...(moji(h1).includes(kaki + tsuzuki) ? [] : [`h1 が「${kaki}${tsuzuki}」でない（いまは「${moji(h1)}」）`]), ...(yomi === undefined || yomi.includes(kaki + tsuzuki) ? [] : ['h1 の aria-label も同じ文にする']), ...uri.filter(u => !moji(t).includes(moji(u))).map(u => `「${u}」が見えない`)];
  if (nai.length) console.log(`  ！ トップの言葉が kata/kotoba.mjs とちがう：${nai.join('／')}`);
};

// 足の登録番号と守秘の文は、正本から引く（写さない）
const hirou = (x, re) => { if (typeof x === 'string') return (x.replace(/<[^>]+>/g, '').match(re) || [])[0]; if (x && typeof x === 'object') for (const v of Object.values(x)) { const r = hirou(v, re); if (r) return r; } };
export const ashi = (p, H) => {
  if (p.name === 'index') awaseru();
  const S = H.P.about.sections, touroku = hirou(S, /公認会計士登録番号 \d+ ／ [^／]+所属/), mamoru = hirou(H.P.contact, /公認会計士法と税理士法[^。]+負っています。/) || hirou(S, /公認会計士法[^。]+負っています。/);
  if (!touroku || !mamoru) throw new Error('足の文が、正本から見つからない');
  const F = H.K.footer, ima = h => h === p.name + '.html' ? ' aria-current="page"' : '', a1 = i => `<li><a href="${i.href}"${ima(i.href)}>${i.t}</a></li>`;
  return `<footer class="o-ashi" data-tone="kuro">
<div class="o-a-ue">
<div class="o-a-jimu"><p class="o-a-na">${NA}</p><p>${F.legal.by.pre}<a href="${F.legal.by.href}">${F.legal.by.t}</a></p><p>${touroku}</p><p>${mamoru}</p></div>
<nav class="o-a-an" aria-label="足もとの案内">${F.cols.map(c => `<div><p><a href="${c.href}"${ima(c.href)}>${c.t}</a></p><ul>${c.items.map(a1).join('')}</ul></div>`).join('')}</nav>
</div>
<p class="o-a-dai" aria-hidden="true">${[...'佐藤健司'].map(c => ji(c)).join('')}</p>
<div class="o-a-shita"><p>${F.legal.copy}</p><ul aria-label="${F.legal.label}">${F.legal.links.map(a1).join('')}${p.name === 'contact' ? '' : `<li class="o-a-toi"><a href="contact.html">${F.contact}</a></li>`}</ul><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></div>
<p class="o-a-kami">https://www.kenji-sato.jp/${p.name === 'index' ? '' : p.name + '.html'}</p>
<p class="o-a-chu">字の形は、Noto Sans JP（SIL Open Font License）をもとに作成。</p>
</footer>`;
};
