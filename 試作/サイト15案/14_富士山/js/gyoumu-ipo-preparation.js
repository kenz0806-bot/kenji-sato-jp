/* 道具「申請する期から逆算する」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, hi = G.hi, kyou = G.kyou, bun = G.bun;
  G.tsukau('koyomi', function (D) {
    var T = $('[data-tsuki]', D), N = $('[data-nen]', D), L = $$('.ky-l>li', D);
    function kaku() {
      var m = +T.value, y = +N.value, s = m % 12 + 1, y0 = m === 12 ? y : y - 1, now = kyou(), H = [3, 2, 1, 0].map(function (n) { return { b: (y0 - n) + '年' + s + '月1日', n: hi(y0 - n, s, 1) - now }; });
      L.forEach(function (l, i) { moji($('[data-hi]', l), H[i].b); l.toggleAttribute('data-hajimatta', H[i].n <= 0); });
      var k = H[1], ato = k.n > 0; moji($('.ky-ato strong', D), ato ? 'N-2期の始まりまで、あと' + k.n + '日。' : 'N-2期は、' + k.b + 'に始まっています。');
      moji($('.ky-soe', D), ato ? '申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。' : '途中の期からでも、一部だけでも承ります。');
      bun(D, m + '月決算で、' + y + '年' + m + '月期の申請を考えています。' + (ato ? 'N-2期が始まる' + k.b + 'までに、何を整えればよいでしょうか。' : 'N-2期は、すでに始まっています。いまから何を整えればよいでしょうか。'));
    }
    T.addEventListener('change', kaku); N.addEventListener('change', kaku); kaku();
  });
})();
