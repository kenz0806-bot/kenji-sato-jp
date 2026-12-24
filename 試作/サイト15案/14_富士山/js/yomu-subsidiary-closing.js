/* 3つの事情の印 → 確かめる順番。印の付いた会社が、いちばん大きい会社の次へ進む */
(function () {
  'use strict';
  var Y = window.YOMU, O = Y.q('.nb-nara'), S = Y.q('.nb-saki'); if (!O) return;
  var N = Y.qq('li', O).sort(function (a, b) { return a.dataset.i - b.dataset.i; }), na = function (i) { return 'ABCDEFGH'[i] + '社'; };
  function kaku() {
    var K = N.map(function (n) { return Y.qq('input:checked', n).map(function (x) { return x.parentNode.textContent.split('：')[1].trim(); }); });
    var a = [0], b = []; for (var i = 1; i < 8; i++) (K[i].length ? a : b).push(i); Y.narabe(O, a.concat(b).map(function (i) { return N[i]; }));
    S.innerHTML = a.map(function (i) { return '<li><b>' + na(i) + '</b><span>' + (i ? '' : '連結に占める割合が、いちばん大きい' + (K[0].length ? '。' : '')) + K[i].join('。') + '</span></li>'; }).join('');
    var u = a.filter(function (i) { return i > 1 && a.indexOf(i) < i; }), x = u[u.length - 1];
    Y.bun([a.length < 2 ? '印がなければ、規模の順に確かめます。' : x ? '規模の順では' + (x + 1) + '番目の' + na(x) + 'を、' + (a.indexOf(x) + 1) + '番目に確かめます。' : '先に確かめるのは、' + a.map(na).join('、') + 'です。', K.some(function (k) { return k.indexOf('長期間、評価範囲外') > -1; }) ? '長期間、評価範囲外の会社は、問題がないのではなく、まだ確かめていない状態と考えます。' : '', '確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目です。']);
  }
  Y.on(Y.qq('input', O), kaku);
})();
