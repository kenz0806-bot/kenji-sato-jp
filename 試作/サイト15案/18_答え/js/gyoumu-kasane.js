/* 道具：手元の資料が重なるほど、照合で分かることが増える */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var X = [0, 1, 2].map(function (i) { return $('#ks-' + i); }); kiku(function () { var A = X.filter(function (x) { return x.checked; }).map(function (x) { return moji(x.nextElementSibling.nextElementSibling); }); san(2, (A.length ? '手元にあるのは、' + A.join('、') + 'です。' : '') + '実施した手続と、その結果を記載した報告書が残ります。'); G.sonota = function () { return '利用者一覧と在籍者名簿の照合など、合意された手続について相談します。手元にある資料は、' + (A.length ? A.join('、') + 'です。' : 'まだありません。'); }; });
})();
