/* 全ページ共通の動きと、窓の部品（window.MD）。使い方は kata/kimari.md の「窓の部品」。
   絵は 2D の canvas に1回だけ描く。動かすのは transform と opacity だけ。 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS || {}, koko = root.getAttribute('data-p') || 'index';
  var $ = function (s, o) { return (o || d).querySelector(s); }, $$ = function (s, o) { return Array.from((o || d).querySelectorAll(s)); };
  var yoso = function (t, c, oya) { var e = d.createElement(t); if (c) e.className = c; if (oya) oya.appendChild(e); return e; };
  var ugoki = function () { return KS.ugoki ? KS.ugoki() : true; };
  var hasami = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var MD = window.MD = {};
  root.setAttribute('data-md', '');

  // ── 色と、決まった乱数 ─────────────────────────
  var HEX = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
  var IRO = function (a, al) { return 'rgba(' + a.map(function (v) { return hasami(v, 0, 255) | 0; }) + ',' + (al === undefined ? 1 : al) + ')'; };
  var MAZE = function (a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); };
  function tane(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  // 窓の並びのうち、いま灯る1つの番号
  function nihon() { return new Date(Date.now() + 324e5); }
  function ima() { var t = nihon(), y = t.getUTCFullYear() - (t.getUTCMonth() < 3 ? 1 : 0); return Math.floor((Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()) - Date.UTC(y, 3, 1)) / 864e5) % 365; }
  MD.ima = ima;

  // ページごとの、節の数・字数・質問の数・表と図の数（メニューのビルに書いてある）
  var KAZU = {}; $$('.mn-mado[data-k]').forEach(function (i) { KAZU[i.getAttribute('data-mado-p')] = i.getAttribute('data-k').split(',').map(Number); }); MD.kazu = KAZU;

  // ── 部屋を描く筆。長さは全部メートル。x は窓の左の端から、y は床から、z は窓から奥へ ──
  function Fude(g, W, H, o) {
    var ppm = o.ppm, vx = W * .12, vy = H * .42, E = 16, oku = 4, A = o.akari, r = o.r, M = W / ppm, T = H / ppm, R = { M: M, T: T, r: r, A: A };
    // 横の置き場所。字の右が広く空いているとき（o.x0）は、そこから右だけを使う
    R.x0 = o.x0 || 0; R.hiro = M - R.x0 - (R.x0 ? .1 : 0); var X = function (f) { return R.x0 + f * R.hiro; };
    var P = R.P = function (x, y, z) { var s = E / (E + z); return [vx + (x * ppm - vx) * s, vy + (H - y * ppm - vy) * s, s]; };
    var C = R.C = function (c, k, al) { var a = (typeof c === 'string' ? HEX(c) : c).map(function (v) { return v * (k === undefined ? 1 : k); }); if (!A) a = [9 + a[0] * .055, 18 + a[1] * .08, 36 + a[2] * .13]; return IRO(a, al); };
    var men = R.men = function (p, f) { g.beginPath(); p.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = f; g.lineWidth = .6; g.stroke(); };
    var maru = function (x, y, w, h, q) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, q); else g.rect(x, y, w, h); };
    var tate = function (y0, y1, a, b) { var q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    var bokashi = function (x, y, rx, ry, c, al) { g.save(); g.translate(x, y); g.scale(rx, ry); var q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, IRO(c, al)); q.addColorStop(.45, IRO(c, al * .55)); q.addColorStop(1, IRO(c, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    var kage = function (x, z, w, dd, al) { var a = P(x + w / 2, 0, z + dd / 2), b = P(x, 0, z), c = P(x, 0, z + dd); bokashi(a[0], a[1], w * ppm * a[2] * .66 + 10, Math.max(7, (b[1] - c[1]) * .95), [10, 16, 32], (al || .62) * (A ? 1 : .6)); };
    // 箱。正面・上・横の3つの面。k.r＝角の丸み
    var hako = R.hako = function (x, y, z, w, h, dd, c, k) {
      k = k || {}; var a = P(x, y, z), b = P(x + w, y + h, z), e = P(x, y, z + dd), f = P(x + w, y + h, z + dd);
      if (k.r) { var i, n = 5; for (i = n; i > 0; i--) { var t = i / n, l = a[0] + (e[0] - a[0]) * t, m = b[1] + (f[1] - b[1]) * t, u = b[0] + (f[0] - b[0]) * t, v = a[1] + (e[1] - a[1]) * t; g.fillStyle = C(c, i === n ? .72 : k.ue || 1.1); maru(l, m, u - l, v - m, k.r * ppm * a[2]); g.fill(); } } else {
      if (b[1] > vy) men([[a[0], b[1]], [b[0], b[1]], [f[0], f[1]], [e[0], f[1]]], C(c, k.ue || 1.1));
      if (a[0] > vx) men([[a[0], a[1]], [a[0], b[1]], [e[0], f[1]], [e[0], e[1]]], C(c, .7)); else if (b[0] < vx) men([[b[0], a[1]], [b[0], b[1]], [f[0], f[1]], [f[0], e[1]]], C(c, .74)); }
      g.fillStyle = tate(b[1], a[1], C(c, k.a || 1), C(c, k.b || .82)); if (k.r) { maru(a[0], b[1], b[0] - a[0], a[1] - b[1], k.r * ppm * a[2]); g.fill(); } else g.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
      return [a[0], b[1], b[0] - a[0], a[1] - b[1], a[2]];
    };
    var IROIRO = ['#dfe3e8', '#c3cad3', '#8f9bad', '#5b6b86', '#2f4470', '#e9e4d8', '#b8c0cb', '#1e5cb3'];
    R.kara = function () {
      var a = P(0, T, oku), b = P(M, 0, oku), i;
      men([[0, 0], [W, 0], [b[0], a[1]], [a[0], a[1]]], tate(0, a[1], C('#e9dcc0'), C('#fbf4e4')));                    // 天井
      men([[0, H], [W, H], [b[0], b[1]], [a[0], b[1]]], tate(b[1], H, C('#8d97a8'), C('#4d5970')));                    // 床
      men([[0, 0], [a[0], a[1]], [a[0], b[1]], [0, H]], C('#efe3c8'));                                                  // 左の壁
      var q = g.createLinearGradient(b[0], 0, W, 0); q.addColorStop(0, C('#efe3c9')); q.addColorStop(1, C('#d9c9a4')); men([[W, 0], [b[0], a[1]], [b[0], b[1]], [W, H]], q); // 右の壁
      q = g.createLinearGradient(0, a[1], 0, b[1]); q.addColorStop(0, C('#fffdf8')); q.addColorStop(.55, C('#fef9ed')); q.addColorStop(1, C('#f3e8cf')); g.fillStyle = q; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); // 奥の壁
      var h = P(0, .09, oku); g.fillStyle = C('#c9bda3'); g.fillRect(a[0], h[1], b[0] - a[0], b[1] - h[1]);              // 巾木
      if (A) { for (i = 0; i < 2; i++) { var z = 1 + i * 1.8, l = P(M * .3, T, z), m = P(M * .74, T, z), n = P(M * .74, T, z + .22), k = P(M * .3, T, z + .22); men([l, m, n, k], '#ffffff'); }  // 天井の明かり
        bokashi((a[0] + b[0]) / 2, a[1], (b[0] - a[0]) * .6, H * .3, [255, 255, 255], .75); bokashi((a[0] + b[0]) / 2, (b[1] + H) / 2, (b[0] - a[0]) * .46, (H - b[1]) * .9, [255, 240, 210], .42);
        q = g.createLinearGradient(b[0] - 46, 0, b[0], 0); q.addColorStop(0, 'rgba(120,92,40,0)'); q.addColorStop(1, 'rgba(120,92,40,.13)'); g.fillStyle = q; g.fillRect(b[0] - 46, a[1], 46, b[1] - a[1]); }
      return R;
    };
    // 机。f＝左の端（部屋の幅に対する割合）
    R.tsukue = function (f, w, z, c) {
      var x = X(f); w = Math.min(w, R.hiro * .84); z = z === undefined ? 1.5 : z; kage(x, z, w, .7);
      hako(x + .05, .26, z + .6, w - .1, .42, .02, '#939ba7'); hako(x, 0, z, .035, .7, .68, '#a3abb6'); hako(x + w - .035, 0, z, .035, .7, .68, '#a3abb6');
      if (w > 1.1) { var b = hako(x + w - .47, .05, z + .06, .42, .6, .5, '#d6dade'); g.fillStyle = C('#8a93a0', 1, .8); for (var i = 1; i < 3; i++) g.fillRect(b[0], b[1] + b[3] * i / 3, b[2], 1); }
      hako(x - .02, .7, z - .02, w + .04, .035, .74, c || '#c29a6c', { ue: 1.13 }); R.ita = { x: x, w: w, z: z }; return R;
    };
    // 机の上のもの。f＝机の幅に対する割合
    var ue = function (f) { return R.ita.x + R.ita.w * f; };
    R.kami = function (f, h, w) { var x = ue(f), b = hako(x, .735, R.ita.z + .14, w || .25, h, .3, '#f8f6ef', { b: .9 }), n = Math.min(9, b[3] / 3 | 0); g.fillStyle = C('#a7adb8', 1, .5); for (var i = 1; i < n; i++) g.fillRect(b[0], b[1] + b[3] * i / n, b[2], .7); return R; };
    R.noto = function (f) { var b = hako(ue(f), .735, R.ita.z + .1, .36, .018, .25, '#59647a', { ue: 1.35 }); return R; };
    R.fairu = function (f, n, c) { for (var i = 0; i < n; i++) { var b = hako(ue(f) + i * .075, .735, R.ita.z + .22, .068, .31, .25, c || IROIRO[(i * 3 + (r() * 5 | 0)) % 8]); g.fillStyle = C('#ffffff', 1, .88); g.fillRect(b[0] + b[2] * .2, b[1] + b[3] * .16, b[2] * .6, b[3] * .34); g.fillStyle = C('#26304a', 1, .7); g.beginPath(); g.arc(b[0] + b[2] / 2, b[1] + b[3] * .76, b[2] * .17, 0, 7); g.fill(); } return R; };
    R.gamen = function (f, w, on) {
      var x = ue(f), z = R.ita.z + .34; hako(x + w / 2 - .11, .735, z, .22, .014, .16, '#39435a'); hako(x + w / 2 - .02, .74, z + .06, .04, .13, .03, '#39435a');
      var b = hako(x, .8, z + .04, w, w * .54, .03, '#1d2536', { r: .012 }); if (on && A) { var p = 4; g.fillStyle = tate(b[1], b[1] + b[3], '#f5faff', '#cfe2f7'); g.fillRect(b[0] + p, b[1] + p, b[2] - p * 2, b[3] - p * 2); g.fillStyle = 'rgba(10,78,160,.75)'; for (var i = 0; i < 5; i++) { var h = b[3] * (.18 + .1 * i); g.fillRect(b[0] + b[2] * (.14 + i * .15), b[1] + b[3] * .86 - h, b[2] * .08, h); } } return R;
    };
    // 机の明かり
    R.denki = function (f) {
      if (!R.x0) return R; // 字の下には置かない（背が高い）
      var z = R.ita.z + .3, a = P(ue(f), .735, z), s = a[2] * ppm, q; g.lineCap = 'round'; g.strokeStyle = C('#2f3a52'); g.lineWidth = Math.max(2, .018 * s); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + .1 * s, a[1] - .3 * s); g.lineTo(a[0] - .14 * s, a[1] - .5 * s); g.stroke();
      g.fillStyle = C('#2f3a52'); g.beginPath(); g.ellipse(a[0], a[1], .09 * s, .024 * s, 0, 0, 7); g.fill(); men([[a[0] - .2 * s, a[1] - .54 * s], [a[0] - .08 * s, a[1] - .5 * s], [a[0] - .1 * s, a[1] - .36 * s], [a[0] - .33 * s, a[1] - .42 * s]], C('#1e5cb3'));
      if (A) { bokashi(a[0] - .24 * s, a[1] - .36 * s, .3 * s, .2 * s, [255, 246, 214], .95); bokashi(a[0] - .26 * s, a[1] - .02 * s, .46 * s, .075 * s, [255, 248, 222], .95); } return R;
    };
    // 棚とファイル
    R.tana = function (x, w, h, n) {
      var z = oku - .42; kage(x, z, w, .4); hako(x, 0, z, w, h, .4, '#c2c8d0'); var a = P(x + .035, h - .035, z), b = P(x + w - .035, .08, z), hh = (b[1] - a[1]) / n, s = a[2] * ppm;
      for (var i = 0; i < n; i++) { var y = a[1] + hh * i, u = a[0] + 2; g.fillStyle = tate(y, y + hh, C('#56617a', .8), C('#7d889b', .9)); g.fillRect(a[0], y, b[0] - a[0], hh - 3);
        while (u < b[0] - .05 * s) { var bw = (.045 + r() * .03) * s, bh = hh * (.74 + r() * .1); if (r() < .13) { u += bw * 1.7; continue; } if (u + bw > b[0] - 1) break; g.fillStyle = tate(y, y + hh, C(IROIRO[r() * 8 | 0], .98), C(IROIRO[r() * 6 | 0], .8)); g.fillRect(u, y + hh - 3 - bh, bw - 1, bh); g.fillStyle = C('#ffffff', 1, .82); g.fillRect(u + bw * .2, y + hh - 3 - bh * .84, bw * .52, bh * .3); u += bw; } }
      return R;
    };
    R.yokotana = function (z0, z1, h, n) {
      var x = M - .29, u = function (y, z) { return P(x, y, z); }, i, hh = (h - .1) / n; kage(x - .1, z0, .5, z1 - z0, .5);
      men([u(0, z0), u(h, z0), u(h, z1), u(0, z1)], C('#6b768a', .8));
      for (i = 0; i < n; i++) { var y = .06 + hh * i, z = z0 + .05; while (z < z1 - .08) { var b = .045 + r() * .035, k = hh * (.7 + r() * .14), c = IROIRO[r() * 8 | 0], q = .96 - (z - z0) * .05; if (r() < .12) { z += b * 2; continue; } men([u(y, z), u(y + k, z), u(y + k, z + b - .006), u(y, z + b - .006)], C(c, q)); men([u(y + k * .5, z + b * .22), u(y + k * .84, z + b * .22), u(y + k * .84, z + b * .74), u(y + k * .5, z + b * .74)], C('#ffffff', 1, .6)); z += b; } men([u(y + hh - .03, z0), u(y + hh, z0), u(y + hh, z1), u(y + hh - .03, z1)], C('#d3d8df')); }
      men([u(0, z0), u(.06, z0), u(.06, z1), u(0, z1)], C('#aeb6c1')); hako(x, 0, z0 - .03, .29, h, .03, '#aeb7c4', { b: .8 }); return R;
    };
    // 右の壁の扉
    R.yokotobira = function (z0, z1, h, aku) { var u = function (y, z) { return P(M, y, z); }, m = z0 + (z1 - z0) * (aku ? .3 : 0); men([u(0, z0 - .07), u(h + .07, z0 - .07), u(h + .07, z1 + .07), u(0, z1 + .07)], C('#bfb296')); if (aku) { men([u(0, z0), u(h, z0), u(h, m), u(0, m)], A ? '#ffffff' : C('#fff')); if (A) { var f = P(M - .25, 0, z0 + .2); bokashi(f[0], f[1], .75 * ppm, .13 * ppm, [255, 250, 232], .95); } }
      men([u(0, m), u(h, m), u(h, z1), u(0, z1)], C('#5f7599')); men([u(h * .56, m + (z1 - m) * .22), u(h * .9, m + (z1 - m) * .22), u(h * .9, m + (z1 - m) * .8), u(h * .56, m + (z1 - m) * .8)], C(aku && A ? '#dfe9f6' : '#8ba0bf')); var t = u(h * .47, z1 - .12); g.fillStyle = C('#eadfc4'); g.fillRect(t[0] - 2, t[1], 4, 18); return R; };
    // 椅子（背中がこちら）
    R.isu = function (f, z, c, y) {
      var x = X(f), a = P(x, 0, z), s = a[2] * ppm; c = c || '#1e5cb3'; y = y || .9; kage(x - .3, z - .2, .6, .5, .55); g.strokeStyle = C('#2b3446'); g.lineCap = 'round'; g.lineWidth = .035 * s;
      [[-.26, .03], [.26, .03], [-.13, -.02], [.14, -.02]].forEach(function (q) { g.beginPath(); g.moveTo(a[0], a[1] - .1 * s); g.lineTo(a[0] + q[0] * s, a[1] - q[1] * s); g.stroke(); }); g.beginPath(); g.moveTo(a[0], a[1] - .08 * s); g.lineTo(a[0], a[1] - .42 * s); g.stroke();
      hako(x - .24, .42, z, .48, .075, .42, c, { r: .03, a: .8, b: .6 }); g.beginPath(); g.moveTo(a[0], a[1] - .44 * s); g.lineTo(a[0], a[1] - .6 * s); g.stroke(); var b = hako(x - .22, .52, z - .02, .44, y - .52, .05, c, { r: .07, a: 1.1, b: .78, ue: 1.25 });
      g.strokeStyle = C('#ffffff', 1, .16); g.lineWidth = 1; g.beginPath(); g.moveTo(b[0] + b[2] * .12, b[1] + b[3] * .62); g.lineTo(b[0] + b[2] * .88, b[1] + b[3] * .62); g.stroke(); return R;
    };
    R.narabe = function (n, ao, z) { var k = Math.max(1, Math.min(n, Math.floor((R.hiro - .1) / .8))), i; ao = ao < 0 ? k - 1 : Math.min(ao, k - 1); for (i = 0; i < k; i++) R.isu((.36 + i * Math.min(.86, (R.hiro - .5) / Math.max(1, k - .4))) / R.hiro, z || .75, i === ao ? '#1e5cb3' : '#8793a6'); return R; };
    R.sofa = function (f, z, w, c) { var x = X(f); if (x + w > M - .06) return R; c = c || '#3c5f97'; kage(x, z, w, .7, .7); [[.05, .05], [w - .1, .05], [.05, .62], [w - .1, .62]].forEach(function (q) { hako(x + q[0], 0, z + q[1], .05, .1, .05, '#39435a'); }); hako(x + .1, .3, z + .55, w - .2, .52, .16, c, { r: .06, a: 1.05 }); hako(x, .08, z, .16, .5, .72, c, { r: .05 }); hako(x + w - .16, .08, z, .16, .5, .72, c, { r: .05 }); hako(x + .16, .1, z + .02, w - .32, .32, .6, c, { r: .05, a: 1.16, ue: 1.3 }); return R; };
    R.ueki = function (x, z, h) {
      var a = P(x, 0, z), s = a[2] * ppm; kage(x - .2, z - .1, .4, .3, .5); men([[a[0] - .15 * s, a[1] - .32 * s], [a[0] + .15 * s, a[1] - .32 * s], [a[0] + .11 * s, a[1]], [a[0] - .11 * s, a[1]]], g.createLinearGradient ? tate(a[1] - .32 * s, a[1], C('#eee9de'), C('#bdb5a4')) : C('#ddd'));
      for (var i = 0; i < 22; i++) { var t = i / 22, y = a[1] - (.34 + (h - .34) * (.2 + .8 * r())) * s, m = (r() < .5 ? -1 : 1), l = (.16 + r() * .2) * s, an = -1.57 + m * (.35 + r() * .95); g.save(); g.translate(a[0] + m * r() * .05 * s, y + l * .4); g.rotate(an); g.fillStyle = C(['#3f6b4f', '#5b8a63', '#2f5642', '#7aa374'][i % 4], .8 + r() * .35); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .24, l, 0); g.quadraticCurveTo(l * .5, l * .24, 0, 0); g.fill(); g.restore(); } return R;
    };
    R.danboru = function (f, z, w, h) { var x = X(f); kage(x, z, w, .4); var b = hako(x, 0, z, w, h, .4, '#cda878', { b: .86, ue: 1.08 }); g.fillStyle = C('#e8d3ac', 1, .9); g.fillRect(b[0] + b[2] * .44, b[1], b[2] * .12, b[3] * .3); return R; };
    R.tobira = function (x, w, h, aku) { var a = P(x, h, oku), b = P(x + w, 0, oku); g.fillStyle = C('#b9ae97'); g.fillRect(a[0] - 5, a[1] - 5, b[0] - a[0] + 10, b[1] - a[1] + 5); g.fillStyle = tate(a[1], b[1], C('#6f86a8'), C('#4c6389')); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); if (aku) { var q = (b[0] - a[0]) * .42; g.fillStyle = A ? tate(a[1], b[1], '#ffffff', '#fff3d6') : C('#fff'); g.fillRect(a[0], a[1], q, b[1] - a[1]); if (A) bokashi(a[0] + q / 2, b[1] + 8, q * 1.6, 26, [255, 246, 220], .9); } g.fillStyle = C('#e6d9bc'); g.fillRect(b[0] - (b[0] - a[0]) * .16, a[1] + (b[1] - a[1]) * .52, 6, 18); return R; };
    R.fukugou = function (f, z) { var x = X(f); kage(x, z, .62, .6); var b = hako(x, 0, z, .62, .78, .6, '#d9dde2'); g.fillStyle = C('#7d8899', 1, .7); for (var i = 1; i < 4; i++) g.fillRect(b[0] + 3, b[1] + b[3] * (.3 + i * .17), b[2] - 6, 1.4); hako(x + .02, .78, z + .04, .58, .1, .5, '#8e99aa'); g.fillStyle = A ? '#cfe6ff' : C('#fff'); g.fillRect(b[0] + b[2] * .62, b[1] + 5, b[2] * .26, 9); return R; };
    R.kaban = function (f, z) { var x = X(f); kage(x, z, .36, .25); var b = hako(x, .05, z, .36, .5, .22, '#33456b', { r: .04, a: 1.2, ue: 1.5 }); g.strokeStyle = C('#8b96a8'); g.lineWidth = 2; g.strokeRect(b[0] + b[2] * .3, b[1] - .14 * b[4] * ppm, b[2] * .4, .14 * b[4] * ppm); g.fillStyle = C('#ffffff', 1, .16); for (var i = 1; i < 4; i++) g.fillRect(b[0] + b[2] * i / 4, b[1] + 6, 1.5, b[3] - 12); return R; };
    // 紙を広げた卓。会議の卓にも使う
    R.taku = function (f, w, z, c) { var x = X(f); w = Math.min(w, R.hiro * .9); kage(x, z, w, .9); hako(x + w * .16, 0, z + .3, .06, .68, .3, '#8f98a6'); hako(x + w * .84, 0, z + .3, .06, .68, .3, '#8f98a6'); hako(x, .68, z, w, .04, .95, c || '#d8c19b', { ue: 1.1 }); R.ita = { x: x, w: w, z: z }; return R; };
    R.shorui = function (n) { for (var i = 0; i < n; i++) { var x = R.ita.x + R.ita.w * (.05 + .9 * i / n), z = R.ita.z + .12 + (i % 2) * .3, a = P(x, .722, z), b = P(x + .24, .722, z), c = P(x + .26, .722, z + .32), e = P(x + .02, .722, z + .32); men([a, b, c, e], C('#fffefa')); g.strokeStyle = C(i === 1 ? '#1e5cb3' : '#9aa3b2', 1, .8); g.lineWidth = 1; for (var j = 1; j < 4; j++) { var u = j / 4; g.beginPath(); g.moveTo(a[0] + (e[0] - a[0]) * u + 4, a[1] + (e[1] - a[1]) * u); g.lineTo(b[0] + (c[0] - b[0]) * u - 5, a[1] + (e[1] - a[1]) * u); g.stroke(); } } return R; };
    R.tokei = function (x, y) { var a = P(x, y, oku), q = .15 * a[2] * ppm, t = nihon(), m = t.getUTCMinutes(), h = t.getUTCHours() + m / 60; g.fillStyle = C('#ffffff'); g.beginPath(); g.arc(a[0], a[1], q, 0, 7); g.fill(); g.strokeStyle = C('#4b5870'); g.lineWidth = 2.5; g.stroke(); [[h / 12, .52, 3], [m / 60, .76, 2]].forEach(function (k) { var an = k[0] * 6.2832 - 1.5708; g.lineWidth = k[2]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + Math.cos(an) * q * k[1], a[1] + Math.sin(an) * q * k[1]); g.stroke(); }); return R; };
    return R;
  }

  // ── ページごとの部屋。R.migi＝文字の右に空いた所の左の端（m）、R.hiro＝その幅、R.taka＝背の高いものを置ける高さ ──
  // 字の右に空きがあるときだけ、棚・扉・植木を置く。R.aki(x の px, z)＝そこが字に掛からないか
  var migi = function (R, na) { if (R.x0 && R.hiro < 1.9) return R; var z = 3.4, h = Math.min(1.95, R.taka); while (z > 1.7 && !R.aki(R.M - .29, z)) z -= .2; if (h < .8) return R; if (na === 'ueki') { if (R.aki(R.M - .75, 2)) R.ueki(R.M - .42, 2, Math.min(1.45, h)); } else if (na === 'tobira' || na === 'aku') { if (z > 1.9) R.yokotobira(1.3, Math.min(2.2, z), Math.min(2.05, h), na === 'aku'); } else if (z > 1.7) R.yokotana(1, z, h, Math.max(2, Math.round(h / .42))); return R; };
  // R.fu＝節の数だけのファイル、R.atsu＝字数だけの紙の高さ（1mm＝46字）、R.mai＝表と図の数だけの、広げた紙
  var HEYA = MD.heya = {
    'closing-improvement': function (R) { migi(R); R.tsukue(.06, 1.5).kami(.05, R.atsu).noto(.26).fairu(.54, R.fu); R.isu(.62, .75); },
    'jsox-ipo': function (R) { migi(R); R.tsukue(.05, 1.6).fairu(.06, 3, '#2f4470').kami(.3, R.atsu).noto(.56); R.isu(.66, .75); },
    'ipo-preparation': function (R) { migi(R, 'ueki'); R.danboru(.64, 2.3, .46, .4).danboru(.68, 1.7, .4, .3); R.tsukue(.05, 1.45).fairu(.08, R.fu).kami(.62, R.atsu); R.isu(.32, .75); },
    'consolidated-closing': function (R) { migi(R); var w = Math.min(1.3, (R.hiro - .5) / 2); R.tsukue(.05, w, 1.6).kami(.1, R.atsu).noto(.5); R.tsukue(.05 + (w + .1) / R.hiro, w, 1.6, '#a9805a').kami(.12, R.atsu * .6).fairu(.6, 3); R.isu(.05 + (w * .5) / R.hiro, .75).isu(.05 + (w * 1.5 + .1) / R.hiro, .75, '#8793a6'); },
    'internal-audit': function (R) { migi(R); R.tsukue(.05, 1.5).shorui(R.mai + 2); R.fairu(.6, Math.min(4, R.fu)); R.isu(.4, .75, '#8793a6'); },
    'lease-accounting': function (R) { migi(R); if (R.hiro > 2.6) R.fukugou(.58, 2.2); R.tsukue(.04, 1.3).kami(.08, R.atsu).fairu(.44, Math.min(5, R.fu)); R.isu(.27, .75); },
    'outside-cfo': function (R) { migi(R, 'ueki'); R.tsukue(.06, 1.6, 1.5, '#a9805a').noto(.1).kami(.4, R.atsu).fairu(.66, Math.min(5, R.fu)); R.narabe(2, 0); },
    'fraud-investigation': function (R) { migi(R); if (R.hiro > 2.6) R.danboru(.62, 2.4, .42, .3); R.tsukue(.07, 1.4).kami(.1, R.atsu).noto(.44); R.isu(.3, .75, '#5b6b86'); },
    aup: function (R) { migi(R); R.taku(.06, 1.9, 1.6).shorui(R.mai + 3); R.narabe(2, 0); },
    ai: function (R) { migi(R, 'ueki'); R.tsukue(.05, 1.6).noto(.06).kami(.34, R.atsu * .4); R.gamen(.6, .5, 1); R.isu(.32, .75); },
    online: function (R) { migi(R, 'tobira'); R.tsukue(.05, 1.4).kami(.06, R.atsu); R.gamen(.4, .5, 1); if (R.hiro > 2.4) R.kaban(.62, 1.1); R.isu(.28, .7, '#8793a6'); },
    osaka: function (R) { migi(R, 'aku'); R.tsukue(.05, 1.4).noto(.08).kami(.44, R.atsu); R.isu(.3, .75).kaban(Math.min(.6, 1 - .5 / R.hiro), 1); },
    services: function (R) { migi(R); R.taku(.05, 2.4, 1.7).shorui(R.mai + 3); R.narabe(3, 0); },
    journal: function (R) { migi(R); R.tsukue(.06, 1.6).fairu(.05, 8).kami(.62, .12).noto(.8); R.isu(.34, .75); },
    mihon: function (R) { migi(R); R.taku(.05, 2.2, 1.3).shorui(Math.min(8, R.mai + 2)); },
    about: function (R) { migi(R, 'ueki'); R.sofa(.07, 1.7, .9).sofa(.07 + 1.15 / R.hiro, 1.9, .9, '#8793a6'); },
    profile: function (R) { migi(R); R.tsukue(.06, 1.5, 1.5, '#a9805a').noto(.1).kami(.46, R.atsu).denki(.86); R.isu(.32, .75); },
    office: function (R) { migi(R, 'aku'); R.sofa(.08, 1.8, Math.min(1.5, R.hiro * .76), '#5b7196'); },
    auditor: function (R) { migi(R, 'ueki'); R.taku(.04, 2.6, 1.7, '#a9805a'); R.narabe(koko === 'outside-auditor' ? 4 : 3, -1); },
    contact: function (R) { migi(R, 'aku'); R.sofa(.08, 1.8, .85).sofa(.08 + 1.12 / R.hiro, 1.8, .85, '#8793a6'); },
    chizu: function (R) { migi(R); R.tsukue(.06, 1.5).kami(.05, R.atsu).noto(.26).fairu(.5, R.fu); R.isu(.6, .75, '#8793a6'); },
    note: function (R) { migi(R); var a = R.r() < .5; R.tsukue(.05, 1.5 + R.r() * .25, 1.5, R.r() < .5 ? '#a9805a' : 0); if (R.x0) R.fairu(.05, Math.min(R.fu, 5)).kami(.05 + Math.min(R.fu, 5) * .078 / R.ita.w, R.atsu, .22).denki(.92); else if (a) R.fairu(.06, R.fu).kami(.7, R.atsu); else R.kami(.06, R.atsu).fairu(.4, R.fu); R.isu(R.x0 ? .5 + R.r() * .12 : .3 + R.r() * .14, .75, a ? '#1e5cb3' : '#5b6b86'); },
    404: function () {}, kara: function () {}
  };
  HEYA['outside-auditor'] = HEYA.auditor; HEYA.candidate = HEYA.profile; HEYA['sample-closing'] = HEYA['sample-jsox'] = HEYA.mihon; HEYA.sitemap = HEYA.news = HEYA.chizu; HEYA.tsukue = HEYA.note; HEYA.tana = HEYA['closing-improvement']; HEYA.kaigi = HEYA.auditor; HEYA.isu = HEYA.about; HEYA.iriguchi = HEYA.contact; HEYA.shorui = HEYA.mihon;

  // 何脚も並ぶ部屋は、せまい窓でも並んで見えるだけの幅（m）を取る
  var HIROI = MD.hiroi = { services: 2.7, auditor: 2.7, 'outside-auditor': 3.4, about: 2.4, contact: 2.4, aup: 2.2, 'outside-cfo': 2.2 };
  // 部屋を1つ、(x,y,w,h) に描く。o={heya, akari, ji:字の下の端(px), dai:題の下の端(px), migi:字の右の端(px), tane}
  function heya(g, x, y, w, h, o) {
    var ji = o.ji === undefined ? h * .62 : o.ji, f = HEYA[o.heya] || HEYA.note, mg = o.migi || w * .78, yp = hasami(w / 5.2, h / 2.6, h / 1.4), yx = ((mg + 26 - .12 * w) / .914 + .12 * w) / yp, yoko = w - mg > 300 && w / yp - yx >= 1.1, ppm = yoko ? yp : hasami((h * .944 - ji - 14) / .98, 34, h / 2.6);
    if (HIROI[o.heya]) ppm = Math.min(ppm, w / HIROI[o.heya]);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
    var R = Fude(g, w, h, { ppm: ppm, x0: yoko ? yx : 0, akari: o.akari !== 0, r: tane(o.tane || o.heya || 'a') });
    R.aki = function (x, z) { return R.P(x, 1, z)[0] > mg + 12; }; R.taka = o.daiMigi !== undefined && R.P(R.M - .29, 1, 3)[0] > o.daiMigi + 12 ? 2 : Math.max(.5, (h - (o.dai === undefined ? h * .4 : o.dai) - 18) / ppm); var k = KAZU[o.heya] || [4, 3600, 3, 1]; R.fu = hasami(k[0], 1, 8); R.atsu = hasami(k[1] / 46000, .012, .26); R.mai = hasami(k[3], 0, 5); R.kara(); f(R); g.restore();
  }
  // ガラスとサッシと、石の切り口
  function waku(g, x, y, w, h, A) {
    var f = Math.max(3.65, Math.min(14.6, w * .03)), q = g.createLinearGradient(x, y, x + w, y + h); q.addColorStop(0, A ? 'rgba(255,255,255,0)' : 'rgba(150,185,240,.10)'); q.addColorStop(.42, A ? 'rgba(255,255,255,0)' : 'rgba(150,185,240,.035)'); q.addColorStop(.43, 'rgba(150,185,240,0)'); g.fillStyle = q; g.fillRect(x, y, w, h);
    var M = function (p, c) { g.fillStyle = c; g.beginPath(); p.forEach(function (k, i) { g[i ? 'lineTo' : 'moveTo'](k[0], k[1]); }); g.fill(); }, a = x - f, b = y - f, c = x + w + f, e = y + h + f;
    M([[a, b], [c, b], [x + w, y], [x, y]], A ? '#1a2540' : '#060d1a'); M([[a, b], [x, y], [x, y + h], [a, e]], A ? '#3d4358' : '#0a1426'); M([[c, b], [x + w, y], [x + w, y + h], [c, e]], A ? '#6b675f' : '#14233f'); M([[a, e], [x, y + h], [x + w, y + h], [c, e]], A ? '#b3a27c' : '#1b2c4c');
    var t = Math.max(1.5, f * .36); g.strokeStyle = '#070e1c'; g.lineWidth = t; g.strokeRect(x + t / 2, y + t / 2, w - t, h - t); g.strokeStyle = A ? 'rgba(255,240,208,.55)' : 'rgba(110,140,190,.22)'; g.lineWidth = 1; g.strokeRect(a + .5, b + .5, c - a - 1, e - b - 1);
  }
  var suna; // 石の粒。縞を防ぐ
  function tsubu(g, W, H, al) { if (!suna) { suna = yoso('canvas'); suna.width = suna.height = 146; var q = suna.getContext('2d'), I = q.createImageData(146, 146), r = tane('suna'); for (var i = 0; i < I.data.length; i += 4) { var v = r() * 255; I.data[i] = v * .8; I.data[i + 1] = v * .9; I.data[i + 2] = v; I.data[i + 3] = 26; } q.putImageData(I, 0, 0); } g.save(); g.globalAlpha = al; g.fillStyle = g.createPattern(suna, 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }
  function kanban(w, h, k) { var c = yoso('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.style.width = w + 'px'; c.style.height = h + 'px'; var g = c.getContext('2d'); g.scale(k, k); c.g = g; return c; }
  var DPR = function () { return Math.min(2, window.devicePixelRatio || 1); };

  // 夜の壁。mado＝[{x,y,w,h,heya,akari,…}]。壁（明かりの消えた窓まで）の1枚と、窓ごとの明かりの1枚を返す
  function kabe(W, H, mado, o) {
    o = o || {}; var k = DPR(), c = kanban(W, H, W * H * k * k > 5e6 ? 1 : k), g = c.g, q = g.createLinearGradient(0, 0, 0, H), sora = { yoru: ['#081222', '#0e1b34'], yoake: ['#101f3d', '#33466b'], shirami: ['#22365c', '#7488a8'], ao: ['#081a38', '#123464'] }[o.sora || 'yoru'];
    q.addColorStop(0, sora[0]); q.addColorStop(1, sora[1]); g.fillStyle = q; g.fillRect(0, 0, W, H); tsubu(g, W, H, .5);
    (o.meji || []).forEach(function (m) { g.fillStyle = 'rgba(3,8,18,.62)'; g.fillRect(m[0], m[1], m[2], m[3]); g.fillStyle = 'rgba(150,180,230,.09)'; g.fillRect(m[0] + (m[2] < m[3] ? m[2] : 0), m[1] + (m[2] < m[3] ? 0 : m[3]), m[2] < m[3] ? 1 : m[2], m[2] < m[3] ? m[3] : 1); });
    mado.forEach(function (m) { if (m.ana) { waku(g, m.x, m.y, m.w, m.h, 1); g.clearRect(m.x, m.y, m.w, m.h); return; } heya(g, m.x, m.y, m.w, m.h, Object.assign({}, m, { akari: 0 })); waku(g, m.x, m.y, m.w, m.h, 0); });
    var A = mado.map(function (m) {
      if (m.akari === undefined || m.kesu) return null; var n = Math.min(146, m.w * .34), a = kanban(m.w + n * 2, m.h + n * 2, m.w * m.h * k * k > 5e6 ? 1.4 : k), h = a.g; a.className = 'md-akari' + (m.akari ? '' : ' kie'); a.style.left = m.x - n + 'px'; a.style.top = m.y - n + 'px';
      h.save(); h.shadowColor = 'rgba(255,228,178,.62)'; h.shadowBlur = n * .92 * (a.width / (m.w + n * 2)); h.fillStyle = '#fff'; h.fillRect(n, n, m.w, m.h); h.shadowBlur *= .3; h.globalAlpha = .55; h.fillRect(n, n, m.w, m.h); h.restore();
      heya(h, n, n, m.w, m.h, Object.assign({}, m, { akari: 1 })); waku(h, n, n, m.w, m.h, 1); return a;
    });
    return { kabe: c, akari: A };
  }
  MD.tomosu = function (el, on) { var a = el && (el.mdAkari || (el.classList && el.classList.contains('md-akari') ? el : null)); if (a) a.classList.toggle('kie', !on); if (el && el.setAttribute && a !== el) el.setAttribute('data-akari', on ? '1' : '0'); };
  // どのページでも使える壁。<div data-kabe data-sora="yoru"><a data-mado="部屋の名" data-akari="1">…</a>…</div>
  MD.kabe = function (oya, o) {
    var W = oya.clientWidth, H = oya.clientHeight; if (W < 8 || H < 8) return; var q = oya.getBoundingClientRect(), E = $$('[data-mado]', oya), mado = E.map(function (e) { var b = e.getBoundingClientRect(), s = 0; Array.from(e.children).forEach(function (c) { if (c.tagName !== 'CANVAS' && c.offsetHeight) s = Math.max(s, c.getBoundingClientRect().bottom - b.top); }); return { x: b.left - q.left - oya.clientLeft, y: b.top - q.top - oya.clientTop, w: b.width, h: b.height, heya: e.getAttribute('data-mado'), tane: e.getAttribute('data-mado') + (e.getAttribute('href') || ''), akari: e.getAttribute('data-akari') === '0' ? 0 : 1, ji: hasami(s || b.height * .3, b.height * .2, b.height * .8), dai: hasami(s || b.height * .3, b.height * .2, b.height * .8), migi: b.width * .7 }; });
    var K = kabe(W, H, mado, Object.assign({ sora: oya.getAttribute('data-sora') || 'yoru' }, o)), f = $('.md-e', oya) || yoso('div', 'md-e'); f.textContent = ''; f.setAttribute('aria-hidden', 'true'); f.appendChild(K.kabe); K.akari.forEach(function (a, i) { if (a) { f.appendChild(a); E[i].mdAkari = a; } }); oya.insertBefore(f, oya.firstChild); oya.classList.add('md-aru'); return K;
  };

  // ── 窓の並び（横73・縦5）。data-narabi="ima"（いまの1つ）か "45,91" か "1-45,91"。数は、左上から数えた番号 ──
  MD.narabi = function (el, bun) {
    bun = bun || el.getAttribute('data-narabi') || 'ima'; var W = el.clientWidth, c = W / 73, tate = c * 1.46, H = tate * 5; if (W < 40) return; var k = DPR(), cv = $('canvas', el), n = kanban(W, H, k), g = n.g, on = {}, ku = ima(); if (cv) cv.remove();
    bun.split(',').forEach(function (s) { s = s.trim(); if (s === 'ima') on[ku] = 2; else { var q = s.split('-').map(Number); for (var i = q[0]; i <= (q[1] || q[0]); i++) on[i - 1] = q[1] ? 1 : 2; } });
    for (var i = 0; i < 365; i++) { var x = (i % 73) * c, y = (i / 73 | 0) * tate, a = Math.max(.7, c * .16), w = c - a * 2, h = tate - a * 2.6; if (on[i]) { g.save(); if (on[i] === 2) { g.shadowColor = 'rgba(255,226,170,.95)'; g.shadowBlur = c * 1.3 * k; } var q = g.createLinearGradient(0, y, 0, y + tate); q.addColorStop(0, '#fffaf0'); q.addColorStop(1, '#f5dfa8'); g.globalAlpha = on[i] === 2 ? 1 : .72; g.fillStyle = q; g.fillRect(x + a, y + a, w, h); g.restore(); } else { g.fillStyle = i % 7 === 3 ? '#15233f' : '#121f39'; g.fillRect(x + a, y + a, w, h); g.fillStyle = 'rgba(140,170,220,.10)'; g.fillRect(x + a, y + a, w, 1); } }
    el.appendChild(n); return n;
  };

  // ── 頭：窓と壁を描いて、送ると近づく ──────────────────────
  var atama = $('.d-atama'), hon = $('.d-hon'), owari = $('.d-kanren') || $('.d-cta') || $('.d-tsugi'), tsugi = $('.d-tsugi'), cta = $('.d-cta') || (koko === 'index' && $('main .soudan')), md = null, waru = 0, ake = null;   // ake＝幕開けの明かり（動いている間だけ入る）
  if (atama) { var men0 = yoso('div', 'd-mado'); men0.setAttribute('aria-hidden', 'true'); atama.insertBefore(men0, atama.firstChild); }
  function egaku() {
    if (!atama) return; var q = atama.getBoundingClientRect(), b = $('.d-mado', atama).getBoundingClientRect(), W = root.clientWidth, H = Math.max(q.height, innerHeight), ji = 0, dai = 0, migi = 0, dm = 0, rg = d.createRange();
    $$(':scope > :is(.d-label, .d-dai, .d-dai2, .d-en, .d-lead)', atama).forEach(function (e) { rg.selectNodeContents(e); var t = rg.getBoundingClientRect(), le = e.classList.contains('d-lead'); ji = Math.max(ji, (le ? e.getBoundingClientRect().bottom - parseFloat(getComputedStyle(e).paddingBottom) : t.bottom) - b.top); if (!le) dai = Math.max(dai, t.bottom - b.top); var w = d.createTreeWalker(e, 4), n; while ((n = w.nextNode())) if (n.nodeValue.trim() && !n.parentElement.closest('details:not([open]) > :not(summary)')) { rg.selectNodeContents(n); Array.from(rg.getClientRects()).forEach(function (q) { if (le) migi = Math.max(migi, q.right - b.left); else dm = Math.max(dm, q.right - b.left); }); } });
    var m = { x: b.left - q.left, y: b.top - q.top, w: b.width, h: b.height, heya: HEYA[koko] ? koko : 'note', tane: koko, akari: koko === '404' ? 0 : 1, ana: koko !== '404', ji: ji, dai: dai, daiMigi: dm, migi: migi || dm }, c = W / 73, sp = W < 1024, M = [m], g = sp ? c * 3 : c * 3, r = tane(koko + 'tonari'), na = Object.keys(HEYA), x;
    for (x = m.x + m.w + g; x < W; x += m.w + g) M.push({ x: x, y: m.y, w: m.w, h: m.h, heya: na[r() * 18 | 0], tane: 'm' + x, kesu: 1, ji: m.h * .68, dai: m.h * .3, migi: m.w * .7 });
    for (x = m.x - g - m.w; x + m.w > 0; x -= m.w + g) M.push({ x: x, y: m.y, w: m.w, h: m.h, heya: na[r() * 18 | 0], tane: 'h' + x, kesu: 1, ji: m.h * .68, dai: m.h * .3, migi: m.w * .55 });
    var meji = [[0, m.y - 29, W, 2], [0, m.y + m.h + 27, W, 2]]; M.forEach(function (t) { meji.push([t.x + t.w + g / 2 - 1, 0, 2, H]); });
    var K = kabe(W, H, M, { meji: meji, sora: atama.getAttribute('data-sora') || root.getAttribute('data-sora') }), f = $('.md-e', atama), hatsu = !f; if (!f) { f = yoso('div', 'md-e'); f.setAttribute('aria-hidden', 'true'); atama.insertBefore(f, atama.firstChild); } f.textContent = ''; f.style.height = H + 'px'; f.appendChild(K.kabe); if (K.akari[0]) f.appendChild(K.akari[0]);
    var jou = function (a, n, zen) { var t = hasami(a * zen / Math.max(8, zen - n), 1, zen - 1); return t; }, HH = q.height > innerHeight + 24 ? q.height : innerHeight, ox = jou(m.x, m.w, W), oy = jou(m.y, m.h, HH);
    md = { e: f, akari: K.akari[0], W: W, D: Math.max(120, innerHeight * .2), k: q.height > innerHeight + 24 ? 0 : 1, S: Math.min(4, Math.max((ox + 16) / (ox - m.x), (W - ox + 16) / (m.x + m.w - ox), (oy + 16) / (oy - m.y), (HH - oy + 16) / (m.y + m.h - oy))) }; f.style.transformOrigin = ox + 'px ' + oy + 'px'; MD.atama = md;
    // 部屋の絵が出きってから、下に敷いた地を外す（時計で待つと、遅い機械で地が先に抜けて白く見える）
    if (hatsu && ugoki() && scrollY < 8 && f.animate) { ake = f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 730, easing: 'cubic-bezier(.16,.84,.22,1)' }); ake.onfinish = function () { ake = null; atama.classList.add('md-aru'); }; } else if (!ake) atama.classList.add('md-aru');
    miru();
  }

  // ── 送るたびに見る所は、ここ1つ ──────────────────────────
  var S2 = $$('.d-hon > .s2'), DAN = $$('.d-hon .b-dan > li'), jyou = {}, matsu = 0, tou = null, kiru = 0;
  function shirushi(k, v) { if (jyou[k] === v) return; jyou[k] = v; if (v === false || v === null) root.removeAttribute('data-' + k); else root.setAttribute('data-' + k, v === true ? '' : v); if (k === 'ba' || k === 'uku') { root.setAttribute('data-kiri', ''); clearTimeout(kiru); kiru = setTimeout(function () { root.removeAttribute('data-kiri'); }, 73); } }   // 夜と部屋の境目では、帯の字と地を同時に替える
  function miru() {
    matsu = 0; var y = Math.max(0, scrollY), vh = innerHeight, ug = ugoki(), p = 0, kie = false, ba = 'yoru', u = y > 8;
    if (atama) {
      p = md && ug ? hasami(y / md.D, 0, 1) : y > atama.offsetHeight * .5 ? 1 : 0;
      if (ake && p) ake.finish();
      if (md) { var s = ug ? 1 / (1 - p * (1 - 1 / md.S)) : 1; md.e.style.transform = ug && p ? 'translate3d(0,' + (md.k ? y : 0) + 'px,0) scale(' + s.toFixed(4) + ')' : ''; md.e.style.visibility = ug && p >= 1 ? 'hidden' : ''; if (md.akari && ug) md.akari.style.opacity = p > .3 ? Math.max(0, 1 - (p - .3) / .6).toFixed(3) : ''; }
      var ch = !ug || !md || p <= .04 ? null : p < 1 ? '1' : '2'; if (atama.mdCh !== ch) { atama.mdCh = ch; if (ch) atama.setAttribute('data-chikai', ch); else atama.removeAttribute('data-chikai'); }
      var e = owari ? owari.getBoundingClientRect().top : 1e6, l = hon ? hon.getBoundingClientRect().bottom - parseFloat(getComputedStyle(hon).paddingBottom) : 1e6;
      kie = p >= 1 && l < vh * .5 && e < vh * .88; ba = p > .55 && !kie && e > 58 ? 'heya' : 'yoru'; if (ug ? false : y < atama.offsetHeight * .5) ba = 'yoru';
      shirushi('tou', !!tou && p >= 1 && e > vh * .62); S2.forEach(function (x) { x.classList.toggle('kie', x.getBoundingClientRect().bottom < vh * .42); }); DAN.forEach(function (x) { x.classList.toggle('kie', x.getBoundingClientRect().bottom < vh * .5); }); if (tou) tou.forEach(function (a, i) { a.classList.toggle('kie', S2[i].classList.contains('kie')); });
      if (tsugi) tsugi.classList.toggle('tsuku', !ug || tsugi.getBoundingClientRect().top < vh * .8);
    }
    if (cta) { var c = cta.getBoundingClientRect(); shirushi('soudan', c.top < vh - 60 && c.bottom > 60 && c.height > 0); }
    shirushi('uku', u); shirushi('ba', ba); shirushi('kie', kie);
  }
  function yotei() { if (!matsu) matsu = requestAnimationFrame(miru); }
  addEventListener('scroll', yotei, { passive: true });

  // 消灯の幕、塔、目次の開け閉め
  if (hon) { var maku = yoso('div', 'md-maku'); maku.setAttribute('aria-hidden', 'true'); $('main').insertBefore(maku, $('main').firstChild); }
  var setsu = S2.filter(function (s) { return s.id && $('.s-midashi', s); });
  if (setsu.length > 2 && setsu.length === S2.length) {
    var t = yoso('div', 'md-tou', d.body); tou = setsu.map(function (s) { var a = yoso('a', '', t); a.tabIndex = -1; yoso('span', '', a).textContent = $('.s-midashi', s).firstChild ? Array.from($('.s-midashi', s).childNodes).filter(function (n) { return !(n.classList && (n.classList.contains('s-en') || n.classList.contains('s-bangou'))); }).map(function (n) { return n.textContent; }).join('') : ''; return a; }); t.setAttribute('aria-hidden', 'true');
    var hiro = matchMedia('(min-width: 1024px)'), osu = function () { tou.forEach(function (a, i) { if (hiro.matches) a.href = '#' + setsu[i].id; else a.removeAttribute('href'); }); }; osu(); hiro.addEventListener('change', osu);   // せまい画面では、見るだけの印
    if (KS.yomi) KS.yomi(function (o) { tou.forEach(function (a, i) { if (setsu[i].id === o.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
  }
  var mk = $('.d-mokuji'), ol = mk && $('ol', mk);
  if (ol) { var mb = yoso('button', 'md-mokuji-b'); mb.type = 'button'; ol.id = ol.id || 'mokuji-ol'; mb.setAttribute('aria-controls', ol.id); mb.setAttribute('aria-expanded', 'false'); mb.innerHTML = '<span>目次</span><i class="md-ake" aria-hidden="true"></i>'; mk.insertBefore(mb, ol); var toji = function (on) { mk.toggleAttribute('data-aku', on); mb.setAttribute('aria-expanded', String(on)); }; mb.addEventListener('click', function () { toji(!mk.hasAttribute('data-aku')); }); ol.addEventListener('click', function (e) { if (e.target.closest('a')) toji(false); }); }

  // 隣の窓：次のページの部屋を、うすく描いておく
  function tonari() { if (!tsugi) return; var a = $('a', tsugi); if (!a) return; var w = a.clientWidth, h = a.clientHeight, b = a.getBoundingClientRect(), s = 0, m = 0; Array.from(a.children).forEach(function (c) { if (c.tagName === 'CANVAS') return; var q = c.getBoundingClientRect(); s = Math.max(s, q.bottom - b.top); Array.from(c.querySelectorAll('.nb')).concat(c).forEach(function (n, i, A) { if (A.length === 1 || n !== c) m = Math.max(m, n.getBoundingClientRect().right - b.left); }); }); var c = $('canvas', a); if (c) c.remove(); c = kanban(w, h, DPR()); var na = a.getAttribute('data-p') || ''; heya(c.g, 0, 0, w, h, { heya: HEYA[na] ? na : 'note', tane: na, ji: s, dai: s, daiMigi: m, migi: m }); c.setAttribute('aria-hidden', 'true'); c.style.cssText = ''; a.insertBefore(c, a.firstChild); a.style.background = 'none'; }

  // 入りきらない表だけ、横に送れるようにする
  function hyou() { $$('.b-hyou').forEach(function (b) { b.removeAttribute('data-yoko'); var t = $('table', b); if (t && t.scrollWidth > b.clientWidth + 2) b.setAttribute('data-yoko', ''); }); }

  // ── メニュー：ビル1棟と、全部のページの題 ───────────────────
  var mn = $('#menyu'), mb2 = $('.ue-menyu');
  if (mn && mb2) {
    var fuda = $('.mn-fuda', mn), na = {}, moji = $('.ue-menyu-m', mb2), biru = $('.mn-tou', mn), saki = $$('.mn-ichiran a', mn), kb = $('#mn-kekka'), ku2 = $('#sagasu'), tg = $('#mn-tsugeru');
    saki.forEach(function (a) { na[a.getAttribute('data-p')] = a; }); var mado = $$('.mn-mado', mn), madoP = {}; mado.forEach(function (i) { madoP[i.getAttribute('data-mado-p')] = i; });
    mb2.setAttribute('role', 'button'); mb2.setAttribute('aria-expanded', 'false'); mb2.setAttribute('aria-controls', 'menyu');
    var hoka = function () { return $$('main, footer, .skip'); }, moto = fuda.textContent;
    var akeru = function (on, modosu) { if (on) shirushi('menyu', true); else shirushi('menyu', null); mb2.setAttribute('aria-expanded', String(on)); moji.textContent = on ? '閉じる' : 'メニュー'; hoka().forEach(function (e) { e.inert = on; }); if (on) { shirushi('ba', 'yoru'); mn.scrollTop = 0; } else { yotei(); if (modosu) mb2.focus(); } d.dispatchEvent(new CustomEvent('md:menyu', { detail: on })); };
    mb2.addEventListener('click', function (e) { e.preventDefault(); akeru(!root.hasAttribute('data-menyu'), 1); }); mb2.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); mb2.click(); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.hasAttribute('data-menyu')) akeru(false, 1); });
    $$('.ue a:not(.ue-menyu)').concat(saki).forEach(function (a) { a.addEventListener('click', function () { if (a.hash && a.pathname === location.pathname) akeru(false); }); });
    // 題と窓は、同じものの両側
    var mie = function (p) { mado.forEach(function (i) { i.classList.toggle('mie', i.getAttribute('data-mado-p') === p); }); fuda.textContent = p ? p === '404' ? '' : (na[p] ? na[p].textContent : '') : moto; };
    mn.addEventListener('pointerover', function (e) { var a = e.target.closest && (e.target.closest('.mn-mado') || e.target.closest('a[data-p]')); mie(a ? a.getAttribute('data-mado-p') || a.getAttribute('data-p') : null); }); mn.addEventListener('focusin', function (e) { var a = e.target.closest('a[data-p]'); mie(a ? a.getAttribute('data-p') : null); });
    biru.addEventListener('click', function (e) { var i = e.target.closest('.mn-mado'), p = i && i.getAttribute('data-mado-p'); if (!p || !na[p]) return; if (matchMedia('(hover: hover)').matches) na[p].click(); else { mie(p); fuda.textContent = ''; var a = yoso('a', '', fuda); a.href = na[p].getAttribute('href'); a.textContent = na[p].textContent; a.style.cssText = 'color:inherit;display:inline-flex;align-items:center;min-height:44px'; } });
    var yonda = function (L) { L.forEach(function (p) { if (madoP[p] && p !== koko) madoP[p].classList.add('kie'); }); }; d.addEventListener('ks:yonda', function (e) { yonda(e.detail); }); if (KS.yonda) yonda(KS.yonda());
    // スマホでは、階ごとに開け閉めする
    $$('.mn-kumi', mn).forEach(function (s, i) { var h = $('.mn-h', s), u = $('ul', s), b = yoso('button'); b.type = 'button'; b.innerHTML = '<span></span><i class="md-ake" aria-hidden="true"></i>'; b.firstChild.textContent = h.textContent; u.id = 'mn-u' + i; b.setAttribute('aria-controls', u.id); var on = !!$('[aria-current]', u) || (koko === 'index' && !i), st = function (v) { s.classList.toggle('aku', v); b.setAttribute('aria-expanded', String(v)); }; b.addEventListener('click', function () { st(!s.classList.contains('aku')); });
      var hiroi = matchMedia('(min-width: 1024px)'), kae = function () { if (hiroi.matches) { if (b.parentNode) { h.textContent = b.firstChild.textContent; } } else { h.textContent = ''; h.appendChild(b); st(on); } }; kae(); hiroi.addEventListener('change', kae); });
    // 探す：当たったページの窓だけが灯る
    var ban = 0, sagasu = function () {
      var v = ku2.value.trim(), b = ++ban; if (!v || !KS.sagasu) { biru.classList.remove('sagashi'); mn.classList.remove('atatta'); kb.hidden = true; kb.textContent = ''; tg.textContent = ''; return; }
      KS.sagasu(v, 60).then(function (L) { if (b !== ban) return; var mita = {}; L.forEach(function (x) { var p = x.na || x.href.split('.')[0]; mita[p] = 1; }); mado.forEach(function (i) { i.classList.toggle('atari', !!mita[i.getAttribute('data-mado-p')]); }); biru.classList.add('sagashi'); kb.textContent = ''; kb.hidden = false; var n = Object.keys(mita).length; mn.classList.toggle('atatta', n > 0); tg.textContent = n ? n + 'ページが見つかりました。' : '見つかりませんでした。'; if (!n) { yoso('li', '', kb).textContent = '見つかりませんでした。別の言葉でお探しください。'; return; }
        L.slice(0, 6).forEach(function (x) { var a = yoso('a', '', yoso('li', '', kb)), s = yoso('span', '', a); a.href = x.href; a.setAttribute('data-p', x.na || ''); s.textContent = x.dai; if (x.setsu && x.setsu !== x.dai) yoso('small', '', s).textContent = x.setsu; });
      }, function () { if (b !== ban) return; kb.hidden = false; kb.textContent = ''; yoso('li', '', kb).textContent = 'いまは探せません。下の一覧からお選びください。'; });
    };
    ku2.addEventListener('input', function () { clearTimeout(waru); waru = setTimeout(sagasu, 146); }); $('.mn-sagasu', mn).addEventListener('submit', function (e) { e.preventDefault(); sagasu(); var a = $('a', kb); if (a && !kb.hidden) a.focus(); });
    MD.menyu = akeru;
  }

  // ── 相談の欄：書けた欄から、窓の明かりが消えていく ────────────────
  var form = $('#askForm');
  if (form && KS.fomu) {
    var ran = {}; $$('.f-ran', form).forEach(function (r) { ran[r.getAttribute('data-ran')] = r; }); var oya = function (el) { return el.closest('.f-ran'); };
    MD.fomu = KS.fomu(form, { kawatta: function (s) { Object.keys(ran).forEach(function (k) { var v = (s.atai[k] || '').trim(), yoi = k === 'message' ? v.length >= 5 : k === 'email' ? /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) : !!v; ran[k].classList.toggle('kaita', yoi); }); d.dispatchEvent(new CustomEvent('md:fomu', { detail: s })); }, machigai: function (el) { oya(el).classList.add('machigai'); }, naotta: function (el) { oya(el).classList.remove('machigai'); }, haitta: function () {}, okurenai: function () { d.dispatchEvent(new CustomEvent('md:okurenai')); } });
  }

  // ── 題のアイコン：4つの窓。読み進むと1つずつ消え、読み終えると、次の窓が1つだけ灯る ──
  var ic = $('link[rel="icon"]'), icN = -1; function icon(n) { if (!ic || n === icN) return; icN = n; var M = [[14.6, 10.95], [40.15, 10.95], [14.6, 40.15], [40.15, 40.15]], t = ''; M.forEach(function (m, i) { var on = n < 0 ? i === 3 : i >= 4 - n; t += '<path fill="' + (on ? '#ffeec4' : '#22355a') + '" d="M' + m[0] + ' ' + m[1] + 'h18.25v21.9h-18.25z"/>'; }); ic.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 73 73"><rect width="73" height="73" rx="7.3" fill="#0a1427"/>' + t + '</svg>'); }
  if (hon && S2.length && KS.yomi) KS.yomi(function (o) { icon(o.wariai >= .985 ? -2 : 4 - Math.floor(o.wariai * 4)); });

  // ── ページの切り替わり：押した所の明かりだけが、最後まで残る ──────────
  var oshita = null; d.addEventListener('click', function (e) { oshita = e.target.closest ? e.target.closest('a[href]') : null; }, true);
  addEventListener('pageswap', function (e) { if (e.viewTransition && oshita && !oshita.closest('.ue') && ugoki()) { var b = oshita.getBoundingClientRect(); if (b.height < innerHeight * .6) oshita.style.viewTransitionName = 'oshita'; } if (e.viewTransition && !ugoki()) e.viewTransition.skipTransition(); });
  addEventListener('pagereveal', function (e) { if (e.viewTransition && !ugoki()) e.viewTransition.skipTransition(); }); addEventListener('pageshow', function (e) { if (e.persisted) { $$('a').forEach(function (a) { a.style.viewTransitionName = ''; }); if (root.hasAttribute('data-menyu') && MD.menyu) MD.menyu(false); yotei(); } });

  // ── 図の窓は、見えたときに、左から1つずつ灯る ──────────────────
  var zu = $$('.z-oya'), mieta = function (z) { z.classList.add('mie'); };
  if (zu.length && window.IntersectionObserver) { var io = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { mieta(x.target); io.unobserve(x.target); } }); }, { threshold: .4 }); zu.forEach(function (z) { io.observe(z); }); } else zu.forEach(mieta);

  // ── 描く時機。文字が先、絵は後から ───────────────────────
  function zenbu() { hyou(); egaku(); tonari(); $$('[data-kabe]').forEach(function (e) { MD.kabe(e); }); $$('[data-narabi]').forEach(function (e) { MD.narabi(e); }); d.dispatchEvent(new CustomEvent('md:egaita')); }
  var hajimeta = 0; function hajime() { if (hajimeta) return; hajimeta = 1; requestAnimationFrame(function () { setTimeout(zenbu, 0); }); }
  yotei(); hyou(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(hajime); setTimeout(hajime, 900);
  var haba = innerWidth, taka = innerHeight, tm = 0; addEventListener('resize', function () { yotei(); if (innerWidth === haba && Math.abs(innerHeight - taka) < 146) return; clearTimeout(tm); tm = setTimeout(function () { haba = innerWidth; taka = innerHeight; zenbu(); }, 219); });
  d.addEventListener('ks:ugoki', function () { if (md) { md.e.style.transform = ''; md.e.style.visibility = ''; if (md.akari) md.akari.style.opacity = ''; } yotei(); });
  d.addEventListener('toggle', function (e) { if (!e.target.closest) return; if (e.target.closest('.d-hon')) yotei(); if (e.target.closest('.d-atama')) setTimeout(egaku, 380); }, true);
})();
