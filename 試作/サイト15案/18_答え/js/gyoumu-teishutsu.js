/* 道具：3つの日から、提出日にできる幅 */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var X = ['a', 'b', 'c'].map(function (k) { return $('#hi-' + k); }), z = $('.g-hizuke', D);
  kiku(function () {
    var a = +X[0].value, b = +X[1].value, c = +X[2].value, aru = a <= c, yoi = aru && a <= b && b <= c; X.forEach(function (x) { x.style.setProperty('--v', x.value); x.nextElementSibling.textContent = '4月' + x.value + '日'; });
    z.style.setProperty('--a', a); z.style.setProperty('--b', b); z.style.setProperty('--c', c); z.toggleAttribute('data-nashi', !aru); z.toggleAttribute('data-hazure', aru && !yoi);
    kaku('haba', !aru ? '幅がありません。内訳がそろう日が、照合を始める日より後です。' : a === c ? '4月' + a + '日だけ。' : '4月' + a + '日から、' + c + '日まで。');
    kaku('matsu', yoi ? (c - b) + '日。' : !aru ? '決められません。' : b < a ? '内訳がそろう前の日です。' : '照合を始める日に、間に合いません。');
    kaku('tanomu', yoi ? '連結パッケージは、4月' + b + '日までにご提出ください。' : !aru ? '取引高と残高の合計額と、取引先ごとの内訳は、それぞれいつそろいますか。' : '（提出日を、幅の中へ動かしてください）');
    san(1, yoi ? '内訳がそろう4月' + a + '日から、照合を始める4月' + c + '日までの間で、提出日を4月' + b + '日にします。' : !aru ? '内訳がそろう日が、照合を始める日より後です。先に、合計額で足りるかを確かめます。' : '提出日は、内訳がそろう日から、照合を始める日までの間で決め直します。');
    G.sonota = function () { return '連結パッケージの提出日について相談します。子会社で内訳がそろうのは' + a + '日、親会社が照合を始めるのは' + c + '日です。' + (yoi ? '提出日を' + b + '日にする案で、確かめたいです。' : '日程の組み方から、相談したいです。'); };
  });
})();
