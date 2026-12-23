// 読む側：journal・記事10本・見本2つ・news・sitemap・404
import { honbun, kouzu } from './bubun.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
const L = x => x || [], R = (v, k = 1e3) => Math.round(v * k) / k, aida = (a, b, f) => a + (b - a) * f;

// ── 頭の島の形 ── ページの中身の数から決まる。1つの島＝[x, y, 幅, 高さ, 段, ゆるさ, 1段の幅, 名]
// p は PC、s はスマホ、dp・ds は水の下の台、op・os は主役の1文の島 [ゆるさ, 1段の幅, 余り, 倍率]、x・y は主役の1文の置き場所（vw・svh）
// 縦は、題の上までを 0〜1、題から白い陸までを 1〜2（スマホは、主役の1文と題の間を 0〜1）
const NOTE = ['close-faster', 'closing-outsourcing', 'consolidation-package', 'intercompany-balances', 'subsidiary-closing', 'accounting-changes-2027', 'jsox-guide', 'jsox-outsourcing', 'ipo-audit-prep', 'ipo-internal-control'];
const saga = (x, f) => { const o = []; JSON.stringify(x, (k, v) => { if (v && typeof v === 'object' && !Array.isArray(v) && f(v)) o.push(v); return v; }); return o; };
const KATACHI = {
  // 5つの日付。止まる2つは水、作業は地続き、確定は主役の1文のある陸
  'close-faster': () => ({ x: 61, y: 23,
    p: [[.1, .64, 64, 24, 17.4, 9, 7, '予定日'], [.215, .76, 64, 24, 17.6, 9, 7, '受領日'], [.33, .6, 64, 24, 17.8, 9, 7, '着手日'], [.4, .66, 70, 12, 15.4, 8, 7], [.47, .72, 64, 24, 18.2, 9, 7, '完成日']],
    s: [[.13, .46, 44, 16, 16.6, 7, 4, '予定日'], [.36, .74, 44, 16, 16.6, 7, 4, '受領日'], [.6, .5, 44, 16, 17, 7, 4, '着手日'], [.73, .56, 34, 8, 15, 7, 4], [.86, .62, 44, 16, 17, 7, 4, '完成日']] }),
  // 会社の岸と、委託先の島。渡す所と受け取る所の2つだけが、地続き
  'closing-outsourcing': () => ({ x: 61, y: 23,
    p: [[.9, .72, .34, 170, 18.6, 14, 13], [.2, .66, 190, 46, 17.6, 9, 8, '委託先'], [.42, .55, .28, 12, 15.4, 7, 7], [.42, .78, .26, 12, 15.3, 7, 7]],
    s: [[.5, .74, 150, 20, 17, 7, 4.4, '委託先'], [.2, .3, 14, 90, 15.4, 7, 4], [.8, .3, 14, 90, 15.4, 7, 4]] }),
  // 80万円の島と、3億円の島。広さの比は、金額の比のまま
  'consolidation-package': () => ({ x: 64, y: 30, dp: [.735, .74, .13, .2, 6, 13], ds: [.5, .1, .3, .2, 5, 9],
    p: [[.735, .74, .24, 150, 19, 14, 12], [.2, .56, 12, 12, 17, 6, 4], [.2, .68, 60, 20, 12.5, 7, 6, '80万円'], [.73, 1.02, 60, 24, 17.4, 9, 8, '3億円']],
    s: [[.5, .1, .7, 50, 18, 8, 5], [.2, .74, 7, 6, 16.4, 6, 3.2], [.2, .95, 50, 16, 12.5, 7, 4, '80万円'], [.74, .4, 46, 16, 16.4, 7, 4, '3億円']] }),
  // 128万円と110万円の2つの陸。差の18万円は、12万円と6万円の2つの深さの浅瀬
  'intercompany-balances': (p, H) => { const v = Object.fromEntries(p.hero.figure.blocks[0].items.map(i => [H.text(i.dt), i.value])), a = v['親会社の買掛金'], b = v['子会社が報告した売掛金'], c = v['集計漏れ'], e = v['計上時期の違い'], f = (x0, w, y, h, y2, nm) => { const k = w / a; return [[x0 + w / 2, y, w, h, 18.4, 8, 7], [x0 + b * k / 2, y2, b * k, nm ? 40 : 22, 17.6, 8, nm ? 7 : 4, nm ? `${b}万円` : '110万円'], [x0 + (b + c / 2) * k, y2, c * k, nm ? 34 : 18, 12.7, 6, nm ? 5 : 3, String(c), 1, 1.02], [x0 + (b + c + e / 2) * k, y2, e * k, nm ? 30 : 16, 10.7, 6, nm ? 5 : 3, String(e), 1, 1.02]].map(q => q.map(z => typeof z === 'number' ? R(z, 1e4) : z)); }; return { x: 56, y: 24, p: f(.52, .44, .66, 120, 1.28, 1), s: f(.08, .84, .02, 40, .66, 0) }; },
  // 8社。いちばん小さい会社が、2番目へ来る
  'subsidiary-closing': p => { const r = [...p.hero.figure.svg.matchAll(/<circle(?: class="[^"]*")? cx="([\d.]+)" cy="16" r="([\d.]+)"/g)].map(m => +m[2]), J = [r[0], r[r.length - 1], ...r.slice(1, -1)], W = J.reduce((a, b) => a + b * 2 + 9, 0); let x = 0; const g = J.map(q => { const c = (x + q + 4.5) / W; x += q * 2 + 9; return [c, q]; }); return { x: 60, y: 22,
    p: [...g.map(([c, q], i) => [R(aida(.06, .54, c)), R(.56 + .06 * Math.sin(c * 7 + 1)), R(q * 3.4 - 12, 10), R(q * 2.2 - 8, 10), i === 1 ? 17 : R(16.4 + q / 12, 10), 8, R(4 + q / 5, 10)]), [R(aida(.06, .54, g[1][0]) + .03), .78, 130, 20, 12.4, 7, 6, 'いちばん小さい会社']],
    s: [...g.map(([c, q], i) => [R(aida(.05, .95, c)), i % 2 ? .52 : .4, R(q * 1.5, 10), R(q * 1.1, 10), 16.6, 7, 3.4]), [.3, .9, 120, 16, 12.4, 7, 4, 'いちばん小さい会社']] }; },
  // 決まった2つは陸、案の2つは浅い水の下。始まる日の位置から、右へ続く
  'accounting-changes-2027': () => ({ x: 60, y: 20, dp: [.86, 1.1, .22, .5, 7, 12],
    p: [[.85, 1.0, .5, 34, 18, 8, 5, '新リース', 1, 1.1, .665], [.85, 1.175, .5, 34, 17.4, 8, 5, '後発事象', 1, 1.1, .665], [.85, 1.36, .5, 32, 12.7, 8, 5, '確認書', 1, 1.1, .665], [1.0, 1.54, .16, 32, 12.5, 8, 5, '継続企業', 1, 1.1, .955]],
    s: [[.62, .12, 1, 20, 17, 7, 3.4, '新リース', 1, 1.1, .26], [.62, .4, 1, 20, 16.4, 7, 3.4, '後発事象', 1, 1.1, .26], [.62, .7, 1, 18, 12.7, 7, 3.4, '確認書', 1, 1.1, .26], [1, .97, .4, 18, 12.5, 7, 3.4, '継続企業', 1, 1.1, .88]] }),
  // 6つの段。いちばん高い所から、1段ずつ下りて、白い陸へ
  'jsox-guide': (p, H) => { const N = saga(p.hero.figure.blocks, x => x.no && x.title).map(x => H.text(x.title)); return { x: 60, y: 20,
    p: N.map((n, i) => { const b = 1.06 + .158 * i; return [R(.785 + .006 * i), R((.7 + b) / 2), R(.27 + .03 * i), R((b - .7) * 443, 1), R(19 - i, 10), 4, 4.2, n, 1, 1.04, .72, R(b - .072)]; }).concat([[.36, .62, 150, 30, 12.4, 9, 8], [.17, .6, 90, 24, 11.6, 9, 8]]),
    s: N.map((n, i) => { const b = .16 + .17 * i; return [.52, R(b / 2 - .1), R(.6 + .06 * i), R((b + .2) * 170, 1), R(19 - i, 10), 4, 2.6, n, 1, 1.04, .5, R(b - .075)]; }) }; },
  // 経営者の岸は、端から端まで切れない。専門家の岸は、途中だけ並ぶ
  'jsox-outsourcing': () => ({ x: 62, y: 28,
    p: [[.5, .5, 1.12, 40, 18, 9, 6, '経営者', 1, 1.1, .4], [.36, .74, .24, 30, 17, 8, 6, '外部の専門家']],
    s: [[.5, .12, 1.12, 24, 17.4, 7, 4, '経営者', 1, 1.1, .2], [.55, .66, .5, 20, 16.6, 7, 4, '外部の専門家']] }),
  // 4つの期。監査証明が必要な2期だけ、水の上
  'ipo-audit-prep': (p, H) => { const N = p.hero.figure.blocks[0].items; return { x: 60, y: 21,
    p: N.map((n, i) => [R(.6 + .112 * i), 1.42, .074, 74, n.on ? 17.6 : 12.3, 7, 5.4, H.text(n.html)]), s: N.map((n, i) => [R(.14 + .24 * i), .62, 62, 40, n.on ? 16.6 : 12.3, 7, 3.6, H.text(n.html)]) }; },
  // 重なった4つの書類が、1つの段の並びになる。論点の一覧と規程は、そのあと
  'ipo-internal-control': (p, H) => { const N = saga(p.hero.figure.blocks, x => x.group).map(x => H.text(x.html)); return { x: 61, y: 25,
    p: [...N.slice(0, 4).map((n, i) => [R(.115 + .112 * i), R(.56 + .092 * i), .1, 46, R(15.6 + .8 * i, 10), 6, 6, n]), [.7, 1.32, 110, 30, 12.6, 8, 6, N[4]], [.87, 1.56, 130, 30, 11.6, 8, 6, N[5]]],
    s: [...N.slice(0, 4).map((n, i) => [R(.2 + .2 * i), R(.12 + .14 * i), 74, 18, R(15.6 + .7 * i, 10), 6, 3.6, n]), [.24, .82, 70, 16, 12.5, 7, 4, N[4]], [.7, .97, 100, 16, 11.8, 7, 4, N[5]]] }; },
  // 期末から総会まで。左右の位置は日付、大きさは、その日の作業の字数
  'sample-closing': (p, H) => { const T = saga(p.sections[0], x => x.type === 'steps')[0].items, sai = T[T.length - 1].day, D = {}; saga(p.sections[0], x => x.type === 'table').forEach(t => t.rows.forEach(r => { const m = H.text(r[2].html).trim().match(/^(\d+)月(\d+)日（.）$/); if (m) { const v = (Date.UTC(2027, m[1] - 1, +m[2]) - Date.UTC(2027, 2, 31)) / 864e5; if (v >= 0) D[v] = (D[v] || 0) + [...H.text(r[1].html)].length; } })); const t = Object.fromEntries(T.map(x => [x.day, H.text(x.time).replace(/（.*/, '')])), K = Object.entries(D).map(([a, n]) => [+a, n]);
    return { x: 57, y: 56, p: K.map(([a, n]) => [R(.062 + .876 * a / sai), R(.68 + .13 * Math.sin(a / 11 + 1)), t[a] ? 66 : R(8 + n * .3, 10), t[a] ? R(20 + n * .12, 10) : R(6 + n * .14, 10), t[a] ? 18 : 16.4, 8, t[a] ? 6.4 : 4.4, ...(t[a] ? [t[a]] : [])]), s: K.map(([a, n]) => [R(.09 + .82 * a / sai), R(.45 + .3 * Math.sin(a / 9 + 1)), t[a] && /^(0|41|85)$/.test(a) ? 54 : 9, t[a] ? 14 : 7, 16.6, 7, 3.4, ...(/^(0|41|85)$/.test(a) ? [t[a]] : [])]) }; },
  // 8つの課題。高さは、優先度のまま
  'sample-jsox': p => { const I = saga(p.sections, x => x.type === 'faq' && x.role === 'issue')[0].items, B = [[.11, .66], [.32, .66], [.54, .5], [.76, .66], [.36, .46], [.555, .78], [.905, .47], [.93, .9]], C = [[.24, .1], [.76, .06], [.22, .44], [.74, .4], [.24, .76], [.76, .72], [.24, 1.02], [.76, 1.0]]; return { x: 57, y: 58,
    p: I.map((x, i) => [...B[i], 96, 26, { high: 18.2, mid: 12.7, low: 10.8 }[x.level], 9, 6.6, `${x.no} ${x.q}`]), s: I.map((x, i) => [...C[i], 70, 16, { high: 17.4, mid: 12.7, low: 11 }[x.level], 7, 4, `${x.no} ${x.q}`]) }; },
  // 10本の記事。大きさは、記事の字数。3つの群に分かれる
  journal: (p, H) => { const G = [6, 2, 2], N = NOTE.map(n => H.P[n].jisuu), m = Math.max(...N), nm = p.sections.slice(0, 3).map(s => H.text(s.title)); let i = 0, x = .07, o = [], q = [], sh = []; G.forEach((k, g) => { const x0 = x, a = i; for (let j = 0; j < k; j++, i++) { const v = N[i] / m; o.push([R(x), R(.53 + .09 * Math.sin(i * 1.9 + .6)), R(20 + 62 * v, 10), R(9 + 24 * v, 10), R(16.6 + 1.6 * v, 10), 8, 6]); q.push([R(.07 + .096 * i), R(.36 + .22 * Math.sin(i * 1.9 + .6)), R(6 + 15 * v, 10), R(5 + 10 * v, 10), 16.6, 7, 3.4]); x += .083; } sh.push([R((x0 + x - .083) / 2), .78, 84, 22, 12.4, 8, 6, nm[g]]); q.push([R(.07 + .096 * (a + (k - 1) / 2)), .9, 60, 16, 12.4, 7, 4, nm[g]]); x += .046; }); return { x: 58, y: 57, p: [...o, ...sh], s: q }; },
  // 1年の長さの中の、6つの日付。間は、空いたまま
  news: (p, H) => { const D = p.sections[0].blocks[0].items.map(i => H.text(i.dt)), hi = d => { const [y, m, n] = d.split('.').map(Number); return (Date.UTC(y, m - 1, n) - Date.UTC(y, 0, 1)) / 864e5 / 365; }, x = d => R(.05 + .9 * hi(d)); return { x: 60, y: 26,
    p: D.map((d, i) => i < 4 ? [x(d), R(.62 + .1 * i), 46, 26, 17.6, 9, 8] : [R(Math.max(.075, x(d))), .74, 78, 24, 17.2, 9, 7, d]), s: D.map((d, i) => i < 4 ? [R(.05 + .86 * hi(d)), R(.02 + .1 * i), 34, 12, 17, 7, 4] : [R(Math.max(.14, .05 + .86 * hi(d))), .72, 66, 16, 16.6, 7, 4, d]) }; },
  // 6つの組。大きさと、まわりの小さな島の数は、その組のページの数
  sitemap: (p, H) => { const G = p.sections.map(s => [H.text(s.title), saga(s.blocks, x => x.href).length]), X = [[.075, .72], [.235, .66], [.4, .82], [.55, .56], [.745, .7], [.925, .56]], Z = [[.2, .06], [.68, .16], [.24, .4], [.74, .52], [.26, .78], [.78, .9]], o = [], q = []; G.forEach(([t, n], i) => { const [x, y] = X[i], w = 30 + 5 * n; o.push([x, y, w, 20 + n, 18, 8, 6, t]); q.push([...Z[i], 40 + 2 * n, 14 + n * .4, 17, 7, 3.6, t]); for (let j = 1; j < n; j++) { const k = j * 2.4 + i, r = 1 + .1 * Math.sqrt(j); o.push([R(x + Math.cos(k) * (w / 2 + 62) * r / 1440), R(y + Math.sin(k) * (46 + n) * r / 443), 9, 5, 16.4, 6, 3.4]); } }); return { x: 57, y: 57, p: o, s: q }; },
};
const katachi = (p, H) => KATACHI[p.name] ? KATACHI[p.name](p, H) : null;
const shimaJson = (p, H) => { const k = katachi(p, H); return k ? `<script type="application/json" id="y-shima">${JSON.stringify(k)}</script>\n` : ''; };

export const buhin = {};
export const page = (p, H) => honbun(shimaJson(p, H) + H.main(p), p);
