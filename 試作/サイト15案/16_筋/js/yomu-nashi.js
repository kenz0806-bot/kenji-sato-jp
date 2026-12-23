// 題の終わりから、行き先へ線を引く。別の行き先に触れると、そちらへ引き直す（前の線は、薄く残る）
(function () {
  var O = Y.q('.y-to'), h = Y.q('h1', O), L = Y.qa('.y-saki3 li a'), sen = null, mae = [], ima = -1, m = Y.pc.matches;
  function ten(i) { var o = O.getBoundingClientRect(), g = EN.gyo(h), k = h.getBoundingClientRect(), a = L[i].getBoundingClientRect(), z = g[g.length - 1], u = EN.m, x0 = (z.x1 > o.width ? k.right - o.left : z.x1) + u * .3, y0 = k.bottom - o.top - u * (Y.pc.matches ? 1.6 : 1), x1 = a.left - o.left + Math.min(a.width * .3, u * 3), y1 = a.top - o.top - u * .5; return [[x0, y0], [x0 + (x1 - x0) * .18 + u * 2.4, y0 + (y1 - y0) * .06 + u * .6], [x1 + (x0 - x1) * .1 + u * (Y.pc.matches ? 1.6 : .8), y0 + (y1 - y0) * .62], [x1, y1]]; }
  function sasu(i, toki) { if (i === ima) return; if (sen) { sen.usuku(); mae.push(sen); if (mae.length > 4) mae.shift().toru(); } ima = i; sen = EN.hiku(O, Y.nameraka(ten(i)), { futosa: EN.m * (Y.pc.matches ? .3 : .2), toki: toki, me: 1 }); }
  L.forEach(function (a, i) { a.setAttribute('data-nashi', ''); ['mouseenter', 'focus'].forEach(function (v) { a.addEventListener(v, function () { sasu(i, .7); }); }); });
  Y.junbi(function () { EN.matsu(EN.ugoki() ? .5 : 0, function () { sasu(0, 1.3); }); }); Y.nao.push(function () { var i = ima; mae.concat(sen || []).forEach(function (s) { s.toru(); }); mae = []; sen = null; ima = -1; if (i >= 0) sasu(i, 0); });
})();
