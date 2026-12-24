// 全ページに共通の、頭・絵巻のメニュー・足。書き出しの道具が、全部の HTML に入れる
import fs from 'node:fs';
const KESHIKI = JSON.parse(fs.readFileSync(new URL('../data/keshiki.json', import.meta.url), 'utf8'));
export const keshiki = na => KESHIKI[na] || KESHIKI['404'];

export const an = {
  no: '14', na: '富士山', dai: '富士山を、見逃さない。',
  mie: '窓の外を景色が左から右へ流れ、その手前に生成りの布の面が上がってきて、本文を読む。',
  themeColor: '#cbc2b2', bg: '#cbc2b2', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500&family=Zen+Old+Mincho&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/mono.js', 'js/keshiki.js', 'js/kihon.js'],
};

const OMO = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
// 絵巻に並べる順（東から西へ）。404 は載せない
const MAKI = Object.keys(KESHIKI).filter(n => n !== '404' && n[0] !== '_').sort((a, b) => KESHIKI[a].no - KESHIKI[b].no);

const TOP = ['closing-improvement', 'jsox-ipo', 'ipo-preparation', 'about', 'auditor', 'contact', '_dougu', '_susumekata'];

// 頭。外の景色（.soto）と窓枠（.waku）も、ここで敷く
export const atama = (p, H) => {
  const k = keshiki(p.name), top = p.name === 'index', oya = p.kumi ? p.kumi.oya : '';
  const e = `img/keshiki/${p.name}.webp`;
  const hoka = top ? Object.fromEntries(TOP.map(n => [n, KESHIKI[n]])) : undefined;   // トップの途中の窓に見える景色
  // 景色に立つ物の筆は、そのページで使う分だけ読む
  const mono = [k, ...Object.values(hoka || {})].flatMap(v => [...(v.naka || []), ...(v.temae || []), ...(v.oki || []).map(z => z[0])]);
  const fude = [['mono-ta', /^(sugi|take|ippongi|hausu|haza|kui|kaki|suimon|hashi|teibou|ashi|ki)$/], ['mono-machi', /^(kura|kouba|entotsu|biru|machi|tera|tettou)$/]].filter(([, r]) => mono.some(m => r.test(m))).map(([n]) => n).concat(top ? ['tekkyou'] : []);
  return `<div class="soto" data-soto aria-hidden="true"><div class="soto-e" style="background-image:url(${e})"></div></div>
<script type="application/json" id="keshiki-atai">${JSON.stringify({ na: p.name, ...k, hoka }).replace(/</g, '\\u003c')}</script>
${fude.map(n => `<script src="js/${n}.js" defer></script>\n`).join('')}<div class="waku" aria-hidden="true"></div>
<header class="atama">
<a class="a-na" href="${top ? '#top' : 'index.html'}">佐藤健司公認会計士事務所 <span lang="en">Kenji Sato CPA Office</span></a>
${top ? '' : `<p class="a-ima">${p.mijikai}</p>`}
<nav class="a-michi" aria-label="メニュー">
<a class="a-toi" href="contact.html#form"${p.name === 'contact' ? ' aria-current="page"' : ''}><span>お問い合わせ</span></a>
${OMO.map(([n, t]) => `<a href="${n}.html"${n === p.name ? ' aria-current="page"' : n === oya ? ' aria-current="true"' : ''}><span>${t}</span></a>`).join('\n')}
<a class="a-menyu" href="#emaki" data-emaki-aku><span>全ページ</span></a>
</nav>
<div class="a-doko" aria-hidden="true" style="--ban:${Math.floor(k.no)}"><i></i></div>
</header>`;
};

// 全ページ。JSありでは絵巻が右から左へ広がる。JSなしでは、足の上に一覧だけが並ぶ
export const menyu = (p, H) => {
  const na = n => H.P[n] ? H.P[n].mijikai : '';
  const tate = s => s.replace(/IPO|CFO|AUP|AI|IT/g, m => `<span class="tatsu">${m}</span>`);
  return `<div class="emaki" id="emaki" data-emaki>
<div class="e-jiku" aria-hidden="true"></div>
<div class="e-men">
<div class="e-tojiru"><p class="min" data-emaki-dai>全ページ</p><button type="button" data-emaki-toji>閉じる</button></div>
<div class="e-maki" data-emaki-e><ol aria-label="ページの絵巻。左右の矢印で送れます">
${MAKI.map(n => `<li><a href="${n}.html" data-p="${n}" tabindex="-1"${n === p.name ? ' aria-current="page"' : ''}><span>${tate(na(n))}</span></a></li>`).join('\n')}
</ol></div>
<form class="e-sagasu" role="search" action="sitemap.html" data-sagasu><div class="ran"><label for="sagasu">探す</label><input id="sagasu" type="search" autocomplete="off" placeholder="決算短信、評価範囲、連結パッケージ"></div><div aria-live="polite"><ul class="e-kekka" data-kekka></ul></div></form>
<nav class="e-ichiran" aria-label="全ページの一覧">
<div><h2>はじめ</h2><ul><li><a href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}>トップページ</a></li></ul></div>
${H.KUMI.map(g => `<div${g.p.length > 8 ? ' class="futatsu"' : ''}><h2>${g.na}</h2><ul>${g.p.map(([n, , t]) => `<li><a href="${n}.html" data-p="${n}"${n === p.name ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></div>`).join('\n')}
</nav>
</div>
</div>`;
};

// 足。棚の続き
export const ashi = (p, H) => `<footer class="ashi"><div class="naka">
<div><p class="f-na">佐藤健司公認会計士事務所</p>
<p class="soe">京都市　<span class="nb">公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
<p class="soe"><span class="nb">公認会計士法と</span><span class="nb">税理士法による</span><span class="nb">守秘義務を</span><span class="nb">負っています。</span></p></div>
<ul class="f-omo">${OMO.map(([n, t]) => `<li><a href="${n}.html">${t}</a></li>`).join('')}</ul>
<ul class="f-hoka"><li><a href="sitemap.html">サイトマップ</a></li><li><a href="about.html#terms">お取引にあたって</a></li><li><button type="button" class="f-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul>
</div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="han" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035 .06" numOctaves="2" seed="5" result="y"/><feDisplacementMap in="SourceGraphic" in2="y" scale="2.2" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".9 .7" numOctaves="2" seed="8" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 2.05" result="m"/><feComposite in="s" in2="m" operator="in"/></filter></svg>
</footer>`;
