/* 案20 島：トップ。最初の画面の島と、送ると1つにつながる場面。残りの場面は、この下に足す */
(function () {
  'use strict';
  var d = document, root = d.documentElement, S = window.Shima, K = window.SHIMA20, KS = window.KS;
  var ue = d.querySelector('.t-ue'), men = d.querySelector('.t-men'), host = d.querySelector('.t-shima'), li = [].slice.call(d.querySelectorAll('.t-mine li'));
  var SP = matchMedia('(max-width:760px)'), S1 = null, HAJIME = 14.6, OWARI = 2.6;                // はじめ＝「高」の4つだけが出る水位。終わり＝8つ全部が、1つの島になる水位
  if (!host || !S || !K) return;

  // 島の土台。峰の並びから、その内がわに低い台地を敷く
  function naosu(z) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; z.oka.forEach(function (o) { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x + o.w); y0 = Math.min(y0, o.y); y1 = Math.max(y1, o.y + o.h); });
    z.dodai = SP.matches ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: (x1 - x0) * .42, b: (y1 - y0) * .52, t: 7, s: 11 } : { x: (x0 + x1) / 2 + 14, y: (y0 + y1) / 2, a: (x1 - x0) * .45, b: (y1 - y0) * .56, t: 7.2, s: 16 };
    z.fuchi = z.fuchi.filter(function (f) { return f.y > 100; }); z.fuchi.push({ x: -90, y: -90, w: z.w + 180, h: SP.matches ? 122 : 146, d: -1, s: SP.matches ? 9 : 13 });
    return z;
  }
  // 水が、その峰の高さより下がったら、名が出る
  function namae(me) { var w = me.ima(); li.forEach(function (e, i) { var o = me.oka[i]; if (o) e.classList.toggle('deta', o.t > w - .35); }); }
  function susumi() { return Math.max(0, Math.min(1, scrollY / Math.max(1, ue.offsetHeight - men.offsetHeight))); }
  function okuru() { if (S1 && (scrollY > 2 || S1.hiita)) { S1.hiita = true; S1.hiku(Math.min(1, susumi() * 1.12)); } }
  function hajime() {
    if (S1) return; var o = { tane: 'index-5', w: HAJIME, soko: OWARI, ms: 2050, naosu: naosu, ugoita: namae, hakatta: function (me) { if (S1) namae(me); } };
    if (scrollY < 40 && KS.ugoki()) o.w0 = 20.9;
    S1 = K.S1 = S.oku(host, o); root.classList.add('mizu'); if (host.classList.contains('nashi')) host.insertAdjacentHTML('afterbegin', S.e(S1.chikei, HAJIME));
    namae(S1); okuru(); addEventListener('scroll', okuru, { passive: true });
  }
  if (window.__ready) hajime(); else d.addEventListener('shima:dekita', hajime);
})();
