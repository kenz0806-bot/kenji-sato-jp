// 4つの「いま」。選んだ1行だけが、目指す状態に組み直される
(function () {
  var G = window.G, EN = window.EN, li = G.A('.i4-g'), T = li.map(function (l) { return [G.$('.i4-ji', l).textContent.trim(), G.$('.i4-go', l).textContent.trim()]; }), ima = -1;
  function akeru(n) {
    li.forEach(function (l, k) { var on = k === n; l.classList.toggle('ake', on); G.$('.i4-b', l).setAttribute('aria-expanded', on); if (k === ima && !on) G.kae(G.$('.i4-ji', l), T[k][0]); });
    ima = n; var l = li[n]; G.sen(function () { return EN.shita(G.$('.i4-mae b', l), { tane: 'i4' + n, okure: .15, toki: .4 }); });
    EN.matsu(EN.ugoki() ? .55 : 0, function () { if (ima === n) G.kae(G.$('.i4-ji', l), T[n][1]); });
  }
  G.moji(function () { li.forEach(function (l, k) { G.$('.i4-b', l).addEventListener('click', function () { akeru(k); }); }); EN.matsu(EN.ugoki() ? .5 : 0, function () { akeru(0); }); });
  G.hiki = function () { G.sen(function () { return EN.shita(G.$('.i4-mae b', li[ima]), { tane: 'i4', toki: 0 }); }); };
})();
