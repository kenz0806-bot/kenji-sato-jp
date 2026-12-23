// 書き出しの手がかり。書いた文に、時期・業務・困りごとが入ると、問いが薄くなる
(function () {
  var G = window.G, KS = window.KS, k = G.$('#kb'), f = G.$('#askForm'), m = G.$('#f-message'), B = G.A('button', k), R = [/[0-9０-９一二三四五六七八九十]\s*[月年日期]|来期|今期|翌期|期末|四半期|来月|今月|年度|まで|ごろ|頃/, /決算|開示|連結|内部統制|J-?SOX|IPO|上場|監査|リース|不正|調査|CFO|資金|経理|会計|税|AI|規程|就任/i];
  if (!k || !f || !KS.fomu) return; k.hidden = false;
  B.forEach(function (b) { b.addEventListener('click', function () { m.focus(); m.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); });
  KS.fomu(f, { kawatta: function (s) { var t = s.atai.message; B.forEach(function (b, i) { b.classList.toggle('kotaeta', i < 2 ? R[i].test(t) : t.trim().length > 40); }); }, haitta: function () { if (window.EN.ugoki()) m.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 700, easing: 'steps(12)' }); } });
})();
