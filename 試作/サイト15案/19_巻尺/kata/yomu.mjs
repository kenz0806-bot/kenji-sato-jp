// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 頭の絵は、そのページの中身（金額・率・日付・順番・数）から長さを決める。鋼の1目は、どのページでも同じ幅
import fs from 'node:fs';
import { dougu, HG } from './hagane.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];

/* ── 0. 助け：頭の絵を組む。位置と長さは、すべて「目」（PC 12px・スマホ 10px）で渡す。sp はスマホの置き方 ── */
const no = v => Math.round(v * 1000) / 1000;
const U = o => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `--${k}:${v}`).join(';');
const x = s => s;
const T = h => String(h ?? '').replace(/<[^>]+>/g, '');
const q = o => JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const L = v => v || [];
// 鋼1本。a 始まり、y 段、n 長さ、h 幅。hidari／migi は画面のはしまで。kara は左はしの値、koyomi・kazoe・bai・futoi・kiri は絵の核と同じ
const ob = (o, naka = '') => {
  const { a = 0, y = 0, n, h = 4, sp, cls = '', hagane, tsume, fuda, hidari, migi, tate, ...d } = o, s = { a, y, n, h }, z = { ...d };
  if (sp) { const { tate: t, a: sa, y: sy, n: sn, h: sh, ...e } = sp; Object.assign(s, { sa, sy, sn, sh }); if (Object.keys(e).length) z.sp = e; }
  if (hidari) z.hidari = 1; if (tate) z.tate = 1; if (sp && sp.tate) z.tatesp = 1;
  return `<div class="y-ob${hidari ? ' y-hidari' : ''}${migi ? ' y-migi' : ''}${tate ? ' y-tate' : ''}${sp && sp.tate ? ' y-tatesp' : ''}${cls ? ' ' + cls : ''}" style="${U(s)}" data-ob="${q(z)}"><div class="y-ita${hagane ? ' y-hagane' : ''}"></div>${tsume ? '<i class="y-tsume"></i>' : ''}${naka}${fuda ? `<span class="y-fuda">${fuda}</span>` : ''}</div>`;
};
// 札。d を渡すと、その長さの引き出し線が下（負なら上）へ出る
const fu = (a, y, html, o = {}) => `<${o.tag || 'span'} class="y-fu${o.cls ? ' ' + o.cls : ''}${o.migi ? ' y-migiyose' : ''}${o.ue ? ' y-spue' : ''}" style="${U({ a: no(a), y, d: o.d, sa: o.sa, sy: o.sy, sd: o.sd })}">${html}</${o.tag || 'span'}>`;
// 彫った数字。w の幅いっぱいに作図する
const su = (moji, o) => `<span class="y-su" style="${U({ a: o.a, y: o.y, w: o.w, h: o.h, sa: o.sa, sy: o.sy, sw: o.sw, sh: o.sh })}">${HG.suSVG({ id: 'y' + o.id, n: 1, moji }, o.w * 12, o.h * 12, o.h * 12 * .134)}</span>`;
// 頭の図を、緑の面の絵にする。文字（題・断り）は、正本の図のまま
const hako = (f, naka, o = {}) => { const alt = f.alt || T((/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(f.svg || '') || [])[1] || '');
  return `<figure class="b-zu m-${f.moto} y-e"${f.id ? ` id="${f.id}"` : ''} role="group" aria-label="${alt.replace(/"/g, '&quot;')}" style="--eh:${o.eh};--es:${o.es}">${L(f.ids).map(i => `<span class="b-id" id="${i}"></span>`).join('')}${f.title ? `<p class="z-dai">${f.title}</p>` : ''}${naka}${f.caption ? `<figcaption>${f.caption}</figcaption>` : ''}</figure>`; };
// 節の終わりに、部品を足す
const tsuke = (h, add) => /<\/div>\s*<\/section>\s*$/.test(h) ? h.replace(/<\/div>\s*<\/section>\s*$/, m => add + m) : h.replace(/<\/section>\s*$/, m => add + m);

/* ── A. 見本2つ・代表ノートの一覧・お知らせ・サイトマップ・404 ── */
const MI = (() => {
const A = s => String(s ?? '').replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;').replace(/"/g, '&quot;');
const link = (f) => `<link rel="stylesheet" href="css/yomu-${f}.css">`, scr = (f) => `<script src="js/yomu-${f}.js" defer></script>`;
const FUZOKU = { 'sample-closing': [link('mihon'), scr('mihon')], 'sample-jsox': [link('mihon'), scr('mihon')], journal: [link('ichiran'), scr('ichiran')], news: [link('ichiran'), scr('ichiran')] };

/* ── 決算スケジュール表：期末日が 0。日数と「次に使う作業」は、表から読む ───────── */
const NA = ['', '決まりの確認', '会計処理の論点', '監査報告の日程', '実地棚卸', '決算整理', '連結パッケージ', '残高の照合', '単体の数値', '連結精算表', '計算書類', '連結計算書類', '決算短信の原稿', '決算短信の発表', '会計監査報告', '監査役会の監査報告', '取締役会の承認', '有価証券報告書の原稿', '内部統制の評価', '総会資料', '招集の通知', '有価証券報告書の提出', '定時株主総会'];
const K0 = HG.hi('2027-03-31');
const sagyou = p => { const o = []; JSON.stringify(p.sections, (k, v) => { if (v && v.type === 'table' && L(v.rowIds)[0] && /^task-/.test(v.rowIds[0])) v.rows.forEach((r, i) => { const h = T(r[2].html), m = [...h.matchAll(/(\d+)月(\d+)日/g)].pop(), n = +v.rowIds[i].slice(5); o.push({ n, na: NA[n], dai: T(r[1].html), hi: h, d: m ? HG.hi(`2027-${m[1]}-${m[2]}`) - K0 : null, tan: T(r[3].html), tsugi: [...r[4].html.matchAll(/#task-(\d+)/g)].map(z => +z[1]), tsugiBun: T(r[4].html), kawari: !r[5].same }); }); return v; }); return o; };
const nitteiE = (p, H) => {
  const S = sagyou(p), ue = S.filter(s => s.d !== null && s.d >= 0), mae = S.filter(s => s.d === null || s.d < 0), dan = [], haba = s => ([...s.na].length * 15 + String(s.n).length * 9 + 22) / 12;
  ue.forEach(s => { let k = 0; while (dan[k] !== undefined && dan[k] + .6 > s.d) k++; s.k = k; dan[k] = s.d + haba(s); });
  let y = -9; ue.forEach(s => { s.sy = y = Math.max(s.d, y + 4.4); });
  const fuda = s => `<a class="h-fuda" href="#task-${s.n}" data-n="${s.n}" style="${U({ d: s.d, k: s.k, sy: s.sy === undefined ? undefined : no(s.sy) })}"><b>${s.n}</b>${s.na}</a>`, s6 = S[12];
  return [`<div class="y-e y-nittei" style="--eh:41;--es:125" data-nittei="${A(JSON.stringify(S.map(({ n, dai, hi, d, tan, tsugi, tsugiBun }) => ({ n, dai, hi, d, tan, tsugi, tsugiBun }))))}">
${su('41', { id: 'yon', a: 0, y: 0, w: 41, h: 20, sa: 0, sy: 0, sw: 24, sh: 14 })}
<p class="h-yomi" aria-live="polite"><strong><span class="h-no">No.${s6.n}</span><span class="h-dai">${s6.dai}</span></strong><span class="h-sub"><span class="h-hi">期末から${s6.d}日　${s6.hi}</span><span class="h-tan">${s6.tan}</span></span><span class="h-tsugi"></span></p>
${ob({ hidari: 1, migi: 1, y: 21, h: 7, tab: 1100, yomi: 'hi', koyomi: '2027-03-31', futoi: [...new Set(ue.map(s => s.d))], ji: [[41, 44]], tane: 'nittei', hagane: 1, tsume: 0, cls: 'h-ita', sp: { tate: 1, a: 0, y: 28, n: 93, h: 5 } }, '<i class="h-sen"></i><i class="y-tsume h-tsume"></i>')}
</div>`, `<div class="y-e h-kasane" role="group" aria-label="22の作業を、期末日からの日数で並べた図" style="--eh:41;--es:125"><svg class="h-hiki" viewBox="0 0 40 910" preserveAspectRatio="none" aria-hidden="true"><path d="${ue.map(s => `M0 ${s.d * 10}L26 ${no(s.sy * 10)}H40`).join('')}"/></svg>
<div class="h-senzai" aria-hidden="true">${ue.map(s => `<i style="--d:${s.d};--k:${s.k}" data-n="${s.n}"></i>`).join('')}</div><div class="h-fudas">${ue.map(fuda).join('')}</div><div class="h-mae">${mae.reverse().map(fuda).join('')}</div>
</div>`]; };

/* ── J-SOXの現状診断：3か月の上に、8つの課題 ─────────────────── */
const kadai = p => p.sections.find(s => s.id === 's3').blocks.find(b => b.role === 'issue').items.map(i => { const m = T((i.a[0].items.find(z => z.dt === '目安') || {}).dd), t = [...m.matchAll(/(\d)(?:〜(\d))?か月目/g)][0]; return { id: i.id, n: +i.no, q: i.q, sub: i.sub, yu: i.io[0].v, m, a: +t[1], b: +(t[2] || t[1]) }; });
const kouteiE = (p, H) => { const K = kadai(p).sort((x, y) => x.a - y.a || (x.n === 3 ? -1 : y.n === 3 ? 1 : 0) || (y.b - y.a) - (x.b - x.a) || x.n - y.n), k0 = K.find(k => k.n === 3);
  return `<div class="y-e y-koutei" role="group" aria-label="8つの課題を、手をつける月に置いた図" style="--eh:30;--es:58">
${ob({ y: 0, a: 0, n: 66, h: 4, kazoe: 22, suji: 0, tane: 'koutei', hagane: 1, tsume: 1, sp: { a: 0, y: 0, n: 34.5, h: 4, kazoe: 1e5 } }, [1, 2, 3].map(i => `<span class="k-tsuki" style="--i:${i - 1}">${i}か月目</span>`).join(''))}
<ul class="k-bo">${K.map((k, i) => `<li style="--i:${i};--p:${k.a - 1};--q:${k.b - k.a + 1}"><a href="#${k.id}" data-n="${k.n}" data-sub="${A(k.sub)}" data-yu="${k.yu}" data-me="${A(k.m)}"><b>${k.n}</b><span>${k.q}</span><i class="k-yu" style="--v:${{ 高: 3, 中: 2, 低: 1 }[k.yu]}"></i></a></li>`).join('')}</ul>
<p class="k-yomi" aria-live="polite"><strong><span class="h-no">No.${k0.n}</span><span class="k-dai1">${k0.q}</span></strong><span class="k-sub">${k0.sub}</span><span class="k-me">優先度　<b>${k0.yu}</b></span><span class="k-me">目安　<b>${k0.m}</b></span></p></div>`; };

/* 表：行に、絞り込みと並べ替えの手がかりを持たせる */
const hyou = (b, H, moto) => { let h = moto(b); if (!/^task-/.test(L(b.rowIds)[0] || '')) return h;
  return h.replace(/<tr id="(task-(\d+))">/g, (m, id, n) => { const r = b.rows[b.rowIds.indexOf(id)]; return `<tr id="${id}" data-tan="${A(T(r[3].html))}"${r[5].same ? '' : ' data-kawari'}>`; }).replace('class="b-hyou"', 'class="b-hyou h-hyou"'); };
const setsu = (p, s, H, h) => {
  if (p.name === 'sample-closing' && s.id === 's3') { const t = []; sagyou(p).forEach(z => z.tan.split('、').forEach(v => { v = v.replace(/4社$/, '').replace('子会社の経理責任者', '子会社'); if (!t.includes(v)) t.push(v); }));
    h = h.replace('<div class="b-toi r-detail">', m => `<form class="h-shibori" hidden><label for="h-tan">担当で絞る</label><select id="h-tan"><option value="">すべての担当</option>${t.map(v => `<option>${v}</option>`).join('')}</select><label class="h-chk"><input type="checkbox" id="h-kawari"><span>前期から変わる作業だけ</span></label><p class="h-ken" role="status"></p></form>${m}`).replace(/class="b-toi r-detail"/, 'class="b-toi r-detail h-toi"').replace(/(<summary><span class="t-toi"><strong class="k-dai">期末から、数値の確定まで)/, '$1').replace(/<details class="t">(<summary><span class="t-toi"><strong class="k-dai">期末から)/, '<details class="t" open>$1'); }
  if (p.name === 'sample-jsox' && s.id === 's3') { const K = kadai(p); K.forEach(k => { h = h.replace(new RegExp(`(<details class="t" id="${k.id}">[\\s\\S]*?<span class="k-soe">[^<]*</span>)`), `$1<span class="k-ko" style="--p:${k.a - 1};--q:${k.b - k.a + 1}">${k.a}${k.b > k.a ? '〜' + k.b : ''}か月目<i></i></span>`); h = h.replace(new RegExp(`(<details class="t" id="${k.id}">[\\s\\S]*?<div class="t-naka">)`), `$1<label class="k-shirushi"><input type="checkbox" data-n="${k.n}"><span>自社にも当てはまる</span></label>`); });
    h = h.replace('<div class="b-toi r-issue">', m => `<fieldset class="k-narabe" hidden><legend>並べ方</legend>${[['no', '番号の順'], ['toki', '手をつける順'], ['yu', '優先度が高いものだけ']].map(([v, t], i) => `<label><input type="radio" name="narabe" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset>${m}`); h = tsuke(h, `<div class="k-kekka" hidden><p role="status"></p><p><a class="b-osu" href="contact.html#form">印を付けた課題を、お問い合わせに書く</a></p></div>`); }
  if (p.name === 'news') h = h.replace(/<dt>(<time datetime="([^"]+)">)?(\d+)\.(\d+)\.(\d+)/g, (m, t, iso, y, mo, d) => `<dt data-hi="${y}-${mo}-${d}">${t || ''}${y}.${mo}.${d}`);
  if (p.name === 'journal') h = h.replace(/<li>(<a href="([a-z0-9-]+)\.html"><span class="s-dai">)/g, (m, a, n) => H.p(n) && /index/.test(h) ? `<li data-na="${n}" style="--f:${H.p(n).fun}">${a}` : m);
  return h; };

/* ── 代表ノート：10本の鋼。長さは読む時間（1分＝6目） ──────────────── */
const noteE = (p, H) => { const g = p.sections.slice(0, 3).map(s => s.blocks.find(b => b.role === 'index').items), O = []; g.forEach((l, i) => l.forEach(t => O.push({ ...t, g: i, f: H.p(t.href.replace('.html', '')).fun }))); const h = O.findIndex(t => /^intercompany/.test(t.href)), z = O[h];
  return `<div class="y-e y-note" style="--eh:27;--es:45;--i:${h}"><div class="n-kushi" role="slider" tabindex="0" aria-label="記事を選ぶ" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="${O.length}" aria-valuenow="${h + 1}" aria-valuetext="${A(z.t)}">${O.map((t, i) => ob({ a: 0, y: no(i * 2.45 + t.g * 1.2), n: t.f * 6, h: 1.75, kazoe: 6, tane: t.href, hagane: i === h ? 1 : 0, tsume: 1, cls: i === h ? 'n-ima' : '', sp: { tate: 1, a: no(i * 3.4 + t.g * .8), y: 0, n: t.f * 3, h: 2.3, kazoe: 3 } }, `<span class="n-f">${t.f}<small>分</small></span>`)).join('')}${g.map((l, i) => { const k = O.findIndex(t => t.g === i); return `<span class="n-g" style="--y:${no(k * 2.45 + i * 1.2)};--x:${no(k * 3.4 + i * .8)}">${p.sections[i].title}</span>`; }).join('')}</div>
<div class="n-yomi" aria-live="polite" data-note="${A(JSON.stringify(O.map(t => [t.href, t.t, t.sub, t.f])))}"><p class="n-hito">${H.dai(z.sub)}</p><p class="n-dai"><a href="${z.href}">${z.t}</a></p><p class="n-fun">読み終わるまで、約<b>${z.f}</b>分</p></div></div>`; };

/* ── お知らせ：日付の所まで、鋼が送られる ───────────────────── */
const shiraseE = (p, H) => { const d = p.sections[0].blocks[0].items.map(i => T(i.dt).split('.').join('-'));
  return `<div class="y-e y-shirase" style="--eh:26;--es:27" data-hizuke="${d.join(' ')}"><span class="y-su" style="--a:0;--y:0;--w:36;--h:12;--sw:30;--sh:10">${HG.suSVG({ id: 'yhi', n: 1, moji: d[0].slice(5).split('-').map(Number).join('.') }, 36 * 12, 144, 19.3)}</span>
${ob({ hidari: 1, migi: 1, y: 15, h: 9, koyomi: d[0], kazoe: 1e5, tane: 'shirase', hagane: 1, tsume: 0, yomi: 'hi', sp: { y: 13, h: 8, kazoe: 1e5 } })}<i class="y-tsume n-tsume"></i></div>`; };

/* ── サイトマップ：吊した鋼。1目盛りが1ページ ─────────────────── */
const chizu = (p, H) => { const J = [[1], [4], [0, 2, 3, 5]]; const kumi = (s, i, r) => { const l = s.blocks[0].items, z = r.length > 1 && i ? 4 : 5.5; return `<section class="c-kumi" data-setsu><h2 class="c-na">${H.dai(s.title)}${s.en ? `<span lang="en">${s.en}</span>` : ''}</h2><div class="c-hako" style="--n:${l.length}">${`<div class="y-ob y-tate y-tatesp c-bo" style="--n:${l.length}" data-ob="${A(JSON.stringify({ tate: 1, tatesp: 1, kazoe: 4, bai: 4, zero: z, kiri: l.length * 4, tane: s.en, sp: { kazoe: 5, bai: 5, kiri: l.length * 5 } }))}"><div class="y-ita"></div></div><i class="y-tsume"></i>`}${H.blocks(s.blocks)}</div></section>`; };
  return `${link('ichiran')}<header class="d-atama y-atama y-sitemap"><div class="d-men midori">${H.michi(p)}<div class="d-na">${H.dai1(p)}</div><div class="d-lead">${H.lead(p)}</div>
<div class="c-zen">${J.map(r => `<div class="c-retsu">${r.map((i, k) => kumi(p.sections[i], k, r)).join('')}</div>`).join('')}</div></div></header>${H.cta(p)}${H.tsugi(p)}${scr('ichiran')}`; };

/* ── 404：目盛りの刷られていない鋼。触れた所だけ、刷られて読める ──────────── */
const nashi = (p, H) => `${link('ichiran')}<header class="d-atama y-atama y-nashi"><div class="d-men midori">${H.michi(p)}<div class="d-na">${H.dai1(p)}</div>
<div class="y-e" style="--eh:12;--es:12">${ob({ hidari: 1, migi: 1, y: 1, h: 9, kiri: -1, tane: '404', hagane: 1, tsume: 0, sp: { y: 1, h: 8 } }, '<div class="m-suri" aria-hidden="true"></div>')}<i class="y-tsume m-tsume"></i></div></div>
<div class="d-ue"><div class="d-lead">${H.lead(p)}</div></div></header>${H.cta(p)}${H.tsugi(p)}${scr('ichiran')}`;
return { FUZOKU, nitteiE, kouteiE, hyou, setsu, noteE, shiraseE, chizu, nashi }; })();

/* ── B. 記事の中の小さな道具。文は、その記事の本文から取る。JavaScript が無いときは出さない（同じことが本文に書いてある） ── */
const DG = (() => {
const A = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const TSUKE = ['<link rel="stylesheet" href="css/yomu-dougu.css">', '<script src="js/yomu-dougu.js" defer></script>'];
const FUZOKU = Object.fromEntries(['intercompany-balances', 'consolidation-package', 'ipo-audit-prep', 'accounting-changes-2027', 'jsox-guide', 'jsox-outsourcing'].map(n => [n, TSUKE]));
const men = (na, dai, naka, o = {}) => `<div class="dg-men midori" data-dg="${na}"${o.d ? ` data-d="${A(JSON.stringify(o.d))}"` : ''}><h3 class="dg-dai">${dai.split(/(?<=、)/).map(t => `<span class="nb">${t}</span>`).join('')}</h3>${naka}<div class="dg-kekka" role="status">${o.kekka || ''}</div>${o.osu === 0 ? '' : `<p class="dg-osu">${o.utsusu ? `<button type="button" class="dg-utsusu">${o.utsusu}</button>` : ''}<a class="dg-okuru" href="contact.html#form">この結果を、お問い合わせに書く</a></p>`}${o.chu ? `<p class="dg-chu">${o.chu}</p>` : ''}</div>`;
const erabi = (na, dai, l, ima) => `<fieldset class="dg-erabi"><legend>${dai}</legend>${l.map((t, i) => `<label><input type="radio" name="${na}" value="${i}"${i === ima ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
// 爪は動かず、鋼のほうが送られる（どの幅でも、測りたい日を手元へ寄せられる）
const okuri = (o, naka = '') => `<div class="ok"${o.tsumamu ? ` role="slider" tabindex="0" aria-label="${A(o.na)}" aria-valuemin="${o.min}" aria-valuemax="${o.max}" aria-valuenow="${o.n}" aria-valuetext="${HG.hizuke(HG.hi(o.koyomi) + o.n, { nen: 1 })}"` : ' aria-hidden="true"'} data-ok="${A(JSON.stringify(o))}" style="--n:${o.n}">${(o.shirushi || []).map(([n, t]) => `<span class="ok-shirushi" style="--m:${n}">${t}</span>`).join('')}<div class="ok-ita"><div class="y-ita"></div></div><i class="y-tsume"></i>${naka}</div>`;

const OKU = {
  // 差の18万円を、1枚ずつ説明していく
  'intercompany-balances/s2': (p) => { const f = p.sections.find(s => s.id === 's3').blocks.find(b => b.type === 'faq').items[0].a.find(b => b.type === 'dl').items;
    return men('zandaka', '片方にだけある請求書を、1枚ずつたどる', `<div class="dg-sa" style="--v:18">${ob({ a: 0, y: 0, n: 54, h: 6, kazoe: 18, bai: 3, tane: 'sa', tsume: 0, sp: { n: 18, kazoe: 6, bai: 1 } })}<i class="y-tsume"></i><span class="dg-fuda" aria-hidden="true"></span></div>
<div class="dg-narabi">${erabi('mai1', '12万円の請求書は、子会社の元帳に', ['期末の残高がある', '翌月に計上されている', '見当たらない'])}${erabi('mai2', '6万円の請求書は、子会社の元帳に', ['期末の残高がある', '翌月に計上されている', '見当たらない'])}</div>`, { utsusu: '尋ね方をコピー', d: f.map(i => [i.dt, T(i.dd)]), chu: '説明のための数値です。' }); },
  // 金額の目盛りに、3つの例を留めておく。閾値の爪を動かすと、理由を書いてもらう所が決まる
  'consolidation-package/s2': () => men('ikichi', '閾値を動かして、理由を書いてもらう所を見る', `<div class="dg-ika"><p class="dg-ima"><span>閾値</span><output>1億円</output></p>
<div class="dg-me">${['10万円', '100万円', '1,000万円', '1億円', '10億円'].map((t, i) => `<span style="--i:${i}">${t}</span>`).join('')}<div class="ik-ita"><div class="y-ob" data-ob="${A(JSON.stringify({ kazoe: 1e5, tane: 'ikichi' }))}"><div class="y-ita"></div></div></div><input type="range" min="0" max="400" step="1" value="300" aria-label="閾値の金額" aria-valuetext="1億円"><i class="y-tsume"></i>
<b class="ik-pin" style="--x:${(Math.log10(80 / 10) * 100).toFixed(1)}">残高<small>80万円</small></b><b class="ik-pin ik-u" style="--x:${(Math.log10(30000 / 10) * 100).toFixed(1)}">売上<small>3億円</small></b></div></div>
<ul class="ik-rei"><li data-man="80"><strong>残高</strong><span>100万円 → 20万円。率では80%、金額では80万円</span><em></em></li><li data-man="30000"><strong>売上</strong><span>100億円 → 103億円。率では3%、金額では3億円</span><em></em></li><li><strong>人件費</strong><span>人員も給与も減っているのに、20%増えている</span><em>金額が閾値に届かなくても、計上や区分に誤りがないかを確かめる</em></li></ul>`, { chu: '説明のための数値です。子会社に説明を求める閾値は、会社が決めます。' }),
  // 決算月と申請期から、4つの期の日付
  'ipo-audit-prep/s1': (p) => { const d = p.sections.find(s => s.id === 's3').blocks.find(b => b.type === 'faq').items[0].a.find(b => b.type === 'dl').items; return men('kisuu', '決算月と、上場を申請する期を選ぶ', `<div class="dg-ran"><label for="dg-tsuki">決算月</label><select id="dg-tsuki">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select><label for="dg-ki">上場を申請する期（N期）</label><select id="dg-ki"></select></div>
<ol class="ki-4">${[3, 2, 1, 0].map(k => `<li${k === 1 || k === 2 ? ' class="ki-kansa"' : ''}><strong>${k ? 'N-' + k : 'N'}期</strong><b class="ki-hi"></b><span>${{ 3: T(d[0].dd), 2: T(d[1].dd).replace(/^/, '期首までに、'), 1: '期首から、' + T(d[3].dd), 0: '上場を申請する期' }[k]}</span></li>`).join('')}</ol>`, { chu: '準備の目安は、日本公認会計士協会が示す標準的な日程です。規則上の期限ではありません。決算期を変えた会社には、当てはまらないことがあります。' }); },
  // 決算月から、最初に適用される年度
  'accounting-changes-2027/s1': () => men('tekiyou', '自社の決算月で、始まる日を見る', `<fieldset class="dg-erabi dg-12"><legend>決算月</legend>${Array.from({ length: 12 }, (_, i) => `<label><input type="radio" name="kessan" value="${i + 1}"${i === 2 ? ' checked' : ''}><span>${i + 1}月</span></label>`).join('')}</fieldset>${okuri({ koyomi: '2027-04-01', n: 0, tane: 'tekiyou' })}
<dl class="te-2"><div><dt><b class="te-ke">決定</b>新リース会計基準、後発事象の会計基準</dt><dd><time class="te-a" datetime="2027-04-01">2027年4月1日</time>に始まる年度の期首から</dd></div><div><dt><b class="te-an">案</b>継続企業の会計基準</dt><dd><time class="te-b" datetime="2028-03-31">2028年3月31日</time>に終わる年度の年度末から</dd></div></dl>`, { chu: '新リース会計基準の早期適用は、2025年4月1日以後に始まる年度から認められています。' }),
  // 是正が終わる日を動かす。期末日と提出日の、どちらまでに入るか
  'jsox-guide/s3': () => men('zesei', '是正が終わる日を動かす', `<p class="ze-hi"><span>是正が終わる日</span><output></output></p>${okuri({ koyomi: '2027-03-31', n: -31, min: -75, max: 100, tsumamu: 1, na: '是正が終わる日', tane: 'zesei', shirushi: [[0, '期末日'], [78, '提出日']], futoi: [0, 78] })}<p class="ze-osu"><button type="button" data-okuru-hi="-7">1週間前へ</button><button type="button" data-okuru-hi="7">1週間あとへ</button></p>`, { chu: '3月決算の例です。提出日は、<a href="sample-closing.html#task-21">決算スケジュール表（架空のB社）</a>の6月17日を置いています。' }),
  // 委託の前に決めること。決めた所まで、鋼が伸びる
  'jsox-outsourcing/s2': () => men('kimeru', '委託の前に、どこまで決めたか', `<div class="ki-bo" style="--v:0">${ob({ a: 0, y: 0, n: 48, h: 5, kazoe: 8, bai: 8, tane: 'kimeru', tsume: 0, sp: { n: 30, kazoe: 5, bai: 5 } })}<i class="y-tsume"></i></div>
<ul class="ki-l">${['専門家の知識と経験', '評価の手続', '評価範囲', '対象期間', 'サンプル件数', '報告に書く内容'].map(t => `<li><label><input type="checkbox"><span>${t}</span></label></li>`).join('')}</ul>`, { utsusu: 'まだのものをコピー', chu: '実施基準が挙げる、専門家を利用するときの留意事項のうち、委託前のものです。' }),
};
return { FUZOKU, okuri, OKU }; })();

const B = (f, r) => L(f.blocks).find(b => b.role === r), li = b => L(b && b.items).map(i => i.html);
const kaku = (f, naka, o = {}) => hako(f, naka, o);          // 頭の図を、緑の面の絵にする

/* ── 1. 頭の絵 ─────────────────────────────── */
const E = {
  // 期末の線をはさんで、判断にかかる時間がどちら側に残るか
  'close-faster': (p, H) => { const f = p.hero.figure, [a, b] = li(B(f, 'bars')); return { e: kaku(f, `${fu(48, 0, `<b>${x(B(f, 'axis').html)}</b>`, { cls: 'y-kimatsu', sa: 18, sy: 7 })}
${ob({ a: 48, y: 8.5, n: 42, h: 5.5, kazoe: 1e5, tane: 'ato', sp: { a: 18, y: 14, n: 19, h: 5 } }, `<span class="y-ji">${a}</span>`)}
${ob({ a: 10, y: 16, n: 46, h: 5.5, kazoe: 1e5, hagane: 1, tane: 'mae', cls: 'y-suberu', tsume: 1, sp: { a: -2, y: 23, n: 24, h: 5 } }, `<span class="y-ji">${b}</span>`)}`, { eh: 25, es: 33, dai: 1 }), cls: ' y-ichi' }; },
  // 会社の鋼は途切れない。委託先の鋼は、始まりと終わりがある
  'closing-outsourcing': (p, H) => { const f = p.hero.figure, [k, i] = f.blocks[0].items, kb = k.blocks.map(b => b.html), v = kb[1].split(/<br\s*\/?>/); return { e: kaku(f, `${ob({ hidari: 1, migi: 1, y: 5, h: 7, hagane: 1, kazoe: 1e5, tane: 'kaisha', tsume: 0, sp: { y: 7, h: 6 } }, `<strong class="y-na">${k.title}</strong>`)}
${ob({ a: 20, y: 15.5, n: 40, h: 5.5, kazoe: 1e5, tane: 'itaku', cls: 'y-ato', tsume: 1, sp: { a: 5, y: 20, n: 22, h: 5 } }, `<strong class="y-na">${i.title}</strong><span class="y-ji">${x(i.blocks[0].html)}</span>`)}
${fu(20, 1, x(kb[0]), { cls: 'y-hiku', d: 19, sa: 5, sy: 1.5, sd: 21 })}${fu(60, 1, x(v[0]), { cls: 'y-hiku', d: 19, sa: 27, sy: 4, sd: 18, migi: 1 })}${fu(84, 1, x(v[1]), { cls: 'y-hiku', d: 3.4, sa: 33, sy: 27, sd: -13, migi: 1, ue: 1 })}`, { eh: 21, es: 30 }) }; },
  // 率なら80対3、金額なら0.2対75。大小が入れ替わる
  'consolidation-package': (p, H) => { const f = p.hero.figure; return { e: kaku(f, `${fu(0, 0, '<b>率</b>', { cls: 'y-kumi', sy: 0 })}
${ob({ a: 0, y: 2.5, n: 80, h: 5, kazoe: 10, tane: 'ritsu', hagane: 1, tsume: 1, yomi: '%', fuda: '80%', sp: { a: 0, y: 3, n: 28, h: 4.4, suji: 0, yomi: 0 } }, `<span class="y-ji">残高</span>`)}
${ob({ a: 0, y: 8.5, n: 3, h: 5, kazoe: 1e5, tane: 'ritsu3', tsume: 1, sp: { a: 0, y: 8.4, n: 1.05, h: 4.4 } }, `<span class="y-soto"><b>3%</b>売上</span>`)}
${fu(0, 15, '<b>金額</b>', { cls: 'y-kumi', sy: 14.6 })}
${ob({ a: 0, y: 17.5, n: .2, h: 5, kazoe: 1e5, tane: 'kin', cls: 'y-ke', sp: { a: 0, y: 17.6, n: .0747, h: 4.4 } }, `<span class="y-soto"><b>80万円</b>残高</span>`)}
${ob({ a: 0, y: 23.5, n: 75, h: 5, kazoe: 25, bai: 25, yomi: '億円', tane: 'kin3', cls: 'y-ato', tsume: 1, fuda: '3億円', sp: { a: 0, y: 23, n: 28, h: 4.4, kazoe: 10, suji: 0, yomi: 0 } }, `<span class="y-ji">売上</span>`)}`, { eh: 28.5, es: 28 }).replace(/<figcaption>[\s\S]*?<\/figcaption>/, '').replace(' m-variance', ' m-hikaku').replace(/ id="[^"]*"/, ''), ueni: `<p class="y-shu b-h"><a href="#s2">${H.dai(p.sections[1].title, p.sections[1].kire)}</a></p>` }; },
  // 128万円と110万円。先に出た18万円が、12と6に分かれる
  'intercompany-balances': (p, H) => { const f = p.hero.figure, d = f.blocks[0].items; const v = i => `<dt>${d[i].dt}</dt><dd>${d[i].dd}</dd>`; return { e: kaku(f, `<dl>
<div class="y-gy">${ob({ hidari: 1, a: 0, y: 0, n: 68, h: 5, kara: 60, kazoe: 10, tane: 'kaikake', hagane: 1, tsume: 1, sp: { n: 33, y: 0, h: 6, kara: 95, mijika: 1 }, yomi: '万円' })}${fu(66.5, 0, v(0), { cls: 'y-ne y-koku', tag: 'div', sa: 32, sy: 0 })}</div>
<div class="y-gy">${ob({ hidari: 1, a: 0, y: 6, n: 50, h: 5, kara: 60, kazoe: 10, tane: 'urikake', tsume: 1, sp: { n: 15, y: 7, h: 6, kara: 95, mijika: 1 }, yomi: '万円' })}${fu(48.5, 6, v(1), { cls: 'y-ne y-koku', tag: 'div', sa: 14, sy: 7 })}</div>
<div class="y-gy">${su('18', { id: 'sa', a: 50, y: 7, w: 18, h: 13, sa: 15, sy: 8, sw: 18, sh: 12 })}${fu(70, 7, v(2), { cls: 'y-ne y-sa', tag: 'div', sa: 0, sy: 15 })}</div>
<div class="y-gy">${ob({ a: 50, y: 21.5, n: 12, h: 3, kazoe: 1e5, tane: 'more', cls: 'y-ato', tsume: 0, sp: { a: 15, y: 22, n: 12, h: 3 } })}${fu(49, 22, v(3), { cls: 'y-ne y-hi', tag: 'div', sa: 14, sy: 22.5 })}</div>
<div class="y-gy">${ob({ a: 62.25, y: 21.5, n: 5.75, h: 3, kazoe: 1e5, tane: 'jiki', cls: 'y-ato', tsume: 0, sp: { a: 27.25, y: 22, n: 5.75, h: 3 } })}${fu(70, 22, v(4), { cls: 'y-ne', tag: 'div', sa: 15, sy: 26 })}</div></dl>`, { eh: 25, es: 30.5, shita: 1 }) }; },
  // 会社の大きさの穴を抜いた鋼。いちばん小さい穴が、下の鋼では2番目に来る
  'subsidiary-closing': (p, H) => { const f = p.hero.figure, [a, b] = li(B(f, 'labels')), r = [4, 3.5, 3, 2.55, 2.2, 1.9, 1.6, 1.3], ue = [], sh = []; let k = 3; r.forEach((v, i) => { ue.push([k + v, v, i]); k += v * 2 + 2; }); k = 3; [0, 7, 1, 2, 3, 4, 5, 6].forEach(i => { sh.push([k + r[i], r[i], i]); k += r[i] * 2 + 2; });
    const ana = (z, s) => z.map(([c, v, i]) => `<i class="y-ana${i === 7 ? ' y-chii' : ''}" style="--c:${no(c)};--r:${v};--i:${i}"></i>`).join('');
    return { e: kaku(f, `<ul>${`<li>${ob({ hidari: 1, y: 0, n: 72, h: 9, kiri: -1, tane: 'kibo', hagane: 1, tsume: 0, cls: 'y-anaita', sp: { n: 35, y: 3, h: 6 } }, ana(ue))}${fu(61, 3.5, a, { cls: 'y-kokuin', sa: 0, sy: 0 })}</li>`}
<li>${ob({ hidari: 1, y: 12.5, n: 72, h: 9, kiri: -1, tane: 'junban', tsume: 0, cls: 'y-anaita y-ato', sp: { n: 35, y: 15.5, h: 6 } }, ana(sh))}${fu(61, 16, b, { cls: 'y-kokuin', sa: 0, sy: 12.6 })}</li></ul>
<i class="y-ito" aria-hidden="true" style="--x1:${no(ue[7][0])};--x2:${no(sh[1][0])}"></i>
${fu(sh[1][0], 23.2, x(B(f, 'reason').html), { cls: 'y-wake', sa: 0, sy: 22.6 })}`, { eh: 28.5, es: 30, shita: 1 }) }; },
  // 範囲を決めた所で、目盛りが終わる。その先の鋼には、何も刷られていない
  'jsox-guide': (p, H) => { const f = p.hero.figure, [s1, so, s2] = f.blocks, i1 = s1.items[0]; return { e: kaku(f, `${ob({ hidari: 1, migi: 1, y: 7, h: 8, kiri: 60, kazoe: 12, suji: 0, tane: 'han', hagane: 1, tsume: 0, cls: 'y-han', sp: { tate: 1, y: 0, a: 0, h: 6, n: 56, kiri: 45, kazoe: 9 } })}
<ol class="y-dan1"><li><i class="y-tsume"></i><span class="k-no">${i1.no}</span><strong class="k-dai">${i1.title}</strong></li></ol>
<p class="y-soto1">${so.html}</p>
<ol class="y-dan2" start="2">${s2.items.map((i, k) => `<li style="--k:${k}"><span class="k-no">${i.no}</span><strong class="k-dai">${H.dai(i.title)}</strong>${i.sub ? `<span class="k-soe">${H.dai(i.sub)}</span>` : ''}</li>`).join('')}</ol>`, { eh: 25, es: 57 }), cls: ' y-ichi' }; },
  // 経営者の線は、頭から紙の上まで途切れずに下りる。専門家の線は、その途中だけ
  'jsox-outsourcing': (p, H) => { const f = p.hero.figure, [k, s] = f.blocks[0].items, o = li(k.blocks[0]), w = li(k.blocks[1]); return { e: kaku(f, `<div class="y-kei"><strong class="y-na">${k.title}</strong>${ob({ tate: 1, a: 0, y: 0, n: 62, h: 4, kazoe: 1e5, hagane: 1, tane: 'keiei', tsume: 0, cls: 'y-nagai', sp: { tate: 1, a: 0, y: 0, n: 51.5, h: 5 } })}
<ol>${o.map((t, i) => `<li${i === 2 ? ' class="y-kami1"' : ''} style="--t:${[8, 37, 48.5][i]};--st:${[6, 34, 44.5][i]}">${t}</li>`).join('')}</ol><ul>${w.map((t, i) => `<li style="--t:${[17, 31][i]};--st:${[14, 28][i]}">${t}</li>`).join('')}</ul></div>
<div class="y-sen"><strong class="y-na">${s.title}</strong>${ob({ tate: 1, a: 10, y: 17, n: 14, h: 3.4, kazoe: 1e5, tane: 'senmon', tsume: 1, cls: 'y-ato', sp: { tate: 1, a: 14, y: 10, n: 14, h: 4 } })}<p>${H.dai(s.html || '')}</p></div>`, { eh: 62, es: 58, yoko: 1 }), cls: ' y-tatee' }; },
  // 2027年4月1日に爪を掛け、期首までの月日を、本物の暦で左へ
  'accounting-changes-2027': (p, H) => { const S = p.sections.find(s => s.id === 's6').blocks.find(b => b.type === 'steps').items, n = ['2026-12-01', '2027-01-01', '2027-02-01', '2027-03-01', '2027-04-01'].map(d => HG.hi(d) - HG.hi('2027-04-01'));
    return { e: `<nav class="y-e y-koyomi" aria-label="${x(p.sections.find(s => s.id === 's6').title)}" style="--eh:25;--es:42">${su('4.1', { id: 'hi', a: 0, y: -4, w: 22, h: 12, sa: 0, sy: 13, sw: 19, sh: 11 })}
${ob({ hidari: 1, migi: 1, y: 15, h: 9, koyomi: '2027-04-01', kazoe: 1e5, tane: 'koyomi', hagane: 1, tsume: 0, migikara: 1, yomi: 'hi', cls: 'y-hikoyomi', sp: { tate: 1, a: 0, y: 0, h: 6, n: 40, zero: 34 } })}<i class="y-tsume y-kisyu"></i>
<ol>${S.map((i, k) => `<li style="--d:${n[k]};--k:${k}"><a href="#${i.id}"><span>${i.time}</span><strong>${i.title}</strong></a></li>`).join('')}</ol></nav>`, zu: H.atamazu(p) }; },
  // N-2期とN-1期の24か月だけ、目盛りが刷られている
  'ipo-audit-prep': (p, H) => { const f = p.hero.figure, k = li(B(f, 'periods')), [a, b, c] = li(B(f, 'labels')); return { e: kaku(f, `${su('2', { id: 'ki', a: 0, y: 0, w: 24, h: 17, sa: 0, sy: 0, sw: 24, sh: 15 })}
${ob({ hidari: 1, migi: 1, y: 19, h: 8, kiri: 24, kazoe: 12, suji: 0, futoi: [0, 24], tane: 'niki', hagane: 1, tsume: 0, sp: { y: 17, h: 7 } })}<ol>${k.map((t, i) => `<li style="--a:${i * 12 - 12}">${H.esc(t)}</li>`).join('')}</ol>
<ul>${fu(0, 29, a, { tag: 'li', cls: 'y-hiku y-shi', d: -3, sa: 0, sy: 28.5, sd: -5.5 })}${fu(24, 29, b, { tag: 'li', cls: 'y-hiku y-shi', d: -3, sa: 24, sy: 25, sd: -2 })}${fu(29, 13, c, { tag: 'li', cls: 'y-nikibun', sa: 25.6, sy: 1 })}</ul>`, { eh: 31, es: 31 }), cls: ' y-kazu', st: '--tx:29' }; },
  // 鋼に吊した紙。いまある4枚から始めて、規程はいちばん先
  'ipo-internal-control': (p, H) => { const f = p.hero.figure, t = li(B(f, 'flow')); return { e: kaku(f, `${ob({ hidari: 1, migi: 1, y: 2.5, h: 3, kazoe: 1e5, tane: 'tsuri', hagane: 1, tsume: 0, sp: { y: 2.5, h: 3 } })}<p class="y-ima">${x(B(f, 'label').html)}</p>
<ol class="y-kami">${t.map((s, i) => `<li class="y-k${i}" style="--i:${i}"><span class="y-shi1"><b>${H.dai(s)}</b>${E.shimen[i]}</span></li>`).join('')}</ol>`, { eh: 23, es: 35 }) }; },
  shimen: [   // 1枚ずつちがう紙面：条文と2つの印／品名と数／明細と合計／入金の行／論点の番号／規程と3点セットの束
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H80M0 10H74M0 16H78M0 22H40M0 34H80M0 40H70M0 46H52"/><path class="u" d="M44 62h12v12h-12zM62 62h12v12h-12z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H34M0 16H80M0 26H80M0 36H80M0 46H80M0 56H80M50 16V56M64 16V56"/><path class="u" d="M54 64h20v14h-20z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H28M46 4H80M0 24H80M0 32H50M66 32H80M0 40H44M62 40H80M0 48H54M70 48H80M0 56H80"/><path class="f" d="M46 64H80V72H46z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H80M0 14H18M24 14H50M60 14H80M0 24H18M24 24H46M64 24H80M0 34H18M24 34H54M62 34H80M0 44H18M24 44H44M66 44H80M0 54H18M24 54H52M58 54H80"/><path class="f" d="M0 30H80V38H0z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 6h5v5h-5zM12 8H80M0 22h5v5h-5zM12 24H70M0 38h5v5h-5zM12 40H76M0 54h5v5h-5zM12 56H60"/></svg>',
    ''],
  // 8つの課題を、3か月の上に。長さは、手をつける月から終える月まで
  'sample-jsox': (p, H) => ({ e: MI.kouteiE(p, H), cls: ' y-ichi' }),
  // 期末日を 0 に掛けて、22の作業
  'sample-closing': (p, H) => { const [e, ato] = MI.nitteiE(p, H); return { e, ato, cls: ' y-kazu', st: '--tx:46' }; },
  // 10本の記事。鋼の長さは、読む時間
  journal: (p, H) => ({ e: MI.noteE(p, H), cls: ' y-ichi', na: `<div class="d-lead">${H.lead(p)}</div>`, nashi: 1 }),
  // 日付の所まで、鋼が送られる
  news: (p, H) => ({ e: MI.shiraseE(p, H), cls: ' y-ichi' }),
};

/* ── 2. 図（本文の中） ─────────────────────────── */
const ZU = {
  // 決定は塗った鋼、案は、まだ何も塗っていない枠
  jiku: (b, H) => { const [d, t] = b.blocks, w = i => i.blocks[0].items.map(k => k.html + (k.note ? `<small>${k.note}</small>` : '')); const S = [[0, 0, 60], [0, 1, 60], [0, 2, 60], [48, 3, 12]]; let n = 0;
    return `<dl class="z-jiku1">${d.items.map((i, k) => `<div style="--a:${k * 48}"><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl><ul class="z-jiku2">${t.items.map((i, k) => `<li class="z-${k ? 'an' : 'kettei'}"><strong>${i.title}</strong><ul>${w(i).map(s => { const z = S[n++]; return `<li class="${z[0] ? 'z-owari' : ''}"><span>${s}</span></li>`; }).join('')}</ul></li>`).join('')}</ul>`; },
  f3: (b, H) => { const s = li(b.blocks[0]); return `<ul class="z-f3">${s.map((t, i) => `<li>${H.dai(t)}</li>`).join('')}</ul><p class="z-kei"><span>${x(b.blocks[1].html)}</span></p>`; },
  f2: (b, H) => `<ul class="z-f2">${b.blocks[0].items.map((i, k) => `<li><strong>${i.title}</strong><ol>${li(i.blocks[0]).map(t => `<li>${t}</li>`).join('')}</ol></li>`).join('')}</ul>`,
  fm: (b, H) => { const r = [3.6, 3.3, 3, 2.7, 2.4, 2.1, 1.85, 1.6, 1.35, 1.1], t = [i => i < 9 ? 1 : 0, i => i < 3 ? 1 : i === 6 ? 2 : 0]; return `<ul class="z-fm">${b.blocks[0].items.map((i, k) => `<li><p><strong>${i.title}</strong>${i.sub ? `<small>${i.sub}</small>` : ''}</p><span class="z-anaita" aria-hidden="true">${r.map((v, n) => `<i class="z-a${t[k](n)}" style="--r:${v}"></i>`).join('')}</span></li>`).join('')}</ul><ul class="z-hanrei">${li(b.blocks[1]).map((s, i) => `<li><i class="z-a${[1, 2, 0][i]}" aria-hidden="true"></i>${s}</li>`).join('')}</ul>`; },
};
export const buhin = {
  figure: (b, H, moto) => { const f = ZU[b.moto]; if (!f) return moto(b); return moto({ ...b, svg: '', svgSp: '', html: f(b, H) }); },
  table: (b, H, moto) => MI.hyou(b, H, moto),
  dl: (b, H, moto) => b.role === 'matches' ? moto(b).replace('class="b-dl r-matches"', 'class="b-dl r-matches y-terasu"') : moto(b),
};

/* ── 3. 節。道具は、その話をしている節の終わりに置く ─────────────── */
// 円の半径は、正本の図のまま（面積が、率と金額の大きさ）
const enzu = (p, H) => { const g = p.hero.figure.svg, w = [...g.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]), r = [...g.matchAll(/<circle[^>]* r="([\d.]+)"/g)].map(m => +m[1]), en = (n, v) => `<p style="--r:${n}"><i aria-hidden="true"></i><b>${v}</b></p>`;
  const [zan, zanK, uri, uriK, ritsu, kin, v1, v2, v3, v4, riyu] = w, dai = g.match(/<title[^>]*>([^<]*)/)[1];
  return H.atamazu(p).replace(/<svg[\s\S]*<\/svg>/, `<p class="z-dai">${dai}</p><div class="z-en"><div class="z-enkami"><p>${zan}<small>${zanK}</small></p><p>${uri}<small>${uriK}</small></p></div><p class="z-enmei">${ritsu}</p><div class="z-enban">${en(r[0], v1)}${en(r[1], v2)}</div><p class="z-enmei">${kin}</p><div class="z-enban">${en(r[3], v3)}${en(r[2], v4)}</div><p class="z-enriyu">${riyu}</p></div>`); };
export const setsu = (p, s, H) => { const h = H.setsu0(p, s), f = DG.OKU[p.name + '/' + s.id]; let r = MI.setsu(p, s, H, h);
  if (p.name === 'consolidation-package' && s.id === 's2') r = tsuke(r, enzu(p, H));
  // 本文の段落を、書いてある中身の形に置く（文は変えない）：任せる仕事と残す仕事／読む順／確かめる3つ
  if (p.name === 'closing-outsourcing' && s.id === 's2') r = r.replace(/(<p>外部に任せてよいのは[\s\S]*?<\/p>)\s*(<p>会社に残した方がよいのは[\s\S]*?<\/p>)/, '<div class="w-wake">$1$2</div>');
  if (p.name === 'subsidiary-closing' && s.id === 's2') r = r.replace(/(<p>まず、[\s\S]*?<\/p>\s*<p>次に、[\s\S]*?<\/p>\s*<p>それから、[\s\S]*?<\/p>)/, '<div class="w-jun">$1</div>');
  if (p.name === 'ipo-internal-control' && s.id === 's1') r = r.replace('<div class="s-naka"><dl class="b-dl">', '<div class="s-naka"><dl class="b-dl w-tsuri">');
  if (p.name === 'close-faster' && s.id === 's1') return tsuke(r, dougu({}, `<h3 class="hr-midashi">4つの日付を動かして、自社の遅れを測る</h3>`));
  return f ? tsuke(r, f(p, s, H)) : r; };

/* ── 4. ページ ──────────────────────────────── */
const totonoeru = h => h.replace(/<(p|dd)( id="[^"]*")?( class="[^"]*")?>(<a [^>]*>[^<]*<\/a>。?)<\/\1>/g, (m, t, i = '', c = '', a) => `<${t}${i} class="${c ? c.slice(8, -1) + ' ' : ''}p-saki">${a}</${t}>`).replace(/(<figure [^>]*?) role="group"/g, '$1');
// 絵・見本・一覧・道具の css は、そのページで使う規則だけを抜き出して HTML に入れる（元の css/yomu-○○.css は、そのまま直してよい）
const YOMU = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const kezuru = (css, aru) => {
  const kiru = (t, c) => { const o = []; let d = 0, k = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '(') d++; else if (t[i] === ')') d--; else if (t[i] === c && !d) { o.push(t.slice(k, i)); k = i + 1; } } return [...o, t.slice(k)]; };
  const soto = t => { let r = '', d = 0; for (const c of t) { if (c === '(' || c === '[') d++; if (!d) r += c; if (c === ')' || c === ']') d--; } return r; };
  const nokosu = t => kiru(t, ',').filter(z => (soto(z).match(/\.[A-Za-z_][\w-]*/g) || []).every(c => aru.has(c.slice(1))));
  const kai = t => { let r = '', i = 0; while (i < t.length) { const a = t.indexOf('{', i); if (a < 0) break; let d = 1, j = a + 1; while (d) { if (t[j] === '{') d++; else if (t[j] === '}') d--; j++; } const mae = t.slice(i, a).trim(), naka = t.slice(a + 1, j - 1);
      if (/^@(media|supports)/.test(mae)) { const n = kai(naka); if (n) r += `${mae}{${n}}`; } else if (mae[0] === '@') r += `${mae}{${naka.trim()}}`; else { const n = nokosu(mae); if (n.length) r += `${n.map(z => z.trim()).join(',')}{${naka.trim()}}`; } i = j; } return r; };
  const r = kai(css.replace(/\/\*[\s\S]*?\*\//g, '')); return r.replace(/@keyframes ([\w-]+)\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, (m, n) => new RegExp(`(?:animation[^;}]*[:\\s,])${n}[\\s;,}!]`).test(r) ? m : '').replace(/\s*\n\s*/g, ''); };
const karuku = h => { const js = ['js/kihon.js', 'js/yomu.js', ...[...h.matchAll(/<script src="(js\/[\w-]+\.js)"/g)].map(m => m[1])].map(YOMU).join(' '), aru = new Set((h + js).match(/[A-Za-z_][\w-]*/g)); return h.replace(/(?:<link rel="stylesheet" href="css\/(?:yomu-\w+|hakaru)\.css">)+/g, m => `<style>${[...m.matchAll(/href="([^"]+)"/g)].map(k => kezuru(YOMU(k[1]), aru)).join('')}</style>`); };
export const page = (p, H) => karuku(peeji(p, H));
const peeji = (p, H) => {
  if (p.name === '404') return totonoeru(MI.nashi(p, H)); if (p.name === 'sitemap') return totonoeru(MI.chizu(p, H));
  const k = E[p.name](p, H), fuzoku = DG.FUZOKU[p.name] || MI.FUZOKU[p.name] || ['', ''];
  return totonoeru(`<link rel="stylesheet" href="css/yomu-e.css">${fuzoku[0]}<header class="d-atama y-atama y-${p.name}${k.cls || ''}"${k.st ? ` style="${k.st}"` : ''}>
<div class="d-men midori">${H.michi(p)}<div class="d-na">${H.dai1(p)}${k.na || ''}</div>
${k.e}</div>
<div class="d-ue">${k.ueni || ''}<div class="d-lead">${k.nashi ? '' : H.lead(p)}</div>${H.chosha(p) || ''}${k.zu || ''}</div>${k.ato || ''}
</header>
<div class="d-nakami">${p.sections.length > 1 ? H.mokujiNav(p) : ''}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}</div>
${H.cta(p)}
${H.tsugi(p)}${fuzoku[1]}`); };
