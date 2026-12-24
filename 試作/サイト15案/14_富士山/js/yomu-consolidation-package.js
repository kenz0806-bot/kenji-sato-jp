/* 閾値のつまみ → 理由を書いてもらう増減 */
(function () {
  'use strict';
  var Y = window.YOMU, X = Y.q('#iki'), K = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000], G = [80, 30000]; if (!X) return;
  function en(m) { return m >= 10000 ? m / 10000 + '億円' : m >= 1000 ? m / 1000 + ',000万円' : m + '万円'; }
  /* 杭の位置も、つまみの目盛りから計る */
  function ichi(v) { for (var i = 0; i < 12; i++) if (v <= K[i + 1]) return (i + Math.log(v / K[i]) / Math.log(K[i + 1] / K[i])) / 12; return 1; }
  Y.qq('.ik-kui span').forEach(function (s, i) { s.style.setProperty('--x', (ichi(G[i]) * 100).toFixed(1) + '%'); });
  function kaku() {
    var t = K[+X.value], U = G.map(function (g) { return g >= t; }); Y.kaku(Y.q('#iki-t'), en(t)); X.setAttribute('aria-valuetext', en(t));
    [0, 1].forEach(function (i) { var l = Y.qq('.ik-nara li')[i]; l.classList.toggle('ue', U[i]); Y.kaku(Y.q('strong', l), U[i] ? '理由を書いてもらう' : '詳しい説明までは求めない'); Y.qq('.ik-kui span')[i].classList.toggle('ue', U[i]); });
    Y.bun([U[1] ? U[0] ? '閾値を' + en(t) + 'にすると、売上の3億円も、残高の80万円も、理由を書いてもらいます。' : '閾値を' + en(t) + 'にすると、売上の3億円の増減に、理由を書いてもらいます。' : '閾値を' + en(t) + 'にすると、どちらの増減も、閾値に届きません。', U[0] ? '金額が小さくても書いてもらうことになり、子会社が書く理由は増えます。' : '残高の80万円の減少には、詳しい説明までは求めません。', '人件費のように動き方を予測できる科目は、率でも確かめます。']);
  }
  Y.on([X], kaku);
})();
