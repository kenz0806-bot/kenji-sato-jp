/* 道具「いま、どこまでありますか」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, bun = G.bun, kotae = G.kotae;
  G.tsukau('dokomade6', function (D) {
    var J = JSON.parse($('script', D).textContent), C = $$('[data-dan]', D), S = $('[data-shiteki]', D), L = $$('.mado6 li', D);
    function kaku() {
      var on = C.map(function (c) { return c.checked; }), n = on.indexOf(false); if (n < 0) n = 5; var k = J[n], aru = J.filter(function (x, i) { return on[i]; }).map(function (x) { return x.s; });
      L.forEach(function (l, i) { l.toggleAttribute('data-tsugi', i === n); });
      kotae(D, '次の段は、' + k.no + '　' + k.dai, k.toi); var dd = $$('.kk-dl dd', D); moji(dd[0], k.nokoru); moji(dd[1], k.ninau);
      var t = (S.checked ? '監査法人から、指摘を受けています。' : '') + (aru.length ? '手元にあるのは、' + aru.join('、') + 'です。' : '評価の資料は、まだありません。') + (n === 5 ? '「報告と引き継ぎ」で' : '「' + k.dai + '」から') + '、どの作業をお願いできますか。';
      bun(D, t);
    }
    C.concat(S).forEach(function (c) { c.addEventListener('change', kaku); }); kaku();
  });
})();
