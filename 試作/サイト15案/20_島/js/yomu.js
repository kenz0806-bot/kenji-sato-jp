/* 読む側の全ページ：頭の島の材料・名・図の水・触れると応える所。島は js/shima.js、共通の動きは js/kihon.js */
(function () {
  'use strict';
  var Y = window.YOMU = { dougu: {} };
  // 頭の島の材料。M は書き出しの時に、ページの中身の数から作ったもの（kata/yomu.mjs の KATACHI）。x は幅、y は題の上まで（スマホは文と題の間）を1とした割合
  Y.zairyou = function (z, M, na) {
    var hi = z.w > 760, W = z.w, F = z.tana ? z.tana.y : z.h, o = z.oka[0], L = hi ? M.p : M.s, D = hi ? M.dp : M.ds, C = (hi ? M.op : M.os) || [12, 9, 14, 1.24], u = hi ? Math.max(.7, Math.min(1.25, W / 1440)) : W / 390, t0 = 1e9, b0, b1;
    z.fuchi = z.fuchi.filter(function (q) { return q.y > 80; }); z.fuchi.forEach(function (q) { if (q.y > 160) t0 = Math.min(t0, q.y); q.s = 6; q.d = 1.5; q.k = 1; if (hi && q.y < 160) { q.s = 5; q.d = 3; q.k = .9; } });
    z.fuchi.push({ x: -90, y: -90, w: W + 180, h: hi ? 146 : 122, d: -1, s: hi ? 7 : 9 });
    b0 = hi ? 0 : o.y + o.h + 34; b1 = hi ? t0 : t0 - 26;
    var X = function (v) { return v * W; }, V = function (v) { return v > 1 && hi ? t0 + (v - 1) * (F - t0) : b0 + v * (b1 - b0); };
    o.A = C[0]; o.s = C[1]; o.fuchi = C[2]; o.k = C[3]; if (C[4]) o.t = C[4]; z.ryou = 0; z.mine = []; z.na = [];
    L.forEach(function (q, i) {
      var h = na && na(q, i) || { w: 0, h: 0 }, w = Math.max(q[2] * (q[2] < 1.3 ? W : u), q[8] ? 0 : h.w), t = Math.max(q[3] * u, h.h), x = X(q[0]), y = V(q[1]);
      if (h.w && !q[8]) x = Math.max(h.w / 2 + 12, Math.min(W - h.w / 2 - 12, x));
      z.oka.push({ x: x - w / 2, y: y - t / 2, w: w, h: t, t: q[4], A: q[5] || 8, s: q[6] || 6, fuchi: 0, k: q[9] || 1.2 }); z.na.push({ x: q[10] ? X(q[10]) : x, y: q[11] ? V(q[11]) : y, w: w, h: t, i: i });
    });
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; z.oka.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x + q.w); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y + q.h); });
    z.dodai = D ? { x: X(D[0]), y: V(D[1]), a: D[2] * W, b: D[3] * (b1 - b0), t: D[4], s: D[5] || 14, yama: D[6] } : { x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: (x1 - x0) * .45, b: (y1 - y0) * .5, t: hi ? 6 : 5, s: hi ? 15 : 11 };
    return z;
  };
  if (typeof document === 'undefined') return;
  var d = document, K = window.SHIMA20, KS = window.KS, S = window.Shima, e = d.getElementById('y-shima'), M = e ? JSON.parse(e.textContent) : null;
  if (!K || !S) return;
}());
