/* 元帳の残高と、計上した月 → どちらの差か。見つかった差のぶんだけ、木が水に映る */
(function () {
  'use strict';
  var Y = window.YOMU, M = {}, R = Y.qq('[name=zan-moto],[name=zan-tsuki]'); if (!R.length) return;
  function kaku() {
    var a = Y.q('[name=zan-moto]:checked').value, b = Y.q('[name=zan-tsuki]:checked').value;
    if (a === 'nai') { Y.bun(['子会社の元帳にも、期末の残高がありません。', '入金によって残高が消えていないか、翌期に計上されていないかを確かめます。', b === 'chigau' ? '計上した月が違うときは、納品と検収の日を、営業と購買に尋ねます。' : '']); }
    else if (b === 'chigau') { M.t = 1; Y.bun(['計上時期の違いです。別の取引を、親会社は3月、子会社は4月に計上していました。', '集計漏れを直しても、この6万円の差は残ります。', '契約条件と取引の実態を確かめ、適用する会計基準と会計方針に照らして判断します。']); }
    else { M.m = 1; Y.bun(['集計漏れです。直すのは、連結パッケージの集計範囲です。', '子会社の決算書の売掛金総額は、変わりません。']); }
    ['m', 't'].forEach(function (k) { Y.qq('.zn .' + k).forEach(function (e) { e.classList.toggle('hi', !!M[k]); }); Y.qq('.utsuru.' + (k === 'm' ? 'u12' : 'u6')).forEach(function (e) { e.style.opacity = M[k] ? 1 : ''; }); });
    Y.kaku(Y.q('[data-n]'), String(18 - (M.m ? 12 : 0) - (M.t ? 6 : 0)));
  }
  M.m = 1; Y.on(R, kaku);
})();
