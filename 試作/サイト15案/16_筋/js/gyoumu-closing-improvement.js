// 元帳で直した金額が、どの書類まで入っているか。2つ選ぶと照らし、順に照らすと、1つずつそろっていく
(function () {
  var G = window.G, EN = window.EN, c = G.$('#c5'), B = G.A('.c5-b', c), S = G.A('.c5-su', c), N = G.A('.c5-na', c).map(function (e) { return e.textContent; }), r = G.$('.kt-bun', c), jun = G.$('#c5-jun'), E = B.map(function (b, i) { return [2, 4].indexOf(i) >= 0; }), hashiru = 0;
  function su(i) { return S[i].__k ? S[i].__k.t : S[i].textContent; }
  function sen(i) { return EN.shita(S[i], { oya: c, tane: 'c5' + i, toki: .32 }); }
  function terasu(hito) {
    var k = E.map(function (x, i) { return x ? i : -1; }).filter(function (i) { return i >= 0; }); B.forEach(function (b, i) { G.osu(b, E[i]); }); if (k.length < 2) return G.bun(r, 'もう1つの書類を選んでください。');
    var a = k[0], b = k[1], chigau = su(a) !== su(b); G.sen(function () { var s = sen(b), t = sen(a); return { sen: s.sen.concat(t.sen), toru: function () { s.toru(); t.toru(); } }; });
    G.bun(r, chigau ? N[a] + 'と' + N[b] + 'の金額が違います。直した仕訳が、' + N[b] + 'に入っていません。' : a && su(a) === '1,200' ? '2つの案は、一致しています。ただ、どちらも修正前の数字かもしれません。'.replace('2つの案', a > 1 ? '2つの案' : '2つの書類') : N[a] + 'と' + N[b] + 'の金額が、同じになりました。');
  }
  B.forEach(function (b, i) { b.addEventListener('click', function () { if (hashiru) return; var n = E.filter(Boolean).length; if (E[i]) E[i] = false; else { if (n > 1) E = E.map(function () { return false; }); E[i] = true; } terasu(true); }); });
  jun.hidden = false; jun.addEventListener('click', function () {
    if (hashiru) return; hashiru = 1; var i = 0; if (su(4) === '1,180') S.forEach(function (e, k) { if (k) G.kae(e, '1,200'); });
    E = E.map(function (x, k) { return !k; }); B.forEach(function (b, k) { G.osu(b, !k); }); G.bun(r, '元帳から、順に照らします。'); G.sen(function () { return sen(0); });
    (function tsugi() { i++; EN.matsu(EN.ugoki() ? .5 : 0, function () { if (i > 4) { hashiru = 0; G.osu(B[4], false); G.sen(); G.bun(r, '元帳で直した金額が、4つの書類に入りました。'); G.watasu('決算資料の様式について相談したいです。\n締めたあとに仕訳を直したとき、直した金額が、集計表、決算短信の案、計算書類の案、有価証券報告書の案の順に入ったかを、照らせるようにしたいです。'); return; } G.osu(B[i - 1], false); G.osu(B[i], true); G.sen(function () { return sen(i); }); G.kae(S[i], '1,180', tsugi); }); })();
  });
  G.moji(function () { G.A('.c5-su', c).forEach(G.soroe); EN.matsu(EN.ugoki() ? .9 : 0, function () { terasu(); }); }); G.hiki = function () { terasu(); };
})();
