/* 町に立つ物（mono.js の続き）：蔵・町工場・煙突・ビル・瓦屋根・寺の屋根・鉄塔 */
(function () {
  'use strict';
  var M = window.MONO, F = M.fude, kara = M.kara, men = F.men, shiku = F.shiku, sen = F.sen, yane = F.yane, erabu = F.erabu, KAWARA = F.KAWARA;

  function kura(c, R) { // 白壁の蔵
    var w = 9, h = 5.2, y = 2.3, t = 3.2, x = -w / 2 - t / 2, i, k = KAWARA[4];
    men(c, [[x + w, 0], [x + w + t, 0], [x + w + t, -h], [x + w + t / 2, -h - y], [x + w, -h]], '#f4f1e8'); shiku(c, x, -h, w, h, '#e3e1d9');
    shiku(c, x, -1.8, w, 1.8, '#5f6d78'); shiku(c, x + w, -1.8, t, 1.8, '#7b8890'); for (i = 0; i < 13; i++) sen(c, [[x + i * .7, 0], [x + i * .7, -1.8]], .07, 'rgba(226,226,218,.6)');
    shiku(c, x, -h, w, .85, '#a3a5a0'); shiku(c, x + 3.6, -4, 1.7, 1.2, '#3a4a57'); shiku(c, x + 3.3, -4.2, .45, 1.5, '#f6f3ea'); shiku(c, x + 5.1, -4.2, .45, 1.5, '#f6f3ea');
    yane(c, [[x - .8, -h + .25], [x + w + .5, -h + .25], [x + w + t / 2 + .5, -h - y], [x + t / 2 - .8, -h - y]], k, .5); shiku(c, x + t / 2 - .8, -h - y - .35, w + 1.3, .5, k[2]); shiku(c, x + t / 2 - .8, -h - y - .4, w + 1.3, .14, '#c1c8c8');
  }
  function kouba(c, R) { // 町工場。のこぎり屋根
    var n = R(3, 5.9) | 0, w = 7.5, h = R(5.4, 6.8), x = -n * w / 2, a = R() < .5 ? ['#aab4b6', '#ccd1ce', '#74828a'] : ['#9aa5a6', '#bcc4c1', '#69777f'], i, j;
    shiku(c, x, -h, n * w, h, a[0]); for (i = 0; i < n * w / .8; i++) shiku(c, x + i * .8, -h, .16, h, 'rgba(56,70,80,.15)');
    for (j = 0; j < n; j++) {
      var q = x + j * w; men(c, [[q, -h], [q + w * .84, -h - 3], [q + w * .84, -h]], a[2]); men(c, [[q + w * .84, -h - 3], [q + w, -h - 3], [q + w, -h], [q + w * .84, -h]], '#e3e5df'); men(c, [[q, -h], [q + w * .84, -h - 3], [q + w * .93, -h - 3.1], [q + .7, -h - .02]], a[1]);
      shiku(c, q + 1.6, -h * .64, 4.2, 1.7, '#4c5d69'); sen(c, [[q + 3, -h * .64], [q + 3, -h * .64 + 1.7]], .14, a[1]); sen(c, [[q + 4.4, -h * .64], [q + 4.4, -h * .64 + 1.7]], .14, a[1]);
    }
    shiku(c, x, -h, n * w, .6, 'rgba(50,64,74,.42)'); shiku(c, x, -.6, n * w, .6, a[2]);
  }
  function entotsu(c) { // 煙突。先から、うすい煙が右へ流れる
    var h = 32, i; men(c, [[-1.35, 0], [1.35, 0], [.85, -h], [-.85, -h]], '#a3aaaa'); men(c, [[.3, 0], [1.35, 0], [.85, -h], [.2, -h]], '#d0d2cb'); men(c, [[-1.35, 0], [-.7, 0], [-.45, -h], [-.85, -h]], '#748188');
    for (i = 1; i < 6; i++) shiku(c, -1.2, -h * i / 6, 2.4, .3, 'rgba(66,78,86,.5)'); shiku(c, -1.05, -h - .1, 2.1, .7, '#748188');
  }
  function biru(c, R) { // 低いビル
    var n = R(3, 8) | 0, w = R(13, 26), h = n * 3.4 + 1, t = R(3, 6), a = erabu(R, [['#b9c0c0', '#dcded8', '#7f8c93'], ['#a9b2b4', '#cdd2ce', '#728089'], ['#cbc9c0', '#e8e6dd', '#94958f'], ['#93a0a6', '#b7c0c2', '#64737d']]), i, x;
    shiku(c, -w / 2 - t / 2, -h, w, h, a[0]); shiku(c, w / 2 - t / 2, -h, t, h, a[1]);
    for (i = 0; i < n; i++) { shiku(c, -w / 2 - t / 2 + .8, -h + 1.5 + i * 3.4, w - 1.6, 1.6, '#61737f'); for (x = -w / 2 - t / 2 + .8; x < w / 2 - t / 2 - 1; x += 2.3) shiku(c, x, -h + 1.5 + i * 3.4, .34, 1.6, a[0]); if (R() < .4) shiku(c, R(-w / 2, w / 2 - t - 3), -h + 1.5 + i * 3.4, 2, 1.6, '#dedbcf'); }
    shiku(c, -w / 2 - t / 2, -h, w + t, .4, a[1]); if (R() < .6) { shiku(c, -w * .2, -h - 2.4, 4, 2.4, a[2]); shiku(c, -w * .2 + 2.6, -h - 2.4, 1.4, 2.4, a[1]); }
  }
  // 町の瓦屋根。手前へ傾いた大きな面と、棟。下に壁と格子
  function machi(c, R) {
    var w = R(7, 12.5), y = R(2.8, 4), h = R(4.4, 5.8), k = erabu(R, [['#5e6d79', '#92a0a8', '#3d4c58'], ['#6b7a85', '#a0acb1', '#485763'], ['#54636f', '#84939c', '#36444f'], ['#76828a', '#abb4b6', '#525f69']]), x = -w / 2, q, j;
    shiku(c, x + .3, -h, w - .6, h, R() < .5 ? '#bfbaab' : '#857f76'); shiku(c, x + .3, -h, w - .6, 1.1, 'rgba(44,48,52,.55)');
    for (q = x + .7; q < x + w - 1.4; q += R(1.6, 2.6)) { shiku(c, q, -h + 1.3, 1.3, 1.1, '#414e59'); for (j = 0; j < 5; j++) shiku(c, q + j * .27, -h + 1.3, .09, 1.1, '#9d9484'); }
    men(c, [[x - .5, -h + .1], [x + w + .5, -h + .1], [x + w + .3, -h - y], [x - .3, -h - y]], k[0]);
    for (q = x - .4; q < x + w + .5; q += .34) sen(c, [[q, -h + .1], [q * .98, -h - y]], .11, 'rgba(28,40,52,.36)');
    for (j = 1; j < 8; j++) sen(c, [[x - .5, -h + .1 - y * j / 8], [x + w + .5, -h + .1 - y * j / 8]], .055, 'rgba(226,230,224,.24)');
    men(c, [[x + w * .5, -h + .1], [x + w + .5, -h + .1], [x + w + .3, -h - y], [x + w * .7, -h - y]], 'rgba(222,227,222,.17)');
    shiku(c, x - .5, -h - .04, w + 1, .2, k[2]); shiku(c, x - .45, -h - y - .34, w + .9, .48, k[2]); shiku(c, x - .45, -h - y - .4, w + .9, .15, k[1]); shiku(c, x - .6, -h - y - .55, .45, .8, k[2]); shiku(c, x + w + .15, -h - y - .55, .45, .8, k[1]);
  }
  function tera(c) { // 寺の大きな屋根
    var k = ['#54636f', '#8795a0', '#374551'], i; shiku(c, -11, -6, 22, 6, '#857f76'); shiku(c, -11, -6, 22, 1.6, '#43484c'); c.fillStyle = k[0]; c.beginPath(); c.moveTo(-15.5, -5.4); c.quadraticCurveTo(-10, -7.6, -7.4, -14.6); c.lineTo(7.4, -14.6); c.quadraticCurveTo(10, -7.6, 15.5, -5.4); c.lineTo(15, -5); c.lineTo(-15, -5); c.fill();
    for (i = -14; i <= 14; i++) sen(c, [[i * 1.05, -5.2], [i * .52, -14.6]], .13, 'rgba(28,40,52,.4)'); c.fillStyle = 'rgba(224,229,224,.16)'; c.beginPath(); c.moveTo(3, -5.4); c.lineTo(4, -14.6); c.lineTo(7.4, -14.6); c.quadraticCurveTo(10, -7.6, 15.5, -5.4); c.fill();
    shiku(c, -8, -15.3, 16, .9, k[2]); shiku(c, -8, -15.4, 16, .26, k[1]); shiku(c, -8.6, -16.1, .9, 1.7, k[2]); shiku(c, 7.7, -16.1, .9, 1.7, k[1]);
  }
  function tettou(c) { // 送電の鉄塔
    var h = 46, i, a, b; function w(y) { return y < 26 ? kara(4.4, 1.5, y / 26) : kara(1.5, .7, (y - 26) / 20); }
    for (i = 0; i < 16; i++) { a = h * Math.pow(i / 16, .86); b = h * Math.pow((i + 1) / 16, .86); sen(c, [[-w(a), -a], [w(b), -b]], .17, '#65757f'); sen(c, [[w(a), -a], [-w(b), -b]], .17, '#65757f'); sen(c, [[-w(b), -b], [w(b), -b]], .13, '#65757f'); }
    sen(c, [[-4.4, 0], [-1.5, -26], [-.7, -h]], .32, '#566773'); sen(c, [[4.4, 0], [1.5, -26], [.7, -h]], .32, '#8b999f'); sen(c, [[0, -h], [0, -h - 2.4]], .2, '#566773');
    [28, 34.5, 41].forEach(function (y, j) { var l = 6.4 - j * .7; men(c, [[-l, -y], [-w(y), -y - 1.5], [w(y), -y - 1.5], [l, -y], [w(y), -y - .4], [-w(y), -y - .4]], '#65757f'); sen(c, [[-l + .2, -y], [-l + .2, -y + 1.5]], .17, '#93a1a6'); sen(c, [[l - .2, -y], [l - .2, -y + 1.5]], .17, '#93a1a6'); });
  }

  M.tasu({
    kura: [kura, 2, 7.8, 8.4, 11], kouba: [kouba, 3, 20.5, 11, 7], entotsu: [entotsu, 1, 2, 34, 8], biru: [biru, 7, 18, 33, 6],
    machi: [machi, 9, 7.4, 11, 20], tera: [tera, 1, 16.5, 17, 11], tettou: [tettou, 1, 7.4, 50, 7]
  });
})();
