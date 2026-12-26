/* 器。節の字数の列から、回転体のガラスの器を1つ描く（1節が1段。半径も高さも 9.1×字数の立方根）。
   UT.katachi([字数…], 選) → 形　　UT.yaku(形, 選) → 濃さの画素　　UT.egaku(canvas, 形, 選) → canvas に描く
   色は光の1色だけで、濃さ（α）が「うしろの明るさが、どれだけ変わるか」。CSS の mix-blend-mode: difference で重ねると、
   闇の上では縁が白く、明るい面の上では縁が黒くなる。水面の高さが y=0、下が正。ふちは水面の fuchi 上 */
(function (g) {
  'use strict';
  var K = 9.1;
  function katachi(kazu, o) {
    o = o || {}; var b = o.bai || 1, k = (o.k || K) * b, r = kazu.map(function (n) { return k * Math.cbrt(Math.max(1, n)); }), sakai = [], y = 0;
    r.forEach(function (a) { y += a; sakai.push(y); });
    var w = [];                                                        // 段と段のつなぎ。太さの差が大きいほど、長くなだらかに
    for (var j = 0; j < r.length - 1; j++) w.push(Math.min(r[j] * .47, r[j + 1] * .47, 7 * b + Math.abs(r[j + 1] - r[j]) * .62));
    return { r: r, w: w, sakai: sakai, H: y, fuchi: o.fuchi === undefined ? 58 : o.fuchi, t: o.kabe || 7, soko: o.soko || 15, R: Math.max.apply(null, r) };
  }
  // 高さ y の、外の半径と傾き、内の半径と傾き
  function han(F, y, a) {
    var r = F.r, s = F.sakai, n = r.length, i = 0, t = F.t, H = F.H; while (i < n - 1 && y > s[i]) i++;
    var R = r[i], D = 0;
    for (var j = Math.max(0, i - 1); j <= Math.min(n - 2, i); j++) {
      var w = F.w[j], d = r[j + 1] - r[j], u = (y - s[j] + w) / (2 * w);
      if (u > 0 && u < 1) { R = r[j] + d * u * u * u * (10 - 15 * u + 6 * u * u); D = d * 30 * u * u * (1 - u) * (1 - u) / (2 * w); }
    }
    var Ri = R - t * Math.sqrt(1 + D * D * .5), Di = D, k = Math.min(16, r[n - 1] * .34);
    if (y > H - k) { var c = Math.min(.995, (y - H + k) / k), e = Math.sqrt(1 - c * c); R -= k * (1 - e); D = -c / e; }                         // 底の角
    var kb = Math.min(22, r[n - 1] * .42), yb = H - F.soko;                                                                                     // 内の底の角
    if (y > yb) { Ri = 0; Di = 0; } else if (y > yb - kb) { var c2 = Math.min(.995, (y - yb + kb) / kb), e2 = Math.sqrt(1 - c2 * c2); Ri -= kb * (1 - e2); Di = -c2 / e2; }
    var yf = y + F.fuchi; if (yf < t / 2) { var q = Math.sqrt(Math.max(0, t * t / 4 - (t / 2 - yf) * (t / 2 - yf))), m = R - t / 2, dq = q > .2 ? (t / 2 - yf) / q : 6; R = m + q; Ri = m - q; D = Math.min(6, dq); Di = -D; }   // ふちの丸み
    a[0] = R; a[1] = D; a[2] = Math.max(0, Ri); a[3] = Di;
  }
  var d = [0, 0, 1], nx = 0, ny = 0, nz = 0;
  function hou(R, D, x, z) { var l = Math.sqrt(1 + D * D) * R; nx = x / l; ny = -D * R / l; nz = z / l; }
  function magaru(eta) {                                               // 屈折。全反射なら反射して false
    var c = -(d[0] * nx + d[1] * ny + d[2] * nz); if (c < 0) { nx = -nx; ny = -ny; nz = -nz; c = -c; }
    var k = 1 - eta * eta * (1 - c * c); if (k < 0) { d[0] += 2 * c * nx; d[1] += 2 * c * ny; d[2] += 2 * c * nz; return false; }
    var s = eta * c - Math.sqrt(k); d[0] = eta * d[0] + s * nx; d[1] = eta * d[1] + s * ny; d[2] = eta * d[2] + s * nz; return true;
  }
  function ss(a, b, v) { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  // 高さ y・横 x の視線が、うしろの光の面へ届く割合（1＝そのまま通る、0＝まっ黒）。器の外は -1
  function toosu(x, y, n2, a) {
    var R = a[0], D = a[1], Ri = a[2], Di = a[3]; if (x >= R) return -1;
    var px = x, py = y, pz = -Math.sqrt(R * R - x * x), naka = 0, T; hou(R, D, px, pz); T = 1 - (.04 + .96 * Math.pow(1 - Math.min(1, Math.max(0, -nz)), 5));
    d[0] = 0; d[1] = 0; d[2] = 1; magaru(1 / 1.5);
    for (var i = 0; i < 6; i++) {
      var A = d[0] * d[0] + d[2] * d[2] || 1e-9, B = px * d[0] + pz * d[2], rr = px * px + pz * pz, s;
      if (!naka) {
        var q = B * B - A * (rr - Ri * Ri), si = Ri > .5 && q > 0 ? (-B - Math.sqrt(q)) / A : -1;
        if (si > 1e-4) { px += d[0] * si; py += d[1] * si; pz += d[2] * si; hou(Ri, Di, px, pz); if (magaru(1.5 / n2)) naka = 1; }
        else { s = (-B + Math.sqrt(Math.max(0, B * B - A * (rr - R * R)))) / A; px += d[0] * s; py += d[1] * s; pz += d[2] * s; hou(R, D, px, pz); if (magaru(1.5)) break; }
      } else { s = (-B + Math.sqrt(Math.max(0, B * B - A * (rr - Ri * Ri)))) / A; px += d[0] * s; py += d[1] * s; pz += d[2] * s; hou(Ri, Di, px, pz); if (magaru(n2 / 1.5)) naka = 0; }
    }
    // まわり：正面と机は明るい。左右だけ黒い板。上下へ大きく曲がった光は、奥の暗い帯を1本またいで、天井か机の明るさを見る
    var l = Math.abs(d[0]), v = Math.abs(d[1]), e = 1 - .97 * ss(.40, .78, l); e *= 1 - (d[1] < 0 ? .80 : .66) * ss(.10, .46, v) + (d[1] < 0 ? .52 : .40) * ss(.46, .84, v); if (d[2] < 0) e *= .55; return Math.min(1, T * 1.042) * e;
  }
  function yaku(F, o) {
    o = o || {}; var dpr = o.dpr || 1, mizu = !!o.mizu, n2 = mizu ? 1.333 : 1.0001, kyori = o.kyori || 2600, R = F.R, h = Math.ceil((R + 2) * dpr), W = h * 2,
      y0 = -F.fuchi - 5, HH = Math.ceil((F.H + R * F.H / kyori + 5 - y0) * dpr), P = new Uint8ClampedArray(W * HH * 4), a = [0, 0, 0, 0], SS = o.komaka || 2,
      rows = Math.ceil((F.H + F.fuchi) * dpr), A = new Float32Array(rows * h), L = new Float32Array(rows * h), mae = '', Rk = new Float32Array(rows), sk = ((F.H + F.fuchi - Math.min(17, F.r[F.r.length - 1] * .36)) * dpr) | 0, i, j, s;
    for (j = 0; j < rows; j++) {
      var y = (j + .5) / dpr - F.fuchi; han(F, y, a); Rk[j] = a[0]; var key = a[0].toFixed(2) + '|' + a[1].toFixed(3) + '|' + a[2].toFixed(2) + '|' + a[3].toFixed(3);
      if (key === mae) { A.copyWithin(j * h, (j - 1) * h, j * h); L.copyWithin(j * h, (j - 1) * h, j * h); continue; } mae = key;
      var N = a[1] ? 3 : 1;                                             // 肩と底は、高さの方向にも細かく見る
      for (var q = 0; q < N; q++) {
        if (N > 1) han(F, y + (q - 1) / 3 / dpr, a);
        for (i = 0; i < h; i++) { var v = 0, m = 0; if (i / dpr < a[0]) for (s = 0; s < SS; s++) { var t = toosu((i + (s + .5) / SS) / dpr, y, n2, a); if (t >= 0) { m++; v += t; } } A[j * h + i] += m / SS / N; L[j * h + i] += v / SS / N; }
      }
      for (i = 0; i < h; i++) { var c0 = A[j * h + i]; L[j * h + i] = c0 > 0 ? L[j * h + i] / c0 : 1; }
    }
    // 見下ろした丸み：水面から離れるほど、手前の面が下へふくらむ
    for (i = 0; i < h; i++) for (j = 0; j < HH; j++) {
      var Y = (j + .5) / dpr + y0, yy = Y, x = (i + .5) / dpr; for (s = 0; s < 2; s++) { var jr = Math.max(4, Math.min(sk, ((yy + F.fuchi) * dpr) | 0)), u = 1 - x * x / (Rk[jr] * Rk[jr] || 1); yy = Y - (u > 0 ? Math.sqrt(u) : 0) * Rk[jr] * yy / kyori; }
      var fj = (yy + F.fuchi) * dpr - .5, j0 = Math.floor(fj), fr = fj - j0, al = 0, li = 0;
      for (s = 0; s < 2; s++) { var jj = j0 + s; if (jj < 0 || jj >= rows) continue; var c = A[jj * h + i] * (s ? fr : 1 - fr); al += c; li += L[jj * h + i] * c; }
      if (al < .003) continue; var op = (1 - li / al) * .96; if (mizu) op = op + (1 - op) * (o.iro === undefined ? .045 : o.iro);
      for (s = 0; s < 2; s++) { var k = (j * W + (s ? h + i : h - 1 - i)) * 4; P[k] = 224; P[k + 1] = 228; P[k + 2] = 230; P[k + 3] = 255 * op * al + .5; }
    }
    return { w: W, h: HH, data: P, y0: y0, dpr: dpr };
  }
  function egaku(cv, F, o) {
    var p = yaku(F, o), x = cv.getContext('2d'); cv.width = p.w; cv.height = p.h; x.putImageData(new ImageData(p.data, p.w, p.h), 0, 0);
    cv.style.width = p.w / p.dpr + 'px'; cv.style.height = p.h / p.dpr + 'px'; return p;
  }
  g.UT = { K: K, katachi: katachi, han: han, yaku: yaku, egaku: egaku };
})(typeof window !== 'undefined' ? window : globalThis);
