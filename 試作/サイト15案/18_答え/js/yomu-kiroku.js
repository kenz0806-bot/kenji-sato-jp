(function () {
  'use strict';
  var U = window.URUSHI, K = window.KIHON || {}, Y = window.YOMU, $ = Y.$, $$ = Y.$$, kai = Y.kai, OWARI = Y.OWARI;
  // ── 4つの記録：確かめるごとに、「？」が4分の1ずつ閉じる ─────────────
  var ha = $('[data-dougu=haji]'); if (ha) (function () {
    var B = $$('button', ha), t = K.toi;
    B.forEach(function (b) { b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = on ? '確かめた' : 'まだ';
      var n = B.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).length; if (!t || t.owatta || t.dankai || !t.mono) return; if (n === 4) t.tojiru(); else { t.mono.ou([0, .2, .42, .66][n], true); U.okosu(); }
    }); });
  })();

  // ── 論点の一覧のたたき台 ─────────────────────────
  var ro = $('.ro'); if (ro) (function () {
    var N = ['記録がない', '承認した記録がない', '行った人と、承認した人が同じ'];
    function kaku() { var R = []; $$('fieldset', ro).forEach(function (f) { var q = $$('input', f), t = f.getAttribute('data-t'); q.forEach(function (x) { x.disabled = x !== q[0] && !q[0].checked || x === q[2] && !q[1].checked; }); var i = !q[0].checked ? 0 : !q[1].checked ? 1 : !q[2].checked ? 2 : -1; if (i >= 0) R.push(t + '：' + N[i]); });
      kai('ro-kekka', R.length ? '<p class="dg-dai">論点は、' + R.length + 'つ。</p><ul class="ro-l">' + R.map(function (r) { return '<li>' + r + '　担当者＿＿　期限＿＿</li>'; }).join('') + '</ul>' : '<p class="dg-dai">この取引では、記録がそろっています。</p><p>別の取引でも、同じ順にたどります。</p>', '1つの取引で、契約から入金までの記録を確かめました。' + (R.length ? '論点の一覧（たたき台）：' + R.map(function (r) { return r + '（担当者　　期限　　）'; }).join('、') + '。' : '記録がそろっていました。') + OWARI); }
    ro.addEventListener('change', kaku); kaku();
  })();
})();
