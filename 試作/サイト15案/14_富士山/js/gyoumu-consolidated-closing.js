/* 道具「連結パッケージの提出日を決める」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, bun = G.bun, utsusu = G.utsusu, kotae = G.kotae;
  G.tsukau('teishutsu', function (D) {
    var Z = $('.te-zu', D), R = $$('[data-hi]', D);
    function kaku() {
      var v = {}; R.forEach(function (r) { var k = r.dataset.hi; v[k] = +r.value; Z.style.setProperty('--' + k, r.value); r.setAttribute('aria-valuetext', '4月' + r.value + '日'); moji($('output', r.parentElement), '4月' + r.value + '日'); });
      var a = v.a, b = v.b, c = v.c;
      if (a > c) kotae(D, '提出日にできる幅', 'ありません。合計額で足りるか。取引先ごとの内訳も要るか。', '次に確かめること：合計額と内訳は、それぞれいつそろうか。');
      else kotae(D, '提出日にできる幅', a === c ? '4月' + a + '日の1日だけ' : '4月' + a + '日から4月' + c + '日', b < a ? '提出日が、内訳のそろう日より前です。この日には、内訳がまだそろっていません。' : b > c ? '提出日が、照合を始める日より後です。資料が届くまで、照合を始められません。' : c === b ? '資料が届いた日に、照合を始められます。' : '資料が親会社で待つのは、' + (c - b) + '日。提出だけを早めると、待つ日が延びます。');
      moji($('[data-irai]', D), '売掛金の取引先ごとの内訳を、4月' + b + '日までにご提出ください。照合は、4月' + c + '日に始めます。');
      bun(D, '子会社で売掛金の内訳がそろうのは4月' + a + '日、親会社が照合を始めるのは4月' + c + '日です。連結パッケージの提出日の決め方を相談できますか。');
    }
    R.forEach(function (r) { r.addEventListener('input', kaku); }); utsusu(D, function () { return $('[data-irai]', D).textContent; }); kaku();
  });
})();
