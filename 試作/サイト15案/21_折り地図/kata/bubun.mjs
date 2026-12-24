// 全ページ共通の部分：頭・包み・メニュー・足。文は共通の正本（H.K と各ページの JSON）から取る
// 包みの絵は、js/ori.js（画面と同じ計算）で書き出しのときに作る。だから JS が無くても見える
import { existsSync, readFileSync } from 'node:fs';
await import(new URL('../js/ori.js', import.meta.url).href);
const ORI = globalThis.ORI;
import { KAKI, COPY } from './kotoba.mjs';

export const an = {
  no: '21', na: '折り地図', dai: KAKI + COPY,
  mie: '深い臙脂の面に、同じ色の紙が小さく折りたたまれて置いてあり、角が1つだけ浮いている。送るか引くと、縦も横も一度にひらいて、大きな1枚になる。',
  themeColor: '#641d35', colorScheme: 'light',
  // 地の色。後ろの link は、本文（#main）を読み終えるまで最初の1枚を描かせない印（ページの切り替わりで、白い紙だけが先に見えるのを防ぐ）
  bg: '#fdfcfc}</style>\n<link rel="expect" href="#ashi" blocking="render">\n<style>:root{',
  fonts: ['https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@200;300;400;500&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/ori.js', 'js/kihon.js'],      // ori-e.js と ori-hiraku.js は、触れたときに kihon.js が読む
};
export const IRO = { omote: '#74243d', ura: '#e9d6dc', ji: '#ead5db', kage: '#26030f' };

// ── 包み：1面の数が、中身の量で決まる ──────────────────────
// 見取りの1枚：節＝列、節の中の見出し＝その下の面、面の高さ＝字数。だから、36ページの包みは1つずつ形が違う。文はすべて、そのページの正本から
const hirou = (s, H) => {
  const o = [], t = x => H.text(typeof x === 'string' ? x : '').trim(), ire = x => { x = t(x); if (x && x.length <= 26 && !o.includes(x) && x !== t(s.title)) o.push(x); };
  for (const b of s.blocks || []) {
    if (b.type === 'steps' || b.type === 'compare') (b.items || []).forEach(i => ire(i.title));
    if (b.type === 'faq') (b.items || []).forEach(i => ire(i.q)); if (b.type === 'dl') (b.items || []).forEach(i => ire(i.dt)); if (b.type === 'h') ire(b.html); if (b.type === 'links') (b.items || []).forEach(i => ire(i.t));
  }
  return o;
};
export const mitori = (p, H) => {
  const S = p.sections.filter(s => s.id && s.title), n = Math.max(3, Math.min(8, S.length)), R = S.slice(0, 8).map(s => hirou(s, H).slice(0, 4)), m = 1 + Math.max(2, ...R.map(r => r.length));
  return { n, m, a: Math.round((96 + Math.min(84, (p.jisuu || 0) / 110)) * 100) / 100, S: S.slice(0, 8), R };
};
const e1 = x => Math.round(x * 10) / 10;
// 包みの絵。箱の中のどこに、どの大きさで置くかは、画面で動く方（ori-hiraku.js）と同じ式
export const tsutsumiE = (k, w, h, id, iro = IRO, z = {}) => `<svg class="tsutsumi-e" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">${ORI.e(k, { p: 0, cx: w / 2, cy: h / 2, shaku: ORI.osameru(k, w, h), katamuki: ORI.MIRU, kyori: 9, id, ...iro, ...z })}</svg>`;

// 角の先が、箱の何％の所にあるか。写した絵があるページは、写したときの値（kata/tsutsumi.json）
const utsushi = (() => { try { return JSON.parse(readFileSync(new URL('./tsutsumi.json', import.meta.url), 'utf8')); } catch { return {}; } })();
const kado = (k, w, h) => { const o = k.oku(0), T = o.ten, n = T.length - 3, q = ORI.gamen(ORI.kamera({ cx: w / 2, cy: h / 2, shaku: ORI.osameru(k, w, h), katamuki: ORI.MIRU, kyori: 9 }), [T[n], T[n + 1], T[n + 2]]); return [q[0] / w * 100, q[1] / h * 100]; };

const tsutsumi = (p, H) => {
  if (p.name === 'index' || p.name === 'contact') return '';
  const { n, m, a, S, R } = mitori(p, H), haba = Math.min(200, 1296 / n), k = ORI.kami({ retsu: n, dan: m, h: a / haba }), u = utsushi[p.name];
  const kami = `<div class="kami mitori" style="--n:${n};--m:${m};--a:${a}px"><p class="vh">${p.mijikai}</p><ol>${S.map((s, i) => `<li><a href="#${s.id}"><span class="m-no">${i + 1}</span><span class="m-dai">${H.dai(s.title, s.kire)}</span></a>${R[i].map(t => `<span class="m-ko">${t}</span>`).join('')}</li>`).join('\n')}</ol></div>`;
  const e = u && existsSync(new URL(`../img/tsutsumi/${p.name}.webp`, import.meta.url)) ? `<img src="img/tsutsumi/${p.name}.webp" width="816" height="816" alt="">` : tsutsumiE(k, 300, 300, 'ts');
  return `<div class="tsutsumi-waku"><div class="tsutsumi"><div class="tsutsumi-ba">${e}</div>
<button class="tsumami" type="button" style="${(([x, y]) => `--tx:${(x / 100).toFixed(3)};--ty:${(y / 100).toFixed(3)}`)(u ? [u.x, u.y] : kado(k, 300, 300))}" aria-expanded="false" aria-controls="hirogari" aria-label="${H.attr(p.mijikai)}を、1枚で見る"><span aria-hidden="true">1枚で見る</span></button></div></div>
<div class="hirogari" id="hirogari" role="dialog" aria-modal="true" aria-label="${H.attr(p.mijikai)}" hidden><div class="hirogari-naka">${kami}
<button class="tsumami tsumami-ura" type="button" aria-expanded="true" aria-controls="hirogari" aria-label="とじる"></button><button class="tojiru" type="button">とじる</button></div></div>`;
};

// ── 頭 ───────────────────────────────────────────
const NAV = ['services', 'about', 'journal', 'auditor'];
// 事務所名の前の、小さな紙。読み進むと、ひらいていく（kihon.js が描き直す）
const inshi = () => { const k = ORI.kami({ retsu: 4, dan: 3, h: 1.1 }); return `<svg class="inshi" viewBox="0 0 40 30" width="40" height="30" aria-hidden="true" focusable="false">${ORI.e(k, { p: .02, cx: 20, cy: 17, shaku: 10.5, katamuki: 34, kyori: 9, ...IRO, kage: '', omote: '#a64a69', heri: .9, sen: .5 })}</svg>`; };
export const atama = (p, H) => {
  const h = H.K.header, na = Object.fromEntries(h.nav.items.map(i => [H.saki(i.href || '').replace('.html', ''), i.t])), oya = p.kumi ? p.kumi.oya : null;
  const koko = p.name === 'index' || !p.kumi ? '' : `<p class="atama-koko"><span class="vh">いまいる場所：</span><span>${p.kumi.na}</span>${p.name === oya ? '' : `<b>${p.mijikai}</b>`}</p>`;
  return `<header class="atama" id="atama"><div class="atama-naka">
<a class="atama-na" href="index.html">${inshi()}<span class="atama-ji"><span>${h.logo.ja}</span><span lang="en">Kenji Sato CPA Office</span></span><span class="vh"> ${h.logo.label.split(' ').pop()}</span></a>
${koko}
<nav class="atama-nav" aria-label="${H.attr(h.nav.label)}">${NAV.map(n => `<a href="${n}.html" data-p="${n}"${p.name === n ? ' aria-current="page"' : oya === n ? ' aria-current="true"' : ''}>${na[n]}</a>`).join('')}</nav>
<button class="atama-menyu" type="button" aria-expanded="false" aria-controls="menyu"><i aria-hidden="true"></i><span>メニュー</span></button>
${p.name === 'contact' ? '' : `<a class="tobira" href="contact.html#form" data-p="contact">${H.K.footer.contact}</a>`}
</div></header>
${tsutsumi(p, H)}`;
};

// ── メニュー：面＝ページ、2段＝1つの種類。7列×6段の1枚（スマホは2列） ────────────────
export const menyu = (p, H) => {
  const [g, n, ...hoka] = H.KUMI, men = ([na, , t]) => `<li>${H.link(na, `<span>${H.nb(t)}</span>`, { ima: p.name })}</li>`, kara = c => `<li class="kara ${c}" aria-hidden="true"><i></i></li>`;
  const dan = (na, l, ato) => `<h2 class="vh">${na}</h2><ul>${l.map(men).join('\n')}${ato}</ul>`;
  return `<div class="menyu" id="menyu" role="dialog" aria-modal="true" aria-label="全ページの一覧"><div class="menyu-naka">
<form class="sagasu" role="search"><label for="sagasu-ran">探す</label><input id="sagasu-ran" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="sagasu-kekka"><p class="sagasu-kazu" role="status" aria-live="polite"></p></form>
<ul class="sagasu-kekka" id="sagasu-kekka" aria-label="見つかったページ" hidden></ul>
<nav class="menyu-chizu" aria-label="全ページの一覧">${dan(g.na, g.p, kara('sp pc'))}
${dan(n.na, n.p, kara('sp pc'))}
${dan(hoka.map(k => k.na).join('・'), [['index', '', 'トップページ'], ...hoka.flatMap(k => k.p)], kara('pc').repeat(4))}</nav>
<button class="menyu-toji" type="button">閉じる</button></div></div>`;
};

// ── 足 ───────────────────────────────────────────
const mamoruBun = H => { let s = ''; JSON.stringify(H.P.office.sections, (k, v) => { if (v && v.dt === '守秘義務' && !s) s = H.text(v.dd); return v; }); return s.split('。')[0] + '。'; };
export const ashi = (p, H) => {
  const f = H.K.footer, l = f.legal;
  return `<footer class="ashi" id="ashi"><div class="ashi-naka">
<p class="ashi-na"><a href="index.html" aria-label="${H.attr(f.logo.label)}">${f.logo.ja}</a></p>
<p class="ashi-moto"><span class="nb">京都市</span>　<span class="nb">公認会計士登録番号 40449</span>　<span class="nb">近畿税理士会 所属</span></p>
<p class="ashi-mamoru">${mamoruBun(H)}</p>
<ul class="ashi-saki">${f.cols.map(c => `<li><a href="${H.attr(c.href)}">${c.t}</a></li>`).join('')}${p.name === 'contact' ? '' : `<li><a href="contact.html#form">${f.contact}</a></li>`}${l.links.map(i => `<li><a href="${H.attr(i.href)}">${i.t}</a></li>`).join('')}</ul>
<p class="ashi-soko"><button class="tomeru" type="button" data-ks-tomeru aria-pressed="false">動きを止める</button><span>${l.copy}</span></p>
<a class="ue" href="#top" aria-label="このページの先頭へ"><i aria-hidden="true"></i></a>
</div></footer>`;
};
