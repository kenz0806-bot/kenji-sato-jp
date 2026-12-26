/* 決算月 → 最初に適用する期首と、その年度末 */
(function () {
  'use strict';
  var Y = window.YOMU, R = Y.qq('[name=kessan]'); if (!R.length) return;
  function kaku() {
    var m = +Y.q('[name=kessan]:checked').value, s = m % 12 + 1, y = s >= 4 ? 2027 : 2028, a = Date.UTC(y, s - 1, 1) / 864e5, b = Date.UTC(y + 1, s - 1, 1) / 864e5 - 1;
    Y.kaku(Y.q('#tk-a'), Y.ka(a)); Y.kaku(Y.q('#tk-b'), Y.ka(b)); Y.q('.tk-nen').style.setProperty('--m', (y - 2027) * 12 + s - 4);
    Y.bun([m + '月決算の会社は、' + Y.ka(a) + 'に始まる年度の期首から適用します。', '新しい注記を最初に書くのは、' + Y.ka(b) + 'の年度末の財務諸表です。']);
  }
  Y.on(R, kaku);
})();
