(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, kai = Y.kai, OWARI = Y.OWARI;
  // ── 是正の予定日 ─────────────────────────────
  var zr = $('#ze-r'); if (zr) (function () {
    function kaku() { var n = +zr.value, t = new Date(Date.UTC(2027, 1, 1 + n)), hi = t.getUTCMonth() + 1 + '月' + t.getUTCDate() + '日', a = n <= 58; $('#ze-o').textContent = hi; zr.setAttribute('aria-valuetext', hi);
      var x = a ? ['期末日までに終わる。', '期末日までに是正されていれば、内部統制は有効と認めることができます。'] : ['期末日のあとになる。', '期末日のあとに是正しても、その期末日の評価には影響しません。ただし、内部統制報告書の提出日までに実施した是正は、報告書に付記事項として記載できます。'];
      kai('ze-kekka', '<p class="dg-dai">' + x[0] + '</p><p>' + x[1] + '</p>', '不備の是正の予定日を' + hi + 'とすると、' + x[0] + x[1] + '（3月決算で、6月17日に内部統制報告書を提出する説明用の会社の例）。' + OWARI); }
    zr.addEventListener('input', kaku); kaku();
  })();
})();
