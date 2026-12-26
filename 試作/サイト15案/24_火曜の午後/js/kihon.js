/* 全ページ共通の動き。window.KI に、トップと下層が使う道具を置く（使い方は kata/kimari.md） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, KI = window.KI = {};
  function q(s, e) { return (e || d).querySelector(s); }
  function qq(s, e) { return [].slice.call((e || d).querySelectorAll(s)); }
  KI.q = q; KI.qq = qq;
  // 1本の時計。動くものが無くなれば止まる。f(進んだ秒) が false を返したら、外す
  var hito = [], raf = 0, mae = 0;
  function susumu(dt) { hito = hito.filter(function (f) { return f(dt) !== false; }); }
  function koma(t) { raf = 0; var dt = Math.min(.05, Math.max(.001, (t - mae) / 1000)); mae = t; susumu(dt); if (hito.length && !window.__manual) raf = requestAnimationFrame(koma); }
  KI.mawasu = function (f) { if (hito.indexOf(f) < 0) hito.push(f); if (!raf && !window.__manual) { mae = performance.now(); raf = requestAnimationFrame(koma); } };
  window.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumu(dt); };
  function awaseru() { root.style.setProperty('--W', root.clientWidth + 'px'); }
  addEventListener('resize', awaseru); awaseru();
})();
