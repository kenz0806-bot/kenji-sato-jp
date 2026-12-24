/* 道具「入力する欄を決める」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, erabareta = G.erabareta, bun = G.bun, utsusu = G.utsusu;
  G.tsukau('nyuuryoku', function (D) {
    var L = $$('[data-ran]', D), U = $$('[data-ny] li span', D);
    function kaku() {
      var r = { ireru: [], inai: [], uchi: [] }; L.forEach(function (l) { r[erabareta(l)].push(l.dataset.ran); });
      moji(U[1], r.ireru.length ? r.ireru.join('、') : 'まだ決まっていません。'); moji($('[data-ny-iu]', D), r.uchi.length ? '社内で確かめる欄：' + r.uchi.join('、') : '入力しない欄：' + (r.inai.join('、') || 'なし'));
      bun(D, '親会社と子会社の明細の照合を、AIに任せたいと考えています。' + (r.ireru.length ? '入力するのは、' + r.ireru.join('と、') + 'です。' : '入力する欄は、まだ決まっていません。') + 'どんな情報なら入力してもよいかを相談できますか。');
    }
    D.addEventListener('change', kaku); utsusu(D, function () { return $$('[data-ny] li', D).map(function (l) { return $('b', l).textContent + '：' + $('span', l).textContent; }).join('\n') + '\n' + $('[data-ny-iu]', D).textContent; }); kaku();
  });
})();
