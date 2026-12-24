/* 2つの問い → 任せる・残す。4つの欄 → 1行の取り決め */
(function () {
  'use strict';
  var Y = window.YOMU, I = [0, 1, 2, 3].map(function (i) { return Y.q('#km' + i); }), R = Y.qq('[name=kime-a],[name=kime-b]'), K = Y.q('.km'); if (!K) return;
  function kaku() {
    var V = I.map(function (x) { return x.value.trim(); }), a = Y.q('[name=kime-a]:checked').value, b = Y.q('[name=kime-b]:checked').value, ma = a === '1' && b === '1';
    K.dataset.ma = ma ? 1 : 0; Y.kaku(Y.q('.km-dai span'), ma ? '外部に任せてよい作業' : '会社に残した方がよい作業');
    Y.qq('.km b').forEach(function (e) { Y.kaku(e, V[e.dataset.k]); });
    Y.kaku(Y.qq('.km small')[1], ma ? '委託先がつくる' : '会社がつくる');
    if (V.some(function (v) { return !v; })) return Y.bun(['書けない作業は、範囲がまだ決まっていません。', '空いている欄：' + ['任せる作業', '元資料', '成果物', '社内で確認する人'].filter(function (t, i) { return !V[i]; }).join('、')]);
    Y.bun(ma ? ['任せる作業は、' + V[0] + '。', '元資料は「' + V[1] + '」、成果物は「' + V[2] + '」、社内で確認するのは「' + V[3] + '」です。'] : [V[0] + 'は、会社に残した方がよい作業です。', b === '1' ? '最後の判断は、会社に残します。' : 'マニュアルをこれから作る段階の仕事は、会社に残します。']);
  }
  Y.on(I.concat(R), kaku);
})();
