// 全ページ共通の、頭・メニュー・足。文は正本（H.K）と kotoba.mjs から取る
import { ICHIBUN } from './kotoba.mjs';
export const an = {
  no: '24', na: '火曜の午後', dai: ICHIBUN, mie: 'つや消しの色の角材でできた1週間の予定表から、火曜の午後をふさぐ会議が1年ぶんの長さで抜け、まっ白な午後が残る。',
  themeColor: '#FFFFFF', bg: '#FFFFFF', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&family=Figtree:wght@600&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/taba.js', 'js/kihon.js'],
};
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
export const atama = (p, H) => {
  const K = H.K.header, naka = K.nav.items.filter(i => !i.contact);
  return `<header class="a">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.ja} ホームへ"${p.name === 'index' ? ' aria-current="page"' : ''}><b>${K.logo.ja}</b> <span>公認会計士・税理士　京都</span></a></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${naka.map(i => `<li>${H.link(na(i), i.t, { ima: p.name, class: p.kumi && p.kumi.oya === na(i) ? 'a-koko' : undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu"><span>メニュー</span></a>
<p class="a-soudan">${H.link('contact', 'お問い合わせ', { ima: p.name })}</p>
</header>`;
};
export const menyu = (p, H) => `<nav id="menyu" class="n" aria-label="全ページの一覧"></nav>`;
export const ashi = (p, H) => `<footer class="z"></footer>`;
