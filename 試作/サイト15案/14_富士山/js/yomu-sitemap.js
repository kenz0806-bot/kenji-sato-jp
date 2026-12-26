/* 名前で絞り込む。合わないページは薄くなり、窓の中の家も霞む */
(function () {
  'use strict';
  var Y = window.YOMU, X = Y.q('#shiboru'), L = []; if (!X) return;
  var k = function (s) { return s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/\s/g, ''); };
  Y.qq('.ku').forEach(function (g) { Y.qq('li', g).forEach(function (l, i) { L.push({ l: l, t: k(l.textContent + Y.q('.s-midashi', g).textContent), h: Y.qq('.h' + g.dataset.g + '-' + i) }); }); });
  X.addEventListener('input', function () {
    var q = X.value.trim().split(/[\s、,]+/).map(k).filter(Boolean), n = 0;
    L.forEach(function (x) { var m = !q.length || q.some(function (w) { return x.t.indexOf(w) > -1; }); if (m) n++; x.l.classList.toggle('chigau', !m); x.h.forEach(function (h) { h.classList.toggle('chigau', !m); }); });
    Y.kaku(Y.q('#dg-bun'), n ? n + 'の行き先' : '合うページは、ありません。別の言葉をお試しください。');
  });
})();
