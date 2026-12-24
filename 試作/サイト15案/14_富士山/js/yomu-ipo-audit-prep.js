/* 決算月と申請期 → N-2期の開始日と、4つの期の日付。本文の目安にも、日付が入る */
(function () {
  'use strict';
  var Y = window.YOMU, M = Y.q('#ki-tsuki'), N = Y.q('#ki-n'), E = Y.q('#dg-bun'); if (!M || !N) return;
  var k = new Date(Date.now() + 9 * 36e5), kyou = window.__kyou ? Y.hi(window.__kyou) : Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) / 864e5;
  function sho(y, m) { return Date.UTC(y - 3, m, 1) / 864e5; }                       /* N-2期の開始日＝N期の期末日の3年前の、次の日 */
  function erabu() { var m = +M.value, y = new Date(kyou * 864e5).getUTCFullYear(); while (sho(y, m) <= kyou) y++; N.innerHTML = ''; for (var i = y - 2; i < y + 5; i++) { var o = document.createElement('option'); o.value = i; o.textContent = i + '年' + m + '月期'; o.selected = i === y; N.appendChild(o); } }
  var G = Y.qq('.meyasu dt').map(function (d) { var s = document.createElement('span'); s.className = 'hizuke'; d.appendChild(s); return s; });
  function kaku() {
    var m = +M.value, y = +N.value, a = sho(y, m), f = function (n) { return Y.ka(Date.UTC(y - n, m, 1) / 864e5); };
    Y.kaku(Y.q('strong', E), Y.ka(a)); Y.kaku(Y.q('small', E), a <= kyou ? 'もう始まっています。N-2期に入ってから、期首にさかのぼって監査を依頼することは、難しい場合が多いとされています。' : m + '月決算で、' + y + '年' + m + '月期に申請する場合です。');
    [f(3) + 'より前', f(3) + 'まで', f(3) + 'から', f(2) + 'から'].forEach(function (t, i) { if (G[i]) Y.kaku(G[i], t); });
  }
  M.addEventListener('change', function () { erabu(); kaku(); }); N.addEventListener('change', kaku); erabu(); kaku();
})();
