// 全ページ共通の、頭・メニュー・足・頭の空。文は正本（H.K）から取る
import { sora, takasa, keta, okisa, mononoNa } from './sora.mjs';
import { saimon } from './saimon.mjs';
export const an = {
  no: '33', na: '天から', dai: '神頼みは、いらない。', mie: '紙の白に藍墨の線だけで刷られた空。厚い雲が割れ、光の中を、代表の佐藤さん本人が大真面目な顔でゆっくり降りてくる。',
  themeColor: '#FAFAF7', bg: '#FAFAF7', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Old+Standard+TT&family=Shippori+Mincho+B1:wght@500;800&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/ten.js', 'js/kihon.js'],
};
const na = i => (i.href || 'contact.html').replace(/\.html.*$/, '');
const hirou = (H, x) => (JSON.stringify(H.P.about).match(x) || [''])[0];

export const atama = (p, H) => {
  const K = H.K.header, t = takasa(H, p.name), v = p.name === 'index' ? null : sora(p, H), okii = okisa(p);
  const e = v ? `<div class="sora" data-sora='${JSON.stringify(v).replace(/'/g, '&#39;')}' style="--sh:${Math.round(okii * 100)}svh" aria-hidden="true"><noscript><img src="img/sora/${p.name}.webp" alt="" width="1440" height="${Math.round(okii * 900)}"></noscript></div>` : '';
  const ko = mononoNa(p.name), x = p.after && p.after.next && na(p.after.next), kt = x && H.P[x] ? mononoNa(x) : '';
  return `<style>:root{${ko ? `--mono:url("../img/ko/${ko}.webp");` : ''}${kt ? `--tsugi:url("../img/ko/${kt}.webp")` : ''}}</style>
<header class="a">
<p class="a-na"><a href="index.html" data-p="index" aria-label="${K.logo.label.replace(K.logo.ja, K.logo.ja + ' 公認会計士・税理士　京都')}"${p.name === 'index' ? ' aria-current="page"' : ''}><img class="a-shirushi" src="img/shirushi.svg" alt="" width="34" height="34"><span class="a-ja">${K.logo.ja}</span><span class="a-kata">公認会計士・税理士　京都</span></a></p>
<nav class="a-nav" aria-label="${K.nav.label}"><ul>${K.nav.items.map(i => `<li${i.contact ? ' class="a-soudan"' : ''}>${H.link(na(i), i.t, { ima: p.name, class: [p.kumi && p.kumi.oya === na(i) && !i.contact && 'a-koko', i.contact && 'bo'].filter(Boolean).join(' ') || undefined })}</li>`).join('')}</ul></nav>
<a class="a-hiraku" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span lang="en" data-hiraku="${K.menu.t}" data-toji="${K.menu.open}">${K.menu.t}</span><i aria-hidden="true"></i></a>
</header>
${e}${t.ue !== t.shita ? `<nav class="me-waku" aria-label="いまの高さ"><a class="me" href="sitemap.html" data-p="sitemap" data-ue="${t.ue}" data-shita="${t.shita}"${p.name === 'sitemap' ? ' aria-current="page"' : ''}><span class="me-naka" aria-hidden="true"><i class="me-hito"></i><span class="me-ima"><b>${keta(t.ue)}</b><small>m</small></span></span><span class="vh">サイトマップ</span></a></nav>` : ''}`;
};

export const menyu = (p, H) => {
  const gyou = (n, t) => `<li>${H.link(n, `<span class="n-m" aria-hidden="true">${n === 'sitemap' ? '' : keta(takasa(H, n).ue)}</span><span>${t || H.P[n].mijikai}</span>`, { ima: p.name })}</li>`;
  return `<nav id="menyu" class="n" aria-label="全ページの一覧"><div class="n-naka">
<div class="n-sagasu" role="search"><label for="sagasu">サイト内を探す</label><input id="sagasu" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="n-kekka"><p class="n-kazu" role="status" aria-live="polite"></p></div>
<ul class="n-kekka" id="n-kekka" hidden></ul>
<div class="n-hyou">${[[0], [1], [2, 3, 4]].map(r => `<div class="n-retsu">${r.map(i => { const k = H.KUMI[i]; return `<p class="n-kumi" id="n-${k.oya}">${k.na}<span lang="en">${k.en}</span></p><ul aria-labelledby="n-${k.oya}">${i === 0 ? gyou('index', 'トップページ') : ''}${k.p.map(x => gyou(x[0], x[2])).join('')}</ul>`; }).join('')}</div>`).join('')}</div>
</div></nav>`;
};

export const ashi = (p, H) => {
  const K = H.K.footer, T = [hirou(H, /京都市/), hirou(H, /公認会計士登録番号 \d+/), hirou(H, /[^\s"\\／>]+税理士会 所属/)].filter(Boolean);
  return `<footer class="z">
<img class="z-yama" src="img/yama.svg" alt="" width="1440" height="200" loading="lazy">
<div class="z-naka">
<div class="z-na"><p class="z-ja"><a href="index.html" data-p="index" aria-label="${K.logo.label}">${K.logo.ja}</a></p><p class="z-basho">${T.map(x => `<span class="nb">${x}</span>`).join('　')}</p>${p.shurui === 'soudan' || p.name === 'index' ? '' : `<p class="z-soudan"><a class="bo" href="contact.html" data-p="contact">${K.contact}</a></p>`}</div>
<div class="z-retsu">${K.cols.map(c => `<div><p>${H.link(na(c), c.t, { ima: p.name })}</p><ul>${c.items.map(i => `<li><a href="${i.href}"${na(i) === p.name && !/#/.test(i.href) ? ' aria-current="page"' : ''}>${i.t}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="z-shita"><p>${K.legal.by.pre}<a href="${K.legal.by.href}">${K.legal.by.t}</a></p><ul>${K.legal.links.map(l => `<li><a href="${l.href}"${na(l) === p.name && !/#/.test(l.href) ? ' aria-current="page"' : ''}>${l.t}</a></li>`).join('')}<li><button type="button" class="z-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li><li><a class="z-ue" href="#top">ページの上へ</a></li></ul><p class="z-c">${K.legal.copy}</p></div>
</div>
<div class="z-sai">${saimon(p, H)}</div>
</footer>`;
};
