/* J-SOXの委託：4つの欄で1枚の取り決め。空けた欄から、決まっていない留意事項が分かる */
window.KY.dougu('jo', function (z, o) {
  'use strict';
  var R = [0, 1, 2, 3].map(function (n) { return o.$('#jo-' + n); }), MOTO = R.map(function (r) { return r.value; }), NA = R.map(function (r) { return r.labels[0].textContent; });
  var ATO = '報告を受けたら確かめること：抽出の元にした仕訳一覧に漏れがないことを、どのように確かめたか。抜き出した仕訳について、社内で誰が、いつ、何を確認したか。その根拠はどの記録か。';
  function kaku() {
    var aki = []; R.forEach(function (r, i) {
      var k = !r.value.trim(), b = o.$('[data-jo-k="' + i + '"]'); r.parentNode.classList.toggle('is-aki', k); if (k) aki.push(i);
      b.textContent = k ? '戻す' : '空ける'; b.setAttribute('aria-label', NA[i] + (k ? 'を例に戻す' : 'を空ける'));
    });
    var RY = []; aki.forEach(function (i) { var t = R[i].dataset.ryui; if (RY.indexOf(t) < 0) RY.push(t); });
    o.dasu({ suji: 4 - aki.length, tani: aki.length ? 'つ決まった' : 'つとも決まった', o: aki.length ? 'まだ決まっていない留意事項は、' + RY.join('と') + 'です。' : '委託前に決める欄が、そろいました。', n: aki.length ? 'まだの欄：' + aki.map(function (i) { return NA[i]; }).join('、') : ATO,
      bun: '決算整理仕訳の確認手続について、運用状況の評価を委託するときの取り決め。' + R.map(function (r, i) { return NA[i] + '：' + (r.value.trim() || '（まだ）') + '。'; }).join('') + ATO });
  }
  R.forEach(function (r, i) { r.addEventListener('input', kaku); r.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) e.preventDefault(); }); o.$('[data-jo-k="' + i + '"]').addEventListener('click', function () { r.value = r.value.trim() ? '' : MOTO[i]; kaku(); }); });
  kaku();
});
