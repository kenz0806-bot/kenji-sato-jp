// 物差しの日から、その日の記事まで。細い線は組版の線、触れた1本だけ青
(function () {
  var S = Y.q('.y-toshi'), D = Y.qa('.y-toshi-dl > div'), M = Y.qa('.y-toshi-me .hi'), svg, aoi, ima = 0;
  function ten(i) { var o = S.getBoundingClientRect(), a = M[i].getBoundingClientRect(), b = Y.q('dt', D[i]).getBoundingClientRect(), m = EN.m; return [[a.right - o.left, a.top - o.top + 1.5], [b.left - o.left - m * .6, b.top - o.top + m * 1.25]]; }
  function kaku() { if (svg) svg.remove(); if (!Y.pc.matches) return; svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = D.map(function (_, i) { var p = ten(i), h = EN.m * .5; return '<path d="M' + p[0].join(' ') + ' h' + h + ' L' + (p[1][0] - h) + ' ' + p[1][1] + ' h' + h + '"/>'; }).join(''); S.appendChild(svg); }
  function sasu(i, sugu) { if (aoi) aoi.toru(); aoi = null; if (!Y.pc.matches) return; var p = ten(i), h = EN.m * .5; aoi = EN.hiku(S, [p[0], [p[0][0] + h, p[0][1]], [p[1][0] - h, p[1][1]], p[1]], { futosa: EN.m * .24, toki: sugu ? 0 : .55, me: 1 }); ima = i; }
  D.forEach(function (d, i) { ['mouseenter', 'focusin'].forEach(function (v) { d.addEventListener(v, function () { if (ima !== i) sasu(i); }); }); });
  Y.junbi(function () { kaku(); EN.matsu(EN.ugoki() ? 1.1 : 0, function () { sasu(0); }); }); Y.nao.push(function () { kaku(); sasu(ima, 1); });
})();
