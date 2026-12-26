// 頭・メニュー・足と、下層で共用する部品（最初の1画面・節・終わり・小さな輪）。使い方は kimari.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as KOTOBA from './kotoba.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const aru = f => fs.existsSync(path.join(DIR, 'img', f)) && fs.statSync(path.join(DIR, 'img', f)).size > 0;
const L = x => x || [];

export const an = {
  no: '18', na: '答え', dai: KOTOBA.dai,
  mie: '澄んだ灰色の明るい部屋に、深い藍のガラスの大きな「？」が1つ。どのページも、1つの問いで始まる。',
  themeColor: '#E9ECEE', bg: '#E9ECEE', colorScheme: 'light',
  fonts: ['https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@900&family=Zen+Kaku+Gothic+New:wght@500;700&display=swap'],
  css: ['css/kihon.css'], js: ['js/kyotsu.js', 'js/urushi.js', 'js/kihon.js'],
};

// ── 文の道具 ──────────────────────────────
const moji = s => String(s ?? '').replace(/<[^>]+>/g, '');
// 終わりの「。」「？」を、読み上げだけに残す（目には、黒い「？」「。」が見える）
export const shimeru = s => String(s ?? '').replace(/([。？?])\s*$/, '<span class="vh">$1</span>');
// 問いかけの文だけ、句点をわずかに大きく。タグの中と、図・欄の中には触らない
export const toikake = html => { let tobasu = 0; return String(html).split(/(<[^>]+>)/).map(t => { if (t[0] === '<') { if (/^<(svg|textarea|button|h[1-6]|summary|title)\b/i.test(t)) tobasu++; else if (/^<\/(svg|textarea|button|h[1-6]|summary|title)>/i.test(t)) tobasu = Math.max(0, tobasu - 1); return t; } return tobasu ? t : t.replace(/([^。]*か)。/g, (m, b) => { const k = b.length <= 9 ? b : owariGo(b); return kk(b, k, '<span class="k-maru">。</span>'); }); }).join(''); };
// 文の終わりを、言葉の切れ目でひとかたまりにする（最後の行に1〜2字だけが落ちない。言葉の途中でも切れない）
const kugiru = new Intl.Segmenter('ja', { granularity: 'word' });
export const owariGo = t => {
  const W = [...kugiru.segment(String(t).slice(-44))].map(x => x.segment); let o = '', k = '';
  const TSU = (a, b) => (/[一-龠々]$/.test(a) && /^[一-龠々]/.test(b)) || (/[0-9]$/.test(a) && /^[一-龠々ァ-ヶー]/.test(b)) || (/[ァ-ヶー]$/.test(a) && /^[ァ-ヶー]/.test(b)) || /^(お|ご|各|本|当|全|第|約|も?う|まだ)$/.test(a) || /[（「『【]$/.test(a);      // 前の言葉とひと続きに読む所では、切らない
  for (let i = W.length - 1; i > 0; i--) {
    o = W[i] + o; if (o.length > 15) break; if (/^[、。，）」』ー々ぁぃぅぇぉっゃゅょ・\s]/.test(o) || TSU(W[i - 1], W[i])) continue; k = o;
    if (o.length >= 4 && (/[一-龠々ァ-ヶーA-Za-z0-9]/.test(W[i]) || (W[i].length >= 3 && !/^(しょう|ませ|まし|です|ます)/.test(W[i])))) break;
  }
  return k.length >= 3 ? k : '';
};
// くくった所のすぐ前の言葉も、途中で切らない
const kk = (t, k, ushiro = '') => { const mae = t.slice(0, t.length - k.length), n = owariGo(mae), m = n.length <= 10 ? n : ''; return `${mae.slice(0, mae.length - m.length)}${m ? `<span class="kk">${m}</span>` : ''}<span class="kk">${k}${ushiro}</span>`; };
// 条番号（第343条、第1項、第436条の2）は、行をまたがない。図の中の字は触らない
const jou = html => html.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/).map((x, i, A) => i % 2 || /class="kk"/.test(A[i - 1] || '') ? x : x.replace(/第[0-9]+(?:条|項|号)(?:の[0-9]+)?/g, '<span class="kk">$&</span>')).join('');
export const shimekukuri = html => jou(String(html)).replace(/([^<>]{10,})((?:<\/a>)?(?:<br>|<\/(?:p|li|dd|td|figcaption|strong)>))/g, (m, t0, z) => { const t = t0.trimEnd(), k = /&[a-z#0-9]*;/.test(t.slice(-20)) ? '' : owariGo(t); return k ? kk(t, k) + z : m; }).replace(/([^<>\s])<a ([^>]*)>([^<>]{2,15}<\/a>[）。]{1,3}<\/(?:p|li|dd|td|figcaption)>)/g, (m, x, z, o) => `${x}<a ${/class="/.test(z) ? z.replace('class="', 'class="kk ') : `class="kk" ${z}`}>${o}`);
// リンクだけの段落に印を付ける（1行ぜんぶを、押しやすい高さにする）
export const iki = html => String(html).replace(/(<figure\b[^>]*?) role="group"/g, '$1').replace(/<(p|dd)((?: [^>]*)?)>(<a (?:(?!<\/a>|<(?:p|dd)[ >]).)*<\/a>。?)<\/\1>/gs, (m, tag, z, a) => /class="/.test(z) ? `<${tag}${z.replace('class="', 'class="b-iki ')}>${a}</${tag}>` : `<${tag} class="b-iki"${z}>${a}</${tag}>`);
// 文の終わりの文節に、席や印をくっつける（行の頭に、印だけが落ちない）
export const kuttsukeru = (html, shirushi) => { const h = '<span class="nb">', i = html.lastIndexOf(h); return i >= 0 && html.endsWith('</span>') && !html.slice(i + h.length, -7).includes('<') ? `${html.slice(0, i)}<span class="nb a-owari">${html.slice(i + h.length, -7)}${shirushi}</span>` : html + shirushi; };

// 小さな輪。w：閉じ具合（0〜100）
export const wa = (w = 74) => `<svg class="wa" viewBox="0 0 20 20" width="18" height="18" style="--w:${w}" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" pathLength="100"/></svg>`;
export const tsubu = '<i class="tsubu" aria-hidden="true"></i>';               // 「？」から
export const tsubuHira = '<i class="tsubu tsubu-hira" aria-hidden="true"></i>';  // 少し開いた輪から

// ── そのページで使う、黒い物の絵の名前 ──────────────────────
export const URUSHI_NASHI = new Set(['about', 'profile', 'candidate']);      // 代表のページには、黒い物を置かない
const DAIHYO = { 'gyoumu-ichiran': 'services', gyoumu: 'closing-improvement', note: 'close-faster', 'note-ichiran': 'close-faster', mihon: 'close-faster', soudan: 'services', jimusho: 'services', kansayaku: 'services', shirase: 'close-faster', chizu: 'services', nashi: 'closing-improvement' };
const sorotta = n => aru(`ren-${n}.avif`) && aru(`toi-${n}.avif`);
export const e = p => [p.name, DAIHYO[p.shurui], 'index'].find(n => n && sorotta(n)) || 'index';
export const maruE = p => aru(`wa-${p.shurui}.avif`) ? p.shurui : 'top';

// 「？」の置き場所
export const urushi = p => `<div class="u" aria-hidden="true"><picture><source srcset="img/toi-${e(p)}.avif" type="image/avif"><img class="u-e" src="img/toi.webp" alt="" width="720" height="1000" fetchpriority="high" decoding="async"></picture><span class="u-te"></span></div>`;
// 答えの文の終わりの席。ここに「。」が収まる
export const seki = (p, ookii) => `<span class="a-seki" data-seki aria-hidden="true"><picture><source srcset="img/wa-${maruE(p)}${ookii ? '' : '-s'}.avif" type="image/avif"><img src="img/wa.webp" alt="" width="${ookii ? 560 : 120}" height="${ookii ? 560 : 120}" decoding="async"></picture></span>`;

export const toiBun = p => KOTOBA.saisho[p.name] || p.hensyu.saisho_no_toi;
const nagai = p => [...moji(toiBun(p) + p.hensyu.shuyaku)].length > 60 ? ' data-nagai' : '';      // 問いと答えが長いページ（スマホで「？」を少し小さくする）
const nagasa = s => { const n = [...moji(s)].length; return n <= 20 ? 's' : n <= 38 ? 'm' : 'l'; };
// 2つの文でできた問い・答えは、文ごとに行を改める
const bun = (s, H, owari) => { const B = String(s).split(/(?<=。)(?=[^。])/); return B.map((b, i) => { const h = i < B.length - 1 ? H.nb(b) : owari(H.nb(b)); return B.length > 1 ? `<span class="bun">${h}</span>` : h; }).join(''); };
const nagasaA = p => { const n = [...moji(p.hensyu.shuyaku)].length; return n <= 28 ? 's' : n <= 32 ? 'm' : n <= 44 ? 'l' : 'l3'; };      // 答えの長さ。l3 は3行に組む
export const toi = (p, H, nokosu) => { const t = toiBun(p), o = !nokosu && /か[。？?]$/.test(t); return bun(o ? t.slice(0, -1) : t, H, h => h + (o ? `<span class="vh">${t.slice(-1)}</span>` : '')); };
export const kotae = (p, H, s) => { const a = p.hensyu.shuyaku, o = /。$/.test(a); return bun(o ? a.slice(0, -1) : a, H, h => kuttsukeru(h, (o ? '<span class="vh">。</span>' : '') + s)); };

// 題。英語が大きいページは、日本語のほうを題にする（英語は読み上げと検索のために残す）
const daiSoe = (p, h) => { h = h.replace(/（([^（）<>]*)<\/span><span class="nb">([^（）<>]*)）/g, '（$1$2）'); return /^sample-/.test(p.name) ? h.replace(/<span class="nb">(説明用サンプル<\/span><\/h1>)/, ' <span class="nb d-soe">$1') : p.name === 'candidate' ? h.replace('<span class="nb">佐藤 健司</span>', '<span class="nb d-na">佐藤 健司</span> ') : h; };      // 題の中の、名前と肩書き・見本の断りを、字の間で分ける
export const dai1 = (p, H) => daiSoe(p, dai0(p, H));
const dai0 = (p, H) => { const h = p.hero; return h.enMain && h.h1 ? `<h1 class="d-dai">${H.dai(h.h1, h.h1Kire || h.kire)}</h1><p class="vh"><span lang="en">${h.en}</span>${h.vh || ''}</p>` : H.dai1(p); };

// ── 最初の1画面：題 → 問い → 「？」 → 答え ─────────────────
// ima の中身を足すときは o.ue（題の下）・o.shita（答えの下）に HTML を渡す
export const hajimari = (p, H, o = {}) => {
  const nashi = URUSHI_NASHI.has(p.name) || !p.hensyu;
  if (nashi) return `<header class="d-atama h1gamen" data-urushi="nashi" data-nagasa="${p.hensyu ? nagasa(toiBun(p)) : 'm'}"${p.hensyu ? ` data-kotae="${nagasaA(p)}"` : ''}><div class="h-ue">${H.michi(p)}${dai1(p, H)}${o.ue || ''}</div>${p.hensyu ? `<div class="qa"><p class="q">${toi(p, H, true)}</p><p class="a">${bun(p.hensyu.shuyaku, H, h => h)}</p></div>` : ''}${o.shita ? `<div class="h-shita">${o.shita}</div>` : ''}${o.migi || ''}</header>`;
  return `<header class="d-atama h1gamen" data-toi="${e(p)}" data-nagasa="${nagasa(toiBun(p))}" data-kotae="${nagasaA(p)}"${nagai(p)}><div class="h-ue">${H.michi(p)}${dai1(p, H)}${o.ue || ''}</div><div class="qa"><p class="q">${toi(p, H)}</p><p class="a">${kotae(p, H, seki(p, true))}</p></div>${o.shita ? `<div class="h-shita">${o.shita}</div>` : ''}${urushi(p)}</header>`;
};

// 目次。広い画面では右の端の輪、スマホでは題のならび
export const mokuji = (p, H) => { const m = H.mokuji(p); if (!m.length) return ''; return `<nav class="d-mokuji"${H.at({ id: p.tocId, 'aria-label': p.tocLabel || 'このページの目次' })} data-mokuji><ol>${m.map(t => `<li><a${H.at({ href: t.href })}>${wa(74)}<span>${t.t}</span></a></li>`).join('')}</ol></nav>`; };

// ── 節。終わりに「。」を置く。大きさは、その節の字の量の段。次の余白は、その直径と同じ ───────
const DAN = ['--d3', '--d4', '--d5', '--d6', '--d7'];
const ryou = (p, s, H) => moji(H.blocks(H.naka1(p, s))).replace(/\s/g, '').length + L(s.children).reduce((a, c) => a + ryou(p, c, H), 0);
export const dan = (p, s, H) => { const n = ryou(p, s, H); return DAN[n < 220 ? 0 : n < 480 ? 1 : n < 900 ? 2 : n < 1700 ? 3 : 4]; };
export const setsu = (p, s, H, o = {}) => {
  const i = p.sections.indexOf(s), mae = i > 0 ? p.sections[i - 1] : null, owari = i === p.sections.length - 1;
  const h = iki(shimekukuri(toikake(H.setsu0(p, s)))), st = `style="--m:var(${dan(p, s, H)})${mae ? `;--mae:var(${dan(p, mae, H)})` : ''}"`;
  const k = h.lastIndexOf('</section>'); return h.slice(0, k).replace(/^<section/, `<section ${st}`) + (owari || o.maruNashi || URUSHI_NASHI.has(p.name) ? '' : '<i class="maru" aria-hidden="true"></i>') + '</section>';
};

// 部品の上書き：質問は終わりの「？」が黒い粒、手順は段ごとに閉じていく輪
export const buhinKyotsu = {
  faq: (b, H, moto) => { let k = 0; return moto({ ...b, items: b.items.map(i => ({ ...i, q: shimeru(i.q) })) }).replace(/<details class="t"/g, m => /(か|？|\?)。?$/.test(moji(b.items[k++].q)) ? m : m + ' data-hira'); },
  steps: (b, H, moto) => { const n = b.items.length; return moto({ ...b, items: b.items.map((i, k) => ({ ...i, deco: wa(n < 2 ? 100 : Math.round(42 + 58 * k / (n - 1))) })) }); },
};

// ── ページの終わり：大きな「。」と、次の問い ─────────────────
export const owari = (p, H) => {
  const x = L([p.after.next])[0], q = x && H.saki(x.href).replace(/\.html.*$/, ''), kan = !x && !URUSHI_NASHI.has(p.name) ? H.kankei(p, 1)[0] : null, z = H.P[q] || kan;
  const mon = z && z.hensyu ? `<span class="t-q">${H.nb(toiBun(z))}</span>` : '';
  const t = x ? H.tsugi(p).replace('>Next<', '><span class="vh">Next</span>次のページ<').replace('</a></p>', `${mon}</a></p>`) : kan ? `<p class="d-tsugi">${H.link(kan.name, `<span class="s-fuda">次のページ</span><strong class="s-dai">${H.nb(kan.mijikai)}</strong>${mon}`)}</p>` : '';
  return `<div class="owari"${URUSHI_NASHI.has(p.name) ? ' data-urushi="nashi"' : `><i class="maru maru-o" aria-hidden="true"${z ? '' : ' data-tomari'}></i`}>${t}</div>`;
};
// 答えの文と、まったく同じ段落が、すぐ下の前書きにあるときは、1回だけ見せる
const sou = s => moji(s).replace(/&[a-z]+;|\s/g, '');
export const maegaki = (p, H) => { const h = H.lead(p); return p.hensyu ? h.replace(/<(blockquote|p)\b[^>]*>(?:(?!<\/\1>).)*<\/\1>\s*/gs, m => sou(m) === sou(p.hensyu.shuyaku) ? '' : m) : h; };
// 既定の並び。種類ごとの版面は gyoumu.mjs・yomu.mjs で組みかえる
export const narabi = (p, H, o = {}) => `${hajimari(p, H, o)}
${maegaki(p, H).trim() || p.hero.author || p.hero.dates || p.hero.figure ? `<div class="d-lead">${iki(shimekukuri(toikake(maegaki(p, H))))}${H.chosha(p)}${iki(H.atamazu(p))}</div>` : ''}
${mokuji(p, H)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${iki(H.kanren(p))}
${iki(H.cta(p))}
${owari(p, H)}`;

// ── 頭 ──────────────────────────────────
export const atama = (p, H) => {
  const h = H.K.header, ask = h.nav.items.find(i => i.contact).t;
  return `<header class="atama" id="atama">
<a class="a-na" href="index.html" aria-label="${H.attr(h.logo.label)}"${p.name === 'index' ? ' aria-current="page"' : ''}><span>${h.logo.ja.replace('佐藤健司', '佐藤健司<br>')}</span></a>
${p.name === 'contact' ? '' : `<a class="a-ask" href="contact.html">${ask}</a>`}
<a class="a-menyu" id="menyuBtn" href="#menyu">メニュー${tsubuHira}</a>
</header>`;
};

// ── メニュー：全ページの、題と問い ─────────────────────
const REI = ['残高が合わない', '決算が遅い', '3点セット', 'リース', '社外監査役', '費用'];
export const menyu = (p, H) => {
  const ichi = (n, dai) => { const x = H.P[n]; return `<li>${H.link(n, `<span class="m-dai">${dai}</span>${x && x.hensyu ? `<span class="m-toi">${toiBun(x)}</span>` : ''}${tsubu}`, { ima: p.name })}</li>`; };
  return `<nav class="menyu" id="menyu" aria-label="メニュー">
<form class="sagasu" id="sagasu" role="search" action="sitemap.html"><label for="sg-ran">困っていることの言葉で、ページを探す</label><input class="sg-ran" id="sg-ran" type="search" autocomplete="off" enterkeyhint="search" maxlength="60"><p class="sg-rei">${REI.map(t => `<button type="button">${t}</button>`).join('')}</p><div class="sg-kekka" id="sg-kekka" aria-live="polite"></div></form>
<div class="m-zen">
${H.KUMI.map((k, i) => `<div class="m-kumi" role="group" aria-labelledby="m-na-${i}"><p class="m-na" id="m-na-${i}">${k.na}</p><ul>${k.p.map(([n, s, dai]) => ichi(n, dai)).join('')}${i === H.KUMI.length - 1 ? ichi('index', 'トップページ') : ''}</ul></div>`).join('\n')}
</div>
</nav>`;
};

// ── 足 ──────────────────────────────────
export const ashi = (p, H) => {
  const f = H.K.footer, g = f.legal;
  return `<footer class="ashi" id="ashi">
<a class="as-na" href="index.html" aria-label="${H.attr(f.logo.label)}">${f.logo.ja}</a>
<nav class="as-kumi" aria-label="主なページ">${f.cols.map(c => `<div><p class="as-dai"><a href="${H.saki(c.href)}">${c.t}</a></p><ul>${c.items.map(i => `<li><a href="${H.saki(i.href)}">${i.t}</a></li>`).join('')}</ul></div>`).join('')}</nav>
<div class="as-soko"><span>${g.copy}</span>${g.links.map(i => `<a href="${H.saki(i.href)}">${i.t}</a>`).join('')}<button class="as-tomeru" type="button" data-ks-tomeru aria-pressed="false">動きを止める</button><span class="as-by">${g.by.pre}<a href="${H.saki(g.by.href)}">${g.by.t}</a></span></div>
</footer>`;
};
