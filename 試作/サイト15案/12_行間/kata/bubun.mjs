// 頭・メニュー・足。全部のページに同じ形で入る（共通/kakidashi.mjs が呼ぶ）
import { DAI } from './kotoba.mjs';
export const an = {
  no: '12', na: '行間', dai: DAI,
  mie: '左右いっぱいの極太の黒い文字の行が積み重なり、行と行のあいだが開くと、黄色の帯に続きの一文が出る。白と黒と黄の配色。',
  themeColor: '#ffffff', bg: '#ffffff', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@500;900&family=Shippori+Mincho&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

// 上の案内。「お問い合わせ」は、最初の画面に同じ言葉があるトップでは、スクロールしてから出す（css/top.css）
const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役'], ['contact', 'お問い合わせ', 'form']];
const kumiOya = p => p.kumi ? p.kumi.oya : '';

export function atama(p, H) {
  const oya = kumiOya(p);
  return `<header class="atama" id="atama">
<a class="at-na" href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}><span class="at-ja">佐藤健司公認会計士事務所</span><span class="at-en" lang="en">Kenji Sato CPA Office</span></a>
<nav class="at-nav" aria-label="おもなページ"><ul>
${NAV.map(([n, t, h]) => `<li>${H.link(n, `<span>${t}</span>`, { hash: h, class: n === 'contact' ? 'at-soudan' : undefined, at: { 'aria-current': n === p.name ? 'page' : n === oya ? 'true' : undefined } })}</li>`).join('\n')}
</ul></nav>
<a class="at-menyu" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><i class="at-sen" aria-hidden="true"><b></b><b></b><b></b></i><span class="at-moji">メニュー</span></a>
</header>`;
}

// 全部のページを1行ずつ積んだ壁。JS が無いときは、足の上に普通の一覧として並ぶ
// 1行の説明。題と同じ言葉しか無いページは、そのページの主役の1文にする
const hitokoto = (H, n, t) => { const q = H.P[n]; if (!q) return ''; const s = q.hito || '', onaji = s === t || s.length < 14 && q.hensyu; return onaji && q.hensyu ? q.hensyu.shuyaku : s; };
export function menyu(p, H) {
  const gyo = (n, t) => `<li class="me-gyo"${n === p.name ? ' data-ima' : ''}>${H.link(n, `<span class="me-dai">${H.esc(t)}</span><span class="me-hito">${H.esc(hitokoto(H, n, t))}</span>`, { ima: p.name })}</li>`;
  return `<nav class="menyu" id="menyu" aria-label="すべてのページ">
<form class="me-sagasu" role="search" action="sitemap.html"><label for="me-q">このサイトの中を探す</label><input id="me-q" type="search" autocomplete="off" enterkeyhint="search"><p class="me-kekka" role="status" aria-live="polite"></p></form>
<div class="me-kabe">
${H.KUMI.map(k => `<p class="me-kumi">${k.na}</p>\n<ul>\n${k.p.map(([n, , t]) => gyo(n, t)).join('\n')}\n</ul>`).join('\n')}
</div>
</nav>`;
}

export function ashi(p, H) {
  const f = H.K.footer, ima = h => h === p.name + '.html' ? ' aria-current="page"' : '';
  return `<footer class="ashi" id="ashi">
<div class="as-naka">
<nav class="as-nav" aria-label="ページの案内">
${f.cols.map(c => `<div class="as-kumi"><p class="as-oya"><a href="${c.href}"${ima(c.href)}>${c.t}</a></p><ul>${c.items.map(i => `<li><a href="${i.href}"${ima(i.href)}>${i.t}</a></li>`).join('')}</ul></div>`).join('\n')}
</nav>
<div class="as-kaki">
<p>京都市　<span class="nb">公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
<p>公認会計士法と税理士法による守秘義務を負っています。</p>
<ul class="as-sue"><li><a href="sitemap.html"${ima('sitemap.html')}>サイトマップ</a></li><li><a href="about.html#terms">お取引にあたって</a></li><li class="as-ugoki"><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul>
</div>
</div>
<p class="as-na"><a href="index.html" data-p="index" aria-label="佐藤健司公認会計士事務所 トップへ"><span class="as-ji">佐藤健司公認会計士事務所</span></a></p>
</footer>`;
}
