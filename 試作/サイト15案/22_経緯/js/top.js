/* トップの最初の画面。横に払うと、その速さで糸が通り、打ち込まれて1段が残る */
(function () {
  'use strict';
  var KI = window.KI, KS = window.KS;
  // 織りの模様：12本×28段。1段ずつ、下から
  function hashira(k) { return k === 1 || k === 2 || k === 5 || k === 6 || k === 9 || k === 10; }
  function omote(r, k) { r = ((r % 28) + 28) % 28; if (r < 1) return false; if (r < 5 || r > 9 && r < 13 || r > 17 && r < 21) return k > 0 && k < 11; if (r < 21) return hashira(k); return r < 26 && (k === 5 || k === 6); }
  function dan(r) { var u = []; for (var k = 0; k < 12; k++) u.push(omote(r, k) ? +((k + r) % 4 === 2) : +((k + r) % 4 !== 0)); return { ue: u, iro: 'sumi', r: r }; }

  function hajime() {
    var at = KI.q('.t-atama'), kami = KI.q('.t-kami'); if (!at) return; var r = 3, ugoku = KS.ugoki();
    function kuchi(n) { return kami.offsetHeight + (n.H - kami.offsetHeight) * .26; }                 // 織り口の高さ：紙の下の、4分の1の所
    function takasa(n) { return n.ma * (n.W < 700 ? .52 : .42); }
    var h = at.offsetHeight, ma = KI.haba() / 12, kazu = Math.ceil((h - kami.offsetHeight) * .74 / (ma * (KI.haba() < 700 ? .52 : .42))) + 1, D = []; for (var i = r - kazu + 1; i <= r; i++) D.push(dan(i));
    KI.nuno(at, { D: D, dan: takasa, maki: true, kami: KI.kami, soko: function (n) { if (n.sokoW !== n.W + n.H / 1e4) { n.sokoW = n.W + n.H / 1e4; n.sokoY = kuchi(n) + n.zen() - n.okuri; } return n.sokoY; } }).then(function (n) {
      KI.topNuno = n; function tsugi(i) { var x = dan(++r); if (i === 'sashi') x.iro = 'sashi'; return x; }
      if (ugoku) setTimeout(function () { n.oru(tsugi(), { tsuyosa: .55, hayasa: 1.22, muki: 1 }).oru(tsugi(), { tsuyosa: .65, hayasa: 1.22, muki: -1 }).oru(tsugi('sashi'), { tsuyosa: .9, hayasa: 1.12, muki: 1 }).okiru(); }, window.__manual ? 0 : 320);
      else { n.D.push(n.takaku(tsugi()), n.takaku(tsugi()), n.takaku(tsugi('sashi'))); n.sokoW = 0; n.kawatta = true; n.egaku(); }
      sawaru(n, tsugi); window.__ready = true;
    });
  }
  // 触る：横に払う＝糸が指についてくる。途中で離すと、たるんで待つ。押すだけなら1段（長く押すほど、固く詰まる）
  function sawaru(n, tsugi) {
    var c = n.cv, m = null, v = 0, hashiru = false;
    function p(e) { var x = e.clientX / n.W; return m.muki > 0 ? x : 1 - x; }
    n.o.koma = function (n, dt) { n.teate(dt); if (hashiru && n.ima && n.ima.te) { v = Math.max(.9, v * Math.exp(-dt * .8)); n.hiku(n.ima.te.p + v * dt); if (n.ima.te.p >= 1) { hashiru = false; n.uchikomu(KI.kagiru(v / 4, .2, 1)); } } return !!(n.ima && n.ima.te); };
    c.addEventListener('pointerdown', function (e) { if (n.ima && !n.ima.te) return; m = { x: e.clientX, t: performance.now(), muki: 0, id: e.pointerId, tx: e.clientX, tt: performance.now() }; if (n.ima && n.ima.te) m.muki = n.ima.muki; });
    c.addEventListener('pointermove', function (e) { if (!m || e.pointerId !== m.id) return; var dx = e.clientX - m.x; if (!m.hiku && Math.abs(dx) > 8) { m.muki = m.muki || (dx > 0 ? 1 : -1); m.hiku = n.tsukamu(n.ima ? n.ima.D : tsugi(), m.muki); hashiru = false; if (m.hiku && c.setPointerCapture) c.setPointerCapture(m.id); n.okiru(); } if (m.hiku) { n.hiku(p(e)); var t = performance.now(); if (t > m.tt) { v = .6 * v + .4 * Math.max(0, (e.clientX - m.tx) * m.muki / n.W / (t - m.tt) * 1000); m.tx = e.clientX; m.tt = t; } n.okiru(); } });
    function hanasu(e) { if (!m || e.pointerId !== m.id) return; var osu = performance.now() - m.t; if (m.hiku) { n.hanasu(); if (v > .7 || n.ima && n.ima.te && n.ima.te.p > .92) hashiru = true; } else if (e.type === 'pointerup' && n.matsu.length < 2) { if (n.ima && n.ima.te) { hashiru = true; v = 1.6; n.hanasu(); } else n.oru(tsugi(), { tsuyosa: KI.kagiru(osu / 600, .12, 1), hayasa: 1.5 }); } n.okiru(); m = null; }
    c.addEventListener('pointerup', hanasu); c.addEventListener('pointercancel', hanasu);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
