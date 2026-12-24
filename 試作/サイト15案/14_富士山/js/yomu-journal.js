/* いまの場面 → 読む1本。読んだ記事の窓は、日よけが上がったまま */
(function () {
  'use strict';
  var Y = window.YOMU, S = Y.q('#bamen'), A = JSON.parse(Y.q('#bamen-atai').textContent), Z = Y.q('#er1-saki'), y = window.KS.yonda && window.KS.yonda() || [];
  Y.qq('.gyou a[data-na]').forEach(function (a) { if (y.indexOf && y.indexOf(a.dataset.na) > -1) a.setAttribute('data-yonda', ''); });
  S.addEventListener('change', function () { var a = A[S.value]; Y.kaku(Y.q('.er1-dai'), a[0]); Y.kaku(Y.q('.er1-omo'), a[1]); Z.href = S.value + '.html' + a[2]; });
})();
