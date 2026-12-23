/* 業務の側の動き。1ページに1つだけ、手で触って分かるものを置く */
(function () {
  'use strict';
  var D = document, R = D.documentElement, W = window, KS = W.KS || {}, na = R.getAttribute('data-p'), q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var ugoki = function () { return !W.__manual && (!KS.ugoki || KS.ugoki()); }, SVG = 'http://www.w3.org/2000/svg';
  var sora = function () { var e = q('.sora'); return e && e.__sora; };

  // 図は、見えてから1度だけ動く。動かない設定では、着いた姿のまま
  var Z = Q('.ba,.ve,.g-tsurushi,.g-obi,.g-sakai,.r-handover,.dougu'); if (Z.length && W.IntersectionObserver) { var io = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); if (ugoki()) x.target.setAttribute('data-miete', ''); } }); }, { rootMargin: '0px 0px -18% 0px' }); Z.forEach(function (x) { io.observe(x); }); }

  // 業務内容：札に触れると、その業務の包みだけが、重みで沈む
  if (na === 'services') (function () {
    var A = Q('[data-tsutsumi]'), moto = null, ima = [0, 0, 0], saki = [0, 0, 0], raf = 0, mae = 0;
    function koma(t) {
      var s = sora(); raf = 0; if (!s) return; var dt = Math.min(.05, (t - mae) / 1000 || .016), nokoru = false; mae = t;
      ima = ima.map(function (v, i) { var n = v + (saki[i] - v) * (1 - Math.exp(-dt * 11)); if (Math.abs(saki[i] - n) < .0004) n = saki[i]; else nokoru = true; return n; });
      s.atai(function (z) { if (!moto) moto = z.mono.map(function (m) { return m.y; }); z.mono.forEach(function (m, i) { m.y = moto[i] + ima[i]; }); }); s.egaku();
      A.forEach(function (a, i) { a.parentNode.style.translate = '0 ' + (ima[i] * s.ichi().T).toFixed(1) + 'px'; }); if (nokoru) raf = requestAnimationFrame(koma);
    }
    A.forEach(function (a, i) { ['pointerenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { sizumu(i, .045); }); }); ['pointerleave', 'blur'].forEach(function (e) { a.addEventListener(e, function () { sizumu(i, 0); }); }); });
    function sizumu(i, d) { if (!ugoki() || !matchMedia('(min-width:1000px)').matches) return; saki[i] = d; if (!raf) { mae = performance.now(); raf = requestAnimationFrame(koma); } }
  })();

  // 内部監査：速く送ると、目盛りの下げ振りが揺れる。止まると、必ずまっすぐに戻る
  if (na === 'internal-audit') (function () {
    var h = q('.me-hito'), y0 = W.scrollY, v0 = 0, a = 0, w = 0, raf = 0, mae = 0; if (!h) return;
    function koma(t) {
      raf = 0; var dt = Math.min(.034, (t - mae) / 1000 || .016); mae = t; var y = W.scrollY, v = (y - y0) / dt; y0 = y; var k = (v - v0) * .00085; v0 = v; w += Math.max(-.9, Math.min(.9, k)) - (a * 58 + w * 2.6) * dt; a = Math.max(-.42, Math.min(.42, a + w * dt));
      if (Math.abs(a) < .0015 && Math.abs(w) < .01 && Math.abs(v) < 1) { h.style.rotate = ''; a = w = 0; return; } h.style.rotate = (a * 57.3).toFixed(2) + 'deg'; raf = requestAnimationFrame(koma);
    }
    W.addEventListener('scroll', function () { if (!raf && ugoki()) { mae = performance.now(); raf = requestAnimationFrame(koma); } }, { passive: true });
  })();

  // このページのURLをコピー（事務所案内・候補者プロフィール）
  var ko = q('#copyOffice'), st = q('#officeStatus');
  if (ko && KS.utsusu) { ko.hidden = false; ko.addEventListener('click', function () { var c = q('link[rel=canonical]'), u = c ? c.href : location.href.split('#')[0]; KS.utsusu(u).then(function () { st.textContent = 'コピーしました：' + u; }, function () { st.textContent = 'コピーできませんでした。' + u; }); }); }

  // お問い合わせ：もつれた1本の線が、書いた分だけほどける。線の長さは、いつも同じ
  var form = q('#askForm');
  if (form && KS.fomu) (function () {
    var ran = q('[data-ran=message]', form), hako = q('.f-hako', ran), s = D.createElementNS(SVG, 'svg'), p = D.createElementNS(SVG, 'path'), e = D.createElementNS(SVG, 'circle'); s.setAttribute('class', 'hodoke'); s.setAttribute('aria-hidden', 'true'); e.setAttribute('r', '4'); s.appendChild(p); s.appendChild(e); ran.insertBefore(s, hako);
    var L = 0, P = [], C = [], t = .02, to = .02, raf = 0, mae = 0, Y = 62;
    function tama() {                                               // 長さ L の線を、小さく丸めておく
      L = Math.max(200, ran.clientWidth - 6); P = [[24, 0]]; C = [0]; var a = 0, i = 0; while (C[C.length - 1] < L && i < 4000) { i++; a += .17 + .13 * Math.sin(i * .11) + .08 * Math.sin(i * .37 + 1); var r = 19 + 8 * Math.sin(i * .071 + 2) + 3 * Math.sin(i * .23), x = Math.cos(a) * r + 5 * Math.sin(i * .043), y = Math.sin(a) * r * .84, o = P[P.length - 1]; P.push([x, y]); C.push(C[C.length - 1] + Math.hypot(x - o[0], y - o[1])); }
    }
    function ten(u) { var i = 1; while (i < C.length - 1 && C[i] < u) i++; var k = (u - C[i - 1]) / (C[i] - C[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, i]; }
    function egaku() {
      var x = t * L, u = x, cx = x + 30, cy = 32, k, i; for (i = 0; i < 4; i++) { k = ten(Math.min(L, u)); u = x + Math.hypot(cx + k[0] - x, cy + k[1] - Y); }
      if (u >= L) { p.setAttribute('d', 'M0 ' + Y + 'H' + L.toFixed(1)); e.setAttribute('cx', L); e.setAttribute('cy', Y); return; }
      var d = 'M0 ' + Y + 'H' + x.toFixed(1), o = ten(u); d += 'L' + (cx + o[0]).toFixed(1) + ' ' + (cy + o[1]).toFixed(1); for (i = o[2]; i < P.length; i += 2) d += 'L' + (cx + P[i][0]).toFixed(1) + ' ' + (cy + P[i][1]).toFixed(1); p.setAttribute('d', d); o = P[P.length - 1]; e.setAttribute('cx', cx + o[0]); e.setAttribute('cy', cy + o[1]);
    }
    function koma(n) { raf = 0; var dt = Math.min(.05, (n - mae) / 1000 || .016); mae = n; t += (to - t) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(to - t) < .0008) t = to; egaku(); if (t !== to) raf = requestAnimationFrame(koma); }
    function he(x) { to = x; if (!ugoki()) { t = to; egaku(); return; } if (!raf) { mae = performance.now(); raf = requestAnimationFrame(koma); } }
    tama(); egaku(); if (W.ResizeObserver) new ResizeObserver(function () { if (Math.abs(ran.clientWidth - 6 - L) > 1) { tama(); egaku(); } }).observe(ran);
    KS.fomu(form, {
      kawatta: function (x) { he(!x.nagasa ? .02 : x.sorotta ? 1 : .10 + .80 * (1 - Math.exp(-x.nagasa / 75))); },
      okutta: function () { R.setAttribute('data-todoita', ''); }
    });
  })();
})();
