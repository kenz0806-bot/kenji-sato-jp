(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, $$ = Y.$$, kai = Y.kai, moji = Y.moji, OWARI = Y.OWARI;
  // ── 課題を選んで、工程表を写す ───────────────────────
  var ka = $('.ka'); if (ka) (function () {
    var L = $$('.y-tsukizuki li li');
    function kaku() { var on = $$('input:checked', ka).map(function (x) { return x.value; }), T = ['', '', '']; L.forEach(function (l) { var n = l.getAttribute('data-no'), k = !!n && on.indexOf(n) < 0; l.toggleAttribute('data-kesu', k); if (!k) { var m = $$('.y-tsukizuki>ol>li').indexOf(l.parentNode.parentNode); T[m] += (T[m] ? '、' : '') + moji(l); } });
      kai('ka-kekka', '<p class="dg-dai">' + (on.length ? on.length + 'つの課題に、3か月で手をつけます。' : '手をつける課題を、選んでください。') + '</p>', '現状診断の工程表（説明用のA社の例から選んだもの）。' + T.map(function (t, i) { return t && i + 1 + 'か月目：' + t + '。'; }).join('') + OWARI); }
    ka.addEventListener('change', kaku); kaku();
  })();
})();
