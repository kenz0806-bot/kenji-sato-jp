/* 島：トップ。最初の画面の島と、送ると1つにつながる場面。残りの場面は、この下に足す */
(function () {
  'use strict';
  var d = document, root = d.documentElement, S = window.Shima, K = window.SHIMA20, KS = window.KS;
  var ue = d.querySelector('.t-ue'), men = d.querySelector('.t-men'), host = d.querySelector('.t-shima'), li = [].slice.call(d.querySelectorAll('.t-mine li')), kaku = d.querySelector('.t-kaku');
  var SP = matchMedia('(max-width:760px)'), HIKUI = matchMedia('(max-width:760px) and (max-height:700px)'), S1 = null, HAJIME = 14.6, OWARI = 2.6, SHIZUMI = 10, shizu = [0, 0, 0, 0];   // はじめ＝「高」の4つだけが出る水位。終わり＝8つ全部が、1つの島になる水位。shizu＝4つの峰が、いま沈んでいる深さ
  if (!host || !S || !K) return;

  // 島の土台。峰の並びから、その内がわに低い台地を敷く
  function naosu(z) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; z.oka.forEach(function (o) { x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x + o.w); y0 = Math.min(y0, o.y); y1 = Math.max(y1, o.y + o.h); });
    z.dodai = SP.matches ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: (x1 - x0) * .42, b: (y1 - y0) * .52, t: 7, s: 11 } : { x: (x0 + x1) / 2 + 14, y: (y0 + y1) / 2, a: (x1 - x0) * .45, b: (y1 - y0) * .56, t: 7.2, s: 16 };
    z.fuchi = z.fuchi.filter(function (f) { if (!SP.matches) { f.k = 1.02; f.s = 10; } return f.y + f.h > 100; }); z.fuchi.push({ x: -90, y: -90, w: z.w + 180, h: HIKUI.matches ? 108 : SP.matches ? 122 : 146, d: -1, s: HIKUI.matches ? 4.5 : SP.matches ? 9 : 13 });
    z.oka.forEach(function (o) { o.taira = o.t < 14; o.yutori = !o.taira; if (SP.matches && !o.taira) o.s = HIKUI.matches ? 3.4 : 6; if (HIKUI.matches) o.fuchi = 3; });
    if (kaku) z.oka.push(SP.matches ? { x: kaku.offsetLeft, y: kaku.offsetTop, w: parseFloat(getComputedStyle(kaku).fontSize) * kaku.firstElementChild.textContent.length, h: 18, t: 3, k: 1.05, fuchi: 3, taira: true } : { x: kaku.offsetLeft, y: kaku.offsetTop, w: kaku.offsetWidth, h: kaku.offsetHeight, t: 16, k: 1.08, fuchi: 5, taira: true });
    return z;
  }
  // 名の色。水の上（deta）と浅瀬（asai）では紺、深い水の上にある間だけ白
  function iro(e, f) { e.classList.toggle('deta', f < .35); e.classList.toggle('asai', f >= .35 && f < 8); }
  function namae(me) { var w = me.ima(); li.forEach(function (e, i) { var o = me.oka[i]; if (o) iro(e, w + (shizu[i] || 0) - Math.max(o.t, me.takasa(o.x + o.w / 2, o.y + o.h / 2))); }); if (kaku) iro(kaku, w - me.takasa(kaku.offsetLeft + 60, kaku.offsetTop + 10)); }
  // はじめの3秒。水の高さは変えずに、4つの峰だけが、水の下から順に持ち上がる
  function mochiagaru() {
    var t = 0, t0 = 0; function oku() { shizu = shizu.map(function (_, i) { var u = Math.max(0, Math.min(1, (t - .15 - i * .2) / 2.2)), o = S1.oka[i], s = SHIZUMI * Math.pow(1 - u, 2.2); if (o) S1.fureru('mine' + i, o.x + o.w / 2, o.y + o.h / 2, -s, o.w / 2 + (SP.matches ? 34 : 68), true); return s; }); namae(S1); }
    oku(); S1.egaku(); S.kakari(function (dt) { if (t > 3.1) return false; t0 = t0 || performance.now(); t = !KS.ugoki() ? 3.2 : window.__manual ? t + dt : (performance.now() - t0) / 1000; oku(); return true; }); S.okosu();   // 実時間で進める。重い端末でも、3秒で上がりきる
  }
  function susumi() { return Math.max(0, Math.min(1, scrollY / Math.max(1, ue.offsetHeight - men.offsetHeight))); }
  function okuru() { if (S1 && (scrollY > 2 || S1.hiita)) { S1.hiita = true; S1.hiku(Math.min(1, susumi() * 1.12)); } }
  function hajime() {
    if (S1) return; var o = { tane: 'index-5', w: HAJIME, soko: OWARI, ms: 2050, naosu: naosu, ugoita: namae, hakatta: function (me) { if (S1) namae(me); } };
    S1 = K.S1 = S.oku(host, o); root.classList.add('mizu'); if (host.classList.contains('nashi')) host.insertAdjacentHTML('afterbegin', S.e(S1.chikei, HAJIME));
    if (scrollY < 40 && KS.ugoki()) mochiagaru(); namae(S1); okuru(); addEventListener('scroll', okuru, { passive: true });
  }
  if (window.__ready) hajime(); else d.addEventListener('shima:dekita', hajime);
})();
