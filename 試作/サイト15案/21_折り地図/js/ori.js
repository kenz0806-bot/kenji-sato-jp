/* 1か所を引くと、縦も横も一度にひらく紙。その形の計算だけ（画面には触らない。Node でも読める）
   使い方：
     var k = ORI.kami({retsu:12, dan:5, h:1.27});   retsu 横の面の数、dan 縦の面の数、w・h 1面の大きさ（w は 1 が基準）
                                                     muki:'yoko' で、まっすぐな折り目を横にする（縦に長い紙はこちら）
                                                     atsu で、1枚の厚みを変える（重ねる枚数が増えたとき。無ければ、どの紙も同じ ORI.ATSU）
     var o = k.oku(.5);        0＝たたんだ包み、1＝ひらいた紙。途中の値も、全部の面が同じ割合だけひらく
     o.ten（頂点）o.M（向き）o.theta（角度）    k.sen()（折り目。山と谷）    k.menseki(o)（面積の合計）
     ORI.e(k, {...})           絵にする（SVG の文字列）。頭の包み、題のアイコン、折り図に使う */
(function (G) {
  'use strict';
  var ORI = G.ORI = G.ORI || {}, DO = Math.PI / 180;
  ORI.NANAME = 12;                                       // 斜めの折り目の傾き（度）。どの紙も、これだけ
  ORI.ATSU = .0044;                                      // 紙1枚の厚み（1面の幅を 1 として）。どの紙も同じ紙
  var g = (90 - ORI.NANAME) * DO, SIN = Math.sin(g), COS = Math.cos(g), TAN = Math.tan(g);
  var lerp = function (a, b, t) { return a + (b - a) * t; }, hasami = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var nameraka = function (a, b, x) { x = hasami((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  ORI.lerp = lerp; ORI.hasami = hasami; ORI.nameraka = nameraka;

  ORI.kami = function (o) {
    var R = o.retsu, D = o.dan, w = o.w || 1, h = o.h || 1, yoko = o.muki === 'yoko';
    var ni = yoko ? D : R, nj = yoko ? R : D, bf = yoko ? h : w, a = yoko ? w : h, b = bf / SIN, v0 = b * COS;
    var K = { retsu: R, dan: D, w: w, h: h, yoko: yoko, ni: ni, nj: nj, bf: bf, a: a, b: b, v0: v0, haba: R * w, take: D * h, men: R * D };
    // 線 i の左右のずれ、面 (i,j) の向きの符号。最後の面（右下）が、たたんだときいちばん上に表を向けて来る
    var sgn = K.sgn = function (i) { return (ni - i) & 1 ? 1 : -1; };
    K.sv = function (i) { return -sgn(i); };
    K.sh = function (j) { return (nj - j) & 1 ? -1 : 1; };
    // 平らなときの、折り目に沿った長さ。端は紙の縁でまっすぐ切る（どの段も面積が同じになる）
    var q = K.q = function (i, j) { return j <= 0 ? 0 : j >= nj ? nj * a : j * a + sgn(i) * v0 / 2; };
    K.hira = function (i, j) { return yoko ? [q(i, j), i * bf] : [i * bf, q(i, j)]; };

    // 角度1つから、4つの長さが決まる
    K.nagasa = function (th) {
      var c = Math.cos(th), s = Math.sin(th), u = Math.sqrt(1 + c * c * TAN * TAN);
      return { S: b * c * TAN / u, V: b / u, L: a * Math.sqrt(1 - s * s * SIN * SIN), H: a * s * SIN };
    };
    var ten1 = function (n, i, j, z) {                   // 折ったときの頂点。z に [x,y,z] を入れて返す
      var y, k; z = z || [0, 0, 0]; z[0] = i * n.S;
      if (j > 0 && j < nj) { z[1] = j * n.L + sgn(i) * n.V / 2; z[2] = (nj - j) & 1 ? n.H : 0; return z; }
      if (j <= 0) { k = q(i, 1) / a; y = n.L + sgn(i) * n.V / 2; z[1] = y - k * n.L; z[2] = ((nj - 1) & 1 ? n.H : 0) - k * n.H * K.sh(0); return z; }
      k = (nj * a - q(i, nj - 1)) / a; y = (nj - 1) * n.L + sgn(i) * n.V / 2; z[1] = y + k * n.L; z[2] = n.H + k * n.H * K.sh(nj - 1); return z;
    };
    K.ten1 = ten1;
    if (nj === 1) ten1 = K.ten1 = function (n, i, j, z) { z = z || [0, 0, 0]; z[0] = i * n.S; z[1] = j * n.L + sgn(i) * n.V / 2 * 0; z[2] = j ? 0 : n.H; return z; };
    // 左上の角から右下の角までの長さ。引いた分だけ、これが伸びる
    var kado = K.kado = function (th) { var n = K.nagasa(th), p = ten1(n, 0, 0), r = ten1(n, ni, nj); return [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; };
    var taikaku = K.taikaku = function (th) { var d = kado(th); return Math.hypot(d[0], d[1], d[2]); };
    // たたみきった角度：重なった紙の厚みで止まる。厚みは面の数に比例する
    var AT = K.atsu = o.atsu || ORI.ATSU, usui = AT * nj / b, sg = usui / Math.sqrt(1 - usui * usui);
    K.toji = Math.acos(hasami(sg / TAN, 0, 1)); K.atsumi = AT * ni * nj;
    var Dt = taikaku(K.toji), Dh = taikaku(0);
    // 引いた割合 p → 角度。左上から右下までの長さが、引いた分だけ伸びるように解く
    K.theta = function (p) {
      if (p <= 0) return K.toji; if (p >= 1) return 0;
      var m = Dt + (Dh - Dt) * p, x = 0, y = K.toji; for (var k = 0; k < 44; k++) { var c = (x + y) / 2; if (taikaku(c) > m) x = c; else y = c; } return (x + y) / 2;
    };
    // 机の上に置いたときの、向き。たたむと面が机に寝て、ひらくと紙が机に寝る。引く向き（左上→右下）は、いつも同じ
    K.oku = function (p, z) {
      z = z || {}; var th = K.theta(p), n = K.nagasa(th), phi = z.phi !== undefined ? z.phi : K.neru(p, th), c = Math.cos(phi), s = Math.sin(phi);
      // 列ごとの行列：模型の x, y, z が、机の X（右）Y（奥）Z（上）のどこへ行くか
      var M = yoko ? [[0, -c, s], [1, 0, 0], [0, s, c]] : [[c, 0, s], [0, -1, 0], [-s, 0, c]];
      var d = kado(th), X = M[0][0] * d[0] + M[1][0] * d[1] + M[2][0] * d[2], Y = M[0][1] * d[0] + M[1][1] * d[1] + M[2][1] * d[2];
      var psi = Math.atan2(-K.take, K.haba) - Math.atan2(Y, X) + (z.mawasu || 0), cp = Math.cos(psi), sp = Math.sin(psi);
      M = M.map(function (v) { return [v[0] * cp - v[1] * sp, v[0] * sp + v[1] * cp, v[2]]; });
      var T = new Float32Array((ni + 1) * (nj + 1) * 3), t = [0, 0, 0], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], i, j, k, e = 0;
      for (i = 0; i <= ni; i++) for (j = 0; j <= nj; j++) { ten1(n, i, j, t); for (k = 0; k < 3; k++) { var x = M[0][k] * t[0] + M[1][k] * t[1] + M[2][k] * t[2]; T[e++] = x; if (x < mn[k]) mn[k] = x; if (x > mx[k]) mx[k] = x; } }
      var cx = (mn[0] + mx[0]) / 2, cy = (mn[1] + mx[1]) / 2, cz = mn[2];
      for (e = 0; e < T.length; e += 3) { T[e] -= cx; T[e + 1] -= cy; T[e + 2] -= cz; }
      return { p: p, theta: th, n: n, M: M, ten: T, haba: mx[0] - mn[0], oku: mx[1] - mn[1], takasa: mx[2] - mn[2] };
    };
    // 寝る向き：重なった厚みと、面の立ち上がりの、低いほうへ。これも角度1つから決まる
    K.neru = function (p, th) { var f = function (t) { var n = K.nagasa(t), x = ni * n.S; return Math.atan2(n.H * n.H, x * x); }; return p <= 0 ? Math.PI / 2 : f(th) / f(K.toji) * Math.PI / 2; };
    // 面の法線（表の側）。向きは、行と列の偶数・奇数だけで決まる
    K.muki = function (n, sv, sh) { var x = sv * sh * n.V * n.H, y = -sh * n.S * n.H, z = n.S * n.L, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    // 折り目の線。yama は、刷った側から見て山か谷か
    K.sen = function () {
      var o = [], i, j, p, r;
      for (i = 1; i < ni; i++) for (j = 0; j < nj; j++) { p = K.hira(i, j); r = K.hira(i, j + 1); o.push({ x1: p[0], y1: p[1], x2: r[0], y2: r[1], yama: K.sv(i) * K.sh(j) > 0, sugu: true }); }
      for (j = 1; j < nj; j++) for (i = 0; i < ni; i++) { p = K.hira(i, j); r = K.hira(i + 1, j); o.push({ x1: p[0], y1: p[1], x2: r[0], y2: r[1], yama: !!((nj - j) & 1), sugu: false }); }
      return o;
    };
    // 面 (i,j) の4つの角（平らな紙の上）
    K.men4 = function (i, j) { return [K.hira(i, j), K.hira(i + 1, j), K.hira(i + 1, j + 1), K.hira(i, j + 1)]; };
    // 面積の合計。ひらいても、たたんでも同じ
    K.menseki = function (o) {
      var A = 0, T = o.ten, at = function (i, j) { var e = (i * (nj + 1) + j) * 3; return [T[e], T[e + 1], T[e + 2]]; };
      var san = function (p, q, r) { var a = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], b = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; return Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) / 2; };
      for (var i = 0; i < ni; i++) for (var j = 0; j < nj; j++) { var p = at(i, j), q = at(i + 1, j), r = at(i + 1, j + 1), s = at(i, j + 1); A += san(p, q, r) + san(p, r, s); } return A;
    };
    return K;
  };

  // 光は、いつも左の奥の上から。どのページの紙も、この1つの光で照らす
  var HI = ORI.HI = (function (v) { var l = Math.hypot(v[0], v[1], v[2]); return v.map(function (x) { return x / l; }); })([-.60, .50, .78]);
  // 見る人の位置。cx,cy 紙の中心を置く所／shaku 1面の幅が何 px か／katamuki 見おろす角度（0＝真上）／kyori 目までの遠さ（1面の幅の何倍か）
  ORI.kamera = function (z) { var D = z.kyori || 12, t = (z.katamuki || 0) * DO, c = Math.cos(t), s = Math.sin(t); return { f: D * z.shaku, D: D, c: c, s: s, cx: z.cx, cy: z.cy, cam: [0, -D * s, D * c] }; };
  ORI.gamen = function (k, p) { var y = p[1] * k.c + p[2] * k.s, d = k.D + p[1] * k.s - p[2] * k.c; return [k.cx + k.f * p[0] / d, k.cy - k.f * y / d]; };
  // たたんだ包みを、幅 w・高さ h の箱に収める大きさ（SVG と WebGL で同じ大きさになる）
  ORI.MIRU = 34;
  ORI.osameru = function (k, w, h) { var o = k.oku(0), t = ORI.MIRU * DO; return .8 * Math.min(w / o.haba, h / (o.oku * Math.cos(t) + o.takasa * Math.sin(t))); };
  ORI.tsuno = function (k) { return Math.min(.36, k.a * .34, k.bf * .36); };                 // 角の折り返しの大きさ

  var lin = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); };
  var hex = function (c) { return '#' + c.map(function (x) { return ('0' + Math.round(255 * Math.pow(hasami(x, 0, 1), 1 / 2.2)).toString(16)).slice(-2); }).join(''); };
  var maru = function (x) { return Math.round(x * 10) / 10; }, sumi = function (P) { return P.map(function (q) { return maru(q[0]) + ' ' + maru(q[1]); }).join('L'); };
  function kakoi(P) {                                       // 点の集まりの外まわり（影の形）
    P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var X = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, L = [], U = [];
    P.forEach(function (p) { while (L.length > 1 && X(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); }); P.reverse().forEach(function (p) { while (U.length > 1 && X(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); });
    return L.slice(0, -1).concat(U.slice(0, -1));
  }
  /* 折った紙を、SVG の文字列にする（JS も WebGL も無いときの包み、題のアイコン、折り図）
     z：p, cx, cy, shaku, katamuki, kyori と、omote, ura, ji（色）, kage（影の色。無ければ影なし）, id（影のぼかしの名前）, uki（角の折り返しの浮き）, heri（縁の線の濃さ） */
  ORI.e = function (k, z) {
    var p = z.p || 0, o = k.oku(p, z), c = ORI.kamera(z), T = o.ten, M = o.M, n = o.n, F = [], ni = k.ni, nj = k.nj, e = ORI.tsuno(k), G = [], s = '';
    var om = lin(z.omote || '#74243d'), ur = lin(z.ura || '#e9d6dc'), heri = z.heri === undefined ? .5 : z.heri;
    var at = function (i, j) { var q = (i * (nj + 1) + j) * 3; return [T[q], T[q + 1], T[q + 2]]; }, mz = function (a, b, t) { return a.map(function (x, q) { return x + (b[q] - x) * t; }); };
    var nuru = function (N, C) { var E = .66 * Math.max(0, N[0] * HI[0] + N[1] * HI[1] + N[2] * HI[2]) / HI[2] + .34 * (.35 + .65 * (.5 + .5 * N[2])); return hex(C.map(function (x) { return x * E; })); };
    var omoteMuki = function (N, m) { return N[0] * (c.cam[0] - m[0]) + N[1] * (c.cam[1] - m[1]) + N[2] * (c.cam[2] - m[2]) > 0; };
    for (var i = 0; i < ni; i++) for (var j = 0; j < nj; j++) {
      var P = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], m = [0, 1, 2].map(function (q) { return (P[0][q] + P[1][q] + P[2][q] + P[3][q]) / 4; }), N = k.muki(n, k.sv(i), k.sh(j)), last = i === ni - 1 && j === nj - 1;
      N = [0, 1, 2].map(function (q) { return M[0][q] * N[0] + M[1][q] * N[1] + M[2][q] * N[2]; });
      var omo = omoteMuki(N, m), iro = nuru(omo ? N : N.map(function (x) { return -x; }), omo ? om : ur);
      if (last) { var la = nj * k.a - k.q(ni, nj - 1), ta = mz(P[2], P[3], e / k.bf), tb = mz(P[2], P[1], e / la), C = P[2], h = [0, 1, 2].map(function (q) { return (ta[q] + tb[q]) / 2; }), r = h.map(function (x, q) { return x - C[q]; }), rl = Math.hypot(r[0], r[1], r[2]), uk = z.uki === undefined ? .42 : z.uki, Q = h.map(function (x, q) { return x + r[q] * Math.cos(uk) + N[q] * rl * Math.sin(uk); }); G = [ta, tb, Q, N]; P = [P[0], P[1], tb, ta, P[3]]; }
      F.push({ P: P.map(function (q) { return ORI.gamen(c, q); }), z: p < .02 ? m[2] : -(c.D + m[1] * c.s - m[2] * c.c), iro: iro, last: last });
    }
    F.sort(function (a, b) { return a.z - b.z; });
    // 見えない面は描かない：手前から順に、粗い升目へ塗っていき、1つも残らない面を外す
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; F.forEach(function (f) { f.P.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); });
    var g = 120, us = new Uint8Array(g * g), dx = (x1 - x0) / g, dy = (y1 - y0) / g;
    for (var f = F.length - 1; f >= 0; f--) { var Pq = F[f].P, kazu = 0; for (var b = 0; b < g; b++) { var yy = y0 + (b + .5) * dy; for (var a = 0; a < g; a++) { if (us[b * g + a]) continue; var xx = x0 + (a + .5) * dx, uchi = false; for (var u = 0, v = Pq.length - 1; u < Pq.length; v = u++) if ((Pq[u][1] > yy) !== (Pq[v][1] > yy) && xx < (Pq[v][0] - Pq[u][0]) * (yy - Pq[u][1]) / (Pq[v][1] - Pq[u][1]) + Pq[u][0]) uchi = !uchi; if (uchi) { us[b * g + a] = 1; kazu++; } } } F[f].kazu = kazu; }
    if (z.kage) {
      var K1 = [], K2 = []; for (i = 0; i < T.length; i += 3) { var hh = T[i + 2]; K1.push(ORI.gamen(c, [T[i] - HI[0] / HI[2] * hh, T[i + 1] - HI[1] / HI[2] * hh, 0])); K2.push(ORI.gamen(c, [T[i] - HI[0] / HI[2] * hh * .35, T[i + 1] - HI[1] / HI[2] * hh * .35, 0])); }
      var S = z.shaku, id = z.id || 'kage'; s += '<defs><filter id="' + id + 'a" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="' + maru(S * .10) + '"/></filter><filter id="' + id + 'b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + maru(S * .022) + '"/></filter></defs>';
      s += '<path d="M' + sumi(kakoi(K1.concat(K2))) + 'Z" fill="' + z.kage + '" opacity=".42" filter="url(#' + id + 'a)"/><path d="M' + sumi(kakoi(K1.concat(K2))) + 'Z" fill="' + z.kage + '" opacity=".5" filter="url(#' + id + 'b)"/>';
    }
    // 重なった紙の縁は、2px に1枚ずつ
    var step = Math.max(1, Math.round(2 / Math.max(.01, z.shaku * k.atsumi * Math.sin((z.katamuki || 0) * DO) / F.length)));
    s += '<g stroke="' + (z.ji || '#ead5db') + '" stroke-opacity="' + heri + '" stroke-width="' + (z.sen || .7) + '" stroke-linejoin="round">';
    F.forEach(function (f, q) { if (f.kazu || (p < .02 && q % step === 0)) s += '<path d="M' + sumi(f.P) + 'Z" fill="' + f.iro + '"/>'; });
    if (G.length) { var ka = [0, 1, 2].map(function (q) { return G[2][q] - G[3][q] * 0; }), kq = ORI.gamen(c, [ka[0] + .05, ka[1] - .045, Math.max(0, ka[2] - .12)]); s += '</g><path d="M' + sumi([ORI.gamen(c, G[0]), ORI.gamen(c, G[1]), kq]) + 'Z" fill="' + (z.kage || '#14020a') + '" opacity=".28"/><g stroke="' + (z.ji || '#ead5db') + '" stroke-opacity="' + heri + '" stroke-width="' + (z.sen || .7) + '"><path d="M' + sumi([ORI.gamen(c, G[0]), ORI.gamen(c, G[1]), ORI.gamen(c, G[2])]) + 'Z" fill="' + hex(ur.map(function (x) { return x * 1.02; })) + '"/>'; }
    return s + '</g>';
  };
  /* 折り目の線（平らな紙の上）。1面の幅を何 px にするかだけ決める。yama 山折り、tani 谷折り */
  ORI.sen = function (k, haba) {
    var y = '', t = ''; k.sen().forEach(function (l) { var d = 'M' + [l.x1, l.y1].map(function (v) { return Math.round(v * haba * 100) / 100; }).join(' ') + 'L' + [l.x2, l.y2].map(function (v) { return Math.round(v * haba * 100) / 100; }).join(' '); if (l.yama) y += d; else t += d; });
    return '<path class="yama" d="' + y + '"/><path class="tani" d="' + t + '"/>';
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
