// 全ページに共通の、頭（事務所名・数式の形の案内と探す欄・お問い合わせ）・下のシート見出し・全ページの表・足。
// 書き出しの道具が、全部の HTML に入れる。見た目は css/kihon.css、動きは js/kihon.js。使い方は kimari.md
import { moshi, tsuzuki } from './kotoba.mjs';
export const an = {
  no: '01', na: '跳べる', dai: tsuzuki,
  mie: '見慣れた表計算の白いシートが、会社を受けとめる藍の網になる。上に数式の形の案内と探す欄、下にシートの見出しが並ぶ。',
  themeColor: '#0A4EA0', bg: '#ffffff', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};

// 事務所の印：糸と、四角
export const shirushi = c => `<svg class="shirushi${c ? ' ' + c : ''}" viewBox="0 0 32 32" aria-hidden="true"><path d="M0 19H6C11.5 19 11 26 16 26S20.5 19 26 19H32" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 8h8v8h-8z" fill="currentColor"/></svg>`;

// ── 題の割り付け。文節の切れ目だけで n 行に割ったとき、いちばん長い行が何字になるかを数え、字の大きさの元にする ──
const haba = s => [...s].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? .6 : 1), 0);
function wari(k, gyou) {
  const kouho = new Set(); for (let i = 0; i < k.length; i++) { let s = 0; for (let j = i; j < k.length; j++) kouho.add(s += k[j]); }
  const hairu = w => { let n = 1, s = 0; for (const x of k) { if (x > w + 1e-6) return false; if (s + x > w + 1e-6) { n++; s = x; } else s += x; } return n <= gyou; };
  return [...kouho].sort((a, b) => a - b).find(hairu);
}
// 題を「行 → 文節ごとの字数」に分ける。正本に割り方（h1Lines・h1Kire）があれば、それに従う
function gyouNiWaru(h, H) {
  if (h.enMain) return [[haba(h.en)]];
  const g = h.h1Lines || String(h.h1).split(/<br[^>]*>/).map(x => H.text(x));
  if (!h.h1Kire) return g.map(x => H.kiru(x).map(haba));
  const k = h.h1Kire.map(x => H.text(x));
  return g.map(x => { const r = []; let n = 0; while (k.length && n < x.length) { const s = k.shift(); n += s.length; r.push(haba(s)); } return r; });
}
export function warituke(h, H, shu) {
  const g = shu === 'mihon' ? gyouNiWaru(h, H).slice(0, 1) : gyouNiWaru(h, H), kei = Math.max(...g.map(x => x.reduce((a, b) => a + b, 0)));
  const mitu = (ichi, nagai, max) => { let n = 1; if (kei > ichi) for (n = 2; n < max; n++) if (Math.max(...g.map(x => wari(x, n))) <= nagai) break; return [Math.max(...g.map(x => wari(x, n))), n * g.length]; };
  return { pc: h.h1Lines ? [kei, g.length] : mitu(10.2, 13.2, 3), sp: shu === 'mihon' || shu === 'nashi' ? [kei + .2, g.length] : mitu(7.4, 8.7, 4) };
}

const OYA = [['services', 'message works others samples'], ['about', 'about flow'], ['journal', 'notes'], ['auditor', 'auditor']];     // data-s は、トップのどの場面で濃くするか
const ima = (n, p) => n === p.name ? ' aria-current="page"' : p.kumi && p.kumi.oya === n ? ' aria-current="true"' : '';

export const atama = (p, H) => {
  const top = p.name === 'index', w = top ? null : warituke(p.hero, H, p.shurui), na = Object.fromEntries(H.K.header.nav.items.filter(i => i.href).map(i => [i.href.replace('.html', ''), i.t]));
  const nakama = p.kumi && OYA.some(o => o[0] === p.kumi.oya) ? p.kumi.p.filter(x => x[0] !== p.kumi.oya) : [];
  return `${w ? `<style>:root{--ji:${w.pc[0].toFixed(1)};--ji-gyou:${w.pc[1]};--ji-s:${w.sp[0].toFixed(1)}}</style>\n` : ''}<header class="atama" id="bar" data-atama>
<a class="a-na" href="index.html"${top ? ' aria-current="page"' : ''}>${shirushi()}<b>佐藤健司公認会計士事務所</b><span lang="en">Kenji Sato CPA Office</span></a>
<form class="a-shiki" role="search" action="sitemap.html" data-sagasu>
<span class="a-ref" id="ref" aria-hidden="true">B4</span><span class="a-fx" aria-hidden="true">fx</span>
<span class="a-ima" aria-hidden="true">${top ? `<span class="exp"><span class="f1" id="f1">${moshi}</span><span class="f2"><span id="f2">"${tsuzuki}")</span><i class="caret"></i></span></span>` : `=<b>${p.mijikai}</b><span data-ima></span>`}</span>
<label class="vh" for="sagasu">このサイトの中を探す</label>
<input class="a-ran" id="sagasu" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-expanded="false" aria-controls="kouho" aria-autocomplete="list">
<button class="a-oshi" type="submit">探す</button>
<div class="a-kouho" id="kouho" role="listbox" aria-label="見つかった所" hidden></div><p class="vh" role="status" aria-live="polite" data-kazu></p>
</form>
<a class="a-toi" href="contact.html"${ima('contact', p)}>お問い合わせ</a>
<i class="a-yomi" aria-hidden="true"></i>
</header>
<nav class="tabu" id="tabs" aria-label="シートの見出し">
<a class="tb-zen" href="#menyu" data-menyu data-s="">メニュー</a>
<span class="tb-oya">${OYA.map(([n, s]) => `<a href="${n}.html" data-s="${s}"${ima(n, p)}>${na[n]}</a>`).join('')}</span>${nakama.length ? `
<span class="tb-nakama" data-okuri>${nakama.map(([n, , t]) => `<a href="${n}.html" data-s=""${ima(n, p)}>${t}</a>`).join('')}</span>` : ''}
</nav>`;
};

// 全ページの表。列＝組、行＝ページ。JS があるときは下から持ち上がり、無いときは足の上にそのまま並ぶ
export const menyu = (p, H) => {
  const gyou = ([n, , t]) => `<li><a href="${n}.html"${n === p.name ? ' aria-current="page"' : ''}>${t}</a></li>`;
  return `<div class="menyu" id="menyu" data-menyu-men><div class="n-men">
<div class="n-ue"><h2 class="n-dai" id="n-dai">全ページ</h2><button class="n-toji" type="button" data-menyu-toji>閉じる</button></div>
<nav class="n-hyou" aria-labelledby="n-dai">
${H.KUMI.map(k => `<div class="n-kumi n-${k.oya}"><h3>${k.na}</h3><ul>${(k.oya === 'contact' ? [...k.p, ['index', 'top', 'トップページ']] : k.p).map(gyou).join('')}</ul></div>`).join('\n')}
</nav></div></div>`;
};

// 足。いちばん下の行に、事務所の名が、糸に乗っている
export const ashi = (p, H) => {
  const l = H.K.footer.legal;
  return `<footer class="ashi" id="last"><div class="o-naka">
<p class="o-na" data-noru>佐藤健司公認会計士事務所</p>
<div class="o-shita">
<p class="o-soe"><span class="nb o-ku">京都市</span><span class="nb o-ku">公認会計士登録番号 40449</span><span class="nb o-ku">近畿税理士会 所属</span><br><span class="nb">公認会計士法と</span><span class="nb">税理士法による</span><span class="nb">守秘義務を負っています。</span></p>
<ul class="o-saki">${OYA.map(([n]) => H.K.header.nav.items.find(i => i.href === n + '.html')).map(i => `<li><a href="${i.href}">${i.t}</a></li>`).join('')}</ul>
<ul class="o-saki o-hoka" aria-label="${l.label}">${l.links.map(i => `<li><a href="${i.href}">${i.t}</a></li>`).join('')}<li><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul>
</div>
<p class="o-owari">${l.copy}</p>
</div></footer>`;
};
