// 題に触れると、その記事が答える問いが、余白で組み替わる
(function () {
  var t = Y.q('.toi'), L = Y.qa('.y-hon10 a'), sp = Y.q('.y-toi'), moto = t && t.textContent, tm; if (t) t.textContent = moto;
  function kae(b, ms) { clearTimeout(tm); tm = setTimeout(function () { if (t && Y.pc.matches) Y.kumi(t, b); }, ms); }
  L.forEach(function (a) { ['mouseenter', 'focus'].forEach(function (v) { a.addEventListener(v, function () { kae(a.dataset.toi, 90); }); }); ['mouseleave', 'blur'].forEach(function (v) { a.addEventListener(v, function () { kae(moto, 900); }); }); });
  // せまい画面では、いま目の高さにある題の問いを、上に組む
  sp.textContent = L[0].dataset.toi; if (!('IntersectionObserver' in window)) return;
  var I = new IntersectionObserver(function (M) { M.forEach(function (m) { if (m.isIntersecting && !Y.pc.matches) Y.kumi(sp, m.target.dataset.toi); }); }, { rootMargin: '-36% 0px -60% 0px' }); L.forEach(function (a) { I.observe(a); });
})();
