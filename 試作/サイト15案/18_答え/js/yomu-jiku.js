(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, $$ = Y.$$;
  // ── 決算月から、2つの日付 ────────────────────────────
  var jt = $('#ji-tsuki'); if (jt) jt.addEventListener('change', function () {
    var m = +jt.value, s = m % 12 + 1, y = s >= 4 ? 2027 : 2028, ye = m >= 3 ? 2028 : 2029, b = $$('[data-ji]'), hi = y + '年' + s + '月1日';
    b[0].textContent = hi; b[1].textContent = ye + '年' + m + '月' + new Date(Date.UTC(ye, m, 0)).getUTCDate() + '日';
    $('#ji-chu').textContent = m + '月決算なら、' + hi + 'に始まる年度からです。'; var c = $('.z-jiku figcaption'); c.textContent = m === 3 ? '3月決算の会社の、2028年3月期の場合。2026年12月16日の時点。' : m + '月決算の会社の場合。2026年12月16日の時点。';
    var a = $('.ji-1 small'); if (a) a.textContent = m === 3 ? '施行の予定' : '2027年4月1日に施行の予定';
  });
})();
