/* 06 業務の側：最初の画面の絵（扉がひらく）と、小さな案内図。MA.e(扉の番号, 開き 0〜1, 秒) で、絵の扉を動かせる */
(function () {
  'use strict';
  var d = document, $ = function (q, e) { return (e || d).querySelector(q); }, $$ = function (q, e) { return [].slice.call((e || d).querySelectorAll(q)); }, KS = window.KS, MA = window.MA, R = Math.PI / 180, ugoku = function () { return !KS || KS.ugoki(); };
  function E(z) {
    var q = z.getAttribute('data-me').split(' ').map(Number), A = q[0] * R, B = q[1] * R, si = Math.sin, co = Math.cos, f = [si(A) * co(B), -co(A) * co(B), -si(B)], r = [co(A), si(A), 0], u = [si(A) * si(B), -co(A) * si(B), co(B)], me = [0, 1, 2].map(function (i) { return q[3 + i] - f[i] * q[2]; }), n = Math.hypot(q[9], q[10], 1), L = [q[9] / n, q[10] / n, -1 / n], ko = q[2] * .03;
    var ten = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, V = function (p) { return [p[0] - me[0], p[1] - me[1], p[2] - me[2]]; }, F = function (v) { return Math.round(v * 10) / 10; }, P = function (p) { var v = V(p), k = q[6] * q[2] / ten(v, f); return F(q[7] + ten(v, r) * k) + ' ' + F(q[8] - ten(v, u) * k); };
    var M = function (Q) { var o = []; Q.forEach(function (p, i) { var s = Q[(i + 1) % Q.length], a = ten(V(p), f) - ko, b = ten(V(s), f) - ko, t = a / (a - b); if (a >= 0) o.push(p); if (a >= 0 !== b >= 0) o.push(p.map(function (v, k) { return v + (s[k] - v) * t; })); }); return o.length < 3 ? '' : 'M' + o.map(P).join('L') + 'z'; };
    var hull = function (p) { p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var h = []; [p, p.slice().reverse()].forEach(function (l) { var n = h.length; l.forEach(function (c) { for (var a, b; h.length > n + 1 && (a = h[h.length - 2], b = h[h.length - 1], (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0);) h.pop(); h.push(c); }); h.pop(); }); return h; };
    var T = (z.getAttribute('data-tobira-zu') || '').split(';').filter(Boolean).map(function (s, i) { var t = s.split(' ').map(Number); return { t: t, s: t[5], g: $('.rt[data-to="' + i + '"]', z), k: $('[data-tk="' + i + '"]', z) }; });
    var kaku = function (o, s) {
      o.s = s; var t = o.t, a = (t[3] + t[4] * s * 90) * R, x = [co(a), si(a)], b = t[7] / 2, w = t[2], h = t[6], p = [[0, -b], [w, -b], [w, b], [0, b]].map(function (c) { return [t[0] + x[0] * c[0] - x[1] * c[1], t[1] + x[1] * c[0] + x[0] * c[1]]; }), e = '';
      p.forEach(function (c, i) { var g = p[(i + 1) % 4], l = Math.hypot(g[0] - c[0], g[1] - c[1]), m = [(g[1] - c[1]) / l, -(g[0] - c[0]) / l, 0]; if ((me[0] - c[0]) * m[0] + (me[1] - c[1]) * m[1] > 0) e += '<path class="t' + Math.min(4, Math.round(Math.max(0, -ten(L, m)) / .72 * 4)) + '" d="' + M([c.concat(.01), g.concat(.01), g.concat(h), c.concat(h)]) + '"/>'; });
      if (me[2] > h) e += '<path class="t4" d="' + M(p.map(function (c) { return c.concat(h); })) + '"/>'; if (o.g) o.g.innerHTML = e;
      if (o.k) o.k.setAttribute('d', M(hull(p.map(function (c) { return [c[0] + q[9] * .01, c[1] + q[10] * .01]; }).concat(p.map(function (c) { return [c[0] + q[9] * h, c[1] + q[10] * h]; }))).map(function (c) { return c.concat(0); })));
      if (z.kaita) z.kaita(T.indexOf(o), s, M);
    };
    var iku = function (o, s, ms) { cancelAnimationFrame(o.r); if (!ugoku() || !ms) return kaku(o, s); var a = o.s, t0 = 0, ko = function (t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); kaku(o, a + (s - a) * (1 - Math.pow(2, -9 * k)) / (1 - Math.pow(2, -9))); if (k < 1) o.r = requestAnimationFrame(ko); }; o.r = requestAnimationFrame(ko); };
    return { T: T, iku: iku, kaku: kaku };
  }
  $$('.g-e > svg').forEach(function (z) {
    if (!z.getBoundingClientRect().width || !z.getAttribute('data-tobira-zu')) return; var e = E(z), T = e.T; MA.eTobira = MA.eTobira || e;
    // 読み込んだら、扉が手前から順に1回ひらく
    var hiraki = T.map(function (o) { return o.t[5]; }); if (ugoku() && scrollY < 200) { T.forEach(function (o, i) { if (hiraki[i] > .02) { e.kaku(o, 0); setTimeout(function () { e.iku(o, hiraki[i], 1100); }, 260 + Math.min(i, 9) * 110); } }); }
    T.forEach(function (o, i) { if (!o.g) return; o.g.addEventListener('pointerenter', function () { e.iku(o, hiraki[i] > .7 ? hiraki[i] - .3 : Math.min(1, hiraki[i] + .4), 700); }); o.g.addEventListener('pointerleave', function () { e.iku(o, hiraki[i], 900); }); o.g.addEventListener('click', function () { hiraki[i] = hiraki[i] > .7 ? .06 : 1; e.iku(o, hiraki[i], 900); }); });
    $$('[data-y]', z).forEach(function (y, i) { var n = y.getAttribute('data-y'); if (n !== 'other' && !/^[a-z]+-[a-z]+$/.test(n)) return; y.setAttribute('data-heya', ''); var ni = T.slice(i * 2, i * 2 + 2); y.addEventListener('pointerenter', function () { ni.forEach(function (o) { e.iku(o, 1, 900); }); }); y.addEventListener('pointerleave', function () { ni.forEach(function (o) { e.iku(o, hiraki[T.indexOf(o)], 900); }); }); y.addEventListener('click', function () { location.href = n === 'other' ? '#other' : n + '.html'; }); });
  });
  // 案内図：重ねると部屋の名が出て、押すとその節へ
  addEventListener('DOMContentLoaded', function () {
    var Z = MA.zu, mz = $('#mz'), ts = $('.mo-tsubo'); if (!Z || !mz || !ts || !$('.g-e, .g-heya')) return; var na = d.createElement('span'); na.className = 'g-kagi'; ts.appendChild(na);
    $$('.z-heya', mz).forEach(function (g, j) { var h = Z.h[j]; if (!h) return; g.addEventListener('pointerenter', function () { na.textContent = h[10] || ''; }); g.addEventListener('pointerleave', function () { na.textContent = ''; }); g.addEventListener('click', function () { var s = h[4] ? d.getElementById(h[4]) : $$('[data-setsu]')[h[5]]; if (s) s.scrollIntoView({ behavior: ugoku() ? 'smooth' : 'auto' }); }); });
  });
})();
