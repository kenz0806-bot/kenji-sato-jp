// 閾値から右だけに、青い線がのびる。率と金額の円も、ここで入れ替える
Y.dogu('shikii', function (e, kotae) {
  var K = [['10万円', 1e5], ['30万円', 3e5], ['100万円', 1e6], ['300万円', 3e6], ['1,000万円', 1e7], ['3,000万円', 3e7], ['1億円', 1e8], ['3億円', 3e8], ['10億円', 1e9]], s = Y.q('.sk', e), r = Y.q('input', e), o = Y.q('output', e), L = Y.qa('.sk-rei li', e), sen;
  function jiku() { if (sen) sen.toru(); var w = s.clientWidth, y = Y.q('.sk-jiku', s).offsetTop; sen = EN.nagai(s, [[w, y + 1], [w * .5, y - 1.5], [0, y + .5]], { futosa: EN.m * .36, hayasa: 1500 }); sen.saki(w * (1 - basho() / 100), 1); }
  function basho() { return (Math.log10(K[r.value][1]) - 5) / 4 * 100; }
  function miru() {
    var k = K[r.value], t = basho(); s.style.setProperty('--s', t); o.textContent = k[0]; r.setAttribute('aria-valuetext', k[0]); if (sen) sen.saki(s.clientWidth * (1 - t / 100) || 1);
    var a = [], b = []; L.forEach(function (l) { var x = +l.dataset.en >= k[1]; l.classList.toggle('kaku', x); (x ? a : b).push(l.dataset.na); });
    kotae(a.length ? '閾値が' + k[0] + 'なら、理由を書いてもらうのは、' + a.join('と') + '。' : '閾値が' + k[0] + 'なら、理由を書いてもらう増減は、ない。', (b.length ? b.join('と') + 'は、詳しい説明までは求めません。' : '') + '閾値は、会社が決めます。', '連結パッケージの増減分析で、理由を書いてもらう閾値を' + k[0] + 'にすることを考えています。子会社ごとの配分も含めて相談したいです。');
  }
  r.min = 0; r.max = 8; r.addEventListener('input', miru); Y.junbi(jiku); Y.nao.push(jiku);
  // 率と金額
  var z = Y.q('#ritsu'); if (!z) return; var B = Y.qa('.z-kiri button', z), aoi;
  function hiku(okure) { if (aoi) aoi.toru(); var k = Y.q(z.dataset.mi === 'kingaku' ? '.wa-uri' : '.wa-zan', z), w = parseFloat(getComputedStyle(k.firstElementChild).width) / 2; aoi = EN.hiku(z, Y.maru(k.offsetLeft, k.offsetTop, w + Y.u() * .1), { futosa: Y.pc.matches ? EN.m * .5 : 5, toki: okure < 0 ? 0 : 1.3, okure: Math.max(0, okure), me: 1 }); }
  B.forEach(function (b) { b.addEventListener('click', function () { if (z.dataset.mi === b.dataset.mi) return; z.dataset.mi = b.dataset.mi; B.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (aoi) { aoi.toru(); aoi = null; } setTimeout(function () { hiku(0); }, EN.ugoki() ? 900 : 0); }); });
  Y.junbi(function () { hiku(1.1); }); Y.nao.push(function () { hiku(-9); });
});
