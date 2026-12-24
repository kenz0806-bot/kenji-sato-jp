/* 道具「会議の資料を減らす」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, bun = G.bun, utsusu = G.utsusu, kotae = G.kotae;
  G.tsukau('herasu', function (D) {
    var R = $$('tbody tr', D), I = $$('.he-mado .ita', D), T = $$('thead th', D).slice(1).map(function (t) { return t.textContent; });
    function kaku() {
      var nokoru = [], mei = [];
      R.forEach(function (r, i) { var n = $('input[type=text]', r).value.trim() || (i + 1) + '行目', c = $$('input[type=checkbox]', r).map(function (x) { return x.checked; }), on = c.indexOf(true) >= 0; r.classList.toggle('hazusu', !on); I[i].classList.toggle('agaru', !on); moji(I[i], n); if (on) { nokoru.push(n); mei.push(n + '：' + T[c.indexOf(true)]); } });
      D._mei = mei; var s = nokoru.join('、'); kotae(D, R.length + '行のうち、次の会議に載せるのは', nokoru.length ? s + 'の' + nokoru.length + '行' : 'まだ、1行もありません。');
      bun(D, nokoru.length ? '経営会議の資料を、' + s + 'に絞ろうと考えています。会議で決めたいことから、必要な数字を一緒に見直せますか。' : '経営会議の資料に、どの数字を載せるかを決めかねています。会議で決めたいことから、一緒に見直せますか。');
    }
    D.addEventListener('input', kaku); D.addEventListener('change', kaku); utsusu(D, function () { return '次の会議の資料に載せる数字\n' + D._mei.join('\n'); }); kaku();
  });
})();
