/* 業務の側の紙。1つの値 p だけで、全部の面の場所・向き・明るさ・影が決まる。
   書き出すとき（kata/gyoumu.mjs）も、画面で引くときも、同じこの計算を使う。だから、最初の絵と、動きだした絵が、1px もずれない
   z.k  'm' 縦も横も一度にひらく紙（r 列、d 段、h 1面の高さ÷幅）
        'n' 横に長い紙（w 面の幅の並び、h 高さ）   'v' 縦に長い紙（w 幅、h 面の高さの並び）
        a いちばん立ったときの角度、g 面ごとの立ち方の割合（無ければ、どの面も同じ） */
(function (G) {
  'use strict';
  var ORI = G.ORI, HI = ORI.HI, DO = Math.PI / 180, lerp = ORI.lerp, hasami = ORI.hasami, U = 200, TERI = [.44, .25, .32], GY = ORI.gyoumu = { U: U };
  var e3 = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, hiku = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var lin = function (h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }, hex = function (c) { return '#' + c.map(function (x) { return ('0' + Math.round(255 * Math.pow(hasami(x, 0, 1), 1 / 2.2)).toString(16)).slice(-2); }).join(''); };
  // TERI：影になった面には、机の臙脂が照り返す（白い紙の影が、灰色にならない）
  var su = function (x) { return String(+(+x).toPrecision(5)); };

  GY.kumu = function (z) {
    var M = [], K = { z: z }, i, j;
    if (z.k === 'm') {
      var k = ORI.kami({ retsu: z.r, dan: z.d, h: z.h || 1 });
      for (j = 0; j < z.d; j++) for (i = 0; i < z.r; i++) M.push({ i: i, j: j, f: k.men4(i, j) });
      if (z.jun === 'c') M.sort(function (a, b) { return a.i - b.i || a.j - b.j; });
      K.haba = k.haba; K.take = k.take;
      K.ten = function (p) { var T = k.oku(p).ten, at = function (i, j) { var e = (i * (z.d + 1) + j) * 3; return [T[e], T[e + 1], T[e + 2]]; }; return M.map(function (m) { return [at(m.i, m.j), at(m.i + 1, m.j), at(m.i + 1, m.j + 1), at(m.i, m.j + 1)]; }); };
    } else {
      var yoko = z.k === 'n', L = yoko ? z.w : z.h, B = yoko ? z.h : z.w, X = [0], g = z.g || []; L.forEach(function (w, i) { X.push(X[i] + w); });
      L.forEach(function (w, i) { var a = X[i], b = X[i + 1]; M.push({ i: yoko ? i : 0, j: yoko ? 0 : i, f: yoko ? [[a, 0], [b, 0], [b, B], [a, B]] : [[0, a], [B, a], [B, b], [0, b]] }); });
      K.haba = yoko ? X[L.length] : B; K.take = yoko ? B : X[L.length];
      K.ten = function (p) {                               // 引いた割合が、そのまま、のびた長さの割合になる
        var c = lerp(Math.cos((z.a || 80) * DO), 1, hasami(p, 0, 1)), th = Math.acos(c), x = 0, y = 0, V = [[0, 0]], mn = 0;
        L.forEach(function (w, i) { var t = th * (g[i] === undefined ? 1 : g[i]); x += w * Math.cos(t); y += (i & 1 ? -1 : 1) * w * Math.sin(t); V.push([x, y]); if (y < mn) mn = y; });
        return L.map(function (w, i) { var a = V[i], b = V[i + 1], s = x / 2; return yoko ? [[a[0] - s, B / 2, a[1] - mn], [b[0] - s, B / 2, b[1] - mn], [b[0] - s, -B / 2, b[1] - mn], [a[0] - s, -B / 2, a[1] - mn]] : [[-B / 2, s - a[0], a[1] - mn], [B / 2, s - a[0], a[1] - mn], [B / 2, s - b[0], b[1] - mn], [-B / 2, s - b[0], b[1] - mn]]; });
      };
    }
    // 1面ずつの、平らな形（箱の幅・高さと、切り抜きの角）
    var kd = z.kado === undefined ? 34 : z.kado; K.men = M.length;
    K.hira = M.map(function (m, n) {
      var xs = m.f.map(function (q) { return q[0]; }), ys = m.f.map(function (q) { return q[1]; }), x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), P = m.f.map(function (q) { return [(q[0] - x0) * U, (q[1] - y0) * U]; }), owari = n === M.length - 1;
      var W = Math.max.apply(null, xs) - x0, H = Math.max.apply(null, ys) - y0, C = P.slice(); if (owari && kd) C = [P[0], P[1], [P[2][0], P[2][1] - kd], [P[2][0] - kd, P[2][1]], P[3]];
      return { i: m.i, j: m.j, f: m.f, x0: x0, y0: y0, w: W * U, h: H * U, ue: Math.max(P[0][1], P[1][1]), shita: H * U - Math.min(P[2][1], P[3][1]), kiru: 'polygon(' + C.map(function (q) { return su(q[0]) + 'px ' + su(q[1]) + 'px'; }).join(',') + ')' };
    });
    return K;
  };

  // q：p, x, y（紙の中心）, s（1面の幅 px）, t（見おろす角度）, m（机の上での向き）, D（目までの遠さ）
  GY.egaku = function (K, q, iro) {
    var F = K.ten(q.p), c0 = Math.cos((q.m || 0) * DO), s0 = Math.sin((q.m || 0) * DO), cam = ORI.kamera({ cx: q.x, cy: q.y, shaku: q.s, katamuki: q.t, kyori: q.D || 14 }), kage = [], mn = [1e9, 1e9], mx = [-1e9, -1e9];
    F = F.map(function (P) { return P.map(function (v) { var r = [v[0] * c0 - v[1] * s0, v[0] * s0 + v[1] * c0, v[2]]; for (var a = 0; a < 2; a++) { if (r[a] < mn[a]) mn[a] = r[a]; if (r[a] > mx[a]) mx[a] = r[a]; } return r; }); });
    var ox = (mn[0] + mx[0]) / 2, oy = (mn[1] + mx[1]) / 2, D = cam.D, yy = function (v) { return v[1] * cam.c + v[2] * cam.s; }, dd = function (v) { return v[1] * cam.s - v[2] * cam.c; };
    var men = F.map(function (P, n) {
      P.forEach(function (v) { v[0] -= ox; v[1] -= oy; });
      var h = K.hira[n], f = h.f, a1 = [f[1][0] - f[0][0], f[1][1] - f[0][1]], a3 = [f[3][0] - f[0][0], f[3][1] - f[0][1]], de = a1[0] * a3[1] - a1[1] * a3[0], E1 = hiku(P[1], P[0]), E3 = hiku(P[3], P[0]);
      var X = [0, 1, 2].map(function (a) { return (E1[a] * a3[1] - E3[a] * a1[1]) / de / U; }), Y = [0, 1, 2].map(function (a) { return (E3[a] * a1[0] - E1[a] * a3[0]) / de / U; }), O = [0, 1, 2].map(function (a) { return P[0][a] - (f[0][0] - h.x0) * U * X[a] - (f[0][1] - h.y0) * U * Y[a]; });
      var N = e3(Y, X), l = Math.hypot(N[0], N[1], N[2]) || 1; N = N.map(function (x) { return x / l; });
      var m = [0, 1, 2].map(function (a) { return (P[0][a] + P[1][a] + P[2][a] + P[3][a]) / 4; }), ura = N[0] * (cam.cam[0] - m[0]) + N[1] * (cam.cam[1] - m[1]) + N[2] * (cam.cam[2] - m[2]) < 0; if (ura) N = N.map(function (x) { return -x; });
      var E = .66 * Math.max(0, N[0] * HI[0] + N[1] * HI[1] + N[2] * HI[2]) / HI[2] + .34 * (.35 + .65 * (.5 + .5 * N[2])), d0 = D + dd(O), dX = dd(X) / d0, dY = dd(Y) / d0, x0 = cam.f * O[0] / d0, y0 = -cam.f * yy(O) / d0;
      P.forEach(function (v) { [1, .35].forEach(function (k) { kage.push(ORI.gamen(cam, [v[0] - HI[0] / HI[2] * v[2] * k, v[1] - HI[1] / HI[2] * v[2] * k, 0])); }); });
      var C = iro(n, ura);
      return { a: 'matrix3d(' + [cam.f * X[0] / d0 + cam.cx * dX, -cam.f * yy(X) / d0 + cam.cy * dX, 0, dX, cam.f * Y[0] / d0 + cam.cx * dY, -cam.f * yy(Y) / d0 + cam.cy * dY, 0, dY, 0, 0, 1, 0, cam.cx + x0, cam.cy + y0, 0, 1].map(su).join(',') + ')', i: hex(lin(C).map(function (x, k) { return x * (E + Math.max(0, 1 - E) * TERI[k]); })), E: E, ura: ura, oku: -(D + dd(m)), P: P };
    });
    men.map(function (m, n) { return [m.oku, n]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (r, k) { men[r[1]].z = k + 1; });
    var P2 = men[men.length - 1].P[2];
    return { men: men, kado: ORI.gamen(cam, P2), kage: kakoi(kage) };
  };
  function kakoi(P) {
    P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var X = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, L = [], H = [];
    P.forEach(function (p) { while (L.length > 1 && X(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); }); P.reverse().forEach(function (p) { while (H.length > 1 && X(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); });
    return 'polygon(' + L.slice(0, -1).concat(H.slice(0, -1)).map(function (q) { return Math.round(q[0] + 400) + 'px ' + Math.round(q[1] + 300) + 'px'; }).join(',') + ')';
  }
  // ひらききった所：紙が画面いっぱいに、まっすぐ寝る
  GY.hiraki = function (K, z) { var s = Math.min((z.W - 2 * (z.yo || 0)) / K.haba, (z.H - (z.ue || 90) - 30) / K.take); return { p: 1, x: z.W / 2, y: (z.ue || 90) + (z.H - (z.ue || 90) - 30) / 2, s: s, t: 0, m: 0, D: 40 }; };
  GY.mazeru = function (a, b, t) { var o = {}; ['p', 'x', 'y', 't', 'm'].forEach(function (k) { o[k] = lerp(a[k] || 0, b[k] || 0, t); }); o.s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), t)); o.D = lerp(a.D || 14, b.D || 14, t); return o; };
  if (typeof document === 'undefined') return;

  var D = document, KS = G.KS, sp = matchMedia('(max-width:699px)');
  // コマ送りは、ページに1本。紙を引く部品（ori-hiraku.js）が後から来たら、そちらに任せる
  var shigoto = [], raf = 0, mae = 0;
  function susumu(dt) { shigoto = shigoto.filter(function (f) { return f(dt) !== false; }); }
  function koma(t) { raf = 0; var dt = Math.min(.05, Math.max(.001, (t - mae) / 1000)); mae = t; susumu(dt); if (shigoto.length && !G.__manual) raf = requestAnimationFrame(koma); }
  function ugokasu(f) { if (ORI.men) return ORI.ugokasu(f); if (shigoto.indexOf(f) < 0) shigoto.push(f); if (!raf && !G.__manual) { mae = performance.now(); raf = requestAnimationFrame(koma); } }
  if (!G.__tick) G.__tick = function (dt, n) { for (n = n || 1; n-- > 0;) susumu(dt || 1 / 60); };
  GY.ugokasu = ugokasu;

  function umu(B) {
    var S = JSON.parse(B.getAttribute('data-g')), L = [].slice.call(B.querySelectorAll('.g-m')), kg = B.querySelector('.g-kage i'), tsu = B.querySelector('.g-tsumami'), dai = B.querySelector('.g-dai'), K, z, moto, saki, t = 0, vt = 0, to = 0, w = 4.6, okuri = 0, furi = 0, vf = 0, nigiri = null, hayasa = 0;
    function erabu() { z = sp.matches ? S.sp : S.pc; K = GY.kumu(z); moto = z.q; saki = GY.hiraki(K, z); }
    function nuru() {
      var q = GY.mazeru(moto, saki, t); q.p = hasami(q.p + (1 - q.p) * okuri * .62 * (1 - t) + furi * (1 - t), .02, 1);
      var g = GY.egaku(K, q, function (n, u) { return u ? S.ura : S.iro[S.nuri ? S.nuri[n] : 0]; });
      g.men.forEach(function (m, n) { var e = L[n], s = e.style; s.transform = m.a; s.backgroundColor = m.i; s.zIndex = m.z; e.classList.toggle('ura', m.ura); });
      kg.style.clipPath = g.kage; if (tsu) { tsu.style.left = g.kado[0] + 'px'; tsu.style.top = g.kado[1] + 'px'; } B._kado = g.kado;
    }
    function ichi(dt) {
      for (var n = Math.ceil(dt / .008), h = dt / n; n--;) { vt += (w * w * (to - t) - 2 * w * vt) * h; t += vt * h; vf += (-52 * furi - 5.2 * vf) * h; furi += vf * h; }
      var owari = Math.abs(to - t) < .0006 && Math.abs(vt) < .004 && Math.abs(furi) < .0006 && Math.abs(vf) < .004; if (owari) { t = to; vt = furi = vf = 0; } t = hasami(t, 0, 1); nuru(); return !owari;
    }
    function iku(a) { to = a ? 1 : 0; B.classList.toggle('aite', !!a); if (tsu) tsu.setAttribute('aria-expanded', String(!!a)); if (KS.ugoki()) ugokasu(ichi); else { t = to; nuru(); } }
    erabu();
    // 送ると、その分だけ、紙がひらいていく（読む字は動かない）
    KS.yomi(function () { var o = hasami(scrollY / Math.max(1, B.offsetHeight * .9), 0, 1); if (!KS.ugoki() || o === okuri) return; okuri = o; if (t < 1 && !shigoto.length) nuru(); });
    sp.addEventListener('change', function () { L.forEach(function (e) { e.removeAttribute('style'); e.style.cssText = e._m; }); erabu(); nuru(); }); L.forEach(function (e) { e._m = e.style.cssText; });
    if (tsu) {
      var ba = function () { return dai.getBoundingClientRect().width / z.W; };
      tsu.addEventListener('pointerdown', function (e) { if (e.button) return; try { tsu.setPointerCapture(e.pointerId); } catch (x) { /* つかめなくても、押せばひらく */ } var a = GY.egaku(K, moto, function () { return '#ffffff'; }).kado, b = GY.egaku(K, saki, function () { return '#ffffff'; }).kado, k = ba(); nigiri = { x: e.clientX, y: e.clientY, t: t, v: [(b[0] - a[0]) * k, (b[1] - a[1]) * k], ido: 0, id: e.pointerId, to: to }; tsu.classList.add('nigiri'); });
      tsu.addEventListener('pointermove', function (e) { var n = nigiri; if (!n || e.pointerId !== n.id) return; var dx = e.clientX - n.x, dy = e.clientY - n.y, l = n.v[0] * n.v[0] + n.v[1] * n.v[1]; n.ido = Math.max(n.ido, Math.hypot(dx, dy)); if (n.ido < 5) return; var a = Math.max(l, 140 * 140), g = hasami(n.t + (dx * n.v[0] + dy * n.v[1]) / a, 0, 1); hayasa = g - to; to = g; w = 20; B.classList.add('aite'); if (KS.ugoki()) ugokasu(ichi); else { t = to; nuru(); } });
      var hanasu = function (e) { var n = nigiri; if (!n || e.pointerId !== n.id) return; nigiri = null; tsu.classList.remove('nigiri'); if (n.ido < 5) return; w = 6; iku(n.to ? to > .72 : to > .28); tsu._hiita = true; setTimeout(function () { tsu._hiita = false; }, 60); };
      tsu.addEventListener('pointerup', hanasu); tsu.addEventListener('pointercancel', hanasu);
      tsu.addEventListener('click', function () { if (tsu._hiita) return; w = 4.6; iku(!to); });
      B.addEventListener('keydown', function (e) { if (e.key === 'Escape' && to) { iku(false); tsu.focus(); } });
      B.addEventListener('click', function (e) { if (to && e.target.closest('a[href^="#"]')) iku(false); });
    }
    // 置かれたばかりの紙が、2回だけ小さく揺れて、落ち着く
    if (KS.ugoki() && scrollY < 40) { vf = z.yure || 1.05; ugokasu(ichi); }
    B._g = { oku: function (x) { t = to = x; nuru(); }, iku: iku };
  }
  GY.umu = umu;

  /* ---- 道具：欄が変わるたびに計算し、答え・相談の一文・写す文を入れかえる ---- */
  GY.dougu = function (id, keisan) {
    var R = D.getElementById(id); if (!R) return; var $ = function (s) { return R.querySelector(s); }, sv = '';
    function yaru(e) {
      var k = keisan(R, e); if (!k) return; var a = $('.g-okuru'), u = $('.g-utsusu');
      Object.keys(k.ire || {}).forEach(function (s) { R.querySelectorAll('[data-i="' + s + '"]').forEach(function (x) { if (x.innerHTML !== k.ire[s]) { x.innerHTML = k.ire[s]; if (e && KS.ugoki()) { x.classList.remove('oreta'); void x.offsetWidth; x.classList.add('oreta'); } } }); });
      if (a && k.bun) { a.setAttribute('data-okuru', k.bun); if (k.saki) a.setAttribute('href', 'contact.html' + k.saki); } if (u) sv = k.utsusu || k.bun;
    }
    R.addEventListener('input', yaru); R.addEventListener('change', yaru); R.addEventListener('g:yaru', yaru);
    var u = $('.g-utsusu'); if (u) { var moto = u.textContent; u.addEventListener('click', function () { KS.utsusu(sv).then(function () { u.textContent = 'コピーしました'; setTimeout(function () { u.textContent = moto; }, 2200); }, function () { u.textContent = 'コピーできませんでした'; }); }); }
    yaru(); return yaru;
  };
  GY.esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function hajime() { D.querySelectorAll('.g-ba[data-g]').forEach(umu); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hajime); else hajime();
})(typeof globalThis !== 'undefined' ? globalThis : window);
