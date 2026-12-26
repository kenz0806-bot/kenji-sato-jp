/* 田と水辺に立つ物（mono.js の続き）：杉・竹・一本の木・温室・稲架・杭・垣・水門・橋・堤・葦 */
(function () {
  'use strict';
  var M = window.MONO, F = M.fude, kara = M.kara, men = F.men, shiku = F.shiku, sen = F.sen, hazome = F.hazome, erabu = F.erabu;

  function sugi(c, R, S) { // 遠目の杉。上ほど細い、葉のかたまりを重ねる
    var K = S.ki, n = R(5, 9) | 0, i, j; for (i = 0; i < n; i++) {
      var x = (i - (n - 1) / 2) * 2.5 + R(-.7, .7), h = R(9, 16.5), w = R(1.35, 2), t, y, ww; sen(c, [[x, 0], [x, -h * .8]], .4, K[0]);
      for (j = 0; j < 30; j++) { t = j / 29; y = -h * (.985 - t * .87); ww = w * (t < .72 ? Math.pow(t / .72, .72) : 1 - (t - .72) * .8) + .1; hazome(c, R, x + R(-.1, .1), y, ww, h * .03, 8, K[0], .3 + ww * .16); if (j > 3) hazome(c, R, x + ww * .36, y - .12, ww * .48, h * .024, 3, K[1], .2 + ww * .1); if (j > 5 && j % 3 === 1) hazome(c, R, x + ww * .62, y - .2, ww * .22, h * .016, 2, K[2], .24); }
    }
  }
  function oosugi(c, R, S) { // 手前の大杉。太い幹が窓の上まで立ち、枝は重く垂れる
    var K = S.ki, h = 28, w = R(.46, .66), kt = R(-.9, .9), i, j, y;
    function xc(y) { return kt * Math.pow(-y / h, 1.6) + Math.sin(y * .31 + kt * 4) * .07; }
    function hw(y) { return w * (1 + y / h * .5) + .5 * Math.exp(y / .8); }
    function obi(a, b, iro, yure) { var P = [], q = []; for (y = .5; y > -h; y -= .8) { P.push([xc(y) + hw(y) * (a + Math.sin(y * 2.3 + a * 9) * yure), y]); q.unshift([xc(y) + hw(y) * (b + Math.sin(y * 1.7 + b * 7) * yure), y]); } men(c, P.concat(q), iro); }
    obi(-1, 1, '#46515a', 0); obi(-1, -.52, '#2e3a45', .1); obi(.42, 1, '#6d7675', .09); obi(.74, 1, '#99a09a', .07);
    for (i = 0; i < 64; i++) { var a = R(-.92, .92), y0 = R(-h, 0), l = R(1.2, 4.6), P = []; for (y = y0; y > y0 - l; y -= .4) P.push([xc(y) + hw(y) * (a + Math.sin(y * 1.3 + i) * .05), y]); if (P.length > 1) sen(c, P, R(.02, .06), a > .3 ? (i % 2 ? '#59646a' : '#aab0a8') : (i % 3 ? '#2b3741' : '#64707a')); }
    for (i = 0; i < 5; i++) { y = R(-10.5, -6); var m = R() < .5 ? -1 : 1; sen(c, [[xc(y), y], [xc(y) + m * R(.9, 1.5), y - R(-.1, .3)]], .09, '#3b4751'); }                        // 枯れ枝
    for (j = 0; j < 26; j++) { // 枝葉。下の枝ほど長く、先が下がる
      var t = j / 25, yy = -10.4 - t * 17, mg = j % 2 ? 1 : -1, L = kara(4.5, 2.6, t) * R(.42, 1.1), x0 = xc(yy), sg = L * R(.24, .42); if (R() < .12) continue; sen(c, [[x0, yy], [x0 + mg * L * .5, yy + sg * .3], [x0 + mg * L, yy + sg]], .12, K[0]);
      for (i = 0; i < 5; i++) { var u = .2 + i * .2, bx = x0 + mg * L * u, by = yy + sg * u * u + .1, r = kara(.7, 1.1, Math.sin(u * 3)); hazome(c, R, bx, by, r, .42, 20, K[0], .33); for (var k = 0; k < 4; k++) { var hx = bx + R(-r, r), hl = R(.2, .62); men(c, [[hx - .2, by + .1], [hx + .2, by + .1], [hx + .1 * mg, by + .1 + hl]], K[0]); }
        hazome(c, R, bx + .18, by - .26, r * .74, .3, 9, K[1], .25); if ((i + j) % 2) hazome(c, R, bx + .3, by - .42, r * .5, .16, 4, K[2], .17); }
    }
  }
  function take(c, R) { for (var i = 0; i < 46; i++) { var x = R(-8, 8), h = R(8, 13), m = R(-2, 2.6); c.strokeStyle = R() < .5 ? '#5a6d64' : '#74857a'; c.lineWidth = .16; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -h * .7, x + m, -h); c.stroke(); hazome(c, R, x + m * .8, -h * .86, 1.5, h * .2, 9, erabu(R, ['#465c58', '#5f756a', '#849788']), .5); } hazome(c, R, 0, -1, 8, 1.1, 60, '#465c58', .7); }
  function hausu(c) { for (var i = 4; i >= 0; i--) { var x = i * 4.6 - 11.5; c.fillStyle = i % 2 ? '#d9dfdd' : '#e6e9e4'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -1.5); c.quadraticCurveTo(x + .3, -3.3, x + 2.3, -3.4); c.quadraticCurveTo(x + 4.3, -3.3, x + 4.6, -1.5); c.lineTo(x + 4.6, 0); c.fill(); c.fillStyle = 'rgba(98,118,128,.4)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -1.5); c.quadraticCurveTo(x + .3, -3.3, x + 2.3, -3.4); c.quadraticCurveTo(x + 1, -2.7, x + 1, 0); c.fill(); sen(c, [[x + 2.3, 0], [x + 2.3, -3.4]], .1, '#83929a'); sen(c, [[x, -1.5], [x + 4.6, -1.5]], .09, '#83929a'); shiku(c, x + 1.7, -2, 1.3, 2, 'rgba(82,102,112,.5)'); } }
  function haza(c, R) { sen(c, [[-7, 0], [-6.6, -1.7]], .12, '#5f5b51'); sen(c, [[7, 0], [6.6, -1.7]], .12, '#5f5b51'); for (var x = -6.8; x < 6.8; x += .34) { var h = R(1, 1.25); men(c, [[x, -1.65], [x + .3, -1.65], [x + .42, -1.65 + h], [x - .1, -1.65 + h * .95]], R() < .5 ? '#b3a374' : '#c9b98a'); men(c, [[x, -1.65], [x + .1, -1.65], [x + .02, -1.65 + h], [x - .1, -1.65 + h]], '#857a54'); } shiku(c, -7, -1.75, 14, .16, '#dfd1a6'); }
  function kui(c, R) { for (var i = 0; i < 9; i++) { var x = (i - 4) * 1.7 + R(-.15, .15), h = R(1.5, 2.1); men(c, [[x - .1, 0], [x + .1, 0], [x + .08, -h], [x - .08, -h]], '#525f66'); shiku(c, x + .02, -h, .07, h, '#9ea6a5'); } sen(c, [[-7, -1.1], [7, -1.05]], .07, '#74828a'); }
  function kaki(c, R) { for (var x = -8; x < 8; x += .16) { var h = R(1.5, 2); sen(c, [[x, 0], [x + R(-.08, .08), -h]], .1, R() < .5 ? '#9f926f' : '#beb189'); } sen(c, [[-8, -.6], [8, -.6]], .1, '#6d6650'); sen(c, [[-8, -1.3], [8, -1.3]], .1, '#6d6650'); }
  function suimon(c) { [-9, -3, 3, 9].forEach(function (x) { shiku(c, x - .9, -11, 1.8, 11, '#b7bdb9'); shiku(c, x + .2, -11, .7, 11, '#d8d9d1'); shiku(c, x - .9, -11, .4, 11, '#829096'); }); shiku(c, -11, -14.6, 22, 3.8, '#c9cdc7'); shiku(c, -11.6, -15.3, 23.2, .9, '#75848c'); shiku(c, -11, -11.2, 22, .5, '#829096'); for (var i = 0; i < 6; i++) shiku(c, -9.6 + i * 3.4, -13.7, 1.9, 1.5, '#4c5e6a'); [-6, 0, 6].forEach(function (x) { shiku(c, x - 2.1, -8.4, 4.2, 4.6, '#738994'); for (var i = 0; i < 4; i++) shiku(c, x - 2.1, -8.4 + i * 1.2, 4.2, .16, '#546a76'); }); }
  function hashi(c) { for (var i = 0; i < 4; i++) { var x = -30 + i * 20 + 10; shiku(c, x - 1, -6.5, 2, 6.5, '#a1abac'); shiku(c, x + .2, -6.5, .8, 6.5, '#c8ccc7'); } shiku(c, -40, -8, 80, 1.7, '#919ea3'); shiku(c, -40, -8.2, 80, .5, '#d4d7d0'); shiku(c, -40, -6.5, 80, .3, '#647580'); for (var y = -40; y < 40; y += 2) shiku(c, y, -9.1, .12, 1, '#82909a'); shiku(c, -40, -9.15, 80, .14, '#82909a'); }
  function teibou(c, R, S) { men(c, [[-32, 0], [32, 0], [32, -4.6], [-32, -4.6]], S.yuki ? '#dce2e0' : S.haru ? '#93a786' : '#a5a88e'); men(c, [[-32, -4.6], [32, -4.6], [32, -4.05], [-32, -4.15]], S.yuki ? '#f1f2ee' : '#c9cab4'); for (var i = 0; i < 160; i++) { var x = R(-32, 30), y = R(-4, 0), l = R(.8, 2.8); sen(c, [[x, y], [x + l, y + R(-.05, .05)]], R(.08, .2), R() < .55 ? 'rgba(92,108,92,.5)' : 'rgba(216,214,190,.5)'); } men(c, [[-32, 0], [32, 0], [32, -.5], [-32, -.6]], S.yuki ? '#a3b2b9' : '#737f6c'); }
  function ashi(c, R) { for (var i = 0; i < 96; i++) { var x = R(-3.4, 3.4), h = R(1.8, 3.7), m = R(-.4, 1.1); c.strokeStyle = erabu(R, ['#827e64', '#ada37f', '#5e6353']); c.lineWidth = R(.03, .06); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -h * .7, x + m, -h); c.stroke(); if (i % 2) { c.fillStyle = i % 4 === 1 ? '#9b8c6c' : '#c4b691'; c.beginPath(); c.ellipse(x + m * 1.02, -h - .18, .07, .34, .5, 0, 7); c.fill(); } else { c.lineWidth = .05; c.beginPath(); c.moveTo(x, -h * .55); c.quadraticCurveTo(x + .5, -h * .8, x + 1.1, -h * .62); c.stroke(); } } }

  M.tasu({
    sugi: [sugi, 4, 12.5, 18.5, 14], oosugi: [oosugi, 3, 5.7, 26.5, 30], take: [take, 2, 11, 14.5, 12], ippongi: [function (c, R, S) { F.kareki(c, R, S, 15); }, 1, 11, 17, 26], hausu: [hausu, 1, 12.5, 4, 14], haza: [haza, 2, 7.6, 2.3, 24],
    kui: [kui, 2, 8, 2.6, 20], kaki: [kaki, 2, 8.4, 2.4, 20], suimon: [suimon, 1, 12.5, 16, 12], hashi: [hashi, 1, 41, 10, 7], teibou: [teibou, 2, 32, 5, 11], ashi: [ashi, 3, 4.8, 4.2, 42]
  });
})();
