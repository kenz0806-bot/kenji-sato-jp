/* 外部への委託：作業を1つ選んで3つの欄を書くと、1行の取り決めになる */
window.KY.dougu('co', function (z, o) {
  'use strict';
  var S = o.$$('[data-co-s]'), R = [0, 1, 2].map(function (n) { return o.$('#co-' + n); }), RAN = ['元資料', '成果物', '社内で確認する人'];
  var MOTO = R.map(function (r) { return r.value; }), sagyou = S[0].dataset.coS, kaita = {}, Q = { a: 1, b: 0 };
  function kaku() {
    var V = R.map(function (r) { return r.value.trim(); }), aki = RAN.filter(function (_, i) { return !V[i]; }), n = 3 - aki.length;
    var kotae = !Q.a ? '会社に残した方がよい仕事です。' : Q.b ? '最後の判断は、会社に残します。' : '外部に任せてよい仕事です。';
    var gyou = sagyou + '：' + RAN.map(function (t, i) { return t + ' ' + (V[i] || '（まだ）'); }).join('、') + '。';
    o.dasu({ suji: n, tani: n < 3 ? 'か所　書けた' : 'か所とも書けた', o: n < 3 ? '書けない作業は、範囲がまだ決まっていません。' : kotae, n: n < 3 ? 'まだ：' + aki.join('、') : gyou, bun: gyou + (n < 3 ? '' : kotae) });
    R.forEach(function (r, i) { r.closest('.dr').classList.toggle('is-aki', !V[i]); });
  }
  S.forEach(function (b) {
    b.addEventListener('click', function () {
      kaita[sagyou] = R.map(function (r) { return r.value; }); sagyou = b.dataset.coS; o.erabu(S, b);   // 書いた欄は、作業ごとに覚えておく
      var v = kaita[sagyou] || (b === S[0] ? MOTO : ['', '', '']); R.forEach(function (r, i) { r.value = v[i]; }); kaku();
    });
  });
  R.forEach(function (r) { r.addEventListener('input', kaku); });
  o.$$('[data-co-q]').forEach(function (q) { var K = [].slice.call(q.children); K.forEach(function (k) { k.addEventListener('click', function () { Q[q.dataset.coQ] = +k.dataset.v; o.erabu(K, k); kaku(); }); }); });
  kaku();
});
