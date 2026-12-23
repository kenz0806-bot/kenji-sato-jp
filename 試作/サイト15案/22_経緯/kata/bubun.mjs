// 全ページ共通の、頭・メニュー・足。文は正本（H.K）から取る
import { zu, chiisai, zenzu, watasu, takasaNuno } from './orizu.mjs';
import { ICHIBUN } from './kotoba.mjs';
export const an = {
  no: '22', na: '経緯', dai: ICHIBUN, mie: '白くつやのある12本の糸が画面の上から下まで通り、濃い灰の糸と交わって布になっている。濃い灰の1本が抜けても、布はほどけない。すみれ色の1本は、そこに残る。',
  themeColor: '#FCFDFE', bg: '#FCFDFE', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;600&family=Noto+Serif+JP:wght@200;300;400&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/ito.js', 'js/kihon.js'],
};
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');

export const atama = (p, H) => {
  const K = H.K.header, z = zu(H, p.name), kumi = p.kumi ? p.kumi.na : '';
  return `<script>(function(r){var s=r.style;s.setProperty('--W',r.clientWidth+'px');s.setProperty('--nh',${takasaNuno(z) || (p.shurui === 'nashi' ? 3.4 : 1.5)})})(document.documentElement)</script>
<script type="application/json" id="orizu">${watasu(z)}</script>
<header class="a">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.label}"${p.name === 'index' ? ' aria-current="page"' : ''}><span class="a-en" lang="en">${K.logo.en}</span> <span class="a-ja">${K.logo.ja}</span></a></p>
<p class="a-ima" aria-hidden="true"><span class="a-kumi">${kumi}</span><span class="a-setsu"></span></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.map(i => `<li>${H.link(na(i), i.t, { ima: p.name, class: [p.kumi && p.kumi.oya === na(i) && 'a-koko', i.contact && 'a-soudan'].filter(Boolean).join(' ') || undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu"><span class="a-menu" lang="en" data-toji="${K.menu.open}">${K.menu.t}</span><span class="juu" aria-hidden="true"></span></a>
<span class="a-obi" aria-hidden="true"></span>
</header>`;
};

export const menyu = (p, H) => {
  const gyou = (n, t) => `<li>${H.link(n, `${chiisai(zu(H, n))}<span>${t || H.P[n].mijikai}</span>`, { ima: p.name })}</li>`;
  const retsu = [[0], [1], [2, 3, 4]];
  return `<nav id="menyu" class="n" aria-label="全ページの一覧">
<div class="n-sagasu"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${retsu.map(r => `<div class="n-retsu">${r.map(i => { const k = H.KUMI[i]; return `<p class="n-kumi" id="n-${k.oya}">${k.na}<span lang="en">${k.en}</span></p><ul aria-labelledby="n-${k.oya}">${k.p.map(x => gyou(x[0], x[2])).join('')}${k.oya === 'contact' ? gyou('index', 'トップページ') : ''}</ul>`; }).join('')}</div>`).join('')}</div>
</nav>`;
};

export const ashi = (p, H) => {
  const K = H.K.footer, z = zu(H, p.name);
  // 所在地・登録番号・所属は、事務所についてのページの正本から拾う
  const moto = JSON.stringify(H.P.about), hirou = x => (moto.match(x) || [''])[0], TOUROKU = [hirou(/京都市/), hirou(/公認会計士登録番号 \d+/), hirou(/[^\s"\\／>]+税理士会 所属/)].filter(Boolean).map((x, i, a) => x + (i < a.length - 1 ? '　' : ''));
  return `<footer class="z">
<div class="z-kami">
<div class="z-na"><p><a href="index.html" data-p="index" aria-label="${K.logo.label}">${K.logo.ja}</a></p><p class="z-basho">${TOUROKU.map(x => `<span class="nb">${x}</span>`).join('')}</p>${p.shurui === 'soudan' ? '' : `<p class="z-soudan"><a class="bo" href="contact.html" data-p="contact">${K.contact}</a></p>`}</div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(na(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${na(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p>${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${na(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul><p class="z-c">${K.legal.copy}</p></div>
${z.n ? `<div class="z-zu">${zenzu(z)}</div>` : ''}
</div>
</footer>`;
};
