/* 監査を受ける前に：決算月と申請期から、4つの期の日付を出す。頭の紙の日付も、同じ日に刷り直す */
window.KY.dougu('ia', function (z, o) {
  'use strict';
  var K = o.$$('[data-tsuki]'), N = o.$('[data-ia-n]'), kon = window.__kyou ? new Date(window.__kyou + 'T00:00:00Z') : new Date(Date.now() + 324e5), kyou = Date.UTC(kon.getUTCFullYear(), kon.getUTCMonth(), kon.getUTCDate()), tsuki = 3, nen;
  function k(t) { var x = new Date(t); return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; }
  function ki(n) { var y = nen - 3 + n; return [Date.UTC(y - 1, tsuki, 1), Date.UTC(y, tsuki, 0)]; }                    // N-3期から数えて n 番めの期
  // N-2期の期首がまだ来ていない、いちばん早い申請期から始める
  function saisho() { nen = new Date(kyou).getUTCFullYear() + 2; while (ki(1)[0] <= kyou) nen++; }
  function kaku() {
    var D = [0, 1, 2, 3].map(ki), a = k(D[1][0]), sugi = D[1][0] <= kyou, na = nen + '年' + tsuki + '月期';
    N.textContent = na; o.erabu(K, K[tsuki - 1]);
    D.forEach(function (x, n) {
      o.kaku(o.$('[data-ia-k="' + n + '"]'), k(x[0]) + '〜' + k(x[1]));
      var h = document.querySelector('.hd [data-ki="' + n + '"]'); if (h) { h.firstChild.nodeValue = k(x[0]); h.lastChild.textContent = '〜' + k(x[1]); }
    });
    var r = document.querySelector('.hd [data-kirei]'); if (r) r.textContent = tsuki + '月決算で、' + na + 'に申請する場合の例';
    o.kaku(o.$('[data-ia-a]'), a);
    var nn = sugi ? 'N-2期に入ってから、期首にさかのぼって監査を依頼すること（遡及監査）は、難しい場合が多いとされています。' : '監査証明が必要な2期は、' + k(D[1][0]) + 'から' + k(D[2][1]) + 'までです。';
    o.dasu({ o: sugi ? 'N-2期は、もう始まっています。' : 'N-2期の期首までに、内部管理の体制を整えます。', n: nn.replace(/([年月])(?=\d)/g, '$1\u2060'), yomi: na + 'に申請する場合、N-2期の開始日は' + a + 'です。' + nn,
      bun: tsuki + '月決算で、' + na + 'の上場申請を考えています。N-2期の開始日は' + a + 'です。' + nn });
  }
  K.forEach(function (b, i) { b.addEventListener('click', function () { var mae = tsuki; tsuki = i + 1; if (mae !== tsuki) saisho(); kaku(); }); });
  o.$$('[data-ia]').forEach(function (b) { b.addEventListener('click', function () { var y = nen + +b.dataset.ia, ima = new Date(kyou).getUTCFullYear(); if (y < ima || y > ima + 12) return; nen = y; kaku(); }); });
  saisho(); kaku();
});
