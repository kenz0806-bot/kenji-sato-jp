/* 道具「どの資料で、どこまで分かるか」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, bun = G.bun, kotae = G.kotae;
  G.tsukau('dokomade', function (D) {
    var C = $$('[data-shi]', D), W = $$('[data-w]', D);
    function kaku() {
      var c = C.map(function (x) { return x.checked; }), w = [c[0] && c[1], c[2], c[3]], n = w.indexOf(false), aru = C.filter(function (x) { return x.checked; }).map(function (x) { return x.parentElement.textContent.trim(); });
      W.forEach(function (l, i) { l.classList.toggle('wakaru', w[i]); moji($('em', l), w[i] ? '確かめられる' : 'まだ分からない'); });
      var X = [['利用者一覧にだけ載っている名前があるか。', '同じ基準日の利用者一覧と、在籍者名簿の両方が要ります。'], ['その人のIDで、今も単価を変更できるか。', '名簿の照合だけでは分かりません。'], ['対象期間中に、そのIDで単価を変更した記録があるか。', '単価の変更履歴を開いて確かめます。'], ['結果から、結論を出すこと。', '結論を出すのは、報告書を利用する方です。']][n < 0 ? 3 : n];
      kotae(D, n < 0 ? 'この手続だけでは、しないこと' : 'まだ分からないこと', X[0], X[1]);
      bun(D, (aru.length ? '手元に、' + aru.join('、') + 'があります。' : '手元の資料は、これから集めます。') + '内部統制の一部を確かめ、結果を報告書に残すには、どんな手続をお願いできますか。');
    }
    D.addEventListener('change', kaku); kaku();
  });
})();
