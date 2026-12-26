/* 全ページの動き。頭・探す・全ページの表・選択の枠・開閉・表・入力。
   題材の部品は window.TOBU（使い方は kata/kimari.md） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS; if (!KS) return;
  var koko = root.getAttribute('data-p'), shu = root.getAttribute('data-shurui'), TOP = koko === 'index';
  var GYOU = 32, SHIZUKA = 'cubic-bezier(.16,1,.3,1)', TOBU = window.TOBU = {};
  function $(s, o) { return (o || d).querySelector(s); }
  function $$(s, o) { return [].slice.call((o || d).querySelectorAll(s)); }
  function tsukuru(na, cl, oya, moji) { var e = d.createElement(na); if (cl) e.className = cl; if (moji !== undefined) e.textContent = moji; if (oya) oya.appendChild(e); return e; }
  function yuke() { return KS.ugoki(); }
  function semai() { return root.clientWidth <= 600; }
  function mu(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ── 1コマずつの仕事は、ここに1本だけ ── */
  var shigoto = [], koma = 0;
  function mawasu(t) { koma = 0; if (d.hidden) return; shigoto = shigoto.filter(function (f) { return f(t); }); if (shigoto.length && !koma) koma = requestAnimationFrame(mawasu); }
  function hataraku(f) { if (shigoto.indexOf(f) < 0) shigoto.push(f); if (!koma) koma = requestAnimationFrame(mawasu); }
  d.addEventListener('visibilitychange', function () { if (!d.hidden && shigoto.length && !koma) koma = requestAnimationFrame(mawasu); });

  /* ── 触れた応え ── h は動きの大きさ（px）、ms は長さ */
  function hazumi(u) {                                   // 0〜1 の時間を、動きの量に変える
    function n(a, b, x) { return a + (b - a) * (1 - Math.cos(Math.PI * x)) / 2; }
    return u <= 0 || u >= 1 ? 0 : u < .3 ? n(0, 1, u / .3) : u < .66 ? n(1, -1, (u - .3) / .36) : n(-1, 0, (u - .66) / .34);
  }
  TOBU.hazumi = hazumi;
  TOBU.hazumu = function (el, h, ms) {
    if (!yuke() || !el || !el.animate) return null; h = h || 6; var f = [];
    for (var i = 0; i <= 20; i++) f.push({ transform: 'translateY(' + (hazumi(i / 20) * h).toFixed(2) + 'px)' });
    return el.animate(f, { duration: ms || (h > 11 ? 800 : h > 5 ? 400 : 200), composite: 'add' });
  };

  /* ── 番地：列の文字と、行の番号（1行 32px） ── */
  function gyou(el) { return Math.max(1, Math.round((el.getBoundingClientRect().top + scrollY - (semai() ? 88 : 64)) / GYOU) + 1); }
  TOBU.banchi = function (el) { var w = root.clientWidth / 12, r = el.getBoundingClientRect(); return String.fromCharCode(65 + Math.max(1, Math.min(11, Math.floor(r.left / w)))) + gyou(el); };
  function shimesu(el) { var r = $('#ref'); if (r && el && !TOP) r.textContent = TOBU.banchi(el); }

  /* ── 選択の枠：画面に1つ。いる所から、次の所へ滑る ── */
  var waku = null, waruiKyori = 0;
  TOBU.utsuru = function (el, hayaku) {
    if (!el) return; var i;
    if (!waku) { waku = tsukuru('span', 'waku'); waku.setAttribute('aria-hidden', 'true'); i = tsukuru('i', '', waku); }
    if (waku.parentNode === el) return;
    var mae = waku.isConnected ? waku.getBoundingClientRect() : null;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(waku); i = waku.firstChild; i.textContent = gyou(el); i.style.display = el.getBoundingClientRect().left > 76 ? '' : 'none'; shimesu(el);
    if (hayaku || !yuke() || !waku.animate) return;
    var ato = waku.getBoundingClientRect(), k = mae ? mae.top - ato.top : 1e9; waruiKyori = innerHeight * 1.1;
    waku.getAnimations().forEach(function (a) { a.cancel(); });
    if (mae && Math.abs(k) < waruiKyori) {
      waku.animate([{ transform: 'translate(' + (mae.left - ato.left) + 'px,' + k + 'px)', width: mae.width + 'px', height: mae.height + 'px', right: 'auto', bottom: 'auto' }, { transform: 'none', width: ato.width + 'px', height: ato.height + 'px', right: 'auto', bottom: 'auto' }], { duration: 400, easing: SHIZUKA });
      setTimeout(function () { TOBU.hazumu(waku, 6); }, 260);
    } else { waku.animate([{ opacity: 0, transform: 'translateY(-32px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = function () { TOBU.hazumu(waku, 6); }; }
  };

  /* ── 網：題が乗っている面 ──
     TOBU.ami(題の要素, {shita 題の下に見せる高さ, masu 1マス, shizumi 重み}) → {hazumu(), kaku(), el} */
  TOBU.ami = function (dai, o) {
    o = o || {}; var oya = o.oya || dai.closest('.d-atama') || dai.parentNode, c = tsukuru('canvas', 'ami'), x = c.getContext('2d'); if (!x) return null;
    c.setAttribute('aria-hidden', 'true'); oya.insertBefore(c, oya.firstChild);
    var W, H, S, F, M, f, yH, yT, xa, xb, cx, lam, zf, Z = [], X = [], ofs = 0, t0 = -1, yubi = { x: 0, z: 1, a: 0, mokuteki: 0, t: 0, a0: 0 }, wa = [], mieru = true, g1, g2;
    function hakaru() {
      dai.style.transform = ''; var p = oya.getBoundingClientRect(), r = dai.getBoundingClientRect(), sp = root.clientWidth <= 600, wk = 10;
      var shita = o.shita || parseFloat(getComputedStyle(dai).marginBottom) || (sp ? 96 : 192);
      W = root.clientWidth; S = o.shizumi || (sp ? 16 : 32); M = o.masu || (sp ? 24 : 32); F = sp ? 460 : 860; f = o.takasa || (sp ? 104 : 196); lam = sp ? 34 : 66;
      yT = f * .62 + S; var ue = r.bottom + wk - p.top - yT; H = Math.round(yT + shita - wk); yH = yT - S - f;
      c.style.top = ue + 'px'; c.style.height = H + 'px'; var q = Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * q); c.height = Math.round(H * q); x.setTransform(q, 0, 0, q, 0, 0);
      xa = r.left - 16; xb = r.right + 16; cx = W * .5; zf = f / (H - yH); Z = []; X = [];
      var dz = M / F, k0 = Math.ceil((1 - zf) / dz) + 1; for (var k = k0; 1 - k * dz < 1.95; k--) Z.push(1 - k * dz);
      var hx = (W * .5 + 40) * Z[Z.length - 1], j0 = Math.ceil((xa - cx + hx) / M), j1 = Math.ceil((cx + hx - xa) / M); for (var j = -j0; j <= j1; j++) X.push(xa + j * M);
      g1 = x.createLinearGradient(0, 0, 0, H); [[0, 0], [.16, .1], [yT / H * .82, .34], [Math.min(.9, yT / H + .06), .62], [1 - (1 - yT / H) * .42, .5], [1, 0]].forEach(function (s) { g1.addColorStop(Math.max(0, Math.min(1, s[0])), 'rgba(10,78,160,' + s[1] + ')'); });
      g2 = [.05, .11, .19].map(function (k) { var g = x.createLinearGradient(0, 0, 0, H); [[0, 0], [.3, 1], [1 - (1 - yT / H) * .6, 1], [1, 0]].forEach(function (s) { g.addColorStop(Math.max(0, Math.min(1, s[0])), 'rgba(10,78,160,' + (s[1] * k).toFixed(3) + ')'); }); return g; });
    }
    function fuka(X1, z, t) {                              // その場所の沈み（z=1 での長さ）
      var dx = X1 < xa ? xa - X1 : X1 > xb ? X1 - xb : 0, dz = (z - 1) * F, q = Math.sqrt(dx * dx + dz * dz) / lam, h = (S + ofs) * (1 + q) * Math.exp(-q);
      if (yubi.a) { var ax = X1 - yubi.x, az = (z - yubi.z) * F, u = Math.sqrt(ax * ax + az * az) / (lam * .8); h += yubi.a * (1 + u) * Math.exp(-u); }
      for (var i = 0; i < wa.length; i++) { var w = wa[i], s = (t - w.t) / 1000; if (s <= 0) continue; var bx = w.x === null ? dx : Math.abs(X1 - w.x), bz = (z - w.z) * F, v = (Math.sqrt(bx * bx + bz * bz) - s * 760) / 74; h += w.a * -v * Math.exp(.5 - v * v / 2) * Math.exp(-s * 3.4); }
      return h;
    }
    function kaku(t) {
      var nz = Z.length, nx = X.length, i, j, P = [], y0; x.clearRect(0, 0, W, H);
      for (i = 0; i < nz; i++) { var z = Z[i], a = []; for (j = 0; j < nx; j++) { var h = fuka(X[j], z, t); a.push([cx + (X[j] - cx) / z, yH + (f + h) / z, h]); } P.push(a); }
      // 面：沈んでいる所だけ、傾きに合わせて3段の薄い藍
      var iro = [[], [], []];
      for (i = nz - 2; i >= 0; i--) for (j = 0; j < nx - 1; j++) { var A = P[i][j], B = P[i][j + 1], C = P[i + 1][j + 1], D = P[i + 1][j]; if (B[0] < 0 || A[0] > W) continue; var s = ((B[2] - A[2] + C[2] - D[2]) * .5 + (A[2] + B[2] - C[2] - D[2]) * .5) / M, m = Math.abs((A[2] + B[2] + C[2] + D[2]) / 4), n = s > .16 ? 2 : s > .07 ? 1 : m > 2.4 ? 0 : -1; if (n >= 0) iro[n].push(A, B, C, D); }
      g2.forEach(function (c1, n) { var q = iro[n]; if (!q.length) return; x.fillStyle = c1; x.beginPath(); for (var k = 0; k < q.length; k += 4) { x.moveTo(q[k][0], q[k][1]); x.lineTo(q[k + 1][0], q[k + 1][1]); x.lineTo(q[k + 2][0], q[k + 2][1]); x.lineTo(q[k + 3][0], q[k + 3][1]); x.closePath(); } x.fill(); });
      x.strokeStyle = g1; x.lineJoin = 'round';
      for (i = 0; i < nz; i++) { x.lineWidth = Math.min(2.2, .55 + .6 / Z[i]); x.beginPath(); for (j = 0; j < nx; j++) { y0 = P[i][j]; if (j) x.lineTo(y0[0], y0[1]); else x.moveTo(y0[0], y0[1]); } x.stroke(); }
      x.lineWidth = 1.1; x.beginPath(); for (j = 0; j < nx; j++) for (i = 0; i < nz; i++) { y0 = P[i][j]; if (i) x.lineTo(y0[0], y0[1]); else x.moveTo(y0[0], y0[1]); } x.stroke();
    }
    function koma1(t) {
      var tsuzuku = false;
      if (t0 >= 0) { var u = (t - t0) / 800; ofs = hazumi(u) * S; if (u >= 1) { ofs = 0; t0 = -1; } else tsuzuku = true; dai.style.transform = ofs ? 'translateY(' + ofs.toFixed(2) + 'px)' : ''; }
      if (yubi.t) { var v = (t - yubi.t) / 500; yubi.a = v >= 1 ? 0 : yubi.a0 * (1 - Math.min(1, v / .5)) * Math.cos(Math.PI * Math.min(1, v / .5)) + (v < .5 ? 0 : 0); if (v < 1) tsuzuku = true; else yubi.t = 0; }
      else if (Math.abs(yubi.mokuteki - yubi.a) > .05) { yubi.a += (yubi.mokuteki - yubi.a) * .16; tsuzuku = true; }
      wa = wa.filter(function (w) { return t - w.t < 1500; }); if (wa.length) tsuzuku = true;
      if (mieru) kaku(t); return tsuzuku && mieru;
    }
    function hajiku(xx) { if (!yuke()) return; t0 = performance.now(); wa.push({ x: null, z: 1, a: S * .28, t: t0 + 240 }, { x: null, z: 1, a: -S * .28, t: t0 + 520 }); hataraku(koma1); }
    function basho(e) { var r = c.getBoundingClientRect(), y = e.clientY - r.top, z = f / Math.max(12, y - yH); return { x: cx + (e.clientX - cx) * z, z: Math.max(zf * .9, Math.min(1.7, z)), naka: y > f * .2 && y < H }; }
    oya.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !yuke()) return; var b = basho(e); if (b.naka) { yubi.x = b.x; yubi.z = b.z; yubi.t = 0; yubi.mokuteki = 12; } else yubi.mokuteki = 0; hataraku(koma1); });
    oya.addEventListener('pointerleave', function () { if (!yubi.mokuteki) return; yubi.mokuteki = 0; hataraku(koma1); });
    oya.addEventListener('click', function (e) { if (!yuke() || e.target.closest('a,button,summary,input') || String(getSelection())) return; if (e.target.closest('h1')) return hajiku(); var b = basho(e); if (b.naka) { wa.push({ x: b.x, z: b.z, a: 12, t: performance.now() }); hataraku(koma1); } });
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { mieru = l[l.length - 1].isIntersecting; if (mieru) hataraku(koma1); }).observe(c);
    var api = { hazumu: hajiku, kaku: function () { hakaru(); kaku(performance.now()); }, el: c };
    api.kaku(); addEventListener('resize', api.kaku); d.addEventListener('ks:ugoki', function () { t0 = -1; ofs = 0; wa = []; yubi.a = yubi.mokuteki = 0; dai.style.transform = ''; api.kaku(); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(api.kaku);
    return api;
  };

  /* ── 糸：1本。乗っている言葉の幅だけたわむ ──
     TOBU.ito(乗る要素, {shizumi, hashi 画面の端まで引く}) → {hazumu()} */
  TOBU.ito = function (el, o) {
    o = o || {}; var NS = 'http://www.w3.org/2000/svg', s = d.createElementNS(NS, 'svg'), p = d.createElementNS(NS, 'path'), oya = el.parentNode, S, W, a, b, y, t0 = -1, ofs = 0;
    s.setAttribute('class', 'ito'); s.setAttribute('aria-hidden', 'true'); s.appendChild(p); if (getComputedStyle(oya).position === 'static') oya.style.position = 'relative'; oya.appendChild(s);
    function hakaru() {
      el.style.transform = ''; var r = el.getBoundingClientRect(), q = oya.getBoundingClientRect(); S = o.shizumi || (semai() ? 8 : 16); W = root.clientWidth; a = r.left; b = Math.min(W, r.right); y = 0;
      s.style.left = -q.left + 'px'; s.style.width = W + 'px'; s.style.top = r.bottom - q.top + (o.aida || 0) + 'px'; s.style.height = '1px'; kaku();
    }
    function kaku() { var h = S + ofs, w = Math.min(a, 160) || 24, w2 = Math.min(W - b, 160); w2 = Math.max(24, w2); p.setAttribute('d', 'M0 0H' + (a - w).toFixed(1) + 'C' + (a - w * .4).toFixed(1) + ' 0 ' + (a - w * .5).toFixed(1) + ' ' + h.toFixed(2) + ' ' + (a + w * .2).toFixed(1) + ' ' + h.toFixed(2) + 'H' + (b - w2 * .2).toFixed(1) + 'C' + (b + w2 * .5).toFixed(1) + ' ' + h.toFixed(2) + ' ' + (b + w2 * .4).toFixed(1) + ' 0 ' + (b + w2).toFixed(1) + ' 0H' + Math.max(W, b + w2)); }
    function koma1(t) { var u = (t - t0) / 800; ofs = hazumi(u) * S; if (u >= 1) { ofs = 0; t0 = -1; } el.style.transform = ofs ? 'translateY(' + ofs.toFixed(2) + 'px)' : ''; kaku(); return t0 >= 0; }
    function hajiku() { if (!yuke() || t0 >= 0) return; t0 = performance.now(); hataraku(koma1); }
    hakaru(); addEventListener('resize', hakaru); if (d.fonts && d.fonts.ready) d.fonts.ready.then(hakaru); addEventListener('load', hakaru);
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hajiku(); }); el.addEventListener('click', hajiku);
    return { hazumu: hajiku, hakaru: hakaru };
  };

  /* ── 開閉（details）── */
  d.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('summary'); if (!s || e.defaultPrevented) return; var t = s.parentNode, n = s.nextElementSibling;
    if (!t || t.tagName !== 'DETAILS' || !n || !n.animate || !yuke()) return; e.preventDefault(); if (n.getAnimations().length) return;
    if (!t.open) { t.open = true; var h = n.offsetHeight; n.style.overflow = 'clip'; n.animate([{ height: 0, easing: 'cubic-bezier(.25,.7,.4,1)' }, { height: h + 6 + 'px', offset: .56, easing: 'ease-in-out' }, { height: h - 6 + 'px', offset: .78, easing: 'ease-in-out' }, { height: h + 'px' }], { duration: 400 + Math.min(200, h * .2) }).onfinish = function () { n.style.overflow = ''; }; }
    else { n.style.overflow = 'clip'; t.classList.add('tojiru'); n.animate([{ height: n.offsetHeight + 'px' }, { height: 0 }], { duration: 250, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = function () { t.open = false; t.classList.remove('tojiru'); n.style.overflow = ''; }; }
  });

  /* ── 表：触れたマスへ枠が滑る。矢印キーで動き、Shift で広げ、写せる ──
     TOBU.hyou(.b-hyou の要素) → {erabu(行,列), utsusu(), hakaru(), ima} */
  TOBU.hyou = function (hako) {
    var tb = $('table', hako); if (!tb) return null; var w = tsukuru('span', 'h-waku', hako), ima = null, saki = null, api; w.setAttribute('aria-hidden', 'true'); hako.classList.add('ugoku');
    function M() { return $$('tr', tb).filter(function (r) { return r.offsetParent !== null || r.getClientRects().length; }).map(function (r) { return [].slice.call(r.cells); }); }
    function oku(a, b) { var q = hako.getBoundingClientRect(), r = a.getBoundingClientRect(), s = (b || a).getBoundingClientRect(), l = Math.min(r.left, s.left), t = Math.min(r.top, s.top); w.style.width = Math.max(r.right, s.right) - l + 'px'; w.style.height = Math.max(r.bottom, s.bottom) - t + 1 + 'px'; w.style.transform = 'translate(' + (l - q.left + hako.scrollLeft) + 'px,' + (t - q.top + hako.scrollTop) + 'px)'; w.style.opacity = 1; }
    function masu(p) { var m = M(); return p && m[p[0]] ? m[p[0]][p[1]] : null; }
    function basho(c) { var m = M(); for (var i = 0; i < m.length; i++) { var j = m[i].indexOf(c); if (j >= 0) return [i, j]; } return null; }
    function modosu() { var a = masu(ima); if (a) { oku(a, masu(saki)); shimesu(a); } else w.style.opacity = 0; }
    api = {
      ima: function () { return ima; },
      erabu: function (i, j, hirogeru) { var m = M(); i = Math.max(0, Math.min(m.length - 1, i)); j = Math.max(0, Math.min(m[i].length - 1, j)); if (hirogeru && ima) saki = [i, j]; else { ima = [i, j]; saki = null; } modosu(); (masu(saki) || masu(ima)).scrollIntoView({ block: 'nearest', inline: 'nearest' }); return masu(ima); },
      han: function () { var m = M(), b = saki || ima; if (!ima) return []; var r = []; for (var i = Math.min(ima[0], b[0]); i <= Math.max(ima[0], b[0]); i++) r.push(m[i].slice(Math.min(ima[1], b[1]), Math.max(ima[1], b[1]) + 1).map(function (c) { return c.innerText.replace(/\s+/g, ' ').trim(); })); return r; },
      utsusu: function () { return KS.utsusu(api.han().map(function (r) { return r.join('\t'); }).join('\n')); },
      hakaru: modosu, kesu: function () { ima = saki = null; modosu(); }
    };
    hako.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse' || semai()) return; var c = e.target.closest('td,th'); if (c && !ima) oku(c); });
    hako.addEventListener('pointerleave', modosu);
    hako.addEventListener('click', function (e) { if (e.target.closest('a,button') || String(getSelection())) return; var c = e.target.closest('td,th'), p = c && basho(c); if (p && root.clientWidth > 900) { api.erabu(p[0], p[1], e.shiftKey); TOBU.hazumu(w, 3); hako.focus({ preventScroll: true }); } });
    hako.addEventListener('keydown', function (e) {
      if (e.target !== hako || root.clientWidth <= 900) return; var k = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key], p = (e.shiftKey && saki) || ima;
      if (k) { e.preventDefault(); if (!p) api.erabu(1, 0); else api.erabu(p[0] + k[0], p[1] + k[1], e.shiftKey); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && ima && !String(getSelection())) { e.preventDefault(); api.utsusu().then(function () { TOBU.hazumu(w, 6); }, function () {}); }
      else if (e.key === 'Escape') api.kesu();
      else if (e.key === 'Enter' && ima) { var a = masu(ima).querySelector('a'); if (a) a.click(); }
    });
    hako.addEventListener('focusout', function (e) { if (!hako.contains(e.relatedTarget)) api.kesu(); }); addEventListener('resize', modosu);
    hako.tobuHyou = api; return api;
  };

  /* ── 決算の期限。日付は、日数の整数で持つ ── */
  function hi(y, m, n) { return Math.round(Date.UTC(y, m - 1, n) / 864e5); }
  function bun(n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; }
  function matsu(y, m) { return hi(y, m + 1, 1) - 1; }
  function shuku(y) {
    function dai(m, n) { return hi(y, m, 1 + ((8 - bun(hi(y, m, 1)).w) % 7) + (n - 1) * 7); } function bt(a) { return Math.floor(a + .242194 * (y - 1980)) - Math.floor((y - 1980) / 4); }
    var s = [hi(y, 1, 1), dai(1, 2), hi(y, 2, 11), hi(y, 2, 23), hi(y, 3, bt(20.8431)), hi(y, 4, 29), hi(y, 5, 3), hi(y, 5, 4), hi(y, 5, 5), dai(7, 3), hi(y, 8, 11), dai(9, 3), hi(y, 9, bt(23.2488)), dai(10, 2), hi(y, 11, 3), hi(y, 11, 23)];
    s.slice().forEach(function (n) { if (bun(n).w === 0) { var x = n + 1; while (s.indexOf(x) >= 0) x++; s.push(x); } });
    s.slice().forEach(function (n) { if (s.indexOf(n + 2) >= 0 && s.indexOf(n + 1) < 0 && bun(n + 1).w !== 0) s.push(n + 1); }); return s;
  }
  function yasumi(n) { var t = bun(n); return t.w === 0 || t.w === 6 || (t.m === 12 && t.d === 31) || (t.m === 1 && t.d <= 3) || shuku(t.y).indexOf(n) >= 0; }
  TOBU.kigen = function (tsuki, kyou) {                    // → [{na, shu 目安か期限, hi, moji, yasumi}]
    var k = kyou || window.__kyou || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), q = k.split('-').map(Number), ima = hi(q[0], q[1], q[2]);
    function moji(n) { var t = bun(n); return t.y + '年' + t.m + '月' + t.d + '日（' + '日月火水木金土'[t.w] + '）'; }
    for (var y = q[0] - 1; y <= q[0] + 1; y++) { var e = matsu(y, tsuki), u = matsu(y, tsuki + 3); if (u >= ima) return { kimatsu: e, dai: bun(e).y + '年' + tsuki + '月期', hyou: [{ na: '決算短信', shu: '目安', hi: e + 45 }, { na: '有価証券報告書', shu: '期限', hi: u }].map(function (r) { r.moji = moji(r.hi); r.yasumi = yasumi(r.hi); return r; }) }; }
  };

  /* ── 探す：式の欄に打つと、下へ候補が出る ── */
  function sagasu() {
    var f = $('[data-sagasu]'); if (!f) return; var ran = $('#sagasu', f), box = $('#kouho', f), kazu = $('[data-kazu]', f), ima = -1, tm = 0, ban = 0;
    function tojiru() { box.hidden = true; ran.setAttribute('aria-expanded', 'false'); ran.removeAttribute('aria-activedescendant'); ima = -1; }
    function dasu(html, n) { box.innerHTML = html; box.hidden = !html; ran.setAttribute('aria-expanded', String(!!html)); ima = -1; kazu.textContent = n === undefined ? '' : n ? n + '件' : '見つかりませんでした'; $$('a', box).forEach(function (a, i) { a.id = 'kh' + i; a.setAttribute('role', 'option'); a.setAttribute('aria-selected', 'false'); a.tabIndex = -1; }); }
    function erabu(i) { var l = $$('a', box); if (!l.length) return; if (l[ima]) l[ima].setAttribute('aria-selected', 'false'); ima = (i + l.length) % l.length; l[ima].setAttribute('aria-selected', 'true'); ran.setAttribute('aria-activedescendant', l[ima].id); l[ima].scrollIntoView({ block: 'nearest' }); }
    function kou(href, b, s) { return '<a href="' + href + '"><span>' + b + '</span><small>' + s + '</small></a>'; }
    function iro(s, q) { var n = KS.narasu(s), a = [], o = mu(s); q.split(/\s+/).filter(Boolean).forEach(function (g) { var i = n.indexOf(KS.narasu(g)); if (i >= 0) a.push([i, i + g.length]); }); if (!a.length) return o; a.sort(function (p, r) { return p[0] - r[0]; }); return mu(s.slice(0, a[0][0])) + '<i>' + mu(s.slice(a[0][0], a[0][1])) + '</i>' + mu(s.slice(a[0][1])); }
    function shiki(v) {                                    // = から始まる近道
      var m = v.normalize('NFKC'), t = /^=\s*期限\s*\(?\s*(\d{1,2})?/.exec(m), p = /^=\s*ページ\s*\(?\s*([^)]*)/.exec(m);
      if (t) { var n = t[1] ? +t[1] : 3; if (n < 1 || n > 12) return dasu('<p>決算の月を、1から12で入れてください。</p>'); var k = TOBU.kigen(n); return dasu(k.hyou.map(function (r) { return kou('close-faster.html#s5', '<b>' + r.na + '</b><small>' + k.dai + '・' + r.shu + '</small>', '<span class="kg">' + r.moji + '</span>' + (r.yasumi ? '<br>休日に当たります。' : '')); }).join(''), k.hyou.length); }
      if (p || /^=\s*$/.test(m) || (m[0] === '=' && !t)) {
        if (!p) { var kk = [['=期限(3)', '決算の期限'], ['=ページ(決算)', 'ページの名前']]; return dasu(kk.map(function (r) { return '<a href="#" data-shiki="' + r[0] + '"><b class="kg">' + r[0] + '</b><small>' + r[1] + '</small></a>'; }).join('')); }
        var q = KS.narasu(p[1].trim()), l = $$('#menyu li a').filter(function (a) { return !q || KS.narasu(a.textContent).indexOf(q) >= 0; }).slice(0, 12); return dasu(l.map(function (a) { return kou(a.getAttribute('href'), '<b>' + mu(a.textContent) + '</b>', mu((a.closest('.n-kumi').querySelector('h3') || {}).textContent || '')); }).join('') || '<p>その名前のページは、ありません。</p>', l.length);
      }
    }
    function yaru() {
      var v = ran.value.trim(), k = ++ban; if (!v) { tojiru(); kazu.textContent = ''; return; } if (/^[=＝]/.test(v)) return shiki(v);
      KS.sagasu(v, 12).then(function (l) { if (k !== ban || d.activeElement !== ran) return; dasu(l.map(function (r) { return kou(r.href, '<b>' + iro(r.setsu, v) + '</b><small>' + mu(r.setsu === r.dai ? r.shurui : r.dai) + '</small>', iro(r.nuki, v)); }).join('') || '<p>見つかりませんでした。別の言葉でお試しください。</p>', l.length); }, function () { dasu('<p><a href="sitemap.html">サイトマップを見る</a></p>'); });
    }
    ran.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(yaru, 150); });
    ran.addEventListener('focus', function () { if (ran.value) yaru(); });
    ran.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!box.hidden) { e.preventDefault(); erabu(ima + (e.key === 'ArrowDown' ? 1 : ima < 0 ? 0 : -1)); } }
      else if (e.key === 'Escape') { if (!box.hidden) tojiru(); else { ran.value = ''; ran.blur(); } }
    });
    f.addEventListener('submit', function (e) { e.preventDefault(); if (d.activeElement !== ran && !ran.value) { ran.focus(); return; } var l = $$('a', box); if (ran.value && box.hidden) { yaru(); ran.focus(); return; } var a = l[Math.max(0, ima)]; if (a) a.click(); });
    box.addEventListener('mousedown', function (e) { e.preventDefault(); });
    box.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; var s = a.getAttribute('data-shiki'); if (s) { e.preventDefault(); ran.value = s; ran.focus(); yaru(); return; } setTimeout(function () { tojiru(); ran.blur(); }, 0); });
    f.addEventListener('focusout', function (e) { if (!f.contains(e.relatedTarget)) tojiru(); });
    addEventListener('keydown', function (e) { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((d.activeElement || {}).tagName || '')) { e.preventDefault(); ran.focus(); } });
  }

  /* ── 全ページの表 ── */
  function menyu() {
    var m = $('#menyu'), b = $('[data-menyu]'); if (!m || !b) return; var hyou = $('.n-hyou', m), w = tsukuru('span', 'n-waku', hyou), l = $$('.n-hyou a', m), hon = [$('main'), $('.ashi')], aita = false; w.setAttribute('aria-hidden', 'true');
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'n-dai'); m.inert = true; b.setAttribute('role', 'button'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-controls', 'menyu'); b.setAttribute('aria-expanded', 'false');
    function oku(a) { w.style.width = a.offsetWidth + 6 + 'px'; w.style.height = a.offsetHeight + 5 + 'px'; var q = hyou.getBoundingClientRect(), r = a.getBoundingClientRect(); w.style.transform = 'translate(' + (r.left - q.left - 3) + 'px,' + (r.top - q.top - 3) + 'px)'; w.style.opacity = 1; }
    function hiraku() { if (aita) return; aita = true; m.inert = false; root.classList.add('hiraita'); b.setAttribute('aria-expanded', 'true'); hon.forEach(function (x) { if (x) x.inert = true; }); var a = $('a[aria-current]', m) || l[0]; m.scrollTop = 0; a.focus({ preventScroll: true }); oku(a); if (yuke() && hon[0] && hon[0].animate && !TOP) hon[0].animate([{ transform: 'none' }, { transform: 'translateY(12px)' }], { duration: 250, easing: 'ease-in' }); }
    function tojiru(modosu) { if (!aita) return; aita = false; root.classList.remove('hiraita'); m.inert = true; b.setAttribute('aria-expanded', 'false'); hon.forEach(function (x) { if (x) x.inert = false; }); if (modosu !== false) b.focus({ preventScroll: true }); if (hon[0] && !TOP) TOBU.hazumu(hon[0], 12, 500); }
    TOBU.menyu = { hiraku: hiraku, tojiru: tojiru };
    b.addEventListener('click', function (e) { e.preventDefault(); if (aita) tojiru(); else hiraku(); }); b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    $('[data-menyu-toji]', m).addEventListener('click', function () { tojiru(); });
    m.addEventListener('pointerover', function (e) { var a = e.target.closest('.n-hyou a'); if (a) oku(a); }); m.addEventListener('focusin', function (e) { var a = e.target.closest('.n-hyou a'); if (a) oku(a); });
    m.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && (a.getAttribute('aria-current') === 'page' || a.hash && a.pathname === location.pathname)) { if (!a.hash) e.preventDefault(); tojiru(); } });
    addEventListener('keydown', function (e) {
      if (!aita) return; if (e.key === 'Escape') { e.preventDefault(); tojiru(); return; }
      var a = d.activeElement, k = $$('.n-kumi', m).map(function (x) { return $$('a', x); }), c = -1, r = -1; k.forEach(function (x, i) { var j = x.indexOf(a); if (j >= 0) { c = i; r = j; } }); if (c < 0) return;
      var s = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!s) return; e.preventDefault(); c = Math.max(0, Math.min(k.length - 1, c + s[0])); r = Math.max(0, Math.min(k[c].length - 1, r + s[1])); k[c][r].focus();
    });
  }

  /* ── 入力：枠が、次のマスへ跳ぶ。検査と下書きは KS.fomu ── */
  TOBU.nyuuryoku = function (f, o) {
    if (!f || f.tobuNyuuryoku) return f && f.tobuNyuuryoku; o = o || {}; var w = tsukuru('span', 'h-waku f-waku', f), ran = $$('.f-hako :is(input,textarea)', f); w.setAttribute('aria-hidden', 'true'); f.classList.add('ugoku');
    function oku(e) { var q = f.getBoundingClientRect(), r = e.getBoundingClientRect(); w.style.width = r.width + 4 + 'px'; w.style.height = r.height + 4 + 'px'; w.style.transform = 'translate(' + (r.left - q.left - 2) + 'px,' + (r.top - q.top - 2) + 'px)'; w.style.opacity = 1; }
    function kaita(e) { e.parentNode.classList.toggle('kaita', !!e.value.trim() && e.getAttribute('aria-invalid') !== 'true'); }
    f.addEventListener('focusin', function (e) { if (ran.indexOf(e.target) >= 0) { oku(e.target); shimesu(e.target); TOBU.hazumu(w, 6); } else w.style.opacity = 0; }); f.addEventListener('focusout', function (e) { if (!f.contains(e.relatedTarget)) w.style.opacity = 0; });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (ran.indexOf(d.activeElement) >= 0) oku(d.activeElement); }); ran.forEach(function (e) { ro.observe(e); }); }
    ran.forEach(function (e, i) { e.addEventListener('keydown', function (k) { if (k.key !== 'Enter' || k.isComposing || e.tagName === 'TEXTAREA' || i === ran.length - 1) return; k.preventDefault(); ran[i + 1].focus(); }); });
    var g = KS.fomu(f, { kawatta: function (s) { ran.forEach(kaita); if (o.kawatta) o.kawatta(s); }, machigai: function (e, m) { kaita(e); if (o.machigai) o.machigai(e, m); }, naotta: function (e) { kaita(e); if (o.naotta) o.naotta(e); }, haitta: function (u) { ran.forEach(kaita); TOBU.hazumu(ran[0].parentNode, 6); if (o.haitta) o.haitta(u); }, okutta: function (v) { setTimeout(function () { TOBU.hazumu($('#askDone'), 12); }, 60); return o.okutta ? o.okutta(v) : undefined; } });
    f.tobuNyuuryoku = g; return g;
  };

  /* ── 始まり ── */
  function hajime() {
    menyu(); sagasu();
    function yoseru() { $$('.tb-nakama,.tb-oya').forEach(function (n) { var a = $('[aria-current]', n); if (a) n.scrollLeft = Math.round(a.getBoundingClientRect().left - n.getBoundingClientRect().left + n.scrollLeft); }); }
    yoseru(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(yoseru);
    var na = $('[data-noru]'); if (na) { var it = TOBU.ito(na, { shizumi: semai() ? 6 : 12 }); if (window.IntersectionObserver && !TOP) new IntersectionObserver(function (l, ob) { if (l[0].isIntersecting) { ob.disconnect(); it.hazumu(); } }, { threshold: 1 }).observe(na); }
    if (TOP) return;
    /* 頭の高さと、相談へ押す所の1か所（お問い合わせが画面の中にある間は、頭のボタンを引っこめる） */
    var ue = null; function okuru() { var y = scrollY > 24; if (y !== ue) { ue = y; root.classList.toggle('okutta', y); } } addEventListener('scroll', okuru, { passive: true }); okuru();
    var shuL = $$('.d-cta,#askForm,.r-acts a[href^="contact.html"],[data-shu]'), aru = [];
    if (shuL.length && window.IntersectionObserver) { var io = new IntersectionObserver(function (l) { l.forEach(function (e) { var i = aru.indexOf(e.target); if (e.isIntersecting && i < 0) aru.push(e.target); if (!e.isIntersecting && i >= 0) aru.splice(i, 1); }); root.classList.toggle('toi-aru', !!aru.length); }); shuL.forEach(function (e) { io.observe(e); }); }
    /* 題と、いまの節 */
    var dai = $('.d-dai'), jibun = !!$('.d-atama[data-jibun]');
    /* 2行に割れた題は、文字の幅まで縮める（枠・網・糸が、文字にそろう） */
    function shimeru() { dai.style.width = ''; var l = dai.getBoundingClientRect().left, m = 0; $$('.nb', dai).forEach(function (n) { m = Math.max(m, n.getBoundingClientRect().right - l); }); if (m) dai.style.width = Math.ceil(m) + 1 + 'px'; }
    if (dai) { shimeru(); addEventListener('resize', shimeru); if (d.fonts && d.fonts.ready) d.fonts.ready.then(shimeru); }
    if (dai && !jibun) {
      TOBU.utsuru(dai, true); var u = null;
      if (/^(gyoumu|gyoumu-ichiran|nashi)$/.test(shu)) u = TOBU.dai = TOBU.ami(dai); else if (/^(note|kansayaku)$/.test(shu)) u = TOBU.dai = TOBU.ito(dai, { aida: 10 });
      if (u && scrollY < 40) requestAnimationFrame(function () { u.hazumu(); });
    }
    /* 左の見出し：読んでいる節では画面にとどまり、読み終えた節では節の終わりに置いていく */
    var fushi = $$('.s2,.d-kanren').map(function (s) { return { s: s, h: $('.s-midashi', s) }; }).filter(function (x) { return x.h && x.h.parentNode === x.s; });
    function todomaru() { if (root.clientWidth <= 900) return; fushi.forEach(function (x) { var r = x.s.getBoundingClientRect(), n = r.top > 112 ? '' : r.bottom - 96 <= 112 + x.h.offsetHeight ? 'sugita' : 'ima'; if (n !== x.n) { x.n = n; x.s.classList.toggle('ima', n === 'ima'); x.s.classList.toggle('sugita', n === 'sugita'); } }); }
    KS.yomi(todomaru); addEventListener('scroll', todomaru, { passive: true }); addEventListener('resize', todomaru);
    var imaE = $('[data-ima]'), mae = null, namae = {}; $$('[data-mokuji] a[href^="#"]').forEach(function (a) { namae[decodeURIComponent(a.hash.slice(1))] = a.textContent.trim(); });
    KS.yomi(function (o) {
      var h = o.setsu && $('.s-midashi', o.setsu), k = h ? o.id || h.textContent : ''; if (k === mae) return; var hajimete = mae === null; mae = k;
      if (imaE) imaE.textContent = h ? '!' + (namae[o.id] || (h.firstChild && $$('.nb', h).map(function (n) { return n.textContent; }).join('')) || h.textContent).trim() : '';
      if (!jibun) TOBU.utsuru(h || dai, hajimete);
      var a = $('[data-mokuji] a[aria-current]'), ol = a && a.closest('ol'); if (ol && ol.scrollWidth > ol.clientWidth + 4) ol.scrollTo({ left: a.offsetLeft - ol.offsetLeft - 24, behavior: yuke() ? 'smooth' : 'auto' });
    });
    $$('.b-hyou').forEach(function (h) { if (!h.hasAttribute('data-jibun')) TOBU.hyou(h); });
    var f = $('#askForm'); if (f && !f.hasAttribute('data-jibun')) TOBU.nyuuryoku(f);
    d.addEventListener('ks:tobisaki', function (e) { var h = e.detail && (e.detail.matches('.s2') ? $('.s-midashi', e.detail) : e.detail.closest('summary,li,tr,section')); if (h) setTimeout(function () { TOBU.hazumu(h, 6); }, 200); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
