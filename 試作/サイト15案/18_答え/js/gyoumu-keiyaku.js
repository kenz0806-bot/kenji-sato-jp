/* 道具：契約を1件。3つの答えが、判断の記録の下書きになる */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san, hi = G.hi, nichi = G.nichi, KYOU = G.KYOU, KOTOSHI = new Date(KYOU * 864e5).getUTCFullYear();
  if (!D) return;
  var KO = ['はい', 'いいえ', '分からない'], na = $('#kei-na'), R = $$('.g-kei-toi', D), T = ['契約書と明細で、使う資産が決まっているかを確かめる。', '使っている部門へ、「ほかの会社も、同じ場所を使いますか」と尋ねる。', '使い方を決めているのは自社か、相手かを、使っている部門に尋ねる。'], it = $('#it-tsuki');
  kiku(function () {
    var n = na.value.trim() || 'この支払', A = R.map(function (g) { return +$('input:checked', g).value; }), Q = R.map(function (g) { return $('input[type=text]', g).value.trim(); }), f = A.indexOf(2);
    kaku('kiroku', n + '。' + A.map(function (a, i) { return (i + 1) + 'つ目は「' + KO[a] + '」' + (Q[i] ? '（根拠：' + Q[i] + '）' : ''); }).join('、') + '。');
    kaku('tsugi', f >= 0 ? T[f] : A.indexOf(1) >= 0 ? '「いいえ」とした理由を、根拠の条項と一緒に残す。' : 'リースが含まれるものとして、契約期間と支払額を一覧に加え、確かめる。');
    var M = +it.value, sm = M % 12 + 1, y = sm >= 4 ? 2027 : 2028, s = hi(y, sm, 1) - KYOU, ki = (M === 12 ? y : y + 1) + '年' + M + '月期';
    kaku('hi', nichi(y, sm, 1)); kaku('ki', ki + 'の期首から、原則適用です。'); kaku('ato', s > 0 ? 'あと' + s.toLocaleString() + '日です。' : '');
    san(1, '2027年4月1日以後に始まる年度の期首からです。' + M + '月決算なら、' + ki + 'の期首です。'); san(2, '契約の一覧、リースに当たるかの判断と根拠、影響額の試算表が残ります。' + (f >= 0 ? '「' + n + '」は、確かめている途中です。' : ''));
    G.sonota = function () { return '「' + n + '」の契約が、リースに当たるかを相談します。' + R.map(function (g, i) { return moji($('legend', g)) + ' ' + KO[A[i]] + (Q[i] ? '（' + Q[i] + '）' : ''); }).join('\n').replace(/^/, '\n'); };
  });
})();
