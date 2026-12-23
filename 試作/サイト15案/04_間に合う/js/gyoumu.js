/* 業務の側で動くもの */
(function () {
  'use strict';
  var d = document;
  function hajime() {
    // 社外CFO：12枚の月の札は、決算月の翌月から始まる。決算月を替えると、右の札から返る
    var T = [].slice.call(d.querySelectorAll('.tk li')); if (!T.length) return;
    function kaku(ugoku) {
      var t = window.KH.tsuki();
      T.forEach(function (li, i) { var m = (t + i) % 12 + 1, b = li.firstChild; if (b.textContent === String(m)) return; if (ugoku) window.KH.kaesu(li, function () { li.firstChild.textContent = m; }, { okure: (11 - i) * 22 }); else b.textContent = m; });
    }
    kaku(); d.addEventListener('ks:tsuki', function () { kaku(true); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
