// 決算月を選ぶと、適用の日付が1字ずつ組み直り、きょうからの日数が出る
(function () {
  var G = window.G, EN = window.EN, l = G.$('#l1'), h = G.$('.l1-hi .ippai', l), r = G.$('.kt-bun', l), B = G.A('.l1-b', l), y = G.kyou(), M = 3;
  function sen() { return EN.shita(B[M - 1], { oya: G.$('.l1-t', l), futosa: EN.m * .3, toki: .3, aki: -.16, tane: 'l1' }); }
  function miru(hajime) {
    var q = M % 12 + 1, a = [q < 4 ? 2028 : 2027, q, 1], e = M === 12 ? a[0] : a[0] + 1, n = G.nichi(y, a), t = a[0] + '年' + q + '月1日', z = M + '月決算の会社では、' + e + '年' + M + '月期の期首。' + (n > 0 ? 'きょうから' + n + '日です。' : 'もう始まっています。');
    B.forEach(function (b, i) { G.osu(b, i === M - 1); }); if (hajime === 1) r.textContent = z; else { G.kae(h, t); G.bun(r, z); } G.sen(sen);
    G.watasu('リース会計基準の適用準備について相談したいです。\n' + M + '月決算で、' + t + 'に始まる' + e + '年' + M + '月期の期首から、適用する予定です。\n' + (n > 0 ? '期首までの日程と、先に確かめることを相談したいです。' : '期が始まっているため、いま確かめることを相談したいです。'));
  }
  B.forEach(function (b, i) { b.addEventListener('click', function () { M = i + 1; miru(); }); }); G.moji(function () { miru(1); }); G.hiki = function () { G.sen(sen); };
})();
