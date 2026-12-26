// 自社に当てはまる課題の印だけで、3か月の工程表を組み直す
(function () {
  var L = Y.qa('.z-shindan li'), K = Y.q('.sd-kotae'), G = Y.qa('.y-kt ul > li'), H = document.documentElement;
  function miru() {
    var on = L.filter(function (l) { return Y.q('input', l).checked; }).map(function (l) { return l.dataset.no; }); G.forEach(function (g) { g.hidden = !!g.dataset.no && on.indexOf(g.dataset.no) < 0; });
    var hajime = Y.qa('.y-kt ol > li:first-child ul > li:not([hidden])').map(function (g) { return 'No.' + g.dataset.no; });
    Y.kumi(K, on.length === L.length ? '自社に当てはまらない課題の印を外すと、工程表から消えます。' : !on.length ? '印がありません。残るのは、整備状況の評価です。' : '当てはまる課題は、' + on.length + 'つ。' + (hajime.length ? '1か月目に始めるのは、' + hajime.join('と') + '。' : '1か月目に始める課題は、ありません。'));
  }
  L.forEach(function (l) { l.addEventListener('change', miru); });
})();
