/* 業務の側の入口。そのページで使う分だけを読む。道具は、見本が入った形で、はじめから紙の上にある（読めなくても字は読める） */
(function () {
  'use strict';
  var d = document, koko = d.documentElement.getAttribute('data-p'), NE = new URL('./', d.currentScript.src).href;
  var TSUKAU = { services: 'services', contact: 'contact', 'closing-improvement': 'd-close', 'jsox-ipo': 'd-jsox', 'ipo-preparation': 'd-ipo', 'consolidated-closing': 'd-group', 'lease-accounting': 'd-lease', 'outside-cfo': 'd-cfo' }[koko];
  function hajime() {
    if (TSUKAU) import(NE + 'gyoumu-' + TSUKAU + '.js').then(function (m) { m.default(window.KH, window.KS); }).catch(function (e) { setTimeout(function () { throw e; }); });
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
