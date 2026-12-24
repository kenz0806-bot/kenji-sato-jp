/* 優先度と月の絞り込み。自社に当てはまる課題だけを、3か月の工程表に残す */
(function () {
  'use strict';
  var Y = window.YOMU, R = Y.qq('.hy-jsox tbody tr'), C = Y.qq('.jisha input'), F = Y.qq('[name=sb-lv],[name=sb-ts]'), K = Y.qq('.kt ul li'), N = {}; if (!R.length) return;
  R.forEach(function (r) { N[r.dataset.no] = Y.q('th strong', r).textContent.trim(); });
  Y.on(F, function () { var l = Y.q('[name=sb-lv]:checked').value, t = Y.q('[name=sb-ts]:checked').value, k = 0; R.forEach(function (r) { var m = (!l || r.dataset.lv === l) && (!t || r.dataset.ts.split(' ').indexOf(t) > -1); r.hidden = !m; if (m) k++; }); Y.kaku(Y.q('#sb-kazu'), k + 'つの課題'); });
  Y.on(C, function () {
    var a = C.filter(function (c) { return c.checked; }).map(function (c) { return c.dataset.no; }); R.forEach(function (r) { r.classList.toggle('nashi', a.indexOf(r.dataset.no) < 0); });
    K.forEach(function (l) { l.classList.toggle('nashi', !!l.dataset.no && a.indexOf(l.dataset.no) < 0); });
    var h = Y.qq('.kt>li:first-child li:not(.nashi)').map(function (l) { return N[l.dataset.no]; });
    Y.bun(a.length === 8 ? ['8つの課題が、すべて自社にも当てはまる場合の工程表です。', 'はじめの1か月目は、IT全般統制、会計上の見積り、評価範囲の3つです。'] : a.length ? ['自社に当てはまるのは、' + a.map(function (n) { return N[n]; }).join('、') + 'の' + a.length + 'つです。', h.length ? 'はじめの1か月目は、' + h.join('、') + 'です。' : '1か月目に当たる課題は、ありません。'] : ['当てはまる課題に、印を付けてください。']);
  });
})();
