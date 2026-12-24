// 全ページ共通の、頭・メニュー・足。文は正本（H.K）から、色と題は an.json から取る
import { readFileSync } from 'node:fs';
const A = JSON.parse(readFileSync(new URL('./an.json', import.meta.url), 'utf8'));
export const an = A.an;
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
export const atama = (p, H) => {
  const K = H.K.header;
  return `<script src="js/sora.js"></script>
<header class="a">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.label}"${p.name === 'index' ? ' aria-current="page"' : ''}><span class="a-ja">${K.logo.ja}</span> <span class="a-shi">公認会計士・税理士</span></a></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.filter(i => !i.contact).map(i => `<li>${H.link(na(i), i.t, { ima: p.name, class: p.kumi && p.kumi.oya === na(i) ? 'a-koko' : undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu">メニュー</a>
<a class="bo a-soudan" href="contact.html" data-p="contact"${p.name === 'contact' ? ' aria-current="page"' : ''}>${H.K.footer.contact}</a>
</header>`;
};
export const menyu = (p, H) => {
  const gyou = (n, t) => `<li>${H.link(n, t || H.P[n].mijikai, { ima: p.name })}</li>`;
  return `<nav id="menyu" class="n" aria-label="全ページの一覧">
<div class="n-naka">
<div class="n-sagasu"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${H.KUMI.map(k => `<div class="n-kumi"><p id="n-${k.oya}">${k.na}</p><ul aria-labelledby="n-${k.oya}">${k.p.map(x => gyou(x[0], x[2])).join('')}${k.oya === 'contact' ? gyou('index', 'トップページ') : ''}</ul></div>`).join('')}</div>
</div>
</nav>`;
};
export const ashi = (p, H) => {
  const K = H.K.footer;
  // 所在地・登録番号・所属は、事務所についてのページの正本から拾う
  const moto = JSON.stringify(H.P.about), hirou = x => (moto.match(x) || [''])[0], TOUROKU = [hirou(/京都市/), hirou(/公認会計士登録番号 \d+/), hirou(/[^\s"\\／>]+税理士会 所属/)].filter(Boolean);
  return `<footer class="z">
<div class="z-naka">
<div class="z-mei"><p class="z-na"><a href="index.html" data-p="index" aria-label="${K.logo.label}">${K.logo.ja}</a></p><p class="z-basho">${TOUROKU.map(x => `<span class="nb">${x}</span>`).join(' ')}</p></div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(na(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${na(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p>${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${na(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul><p class="z-c">${K.legal.copy}</p></div>
</div>
</footer>`;
};
