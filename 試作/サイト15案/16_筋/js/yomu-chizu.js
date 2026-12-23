// 面付けの図と、題の一覧。片方に触れると、もう片方が分かる
(function () {
  var F = Y.q('.kk-sagasu'), q = Y.q('input', F), K = Y.q('[role="status"]', F), M = Y.qa('.kk i'), A = Y.qa('.y-soumokuji a[href]'), G = Y.qa('.y-gun'), men = {}; F.hidden = false; M.forEach(function (m) { men[m.dataset.p2] = m; });
  function na(a) { var h = a.getAttribute('href').split('#')[0].split('/').pop(); return h.replace('.html', '') || 'index'; }
  A.forEach(function (a) { var m = men[na(a)]; if (!m) return; m.saki = m.saki || a; ['mouseenter', 'focus'].forEach(function (v) { a.addEventListener(v, function () { M.forEach(function (x) { x.classList.toggle('ima', x === m); }); }); }); ['mouseleave', 'blur'].forEach(function (v) { a.addEventListener(v, function () { m.classList.remove('ima'); }); }); });
  M.forEach(function (m) { m.addEventListener('click', function () { if (m.saki) m.saki.click(); }); m.addEventListener('mouseenter', function () { m.classList.add('ima'); if (m.saki && K) Y.kumi(K, m.saki.textContent.trim()); }); m.addEventListener('mouseleave', function () { m.classList.remove('ima'); }); });
  function yonda(L) { M.forEach(function (m) { m.classList.toggle('yonda', L.indexOf(m.dataset.p2) >= 0); }); } if (KS.yonda) yonda(KS.yonda());
  K.textContent = '全部で36ページ'; function yaku(s) { return s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[\s・、。]/g, ''); }
  function miru() { var w = yaku(q.value), n = 0, at = {}; G.forEach(function (g) { var k = 0; Y.qa('li', g).forEach(function (l) { var x = !w || yaku(l.textContent).indexOf(w) >= 0; l.hidden = !x; if (x) { k++; n++; if (w) at[na(Y.q('a', l))] = 1; } }); g.classList.toggle('kara', !k); }); M.forEach(function (m) { m.classList.toggle('ima', !!at[m.dataset.p2]); }); Y.kumi(K, !w ? '全部で36ページ' : n ? n + 'ページが見つかりました' : '見つかりません。別の言葉でお試しください'); }
  q.addEventListener('input', function (v) { if (!v.isComposing) miru(); }); q.addEventListener('compositionend', miru); F.addEventListener('submit', function (v) { v.preventDefault(); var l = Y.q('.y-soumokuji li:not([hidden]) a'); if (l && q.value) l.focus(); });
})();
