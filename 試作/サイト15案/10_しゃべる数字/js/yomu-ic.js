/* 内部統制のはじめ：4つの記録に3つの問い。当てはまらない所が、論点の一覧になる */
window.KY.dougu('ic', function (z, o) {
  'use strict';
  var L = o.$$('[data-ic]').map(function (e) { return { na: e.dataset.ic, e: e, K: [].slice.call(e.querySelectorAll('.ek')) }; }), T = o.$('[data-ic-t]');
  var TOI = [function (n) { return n + 'が見当たらない。どの資料で取引を確かめているか。'; }, function (n) { return n + 'を、誰が承認したかの記録がない。'; }, function (n) { return n + 'で、行った人と承認した人が同じ。'; }];
  function kaku() {
    var R = []; T.textContent = '';
    L.forEach(function (x) {
      var on = x.K.map(function (k) { return k.getAttribute('aria-pressed') === 'true'; }), n = 0;
      on.forEach(function (v, j) { if (!v && (!j || on[0])) { R.push([x.na, TOI[j](x.na)]); n++; } });        // 記録がなければ、承認と分担は尋ねない
      x.K.forEach(function (k, j) { k.disabled = !!j && !on[0]; }); x.e.classList.toggle('is-ron', !!n);
    });
    R.forEach(function (r) { var t = document.createElement('tr'); [r[0], r[1], '', ''].forEach(function (s, i) { var c = document.createElement(i ? 'td' : 'th'); if (!i) c.scope = 'row'; else c.dataset.k = ['', '確かめること', '担当者', '期限'][i]; c.textContent = s || (i > 1 ? '　' : ''); t.appendChild(c); }); T.appendChild(t); });
    o.$('.ic-h').hidden = !R.length;
    o.dasu({ suji: R.length, tani: 'つの論点', o: R.length ? '次の所から、担当者と期限を決めます。' : '4つの記録とも、入金までたどれました。', bun: R.length ? '取引を1つたどって見つけた論点。' + R.map(function (r) { return r[0] + '：' + r[1] + '担当者（　）期限（　）。'; }).join('') : '代表的な取引を1つ、契約書から入金の記録までたどれました。' });
  }
  L.forEach(function (x) { x.K.forEach(function (k) { k.addEventListener('click', function () { k.setAttribute('aria-pressed', String(k.getAttribute('aria-pressed') !== 'true')); kaku(); }); }); });
  kaku();
});
