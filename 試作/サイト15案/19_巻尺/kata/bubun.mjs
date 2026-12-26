// 頭・メニュー・足。全部のページに同じ形で入る（共通/kakidashi.mjs が呼ぶ）
await import('../js/hagane.js'); const HG = globalThis.HG;
export const an = {
  no: '19', na: '巻尺', dai: 'どこで止まったか、測れる。',
  mie: '深い緑の面に、平たい白い鋼の目盛りがまっすぐ渡る。目盛り32個分の長さが、そのまま大きな字「ここまで」の幅になって立つ。緑と鋼の白の配色。',
  themeColor: '#0e3a2c', bg: '#fcfcf9', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600&family=IBM+Plex+Sans+JP:wght@400;600&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/hagane.js', 'js/kihon.js'],
};

const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役'], ['contact', 'お問い合わせ', 'form']];

export function atama(p, H) {
  const oya = p.kumi && p.name !== 'sitemap' ? p.kumi.oya : ''; // サイトマップは、どの組にも入らない
  return `<header class="atama" id="atama"><div class="at-naka">
<a class="at-na" href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}><span class="at-ja"><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></span><span class="at-en" lang="en">Kenji Sato CPA Office</span></a>
<nav class="at-nav" aria-label="おもなページ"><ul>
${NAV.map(([n, t, h]) => `<li>${H.link(n, `<span>${t}</span>`, { hash: h, class: n === 'contact' ? 'at-soudan' : undefined, at: { 'aria-current': n === p.name ? 'page' : n === oya ? 'true' : undefined } })}</li>`).join('\n')}
</ul></nav>
<a class="at-menyu" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><i class="at-me" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><span class="at-moji">メニュー</span></a>
</div></header>`;
}

// 全部のページを1本の鋼に並べる。1目＝読む時間1分。題の下の線も、同じ1目＝1分
export function menyu(p, H) {
  let n = 0; const kugiri = [], oogiri = [], ichi = {};
  H.KUMI.forEach(k => { oogiri.push(n); k.p.forEach(([na]) => { const f = H.P[na] ? H.P[na].fun : 1; ichi[na] = [n, f]; kugiri.push(n); n += f; }); });
  const ima = ichi[p.name] || [0, 0], o = { kara: 0, made: n, kiri: n, kazoe: 10, haba: 48, futoi: oogiri.slice(1).concat(n) };
  const gyo = (na, t) => `<li>${H.link(na, `<span class="me-dai">${H.esc(t)}</span><span class="me-fun">${ichi[na][1]}<small>分</small></span><i class="me-sen" style="--f:${ichi[na][1]}" aria-hidden="true"></i>`, { ima: p.name, at: { 'data-n': ichi[na][0], 'data-f': ichi[na][1] } })}</li>`;
  return `<nav class="menyu" id="menyu" aria-label="すべてのページ"><div class="me-naka">
<div class="me-hg hg" data-me='${JSON.stringify({ made: n, futoi: o.futoi, kugiri })}' style="--n:${ima[0]};--f:${ima[1]}" aria-hidden="true"><div class="hg-ita">${HG.svg(o).replace('<svg ', `<svg style="--nagasa:${n}" `)}</div><i class="hg-kagi"></i><i class="hg-tsume"></i><p class="me-ima"><span class="me-ima-dai">${H.esc(p.mijikai)}</span><span class="me-ima-fun">${p.kumi ? `読み終わるまで、約${p.fun}分` : ''}</span></p></div>
<form class="me-sagasu" role="search" action="sitemap.html"><label for="me-q">このサイトの中を探す</label><input id="me-q" type="search" autocomplete="off" enterkeyhint="search"><div class="me-kekka" role="status" aria-live="polite"></div></form>
<div class="me-kumi">
${H.KUMI.map((k, i) => `<div class="me-ichi me-${i + 1}"><p class="me-na">${k.na}</p>\n<ul>\n${k.p.map(([na, , t]) => gyo(na, t)).join('\n')}\n</ul></div>`).join('\n')}
</div>
<p class="me-chu">線の長さは、読む時間です。1目が1分。</p>
</div></nav>`;
}

export function ashi(p, H) {
  const f = H.K.footer;
  return `<footer class="ashi midori" id="ashi">
<div class="as-hg" aria-hidden="true"></div>
<div class="as-naka">
<nav class="as-nav" aria-label="ページの案内">
${f.cols.map(c => `<div class="as-kumi"><p class="as-oya"><a href="${c.href}">${c.t}</a></p><ul>${c.items.map(i => `<li><a href="${i.href}">${i.t}</a></li>`).join('')}</ul></div>`).join('\n')}
</nav>
<div class="as-na"><p class="as-ja"><a href="index.html" data-p="index">佐藤健司公認会計士事務所</a></p>
<p class="as-en" lang="en">Kenji Sato CPA Office</p>
<p class="as-toroku">京都市　<span class="nb">公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
<p class="as-mamoru">公認会計士法と税理士法による守秘義務を負っています。</p></div>
<ul class="as-sue"><li><a href="sitemap.html">サイトマップ</a></li><li><a href="about.html#terms">お取引にあたって</a></li><li><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul>
</div>
</footer>`;
}
