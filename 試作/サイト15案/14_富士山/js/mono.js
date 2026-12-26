/* 景色に立つ物を描く筆。家・木・電柱・草など、どの土地にもある物は、ここ。
   田と水辺の物は mono-ta.js、町の物は mono-machi.js、鉄骨の橋は tekkyou.js（使うページだけが読む）。
   長さの単位は m。足もとの真ん中が 0,0 で、上がマイナス。光は右上から当たる。
   面を2〜3段に分けて置き、最後に細い線を引く。絵は1枚にまとめて焼き、keshiki.js が置く */
(function () {
  'use strict';

  /* ── でたらめ（同じ種なら、いつも同じ） ── */
  function tane(a) {
    a = (a * 2654435761) >>> 0;
    return function (lo, hi) {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); t = ((t ^ t >>> 14) >>> 0) / 4294967296;
      return lo === undefined ? t : lo + (hi - lo) * t;
    };
  }
  function hash(a, b) { var h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  function kara(a, b, t) { return a + (b - a) * t; }
  function erabu(R, L) { return L[R() * L.length | 0]; }

  /* ── 筆 ── */
  function men(c, P, iro) { c.fillStyle = iro; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); c.fill(); }
  function shiku(c, x, y, w, h, iro) { c.fillStyle = iro; c.fillRect(x, y, w, h); }
  function sen(c, P, w, iro) { c.strokeStyle = iro; c.lineWidth = w; c.lineCap = 'butt'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.stroke(); }
  // 刃物で彫った葉のかたまり。小さな三日月を重ねる
  function hazome(c, R, cx, cy, rx, ry, n, iro, o) {
    c.fillStyle = iro;
    for (var i = 0; i < n; i++) {
      var a = R(0, 6.283), r = Math.sqrt(R()), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r, s = o * R(.55, 1.25);
      c.beginPath(); c.moveTo(x - s, y + s * .32); c.quadraticCurveTo(x - s * .4, y - s * .9, x + s * .55, y - s * .5);
      c.lineTo(x + s, y + s * .12); c.quadraticCurveTo(x + s * .2, y + s * .62, x - s, y + s * .32); c.fill();
    }
  }

  /* ── 建物 ── */
  // 屋根の色：[平, 光の当たる縁, 影]
  var KAWARA = [['#6f7f8c', '#a9b5ba', '#495966'], ['#66757f', '#9ba8ad', '#435460'], ['#7f8c93', '#b9c1c1', '#5a6a74'], ['#827c76', '#b3ada1', '#5a5652'], ['#5d6c78', '#93a2aa', '#3d4d5a']];
  // 壁の色：[正面, 右の妻（明るい）, 影]
  var KABE = [['#d6d3c9', '#eceae1', '#a0a29c'], ['#c7c3b6', '#deddd2', '#928f86'], ['#77736d', '#96928a', '#504e4c'], ['#aeb6b6', '#cbd0cd', '#7e888b'], ['#dcdad2', '#f1efe7', '#a7aaa5']];
  function yane(c, P, k, suji, shimo) { // 屋根の面：地・瓦の筋・右の光・軒と棟の線
    var A = P[0], B = P[1], C = P[2], E = P[3]; men(c, P, k[0]);
    c.save(); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); c.lineTo(E[0], E[1]); c.clip();
    for (var q = A[0] - 2; q < Math.max(B[0], C[0]) + 2; q += suji) sen(c, [[q, A[1]], [q + E[0] - A[0], E[1]]], suji * .24, shimo ? 'rgba(98,114,124,.4)' : 'rgba(40,54,66,.34)');
    men(c, [[kara(A[0], B[0], .56), A[1]], B, C, [kara(E[0], C[0], .7), E[1]]], shimo ? 'rgba(255,253,244,.34)' : 'rgba(226,230,224,.2)');
    c.restore(); sen(c, [A, B], .16, k[2]);
  }
  function ie(c, R, S) { // 切妻の家。正面の屋根と、右の妻が見える
    var ni = R() < .46, w = R(9, 14), h = ni ? R(5, 5.7) : R(2.8, 3.3), y = w * R(.19, .23), t = R(2, 3.6), k = erabu(R, KAWARA), b = erabu(R, KABE), x = -w / 2 - t / 2, n = .7, shimo = R() < S.shimo, i, p, f;
    if (shimo) k = ['#c3cac9', '#e4e6e0', '#8d9ba2'];
    men(c, [[x + w, 0], [x + w + t, 0], [x + w + t, -h], [x + w + t / 2, -h - y * .94], [x + w, -h]], b[1]);
    shiku(c, x, -h, w, h, b[0]); men(c, [[x, -h], [x + w, -h], [x + w, -h + .8], [x, -h + 1.05]], b[2]);
    if (R() < .5) shiku(c, x, -h * .42, w, h * .42, 'rgba(92,80,66,.34)');                                   // 腰の板張り
    var dan = ni ? 2 : 1, hh = h / dan;
    for (f = 0; f < dan; f++) for (p = x + R(.6, 1.4); p < x + w - 1.8;) { var mw = R(1.2, 2.6); if (R() < .78) { shiku(c, p, -hh * f - hh * .74, mw, hh * .44, '#40515e'); if (R() < .45) shiku(c, p + mw * .5, -hh * f - hh * .74, mw * .5, hh * .44, '#cfcdc0'); } p += mw + R(.6, 1.8); }
    if (ni && R() < .85) { var g = hh + .1, w2 = w * R(.7, 1); yane(c, [[x - .6, -g], [x + w2 + .5, -g], [x + w2 + .1, -g - 1.15], [x, -g - 1.15]], k, .5, shimo); }
    yane(c, [[x - n, -h + .2], [x + w + n * .5, -h + .2], [x + w + t / 2 + n * .5, -h - y], [x + t / 2 - n, -h - y]], k, .5, shimo);
    sen(c, [[x + w + n * .4, -h + .2], [x + w + t / 2 + n * .4, -h - y], [x + w + t + n * .3, -h + .3]], .22, k[2]);
    shiku(c, x + t / 2 - n, -h - y - .3, w + n * 2, .46, k[2]); shiku(c, x + t / 2 - n, -h - y - .34, w + n * 2, .14, k[1]);
    if (R() < .3) { var an = x + t / 2 + w * R(.2, .8); sen(c, [[an, -h - y], [an, -h - y - 1.8]], .08, '#4d5b65'); for (i = 0; i < 4; i++) sen(c, [[an - .55 + i * .07, -h - y - 1.7 + i * .18], [an + .55 - i * .07, -h - y - 1.7 + i * .18]], .06, '#4d5b65'); }
  }

  /* ── 木 ── */
  function hayashi(c, R, S) { // 屋敷林。丸い木が重なる
    var K = S.ki, w = R(12, 24), n = R(4, 8) | 0, X = [], i; for (i = 0; i < n; i++) X.push([kara(-w / 2, w / 2, (i + .5) / n) + R(-1, 1), R(6, 12.5), R(2.6, 4.4)]);
    X.forEach(function (t) { sen(c, [[t[0], 0], [t[0] + R(-.3, .3), -t[1] * .6]], .45, K[0]); hazome(c, R, t[0], -t[1] * .56, t[2], t[1] * .45, 78, K[0], .9); }); hazome(c, R, 0, -1.7, w / 2, 1.7, 90, K[0], .9);
    X.forEach(function (t) { hazome(c, R, t[0] + .5, -t[1] * .66, t[2] * .78, t[1] * .3, 40, K[1], .58); hazome(c, R, t[0] + t[2] * .36, -t[1] * .8, t[2] * .5, t[1] * .17, 18, K[2], .4); }); shiku(c, -w / 2 - 1, -.3, w + 2, .3, K[0]);
  }
  function kareki(c, R, S, h) { // 葉の落ちた木
    h = h || R(7, 11); (function eda(x, y, a, l, w, n) {
      var X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; sen(c, [[x, y], [kara(x, X, .5) + R(-.1, .1) * l, kara(y, Y, .5)], [X, Y]], w, n > 3 ? '#4a565f' : '#626e76'); if (n <= 0) return;
      var m = n > 4 ? 2 : R(2, 3.6) | 0; for (var i = 0; i < m; i++) eda(X, Y, a + R(-.62, .62) + (i - .5) * .3, l * R(.62, .84), w * .64, n - 1);
    })(0, 0, -1.5708 + R(-.06, .06), h * .27, h * .034, 6);
  }

  function kage(c) { // 物の影。左へ長くのびる
    var g = c.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, 'rgba(38,56,70,0)'); g.addColorStop(.55, 'rgba(38,56,70,.3)'); g.addColorStop(1, 'rgba(38,56,70,.5)'); men(c, [[-10, -.3], [-3, -.9], [10, -1], [10, .3], [-3, .25]], g);
  }

  /* ── 手前 ── 近くを過ぎる物は、細かい所まで */
  function denchu(c, R, S, trans) {
    var h = 15, y, k; men(c, [[-.19, 0], [.19, 0], [.12, -h], [-.12, -h]], '#626f77'); men(c, [[.03, 0], [.19, 0], [.12, -h], [.02, -h]], '#98a1a2'); men(c, [[.13, 0], [.19, 0], [.12, -h], [.08, -h]], '#c4c8c1'); men(c, [[-.19, 0], [-.1, 0], [-.06, -h], [-.12, -h]], '#43515b');
    for (y = 2; y < 9.6; y += .45) { var s = (y / .45 | 0) % 2 ? 1 : -1; shiku(c, s > 0 ? .14 : -.36, -y, .22, .05, '#43515b'); }
    [[14.55, 1.05], [13.75, .95], [12.2, .8]].forEach(function (q, j) {
      shiku(c, -q[1], -q[0], q[1] * 2, .11, '#4b5963'); shiku(c, -q[1], -q[0], q[1] * 2, .035, '#a1a9a8'); sen(c, [[-q[1] * .62, -q[0] + .06], [0, -q[0] + .62]], .05, '#4b5963');
      (j < 2 ? [-.92, -.05, .82] : [-.7, .62]).forEach(function (x) { x *= q[1] / .95; shiku(c, x, -q[0] - .24, .13, .24, '#d9d7cd'); shiku(c, x - .03, -q[0] - .2, .19, .05, '#7f8a8d'); shiku(c, x - .03, -q[0] - .1, .19, .05, '#7f8a8d'); shiku(c, x, -q[0] - .24, .04, .24, '#7f8a8d'); });
    });
    if (trans) { // 柱上の変圧器
      shiku(c, -.86, -11.5, .64, 1.02, '#727e84'); shiku(c, -.5, -11.5, .28, 1.02, '#a5acab'); shiku(c, -.86, -11.5, .12, 1.02, '#4e5c65'); shiku(c, -.92, -11.6, .76, .12, '#b2b8b5'); for (k = 0; k < 4; k++) shiku(c, -.82 + k * .15, -10.45, .06, .2, '#4e5c65');
      [-.78, -.4].forEach(function (x) { shiku(c, x, -11.86, .1, .27, '#d9d7cd'); }); sen(c, [[-.73, -11.86], [-.9, -12.5], [-.6, -13.6]], .035, '#33414c'); shiku(c, -.24, -11.2, .14, .08, '#4b5963'); shiku(c, -.24, -10.8, .14, .08, '#4b5963');
    }
    shiku(c, .1, -10.6, .3, .42, '#828d91'); shiku(c, .1, -10.6, .1, .42, '#53616a'); sen(c, [[.02, -10.2], [.05, -2.4]], .045, '#43515b'); shiku(c, -.22, -h - .06, .36, .1, '#4e5c65');
  }
  function kusa(c, R, S) { // 枯れた薄。穂が光る
    var I = S.yuki ? ['#b9c3c5', '#e6e8e3', '#93a1a7'] : S.haru ? ['#728a67', '#a0b286', '#536f58'] : ['#948b70', '#cdc3a4', '#67695b'];
    for (var i = 0; i < 170; i++) { var x = R(-3.6, 3.6), h = R(.6, 2.1) * (1 - Math.abs(x) / 5), m = R(-.5, 1); c.strokeStyle = I[i % 3]; c.lineWidth = R(.02, .05); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + m * .1, -h * .7, x + m, -h * R(.8, 1)); c.stroke(); if (i % 5 === 0 && h > 1.1) { c.lineWidth = .1; c.strokeStyle = I[1]; c.beginPath(); c.moveTo(x + m * .72, -h * .9); c.quadraticCurveTo(x + m * .9, -h * 1.02, x + m * 1.3, -h * .98); c.stroke(); } }
  }
  function saku(c) { for (var i = 0; i < 6; i++) { var x = i * 2 - 5; shiku(c, x, -1.15, .12, 1.15, '#7e8b8f'); shiku(c, x + .06, -1.15, .06, 1.15, '#bdc3bf'); } shiku(c, -6.03, -1.1, 12.06, .3, '#d3d5cd'); shiku(c, -6.03, -.95, 12.06, .07, '#8a9699'); shiku(c, -6.03, -.8, 12.06, .06, '#6f7d82'); }

  // 名前：[筆, 種類の数, 左右の広がり m, 上の高さ m, 1m が何画素か]
  var BUHIN = {
    ie: [ie, 10, 10.4, 10.4, 11], hayashi: [hayashi, 7, 14.5, 14, 10], kareki: [kareki, 4, 7, 12, 13], kage: [kage, 1, 10.2, 1.2, 12],
    denchu: [denchu, 1, 1.4, 15.4, 48], denchu2: [function (c, R, S) { denchu(c, R, S, 1); }, 1, 1.4, 15.4, 48], kusa: [kusa, 5, 4.8, 2.4, 46], saku: [saku, 1, 6.2, 1.3, 36]
  };

  /* 部品を1枚に並べて焼く。高い物から、棚に詰める。S は季節などの条件 */
  function yaku(na, S, W) {
    var L = [], can = document.createElement('canvas'), H = 0, x = 0, y = 0, gyou = 0, yohaku = 8, o = {}, h2 = 64, c, i;
    na.forEach(function (n) { var b = BUHIN[n]; for (var i = 0; i < b[1]; i++) L.push({ n: n, i: i, w: Math.ceil(b[2] * 2 * b[4]) + yohaku * 2, h: Math.ceil((b[3] + .6) * b[4]) + yohaku * 2, s: b[4], b: b }); });
    L.sort(function (a, b) { return b.h - a.h; });
    L.forEach(function (p) { if (x + p.w > W) { x = 0; y += gyou; gyou = 0; } p.x = x; p.y = y; x += p.w; gyou = Math.max(gyou, p.h); H = y + gyou; });
    while (h2 < H + 24) h2 *= 2; can.width = W; can.height = h2; c = can.getContext('2d');
    L.forEach(function (p) {
      c.save(); c.beginPath(); c.rect(p.x + 2, p.y + 2, p.w - 4, p.h - 4); c.clip(); c.translate(p.x + p.w / 2, p.y + p.h - yohaku - .6 * p.s); c.scale(p.s, p.s);
      p.b[0](c, tane(p.i * 977 + p.n.length * 131 + p.n.charCodeAt(0) + S.tane * 13), S); c.restore();
      (o[p.n] = o[p.n] || [])[p.i] = { u0: (p.x + 2) / W, u1: (p.x + p.w - 2) / W, v0: (p.y + 2) / h2, v1: (p.y + p.h - 2) / h2, l: (p.w / 2 - 2) / p.s, ue: (p.h - yohaku - 2) / p.s - .6, sh: (yohaku - 2) / p.s + .6 };
    });
    // 線を引くための帯。まん中が濃く、上下に消える
    for (i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,255,255,' + Math.exp(-Math.pow((i - 7.5) / 2.6, 2)).toFixed(3) + ')'; c.fillRect(0, h2 - 20 + i, 24, 1); }
    o.sen = { u0: 4 / W, u1: 20 / W, v0: (h2 - 20) / h2, v1: (h2 - 4) / h2 };
    return { can: can, o: o };
  }

  window.MONO = { tane: tane, hash: hash, kara: kara, yaku: yaku, aru: function (n) { return !!BUHIN[n]; }, tasu: function (B) { for (var n in B) BUHIN[n] = B[n]; },
    fude: { men: men, shiku: shiku, sen: sen, hazome: hazome, yane: yane, erabu: erabu, kareki: kareki, KAWARA: KAWARA } };
})();
