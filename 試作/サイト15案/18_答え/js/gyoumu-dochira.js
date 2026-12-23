/* 道具：作業ごとの進め方 */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var b = $('#dc-basho'), s = $('#dc-sagyou');
  kiku(function () {
    var chika = b.value === 'kansai', v = s.value, na = moji(s.options[s.selectedIndex]), iku = chika ? '訪問' : '出張', t = v === 'on' ? 'オンラインで進められます。' : v === 'gen' ? iku + 'で、現場を見て確かめます。' : iku + 'でも、オンラインでも話せます。'; kaku('dochira', t); kaku('hiyou', v === 'on' ? '資料や記録で、確かめます。' : '交通費と宿泊費は、実費をご請求します。金額の見込みは、事前にお伝えします。');
    san(0, na + 'は、' + t); G.sonota = function () { return (chika ? '京都・大阪・兵庫・滋賀・奈良にある会社です。' : '京都・大阪・兵庫・滋賀・奈良のほかの地域にある会社です。') + '「' + na + '」を、オンラインと' + iku + 'のどちらで進めるかを相談したいです。'; };
  });
})();
