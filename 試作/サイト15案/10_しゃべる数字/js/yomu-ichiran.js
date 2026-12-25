/* 代表ノートの一覧：▲▼で、いまの場面を送る。下の鍵の、その1本も沈む */
(function () {
  'use strict';
  var d = document, KS = window.KS, $ = window.KY.$, $$ = window.KY.$$;
  function iu(e, t) { if (e.textContent === t) return; e.textContent = t; if (!KS.ugoki()) return; e.classList.remove('is-iu'); void e.offsetWidth; e.classList.add('is-iu'); }
  var jn = $('.jn');
  if (jn) {
    var D = JSON.parse(jn.dataset.jn), i = 3, K = $$('.jk');
    var okuru = function (n) {
      i = (n + D.length) % D.length; var x = D[i], saki = x.href.split('#')[0];
      ['ba', 'shu', 'dai', 'mi'].forEach(function (k) { iu($('[data-' + k + ']', jn), x[k]); });
      $('[data-saki]', jn).href = x.href; K.forEach(function (a) { a.classList.toggle('is-ima', a.getAttribute('href') === saki); });
    };
    var naka = $('[data-ba]', jn).parentNode;
    window.KH.kasaneru(naka.parentNode, D.map(function (x) {
      var c = naka.cloneNode(true); c.removeAttribute('aria-live'); $('a', c).removeAttribute('href'); $('a', c).removeAttribute('data-saki');
      ['ba', 'shu', 'dai', 'mi'].forEach(function (k) { var e = $('[data-' + k + ']', c); e.textContent = x[k]; e.removeAttribute('data-' + k); }); return c;
    }));
    $('[data-okuru-mae]', jn).addEventListener('click', function () { okuru(i - 1); });
    $('[data-okuru-tsugi]', jn).addEventListener('click', function () { okuru(i + 1); });
    jn.addEventListener('keydown', function (e) { var k = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (k) { e.preventDefault(); okuru(i + k); } });
    okuru(i);
    // 押した鍵の窓が、次のページの電卓になる
    d.addEventListener('click', function (e) { var a = e.target.closest('.jk'), p = $('.hd .den'); if (!a || !p) return; p.style.viewTransitionName = 'none'; $('.jk-m', a).style.viewTransitionName = 'den'; });
    addEventListener('pageshow', function (e) { if (e.persisted) $$('.jk-m').forEach(function (m) { m.style.viewTransitionName = ''; }); });
  }
})();
