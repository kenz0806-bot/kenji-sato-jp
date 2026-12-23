/* トップの最初の画面。離れて立つ2つの矢印→文の継ぎ目で合う→寄って、2つの面→読む人が動くと、手元へ縮む */
(function () {
  'use strict';
  var d = document, root = d.documentElement, men = d.getElementById('men'), hero = d.getElementById('top'), F = null, hajimari = 0, px = null, py = null, idou = 0, mukae = false;
  if (!men || !hero || !window.YA) return;
  function $(s) { return d.querySelector(s); }
  function hakaru() {
    var tate = KI.sumaho(), h = d.createElement('i'), r, z; h.style.cssText = 'position:absolute;width:var(--g);height:var(--hg,0px);visibility:hidden'; hero.appendChild(h); r = h.getBoundingClientRect(); h.remove();
    var W = root.clientWidth, H = hero.offsetHeight, k = $('.kopi'), s = parseFloat(getComputedStyle(k).fontSize), kp = $('.hero .kp2').getBoundingClientRect(), si = $('#ten .shirushi').getBoundingClientRect(), g = tate ? r.height : r.width, ho = root.getAttribute('data-ten') === 'hoso' || getComputedStyle($('#ten')).position === 'fixed';
    z = { W: W, H: H, tate: tate, g: g, s: s, y0: k.offsetTop, ty: kp.top + scrollY + kp.height / 2, U: ((tate ? W : H) + g) / 11.25 };
    z.te = [si.left + si.width / 2, tate ? 17.6 : si.top + (ho ? 0 : scrollY), si.width / 24, tate]; return z;
  }
  function pc() { return matchMedia('(hover:hover) and (pointer:fine)').matches; }
  function hajime() {
    var sugu = root.hasAttribute('data-men') || !YA.ugoki();
    if (!YA.ugoki()) { root.setAttribute('data-men', ''); window.__ready = true; return; }              // 止まった2面のまま。面は、送りにまかせて流れていく
    F = YA.futari({ men: men, utsusu: [$('#ten'), $('.m-top')], hakaru: hakaru,
      kawatta: function (s) { if (s === 'men') window.__ready = true; if (s === 'shiro') { d.dispatchEvent(new CustomEvent('ks27:shiro')); } },
      tsuita: function (x, y, mausu) { if (mausu) { YA.tonari.oku(x, y); setTimeout(KI.tonari, 500); } }
    });
    F.hajimeru(sugu); root.removeAttribute('data-men'); hajimari = performance.now() - (sugu ? 2000 : 0); window.__F = F;
    window.__tick = function (dt, n) { n = n || 1; while (n--) F.tick(dt); };
    var ue = function () { return scrollY < innerHeight * .5; };
    addEventListener('mousemove', function (e) {
      var x = e.clientX, y = e.clientY; if (px === null) { px = x; py = y; F.mado(x, y); return; } idou += Math.hypot(x - px, y - py); px = x; py = y; F.mado(x, y);
      if (F.sugata() === 'men' && !KI.sumaho() && idou > 12 && performance.now() - hajimari > 2150) F.chijimeru(x, y); if (F.sugata() !== 'men') idou = 0;
      if (mukae && F.sugata() === 'shiro' && ue()) mukae = false;
    }, { passive: true });
    addEventListener('scroll', function () { if (KI.sumaho()) { if (F.sugata() === 'hajime' && scrollY > 4) F.chijimeru(); F.okuri(); return; } if (scrollY > 6 && /hajime|men/.test(F.sugata())) F.chijimeru(px === null ? undefined : px, py === null ? undefined : py); }, { passive: true });
    d.addEventListener('keydown', function (e) { if (/^(Shift|Control|Alt|Meta)$/.test(e.key) || KI.sumaho()) return; if (/hajime|men/.test(F.sugata())) F.chijimeru(px === null ? undefined : px, py === null ? undefined : py); });
    d.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') { if (/hajime|men/.test(F.sugata()) && !KI.sumaho()) F.chijimeru(e.clientX, e.clientY); } });
    // 窓の外へ出ると、2つの面に戻って待つ。帰ってくると、また縮む（最初の画面にいる間だけ）
    root.addEventListener('mouseleave', function () { if (pc() && ue() && scrollY < 40 && F.sugata() === 'shiro' && !root.hasAttribute('data-menyu') && !root.hasAttribute('data-hanare')) { idou = -40; F.hirogeru(); } });
    KI.resize = function () { F.resize(); };
  }
  KI.saki = '.ba-dai,.wa-uri,.kimeru,.hi-uri p:first-child,.ba-chuu';
  function matsu() { var t = setTimeout(go, 700), v = false; function go() { if (v) return; v = true; clearTimeout(t); hajime(); } if (d.fonts && d.fonts.load) d.fonts.load('700 100px "KS Kopi"', '佐藤健司').then(go, go); else go(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', matsu); else matsu();
})();
