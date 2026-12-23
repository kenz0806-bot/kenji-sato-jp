/* トップだけの動き */
(function () {
  'use strict';
  var D = document, W = window, q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); }, KS = W.KS || {}, KAMI = '#FAFAF7', SUMI = '#12223E', PI2 = 6.28318;
  function ugoki() { return !KS.ugoki || KS.ugoki(); }
  function naru(x, a, b) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  // ── 線1本。左はまっすぐ、右の端はもつれ。もつれの長さは、いつも n のまま。転がりながら、ほどける ──
  var P = [.0929, .297, 49.2136, 3.6465, .3364, 45.24, 2.6715, .0492, 112.2347, 5.4868], X = new Float32Array(1200), Y = X.slice();
  function magari(u) { return naru(u, 0, 30) * P[0] * (1 + P[1] * Math.sin(PI2 * u / P[2] + P[3]) + P[4] * Math.sin(PI2 * u / P[5] + P[6]) + P[7] * Math.sin(PI2 * u / P[8] + P[9])); }
  function sen(cv, L, n, f, KU, ato, y0) {
    var w = L + 60, h = cv.clientHeight || 60, s = Math.min(3, Math.max(1, W.devicePixelRatio || 1)), g = cv.getContext('2d'), i, j, x0 = L - n;
    if (cv.width !== Math.round(w * s) || cv.height !== Math.round(h * s)) { cv.width = Math.round(w * s); cv.height = Math.round(h * s); } g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = 'round'; g.fillStyle = SUMI; g.fillRect(0, y0 - 1, x0, 2);
    var saki = x0 - 14 + 104 * ato; KU.forEach(function (k) {              // 通りすぎた所は、ひと刷り太く
      var e = Math.min(k[1], saki); if (e <= k[0]) return; g.beginPath(); g.moveTo(k[0], y0 - 1); g.lineTo(e, y0 - 1); for (i = 10; i >= 0; i--) { var x = k[0] + (e - k[0]) * i / 10; g.lineTo(x, y0 + 1 + 2.8 * naru(saki - x, 0, 64)); } g.fill();
    });
    if (n < .6) return; var m = Math.max(24, Math.min(1100, Math.round(n / 1.1))), ds = n / m, th = 0, k = 4; X[0] = x0; Y[0] = y0;
    for (i = 0; i < m; i++) { th += magari((n - (i + .5) * ds) / f) * ds / f; X[i + 1] = X[i] + Math.cos(th) * ds; Y[i + 1] = Y[i] + Math.sin(th) * ds; }
    for (i = 0; i < m; i += k) {                                           // 交わる所は、後の線が前の線をまたぐ
      var b = Math.min(m, i + k), a = Math.max(0, i - 1); g.beginPath(); g.moveTo(X[i], Y[i]); for (j = i + 1; j <= b; j++) g.lineTo(X[j], Y[j]); g.lineCap = 'butt'; g.strokeStyle = KAMI; g.lineWidth = 4.3; g.stroke();
      g.beginPath(); g.moveTo(X[a], Y[a]); for (j = a + 1; j <= b; j++) g.lineTo(X[j], Y[j]); g.lineCap = 'round'; g.strokeStyle = SUMI; g.lineWidth = 2; g.stroke();
    }
  }

  // ── 最初の画面：業務3つの下の線 ──
  var el = q('.t1 .sora'), s = el && el.__sora, wa = q('.t1-ito'), cv = q('.ito'), hako = q('.t1-gyoumu'), L = 0, KY = 0, tsuita = -1, KU = [];
  function kaku(nokori, t) {
    if (!L) return; var n = Math.min(L, Math.max(0, nokori)), ato = 0; if (n > 0) tsuita = -1; else if (t === undefined) ato = 1; else { if (tsuita < 0) tsuita = t; ato = Math.min(1, (t - tsuita) / .7); }
    sen(cv, L, n, Math.max(.7, KY / 375), KU, ato, 13); W.__ito = { hodoketa: L - n, nokori: n, nagasa: L };
  }
  function awaseru() {
    var r = hako.getBoundingClientRect(); L = Math.round(r.width); cv.style.width = (L + 60) + 'px'; KU = Q('li', hako).map(function (l) { var b = l.getBoundingClientRect(); return [b.left - r.left, Math.min(L, b.right - r.left)]; });
    if (s) s.atai(function (z, T) { if (z.hito) { KY = Math.min(L, (W.innerWidth < 720 ? .36 : .41) * T); z.hito.kyori = KY / T; } }); var i = s ? s.ichi() : null; kaku(i ? -i.nokori : 0, i ? i.t : undefined);
  }
  if (wa && cv && hako) { awaseru(); if (s) s.koma = function (i) { kaku(-i.nokori, i.t); }; if (D.fonts && D.fonts.ready) D.fonts.ready.then(awaseru); W.addEventListener('resize', awaseru); }
  if (s) { s.deki.then(function () { W.__ready = true; }, function () { W.__ready = true; }); W.addEventListener('scroll', function () { if (W.scrollY < W.innerHeight * 2) s.okuru(W.scrollY); }, { passive: true }); } else W.__ready = true;

  // ── 確かめたものを押すと、その行のもつれがほどけて、下に1本の跡が残る ──
  var td = q('.td-ito'); if (td) (function () {
    var fu = q('.td-fuda', td), bun = q('.td-bun', td), a = q('.td-fuda a', td), dai = q('.td-fuda-dai', td), G = Q('li', td).map(function (l) { return { b: q('button', l), c: q('canvas', l), x: 0, v: 0, L: 0 }; }), raf = 0, mae = 0;
    function me(o) { return o.b.getAttribute('aria-pressed') === 'true' ? 1 : 0; }
    function egaku(o) { if (!o.L) return; var n0 = o.L - 26, x = Math.min(1, Math.max(0, o.x)); sen(o.c, o.L, n0 * (1 - x), .9, [[0, o.L]], naru(x, .985, 1), 13); o.k = x; }
    function susumu(dt) { var ug = 0; G.forEach(function (o) { var t = me(o), k = Math.max(1, Math.ceil(dt / .01)), d = dt / k; if (o.x === t && o.k === t) return; while (k--) { o.v += ((t - o.x) * 26 - o.v * 9.8) * d; o.x += o.v * d; } if (Math.abs(t - o.x) < .0012 && Math.abs(o.v) < .01) { o.x = t; o.v = 0; } else ug = 1; egaku(o); }); return ug; }
    function koma(now) { raf = 0; if (W.__manual) return; var dt = Math.min(.05, (now - mae) / 1000); mae = now; if (susumu(dt)) raf = requestAnimationFrame(koma); }
    function ugokasu() { if (!ugoki()) { G.forEach(function (o) { o.x = me(o); o.v = 0; egaku(o); }); return; } if (!raf && !W.__manual) { mae = performance.now(); raf = requestAnimationFrame(koma); } }
    function moji() { var N = G.filter(function (o) { return !me(o); }).map(function (o) { return o.b.getAttribute('data-na'); }); fu.style.setProperty('--n', G.length - N.length); dai.textContent = N.length ? 'まだ確かめていないこと' : '確かめた跡'; bun.textContent = N.length ? N.join('、') : '5つとも、残っています。'; a.setAttribute('data-okuru', N.length ? 'まだ確かめていないのは、' + N.join('、') + 'です。' : ''); }
    function basho() { G.forEach(function (o) { o.L = Math.round(o.b.getBoundingClientRect().width); o.c.style.width = (o.L + 60) + 'px'; egaku(o); }); }
    G.forEach(function (o) { o.x = me(o); o.b.addEventListener('click', function () { o.b.setAttribute('aria-pressed', String(!me(o))); moji(); ugokasu(); }); }); moji(); basho(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(basho); if (W.ResizeObserver) new ResizeObserver(basho).observe(td); else W.addEventListener('resize', basho);
    D.addEventListener('ks:ugoki', ugokasu); var t0 = W.__tick; W.__tick = function (dt, k) { if (t0) t0(dt, k); for (var i = 0; i < (k || 1); i++) susumu(dt); };
  })();

  // ── 地上：待っていれば、先に着いている ──
  var ch = q('#chijou'); if (ch && W.IntersectionObserver) new IntersectionObserver(function (E, o) { if (!E[0].isIntersecting) return; o.disconnect(); var x = ch.__sora || W.Sora && W.Sora.hajime(ch); if (x && W.__koko && W.__koko > (D.documentElement.scrollHeight - W.innerHeight) * .96) x.jikan(1e3); }, { rootMargin: '-20% 0px' }).observe(ch);
})();
