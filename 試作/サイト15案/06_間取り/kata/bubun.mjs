// 全ページに共通の、頭（鴨居）・模型・メニュー（家）・足（敷居）。書き出しの道具が、全部の HTML に入れる
import fs from 'node:fs';
import { madori, ie, zu, gyou } from './madori.mjs';
import { DAI, tsunagi } from './kotoba.mjs';
export { madori, ie, zu };
const KOKO = new URL('../', import.meta.url);

export const an = {
  no: '06', na: '間取り', dai: DAI,
  mie: '澄んだ白の地に、朝の日が入る白い建築模型と、濃い紺の平面図。業務や記事のページには、そのページの節を部屋にした間取り図があり、部屋を押すと、その節へ行けます。',
  // 地の色は、kihon.css の --ji が正（ここの値は、css が届かないときの控え。themeColor だけは、値を直に書く）
  // bg には、頭に置く1行も入れる：本文を読み終えてから描き始める（ページの切り替わりで、次の部屋が空のまま見えないように）
  themeColor: '#f4f5f3', bg: 'var(--ji, #f4f5f3)}</style>\n<link rel="expect" href="#ie" blocking="render">\n<style>:root{', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=LINE+Seed+JP:wght@100;400;700;800&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/kihon.js'],
};
// 足の所在・登録・守秘義務は、正本の「事務所案内」と「お問い合わせ」から引く
const yomu = n => JSON.parse(fs.readFileSync(new URL(`../../共通/naiyou/pages/${n}.json`, import.meta.url), 'utf8')), sagasu = (x, f) => { if (!x || typeof x !== 'object') return; if (f(x) !== undefined) return f(x); for (const v of Object.values(x)) { const r = sagasu(v, f); if (r !== undefined) return r; } };
const koumoku = dt => sagasu(yomu('office').sections, x => x.dt === dt ? x.dd : undefined), SHOZAI = koumoku('所在地').split('（')[0], TOUROKU = koumoku('登録').split(/\s*／\s*/), SHUHI = sagasu(yomu('contact').sections, x => typeof x.privacy === 'string' ? x.privacy : undefined).split('。')[0] + '。';
const OMO = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
const r2 = n => Math.round(n * 1000) / 1000;

// 題の大きさ。1字＝1間（l）・4尺半（m）・3尺半（s）。長さで決める
const ookisa = (p, H) => { const h = p.hero; if (h.enMain) return 'l'; const n = [...H.text(h.h1)].length; return n <= 7 ? 'l' : n <= 10 ? 'm' : 's'; };

// 模型に渡す数。間（けん）を1とする
export const atai = M => ({
  S: M.S, W: M.W, D: M.D,
  // 部屋の題は床に寝かせる。斜めから見ると、手前の壁（高さの .73倍）と西の壁の裏が隠れるので、見えている床だけを使う
  h: M.heya.map(q => { const N = q.gawa === 'N', b = q.w - .5, y0 = N ? .14 : .6, t = q.d - y0 - .56; let g = null, s = 0; for (s of [.32, .29, .26, .235, .21, .19]) { g = q.na ? gyou(q.kire, b / s, t / s) : null; if (g) break; } return [q.x, q.y, q.w, q.d, q.id, q.i, g || 0, g ? s : 0, N ? 0 : 1, q.ji, q.na, r2(q.x + q.w / 2 + .07), r2(q.y + y0 + t / 2)]; }),
  k: M.hako.map(q => [q.x, q.y, q.w, q.d].map(r2)), t: M.to.map(t => [t.x, t.y, t.w, t.m, t.k, t.tate ? 1 : 0, t.h]), m: M.mado.map(m => [m.tate, m.c, m.f, m.t]),
});

// 無いページ（404）：家の図面の、空いている所に、破線だけの部屋
const nashi = H => { const Z = ie(H), U = 40, x = Z.W - 5, y = Z.D - 3.5; return zu(Z, { U, cls: 'mz-ie', id: 'mz' }).replace('</svg>', `<g class="z-nashi"><path d="M${x * U} ${y * U}h${4.5 * U}v${3 * U}h${-4.5 * U}z"/><path class="z-nashi-to" d="M${(x + 1) * U} ${y * U}v${-.5 * U}M${(x + 1) * U} ${(y - .5) * U}A${.5 * U} ${.5 * U} 0 0 1 ${(x + 1.5) * U} ${y * U}"/></g></svg>`); };

export const atama = (p, H) => {
  const top = p.name === 'index', oya = p.kumi ? p.kumi.oya : '', M = top ? null : madori(p, H), ima = n => n === p.name ? ' aria-current="page"' : n === oya ? ' aria-current="true"' : '';
  return `<header class="kamoi">
<a class="ka-na" href="${top ? '#top' : 'index.html'}"><b>佐藤健司公認会計士事務所</b><span lang="en">Kenji Sato CPA Office</span></a>${top ? '' : `<span class="ka-koko" aria-hidden="true">${H.esc(p.mijikai)}</span>`}
<nav class="ka-michi" aria-label="メニュー">
${OMO.map(([n, t]) => `<a href="${n}.html"${ima(n)}><span>${t}</span></a>`).join('\n')}
<a class="tobira ka-toi${top || p.shurui === 'nashi' ? ' kakureru' : ''}" href="contact.html#form"${p.name === 'contact' ? ' aria-current="page"' : ''}><span>お問い合わせ</span></a>
</nav>
${M ? `<button class="ka-ima" type="button" data-ima-zu aria-expanded="false" hidden><span class="vh">このページの間取り</span></button>\n` : ''}<a class="ka-ie" href="#ie" data-ie-aku><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 2h20v3H5v5h7v3H5v6h14v-6h-2v-3h5v12H2z"/></svg><span>メニュー</span></a>
</header>${top ? '' : `
<div class="mokei${M ? '' : ' mokei-nashi'}" data-dai="${ookisa(p, H)}" data-mokei aria-hidden="true">
<div class="mo-e">${M ? zu(M, { U: 96, fuda: true, id: 'mz' }) : nashi(H)}</div>
${M ? `<p class="mo-tsubo"><i style="--w:${r2(M.W)}"></i>${M.S}字</p>\n<script type="application/json" id="mokei-atai">${JSON.stringify(atai(M)).replace(/</g, '\\u003c')}</script>` : ''}
</div>`}`;
};

// 全ページ。JSありでは引き戸のように右から開く。JSなしでは、足の上に一覧だけが並ぶ。家の図面（img/ie.svg）は、開いたときに読む
let kaita = 0;
export const menyu = (p, H) => {
  if (!kaita++) { fs.mkdirSync(new URL('img/', KOKO), { recursive: true }); const Z = ie(H), U = 40; fs.writeFileSync(new URL('img/ie.svg', KOKO), zu(Z, { U, cls: 'mz-ie', yohaku: .75 }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); }
  return `<div class="ie" id="ie" data-ie>
<div class="ie-naka">
<div class="ie-ue"><h2 class="ie-dai" id="ie-dai">メニュー</h2>
<form class="ie-sagasu" role="search" action="sitemap.html" data-sagasu><label for="sagasu">探す</label><input id="sagasu" type="search" autocomplete="off" placeholder="決算短信、評価範囲"></form>
<button class="ie-tojiru" type="button" data-ie-toji>閉じる</button></div>
<div class="ie-zu" data-ie-zu aria-hidden="true"></div>
<p class="ie-ima" data-ie-ima aria-hidden="true"></p>
<div class="ie-kekka" data-kekka aria-live="polite"></div>
<nav class="ie-ichiran" aria-label="ページの一覧">
<div><h3>はじめ</h3><ul><li><a href="index.html" data-p="index"${p.name === 'index' ? ' aria-current="page"' : ''}>トップページ</a></li></ul></div>
${H.KUMI.map(g => `<div class="mune-${g.oya}"><h3>${g.na}</h3><ul>${g.p.map(([n, , t]) => `<li><a href="${n}.html" data-p="${n}"${n === p.name ? ' aria-current="page"' : ''}>${tsunagi(H.nb(t))}</a></li>`).join('')}</ul></div>`).join('\n')}
</nav>
</div>
</div>`;
};

// 足。玄関の土間。表札が、壁に掛かっている
export const ashi = (p, H) => `<footer class="shikii">
<div class="sh-naka">
<address class="sh-tokoro"><p>${[SHOZAI, ...TOUROKU].map(t => `<span class="nb">${t}</span>`).join('　')}</p>
<p>${H.nb(SHUHI)}</p></address>
<ul class="sh-omo">${OMO.map(([n, t]) => `<li><a href="${n}.html"${n === p.name ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
<ul class="sh-hoka"><li><a href="sitemap.html"${p.name === 'sitemap' ? ' aria-current="page"' : ''}>サイトマップ</a></li><li><a href="about.html#terms">お取引にあたって</a></li><li><button type="button" data-ks-tomeru aria-pressed="false">動きを止める</button></li></ul>
</div>
<p class="sh-hyosatsu">佐藤健司公認会計士事務所</p>
</footer>`;
