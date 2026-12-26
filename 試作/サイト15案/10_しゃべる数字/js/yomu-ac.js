/* 2027年：決算月から、最初に適用される期首と、その年度末を出す */
window.KY.dougu('ac', function (z, o) {
  'use strict';
  var K = o.$$('[data-tsuki]'), A = o.$('[data-ac-a]'), B = o.$('[data-ac-b]'), MOTO = Date.UTC(2027, 0, 1), HABA = Date.UTC(2030, 0, 1) - MOTO;
  function k(t) { var x = new Date(t); return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; }
  function kaku(m) {
    // 2027年4月1日以後に始まる、いちばん早い年度
    var s = Date.UTC(2027, m, 1); if (s < Date.UTC(2027, 3, 1)) s = Date.UTC(2028, m, 1);
    var x = new Date(s), e = Date.UTC(x.getUTCFullYear() + 1, x.getUTCMonth(), 0);
    o.erabu(K, K[m - 1]); o.kaku(A, k(s)); o.kaku(B, k(e));
    z.style.setProperty('--a', (s - MOTO) / HABA * 100); z.style.setProperty('--b', (e - MOTO) / HABA * 100);
    var n = '新リースと後発事象の会計基準は、' + k(s) + 'に始まる年度の期首からです。公表の承認日は、' + k(e) + 'に終わる年度の年度末から注記します。継続企業の会計基準の案も、この年度末からです。';
    o.dasu({ n: n, yomi: m + '月決算。' + n, bun: m + '月決算の会社です。' + n });
  }
  K.forEach(function (b, i) { b.addEventListener('click', function () { kaku(i + 1); }); });
  kaku(3);
});
