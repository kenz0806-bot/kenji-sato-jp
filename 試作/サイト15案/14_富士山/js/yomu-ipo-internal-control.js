/* 4つの記録 × 3つの問い → 論点の一覧のたたき台 */
(function () {
  'use strict';
  var Y = window.YOMU, X = Y.qq('.td-dan input'), B = Y.q('.td-hyou tbody'), K = ['契約書', '納品の記録', '請求書', '入金の記録']; if (!B) return;
  Y.on(X, function () {
    var A = []; K.forEach(function (k, i) { var c = X.filter(function (x) { return +x.dataset.k === i; }).map(function (x) { return x.checked; }); if (!c[0]) A.push(k + 'がない'); else { if (!c[1]) A.push(k + 'に、承認した記録がない'); if (!c[2]) A.push(k + 'は、行った人と承認した人が同じ'); } });
    B.innerHTML = (A.length ? A : ['4つの記録を、順にたどれました']).map(function (t) { return '<tr><td>' + t + '</td><td></td><td></td></tr>'; }).join('');
    Y.bun(A.length ? ['論点は' + A.length + 'つです。' + A.join('。') + '。', '担当者と期限を決めて、一覧にします。'] : ['この取引は、4つの記録を順にたどれました。', '次に、仕訳の起票と承認の両方の権限を持つ人がいないかを、利用者一覧で確かめます。']);
  });
})();
