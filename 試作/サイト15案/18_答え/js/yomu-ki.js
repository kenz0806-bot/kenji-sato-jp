(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, $$ = Y.$$;
  // ── 決算月と、上場を申請する期から、N-2期の開始日 ─────────────────
  var kt = $('#ki-tsuki'), kk = $('#ki-ki'); if (kt) (function () {
    var kyou = String(window.__kyou || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())).split('-').map(Number), ima = kyou[0] * 1e4 + kyou[1] * 100 + kyou[2];
    function haj(m, y) { return m === 12 ? [y - 2, 1] : [y - 3, m + 1]; }      // N-2期の始まり（年、月）
    function narabe(moto) { var m = +kt.value, y = kyou[0]; while (haj(m, y)[0] * 1e4 + haj(m, y)[1] * 100 + 1 <= ima) y++; var o = ''; for (var i = y - 1; i < y + 5; i++) o += '<option value="' + i + '">' + i + '年' + m + '月期</option>'; kk.innerHTML = o; kk.value = moto && moto >= y - 1 && moto < y + 5 ? moto : y; kaku(); }
    function kaku() {
      var m = +kt.value, y = +kk.value, h = haj(m, y), sg = h[0] * 1e4 + h[1] * 100 + 1 <= ima; $('#ki-hi').textContent = h[0] + '年' + h[1] + '月1日';
      $$('[data-ki]').forEach(function (e, i) { var a = h[0] + i - 1, z = m === 12 ? a : a + 1; e.textContent = a + '年' + h[1] + '月〜' + z + '年' + m + '月'; });
      $('#ki-chu').textContent = sg ? 'この期は、もう始まっています。N-2期に入ってから、期首にさかのぼって監査を依頼すること（遡及監査）は、難しい場合が多いとされています。' : 'N-3期以前に、監査を受けるための体制づくりを始めます。日本公認会計士協会が示す標準的な日程で、規則上の期限ではありません。決算期を変えた会社には、当てはまりません。';
    }
    kt.addEventListener('change', function () { narabe(+kk.value); }); kk.addEventListener('change', kaku); narabe();
  })();
})();
