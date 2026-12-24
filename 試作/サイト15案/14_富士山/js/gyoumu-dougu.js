/* 道具に共通の動き。1つずつの計算は gyoumu-<ページの名前>.js。画面の中だけで計算して、送らず、残さない */
(function () {
  'use strict';
  var d = document, KS = window.KS; if (!KS) return;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  function moji(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function tag(n, t, c) { var x = d.createElement(n); if (t !== undefined) x.textContent = t; if (c) x.className = c; return x; }
  function hi(y, m, dd) { return Math.round(Date.UTC(y, m - 1, dd) / 864e5); }
  function kyou() { var s = window.__kyou || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); s = s.split('-'); return hi(+s[0], +s[1], +s[2]); }
  function erabareta(x) { var r = $('input:checked', x); return r ? r.value : ''; }
  // 相談の一文を替える
  function bun(D, t) { moji($('[data-bun]', D), t); var a = $('[data-watasu]', D); if (a) a.setAttribute('data-okuru', t); }
  // 結果を写す
  function utsusu(D, f) { var b = $('[data-utsusu]', D); if (!b) return; var moto = b.textContent; b.addEventListener('click', function () { KS.utsusu(f()).then(function () { b.textContent = '写しました'; }, function () { b.textContent = '写せませんでした'; }).then(function () { setTimeout(function () { b.textContent = moto; }, 2200); }); }); }
  function kotae(D, chi, oo, mada) { var t = $('.kk-tsugi', D); if (chi !== null) moji($('small', t), chi); moji($('strong', t), oo); var m = $('.kk-mada', D); if (m && mada !== undefined) moji(m, mada); }

  var DG = {};
  window.GD = { $: $, $$: $$, moji: moji, tag: tag, hi: hi, kyou: kyou, erabareta: erabareta, bun: bun, utsusu: utsusu, kotae: kotae, tsukau: function (na, f) { DG[na] = f; } };
  d.addEventListener('DOMContentLoaded', function () { $$('[data-dougu]').forEach(function (D) { var f = DG[D.dataset.dougu]; if (f) f(D); }); });
})();
