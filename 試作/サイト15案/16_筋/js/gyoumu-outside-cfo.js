// 会議の資料。何かを決められる項目だけが、大きな活字で残る
(function () {
  var G = window.G, EN = window.EN, o = G.$('#o9'), B = G.A('.o9-b', o), Q = G.A('.o9-t'), na = G.$('#o9-na'), r = G.$('.kao .kt-bun'), I = 0;
  function sen() { return EN.shita(B[I], { oya: o, tane: 'o9' + I, toki: .4, aki: .02 }); }
  function erabu(i) { I = i; B.forEach(function (b, k) { G.osu(b, k === i); }); G.bun(na, B[i].textContent); Q.forEach(function (q, k) { G.osu(q, B[i].dataset.a[k] === '1'); }); G.sen(sen); }
  function narabe(f) {                                    // 大きさが替わると、となりの字も順に押されて動く
    var m = B.map(function (b) { return b.getBoundingClientRect(); }); f(); if (!EN.ugoki()) return;
    B.forEach(function (b, k) { var n = b.getBoundingClientRect(), s = m[k].height / n.height; if (Math.abs(n.left - m[k].left) + Math.abs(n.top - m[k].top) + Math.abs(s - 1) < .5 && s === 1) return; b.animate([{ transformOrigin: '0 0', transform: 'translate(' + (m[k].left - n.left) + 'px,' + (m[k].top - n.top) + 'px) scale(' + m[k].width / n.width + ')' }, { transformOrigin: '0 0', transform: 'none' }], { duration: 700, delay: Math.abs(k - I) * 28, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
  }
  function kazoe() { return B.filter(function (b) { return /1/.test(b.dataset.a); }).map(function (b) { return b.textContent; }); }
  B.forEach(function (b, i) { b.addEventListener('click', function () { erabu(i); }); });
  Q.forEach(function (q, k) { q.addEventListener('click', function () {
    var b = B[I], a = b.dataset.a.split(''); a[k] = a[k] === '1' ? '0' : '1'; G.osu(q, a[k] === '1'); G.sen(); narabe(function () { b.dataset.a = a.join(''); b.toggleAttribute('data-nokoru', /1/.test(b.dataset.a)); }); EN.matsu(EN.ugoki() ? .75 : 0, function () { G.sen(sen); });
    var n = kazoe(); G.bun(r, n.length ? 'いま残っているのは、9つのうち' + n.length + 'つです。' : '決められる数字が、まだありません。何を決める会議かから、考えます。');
    G.watasu('会議の資料について相談したいです。\n見た人が何かを決められる数字として、' + (n.length ? n.join('、') + 'を残したいと考えています。' : '何を残すかを考えています。') + '\n何を見て、どこまで動いたら手を打つかを、決めたいです。');
  }); });
  G.moji(function () { EN.matsu(EN.ugoki() ? .6 : 0, function () { G.sen(sen); }); }); G.hiki = function () { G.sen(sen); };
})();
