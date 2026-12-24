// 読む側の動き：絵の青い線、道具の答えの詰め直し、文を写す
(function () {
  'use strict';
  var Y = window.Y = {}, pc = matchMedia('(min-width:1180px)'), hiita = [];
  Y.q = function (s, e) { return (e || document).querySelector(s); };
  Y.qa = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  Y.pc = pc; Y.u = function () { return pc.matches ? EN.m : Y.q('.y').clientWidth / 20; };

  // 点のあいだを、手の動きのようになめらかにつなぐ
  Y.nameraka = function (P) {
    var T = [P[0]], n = P.length; for (var i = 0; i < n - 1; i++) { var a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (var k = 1; k <= 8; k++) { var t = k / 8, t2 = t * t, t3 = t2 * t; T.push([0, 1].map(function (j) { return .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); })); } } return T;
  };
  Y.maru = function (x, y, r) { var P = [], a = -2.2, R = EN.tane('maru' + x + EN.kai); for (var i = 0; i <= 60; i++) { var t = i / 60, k = 1 + (t - .5) * .07 + (R() - .5) * .004; P.push([x + Math.cos(a + t * 6.7) * r * k, y + Math.sin(a + t * 6.7) * r * k * .985]); } return P; };
  function ten(e) {
    var s = !pc.matches && e.dataset.hs || e.dataset.h, u = Y.u(); if (s.slice(0, 2) === 'm:') { var c = s.slice(2).split(',').map(Number); return Y.maru(c[0] * u, c[1] * u, c[2] * u); }
    var P = s.trim().split(/\s+/).map(function (p) { return p.split(',').map(function (v) { return v * u; }); }); return e.dataset.m ? Y.nameraka(P) : P;
  }
  Y.hiku = function (e, toki, okure) { if (e.sen) e.sen.toru(); e.sen = EN.hiku(e.parentNode, ten(e), { futosa: (+e.dataset.f || 5) * (pc.matches ? EN.m / 18 : .62), toki: toki, okure: okure || 0, me: 1 }); return e.sen; };
  var I = 'IntersectionObserver' in window && new IntersectionObserver(function (L) { L.forEach(function (l) { if (!l.isIntersecting) return; var z = l.target; I.unobserve(z); Y.qa(':scope > .hiku', z).forEach(function (e, i) { hiita.push(e); Y.hiku(e, +e.dataset.t || .8, (z.closest('.y-to') ? 1.15 : .15) + i * .5); }); }); }, { threshold: 0, rootMargin: '0px 0px -32% 0px' });
  var W = innerWidth, tm; addEventListener('resize', function () { if (innerWidth === W) return; W = innerWidth; clearTimeout(tm); tm = setTimeout(function () { hiita.forEach(function (e) { Y.hiku(e, 0); }); Y.nao.forEach(function (f) { f(); }); }, 180); });
  Y.nao = [];
  function hajime() { if (!window.__ready) return setTimeout(hajime, 40); Y.qa('.y-zu').forEach(function (z) { if (Y.q(':scope > .hiku', z)) I.observe(z); }); (Y.mae || []).forEach(function (f) { f(); }); Y.mae = null; }
  Y.junbi = function (f) { if (Y.mae) Y.mae.push(f); else f(); }; Y.mae = [];

  // 1字ずつ、詰め直す。残る字は新しい場所まで動き、入る字は右から寄る。文はいつも本物の字のまま
  function basho(t, o) { var R = document.createRange(), L = []; for (var i = 0; i < t.data.length; i++) { R.setStart(t, i); R.setEnd(t, i + 1); var r = R.getClientRects(), k = r[r.length - 1]; L.push(k ? [k.left - o.left, k.top - o.top] : [0, 0]); } return L; }
  function nokoru(a, b) { var n = a.length, m = b.length, D = [], i, j; for (i = n; i >= 0; i--) { D[i] = []; for (j = m; j >= 0; j--) D[i][j] = i === n || j === m ? 0 : a[i] === b[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]); } var T = {}; for (i = j = 0; i < n && j < m;) if (a[i] === b[j]) T[j++] = i++; else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; return T; }
  Y.kumi = function (el, bun) {
    if (el.sou) { el.sou.remove(); el.sou = null; } if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) el.textContent = el.textContent;
    var t = el.firstChild, mae = t.data; if (mae === bun) return;
    var o = el.getBoundingClientRect(), A = basho(t, o); t.data = bun; el.classList.remove('kumu'); if (!EN.ugoki() || !el.animate) return;
    o = el.getBoundingClientRect(); var B = basho(t, o), T = nokoru(mae, bun), nuki = {}, s = document.createElement('span'), W = parseFloat(getComputedStyle(el).fontSize), ku = 'cubic-bezier(.16,1,.3,1)', owari = 0; for (var k in T) nuki[T[k]] = 1;
    s.className = 'y-sou'; s.setAttribute('aria-hidden', 'true');
    function ji(c, p) { var i = document.createElement('i'); i.setAttribute('data-j', c); i.style.left = p[0] + 'px'; i.style.top = p[1] + 'px'; s.appendChild(i); return i; }
    var hen = 0; for (var i = 0; i < mae.length; i++) if (!nuki[i]) ji(mae[i], A[i]).animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(' + -W * .3 + 'px)' }], { duration: 140, delay: hen++ * 7, fill: 'both', easing: 'ease-in' });
    var z = 90 + hen * 7, n = 0; for (var j = 0; j < bun.length; j++) { var e = ji(bun[j], B[j]), a = T[j] === undefined ? null : A[T[j]], d = z + n * 13; if (a && Math.abs(a[0] - B[j][0]) + Math.abs(a[1] - B[j][1]) < .5) continue; n++;
      e.animate(a ? [{ transform: 'translate(' + (a[0] - B[j][0]) + 'px,' + (a[1] - B[j][1]) + 'px)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateX(' + W * .8 + 'px)' }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], { duration: 420, delay: d, fill: 'both', easing: ku }); owari = d + 420; }
    el.appendChild(s); el.sou = s; el.classList.add('kumu'); setTimeout(function () { if (el.sou === s) { s.remove(); el.sou = null; el.classList.remove('kumu'); } }, owari + 40);
  };

  // 道具：答えの2行と、相談の文
  Y.dogu = function (na, f) {
    var e = Y.q('[data-dogu="' + na + '"]'); if (!e) return; var a = Y.q('[data-okuru]', e), u = Y.q('.y-utsusu', e), K = Y.q('.y-kotae', e), K2 = Y.q('.y-kotae2', e), utsu = null;
    u.hidden = false; u.addEventListener('click', function () { KS.utsusu(utsu || a.getAttribute('data-okuru'), K).then(function () { u.textContent = 'コピーしました'; setTimeout(function () { u.textContent = '文をコピー'; }, 2200); }, function () { }); });
    f(e, function (x, y, bun, z) { Y.kumi(K, x); K2.textContent = y; a.setAttribute('data-okuru', bun); utsu = z || null; });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', hajime) : hajime();
})();
