/* 道具「就任前に確かめること」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, tag = G.tag, utsusu = G.utsusu;
  G.tsukau('shuunin', function (D) {
    var C = $$('[data-sh]', D), M = $$('[data-m]', D);
    function kaku() { var n = 0; C.forEach(function (c, i) { moji($('em', c.parentElement), c.checked ? '確かめた' : 'まだ'); M[i].hidden = c.checked; if (!c.checked) n++; }); var s = $('.kk-tsugi strong', D); s.textContent = ''; if (n) s.append(tag('span', String(n)), 'つ'); else s.textContent = 'ありません。取締役会と監査役会の日程を確かめます。'; }
    D.addEventListener('change', kaku); utsusu(D, function () { return '就任前に確かめること（残り）\n' + M.filter(function (m) { return !m.hidden; }).map(function (m) { return $('b', m).textContent; }).join('\n'); }); kaku();
  });
})();
