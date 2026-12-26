/* トップの最初の画面：来て、止まる。押しているあいだ走り、離すと止まる */
(function () {
  'use strict';
  var W = window, D = document, KS = W.KS || {}, M = W.MICHI, R = D.querySelector('.r'); if (!R || !M) return;
  var cv = R.querySelector('canvas'), michi = R.querySelector('.r-e'), u = null;
  var ugoki = function () { return !KS.ugoki || KS.ugoki(); };
  var G = M.G, T1 = .36, T = 1.5, V0 = G * (T - T1), KYORI = M.kyori(V0 * 3.6);   // 1.5秒で止まる速さと、その距離
  var jotai = 'matsu', t = 0, v = 0, a = 0, bt = 0, b0 = 0, r0 = 0, ma = 0, mieru = true, rid = 0, yoko = 0, yokoSaki = 0;

  function kuru(x) { // 見せ場。時刻 x の姿
    var J = u.jotai; x = Math.max(0, x);
    if (x >= T) { J.nokori = 0; J.hayasa = 0; } else if (x < T1) { J.nokori = KYORI - V0 * x; J.hayasa = V0; } else { var q = V0 - G * (x - T1); J.nokori = q * q / (2 * G); J.hayasa = q; }
    J.obi = J.nokori; J.susumi = KYORI - J.nokori; J.yokosen = 11;
  }
  function hashiru(dt) { // 踏む・離す
    var J = u.jotai, n = Math.max(1, Math.round(dt * 120)), d = dt / n;
    for (var i = 0; i < n; i++) {
      if (jotai === 'fumi') { a += (6 - a) * Math.min(1, d * 9); v = Math.min(60 / 3.6, v + a * d); J.susumi += v * d; J.nokori = M.kyori(v * 3.6); J.yokosen = 0; }
      else if (jotai === 'buree') {
        bt += d; var q = bt < T1 ? b0 : Math.max(0, b0 - G * (bt - T1)), s = bt < T1 ? r0 - b0 * bt : q * q / (2 * G); J.susumi += J.nokori - s; J.nokori = s; v = q; J.yokosen = Math.min(Math.floor(Math.sqrt(r0 / .1286)), bt * 60);
        if (q <= 0) jotai = 'tomari';
      }
    }
    J.hayasa = v; J.obi = J.nokori;
  }
  function kaku(kirei) { u.kaku(kirei); }
  function byou(kirei) { var a = performance.now(), gl = cv.getContext('webgl'); kaku(kirei); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - a; }   // 1枚を描き終えるまでの時間（ms）
  function tomaru(egaita) { // 止まった姿。細かい1枚を描いて、休む
    jotai = 'tomari'; var J = u.jotai; J.nokori = J.hayasa = J.obi = 0; J.yokosen = 11; J.susumi = Math.round(J.susumi * 100) / 100; J.yoko = yoko; if (egaita !== true) kaku(true); R.removeAttribute('data-kuru'); R.setAttribute('data-tomari', ''); D.documentElement.setAttribute('data-tomatta', '');
  }
  function susumu(dt) {
    if (!u || !u.okeru) return false;
    if (jotai === 'kuru') { t += dt; if (t >= T) { tomaru(); return false; } kuru(t); }
    else if (jotai !== 'tomari' && jotai !== 'matsu') { hashiru(dt); if (jotai === 'tomari') { tomaru(); return yoko !== yokoSaki; } }
    if (Math.abs(yokoSaki - yoko) > .05) yoko += (yokoSaki - yoko) * (1 - Math.exp(-dt * 13)); else yoko = yokoSaki;
    u.jotai.yoko = yoko; kaku(jotai === 'tomari' && yoko === yokoSaki); return jotai !== 'tomari' || yoko !== yokoSaki;
  }
  function koma1(x) {
    rid = 0; if (!mieru || D.hidden) { ma = 0; return; } var dt = ma ? (x - ma) / 1000 : 1 / 60; if (jotai !== 'kuru') dt = Math.min(.05, dt);   // 見せ場は、どの機械でも同じ秒数で終わる
    ma = x; if (susumu(dt)) ugokasu(); else ma = 0;
  }
  function ugokasu() { if (!rid && !W.__manual) rid = requestAnimationFrame(koma1); }
  W.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumu(dt); };
  W.__mise = function (x) { R.removeAttribute('data-tomari'); R.setAttribute('data-kuru', ''); jotai = 'kuru'; t = x; kuru(x); u.jotai.yoko = 0; kaku(false); if (x >= T) tomaru(); };   // 検査：見せ場の時刻をじかに見る

  function hajimaru() {
    u = W.Unten.hajime(cv, { ji: R.getAttribute('data-ji'), ushinatta: function () { R.removeAttribute('data-e'); } });
    if (!u.okeru) { if (u.ayamari) console.warn(u.ayamari); R.removeAttribute('data-e'); W.__ready = true; return; }
    var nido = KS.toki && KS.toki('kita'), sugu = !ugoki() || scrollY > 8 || /#./.test(location.hash) && location.hash !== '#top'; if (KS.toki) KS.toki('kita', '1');
    R.toggleAttribute('data-kuru', !sugu); if (!sugu && nido) R.setAttribute('data-kuru', 'mijikai'); R.setAttribute('data-e', 'ugoku');   // 短い見せ場は近くから来るので、薄い字はすぐ消す
    if (sugu) tomaru(); else {   // とても遅い機械では、走らずに、すぐ止まった姿に
      kuru(T); if (byou(true) > 400) tomaru(true); else { t = nido && !W.__manual ? T - .6 : 0; kuru(t); if (byou(false) > 100) tomaru(); else { jotai = 'kuru'; ugokasu(); } }
    }
    W.__ready = true;
    if (W.ResizeObserver) new ResizeObserver(function () { u.resize(); if (jotai === 'tomari') tomaru(); else kaku(false); }).observe(R);
    if (W.IntersectionObserver) new IntersectionObserver(function (e) { mieru = e[0].isIntersecting; if (mieru && jotai !== 'tomari') ugokasu(); else if (!mieru && jotai !== 'tomari') tomaru(); }).observe(R);
  }
  // 書体を待つ（長くても0.4秒）
  var matsu = D.fonts && D.fonts.load ? Promise.race([D.fonts.load('900 100px Midashi', R.getAttribute('data-ji')), new Promise(function (ok) { setTimeout(ok, W.__manual ? 4000 : 400); })]) : Promise.resolve();
  matsu.then(hajimaru, hajimaru);

  addEventListener('scroll', function () { if (u && jotai === 'kuru' && scrollY > 8) tomaru(); }, { passive: true });
  D.addEventListener('visibilitychange', function () { if (!D.hidden && u && jotai !== 'tomari') ugokasu(); });
  D.addEventListener('ks:ugoki', function (e) { if (!e.detail && u && u.okeru && jotai !== 'tomari') tomaru(); });

  // ── 押しているあいだ走る ──
  var oshi = 0, x0 = 0, y0 = 0, nagai = 0;
  function fumu() { if (!u || !u.okeru || !ugoki() || jotai === 'fumi') return; R.removeAttribute('data-tomari'); R.removeAttribute('data-kuru'); if (jotai === 'kuru' || jotai === 'tomari') { v = u.jotai.hayasa; } a = 0; jotai = 'fumi'; ugokasu(); }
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
