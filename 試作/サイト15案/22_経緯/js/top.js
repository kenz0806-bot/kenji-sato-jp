/* トップの最初の画面。1本が抜けていくのに、布はほどけない。
   布の糸を引く＝その1本が指についてくる。引ききると抜けて、ひと呼吸おいて、次の1本が同じ道を通って入る。
   まだ何も入っていない糸の所を横に払うと、新しい1段が入る */
(function () {
  'use strict';
  var KI = window.KI, KS = window.KS;
  function dan(r) { return { ue: KI.ue(r), iro: 'sumi', r: r }; }                                  // 上下は、このページの織り図のとおり

  function hajime() {
    var at = KI.q('.t-atama'), kami = KI.q('.t-kami'); if (!at) return; var ue = 0, shita = 0, ugoku = KS.ugoki();
    function hi(n) { return n.W < 700 ? .62 : .56; }                                                 // 1段の高さ（糸の間隔に対する比）
    function kuchi(n) { return n.W < 860 ? kami.offsetHeight + (n.H - kami.offsetHeight) * .17 : n.H * .44; }   // 布の始まる高さ。広い画面では、紙の右で始まる
    var D = [dan(0)], sumire = null;
    KI.nuno(at, { D: D, dan: function (n) { return n.ma * hi(n); }, maki: true, kami: KI.kami, soko: function (n) {
      var k = n.W + n.H / 1e4; if (n.sokoW !== k) { n.sokoW = k; while (kuchi(n) + n.zen() < n.H + n.dan) { n.D.unshift(dan(--shita)); n.kawatta = true; } n.sokoY = kuchi(n) + n.zen() - n.okuri; } return n.sokoY;
    } }).then(function (n) {
      // すみれの1本：紙の下から見えている布の、上から2段目
      var y = kami.offsetHeight + n.dan * 1.7, i = Math.max(0, n.danNo(Math.min(y, n.H - n.dan))); sumire = n.D[i]; sumire.iro = 'sashi'; n.kawatta = true; n.egaku();
      KI.topNuno = n; function tsugi() { return dan(++ue); } var made = n.tomaru(sumire, .40);
      if (ugoku) setTimeout(function () { n.nuku(sumire, { made: made, byou: 2, muki: 1 }).okiru(); }, window.__manual ? 0 : 450); else { n.hipparu(sumire, made, 1); n.egaku(); }
      sawaru(n, tsugi); window.__ready = true;
    });
  }

  function sawaru(n, tsugi) {
    var c = n.cv, m = null, v = 0, hashiru = false;
    function basho(e) { var r = c.getBoundingClientRect(), y = e.clientY - r.top; return y > n.kuchi() ? n.danNo(y) : -1; }
    function kawari(D) { setTimeout(function () { if (D.nk && D.nk.p === 1 && n.D.indexOf(D) >= 0) n.ireru(D, { byou: 1.3 }).okiru(); }, 1000); }                   // 抜けた道へ、次の1本
    function nuku(D, muki, byou) { n.nuku(D, { made: 1, muki: muki, byou: byou, owari: kawari }).okiru(); }
    n.o.koma = function (n, dt) { n.teate(dt); if (hashiru && n.ima && n.ima.te) { v = Math.max(.9, v * Math.exp(-dt * .8)); n.hiku(n.ima.te.p + v * dt); if (n.ima.te.p >= 1) { hashiru = false; n.uchikomu(KI.kagiru(v / 4, .2, 1)); } } return !!(n.ima && n.ima.te); };
    function hayasa(e) { var t = performance.now(); if (t > m.tt) { v = .6 * v + .4 * Math.max(0, (e.clientX - m.tx) * m.muki / n.W / (t - m.tt) * 1000); m.tx = e.clientX; m.tt = t; } }
    c.addEventListener('pointerdown', function (e) { var i = basho(e); if (i < 0 && n.ima && !n.ima.te) return; v = 0; m = { x: e.clientX, tx: e.clientX, tt: performance.now(), t: performance.now(), id: e.pointerId, D: i < 0 ? null : n.D[i], muki: i < 0 && n.ima ? n.ima.muki : 0 }; });
    c.addEventListener('pointermove', function (e) {
      if (!m) { if (e.pointerType === 'mouse') { var i = basho(e); n.fureru(i >= 0 && !n.D[i].nk ? i : -1); n.okiru(); c.style.cursor = i >= 0 ? 'grab' : ''; } return; } if (e.pointerId !== m.id) return; var dx = e.clientX - m.x, D = m.D, N = D && D.nk;
      if (!m.hiku && Math.abs(dx) > 7) {
        if (D) { m.muki = N && N.p > 0 && N.p < 1 ? N.muki : dx > 0 ? 1 : -1; m.p = N ? N.p : 0; m.hiku = !(N && N.p === 1); n.fureru(-1); c.style.cursor = 'grabbing'; }
        else { m.muki = m.muki || (dx > 0 ? 1 : -1); m.hiku = n.tsukamu(n.ima ? n.ima.D : tsugi(), m.muki); hashiru = false; }
        if (m.hiku && c.setPointerCapture) c.setPointerCapture(m.id);
      }
      if (!m.hiku) return; hayasa(e); if (D) n.hipparu(D, m.p + dx * m.muki / n.W, m.muki); else n.hiku(m.muki > 0 ? e.clientX / n.W : 1 - e.clientX / n.W); n.okiru();
    });
    function hanasu(e) {
      if (!m || e.pointerId !== m.id) return; var D = m.D, N = D && D.nk, osu = performance.now() - m.t, oshita = !m.hiku && e.type === 'pointerup'; c.style.cursor = '';
      if (D) { if (m.hiku) { if (N.p > .45 || v > .8) nuku(D, m.muki, KI.kagiru((1 - N.p) / Math.max(v, 1), .35, 1)); else n.nuku(D, { made: 0, byou: .7 }).okiru(); } else if (oshita) { if (N && N.p === 1) n.ireru(D).okiru(); else nuku(D, N ? N.muki : 1, 1.15); } }
      else if (m.hiku) { n.hanasu(); if (v > .7 || n.ima && n.ima.te && n.ima.te.p > .92) hashiru = true; } else if (oshita && n.matsu.length < 2) { if (n.ima && n.ima.te) { hashiru = true; v = 1.6; n.hanasu(); } else n.oru(tsugi(), { tsuyosa: KI.kagiru(osu / 600, .12, 1), hayasa: 1.5 }); }
      n.okiru(); m = null;
    }
    c.addEventListener('pointerup', hanasu); c.addEventListener('pointercancel', hanasu); c.addEventListener('pointerleave', function () { if (!m) { n.fureru(-1); n.okiru(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
