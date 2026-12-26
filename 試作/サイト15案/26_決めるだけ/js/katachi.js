/* 36ページの「押す物」の形。window.KATACHI
   長さは 1440 幅のときの px。x は画面の左から、y は頭の上から。
   KATACHI.pages[名前] = {
     b   台の形 [k, x, y, w, h, r, kai]     k は 'h' 四角・'m' 丸
     n   動く物の数      ugoki  動き方 sizumu 沈む／mawaru 回る／suberu 滑る／katamuku 傾く／hitotsu 1つだけ沈む
     e   function(s) { return [物, …] }     s[i] は沈み（0 出きった・.5 半分・1 底）。押せる物には i（番号）と c（灯る色）を付ける
     ki  function(s) { return [[i, 'svg の path', 'nuri' か 'sen'], …] }   刻印。i 番の物といっしょに上下する（-1 は面）
     bun [x, 幅]   題と文を置く柱       ta  頭の高さ       sp [x, y]  スマホの窓のまん中に来る所
   }
   台の広さは、文字数から HIROSA(字数) で決める。灯る面の合計は、どのページも 45,056 平方px */
(function (moto) {
  'use strict';
  var T = 27, MZ = 2.2, HI = '#DAF154', A = 45056, R1 = 239.5;                 // R1＝灯る面が1つの丸のときの直径
  function mono(k, x, y, w, h, r, z, o) { var m = { k: k, x: x, y: y, w: w, h: h, r: r, z: z }, i; for (i in o) m[i] = o[i]; return m; }
  // 溝で囲んだ、面と同じ高さの物
  function dai(k, x, y, w, h, r, kai) { return [mono(k, x, y, w + MZ, (h || w) + MZ, (r || 0) + 1, -6, { horu: 1, kai: kai || 0 }), mono(k, x, y, w - MZ, (h || w) - MZ, r || 0, 0, { men: .9, kai: kai || 0 })]; }
  // 灯る、押す物（まわりの溝つき）
  function osu(i, k, x, y, w, h, r, s, o) { var a = mono(k, x, y, w + MZ, (h || w) + MZ, (r || 0) + 1, -6, { horu: 1, kai: o && o.kai || 0 }), b = mono(k, x, y, w - MZ, (h || w) - MZ, r || 0, T * (1 - s), { i: i, c: HI, sk: T / 2, men: 2.6, ku: .1 }), n; for (n in o) b[n] = o[n]; return [a, b]; }
  // 面と同じ色の、動く物
  function muji(i, k, x, y, w, h, r, s, o) { var L = osu(i, k, x, y, w, h, r, s, o); delete L[1].c; L[1].sk = 999; return L; }
  function heko(k, x, y, w, h, r, z, o) { return mono(k, x, y, w, h || w, r || 0, z || -9, Object.assign({ horu: 2 }, o)); }
  function sen(x, y, w, h, kai) { return mono('h', x, y, w, h, Math.min(w, h) / 2, -6, { horu: 1, kai: kai || 0 }); }
  function wa(x, y, w, uchi, z, o) { return [mono('m', x, y, w + MZ, w, 0, -6, { horu: 1 }), mono('w', x, y, w - MZ, w, 0, z, Object.assign({ uchi: uchi, men: 2.6, ku: 0 }, o))]; }
  function kumi() { var o = []; for (var i = 0; i < arguments.length; i++) o = o.concat(arguments[i]); return o; }
  function maru(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }
  function haba(n, hi) { return Math.sqrt(n * 169 * hi); }
  var P = {}, K = moto.KATACHI = { T: T, HI: HI, A: A, pages: P, HIROSA: function (n) { return n * 169; }, muji: muji, osu: osu, dai: dai, heko: heko, sen: sen, wa: wa, kumi: kumi };
  // 台を、字数から作る：hi は横÷縦
  function ita(n, hi, x, y, r, kai) { var w = Math.round(haba(n, hi)), h = Math.round(n * 169 / w); return ['h', x, y, w, h, r, kai || 0]; }
  function ban(n, x, y) { return ['m', x, y, Math.round(2 * Math.sqrt(n * 169 / Math.PI)), 0, 0, 0]; }
  function D(b) { return dai(b[0], b[1], b[2], b[3], b[4], b[5], b[6]); }

  /* ── 業務 ── */
  // 昇降機のかごの、行き先の盤。大きい3つが主役の階、小さい8つがほかの階
  P.services = function (n) { var b = ita(n, .52, 1112, 566, 26), x = b[1], y0 = b[2] - b[4] / 2; return { b: b, n: 3, ugoki: 'sizumu', ta: 1060, sp: [1070, 420], e: function (s) {
    var L = D(b), i; for (i = 0; i < 8; i++) L = L.concat(muji(-2, 'm', x + 62 + (i % 2) * 104, y0 + 250 + (i >> 1) * 134, 68, 68, 0, .5, { ku: .08, kk: 1 }));
    L.push(heko('h', x + 2, y0 + 92, b[3] - 108, 96, 8, -8)); for (i = 0; i < 3; i++) L = L.concat(osu(i, 'm', x - 108, y0 + 284 + i * 178, 138.3, 138.3, 0, s[i], { kk: 1 })); return L; },
    ki: function () { return [[-1, 'M' + (x - 14) + ' ' + (y0 + 104) + 'l16-28 16 28Z', 'nuri']]; } }; };
  // 事務用の電卓。縦に長い「＝」
  P['closing-improvement'] = function (n) { var b = ita(n, .7, 1064, 536, 30), x0 = b[1] - b[3] / 2, y0 = b[2] - b[4] / 2, m = (b[3] - 4 * 128) / 5, x = function (i) { return x0 + m + 64 + i * (128 + m); }, y = function (j) { return y0 + 268 + j * (108 + 14); }; return { b: b, n: 1, ugoki: 'sizumu', ta: 1010, sp: [1130, 660], e: function (s) {
    var L = D(b), i, j; L.push(heko('h', b[1], y0 + 112, b[3] - 2 * m, 148, 10, -10)); for (j = 0; j < 5; j++) for (i = 0; i < 4; i++) if (!(i === 3 && j > 1)) L = L.concat(dai('h', x(i), y(j), 128, 108, 12)); return L.concat(osu(0, 'h', x(3), y(3), 128, 352, 12, s[0])); },
    ki: function (s, zure) { var a = x(3), c = y(3); zure = zure || 0; return [[0, 'M' + (a - 26) + ' ' + (c - 14) + 'h52v7h-52ZM' + (a - 26 + zure) + ' ' + (c + 7) + 'h52v7h-52Z', 'nuri']]; } }; };
  // 盤の左右の端に、離れた2つの丸
  P['jsox-ipo'] = function (n) { var b = ita(n, 1344 * 1344 / (n * 169), 720, 530, 34); return { b: b, n: 2, ugoki: 'sizumu', bun: [392, 656], ta: 1000, hajime: [1, .5], sp: [1190, 530], e: function (s) { return kumi(D(b), muji(0, 'm', 214, 530, R1, R1, 0, s[0], { kk: 1, ku: .08 }), osu(1, 'm', 1226, 530, R1, R1, 0, s[1], { kk: 1 })); } }; };
  // 4つの位置で止まる、つまみ
  P['ipo-preparation'] = function (n) { var b = ita(n, .84, 1040, 520, 40), x = b[1], y = b[2] + 40; return { b: b, n: 1, ugoki: 'mawaru', ta: 1010, sp: [1040, 520], kakudo: [-66, 66], e: function (s) {
    var L = D(b), i, a, k = -66 + 132 * s[0]; for (i = 0; i < 4; i++) { a = (-66 + 44 * i) * Math.PI / 180; L.push(sen(x + Math.sin(a) * 300, y - Math.cos(a) * 300, 5, 46, -66 + 44 * i)); }
    L = L.concat(muji(-2, 'm', x, y, 486, 486, 0, .5, { ku: 0 })); a = osu(0, 'h', x, y, 104, 433, 52, .5, { kai: k, ku: .06 }); a[1].z = 13.5 + 13.5; a[1].i = 0; return L.concat([a[1]]); } }; };
  // リモコンの「決定」と、まわりの輪
  P['consolidated-closing'] = function (n) { var b = ita(n, .56, 1100, 536, 120), x = b[1], y = b[2] - 60; return { b: b, n: 1, ugoki: 'sizumu', ta: 1010, sp: [1100, 470], e: function (s) {
    return kumi(D(b), wa(x, y, 444, 262, 13.5), osu(0, 'm', x, y, R1, R1, 0, s[0], { kk: 1 }), dai('m', x - 122, y + 312, 84), dai('m', x, y + 312, 84), dai('m', x + 122, y + 312, 84)); },
    ki: function () { return [[-3, [[0, -176], [176, 0], [0, 176], [-176, 0]].map(function (p) { return maru(x + p[0], y + p[1], 5); }).join(''), 'nuri']]; } }; };
  // 漏電遮断器の、働くかを確かめる試験ボタン
  P['internal-audit'] = function (n) { var b = ita(n, .78, 1080, 490, 18), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 960, sp: [1120, 520], e: function (s) {
    var L = D(b); L.push(heko('h', x - 134, y - 70, 170, 420, 14, -12)); L = L.concat([mono('h', x - 134, y - 168, 138, 176, 10, 22, { men: 3, ku: .1, kk: 2 })]);
    return L.concat(osu(0, 'h', x + 118, y + 150, 196, 229.9, 20, s[0]), dai('h', x, y + b[4] / 2 - 58, b[3] - 72, 52, 6)); } }; };
  // 発表用リモコンの「次へ」
  P['outside-cfo'] = function (n) { var b = ita(n, .36, 1120, 560, 184, 16), r = 16 * Math.PI / 180, f = function (u, v) { return [b[1] + u * Math.cos(r) - v * Math.sin(r), b[2] + u * Math.sin(r) + v * Math.cos(r)]; }, a = f(0, -150), c = f(0, 90), d = f(0, -400); return { b: b, n: 1, ugoki: 'sizumu', ta: 1080, sp: [1140, 470], e: function (s) {
    return kumi(D(b), osu(0, 'm', a[0], a[1], R1, R1, 0, s[0], { kk: 1 }), muji(-2, 'm', c[0], c[1], 124, 124, 0, .5, { kk: 1, ku: .08 }), [heko('m', d[0], d[1], 30, 30, 0, -9)]); },
    ki: function () { return [[0, 'M' + (a[0] - 14) + ' ' + (a[1] - 24) + 'l30 24-30 24Z', 'nuri']]; } }; };
  // 電動シャッターの「開・停・閉」
  P['lease-accounting'] = function (n) { var b = ita(n, .5, 1120, 510, 22), x = b[1], y = b[2], w = 290, h = 155.4, d = 196; return { b: b, n: 3, ugoki: 'hitotsu', ta: 960, sp: [1120, 510], e: function (s) {
    return kumi(D(b), muji(0, 'h', x, y - d, w, h, 14, s[0]), osu(1, 'h', x, y, w, h, 14, s[1]), muji(2, 'h', x, y + d, w, h, 14, s[2]), [sen(x, y - d - 124, 150, 4), sen(x, y - d - 138, 150, 4), sen(x, y - d - 152, 150, 4)]); },
    ki: function () { return [[0, 'M' + (x - 26) + ' ' + (y - d + 16) + 'l26-36 26 36Z', 'nuri'], [1, 'M' + (x - 17) + ' ' + (y - 17) + 'h34v34h-34Z', 'nuri'], [2, 'M' + (x - 26) + ' ' + (y + d - 18) + 'l26 36 26-36Z', 'nuri']]; } }; };
  // 数を1つずつ進める、数取器
  P.aup = function (n) { var b = ban(n, 1090, 520), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 900, sp: [1130, 420], e: function (s) {
    var L = D(b), i; L.push(heko('h', x, y + 92, 380, 128, 12, -11)); for (i = 0; i < 4; i++) L.push(mono('h', x - 135 + i * 90, y + 92, 80, 108, 4, -3, { men: 2.4, ku: .28, kk: 2, kage: 0 })); return L.concat(osu(0, 'm', x + 70, y - 140, R1, R1, 0, s[0], { kk: 1 }), dai('m', x - 178, y - 96, 72)); },
    ki: function (s, kazu) { var t = ('0000' + (kazu || 0)).slice(-4); return [[-4, t, [x - 135, 90, y + 92]]]; } }; };
  // 自動と手動の、滑らせるスイッチ
  P.ai = function (n) { var b = ita(n, 2.1, 1060, 440, 40), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'suberu', ta: 820, sp: [1060, 440], hashi: [x - 158, x + 158], e: function (s) {
    var L = D(b), kx = x - 158 + 316 * s[0]; L.push(heko('h', x, y, 522, 212, 24, -12)); return L.concat([mono('h', kx, y, 204, 220.8, 20, 16, { i: 0, c: HI, sk: 13.5, men: 3, ku: -.06 })], [-28, -14, 0, 14, 28].map(function (d) { return mono('h', kx + d, y, 5, 120, 2.5, 18.5, { c: HI, men: 1.6, ku: 0, kage: 0, i: 0 }); })); } }; };
  // 片方を押すと、片方が戻る2つのボタン
  P['fraud-investigation'] = function (n) { var b = ita(n, 1.02, 1070, 470, 18), x = b[1], y = b[2]; return { b: b, n: 2, ugoki: 'hitotsu', ta: 900, hajime: [1, .5], sp: [1110, 470], e: function (s) {
    return kumi(D(b), dai('h', x, y, 452, 330, 16), muji(0, 'h', x - 104, y, 176, 256, 10, s[0]), osu(1, 'h', x + 104, y, 176, 256, 10, s[1])); } }; };
  // インターホンの、部屋の側の通話ボタン
  P.online = function (n) { var b = ita(n, .6, 1130, 490, 34), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 940, sp: [1140, 560], e: function (s) {
    var L = D(b), i, j; for (j = 0; j < 6; j++) for (i = 0; i < 6; i++) L.push(heko('m', x - 100 + i * 40, y - 270 + j * 40, 13, 13, 0, -5)); return L.concat(osu(0, 'h', x, y + 116, 340, 132.5, 16, s[0], { kk: 2 }), [heko('m', x, y + 262, 16, 16, 0, -5)]); } }; };
  // バスの降車ボタン
  P.osaka = function (n) { var b = ita(n, .74, 1130, 450, 40), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 860, sp: [1130, 470], e: function (s) {
    return kumi(D(b), dai('h', x, y + 62, 318, 218, 34), osu(0, 'h', x, y + 62, 268, 168.1, 22, s[0], { kk: 1, ku: -.08 }), [heko('m', x - 142, y - 214, 20, 20, 0, -4), heko('m', x + 142, y - 214, 20, 20, 0, -4), heko('m', x - 142, y + 214, 20, 20, 0, -4), heko('m', x + 142, y + 214, 20, 20, 0, -4), sen(x, y - 128, 132, 4), sen(x, y - 112, 132, 4)]); } }; };

  /* ── 代表ノート ── */
  // 会議室の画面の、入力切替。記事の数だけ並び、押した1つだけ沈む
  P.journal = function (n, kazu) { kazu = kazu || 10; var b = ita(n, 7.2, 900, 560, 20), x = b[1], y = b[2], q = (b[3] - 40) / kazu, w = Math.min(q - 18, 66), h = A / kazu / w; return { b: b, n: kazu, ugoki: 'hitotsu', ta: 760, sp: [700, 560], e: function (s) { var L = D(b), i; for (i = 0; i < kazu; i++) L = L.concat(osu(i, 'h', x - q * (kazu - 1) / 2 + i * q, y, w, h, 8, s[i])); return L; } }; };
  // ストップウォッチの、頭のボタン
  P['close-faster'] = function (n) { var b = ban(n, 1230, 790), x = b[1], y = b[2], R = b[3] / 2; return { b: b, n: 1, ugoki: 'sizumu', ta: 1290, sp: [1230, 330], e: function (s) {
    var L = D(b), i, a; for (i = 0; i < 60; i++) { a = i * Math.PI / 30; L.push(sen(x + Math.sin(a) * (R - (i % 5 ? 34 : 44)), y - Math.cos(a) * (R - (i % 5 ? 34 : 44)), 4, i % 5 ? 20 : 42, i * 6)); }
    return L.concat(dai('h', x, y - R - 13, 110, 22, 3), osu(0, 'h', x, y - R - 122, 232, 194.2, 22, s[0]), dai('m', x, y, 34)); },
    ki: function () { return [[-1, 'M' + (x - 2.5) + ' ' + (y - R + 96) + 'h5v' + (R - 113) + 'h-5Z', 'nuri']]; } }; };
  // オフィスの扉の、内側にある解錠ボタン
  P['closing-outsourcing'] = function (n) { var b = ita(n, .62, 1080, 530, 14), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 1000, sp: [1080, 560], e: function (s) {
    return kumi(D(b), dai('m', x - 92, y - 232, 52), dai('m', x, y - 232, 52), dai('m', x + 92, y - 232, 52), dai('h', x, y + 60, 256, 336, 18), osu(0, 'h', x, y + 60, 176, 256, 12, s[0]), [heko('m', x, y - 356, 18, 18, 0, -4), heko('m', x, y + 356, 18, 18, 0, -4)]); } }; };
  // 止まる所のない、金属のつまみ
  P['consolidation-package'] = function (n) { var b = ban(n, 1130, 440), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'mawaru', ta: 840, sp: [1130, 440], kakudo: [-90, 90], e: function (s) {
    var L = D(b), i, a, R = 119.7, k = -90 + 180 * s[0]; for (i = 0; i < 48; i++) { a = i * Math.PI / 24; L.push(sen(x + Math.sin(a) * 190, y - Math.cos(a) * 190, 3.4, i % 6 ? 16 : 34, i * 7.5)); }
    L = L.concat(osu(0, 'm', x, y, R1, R1, 0, .5, { ku: 0 })); a = k * Math.PI / 180; L.push(mono('m', x + Math.sin(a) * (R - 32), y - Math.cos(a) * (R - 32), 26, 26, 0, 16.5, { c: HI, i: 0, men: 2.4, ku: -.1, kk: 1, kage: 0 })); return L; } }; };
  // 板が傾くスイッチ。残高が合うと、水平になる
  P['intercompany-balances'] = function (n) { var b = ita(n, .92, 1080, 460, 20), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'katamuku', ta: 880, sp: [1080, 460], e: function (s) {
    var k = 10 * (s[0] - .5) * 2, o = osu(0, 'h', x, y, 352, 128, 8, .5, { ku: 0, ka: [s[0] === .5 ? -9 : k, 0] }); return kumi(D(b), dai('h', x, y, 408, 184, 18), o, [heko('m', x - 150, y - 180, 14, 14, 0, -4), heko('m', x + 150, y - 180, 14, 14, 0, -4)]); },
    ki: function () { return [[-1, 'M' + (x - 158) + ' ' + (y + 136) + 'h16v4h-16ZM' + (x + 142) + ' ' + (y + 136) + 'h16v4h-16ZM' + (x + 148) + ' ' + (y + 130) + 'h4v16h-4Z', 'nuri']]; } }; };
  // 薄い膜の下の、8つのふくらみ
  P['subsidiary-closing'] = function (n) { var b = ita(n, .8, 1050, 530, 26), x = b[1], y = b[2]; return { b: b, n: 8, ugoki: 'sizumu', ta: 1010, hajime: [.5, .5, .5, .5, .5, .5, .5, 1], sp: [1050, 480], e: function (s) {
    var L = kumi(D(b), dai('h', x, y, 540, 724, 14)), i; for (i = 0; i < 8; i++) L = L.concat(osu(i, 'm', x - 116 + (i % 2) * 232, y - 258 + (i >> 1) * 172, 84.7, 84.7, 0, s[i], { kk: 1, ku: -.2, men: 7 })); return L; } }; };
  // 時計の、ペン先で押す日付送り
  P['accounting-changes-2027'] = function (n) { var b = ban(n, 1270, 700), x = b[1], y = b[2], R = b[3] / 2, a = -34 * Math.PI / 180, px = x + Math.sin(a) * (R + 74), py = y - Math.cos(a) * (R + 74); return { b: b, n: 1, ugoki: 'sizumu', ta: 1270, sp: [1010, 280], e: function (s) {
    var L = D(b), i, r; for (i = 0; i < 12; i++) { r = i * Math.PI / 6; L.push(mono('h', x + Math.sin(r) * (R - 62), y - Math.cos(r) * (R - 62), 12, 62, 2, 3, { kai: i * 30, men: 1.6 })); }
    L.push(heko('h', x + R - 222, y, 128, 88, 6, -8)); return L.concat(osu(0, 'h', px, py, 341.3, 132, 24, s[0], { kai: -34, kk: 2 })); },
    ki: function () { return [[-1, 'M' + (x - 3) + ' ' + (y - R + 190) + 'h6v' + (R - 176) + 'h-6ZM' + (x - 178) + ' ' + (y + 56) + 'l3-6 190-62 3 6Z' + maru(x, y, 11), 'nuri']]; } }; };
  // 電源ボタン
  P['jsox-guide'] = function (n) { var b = ita(n, .92, 1060, 560, 16), x = b[1], y = b[2], w = b[3]; return { b: b, n: 1, ugoki: 'sizumu', ta: 1060, sp: [1090, 420], e: function (s) {
    var L = D(b), i; for (i = 0; i < 16; i++) L.push(sen(x - w / 2 + 62 + i * (w - 124) / 15, y + 214, 6, 280)); return L.concat(osu(0, 'm', x + w / 2 - 206, y - 194, R1, R1, 0, s[0], { kk: 1 }), dai('h', x - 150, y - 194, 360, 236, 8), [sen(x - 150, y - 236, 300, 4), sen(x - 150, y - 194, 300, 4), sen(x - 150, y - 152, 300, 4)]); },
    ki: function () { var a = x + w / 2 - 206, c = y - 194; return [[0, 'M' + (a - 22) + ' ' + (c - 22) + 'A33 33 0 1 0 ' + (a + 22) + ' ' + (c - 22) + 'M' + a + ' ' + (c - 40) + 'V' + (c + 2), 'sen']]; } }; };
  // 鍵を差して回すスイッチ
  P['jsox-outsourcing'] = function (n) { var b = ita(n, .78, 1110, 470, 250), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'mawaru', ta: 900, sp: [1110, 470], kakudo: [0, 90], e: function (s) {
    return kumi(D(b), wa(x, y, 330, 250, 13.5), osu(0, 'm', x, y, R1, R1, 0, .5, { ku: 0 }), [sen(x, y - 204, 5, 40), sen(x + 204, y, 40, 5)]); },
    ki: function (s) { var k = (90 * s[0]) * Math.PI / 180, c = Math.cos(k), d = Math.sin(k), f = function (u, v) { return (x + u * c - v * d).toFixed(1) + ' ' + (y + u * d + v * c).toFixed(1); }; return [[0, 'M' + f(-9, -62) + 'L' + f(9, -62) + 'L' + f(9, 22) + 'L' + f(17, 22) + 'L' + f(17, 40) + 'L' + f(9, 40) + 'L' + f(9, 62) + 'L' + f(-9, 62) + 'Z', 'nuri']]; } }; };
  // 複合機の「試しに1部」と「残りの2部」
  P['ipo-audit-prep'] = function (n) { var b = ita(n, .86, 1070, 500, 18), x = b[1], y = b[2]; return { b: b, n: 2, ugoki: 'sizumu', ta: 960, sp: [1090, 560], e: function (s) {
    var L = D(b); L.push(heko('h', x, y - 212, b[3] - 96, 190, 8, -10)); return L.concat(osu(0, 'h', x - 146, y + 90, 96, 156.4, 10, s[0]), osu(1, 'h', x + 74, y + 90, 192, 156.4, 10, s[1]), [sen(x, y + 260, b[3] - 96, 4), sen(x, y + 284, b[3] - 96, 4), sen(x, y + 308, b[3] - 96, 4)]); },
    ki: function () { var f = function (a, c) { return 'M' + (a - 13) + ' ' + (c - 18) + 'h19l7 7v29h-26Z'; }; return [[0, f(x - 146, y + 90), 'sen'], [1, f(x + 54, y + 90) + f(x + 94, y + 90), 'sen']]; } }; };
  // 契約・納品・請求・入金の順にしか押せない、4つのボタン
  P['ipo-internal-control'] = function (n) { var b = ita(n, .64, 1090, 550, 30), x = b[1], y = b[2]; return { b: b, n: 4, ugoki: 'jun', ta: 1040, sp: [1090, 450], e: function (s) {
    var L = D(b), i; L.push(sen(x, y, 5, 560)); for (i = 0; i < 4; i++) L = L.concat(osu(i, 'h', x, y - 300 + i * 200, 138, 81.6, 10, s[i])); return L; } }; };

  /* ── 見本 ── */
  // 円い24時間タイマー。ふちのピンは96本
  P['sample-closing'] = function (n) { var b = ban(n, 1290, 640), x = b[1], y = b[2], R = b[3] / 2; return { b: b, n: 1, ugoki: 'mawaru', ta: 1210, sp: [1200, 560], kakudo: [-120, 120], pin: 96, e: function (s, pin) {
    var L = D(b), i, a, k = -120 + 240 * s[0], z; for (i = 0; i < 96; i++) { a = i * Math.PI / 48; z = pin && pin[i] !== undefined ? 13.5 * (1 - pin[i]) : 13.5; L.push(mono('h', x + Math.sin(a) * (R - 46), y - Math.cos(a) * (R - 46), 21, 58, 3, z, { kai: i * 3.75, men: 2, ku: .05 })); }
    for (i = 0; i < 24; i++) { a = i * Math.PI / 12; L.push(sen(x + Math.sin(a) * (R - 96), y - Math.cos(a) * (R - 96), 4, i % 6 ? 14 : 30, i * 15)); }
    L = L.concat(dai('m', x, y, 300), osu(0, 'm', x, y, R1, R1, 0, .5, { ku: 0 })); a = k * Math.PI / 180; L.push(mono('h', x + Math.sin(a) * 74, y - Math.cos(a) * 74, 9, 62, 4.5, 17, { c: HI, i: 0, kai: k, men: 2, kage: 0 })); return L; } }; };
  // 指紋で開くボタン
  P['sample-jsox'] = function (n) { var b = ita(n, .72, 1100, 490, 40), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 940, sp: [1100, 490], e: function (s) { return kumi(D(b), dai('h', x, y, 292, 360, 146), osu(0, 'h', x, y, 212, 252, 106, s[0], { kk: 1, ku: .16 }), [heko('m', x, y - 262, 14, 14, 0, -4)]); },
    ki: function () { var o = '', i, r; for (i = 0; i < 5; i++) { r = 12 + i * 13; o += 'M' + (x - r) + ' ' + (y + 34 + i * 5) + 'V' + (y - 8) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + (y - 8) + 'V' + (y + 44 - i * 4); } return [[0, o + 'M' + x + ' ' + (y - 8) + 'v58', 'hoso']]; } }; };

  /* ── 人・事務所 ── */
  // 玄関の呼び鈴
  P.about = function (n) { var b = ita(n, .612, 1152, 520, 10), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 1000, sp: [1152, 600], e: function (s) {
    var L = D(b), i; for (i = 0; i < 7; i++) L.push(sen(x, y - 168 + i * 15, 168, 5)); L.push(heko('m', x, y - 290, 64, 64, 0, -8)); return L.concat(dai('m', x, y + 150, 288), osu(0, 'm', x, y + 150, R1, R1, 0, s[0], { kk: 1 })); },
    ki: function () { return [[-1, maru(x, y - 290, 15), 'nuri']]; } }; };
  // 壁の、大きな照明スイッチ
  P.office = function (n) { var b = ita(n, .56, 1140, 470, 12), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'katamuku', ta: 900, sp: [1140, 470], e: function (s) {
    return kumi(D(b), dai('h', x, y, 268, 368, 8), osu(0, 'h', x, y, 176, 256, 6, .5, { ku: 0, ka: [0, 9 - 18 * (s[0] - .5) * 2 * (s[0] === .5 ? 0 : 1)] }), [heko('h', x, y - 160, 26, 8, 4, -3), heko('m', x, y - 316, 18, 18, 0, -4), heko('m', x, y + 316, 18, 18, 0, -4)]); } }; };
  // カメラのシャッター
  P.profile = function (n) { var b = ban(n, 1180, 430), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 840, sp: [1180, 430], e: function (s) { return kumi(D(b), wa(x, y, 316, 256, 13.5), osu(0, 'm', x, y, R1, R1, 0, s[0], { kk: 1, ku: .16 }), [mono('h', x + 150, y - 98, 34, 74, 12, 13.5, { kai: 56, men: 3 })]); } }; };
  // ペンの頭のノック
  P.candidate = function (n) { var h = 176, w = Math.round(n * 169 / h), b = ['h', 624 + w / 2, 560, w, h, 26, 0]; return { b: b, n: 1, ugoki: 'suberu', ta: 780, sp: [560, 560], hashi: [398, 498], e: function (s) {
    var kx = 398 + 100 * s[0], L = [mono('h', kx, 560, 352, 128, 64, 15, { i: 0, c: HI, sk: 7.5, men: 9, ku: .24, kk: 2 })]; return kumi(D(b), L, [mono('h', b[1], 560, b[3] - MZ, h - MZ, 26, 15, { men: 11, ku: .3, kk: 2 }), sen(-99, -99, 1, 1), mono('h', 624 + 250, 560 - 58, 420, 26, 13, 21, { men: 6, ku: .1, kk: 2 })]); } }; };
  // 会議のマイクの、発言ボタン
  P.auditor = function (n) { var b = ban(n, 1130, 590), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 900, sp: [1130, 560], e: function (s) { return kumi(D(b), osu(0, 'm', x, y, R1, R1, 0, s[0], { kk: 1 }), [sen(x + 2, y - 330, 4, 208), sen(x + 26, y - 330, 4, 208)], dai('h', x + 14, y - 470, 58, 76, 29)); } }; };
  // 椅子の形をした、座席の調整スイッチ
  P['outside-auditor'] = function (n) { var b = ita(n, 1.04, 1110, 470, 40), x = b[1], y = b[2]; return { b: b, n: 2, ugoki: 'sizumu', ta: 880, sp: [1110, 470], e: function (s) { return kumi(D(b), osu(0, 'h', x - 104, y - 36, 80, 261.6, 40, s[0], { kai: -13, ku: .14 }), osu(1, 'h', x + 40, y + 122, 312, 78.1, 39, s[1], { kk: 2, ku: .14 })); } }; };
  // 相談の欄と、逆L字のキー
  P.contact = function (n) { var b = ita(n, 640 / 325, 760, 500, 8), x = 1296, y = 380; return { b: null, n: 1, ugoki: 'sizumu', ta: 0, sp: [1230, 380], e: function (s) { return [mono('l', x, y, 192 + MZ, 256 + MZ, 6, -6, { horu: 1, dan: 32 }), mono('l', x, y, 192 - MZ, 256 - MZ, 6, T * (1 - s[0]), { i: 0, c: HI, sk: T / 2, men: 2.6, ku: .1, dan: 32 })]; } }; };
  // 受付の、卓上ベル
  P.news = function (n) { var b = ban(n, 1190, 420), x = b[1], y = b[2]; return { b: b, n: 1, ugoki: 'sizumu', ta: 760, sp: [1190, 420], e: function (s) { return kumi(D(b), osu(0, 'm', x, y, R1, R1, 0, s[0], { kk: 1, ku: -.34, men: 14 }), [mono('m', x, y, 40, 40, 0, T * (1 - s[0]) + 9, { i: 0, c: HI, sk: 9, men: 9, ku: -.2, kk: 1 })]); } }; };
  // 何も刻まれていない、長いキー
  P['404'] = function () { return { b: null, n: 1, ugoki: 'sizumu', ta: 900, sp: [720, 780], soko: 1, e: function (s) { return osu(0, 'h', 720, 780, 531, 84.9, 6, s[0], { kk: 2, ku: .12 }); } }; };
  // 会社の仕事のどこかで人が押している物が、全部ならぶ操作盤。そこへ入るための1つ
  P.sitemap = function (n) { return { b: null, n: 0, ugoki: 'sizumu', ta: 0, sp: [0, 0], e: function () { return []; } }; };

  K.na = Object.keys(P);
  K.tsukuru = function (na, n, o) { return P[na] ? P[na](n || 1200, o) : null; };
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window === 'undefined' ? globalThis : window);
