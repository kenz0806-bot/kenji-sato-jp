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

  // お問い合わせ：欄の上の線が、書いた分だけ濃くなる
  var form = q('#askForm');
  if (form && KS.fomu) (function () {
    var ran = q('[data-ran=message]', form), s = D.createElement('i'); s.className = 'nobiru'; s.setAttribute('aria-hidden', 'true'); ran.insertBefore(s, q('.f-hako', ran));
    KS.fomu(form, {
      kawatta: function (x) { s.style.setProperty('--n', !x.nagasa ? 0 : x.sorotta ? 1 : (.10 + .80 * (1 - Math.exp(-x.nagasa / 75))).toFixed(3)); },
      okutta: function () { R.setAttribute('data-todoita', ''); }
    });
  })();
})();
