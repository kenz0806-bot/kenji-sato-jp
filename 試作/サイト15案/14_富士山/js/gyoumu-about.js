/* 事務所についての動き */
(function () {
  'use strict';
  var d = document, KS = window.KS; if (!KS) return;
  var $ = function (s, e) { return (e || d).querySelector(s); };

  /* 二つの窓は、見える所まで来ると左から右へ寄り、重なった所だけ外がはっきりする */
  function kasanari() {
    var v = $('.venn'); if (!v || !KS.ugoki() || !window.IntersectionObserver) return;
    v.classList.add('mada'); var o = new IntersectionObserver(function (L) { if (L[0].isIntersecting) { v.classList.remove('mada'); o.disconnect(); } }, { threshold: .55 }); o.observe(v);
  }

  d.addEventListener('DOMContentLoaded', kasanari);
})();
