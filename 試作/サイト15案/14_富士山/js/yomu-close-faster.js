/* 5つの日付 → 4つの区間の日数 → 最初に変えること */
(function () {
  'use strict';
  var Y = window.YOMU, I = [0, 1, 2, 3, 4].map(function (i) { return Y.q('#hi' + i); }), L = Y.qq('.hi-ta li');
  var N = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], K = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'], J = [3, 0, 1, 2];
  if (!I[0] || !L.length) return;
  Y.on(I, function () {
    var V = I.map(function (x) { return Y.hi(x.value); }); if (V.some(isNaN)) return Y.bun(['5つの日付を、すべて入れてください。']);
    for (var i = 1; i < 4; i++) if (V[i + 1] < V[i]) return Y.bun(['日付の順番を確かめてください。' + ['', '受領日', '着手日', '完成日', '確定した日'][i + 1] + 'が、' + ['', '受領日', '着手日', '完成日'][i] + 'より前になっています。']);
    var D = [Math.max(0, V[1] - V[0]), V[2] - V[1], V[3] - V[2], V[4] - V[3]], m = Math.max.apply(0, D), k = m ? J.filter(function (j) { return D[j] === m; })[0] : -1;
    L.forEach(function (l, i) { l.style.setProperty('--n', D[i]); l.classList.toggle('ima', i === k); Y.kaku(Y.q('b span', l), String(D[i])); });
    Y.bun(m ? ['いちばん長いのは、' + N[k] + '（' + m + '日）です。', '最初に変えること：' + K[k]] : ['4つの区間は、どれも0日です。', '別の資料でも、同じ記録を確かめます。']);
  });
})();
