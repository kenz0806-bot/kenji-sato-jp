/* 道具「同じ一覧、3つの見方」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, moji = G.moji, erabareta = G.erabareta, kotae = G.kotae;
  G.tsukau('mikata', function (D) {
    var X = { naibu: ['見る行は、B', '異動した人に、今の業務に不要な権限が残っていないか。', '残っていても、それだけで不正に使われたとはいえません。', '改善の方法を決め、実行するのは貴社です。'], jsox: ['見る行は、C', '決めたとおりに見直したと、記録で確かめられるか。', '見直しの記録が、1行だけありません。', '評価の結論を出すのは、経営者です。'], aup: ['見る行は、D', '利用者一覧にだけ載っている名前があるか。', '名簿と一致しなかったことを、そのまま報告書に書きます。', '結果から結論を出すのは、報告書を利用する方です。'] };
    function kaku() { var k = erabareta(D), x = X[k]; $('.mk-hyou', D).setAttribute('data-mikata', k); kotae(D, x[0], x[1], x[2]); moji($('.kk-dl dd', D), x[3]); }
    D.addEventListener('change', kaku); kaku();
  });
})();
