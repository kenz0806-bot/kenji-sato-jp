// 全ページ共通の、頭・メニュー・足
import { SUJI, yomi, bun } from './suji.mjs';
import { mado } from './douguya.mjs';
import { DAI } from './kotoba.mjs';

export const an = {
  no: '10', na: 'しゃべる数字', dai: DAI,
  mie: '原色の地に、太い墨の線で描いた、仕事場の機械（電卓・レジ・スマートフォン・改札・値札の液晶など）。窓の数字が、ひとりでに言葉に変わる。',
  themeColor: '#FFEC98', colorScheme: 'light',   // --lemon-a と同じ
  bg: '#FFFDF7}</style>\n<link rel="expect" href="#menyu" blocking="render">\n<style>:root{',   // ページが替わるとき、本文がそろってから1枚目を描く
  fonts: ['https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=DotGothic16&family=M+PLUS+1p:wght@400;500;800&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'], oranai: true,
};

// 題の切れ目。道具の割り方で、語の途中が折れるものだけを、ここで決める
const KIRE = { '連結決算の支援': '連結決算の|支援', '新リース会計基準の対応支援': '新リース|会計基準の|対応支援', 'AUP業務（合意された手続）': 'AUP業務|（合意された|手続）' };
const oru = (t, H) => KIRE[t] ? KIRE[t].split('|').map(x => `<span class="nb">${x}</span>`).join('') : H.nb(t);

// PDFの札（css の a[data-pdf]::after）：札は文字の続きに置き、下線は文だけに引く（.sn）。短いリンクは、札ごと折らない（data-o）。文に「PDF」とあるリンクには付けない（data-mei。共通の道具が付ける）
export const pdfFuda = html => html.replace(/<a (?![^<>]*class=)([^<>]*href="[^"]*\.pdf[^"]*"[^<>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, z, naka) => {
  const t = naka.replace(/<[^>]+>/g, '');
  if (/PDF/.test(t) || / data-tan\b/.test(' ' + z)) return m;
  naka = naka.replace(/<span class="owari">([^<>]*)<\/span>$/, '$1');
  return `<a ${z.replace(/ data-owari\b/, '')}${t.length < 13 && !/ data-o(?=[ >]|$)/.test(' ' + z) ? ' data-o' : ''}><span class="sn">${naka}</span></a>`;
});

// 頭：事務所の名・いまいる所・主なリンク・全体を開く鍵
export const atama = (p, H) => {
  const k = p.kumi, top = p.name === 'index', koko = top ? '' : p.crumbs?.at(-1)?.t || p.mijikai;
  const nav = H.K.header.nav.items.map(i => {
    const n = i.contact ? 'contact' : i.href.replace('.html', ''), kumi = H.KUMI.find(x => x.oya === n);
    const ima = p.name === n ? ' aria-current="page"' : kumi && k === kumi ? ' data-ima' : '';
    return `<a href="${n}.html" data-p="${n}"${ima}${n === 'contact' ? ' class="at-soudan"' : ''}>${i.t}</a>`;
  }).join('');
  return `<header class="atama${top ? ' atama-top' : ''}" data-atama>
<a class="at-na" href="index.html" data-p="index"><span class="at-ja"><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></span><span class="at-en" lang="en">Kenji Sato CPA Office</span></a>
${koko ? `<p class="at-ima"><span class="vh">いまのページ：</span>${k && H.P[k.oya] && k.oya !== p.name ? `<a href="${k.oya}.html" data-p="${k.oya}">${k.na}</a>` : ''}<span>${koko}</span></p>` : ''}
<nav class="at-nav" aria-label="${H.K.header.nav.label}">${nav}</nav>
<a class="ik at-ik" href="#menyu" data-menyu aria-label="メニュー"><span class="ik-e" aria-hidden="true"></span></a>
</header>
<div class="yomi" aria-hidden="true"><i></i></div>`;
};

// 全ページの一覧と、探す窓。1ページが1つの鍵
export const menyu = (p, H) => {
  const one = n => { const q = H.P[n], s = SUJI[n]; if (!q) return ''; return `<li><a href="${n}.html" data-p="${n}"${s ? ` data-suji="${s.suji}" data-koto="${H.attr(bun(n))}"` : ''}${n === p.name ? ' aria-current="page"' : ''}><span class="mn-dai">${oru(q.mijikai, H)}</span></a></li>`; };
  return `<nav class="menyu" id="menyu" aria-label="全ページ" data-menyu-hako>
<div class="mn-ue"><a class="mn-top" href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}>トップページ</a><button type="button" class="ik mn-toji" data-menyu-toji aria-label="閉じる"><span class="ik-e" aria-hidden="true"></span></button></div>
<form class="mn-mado" role="search" action="sitemap.html" data-sagasu><label for="mn-sagasu">探す</label><input id="mn-sagasu" type="search" name="q" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="mn-kekka" aria-describedby="mn-koto"><p class="mn-koto" id="mn-koto" aria-live="polite"></p></form>
<ul class="mn-kekka" id="mn-kekka" aria-label="見つかったページ" hidden></ul>
<div class="mn-ban">${H.KUMI.map(k => `<section class="mn-kumi"><h2>${k.na}</h2><ul>${k.p.map(x => one(x[0])).join('')}</ul></section>`).join('\n')}</div>
</nav>`;
};

// 足
export const ashi = (p, H) => {
  const f = H.K.footer, ima = h => h === p.name + '.html' ? ' aria-current="page"' : '';
  return `<footer class="ashi">
<div class="as-ue"><p class="as-na">${f.logo.ja}<span lang="en">${f.logo.en}</span></p>
${mado({ suji: '40449', kotoba: '公認会計士の登録番号。', shu: 'kei', cls: 'as-mado' })}
<address class="as-ji">京都市　公認会計士登録番号 40449　<span class="nb">近畿税理士会 所属</span></address></div>
<div class="as-retsu">${f.cols.map(c => `<section><h2><a href="${c.href}"${ima(c.href)}>${c.t}</a></h2><ul>${c.items.map(i => `<li><a href="${i.href}"${ima(i.href)}>${oru(i.t, H)}</a></li>`).join('')}</ul></section>`).join('')}<section class="as-soudan"><h2><a href="contact.html"${ima('contact.html')}>${f.contact}</a></h2></section></div>
<div class="as-shita"><p><small>${f.legal.copy}</small></p><ul aria-label="${f.legal.label}">${f.legal.links.map(l => `<li><a href="${l.href}"${ima(l.href)}>${l.t}</a></li>`).join('')}</ul>
<button type="button" class="tsumami" data-ks-tomeru aria-pressed="false"><span class="ts-mizo" aria-hidden="true"></span>動きを止める</button>
<p class="as-by">${f.legal.by.pre}<a href="${f.legal.by.href}">${f.legal.by.t}</a></p></div>
</footer>`;
};
