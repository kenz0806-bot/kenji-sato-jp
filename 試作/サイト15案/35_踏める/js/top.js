/* トップの最初の画面：来て、止まる。押しているあいだ走り、離すと止まる */
(function () {
  'use strict';
  var W = window, D = document, KS = W.KS || {}, M = W.MICHI, R = D.querySelector('.r'); if (!R || !M) return;
  var naka = R.querySelector('.r-naka'), cv = R.querySelector('canvas'), michi = R.querySelector('.r-e'), u = null;
  var ugoki = function () { return !KS.ugoki || KS.ugoki(); };
  var G = M.G, KYORI = +R.getAttribute('data-moji') / 100, V0 = M.hayasa(KYORI) / 3.6, T1 = .36, T = T1 + V0 / G, OWARI = T + .62;   // 止まる所から逆に出した速さと時間
  var jotai = 'matsu', t = 0, v = 0, a = 0, bt = 0, b0 = 0, r0 = 0, shi = 0, shv = 0, ma = 0, mieru = true, rid = 0, yoko = 0, yokoSaki = 0, osoi = 0, koma = 0;

  // 2次のばね（時刻から直接出す）。w 速さ、z おさまり方
  function bane(x, w, z) { if (x <= 0) return 0; var q = Math.sqrt(1 - z * z), e = Math.exp(-z * w * x); return 1 - e * (Math.cos(w * q * x) + z / q * Math.sin(w * q * x)); }
  function kuru(x) { // 見せ場。時刻 x の姿
    var J = u.jotai, uy = u.kumi.uy; x = Math.max(0, x);
    if (x >= T) { J.nokori = 0; J.hayasa = 0; } else if (x < T1) { J.nokori = KYORI - V0 * x; J.hayasa = V0; } else { var q = V0 - G * (x - T1); J.nokori = q * q / (2 * G); J.hayasa = q; }
    J.obi = J.nokori; J.susumi = KYORI - J.nokori; J.yokosen = 11; J.shizumi = 14 * uy * (bane(x - T1, 11, .8) - bane(x - T, 16, .53));
  }
  function hashiru(dt) { // 踏む・離す
    var J = u.jotai, uy = u.kumi.uy, n = Math.max(1, Math.round(dt * 120)), d = dt / n;
    for (var i = 0; i < n; i++) {
      var ga = 0;
      if (jotai === 'fumi') { a += (6 - a) * Math.min(1, d * 9); v = Math.min(60 / 3.6, v + a * d); J.susumi += v * d; J.nokori = M.kyori(v * 3.6); ga = -a / 6 * .38 * (v < 16.6 ? 1 : 0); J.yokosen = 0; }
      else if (jotai === 'buree') {
        bt += d; var q = bt < T1 ? b0 : Math.max(0, b0 - G * (bt - T1)), s = bt < T1 ? r0 - b0 * bt : q * q / (2 * G); J.susumi += J.nokori - s; J.nokori = s; v = q; J.yokosen = Math.min(Math.floor(Math.sqrt(r0 / .1286)), bt * 60);
        ga = bt > T1 && q > 0 ? 1 : 0; if (q <= 0) { jotai = 'osamaru'; bt = 0; }
      } else if (jotai === 'osamaru') { bt += d; if (bt > .62) { jotai = 'tomari'; } }
      shv += ((ga * 14 * uy - shi) * 210 - shv * (ga > 0 ? 23 : 15.5)) * d; shi += shv * d;
    }
    J.hayasa = v; J.obi = J.nokori; J.shizumi = jotai === 'tomari' ? (shi = shv = 0) : shi;
  }
  function kaku(kirei) { naka.style.setProperty('--shizumi', (u.jotai.shizumi || 0).toFixed(2) + 'px'); u.kaku(kirei); }
  function tomaru() { // 止まった姿。細かい1枚を描いて、休む
    jotai = 'tomari'; var J = u.jotai; J.nokori = J.hayasa = J.obi = J.shizumi = 0; J.yokosen = 11; J.susumi = Math.round(J.susumi * 100) / 100; J.yoko = yoko; kaku(true); R.setAttribute('data-tomari', ''); D.documentElement.setAttribute('data-tomatta', '');
  }
  function susumu(dt) {
    if (!u || !u.okeru) return false;
    if (jotai === 'kuru') { t += dt; if (t >= OWARI) { tomaru(); return false; } kuru(t); }
    else if (jotai !== 'tomari' && jotai !== 'matsu') { hashiru(dt); if (jotai === 'tomari') { tomaru(); return yoko !== yokoSaki; } }
    if (Math.abs(yokoSaki - yoko) > .05) yoko += (yokoSaki - yoko) * (1 - Math.exp(-dt * 13)); else yoko = yokoSaki;
    u.jotai.yoko = yoko; kaku(jotai === 'tomari' && yoko === yokoSaki); return jotai !== 'tomari' || yoko !== yokoSaki;
  }
  function koma1(x) {
    rid = 0; if (!mieru || D.hidden) { ma = 0; return; } var dt = ma ? Math.min(.05, (x - ma) / 1000) : 1 / 60;
    if (ma && jotai === 'kuru' && koma < 14) { koma++; osoi += x - ma; if (koma === 14 && osoi / 14 > 70) { tomaru(); return; } }   // とても遅い機械では、すぐ止まった姿に
    ma = x; if (susumu(dt)) ugokasu(); else ma = 0;
  }
  function ugokasu() { if (!rid && !W.__manual) rid = requestAnimationFrame(koma1); }
  W.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumu(dt); };
  W.__mise = function (x) { R.removeAttribute('data-tomari'); jotai = 'kuru'; t = x; kuru(x); u.jotai.yoko = 0; kaku(false); if (x >= OWARI) tomaru(); };   // 検査：見せ場の時刻をじかに見る

  function hajimaru() {
    u = W.Unten.hajime(cv, { ji: R.getAttribute('data-ji'), ushinatta: function () { R.removeAttribute('data-e'); } });
    if (!u.okeru) { if (u.ayamari) console.warn(u.ayamari); R.removeAttribute('data-e'); W.__ready = true; return; }
    R.setAttribute('data-e', 'ugoku'); var nido = KS.toki && KS.toki('kita'); if (KS.toki) KS.toki('kita', '1');
    if (!ugoki() || scrollY > 8 || /#./.test(location.hash) && location.hash !== '#top') { tomaru(); } else { jotai = 'kuru'; t = nido && !W.__manual ? T - .6 : 0; kuru(t); kaku(false); ugokasu(); }
    W.__ready = true;
    if (W.ResizeObserver) new ResizeObserver(function () { u.resize(); if (jotai === 'tomari') tomaru(); else kaku(false); }).observe(R);
    if (W.IntersectionObserver) new IntersectionObserver(function (e) { mieru = e[0].isIntersecting; if (mieru && jotai !== 'tomari') ugokasu(); else if (!mieru && jotai !== 'tomari') tomaru(); }).observe(R);
  }
  // 書体を待つ（長くても0.4秒）
  var matsu = D.fonts && D.fonts.load ? Promise.race([D.fonts.load('900 100px "Noto Sans JP"', R.getAttribute('data-ji')), new Promise(function (ok) { setTimeout(ok, W.__manual ? 4000 : 400); })]) : Promise.resolve();
  matsu.then(hajimaru, hajimaru);

  addEventListener('scroll', function () { if (u && jotai === 'kuru' && scrollY > 8) tomaru(); }, { passive: true });
  D.addEventListener('visibilitychange', function () { if (!D.hidden && u && jotai !== 'tomari') ugokasu(); });
  D.addEventListener('ks:ugoki', function (e) { if (!e.detail && u && u.okeru && jotai !== 'tomari') tomaru(); });

  // ── 押しているあいだ走る ──
  var oshi = 0, x0 = 0, y0 = 0, nagai = 0;
  function fumu() { if (!u || !u.okeru || !ugoki() || jotai === 'fumi') return; R.removeAttribute('data-tomari'); if (jotai === 'kuru' || jotai === 'tomari') { v = u.jotai.hayasa; shi = u.jotai.shizumi; shv = 0; } a = 0; jotai = 'fumi'; ugokasu(); }
  function hanasu() { clearTimeout(nagai); if (jotai !== 'fumi') return; b0 = v; r0 = M.kyori(v * 3.6); bt = 0; jotai = 'buree'; ugokasu(); }
  michi.addEventListener('pointerdown', function (e) { if (e.button) return; oshi = e.timeStamp || 1; x0 = e.clientX; y0 = e.clientY; clearTimeout(nagai); nagai = setTimeout(function () { try { michi.setPointerCapture(e.pointerId); } catch (x) { /* 指が離れたあと */ } fumu(); }, 180); });
  michi.addEventListener('pointerup', function (e) { if (!oshi) return; var mijikai = e.timeStamp - oshi < 180; oshi = 0; clearTimeout(nagai); if (mijikai) { fumu(); setTimeout(hanasu, 1000); } else hanasu(); });
  michi.addEventListener('pointercancel', function () { oshi = 0; hanasu(); });
  michi.addEventListener('contextmenu', function (e) { if (oshi || jotai === 'fumi') e.preventDefault(); });
  // 車が選ばれている時だけ、上の矢印で踏む
  michi.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); if (!e.repeat) fumu(); } else if (e.key === 'Enter' && !e.repeat) { fumu(); setTimeout(hanasu, 1000); } else if (e.key === 'Escape') hanasu();
  });
  michi.addEventListener('keyup', function (e) { if (e.key === 'ArrowUp' || e.key === ' ') hanasu(); }); michi.addEventListener('blur', hanasu);
  // 業務の建物に触れると、車がそちらを少し向く
  [].forEach.call(R.querySelectorAll('.r-mise a'), function (x) {
    function muku() { if (!u || !u.okeru || !ugoki()) return; var b = x.getBoundingClientRect(), c = b.left + b.width / 2 - u.kumi.cx; yokoSaki = Math.max(-1, Math.min(1, c / 220)) * 24 * u.kumi.ux; if (jotai === 'tomari') R.removeAttribute('data-tomari'); ugokasu(); }
    function modoru() { yokoSaki = 0; ugokasu(); }
    x.addEventListener('pointerenter', muku); x.addEventListener('focus', muku); x.addEventListener('pointerleave', modoru); x.addEventListener('blur', modoru);
  });
})();
