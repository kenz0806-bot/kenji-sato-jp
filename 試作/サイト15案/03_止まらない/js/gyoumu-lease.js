/* 新リース会計基準：いつから（文の中で決算月を選ぶ）／契約を1件、確かめて残す（下書き。保存も送信もしない） */
(function () {
  'use strict';
  var I = document.getElementById('g-itsu'), R = document.getElementById('g-keiyaku');
  if (I) (function () {
    var S = I.querySelector('select'), kyou = G.kyou();
    function miru() {                                                                    // 2027年4月1日以後に始まる、はじめての年度
      var m = +S.value, hm = m === 12 ? 1 : m + 1, y = hm >= 4 ? 2027 : 2028, d = G.hi(y, hm, 1), owari = m >= hm ? y : y + 1, n = d - kyou;
      G.kaku(I.querySelector('[data-hi]'), G.wa(d)); G.kaku(I.querySelector('[data-ki]'), owari + '年' + m + '月期'); G.kaku(I.querySelector('[data-ato]'), n > 0 ? 'あと' + n + '日。' : '');
    }
    S.addEventListener('change', miru); miru();
  })();
  if (!R) return;
  var $ = function (s) { return R.querySelector(s); }, F = G.$$('fieldset', R), na = $('#g-na'), ji = A3.soroi($('[data-ji]')), bun = $('#g-bun');
  var T = ['使う資産が特定されているか', '経済的利益のほとんどすべてを得る権利が自社にあるか', 'その使用を指図する権利が自社にあるか'], K = ['はい', 'いいえ', '分からない'], TAZU = ['契約で使う場所や設備は、どれと決まっていますか。', 'その場所や設備を、ほかの会社も使っていますか。', 'いつ、何に使うかを決めているのは、当社ですか。'];
  function miru() {
    var a = F.map(function (f) { var c = f.querySelector(':checked'); return c ? +c.value : 2; }), kon = F.map(function (f) { return f.querySelector('.g-konkyo input').value.trim(); }), mada = [0, 1, 2].filter(function (i) { return a[i] === 2; }), n = na.value.trim() || '（契約の名前）';
    var tsugi = mada.length ? '' : a.indexOf(1) < 0 ? '次に確かめること：借手のリース期間' : '次に残すこと：「いいえ」と判断した理由と、その根拠';
    G.kaku($('[data-kotoba]'), mada.length ? '使っている部門に、' + (mada.length > 1 ? mada.length + 'つ' : 'もう1つ') + '尋ねます。' : a.indexOf(1) < 0 ? '3つとも「はい」。次は、借手のリース期間です。' : '「いいえ」の理由と根拠を、記録に残します。');
    G.kaku($('#g-kiroku'), ['契約：' + n].concat(T.map(function (t, i) { return (i + 1) + '. ' + t + '：' + K[a[i]] + (kon[i] ? '（根拠：' + kon[i] + '）' : a[i] < 2 ? '（根拠：　　　　）' : ''); }), mada.map(function (i) { return '尋ねること：' + TAZU[i]; }), tsugi || []).join('\n'));
    bun.textContent = n + 'が、新リース会計基準のリースに当たるかを確かめています。' + (mada.length ? mada.map(function (i) { return T[i]; }).join('、') + 'が、まだ分かりません。契約書のどこを見ればよいでしょうか。' : '3つの問いに答えたので、判断の根拠の残し方を確かめたいです。');
    ji.ikutsu(3 - mada.length, 3);
  }
  R.addEventListener('input', miru); R.addEventListener('change', miru);
  G.utsusu($('[data-utsusu]'), function () { return $('#g-kiroku').textContent; });
  miru();
})();
