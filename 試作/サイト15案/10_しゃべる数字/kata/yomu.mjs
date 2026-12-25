// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 1. 道具　2. 頭の絵（1ページに1枚）　3. 本文の図　4. 本文の部品と節　5. 手を動かす所　6. 一覧・見本・知らせ・地図・404　7. 組み立て
import { SUJI, yomi, bun } from './suji.mjs';
import { pdfFuda } from './bubun.mjs';
import { den, mado, kagi } from './douguya.mjs';
import { gaso, MADO } from '../js/dentaku.js';

export const css = ['css/buhin.css', 'css/yomu.css'], js = ['js/yomu.js'];

// ── 1. 道具 ─────────────────────────────────
let IMA = null, HH = null;                                   // いま書いているページと道具（page の先頭で入れる）
const R1 = v => Math.round(v * 10) / 10;
const iroNa = n => (SUJI[n] || {}).iro || 'kami';
// 窓の画素のうち、左から k 本ぶんの番号（割合の印を除くため）
const hidari = (na, k) => { const G = [...den(na).matchAll(/class="den-g" style="--i:(\d+)" d="M([\d.]+)/g)].map(m => [+m[2], +m[1]]).sort((a, b) => a[0] - b[0]); if (G.length < k) throw new Error(na + '：窓の画素が足りない'); return G.slice(0, k).map(m => m[1]).sort((a, b) => a - b); };
const L = x => x || [];
// 六角の棒1本。中心 (x,y)、長さ l、太さ t、向き r（度）。js/yomu.js の bo と同じ形
const bo = (x, y, l, t, r = 0) => {
  const k = l < 4 ? 0 : Math.min(t, l) / 2, h = t / 2, a = l / 2, c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180);
  return 'M' + [[-a, 0], [-a + k, -h], [a - k, -h], [a, 0], [a - k, h], [-a + k, h]].map(([p, q]) => R1(x + p * c - q * s) + ' ' + R1(y + p * s + q * c)).join('L') + 'Z';
};
// 棒の並びを SVG に。b = [x, y, 長さ, 太さ, 向き, { i 窓の何番めの画素か, c class, z 図の中の名 }]
const bz = (o, cls) => `<svg class="bz ${cls}" viewBox="0 0 ${o.w} ${o.h}" aria-hidden="true" focusable="false">${o.mae || ''}${o.b.length ? `<path class="bk" d="${[...o.b, ...L(o.kie)].map(b => bo(b[0], b[1], b[2], b[3], b[4])).join('')}"/>` : ''}${o.b.map(([x, y, l, t, r = 0, q = {}]) => `<path class="bo${q.c ? ' ' + q.c : ''}"${q.i !== undefined ? ` data-i="${q.i}" data-b="${[x, y, l, t, r].map(R1)}"` : ''}${q.z ? ` data-z="${q.z}"` : ''} d="${bo(x, y, l, t, r)}"/>`).join('')}${o.ato || ''}</svg>`;
// 図の台：棒と言葉と電卓を、同じ座標に置く。広い画面と狭い画面で、座標を2組持つ
const zb = (cls, pc, sp, naka = '', at = '') => `<div class="zb ${cls}" style="--W:${pc.w};--H:${pc.h};--sW:${sp.w};--sH:${sp.h}"${at}>${bz(pc, 'pc')}${bz(sp, 'sp')}${naka}</div>`;
// 台の上の場所。w を渡すと幅も決まる
const oki = ([x, y, w], [sx, sy, sw]) => `--x:${x};--y:${y};--sx:${sx};--sy:${sy}${w ? `;--w:${w}` : ''}${sw ? `;--sw:${sw}` : ''}`;
const fu = (naka, a, b, { cls = '', tag = 'p', at = '' } = {}) => `<${tag} class="fu${cls ? ' ' + cls : ''}${a[2] ? ' fu-w' : ''}" style="${oki(a, b)}"${at}>${naka}</${tag}>`;
const fuDen = (na, a, b, o = {}) => `<div class="fu fu-w fu-den" style="${oki(a, b)}">${den(na, o)}</div>`;
// 本文にある文だけを、頭に置く。1字でも違えば書き出しが止まる
const ZENBUN = new Map(), tsume = s => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s/g, '');
const hiku = (s, p = IMA) => {
  if (!ZENBUN.has(p.name)) ZENBUN.set(p.name, tsume(JSON.stringify([p.hero, p.sections, p.after]).replace(/\\"/g, '"').replace(/\\n/g, '')));
  if (!ZENBUN.get(p.name).includes(tsume(s))) throw new Error(`${p.name} の本文に無い文：${s}`);
  return s;
};
// 題。gyou は広い画面での行の切り方
const daiG = (p, H, gyou, { h = 60, sh = 33 } = {}) => {
  const moto = H.text(p.hero.h1); if (gyou.join('') !== moto.replace(/ /g, '')) throw new Error('題の切り方が正本と違う：' + p.name);
  return `${p.hero.label ? `<p class="d-label" lang="en">${p.hero.label}</p>` : ''}<h1 class="d-dai" style="--h:${h};--sh:${sh}">${gyou.map(g => `<span class="gy">${H.nb(g)}</span>`).join(/ /.test(moto) ? ' ' : '')}</h1>`;
};
const nbG = (H, gyou) => gyou.map(g => `<span class="gy">${H.nb(g)}</span>`).join('');
// 頭の下へ、または道具へ降りる鍵
const oriru = (t, href) => `<p class="hd-saki"><a class="kagi oriru" href="${href}">${t}</a></p>`;
// 節・部品を探す
const setsuNo = (p, id) => p.sections.find(s => s.id === id);
const buhinNo = (s, type, n = 0) => L(s.blocks).filter(b => b.type === type)[n];

// ── 2. 頭の絵 ────────────────────────────────
// 窓に点いた画素の数が、図の棒の数と同じになる。i は、窓の画素の番号（桁の順、画素の名の順）
const HD = {};
// 頭の下の帯：この記事で分かること・だれに向けて・書いた人・日付・読む時間。nuku は絵の中に置いた導入の番号
const obi = (p, H, nuku = []) => {
  const A = L(p.hero.lead).filter((b, i) => !nuku.includes(i)), T = A.filter(b => b.role === 'take'), N = A.filter(b => b.role !== 'take'), d = p.hero.dates || {};
  const hi = [d.published && `${H.hi(d.published)} 公開`, d.updated && `${H.hi(d.updated)} 更新`].filter(Boolean);
  return `<div class="hd-yo">${T.length ? `<div class="yo-take">${H.blocks(T.filter(b => b.type === 'h'))}<div class="yo-w">${H.blocks(T.filter(b => b.type !== 'h'))}</div></div>` : ''}${N.length ? `<div class="yo-dare">${H.blocks(N)}</div>` : ''}
<div class="yo-hito">${p.hero.author ? H.block({ type: 'person', ...p.hero.author, career: '' }).replace(/src="[^"]*profile\.jpg"([^>]*?) width="480" height="640"/, 'src="img/profile-s.webp"$1 width="216" height="288"') : ''}<p class="yo-hi">${hi.concat('').join('<br>')}<span class="yo-fun">読む時間は、約${p.fun}分</span></p></div></div>`;
};
// saki：導入の文を、図より先に読む（見た目の順は変わらない）
const hd = (p, H, cls, naka, nuku, saki) => { const o = obi(p, H, nuku); return `<header class="d-atama hd hd-${cls}"><div class="hd-n${saki ? ' hd-ob' : ''}">${saki ? naka.replace('<div class="zb ', () => o + '<div class="zb ') : naka}</div>${saki ? '' : o}</header>`; };
// 題の置き場の幅（1440の紙の上で）
const MW = { 'closing-outsourcing': 600, 'subsidiary-closing': 550, 'accounting-changes-2027': 850, 'jsox-guide': 800, 'jsox-outsourcing': 1000, 'ipo-internal-control': 530, 'ipo-audit-prep': 620, 'sample-closing': 860, 'sample-jsox': 590, 404: 820, journal: 1060, news: 800, sitemap: 800 };
const mo = (p, H, naka) => `<div class="hd-mo"${MW[p.name] ? ` style="--mw:${MW[p.name]}"` : ''}>${H.michi(p)}${naka}</div>`;

// 45：4つの棒が「期末のあとに残る」、5つの棒が「期末前に整理する」と、期末の線になる
HD['close-faster'] = (p, H) => {
  const f = p.hero.figure, [jiku, ul] = f.blocks, [ato, mae] = ul.items, le = p.hero.lead[4].html, k = le.indexOf('そこまで');
  const gumi = (x0, yA, yB, l, t, ok) => {
    const s = x0 + t * .65 + l / 2, m = x0 - t * .65 - l / 2;
    return { b: [[s, yA, l, t, 0, { i: 5 }], [s + ok, yA, l, t, 0, { i: 8 }], [s + ok * 2, yA, l, t, 0, { i: 7 }], [s + ok * 3, yA, l, t, 0, { i: 6 }],
      [m - ok * 2, yB, l, t, 0, { i: 0, c: 'mae' }], [m - ok, yB, l, t, 0, { i: 4, c: 'mae' }], [m, yB, l, t, 0, { i: 2, c: 'mae' }], [s, yB, l, t, 0, { i: 1 }]], kie: [[s + ok, yB, l, t], [s + ok * 2, yB, l, t], [s + ok * 3, yB, l, t]] };
  };
  const P = gumi(810, 500, 612, 128, 40, 136), S = gumi(190, 262, 344, 41, 18, 46);
  P.b.push([810, 345, 672, 22, 90, { i: 3 }]); S.b.push([190, 192, 376, 12, 90, { i: 3 }]);
  return hd(p, H, 'cf', mo(p, H, `${daiG(p, H, ['決算早期化の進め方'], { h: 68 })}
<p class="hd-shu"><span class="hd-mae">${H.nb(le.slice(0, k))}</span><b class="hd-dai">${nbG(H, ['そこまでの準備で、', '勝負はついています。'])}</b></p>${oriru('5つの日付で、止まった所を見る', '#outline-figure')}`) +
    zb('z-kimatsu', { w: 1440, h: 690, ...P }, { w: 390, h: 450, mae: '<rect class="men" x="190" y="-20" width="210" height="412"/>', ...S },
      `<figure class="zb-f" id="kimatsu" role="group" aria-label="${H.attr(f.alt)}">${fu(H.dai(f.title, f.kire), [78, 562, 290], [20, 40, 152], { cls: 'z-na' })}
${fu(jiku.html, [810, 640], [190, 374], { cls: 'hata fu-c' })}<ul class="kara-ul">${fu(ato.html, [850, 440], [206, 224], { tag: 'li', cls: 'ko' })}${fu(mae.html, [384, 552], [44, 306], { tag: 'li', cls: 'ko' })}</ul>
${fu(f.caption, [872, 652], [20, 404, 350], { tag: 'figcaption', cls: 'chu' })}</figure>${fuDen(p.name, [960, 14, 372], [206, 6, 172])}`), [4]);
};

// 3：上・中・下の棒が3つの手番、2本の縦の棒が2回の受け渡し。まん中の棒だけ、委託先の側へ出る
HD['closing-outsourcing'] = (p, H) => {
  const f = p.hero.figure, [ka, ita] = f.blocks[0].items, [w1, w3] = ka.blocks, w2 = ita.blocks[0], [a3, b3] = w3.html.split('<br>');
  const michi = (x0, x1, x2, y, d, t) => [[(x0 + x1) / 2, y, x1 - x0 - 6, t, 0, { i: 0, z: 't1' }], [x1, y + d / 2, d - 8, t, 90, { i: 1 }], [(x1 + x2) / 2, y + d, x2 - x1 - 6, t, 0, { i: 4, z: 't2' }], [x1, y + d * 1.5, d - 8, t, 90, { i: 2 }], [(x0 + x1) / 2, y + d * 2, x1 - x0 - 6, t, 0, { i: 3, z: 't3' }]];
  return hd(p, H, 'co', mo(p, H, `${daiG(p, H, ['決算期だけ、経理業務を', '外部に委託するとき'], { h: 50 })}
<p class="hd-shu"><b class="hd-dai hd-dai2">${H.nb(hiku('会計処理の決定と、書類を作成して提出する責任は、委託しても会社に残ります。'))}</b></p>${oriru('委託する作業を、1つ書いてみる', '#dougu')}`) +
    zb('z-itaku', { w: 1440, h: 690, mae: '<rect class="men" x="1062" y="-400" width="1400" height="1500"/>', b: michi(756, 1030, 1404, 186, 180, 42) }, { w: 390, h: 486, mae: '<rect class="men" x="238" y="-10" width="240" height="520"/>', b: michi(20, 214, 372, 78, 66, 18) },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}"><ul class="kara-ul"><li>${fu(ka.title, [760, 34], [20, 0], { cls: 'zd' })}${fu(w1.html, [764, 124], [22, 40], { cls: 'ko' })}${fu(`<span class="gy">${a3}</span><span class="gy">${b3}</span>`, [764, 580], [22, 224], { cls: 'ko' })}</li>
<li>${fu(ita.title, [1090, 34], [256, 0], { cls: 'zd' })}${fu(w2.html, [1090, 306], [256, 106], { cls: 'ko' })}</li></ul></figure>${fuDen(p.name, [78, 394, 540], [20, 294, 350])}`));
};

// 5%：5つの棒が閾値の線になる。％の2つの点は、率で見た大きさ（うすい丸）と、金額で見た大きさ（濃い丸）
const VAR = { zan: { m: 80, r: 80 }, uri: { m: 30000, r: 3 } };             // 残高 80万円・80%、売上 3億円・3%
HD['consolidation-package'] = (p, H) => {
  const f = p.hero.figure, SQ = Math.sqrt, GO = hidari(p.name, 5);
  const e = (W, Y, D, xg, xs, Dr, x3, sen, t, l0, ok) => {
    const d0 = D * SQ(VAR.zan.m / VAR.uri.m), d3 = Dr * SQ(VAR.uri.r / VAR.zan.r), y5 = Y - D * SQ(1000 / VAR.uri.m), c = (x, d, k) => `<circle class="${k}" cx="${x}" cy="${R1(Y - d / 2)}" r="${R1(d / 2)}"/>`;
    return { mae: c(xg, D, 'men maru-uri') + c(xs, Dr, 'usu') + c(x3, d3, 'usu') + c(xs, d0, 'koi maru-zan'), b: GO.map((i, k) => [l0 + ok * (k + .5), y5, ok - 6, t, 0, { i, c: 'iki' }]), ato: `<path class="jimen" d="M-900 ${Y + sen / 2}H${W + 900}" stroke-width="${sen}"/>` };
  };
  return hd(p, H, 'cp', mo(p, H, `${daiG(p, H, ['連結パッケージの増減分析を、', 'どう設計するか'], { h: 47 })}
<p class="hd-shu"><b class="hd-dai">${H.nb(hiku('閾値は、金額で決める'))}</b></p>${oriru('閾値を動かして、3つの例を分ける', '#dougu')}`) +
    zb('z-variance', { w: 1440, h: 690, ...e(1440, 636, 560, 1184, 800, 232, 938, 6, 14, 690, 151) }, { w: 390, h: 524, ...e(390, 232, 218, 288, 66, 104, 146, 4, 8, 0, 79) },
      `<figure class="zb-f" id="variance" aria-describedby="variance-chu"><dl class="kara-ul"><div>${fu(`残高 <span class="nb">100万円 → 20万円</span>`, [800, 650], [66, 240, 132], { tag: 'dt', cls: 'chu2 fu-c' })}${fu('率 80%', [800, 456], [66, 136], { tag: 'dd', cls: 'ko fu-c' })}${fu('金額 80万円', [800, 568], [66, 199], { tag: 'dd', cls: 'ko ko-s fu-c' })}</div>
<div>${fu(`売上 <span class="nb">100億円 → 103億円</span>`, [1184, 650], [272, 240, 150], { tag: 'dt', cls: 'chu2 fu-c' })}${fu('率 3%', [938, 556], [162, 206], { tag: 'dd', cls: 'ko ko-s fu-c1' })}${fu('金額<b>3億円</b>', [1184, 210], [288, 40], { tag: 'dd', cls: 'okii fu-c' })}${fu(H.nb('理由を書いてもらう'), [1184, 392], [288, 128], { tag: 'dd', cls: 'ko fu-c' })}</div></dl>
${fu('閾値', [1400, 498], [124, 162], { cls: 'ko fu-m2' })}</figure>${fuDen(p.name, [78, 350, 440], [40, 306, 310])}`) + `<p class="hd-chu" id="variance-chu">${f.caption}</p>`, [], 1);
};

// 18：窓の9つの画素が、棒9本（1本が2万円）になって、子会社の側の空いた所に入る
const masu = (x0, y0, dx, dy, l, t, aku = []) => { const o = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (!aku.includes(r * 8 + c)) o.push([x0 + c * dx, y0 + r * dy, l, t, 0]); return o; };
const AKU = { more: [56, 57, 58, 59, 60, 61], jiki: [55, 62, 63] };          // 集計漏れ 6本、計上時期の違い 3本
HD['intercompany-balances'] = (p, H) => {
  const f = p.hero.figure, [oya, ko, sa, more, jiki] = f.blocks[0].items, aku = [...AKU.more, ...AKU.jiki];
  const g = (x1, x2, y0, dx, dy, l, t) => { const M = masu(x2, y0, dx, dy, l, t); return { mae: `<path class="masu" data-z="oya" d="${masu(x1, y0, dx, dy, l, t).map(b => bo(...b)).join('')}"/><path class="masu" data-z="ko" d="${masu(x2, y0, dx, dy, l, t, aku).map(b => bo(...b)).join('')}"/>`, b: aku.map((n, i) => [...M[n], { i, z: i < 6 ? 'more' : 'jiki', c: i < 6 ? 'more' : 'jiki' }]) }; };
  const dd = i => `<span class="suu">${i.dd}</span>`;
  return hd(p, H, 'ib', mo(p, H, `${daiG(p, H, ['連結決算で、親会社と子会社の', '残高が合わないとき'], { h: 52 })}
${H.block(p.hero.lead[0])}<p class="hd-shu"><b class="hd-dai">${nbG(H, [hiku('12万円と6万円で、'), hiku('差額の18万円を'), hiku('すべて説明できます。')])}</b></p>${oriru('18万円の差を、2枚の請求書でほどく', '#dougu')}`) +
    zb('z-zandaka', { w: 1440, h: 690, ...g(101, 1003, 430, 48, 28, 44, 17) }, { w: 390, h: 516, mae0: 1, ...g(29, 221, 64, 20.2, 12.4, 18, 7.6) },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}"><dl class="kara-ul">${[[oya, [78, 422], [20, 0], 'zu-kin hi-ue'], [ko, [980, 422], [212, 0], 'zu-kin hi-ue'], [sa, [720, 650], [20, 164], 'zu-ko fu-c1'], [more, [980, 650], [212, 164], 'zu-ko', 'more'], [jiki, [1364, 650], [212, 188], 'zu-ko fu-m1', 'jiki']].map(([i, a, b, c, z]) => fu(`<dt>${i.dt}</dt><dd>${dd(i)}</dd>`, a, b, { tag: 'div', cls: c, at: z ? ` data-z="${z}"` : '' })).join('')}</dl>
${fu(`${f.caption}<span class="nb">棒1本が、2万円です。</span>`, [78, 652], [20, 188, 170], { tag: 'figcaption', cls: 'chu' })}</figure>${fuDen(p.name, [482, 215, 476], [30, 240, 330])}`), [0]);
};

// 5：縦・横3本・縦の5本が、いちばん小さい会社を2番めへ運ぶ道になる
const HANKEI = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5];                        // 会社の規模（丸の大きさ）
HD['subsidiary-closing'] = (p, H) => {
  const f = p.hero.figure, [lab, why] = f.blocks, le = p.hero.lead;
  const g = (x0, y1, y2, k, ai, t) => {
    const nara = J => { let x = x0; return J.map(n => { const r = HANKEI[n] * k, cx = x + r; x += r * 2 + ai; return { n, r, cx }; }); }, A = nara([0, 1, 2, 3, 4, 5, 6, 7]), B = nara([0, 7, 1, 2, 3, 4, 5, 6]), s = A[7], e = B[1];
    const key = (c, y) => { const a = R1(c.r * .16 + 2), ko = c.n === 7; return `<g class="ka${ko ? ' ka-ko' : ''}"><circle class="ka-k" cx="${R1(c.cx)}" cy="${R1(y + a)}" r="${R1(c.r)}"/><circle class="ka-m" cx="${R1(c.cx)}" cy="${R1(y - a * .2)}" r="${R1(c.r)}"/></g>`; };
    const ym = (y1 + y2) / 2 - k * 1.2, ya = y1 + s.r + t * .9, yb = y2 - e.r - t * .6, d = (s.cx - e.cx) / 3;
    return { A, B, mae: A.map(c => key(c, y1)).join('') + B.map(c => key(c, y2)).join(''), b: [[s.cx, (ya + ym) / 2, ym - ya - 2, t, 90, { i: 1 }], [s.cx - d / 2, ym, d - 4, t, 0, { i: 0 }], [s.cx - d * 1.5, ym, d - 4, t, 0, { i: 4 }], [s.cx - d * 2.5, ym, d - 4, t, 0, { i: 2 }], [e.cx, (yb + ym) / 2, yb - ym - 2, t, 90, { i: 3 }]] };
  };
  const P = g(726, 86, 270, 3.62, 12, 13), S = g(20, 52, 160, 1.97, 6, 7);
  return hd(p, H, 'sc', mo(p, H, `${daiG(p, H, ['子会社の決算と', '内部統制は、', 'どこから確かめるか'], { h: 45 })}
<div class="hd-shu"><p class="hd-dai hd-dai2">${H.nb(le[1].html)}</p></div>${oriru('8社を、確かめる順に並べる', '#dougu')}`) +
    zb('z-junban', { w: 1440, h: 690, mae0: 1, ...P, mae: '<circle class="men" cx="1112" cy="330" r="478"/>' + P.mae }, { w: 390, h: 462, ...S, mae: '<circle class="men" cx="212" cy="214" r="262"/>' + S.mae },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}"><ul class="kara-ul">${fu(lab.items[0].html, [728, -6], [22, -4], { tag: 'li', cls: 'ko' })}${fu(lab.items[1].html, [728, 172], [20, 108], { tag: 'li', cls: 'ko' })}</ul>
${fu(nbG(H, ['起票と承認が同じ人で、', 'ほかの人の確認なし']), [1052, 400, 330], [226, 226, 150], { cls: 'riyuu' })}${fu(f.caption, [1052, 512, 290], [226, 334, 150], { tag: 'figcaption', cls: 'chu' })}</figure>${fuDen(p.name, [742, 352, 296], [2, 206, 214])}`), [1]);
};

// 2027：1けたが1行。2・0は点いた棒（決定）、2・7は枠だけの棒（案）
HD['accounting-changes-2027'] = (p, H) => {
  const f = p.hero.figure, [jiku, cmp] = f.blocks, [kettei, an] = cmp.items, A = kettei.blocks[0].items, B = an.blocks[0].items;
  // 桁ごとの画素の番号（窓の左から）
  const N = [[14, 15, 16, 17, 18], [8, 9, 10, 11, 12, 13], [3, 4, 5, 6, 7], [0, 1, 2]];
  const g = (x0, u, Y, t) => { const o = []; [[0, 5], [0, 5], [0, 5], [2, 3]].forEach(([s, n], r) => { const m = N[r].length, l = u * n / m; N[r].forEach((i, k) => o.push([x0 + s * u + l * (k + .5) + 3, Y[r], l - 6, t, 0, { i, c: r > 1 ? 'kara' : '' }])); }); return o; };
  const sen = (x0, u, y1, y2, Y) => `<path class="tate" d="M${x0} ${y1}V${y2}${Y ? `M${x0 + u * 2} ${y1}V${Y[0][0]}${Y.map(([, b], n) => `M${x0 + u * 2} ${b}V${Y[n + 1] ? Y[n + 1][0] : y2}`).join('')}` : `M${x0 + u * 2} ${y1}V${y2}`}"/>`;
  return hd(p, H, 'ac', mo(p, H, `${daiG(p, H, ['2027年4月から、', '決算と開示で変わること'], { h: 52 })}
<p class="hd-shu"><b class="hd-dai hd-dai3">${H.nb(hiku('新リースと後発事象の会計基準は決定、確認書への追加と継続企業の会計基準は、2026年12月16日の時点では案です。'))}</b></p>${oriru('決算月から、始まる日を見る', '#dougu')}`) +
    zb('z-jiku', { w: 1440, h: 690, mae: '<rect class="men" x="620" y="370" width="1720" height="900"/>' + sen(620, 88, 318, 690), b: g(620, 88, [412, 468, 552, 608], 38) }, { w: 390, h: 751, mae: '<rect class="men" x="-100" y="48" width="700" height="284"/>' + sen(20, 74, 4, 332, [[88, 114], [137, 162], [226, 252], [276, 300]]), b: g(20, 74, [124, 172, 262, 310], 15) },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}">${fu(H.dai(f.title, f.kire), [78, 356], [20, 356, 164], { cls: 'z-na' })}<dl class="kara-ul">${jiku.items.map((i, k) => fu(`<dt class="suu">${i.dt}</dt><dd>${i.dd}</dd>`, [632 + k * 176, 308], [28 + k * 148, 0], { tag: 'div', cls: 'zu-hi' })).join('')}</dl>
<ul class="kara-ul"><li>${fu(kettei.title, [78, 407], [30, 56], { cls: 'zd zd-g' })}<ul class="kara-ul">${fu(A[0].html, [600, 397], [30, 92], { tag: 'li', cls: 'ko fu-m2' })}${fu(A[1].html, [600, 453], [30, 140], { tag: 'li', cls: 'ko fu-m2' })}</ul></li>
<li>${fu(an.title, [78, 547], [30, 194], { cls: 'zd zd-g' })}<ul class="kara-ul">${fu(`${B[0].html} <small>${B[0].note}</small>`, [600, 537], [30, 230], { tag: 'li', cls: 'ko fu-m2' })}${fu(B[1].html, [600, 593], [178, 278], { tag: 'li', cls: 'ko fu-m2' })}</ul></li></ul>
${fu(H.nb(f.caption), [78, 690, 520], [20, 444, 158], { tag: 'figcaption', cls: 'chu hi-ue' })}</figure>${fuDen(p.name, [1062, 19, 330], [184, 344, 200])}`));
};

// 25：2の5本が、範囲を決める前の5つ。5の5本が、範囲の中で進む5段。範囲の外の1本は消えたまま
HD['jsox-guide'] = (p, H) => {
  const f = p.hero.figure, [s1, soto, s2] = f.blocks, le = p.hero.lead;
  const ID = ['scope', 'documentation', 'design', 'operation', 'remediation', 'report'];
  const g = (x0, y0, dx, dy, t, y1) => { const o = [0, 1, 2, 3, 4].map(k => [x0 + dx * (k + .5), y0, dx - 6, t, 0, { i: k + 5, c: k === 4 ? 'hazure' : '' }]); for (let r = 0; r < 5; r++) o.push([x0 + dx * 2, y1 + r * dy, dx * 4 - 6, t, 0, { i: r, z: ID[r + 1] }]); return o; };
  const modori = (x, a, b, w, s) => `<path class="modori" d="M${x} ${b}H${x + w}V${a}H${x + 4}M${x + s} ${a - s}L${x} ${a}L${x + s} ${a + s}"/>`;
  const dan = (i, k, a, b) => fu(`<a href="#${ID[k]}" data-z="${ID[k]}"><span class="no">${i.no}</span><b>${i.title}</b>${i.sub ? `<small>${i.sub}</small>` : ''}</a>`, a, b, { tag: 'li', cls: 'dan' });
  return hd(p, H, 'jg', mo(p, H, `${daiG(p, H, ['J-SOX対応の進め方'], { h: 66 })}
${H.block(p.hero.lead[0])}<p class="hd-shu"><b class="hd-dai hd-dai2">${H.nb(hiku('全体像が見えると、内部統制は、当たり前のことを確かめているのだと分かります。'))}</b></p>${oriru('是正が終わる日から、扱いを見る', '#dougu')}`) +
    zb('z-han', { w: 1440, h: 690, mae: '<rect class="men" x="-900" y="338" width="1786" height="900"/>', b: g(78, 400, 152, 45, 37, 455), ato: modori(640, 500, 590, 26, 9) }, { w: 390, h: 736, mae: '<rect class="men" x="-20" y="0" width="440" height="262"/>', b: g(20, 48, 70, 36, 30, 88), ato: modori(262, 124, 196, 18, 6) },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}"><ol class="kara-ul">${fu(`<a href="#scope" data-z="scope"><span class="no">${s1.items[0].no}</span><b>${s1.items[0].title}</b></a>`, [80, 342], [22, 4], { tag: 'li', cls: 'dan dan-1' })}</ol>
${fu(H.nb(soto.html), [690, 440, 146], [303, 92, 64], { cls: 'soto-ji' })}<ol class="kara-ul" start="2">${s2.items.map((i, r) => dan(i, r + 1, [96, 435 + r * 45], [34, 74 + r * 36])).join('')}</ol></figure>${fuDen(p.name, [968, 96, 424], [31, 270, 328])}`), [0]);
};

// 2：横3本が経営者の3つ、縦2本が渡す・受けるの2回。間の専門家の所だけ、一段下がる
HD['jsox-outsourcing'] = (p, H) => {
  const f = p.hero.figure, [kei, sen] = f.blocks[0].items, [ol, ya] = kei.blocks, le = p.hero.lead[1].html, k = le.indexOf('<a ');
  return hd(p, H, 'jo', mo(p, H, `${daiG(p, H, ['J-SOXの評価を、外部に委託するとき'], { h: 51 })}
${H.block(p.hero.lead[0])}<p class="hd-shu"><span class="hd-mae">${H.nb(le.slice(0, k))}</span><b class="hd-dai">${H.nb(le.slice(k))}</b></p>${oriru('取り決めを書く', '#dougu')}`) +
    zb('z-ita', { w: 1440, h: 690, mae: '<rect class="men" x="-900" y="564" width="3240" height="900"/>', b: [[244, 450, 326, 36, 0, { i: 0 }], [436, 538, 150, 36, 90, { i: 1 }], [848, 538, 150, 36, 90, { i: 3 }], [1016, 450, 268, 36, 0, { i: 4 }], [1264, 450, 200, 36, 0, { i: 2 }]], ato: '<path class="yaji" d="M418 606L436 626L454 606M830 470L848 450L866 470"/>' },
      { w: 390, h: 392, mae: '<rect class="men" x="-20" y="136" width="440" height="88"/>', b: [[106, 62, 172, 16, 0, { i: 0 }], [40, 104, 58, 16, 90, { i: 1 }], [40, 254, 58, 16, 90, { i: 3 }], [106, 318, 172, 16, 0, { i: 4 }], [106, 374, 172, 16, 0, { i: 2 }]], ato: '<path class="yaji" d="M31 128L40 138L49 128M31 278L40 288L49 278"/>' },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}"><ul class="kara-ul"><li>${fu(kei.title, [78, 344], [20, -2], { cls: 'zd' })}<ol class="kara-ul">${ol.items.map((i, n) => fu(i.html, [[80, 394], [884, 394], [1166, 394]][n], [[22, 30], [22, 289], [22, 342]][n], { tag: 'li', cls: 'ko' })).join('')}</ol>
<ul class="kara-ul">${ya.items.map((i, n) => fu(i.html, [[468, 510], [880, 510]][n], [[60, 92], [60, 242]][n], { tag: 'li', cls: 'ko ko-s' })).join('')}</ul></li>
<li>${fu(sen.title, [470, 584], [20, 144], { cls: 'zd' })}${fu(H.nb(sen.html), [470, 630], [20, 174, 172], { cls: 'ko ko-s' })}</li></ul></figure>${fuDen(p.name, [1106, 0, 246], [198, 20, 186])}`), [0, 1], 1);
};

// 3：横3本が棚になる。いまの流れ → 論点の一覧 → 規程・3点セット。縦2本が、次の段へ降りる柱
HD['ipo-internal-control'] = (p, H) => {
  const f = p.hero.figure, [lab, ol] = f.blocks, le = p.hero.lead[3].html, k = le.indexOf('取引を誰が'), I = ol.items;
  const tana = (x1, x2, Y, t) => [[(x1 + x2) / 2, Y[0], x2 - x1, t, 0, { i: 0 }], [x2, (Y[0] + Y[1]) / 2, Y[1] - Y[0] - 6, t, 90, { i: 1 }], [(x1 + x2) / 2, Y[1], x2 - x1, t, 0, { i: 4 }], [x2, (Y[1] + Y[2]) / 2, Y[2] - Y[1] - 6, t, 90, { i: 2 }], [(x1 + x2) / 2, Y[2], x2 - x1, t, 0, { i: 3 }]];
  const kami = (i, n) => { const a = n < 4 ? [676 + n * 98, 88] : n === 4 ? [676, 318] : [676, 540], b = n < 4 ? [20 + n * 45, 26] : n === 4 ? [20, 190] : [20, 310]; return fu(H.nb(i.html), a, b, { tag: 'li', cls: `kami${n < 4 ? '' : n === 4 ? ' kami-y' : ' kami-y kami-s'}` }); };
  return hd(p, H, 'ic', mo(p, H, `${daiG(p, H, ['上場準備の内部統制は、', 'どこから始めるか'], { h: 45 })}
<p class="hd-shu"><b class="hd-dai hd-dai2">${H.nb(le.slice(0, k))}</b><span class="hd-ato">${H.nb(le.slice(k))}</span></p>${oriru('取引を1つ、入金までたどる', '#dougu')}`) +
    zb('z-haji', { w: 1440, h: 690, mae: '<rect class="men" x="628" y="-400" width="500" height="1500"/>', b: tana(662, 1084, [220, 440, 662], 24) }, { w: 390, h: 420, mae: '<rect class="men" x="-20" y="-6" width="244" height="440"/>', b: tana(14, 206, [138, 258, 378], 12) },
      `<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}">${fu(lab.html, [676, 44], [22, 0], { cls: 'ko' })}<ol class="kara-ul">${I.map(kami).join('')}</ol></figure>${fuDen(p.name, [1170, -4, 250], [232, -8, 156])}`), [3]);
};

// n-2：電卓から出てくる紙に、4つの期を刷る。横の5本が期の境目、縦の4本が期の長さ（監査証明が必要な2期は太い）
const KI = ['N-3期', 'N-2期', 'N-1期', 'N期'];
export const kikan = (tsuki, nen) => KI.map((_, k) => { const y = nen - 3 + k, m = tsuki; const e = new Date(Date.UTC(y, m, 0)), s = new Date(Date.UTC(y - 1, m, 1)); const f = d => `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; return [f(s), f(e)]; });
HD['ipo-audit-prep'] = (p, H) => {
  const f = p.hero.figure, [ki, lab] = f.blocks, le = p.hero.lead, D = kikan(3, 2030);
  const g = (dx, dy, w, y0, h, t) => { const k = w / 484, x1 = dx + 58 * k, x2 = x1 + 330 * k; return {
    b: [[0, 0], [1, 4], [2, 2], [3, 5], [4, 8]].map(([n, i]) => [(x1 + x2) / 2, y0 + n * h, x2 - x1 - 26 * k, t, 0, { i, z: 'k' + n }]).concat([[0, 1], [1, 3], [2, 6], [3, 7]].map(([n, i]) => [x1 + 36 * k, y0 + (n + .5) * h, h - t - 8, n === 1 || n === 2 ? t * 2.6 : t, 90, { i }])),
    ato: `<path class="waku" d="M${R1(x2 + 10 * k)} ${y0 + h + 8}h${R1(12 * k)}V${y0 + h * 3 - 8}h${R1(-12 * k)}"/>` }; };
  return hd(p, H, 'ia', mo(p, H, `${daiG(p, H, ['上場準備で、', '監査を受ける前に'], { h: 68 })}
<p class="hd-shu"><b class="hd-dai hd-dai2">${H.nb(le[4].html)}</b><span class="hd-ato">${H.nb(hiku('上場を申請する期の直前2期分（N-2期とN-1期）の財務諸表に、監査証明が必要です。'))}</span></p>${oriru('決算月から、N-2期の開始日を見る', '#dougu')}`) +
    zb('z-niki', { w: 1440, h: 690, ...g(752, 80, 492, -52, 100, 11) }, { w: 390, h: 526, ...g(4, 103, 338, 10, 71, 8) },
      `${fuDen(p.name, [752, 80, 492], [4, 103, 338], { betsu: { haba: 120, naga: 182, muji: true } })}<figure class="zb-f" id="outline-figure" role="group" aria-label="${H.attr(f.alt)}"><ol class="kara-ul">${ki.items.map((i, n) => fu(`<b>${i.html}</b><span class="suu" data-ki="${n}">${D[n][0]}<span class="nb">〜${D[n][1]}</span></span>`, [872, -38 + n * 100], [84, 16 + n * 71], { tag: 'li', cls: 'ki' })).join('')}</ol>
<ul class="kara-ul">${fu(H.nb(lab.items[0].html), [1166, 30, 200], [286, 60, 96], { tag: 'li', cls: 'ko ki-ya' })}${fu(H.nb(lab.items[2].html), [1186, 122, 190], [302, 128, 84], { tag: 'li', cls: 'ko' })}${fu(H.nb(lab.items[1].html), [1186, 246, 200], [299, 212, 86], { tag: 'li', cls: 'ko' })}</ul>
${fu('3月決算で、<span class="nb">2030年3月期に</span><span class="nb">申請する場合の例</span>', [78, 654], [20, 500, 350], { tag: 'figcaption', cls: 'chu', at: ' data-kirei' })}</figure>`), [4]);
};

// 41：6つの棒が、7つの日のあいだ。長さは、本当の日数の比
HD['sample-closing'] = (p, H) => {
  const s = buhinNo(setsuNo(p, 's3'), 'steps').items, dd = s.map(i => i.day), X = d => R1(78 + d * 1284 / 85), Y = d => R1(372 + d * 6.5);
  const b = (f, g) => dd.slice(1).map((d, n) => g((f(dd[n]) + f(d)) / 2, f(d) - f(dd[n]) - 4, { i: [2, 5, 3, 4, 0, 1][n], z: 'h' + (n + 1) }));
  const hashira = dd.map((d, n) => n % 2 ? `M${X(d)} 456V482` : `M${X(d)} 520V544`).join('');
  return hd(p, H, 'sk', mo(p, H, `${daiG(p, H, ['決算スケジュール表', '説明用サンプル'], { h: 72, sh: 36 }).replace('<span class="gy"><span class="nb">説明用サンプル</span></span>', '<small class="gy">説明用サンプル</small>')}
<p class="hd-shu"><b class="hd-dai hd-dai2">${H.nb(hiku('子会社の提出日は、親会社がその資料を使う日から逆算します。'))}</b></p>${oriru('作業を1つ選んで、行き着く先を見る', '#dougu')}`) +
    zb('z-hi', { w: 1440, h: 690, mae: '<rect class="obi" x="-900" y="322" width="3240" height="900"/>', b: b(X, (c, l, q) => [c, 501, l, 36, 0, q]), ato: `<path class="hashira" d="${hashira}"/>` }, { w: 390, h: 958, mae: '<rect class="obi" x="-20" y="344" width="440" height="900"/>', b: b(Y, (c, l, q) => [38, c, l, 18, 90, q]), ato: `<path class="hashira" d="${dd.map(d => `M38 ${Y(d)}H58`).join('')}"/>` },
      `<ol class="kara-ul" aria-label="${buhinNo(setsuNo(p, 's3'), 'steps').alt}">${s.map((i, n) => { const ue = n % 2, r = n > 4; return fu(`<span class="suu">${i.time}</span> <b>${i.title}</b> <span>${i.sub}</span>${i.tag ? ` <em>${i.tag}</em>` : ''}`, [X(i.day), ue ? 450 : 548, n === 5 ? 214 : 0].filter((v, k) => k < 2), [64, Y(i.day) - 13], { tag: 'li', cls: `hi${ue ? ' hi-ue' : ''}${r ? ' hi-m' : ''}${i.main ? ' hi-omo' : ''}`, at: ` data-z="h${n}"` }); }).join('')}</ol>${fuDen(p.name, [1010, -90, 332], [60, 0, 276])}`), [], 1);
};

// 8と点：縦の4本が優先度の高い課題、横の3本が中、点が低い課題。どれも、その課題へ下りる入口
HD['sample-jsox'] = (p, H) => {
  const K = L(setsuNo(p, 's3').blocks).find(b => b.role === 'issue').items, kazu = v => K.filter(i => i.io[0].v === v).length;
  const g = (x1, x2, y, t, dx) => { const m = (x1 + x2) / 2, w = x2 - x1 - t * .3, h = y[1] - y[0] - t * .3; return [[x1, (y[0] + y[1]) / 2, h, t, 90, 5], [x2, (y[0] + y[1]) / 2, h, t, 90, 1], [x1, (y[1] + y[2]) / 2, h, t, 90, 4], [x2, (y[1] + y[2]) / 2, h, t, 90, 2], [m, y[0], w, t, 0, 0], [m, y[1], w, t, 0, 6], [m, y[2], w, t, 0, 3], [dx, y[2], t, t, 0]]; };
  const P = g(742, 1040, [48, 344, 640], 78, 1132), S = g(44, 232, [30, 218, 406], 50, 312), D = A => A.map((b, n) => [...b.slice(0, 5), { ...(b[5] === undefined ? {} : { i: b[5] }), c: n < 4 ? 'taka' : n < 7 ? 'naka' : 'hiku', z: 'i' + (n + 1) }]);
  const oku = (n, B) => { const [x, y, l, t, r] = B[n]; return r ? [x - t / 2, y - l / 2, t] : [x - l / 2, y - t / 2, l]; };
  return hd(p, H, 'sj', mo(p, H, `${daiG(p, H, ['現状診断の成果物', '説明用サンプル'], { h: 66, sh: 36 }).replace('<span class="gy"><span class="nb">説明用サンプル</span></span>', '<small class="gy">説明用サンプル</small>')}
<p class="hd-shu"><b class="hd-dai hd-dai3">${H.nb(hiku('決算整理仕訳の確認と棚卸資産の評価減の承認は、行っていると担当者から伺いました。'))}</b><b class="hd-dai hd-dai3">${H.nb(hiku('ただ、誰が何を確かめたかを示す記録は確認できませんでした。'))}</b></p>${oriru('自社にも当てはまる課題を選ぶ', '#dougu')}`) +
    zb('z-hachi', { w: 1440, h: 690, b: D(P) }, { w: 390, h: 742, b: D(S) },
      `<ol class="kara-ul">${K.map((i, n) => fu(`<a href="#issue-${i.no}" data-z="i${i.no}"><span class="no">${i.no}</span><b>${i.q}</b></a>`, oku(n, P), oku(n, S), { tag: 'li', cls: `ka8 ${n < 4 ? 'ka8-t' : n < 7 ? 'ka8-n' : 'ka8-h'}` })).join('')}</ol>
<ul class="kara-ul">${['高', '中', '低'].map((v, n) => fu(`<span class="yu yu-${n}"></span>優先度 <b>${v}</b> ${kazu(v)}件`, [1132, 60 + n * 42], [266, 24 + n * 34], { tag: 'li', cls: 'ko ko-s' })).join('')}</ul>${fuDen(p.name, [1130, 214, 232], [92, 466, 206])}`));
};

// 404：開けなかった番号の画素14本が、4本・6本・4本に分かれて、3つの行き先の枠になる
HD['404'] = (p, H) => {
  const [t, ln] = p.hero.lead, I = ln.items;
  const waku = (x1, x2, y1, y2, t, N, z) => { const m = (y1 + y2) / 2, q = i => ({ i, z }); return N.length === 4 ? [[(x1 + x2) / 2, y1, x2 - x1 - 6, t, 0, q(N[0])], [(x1 + x2) / 2, y2, x2 - x1 - 6, t, 0, q(N[1])], [x1, m, y2 - y1 - 6, t, 90, q(N[2])], [x2, m, y2 - y1 - 6, t, 90, q(N[3])]]
    : [[(x1 + x2) / 2, y1, x2 - x1 - 6, t, 0, q(N[0])], [(x1 + x2) / 2, y2, x2 - x1 - 6, t, 0, q(N[1])], [x1, (y1 + m) / 2, m - y1 - 4, t, 90, q(N[2])], [x1, (y2 + m) / 2, y2 - m - 4, t, 90, q(N[3])], [x2, (y1 + m) / 2, m - y1 - 4, t, 90, q(N[4])], [x2, (y2 + m) / 2, y2 - m - 4, t, 90, q(N[5])]]; };
  const N = [[12, 13, 10, 11], [4, 7, 9, 8, 5, 6], [2, 3, 0, 1]];
  return `<header class="d-atama hd hd-nf"><div class="hd-n">${mo(p, H, `${daiG(p, H, ['お探しのページは、', '見つかりませんでした。'], { h: 58, sh: 32 })}
<p class="d-en" lang="en">${p.hero.en}</p><p class="hd-shu hd-ato">${t.html}</p>`)}${zb('z-nashi', { w: 1440, h: 690, b: N.flatMap((n, k) => waku(90 + k * 432, 486 + k * 432, 500, 640, 20, n, 'n' + k)) }, { w: 390, h: 640, b: N.flatMap((n, k) => waku(28, 362, 18 + k * 104, 98 + k * 104, 12, n, 'n' + k)) },
    `<ul class="kara-ul">${I.map((i, k) => fu(H.a(i, `<b>${i.t}</b>`, { at: { 'data-z': 'n' + k } }), [102 + k * 432, 512, 372], [36, 25 + k * 104, 318], { tag: 'li', cls: 'nf' })).join('')}</ul>${fuDen(p.name, [954, -36, 408], [66, 334, 258])}`)}</div></header>`;
};

// ── 4. 本文の部品と節 ──────────────────────────
// 先頭の要素に class を足す
const cl = (h, c) => /^<\w+[^>]*? class="/.test(h) ? h.replace(' class="', ` class="${c} `) : h.replace(/^<(\w+)/, `<$1 class="${c}"`);
// 節ごとの見せ方。k は節の組み方（dai はじめの段落を大きく／yoko 見出しを左に／men うすい面／musubi 結び）
// faq・dl・p は、上から順の部品の見せ方。faq は「見せ方:問いの数,見せ方」で途中から変えられる
const MS = {
  'close-faster': { s1: { k: 'dai', faq: ['ai:1,mado'] }, s2: { k: 'men' }, s3: { k: 'yoko', faq: ['mado'] }, s4: { k: 'dai', faq: ['ban'] }, s5: { faq: ['kami'] }, s6: { k: 'musubi' } },
  'closing-outsourcing': { s1: { k: 'dai', faq: ['ban:4,ai'] }, s2: { k: 'men', w: [1, 2], faq: ['kagi'] }, s3: { faq: ['kami'] }, s4: { k: 'yoko', faq: ['ai'] }, s5: { k: 'musubi' } },
  'consolidation-package': { s1: { k: 'yoko', faq: ['ai'] }, s2: { k: 'men', p: ['dai'] }, s3: { k: 'dai' } },
  'intercompany-balances': { s1: { k: 'dai', faq: ['ban:2,ai'] }, s2: { k: 'men', faq: ['mado'] }, s3: { k: 'yoko', faq: ['ai:1,mado'] }, s4: { k: 'dai', faq: ['ban'] }, s5: { k: 'yoko', faq: ['kagi'] } },
  'subsidiary-closing': { s1: { k: 'dai', faq: ['ban3'] }, s2: { w: [1, 4], wk: 'jun4', faq: ['kami'] }, s3: { k: 'men', faq: ['kagi'] }, s4: { faq: ['ban3'] }, s5: { k: 'yoko', faq: ['ai'] }, s6: { k: 'musubi' } },
  'accounting-changes-2027': { s1: { k: 'dai', faq: ['mado'] }, s2: { faq: ['kami'] }, s3: { k: 'men', faq: ['ban'] }, s4: { k: 'yoko', faq: ['kagi'] }, s5: { faq: ['ban'] }, s6: { k: 'dai' }, s7: { k: 'musubi', faq: ['mado'] } },
  'jsox-guide': { s1: { k: 'dai' }, s2: { faq: ['mado'] }, s3: { k: 'men' }, s4: { k: 'yoko', faq: ['kagi'] }, s5: { k: 'dai', faq: ['ban'] }, s6: { k: 'yoko', faq: ['mado'] }, s7: { dl: ['retsu'] } },
  'jsox-outsourcing': { s1: { dl: ['bt'], faq: ['mado'] }, s2: { k: 'men', dl: ['toki'], faq: ['kagi'] }, s3: { k: 'yoko', faq: ['mado'] }, s4: { dl: ['retsu'] }, s5: { k: 'musubi' } },
  'ipo-audit-prep': { s1: { dl: ['bt'], faq: ['mado'] }, s2: { k: 'men', faq: ['kami'] }, s3: { k: 'dai', dl: ['retsu'], faq: ['ai'] }, s4: { k: 'yoko', faq: ['kagi'] }, s5: { k: 'dai', dl: ['retsu'], faq: ['mado'] } },
  'ipo-internal-control': { s1: { dl: ['retsu'], faq: ['mado'] }, s2: { k: 'yoko', faq: ['mado'] }, s3: { k: 'men' }, s4: { k: 'dai' }, s5: { k: 'yoko', faq: ['kagi'] }, s6: { k: 'musubi' } },
  'sample-closing': { s1: { dl: ['retsu'] }, s3: { ake: 1 }, s2: { k: 'yoko', faq: ['mado'] }, s4: { k: 'men', faq: ['kami'] }, s5: { faq: ['ai'] }, s6: { k: 'dai', faq: ['ban'] }, s7: { k: 'yoko', faq: ['kagi'] }, s8: { dl: ['bt'] } },
  'sample-jsox': { s1: { dl: ['retsu'], faq: ['mado'] }, s2: { k: 'men', ul: ['dai'], faq: ['mado'] }, s3: { faq: ['kd', 'mado'] }, s4: {}, s5: { dl: ['bt'] } },
};

// 節：部品に見せ方の札を付けてから組む。道具は、決めた節のすぐあとに置く
export const setsu = (p, s, H) => {
  const m = (MS[p.name] || {})[s.id] || {}, kazu = {};
  for (const b of L(s.blocks)) { const n = kazu[b.type] = (kazu[b.type] ?? -1) + 1, v = L(m[b.type])[n]; if (v !== undefined) b.kata = v; }
  if (m.k === 'dai' || m.k === 'musubi') { const b = L(s.blocks).find(b => b.type === 'p'); if (b && !b.kata) b.kata = 'dai'; }
  const nk = H.naka1(p, s).filter(b => !(p.name === 'sample-closing' && b.type === 'steps' && b.role === 'dates')).map(b => H.block(b));
  if (m.w) { const [a, z] = m.w, x = nk.splice(a, z - a + 1); nk.splice(a, 0, `<div class="${m.wk || 'futari'}">${x.join('')}</div>`); }
  const t = (TASU[p.name] || {})[s.id];                        // 本文の言葉で足した図
  if (t) nk.splice(t.n ?? nk.length, 0, t.f(p, H));
  if (m.ake) { let n = 0; nk.forEach((h, i) => { nk[i] = h.replace(/<details class="t"/g, x => n++ === m.ake ? x + ' open' : x); }); }   // はじめから開いておく1つ
  const html = `<section${s.id ? ` id="${s.id}"` : ''} class="s s2${m.k && m.k !== 'dai' ? ' k-' + m.k : ''}" data-setsu>${H.mado(s.ids)}${H.midashi(s)}\n<div class="s-naka">${nk.join('\n')}</div>\n${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</section>`;
  const d = DG[p.name];
  return d && d.ato === s.id ? html + '\n' + d.f(p, H) : html;
};

// 質問の見せ方：ai 開いたまま問いと答えを並べる／mado 表示窓が問いを言う／ban 鍵を横に並べる／kami 左に鍵、右に答えの紙／kagi 縦の鍵の列（既定）
const toiAi = (I, H) => `<div class="b-toi toi-ai">${I.map(i => `<div class="ta"${i.id ? ` id="${i.id}"` : ''}>${H.mado(i.ids)}<h3 class="ta-q"><span class="k-dai">${H.nb(i.q)}</span>${i.sub ? `<span class="k-soe">${i.sub}</span>` : ''}</h3><div class="ta-a">${H.blocks(i.a)}</div></div>`).join('')}</div>`;
export const buhin = {
  p: (b, H, moto) => b.kata ? cl(moto(b), 'p-' + b.kata) : moto(b),
  ul: (b, H, moto) => b.kata ? cl(moto(b), 'ul-' + b.kata) : moto(b),
  faq: (b, H, moto) => {
    if (!b.kata) return moto(b); if (b.kata === 'kd') return kadai(b, H);
    const I = b.items.slice(), o = [];
    for (const g of b.kata.split(',')) { const [k, n] = g.split(':'), J = I.splice(0, n ? +n : I.length); if (J.length) o.push(k === 'ai' ? toiAi(J, H) : moto({ ...b, id: o.length ? undefined : b.id, items: J }).replace('class="b-toi', `${k === 'kami' ? 'data-kami ' : ''}class="b-toi toi-${k === 'ban3' ? 'ban toi-ban3' : k}`)); }
    return o.join('\n');
  },
  dl: (b, H, moto) => {
    const dt = b.items.map(i => H.text(i.dt)), v = b.role === 'matches' ? 'hikari' : b.kata || (dt[0] === '足りる例' ? 'rei' : /^集計漏れ/.test(dt[0]) ? 'uchi' : '');
    if (v === 'hikari') return `<figure class="hk">${`<dl class="b-dl hk-d">${b.items.map(i => { const nai = /なし$/.test(H.text(i.dd)); return `<div class="${nai ? 'hk-0' : 'hk-1'}"><dt>${i.dt}</dt><dd><i class="bou" aria-hidden="true"></i>${i.dd}</dd></div>`; }).join('')}</dl>`}</figure>`;
    return v ? moto(b).replace('class="b-dl', `style="--n:${b.items.length}" class="b-dl dl-${v}`) : moto(b);
  },
  figure: (b, H, moto) => ({ f4: zuF4, fm: zuFm, f3: zuF3, f2: zuF2 }[b.moto] || moto)(b, H),
  steps: (b, H, moto) => (({ flow: zuNagare, months: zuTsukiji }[b.role]) || { 'close-faster': zuJun, 'jsox-guide': zuDan, 'ipo-internal-control': zuKonkyo, 'accounting-changes-2027': zuTsuki }[IMA.name] || moto)(b, H),
  compare: (b, H, moto) => b.role === 'pair' ? cl(moto(b), 'kb-tsui') : moto(b),
  download: (b, H, moto) => `<div class="b-kubari kb-s">${H.mado(b.ids)}<span class="kb-e" aria-hidden="true">${nana('20')}</span><div class="kb-m">${b.html ? `<p>${b.html}</p>` : ''}<p>${H.a({ ...b, sub: undefined }, b.t)}</p>${b.sub ? `<p class="kb-k">${b.sub}</p>` : ''}${b.note ? `<p class="b-chu">${b.note}</p>` : ''}</div></div>`,
  };

// ── 本文の図 ─────────────────────────────────
const kagiT = (i, H, atama) => `<details class="t"${i.id ? ` id="${i.id}"` : ''}><summary><span class="t-toi">${atama}<span class="k-dai">${H.dai(i.title, i.kire)}</span></span></summary>\n<div class="t-naka">${H.blocks(i.blocks)}</div></details>`;
const bou = (c = '') => `<i class="bou${c ? ' ' + c : ''}" aria-hidden="true"></i>`;

// 原因 → 改善の順番。左に原因の札、棒が届いた先に、押せる鍵
const zuJun = (b, H) => `<figure class="jun" role="group" aria-label="${H.attr(b.alt)}"><p class="b-kashira">${b.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol class="jun-o">${b.items.map(i => `<li><p class="jun-m">${i.from.map(f => `<span>${H.nb(f)}</span>`).join('')}</p>${bou()}${kagiT(i, H, `<span class="k-no">${i.no}</span>`)}</li>`).join('')}</ol><figcaption class="b-chu">${b.caption}</figcaption></figure>`;

// 6つの段階。2つずつの組を、縦の棒がまとめる
const zuDan = (b, H) => { const g = []; for (const i of b.items) { const l = g[g.length - 1]; if (l && l.g === i.group) l.i.push(i); else g.push({ g: i.group, i: [i] }); }
  return `<figure class="dan6" role="group" aria-label="${H.attr(b.alt)}"><ol>${g.map((x, n) => `<li class="dan6-g">${bou('bou-t')}<p class="dan6-n">${H.nb(x.g)}</p><ol${n ? ` start="${n * 2 + 1}"` : ''}>${x.i.map(i => `<li>${kagiT(i, H, `<span class="k-no">${i.no}</span>`)}</li>`).join('')}</ol></li>`).join('')}</ol></figure>`; };

// 時期の根拠3つ。規則は塗った棒、審査は枠の棒、目安は切れた棒
const zuKonkyo = (b, H) => `<figure class="kk" role="group" aria-label="${H.attr(b.alt)}"><ol>${b.items.map((i, n) => `<li class="kk-${n}"><p class="kk-n">${i.kind}</p><p class="kk-b" aria-hidden="true">${bou(n === 1 ? 'bou-w' : '').repeat(3)}</p>${kagiT(i, H, '')}</li>`).join('')}</ol></figure>`;

// 準備の日程：月の鍵を横に並べ、押した月の中身が下の紙に出る
const zuTsuki = (b, H) => `<figure class="tk" role="group" aria-label="${H.attr(b.alt)}"><ol class="tk-o" data-kami="yoko">${b.items.map(i => `<li>${kagiT(i, H, `<span class="k-toki">${H.nb(i.time)}</span>`)}</li>`).join('')}</ol></figure>`;

// 経営者 → 報告書 → 監査人
const zuNagare = (b, H) => `<figure class="ng" role="group" aria-label="${H.attr(b.alt)}"><ol>${b.items.map((i, n) => `<li class="ng-${n}">${i.kind ? `<span class="ng-k">${i.kind}</span>` : ''}<strong>${H.nb(i.title)}</strong>${i.html ? `<p>${i.html}</p>` : ''}</li>`).join('')}</ol></figure>`;

// 借手のリース期間：足した長さが、下の棒と同じ
const zuF3 = (b, H) => { const [u, t] = b.blocks; return `<figure class="zf z3" role="group" aria-label="${H.attr(b.alt)}"><ul>${u.items.map((i, n) => `<li class="z3-${i.on ? 'on' : 'off'}"><span>${H.nb(i.html)}</span>${bou(i.on ? '' : 'bou-w')}</li>`).join('')}</ul><p class="z3-t">${bou()}<b>${t.html}</b></p><figcaption>${b.caption}</figcaption></figure>`; };

// 確認日と、公表の承認日。2つの日のあいだだけ、模様が変わる
const zuF2 = (b, H) => `<figure class="zf z2" role="group" aria-label="${H.attr(b.alt)}"><ul>${b.blocks[0].items.map((i, n) => `<li class="z2-${n}"><b>${H.nb(i.title)}</b><ol>${i.blocks[0].items.map(x => `<li>${x.html}</li>`).join('')}</ol><span class="z2-b" aria-hidden="true">${bou()}${n ? bou('bou-w') : ''}</span></li>`).join('')}</ul><figcaption>${b.caption}</figcaption></figure>`;

// 10の会社。丸が鍵になっていて、対象の会社だけ押し込まれている
const zuFm = (b, H) => { const [c, l] = b.blocks, R = [46, 40, 35, 31, 27, 24, 21, 18.5, 16, 13.5];
  const retsu = M => { let x = 4; return `<svg viewBox="0 0 800 108" aria-hidden="true" focusable="false">${M.map((m, n) => { const r = R[n], cx = x + r; x += r * 2 + 26; return `<g class="fm-${m}"><circle class="fm-k" cx="${cx}" cy="${100 - r}" r="${r}"/><circle class="fm-m" cx="${cx}" cy="${100 - r - (m === 'off' ? r * .16 + 3 : 0)}" r="${r}"/>${m === 'added' ? `<path d="M${cx - r * .5} ${100 - r}H${cx + r * .5}M${cx} ${100 - r * 1.5}V${100 - r * .5}"/>` : ''}</g>`; }).join('')}</svg>`; };
  return `<figure class="zf fm" role="group" aria-label="${H.attr(b.alt)}"><ul class="fm-u">${c.items.map(i => `<li><b>${H.nb(i.title)}</b>${i.sub ? `<span>${i.sub}</span>` : ''}${retsu(i.marks)}</li>`).join('')}</ul><ul class="fm-l">${l.items.map(i => `<li><svg viewBox="0 0 26 28" aria-hidden="true" focusable="false"><g class="fm-${i.mark}"><circle class="fm-k" cx="13" cy="16" r="10"/><circle class="fm-m" cx="13" cy="${i.mark === 'off' ? 12 : 16}" r="10"/>${i.mark === 'added' ? '<path d="M8 16H18M13 11V21"/>' : ''}</g></svg>${i.html}</li>`).join('')}</ul><figcaption>${b.caption}</figcaption></figure>`; };

// 3か月の工程表。課題は1本の棒。評価減の課題だけ、2つの月にまたがる
const zuTsukiji = (b, H) => { const O = [[2, 1, 0], [0, 1, 2, 3], [0, 1, 2]];
  return `<figure class="kt" role="group" aria-label="${H.attr(b.alt)}"><ol class="kt-o">${b.items.map((m, n) => `<li class="kt-t"><p class="kt-n">${m.title}</p><ul>${m.blocks[0].items.map(i => { const no = (/#issue-(\d)/.exec(i.html) || [])[1]; return `<li class="kt-i${i.carry ? ' kt-' + i.carry : ''}"${no ? ` data-kd="${no}" data-z="i${no}"` : ''}>${i.html}</li>`; }).join('')}</ul></li>`).join('')}</ol></figure>`; };

// ── 本文の言葉で足した図 ─────────────────────────
const TASU = {
  // 期限の物差し：1本が15日。目安は枠、法律の期限は塗り
  'close-faster': { s5: { n: 1, f: (p, H) => { const D = (n, a, b, c) => `<li class="mn-${n}" style="--d:${a}"><b>${hiku(b, p)}</b>${c ? `<span>${hiku(c, p)}</span>` : ''}</li>`;
    return `<figure class="mn"><div class="mn-b" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(k => bou(k < 3 ? 'bou-w' : '')).join('')}</div><ol>${D('a', 0, '期末')}${D('e', 30, '30日以内', 'より望ましい')}${D('c', 45, '45日以内', '決算短信')}${D('d', 90, '3か月以内', '有価証券報告書')}</ol><figcaption>${bou('bou-w')}取引所の目安${bou()}法律の期限</figcaption></figure>`; } } },
  // 決算書の側から、逆にたどる
  'jsox-guide': { s1: { n: 5, f: (p, H) => `<figure class="gy4"><ol>${['開示', '決算書', '試算表', '仕訳'].map(t => `<li>${hiku(t, p)}</li>`).join('')}</ol></figure>` } },
  // 予定日と期限・目安の差。棒の長さが、差の日数
  'sample-closing': { s5: { n: 1, f: (p, H) => { const t = L(setsuNo(p, 's5').blocks).flatMap(b => b.type === 'faq' ? b.items.flatMap(i => i.a) : [b]).find(b => b.type === 'table'), k = t.head.findIndex(h => /差/.test(H.text(h.html))), R = t.rows.map(r => ({ na: H.text(r[0].html), n: parseInt(H.text(r[k].html), 10) }));
    return `<figure class="sa" aria-label="予定日と、期限・目安の差"><ul>${R.map(r => `<li class="${r.n < 2 ? 'sa-1' : ''}" style="--n:${r.n}"><span>${H.nb(r.na)}</span>${bou()}<b class="suu">${r.n}日</b></li>`).join('')}</ul></figure>`; } } },
};

// 現状診断の8つの課題（頭の大きな8と、同じ番号で応え合う）
const kadai = (b, H) => `<ol class="kd">${b.items.map(i => `<li class="kd-${i.level}" data-kd="${i.no}" data-z="i${i.no}"><details class="t" id="${i.id}"><summary><span class="t-toi"><span class="k-no">${i.no}</span><span class="k-dai">${H.nb(i.q)}</span><span class="k-soe">${i.sub}</span>${i.io.map(o => `<span class="kd-y"><small>${o.k}</small><b>${o.v}</b></span>`).join('')}</span></summary>\n<div class="t-naka">${H.blocks(i.a)}</div></details></li>`).join('')}</ol>`;

// ── 5. 手を動かす所 ────────────────────────────
// 画面の地の色の「電卓の胴」に、鍵・つまみ・窓を並べる。動きは js/yomu-<札>.js、共通の所は js/yomu.js の KY.dougu
// 7本の画素の数字。桁の数を先に決めておき、js が点け消しする
const KEI7 = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
const SEN7 = { a: [10, 2.6, 14, 5.2, 0], b: [17.4, 10.2, 14.4, 5.2, 90], c: [17.4, 25.8, 14.4, 5.2, 90], d: [10, 33.4, 14, 5.2, 0], e: [2.6, 25.8, 14.4, 5.2, 90], f: [2.6, 10.2, 14.4, 5.2, 90], g: [10, 18, 14, 5.2, 0] };
const n7 = (v, keta) => { const s = String(v).padStart(keta, ' '); return `<svg class="n7" viewBox="0 0 ${keta * 26 - 6} 36" style="--k:${keta}" aria-hidden="true" focusable="false">${[...s].map((c, i) => `<g transform="translate(${i * 26} 0)">${Object.entries(SEN7).map(([g, q]) => `<path data-g="${g}"${(KEI7[c] || '').includes(g) ? ' class="on"' : ''} d="${bo(...q)}"/>`).join('')}</g>`).join('')}</svg>`; };
// 道具の台。fuda ページ別の js の札、dai 見出し、soe 使い方の1文、saki 相談へのリンク先
const dg = (fuda, dai, soe, naka, { chu = '', id = 'dougu' } = {}) => `<section class="dg dg-${fuda}" id="${id}" data-dougu="${fuda}" aria-labelledby="dg-m"><h2 class="dg-m" id="dg-m">${dai}</h2><p class="dg-s">${soe}</p>${naka}${dgAshi(chu)}</section><script src="js/yomu-${fuda}.js" defer></script>`;
const dgAshi = chu => `<div class="dg-ashi js-dake"><button type="button" class="f-utsusu" data-dg-utsusu>この結果をコピー</button><a class="dg-okuru" href="contact.html" data-dg-okuru><span class="ik" aria-hidden="true"><span class="ik-e"></span></span><span>この内容で相談する</span></a><p class="dg-chu">${chu}会計処理を決めるのは、貴社です。入力した内容は、この画面の外へ送りません。</p></div><p class="vh" aria-live="polite" data-dg-yomi></p>`;
// 答えの窓。数字と言葉を組にする
const kotae = (suji, keta, tani, bun, shita = '') => `<div class="dm"><p class="dm-s"><span class="vh" data-dm-suji>${suji}</span>${n7(suji, keta)}<span class="dm-t">${tani}</span></p><div class="dm-b"><p class="dm-o" data-dm-o>${bun}</p>${shita}</div></div>`;
const ek = (naka, at = '', on = false) => `<button type="button" class="ek" aria-pressed="${on}"${at}>${naka}</button>`;
const ran = (id, na, v, at = '') => `<div class="dr"><label for="${id}">${na}</label><div class="f-hako"><input id="${id}" type="text" value="${v}" autocomplete="off" maxlength="80"${at}></div></div>`;
const tsukiBan = (na, v) => `<fieldset class="tb"><legend>${na}</legend><div class="tb-b">${Array.from({ length: 12 }, (_, k) => `<button type="button" class="ek" data-tsuki="${k + 1}" aria-pressed="${k + 1 === v}">${k + 1}<small>月</small></button>`).join('')}</div></fieldset>`;

// 決算早期化：図の5つの日付が、そのままつまみになる
const zuF4 = (b, H) => { const [hi, ma] = b.blocks, D = [5, 10, 19, 23, 26], NA = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'];
  return `<figure class="dg dg-cf" id="${b.id}" role="group" aria-label="${H.attr(b.alt)}" data-dougu="cf"><p class="dg-s js-dake">日付の鍵を左右に動かすと、4つの長さが変わります。架空の例から始まります。</p>
<div class="cf"><p class="cf-j" aria-hidden="true">${[[0, '4月1日'], [10, '4月11日'], [20, '4月21日'], [30, '5月1日'], [40, '5月11日']].map(([d, t]) => `<span style="--d:${d}">${t}</span>`).join('')}</p>
<ol class="cf-h">${hi.items.map((i, n) => `<li style="--d:${D[n]};grid-row:${n * 2 + 2}"><span class="cf-na">${i.html}</span><output class="cf-n js-dake" data-cf-n></output><span class="cf-r"><u></u><input class="rg js-dake" type="range" min="0" max="40" value="${D[n]}" aria-label="${NA[n]}" data-cf="${n}"></span></li>`).join('')}</ol>
<ol class="cf-m">${ma.items.map((i, n) => `<li class="cf-${i.state}" style="--a:${D[n]};--b:${D[n + 1]};grid-row:${n * 2 + 3}"><span class="cf-l">${i.html}</span><span class="cf-w"><i><b class="bou${i.state === 'stop' || i.state === 'wait' ? '' : ' bou-w'}"></b></i></span><span class="cf-d js-dake" data-cf-d></span></li>`).join('')}</ol></div>
<figcaption>${b.caption}</figcaption>
<div class="js-dake">${kotae(9, 2, '日', 'いちばん長いのは、業務の集中です。', '<p data-dm-n></p>')}</div>${dgAshi('')}</figure><script src="js/yomu-cf.js" defer></script>`; };

const DG = {
  // 委託：3つの欄が、窓の3つの画素を点ける
  'closing-outsourcing': { ato: 's3', f: (p, H) => dg('co', '委託する作業を、1行で書く', '作業を1つ選び、3つの欄を書きます。空いた欄は、まだ決まっていないことです。', `<div class="co"><fieldset class="co-s"><legend>作業</legend><div class="co-k">${['親子間の残高照合', '決算整理の計算', '税効果の計算', '勘定科目の増減の分析', '連結パッケージの確認', '連結精算表の作成', '連結キャッシュ・フロー計算書の作成', '注記の案の作成', '決算短信の原稿の作成', '数値の照合', '監査法人に提出する資料の準備', '質問への回答の案の作成'].map((t, n) => ek(H.nb(t), ` data-co-s="${t}"`, !n)).join('')}</div></fieldset>
<div class="co-r">${ran('co-0', '元資料', '同じ基準日の、売掛金と買掛金の明細')}${ran('co-1', '成果物', '片方の明細にだけ載っている取引の一覧')}${ran('co-2', '社内で確認する人', '連結担当者')}</div>
<div class="co-q"><fieldset><legend>${H.nb(hiku('誰がやっても同じ結論になり、やり方がマニュアルで決まっている') + 'か')}</legend><div class="eks" data-co-q="a">${ek('決まっている', ' data-v="1"', true)}${ek('これから決める', ' data-v="0"')}</div></fieldset><fieldset><legend>${H.nb('どの判断をとるかで、数字が大きく変わるか')}</legend><div class="eks" data-co-q="b">${ek('変わらない', ' data-v="0"', true)}${ek('変わる', ' data-v="1"')}</div></fieldset></div></div>
${kotae(3, 1, 'か所とも書けた', '外部に任せてよい仕事です。', '<p data-dm-n></p>')}`) },
  // 増減：金額のものさしの上に、3つの例が立つ
  'consolidation-package': { ato: 's2', f: (p, H) => dg('cp', '閾値を動かして、3つの例を分ける', '金額の閾値を動かすと、理由を書いてもらう例が変わります。金額と率は、説明のための数値です。', `<div class="cp"><div class="cp-b" aria-hidden="true"><span class="cp-s"></span>${[['zan', 80], ['jin', 600], ['uri', 30000]].map(([k, m]) => `<i class="cp-i cp-${k}" style="--x:${R1(Math.log10(m / 10) / 4 * 100)}"></i>`).join('')}</div><input class="rg" type="range" min="0" max="80" value="60" aria-label="金額の閾値" data-cp><p class="cp-j" aria-hidden="true"><span>10万円</span><span>100万円</span><span>1,000万円</span><span>1億円</span><span>10億円</span></p>
<ul class="cp-u">${[['zan', '残高', '100万円 → 20万円', '率 80%', '金額 80万円'], ['jin', '人件費', '人員も給与も減っているのに増えた', '率 20%', '金額 600万円'], ['uri', '売上', '100億円 → 103億円', '率 3%', '金額 3億円']].map(([k, a, b, c, d]) => `<li data-cp-r="${k}"><b>${a}</b><span>${H.nb(b)}</span><span class="cp-k">${c}　${d}</span><p data-cp-k></p></li>`).join('')}</ul></div>
${kotae(1, 1, '億円', '閾値を1億円にすると、理由を書いてもらうのは、売上です。', '<p data-dm-n></p>')}`) },
  // 残高：9本の棒が、理由の分かった分だけ片付く
  'intercompany-balances': { ato: 's3', f: (p, H) => dg('ib', '差額18万円を、2枚の請求書でほどく', '親会社の明細にだけある請求書が、2枚あります。子会社の元帳で、1枚ずつ確かめます。', `<div class="ib">${[['0', '請求書 A', '12万円', 6], ['1', '請求書 B', '6万円', 3]].map(([n, a, k, b]) => `<div class="ib-k" data-ib="${n}"><p class="ib-n"><b>${a}</b><span class="suu">${k}</span></p><p class="ib-b" aria-hidden="true">${bou().repeat(b)}</p><fieldset><legend>${H.nb('子会社の元帳に、期末の残高はあるか')}</legend><div class="eks" data-q="a">${ek('ある', ' data-v="1"')}${ek('ない', ' data-v="0"')}</div></fieldset><fieldset><legend>${H.nb('計上した月は、両社で同じか')}</legend><div class="eks" data-q="b">${ek('同じ', ' data-v="1"')}${ek('違う', ' data-v="0"')}</div></fieldset><p class="ib-w" data-w></p></div>`).join('')}</div>
${kotae(18, 2, '万円', 'まだ説明できない差です。', '<p data-dm-n></p>')}<div class="ib-t js-dake" data-ib-t></div>`) },
  // 子会社：丸い鍵が、確かめる順に並びかわる
  'subsidiary-closing': { ato: 's1', f: (p, H) => dg('sc', '8社を、確かめる順に並べる', '会社の鍵を押して、当てはまる事情を選びます。' + hiku('大きさは会社の規模です。数と並びは、説明のための例です。'), `<div class="sc"><ol class="sc-o" data-sc-o>${[...'AHBCDEFG'].map(k => `<li data-na="${k}"><button type="button" class="sc-k" style="--r:${HANKEI['ABCDEFGH'.indexOf(k)]}" aria-pressed="${k === 'H'}"><span>${k}社</span><i class="bou"></i></button></li>`).join('')}</ol>
<fieldset class="sc-j"><legend><b data-sc-na>H社</b>に当てはまる事情</legend>${['人やシステムが変わった', hiku('起票と承認が同じ人で、ほかの人の確認がな') + 'い', '長期間、評価範囲外'].map((t, n) => ek(H.nb(t), ` data-sc-j="${n}"`, n === 1)).join('')}</fieldset></div>
${kotae(1, 1, '社', 'H社を、2番めに確かめます。', '<p data-dm-n></p>')}`) },
  // 2027年：決算月の鍵を押すと、4つの帯の始まりが動く
  'accounting-changes-2027': { ato: 's1', f: (p, H) => dg('ac', '決算月から、始まる日を見る', '決算月を押すと、最初に適用される期首と、その年度末が出ます。', `<div class="ac">${tsukiBan('決算月', 3)}<div class="ac-e" aria-hidden="true"><p class="ac-j"><span>2027年</span><span>2028年</span><span>2029年</span></p><p class="ac-r"><b>新リース・後発事象</b>${bou()}</p><p class="ac-r"><b>継続企業（案）</b>${bou('bou-w')}</p></div></div>
<div class="dm dm-2"><p class="dm-d"><span>最初に適用される期首</span><b class="suu" data-ac-a>2027年4月1日</b></p><p class="dm-d"><span>その年度末</span><b class="suu" data-ac-b>2028年3月31日</b></p><div class="dm-b"><p data-dm-n></p></div></div>`, { chu: '早期適用した会社は、別です。' }) },
  // J-SOX：期末日と提出日のあいだで、扱いが変わる
  'jsox-guide': { ato: 's3', f: (p, H) => dg('jg', '是正が終わる日から、扱いを見る', '3月決算の会社が、内部統制報告書を6月17日に提出する場合の例です。是正が終わる予定の日を動かします。', `<div class="jg"><div class="jg-e" aria-hidden="true"><i class="bou jg-a"></i><i class="jg-b"></i><span class="jg-h jg-h1">期末日<small>3月31日</small></span><span class="jg-h jg-h2">提出日<small>6月17日</small></span></div><input class="rg" type="range" min="0" max="167" value="58" aria-label="是正が終わる予定の日" data-jg><p class="jg-j" aria-hidden="true"><span>1月1日</span></p></div>
${kotae(31, 2, '日前', '2月28日に是正が終わると、期末日の31日前です。', '<p data-dm-n></p>')}`) },
  // J-SOXの委託：4つの欄で1枚の取り決め
  'jsox-outsourcing': { ato: 's2', f: (p, H) => dg('jo', '委託の取り決めを、1枚にする', '決算整理仕訳の確認手続について、運用状況の評価を委託する例です。欄を空けると、決まっていない留意事項が出ます。', `<div class="jo tape">${[['評価の対象期間', '当期の4月から12月まで', '基本的な要件'], ['どの仕訳から、何件をどう選ぶか', '決算整理仕訳の一覧から。件数と選び方の根拠を残す', '基本的な要件'], ['報告に書く内容', '抜き出した仕訳と、誰が、いつ、何を確認したか', '報告に含める事項'], ['進み具合を確かめる日', '毎月の終わり', '進捗の確認']].map(([a, v, k], n) => `<div class="jo-r"><label for="jo-${n}">${H.nb(a)}</label><textarea id="jo-${n}" rows="2" maxlength="80" autocomplete="off" data-ryui="${k}">${v}</textarea><button type="button" class="f-kesu" data-jo-k="${n}" aria-label="${a}を空ける">空ける</button></div>`).join('')}</div>
${kotae(4, 1, 'つとも決まった', '委託前に決める欄が、そろいました。', '<p data-dm-n></p>')}`) },
  // 監査を受ける前に：決算月と申請期から、4つの期
  'ipo-audit-prep': { ato: 's3', f: (p, H) => dg('ia', '決算月から、N-2期の開始日を見る', '決算月と、上場を申請する期を選びます。', `<div class="ia"><div class="ia-s">${tsukiBan('決算月', 3)}<div class="ia-n"><p id="ia-l">上場を申請する期（N期）</p><div class="ia-o"><button type="button" class="ek" data-ia="-1" aria-label="1年早くする">−</button><output aria-labelledby="ia-l" data-ia-n>2030年3月期</output><button type="button" class="ek" data-ia="1" aria-label="1年遅くする">＋</button></div></div></div>
<ol class="ia-k">${KI.map((k, n) => `<li class="${n === 1 || n === 2 ? 'ia-m' : ''}"><b>${k}</b><span class="suu" data-ia-k="${n}">${kikan(3, 2030)[n].join('〜')}</span>${bou()}${n === 1 || n === 2 ? '<span class="ia-f">監査証明が必要</span>' : ''}</li>`).join('')}</ol></div>
<div class="dm dm-2"><p class="dm-d"><span>N-2期の開始日</span><b class="suu" data-ia-a>2027年4月1日</b></p><div class="dm-b"><p class="dm-o" data-dm-o></p><p data-dm-n></p></div></div>`, { chu: '決算期を変更する会社には、そのまま当てはまりません。' }) },
  // 内部統制のはじめ：4つの記録に、3つの問い
  'ipo-internal-control': { ato: 's1', f: (p, H) => dg('ic', '取引を1つ、入金までたどる', '代表的な取引を1つ思い浮かべて、4つの記録を順に確かめます。当てはまらない鍵を、もう一度押すと外れます。', `<div class="ic"><ol class="ic-o">${['契約書', '納品の記録', '請求書', '入金の記録'].map((k, n) => `<li data-ic="${k}"><b>${H.nb(k)}</b>${[['記録がある', '記録'], ['承認した記録がある', '承認'], ['行った人と承認した人が別', '分担']].map(([t], j) => ek(H.nb(t), ` data-j="${j}"`, !(n === 1 && j === 1) && !(n === 3 && j === 2))).join('')}</li>`).join('')}</ol></div>
${kotae(2, 2, 'つの論点', '次の所から、確かめます。', '')}<div class="b-hyou ic-h js-dake"><table><caption>論点の一覧（たたき台）</caption><thead><tr><th scope="col">記録</th><th scope="col">確かめること</th><th scope="col">担当者</th><th scope="col">期限</th></tr></thead><tbody data-ic-t></tbody></table></div>`) },
  // 決算スケジュール表：作業を1つ選ぶと、使う作業をたどって灯る
  'sample-closing': { ato: 's3', f: (p, H) => dg('sk', '作業を1つ選んで、行き着く先を見る', '番号を押すと、その資料を使う作業が、表の「次に使う作業」をたどって灯ります。', `<div class="sk"><div class="sk-b" data-sk>${Array.from({ length: 22 }, (_, k) => `<button type="button" class="ek" data-no="${k + 1}" aria-pressed="${k === 5}">${k + 1}</button>`).join('')}</div><p class="sk-n"><b data-sk-n></b></p></div>
${kotae(9, 2, '件の作業', 'No.6の結果は、9件の作業で使います。', '<ul class="sk-u" data-sk-u></ul>')}`, { chu: 'うしろの作業の日付は、動かしません。' }) },
  // 現状診断：当てはまる課題だけの、一覧と工程表
  'sample-jsox': { ato: 's4', f: (p, H) => { const K = L(setsuNo(p, 's3').blocks).find(b => b.role === 'issue').items; return dg('sj', '自社にも当てはまる課題を選ぶ', '番号を押して外すと、上の一覧と工程表から、その課題がうすくなります。', `<div class="sj" data-sj>${K.map(i => `<button type="button" class="ek" data-no="${i.no}" data-z="i${i.no}" aria-pressed="true"><span class="k-no">${i.no}</span>${H.nb(i.q)}</button>`).join('')}</div>
${kotae(8, 1, '件', '8つとも選んでいます。', '<ol class="sj-u" data-sj-u></ol>')}`); } },
};

// ── 6. 一覧・見本・知らせ・地図・404 の本文 ─────────────────────
const HON = {};
// 7本の画素の数字だけ（窓の枠なし）
const nana = s => { const m = { x: 0, y: 0, w: 18 * (String(s).replace('.', '').length * 1.24 + .5), h: 36, shu: 'eki' }, G = gaso(s, m, { takasa: .86, ato: true }), f = v => G.filter(g => !!g.on === v).map(g => g.d).join(''); return `<svg class="nn" viewBox="0 0 ${Math.round(m.w)} 36" aria-hidden="true" focusable="false"><path class="nn-0" d="${f(false)}"/><path class="nn-1" d="${f(true)}"/></svg>`; };
const naOf = h => { const m = /^([a-z0-9-]+)\.html/.exec(String(h).replace(/^\.?\//, '')); return m ? m[1] : /^(\.?\/)$/.test(h) ? 'index' : ''; };

// いまの場面 → 読む1本と、着く見出し
const BAMEN = { 'close-faster': ['決算を早くしたい', 's1'], 'closing-outsourcing': ['決算期の人手が足りない', 's1'], 'consolidation-package': ['増減の理由を、どこまで求めるか', 's2'], 'intercompany-balances': ['親子会社の残高が合わない', 's2'], 'subsidiary-closing': ['どの子会社から確かめるか', 's1'], 'accounting-changes-2027': ['2027年4月からの変更に備える', 's1'], 'jsox-guide': ['はじめてJ-SOXに取り組む', 's3'], 'jsox-outsourcing': ['J-SOXの評価に、人手が足りない', 's1'], 'ipo-audit-prep': ['上場を考え始めた', 's3'], 'ipo-internal-control': ['上場準備の内部統制を、何から始めるか', 's1'] };
const midashiNo = (H, n, id) => { const s = setsuNo(H.P[n], id); if (!s) throw new Error(n + ' に節がない：' + id); return H.text(s.title); };
HD.journal = (p, H) => {
  const N = Object.keys(BAMEN), D = N.map(n => ({ n, ba: BAMEN[n][0], href: `${n}.html#${BAMEN[n][1]}`, dai: H.text(H.P[n].hero.h1), shu: hiku(H.P[n].hensyu.shuyaku, H.P[n]), mi: midashiNo(H, n, BAMEN[n][1]) })), x = D[3];
  return `<header class="d-atama hd hd-jn"><div class="hd-n">${mo(p, H, `${daiG(p, H, ['代表ノート'], { h: 96, sh: 46 })}<div class="hd-ato jn-lead">${H.lead(p)}</div>`)}
<div class="jn" data-jn='${H.attr(JSON.stringify(D.map(({ n, ...o }) => o)))}'><div class="jn-okuri"><button type="button" class="kagi" data-okuru-mae aria-label="前の場面"></button><button type="button" class="kagi" data-okuru-tsugi aria-label="次の場面"></button></div>
<div class="jn-mado"><p class="jn-l">いまの場面</p><div aria-live="polite"><p class="jn-ba" data-ba>${x.ba}</p><p class="jn-shu" data-shu>${x.shu}</p><p class="jn-saki"><a href="${x.href}" data-saki><b data-dai>${x.dai}</b><span class="jn-mi" data-mi>${x.mi}</span></a></p></div></div></div>
<div class="jn-den">${den(p.name)}</div></div>${H.mokujiNav(p)}</header>`;
};
HON.journal = (p, H) => {
  const jk = i => { const n = naOf(i.href), s = SUJI[n] || SUJI.sitemap, pdf = /\.pdf/.test(i.href); return `<li>${H.a(i, `<span class="jk-m" aria-hidden="true">${nana(s.suji)}<span class="jk-k">${bun(pdf ? 'sitemap' : n)}</span></span><span class="s-dai">${H.nb(i.t)}</span><span class="s-soe">${i.sub}</span>`, { class: `jk i-${pdf ? 'kami' : iroNa(n)}` })}</li>`; };
  const [a, b, c, r, h] = p.sections, kumi = s => `<section id="${s.id}" class="jb jb-${s.id}" data-setsu>${H.midashi(s)}<ul class="jk-ban">${s.blocks[0].items.map(jk).join('')}</ul>${s.blocks.slice(1).map(H.block).join('')}</section>`;
  return `<div class="jb-ban">${[a, b, c].map(kumi).join('\n')}</div>\n${kumi(r)}\n<section id="${h.id}" class="jb jb-${h.id}" data-setsu>${H.midashi(h)}<div class="jh">${h.blocks.map(H.block).join('')}</div></section>`;
};

// 3：5本の棒が、6つの知らせのあいだ。長さは、本当の日数の比
HD.news = (p, H) => `<header class="d-atama hd hd-nw"><div class="hd-n">${mo(p, H, daiG(p, H, ['お知らせ'], { h: 88, sh: 44 }))}<div class="nw-den">${den(p.name)}</div></div></header>`;
HON.news = (p, H) => {
  const s = p.sections[0], I = s.blocks[0].items, hi = I.map(i => { const [y, m, d] = H.text(i.dt).split('.').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }), D = hi.map(d => hi[0] - d), zen = D[5];
  const Y = d => 18 + d * 536 / zen, gy = n => n ? 88 + n * 88 : 66, X = d => 346 - d * 338 / zen, LX = n => n < 4 ? 328 - n * 44 : X(D[n]), IJ = [0, 1, 2, 3, 4];
  const pc = { w: 342, h: 572, b: IJ.map(n => [40, (Y(D[n]) + Y(D[n + 1])) / 2, Math.max(1.6, Y(D[n + 1]) - Y(D[n]) - 1.4), 26, 90, { i: n }]), ato: D.map((d, n) => `<path class="nw-s" data-z="w${n}" d="M56 ${R1(Y(d))}H64L286 ${gy(n)}H342"/>`).join('') };
  const sp = { w: 350, h: 84, b: IJ.map(n => [(X(D[n]) + X(D[n + 1])) / 2, 22, Math.max(1.4, X(D[n]) - X(D[n + 1]) - 1.2), 20, 0, { i: n }]), ato: D.map((d, n) => `<path class="nw-s" data-z="w${n}" d="M${R1(X(d))} 34V38L${R1(LX(n))} 58V62"/><text class="nw-t" x="${R1(LX(n)) - (n > 4 ? 8 : 0)}" y="80" text-anchor="${n > 4 ? 'start' : 'middle'}">${H.text(I[n].dt).split('.').slice(1).map(Number).join('.')}</text>`).join('') };
  return `<section id="${s.id}" class="s s2 nw" data-setsu>${H.midashi(s)}<div class="nw-naka"><div class="zb z-nw" aria-hidden="true">${bz(pc, 'pc')}${bz(sp, 'sp')}</div><dl class="nw-dl">${I.map((i, n) => `<div data-z="w${n}"><dt>${/<time/.test(i.dt) ? i.dt : `<time datetime="${H.text(i.dt).replace(/\./g, '-')}">${i.dt}</time>`}</dt><dd>${i.dd}</dd></div>`).join('')}</dl></div></section>`;
};

// 20：1ページが1つの鍵。鍵の下の棒は、そのページの長さ（1本が500字）
HD.sitemap = (p, H) => `<header class="d-atama hd hd-mp"><div class="hd-n">${mo(p, H, `${daiG(p, H, ['サイトマップ'], { h: 88, sh: 44 })}<div class="hd-ato">${H.lead(p)}</div>`)}<div class="mp-den">${den(p.name)}</div></div></header>`;
const JI = { 'gyoumu-ichiran': 'sora', gyoumu: 'lemon', soudan: 'lemon', 'note-ichiran': 'momo', note: 'momo', mihon: 'mint', jimusho: 'fuji', hito: 'fuji', kansayaku: 'fuji', shirase: 'lemon', chizu: 'lemon', top: 'lemon' };
HON.sitemap = (p, H) => {
  const mita = new Set(), KZ = { online: 'sora', osaka: 'sora' };
  const one = i => { const n = naOf(i.href), q = H.P[n], hash = /#/.test(i.href) && !/#contents$/.test(i.href), sub = hash || /\.pdf/.test(i.href), k = q && !sub ? Math.max(1, Math.round(q.jisuu / 500)) : 0; if (q && !sub) mita.add(n); const s = SUJI[n];
    return `<li${sub ? ' class="mp-ko"' : ''}>${H.a(i, `${s && !sub ? nana(s.suji) : ''}<span class="mp-d">${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="s-dai">${H.nb(i.t)}</span></span>${k ? `<span class="mp-n" aria-hidden="true" style="--n:${k}"></span>` : ''}`, { class: `mp-a i-${KZ[n] || JI[(q || {}).shurui] || 'kami'}`, at: q && !sub ? { 'data-na': n, 'data-kan': (H.KANKEI[n] || []).slice(0, 5).join(' '), 'data-hito': H.text(q.hito) } : {} })}</li>`; };
  return `<div class="mp-mado" data-mp-mado aria-hidden="true"><p><span data-mp>棒1本が、500字です。</span></p></div><div class="mp">${p.sections.map((s, n) => `<section class="mp-k mp-k${n}" data-setsu>${H.midashi(s)}<ul>${s.blocks[0].items.map(one).join('')}</ul></section>`).join('\n')}</div>`;
};

// 404：言葉で探す窓。開けなかった住所の中の言葉で、先に探しておく
HON['404'] = () => `<section class="nf-s" data-nf hidden aria-labelledby="nf-l"><h2 class="nf-l" id="nf-l"><label for="nf-i">言葉で探す</label></h2><div class="nf-m"><input id="nf-i" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-describedby="nf-k"></div><p class="nf-k" id="nf-k" aria-live="polite"></p><ul class="b-saki nf-r" data-nf-r aria-label="見つかったページ"></ul></section>`;

// ── 7. 組み立て ───────────────────────────────
export const page = (p, H) => {
  IMA = p; HH = H;
  const uchi = /^(journal|news|sitemap|404)$/.test(p.name);    // 一覧の目次は頭の中。短いページには目次を置かない
  // 文節の切れ目が言葉の中に入った所を、つなぎ直す
  const tsunagu = h => h.split(/(<svg[\s\S]*?<\/svg>|<script[\s\S]*?<\/script>)/).map((x, n) => n % 2 ? x : x
    .replace(/(規程ど|全体|連結[決精計]|>た)<\/span><span class="nb">(?=おり|像が|算|どれる)/g, '$1')
    .replace(/(<a href="#[^>]*>)経営者の評価と内部統制監査(?=<\/a>)/g, '$1<span>経営者の評価と<wbr><span data-o>内部統制監査</span></span>')
    .replace(/(<a [^>]*\.pdf[^>]*)>(?=[^<]{1,9}<\/a>)/g, '$1 data-o>')
    .replace(/(<span class="s-bangou">\d+)<|(?=<span class="s-en")/g, (m, a) => a ? a + ' <' : ' ')
    .replace(/>([^<]+)</g, m => m.replace(/(?:\d{4}年)?\d{1,2}月\d{1,2}日(?:（[月火水木金土日]）)?[。、]?|\d{4}年\d{1,2}月期?|N-[123]期|（架空の[AB]社）/g, '<span data-o>$&</span>'))).join('');
  // 説明の付いた図は、図のまま読ませる
  return pdfFuda(mitame(p) + HD[p.name](p, H) + tsunagu(`
${uchi ? '' : H.mokujiNav(p)}
<div class="d-hon d-hon-${p.shurui}" data-yomu>${HON[p.name] ? HON[p.name](p, H) : H.setsuZenbu(p)}</div>
${H.kanren(p)}
${H.cta(p)}
${H.tsugi(p)}${{ journal: 1, sitemap: 1, 404: 1 }[p.name] ? `<script src="js/yomu-${{ journal: 'ichiran', sitemap: 'chizu', 404: 'nashi' }[p.name]}.js" defer></script>` : ''}`)).replace(/<figure\b[^>]*? role="group"[\s\S]*?<\/figure>/g, f => f.includes('<figcaption') ? f.replace(' role="group"', '') : f);
};

// ── 8. 1ページだけの見た目。そのページの HTML に入る（ほかのページは読まない） ───────────
const MITAME = {
  journal: `
.i-lemon { --c: var(--lemon); --k: var(--lemon-k); } .i-fuji { --c: var(--fuji); --k: var(--fuji-k); } .i-mint { --c: var(--mint); --k: var(--mint-k); } .i-sora { --c: var(--sora); --k: var(--sora-k); } .i-momo { --c: var(--momo); --k: var(--momo-k); }
.jn-lead { margin-top: calc(14 * var(--u)); } .jn-lead p { font: inherit; }
.jn { top: calc(318 * var(--u) + var(--ma)); width: calc(1050 * var(--u)); height: calc(352 * var(--u)); display: grid; grid-template-columns: 1fr calc(92 * var(--u)); gap: calc(22 * var(--u)); }
.jn-mado { display: grid; align-content: space-between; padding: calc(28 * var(--u)) calc(40 * var(--u)); border-width: calc(16 * var(--u)); border-radius: calc(30 * var(--u)); }
.jn-mado > div { grid-area: 2/1; display: grid; gap: calc(12 * var(--u)); } @media (min-width: 860px) { .jn-mado > .tame { display: none; } } .jn-l { font: 500 max(14px, 16 * var(--u))/1.5 var(--f-hon); }
.jn-ba { font: 400 max(24px, 45 * var(--u))/1.3 var(--f-mado); } .jn-shu { font: 500 max(15px, 20 * var(--u))/1.7 var(--f-hon); }
.jn-saki a { display: inline-grid; gap: 2px; text-decoration: none; } .jn-saki b { font: 800 max(17px, 24 * var(--u))/1.5 var(--f-hon); text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: .3em; } .jn-mi { font: 500 max(14px, 16 * var(--u))/1.6 var(--f-hon); } .jn-saki a:hover b { text-decoration-thickness: 6px; }
.jn-okuri { order: 2; display: grid; gap: calc(20 * var(--u)); } .jn-okuri .kagi { padding: 0; min-height: 0; } .jn-okuri .kagi::before { content: ""; width: calc(34 * var(--u)); height: calc(24 * var(--u)); background: var(--sumi); clip-path: polygon(50% 0, 100% 100%, 0 100%); } .jn-okuri .kagi + .kagi::before { transform: scaleY(-1); }
html:not(.js) .jn-okuri { visibility: hidden; }
.jn-den { position: absolute; left: calc(50% + 466 * var(--u)); top: calc(56 * var(--u)); width: calc(188 * var(--u)); }
.hd-jn .d-mokuji { bottom: calc(26 * var(--u)); margin: 0; } .hd-jn .d-mokuji ol { display: flex; flex-wrap: wrap; gap: 10px 12px; } .hd-jn .d-mokuji a { padding-inline: 18px; }
.d-hon-note-ichiran { gap: var(--a5); }
.jb > .s-midashi { font: 400 clamp(22px, 1rem + .9vw, 30px)/1.44 var(--f-dai); margin-bottom: var(--a3); }
.jb-ban { display: grid; grid-template-columns: 3fr 1fr 1fr; gap: 0 var(--a3); padding: var(--a4); border: 6px solid; border-radius: 34px; background: var(--ji); box-shadow: 0 14px 0 -6px var(--ji-k), 0 14px 0 0 var(--sumi); }
.jk-ban { display: grid; gap: 26px var(--a2); grid-auto-rows: 1fr; } .jb-closing .jk-ban { grid-template-columns: 1fr 1fr 1fr; } .jb-ban .jb { display: grid; grid-template-rows: auto 1fr auto; }
.jk-ban > li { display: grid; }
.jk { --a: 10px; --nh: 46px; display: grid; grid-template-rows: auto 1fr auto; gap: 8px; padding: 14px 16px; border: 3px solid; border-radius: 16px; background: var(--c); color: var(--sumi); text-decoration: none; line-height: 1.55; margin-bottom: 10px; }

.jk.is-ima { --a: 4px; transform: translateY(6px); } .jk[data-pdf]::after { justify-self: start; margin: 0; } a[data-pdf]:has(.s-fuda)::after { display: none; } .jk .s-dai { font-weight: 800; font-size: 16.5px; } .jk .s-soe { font-size: 14px; }
.jk-m { position: relative; display: grid; align-items: center; height: 74px; padding: 0 12px; border: 6px solid var(--sumi); border-radius: 11px; background: var(--eki); color: var(--eki-ten); overflow: hidden; }
.jk-k { position: absolute; inset: 0 8px; display: grid; align-content: center; font: 400 15px/1.35 var(--f-mado); visibility: hidden; }
.jk:hover .nn, .jk:focus-visible .nn { visibility: hidden; } .jk:hover .jk-k, .jk:focus-visible .jk-k { visibility: visible; animation: utsu .26s steps(8) both; }
.jk.i-fuji { color: var(--kami); border-color: var(--sumi); } .jk.i-fuji .s-soe { color: var(--fuji-t); }
@media (hover: hover) { .jk:hover { --a: 7px; transform: translateY(3px); } } .jk:active { --a: 2px; transform: translateY(8px); transition: transform var(--oshi), box-shadow var(--oshi); }
.jb-resources .jk-ban { grid-template-columns: 1fr 1fr 1fr; gap: var(--a3); } .jb-ban .b-saki { margin-top: var(--a2); } .jb-ban .b-saki, .jb-ban .b-saki > li { border: 0; } .jb-ban .b-saki > li > a:hover { background: none; text-decoration: underline; padding-left: 0; } .jb-ban .b-saki > li > a::before { background: var(--sumi); }
.jh { gap: 0 var(--a5); } .jb-handouts > .s-midashi { font-size: 20px; }
@media (min-width: 860px) and (max-width: 1099px) {
  .jb-ban { grid-template-columns: 1fr 1fr; gap: var(--a4) var(--a3); } .jb-closing { grid-column: 1/3; } .jb-ban .jb:not(.jb-closing) .jk-ban { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 859px) {
  .jn-den { left: auto; right: var(--fuchi); top: 34px; width: 46px; } .jn-den :is(.den-gyou, .den-i) { display: none; } .jn-den .den-kazu { visibility: visible !important; } .jn-den .den-g { animation: none !important; } .jn-lead { padding-right: 62px; }
  .jn { position: relative; left: auto; top: auto; width: auto; height: auto; grid-template-columns: 1fr; gap: 16px; margin: 22px var(--fuchi) 0; }
  .jn-mado { padding: 14px 14px 16px; border-width: 10px; border-radius: 22px; gap: 10px; align-content: start; } .jn-mado > div { gap: 10px; align-content: start; } .jn-ba { font-size: 23px; }
  .jn-okuri { grid-template-columns: 1fr 1fr; gap: 14px; } .jn-okuri .kagi { min-height: 56px; } .jn-okuri .kagi::before { width: 26px; height: 18px; }
  .hd-jn .d-mokuji { position: static; padding: 24px var(--fuchi) 30px; } .hd-jn .d-mokuji ol { gap: 12px 10px; } .hd-jn .d-mokuji a { padding-inline: 14px; }
  .jb-ban { grid-template-columns: 1fr; gap: var(--a4); padding: 22px 14px 26px; border-radius: 24px; margin-inline: -8px; } .jb .jk-ban { grid-template-columns: 1fr; gap: 14px; }
  .jk { grid-template-columns: 118px 1fr; grid-template-rows: auto auto; gap: 2px 14px; align-content: center; padding: 12px; --nh: 38px; } .jk-m { grid-row: 1/3; align-self: center; height: 66px; padding: 0 8px; } .jk .s-dai { align-self: end; } .jk .s-soe { font-size: 13.5px; }
  .jk-m .nn { max-width: 100%; }
}
`,
  news: `
.hd-nw { z-index: 2; overflow: visible; } .hd-nw .hd-n { min-height: calc(238 * var(--u)); } .nw-den { position: absolute; left: calc(50% + 412 * var(--u)); top: calc(6 * var(--u)); width: calc(250 * var(--u)); } @media (min-width: 860px) { .hd-nw .hd-n { height: auto; } .hd-nw .hd-mo { position: relative; top: 0; padding-block: calc(30 * var(--u)) calc(12 * var(--u)); } }
.d-hon-shirase { padding-top: 0; }
.nw > .s-midashi { border: 0; padding: 0; margin: 0 0 var(--a1); font: 800 16px/1.6 var(--f-hon); }
.nw-naka { display: grid; grid-template-columns: 342px 1fr; } .nw-naka .zb { position: relative; left: auto; width: 342px; height: 572px; margin: 0; }
.nw-dl { display: grid; grid-template-rows: minmax(132px, auto) repeat(5, minmax(88px, auto)); } .nw-dl strong a { display: inline-block; padding: 8.5px 0; } .nw-dl > div { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 0 var(--a3); padding: 0 var(--a3); border-top: 2px solid var(--kami-k); line-height: 1.6; } .nw-dl > div:first-child { border-top: 0; } .nw-dl dt { font: 400 19px/1.4 var(--f-mado); white-space: nowrap; } .nw-dl dd { font-size: 15px; } .nw-dl strong { font-size: 17px; }
.nw-s.is-teru { stroke-width: 9; } .nw-dl > div.is-teru { background: var(--ji); }
@media (max-width: 859px) {
  .nw-den :is(.den-gyou, .den-i) { display: none; } .nw-den { left: auto; right: var(--fuchi); top: 58px; width: min(30vw, 130px); } .nw-den .den-kazu { visibility: visible !important; } .nw-den .den-g { animation: none !important; }
  .hd-nw .hd-n { min-height: 0; } .hd-nw .hd-mo { padding-bottom: 20px; }
  .nw-naka { display: block; } .nw-naka .zb { width: 100%; max-width: 640px; height: auto; aspect-ratio: 350/84; margin: 0 0 14px; } .nw-t { font: 400 16px/1 var(--f-mado); fill: var(--sumi); } .nw-dl { grid-template-rows: none; gap: 0; } .nw-dl > div { grid-template-columns: 1fr; gap: 2px; padding: 14px 8px; }
}
`,
  sitemap: `
.i-lemon { --c: var(--lemon); --k: var(--lemon-k); } .i-fuji { --c: var(--fuji); --k: var(--fuji-k); } .i-mint { --c: var(--mint); --k: var(--mint-k); } .i-sora { --c: var(--sora); --k: var(--sora-k); } .i-momo { --c: var(--momo); --k: var(--momo-k); }
.hd-mp { z-index: 2; overflow: visible; } @media (min-width: 860px) { .hd-mp .hd-n { height: auto; } .hd-mp .hd-mo { position: relative; top: 0; padding-block: calc(30 * var(--u)) calc(12 * var(--u)); } }
.hd-mp .hd-n { min-height: calc(292 * var(--u)); } .mp-den { position: absolute; left: calc(50% + 292 * var(--u)); bottom: calc(var(--a3) * -1 - 8.4 * var(--u)); width: calc(350 * var(--u)); }
.d-hon-chizu { padding-block: var(--a3) var(--a5); gap: var(--a3); }
.mp-mado { position: sticky; top: calc(var(--at) + 22px); z-index: 5; padding: 10px 24px; min-height: 66px; display: grid; align-items: center; border-width: 9px; border-radius: 18px; font: 400 19px/1.5 var(--f-mado); }
html:not(.js) .mp-mado { position: static; }
.mp { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--a3); grid-template-rows: auto auto auto 1fr; }
.mp-k { display: grid; align-content: start; } .mp-k > .s-midashi { font: 800 17px/1.6 var(--f-hon); margin: 0 0 12px; } .mp-k .s-en { display: inline; margin-left: .8em; font-size: 13px; }
.mp-k0 { grid-area: 1/1; } .mp-k1 { grid-area: 2/1/5/2; } .mp-k2 { grid-area: 1/2/3/3; } .mp-k3 { grid-area: 3/2; } .mp-k4 { grid-area: 1/3/5/4; } .mp-k5 { grid-area: 4/2; }
.mp-k ul { display: grid; gap: 14px; }
.mp-a { --j: var(--sumi); color: var(--j); --a: 7px; --nh: 22px; display: grid; grid-template-columns: 64px 1fr auto; align-items: center; gap: 0 12px; min-height: 56px; padding: 6px 14px; border: 3px solid var(--sumi); border-radius: 11px; background: var(--c); text-decoration: none; font-size: 15px; font-weight: 800; line-height: 1.45; margin-bottom: 7px; }
.mp-a:not(:has(.nn)) { grid-template-columns: 1fr auto; } .mp-ko .mp-a { font-weight: 500; }
.mp-n { --mb: 10px; --mk: 6px; width: calc(var(--n) * var(--mb)); height: 26px; background: linear-gradient(90deg, var(--j) var(--mk), transparent 0) 0 0/var(--mb) 100%; }
@media (max-width: 1199px) { .mp-n { --mb: 5px; --mk: 3px; } }
.mp-a.i-fuji { --j: var(--kami); }
.mp-a:active { --a: 1px; transform: translateY(6px); }
.mp.is-erabi .mp-a:not(.is-ima, .is-naka) { --c: var(--kami); --k: var(--kami-k); --j: var(--sumi); }
@media (hover: hover) { .mp-a:hover { --a: 4px; transform: translateY(3px); } }
@media (min-width: 860px) and (max-width: 1099px) {
  .mp { display: block; columns: 2; column-gap: var(--a4); } .mp-k { break-inside: avoid; padding-bottom: var(--a4); }
}
@media (max-width: 859px) {
  .mp-den { left: auto; right: var(--fuchi); top: 12px; bottom: auto; width: 100px; } .mp-den :is(.den-gyou, .den-i) { display: none; } .mp-den .den-kazu { visibility: visible !important; } .mp-den .den-g { animation: none !important; } .hd-mp .hd-n { min-height: 0; } .hd-mp .hd-mo { padding-bottom: 20px; }
  .mp { grid-template-columns: 1fr; grid-template-rows: none; gap: var(--a4); } .mp-a { grid-template-columns: 58px 1fr auto; } .mp-n { --mb: 7px; --mk: 4px; } .mp-k { grid-area: auto; } .mp-mado { font-size: 16px; padding: 8px 14px; top: calc(var(--at) + 18px); }
}
@media (max-width: 389px) { .mp-n { --mb: 5px; --mk: 3px; } }
`,
  404: `
.d-hon-nashi { padding-block: var(--a5); } .nf-s { display: grid; gap: var(--a2); max-width: 860px; } .nf-s[hidden] { display: none; }
.nf-l { font: 800 19px/1.6 var(--f-hon); } .nf-m { border-width: 10px; border-radius: 18px; } .nf-m input { display: block; width: 100%; min-height: 60px; padding: 8px 20px; border: 0; background: none; color: inherit; font: 400 22px/1.5 var(--f-mado); outline: 2px solid transparent; } .nf-m:focus-within { box-shadow: 0 0 0 4px var(--kami), 0 0 0 8px var(--sumi); }
.nf-k { min-height: 1.9em; font-size: 15px; } .nf-r:empty { display: none; }
`,
};
const mitame = p => MITAME[p.name] ? `<style>${MITAME[p.name]}</style>\n` : '';
