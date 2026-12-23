/* 読む側の全ページ：頭の島の材料・名・図の水・触れると応える所。島は js/shima.js、共通の動きは js/kihon.js */
(function () {
  'use strict';
  var Y = window.YOMU = { dougu: {} };
  // 頭の島の材料。M は書き出しの時に、ページの中身の数から作ったもの（kata/yomu.mjs の KATACHI）。x は幅、y は題の上まで（スマホは文と題の間）を1とした割合
  Y.zairyou = function (z, M, na) {
    var hi = z.w > 760, W = z.w, F = z.tana ? z.tana.y : z.h, o = z.oka[0], L = hi ? M.p : M.s, D = hi ? M.dp : M.ds, C = (hi ? M.op : M.os) || [11, 12, 16, 1.2], u = hi ? Math.max(.7, Math.min(1.25, W / 1440)) : W / 390, t0 = 1e9, b0, b1;
    z.fuchi.forEach(function (q) { if (q.y > 160) t0 = Math.min(t0, q.y); q.s = hi ? M.fs || 9 : 7; });
    b0 = hi ? 0 : o.y + o.h + 30; b1 = hi ? F : t0 - 18;
    var X = function (v) { return v * W; }, V = function (v) { return b0 + v * (b1 - b0); };
    o.A = C[0]; o.s = C[1]; o.fuchi = C[2]; o.k = C[3]; if (C[4]) o.t = C[4]; z.ryou = 0; z.mine = []; z.na = [];
    L.forEach(function (q, i) {
      var h = na && na(q, i) || { w: 0, h: 0 }, w = Math.max(q[2] * (q[2] < 1 ? W : u), h.w), t = Math.max(q[3] * (q[3] < 1 ? b1 - b0 : u), h.h), x = X(q[0]), y = V(q[1]);
      if (h.w && !q[8]) x = Math.max(h.w / 2 + 14, Math.min(W - h.w / 2 - 14, x));
      z.oka.push({ x: x - w / 2, y: y - t / 2, w: w, h: t, t: q[4], A: q[5] || 8, s: q[6] || 6, fuchi: 0, k: q[9] || 1.2 }); z.na.push({ x: x, y: y, w: w, h: t, i: i });
    });
    z.dodai = D ? { x: X(D[0]), y: V(D[1]), a: D[2] * W, b: D[3] * (b1 - b0), t: D[4], s: D[5] || 13, yama: D[6] } : { x: o.x + o.w / 2, y: o.y + o.h / 2, a: o.w * .4, b: o.h * .4, t: 2, s: 12 };
    return z;
  };
  if (typeof document === 'undefined') return;
  var d = document, K = window.SHIMA20, KS = window.KS, S = window.Shima, e = d.getElementById('y-shima'), M = e ? JSON.parse(e.textContent) : null;
  if (!K || !S) return;
}());
