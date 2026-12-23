/* 残高の差：請求書を1枚ずつ確かめると、理由の分かった分だけ、棒が片付く */
window.KY.dougu('ib', function (z, o) {
  'use strict';
  var I = o.$$('[data-ib]').map(function (e, n) { return { e: e, na: '請求書 ' + 'AB'[n], m: [12, 6][n], a: null, b: null }; }), T = o.$('[data-ib-t]');
  var W = {
    more: ['集計漏れ', '直すのは、連結パッケージの集計範囲です。売掛金の総額は変わりません。'],
    jiki: ['計上時期の違い', '集計漏れを直しても、この差は残ります。契約条件と取引の実態を確かめます。'],
    mada: ['まだ理由が分からない', '入金によって残高が消えていないか、翌期に計上されていないかを確かめます。']
  };
  var TOI = ['子会社の営業へ「この注文の商品を、いつ、どの工場に納めましたか。納品記録の番号を教えてください。」', '親会社の購買へ「この注文の商品を、いつ受け取り、いつ検収しましたか。受入れと検収の記録はどこにありますか。」'];
  function wake(x) { return x.a === null ? '' : x.a ? 'more' : x.b === null ? '' : x.b ? 'mada' : 'jiki'; }
  function kaku() {
    var nokori = 0, bun = [];
    I.forEach(function (x) {
      var w = wake(x), ok = w === 'more' || w === 'jiki'; if (!ok) nokori += x.m;
      x.e.classList.toggle('is-ok', ok); x.e.querySelectorAll('fieldset')[1].disabled = x.a !== 0;    // 残高があれば、月は尋ねない
      o.kaku(x.e.querySelector('[data-w]'), w ? W[w][0] + '。' + W[w][1] : 'まだ確かめていません。');
      bun.push(x.na + '（' + x.m + '万円）：' + (w ? W[w][0] + '。' + W[w][1] : 'まだ確かめていません。'));
    });
    var toi = I.some(function (x) { var w = wake(x); return w === 'jiki' || w === 'mada'; }); T.textContent = '';
    if (toi) TOI.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; T.appendChild(p); });
    o.dasu({ suji: nokori, tani: '万円', o: nokori ? 'まだ説明できない差です。' : '差額の18万円を、すべて説明できます。', n: nokori === 18 ? '元帳に残高があるかを、請求書ごとに選びます。' : nokori ? '残りの請求書も、同じように確かめます。' : '親会社には、直した欄と金額、差が出た理由も伝えます。', bun: '差額18万円の内訳。' + bun.join('') + (toi ? '尋ねること：' + TOI.join('') : '') });
  }
  I.forEach(function (x) { x.e.querySelectorAll('[data-q]').forEach(function (q) { var K = [].slice.call(q.children); K.forEach(function (k) { k.addEventListener('click', function () { x[q.dataset.q] = +k.dataset.v; o.erabu(K, k); kaku(); }); }); }); });
  kaku();
});
