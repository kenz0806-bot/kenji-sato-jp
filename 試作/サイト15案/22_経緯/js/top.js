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
    var D = [dan(0)], sumire = null, hai = null;
    KI.nuno(at, { D: D, dan: function (n) { return n.ma * hi(n); }, maki: true, kami: KI.kami, soko: function (n) {
      var k = n.W + n.H / 1e4; if (n.sokoW !== k) { n.sokoW = k; while (kuchi(n) + n.zen() < n.H + n.dan) { n.D.unshift(dan(--shita)); n.kawatta = true; } n.sokoY = kuchi(n) + n.zen() - n.okuri; } return n.sokoY;
    } }).then(function (n) {
      // すみれの1本は、紙の下から見えている布の、上から2段目。はじめに抜けるのは、その上の濃い灰の1本で、次の1本が同じ道を通って入る。広い画面では、最初の画面の中に入る段を選ぶ
      var y = Math.max(n.kuchi(), kami.offsetHeight) + n.dan * (n.W < 700 ? 2.5 : 1.7), i; if (n.W >= 860) y = Math.min(y, innerHeight - n.dan * .8); i = Math.max(0, n.danNo(Math.min(y, n.H - n.dan))); sumire = n.D[i]; sumire.iro = 'sashi'; hai = n.D[i + 1] || n.D[i - 1]; n.kawatta = true; n.egaku();
      KI.topNuno = n; function tsugi() { return dan(++ue); } 
      if (ugoku) setTimeout(function () { n.nukikiru(hai, 1, 2); }, window.__manual ? 0 : 450); else { n.hipparu(hai, n.tomaru(hai, .40), 1); n.egaku(); }
      KI.hikeru(n, function (D) { var N = D.nk; if (N && N.p === 1) n.ireru(D).okiru(); else n.nukikiru(D, N ? N.muki : 1, 1.15); }); harau(n, tsugi); window.__ready = true;
    });
  }

  // 張っただけの糸の所：横に払うと、新しい1段が入る。押すだけでも入る
  function harau(n, tsugi) {
    var c = n.cv, m = null, v = 0, hashiru = false;
    n.o.koma = function (n, dt) { n.teate(dt); if (hashiru && n.ima && n.ima.te) { v = Math.max(.9, v * Math.exp(-dt * .8)); n.hiku(n.ima.te.p + v * dt); if (n.ima.te.p >= 1) { hashiru = false; n.uchikomu(KI.kagiru(v / 4, .2, 1)); } } return !!(n.ima && n.ima.te); };
    c.addEventListener('pointerdown', function (e) { if (e.button || e.clientY - c.getBoundingClientRect().top > n.kuchi() || n.ima && !n.ima.te) return; v = 0; m = { x: e.clientX, tx: e.clientX, tt: performance.now(), t: performance.now(), id: e.pointerId, muki: n.ima ? n.ima.muki : 0 }; });
    c.addEventListener('pointermove', function (e) {
      if (!m || e.pointerId !== m.id) return; var dx = e.clientX - m.x, t = performance.now();
      if (!m.hiku) { if (Math.abs(dx) < 8) return; m.muki = m.muki || (dx > 0 ? 1 : -1); m.hiku = n.tsukamu(n.ima ? n.ima.D : tsugi(), m.muki); hashiru = false; if (!m.hiku) return; if (c.setPointerCapture) c.setPointerCapture(m.id); }
      if (t > m.tt) { v = .6 * v + .4 * Math.max(0, (e.clientX - m.tx) * m.muki / n.W / (t - m.tt) * 1000); m.tx = e.clientX; m.tt = t; }
      n.hiku(m.muki > 0 ? e.clientX / n.W : 1 - e.clientX / n.W); n.okiru();
    });
    function hanasu(e) {
      if (!m || e.pointerId !== m.id) return; var osu = performance.now() - m.t;
      if (m.hiku) { n.hanasu(); if (v > .7 || n.ima && n.ima.te && n.ima.te.p > .92) hashiru = true; }
      else if (e.type === 'pointerup' && n.matsu.length < 2) { if (n.ima && n.ima.te) { hashiru = true; v = 1.6; n.hanasu(); } else n.oru(tsugi(), { tsuyosa: KI.kagiru(osu / 600, .12, 1), hayasa: 1.5 }); }
      n.okiru(); m = null;
    }
    c.addEventListener('pointerup', hanasu); c.addEventListener('pointercancel', hanasu);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
