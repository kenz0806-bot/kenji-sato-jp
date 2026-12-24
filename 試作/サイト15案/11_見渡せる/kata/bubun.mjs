// 全ページ共通の部分：頭・全体（メニュー）・足。意匠の決まりは kimari.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TSUZUKI } from './kotoba.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const KAMI = JSON.parse(fs.readFileSync(HERE + '/kami.json', 'utf8'));

export const an = {
  no: '11', na: '見渡せる', dai: TSUZUKI,
  mie: '白い空間に全ページが白い紙として浮かび、1枚だけ藍色の紙がお問い合わせ。見る場所が合うと、ばらばらの紙が1枚にそろう。',
  themeColor: '#eef0f6', bg: '#eef0f6', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@800&family=Zen+Kaku+Gothic+Antique:wght@400;500&display=swap'],
  css: ['css/kire.css', 'css/kihon.css'], js: ['js/kyotsu.js', 'js/kami.js', 'js/kihon.js'],
};

// ── 紙と切れ端 ──────────────────────────────
// そのページの紙（面の中の位置と大きさ。単位は輪郭と同じ）
export const kami = n => KAMI.kami[n];
// そのページの紙に刷られている、大きな字の切れ端。どのページも、自分の場所の分だけを持つ
export function kire(n, { cls = '', kumi = 'yoko' } = {}) {
  const o = KAMI.kami[n], Q = KAMI.kumi[kumi]; if (!o) return '';
  const [x, y, w, h] = o[kumi].map(v => Math.round(v));
  return `<svg class="kire${cls ? ' ' + cls : ''}" viewBox="${x} ${y} ${w} ${h}" style="--hi:${(w / h).toFixed(4)}" aria-hidden="true" focusable="false"><image href="img/moji-${kumi}.svg" x="${Q.mx}" y="${Q.my}" width="${Q.mw}" height="${Q.mh}"/></svg>`;
}
// 全ページの縮図。いまの紙だけが白く浮く
export function shukuzu(n, { cls = 'shukuzu' } = {}) {
  const Q = KAMI.kumi.yoko, r = v => Math.round(v / 10), d = ([x, y, w, h]) => `M${r(x) + 3} ${r(y) + 3}H${r(x + w) - 3}V${r(y + h) - 3}H${r(x) + 3}z`;
  const hoka = Object.entries(KAMI.kami).filter(([m]) => m !== n && m !== 'contact').map(([, o]) => d(o.yoko)).join('');
  return `<svg class="${cls}" viewBox="0 0 ${r(Q.w)} ${r(Q.h)}" aria-hidden="true" focusable="false"><path class="sz-hoka" d="${hoka}"/><path class="sz-kuro" d="${d(KAMI.kami.contact.yoko)}"/>${KAMI.kami[n] && n !== 'contact' ? `<path class="sz-ima" d="${d(KAMI.kami[n].yoko)}"/>` : ''}</svg>`;
}

// ── 頭 ──────────────────────────────────
const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
export const atama = (p, H) => {
  const oya = p.kumi && p.kumi.oya, koko = p.name === 'index' ? '' : `<p class="koko">${p.kumi && p.kumi.oya !== p.name && p.kumi.na !== p.mijikai ? `<span class="koko-kumi">${p.kumi.na}</span>` : ''}<b class="koko-dai">${H.esc(p.name === p.kumi?.oya ? p.kumi.na : p.mijikai)}</b></p>`;
  return `<header class="atama" id="atama"><div class="atama-in">
<a class="atama-na" href="index.html"><span class="atama-ja">佐藤健司公認会計士事務所</span><span class="atama-en" lang="en">Kenji Sato CPA Office</span></a>
${koko || '<p class="koko" data-koko hidden></p>'}
<nav class="atama-nav" aria-label="メニュー">${NAV.map(([n, t]) => `<a${H.at({ href: n + '.html', 'aria-current': p.name === n ? 'page' : oya === n ? 'true' : undefined })}>${t}</a>`).join('')}</nav>
<a class="atama-zen" href="#zentai" data-zentai>${shukuzu(p.name)}<span>メニュー</span></a>
</div></header>
${p.name === 'contact' ? '' : `<aside aria-label="お問い合わせ"><a class="kuro" href="contact.html#form" data-kuro><b>お問い合わせ</b><span class="kuro-soe">初回 30〜60分・<wbr>オンライン</span></a></aside>`}`;
};

// ── 全体（全ページの一覧・探す・紙の地図） ─────────────────────
const HAI = { about: [['office.pdf', '回覧・稟議用の概要（A4判1枚）']], auditor: [['candidate.pdf', '候補者の略歴（A4判1枚）']], journal: [['closing-controls-check.pdf', '決算・内部統制の自主点検表（20項目）']] };
export const menyu = (p, H) => {
  const li = n => `<li>${H.link(n, H.esc(H.P[n] ? H.P[n].mijikai : n), { ima: p.name })}</li>`;
  const kumi = H.KUMI.filter(k => k.oya !== 'contact').map(k => `<section class="ichi ichi-${k.oya}"><h2 class="ichi-dai">${k.na}</h2><ul>${k.p.map(x => li(x[0])).join('')}${(HAI[k.oya] || []).map(([f, t]) => `<li><a href="${f}">${t}</a></li>`).join('')}</ul></section>`).join('\n');
  return `<section class="zentai" id="zentai" aria-label="メニュー"><div class="zentai-in">
<div class="zentai-zu" data-zentai-zu aria-hidden="true"></div>
<div class="zentai-moji">
<form class="sagasu" role="search" data-sagasu><label class="sagasu-na" for="sagasu-q">サイトの中を探す</label><input class="sagasu-q" id="sagasu-q" type="search" autocomplete="off" enterkeyhint="search"></form>
<p class="sagasu-kazu" data-sagasu-kazu role="status"></p>
<div class="sagasu-kekka" data-sagasu-kekka></div>
<nav class="ichiran" aria-label="すべてのページ">
${kumi}
<section class="ichi ichi-hoka"><h2 class="ichi-dai">このサイト</h2><ul>${li('index')}${li('contact')}${li('sitemap')}</ul></section>
</nav>
</div>
<button type="button" class="zentai-toji" data-zentai-toji>閉じる</button>
</div></section>`;
};

// ── 足 ──────────────────────────────────
export const ashi = (p, H) => `<footer class="ashi"><div class="ashi-in">
<p class="ashi-na"><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></p>
<div class="ashi-kata"><p class="ashi-ji"><span class="nb">京都市</span> <span class="nb">公認会計士登録番号 40449</span> <span class="nb">近畿税理士会 所属</span></p>
<p><span class="nb">公認会計士法と</span><span class="nb">税理士法による</span><span class="nb">守秘義務を</span><span class="nb">負っています。</span></p></div>
<nav class="ashi-nav" aria-label="サイトの決まりと一覧">${NAV.map(([n, t]) => H.link(n, t, { ima: p.name })).join('')}${H.link('sitemap', 'サイトマップ', { ima: p.name })}${H.link('about', 'お取引にあたって', { hash: 'terms' })}</nav>
<button type="button" class="ashi-tomeru" data-ks-tomeru aria-pressed="false"><span class="ashi-tsumami" aria-hidden="true"></span>動きを止める</button>
</div></footer>`;
