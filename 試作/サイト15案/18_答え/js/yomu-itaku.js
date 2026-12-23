(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, kai = Y.kai, esc = Y.esc, OWARI = Y.OWARI;
  // ── 1行の取り決め ────────────────────────────
  var it = $('#it-0'); if (it) (function () {
    var I = [0, 1, 2].map(function (i) { return $('#it-' + i); }), N = ['元資料', '成果物', '社内で確認する人'];
    function kaku() { var v = I.map(function (x) { return x.value.trim(); }), nai = N.filter(function (n, i) { return !v[i]; }), b = v[0] + 'から、' + v[1] + 'を作り、' + v[2] + 'が確かめる。';
      kai('it-kekka', nai.length ? '<p class="dg-dai">範囲が、まだ決まっていません。</p><p>書けていないのは、' + nai.join('、') + '。</p>' : '<p class="dg-dai">この作業は、範囲が決まっています。</p><p>' + esc(b) + '</p>', nai.length ? '委託したい作業の範囲を考えています。' + N.map(function (n, i) { return n + '：' + (v[i] || 'まだ決まっていない'); }).join('、') + '。' + OWARI : '委託したい作業：' + b + OWARI); }
    I.forEach(function (x) { x.addEventListener('input', kaku); }); kaku();
  })();
})();
