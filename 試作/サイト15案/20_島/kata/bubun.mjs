// 島：この案の設定と、全ページで同じ頭・メニュー・足。
// 見た目は css/kihon.css、動きは js/kihon.js、島と水は js/shima.js、決まりは kata/kimari.md。
import { dai } from './kotoba.mjs';
export const an = {
  no: '20', na: '島', dai,
  mie: '深い水の中から白い島が4つだけ持ち上がり、下へ送ると水が引いて、残りの島も順に現れる。',
  themeColor: '#052b50', colorScheme: 'light',
  bg: '#fcfcfd}</style>\n<link rel="expect" href="#menyu" blocking="render">\n<style>:root{',     // 本文がそろうまで最初の1枚を描かせない（切り替わりの途中に、空の紙が見えないように）
  fonts: ['https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;500&family=IBM+Plex+Sans+JP:wght@300;400;500&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/shima.js', 'js/kihon.js'],
};

// ── 島の材料 ───────────────────────────────
// 節ごとの [高さ, 字数, 節の id]。高さは、節の中にあるもの（表・図・手順・結論の言葉）で決まる。字数は、正本の文字を数えたもの
const jisuu = x => (JSON.stringify(x).replace(/<[^>]+>/g, '').match(/[\u3005-\u30ff\u3400-\u9fff\uff10-\uff5a]/g) || []).length;
const aruka = (s, re) => re.test(JSON.stringify([s.blocks, (s.children || []).map(c => c.blocks)]));
export const mine = (p, H) => {
  const S = p.sections.filter(s => s.title), r = H.tane(p.name + 'mine');
  return S.map((s, i) => {
    let t = 9 + (aruka(s, /"type":"(table|figure)"/) ? 2.5 : 0) + (aruka(s, /"type":"(steps|compare)"/) ? 2 : 0) + (/目指す|結論|手順|流れ|進め方|まず|どこから|最初|残る/.test(s.title) ? 2.5 : 0) + (i === 0 ? 1.5 : 0) + r() * 1.2;
    return [Math.round(Math.min(17.4, t) * 10) / 10, jisuu([s.title, s.blocks, s.children]), s.id || ''];
  });
};
// 頭の島の構図 [名, 数, 左（vw）, 上（svh）]。大きな形はページの中身で決まり、置き場所はページごとに少しずつ違う（kata/kimari.md の6-0）
const KOUZU = { services: ['mitsu', 8], journal: ['rettou', 10], sitemap: ['guntou', 5], 'sample-closing': ['koyomi', 0], 'sample-jsox': ['yattsu', 8], news: ['misaki', 0], contact: ['maru', 0], office: ['hiroi', 1], profile: ['hiroi', 2], candidate: ['hiroi', 3] };
const OKIBA = { oki: [58, 63, 22, 31], hantou: [56, 61, 46, 52], misaki: [60, 63, 22, 30], kaikyou: [57, 62, 19, 22], hiroi: [58.5, 61, 28, 38], hanare: [58, 61, 21, 25], maru: [57, 58, 25, 26], koyomi: [57, 58, 54, 56], mitsu: [58, 59, 21, 22], rettou: [57, 59, 54, 56], guntou: [57, 58, 55, 57], yattsu: [57, 58, 55, 57] };
const ikutsu = (p, t) => (JSON.stringify(p.sections).match(new RegExp(`"type":"(${t})"`, 'g')) || []).length;
export const kouzu = (p, H) => {
  const [k, n] = KOUZU[p.name] || (/^(jimusho|hito)$/.test(p.shurui) ? ['hiroi', 0] : p.shurui === 'kansayaku' ? ['hanare', 0] : ikutsu(p, 'steps') > 2 ? ['hantou', 0] : ikutsu(p, 'table') ? ['misaki', 0] : ikutsu(p, 'figure|compare') ? ['kaikyou', 0] : ['oki', ikutsu(p, 'faq|qa|details')]);
  const r = H.tane(p.name + 'kouzu'), [a, b, c, d] = OKIBA[k], f = (x, y) => Math.round((x + (y - x) * r()) * 10) / 10, z = { k, n, x: f(a, b), y: f(c, d) };
  // 題の幅が広いページは、主役の1文を、題に近づきすぎない高さまで上げる
  const E = p.hero.enMain, L = [...H.text(E ? p.hero.en : p.hero.h1).trim()].reduce((q, c) => q + (/[ -~]/.test(c) ? .5 : 1), 0), G = E ? 2 : nagasa(H.text(p.hero.h1).trim()), haba = Math.min(L * [0, 6.5, 6.5, 5, 4.1][G], [0, 56, 56, 50, 56][G]) + 4.45, gyou = Math.ceil([...p.hensyu.shuyaku].length / 15.4);
  if (c < 40 && haba > z.x - 6) z.y = Math.max(18.4, Math.min(z.y, Math.round(((k === 'hanare' ? 44 : 39.4) - gyou * 5.2) * 10) / 10));
  return z;
};
// 決算日程の見本は、期末から株主総会までの予定日が、そのまま島の位置になる（0＝期末、1＝総会の日）。大きさは、その作業の字数
const hizuke = (p, H) => {
  if (p.name === 'sitemap') return H.KUMI.map((k, i) => [i, k.p.length]);   // サイトマップは、5つの組のページの数だけ、島がある
  if (p.name !== 'sample-closing') return []; const L = [], hiru = o => { if (Array.isArray(o)) o.forEach(hiru); else if (o && typeof o === 'object') { if (o.type === 'table') o.rows.forEach(r => { const m = H.text(r[2].html).trim().match(/^(\d+)月(\d+)日（.）$/); if (m) L.push([Date.UTC(2027, m[1] - 1, +m[2]) / 864e5, [...H.text(r[1].html)].length]); }); else Object.values(o).forEach(hiru); } };
  hiru(p.sections[0]); const a = Date.UTC(2027, 2, 31) / 864e5, M = L.filter(x => x[0] >= a), b = Math.max(...M.map(x => x[0])), n = Math.max(...M.map(x => x[1])), f = x => Math.round(x * 1e3) / 1e3; return M.map(x => [f((x[0] - a) / (b - a)), f(Math.sqrt(x[1] / n))]);
};
const nagasa = s => { const n = [...s].length; return n <= 7 ? 1 : n <= 12 ? 2 : n <= 16 ? 3 : 4; };
export const kumiNo = (H, n) => (H.KUMI.find(k => k.oya === n || k.p.some(x => x[0] === n)) || {});

// ── 主役の1文を、二度見せない ─────────────────────────
// 島の上に主役の1文が載る。導入に、それと同じ1文だけの行があるときは、画面には出さない（文は HTML に残す）。page() の最後に通す
// リンクだけの行には、指で押せる高さを足す（字の並びは変えない）
const iku = html => html.replace(/<(p|dd)((?: id="[^"]*")?)>((?:<strong>)?<a [^>]*>(?:(?!<\/?(?:p|dd|a)\b)[\s\S])*<\/a>(?:<\/strong>)?)(。?)<\/\1>/g, '<$1$2 class="b-iku">$3$4</$1>');
export const honbun = (html, p) => {
  html = iku(html).replace(/(<figure [^>]*?) role="group"/g, '$1').replace(/<span class="k-soe">[^<]*<\/span>/g, x => x.replace(/[ァ-ヶー・]*[ァィゥェォッャュョヮ][ァ-ヶー・]*/g, '<span class="nb">$&</span>').replace(/([、（])/g, m => m === '、' ? '、<wbr>' : '<wbr>（'));   // ひとことは、読点とかっこの所で折り返せる。小さいカナのある語は、途中で割らない
  const s = p.hensyu && p.shurui !== 'nashi' ? p.hensyu.shuyaku : '', i = html.indexOf('class="d-lead"'), j = html.indexOf('</header>'); if (!s || i < 0 || j < i) return html;
  const q = [...s].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(?:</?(?:span|wbr|br)[^>]*>|\\s)*');
  const L = html.slice(i, j).replace(new RegExp(`<p([^>]*)>(\\s*${q}\\s*)</p>`), (m, a, b) => `<p${/class="/.test(a) ? a.replace('class="', 'class="onaji ') : a + ' class="onaji"'}>${b}</p>`)
    .replace(new RegExp(`(<br[^>]*>\\s*)(${q})(\\s*</p>)`), '$1<span class="onaji">$2</span>$3');
  return html.slice(0, i) + L + html.slice(j);
};

// ── 頭 ───────────────────────────────────
const ANNAI = [['services', '業務内容'], ['about', '事務所について'], ['journal', '代表ノート'], ['auditor', '社外監査役']];
export const atama = (p, H) => {
  const top = p.name === 'index', kumi = kumiNo(H, p.name), shu = !top && p.hensyu && p.shurui !== 'nashi' ? p.hensyu.shuyaku : '', Z = shu ? kouzu(p, H) : null, hi = Z ? hizuke(p, H) : []; if (hi.length) Z.n = hi.length;
  const navi = ANNAI.map(([n, t]) => H.link(n, `<span>${t}</span>`, { ima: p.name, class: p.name !== n && (kumi.oya === n || kumi.na === t) ? 'k-oya' : undefined })).join('');
  const shima = top ? '' : `
<div class="shima" data-shima${shu ? ' role="region" aria-label="このページの要点"' : ''} data-mine="${H.esc(JSON.stringify(mine(p, H))).replace(/"/g, '&quot;')}" data-nagasa="${p.hero.enMain ? 2 : nagasa(H.text(p.hero.h1).trim())}"${Z ? ` data-kouzu="${Z.k}${Z.n ? ' ' + Z.n : ''}" style="--sx:${Z.x}vw;--sy:${Z.y}svh"` : ''}${hi.length ? ` data-hi="${JSON.stringify(hi)}"` : ''}${Z && Z.k === 'hiroi' ? ' data-w="8.6"' : ''}>${shu ? `<p class="shuyaku"><span data-oka="20">${H.dai(shu)}</span></p>` : ''}</div>`;
  return `<header class="k-atama${Z && Z.k === 'hiroi' ? ' shiro' : ''}">
<a class="k-na" href="${top ? '#top' : 'index.html'}"${top ? '' : ' data-p="index"'}><span class="nb" data-fuchi>佐藤健司公認会計士事務所</span></a>
${top ? '' : `<p class="k-ima" aria-hidden="true">${H.text(p.mijikai)}</p>`}
<nav class="k-nav" aria-label="サイトの案内">${navi}</nav>
${H.link('contact', '<span>お問い合わせ</span>', { ima: p.name, hash: 'form', class: 'k-sou' })}
<a class="k-me" href="#menyu" data-menyu><span>メニュー</span><i aria-hidden="true"></i></a>
</header>${shima}`;
};

// ── メニュー：全部のページが、群島になる ─────────────────────
// よく使う入口ほど高い
const TAKASA = { contact: 19, 'closing-improvement': 18.4, services: 18, 'jsox-ipo': 17.4, about: 17.4, 'ipo-preparation': 17, 'sample-closing': 16.6, 'sample-jsox': 16.4, journal: 16, 'close-faster': 15, 'jsox-guide': 14.6, auditor: 15.4, profile: 14 };
export const menyu = (p, H) => {
  const r = H.tane('menyu');
  const kumi = H.KUMI.map(k => `<section class="z-kumi"><h2>${k.na}</h2><ul>${k.p.map(([n]) => `<li>${H.link(n, H.P[n] ? H.P[n].mijikai : undefined, { ima: p.name, at: { 'data-taka': TAKASA[n] || Math.round((7 + r() * 5) * 10) / 10 } })}</li>`).join('')}</ul></section>`).join('\n');
  return `<nav class="k-zen" id="menyu" aria-label="メニュー">
<div class="z-umi" aria-hidden="true"></div>
<div class="z-riku">
<form class="z-sagasu" role="search" action="sitemap.html"><label for="z-q">探す</label><input id="z-q" type="search" autocomplete="off" enterkeyhint="search"></form>
<ol class="z-kekka" id="z-kekka" hidden></ol><p class="z-shirase" role="status"></p>
<div class="z-ichiran">${kumi}</div>
</div>
<button class="z-toji" type="button">閉じる</button>
</nav>`;
};

// ── 足 ───────────────────────────────────
export const ashi = (p, H) => {
  const F = H.K.footer;
  return `<footer class="k-ashi">
<div class="k-ashi-e" aria-hidden="true"></div>
<div class="k-ashi-naka">
<p class="k-ashi-na"><a href="${p.name === 'index' ? '#top' : 'index.html'}">${F.logo.ja}</a><span lang="en">${F.logo.en} CPA Office</span></p>
<p class="k-ashi-shikaku"><span class="nb">京都市</span><span class="nb">公認会計士登録番号 40449</span><span class="nb">近畿税理士会 所属</span></p>
<nav class="k-ashi-an" aria-label="サイトの案内（下）">${F.cols.map(c => `<div><p>${H.a(c)}</p><ul>${c.items.map(i => `<li>${H.a(i)}</li>`).join('')}</ul></div>`).join('')}</nav>
<div class="k-ashi-shita"><p>${F.legal.by.pre}${H.a(F.legal.by)}</p><ul>${F.legal.links.map(i => `<li>${H.a(i)}</li>`).join('')}</ul><button type="button" class="k-tomeru" data-ks-tomeru aria-pressed="false">動きを止める</button><p class="k-ashi-c"><small>${F.legal.copy}</small></p></div>
</div>
</footer>`;
};
