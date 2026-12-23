/* トップだけの動き：降りた分だけ、もつれがほどけて、業務の下の1本の線になる */
(function () {
  'use strict';
  var D = document, W = window, q = function (s) { return D.querySelector(s); }, KS = W.KS || {}, el = q('.t1 .sora'), s = el && el.__sora, wa = q('.t1-ito'), pa = q('.ito path');
  var L = 0, N = 640, X = new Float32Array(N + 1), Y = X.slice(), A = X.slice(), M = X.slice(), H = q('.t1-gyoumu');
  // もつれの玉。玉の中の長さは、できあがる線の長さとぴったり同じ
  function katachi() {
    L = Math.round(H.getBoundingClientRect().width); var f = L / 78, k, i, u, r, w; for (k = 0; k < 9; k++) {
      for (i = 0; i <= N; i++) { u = i / N; r = 1 - .34 * u; w = u * 43 + 1.1 * Math.sin(u * 11); X[i] = f * r * (2.3 * Math.sin(u * 7.9 + .5) + 1.75 * Math.cos(w) + .3 * Math.sin(u * 29)); Y[i] = f * r * (1.15 * Math.cos(u * 10.7 + .2) + 1.45 * Math.sin(w + .5)); A[i] = i ? A[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]) : 0; }
      M[N] = X[N]; for (i = N - 1; i >= 0; i--) M[i] = Math.min(M[i + 1], X[i]); f *= L / uchi(0);
    }
  }
  function uchi(i) { return Math.hypot(X[i] - M[i] + 9, Y[i] - 7) + A[N] - A[i]; }     // i から先に残っている長さ
  function kaku(nokori) {                        // nokori：まだほどけていない長さ
    var n = Math.min(L, Math.max(0, nokori)), d = 'M' + n.toFixed(1) + ' 1L' + L + ' 1', i = 0, m;
    if (n > 9) { while (i < N && uchi(i) > n) i++; m = L + 9 - M[i]; for (; i <= N; i++) d += 'L' + (m + X[i]).toFixed(1) + ' ' + (Y[i] - 6).toFixed(1); } else if (n > .5) d += 'l' + n.toFixed(1) + ' ' + (-n * .3).toFixed(1);
    pa.setAttribute('d', d); W.__ito = { hodoketa: L - n, nokori: n, nagasa: L };
  }
  function awaseru() { katachi(); if (s) s.atai(function (z, T) {
    if (z.hito) z.hito.kyori = L / T;
    // 左上の雲は、題のすぐ上まで。窓の高さが変わっても重ならない
    var k = (z.kumo || []).filter(function (x) { return x.e === 'hidari'; })[0], n = q('.t1-na'); if (k && n && W.innerWidth >= 720) k.b = Math.round(n.getBoundingClientRect().top - el.getBoundingClientRect().top - 16);
  }); kaku(s ? -s.ichi().nokori : 0); }
  if (wa && pa) { katachi(); kaku(s && (!KS.ugoki || KS.ugoki()) ? L : 0); if (D.fonts && D.fonts.ready) D.fonts.ready.then(awaseru); W.addEventListener('resize', awaseru); if (s) { awaseru(); s.koma = function (i) { kaku(Math.max(0, -i.nokori)); }; } }
  if (s) s.deki.then(function () { W.__ready = true; }, function () { W.__ready = true; }); else W.__ready = true;
  // 地上：待っていれば、先に着いている
  var c = q('#chijou'); if (c && W.IntersectionObserver) new IntersectionObserver(function (E, o) { if (!E[0].isIntersecting) return; o.disconnect(); var x = c.__sora || W.Sora && W.Sora.hajime(c); if (x && W.__koko && W.__koko > (D.documentElement.scrollHeight - W.innerHeight) * .96) x.jikan(1e3); }, { rootMargin: '-20% 0px' }).observe(c);
})();
