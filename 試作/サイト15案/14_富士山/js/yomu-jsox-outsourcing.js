/* 8つの印 → まだ決まっていないもの */
(function () {
  'use strict';
  var Y = window.YOMU, X = Y.qq('.kr input'), I = Y.qq('.kr-e i'), G = Y.q('.kr-kazu'); if (!X.length) return;
  Y.on(X, function () {
    var m = X.filter(function (x) { return !x.checked; }), T = m.map(function (x) { return x.parentNode.textContent.trim(); }), k = m.map(function (x) { return +x.value; });
    X.forEach(function (x, i) { I[i].classList.toggle('mada', !x.checked); });
    G.innerHTML = m.length ? '<b id="kr-n">' + m.length + '</b>つ、まだ決まっていません' : '8つとも、決まっています';
    Y.bun(m.length ? ['まだのもの：' + T.join('、') + '。', k.indexOf(2) > -1 || k.indexOf(4) > -1 ? '依頼する前に、対象期間と、どの仕訳から何件をどう選ぶかを決めます。' : '依頼する前に、委託先と書面で決めておきます。'] : ['報告を受けたら、次の2点を、依頼内容と照らし合わせます。', '抽出の元にした仕訳一覧に漏れがないことを、どのように確かめたか。', '抜き出した仕訳について、社内で誰が、いつ、何を確認したか。']);
  });
})();
