/* 業務の側20ページに共通の動き。1枚だけの分は gyoumu-<ページの名前>.js */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, M = window.MADO, na = root.getAttribute('data-p');
  var $ = function (s) { return d.querySelector(s); };
  if (!KS) return;

  /* 人と事務所のページでは、窓の外を動かさない */
  if (M && KS.ugoki() && /^(about|office|profile|candidate|auditor|outside-auditor)$/.test(na)) { M.jibun = true; M.v = 0; M.mokuhyou = 0; }

  /* 読んでいる間は、目次をいまの節の名だけにする */
  function mokuji() {
    var n = $('.g-mokuji'); if (!n) return; var y = -1;
    function miru() { var on = n.getBoundingClientRect().top < 160 && scrollY > innerHeight * .75; if (on === y) return; y = on; root.toggleAttribute('data-yomichu', on); }
    addEventListener('scroll', miru, { passive: true }); addEventListener('resize', miru); miru();
    KS.yomi(function () {});
  }

  /* このページの住所を写す */
  function utsusu() {
    var b = $('#copyOffice'); if (!b) return; var moto = b.textContent;
    b.addEventListener('click', function () {
      KS.utsusu('https://www.kenji-sato.jp/' + na).then(function () { b.textContent = 'コピーしました'; }, function () { b.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { b.textContent = moto; }, 2200); });
    });
    b.setAttribute('aria-live', 'polite');
  }

  /* 手前の木が題や写真に重ならない所から始める。data-oku は、広い画面と狭い画面での、ずらす長さ */
  function sueru() { var m = $('.mado-atama[data-oku]'); if (m && M && M.k && M.k.sueru) { M.k.sueru(m, +m.dataset.oku.split(',')[innerWidth < 700 ? 1 : 0]); M.k.kakinaosu(); } }

  d.addEventListener('DOMContentLoaded', function () { sueru(); mokuji(); utsusu(); });
})();
