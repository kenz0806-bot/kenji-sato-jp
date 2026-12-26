// 全ページに共通の、頭・メニュー・足。見た目は css/kihon.css、動きは js/kihon.js
import { KAKI, TSUZUKI } from './kotoba.mjs';
export const an = {
  no: '09', na: '眠れる', dai: KAKI + TSUZUKI,
  mie: 'トップは、夜のビルに窓の明かりで書いた題。ほかのページは、灯った窓の中に題があり、送ると明るい部屋に入って本文を読み、読み終わると明かりが落ちて、次の窓が点く。',
  themeColor: '#0a1427', bg: '#0a1427', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@400;500&family=Zen+Old+Mincho:wght@400;600&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

const YAGO = '佐藤健司公認会計士事務所';
const NUSHI = ['services', 'about', 'journal', 'auditor'];          // 頭に並べる4つ
const OMO = new Set(['closing-improvement', 'jsox-ipo', 'ipo-preparation']);   // 主役の3つ
const kumiNa = (H, n) => H.KUMI.find(k => k.oya === n).na;

// 頭：左に屋号と、いまいる場所の名。右に主な行き先・探す・お問い合わせ・メニュー
export const atama = (p, H) => {
  const k = p.kumi, oya = k && k.oya === p.name;
  const koko = p.name === 'index' ? '<span>京都　公認会計士・税理士</span>'
    : !k || oya ? `<span aria-current="page">${k ? k.na : p.mijikai}</span>`
    : `<span>${k.na}</span><span aria-current="page">${p.mijikai}</span>`;
  return `<header class="ue" id="hisashi">
  <div class="ue-hidari">
    <a class="ue-yago" href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}>${YAGO}</a>
    <p class="ue-koko">${koko}</p>
  </div>
  <nav class="ue-nav" aria-label="主な行き先">${NUSHI.map(n => `<a href="${n}.html" data-p="${n}"${p.name === n ? ' aria-current="page"' : k && k.oya === n ? ' aria-current="true"' : ''}>${kumiNa(H, n)}</a>`).join('')}</nav>
  <a class="ue-soudan" href="contact.html"${p.name === 'contact' ? ' aria-current="page"' : ''}><span>お問い合わせ</span></a>
  <a class="ue-menyu" href="#menyu"><span class="ue-mado" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ue-menyu-m">メニュー</span></a>
</header>`;
};

// メニュー：左にビル1棟（窓1つが1ページ）、右に題の一覧と、探す欄。
// JavaScript が動かないときは、一覧がそのまま足の上に並ぶ
export const menyu = (p, H) => {
  const r = H.tane('biru');
  // data-k：節の数・字数・質問の数・表と図の数。部屋の中のもの（ファイルの冊数、紙の高さ…）は、この数から描く
  const k = n => { const q = H.P[n]; return q && q.kazu ? ` data-k="${[q.kazu.setsu, q.jisuu, q.kazu.toi, (q.kazu.hyou || 0) + (q.kazu.zu || 0)].map(v => +v || 0).join()}"` : ''; };
  const mado = (n, s = '') => `<i class="mn-mado${OMO.has(n) ? ' mn-omo' : ''}${s}" data-mado-p="${n}"${k(n)}${n === p.name ? ' data-koko' : ''} style="--k:${(r() * 100).toFixed(0)}%;--t:${(18 + r() * 26).toFixed(0)}%;--h:${(24 + r() * 52).toFixed(0)}%"></i>`;
  const kai = H.KUMI.map((k, i) => `<div class="mn-kai" data-kai="${5 - i}">${k.p.map(x => mado(x[0])).join('')}${i === 4 ? mado('index') + mado('404', ' mn-kara') : ''}</div>`).join('');
  const saki = (n, t) => `<li${OMO.has(n) ? ' class="mn-omona"' : ''}>${H.link(n, t, { ima: p.name })}</li>`;
  return `<nav class="mn" id="menyu" aria-label="全部のページ">
  <div class="mn-naka">
    <div class="mn-biru" aria-hidden="true"><div class="mn-tou">${kai}</div><p class="mn-fuda"></p></div>
    <div class="mn-moji">
      <form class="mn-sagasu" role="search" action="sitemap.html"><label for="sagasu">探す</label><input id="sagasu" name="q" type="search" autocomplete="off" enterkeyhint="search" aria-describedby="mn-tsugeru"></form>
      <p class="vh" id="mn-tsugeru" role="status"></p>
      <ul class="mn-kekka" id="mn-kekka" hidden></ul>
      <div class="mn-ichiran">
${H.KUMI.map(k => `        <section class="mn-kumi mn-${k.oya}" data-kumi="${k.oya}"><h2 class="mn-h">${k.na}</h2><ul>${k.p.map(x => saki(x[0], H.nb(x[2], { nagasa: 14 }))).join('')}${k.oya === 'contact' ? saki('index', 'トップページ') : ''}</ul></section>`).join('\n')}
      </div>
    </div>
  </div>
</nav>`;
};

// 足：窓の並び、事務所の名前と登録、主な行き先、動きを止めるスイッチ
export const ashi = (p, H) => {
  const f = H.K.footer, l = f.legal;
  return `<footer class="ashi">
  <div class="as-mado" data-narabi="ima" aria-hidden="true"></div>
  <div class="as-naka">
    <div class="as-kanban">
      <p class="as-na"><a href="index.html" data-p="index">${YAGO}</a></p>
      <p class="as-toroku"><span class="nb">京都市　公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
      <p class="as-mamoru"><a href="about.html#terms">${H.nb('ご相談の情報は、対応にのみ使います')}</a></p>
    </div>
    <nav class="as-saki" aria-label="足もとの案内">
      <ul>${f.cols.map(c => `<li><a href="${c.href}">${c.t}</a></li>`).join('')}<li><a href="contact.html">${f.contact}</a></li></ul>
      <ul>${l.links.map(x => `<li><a href="${x.href}">${x.t}</a></li>`).join('')}<li><a href="news.html">お知らせ</a></li></ul>
    </nav>
    <div class="as-soko">
      <p class="as-c"><span class="nb">${l.copy}</span></p>
      <button class="as-tomeru" type="button" data-ks-tomeru aria-pressed="false"><span class="md-suichi" aria-hidden="true"><i></i></span><span>動きを止める</span></button>
    </div>
  </div>
</footer>`;
};
