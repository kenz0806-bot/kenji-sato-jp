// 読む側に共通：幕の揺れ、いる所の印、写す。どれも無くても読める
(function () {
  'use strict';
  var D = document, KS = window.KS || {}, qa = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); }, q = function (s, e) { return (e || D).querySelector(s); };
  var ugoku = function () { return KS.ugoki ? KS.ugoki() : false; };
  var KY = window.KY = { q: q, qa: qa, ugoku: ugoku };

  // 触れた幕と、その隣だけが揺れる
  KY.yurasu = function (m) { if (!m || !ugoku() || m.classList.contains('yure-y')) return; m.classList.add('yure-y'); setTimeout(function () { m.classList.remove('yure-y'); }, 2450); };
  D.addEventListener('pointerover', function (e) {
    var m = e.target.closest && e.target.closest('.mk'); if (!m || (e.relatedTarget && m.contains(e.relatedTarget))) return; KY.yurasu(m);
    [m.previousElementSibling, m.nextElementSibling].forEach(function (n, i) { if (n && n.classList.contains('mk')) setTimeout(function () { KY.yurasu(n); }, 110 + i * 40); });
  }, { passive: true });

  // 文を渡す・写す（KS にもある。ここでは、道具の結果の要素を渡すだけ）
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-utsusu]'); if (!b) return; var t = q(b.getAttribute('data-utsusu')); if (!t) return;
    var moto = b.dataset.moto || (b.dataset.moto = b.textContent), s = b.getAttribute('data-utsusu-shiki') === 'hyou' && KY.hyou ? KY.hyou(t) : t.textContent.trim().replace(/\s*\n\s*/g, '\n');
    var ato = function (m) { b.textContent = m; clearTimeout(b.__t); b.__t = setTimeout(function () { b.textContent = moto; }, 2600); };
    if (KS.utsusu) KS.utsusu(s, t).then(function () { ato('コピーしました'); }, function () { ato('文を選んだ状態にしました'); });
  });

  // 日付（暦日。端末の時計の地域に左右されない）
  KY.hi = function (y, m, d) { return Date.UTC(y, m - 1, d) / 864e5; };
  KY.ymd = function (n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  KY.wa = function (n, y) { var t = KY.ymd(n); return (y ? t.y + '年' : '') + t.m + '月' + t.d + '日'; };
  KY.kyou = function () { var s = window.__kyou || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date()), a = s.split('-').map(Number); return KY.hi(a[0], a[1], a[2]); };
  KY.jibun = function (sel, f) { var s = q(sel); if (s) f(s); };      // その道具があるページだけで動く
})();
