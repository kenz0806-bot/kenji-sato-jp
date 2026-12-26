// 6段階。資料がある段階を押していくと、最初に欠けた段階の問いが残る
(function () {
  var G = window.G, EN = window.EN, j = G.$('#j6'), li = G.A('li', j), B = G.A('.j6-b', j), t = G.$('.kt-toi span'), m = G.$('#j6-m'), n = G.$('#j6-n'), Q = -1;
  function na(i) { return G.$('.j6-dai', li[i]).textContent; }
  function tate(q) { var o = j.getBoundingClientRect(), b = G.$('.j6-dai', li[q]), r = document.createRange(); r.selectNodeContents(b); var p = r.getBoundingClientRect(), x = p.right - o.left + EN.m * .28; return EN.hiku(j, [[x, p.top - o.top + 2], [x - 1.5, p.bottom - o.top + EN.m * .3]], { futosa: EN.m * .36, toki: .55, tane: 'j6' + q }); }
  function miru(q, sugu) {
    li.forEach(function (l, i) { l.classList.toggle('tsugi', i === q); }); Q = q; G.sen(q < 0 ? null : function () { return tate(q); }); var x = q < 0 ? li[5] : li[q];
    if (sugu) return; G.bun(t, q < 0 ? '6つとも、資料があります。翌期へつなぐ形になっているか。' : x.dataset.q); G.bun(m, x.dataset.m); G.bun(n, x.dataset.k);
    var a = li.map(function (l, i) { return B[i].getAttribute('aria-pressed') === 'true' ? '「' + na(i) + '」' : ''; }).join('');
    G.watasu('内部統制報告制度（J-SOX）への対応について相談したいです。\n' + (a ? 'いまは、' + a + 'の資料があります。\n' : 'まだ、どの段階の資料もありません。\n') + (q < 0 ? '翌期へつなぐ形になっているかを、確かめたいです。' : '次は「' + na(q) + '」から進めたいと考えています。'));
  }
  function tsugi() { for (var i = 0; i < 6; i++) if (B[i].getAttribute('aria-pressed') !== 'true') return i; return -1; }
  B.forEach(function (b, i) { b.addEventListener('click', function () { G.osu(b, b.getAttribute('aria-pressed') !== 'true'); miru(tsugi()); }); });
  G.moji(function () { EN.matsu(EN.ugoki() ? .7 : 0, function () { miru(2, true); }); }); G.hiki = function () { miru(Q, true); };
})();
