/* 升の面。1字＝1升。元の1枚と、濃い淡いを入れかえた1枚を重ねて描く（使い方は kata/kimari.md の7） */
(function () {
  'use strict';
  var W = window, D = document, MEN = [], UGOKI = [], raf = 0, mae = 0;
  function bit(s, n) { var t = atob(s), u = new Uint8Array(n), i; for (i = 0; i < n; i++) u[i] = t.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1; return u; }
  var zen = null; function ZENBU() { return zen || (W.ZEN && (zen = bit(W.ZEN.b, W.ZEN.n))); }
  // 1ページぶんだけを取り出す（data/zen.js を読んだページで使える）
  function peji(na) { var z = ZENBU(), a = 0, i, P = W.ZEN ? W.ZEN.p : []; for (i = 0; i < P.length; i++) { if (P[i][0] === na) return z.subarray(a, a + P[i][1]); a += P[i][1]; } return null; }
  var kanji = null; try { kanji = new RegExp('\\p{Script=Han}', 'u'); } catch (e) { kanji = /[\u3400-\u9fff\u3005]/; }
  function moji(t) { return Uint8Array.from(Array.from(String(t).replace(/\s/g, '')), function (c) { return kanji.test(c) ? 1 : 0; }); }
  function iro(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  var IRO = { kurai: ['#000000', '#33241D', '#66483A'], akarui: ['#DDD2C5', '#EEE9E0', '#FFFFFB'] };

  function Men(el, o) {
    o = this.o = Object.assign({ masu: 3, gyoukan: 1, dan: 12, spDan: 4, men: 'kurai', zure: 0, kukaku: [], moji: null, page: null, mado: false }, o || {});
    this.el = el; this.b = o.bit || (o.moji ? moji(o.moji) : o.page ? peji(o.page) : el.dataset.b ? bit(el.dataset.b, +el.dataset.n) : ZENBU()); if (!this.b || !this.b.length) return;
    this.z = o.zure; this.zd = o.zureDan || null; this.kk = o.kukaku;
    this.c = D.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); this.x = this.c.getContext('2d', { alpha: false }); el.appendChild(this.c); MEN.push(this); this.resize(); this.egaku();
  }
  Men.prototype = {
    resize: function () {
      var o = this.o, d = W.devicePixelRatio || 1, sei = Math.abs(d - Math.round(d)) < .01, b = sei ? 1 : d, w = this.el.clientWidth, h = this.el.clientHeight, haba = o.mado ? W.innerWidth : w; if (!w || !h) return false;
      var masu = o.masu; if (masu === 'auto') masu = Math.max(2, Math.floor(Math.sqrt(w * h / this.b.length * .75)));
      var gk = o.masu === 'auto' ? Math.max(1, Math.round(masu / 3)) : o.gyoukan;
      this.bai = b; this.w = Math.round(w * b); this.h = Math.round(h * b); this.dan = W.innerWidth < 720 ? o.spDan : o.dan; this.D = haba * b / this.dan;
      this.oh = Math.max(2, Math.round((masu + gk) * b)); this.mh = this.oh - (gk ? Math.max(1, Math.floor(gk * b + .01)) : 0); this.mw = Math.max(1, Math.round(masu * b));
      this.n = Math.max(1, Math.floor((this.D - 2 * this.mw) / this.mw)); this.R = Math.ceil(this.h / this.oh); this.gyou = this.oh / b; this.masu = masu;
      this.c.width = this.w; this.c.height = this.h; this.c.style.cssText = 'position:absolute;left:0;top:0;width:' + this.w / b + 'px;height:' + this.h / b + 'px;image-rendering:pixelated';
      this.im = this.x.createImageData(this.w, this.h); this.u = new Uint32Array(this.im.data.buffer);
      var I = (Array.isArray(o.men) ? o.men : IRO[o.men]).map(iro), T = this.T = new Uint32Array(5), i, k, p; this.ji = I[1];
      for (i = 0; i < 5; i++) { p = i < 2 ? [I[0], I[1], i / 2] : [I[1], I[2], (i - 2) / 2]; k = [0, 1, 2].map(function (j) { return Math.round(p[0][j] + (p[1][j] - p[0][j]) * p[2]); }); T[i] = (255 << 24 | k[2] << 16 | k[1] << 8 | k[0]) >>> 0; }
      return true;
    },
    x0: function (c) { return Math.round(c * this.D) + Math.round((this.D - this.n * this.mw) / 2); },
    a: function (c, r, j) { return this.b[((c * this.R + r) * this.n + j) % this.b.length]; },
    // いまの「ずれ」で1枚を描く。ずれは行の数（1行の途中もよい）。0なら、どの升も地の色になる
    egaku: function () {
      var u = this.u; if (!u) return this; var w = this.w, h = this.h, n = this.n, mw = this.mw, mh = this.mh, oh = this.oh, R = this.R, B = this.b, N = B.length, T = this.T, c, y, j, x; u.fill(T[2]);
      for (c = 0; c < this.dan; c++) {
        var X = this.x0(c), z = Math.round((this.zd ? this.zd[c % this.zd.length] : this.z) * oh), oboe = '', L = n * mw, haji = Math.max(0, X), owari = Math.min(w, X + L); if (z === 0 || haji >= w) continue;
        for (y = 0; y < h; y++) {
          var ra = y / oh | 0, ga = y - ra * oh >= mh, yb = y + z, aru = yb >= 0 && yb < R * oh, rb = aru ? yb / oh | 0 : -1, gb = aru && yb - rb * oh >= mh, k = ra + ',' + ga + ',' + rb + ',' + gb, y0 = y * w; if (ga && (!aru || gb)) { oboe = ''; continue; }
          if (k === oboe) { u.copyWithin(y0 + haji, y0 - w + haji, y0 - w + owari); continue; } oboe = k;
          var pa = (c * R + ra) * n, pb = (c * R + rb) * n;
          for (j = 0; j < n; j++) { var va = ga ? 2 : 4 * B[(pa + j) % N], v = aru ? (va + (gb ? 2 : 4 - 4 * B[(pb + j) % N])) / 2 : va; if (v === 2) continue; for (x = X + j * mw; x < X + j * mw + mw; x++) if (x < w) u[y0 + x] = T[v]; }
        }
      }
      for (j = 0; j < this.kk.length; j++) this.kukakuE(this.kk[j]);
      this.x.putImageData(this.im, 0, 0); return this;
    },
    // 一部だけ別の合い方にする。k＝{x,y,w,h（升・行）, shurui:'nuke'|'amari'|'chigai'|'zure'|'mu', zure}
    kukakuE: function (k) {
      var r, c, x, y, v, a, d, j; for (r = Math.max(0, k.y); r < Math.min(this.R, k.y + k.h); r++) for (c = Math.max(0, k.x); c < Math.min(this.dan * this.n, k.x + k.w); c++) {
        d = c / this.n | 0; j = c - d * this.n; a = this.a(d, r, j);
        v = k.shurui === 'nuke' ? 4 * a : k.shurui === 'amari' ? 4 - 4 * a : k.shurui === 'mu' ? 2 : (4 * a + 4 - 4 * this.a(d, r + (k.shurui === 'chigai' ? 41 : k.zure || 0), j)) / 2;
        for (y = r * this.oh; y < Math.min(this.h, r * this.oh + this.mh); y++) for (x = this.x0(d) + j * this.mw; x < this.x0(d) + (j + 1) * this.mw; x++) if (x < this.w) this.u[y * this.w + x] = this.T[v];
      }
    },
    zure: function (z) { if (z !== this.z) { this.z = z; this.egaku(); } this.c.style.visibility = z || this.zd || this.kk.length ? '' : 'hidden'; return this; },
    // 合わない升の数・画面の平均の色（検査用）
    hakaru: function () { var i, a = [0, 0, 0], d = this.im.data, S = {}, m = 0; for (i = 0; i < this.u.length; i++) { a[0] += d[4 * i]; a[1] += d[4 * i + 1]; a[2] += d[4 * i + 2]; S[this.u[i]] = 1; if (this.u[i] !== this.T[2]) m++; } return { heikin: a.map(function (v) { return +(v / (d.length / 4)).toFixed(1); }), iro: Object.keys(S).length, awanai: +(m / this.u.length).toFixed(4), masu: this.dan * this.n * this.R, gyou: this.R, ji: this.n * this.dan }; },
    dispose: function () { var i = MEN.indexOf(this); if (i >= 0) MEN.splice(i, 1); if (this.c.parentNode) this.c.parentNode.removeChild(this.c); this.u = this.im = null; }
  };

  // ── 動かす。f(秒) が false を返したら終わり。動くものが無くなれば、計算も0 ──
  function susumu(dt) { UGOKI.slice().forEach(function (g) { g.t += dt; if (g.f(g.t) === false) { var i = UGOKI.indexOf(g); if (i >= 0) UGOKI.splice(i, 1); } }); }
  function koma(t) { raf = 0; if (W.__manual) return; var dt = mae ? Math.min(.05, (t - mae) / 1000) : 1 / 60; mae = t; susumu(dt); if (UGOKI.length) raf = requestAnimationFrame(koma); else mae = 0; }
  function ugokasu(f) { var g = { f: f, t: 0 }; UGOKI.push(g); if (!raf && !W.__manual) raf = requestAnimationFrame(koma); return function () { var i = UGOKI.indexOf(g); if (i >= 0) UGOKI.splice(i, 1); }; }
  W.__tick = function (dt, k) { for (var i = 0; i < (k || 1); i++) susumu(dt || 1 / 60); };
  // 寄り方：96行から一気に近づき、残り1行で息を止め、最後の1行だけを、なめらかに閉じる
  function yoru(t, hajime) { var z = hajime || 96; return t < .9 ? Math.max(1, Math.ceil(z * Math.pow(1 - t / .9, 2.4))) : t < 1.02 ? 1 : t < 1.16 ? 1 - (t - 1.02) / .14 : 0; }
  var mt; W.addEventListener('resize', function () { clearTimeout(mt); mt = setTimeout(function () { MEN.forEach(function (m) { if (m.resize()) m.egaku(); }); }, 60); });
  W.Zara = { hajime: function (el, o) { var m = new Men(el, o); return m.b && m.b.length ? m : null; }, bit: bit, moji: moji, page: peji, ugokasu: ugokasu, yoru: yoru, IRO: IRO, men: MEN, get ima() { return UGOKI.length; } };
})();
