// 全ページ共通の、頭・メニュー・足。文は正本（H.K）から取る
export const an = {
  no: '35', na: '踏める', dai: 'アクセルを、踏める。', mie: '運転席から見た、ミント色の広いコース。書きかけの文の終わり「踏める。」が道の先から近づき、足もとの白い線で静かに止まる。下層は同じコースを、空や運転席から見た絵。道の長さも線の数も、そのページの中身から決まる。',
  themeColor: '#F4FBF7', bg: '#F7FCF9', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=Overpass:wght@400;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/michi.js', 'js/kihon.js'],
};
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
const hirou = (H, x) => (JSON.stringify(H.P.about).match(x) || [''])[0];
const metoru = (H, n) => H.P[n] ? (H.P[n].jisuu / 100).toFixed(1) : '0';    // ページの長さ（m）

export const atama = (p, H) => {
  const K = H.K.header, top = p.name === 'index';
  return `<header class="a">
<p class="a-na"><a href="index.html" data-p="index"${top ? ' aria-current="page"' : ''}>${K.logo.ja}</a><span class="a-kata">公認会計士・税理士</span>${top ? '' : `<span class="a-koko" aria-hidden="true">${p.mijikai}</span>`}</p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.map(i => `<li${i.contact ? ' class="a-soudan"' : ''}>${H.link(na(i), i.t, { ima: p.name, class: [p.kumi && p.kumi.oya === na(i) && !i.contact && 'a-ima', i.contact && 'bo'].filter(Boolean).join(' ') || undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span>メニュー</span><i aria-hidden="true"></i></a>
${top ? '' : '<i class="a-yomi" aria-hidden="true"></i>'}</header>`;
};

export const menyu = (p, H) => {
  const gyou = (n, t) => `<li style="--m:${metoru(H, n)}">${H.link(n, `<span>${t || H.P[n].mijikai}</span><i aria-hidden="true"></i>`, { ima: p.name })}</li>`;
  return `<nav id="menyu" class="n" aria-label="全ページの一覧"><div class="n-naka">
<div class="n-sagasu" role="search"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${[[0], [1], [2, 3, 4]].map(r => `<div class="n-retsu">${r.map(i => { const k = H.KUMI[i]; return `<p class="n-kumi" id="n-${k.oya}">${k.na}</p><ul aria-labelledby="n-${k.oya}">${i === 0 ? gyou('index', 'トップページ') : ''}${k.p.map(x => gyou(x[0], x[2])).join('')}</ul>`; }).join('')}</div>`).join('')}</div>
</div></nav>`;
};

export const ashi = (p, H) => {
  const K = H.K.footer, T = [hirou(H, /京都市/), hirou(H, /公認会計士登録番号 \d+/), hirou(H, /[^\s"\\／>]+税理士会 所属/)].filter(Boolean), jun = ['index', ...H.KUMI.flatMap(k => k.p.map(x => x[0]))];
  return `<footer class="z">
<div class="z-michi" aria-hidden="true">${jun.map(n => `<i data-na="${n}"${n === p.name ? ' class="z-ima"' : ''} style="--m:${metoru(H, n)}"></i>`).join('')}</div>
<div class="z-naka">
<div class="z-na"><p class="z-ja"><a href="index.html" data-p="index">${K.logo.ja}</a></p><p class="z-basho">${T.map(x => `<span class="nb">${x}</span>`).join('　')}</p>${p.shurui === 'soudan' || p.name === 'index' ? '' : `<p class="z-soudan"><a class="bo" href="contact.html" data-p="contact">${K.contact}</a></p>`}</div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(na(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${na(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p>${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${na(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li><li><button type="button" class="z-ato" hidden>跡を消す</button></li><li><a class="z-ue" href="#top">ページの上へ</a></li></ul><p class="z-c">${K.legal.copy}</p></div>
</div></footer>`;
};
