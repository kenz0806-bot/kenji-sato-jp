/* 道具：手元の資料から、次に決める段階 */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var X = [0, 1, 2, 3, 4].map(function (i) { return $('#dk-' + i); }), s = $('#dk-s'), T = $$('.g-dan details').map(function (x) { return { id: x.id, na: moji($('.k-dai', x)), toi: moji($('.d-toi', x)), io: $$('.d-io > span', x).map(moji) }; }), saki = $('[data-k=saki]', D);
  kiku(function () {
    var i = X.findIndex(function (x) { return !x.checked; }); if (i < 0) i = 5; var t = T[i], aru = X.filter(function (x) { return x.checked; }).map(function (x) { return x.nextElementSibling.nextElementSibling.textContent; });
    kaku('toi', t.toi); kaku('na', t.na); kaku('nokoru', t.io[0]); kaku('kisha', t.io[1]); saki.href = '#' + t.id;
    kaku('soe', (i === 0 && X[1].checked ? '3点セットがあっても、評価範囲の根拠から確かめます。' : '') + (s.checked && i !== 4 ? '指摘を受けた不備は、是正の段階もあわせて進めます。' : ''));
    san(0, 'いまは「' + t.na + '」の段階です。評価範囲を決め、評価の結論を出すのは経営者です。'); san(2, aru.length ? 'いまあるのは、' + aru.join('、') + 'です。' : 'まだありません。はじめに残すのは、' + t.io[0].replace(/。$/, '') + 'です。');
    G.sonota = function () { return 'J-SOXについて相談します。手元にある資料は、' + (aru.length ? aru.join('、') : 'まだありません') + (aru.length ? 'です。' : '。') + (s.checked ? '監査法人から、不備の指摘を受けています。' : '') + '次に決めたいのは、「' + t.toi + '」です。'; };
  });
})();
