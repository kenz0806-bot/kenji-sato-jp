/* 漆の「？」と「。」。描きためた連続の絵を、進み（0＝「？」、1＝「。」）で見せる。window.URUSHI
   使い方は kata/kimari.md の「絵の核」。毎コマの仕事は、このファイルの rAF 1本に乗せる。 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS;
  var CX = .47222, CY = .42667, DIA = .71944, TATE = 25 / 18, SEKI = 1.24;      // 枠の中の、「。」の中心と外径（枠の幅に対して）。席の絵は、外径の1.24倍
  function ugoki() { return KS ? KS.ugoki() : !matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function hasami(x, a, b) { return x < a ? a : x > b ? b : x; }

  // ── 緩急 ────────────────────────────────
  function bezier(a, b, c, e) {
    function f(p, q, t) { var u = 1 - t; return 3 * u * u * t * p + 3 * u * t * t * q + t * t * t; }
    return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var l = 0, h = 1, m = .5; for (var i = 0; i < 22; i++) { m = (l + h) / 2; if (f(a, c, m) < x) l = m; else h = m; } return f(b, e, m); };
  }
  var NEBARI = bezier(.52, .02, .18, 1), UTSURI = bezier(.5, 0, .1, 1), UTSURI2 = bezier(.62, 0, .18, 1);

  // ── 1本だけの rAF ───────────────────────────
  var shigoto = [], mawari = 0, mae = 0;
  function hitomawari(dt) { var nokoru = false; for (var i = 0; i < shigoto.length; i++) if (shigoto[i](dt)) nokoru = true; return nokoru; }
  function koma(now) { mawari = 0; var dt = mae ? Math.min(.05, (now - mae) / 1000) : 1 / 60; mae = now; if (hitomawari(dt)) okosu(); else mae = 0; }
  function okosu() { if (!mawari && !window.__manual && !d.hidden) mawari = requestAnimationFrame(koma); }
  function kakeru(f) { shigoto.push(f); okosu(); return function () { var i = shigoto.indexOf(f); if (i >= 0) shigoto.splice(i, 1); }; }
  d.addEventListener('visibilitychange', function () { mae = 0; okosu(); });

  // ── 絵の棚 ───────────────────────────────
  var tana = {};
  function yomu(src) {
    if (!tana[src]) tana[src] = new Promise(function (ok, ng) {
      var i = new Image(); i.decoding = 'async'; i.onerror = function () { delete tana[src]; ng(new Error(src)); };
      i.onload = function () { (window.createImageBitmap ? createImageBitmap(i) : Promise.reject()).then(ok, function () { ok(i); }); };
      i.src = src;
    });
    return tana[src];
  }
  // 連番ひとそろい。小さいほうは横8コマの1枚、大きいほうは横4コマの3枚
  function ren(na, ookii) {
    var w = ookii ? 432 : 288, h = ookii ? 600 : 400, yoko = ookii ? 4 : 8, src = ookii ? [1, 2, 3].map(function (k) { return 'img/ren-' + na + '-' + k + '.avif'; }) : ['img/ren-' + na + '.avif'];
    return Promise.all(src.map(yomu)).then(function (E) {
      var ichimai = yoko * Math.round(E[0].height / h), n = ichimai * E.length;
      function e(x, i) { x.drawImage(E[Math.floor(i / ichimai)], (i % yoko) * w, Math.floor((i % ichimai) / yoko) * h, w, h, 0, 0, w, h); }
      return { w: w, h: h, n: n, kaku: function (x, t, hayai) {
        var p = hasami(t, 0, 1) * (n - 1), i = Math.floor(p), f = hasami((p - i - .5) * (hayai ? 1.5 : 7) + .5, 0, 1); if (f >= .999) { i++; f = 0; }      // 止まりかけは1コマだけを見せ、速いときだけ隣のコマを溶かす
        x.globalCompositeOperation = 'copy'; x.globalAlpha = f < .02 ? 1 : 1 - f; e(x, i);
        if (f >= .02 && i < n - 1) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = f; e(x, i + 1); }
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      } };
    });
  }

  // ── 物1つ（canvas 1枚） ─────────────────────────
  // new URUSHI.Mono(canvas, {na:'close-faster', t:0, ookii:false})
  function Mono(c, o) {
    var s = this; o = o || {}; s.c = c; s.x = c.getContext('2d'); s.t = o.t || 0; s.m = s.t; s.v = 0; s.r = null; s.kata = 90; s.nebari = 19; s.nagare = null; s.ato = []; s.kaita = -1; s.soto = !!o.soto;
    s.yonda = (o.ookii ? ren(o.na, true).catch(function () { return ren(o.na); }) : ren(o.na)).then(function (r) { s.r = r; c.width = r.w; c.height = r.h; s.kaita = -1; s.kaku(); return s; });
    s.hazusu = kakeru(function (dt) { return s.tick(dt); });
  }
  Mono.prototype.susumeru = function (t) { this.t = this.m = hasami(t, 0, 1); this.v = 0; this.nagare = null; this.kaku(); };
  // ばねで追いかける（押している間・送っている間）。yowaku：粘って戻る
  Mono.prototype.ou = function (t, yowaku) { if (this.nagare) return; this.m = hasami(t, 0, 1); this.kata = yowaku ? 24 : 90; this.nebari = yowaku ? 13 : 19; okosu(); };
  // 決まった時間で、その進みまで動かす
  Mono.prototype.mukau = function (t, byou) { var s = this; return new Promise(function (ok) { s.nagare = { a: s.t, b: hasami(t, 0, 1), T: byou || .95, k: 0, ok: ok }; okosu(); }); };
  Mono.prototype.tick = function (dt) {
    var s = this, u = false, n = s.nagare;
    if (n) { n.k += dt / n.T; s.t = n.a + (n.b - n.a) * NEBARI(n.k); if (n.k >= 1) { s.t = s.m = n.b; s.v = 0; s.nagare = null; n.ok(s); } u = true; }
    else if (Math.abs(s.m - s.t) > .0004 || Math.abs(s.v) > .002) { var k = 4, q = dt / k; while (k--) { s.v += (s.kata * (s.m - s.t) - s.nebari * s.v) * q; s.t = hasami(s.t + s.v * q, 0, 1); } u = true; }
    if (s.ato.length) { s.ato = s.ato.filter(function (a) { a.k += dt / 1.15; return a.k < 1; }); s.kaita = -1; u = true; }
    if (u) s.kaku(); return u;
  };
  Mono.prototype.kaku = function () {
    var s = this, x = s.x; if (!s.r || (Math.abs(s.t - s.kaita) < .0006 && !s.ato.length)) return; var d0 = Math.abs(s.t - (s.t0 === undefined ? s.t : s.t0)); s.t0 = s.t; s.kaita = s.t; s.r.kaku(x, s.t, d0 > .006);
    s.ato.forEach(function (a) { yubi(x, a, s.r.w); });
  };
  // 触れた所に、指の跡が一瞬だけ曇って、まわりから乾いていく
  Mono.prototype.fureru = function (e) { if (!ugoki() || !this.r) return; var r = this.c.getBoundingClientRect(); this.ato.push({ x: (e.clientX - r.left) / r.width * this.r.w, y: (e.clientY - r.top) / r.height * this.r.h, k: 0, h: this.r.w / r.width, a: -.5 + Math.random() * .5 }); if (this.ato.length > 3) this.ato.shift(); okosu(); };
  function yubi(x, a, w) {
    var R = Math.min(w * .2, 19 * a.h), z = Math.min(1, a.k * 9), n = Math.max(0, 1 - Math.pow(a.k, 1.5)), r = R * (.42 + .58 * n);
    x.save(); x.globalCompositeOperation = 'source-atop'; x.translate(a.x, a.y); x.rotate(a.a);
    var g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(226,214,196,' + .30 * n * z + ')'); g.addColorStop(.7, 'rgba(226,214,196,' + .16 * n * z + ')'); g.addColorStop(1, 'rgba(226,214,196,0)');
    x.scale(.8, 1.12); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
    x.strokeStyle = 'rgba(30,14,10,' + .34 * n * z + ')'; x.lineWidth = Math.max(.6, R * .045);
    for (var i = 1; i < 7; i++) { var q = R * i / 7.4; if (q > r * .96) break; x.beginPath(); x.ellipse(0, R * .13 * (1 - i / 7), q * (.74 + i * .03), q, 0, Math.PI * (1.04 - i * .05), Math.PI * (1.96 + i * .11)); x.stroke(); }
    x.restore();
  }
  Mono.prototype.suteru = function () { this.hazusu(); this.r = null; this.c.width = this.c.height = 0; };

  // ── 頭の問い：[data-toi]。「？」が閉じて「。」になり、答えの文の終わりの席 [data-seki] へ収まる ───────
  // 中に .u（漆の置き場所。img.u-e が「？」）と、[data-seki]（中に「。」の絵）が要る
  function Toi(el) {
    var s = this; s.el = el; s.u = el.querySelector('.u'); s.e = el.querySelector('.u-e'); s.seki = el.querySelector('[data-seki]'); s.te = el.querySelector('.u-te'); s.owatta = false; s.dankai = 0; s.k = 0; s.osite = false; s.matsu = +(el.getAttribute('data-matsu') || 1.3); s.jikan = 0;
    if (!s.u || !s.seki) return;
    s.ookii = el.hasAttribute('data-ookii') && innerWidth > 900 && innerHeight > 560;      // 広い画面だけ、大きい連番
    var naka = d.createElement('canvas'); naka.className = 'u-c'; naka.setAttribute('aria-hidden', 'true'); s.u.appendChild(naka);
    s.mono = new Mono(naka, { na: el.getAttribute('data-toi'), t: 0, ookii: s.ookii });
    s.mono.yonda.then(function () { s.aru = true; s.jikan = Math.min(s.jikan, s.matsu - .45); okosu(); }, function () { s.nai = true; okosu(); });
    if (!ugoki() || scrollY > innerHeight * .5) { s.osameru(); return; }
    el.setAttribute('data-u', 'matsu');
    if (s.te) {
      s.te.addEventListener('pointerdown', function (e) { if (e.button) return; s.mono.fureru(e); if (s.dankai) return; s.osite = true; okosu(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { s.te.addEventListener(n, function () { if (!s.osite) return; s.osite = false; if (s.dankai === 0 && s.mono.t < .5) s.mono.ou(0, true); s.jikan = Math.min(s.jikan, s.matsu - 1.6); }); });
    }
    s.okutta = function () { if (s.dankai) return; var w = scrollY / (innerHeight * .2); if (w > .02) { s.mono.ou(Math.max(s.mono.m, w)); s.jikan = Math.max(s.jikan, s.matsu - .5); if (w > .5) s.tojiru(); okosu(); } };
    addEventListener('scroll', s.okutta, { passive: true });
    s.hazusu = kakeru(function (dt) { return s.tick(dt); });
  }
  // 閉じきる少し前から動き出し、小さくなりながら席へ。着いてから、一度だけ弾む
  Toi.prototype.tojiru = function () {
    var s = this; if (s.dankai || s.nai) { if (s.nai) s.osameru(); return; } if (!s.aru) { s.jikan = s.matsu; return; }
    var T = (s.ookii ? 1.3 : 1.05) * (1 - s.mono.t * .5); s.dankai = 1; s.el.setAttribute('data-u', 'tojiru'); s.mono.mukau(1, T); s.hakaru(); s.k = -T * .62; var g = s.seki.querySelector('img'); if (g && g.decode) g.decode().catch(function () { });
  };
  Toi.prototype.tick = function (dt) {
    var s = this; if (s.owatta) return false;
    if (s.dankai === 0) {
      if (s.nai) { s.osameru(); return false; }
      if (s.aru) { s.el.setAttribute('data-aru', ''); s.usumeru(); if (s.osite) { s.mono.ou(s.mono.m + dt / .8); if (s.mono.t > .5) { s.osite = false; s.tojiru(); } } else { s.jikan += dt; if (s.jikan >= s.matsu && s.mono.m < .02) s.tojiru(); else if (s.mono.m >= .02 && s.jikan >= s.matsu + .4) s.tojiru(); } }
      return true;
    }
    if (s.dankai === 1) {
      s.usumeru(); s.k += dt; if (s.k <= 0) return true; if (s.el.getAttribute('data-u') !== 'utsuru') s.el.setAttribute('data-u', 'utsuru');
      var q = Math.min(1, s.k / s.T), p = UTSURI(q), p2 = UTSURI2(q), z = 1 + (s.z - 1) * p; s.okeru(s.dx * p, s.dy * p2, z); if (q >= 1 && s.mono.t >= 1) { s.dankai = 2; s.k = 0; } return true;
    }
    s.k += dt / .36; var b = Math.min(1, s.k), h = Math.sin(b * Math.PI * 2) * Math.pow(1 - b, 1.1); s.okeru(s.dx, s.dy, s.z * (1 - .026 * h)); if (b >= 1) { s.osameru(); return false; } return true;
  };
  Toi.prototype.okeru = function (x, y, z) { this.u.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + z.toFixed(5) + ')'; };
  Toi.prototype.usumeru = function () { if (!this.e) return; var o = hasami(1 - (this.mono.t - .004) / .03, 0, 1); if (o !== this.o) { this.o = o; this.e.style.opacity = o; } };
  Toi.prototype.hakaru = function () { // 席までの道のり
    var s = this, t = s.u.style.transform; s.u.style.transform = 'none'; var a = s.u.getBoundingClientRect(), b = (s.seki.querySelector('picture,img') || s.seki).getBoundingClientRect(); s.u.style.transform = t;
    s.dx = b.left + b.width / 2 - a.left - a.width * CX; s.dy = b.top + b.height / 2 - a.top - a.width * TATE * CY; s.z = b.width / SEKI / (a.width * DIA); s.T = hasami(.5 + Math.hypot(s.dx, s.dy) / 2400, .56, .86);
  };
  Toi.prototype.osameru = function () { var s = this; if (s.owatta) return; s.owatta = true; s.el.setAttribute('data-u', 'owari'); s.u.style.transform = ''; if (s.e) s.e.style.opacity = ''; if (s.okutta) removeEventListener('scroll', s.okutta); if (s.mono) { s.mono.nagare = null; s.mono.m = s.mono.t; } if (s.hazusu) s.hazusu(); s.sawareru(); s.el.dispatchEvent(new CustomEvent('toi:owari', { bubbles: true })); };

  // 収まったあとの「。」も、触れる。指の跡がつき、押している間だけほどけかけて、離すと閉じる
  Toi.prototype.sawareru = function () {
    var s = this, p = s.seki && s.seki.querySelector('picture,img'), c = s.mono && s.mono.c, m = s.mono; if (!p || !c || s.nai || !ugoki()) return;
    var iru = false, naoru = 0;
    p.addEventListener('pointerdown', function (e) {
      if (e.button || !m.r) return; clearTimeout(naoru);
      if (!iru) { iru = true; c.className = 'a-c'; s.seki.appendChild(c); m.susumeru(1); s.seki.setAttribute('data-sawaru', ''); }
      m.fureru(e); m.ou(.62);
      var hanasu = function () { removeEventListener('pointerup', hanasu); removeEventListener('pointercancel', hanasu); m.kata = 130; m.nebari = 17; m.m = 1; okosu(); naoru = setTimeout(function () { iru = false; s.seki.removeAttribute('data-sawaru'); c.remove(); }, 1500); };
      addEventListener('pointerup', hanasu); addEventListener('pointercancel', hanasu);
    });
  };

  // ── 節の終わりの「。」：.maru。来るまでは少し開いていて、来ると閉じる ───────────────
  function Maru(el, na, ookii) {
    var s = this, c = d.createElement('canvas'); s.el = el; c.setAttribute('aria-hidden', 'true'); s.hiraki = +(el.getAttribute('data-hiraki') || .5); s.toji = false;
    s.mono = new Mono(c, { na: na, t: s.hiraki, ookii: ookii });
    s.mono.yonda.then(function () { if (el.getBoundingClientRect().top < innerHeight * .9 && !el.hasAttribute('data-osoi')) { s.toji = true; s.mono.susumeru(1); } el.appendChild(c); el.setAttribute('data-aru', ''); }, function () { });
    el.addEventListener('pointerdown', function (e) { s.mono.fureru(e); });
  }
  Maru.prototype.tojiru = function () { if (this.toji) return; this.toji = true; this.mono.mukau(1, .8); this.el.setAttribute('data-toji', ''); };
  Maru.prototype.hodoku = function (on) { var m = this.mono; m.nagare = null; m.ou(on ? .3 : 1, !on); this.toji = !on; };

  window.URUSHI = { Mono: Mono, Toi: Toi, Maru: Maru, yomu: yomu, ren: ren, kakeru: kakeru, okosu: okosu, mawasu: hitomawari, bezier: bezier, ugoki: ugoki, CX: CX, CY: CY, DIA: DIA, TATE: TATE, SEKI: SEKI };
})();
