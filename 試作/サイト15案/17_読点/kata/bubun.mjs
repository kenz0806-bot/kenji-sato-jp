// 頭・全ページの一覧・足。全部のページに同じ形で入る（共通/kakidashi.mjs が呼ぶ）
import fs from 'node:fs';
import { TSUZUKI, TOP } from './kotoba.mjs';
import { kigou, chiisaiTen, tsumeru, ookiiTen, oya, menwari } from './ten.mjs';
// 頭の字の色。左の名は左上の面、右のリンクは右上の面に合わせる
const jiIro = p => p.name === 'index' ? '' : ` style="${[...menwari(p).slice(0, 2)].map((c, i) => `--k${i + 1}:var(--${c === 'm' ? 'toki' : 'matsu'});--f${i + 1}:var(--${{ m: 'matsu', t: 'toki', k: 'kami' }[c]})`).join(';')}"`;
export const an = {
  no: '17', na: '読点', dai: TSUZUKI,
  mie: '灰みの鴇色の面に、深い松葉色の巨大な読点が1つ。題の2行の読点が、同じ縦の線にそろい、2行めの読点が巨大な点になっている。',
  themeColor: '#DBC5C0', bg: '#F6F1EF', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;600&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/ten.js', 'js/kihon.js'],
};

const NAV = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];

// トップに見えている字が、kotoba.mjs の言葉と同じかを確かめる。ちがえば、書き出しのときに知らせる
function awaseru() {
  const moji = x => x.replace(/<[^>]+>|&nbsp;|\s+/g, ''), t = moji(fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, ''));
  const nai = TOP.filter(s => !t.includes(moji(s))); if (nai.length) console.log(`  × トップの言葉が kata/kotoba.mjs とちがう：${nai.join('／')}`);
}

export function atama(p, H) {
  if (p.name === 'index') awaseru();
  const top = p.name === 'index', o = p.kumi ? p.kumi.oya : '', soudan = p.name === 'contact';
  return `${kigou(p)}
<header class="at" id="at"${jiIro(p)}>
<a class="at-na" href="index.html" data-p="index"${top ? ' aria-current="page"' : ''}><span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span></a>
<nav class="at-nav" aria-label="おもなページ"><ul>
${NAV.map(([n, t]) => `<li>${H.link(n, t, { at: { 'aria-current': n === p.name ? 'page' : n === o ? 'true' : undefined } })}</li>`).join('\n')}
</ul></nav>
${top ? '' : `<p class="at-ima" aria-hidden="true"><span class="at-mae">${oya(p) === '佐藤健司公認会計士事務所' ? '' : oya(p)}</span>${chiisaiTen}<span class="at-ato">${H.esc(p.mijikai)}</span></p>`}
<a class="at-zen" href="#menyu" role="button" aria-expanded="false" aria-controls="menyu"><span class="az-a">メニュー</span><span class="az-b">閉じる</span></a>
<a class="at-sou" href="contact.html#form"${soudan ? ' aria-current="page"' : ''}>お問い合わせ</a>
</header>
<span class="susumi" aria-hidden="true">${chiisaiTen}</span>`;
}

// 全ページが、軸にそろって1列。左に組の名、右に題
export function menyu(p, H) {
  const gyo = (n, t, kumi, hajime) => `<li class="me-gyo${hajime ? ' hajime' : ''}" data-kumi="${kumi}">${H.link(n, `<span class="me-mae"${hajime ? '' : ' aria-hidden="true"'}>${kumi}</span>${chiisaiTen}<span class="me-ato">${H.esc(t)}</span>`, { ima: p.name })}</li>`;
  return `<nav class="me" id="menyu" aria-label="全ページ">
<div class="me-naka">
<form class="me-sagasu" role="search" action="sitemap.html"><label for="me-q">探す</label><input id="me-q" type="search" autocomplete="off" enterkeyhint="search"></form>
<p class="me-kazu" role="status" aria-live="polite"></p>
<ol class="me-kekka" aria-label="探した結果"></ol>
<ul class="me-ichi">
${gyo('index', 'トップページ', 'ホーム', true)}
${H.KUMI.map(k => k.p.map(([n, , t], i) => gyo(n, t, k.na, i === 0)).join('\n')).join('\n')}
</ul>
</div>
</nav>`;
}

// 資格・登録・守秘の文は、正本から取り出す（案の側に写さない）
const kioku = new Map();
const tori = (H, n, re) => { const k = n + re; if (!kioku.has(k)) { const m = JSON.stringify(H.P[n]).match(re); if (!m) throw new Error('正本に見つからない：' + re); kioku.set(k, H.nb(m[0].trim())); } return kioku.get(k); };

export function ashi(p, H) {
  const f = H.K.footer, b = f.legal.by, L = (i, naka) => `<a href="${i.href}"${i.href === p.name + '.html' ? ' aria-current="page"' : ''}>${naka}</a>`;
  return `<footer class="as" id="ashi">
<div class="as-ichi">
${f.cols.map(c => `<section class="as-gyo"><p class="as-oya">${L(c, c.t)}</p><ul>${c.items.map(i => `<li>${L(i, H.nb(i.t))}</li>`).join('')}</ul></section>`).join('\n')}
<section class="as-gyo as-kimari"><p class="as-oya">サイト</p><ul>${f.legal.links.map(i => `<li>${L(i, i.t)}</li>`).join('')}<li><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul></section>
</div>
<div class="as-na">
<p class="as-basho">京都</p>
${ookiiTen(p, { men: 'm' })}
<p class="as-jimusho"><a href="index.html" data-p="index">${tsumeru('<span class="nb">佐藤健司</span><span class="nb">公認会計士事務所</span>').html}</a></p>
<p class="as-kaki"><span class="nb">${b.pre.split('　')[1]}</span>　<span class="nb"><a href="${b.href}" data-p="about">${b.t}</a></span><br><span class="nb">${tori(H, 'office', /公認会計士登録番号[^／"<]*/)}</span>　<span class="nb">${tori(H, 'office', /近畿[^／。"<]*所属/)}</span><br>${tori(H, 'contact', /公認会計士法と[^。"<]*守秘[^。"<]*。/)}</p>
<p class="as-copy">${f.legal.copy}</p>
</div>
</footer>`;
}
