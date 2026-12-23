// 全ページに共通の部分：頭・柱・メニュー・足。文は正本（H.K・H.KUMI・H.P）から取る
import * as O from './obi.mjs';
import { TSUGI } from './kotoba.mjs';

export const an = {
  no: '05', na: '話が早い', dai: TSUGI,
  mie: '白い紙に、幅いっぱいの太いゴシックの題と、細い藍の線の束。触れた線が太い藍の帯になり、相談の文が読める。',
  themeColor: '#ffffff', bg: '#ffffff', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

const sagasu = (H, id) => `<form class="o-sagasu" role="search"><label class="vh" for="${id}">相談文と、全ページから探す</label><input id="${id}" type="search" autocomplete="off" enterkeyhint="search" placeholder="${id === 'sagasu' ? '在庫、監査法人、子会社' : '在庫、子会社'}"></form>`;
const omo = H => H.K.header.nav.items.filter(i => i.href);
// 正本の文を、探して取り出す（ここに写さない。正本で言い方が変わって見つからなければ、書き出しが止まって分かる）。いくつも当たるときは、いちばん短いもの
const bun = (H, na, re) => {
  const r = [], m = x => { if (typeof x === 'string') { const a = H.text(x).match(re); if (a) r.push(a[0]); } else if (x && typeof x === 'object') Object.values(x).forEach(m); };
  m(H.P[na]); if (!r.length) throw new Error('正本に見つからない：' + na + ' ' + re); return r.sort((a, b) => a.length - b.length)[0];
};

// 縦書きの中の、1〜2けたの数字は、寝かさずに1字分で立てる（「4つに」「30〜60分」。3けた以上と英字は寝たまま）
const tateru = s => s.split(/(<[^>]+>)/).map(t => t[0] === '<' ? t : t.replace(/(^|[^\w.,-])(\d{1,2}\.?)(?![\w,-])/g, '$1<span class="o-tcy">$2</span>')).join('');
// 右の柱（狭い画面では下）。このページの節の帯と、近い相談文の帯。高さの合計は、いつも画面の高さ
function hashira(p, H) {
  if (/^(index|404|sitemap)$/.test(p.name)) return '';
  const M = (H.K.js.toc || {}).shortTitle || {}, s = H.mokuji(p), b = O.chikai(p, H);
  if (s.length + b.length < 2) return '';
  return `<nav class="o-hashira" aria-label="このページの帯" data-mokuji><ol style="--n:${s.length + b.length - 1}">${s.map(x => `<li><a href="${H.attr(x.href)}"><span><span>${tateru(O.oru(M[H.text(x.t)] || x.t))}</span></span></a></li>`).join('')}${b.map(x => `<li class="o-bunrei"><a href="contact.html#${x.k}"><span><span>${tateru(O.oru(H.esc(x.b)))}</span></span></a></li>`).join('')}</ol></nav>`;
}

export const atama = (p, H) => {
  const top = p.name === 'index', oya = p.kumi && p.kumi.oya;
  const nav = omo(H).map(i => { const n = i.href.replace('.html', ''); return H.link(n, i.t, { at: { 'aria-current': n === p.name ? 'page' : n === oya ? 'true' : undefined } }); }).join('');
  return `<header class="o-ue">
<a class="o-jimusho" href="${top ? '#top' : 'index.html'}">${H.K.header.logo.ja} <span lang="en">Kenji Sato CPA Office</span></a>
${sagasu(H, 'sagasu')}
<nav class="o-omo" aria-label="${H.K.header.nav.label}">${nav}</nav>
<button class="o-hiraku" type="button" aria-expanded="false" aria-controls="menyu">メニュー</button>
${p.name === 'contact' ? '' : `<a class="o-toi" href="contact.html#form">${H.K.footer.contact}</a>`}
</header>
${hashira(p, H)}`;
};

// メニュー：全ページの帯。組ごとに束ね、どの列も高さの合計が同じ。打つと、探した結果の帯に替わる
export const menyu = (p, H) => {
  const kumi = k => `<li class="o-kumi"><h2>${k.na}</h2><ul class="o-taba">${k.p.map(([n, , t]) => `<li>${H.link(n, `<span>${O.oru(t)}</span>`, { ima: p.name })}</li>`).join('')}</ul></li>`, K = H.KUMI;
  const retsu = [[K[0]], [K[1]], K.slice(2)];
  return `<div class="o-menyu" id="menyu">
${sagasu(H, 'sagasu2')}
<nav aria-label="全ページ"><ul class="o-retsu">${retsu.map(r => `<li><ul>${r.map(kumi).join('')}</ul></li>`).join('')}</ul></nav>
<div class="o-kekka" role="region" aria-label="探した結果" hidden><p class="o-kazu" aria-live="polite"></p><ol class="o-taba"></ol></div>
</div>`;
};

export const ashi = (p, H) => `<footer class="o-ashi">
<ul class="o-ashi-omo">${omo(H).map(i => `<li>${H.link(i.href.replace('.html', ''), i.t, { ima: p.name })}</li>`).join('')}</ul>
<p class="o-touroku">${['京都市', ...bun(H, 'office', /公認会計士登録番号[^。]*所属/).split(' ／ ')].map((x, i, L) => `<span class="nb">${x}${i < L.length - 1 ? '　' : ''}</span>`).join('<wbr>')}</p>
<p class="o-mamoru">${O.oru(bun(H, 'contact', /[^。]*守秘義務を負っています。/))}</p>
<p class="o-saki">${H.K.footer.legal.links.map(i => `<a href="${i.href}"${i.href === p.name + '.html' ? ' aria-current="page"' : ''}>${i.t}</a>`).join('')}<button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></p>
<p class="jimusho2 o-ooji">${O.ooji(H, H.K.footer.logo.ja, ['佐藤健司', '公認会計士', '事務所'], { pc: { gyou: 1 }, sp: { gyou: 2, mato: .3 } })}</p>
</footer>`;
