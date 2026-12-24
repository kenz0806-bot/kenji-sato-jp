/* 06 お問い合わせ：欄が1つ埋まるたびに、となりの扉がひらく。3つそろうと、いっぱいまでひらいて、部屋の光が床にとどく */
(function () {
  'use strict';
  var d = document, $ = function (q, e) { return (e || d).querySelector(q); }, MA = window.MA;
  var hajime = function () {
    var f = $('#askForm'), T = MA.eTobira, o = T && T.T[0], z = $('.g-e[data-e="contact"] > svg:not([hidden])'), more = z && $('[data-y="more"]', z), ran = ['message', 'name', 'email']; if (!f) return;
    // 床にもれる光：扉のひらいた幅だけ
    if (z && more) $('.g-e[data-e="contact"]').querySelectorAll('svg').forEach(function (s) { var m = $('[data-y="more"]', s); s.kaita = function (i, v, M) { var a = v * Math.PI / 2, x = -.5 + Math.cos(a); m.setAttribute('d', M([[Math.min(.5, x), 0, 0], [.5, 0, 0], [1 + v * .7, 3.6, 0], [Math.min(.5, x) - .25 - v * .5, 3.6, 0]])); }; });
    var aku = function (v, ms) { if (o) T.iku(o, v, ms || 1100); }, kazoe = function () { var n = ran.filter(function (k) { var e = f.elements[k]; return e && e.value.trim() && (k !== 'email' || /^\S+@\S+\.\S+$/.test(e.value.trim())); }).length; f.setAttribute('data-n', n); aku(.64 + .12 * n); d.documentElement.toggleAttribute('data-kaki', ran.some(function (k) { var e = f.elements[k]; return e && e.value.trim(); })); f.toggleAttribute('data-sorotta', n === 3); };
    f.addEventListener('input', kazoe); f.addEventListener('change', kazoe); setTimeout(kazoe, 1500);
    MA.fomu(f, { kawatta: kazoe, haitta: kazoe, naotta: function () { kazoe(); }, machigai: function () { aku(.5, 500); setTimeout(kazoe, 900); }, okurichuu: function () { aku(1, 1600); }, okurenai: function () { aku(.5, 700); }, okutta: function () { aku(1, 900); d.documentElement.setAttribute('data-todoita', ''); } });
  };
  if (d.readyState !== 'loading' && window.MA && MA.fomu) hajime(); else addEventListener('DOMContentLoaded', hajime);
})();
