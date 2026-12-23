// 申請する期から、4つの期の始まりをさかのぼる。きょうの位置まで、線が戻る
(function () {
  var G = window.G, EN = window.EN, p = G.$('#p4'), D = G.A('.p4-hi', p), me = G.$('.p4-me', p), k = G.$('.p4-kyou', p), r = G.$('.kao .kt-bun'), T = G.$('#p4-t'), Y = G.$('#p4-y'), y = G.kyou(), N = ['N-3', 'N-2', 'N-1', 'N'];
  function hi(a) { return a[0] + '年' + a[1] + '月1日'; }
  function kisho(m, e, b) { var q = m % 12 + 1; return [e - b - (q === 1 ? 0 : 1), q, 1]; }              // 決算月 m、N期の終わる年 e、何期前か b
  function nen() { var m = +T.value, e = y[0] + (y[1] > m ? 1 : 0), v = Y.value; Y.innerHTML = ''; for (var i = 1; i < 6; i++) { var o = document.createElement('option'); o.value = e + i; o.textContent = e + i + '年' + m + '月期'; Y.appendChild(o); } Y.value = v && +v > e && +v < e + 6 ? v : e + 3; }
  function sen(x) { var w = me.clientWidth; return EN.hiku(me, [[w, 0], [w * x + 1, 1]], { futosa: Math.max(4, EN.m * .3), toki: 1, hitofude: 1, tane: 'p4' }); }
  function miru(hajime) {
    var m = +T.value, e = +Y.value, K = [3, 2, 1, 0].map(function (b) { return kisho(m, e, b); }), n = -1; K.forEach(function (a, i) { G.kae(D[i], hi(a)); if (G.nichi(a, y) >= 0) n = i; });
    var x = Math.min(1, Math.max(0, ((y[0] - K[0][0]) * 12 + y[1] - K[0][1] + (y[2] - 1) / 31) / 48)); me.style.setProperty('--x', (x * 100).toFixed(2)); G.sen(function () { return sen(x); });
    var s = n < 3 ? K[n + 1] : null, b = s && G.nichi(y, s), z = (n < 0 ? '' : 'いまは' + N[n] + '期。') + (s ? N[n + 1] + '期の始まりまで、きょうから' + b + '日です。' : '申請する期が、始まっています。'); if (hajime !== 1) G.bun(r, z); else r.textContent = z;
    G.watasu('上場準備について相談したいです。\n' + e + '年' + m + '月期を申請する期の目安にしています（' + m + '月決算）。\n' + z.replace(/きょうから/, '') + '\n途中の期からの支援を相談したいです。');
  }
  nen(); G.$('.p4-e').hidden = false; T.addEventListener('change', function () { nen(); miru(); }); Y.addEventListener('change', miru); G.moji(function () { miru(1); }); G.hiki = function () { miru(1); };
})();
