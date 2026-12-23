/* 13　上場準備の内部統制：4か所をたどる。「いいえ」の所で、光のつながりが切れる */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('tadoru'); if (!el) return;
  var L = [].slice.call(el.querySelectorAll('.td > li')), dg = Y.dogu('tadoru'), BUN = ['記録がない', '承認した記録がない', '行った人と承認した人が同じ'];
  function kaku() {
    var R = [];
    L.forEach(function (li, i) { var k = 0, na = li.querySelector('h3').textContent; BUN.forEach(function (b, j) { if (li.querySelector('input[name="td-' + i + '-' + j + '"]:checked').value === '0') { R.push(na + '：' + b); k++; } }); li.classList.toggle('kire', k > 0); });
    dg.dasu(R.length ? '<p class="dg-dai2">確かめる所が、<b class="su">' + R.length + 'つ</b>あります。</p><table class="td-h" aria-label="論点の一覧"><thead><tr><th scope="col">論点</th><th scope="col">担当者</th><th scope="col">期限</th></tr></thead><tbody>' + R.map(function (r) { return '<tr><td>' + r + '</td><td></td><td></td></tr>'; }).join('') + '</tbody></table>' : '<p class="dg-dai2">4か所とも、最後までたどれました。</p><p>別の取引でも、同じように確かめます。</p>',
      '上場準備で、取引の流れと承認の記録を確かめています。' + (R.length ? '確かめる所は、' + R.join('、') + 'です。' : ''), '論点\t担当者\t期限\n' + R.map(function (r) { return r + '\t\t'; }).join('\n'), R.length);
  }
  el.addEventListener('change', kaku); kaku();
})();
