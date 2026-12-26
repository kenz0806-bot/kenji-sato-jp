/* 道具：就任の前に確かめる7つ */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san, KS = window.KS;
  if (!D) return;
  var a = $('[data-nana-okuru]', D), M = []; a.href = 'contact.html#form';
  kiku(function () { M = $$('.g-nana input', D).filter(function (x) { return !x.checked; }).map(function (x) { return moji(x.nextElementSibling.nextElementSibling); }); kaku('kazu', M.length ? 'あと' + M.length + 'つ。' : '7つとも、確かめました。'); kaku('mada', M.length ? M.join('。') + '。' : ''); a.textContent = M.length ? 'この' + M.length + 'つを相談する' : '就任について相談する'; });
  a.addEventListener('click', function () { KS.okuru('社外監査役の就任について相談します。' + (M.length ? '\nこれから確かめたいこと：' + M.join('、') + '。' : '\n就任前に確かめる7つの事項は、確かめました。')); });
})();
