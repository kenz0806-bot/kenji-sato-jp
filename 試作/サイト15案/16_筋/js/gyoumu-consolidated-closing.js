// 内訳がそろう日と、照合する日のあいだに、提出日を置く
(function () {
  var G = window.G, EN = window.EN, b = G.$('#r3'), N = G.A('.r3-n', b), I = G.A('.r3-me i', b), r = G.$('.kao .kt-bun'), f = G.$('#r3-f'), V = [13, 13, 15];
  function sen() { var o = b.getBoundingClientRect(), a = I[V[1] - 1].getBoundingClientRect(), z = I[V[2] - 1].getBoundingClientRect(); return V[2] > V[1] ? EN.hiku(b, [[a.left - o.left, a.top - o.top - EN.m * .5], [z.left - o.left, z.top - o.top - EN.m * .48]], { futosa: EN.m * .32, toki: .5, hitofude: 1, tane: 'r3' }) : null; }
  function miru(hajime) {
    N.forEach(function (e, i) { G.kae(e, '' + V[i]); }); I.forEach(function (e, i) { e.classList.toggle('on', V.indexOf(i + 1) >= 0); }); G.sen(sen); if (hajime === 1) return; var a = V[0], t = V[1], s = V[2], u = '';
    if (a > s) u = '内訳が照合の日に間に合いません。合計額で足りるか、取引先ごとの内訳も要るかを、先に決めます。';
    else if (t < a) u = '提出日が、内訳がそろう日より' + (a - t) + '日早くなっています。';
    else if (t > s) u = '提出日が、照合する日を' + (t - s) + '日過ぎています。';
    else u = '提出日は、' + (a === s ? a + '日だけです。' : a + '日から' + s + '日のあいだで決められます。') + (t < s ? '照合まで' + (s - t) + '日あります。' : '');
    G.bun(r, u); f.textContent = '子会社への依頼文　4月' + t + '日までに、連結パッケージをご提出ください。';
    G.watasu('連結パッケージの提出日について相談したいです。\n4月の例で考えると、内訳がそろう日が' + a + '日、提出日が' + t + '日、照合する日が' + s + '日です。\n' + (a > s ? '内訳が照合の日に間に合わないため、何を先に集めるかを決めたいです。' : '子会社へ伝える提出日と、集める内訳を決めたいです。'));
  }
  G.A('.r3-b', b).forEach(function (x, k) { x.hidden = false; x.addEventListener('click', function () { var i = k >> 1, v = V[i] + +x.dataset.d; if (v < 1 || v > 30) return; V[i] = v; miru(); }); });
  G.moji(function () { N.forEach(G.soroe); miru(1); }); G.hiki = function () { G.sen(sen); };
})();
