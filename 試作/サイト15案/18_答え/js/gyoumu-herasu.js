/* 道具：会議の資料を、1行ずつ残すか外すか */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var R = $$('.g-hera-gyou', D);
  kiku(function () {
    var N = [], H = []; R.forEach(function (g) { var t = $('.g-hera-na', g).value.trim(), on = !!$('input:checked', g); g.toggleAttribute('data-hazusu', !on); if (t) (on ? N : H).push(t); }); var z = N.length + H.length;
    kaku('kazu', !H.length ? z + 'つの数字は、すべて残ります。' : !N.length ? '残す数字がありません。会議で何を決めるかから、確かめます。' : z + 'つの数字が、' + N.length + 'つになりました。'); kaku('nokosu', N.length ? N.join('。') + '。' : 'ありません。'); kaku('hazusu', H.length ? H.join('。') + '。' : 'ありません。');
    san(0, H.length && N.length ? '会議の資料を、' + z + 'つの数字から' + N.length + 'つに絞ります。投資や採用を決めるのは会社です。' : '会議の資料は、見た人が何かを決められる数字に絞ります。投資や採用を決めるのは会社です。');
    G.sonota = function () { return '会議の資料を見直したいです。残す数字は、' + (N.length ? '「' + N.join('」「') + '」です' : 'まだ決まっていません') + '。外す数字は、' + (H.length ? '「' + H.join('」「') + '」です' : 'ありません') + '。'; };
  });
})();
