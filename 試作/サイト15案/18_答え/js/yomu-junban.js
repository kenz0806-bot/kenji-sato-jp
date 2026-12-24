(function () {
  'use strict';
  var KS = window.KS, Y = window.YOMU, $ = Y.$, $$ = Y.$$, kai = Y.kai, OWARI = Y.OWARI;
  // ── 8社を、確かめる順に並べかえる ──────────────────────
  var ju = $('.ju'); if (ju) (function () {
    var L = $$('li', ju), W = ['人やシステムが変わった', '起票と承認が同じ人で、ほかの人の確認がない', '長期間、評価範囲外'];
    function kaku(hajime) {
      var ari = function (l) { return $$('input:checked', l).length > 0; }, N = [L[0]].concat(L.slice(1).filter(ari), L.slice(1).filter(function (l) { return !ari(l); })), mae = L.map(function (l) { return l.offsetTop; });
      N.forEach(function (l, i) { l.style.order = i; l.setAttribute('aria-posinset', i + 1); l.setAttribute('aria-setsize', 8); }); if (hajime !== true && KS.ugoki()) L.forEach(function (l, i) { var s = mae[i] - l.offsetTop; if (s && l.animate) l.animate([{ transform: 'translateY(' + s + 'px)' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.5,0,.1,1)' }); });
      var jun = N.map(function (l) { return l.getAttribute('data-c') + '社'; }).join('、'), wake = N.filter(ari).map(function (l) { return l.getAttribute('data-c') + '社は、' + $$('input:checked', l).map(function (x) { return W[+x.getAttribute('data-w')]; }).join('。') + '。'; });
      kai('ju-kekka', '<p class="dg-dai">確かめる順　' + jun + '</p>' + wake.map(function (w) { return '<p>' + w + '</p>'; }).join('') + '<p>最初に確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目です。</p>', '子会社8社（説明用の例）を、確かめる順に並べました。' + jun + '。' + wake.join('') + '最初に確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目。' + OWARI);
    }
    ju.style.display = 'grid'; ju.addEventListener('change', kaku); kaku(true);
  })();
})();
