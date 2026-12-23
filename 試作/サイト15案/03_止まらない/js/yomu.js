/* 案03 読む側の道具の、共通の所。道具は yomu-kiji.js（記事10本）と yomu-ichiran.js（一覧・見本・お知らせ・地図・404）。入力は、どこにも送らず、残さない */
(function () {
  'use strict';
  var d = document, root = d.documentElement, na = root.getAttribute('data-p'), K = d.getElementById('y-do');
  if (!window.KS || !window.A3) return;
  function $(s, e) { return (e || d).querySelector(s); }
  function $$(s, e) { return [].slice.call((e || d).querySelectorAll(s)); }
  /* 文にする：記号を無害にし、数と単位を離さない */
  function ow(t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }).replace(/\d[\d,.]*(?:年\d+月\d+日|月\d+日|万円|億円|[月年]|日|つ|社目|社|件)/g, '<span class="ow">$&</span>'); }
  /* 数や日付が替わる：上から落ちて、座る */
  function kae(el, t) { if (el.textContent === String(t)) return; el.textContent = t; if (KS.ugoki() && el.animate) el.animate({ translate: ['0 -.4em', '0 0'] }, { duration: 225, easing: 'cubic-bezier(.2,1.5,.35,1)' }); }
  function ten(h) { var e = $('.y-ten', K); if (e.innerHTML !== h) e.innerHTML = h; }
  function soe(t) { var e = $('.y-ten+p', K); if (e.textContent !== t) e.innerHTML = ow(t); }
  function iku(t) { $('.y-saki a', K).setAttribute('data-okuru', t); }
  function b(t) { return '<b>' + ow(t) + '</b>'; }
  /* 札：押した1つだけが黒い */
  function fuda(ul, f) { ul.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; $$('button', ul).forEach(function (y) { y.setAttribute('aria-pressed', String(x === y)); }); f(x.value, x); }); }
  function ima(ul) { return $('[aria-pressed=true]', ul); }
  /* 触ったら数えなおす。はじめの1回は、見えたとき */
  function kiku(f) { K.addEventListener('input', f); K.addEventListener('change', f); A3.mieta(K, f); }
  function jin(oku, zen) { var s = A3.soroi(oku); s.ikutsu(0, zen || 1); return s; }
  /* 日付だけを数える（時差で1日ずれない） */
  function hi(y, m, n) { return new Date(Date.UTC(y, m - 1, n)); }
  function ka(t) { return t.getUTCMonth() + 1 + '月' + t.getUTCDate() + '日'; }
  function nen(t) { return t.getUTCFullYear() + '年' + ka(t); }
  function kyou() { return Date.parse((window.__kyou || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())) + 'T00:00:00Z'); }

  d.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('[data-kopi],[data-kopi-bun]'); if (!x) return;
    var el = d.getElementById(x.getAttribute('data-kopi') || ''), m = x.__moto = x.__moto || x.textContent;
    KS.utsusu(x.getAttribute('data-kopi-bun') || el.innerText, el || x).then(function () { x.textContent = 'コピーしました'; }, function () { x.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { x.textContent = m; }, 2200); });
  });

  window.Y = function (f) { var D = f(d, K, $, $$, ow, kae, ten, soe, iku, b, fuda, ima, kiku, jin, hi, ka, nen, kyou)[na]; if (D && (K || $('.y-atama'))) D(); };
})();
