// 全ページ共通の部分：頭（鴨居）・お問い合わせの窓口・メニュー（36枚の窓）・足。意匠の決まりは kimari.md
import { COPY } from './kotoba.mjs';
export const an = {
  no: '07', na: '見通しが、立つ', dai: COPY,
  mie: '最初の画面はくもった窓ガラスで、題は指で書いた跡になり、ふいた所から、青い空や街が見える。手でぬぐうと澄み、本文は日の当たる白い壁で読む。',
  themeColor: '#cfd8df', bg: '#e7ebee', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700&family=Zen+Kurenaido&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

// ── 題の大きさ ──────────────────────────────
// 文節で折ったときに幅へ入る、いちばん大きい段を選ぶ。[1em が画面の幅の何％か, 許す行の数]
const PC = [[12.5, 1], [8.33, 2], [6.25, 2], [5, 3]], SP = [[21.5, 2], [17.4, 3], [14.5, 3], [12.4, 4], [10.8, 5], [9.4, 6]];
const haba = s => [...s].reduce((n, c) => n + (/[ -~]/.test(c) ? .56 : 1), 0);
export function dan(p, H) {
  const h = p.hero, dai = h.enMain ? h.en : h.h1; if (!dai) return ['3', '3'];
  const go = (h.enMain ? H.text(dai).split(' ') : H.dai(dai, h.h1Kire || h.kire).split(/<span class="nb">|<\/span>|<br\s*\/?>/).map(H.text)).flatMap(x => x.split(/(?<=・)/)).filter(Boolean).map(haba);
  const erabu = (D, w) => { for (const [i, [v, g]] of D.entries()) { const em = w / v; let n = 1, x = 0; for (const k of go) { if (x && x + k > em) { n++; x = 0; } x += k; if (x > em) n = 99; } if (n <= g) return i + 1; } return D.length; };
  return [erabu(PC, 90), erabu(SP, 87)];
}

// ── 頭 ──────────────────────────────────
export const atama = (p, H) => {
  const K = H.K.header, top = p.name === 'index', oya = p.kumi && p.kumi.oya, [pc, sp] = top ? ['', ''] : dan(p, H);
  const kumi = p.kumi && p.kumi.na !== p.mijikai && p.kumi.oya !== p.name ? `<span class="km-kumi">${p.kumi.na}</span>` : '';
  const omo = K.nav.items.filter(i => !i.contact).map(i => { const n = i.href.replace('.html', ''); return `<a${H.at({ href: i.href, 'aria-current': n === p.name ? 'page' : n === oya ? 'true' : undefined })}>${i.t}</a>`; }).join('');
  return `${p.name === 'contact' ? '<link rel="stylesheet" href="css/form.css">\n' : ''}<header class="kamoi" id="kamoi"${H.at({ 'data-pc': pc, 'data-sp': sp })}>
<a class="km-na" href="index.html"${top ? ' aria-current="page"' : ''}><span class="km-ja">${K.logo.ja}</span><span class="km-en" lang="en">Kenji Sato CPA Office</span></a>
${top ? '' : `<p class="km-koko">${kumi}<b>${H.esc(p.name === oya ? p.kumi.na : p.mijikai)}</b></p>`}
<nav class="km-nav" aria-label="${K.nav.label}">${omo}</nav>
<a class="km-mado" href="#menyu" data-menyu><span class="km-moji">メニュー</span><span class="komado" data-yomi-mado aria-hidden="true"></span></a>
</header>${p.name === 'contact' ? '' : `
<aside aria-label="${H.K.sbar.strong}"><a class="madoguchi" href="contact.html#form">${H.K.sbar.strong}</a></aside>`}`;
};

// ── メニュー：36枚の窓と、題の一覧と、探す欄 ──────────────────
export const menyu = (p, H) => {
  const li = ([n, , t]) => `<li>${H.link(n, H.esc(t), { ima: p.name })}</li>`;
  return `<section class="mn" id="menyu" aria-label="メニュー"><div class="mn-in">
<div class="mn-ue"><p class="mn-dai">このサイトのすべてのページ</p><button type="button" class="mn-toji" data-menyu-toji hidden>閉じる</button></div>
<div class="mn-hidari"><div class="mn-koshi" data-mn-koshi aria-hidden="true"></div><p class="mn-soe">読んだページは、窓が澄んでいます。</p></div>
<div class="mn-migi">
<form class="mn-sagasu" role="search" data-sagasu><label for="sagasu-q">探す</label><input id="sagasu-q" type="search" placeholder=" " autocomplete="off" enterkeyhint="search"></form>
<div class="mn-kekka" data-kekka aria-live="polite"></div>
<nav class="mn-koko" data-koko aria-label="このページの目次" hidden></nav>
<nav class="mn-ichiran" data-ichiran aria-label="すべてのページ">
<div class="mn-kumi mn-top"><ul>${li(['index', '', 'トップページ'])}</ul></div>
${H.KUMI.map(k => `<div class="mn-kumi mn-${k.oya}"><h2>${k.na}</h2><ul>${k.p.map(li).join('')}</ul></div>`).join('\n')}
</nav></div>
</div></section>`;
};

// ── 足：澄んだ空の下の、山並みの上 ────────────────────────
// 守秘義務の文は、正本の中の1文をそのまま使う
const mamoru = H => { for (const n of Object.keys(H.P)) { const m = /公認会計士法（第27条）と税理士法（第38条）による守秘義務を負っています。/.exec(JSON.stringify(H.P[n].sections)); if (m) return m[0]; } return ''; };
export const ashi = (p, H) => {
  const F = H.K.footer, a = i => `<a${H.at({ href: i.href, 'aria-current': i.href === p.name + '.html' ? 'page' : undefined })}>${i.t}</a>`;
  return `<footer class="ashi" role="contentinfo" data-iro="yama"><div class="ashi-in">
<div class="ashi-hito"><p class="ashi-na"><a href="index.html">${F.logo.ja}</a></p><p>${'<span class="nb">京都市　公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span>'}</p><p class="ashi-mamoru">${mamoru(H)}</p></div>
<nav class="ashi-nav" aria-label="${F.legal.label}">${F.cols.map(c => `<div><p class="ashi-oya">${a(c)}</p><ul>${c.items.map(i => `<li>${a(i)}</li>`).join('')}</ul></div>`).join('')}</nav>
<div class="ashi-shita"><p>${F.legal.copy}</p><p>${F.legal.links.map(a).join('')}</p><button type="button" class="ashi-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></div>
</div></footer>
<svg class="vh" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<linearGradient id="ks-sora" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="640"><stop offset="0" stop-color="#08499b"/><stop offset="1" stop-color="#1f69bd"/></linearGradient>
<filter id="ks-nijimi" x="-4%" y="-12%" width="108%" height="128%" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G" result="t"/><feOffset in="t" dy="1.8" result="o"/><feFlood flood-color="#fff" flood-opacity=".85"/><feComposite in2="o" operator="in" result="f"/><feMerge><feMergeNode in="f"/><feMergeNode in="t"/></feMerge></filter>
</defs></svg>`;
};
