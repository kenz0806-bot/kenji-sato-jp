/* 業務の一覧の動き */
(function () {
  'use strict';
  var d = document, KS = window.KS; if (!KS) return;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };

  /* 業務の名に触れると、窓の外が、その業務の景色になる */
  function ichiran() {
    var K = $$('.kawari i'), A = $$('[data-kawari]'); if (!K.length || !A.length) return;
    function yobu(i) { if (i.style.backgroundImage) return; var x = new Image(), u = 'img/ko/' + i.dataset.e + '.webp'; x.onload = function () { i.style.backgroundImage = 'url(' + u + ')'; i.dataset.aru = ''; if (i.dataset.matsu) i.classList.add('mieru'); }; x.src = u; }
    function miseru(n) { K.forEach(function (i, m) { if (m === n) { i.dataset.matsu = 1; yobu(i); if ('aru' in i.dataset) i.classList.add('mieru'); } else { i.dataset.matsu = ''; i.classList.remove('mieru'); } }); }
    A.forEach(function (a) { var n = +a.dataset.kawari; a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') miseru(n); }); a.addEventListener('pointerleave', function () { miseru(-1); }); a.addEventListener('focus', function () { if (a.matches(':focus-visible')) miseru(n); }); a.addEventListener('blur', function () { miseru(-1); }); });
  }

  d.addEventListener('DOMContentLoaded', ichiran);
})();
