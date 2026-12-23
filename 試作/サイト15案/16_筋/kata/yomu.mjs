// 読む側：記事10・一覧・見本2・お知らせ・サイトマップ・404。
// 寸法は升。絵の中の場所は [横, 縦, 幅, 高さ]。2つめの組は、せまい画面での場所
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
const L = x => x || [], T = h => String(h ?? '').replace(/<[^>]+>/g, ''), q = s => T(s).replace(/"/g, '&quot;'), kei = n => n.toLocaleString('en-US');
const st = (a, b, z = {}) => { const k = ['x', 'y', 'w', 'h'], o = []; L(a).forEach((v, i) => v !== null && o.push(`--${k[i]}:${+(+v).toFixed(3)}`)); L(b).forEach((v, i) => v !== null && o.push(`--${k[i]}s:${+(+v).toFixed(3)}`)); for (const [n, v] of Object.entries(z)) o.push(`--${n}:${v}`); return ` style="${o.join(';')}"`; };
const p = (c, a, b, t = '', tag = 'span', z) => `<${tag} class="p ${c}${b ? '' : ' pc-nomi'}"${st(a, b, z)}>${t}</${tag}>`;
const hiku = (pc, sp, o = {}) => `<i class="hiku" aria-hidden="true" data-h="${pc}"${sp ? ` data-hs="${sp}"` : ''}${Object.entries(o).map(([k, v]) => ` data-${k}="${v}"`).join('')}></i>`;
const zu = (b, c, h, hs, naka) => `<figure class="y-zu z-${c}"${b.id ? ` id="${b.id}"` : ''} role="group" aria-label="${q(b.alt || c)}"${st(null, null, { eh: h, ehs: hs })}>${naka}</figure>`;
const chu = (b, a, s) => b.caption ? p('z-chu', a, s, b.caption, 'figcaption') : '';
const ul = (x, t = 'ul') => `<${t} class="z-ul">${x}</${t}>`;

// ── 図。文は正本のまま、場所と長さは図の中の数から ────────────────
const ZU = {
  // 期末の線。帯の長さは、期末の前と後
  kimatsu(b, H) {
    const X = 44, S = .6, Y = 11.5, R = .22, [a, c] = b.blocks[1].items, obi = (i, y, ys, k) => p('hako ' + k, [X - i.before * S, y, (i.before + i.after) * S, 3], [Y - i.before * R, ys, (i.before + i.after) * R, 2.5], `<span${st([k === 'ato' ? i.before * S + 1.2 : 1.2], [k === 'ato' ? i.before * R + .6 : .6])}>${i.html}</span>`, 'li');
    return zu(b, 'kimatsu', 29, 18, p('v15', [X, -9, null, 40], [Y, 4, null, 11.5]) + p('f15', [X + 1.2, 3.4], [Y + .8, 3.8], b.blocks[0].html, 'p') + p('z-dai', [0, 11.2], [0, 0, 20], H.dai(b.title, b.kire), 'p') + ul(obi(a, 15.4, 7, 'ato') + obi(c, 21.4, 11.4, 'mae')) + hiku(`${X - .4},25.3 ${X - c.before * S},25.5`, `${Y - .2},14.7 ${Y - c.before * R},14.8`, { t: .8, f: 7 }) + chu(b, [X + 9.4, 21.5, 14.6], [0, 16, 20]));
  },
  // 会社の線は紙の端から端まで。委託先の線は、分かれて戻る
  itaku(b) {
    const [k, i] = b.blocks[0].items;
    return zu(b, 'itaku', 30, 20.5, p('k3', [-6, 19.5, 80], null) + p('v3 sp-nomi', [0, 0, null, 1], [.5, 0, null, 20]) + p('f15', [0, 16.4], [1.7, -.3], k.title, 'p') + p('v1', [14, 18.7, null, .8]) + p('v1', [44, 18.7, null, .8])
      + p('z-j', [14.6, 16.8], [1.7, 2.3], k.blocks[0].html, 'p') + p('z-j', [44.6, 15.2], [1.7, 14.6, 18], k.blocks[1].html, 'p') + p('k15 pc-nomi', [19, 26, 20], null) + p('v15 sp-nomi', [0, 0, null, 1], [10, 7, null, 5]) + p('f15', [19, 26.8], [11.2, 6.6], i.title, 'p') + p('z-j', [25.6, 27.2], [11.2, 9], i.blocks[0].html, 'p')
      + hiku('14,19.8 14.6,22.4 16,24.6 19,25.5 24,25.6 34,25.6 39,25.5 42,24.6 43.4,22.4 44,19.9', '.7,4.6 4,4.9 7.4,5.6 9.4,6.8 9.8,8.4 9.8,11 9.2,12.6 7,13.7 4,14.2 .8,14.5', { t: 1.5, f: 6, m: 1 }));
  },
  // 率で見ると大きい円と、金額で見ると大きい円。面積の比は、もとの数のまま
  variance(b, H) {
    const Z = 16, z = 6, r = { zan: [z, Z / Math.sqrt(300000000 / 800000)], uri: [z / Math.sqrt(80 / 3), Z] }, s = 8.6 / Z;
    const en = (k, X, Y, XS, YS) => `<i class="wa wa-${k}"${st([X, Y], [XS, YS], { rr: (r[k][0]).toFixed(3), rk: (r[k][1]).toFixed(3), rs: s.toFixed(3) })}></i>`;
    return `<figure class="y-zu z-variance" id="ritsu" data-mi="kingaku"${st(null, null, { eh: 38, ehs: 25 })}><p class="vh">率で見た増減と、金額で見た増減。金額で見ると、大小が入れ替わる。</p>`
      + `<div class="p z-kiri"${st([52, 37.2], [0, 0])} role="group" aria-label="円の大きさ"><button type="button" data-mi="ritsu" aria-pressed="false">率</button><button type="button" data-mi="kingaku" aria-pressed="true">金額</button></div>`
      + en('zan', 31.5, 28.6, 3.2, 19.5) + en('uri', 51.5, 18, 11.8, 12.6)
      + `<dl class="z-ul">${p('z-zan', [25.4, 35.4], [0, 21.2], '<dt>残高　100万円 → 20万円</dt><dd class="g-ritsu">80%</dd><dd class="g-kingaku">80万円</dd>', 'div')}${p('z-uri', [44, 13.4, 15], [7.6, 9.6, 9], '<dt>売上　100億円 → 103億円</dt><dd class="g-ritsu">3%</dd><dd class="g-kingaku">3億円</dd>', 'div')}</dl>`
      + p('z-kaku', [45.4, 24.6], [7.4, 15.6], '理由を書いてもらう', 'p') + chu(b, [0, 36.6, 23], [0, 23.4, 20]) + '</figure>';
  },
  // 1万円が半升。128升のうち、足りない18
  zandaka(b) {
    const [a, c, d, e, f] = b.blocks[0].items, S = .5, R = 20 / 128, w = i => i.value * S, v = i => i.value * R, X = w(c), XS = v(c);
    const o = (i, x, y, xs, ys, k = '') => p('z-gaku ' + k, [x, y], [xs, ys], `<dt>${i.dt}</dt><dd>${i.dd}</dd>`, 'div');
    return zu(b, 'zandaka', 31, 20.6, `<dl class="z-ul">${o(a, 0, 12, 0, 0, 'oo')}${o(c, 0, 20, 0, 6.6, 'oo')}${o(d, X + .4, 20.4, 11.6, 6.9, 'sa')}${o(e, X, 28, 0, 14.4)}${o(f, X + w(e), 29.9, 0, 16.2)}</dl>`
      + p('k3 me', [0, 18.4, w(a)], [0, 5, 20]) + p('k3 me', [0, 26.4, X], [0, 11.6, XS]) + p('v1', [X, 18.4, null, 10], [XS, 5, null, 8]) + p('v1', [w(a), 18.4, null, 12], [20, 5, null, 8]) + p('v1', [X + w(e), 26.4, null, 3.6], [XS + v(e), 11.6, null, 1.4])
      + hiku(`${X + .1},26.7 ${w(a)},26.5`, `${XS},12 20,11.9`, { t: .55, f: 9 }) + chu(b, [0, 28.2], [0, 18.6]));
  },
  // 8つの会社。いちばん小さい丸が、2番目へ
  junban(b) {
    const D = [10, 8.4, 7, 5.8, 4.7, 3.7, 2.8, 2], A = 1.08, R = 20 / 52, [g, t] = b.blocks[0].items, jun = [0, 7, 1, 2, 3, 4, 5, 6];
    const narabe = (J, y, ys, k) => { let x = 0; return J.map(i => { const s = `<i class="maru${i === 7 ? ' chiisai' : ''}"${st([x, y - D[i], D[i]], [x * R, ys - D[i] * R, D[i] * R], { i })}></i>`; if (i === 7) k.x = x + D[i] / 2; x += D[i] + A; return s; }).join(''); }, k1 = {}, k2 = {};
    const a = narabe([0, 1, 2, 3, 4, 5, 6, 7], 15, 6.4, k1), c = narabe(jun, 30, 17, k2);
    return zu(b, 'junban', 32, 20, p('z-j', [0, 2.8], [0, 0], g.html, 'p') + p('k1', [0, 15, 52], [0, 6.4, 20]) + a + p('z-j', [0, 17.4], [0, 10.4], t.html, 'p') + p('k1', [0, 30, 52], [0, 17, 20]) + c + p('z-j', [27.4, 15.8], [2, 7, 18], b.blocks[1].html, 'p')
      + hiku(`${k1.x},15.6 ${k1.x - .3},17.2 ${k1.x - 2.4},18.6 ${k1.x - 8},19 32,19 20,19 14.6,19.3 ${k2.x + .5},20.6 ${k2.x},23 ${k2.x},27.2`, `${k1.x * R},6.8 ${k1.x * R - .2},9.2 ${k1.x * R - 1.6},9.9 12,10 7,10 ${k2.x * R + .6},10.5 ${k2.x * R},11.8 ${k2.x * R},15.7`, { t: 1.4, f: 6, m: 1 }) + chu(b, [0, 30.8], [0, 17.8, 20]));
  },
  // 決まった線は紙の端の先まで。案の線は、切れ切れ
  jiku(b, H) {
    const [j, h] = b.blocks, X = [12, 60], Y = [.6, 14.6], [k, an] = h.items, m = i => i.html + (i.note ? `<small>（${i.note}）</small>` : '');
    const g = (i, y, ys, c) => p('z-sen ' + (i.at ? 'ato ' : '') + c, [X[i.at], y, 74 - X[i.at]], [i.at ? 9.6 : Y[0], ys, i.at ? 12 : 21], `<span>${m(i)}</span>`, 'li');
    return zu(b, 'jiku', 31, 23, p('z-dai', [47.6, 7.4, 20.4], [0, 0, 20], H.dai(b.title, b.kire), 'p') + `<dl class="z-ul">${j.items.map((i, n) => p('z-hi' + (n ? ' migi' : ''), [X[n] + (n ? -.7 : .7), 13.6], [n ? 0 : Y[0] + .6, 3.4], `<dt>${i.dt}</dt><dd>${i.dd}</dd>`, 'div')).join('')}</dl>` + p('k1', [-6, 16.4, 80], [-1.5, 6.6, 23]) + p('v15', [X[0], 13.8, null, 16], [Y[0], 3.6, null, 17]) + p('v15', [X[1], 13.8, null, 16], [Y[1], 3.6, null, 17])
      + p('z-oo', [0, 17.6], [16.6, 7.1], k.title, 'p') + ul(k.blocks[0].items.map((i, n) => g(i, 17.8 + n * 3, 7.4 + n * 2.7, 'kimari')).join('')) + p('z-oo', [0, 24], [16.6, 13], an.title, 'p') + ul(an.blocks[0].items.map((i, n) => g(i, 24 + n * 3, 13 + n * 3.6, 'an')).join('')) + hiku(`${X[0]},13.6 ${X[0] + .15},30.4`, `${Y[0]},3.4 ${Y[0] + .1},21`, { t: .8, f: 7 }) + chu(b, [0, 30.9], [0, 21.4, 20]));
  },
  // 範囲を決めた線から先へは、行がのびない
  han(b) {
    const X = 46, [a, o, c] = b.blocks, g = (i, n) => p('z-gyo' + (n ? '' : ' hajime'), [0, n ? 12 + n * 3.3 : 10.6, X], [0, n ? 2.2 + n * 2.7 : 0, n ? 14 : 20], `<span class="k-no">${i.no}</span><strong>${i.title}</strong>${i.sub ? `<small>${i.sub}</small>` : ''}`, 'li');
    return zu(b, 'han', 32, 20, ul(a.items.map((i, n) => g(i, n)).join(''), 'ol') + p('kt', [X, 14.6, 28], [14, 2.9, 7.5]) + p('z-soto', [X + 1.6, 12.2], [14.7, 4, 5.3], o.html, 'p') + `<ol class="z-ul" start="${c.start}">${c.items.map((i, n) => g(i, n + 1)).join('')}</ol>` + hiku(`${X},9.6 ${X + .2},31.6`, '14,1.6 14.1,18.8', { t: .9, f: 7.5 }));
  },
  // 経営者の線は途切れない。専門家の線は、その途中の一部
  ita(b) {
    const [k, s] = b.blocks[0].items, [o, y] = k.blocks;
    return zu(b, 'ita', 37, 22, p('v3', [0, -9, null, 52], [.4, 0, null, 22]) + p('f15', [1.4, 2.8], [1.6, -.2], k.title, 'p') + ul(o.items.map((i, n) => p('z-ten', [0, [7, 24.4, 30.4][n]], [.4, [2.7, 13.8, 18.2][n]], i.html, 'li')).join(''), 'ol')
      + p('v15', [17.4, 13, null, 7.6], [11.4, 6.8, null, 5]) + p('f125', [18.6, 12.4], [12.4, 6.3, 8], s.title, 'p') + p('z-j', [18.6, 14.8, 9], [12.4, 8.6, 7.6], s.html, 'p') + ul(y.items.map((i, n) => p('z-ko', [2.6, n ? 19.7 : 9.7], [2, n ? 10.9 : 4.6], i.html, 'li')).join(''))
      + hiku('.3,11.4 7,11.6 13,11.9 16.2,12.4 17.2,14 17.3,16.6 17.2,19.4 16.2,21 13,21.6 7,21.9 .4,22.2', '.7,6 5,6.1 9.4,6.3 11,7 11.2,8.8 11.2,10.6 10.8,12 9,12.5 5,12.6 .8,12.8', { t: 1.4, f: 6, m: 1 }));
  },
  // 4つの期。2つの期に、上の線がかかる
  niki(b) {
    const [k, l] = b.blocks, [h, s, n2] = l.items;
    return zu(b, 'niki', 32, 21, ul(k.items.map((i, n) => p('z-ki' + (i.on ? ' on' : ''), [n * 20 - 6, 17, 20, 13], [0, n * 4.6 + 1.4, 20, 4.6], `<span>${i.html.replace(/^([A-Z](?:-\d)?)/, '<b>$1</b>')}</span>`, 'li')).join(''), 'ol') + p('k3', [14, 17, 40], [0, 6, 20]) + p('v3 sp-nomi', [0, 0, null, 1], [0, 6, null, 9.2])
      + `<ul class="z-ul">${p('z-j', [15.4, 14.4], [9.4, 8.6], n2.html, 'li')}${p('z-j', [55.4, 26.6], [9.4, 17], s.html, 'li')}${p('z-hajime', [15.4, 26.4], [9.4, 6.6], h.html, 'li')}</ul>` + hiku('14,13.4 14.2,31.4', '-.6,6.1 19.4,6', { t: .8, f: 8 }));
  },
  // 4枚の記録を1本の線で通して、論点の一覧へ
  haji(b) {
    const [l, o] = b.blocks, I = o.items, x = n => n * 8.7, y = n => [3, 5, 7, 9, 12, 15][n];
    return zu(b, 'haji', 31, 21, p('z-j', [0, .4], [0, 0], l.html, 'p') + ul(I.map((i, n) => p('kami' + (n > 3 ? ' ato' + (n - 3) : ''), [x(n), y(n), 7.4, 13], [n < 4 ? n * 5.1 : 0 + (n - 4) * 10.2, n < 4 ? 2 : 13, n < 4 ? 4.4 : 9.6, n < 4 ? 8.6 : 6.6], `<span>${i.html}</span>`, 'li')).join(''), 'ol')
      + hiku('-1,17.6 3.4,17 12.4,16.6 21,16.8 29.8,17.4 35.2,18.8 38.6,21.6 41.2,23.6', '-1,9.4 2.2,9.2 7.3,9 12.4,9.2 17.4,9.6 19.6,10.4 19.4,11.8 16,12.3 9,12.4 4.8,12.8 4.4,14.4', { t: 1.5, f: 6, m: 1 }));
  },
  // 止まっている時間・動いている時間・戻り
  f4(b) {
    const [d, s] = b.blocks, X = [0, 13, 33, 54, 68], R = 20 / 68, W = X.map((v, i) => i === 1 ? 0 : 0);
    return zu(b, 'f4', 11.5, 19, ul(d.items.map((i, n) => p('z-hidzuke', [X[n], 0], [0, n * 4], i.html, 'li')).join(''), 'ol') + X.map((v, n) => p('v15', [v, 2, null, 5], [0, n * 4 + 2, null, n < 4 ? 2 : 0])).join('') + ul(s.items.map((i, n) => p('z-aida ' + i.state, [X[n], 4.4, X[n + 1] - X[n]], [2.6, n * 4 + 2, 17], `<span>${i.html}</span>`, 'li')).join(''), 'ol') + hiku(`33,8 13,8.2`, '4.4,8.3 13,8.2', { t: .5, f: 6 }) + chu(b, [0, 8.9, 68], [0, 17.4, 20]));
  },
  // 足してよい期間と、足さない期間
  f3(b) {
    const [s, t] = b.blocks, X = [0, 34, 54, 68], R = [0, 9, 15, 20];
    return zu(b, 'f3', 11, 13, ul(s.items.map((i, n) => p('z-aida ' + (i.on ? 'on' : 'off'), [X[n], 1.2, X[n + 1] - X[n]], [0, n * 2.6, 20], `<span>${i.html}</span>`, 'li')).join('')) + p('v15', [0, 0, null, 7], [0, 0, null, 9]) + p('v15', [54, 0, null, 7], [0, 0, null, 0]) + p('f15', [0, 6.6], [0, 8.8], t.html, 'p') + hiku('0,6 54,5.8', '0,8.1 15,8', { t: .8, f: 6 }) + chu(b, [0, 9.2, 68], [0, 10.8, 20]));
  },
  // 確認日で終わる線と、公表の承認日まで伸びる線
  f2(b) {
    const X = [0, 38, 66], R = [0, 9, 19], I = b.blocks[0].items;
    return zu(b, 'f2', 15, 16.6, `<ul class="z-ul">${I.map((i, n) => { const [a, c] = i.blocks[0].items, y = 1 + n * 6.2, s = .4 + n * 6.4; return `<li>${p('f125', [0, y - 1], [0, s - .4], i.title, 'p')}<ol class="z-ul">${p('z-ten2', [X[a.at], y + 2.2], [R[a.at], s + 2.2], a.html, 'li')}${p('z-ten2 migi', [X[c.at], y + 2.2], [R[c.at], s + 2.2], c.html, 'li')}</ol>${p('k3', [0, y + 1.6, X[c.at]], [0, s + 1.8, R[c.at]])}</li>`; }).join('')}</ul>` + p('v1', [38, 2.6, null, 7], [9, 2.2, null, 7]) + hiku('38,9.4 66,9.2', '9,9.2 19,9.1', { t: .6, f: 7 }) + chu(b, [0, 12, 68], [0, 12.6, 20]));
  },
  // 10の会社。対象は太い丸、外は点線
  fm(b) {
    const [c, l] = b.blocks, D = [7, 6.2, 5.6, 5, 4.4, 3.9, 3.4, 2.9, 2.4, 1.9], A = 1.6, R = 20 / 57.1, gyo = (m, y, ys) => { let x = 0; return m.map((k, i) => { const s = `<i class="maru ${k}"${st([x, y - D[i], D[i]], [x * R, ys - D[i] * R, D[i] * R])}></i>`; x += D[i] + A; return s; }).join(''); };
    let x5 = 0; for (let i = 0; i < 5; i++) x5 += D[i] + A; const cx = x5 + D[5] / 2;
    return zu(b, 'fm', 26.5, 18.5, `<ul class="z-ul">${c.items.map((i, n) => `<li>${p('f125', [0, n * 12.2], [0, n * 7.4, 20], i.title + (i.sub ? `<small>${i.sub}</small>` : ''), 'p')}${gyo(i.marks, 10.6 + n * 12, 5.4 + n * 6.6)}</li>`).join('')}</ul>` + ul(l.items.map((i, n) => p('z-rei ' + i.mark, [58.6, 4.4 + n * 2], [n * 6.6, 12.8], i.html, 'li')).join('')) + hiku(`m:${cx.toFixed(2)},${(22.6 - D[5] / 2).toFixed(2)},${(D[5] / 2 + .55).toFixed(2)}`, `m:${(cx * R).toFixed(2)},${(12 - D[5] * R / 2).toFixed(2)},${(D[5] * R / 2 + .3).toFixed(2)}`, { t: .7, f: 5 }) + chu(b, [0, 24.6, 68], [0, 14.8, 20]));
  },
};

// ── 部品の見せ直し。同じ形が続かないように、出た順で形を替える ───────────
let K = {}, ima = null;
const OOKI = { 'close-faster': '止まりやすいのは、', 'closing-outsourcing': '会計処理の決定と、', 'intercompany-balances': '元帳には残高があるため', 'subsidiary-closing': 'まず、四半期ごとに', 'jsox-guide': '全体像が見えると', 'jsox-outsourcing': '委託の期間中に', 'ipo-audit-prep': '売上の仕訳を一つ', 'ipo-internal-control': '専門家の役目は', 'accounting-changes-2027': '後発事象は、決算日の後', 'consolidation-package': '増減の背景には' };
export const buhin = {
  figure: (b, H, moto) => ZU[b.moto] ? ZU[b.moto](b, H) : moto(b),
  p: (b, H, moto) => { const o = OOKI[ima]; return !b.role && o && T(b.html).startsWith(o) ? `<p class="r-ooki">${H.nb(b.html)}</p>` : moto(b); },
  faq: (b, H, moto) => {
    if (b.role === 'issue') return moto(b);
    const n = b.items.length, k = n >= 3 ? ['tsui', 'gyo', 'dan'][(K.a = (K.a ?? -1) + 1) % 3] : n === 2 ? ['dan', 'gyo'][(K.b = (K.b ?? -1) + 1) % 2] : 'gyo';
    return moto(b).replace('class="b-toi', `class="b-toi k-${k}`).replace(k === 'tsui' ? '<details class="t"' : ' ', k === 'tsui' ? '<details open class="t"' : ' ');
  },
  dl: (b, H, moto) => {
    if (b.role) return moto(b); const n = b.items.length, l = Math.max(...b.items.map(i => T(i.dd || JSON.stringify(i.blocks || '')).length));
    return n >= 2 && n <= 4 && l < 175 && (K.d = (K.d ?? 0) + 1) % 2 ? moto(b).replace('class="b-dl', `class="b-dl k-yoko n${n}`) : moto(b);
  },
  steps: (b, H, moto) => b.role === 'map' && b.items.every(i => i.fold) && !b.items.some(i => i.from || i.group) ? moto(b).replace('b-danzu', 'b-danzu k-tsui').replace('<details', '<details open') : moto(b),
};
const NO = s => s.replace('class="s-bangou"', 'class="s-bangou sen-nashi"');
const HASAMU = {};
export const setsu = (P, s, H) => {
  if (P.name === 'sample-closing' && s.id === 's3') return nittei(P, s, H);
  if (P.name === 'sample-jsox' && s.id === 's4') return koutei(P, s, H);
  if (P.shurui === 'note-ichiran') return tana(P, s, H);
  if (P.shurui === 'chizu') return H.setsu0(P, s).replace('<section class="s s2"', '<section class="s s2 y-gun"');
  return NO(H.setsu0(P, s)) + (HASAMU[P.name + '#' + s.id] ? HASAMU[P.name + '#' + s.id](P, H) : '');
};

// ── 道具 ────────────────────────────────
const dogu = (na, dai, soe, naka, kotae, soeB, bun) => `<section class="y-dogu dg-${na}" id="dogu" data-dogu="${na}" aria-labelledby="dg-dai">
<h2 class="y-dogu-dai" id="dg-dai">${dai}</h2>\n<p class="y-dogu-soe">${soe}</p>\n${naka}
<div class="y-kekka" aria-live="polite"><p class="y-kotae">${kotae}</p><p class="y-kotae2">${soeB}</p></div>
<div class="y-okuru"><a class="b-botan" href="contact.html#form" data-okuru="${q(bun)}">この内容で相談する</a><button type="button" class="y-utsusu" hidden>文を写す</button><p>会計処理を決めるのは、貴社です。</p></div>\n</section>`;
const era = (na, n, dai, I, on) => `<fieldset class="y-era"><legend>${dai}</legend>${I.map(([v, t]) => `<label><input type="radio" name="${na}${n}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
HASAMU['close-faster#s1'] = P => {
  const D = [['受領予定日', 12], ['受領日', 12], ['着手日', 14], ['完成日', 15], ['確定した日', 15]], A = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], N = [0, 2, 1, 0];
  return dogu('hizuke', '5つの日付で、止まった所を見る', '1つの資料の日付を動かします。はじめに入っている日付は、架空の例です。', `<div class="hz">${D.map(([t, v], i) => `<label class="hz-gyo"${st(null, null, { v })}><span class="hz-na">${t}</span><input type="range" min="0" max="29" value="${v}" aria-valuetext="4月${v + 1}日"><output>4月${v + 1}日</output></label>${i < 4 ? `<p class="hz-aida${i === 1 ? ' ima' : ''}"${st(null, null, { a: v, b: D[i + 1][1] })}><i></i><span>${A[i]}</span><b>${N[i]}日</b></p>` : ''}`).join('')}</div>`,
    'いちばん長いのは、業務の集中。2日。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '決算の資料が届いてから手をつけるまでに2日かかっています。期末の前に行える作業の前倒しと、日程と分担の見直しを相談したいです。');
};
HASAMU['closing-outsourcing#s3'] = () => dogu('torikime', '作業ごとに、1行で書いてみる', '見本は、親子間の残高照合です。作業を替えると、欄が空きます。', `<div class="tk"><fieldset class="tk-era"><legend>作業</legend>${['親子間の残高照合', '決算整理の計算', '連結精算表の作成', '注記の案の作成', '監査法人への回答の案'].map((t, i) => `<label><input type="radio" name="tk" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset>
<div class="tk-ran">${[['元資料', '子会社の売掛金と親会社の買掛金の明細'], ['成果物', '片方の明細にだけ載っている取引の一覧'], ['社内で確認する人', '連結担当者']].map(([t, v], i) => `<label><span>${t}</span><input type="text" value="${v}" maxlength="40" data-k="${i}"></label>`).join('')}</div></div>`,
  '親子間の残高照合は、子会社の売掛金と親会社の買掛金の明細をもとに、片方の明細にだけ載っている取引の一覧を作り、連結担当者が確かめる。', '3つとも書けました。仕訳の修正が必要かどうかは、会社が判断します。', '親子間の残高照合の委託を検討しています。元資料は子会社の売掛金と親会社の買掛金の明細、成果物は片方の明細にだけ載っている取引の一覧、確認する人は連結担当者です。');
const SHIKII = [['10万円', 1e5], ['30万円', 3e5], ['100万円', 1e6], ['300万円', 3e6], ['1,000万円', 1e7], ['3,000万円', 3e7], ['1億円', 1e8], ['3億円', 3e8], ['10億円', 1e9]], tai = v => +((Math.log10(v) - 5) / 4 * 100).toFixed(2);
HASAMU['consolidation-package#s2'] = () => dogu('shikii', '閾値を動かして、理由を書いてもらう所を見る', '金額は、どれも説明のための数値です。はじめの閾値は、1億円にしてあります。', `<div class="sk"${st(null, null, { s: tai(1e8) })}><div class="sk-jiku" aria-hidden="true">${SHIKII.map(([t, v]) => `<i style="--t:${tai(v)}"><span>${t}</span></i>`).join('')}</div>
<ul class="sk-rei">${[['残高', '100万円 → 20万円', '80%', '80万円', 8e5], ['売掛金', '', '', '3,000万円', 3e7], ['売上', '100億円 → 103億円', '3%', '3億円', 3e8]].map(([t, u, r, g, v]) => `<li data-na="${t}" data-en="${v}"${st(null, null, { t: tai(v), d: Math.max(.5, 9 * Math.sqrt(v / 3e8)).toFixed(2) })}${v >= 1e8 ? ' class="kaku"' : ''}><i></i><p><strong>${t}</strong><b>${g}</b>${r ? `<small>${r}</small>` : ''}</p></li>`).join('')}</ul>
<label class="sk-tsumami"><span class="vh">閾値（金額）</span><input type="range" min="0" max="8" value="6" aria-valuetext="1億円"><output>1億円</output></label></div>
<p class="sk-ritsu"><strong>人件費</strong>　人員も給与も減っているのに、20%増えている場合。金額が閾値に届かなくても、計上や区分に誤りがないかを確かめます。</p>`,
  '閾値が1億円なら、理由を書いてもらうのは、売上。', '残高と売掛金は、詳しい説明までは求めません。閾値は、会社が決めます。', '連結パッケージの増減分析で、理由を書いてもらう閾値を金額で決めたいと考えています。子会社ごとの配分も含めて相談したいです。');
HASAMU['intercompany-balances#s2'] = () => dogu('seikyuu', '片方にだけある請求書を、1件ずつたどる', '見本は、差額18万円の2件です。金額は、説明のための数値です。', `<ol class="sq">${[[12, 'aru', 'onaji'], [6, '', '']].map(([g, a, c], i) => `<li data-gaku="${g}"><p class="sq-gaku"><b>${g}</b>万円</p>${era('za', i, '子会社の元帳に、期末の残高があるか', [['aru', 'ある'], ['nai', 'ない']], a)}${era('ts', i, '計上した月は、同じか', [['onaji', '同じ'], ['chigau', '違う']], c)}<p class="sq-riyuu">${i ? 'まだ理由が分からない' : '集計漏れ'}</p></li>`).join('')}</ol>`,
  '説明できない差は、6万円。', '子会社の営業へ「この注文の商品を、いつ、どの工場に納めましたか。納品記録の番号を教えてください。」', '親会社の買掛金と子会社の売掛金が合いません。差額18万円のうち、6万円の理由がまだ分かりません。');
HASAMU['subsidiary-closing#s1'] = () => { const D = [10, 8.4, 7, 5.8, 4.7, 3.7, 2.8, 2], J = ['人やシステムが変わった', '起票と承認が同じ人で、ほかの人の確認がない', '長期間、評価範囲外']; return dogu('narabe', '3つの事情で、確かめる順を並べ替える', '8つの会社の並びは、説明のための例です。印を付けると、並びが動きます。', `<div class="nb8"><p class="nb8-kashira" aria-hidden="true"><span></span>${J.map(t => `<span>${t}</span>`).join('')}</p><ol>${[0, 7, 1, 2, 3, 4, 5, 6].map(i => `<li data-i="${i}"><p class="nb8-na"><i${st(null, null, { d: D[i] })}></i><span>規模の順で${i + 1}番目</span></p>${J.map((t, k) => `<label><input type="checkbox" data-k="${k}"${i === 7 && k === 1 ? ' checked' : ''} aria-label="${t}"><span aria-hidden="true">${t}</span></label>`).join('')}</li>`).join('')}</ol></div>`,
  '規模の順で8番目の会社も、先に確かめる。', '起票と承認が同じ人で、ほかの人の確認がない。確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目です。', '確かめる順を上げたい子会社があります。規模は小さく、起票と承認が同じ人で、ほかの人の確認がありません。5項目の確かめ方から相談したいです。'); };
HASAMU['accounting-changes-2027#s1'] = () => dogu('kessan', '決算月から、最初の期首を見る', '早期適用した会社は、別です。', `<fieldset class="ks12"><legend>決算月</legend>${[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2].map(m => `<label><input type="radio" name="ks" value="${m}"${m === 3 ? ' checked' : ''}><span>${m}月</span></label>`).join('')}</fieldset><div class="ks-jiku" aria-hidden="true"><i class="ks-sen"></i>${Array.from({ length: 24 }, (_, i) => `<i style="--t:${i}"${i % 12 === 9 || !i ? ' class="toshi"' : ''}><span>${!i ? '2027年4月' : i % 12 === 9 ? `${2027 + Math.floor((i + 3) / 12)}年1月` : ''}</span></i>`).join('')}</div>`,
  '3月決算の会社は、2027年4月1日に始まる年度から。', '最初の年度末は、2028年3月31日。公表の承認日を最初に注記するのも、この年度末です。', '3月決算の会社です。新リース会計基準と後発事象の会計基準を、2027年4月1日に始まる年度から適用します。契約の洗い出しから相談したいです。');
HASAMU['jsox-guide#s3'] = () => dogu('zesei', '是正が終わる日で、書けることが変わる', '見本は、3月決算の会社です。報告書の提出日は、架空のB社の6月17日を使っています。', `<div class="zs"${st(null, null, { v: 28 })}><div class="zs-jiku" aria-hidden="true"><i style="--t:59"><span>期末日 3月31日</span></i><i style="--t:137"><span>提出日 6月17日</span></i></div><label class="zs-t"><span class="vh">是正が終わる予定の日</span><input type="range" min="0" max="137" value="28" aria-valuetext="2月28日"><output>2月28日</output></label></div>`,
  '2月28日に終われば、期末日に間に合う。', '期末日までに是正されていれば、内部統制は有効と認めることができます。不備が見つかることも考えて、是正の期間を計画に入れておきます。', '不備の是正が2月28日に終わる予定です。期末日までの運用の確認まで含めて、計画を相談したいです。');
HASAMU['ipo-audit-prep#s1'] = () => { const G = [['N-3期', '2026年4月1日', '監査を受けるための体制づくりを始める'], ['N-2期', '2027年4月1日', 'J-SOXに沿って、文書化・運用・評価を計画的に進める'], ['N-1期', '2028年4月1日', '上場会社と同様の体制で運用する'], ['N期', '2029年4月1日', '']]; return dogu('ki', '申請する期から、N-2期の開始日を出す', '決算期を変えた会社や、1年に満たない期がある会社では、日付がそのまま当てはまりません。', `<div class="ki-era"><label><span>決算月</span><select data-k="m">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `<option value="${m}"${m === 3 ? ' selected' : ''}>${m}月</option>`).join('')}</select></label><label><span>上場を申請する期</span><select data-k="y">${[2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年3月期</option>`).join('')}</select></label></div><ol class="ki-obi">${G.map(([n, d, m], i) => `<li${i === 1 || i === 2 ? ' class="on"' : ''}><b>${n}</b><span class="ki-hi">${d}から</span><small>${m}</small></li>`).join('')}</ol>`,
  'N-2期は、2027年4月1日に始まる。', '監査証明が必要なのは、2027年4月1日からの2期分です。目安は、日本公認会計士協会が示す標準的な日程で、規則上の期限ではありません。', '3月決算で、2030年3月期の上場申請を考えています。N-2期は2027年4月1日に始まります。会計監査の準備から相談したいです。'); };
HASAMU['ipo-internal-control#s1'] = () => dogu('tadoru', '1つの取引をたどって、論点の一覧を作る', '見本の印は、架空の例です。人の名前は入れず、記録と役割だけで確かめます。', `<div class="td"><p class="td-kashira" aria-hidden="true"><span></span><span>記録がある</span><span>承認した記録がある</span><span>行った人と承認した人が別</span></p><ol>${[['契約書', 1, 1, 1], ['納品の記録', 1, 0, 0], ['請求書', 1, 1, 0], ['入金の記録', 1, 1, 1]].map(([n, ...v]) => `<li data-na="${n}"><p>${n}</p>${v.map((x, k) => { const t = ['記録がある', '承認した記録がある', '行った人と承認した人が別'][k]; return `<label><input type="checkbox" data-k="${k}"${x ? ' checked' : ''} aria-label="${n}：${t}"><span aria-hidden="true">${t}</span></label>`; }).join('')}</li>`).join('')}</ol></div>`,
  '論点は、3つ。', '納品の記録に、承認した記録がない。納品の記録で、行った人と承認した人が同じ。請求書で、行った人と承認した人が同じ。', '取引を1つたどりました。納品の記録に承認した記録がなく、納品と請求で、行った人と承認した人が同じです。論点の一覧から相談したいです。');

// ── 扉 ─────────────────────────────────
const SAKI = { 'close-faster': '日付を入れて、止まった所を見る', 'closing-outsourcing': '作業ごとに、1行で書いてみる', 'consolidation-package': '閾値を動かしてみる', 'intercompany-balances': '請求書を1件ずつたどる', 'subsidiary-closing': '確かめる順を並べ替える', 'accounting-changes-2027': '決算月から期首を見る', 'jsox-guide': '是正が終わる日で確かめる', 'ipo-audit-prep': 'N-2期の開始日を出す', 'ipo-internal-control': '取引を1つたどってみる' };
const tobira = (P, H, z, o = '') => `<header class="y-to to-${P.name}">
<div class="y-michi">${H.michi(P)}</div>
<div class="y-dai">${H.dai1(P)}${P.shurui === 'note' ? H.chosha(P) : ''}</div>
${z}
<div class="y-lead">${H.lead(P).replace(/<h2 class="b-h r-take"/, '<h2 class="b-h r-take" data-nashi')}${SAKI[P.name] ? `<p class="y-saki"><a href="#dogu">${SAKI[P.name]}</a></p>` : ''}${o}</div>
</header>`;
const owari = (P, H) => [H.kanren(P), H.cta(P), H.tsugi(P)].filter(Boolean).join('\n');
const hon = (P, H) => `<div class="d-hon y-hon" data-yomu>${H.setsuZenbu(P)}</div>`;

// 華のページ：足りない例から足りる例まで、紙いっぱいで組み直す
const KUMI = H => `<section class="y-hana" aria-label="増減の理由の書き方の例"><div class="bun" data-bun data-itsu="mieta" style="--h:19;--hs:21;--k:9;--ks:4.2;--n:2;--ns:2"><ol class="bun-han"><li><span class="nb">売上が</span><b class="nb">増えた</b><span class="nb">ため。</span></li><li><span class="nb">A社へ</span><span class="nb">大口の</span><b class="nb">出荷があり、</b><span class="nb">増えた。</span></li><li><span class="nb">3月に</span><span class="nb">A社へ</span><span class="nb">大口の</span><span class="nb">出荷があり、</span><span class="nb">2,800万円</span><span class="nb">増えた。</span></li></ol></div>
<p class="y-hana-soe">子会社の売掛金が、3,000万円増えたとします。原因と、その金額まで書いてあれば足ります。</p></section>`;

// 記事
const kiji = (P, H) => { const f = P.hero.figure; return tobira(P, H, f ? H.block(f) : '') + '\n' + (P.name === 'consolidation-package' ? KUMI(H) : '') + H.mokujiNav(P) + '\n' + hon(P, H) + '\n' + owari(P, H); };

// ── 代表ノートの一覧。題を縦に組んで、右から10本 ─────────────────
let honsuu = 0;
function tana(P, s, H) {
  const saki = L(s.blocks).find(b => b.role === 'index'), hoka = L(s.blocks).filter(b => b !== saki), tate = /^(closing|controls|ipo)$/.test(s.id);
  if (!tate) return H.setsu0(P, s).replace('class="s s2"', 'class="s s2 y-yoko"');
  return `<section id="${s.id}" class="s s2 y-tate" data-setsu><h2 class="s-midashi" data-nashi>${H.dai(s.title)}</h2><div class="s-naka"><ul class="y-hon10">${saki.items.map(i => { const n = i.href.replace('.html', ''), t = H.p(n), k = t.hensyu ? t.hensyu.saisho_no_toi : ''; return `<li style="--i:${honsuu++}">${`<a href="${i.href}" data-nashi data-toi="${q(k)}"><strong class="s-dai">${H.dai(i.t, t.hero.kire || t.hero.h1Kire)}</strong><span class="s-soe">${i.sub}</span></a>`}</li>`; }).join('')}</ul>${hoka.map(b => H.block(b)).join('')}</div></section>`;
}
const ichiran = (P, H) => { honsuu = 0; const S = P.sections.map(s => H.setsu(P, s)); return `${tobira(P, H, '')}\n<p class="y-toi" aria-live="polite"></p>\n<div class="d-hon y-tana" id="contents" data-yomu><div class="y-tate-hako">${S.slice(0, 3).join('\n')}</div>\n<div class="y-yoko-hako">${S.slice(3).join('\n')}</div></div>\n${owari(P, H)}`; };

// ── 見本：決算日程表。85日の物差しに、7つの日を下げる。その下に、22の作業の大きな表 ──
function nittei(P, s, H) {
  const [d, f] = s.blocks, A = 64.6 / 85, R = 40 / 85, M = f.items, H0 = M[0].a.find(b => b.type === 'table').head;
  const hi = d.items.map((i, n) => { const [t, k] = i.time.split('（'); return `<li class="p${i.main ? ' omo' : ''}"${st([i.day * A, 0], [0, i.day * R], { n })}><p class="k"><span class="k-toki">${t}${k ? `<small>（${k}</small>` : ''}</span><strong class="k-dai">${i.title}</strong><span class="k-soe">${i.sub}</span>${i.tag ? `<span class="k-fuda">${i.tag}</span>` : ''}</p></li>`; }).join('\n');
  const gyo = (r, n, id) => { const no = +T(r[0].html), saki = [...String(r[4].html).matchAll(/#task-(\d+)/g)].map(m => +m[1]); return `<tr id="${id}" data-no="${no}" data-saki="${saki.join(' ')}" data-tan="${q(r[3].html)}"><th scope="row"><span class="ht-no">${r[0].html}</span></th>${r.slice(1).map((c, k) => `<td data-k="${T(H0[k + 1].html)}"${k === 4 && c.same ? ' class="onaji"' : ''}>${c.html}</td>`).join('')}</tr>`; };
  const tan = [...new Set(M.flatMap(m => m.a.find(b => b.type === 'table').rows.flatMap(r => T(r[3].html).split('、'))))].filter(t => !/^子会社4社$/.test(t));
  return `<section class="s s2 y-nittei" id="${s.id}" data-setsu>${H.midashi(s)}<div class="s-naka">
<figure class="y-zu z-nittei" aria-label="${q(d.alt)}" role="group"${st(null, null, { eh: 20, ehs: 41 })}><div class="z-monosashi" aria-hidden="true"></div><ol class="z-ul">${hi}</ol>${hiku(`${41 * A - .3},17.2 ${41 * A + 4.4},17.1`, `4.9,${41 * R + 3.1} 17.4,${41 * R + 3}`, { f: 6, t: .5 })}</figure>
<div class="ht-sousa" hidden><fieldset class="y-era"><legend>担当でしぼる</legend><label><input type="radio" name="tan" value="" checked><span>すべて</span></label>${tan.map(t => `<label><input type="radio" name="tan" value="${t}"><span>${t}</span></label>`).join('')}</fieldset><button type="button" class="ht-jun" aria-pressed="false">担当の順に並べ替える</button></div>
<p class="ht-kotae" aria-live="polite">作業を選ぶと、その資料を次に使う作業をたどります。</p>
<div class="b-hyou y-hyou" role="region" tabindex="0" aria-label="${T(s.title).replace(/^\d+\. /, '')}"><table><thead><tr>${H0.map(h => `<th scope="col">${h.html}</th>`).join('')}</tr></thead>
${M.map((m, k) => { const t = m.a.find(b => b.type === 'table'), l = m.a.filter(b => b !== t); return `<tbody data-gun="${k}"><tr class="ht-gun"><th colspan="6" scope="colgroup"><strong>${m.q}</strong><span>${m.sub}</span><small>${m.tag}</small><span class="vh">${t.caption}</span>${l.map(b => H.block({ ...b, role: 'gun' })).join('')}</th></tr>\n${t.rows.map((r, n) => gyo(r, n, t.rowIds ? t.rowIds[n] : `task-${T(r[0].html)}`)).join('\n')}</tbody>`; }).join('\n')}
</table></div></div></section>`;
}
// ── 見本：現状診断。8つの課題を、3か月の横線に ──────────────────
const TSUKI = i => { const t = T(L(i.a[0].items).find(x => x.dt === '目安').dd), m = [...t.matchAll(/(\d)(?:〜(\d))?か月目/g)][0]; return [+m[1], +(m[2] || m[1]), t]; };
function shindan(P, H) {
  const I = P.sections.find(s => s.id === 's3').blocks[1].items;
  return `<figure class="y-zu z-shindan" aria-label="課題と目安"${st(null, null, { eh: 25, ehs: 27 })}><div class="sd-tsuki" aria-hidden="true">${[1, 2, 3].map(n => `<span>${n}<small>か月目</small></span>`).join('')}</div><ol>${I.map((i, n) => { const [a, z] = TSUKI(i); return `<li data-no="${n + 1}"${st(null, null, { a: a - 1, z })}><label><input type="checkbox" checked aria-label="No.${n + 1} ${i.q}　自社にも当てはまる"><span class="sd-no">${i.no}</span></label><a href="#${i.id}">${i.q}</a><i></i></li>`; }).join('\n')}</ol><p class="sd-kotae" aria-live="polite">自社に当てはまらない課題の印を外すと、工程表から消えます。</p></figure>`;
}
function koutei(P, s, H) {
  const b = s.blocks[0];
  return `<section class="s s2 y-koutei" id="${s.id}" data-setsu>${H.midashi(s)}<div class="s-naka"><figure class="y-kt" aria-label="${q(b.alt)}" role="group"><ol>${b.items.map((i, n) => `<li><p class="y-kt-na">${i.title.replace(/^(\d)/, '<b>$1</b>')}</p><ul>${i.blocks[0].items.map(x => { const m = /#issue-(\d)/.exec(x.html); return `<li${m ? ` data-no="${m[1]}"` : ''}>${x.html}</li>`; }).join('')}</ul></li>`).join('')}</ol></figure>${s.blocks.slice(1).map(H.block).join('')}</div></section>`;
}
const mihon = (P, H) => `${tobira(P, H, P.name === 'sample-jsox' ? shindan(P, H) : '')}\n${P.name === 'sample-jsox' ? '' : hon(P, H).replace(/(<section class="s s2 y-nittei"[\s\S]*?<\/section>)/, `$1\n${H.mokujiNav(P)}`)}${P.name === 'sample-jsox' ? H.mokujiNav(P) + '\n' + hon(P, H) : ''}\n${owari(P, H)}`;

// ── お知らせ。1年を1本の物差しに。1日が2px ─────────────────────
function shirase(P, H) {
  const I = P.sections[0].blocks[0].items, D = I.map(i => { const [y, m, d] = T(i.dt).split('.').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1; }), Y = [.2, 8.4, 14, 19.6, 29.8, 38.6];
  const tsuki = Array.from({ length: 12 }, (_, m) => `<i style="--d:${Math.round((Date.UTC(2026, m, 1) - Date.UTC(2026, 0, 1)) / 864e5)}"><span>${m + 1}</span></i>`).join('');
  return `<header class="y-to to-news"><div class="y-michi">${H.michi(P)}</div><div class="y-dai">${H.dai1(P)}</div></header>
<div class="d-hon y-nenpyo" data-yomu><section id="s1" class="s s2" data-setsu><h2 class="s-midashi">${H.dai(P.sections[0].title)}</h2><div class="s-naka y-toshi"><div class="y-toshi-me" aria-hidden="true"><b>2026</b>${tsuki}${D.map((d, i) => `<i class="hi" data-i="${i}" style="--d:${d}"></i>`).join('')}</div>
<dl class="y-toshi-dl">${I.map((i, n) => `<div style="--y:${Y[n]};--d:${D[n]}" data-i="${n}"><dt>${/<time/.test(i.dt) ? i.dt : `<time datetime="${i.dt.replace(/\./g, '-')}">${i.dt}</time>`}</dt><dd>${i.dd}</dd></div>`).join('\n')}</dl></div></section></div>\n${owari(P, H)}`;
}

// ── サイトマップ。9枚の紙の、表と裏 ───────────────────────────
function chizu(P, H) {
  const na = {}; H.KUMI.flatMap(k => k.p).forEach(([n], i) => { na[i + 2] = n; }); na[1] = 'index';
  const men = n => `<i data-n="${n}" data-p2="${na[n]}">${n}</i>`, kami = Array.from({ length: 9 }, (_, i) => { const a = 2 * i + 1; return `<div class="kk-kami"><p>${men(37 - a)}${men(a)}</p><p>${men(a + 1)}${men(36 - a)}</p></div>`; }).join('');
  return `<header class="y-to to-sitemap"><div class="y-michi">${H.michi(P)}</div><div class="y-dai">${H.dai1(P)}</div><div class="y-lead">${H.lead(P)}</div>
<div class="kk" aria-hidden="true">${kami}</div>
<form class="kk-sagasu" role="search" hidden><label for="kk-q">題でしぼる</label><input id="kk-q" type="search" autocomplete="off"><p role="status" aria-live="polite"></p></form></header>
<div class="d-hon y-soumokuji" data-yomu>${H.setsuZenbu(P)}</div>\n${owari(P, H)}`;
}

// ── 404。何も刷られていない紙に、行き先を指す線だけ ──────────────────
function nashi(P, H) {
  const l = P.hero.lead;
  return `<header class="y-to to-404"><div class="y-michi">${H.michi(P)}</div><div class="y-dai">${H.dai1(P)}${H.block(l[0])}</div><nav class="y-saki3" aria-label="行き先">${H.block(l[1])}</nav></header>`;
}

const SHIKAKE = { 'close-faster': 'hizuke', 'closing-outsourcing': 'torikime', 'consolidation-package': 'shikii', 'intercompany-balances': 'seikyuu', 'subsidiary-closing': 'narabe', 'accounting-changes-2027': 'kessan', 'jsox-guide': 'zesei', 'ipo-audit-prep': 'ki', 'ipo-internal-control': 'tadoru', journal: 'journal', 'sample-closing': 'nittei', 'sample-jsox': 'shindan', news: 'news', sitemap: 'chizu', '404': 'nashi' };
export const page = (P, H) => { K = {}; ima = P.name; const f = { note: kiji, 'note-ichiran': ichiran, mihon, shirase, chizu, nashi }[P.shurui]; const s = SHIKAKE[P.name]; return f ? `<div class="y y-${P.shurui} yp-${P.name}">${f(P, H)}</div>${s ? `<script defer src="js/yomu-${s}.js"></script>` : ''}` : null; };
