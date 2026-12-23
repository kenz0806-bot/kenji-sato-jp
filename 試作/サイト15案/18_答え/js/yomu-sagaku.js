(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, $$ = Y.$$, kai = Y.kai, esc = Y.esc, OWARI = Y.OWARI;
  // ── 2件の請求書 ─────────────────────────────
  var sm = $('.sa-m'); if (sm) (function () {
    var F = $$('fieldset', sm);
    function kaku() {
      var n = 0, bun = [], L = F.map(function (f) { var g = +f.getAttribute('data-gaku'), q = $$('input', f), a = q[0].checked, t = q[1].checked, r, w;
        if (a) { r = '集計漏れ'; w = '直すのは、連結パッケージの集計範囲です。子会社の決算書の売掛金総額は変わりません。'; } else if (!t) { r = '計上時期の違い'; w = '子会社の営業へ「この注文の商品を、いつ、どの工場に納めましたか。納品記録の番号を教えてください。」　親会社の購買へ「この注文の商品を、いつ受け取り、いつ検収しましたか。受入れと検収の記録はどこにありますか。」'; } else { r = 'まだ説明できない'; w = '入金によって残高が消えていないか、翌期に計上されていないかを確かめます。'; n += g; }
        $('.sa-k', f).textContent = r; bun.push('請求書' + g + '万円：' + r + '。' + w); return '<p><strong>' + g + '万円は、' + r + '。</strong>' + esc(w) + '</p>'; });
      $('.sa-n .wm').style.setProperty('--s', n ? Math.sqrt(n / 18).toFixed(3) : .06); kai('sa-kekka', '<p class="dg-dai">説明できない差　' + n + '万円</p>' + L.join(''), '残高差18万円を、2件の請求書で確かめました（説明のための数値）。' + bun.join('') + '説明できない差は' + n + '万円。' + OWARI);
    }
    sm.addEventListener('change', kaku); kaku();
  })();
})();
