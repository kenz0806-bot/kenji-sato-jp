(function () {
  'use strict';
  var KS = window.KS, Y = window.YOMU, $ = Y.$, $$ = Y.$$, moji = Y.moji, kiku = Y.kiku;
  // ── 一覧：触れた問いの、「？」の形に替わる ───────────────────
  var jo = $('.jo-mado img'); if (jo) (function () {
    var ma = $('.jo-mado'), ima = '', k = 0, moto = jo.getAttribute('src');
    function kae(n) { var s = n ? 'img/toi-' + n + '.avif' : moto; if (s === ima) return; ima = s; clearTimeout(k); var i = new Image(); i.onload = function () { if (ima !== s) return; ma.setAttribute('data-kae', ''); k = setTimeout(function () { jo.src = s; ma.removeAttribute('data-kae'); }, 160); }; i.src = s; }
    KS.yomi(function () { ma.toggleAttribute('data-mada', scrollY < innerHeight * .34); });
    $$('[data-katachi]').forEach(function (a) { kiku(a, 'pointerenter focus', function () { kae(a.getAttribute('data-katachi')); }); });
  })();

  // ── お知らせ：何もない259日を送ると、線の上の日付が数えていく ───────────
  $$('.ne-l [data-toi-hi]').forEach(function (e) {
    var ma = $('.ne-ma', e), s = $('span', ma), n = parseInt(s.textContent, 10), t = $('time', e).getAttribute('datetime').split('-').map(Number), moto = s.textContent;
    KS.yomi(function () { var r = ma.getBoundingClientRect(), w = (innerHeight * .5 - r.top) / r.height; if (w <= .02 || w >= .98 || !KS.ugoki()) { s.textContent = moto; s.style.top = ''; return; } var x = new Date(Date.UTC(t[0], t[1] - 1, t[2] + Math.round(n * (1 - w)))); s.style.top = (w * 100).toFixed(2) + '%'; s.textContent = x.getUTCMonth() + 1 + '月' + x.getUTCDate() + '日'; });
  });

  // ── サイトマップ：名前に触れると、粒が閉じる。粒を押しても行ける ─────────
  if ($('.z-chi')) $$('.chi a[data-k]').forEach(function (a) { var t = $('.z-chi [data-k="' + a.getAttribute('data-k') + '"]'); if (!t) return; kiku(a, 'pointerenter focus', function () { t.setAttribute('data-ima', ''); }); kiku(a, 'pointerleave blur', function () { t.removeAttribute('data-ima'); }); t.title = moji($('.s-dai', a) || a); t.style.cursor = 'pointer'; t.addEventListener('click', function () { a.click(); }); if (a.hasAttribute('data-yonda')) t.setAttribute('data-toji', ''); });

  // ── 404：触れた行き先の横へ、「。」が動く ───────────────────
  var iki = $('.z-iki'); if (iki) $$('a', iki).forEach(function (a, i) { kiku(a, 'pointerenter focus', function () { iki.style.setProperty('--iki', i); }); });
})();
