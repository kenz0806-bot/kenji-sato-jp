// 作業ごとの取り決めを、1行に組む。書いた言葉は、作業ごとに残る
Y.dogu('torikime', function (e, kotae) {
  var W = Y.qa('[name="tk"]', e), R = Y.qa('.tk-ran input', e), NA = ['元資料', '成果物', '社内で確認する人'], oboe = {}, ima = W[0].value;
  function miru() {
    var v = R.map(function (r) { return r.value.trim().replace(/[。、]+$/, ''); }), aki = NA.filter(function (_, i) { return !v[i]; }), k = function (i) { return v[i] || '［' + NA[i] + '］'; };
    kotae(ima + 'は、' + k(0) + 'をもとに、' + k(1) + 'を作り、' + k(2) + 'が確かめる。', aki.length ? '書けない作業は、範囲がまだ決まっていません。空いているのは、' + aki.join('と、') + '。' : '3つとも書けました。仕訳の修正が必要かどうかは、会社が判断します。', ima + 'の委託を検討しています。' + (aki.length < 3 ? NA.map(function (n, i) { return v[i] ? n + 'は' + v[i] : ''; }).filter(Boolean).join('、') + 'です。' : '') + (aki.length ? aki.join('と') + 'が、まだ決まっていません。' : ''));
  }
  W.forEach(function (w) { w.addEventListener('change', function () { oboe[ima] = R.map(function (r) { return r.value; }); ima = w.value; var o = oboe[ima] || ['', '', '']; R.forEach(function (r, i) { r.value = o[i]; }); miru(); }); });
  R.forEach(function (r) { var t; r.addEventListener('input', function (v) { if (v.isComposing) return; clearTimeout(t); t = setTimeout(miru, 260); }); r.addEventListener('compositionend', miru); });
});
