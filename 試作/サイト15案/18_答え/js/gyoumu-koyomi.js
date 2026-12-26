/* 道具：決算月と申請する期から、4つの期の始まり */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san, hi = G.hi, nichi = G.nichi, KYOU = G.KYOU, KOTOSHI = new Date(KYOU * 864e5).getUTCFullYear();
  if (!D) return;
  var m = $('#ky-tsuki'), n = $('#ky-nen'), L = $$('.g-koyomi li', D), v0 = +n.value; n.textContent = ''; for (var y = KOTOSHI + 1; y < KOTOSHI + 8; y++) n.appendChild(new Option(y + '年3月期', y, false, y === v0)); if (n.selectedIndex < 0) n.selectedIndex = 3;
  kiku(function () {
    var M = +m.value, Y = +n.value, sm = M % 12 + 1; [].forEach.call(n.options, function (o) { o.textContent = o.value + '年' + M + '月期'; });
    var K0 = L.map(function (li, k) { var y = (M === 12 ? Y : Y - 1) - (3 - k), a = hi(y, sm, 1) - KYOU; $('.g-ko-hi', li).textContent = nichi(y, sm, 1) + 'から'; $('.g-ko-ato', li).textContent = a > 0 ? 'あと' + a.toLocaleString() + '日' : hi(y + 1, sm, 1) > KYOU ? 'いま、この期です' : 'この期は、終わっています'; li.toggleAttribute('data-hajimatta', a <= 0); return { y: y, a: a }; }), x = K0[1], h = nichi(x.y, sm, 1);
    san(1, x.a > 0 ? '監査証明が必要な2期は、' + h + 'に始まります。監査法人への依頼時期は、その前に検討します。' : '監査証明が必要な2期は、' + h + 'に始まっています。監査法人への依頼を、先に確かめます。');
    G.sonota = function () { return Y + '年' + M + '月期に、上場を申請する計画です。N-2期は' + h + (x.a > 0 ? 'に始まります。それまでに' : 'に始まっています。いまから') + '、何を、どの順で整えるかを相談したいです。'; };
  });
})();
