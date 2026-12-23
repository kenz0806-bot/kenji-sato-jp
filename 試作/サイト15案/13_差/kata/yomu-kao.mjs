// 読む側：記事10本の頭の絵。置き方は [よこ列, たて%, はば列, たかさ%]。2つ目の組はスマホ（よこも画面の幅の%）、'ato' は絵の下に続く字
import { hk, st, S, L, T, br, bun, miru, atama, zu, iku, soudan, n2, kotae } from './yomu-dougu.mjs';

// 11枚の請求書（トップの例と同じ番号と金額。架空）。片方にしか無い2枚が、差の18万円
export const SEIKYU = [['2031', 206800, 1], ['2038', 88000, 1], ['2044', 154000, 1], ['2047', 120000, 0], ['2052', 55000, 1], ['2059', 176000, 1], ['2063', 96800, 1], ['2070', 138600, 1], ['2074', 74800, 1], ['2081', 110000, 1], ['2086', 60000, 0]];
const link = s => s.replace(/<\/?a[^>]*>/g, '');

export const kao = {
  'close-faster': (p, H) => {
    const f = p.hero.figure, ax = miru(f.blocks, 'p', 'axis'), bars = miru(f.blocks, 'ul', 'bars'), test = p.hero.lead.find(b => b.type === 'p' && /テスト問題/.test(b.html)), [a, b] = bun(test.html);
    return atama(p, H, zu(H, f, `${L('g', [-4, 4, 17, 72], [-3, 0, 93, 66])}${L('m', [5, 25, 17, 75], [10, 34, 93, 66])}
${T('j3 sumi shita', ax.html, [5.2, 23.5], [14, 33])}${T('j3 sumi', H.nb(bars.items[1].html), [0, 33, 4.6], [7, 12, 60])}
${T('sumi naka kf-bun', `<small>${H.nb(a)}</small><b class="j1">${H.nb(b)}</b>`, [5.5, 50.5, 7.2], [14, 50, 74])}${T('j3 sumi', H.nb(bars.items[0].html), [13.4, 66, 4.6], [14, 83, 60])}
${T('', `<p class="z-dai">${H.dai(f.title, f.kire)}</p>${H.nb(f.caption)}`, [0, 80, 4.7], 'ato', 'figcaption')}`)
      + iku(['#hizuke', '資料が止まった所を調べる'], soudan(p)), { sl: 1 });
  },

  'closing-outsourcing': (p, H) => {
    const f = p.hero.figure, [k, i] = f.blocks[0].items, [w1, w2] = k.blocks, shu = bun(S(p, 's2').blocks[0].html)[0];
    return atama(p, H, zu(H, f, `${L('g', [-4, 20, 26, 47], [0, 0, 66, 100])}${L('m', [6.7, 11, 4.7, 130], [27, 22, 80, 25])}
${T('j4 sp-sumi', k.title, [0, 11.5], [5, 3, 50])}${T('j2 sumi', H.nb(w1.html), [0, 29], [5, 10, 56])}<i class="pt ko-ya" style="--cx:3.2;--cy:33.5;--cw:3.6"></i>
${T('j2 sumi', H.nb(i.blocks[0].html), [7.1, 29, 4.2], [31, 31, 60])}<i class="pt ko-ya" style="--cx:10.4;--cy:33.5;--cw:1.5"></i>
${T('j2 sumi ko-ato', br(w2.html).map(x => `<span>${H.nb(x)}</span>`).join(''), [12.2, 25.5, 6], [5, 49, 58])}
${T('sumi ko-shu', H.nb(shu), [0, 49, 18], [5, 70, 56])}${T('j4 sumi', i.title, [7.1, 73], [72, 32.5, 26])}`)
      + iku(['#torikime', '作業ごとの取り決めを1行で書く'], soudan(p)), { sl: 3 });
  },

  'consolidation-package': (p, H) => {
    const f = p.hero.figure, R = 3.36, r1 = R * Math.sqrt(1 / 375), r2 = R * Math.sqrt(3 / 80), Q = 113;
    const [zan, zanK, uri, uriK, ritsu, kin, a80, a3, m80, m3, riyuu] = [...f.svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]), tani = x => x.replace(/^([\d.]+)(.*)$/, '$1<small>$2</small>');
    const en = (c, x, y, q, spx, spy, spq) => hk(c, st({ cx: x, cy: y, cw: q * 2, sx: spx, sy: spy, sq: spq }), 'maru en');
    const en1 = (c, x, pc, sp) => T('en1 sumi ' + c, x, [pc[0] - 3, pc[1], 6], [sp[0] - 36, sp[1], 72, sp[2]], 'div'), y1 = 28, y2 = 71.5, X1 = 30, X2 = 70.5;
    return atama(p, H, zu(H, f, `${en('g', 3.5, 52, R, X1, y1, Q)}${en('m', 3.5, 52, r1, X1, y1, Q * Math.sqrt(1 / 375))}${en('m', 14.3, 52, R, X2, y2, Q)}${en('g', 14.3, 52, r2, X2, y2, Q * Math.sqrt(3 / 80))}
${en1('cp-a', `<span class="j4">${ritsu}</span><b class="n1">${tani(a80)}</b>`, [3.5, 9.6], [X1, y1, -104])}${T('cp-b j3 sumi naka', m80, [3.78, 52, 2], [33, y1, 30])}
${en1('cp-c', `<span class="j3">${zan}</span><span class="j4">${zanK}</span>`, [3.5, 72], [X1, y1, 33])}
${en1('cp-d', `<span class="j4">${kin}</span><b class="n1">${tani(m3)}</b>`, [14.3, 9.6], [X2, y2, -110])}${en1('cp-e j3 naka', a3, [14.3, 52], [X2, y2])}
${en1('cp-f', `<span class="j3">${uri}</span><span class="j4">${uriK}</span><span class="j4 cp-riyuu">${H.nb(riyuu)}</span>`, [14.3, 67], [X2, y2, 29])}
${T('cp-shu j1 naka', H.dai(S(p, 's2').title, ['閾値は、', '金額で', '決める']), [7.35, 52, 3.4], [64, 4.5, 34])}
${T('', H.nb(f.caption), [7, 92, 4.2], 'ato', 'figcaption')}`)
      + iku(['#shikii', '閾値を動かして、3つの例を見る'], soudan(p)), { sl: 3 });
  },

  'intercompany-balances': (p, H) => {
    const f = p.hero.figure, D = f.blocks[0].items, zen = SEIKYU.reduce((a, x) => a + x[1], 0), c = k => k / zen * 18, naiwake = S(p, 's1').blocks.flatMap(b => b.items || []).find(i => /内訳/.test(i.q)), shu = naiwake.a.flatMap(b => b.items || []).slice(-1)[0].dd;
    const y = q => 14 + q / 18 * 86; let x = 0; const g = [], m = [], ana = [];
    SEIKYU.forEach(([no, k, au]) => { const w = c(k), sp = [y(x), w / 18 * 86]; g.push(L('g', [x, 17, w, 45], [0, sp[0], 66, sp[1]], 'kami')); if (au) m.push(L('m', [x, 25.5, w, 45], [10, sp[0], 66, sp[1]], 'kami')); else ana.push([x, w]); x += w; });
    const [d1, d2] = ana, dt = (i, cls, pc, sp) => `<div class="pt ib-${cls}" style="--cx:${pc[0]};--cy:${n2(pc[1])};--cw:${pc[2]};--sx:${sp[0]};--sy:${n2(sp[1])};--sw:${sp[2]}${sp[3] ? `;--so:${sp[3]}` : ''}${cls === 'c' ? `;--kz:${n2((100 - y(d1[0])) / 2)}` : ''}"><dt>${H.nb(D[i].dt)}</dt><dd class="su">${D[i].dd}</dd></div>`;
    return atama(p, H, zu(H, f, `${kotae(p, H, 'ib-kotae', [4.1, 1, 13.9], 'ato')}${g.join('')}${m.join('')}<dl class="ib-dl">${dt(0, 'a', [0, 1, 6], [5, 0, 42])}${dt(1, 'b', [0, 74, 6], [47, 0, 50])}${dt(2, 'c', [n2((d1[0] + 18) / 2 - 2), 92.5, 5], [79, (y(d1[0]) + 100) / 2, 21, -39])}${dt(3, 'd', [n2(d1[0]), 74, 3], [79, y(d1[0]), 21, -3])}${dt(4, 'e', [13.4, 74, 4.6], [79, 100, 21, -71])}</dl>
<i class="pt ib-sen" style="--cx:${n2(d1[0])};--cy:89.5;--cw:${n2(18 - d1[0])}"></i>
${T('sumi naka ib-shu', H.nb(shu), [8.4, 43.6, 8.7], [13, (y(d1[0] + d1[1]) + y(d2[0])) / 2, 53])}${T('ib-chu', H.nb(f.caption), [13, 94, 5], 'ato', 'figcaption')}`)
      + iku(['#dougu', '2枚の明細を照らし合わせる'], soudan(p)), { sl: 3 });
  },

  'subsidiary-closing': (p, H) => {
    const f = p.hero.figure, la = miru(f.blocks, 'ul', 'labels'), ri = miru(f.blocks, 'p', 'reason'), r = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5], jun = [r[0], r[7], ...r.slice(1, 7)], moto = [0, 7, 1, 2, 3, 4, 5, 6], AKI = 2.7 / 7;
    const narabe = Q => { let x = 0; return Q.map(q => { const o = [x, q / 10]; x += q / 5 + AKI; return o; }); }, tate = Q => { let y = 6.5; const k = 93 / (153 + 7 * 4); return Q.map(q => { const o = [y, q * k]; y += (q * 2 + 4) * k; return o; }); };
    const sg = tate(r), sm = tate(jun), ng = narabe(r), nm = narabe(jun);
    const maru = (c, Q, s, cy, sx) => Q.map(([x, q], i) => hk(c, st({ cx: x, cy, cw: q * 2, sx, sy: s[i][0], sq: s[i][1] }), 'maru sc')).join('');
    return atama(p, H, zu(H, f, `${maru('g', ng, sg, 35, 18)}${maru('m', nm, sm, 48, 35)}
<svg class="sc-sen z-pc" viewBox="0 0 1800 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${moto.map((g, m) => `M${n2((ng[g][0] + ng[g][1]) * 100)} 35L${n2((nm[m][0] + nm[m][1]) * 100)} 48`).join('')}"/></svg><svg class="sc-sen z-sp" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${moto.map((g, m) => `M18 ${n2(sg[g][0] + sg[g][1])}L35 ${n2(sm[m][0] + sm[m][1])}`).join('')}"/></svg>
${T('j4', la.items[0].html, [0, 4], [5, 0, 24])}${T('j4', la.items[1].html, [0, 75.9], [28, 0, 30])}
<i class="pt sc-hiki" style="--cx:${n2(nm[1][0] + nm[1][1])};--rr:${nm[1][1]}"></i>${T('j4 sc-riyuu', H.nb(ri.html), [3.1, 74, 4.4], [53, n2(sm[1][0] + sm[1][1]), 43]).replace('style="', `style="--sq:${n2(sm[1][1])};`)}${kotae(p, H, 'sc-shu', [8, 74, 10], [53, 41, 44])}
${T('', H.nb(f.caption), [11.6, 2, 6.4], 'ato', 'figcaption')}`)
      + iku(['#jun', '事情の印を付けて、順番を見る'], soudan(p)), { sl: 3 });
  },

  'accounting-changes-2027': (p, H) => {
    const f = p.hero.figure, [ax, tl] = f.blocks, [k, a] = tl.items, KI = k.blocks[0].items, AN = a.blocks[0].items, X1 = 4.2, X2 = 13.6, SY = [14, 31, 48, 84.5];
    const gyo = (n, cx, both, html, cls = '') => { const s = [n === 3 ? 40 : 15, SY[n], 100, 15.5]; return `${both ? L('g', [cx, 24 + n * 18, 24, 15], s) : ''}${L('m', [cx, 24 + n * 18 + (both ? 1 : 0), 24, 15], [s[0], s[1] + (both ? .9 : 0), 100, 15.5])}${T('sumi naka ac-na ' + cls, html, [cx + .35, 31.5 + n * 18], [s[0] + 4, s[1] + 7.9, 94 - s[0]])}`; };
    return atama(p, H, zu(H, f, `${T('ac-shu', H.dai(f.title, f.kire), [0, 80, 13.2], 'ato')}
${gyo(0, X1, 1, H.nb(KI[0].html))}${gyo(1, X1, 1, H.nb(KI[1].html))}${gyo(2, X1, 0, `${H.nb(AN[0].html)}<small>${AN[0].note}</small>`, 'an')}${gyo(3, X2, 0, H.nb(AN[1].html), 'an')}
<i class="pt ac-ten" style="--cx:${X1};--cy:60;--ch:15;--sx:15;--sy:${SY[2]};--sh:15.5"></i><i class="pt ac-ten" style="--cx:${X2};--cy:78;--ch:15;--sx:40;--sy:${SY[3]};--sh:15.5"></i>
${ax.items.map((i, n) => `<p class="pt ac-hi shita" style="--cx:${n ? X2 : X1};--cy:21;--sx:${n ? 40 : 15};--sy:${n ? 83.5 : 13}"><b class="su">${i.dt}</b><span>${i.dd}</span></p>`).join('')}
${T('ac-kettei', k.title, [0, 25], [4, 15, 10])}${T('ac-kettei', a.title, [0, 61], [4, 49, 10])}
${T('', H.nb(f.caption), [0, 92, 13], 'ato', 'figcaption')}`)
      + iku(['#kessanki', '決算月から、最初の年度を調べる'], soudan(p)), { sl: 3 });
  },

  'jsox-guide': (p, H) => {
    const f = p.hero.figure, D = [f.blocks[0].items[0], ...f.blocks[2].items], soto = f.blocks[1], s1 = S(p, 's1').blocks, shu = s1[s1.length - 1].html, X = i => 5.6 + i * .95, h = 14.6;
    return atama(p, H, zu(H, f, `${kotae(p, H, 'jg-kotae', [0, 23, 5.4], [5, 76.5, 90])}${L('g', [-4, 4, 30, h], [-3, 0, 106, 10.8], 'e')}${D.map((d, i) => (i ? L('g', [X(i) - .28, 4 + i * (h + 1.2), 26, h], [12 + i * 6, i * 12.2, 100, 10.8], 'e') : '') + L('m', [X(i), 4 + i * (h + 1.2) + .9, 26, h], [i ? 14 + i * 6 : 46, i * 12.2 + .8, 100, 10.8], 'e')).join('')}
<ol class="ya-ol">${D.map((d, i) => T('sumi naka jg-dan', `<b class="su">${d.no * 1}</b> <span>${H.dai(d.title)}${d.sub ? `<small>${H.nb(d.sub)}</small>` : ''}</span>`, [X(i) + .5, 4 + i * (h + 1.2) + h / 2 + .4], [i ? 18 + i * 6 : 50, i * 12.2 + 5.8, i ? 80 - i * 6 : 48], 'li')).join('')}</ol>
${T('sumi j3 naka', H.nb(soto.html), [0, 4 + h / 2 + .4, 5], [4, 5.6, 40])}
${T('jg-shu', H.nb(shu), [0, 61, 8.4], 'ato')}`)
      + iku(['#zesei', '是正の期限を日付で確かめる'], soudan(p)), { sl: 1 });
  },

  'jsox-outsourcing': (p, H) => {
    const f = p.hero.figure, [k, s] = f.blocks[0].items, O = k.blocks[0].items, A = k.blocks[1].items, take = bun(link(p.hero.lead.find(b => b.role === 'take' && b.type === 'p').html))[1], chu = bun(f.alt).slice(-1)[0];
    return atama(p, H, zu(H, f, `${L('g', [7.4, 1, 5.4, 140], [0, 0, 70, 79])}${L('m', [10.7, 32, 14, 28.5], [29, 24.5, 80, 27])}
${T('j4 sumi', k.title, [7.8, 5], [5, 2.4, 50])}${T('j2 sumi', H.nb(O[0].html), [7.8, 15, 4.8], [5, 9.5, 62])}
${T('j4 sumi jo-ya', A[0].html, [10.95, 35, 1.75], [32, 27.6, 34])}${T('j4 sumi jo-ya hidari', A[1].html, [10.95, 48.5, 1.75], [32, 40.3, 34])}
${T('j2 sumi', H.nb(O[1].html), [7.8, 68.5, 4.8], [5, 55.3, 62])}${T('j2 sumi', H.nb(O[2].html), [7.8, 82.5, 4.8], [5, 68.7, 62])}
${T('j4 sumi', s.title, [13.2, 37], [71, 27.6, 28])}${T('j2 sumi jo-sen', H.nb(s.html), [13.2, 43, 5.2], [71, 33.5, 28.5])}
${T('jo-shu j1', H.nb(take), [0, 72, 6.9], [5.7, 83.5, 90])}${T('ya-chu', H.nb(chu), [13.2, 88, 4.8], 'ato')}`)
      + iku(['#kimeru', '委託の前に決めることを書き出す'], soudan(p)), { n: 3, gyo: ['J-SOXの評価を、', '外部に委託するとき'], sl: 2, st: '--aki:0px' });
  },

  'ipo-audit-prep': (p, H) => {
    const f = p.hero.figure, [q, la] = f.blocks, shu = p.hero.lead.slice(-1)[0].html, Y = [64, 42, 20, -2], SW = [44, 62, 80, 104], dy = 25.4;
    return atama(p, H, zu(H, f, `${q.items.map((i, n) => L('g', [n * 4.5 - (n ? 0 : 4), Y[n], n === 3 ? 9 : n ? 4.5 : 8.5, (n ? 150 : 104) - Y[n]], [0, n * dy, SW[n], 24.4])).join('')}${L('m', [4.74, 44.6, 8.6, 104], [26, dy + 1.5, 81, dy * 2 - 3])}
${q.items.map((i, n) => T('sumi ia-ki', i.html, [n * 4.5 + (n === 1 ? .6 : n ? .4 : 0), Y[n] + (n === 1 ? 7 : 5)], [5, n * dy + 3, 40])).join('')}
${T('ia-shirushi', la.items[0].html, [4.5, 35.5], [65, dy - 5.6, 34])}<i class="pt ia-sen" style="--cx:4.5;--cy:34;--sx:44;--sy:${dy - .5};--sw:56"></i>
${T('sumi j3', la.items[1].html, [13.9, 17.5], [30, dy * 3 + 4.4, 60])}${T('sumi j3', la.items[2].html, [5.1, 61], [30, dy + 5.6, 60])}
${T('sumi ia-shu', H.nb(shu), [5.1, 71, 8], [30, dy * 2 + 2.2, 66])}`)
      + iku(['#hajimari', 'N-2期の始まりを調べる'], soudan(p)), { sl: 2 });
  },

  'ipo-internal-control': (p, H) => {
    const f = p.hero.figure, [na, fl] = f.blocks, l = p.hero.lead.slice(-1)[0].html, [a, b, c] = bun(l);
    return atama(p, H, zu(H, f, `${fl.items.slice(0, 4).map((i, n) => L(n % 2 ? 'm' : 'g', [n * 2.95, 7 + n * 5.5, 3.75, 38], [n * 9 - (n ? 0 : 2), 7 + n * 13.4, n ? 58 : 60, 18.6])).join('')}
<ol class="ya-ol">${fl.items.map((i, n) => n < 4 ? T('sumi j3 ii-na', `<b class="su">${n + 1}</b> ${H.nb(i.html)}`, [n * 2.95 + (n ? 1.1 : .3), 12 + n * 5.5, 2.5], [n * 9 + 5, 7 + n * 13.4 + (n ? 7.2 : 5.6), 50], 'li') : `<li class="pt j3 ii-mada" style="--cx:${n2(12.95 + (n - 4) * 2.62)};--cy:${29 + (n - 4) * 5.5};--cw:2.43;--ch:38;--sx:${n === 4 ? 36 : 45};--sy:${n === 4 ? 67.5 : 84.5};--sw:52;--sh:14.5"><span>${H.nb(i.html)}</span></li>`).join('')}</ol>
${T('j4', na.html, [0, 0], [5, 0, 60])}`)
      + `<p class="ii-shu"><b>${H.nb(a)}</b><span>${H.nb(b)}</span><b class="j1">${H.nb(c)}</b></p>` + iku(['#tadoru', '取引を1つ選んで、たどる'], soudan(p)), { sl: 3 });
  },
};
