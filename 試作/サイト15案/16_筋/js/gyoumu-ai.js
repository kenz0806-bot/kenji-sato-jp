// 入力しない欄は、1字ずつ〓に置き換わる
(function () {
  var G = window.G, g = G.$('#g1'), B = G.A('.g1-b', g), r = G.$('.kao .kt-bun');
  B.forEach(function (b) { G.A('.g1-v i', b).forEach(function (i, k) { i.style.setProperty('--k', k); }); b.addEventListener('click', function () {
    G.osu(b, b.getAttribute('aria-pressed') !== 'true'); var a = [], n = []; B.forEach(function (x) { (x.getAttribute('aria-pressed') === 'true' ? a : n).push(G.$('.g1-na', x).textContent); });
    G.bun(r, !a.length ? 'どの欄も、伏せたままです。' : !n.length ? '5つの欄を、すべて入力する形です。入力してよいかを、先に確かめます。' : a.length + 'つの欄を入力し、' + n.length + 'つの欄は伏せたままにする。');
    G.watasu('生成AIに任せる作業について相談したいです。\n' + (a.length ? '入力してよい欄として、' + a.join('、') + 'を考えています。\n' : '') + (n.length ? '入力しない欄は、' + n.join('、') + 'です。' : '入力しない欄を、どう決めるかを相談したいです。'));
  }); });
})();
