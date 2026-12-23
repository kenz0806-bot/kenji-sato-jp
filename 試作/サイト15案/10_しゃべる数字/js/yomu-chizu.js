/* サイトマップ：触れた鍵のことを、窓が言う。いっしょに読むページも灯る */
(function () {
  'use strict';
  var KS = window.KS, $ = window.KY.$, $$ = window.KY.$$;
  function iu(e, t) { if (e.textContent === t) return; e.textContent = t; if (!KS.ugoki()) return; e.classList.remove('is-iu'); void e.offsetWidth; e.classList.add('is-iu'); }
  var mp = $('.mp');
  if (mp) {
    var mado = $('[data-mp]'), moto = mado.textContent, A = $$('.mp-a[data-na]', mp), ima = null;
    var erabu = function (a) {
      if (a === ima) return; ima = a; var kan = a ? a.dataset.kan.split(' ') : [];
      mp.classList.toggle('is-erabi', !!a); iu(mado, a ? a.dataset.hito : moto);
      A.forEach(function (x) { x.classList.toggle('is-ima', x === a); x.classList.toggle('is-naka', kan.indexOf(x.dataset.na) >= 0); });
    };
    mp.addEventListener('pointerover', function (e) { var a = e.target.closest('.mp-a[data-na]'); if (a && e.pointerType !== 'touch') erabu(a); });
    mp.addEventListener('pointerleave', function () { erabu(null); });
    mp.addEventListener('focusin', function (e) { erabu(e.target.closest('.mp-a[data-na]')); });
    mp.addEventListener('focusout', function (e) { if (!mp.contains(e.relatedTarget)) erabu(null); });
  }
})();
