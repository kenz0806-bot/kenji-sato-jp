/* 16　青鉛筆の線と、活字の組み直し。window.EN に入る。
   使い方は kata/kimari.md の「絵の核」。画面が要らない計算（紙の目・線）は、上の半分だけで動く。 */
(function (G) {
  'use strict';
  var EN = G.EN = {};

  // ── でたらめ（同じ種なら、同じ並び） ─────────────────────
  function tane(na) {
    var h = 2166136261; na = String(na); for (var i = 0; i < na.length; i++) { h ^= na.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  EN.tane = tane;
  function naraberu(r, n) { var a = []; for (var i = 0; i < n; i++) a.push(r() * 2 - 1); return function (x) { x = ((x % n) + n) % n; var i = Math.floor(x), f = x - i; f = f * f * (3 - 2 * f); return a[i] * (1 - f) + a[(i + 1) % n] * f; }; }   // ゆるい揺れ（-1〜1）

  // ── 紙の目 ──────────────────────────────
  // N×N の、継ぎ目のない高さの地図。繊維の絡みと、細かい山。最後に順位で平らにするので、
  // 「上から3割の山」は、必ず面積の3割になる（圧した分だけ、ちょうど粉が乗る）
  var N = 256, ME = null;
  function bokasu(A, s) {                                   // 端がつながったぼかし
    var k = Math.ceil(s * 2.6), w = [], z = 0, i, x, y; for (i = -k; i <= k; i++) { w.push(Math.exp(-i * i / (2 * s * s))); z += w[i + k]; }
    var B = new Float32Array(N * N), C = new Float32Array(N * N), v;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { v = 0; for (i = -k; i <= k; i++) v += A[y * N + ((x + i) & (N - 1))] * w[i + k]; B[y * N + x] = v / z; }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { v = 0; for (i = -k; i <= k; i++) v += B[((y + i) & (N - 1)) * N + x] * w[i + k]; C[y * N + x] = v / z; }
    return C;
  }
  function kurai(A) {                                       // 0〜1 へ。順位で平らに
    var lo = Infinity, hi = -Infinity, i, n = A.length; for (i = 0; i < n; i++) { if (A[i] < lo) lo = A[i]; if (A[i] > hi) hi = A[i]; }
    var M = 4096, H = new Uint32Array(M + 1), k = (M - 1) / (hi - lo); for (i = 0; i < n; i++) H[(A[i] - lo) * k | 0]++;
    for (var s = 0, j = 0; j <= M; j++) { var c = H[j]; H[j] = s; s += c; }
    for (i = 0; i < n; i++) { var f = (A[i] - lo) * k, q = f | 0; A[i] = (H[q] + (H[q + 1] - H[q]) * (f - q)) / n; }
    return A;
  }
  EN.kami = function () {
    if (ME) return ME;
    var r = tane('kami'), W = new Float32Array(N * N), i, x, y; for (i = 0; i < N * N; i++) W[i] = r() - .5;
    var a = bokasu(W, .55), b = bokasu(W, 1.25), e = bokasu(W, 4.6), S = new Float32Array(N * N);
    for (i = 0; i < 1100; i++) {                            // 繊維。向きは、紙をすいた流れにゆるくそろう
      var th = (r() + r() + r() - 1.5) * 1.9, L = 7 + r() * r() * 46, kx = (r() - .5) * .05, c = Math.cos(th), s = Math.sin(th), px = r() * N, py = r() * N, t = .35 + r() * .65;
      for (var j = 0; j < L; j++) { var u = Math.sin(Math.PI * j / L) * t; x = px & (N - 1); y = py & (N - 1); S[y * N + x] += u; px += c; py += s; c += -s * kx; s += c * kx; }
    }
    S = bokasu(S, .6);
    var o = new Float32Array(N * N), na = 0, nb = 0, ne = 0, ns = 0, ms = 0;
    for (i = 0; i < N * N; i++) { a[i] -= b[i]; b[i] -= e[i]; na += a[i] * a[i]; nb += b[i] * b[i]; ne += e[i] * e[i]; ms += S[i]; } ms /= N * N; for (i = 0; i < N * N; i++) ns += (S[i] - ms) * (S[i] - ms);
    na = 1 / Math.sqrt(na); nb = .62 / Math.sqrt(nb); ne = .5 / Math.sqrt(ne); ns = .78 / Math.sqrt(ns);
    for (i = 0; i < N * N; i++) o[i] = a[i] * na + b[i] * nb + e[i] * ne + (S[i] - ms) * ns;
    return ME = kurai(o);
  };

  // ── 1本の線 ─────────────────────────────
  // 芯の先が紙に触れている面を、少しずつずらしながら、触れた山にだけ粉を置いていく。
  // o: w h（CSS px） dpr  x0 y0（紙の上の場所。同じ場所の目は、いつも同じ） me（目の粗さ px）
  var IRO = [[74, 126, 196], [10, 78, 160], [7, 54, 124]];   // 芯の色。薄く付いた所／ふつうの厚さ（#0A4EA0）／粉が詰まった所
  function Sen(o) {
    this.b = o.dpr || 1; this.W = Math.max(1, Math.ceil(o.w * this.b)); this.H = Math.max(1, Math.ceil(o.h * this.b));
    this.D = new Float32Array(this.W * this.H); this.T = null; this.o = o; this.yogore = null; this.I = o.iro || IRO; this.usu = 1;
  }
  EN.Sen = Sen;
  Sen.prototype.me = function () {                          // この面の、紙の高さ（はじめに一度だけ）
    var M = EN.kami(), o = this.o, W = this.W, H = this.H, T = this.T = new Float32Array(W * H), k = 3.4 / (o.me || 2.4), b = this.b, m = N - 1;
    var ox = (o.x0 || 0) * k + N * 64, oy = (o.y0 || 0) * k + N * 64;
    for (var y = 0; y < H; y++) {
      var v = oy + y / b * k, vi = Math.floor(v), vf = v - vi, r0 = (vi & m) * N, r1 = (vi + 1 & m) * N;
      for (var x = 0; x < W; x++) { var u = ox + x / b * k, ui = Math.floor(u), uf = u - ui, a = ui & m, c = ui + 1 & m; T[y * W + x] = (M[r0 + a] * (1 - uf) + M[r0 + c] * uf) * (1 - vf) + (M[r1 + a] * (1 - uf) + M[r1 + c] * uf) * vf; }
    }
  };
  // 触れる：場所・進む向き・圧・触れている面の半径・進んだ長さ（芯の筋に使う）
  var MARU = new Float32Array(257); for (var mi = 0; mi < 256; mi++) MARU[mi] = Math.pow(1 - mi / 256, .34);   // 触れている面の、圧の配り方（まん中が強く、ふちで急に抜ける）
  var SUJI = new Float32Array(130);
  Sen.prototype.fureru = function (x, y, dx, dy, p, r, s, q) {
    if (!this.T) this.me();
    var b = this.b, W = this.W, H = this.H, D = this.D, T = this.T, M = ME, m = N - 1, R = r * b, cx = x * b, cy = y * b;
    var x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(W - 1, Math.ceil(cx + R)), y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(H - 1, Math.ceil(cy + R)); if (x1 < x0 || y1 < y0) return;
    var iR = 1 / R, kt = q.katamuki, sj = q.suji, us = q.usu, ra = q.rate, tn = q.tani, k, i;
    // 芯の先の、こまかい凹凸。引いた向きに、筋になって残る（太い筋と、細い筋）
    var g1 = q.tane + s * .021, g2 = q.tane * 3 + 11 + s * .05, a1 = (Math.floor(g1) & m) * N, a2 = (Math.floor(g1) + 1 & m) * N, c1 = (Math.floor(g2) & m) * N, c2 = (Math.floor(g2) + 1 & m) * N, f1 = g1 - Math.floor(g1), f2 = g2 - Math.floor(g2), sk = q.sujihaba;
    for (k = 0; k < 130; k++) { var e = k / 128 * sk, l = Math.floor(e), n = e - l, j0 = l + 40 & m, j1 = l + 41 & m, e2 = e * 2.3, l2 = Math.floor(e2), n2 = e2 - l2, h0 = l2 + 90 & m, h1 = l2 + 91 & m;
      SUJI[k] = 1 - sj + sj * 2 * (.62 * ((M[a1 + j0] * (1 - n) + M[a1 + j1] * n) * (1 - f1) + (M[a2 + j0] * (1 - n) + M[a2 + j1] * n) * f1) + .38 * ((M[c1 + h0] * (1 - n2) + M[c1 + h1] * n2) * (1 - f2) + (M[c2 + h0] * (1 - n2) + M[c2 + h1] * n2) * f2)); }
    var kx = kt * .5, ky = kt * .87;
    for (var iy = y0; iy <= y1; iy++) { var ey = (iy + .5 - cy) * iR; i = iy * W + x0; for (var ix = x0; ix <= x1; ix++, i++) {
      var ex = (ix + .5 - cx) * iR, d = ex * ex + ey * ey; if (d >= 1) continue;
      var c = p * MARU[d * 256 | 0] * (1 - kx * ex - ky * ey) * SUJI[((ey * dx - ex * dy) * .5 + .5) * 128 | 0], h = T[i], g = c - (1 - h) * tn, w = us * c * (.3 + h);
      if (g > 0) w += (g < .09 ? g / .09 : 1) * (.3 + g * 1.15);
      D[i] += w * ra * (1 - D[i] * .6);
    } }
    this.yogosu(x0, y0, x1, y1);
  };
  Sen.prototype.yogosu = function (a, b, c, d) { var y = this.yogore; if (!y) this.yogore = [a, b, c, d]; else { if (a < y[0]) y[0] = a; if (b < y[1]) y[1] = b; if (c > y[2]) y[2] = c; if (d > y[3]) y[3] = d; } };
  // 粉：線のふちからこぼれた、ごく小さなかけら。引いた向きに、少し伸びる
  Sen.prototype.kona = function (x, y, dx, dy, r, t, naga) {
    var b = this.b, W = this.W, H = this.H, cx = x * b, cy = y * b, R = Math.max(.42, r * b), L = R * naga, m = Math.ceil(L + 1.5), x0 = Math.max(0, Math.floor(cx - m)), x1 = Math.min(W - 1, Math.ceil(cx + m)), y0 = Math.max(0, Math.floor(cy - m)), y1 = Math.min(H - 1, Math.ceil(cy + m)); if (x1 < x0 || y1 < y0) return;
    if (!this.T) this.me();
    for (var iy = y0; iy <= y1; iy++) for (var ix = x0; ix <= x1; ix++) { var ex = ix + .5 - cx, ey = iy + .5 - cy, u = (ex * dx + ey * dy) / L, v = (ey * dx - ex * dy) / R, a = 1.25 - Math.sqrt(u * u + v * v); if (a > 0) this.D[iy * W + ix] += t * Math.min(1, a * 1.6) * (.35 + .9 * this.T[iy * W + ix]); }
    this.yogosu(x0, y0, x1, y1);
  };
  // 粉の厚さを、色と濃さにする（薄い所は明るく、詰まった所は深く沈む）
  Sen.prototype.nuru = function (x0, y0, x1, y1, out) {
    var D = this.D, W = this.W, w = x1 - x0 + 1, h = y1 - y0 + 1, o = out || new Uint8ClampedArray(w * h * 4), A = this.I[0], B = this.I[1], C = this.I[2], usu = this.usu * 255;
    for (var y = 0; y < h; y++) for (var x = 0, i = y * w * 4, j = (y + y0) * W + x0; x < w; x++, i += 4, j++) {
      var d = D[j]; if (d < .012) { o[i + 3] = 0; continue; }
      var t = d < .55 ? d / .55 : Math.min(1, (d - .55) / .85), P = d < .55 ? A : B, Q = d < .55 ? B : C;
      o[i] = P[0] + (Q[0] - P[0]) * t; o[i + 1] = P[1] + (Q[1] - P[1]) * t; o[i + 2] = P[2] + (Q[2] - P[2]) * t; o[i + 3] = (1 - Math.exp(-3.3 * d)) * usu;
    }
    return o;
  };

  // ── 手の動き ─────────────────────────────
  // 通る点の列を、手のぶれと弓なりを足して、細かい足取りにする
  // o: futosa（芯の幅 px） atsu（0〜1） tane hayasa … 返り値 { X Y P R L n }
  EN.ashidori = function (ten, o) {
    var r = tane(o.tane), f = o.futosa, n = ten.length, i, k, Lz = 0, ku = [];
    for (i = 1; i < n; i++) { var l = Math.hypot(ten[i][0] - ten[i - 1][0], ten[i][1] - ten[i - 1][1]); ku.push(l); Lz += l; }
    var hi = o.dt || Math.max(.35, f * .11), m = Math.max(2, Math.round(Lz / hi)), X = new Float32Array(m + 1), Y = new Float32Array(m + 1), P = new Float32Array(m + 1), Q = new Float32Array(m + 1);
    var y1 = naraberu(r, 32), y2 = naraberu(r, 32), y3 = naraberu(r, 64), a1 = naraberu(r, 32), a2 = naraberu(r, 64), yumi = (r() - .35) * Math.min(Lz * .012, f * .5) * (o.yumi === undefined ? 1 : o.yumi), bure = (o.bure === undefined ? 1 : o.bure) * Math.min(1.6, .25 + f * .07);
    var iri = o.iri === undefined ? .5 : o.iri, nuke = o.nuke === undefined ? .16 : o.nuke, S = 0; k = 0;
    var kado = 0;
    for (i = 0; i <= m; i++) {
      var s = Lz * i / m; while (k < n - 2 && s > S + ku[k]) { S += ku[k]; k++; } var t = ku[k] ? Math.min(1, (s - S) / ku[k]) : 0, A = ten[k], B = ten[k + 1] || A, dx = (B[0] - A[0]) / (ku[k] || 1), dy = (B[1] - A[1]) / (ku[k] || 1), e = i / m;
      var z = yumi * 4 * e * (1 - e) + bure * (y1(s / 90) + .45 * y2(s / 34) + .12 * y3(s / 7));
      X[i] = A[0] + (B[0] - A[0]) * t - dy * z; Y[i] = A[1] + (B[1] - A[1]) * t + dx * z;
      var p = .86 + .11 * a1(s / 70 + 9) + .05 * a2(s / 16); p *= 1 + iri * .34 * Math.exp(-Math.pow(s / (f * .42), 2)) - iri * .5 * Math.exp(-s / (f * .06)); if (nuke > 0) { var q = (1 - e) * Lz / Math.min(nuke * Lz, f * 4.2); if (q < 1) p *= .1 + .9 * Math.pow(q, .7); }
      P[i] = Math.max(0, p) * (o.atsu === undefined ? .9 : o.atsu); Q[i] = s;
    }
    return { X: X, Y: Y, P: P, S: Q, L: Lz, n: m, f: f, dt: Lz / m };
  };
  // 足取りの i から j まで、紙に触れながら進む。he は芯の減り（使うほど、先が太る）
  EN.susumu = function (sen, A, i, j, o, r) {
    var f = A.f, he = o.heri || 0, q = o._q || (o._q = { katamuki: o.katamuki === undefined ? .3 : o.katamuki, suji: o.suji === undefined ? .46 : o.suji, sujihaba: Math.max(4, f * .95), usu: o.usu === undefined ? .17 : o.usu, r0: 1.55 * A.dt / f, tani: o.tani === undefined ? Math.min(.92, .7 + f * .014) : o.tani, tane: Math.floor(tane(o.tane + 's')() * 200) });
    for (var k = i; k < j; k++) {
      var a = Math.min(k + 1, A.n), b = Math.max(0, a - 2), dx = A.X[a] - A.X[b], dy = A.Y[a] - A.Y[b], d = Math.hypot(dx, dy) || 1, p = A.P[k], w = f * .5 * (.34 + .7 * Math.sqrt(Math.min(1.2, p)) + he * .5);
      q.rate = q.r0 * (1 + (o.iri === undefined ? .5 : o.iri) * 3.4 * Math.exp(-A.S[k] / (f * .22))); sen.fureru(A.X[k], A.Y[k], dx / d, dy / d, p, w, A.S[k], q);
      if (o.kona !== 0 && r() < (o.kona || 1) * .035 * A.dt) { var v = (r() < .72 ? 1 : -1) * w * (.96 + Math.pow(r(), 2.4) * .75), g = r(); sen.kona(A.X[k] - dy / d * v - dx / d * r() * f * .5, A.Y[k] + dx / d * v - dy / d * r() * f * .5, dx / d, dy / d, .16 + g * g * g * .55 * Math.min(1.5, f / 12), .18 + r() * .5, 1 + r() * 1.6); }
    }
  };
  if (!G.document) return;                                  // ここから下は、画面があるときだけ

  var d = document, KS = G.KS || {}, NS = Math.max;
  EN.kai = G.__tane !== undefined ? G.__tane : Math.floor(Math.random() * 1e9);   // 開くたびに変わる。同じ線は二度と出ない
  EN.shin = 0;                                              // このページで引いた長さ（px）。芯は、使うほど太る
  EN.ugoki = function () { return KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion: reduce)').matches; };

  // ── 時計（1本だけ） ───────────────────────────
  var ugoku = [], id = 0, mae = 0;
  function susumeru(dt) { for (var i = 0; i < ugoku.length; i++) if (ugoku[i](dt) === false) ugoku.splice(i--, 1); }
  function koma(t) { id = 0; var dt = mae ? Math.min(.1, (t - mae) / 1000) : 1 / 60; mae = t; if (!G.__manual) susumeru(dt); if (ugoku.length && !G.__manual) id = requestAnimationFrame(koma); else mae = 0; }
  EN.ugokasu = function (f) { ugoku.push(f); if (!id && !G.__manual) id = requestAnimationFrame(koma); return f; };
  G.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumeru(dt); };
  EN.matsu = function (byou, f) { var t = 0; EN.ugokasu(function (dt) { t += dt; if (t >= byou) { f(); return false; } }); };

  // ── 場所の測り方 ───────────────────────────
  // 線を入れる箱（文の流れの外に置く）。inline の要素なら、それを含む段落
  EN.oya = function (el) { var e = el; while (e.parentElement && /^(inline|contents)/.test(getComputedStyle(e).display) && getComputedStyle(e).display !== 'inline-block') e = e.parentElement; if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; return e; };
  function moto(oya) { var r = oya.getBoundingClientRect(); return [r.left + oya.clientLeft, r.top + oya.clientTop]; }
  var hakari = null;
  function agari(cs) { hakari = hakari || d.createElement('canvas').getContext('2d'); hakari.font = cs.fontWeight + ' 100px ' + cs.fontFamily; var m = hakari.measureText('永'); return [m.fontBoundingBoxAscent / 100, m.fontBoundingBoxDescent / 100, m]; }
  EN.haba = function (c, cs) { agari(cs); return hakari.measureText(c).width / 100; };
  // 要素の中の、行ごとの四角。b は活字の並び線（ベースライン）
  EN.gyo = function (el) {
    var cs = getComputedStyle(el), a = agari(cs), r = d.createRange(), L = [], C = [], w = d.createTreeWalker(el, 4), t;
    while ((t = w.nextNode())) { if (!t.nodeValue.trim() || t.parentElement !== el && t.parentElement.closest('.s-en,.vh,.sen-nashi')) continue; r.selectNodeContents(t); C.push.apply(C, r.getClientRects()); }
    C.forEach(function (c) { if (c.width < 1) return; var l = L[L.length - 1], mid = c.top + c.height / 2; if (l && Math.abs(l.mid - mid) < c.height * .5) { l.x0 = Math.min(l.x0, c.left); l.x1 = NS(l.x1, c.right); } else L.push({ x0: c.left, x1: c.right, mid: mid, b: mid + (a[0] - a[1]) / 2 * parseFloat(cs.fontSize), fs: parseFloat(cs.fontSize) }); });
    return L;
  };

  // ── 線を引く ─────────────────────────────
  // hiku(箱, [[x,y],…]（箱の左上から px）, { futosa, me, atsu, toki, okure, tane, kasane, iri, nuke, yumi, bure, kona, cls })
  // 返り値 { cv, owari（引き終わり）, usuku()（薄くして残す）, toru()（取り去る） }
  function te(t) { t = t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 1.55); return t * t * (3 - 2 * t); }      // 手の速さ。出足は速く、止まり際は長い
  var bango = 0;
  // 太い線は、1本では引けない。手が行って、折り返し、下へ離れながら軽く抜ける。通る点と、行きの長さの割合を返す
  EN.oufuku = function (p, q, f) {
    var w = q[0] - p[0], g = 1.42, P = [p, [q[0], q[1] - f * .2]], i, t, e = Math.min(.26, .1 + 26 / w); for (i = 1; i < 6; i++) { t = i / 6 * Math.PI; P.push([q[0] + Math.sin(t) * f * .5, q[1] - f * .2 + (1 - Math.cos(t)) * f * g * .25]); }
    P.push([q[0], q[1] - f * .2 + f * g * .5], [p[0] + w * e, p[1] + f * (.2 + g)]); return { ten: P, iki: w / (w * (2 - e) + f) };
  };
  EN.hiku = function (oya, ten, o) {
    o = Object.assign({ futosa: 8, atsu: .95, toki: .5, okure: 0 }, o); var f = o.futosa, hayasa = o.te || te;
    if (f >= 11 && ten.length === 2 && !o.hitofude && ten[1][0] - ten[0][0] > f * 4) { var ou = EN.oufuku(ten[0], ten[1], f = o.futosa = f * .6); ten = ou.ten; o.nuke = .3; o.yumi = .25; o.toki *= 1.15; hayasa = function (t) { return t < .52 ? ou.iki * Math.pow(Math.sin(t / .52 * Math.PI / 2), 1.15) : ou.iki + (1 - ou.iki) * te((t - .52) / .48); }; } o.me = o.me || Math.min(2.6, 1.15 + f * .042); o.tane = (o.tane || 'sen') + ':' + (++bango) + ':' + EN.kai; o.heri = Math.min(.45, EN.shin / 9000);
    if (o.kasane > 1) { var a = ten.slice(), t2 = ten.slice(); for (var k = 1; k < o.kasane; k++) { t2 = t2.slice().reverse().map(function (p, i) { return [p[0] + (k % 2 ? -1 : 1) * f * .4 * i, p[1] + f * .12 * (k % 2 ? 1 : -1)]; }); a = a.concat(t2); } ten = a; }
    var X = ten.map(function (p) { return p[0]; }), Y = ten.map(function (p) { return p[1]; }), m = Math.ceil(f * 1.1 + 6), x0 = Math.floor(Math.min.apply(0, X) - m), y0 = Math.floor(Math.min.apply(0, Y) - m), w = Math.ceil(NS.apply(0, X) + m) - x0, h = Math.ceil(NS.apply(0, Y) + m) - y0;
    var b = 2; if (w * h * 4 > 2.4e6) b = NS(1, Math.sqrt(2.4e6 / (w * h)));
    var c = moto(oya), cv = d.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'sen' + (o.cls ? ' ' + o.cls : ''); cv.setAttribute('aria-hidden', 'true');
    var sen = new Sen({ w: w, h: h, dpr: b, x0: Math.round(c[0] + scrollX) + x0, y0: Math.round(c[1] + scrollY) + y0, me: o.me }); cv.width = sen.W; cv.height = sen.H; cv.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + w + 'px;height:' + h + 'px';
    var A = EN.ashidori(ten.map(function (p) { return [p[0] - x0, p[1] - y0]; }), o), r = tane(o.tane + 'r'), i = 0, t = -o.okure, S = { cv: cv, o: o, nagasa: A.L, w: w, h: h }, sumi;
    S.owari = new Promise(function (ok) { sumi = ok; });
    function utsusu() { var y = sen.yogore; if (!y) return; var im = g.createImageData(y[2] - y[0] + 1, y[3] - y[1] + 1); sen.nuru(y[0], y[1], y[2], y[3], im.data); g.putImageData(im, y[0], y[1]); sen.yogore = null; }
    S.made = function (e) { if (!sen) return; var j = Math.round(A.n * e); if (j > i) { EN.susumu(sen, A, i, j, o, r); i = j; utsusu(); if (j >= A.n) { EN.shin += A.L; sen.D = sen.T = null; sen = null; S.owatta = true; sumi(S); } } };
    S.usuku = function () { cv.classList.add('usui'); }; S.toru = function () { S.yameta = true; cv.remove(); if (!S.owatta) { sen = null; sumi(S); } };
    oya.appendChild(cv);
    if (!EN.ugoki() || o.toki <= 0) S.made(1); else EN.ugokasu(function (dt) { if (S.yameta) return false; t += dt; if (t < 0) return; S.made(t >= o.toki ? 1 : hayasa(t / o.toki)); return !S.owatta; });
    return S;
  };
  // 字の下に線。1字の大きさから、線の太さが決まる（実物の活字と青鉛筆の比）
  EN.shita = function (el, o) {
    o = Object.assign({}, o); var oya = o.oya || EN.oya(el), c = moto(oya), L = EN.gyo(el), r = tane((o.tane || 'shita') + EN.kai), T = o.toki, okure = o.okure || 0, zen = L.reduce(function (s, l) { return s + l.x1 - l.x0; }, 0), out = [];
    L.forEach(function (l) {
      var f = o.futosa || NS(2.4, l.fs * .155), w = l.x1 - l.x0, y = l.b + l.fs * (.12 + (o.aki === undefined ? .07 : o.aki)) + f / 2 - c[1], a = l.x0 - c[0] - l.fs * (.02 + r() * .06), b = l.x1 - c[0] + l.fs * (.03 + r() * .12), t = T === undefined ? Math.min(.62, .2 + Math.sqrt(w) * .02) : T * w / zen;
      out.push(EN.hiku(oya, [[a, y + (r() - .4) * f * .12], [b, y - (r() * .7) * f * .22]], Object.assign({}, o, { futosa: f, toki: t, okure: okure }))); okure += t * .92;
    });
    return { sen: out, owari: out.length ? out[out.length - 1].owari : Promise.resolve(), usuku: function () { out.forEach(function (s) { s.usuku(); }); }, toru: function () { out.forEach(function (s) { s.toru(); }); } };
  };
  // 囲む。始まりと終わりが、少し行き過ぎて重なる
  EN.kakomu = function (el, o) {
    o = Object.assign({ futosa: 3, toki: .55, nuke: .1 }, o); var oya = o.oya || EN.oya(el), c = moto(oya), q = el.getBoundingClientRect(), r = tane((o.tane || 'kakomu') + EN.kai), px = o.px === undefined ? 10 : o.px, py = o.py === undefined ? 8 : o.py;
    var A = q.width / 2 + px, B = q.height / 2 + py, x = q.left - c[0] + q.width / 2, y = q.top - c[1] + q.height / 2, T = [], s = -2.5 - r() * .2, z = Math.PI * 2 + .3 + r() * .25, n = 3.4, yure = (r() - .5) * 2.5;
    for (var i = 0; i <= 64; i++) { var e = i / 64, th = s + z * e, C = Math.cos(th), Z = Math.sin(th), k = Math.pow(Math.pow(Math.abs(C), n) + Math.pow(Math.abs(Z), n), -1 / n), nobi = (e - .45) * 2.6 + yure * Math.sin(th * 2); T.push([x + C * k * (A + nobi), y + Z * k * (B + nobi)]); }
    return EN.hiku(oya, T, Object.assign({ yumi: 0 }, o));
  };
  // 曲がった線の、通る点。mage は、ふくらみ（px）
  EN.kyoku = function (p, q, mage, n) { var T = [], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, cx = (p[0] + q[0]) / 2 - dy / l * mage, cy = (p[1] + q[1]) / 2 + dx / l * mage; n = n || 24; for (var i = 0; i <= n; i++) { var t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; T.push([a * p[0] + b * cx + c * q[0], a * p[1] + b * cy + c * q[1]]); } return T; };

  // ── 区画に分けた面。通った所にだけ絵を置き、通り過ぎた区画は絵だけ残して粉の地図を手放す（戻って来たら、地図だけ作り直して続きを描く） ──
  function men(oya, o, Q, V) {
    var f = o.futosa, c = moto(oya), gx = Math.round(c[0] + scrollX), gy = Math.round(c[1] + scrollY), M = {}, r = tane(o.tane + 'r'), sou = d.createElement('span'); sou.className = 'sen-sou' + (o.cls ? ' ' + o.cls : ''); sou.setAttribute('aria-hidden', 'true'); oya.appendChild(sou);
    function ku(a, e) { var k = a + ',' + e, t = M[k]; if (t && t.s) return t; var sen = new Sen({ w: Q, h: V, dpr: 2, x0: gx + a * Q, y0: gy + e * V, me: o.me }); if (t) { t.s = sen; return t; } var cv = d.createElement('canvas'); cv.width = sen.W; cv.height = sen.H; cv.className = 'sen'; cv.style.cssText = 'left:' + a * Q + 'px;top:' + e * V + 'px;width:' + Q + 'px;height:' + V + 'px'; sou.appendChild(cv); return M[k] = { s: sen, g: cv.getContext('2d') }; }
    return { sou: sou, kaku: function (A, i, j) {
      while (i < j) {                                       // 区画の境目をまたぐ所は、両方に描く
        var a = Math.floor(A.X[i] / Q), e = Math.floor(A.Y[i] / V), k = i; while (k < j && Math.floor(A.X[k] / Q) === a && Math.floor(A.Y[k] / V) === e) k++;
        [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (z) {
          var ta = a + z[0], te = e + z[1], ok = !z[0] && !z[1]; for (var n = i; n < k && !ok; n += 3) { var u = A.X[n], v = A.Y[n], R = f * .7; ok = u + R > ta * Q && u - R < (ta + 1) * Q && v + R > te * V && v - R < (te + 1) * V; } if (!ok) return;
          var t = ku(ta, te); t.i = k; var dx = ta * Q, dy = te * V, of = NS(0, i - 2), yy;
          EN.susumu(t.s, { X: A.X.slice(of, k + 2).map(function (q) { return q - dx; }), Y: A.Y.slice(of, k + 2).map(function (q) { return q - dy; }), P: A.P.slice(of, k + 2), S: A.S.slice(of, k + 2), n: Math.min(A.n + 1, k + 2) - of - 1, f: f, dt: A.dt }, i - of, k - of, o, z[0] || z[1] ? function () { return 1; } : r);
          if ((yy = t.s.yogore)) { var im = t.g.createImageData(yy[2] - yy[0] + 1, yy[3] - yy[1] + 1); t.s.nuru(yy[0], yy[1], yy[2], yy[3], im.data); t.g.putImageData(im, yy[0], yy[1]); t.s.yogore = null; }
        });
        i = k;
      }
      if (!o.nokosu) for (var z in M) if (M[z].s && i - M[z].i > 40 / A.dt) M[z].s = null;
    }, shimeru: function () { for (var z in M) M[z].s = null; } };
  }

  // ── 長い線（紙の端を伝う、引き出し線） ────────────────────
  // saki(px) で、先をどこまで伸ばすかを渡す（追いかけて伸び、戻しても消えない）
  EN.nagai = function (oya, ten, o) {
    o = Object.assign({ futosa: 3.2, atsu: .9, nuke: 0, iri: .4, yumi: 0, hayasa: 1500, me: 1.5, dt: .5, kona: .5 }, o); o.tane = (o.tane || 'nagai') + EN.kai;
    o.cls = 'nagai'; var A = EN.ashidori(ten, o), F = men(oya, o, 120, 360), i = 0, ima = 0, mokuhyo = 0, haya = 0, ugoiteru = false, S = { nagasa: A.L, ashi: A, sou: F.sou };
    function kaku(j) { if (j > i) { F.kaku(A, i, j); i = j; } }
    S.saki = function (px, sugu) { mokuhyo = NS(mokuhyo, Math.min(A.L, px)); if (sugu || !EN.ugoki()) { ima = mokuhyo; kaku(Math.round(A.n * ima / A.L)); if (S.ato) S.ato(ima); return; } if (!ugoiteru) { ugoiteru = true; EN.ugokasu(ou); } };
    function ou(dt) { if (S.yameta) return false; var h = Math.min(o.hayasa * (1 + (mokuhyo - ima) / 900), (mokuhyo - ima) * 5.2 + 24); haya += (h - haya) * Math.min(1, dt * 14); ima = Math.min(mokuhyo, ima + haya * dt); kaku(Math.round(A.n * ima / A.L)); if (S.ato) S.ato(ima); if (mokuhyo - ima < .5) { ugoiteru = false; haya = 0; return false; } }
    S.ichi = function (px) { var k = Math.min(A.n, Math.round(A.n * px / A.L)); return [A.X[k], A.Y[k]]; }; S.toru = function () { S.yameta = true; S.sou.remove(); };
    return S;
  };

  // ── 自分の手で引く ──────────────────────────
  // te(箱, { futosa, yurusu(要素)（引き始めてよい所か）, hiita(線)（引き終わった） })
  // 線：{ ten:[[x,y],…]（箱の左上から px）, hako:[左,上,右,下], usuku(), toru() }。引いた線をもう一度押すと、薄くなって残る
  EN.te = function (oya, o) {
    o = Object.assign({ futosa: 11, atsu: 1, me: 1.75, iri: .6, kona: 1, nokosu: true }, o); if (getComputedStyle(oya).position === 'static') oya.style.position = 'relative'; var L = [], K = null; oya.style.touchAction = 'pan-y';
    function doko(e) { var c = moto(oya); return [e.clientX - c[0], e.clientY - c[1]]; }
    function tasu(x, y, p) { var A = K.A, n = A.X.length, X0 = A.X[n - 1], Y0 = A.Y[n - 1], l = Math.hypot(x - X0, y - Y0), m = Math.floor(l / A.dt), q0 = A.P[n - 1]; for (var i = 1; i <= m; i++) { A.X.push(X0 + (x - X0) * i / m); A.Y.push(Y0 + (y - Y0) * i / m); A.P.push(q0 + (p - q0) * i / m); A.S.push(A.S[A.S.length - 1] + l / m); } A.n = A.X.length - 1; }
    function kaku() { var A = K.A; if (A.n > K.i) { K.F.kaku(A, K.i, A.n); K.i = A.n; } }
    oya.addEventListener('pointerdown', function (e) {
      if (e.button || K || o.yurusu && !o.yurusu(e.target)) return; var p = doko(e), f = o.futosa * (1 + Math.min(.35, EN.shin / 14000)), q = Object.assign({}, o, { futosa: f, tane: 'te' + (++bango) + EN.kai });
      K = { id: e.pointerId, q: q, i: 0, p: p, m: p, h: 0, t: e.timeStamp, ten: [p], A: { X: [p[0]], Y: [p[1]], P: [o.atsu * .9], S: [0], n: 0, f: f, dt: .9 } }; if (e.pointerType === 'mouse') e.preventDefault();
    });
    addEventListener('pointermove', function (e) {
      if (!K || e.pointerId !== K.id) return; var p = doko(e), l = Math.hypot(p[0] - K.p[0], p[1] - K.p[1]); if (!K.F) { if (Math.hypot(p[0] - K.ten[0][0], p[1] - K.ten[0][1]) < 5) return; K.F = men(oya, K.q, 220, 220); try { oya.setPointerCapture(K.id); } catch (x) { /* つかめなくても引ける */ } }
      var dt = NS(1, e.timeStamp - K.t); K.h += (l / dt - K.h) * .3; K.t = e.timeStamp; K.p = p; K.ten.push(p); K.m = [K.m[0] + (p[0] - K.m[0]) * .55, K.m[1] + (p[1] - K.m[1]) * .55]; tasu(K.m[0], K.m[1], o.atsu * NS(.62, 1.06 - K.h * .16)); kaku();
    });
    function owaru(e) {
      if (!K || e.pointerId !== K.id) return; var k = K; if (!k.F) { K = null; if (e.type === 'pointerup') osu(k.p); return; }
      if (e.type === 'pointerup') { tasu(k.p[0], k.p[1], k.A.P[k.A.n] * .8); var n = k.A.X.length - 1, m = NS(0, n - 8), v = Math.min(26, k.h * 16), a = Math.hypot(k.A.X[n] - k.A.X[m], k.A.Y[n] - k.A.Y[m]) || 1; tasu(k.A.X[n] + (k.A.X[n] - k.A.X[m]) / a * v, k.A.Y[n] + (k.A.Y[n] - k.A.Y[m]) / a * v, .08); kaku(); }   // 払い
      K = null; k.F.shimeru(); EN.shin += k.A.S[k.A.n]; var X = k.ten.map(function (p) { return p[0]; }), Y = k.ten.map(function (p) { return p[1]; }), S = { ten: k.ten, sou: k.F.sou, hako: [Math.min.apply(0, X), Math.min.apply(0, Y), NS.apply(0, X), NS.apply(0, Y)], usuku: function () { S.usui = true; k.F.sou.classList.add('usui'); }, toru: function () { L.splice(L.indexOf(S), 1); k.F.sou.style.opacity = 0; setTimeout(function () { k.F.sou.remove(); }, 480); } }; L.push(S); if (o.hiita) o.hiita(S);
    }
    addEventListener('pointerup', owaru); addEventListener('pointercancel', owaru);
    function osu(p) { for (var i = L.length - 1; i >= 0; i--) if (!L[i].usui && L[i].ten.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < 12; })) return L[i].usuku(); }
    return { sen: L, zenbu: function () { L.slice().forEach(function (s) { s.toru(); }); } };
  };

  // 描いた絵を、短い住所にして渡す（長い字のまま様式に入れると、書き直しのたびに読み直しが起きて重い）
  EN.jusho = function (cv, watasu) { cv.toBlob(function (b) { var e = new Image(), u = URL.createObjectURL(b); EN.jusho.e.push(e); e.onload = function () { watasu(u); }; e.src = u; }); }; EN.jusho.e = [];

  // ── 塗り（字を選んだ所。継ぎ目のない1枚） ─────────────────
  EN.nuriji = function (watasu) {
    var w = 256, r = tane('nuri' + EN.kai), sen = new Sen({ w: w, h: w, dpr: 1, me: 1.7 }), o = { futosa: 7.5, atsu: .62, tane: 'nuri', nuke: 0, iri: 0, kona: 0, suji: .5, heri: 0, dt: 1 }; sen.me(); var D = new Float32Array(w * w);
    for (var i = 0; i < 64; i++) {                          // 斜めに、行っては戻る
      var x = i * 4 + (r() - .5) * 2.4; o.atsu = .5 + r() * .22; o._q = null; var A = EN.ashidori([[x, -8], [x + 74 + (r() - .5) * 5, w + 8]], Object.assign({}, o, { tane: 'n' + i + EN.kai })); 
      for (var k = 0; k <= A.n; k += 2) { for (var m = -1; m <= 1; m++) sen.fureru(A.X[k] - (m * w), A.Y[k], .28, .96, A.P[k], 3.6, A.S[k], o._q || (o._q = { katamuki: .3, suji: .5, sujihaba: 9, usu: .22, rate: .5, tani: .95, tane: i * 7 })); }
    }
    var cv = d.createElement('canvas'); cv.width = cv.height = w; var g = cv.getContext('2d'), im = g.createImageData(w, w); sen.usu = .5; sen.nuru(0, 0, w - 1, w - 1, im.data); g.putImageData(im, 0, 0); EN.jusho(cv, watasu);
  };

  // ── 大きな活字の墨のムラと、問いの字に掛ける紙の目（どちらも継ぎ目のない1枚） ──
  function ita(f, watasu) { var cv = d.createElement('canvas'), M = EN.kami(), g, im, i, x, y; cv.width = cv.height = 512; g = cv.getContext('2d'); im = g.createImageData(512, 512); for (y = 0; y < 512; y++) for (x = 0; x < 512; x++) { i = (y * 512 + x) * 4; f(im.data, i, M[(y & 255) * 256 + (x & 255)], M[(y >> 1) * 256 + (x >> 1)], M[(y >> 3) * 256 + (x >> 3)]); } g.putImageData(im, 0, 0); EN.jusho(cv, watasu); }
  EN.sumi = function (watasu) { ita(function (o, i, a, b) { var v = 21 + (b - .5) * 9 + (a - .5) * 5; o[i] = v + 1; o[i + 1] = v; o[i + 2] = v + 3; o[i + 3] = 255; }, watasu); };
  EN.mekire = function (watasu) { ita(function (o, i, a, b) { var t = a * .7 + b * .3; o[i] = o[i + 1] = o[i + 2] = 0; o[i + 3] = 255 * (t < .12 ? .52 : t < .3 ? .52 + (t - .12) / .18 * .36 : t < .5 ? .88 + (t - .3) * .6 : 1); }, watasu); };

  // ── 活字の組み直し ─────────────────────────────
  // 文が替わるとき、替わる所だけ、1字ずつ抜いて挿す。1字入るたびに、行の長さに合わせて、全部の字が詰め直される。
  // el の中：.bun-han > li（版の並び。はじめの文から順に、本物の字）。.bun-oki（大きく組む所）は、ここで作る。
  // o: { gyo:[[…],…]（版ごとの行の割り。省くと1行） haba（行の長さ px） takasa（組む所の高さ px） saidai（字の大きさの上限 px） okuri（行送り。字の何倍） toki（組み直しの長さ 秒） kawatta(B) }
  var HANBUN = /[、。，．」）』】]/, MAE = /[「（『【]/;
  // 文節の並びを、字がいちばん大きく組める行数に割る。行の長さは、なるべくそろえる
  EN.wari = function (tan, L, T, ok, S) {
    var h = tan.map(EN.nagasa), yoi = null, N = tan.length;
    for (var n = 1; n <= Math.min(7, N); n++) {
      var D = [[0]], P = [], i, j, k; for (j = 1; j <= n; j++) { D[j] = []; P[j] = []; for (i = j; i <= N; i++) { var w = 0, m = 9e9; for (k = i - 1; k >= j - 1; k--) { w += h[k]; if (D[j - 1][k] === undefined) continue; var v = NS(D[j - 1][k], w); if (v < m) { m = v; P[j][i] = k; } } D[j][i] = m; } }
      var s = Math.min(L / D[n][N], T / (1 + (n - 1) * ok), S || 9e9); if (!yoi || s > yoi.s * 1.04) { var g = []; for (i = N, j = n; j > 0; j--) { g.unshift(tan.slice(P[j][i], i).join('')); i = P[j][i]; } yoi = { s: s, g: g }; }
    }
    return yoi;
  };
  // ── 詰め：字の輪郭どうしのすき間から、1組ずつ計算する（書体に詰めの情報が無くても効く。その場で書いた文にも効く） ──
  // 字を高さ16段に切り、段ごとに、箱の端から墨までの空きを測っておく
  var KATA = {}, KUMI = {}, DAN = 16, pen = null, FON = '';
  EN.fonto = function (cs) { var f = cs.fontWeight + ' 64px ' + cs.fontFamily; if (f !== FON) { FON = f; KATA = {}; KUMI = {}; } };
  function katachi(c) {
    if (!FON) EN.fonto({ fontWeight: 500, fontFamily: getComputedStyle(d.documentElement).getPropertyValue('--mincho').trim() || 'serif' }); var k = KATA[c]; if (k) return k; if (!pen) { pen = d.createElement('canvas'); pen.width = 128; pen.height = 96; pen = pen.getContext('2d', { willReadFrequently: true }); }
    pen.font = FON; var h = HANBUN.test(c), m = MAE.test(c), a = h || m ? .5 : /[!-~]/.test(c) ? pen.measureText(c).width / 64 : 1; k = KATA[c] = { a: a, L: [], R: [], l: 9, r: 9 };
    pen.clearRect(0, 0, 128, 96); pen.fillText(c, 24, 72); var D = pen.getImageData(0, 0, 128, 96).data, o = 24 + (m ? 32 : 0);
    for (var b = 0; b < DAN; b++) { var x0 = 999, x1 = -1; for (var y = 16 + b * 4; y < 20 + b * 4; y++) for (var x = 0; x < 128; x++) if (D[(y * 128 + x) * 4 + 3] > 80) { if (x < x0) x0 = x; if (x > x1) x1 = x; } if (x1 >= 0) { k.L[b] = (x0 - o) / 64; k.R[b] = a - (x1 + 1 - o) / 64; k.l = Math.min(k.l, k.L[b]); k.r = Math.min(k.r, k.R[b]); } }
    if (k.l === 9) k.l = k.r = 0; return k;
  }
  // 2字のあいだを、全角の升から何字分つめるか。となりの段の墨も、斜めに近いものとして数える
  EN.tsume = function (p, q) {
    var kk = p + q, t = KUMI[kk]; if (t !== undefined) return t; if (/\s/.test(kk) || HANBUN.test(p)) return KUMI[kk] = 0;
    var a = katachi(p), b = katachi(q), z = 0, mi = 9, CAP = .34; for (var k = 0; k < DAN; k++) { var r = CAP, l = CAP; for (var j = NS(0, k - 1); j <= Math.min(DAN - 1, k + 1); j++) { var s = j === k ? 0 : .03; if (a.R[j] !== undefined) r = Math.min(r, a.R[j] + s); if (b.L[j] !== undefined) l = Math.min(l, b.L[j] + s); } mi = Math.min(mi, r + l); z += Math.min(CAP, r + l); }
    t = HANBUN.test(q) ? NS(0, Math.min(mi - .07, .2)) : Math.min(z / DAN - .195, mi - .055); if (MAE.test(p) || MAE.test(q)) t = NS(0, Math.min(t, .1)); return KUMI[kk] = t;
  };
  // 止まっている題を詰める。字の並びと改行は変えない
  EN.tsumeru = function (el) {
    if (el.__tsume) return; el.__tsume = true; EN.fonto(getComputedStyle(el)); var w = d.createTreeWalker(el, 4), T = [], t, i; while ((t = w.nextNode())) if (t.nodeValue.trim() && !t.parentElement.closest('.vh,.nashi,small')) T.push(t);
    T.forEach(function (t, n) { var s = t.nodeValue, f = d.createDocumentFragment(), e; for (i = 0; i < s.length; i++) { var c = s[i], q = s[i + 1] || (T[n + 1] ? T[n + 1].nodeValue[0] : ''); e = d.createElement('span'); e.textContent = c; var m = (q ? EN.tsume(c, q) : 0) + (HANBUN.test(c) ? .5 : 0); if (MAE.test(c)) e.style.marginLeft = '-.5em'; e.style.letterSpacing = -m.toFixed(3) + 'em'; f.appendChild(e); } t.replaceWith(f); });
  };
  EN.nagasa = function (s) { var w = 0; for (var i = 0; i < s.length; i++) w += katachi(s[i]).a - (i ? EN.tsume(s[i - 1], s[i]) : 0); return w; };

  EN.Bun = function (el, o) {
    o = Object.assign({ toki: 1.05, haba: function () { return el.clientWidth; } }, o);
    var B = this, han = [].slice.call(el.querySelectorAll('.bun-han > li')), bun = han.map(function (l) { return l.textContent.trim(); }), oki = d.createElement('div'); B.el = el; B.oki = oki; oki.className = 'bun-oki'; oki.setAttribute('aria-hidden', 'true');
    // 全部の版の字を、1本の列にまとめる（同じ字は、同じ活字を使い回す）
    var U = bun[0].split('').map(function (c, i) { return { c: c, aru: [1], at: [i] }; });
    for (var v = 1; v < bun.length; v++) (function (v) {
      var a = U.filter(function (u) { return u.aru[v - 1]; }), b = bun[v].split(''), n = a.length, m = b.length, T = [], i, j; for (i = n; i >= 0; i--) { T[i] = []; for (j = m; j >= 0; j--) T[i][j] = i === n || j === m ? 0 : a[i].c === b[j] ? T[i + 1][j + 1] + 1 : NS(T[i + 1][j], T[i][j + 1]); }
      i = j = 0; var k = 0, nx = []; U.forEach(function (u) { u.aru[v] = 0; });
      function dasu(u) { while (k < U.length) { var x = U[k++]; nx.push(x); if (x === u) break; } }
      while (i < n || j < m) {                              // 同じ字に行き当たるまで、抜く字と挿す字を集めて、1字ずつ組にする
        var Nu = [], Sa = [], q, z; while ((i < n || j < m) && !(i < n && j < m && a[i].c === b[j] && T[i][j] === T[i + 1][j + 1] + 1)) { if (j >= m || i < n && T[i + 1][j] >= T[i][j + 1]) Nu.push(a[i++]); else Sa.push(b[j++]); }
        for (q = 0; q < NS(Nu.length, Sa.length); q++) { if (Nu[q]) dasu(Nu[q]); if (Sa[q]) { z = { c: Sa[q], aru: [] }; for (var y = 0; y < v; y++) z.aru[y] = 0; z.aru[v] = 1; nx.push(z); } }
        if (i < n && j < m) { dasu(a[i]); a[i].aru[v] = 1; i++; j++; }
      }
      while (k < U.length) nx.push(U[k++]); U = nx;
    })(v);
    var cs = getComputedStyle(el), ag; U.forEach(function (u) { u.e = d.createElement('span'); u.e.className = 'kj'; u.e.textContent = u.c; u.i = u.e.appendChild(d.createElement('i')); oki.appendChild(u.e); u.x = u.y = u.s = u.a = u.w = u.d = 0; u.k = 1; u.vx = u.vy = u.vs = 0; u.e.style.paddingBottom = '.2em'; u.i.style.inset = '-.03em var(--hr,0) .055em var(--hl,0)'; });
    el.appendChild(oki); B.dan = 0; B.U = U; var ima = U.map(function (u) { return u.aru[0]; }), dai = U.map(function () { return 0; }), junban = [], shimeru = [], tokei = 0, ugoki = false, MX = 100;
    function hakaru() { ag = agari(cs = getComputedStyle(oki)); EN.fonto(cs); U.forEach(function (u) { u.h = katachi(u.c).a; u.dx = MAE.test(u.c) ? -.5 : 0; u.e.style.setProperty('--hr', (u.dx ? 0 : 1 - u.h) + 'em'); u.e.style.setProperty('--hl', -u.dx + 'em'); }); MX = parseFloat(cs.fontSize); }
    // 行の割り。まだ組んでいない字は、前と同じ行の組のまま待ち、1行がいっぱいになった所で、新しい割りの切れ目から次の行へ送られる
    function wakeru(G2) { U.forEach(function (u) { u.g = null; }); G2.forEach(function (g, v) { var L = U.filter(function (u) { return u.aru[v]; }), n = 0; g.forEach(function (t, j) { for (var k = 0; k < t.length; k++, n++) { L[n].g = L[n].g || []; L[n].g[v] = j; } }); }); }
    function saidai(v) { var W = [0]; U.forEach(function (u) { if (u.aru[v] && u.g) W[u.g[v]] = (W[u.g[v]] || 0) + u.h; }); return NS.apply(0, W); }
    function gyome() {
      var n = B.dan, R = [], K = [], i, k, z = 0, r = -1, w = 0, p = null, kagiri = NS(saidai(n), saidai(B.mae === undefined ? n : B.mae)) + .01;
      for (i = U.length - 1; i >= 0; i--) { if (U[i].g && U[i].g[n] !== undefined) z = U[i].g[n]; else if (i === U.length - 1) for (k = i; k >= 0; k--) if (U[k].g && U[k].g[n] !== undefined) { z = U[k].g[n]; break; } K[i] = z; }   // K：新しい割りでの行。抜ける字は、差し替わる相手の行
      for (i = 0; i < U.length; i++) {
        var u = U[i]; if (!u.g) { R[i] = 0; continue; } if (!ima[i]) { R[i] = NS(0, r); continue; }
        var sumi = dai[i] === n, q = { s: sumi, k: K[i], o: u.g[dai[i]] }, tomo = p && (q.k === p.k || !sumi && !p.s && q.o === p.o);
        if (tomo && q.k !== p.k) { var w2 = 0; for (k = i; k < U.length && K[k] === K[i]; k++) if (ima[k]) w2 += U[k].h; tomo = w + w2 <= kagiri; }
        if (!tomo) { r++; w = 0; } w += u.h; R[i] = r; p = q;
      }
      return R;
    }
    // いまの並びから、1字ずつの行き先を出す。いちばん長い行が、行の長さにちょうど合う大きさ（高さにも収める）。下の端は動かさない
    // 行の頭と終わりは、字の箱でなく、墨の端で紙の線にそろえる
    function warifu() {
      var L = o.haba(), T = o.takasa ? o.takasa(B.dan) : 0, ok = o.okuri || 1.2, W = [], mw = 0, n = 0, i, j, u, P = [], R = gyome();
      for (i = 0; i < U.length; i++) { u = U[i]; j = R[i]; var p = P[j]; u.gx = p ? p.gx + p.h - EN.tsume(p.c, u.c) * u.k : -katachi(u.c).l; if (ima[i]) { P[j] = u; W[j] = u.gx + u.h - katachi(u.c).r; n = NS(n, j + 1); } }
      for (j = 0; j < n; j++) mw = NS(mw, W[j] || 0);
      var s = Math.min(L / (mw || 1), o.saidai ? o.saidai() : 9e9), y0 = 0; if (T) { s = Math.min(s, T / (1 + (NS(n, o.gyo ? Math.min(o.gyo[B.dan].length, o.gyo[B.mae || 0].length) : 1) - 1) * ok)); y0 = T - (1 + (n - 1) * ok) * s; } B.s = s; B.n = n;
      for (i = 0; i < U.length; i++) { u = U[i]; u.tx = (u.gx + u.dx) * s; u.ts = s; u.ty = y0 + R[i] * s * ok; if (ima[i] && u.r !== undefined && u.r !== R[i] && u.a > .2 && Math.abs(u.tx - u.x) > s * 1.6) u.tobu = true; u.r = R[i]; }
    }
    function sadaika(v) { var P = [], W = 0; U.forEach(function (u) { if (!u.aru[v]) return; var j = u.g ? u.g[v] : 0, p = P[j], x = p ? p[0] + p[1].h - EN.tsume(p[1].c, u.c) : -katachi(u.c).l; P[j] = [x, u]; W = NS(W, x + u.h - katachi(u.c).r); }); return W; }
    if (o.gyo) wakeru(o.gyo);
    function oku(u) {                                         // 変わった所だけを書きかえる
      var t = 'translate3d(' + u.x.toFixed(2) + 'px,' + u.y.toFixed(2) + 'px,0) scale(' + (u.s / MX).toFixed(5) + ')', a = u.a > .995 ? '1' : u.a.toFixed(3), w = u.w < .01 ? '0' : u.w.toFixed(3);
      if (u.T !== t) u.e.style.transform = u.T = t; if (u.A !== a) { u.e.style.opacity = u.A = a; u.e.style.visibility = +a ? '' : 'hidden'; } if (u.W !== w) u.i.style.opacity = u.W = w;
    }
    B.yotei = function (n) { var L = o.haba(), T = o.takasa ? o.takasa(n) : 0, ok = o.okuri || 1.2, k = o.gyo ? o.gyo[n].length : 1, w = sadaika(n), s = Math.min(L / (w || 1), o.saidai ? o.saidai() : 9e9); if (T) s = Math.min(s, T / (1 + (k - 1) * ok)); return { s: s, y: T ? T - (1 + (k - 1) * ok) * s : 0, n: k }; };
    function sugu() { shimeru = []; U.forEach(function (u) { u.k = 1; u.d = 0; }); warifu(); U.forEach(function (u, i) { u.x = u.tx; u.y = u.ty; u.s = u.ts; u.a = ima[i]; u.w = 0; u.vx = u.vy = u.vs = 0; u.tobu = false; oku(u, i); }); if (o.kawatta) o.kawatta(B); }
    function fuda() { el.setAttribute('data-dan', B.dan); han.forEach(function (l, k) { var b = l.firstElementChild; l.classList.toggle('mae', k < B.dan); l.classList.toggle('ima', k === B.dan); if (b && b.tagName === 'BUTTON') b.tabIndex = k < B.dan ? 0 : -1; }); }
    B.sugu = function (n) { if (n !== undefined) { B.mae = B.dan = n; } junban = []; ima = U.map(function (u) { return u.aru[B.dan]; }); dai = U.map(function () { return B.dan; }); fuda(); hakaru(); sugu(); };
    // 段を替える。途中で替えても、いまの所から続きを組む
    B.kumu = function (n, ato) {
      n = NS(0, Math.min(bun.length - 1, n)); if (n === B.dan && !junban.length) return ato && ato(); B.mae = B.dan; B.dan = n; fuda();
      if (!EN.ugoki()) { B.sugu(n); return ato && ato(); }
      junban = []; shimeru = []; var nuku = []; U.forEach(function (u, i) { var t = u.aru[n]; if (ima[i] && !t) nuku.push(i); else if (!ima[i] && t) { junban.push([i, nuku.shift()]); } else if (ima[i] && nuku.length) { while (nuku.length) junban.push([undefined, nuku.shift()]); } }); while (nuku.length) junban.push([undefined, nuku.shift()]);
      if (B.n > 1 || o.gyo && o.gyo[n].length > 1) junban.sort(function (x, y) { return (x[0] === undefined ? 0 : 1) - (y[0] === undefined ? 0 : 1); });
      B.K = junban.length; B.k = 0; B.ato = ato; tokei = 0; ma = 0; U.forEach(function (u) { u.e.style.willChange = 'transform,opacity'; }); el.setAttribute('data-kumi', ''); if (!ugoki) { ugoki = true; EN.ugokasu(koma2); }
    };
    var ma = 0;
    function tsugi() { var j = junban.shift(); if (!j) return; B.k++; if (j[1] !== undefined) { ima[j[1]] = 0; U[j[1]].w = 1; } if (j[0] !== undefined) { var u = U[j[0]], f = j[1] !== undefined && U[j[1]]; ima[j[0]] = 1; dai[j[0]] = B.dan; u.k = 0; warifu(); u.x = (f ? f.x : u.tx) + u.h * u.ts * (f ? .2 : .42); u.y = f ? f.y : u.ty; u.s = f ? f.s : u.ts; u.vx = u.vy = u.vs = 0; u.w = 1; u.a = 0; u.m = f ? .035 : .06; if (f) f.a = Math.min(f.a, .4); } if (j[0] !== undefined) U.forEach(function (u, i) { if (i <= j[0]) dai[i] = B.dan; }); if (!junban.length) { dai = U.map(function () { return B.dan; }); shimeru = U.filter(function (u, i) { return ima[i] && u.k < 1; }); ma = shimeru.length ? .09 : 0; } warifu(); oshi(j[0] === undefined ? j[1] : j[0], .004); }
    // 1字動くと、となりから順に押される
    function oshi(z, t) { var n = 0, i; for (i = z + 1; i < U.length; i++) if (ima[i]) U[i].d = NS(U[i].d, ++n * t); for (n = 0, i = z - 1; i >= 0; i--) if (ima[i]) U[i].d = NS(U[i].d, ++n * t * .7); }
    // 全部入ったら、左から順に、字の形のとおりに詰める。詰まった分だけ、行は一段大きく締まる
    function shime() { var u = shimeru.shift(); u.k = 1; u.w = NS(u.w, .8); warifu(); oshi(U.indexOf(u), .006); }
    B.oku = oku;
    function koma2(dt) {
      if (B.yameta) return ugoki = false;
      tokei += dt; while (junban.length && tokei >= B.aida()) { tokei -= B.aida(); tsugi(); }
      if (!junban.length && shimeru.length) { ma -= dt; while (shimeru.length && ma <= 0) { ma += B.shimaru; shime(); } }
      var n = Math.ceil(dt / .008), h = dt / n, q = 0, k, o2 = 30, z = .84;
      for (k = 0; k < n; k++) U.forEach(function (u) { if (u.d > 0) u.d -= h; if (u.tobu) return; u.my = u.ty; u.ms = u.ts; if (!(u.d > 0) || u.mx === undefined) u.mx = u.tx; u.vx += (o2 * o2 * (u.mx - u.x) - 2 * z * o2 * u.vx) * h; u.x += u.vx * h; u.vy += (o2 * o2 * (u.my - u.y) - 2 * z * o2 * u.vy) * h; u.y += u.vy * h; u.vs += (o2 * o2 * (u.ms - u.s) - 2 * o2 * u.vs) * h; u.s += u.vs * h; });
      U.forEach(function (u, i) { if (u.tobu) { q = 9; if (!(u.d > 0)) u.a -= dt * 15; if (u.a <= 0 || !ima[i]) { u.a = NS(0, u.a); u.tobu = false; u.x = u.mx = u.tx; u.y = u.my = u.ty; u.s = u.ms = u.ts; u.vx = u.vy = u.vs = 0; u.w = 1; } oku(u, i); return; } if (u.m > 0) u.m -= dt; else u.a += (ima[i] - u.a) * Math.min(1, dt * (ima[i] ? 30 : 34)); if (Math.abs(ima[i] - u.a) < .004) u.a = ima[i]; u.w *= Math.exp(-dt * (u.k < 1 ? .5 : 7)); q = NS(q, Math.abs(u.tx - u.x) + Math.abs(u.vx) * .02 + Math.abs(u.ts - u.s), u.w * .5); oku(u, i); });
      if (o.kawatta) o.kawatta(B, dt);
      if (!junban.length && !shimeru.length && q < .06) { ugoki = false; U.forEach(function (u) { u.x = u.tx; u.y = u.ty; u.s = u.ts; u.w = 0; oku(u); u.e.style.willChange = ''; }); el.removeAttribute('data-kumi'); if (o.kawatta) o.kawatta(B); if (B.ato) { var f = B.ato; B.ato = null; f(); } return false; }
    }
    B.shimaru = .026;
    B.aida = function () { var e = B.K > 1 ? B.k / (B.K - 1) : 0; return o.toki / B.K * (.62 + .76 * e); };   // 終わりほど、間をとる
    // 字の位置：版の中で、その言葉が最初に出る所の四角（oki の左上から px）
    B.basho = function (kotoba) { var L = U.filter(function (u, i) { return ima[i]; }), s = L.map(function (u) { return u.c; }).join(''), k = s.indexOf(kotoba); if (k < 0) return null; var a = L[k], z = L[k + kotoba.length - 1]; return { x: a.tx, y: a.ty, w: z.tx + z.h * z.ts - a.tx, s: a.ts }; };
    hakaru(); B.sugu(0); B.naosu = function (g) { if (g) { o.gyo = g; wakeru(g); } hakaru(); sugu(); };
  };
})(typeof window === 'undefined' ? globalThis : window);
