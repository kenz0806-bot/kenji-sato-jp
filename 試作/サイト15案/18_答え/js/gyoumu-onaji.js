/* 道具：同じ一覧を、目的ごとに見る */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var T = [['異動した人に、今の業務に不要な権限が残っていないか。', '改善の方法を決め、実行するのは貴社です。'], ['決めたとおりに権限を見直したか。その記録があるか。', '評価の結論を出すのは経営者です。'], ['利用者一覧にだけ、名前が載っている人がいるか。', '結論を出すのは、報告書を利用する方です。']], t = $('[data-me]', D);
  kiku(function () { var k = +$('input:checked', D).value; t.setAttribute('data-me', k); $$('tbody tr', t).forEach(function (r) { r.toggleAttribute('data-on', (r.getAttribute('data-m') || '').split(' ').indexOf(String(k)) >= 0); }); $$('tbody td', t).forEach(function (c) { c.toggleAttribute('data-on', c.getAttribute('data-c') === String(k) || (k === 2 && c.getAttribute('data-c') === '2')); }); kaku('miru', T[k][0]); kaku('kimeru', T[k][1]); });
})();
