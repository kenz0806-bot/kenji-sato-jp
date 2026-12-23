// 全ページ共通の、頭・メニュー・足と、ページごとの器・机の物。文は正本（H.K）と kotoba.mjs から取る
import fs from 'node:fs';
import { ICHIBUN, SHIKAKU, OKITA, UGOITA } from './kotoba.mjs';
import { utsuwa, chiisai, jisuu, daiji } from './utsuwa.mjs';
export const an = {
  no: '28', na: '何も起きない', dai: ICHIBUN, mie: '闇の中、「何も、」と「起きない。」のあいだに、水の入ったコップが1つ立っている。書類の束や電話など25個の仕事の物が跳ね上がった瞬間で時間が止まり、水面だけがまっすぐなまま。',
  themeColor: '#0E1114', bg: '#EDF2F4', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Geist:wght@300;400&family=LINE+Seed+JP:wght@400;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/utsuwa.js', 'js/kihon.js'],
};
const saki = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
const MONO = (() => { try { return JSON.parse(fs.readFileSync(new URL('../img/mono/mono.json', import.meta.url), 'utf8')); } catch (e) { return {}; } })();   // 机の物の絵：{ページ: [幅, 高さ, 足の高さ]}

export const atama = (p, H) => {
  const K = H.K.header, d = p.name === 'index' ? null : daiji(p), kumi = p.kumi ? p.kumi.oya : '', m = MONO[p.name];
  return `${d ? `<script>(function(s){s.setProperty('--zn',${d.zn});s.setProperty('--zg',${d.gyou.length})})(document.documentElement.style)</script>\n` : ''}<header class="a">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.label}"${p.name === 'index' ? ' aria-current="page"' : ''}><span class="a-ja">${K.logo.ja}</span><span class="a-shi">${SHIKAKU}　京都市</span></a></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.map(i => `<li>${H.link(saki(i), i.t, { ima: p.name, class: [kumi === saki(i) && 'a-koko', i.contact && 'a-soudan'].filter(Boolean).join(' ') || undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu" aria-label="全ページの一覧">全体</a>
</header>
${p.name === 'index' ? '' : utsuwa(p, H)}${m && p.name !== 'contact' ? `<img class="mono" src="img/mono/${p.name}.webp" width="${m[0]}" height="${m[1]}" alt="" style="--ashi:${m[2]}px" decoding="async" fetchpriority="low">` : ''}`;
};

export const menyu = (p, H) => {
  const gyou = (n, t) => { const k = jisuu(H.P[n]); return `<li>${H.link(n, `<span>${t || H.P[n].mijikai}</span>`, { ima: p.name, at: { 'data-k': n === 'index' ? 'koppu' : k.join(',') } })}</li>`; };
  return `<nav id="menyu" class="n" aria-label="全ページの一覧">
<div class="n-ue"><div class="n-sagasu"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${H.KUMI.map(k => `<div class="n-retsu n-${k.oya}"><p class="n-kumi" id="n-${k.oya}">${k.na}</p><ul aria-labelledby="n-${k.oya}">${k.oya === 'contact' ? gyou('index', 'トップページ') : ''}${k.p.map(x => gyou(x[0], x[2])).join('')}</ul></div>`).join('')}</div></div>
<div class="n-tana" aria-hidden="true"></div>
</nav>`;
};

export const ashi = (p, H) => {
  const K = H.K.footer, moto = JSON.stringify(H.P.about), hirou = x => (moto.match(x) || [''])[0];      // 所在地・登録番号・所属は、事務所についてのページの正本から拾う
  const T = [hirou(/京都市/), hirou(/公認会計士登録番号 \d+/), hirou(/[^\s"\\／>]+税理士会 所属/)].filter(Boolean);
  return `<footer class="z">
<div class="z-naka">
<div class="z-na"><p class="z-dai"><a href="index.html" data-p="index" aria-label="${K.logo.label}">${K.logo.ja}</a></p><p class="z-basho">${T.map(x => `<span class="nb">${x}</span>`).join('　')}</p>${p.shurui === 'soudan' ? '' : `<p class="z-soudan"><a class="bo" href="contact.html" data-p="contact">${K.contact}</a></p>`}</div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(saki(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${saki(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p class="z-kazu" data-kazu><span>${OKITA} <b data-okita>0</b></span> <span>${UGOITA} <b>0</b></span></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${saki(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul><p class="z-c">${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a>　${K.legal.copy}</p></div>
</div>
</footer>`;
};
