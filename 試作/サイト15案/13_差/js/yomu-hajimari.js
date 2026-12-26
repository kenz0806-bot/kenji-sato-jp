/* 13　上場準備：決算月と申請する期から、4つの期の日付を出す */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, KS = window.KS, el = d.getElementById('hajimari'); if (!el) return;
  var m = d.getElementById('hj-m'), y = d.getElementById('hj-y'), L = [].slice.call(el.querySelectorAll('.hj-zu li')), SO = el.querySelector('.hj-ran').getAttribute('data-so'), dg = Y.dogu('hajimari'), NA = ['N-3期', 'N-2期', 'N-1期', 'N期'];
  function hi(t) { var x = new Date(t); return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; }
  function kyou() { var k = window.__kyou ? new Date(window.__kyou + 'T00:00:00+09:00') : new Date(), t = new Date(k.getTime() + 9 * 36e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }
  function ki(mm, yy, n) { return [Date.UTC(yy - n - 1, mm, 1), Date.UTC(yy - n, mm, 1) - 864e5]; }               // n期前の、始まりと終わり
  var K = kyou();
  function toshi(nokosu) { var mm = +m.value, y0 = new Date(K).getUTCFullYear(), hajime = null, h = ''; for (var i = 0; i < 7; i++) { var yy = y0 + i; if (ki(mm, yy, 0)[1] < K) continue; if (hajime === null && ki(mm, yy, 2)[0] > K) hajime = yy; h += '<option value="' + yy + '">' + yy + '年' + mm + '月期</option>'; } y.innerHTML = h; y.value = nokosu && y.querySelector('option[value="' + nokosu + '"]') ? nokosu : hajime; }
  function kaku() {
    var mm = +m.value, yy = +y.value, H = [3, 2, 1, 0].map(function (n) { return ki(mm, yy, n); });
    L.forEach(function (li, i) { li.querySelector('.hj-hi').innerHTML = (i ? hi(H[i][0]) + 'から' : '') + '<br>' + hi(H[i][1]) + 'まで'; });
    var sumi = H[1][0] <= K;
    dg.dasu('<p class="dg-dai2">N-2期は、<b>' + hi(H[1][0]) + '</b>に始ま' + (sumi ? 'っています。' : 'ります。') + '</p><p>監査証明が必要なのは、' + hi(H[1][0]) + 'から' + hi(H[2][1]) + 'までの2期分の財務諸表です。</p>' + (sumi ? '<p>' + SO + '</p>' : ''),
      yy + '年' + mm + '月期に上場を申請する予定です。N-2期の始まりは' + hi(H[1][0]) + 'です。監査を受ける前の準備について相談したいです。', H.map(function (h, i) { return NA[i] + '　' + hi(h[0]) + 'から' + hi(h[1]) + 'まで'; }).join('\n') + '\n監査証明が必要なのは、N-2期とN-1期の財務諸表です。', yy * 100 + mm);
  }
  m.addEventListener('change', function () { toshi(+y.value); kaku(); }); y.addEventListener('change', kaku); toshi(); kaku();
})();
