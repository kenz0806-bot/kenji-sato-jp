/* 案の全ページに共通の動き。window.MA に入る。使い方は kata/kimari.md
   MA.koma(f)      毎コマ呼ぶ。f(dt) が true を返すあいだだけ続く。止まったら MA.okosu() で起こす
   MA.Gyo          黒い行1本。高さを渡すと、字を平たくして左右いっぱい・高さいっぱいに組む
   MA.Kusari       行と行間の鎖。1か所が開くと、ほかの行がつぶれる。全体の高さは変わらない
   MA.Tsumi        積もる見出し（.tsumi の中の .tsu > .gyo + .aida）
   MA.Kabe         開け閉めの壁（.kabe の中の details.t） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, MA = window.MA = {};
  var hosoi = matchMedia('(max-width:820px)'), mausu = matchMedia('(hover:hover) and (pointer:fine)');
  function hasami(x, a, b) { return x < a ? a : x > b ? b : x; }
  function maze(a, b, t) { return a + (b - a) * t; }
  function yawaraka(t) { return t * t * (3 - 2 * t); }
  function ugoki() { return !KS || KS.ugoki(); }
  MA.hosoi = function () { return hosoi.matches; }; MA.hasami = hasami; MA.maze = maze; MA.yawaraka = yawaraka; MA.ugoki = ugoki;

  // ── 1本だけの時計。だれも動いていなければ止まる ─────────────────
  var shigoto = [], hashiru = false, mae = 0;
  function susumu(dt) { var z = false; for (var i = 0; i < shigoto.length; i++) if (shigoto[i](dt)) z = true; return z; }
  function kuru(t) { hashiru = false; if (d.hidden) return; var dt = hasami((t - mae) / 1000, .001, .04); mae = t; if (susumu(dt)) okosu(); }
  function okosu() { if (hashiru || window.__manual) return; hashiru = true; var n = performance.now(); if (n - mae > 50) mae = n - 16; requestAnimationFrame(kuru); }
  MA.koma = function (f) { shigoto.push(f); okosu(); return f; }; MA.okosu = okosu;
  window.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumu(dt || 1 / 60); };
  d.addEventListener('visibilitychange', function () { if (!d.hidden) okosu(); });

  // ── 黒い行1本 ─────────────────────────────
  var UE = .104, TAKASA = .934;                                  // 字の上の空きと、字の高さ（100px で組んだときの割合）
  function nigasu(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function kumu(s) { return nigasu(s).replace(/[、。，．」』）]/g, '<span class="y">$&</span>').replace(/[「『（]/g, '<span class="yo">$&</span>').replace(/・/g, '<span class="n">・</span>'); }
  // hako 入れ物、dan 段の配列（['ご用意いただくものと、','お手元に残るもの']）、tsuzuki 続きに入れる語の配列
  function Gyo(hako, dan, tsuzuki) {
    this.hako = hako; this.el = []; this.ws = []; this.x = 0; this.v = 0; this.k = -1; this.ma = 0;   // ma は行の下の空き
    for (var i = 0; i < dan.length; i++) {
      var e = d.createElement('span'); e.className = 'hira'; e.setAttribute('aria-hidden', 'true');
      e.innerHTML = '<span>' + kumu(dan[i]) + '</span>' + (i ? '' : dan.slice(1).map(function (s) { return '<span>' + kumu(s) + '</span>'; }).join('') + (tsuzuki || []).map(function (s) { return '<span class="t">' + kumu(s) + '</span>'; }).join(''));
      hako.appendChild(e); this.el.push(e);
    }
  }
  Gyo.prototype.hakaru = function (W) {
    this.W = W; this.ws = this.el.map(function (e) { return Array.prototype.map.call(e.children, function (c) { return c.offsetLeft + c.offsetWidth; }); }); this.k = -1;
    return this;
  };
  // h 行の高さ、lh 立っているときの1段の高さ。動いているあいだは true
  Gyo.prototype.egaku = function (h, dt, lh) {      // this.hitotsu なら、1段目に続きの語を入れない
    var L = this.el.length, ug = false; if (this.ma) h -= Math.min(this.ma, h * .12); lh = lh || h / L;
    for (var i = 0; i < L; i++) {
      var hi = L === 1 ? h : i ? hasami(h - i * lh, 0, lh) : Math.min(h, lh), ws = this.ws[i], sx, y = i * lh; if (!ws || !ws.length) continue;
      if (i) sx = this.W / ws[0];
      else {
        var ii = 1.9 * hi / 100, k = 0, s = 1e9;
        for (var j = 0; j < (this.hitotsu ? 1 : ws.length); j++) { var q = Math.abs(Math.log(this.W / ws[j] / ii)) - (j === this.k ? .1 : 0); if (q < s) { s = q; k = j; } }
        var t = Math.log(this.W / ws[k]);
        if (this.k < 0 || !dt || !ugoki()) { this.x = t; this.v = 0; }
        else { var n = Math.ceil(dt / .008), q2 = dt / n; for (var m = 0; m < n; m++) { this.v += (300 * (t - this.x) - 31 * this.v) * q2; this.x += this.v * q2; } if (Math.abs(t - this.x) < .0006 && Math.abs(this.v) < .004) { this.x = t; this.v = 0; } else ug = true; }
        this.k = k; sx = Math.exp(this.x);
      }
      var suki = Math.min(5, 1 + hi * .03), sy = Math.max(0, hi - suki) / (TAKASA * 100), e = this.el[i];
      var tr = 'translate(' + (-2 * sx).toFixed(2) + 'px,' + (y + suki / 2 - UE * 100 * sy).toFixed(2) + 'px) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      if (e._t !== tr) { e._t = tr; e.style.transform = tr; e.style.visibility = hi < 1.2 ? 'hidden' : ''; }
    }
    return ug;
  };
  MA.Gyo = Gyo;

  // ── 行と行間の鎖 ─────────────────────────────
  // 行 j の下に行間 j がある。c は行間の中心、g は行間の幅。上の端と下の端は動かないので、行の高さと行間の合計はいつも T
  function Kusari(n) {
    this.n = n; this.T = 0; var A = Float64Array;
    this.c = new A(n); this.v = new A(n); this.m = new A(n); this.g = new A(n); this.gv = new A(n); this.G = new A(n);
    this.h0 = new A(n); this.hv = new A(n); this.hn = new A(n); this.hm = new A(n); this.kata = new A(n).fill(1); this.r = new A(n); this.y = new A(n);
    this.kr = 2000; this.kf = 220; this.kg = 150; this.sh = .8; this.ug = false;      // sh は、いちばん平たい高さを、どこまで割ってよいか
  }
  Kusari.prototype.oku = function (T, h0, hm, kata) {              // 閉じた形から始める
    this.T = T; var y = 0, s = 0, i; for (i = 0; i < this.n; i++) s += h0[i];
    for (i = 0; i < this.n; i++) { this.h0[i] = this.hn[i] = h0[i] * T / s; this.hm[i] = hm[i]; if (kata) this.kata[i] = kata[i]; y += this.h0[i]; this.c[i] = this.m[i] = y; this.v[i] = this.g[i] = this.gv[i] = this.G[i] = this.hv[i] = 0; }
    this.hakaru(); return this;
  };
  Kusari.prototype.hakaru = function () {
    var ue = 0; for (var i = 0; i < this.n; i++) { var c = i === this.n - 1 ? this.T - this.g[i] / 2 : this.c[i]; this.y[i] = ue; this.r[i] = c - this.g[i] / 2 - ue; ue = c + this.g[i] / 2; }
  };
  Kusari.prototype.susumu = function (dt) {
    var n = this.n, N = Math.max(1, Math.ceil(dt * 480)), q = dt / N, i, k, ug = false, r = this.r, P = this._p || (this._p = new Float64Array(n));
    for (k = 0; k < N; k++) {
      for (i = 0; i < n; i++) {
        this.gv[i] += (this.kg * (this.G[i] - this.g[i]) - 1.62 * Math.sqrt(this.kg) * this.gv[i]) * q; this.g[i] = Math.max(0, this.g[i] + this.gv[i] * q);
        this.hv[i] += (170 * (this.hn[i] - this.h0[i]) - 24 * this.hv[i]) * q; this.h0[i] += this.hv[i] * q;
      }
      this.hakaru();
      for (i = 0; i < n; i++) P[i] = this.kata[i] * ((this.h0[i] - this.hm[i]) / Math.max(.5, r[i] - this.hm[i]) - 1);
      for (i = 0; i < n - 1; i++) { this.v[i] += (this.kr * (P[i] - P[i + 1]) + this.kf * (this.m[i] - this.c[i]) - 52 * this.v[i]) * q; this.c[i] += this.v[i] * q; }
      for (i = 0; i < n - 1; i++) { var ue = (i ? this.c[i - 1] + this.g[i - 1] / 2 : 0) + this.hm[i] * this.sh + this.g[i] / 2; if (this.c[i] < ue) { this.c[i] = ue; if (this.v[i] < 0) this.v[i] = 0; } }
      for (i = n - 2; i >= 0; i--) { var st = (i === n - 2 ? this.T - this.g[n - 1] : this.c[i + 1] - this.g[i + 1] / 2) - this.hm[i + 1] * this.sh - this.g[i] / 2; if (this.c[i] > st) { this.c[i] = st; if (this.v[i] > 0) this.v[i] = 0; } }
    }
    this.hakaru(); for (i = 0; i < n; i++) if (Math.abs(this.v[i]) > .6 || Math.abs(this.gv[i]) > .6 || Math.abs(this.G[i] - this.g[i]) > .25 || Math.abs(this.hv[i]) > .6) ug = true;
    return (this.ug = ug);
  };
  Kusari.prototype.ochitsuku = function () { for (var i = 0; i < 400 && this.susumu(1 / 60); i++); };
  MA.Kusari = Kusari;

  // ── 積もる見出し ─────────────────────────────
  // 位置は CSS の sticky。ここでは、行の高さ（つぶれ具合）と、触れたときのふくらみだけを決める
  function wakeru(el, na) { var s = (el.getAttribute(na) || '').split('|').filter(Boolean); return s.length ? s : [el.textContent.trim()]; }
  function Tsumi(oya) {
    var T = this; this.oya = oya; this.r = []; this.atari = -1; this.shita = null; this.f = this.fv = this.fn = this.fy = 0;      // f は、積もりが目次になる度合い
    oya.querySelectorAll('.tsu').forEach(function (s) {
      var g = s.querySelector('.gyo'), a = s.querySelector('.aida'), o = g && g.querySelector('.gyo-oshi'); if (!g || !a || !o) return;
      var k = d.createElement('span'); k.className = 'gyo-hako'; k.setAttribute('aria-hidden', 'true'); o.appendChild(k);
      T.r.push({ g: g, a: a, o: o, k: k, H: 0, D: 0, L: 1, b: 0, bv: 0, bn: 0, Y: 0, h: 0, gyo: null });
    });
    this.ki = oya.querySelector('.shuyaku'); this.atama = oya.querySelector('.d-atama');
    root.style.setProperty('--n', this.r.length || 1); this.kumitate(); this.tsunagu();
  }
  Tsumi.prototype.kumitate = function () {                       // 段の割り方は、広い画面と狭い画面で違う
    var sp = this.sp = hosoi.matches;
    this.r.forEach(function (x) { x.k.textContent = ''; var dan = wakeru(x.g, sp ? 'data-sp' : 'data-pc'); x.L = dan.length; x.gyo = new Gyo(x.k, dan, (x.g.getAttribute('data-tsuzuki') || '').split('|').filter(Boolean)); });
    this.hakaru();
  };
  Tsumi.prototype.hakaru = function () {
    var N = this.r.length, W = this.oya.clientWidth, y0 = scrollY, T = this; if (!N) return;
    this.vh = root.clientHeight; this.a = (d.getElementById('atama') || { offsetHeight: 0 }).offsetHeight; var cs = getComputedStyle(root);
    this.h2 = parseFloat(cs.getPropertyValue('--h2')) || 40;
    this.r.forEach(function (x, i) { x.H = x.g.offsetHeight; x.D = x.a.getBoundingClientRect().top + y0 - x.H; x.gyo.hakaru(W); var c = getComputedStyle(x.g); if (!i) { T.u = (parseFloat(c.bottom) + x.H) / N; T.C = parseFloat(c.marginBottom) + x.H; } });
    if (!(this.u > 0)) this.u = 18; this.MB = this.oya.getBoundingClientRect().bottom + y0; this.nashi = this.oya.getAttribute('data-hajime') === 'nashi';
    // 最初の画面では、題の下の残りを、行の壁にする
    var E1 = N * this.u, e = this.atama && this.atama.lastElementChild, aki = 0, h = this.oya.getAttribute('data-hajime'); this.E0 = E1; this.g0 = 0;
    if (e && h !== '0' && !this.nashi) { var soko = 0; Array.prototype.forEach.call(this.atama.children, function (c) { soko = Math.max(soko, c.getBoundingClientRect().bottom + y0); }); aki = this.vh - soko - (this.sp ? 22 : 40); this.E0 = hasami(aki, E1, this.vh * (h ? +h : .5)); }
    if (this.ki) { var t = this.ki.firstElementChild, g = Math.max(t ? t.scrollHeight : 0, this.sp ? 84 : 108) + 0; t.style.height = 'auto'; g = Math.max(t.offsetHeight + (this.sp ? 36 : 56), this.sp ? 92 : 112); if (this.E0 - g > E1 * 1.05) { this.g0 = g; t.style.height = g + 'px'; } else t.style.height = ''; }
    okosu();
  };
  Tsumi.prototype.egaku = function (dt) {
    var r = this.r, N = r.length, y = scrollY, vh = this.vh, a = this.a, u = this.u, i, ug = false; if (!N || root.classList.contains('shizuka')) return false;
    if (Math.abs(this.fn - this.f) > .002 || Math.abs(this.fv) > .01) { var nf = Math.ceil(dt / .008), qf = dt / nf; for (var l = 0; l < nf; l++) { this.fv += (210 * (this.fn - this.f) - 25 * this.fv) * qf; this.f += this.fv * qf; } ug = true; } else this.f = this.fn;
    var E1 = N * u, t = yawaraka(hasami(y / (vh * .55), 0, 1)), g = this.g0 * (1 - yawaraka(hasami(y / (vh * .34), 0, 1))), E = maze(this.E0, E1, t) - g, f = this.f, ka = this.ki ? hasami(+this.ki.getAttribute('data-ato') || 0, 0, N - 1) : -1;
    if (f > .001) E = maze(E, Math.max(E, N * Math.min(44, (vh - a) * .8 / N)), f);
    var c = -1; for (i = 0; i < N; i++) { var ue = a + i * u, st = vh - (N - i) * u; c += hasami((st - (r[i].D - y)) / Math.max(1, st - ue), 0, 1); }
    var emin = this.sp ? 4 : Math.min(u, 12), sw = 0, w = this._w || (this._w = []), e = this._e || (this._e = []);
    for (i = 0; i < N; i++) {
      var x = r[i]; if (Math.abs(x.bn - x.b) > .002 || Math.abs(x.bv) > .01) { var n = Math.ceil(dt / .008), q = dt / n; for (var k = 0; k < n; k++) { x.bv += (260 * (x.bn - x.b) - 24 * x.bv) * q; x.b += x.bv * q; } ug = true; } else x.b = x.bn;
      w[i] = (this.sp ? maze(hasami(2 - Math.abs(i - c), 0, 1) + .02, 1, Math.max(1 - t, f)) : 1) + Math.max(0, x.b) * (this.sp ? 3 : 1.4 + .3 * N) * (1 - f); sw += w[i];
    }
    for (i = 0; i < N; i++) e[i] = emin + (E - N * emin) * w[i] / sw;
    var zure = Math.min(0, this.MB - y - this.C - a), ueY = a + zure, sita = this.nashi ? -Math.max(0, E1 - Math.max(0, y)) : 0, bot = this._b || (this._b = []);
    for (i = N - 1; i >= 0; i--) { sita += e[i] + (i === ka ? g : 0); bot[i] = vh - sita; }
    for (i = 0; i < N; i++) { r[i].Y = Math.min(Math.max(r[i].D - y, ueY), bot[i]); ueY += e[i]; }
    for (i = 0; i < N; i++) {
      var z = r[i], S = Math.min(hasami(z.D - y, a + i * u, vh - (N - i) * u), this.MB - y - this.C + i * u), sh = bot[i] + e[i];
      var h = Math.min(z.H, sh - z.Y, Math.max(this.h2, z.D + z.H - y - z.Y)); if (i < N - 1) h = Math.min(h, r[i + 1].Y - z.Y); h = Math.max(h, e[i]); z.h = h;
      var tr = Math.abs(z.Y - S) > .05 ? 'translate3d(0,' + (z.Y - S).toFixed(2) + 'px,0)' : '', m = Math.max(0, z.b) * Math.min(8, h * .22);
      if (z._tr !== tr) z.g.style.transform = z._tr = tr; var hs = h.toFixed(2) + 'px'; if (z._h !== hs) z.k.style.height = z._h = hs; var ms = m.toFixed(1) + 'px'; if (z._m !== ms) z.k.style.setProperty('--m', z._m = ms);
      var dan = z.L > 1 && f > .02, ha = h - Math.max(m, 7 * f); z.gyo.hitotsu = dan && f > .4;
      if (z.Y < vh + 5 && z.Y + h > -5 && z.gyo.egaku(ha, dt, dan ? maze(z.H / z.L, ha / z.L, f) : z.H / z.L)) ug = true;
      if (i === ka && this.ki) { var s = this.ki.style; if (g < 1) s.visibility = 'hidden'; else { s.visibility = 'visible'; s.top = (z.Y + h).toFixed(2) + 'px'; s.height = g.toFixed(2) + 'px'; this.ki.firstElementChild.style.transform = 'translateY(' + ((g - this.g0) / 2).toFixed(2) + 'px)'; } }
    }
    this.c = c; return ug;
  };
  // 平たくなった行に触れると、その行だけがふくらみ、ほかの行がその分つぶれる
  Tsumi.prototype.sagasu = function (py) { for (var i = this.r.length - 1; i >= 0; i--) { var x = this.r[i]; if (py >= x.Y && py < x.Y + x.h) return x.h - 0 < Math.max(40, this.h2 - 2) || this.E0 > this.r.length * this.u + 1 && scrollY < this.vh * .3 ? i : -1; } return -1; };
  Tsumi.prototype.fureru = function (i) { if (i === this.atari) return; this.atari = i; this.r.forEach(function (x, j) { x.bn = i === j ? 1 : 0; }); okosu(); };
  // 指で積もりに触れると、全部の行が押せる厚みにふくらんで、目次になる。選ぶか、送るか、ほかに触れると、また積もる
  Tsumi.prototype.mokuji = function (on, i) { var T = this; this.fn = on ? 1 : 0; this.fy = scrollY; this.fureru(on ? i : -1); clearTimeout(this.toji); if (on) this.toji = setTimeout(function () { T.mokuji(false); }, 7000); if (!ugoki()) { this.f = this.fn; this.fv = 0; } okosu(); };
  Tsumi.prototype.tsunagu = function () {
    var T = this;
    addEventListener('scroll', function () { if (T.fn && Math.abs(scrollY - T.fy) > 30) T.mokuji(false); }, { passive: true });
    addEventListener('click', function (e) { if (T.fn && e.detail && !(e.target.closest && e.target.closest('.gyo-hako'))) { e.preventDefault(); e.stopPropagation(); T.mokuji(false); } }, true);
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') T.fureru(e.target.closest && e.target.closest('.gyo-hako') ? T.sagasu(e.clientY) : -1); }, { passive: true });
    d.addEventListener('mouseleave', function () { T.fureru(-1); });
    this.r.forEach(function (x, i) {
      x.o.addEventListener('focus', function () { if (x.o.matches(':focus-visible')) T.fureru(i); }); x.o.addEventListener('blur', function () { T.fureru(-1); });
      x.o.addEventListener('click', function (e) { if (mausu.matches || !e.detail) return; if (!T.fn && x.h < 40) { e.preventDefault(); T.mokuji(true, i); } else if (T.fn) T.mokuji(false); });
    });
  };
  MA.Tsumi = Tsumi;

  // ── 開け閉めの壁 ─────────────────────────────
  // 中の details.t が黒い行と黄の行間になる。高さは、いちばん長い答えが開いたときに合わせて先に取るので、下の文は動かない
  function Kabe(el) {
    var K = this; this.el = el; el.classList.add('kabe'); this.aki = -1; this.t = [];
    el.querySelectorAll(':scope>.t').forEach(function (t, i) {
      var s = t.querySelector('summary'), n = t.querySelector('.t-naka'), o = d.createElement('div'); o.className = 't-oku'; while (n.firstChild) o.appendChild(n.firstChild); n.appendChild(o);
      var x = { t: t, s: s, n: n, o: o, q: s.querySelector('.t-toi'), gyo: null, L: 1, full: 0 }; K.t.push(x);
      s.addEventListener('click', function (e) { e.preventDefault(); K.hiraku(K.aki === i ? -1 : i); });
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { K.nozoku(i); } }); s.addEventListener('pointerleave', function () { K.nozoku(-1); });
      s.addEventListener('focus', function () { if (s.matches(':focus-visible')) K.nozoku(i); }); s.addEventListener('blur', function () { K.nozoku(-1); });
      t.addEventListener('toggle', function () { if (t.open && K.aki !== i && x.shizuka !== true) K.hiraku(i); });
    });
    this.k = new Kusari(this.t.length + 1); this.k.sh = 1; this.kumitate(); this.f = MA.koma(function (dt) { return K.egaku(dt); });
  }
  Kabe.prototype.kumitate = function () { var sp = hosoi.matches; this.sp = sp; this.t.forEach(function (x) { x.s.querySelectorAll('.hira').forEach(function (e) { e.remove(); }); var dan = wakeru(x.q || x.s, sp ? 'data-sp' : 'data-pc'); x.L = dan.length; x.gyo = new Gyo(x.s, dan); x.gyo.ma = sp ? 9 : 5; }); this.hakaru(); };
  Kabe.prototype.hakaru = function () {
    var W = this.el.clientWidth, sp = this.sp, n = this.t.length, h0 = [], hm = [], sh = 0, sm = 0, mx = 0, aki = this.aki, K = this; if (!W) return; this.W = W;
    this.t.forEach(function (x) { x.gyo.hakaru(W); x.gyo.ws.forEach(function (a) { a.splice(1); }); var saidai = Math.max.apply(0, x.gyo.ws.map(function (a) { return a[0]; })), l = hasami(W / saidai * 100 / 1.3, sp ? 26 : 38, sp ? 44 : 66); var op = x.t.open; x.shizuka = true; x.t.open = true; x.full = x.o.offsetHeight; x.t.open = op; var hh = Math.max(45, l * x.L); h0.push(hh); hm.push(Math.max(44, sp ? 0 : 30 * x.L)); sh += hh; sm += hm[hm.length - 1]; mx = Math.max(mx, x.full); });
    setTimeout(function () { K.t.forEach(function (x) { x.shizuka = false; }); }, 0);
    var iru = sm + mx + 8, f = hasami(iru / sh, 1, sp ? 1.9 : 1.32), T = Math.max(iru, sh * f); for (var i = 0; i < n; i++) h0[i] *= f; h0.push(Math.max(1, T - sh * f)); hm.push(0);
    this.el.style.height = T + 'px'; var kt = h0.map(function () { return 1; }); kt[n] = .12; this.k.oku(T, h0, hm, kt); if (aki >= 0) { this.k.G[aki] = this.t[aki].full; this.t[aki].t.open = true; this.k.ochitsuku(); } this.T = T; this._mada = true; okosu();
  };
  Kabe.prototype.hiraku = function (i) {
    var m = this.aki; this.aki = i; if (i >= 0) this.t[i].t.open = true;
    for (var j = 0; j < this.t.length; j++) this.k.G[j] = j === i ? this.t[j].full : 0; this.nozoki = -1;
    if (!ugoki()) this.k.ochitsuku(); this._mada = true; okosu(); this.el.dispatchEvent(new CustomEvent('ma:hiraku', { bubbles: true, detail: { i: i, mae: m } }));
  };
  Kabe.prototype.nozoku = function (i) { for (var j = 0; j < this.t.length; j++) if (j !== this.aki) { this.k.G[j] = j === i ? (this.sp ? 6 : 9) : 0; if (j === i) this.t[j].t.open = true; } if (!ugoki()) this.k.ochitsuku(); this._mada = true; okosu(); };
  Kabe.prototype.egaku = function (dt) {
    if (!this.W) return false; var k = this.k, ug = k.ug || this._mada; if (!ug) return false; this._mada = false; ug = ugoki() ? k.susumu(dt) : false;
    for (var i = 0; i < this.t.length; i++) {
      var x = this.t[i]; x.t.style.transform = 'translateY(' + k.y[i].toFixed(2) + 'px)'; x.s.style.height = k.r[i].toFixed(2) + 'px'; x.n.style.height = Math.max(0, k.g[i]).toFixed(2) + 'px'; x.o.style.transform = 'translateY(' + ((k.g[i] - x.full) / 2).toFixed(2) + 'px)';
      if (x.gyo.egaku(k.r[i], dt)) ug = true; if (x.t.open && k.G[i] === 0 && k.g[i] < .3 && this.aki !== i) x.t.open = false;
    }
    this._mada = ug; return ug;
  };
  MA.Kabe = Kabe;

  // ── 箱いっぱいの平たい字（足の事務所名など）。<p data-hira><span>文</span></p> ─────
  MA.hira = function (el, bun, tsuzuki) { var g = new Gyo(el, bun, tsuzuki), f = function () { g.hakaru(el.clientWidth); g.egaku(el.clientHeight, 0); }; g.naosu = f; f(); if (window.ResizeObserver) new ResizeObserver(f).observe(el); d.addEventListener('ma:ji', f); return g; };

  // ── メニュー：全部のページを積んだ壁 ─────────────────────
  function Menyu(el, oshi) {
    var M = this; this.el = el; this.oshi = oshi; this.hako = el.querySelector('.me-kabe'); this.q = el.querySelector('#me-q'); this.kekka = el.querySelector('.me-kekka'); this.r = []; this.ima = -1; this.aki = false; this.hit = null; this.kaita = false;
    el.querySelectorAll('.me-gyo').forEach(function (li, i) {
      var a = li.querySelector('a'), t = li.querySelector('.me-dai').textContent.trim(), s = li.querySelector('.me-hito').textContent.trim(), o = d.createElement('p'); o.className = 'me-oku'; o.setAttribute('aria-hidden', 'true'); o.innerHTML = '<span></span>'; o.firstChild.textContent = s; li.appendChild(o);
      M.r.push({ li: li, a: a, o: o, t: t, s: s, na: a.getAttribute('data-p'), gyo: null }); if (li.hasAttribute('data-ima')) M.koko = i;
      a.addEventListener('focus', function () { if (a.matches(':focus-visible')) M.nerau(i); });
      a.addEventListener('click', function (e) { if (!mausu.matches && M.ima !== i && e.detail) { e.preventDefault(); M.nerau(i); } });
    });
    oshi.addEventListener('click', function (e) { e.preventDefault(); M.kaehei(!M.aki); }); oshi.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); M.kaehei(!M.aki); } });
    d.addEventListener('keydown', function (e) { if (!M.aki) return; if (e.key === 'Escape') { M.kaehei(false); oshi.focus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); M.tonari(e.key === 'ArrowDown' ? 1 : -1); } });
    var iki = function (e) { var b = M.hako.getBoundingClientRect(), y = e.clientY - b.top; if (y < 0 || y > b.height) return; for (var i = 0; i < M.r.length; i++) if (y < M.k.y[i] + M.k.r[i] + M.k.g[i]) { M.nerau(i); return; } };
    this.hako.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) iki(e); }, { passive: true });
    if (this.q) { var machi = 0; this.q.addEventListener('input', function () { clearTimeout(machi); machi = setTimeout(function () { M.sagasu(M.q.value.trim()); }, 130); }); this.q.form.addEventListener('submit', function (e) { e.preventDefault(); if (M.ima >= 0 && M.hit) location.href = M.saki(M.ima); }); }
    MA.koma(function (dt) { return M.egaku(dt); });
  }
  Menyu.prototype.saki = function (i) { var h = this.hit && this.hit[this.r[i].na]; return h ? h.href : this.r[i].a.getAttribute('href'); };
  Menyu.prototype.kumitate = function () {
    if (!this.kaita) { this.kaita = true; this.r.forEach(function (x) { x.gyo = new Gyo(x.a, [x.t], [x.s]); }); }
    var T = this.T = this.hako.clientHeight, W = this.hako.clientWidth, n = this.r.length, sp = hosoi.matches; this.r.forEach(function (x) { x.gyo.hakaru(W); });
    if (!this.k) this.k = new Kusari(n); this.k.kf = 60; this.k.oku(T, this.r.map(function () { return T / n; }), this.r.map(function () { return Math.min(sp ? 7 : 10, T / n * .5); })); this.mada = true;
  };
  Menyu.prototype.kubaru = function () {                          // それぞれの行の、いまの望みの高さ
    var n = this.r.length, T = this.T, k = this.k, sp = hosoi.matches, M = this, hit = this.hit;
    for (var i = 0; i < n; i++) { var a = hit && hit[this.r[i].na]; k.hn[i] = hit ? (a ? Math.min(46, T / 9) : 3.5) : T / n; k.hm[i] = hit && !a ? 2.5 : Math.min(sp ? 7 : 10, T / n * .5); k.G[i] = 0; k.kata[i] = 1; }
    if (this.ima >= 0) { k.hn[this.ima] = sp ? 62 : 80; k.kata[this.ima] = 5; k.G[this.ima] = sp ? 54 : 48; } k.kf = hit ? 0 : 16; if (!ugoki()) k.ochitsuku(); this.mada = true; okosu(); return M;
  };
  Menyu.prototype.nerau = function (i) { if (i === this.ima) return; this.ima = i; this.kubaru(); };
  Menyu.prototype.tonari = function (s) { var i = this.ima; do i += s; while (this.r[i] && this.hit && !this.hit[this.r[i].na]); if (this.r[i]) { this.nerau(i); this.r[i].a.focus({ preventScroll: true }); } };
  Menyu.prototype.sagasu = function (w) {
    var M = this; if (!w || !KS) { this.hit = null; this.r.forEach(function (x) { x.o.firstChild.textContent = x.s; }); if (this.kekka) this.kekka.textContent = ''; this.ima = this.koko === undefined ? -1 : this.koko; return this.kubaru(); }
    KS.sagasu(w, 60).then(function (L) { if (M.q.value.trim() !== w) return; var h = {}, s = 0; L.forEach(function (x) { if (!h[x.na]) { h[x.na] = x; s++; } }); M.hit = h; M.r.forEach(function (x) { x.o.firstChild.textContent = h[x.na] ? h[x.na].nuki || x.s : x.s; }); M.kekka.textContent = s ? s + 'ページに見つかりました。' : '見つかりませんでした。'; M.ima = -1; for (var i = 0; i < M.r.length; i++) if (L[0] && M.r[i].na === L[0].na) M.ima = i; M.kubaru(); }, function () { M.kekka.textContent = 'いまは探せません。'; });
  };
  Menyu.prototype.kaehei = function (on) {
    this.aki = on; this.oshi.setAttribute('aria-expanded', String(on)); this.oshi.querySelector('.at-moji').textContent = on ? '閉じる' : 'メニュー'; this.el.classList.toggle('aki', on); root.style.overflow = on ? 'hidden' : '';
    d.querySelectorAll('main,.ashi').forEach(function (e) { e.inert = on; }); if (on) { this.kumitate(); this.ima = -1; this.nerau(this.koko === undefined ? 0 : this.koko); okosu(); }
  };
  Menyu.prototype.egaku = function (dt) {
    if (!this.aki || !this.k || !(this.k.ug || this.mada)) return false; this.mada = false; var k = this.k, ug = ugoki() ? k.susumu(dt) : false;
    for (var i = 0; i < this.r.length; i++) { var x = this.r[i], r = Math.max(0, k.r[i]), g = Math.max(0, k.g[i]); x.li.style.transform = 'translateY(' + k.y[i].toFixed(2) + 'px)'; x.a.style.height = r.toFixed(2) + 'px'; x.o.style.height = g.toFixed(2) + 'px'; x.o.style.visibility = g < 1 ? 'hidden' : ''; if (x.gyo.egaku(r, dt)) ug = true; }
    this.mada = ug; return ug;
  };

  // ── はじめる ──────────────────────────────
  function shizuka() { root.classList.toggle('shizuka', !ugoki()); }
  function hajimeru() {
    shizuka(); var naosu = [], T = null;
    d.querySelectorAll('[data-tsumi]').forEach(function (e) { T = MA.tsumi = new Tsumi(e); naosu.push(function () { if (T.sp !== hosoi.matches) T.kumitate(); else T.hakaru(); if (root.classList.contains('shizuka')) T.r.forEach(function (x) { x.k.style.height = ''; x.g.style.transform = ''; x._h = x._tr = ''; x.gyo.egaku(x.H, 0, x.H / x.L); }); }); MA.koma(function (dt) { return T.egaku(dt); }); });
    MA.kabe = []; d.querySelectorAll('[data-kabe]').forEach(function (e) { var k = new Kabe(e); MA.kabe.push(k); naosu.push(function () { if (k.sp !== hosoi.matches) k.kumitate(); else if (k.W !== k.el.clientWidth || k._ji !== jiban) { k._ji = jiban; k.hakaru(); } }); });
    d.querySelectorAll('.as-na').forEach(function (e) { var s = e.querySelector('.as-ji'); s.classList.add('moto'); MA.hira(e.querySelector('a'), [s.textContent]); });
    var me = d.getElementById('menyu'), o = d.querySelector('.at-menyu'); if (me && o) { MA.menyu = new Menyu(me, o); naosu.push(function () { if (MA.menyu.aki) { MA.menyu.kumitate(); MA.menyu.kubaru(); } }); }
    var jiban = 0, matsu = 0, zenbu = function () { cancelAnimationFrame(matsu); matsu = requestAnimationFrame(function () { naosu.forEach(function (f) { f(); }); d.dispatchEvent(new CustomEvent('ma:naoshita')); okosu(); }); };
    MA.naosu = zenbu; addEventListener('resize', zenbu); addEventListener('scroll', okosu, { passive: true }); addEventListener('load', zenbu); addEventListener('pageshow', zenbu);
    if (d.fonts) { d.fonts.ready.then(function () { jiban++; d.dispatchEvent(new CustomEvent('ma:ji')); zenbu(); }); d.fonts.addEventListener && d.fonts.addEventListener('loadingdone', function () { jiban++; d.dispatchEvent(new CustomEvent('ma:ji')); zenbu(); }); }
    ['pageswap', 'pagereveal'].forEach(function (na) { addEventListener(na, function (e) { if (e.viewTransition && !ugoki()) e.viewTransition.skipTransition(); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Tab') root.classList.add('kagi'); }); addEventListener('pointerdown', function () { root.classList.remove('kagi'); }, { passive: true });
    var ma = d.getElementById('main'); if (window.ResizeObserver && ma) { var hh = 0; new ResizeObserver(function () { if (Math.abs(ma.offsetHeight - hh) > 1) { hh = ma.offsetHeight; zenbu(); } }).observe(ma); }
    d.addEventListener('ks:ugoki', function () { shizuka(); zenbu(); }); if (hosoi.addEventListener) hosoi.addEventListener('change', zenbu);
    naosu.forEach(function (f) { f(); }); okosu(); (d.fonts ? d.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { window.__ready = window.__ready || !d.querySelector('[data-matsu]'); }, 60); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajimeru); else hajimeru();
})();
