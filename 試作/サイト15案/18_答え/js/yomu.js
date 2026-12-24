/* 読む側の道具に共通の手。道具の1つずつは js/yomu-○○.js に置き、使うページだけが読む */
(function () {
  'use strict';
  var d = document, KS = window.KS;
  function $(s, x) { return (x || d).querySelector(s); }
  function $$(s, x) { return [].slice.call((x || d).querySelectorAll(s)); }
  function kai(id, html, bun) { var k = $('#' + id), b = $('#' + id + '-bun'); if (k && k.innerHTML !== html) k.innerHTML = html; if (b) b.textContent = bun; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function moji(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function kiku(el, na, f) { if (el) na.split(' ').forEach(function (n) { el.addEventListener(n, f); }); }
  var OWARI = '自社の場合について、ご相談します。';

  // 結果を写す
  $$('[data-utsusu]').forEach(function (b) { var t = b.textContent, k = 0; b.addEventListener('click', function () { var m = $('#' + b.getAttribute('data-utsusu')); KS.utsusu(m.textContent, $('#' + b.getAttribute('data-utsusu').replace(/-bun$/, ''))).then(function () { b.textContent = 'コピーしました'; }, function () { b.textContent = '選んだ文を、コピーしてください'; }); clearTimeout(k); k = setTimeout(function () { b.textContent = t; }, 1800); }); });
  // 目次の輪：黒い物の上に来た輪だけ、白く返す（輪の胴は、直径の.24〜.4）
  var mk = null; if (matchMedia('(min-width:901px)').matches) KS.yomi(function () {
    if (!mk || !mk.length) mk = $$('.d-mokuji .wa'); if (!mk.length) return;
    var K = $$('.z-ki li[data-on],.km-2,.z-seki picture,.s2>.maru,.owari .maru').map(function (e) { var q = e.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight && q.right > innerWidth - 90 ? [q, /PICTURE|maru/.test(e.tagName + e.className)] : 0; }).filter(Boolean);
    mk.forEach(function (w) { var r = w.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; w.toggleAttribute('data-shiro', K.some(function (k) { var q = k[0], z; if (x < q.left || x > q.right || y < q.top || y > q.bottom) return false; if (!k[1]) return true; z = Math.hypot(x - q.left - q.width / 2, y - q.top - q.height / 2) / q.width; return z > .22 && z < .41; })); });
  });
  window.YOMU = { $: $, $$: $$, kai: kai, esc: esc, moji: moji, kiku: kiku, OWARI: OWARI };
})();
