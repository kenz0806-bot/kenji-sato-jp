// 全ページ共通の、頭・メニュー・足。文は正本（H.K）から取る
import fs from 'node:fs';
import { men, obi, iroCss } from './men.mjs';
import * as KO from './kotoba.mjs';
export const an = {
  no: '14', na: '助かる', dai: KO.kaki + KO.tsuzuki, mie: '何もない真っ白な画面に、低い灯りが倒れ、色を使わない大きな字が、影だけで立って見える。触れると、灯りがついてくる。',
  themeColor: '#EEF1F5', bg: '#EEF1F5', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@500;700&family=Murecho:wght@400;500;600;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kami.js', 'js/kihon.js'],
};
/* 下層の担当が、頭の帯に自分の絵を足す口：gyoumu.mjs・yomu.mjs から  export const e = { 'aup': (p, H) => '<svg …>…</svg>' }  と出すと、帯の中に入る */
const E = {}; for (const f of ['gyoumu.mjs', 'yomu.mjs']) try { Object.assign(E, (await import(new URL(f, import.meta.url).href + '?e=' + Date.now())).e || {}); } catch (x) { if (x.code !== 'ERR_MODULE_NOT_FOUND') throw x; }
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
const hirou = (H, x) => (JSON.stringify(H.P.about).match(x) || [''])[0];
let utsushita = false;
const irodoru = H => {                                                                                            // 行き先ごとの色を、css/kihon.css の目印のあいだへ
  if (utsushita) return; utsushita = true; const f = new URL('../css/kihon.css', import.meta.url), t = fs.readFileSync(f, 'utf8'), s = t.replace(/(\/\*iro\*\/)[\s\S]*?(\/\*\/iro\*\/)/, (m, a, b) => `${a}\n${iroCss(H.P)}\n${b}`); if (s !== t) fs.writeFileSync(f, s);
};

export const atama = (p, H) => {
  irodoru(H); const K = H.K.header, top = p.name === 'index', ima = n => p.kumi && p.kumi.oya === n && p.name !== n ? 'a-koko' : undefined;
  return `<header class="a" data-ima="${top ? '' : H.attr(p.mijikai)}">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.label}"${top ? ' aria-current="page"' : ''}>${K.logo.ja}</a></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.filter(i => !i.contact).map(i => `<li>${H.link(na(i), i.t, { ima: p.name, class: ima(na(i)) })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span data-hiraku="メニュー" data-toji="閉じる">メニュー</span></a>
<p class="a-tobira">${H.link('contact', K.nav.items.find(i => i.contact).t, { ima: p.name, class: 'tobira' })}</p>
<i class="a-yomi" aria-hidden="true"></i>
</header>
${top ? '' : obi(p, { e: E[p.name] ? E[p.name](p, H, men(p)) : '', soe: KO.soe[p.name] })}`;
};

export const menyu = (p, H) => {
  const gyou = (n, t) => `<li>${H.link(n, `<span>${t || H.P[n].mijikai}</span>`, { ima: p.name })}</li>`;
  return `<nav id="menyu" class="n" aria-label="全ページの一覧"><div class="n-naka">
<div class="n-sagasu" role="search"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${[[0], [1], [2, 3, 4]].map(r => `<div class="n-retsu">${r.map(i => { const k = H.KUMI[i]; return `<p class="n-kumi" id="n-${k.oya}">${k.na}</p><ul aria-labelledby="n-${k.oya}">${i === 0 ? gyou('index', 'トップページ') : ''}${k.p.map(x => gyou(x[0], x[2])).join('')}</ul>`; }).join('')}</div>`).join('')}</div>
</div></nav>`;
};

export const ashi = (p, H) => {
  const K = H.K.footer, T = [hirou(H, /京都市/), hirou(H, /公認会計士登録番号 \d+/), hirou(H, /[^\s"\\／>]+税理士会 所属/)].filter(Boolean), taba = ['index', ...H.KUMI.flatMap(k => k.p.map(x => x[0])), '404'].filter((n, i, a) => H.P[n] && a.indexOf(n) === i);
  return `<footer class="z">
<div class="z-taba" aria-hidden="true">${taba.map(n => `<i data-p="${n}"${n === p.name ? ' class="ima"' : ''}></i>`).join('')}</div>
<div class="z-naka">
<div class="z-na"><p class="z-ja"><a href="index.html" data-p="index" aria-label="${K.logo.label}">${K.logo.ja}</a></p><p class="z-basho">${T.map(x => `<span class="nb">${x}</span>`).join('　')}</p>${p.shurui === 'soudan' || p.name === 'index' ? '' : `<p class="z-soudan"><a href="contact.html" data-p="contact">${K.contact}</a></p>`}</div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(na(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${na(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p>${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${na(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li><li><a class="z-ue" href="#top">ページの上へ</a></li></ul><p class="z-c">${K.legal.copy}</p></div>
</div>
</footer>`;
};
