/* 13　外部委託：3つの欄が埋まると、その欄の2つの光が合う */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('torikime'); if (!el) return;
  var na = d.getElementById('tk-na'), R = [].slice.call(el.querySelectorAll('.tk-ran')), T = R.map(function (r) { return r.querySelector('textarea'); }), L = R.map(function (r) { return r.querySelector('label').textContent; }), dg = Y.dogu('torikime');
  var B = R.map(function (r) { return window.KASANE.bane(0, function (x) { r.style.setProperty('--hanare', x.toFixed(3)); }, { kata: 150, buru: 21 }); });
  function kaku() {
    var n = na.value.trim() || '名前のない作業', v = T.map(function (t) { return t.value.replace(/\s+/g, ' ').trim(); }), nai = L.filter(function (_, i) { return !v[i]; });
    v.forEach(function (x, i) { B[i].he(x ? 0 : 1); R[i].toggleAttribute('data-kara', !x); });
    var bun = L.map(function (l, i) { return l + 'は' + (v[i] ? '「' + v[i] + '」' : '（まだ）'); }).join('、') + '。';
    dg.dasu('<p class="dg-dai2">「' + Y.esc(n) + '」の取り決め</p><p>' + Y.esc(bun) + '</p>' + (nai.length ? '<p><b>' + nai.join('、') + '</b>が、まだ決まっていません。書けない作業は、範囲がまだ決まっていません。</p>' : ''),
      '「' + n + '」を委託する範囲を相談したいです。' + bun, '「' + n + '」　' + bun, nai.length);
  }
  T.concat(na).forEach(function (x) { x.addEventListener('input', kaku); }); kaku();
})();
