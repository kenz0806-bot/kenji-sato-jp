/* 織りの描画。window.ITO に入る。使い方は kata/kimari.md の「絵の核」。
   糸の絵（img/ito.avif）は、繊維を1本ずつ計算して描いた6本。光は左上から。縦に継ぎ目なく続く。
   たて糸はそのまま、よこ糸は縦と横を入れかえて使い、織り図のとおりに1目ずつ上下を重ねる。 */
(function () {
  'use strict';
  var HON = 12, W0 = 164, L0 = 1152, D0 = 108, N0 = 6;          // たて糸の本数／糸の絵の、1本の枠の幅・長さ・糸の太さ・本数
  var d = document, ITO = window.ITO = { HON: HON }, KOKO = (d.currentScript && d.currentScript.src || '').replace(/js\/ito\.js.*$/, '');
  var IRO = ITO.IRO = {                                          // 染める色（ji 地の色、tsuya 明るい繊維の残し方）
    kinari: null, ko: { ji: '#f7efe0', tsuya: 0 }, sumi: { ji: '#474345', tsuya: .13 }, sashi: { ji: '#86729a', tsuya: .07 }
  };
  var HAKU = ITO.HAKU = .12;                                     // 1拍（秒）。動きの長さは 1・3・6 拍で決める
  function cvs(w, h) { var c = d.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function kagiru(v, a, b) { return v < a ? a : v > b ? b : v; }
  function nameraka(t) { t = kagiru(t, 0, 1); return t * t * (3 - 2 * t); }
  function tomari(t) { t = kagiru(t, 0, 1); return 1 - Math.pow(1 - t, 3.4); }                      // 始まりは速く、止まり際は長い
  function tane(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }   // いつも同じ揺れ
  function amari(a, b) { return (a % b + b) % b; }

  // ── 糸の絵 ─────────────────────────────────
  var moto = null, matsu = null, some = {};
  ITO.yomu = function () {
    return matsu || (matsu = new Promise(function (ok, ng) {
      var i = new Image(), chi = window.innerWidth < 700 ? 'img/ito-s' : 'img/ito'; i.decoding = 'async';
      i.onload = function () { moto = { c: i, w: i.naturalWidth / N0, h: i.naturalHeight }; some = { kinari: moto }; ok(moto); };
      i.onerror = function () { if (/\.avif/.test(i.src)) i.src = KOKO + 'img/ito-s.webp'; else ng(new Error('糸の絵が読めない')); };
      i.src = KOKO + chi + '.avif';
    }));
  };
  // 生成りの糸を染める。明るい繊維だけ、少し白く残る
  function somete(na) {
    if (some[na]) return some[na]; var o = IRO[na] || { ji: na, tsuya: .1 }, w = moto.w * N0, h = moto.h, c = cvs(w, h), g = c.getContext('2d');
    g.drawImage(moto.c, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = o.ji; g.fillRect(0, 0, w, h);
    if (o.tsuya) { g.globalCompositeOperation = 'screen'; g.globalAlpha = o.tsuya; g.drawImage(moto.c, 0, 0, w, h); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(moto.c, 0, 0, w, h);
    return some[na] = { c: c, w: moto.w, h: moto.h };
  }
  // 影の絵。kage は左が濃く右と上下へ消える、boke は左右へやわらかく消える
  function kageE(n, m, f) { var c = cvs(n, m), g = c.getContext('2d'), z = g.createImageData(n, m); for (var y = 0; y < m; y++) for (var x = 0; x < n; x++) { var i = (y * n + x) * 4; z.data[i] = 46; z.data[i + 1] = 34; z.data[i + 2] = 22; z.data[i + 3] = 255 * f(x / (n - 1), m > 2 ? Math.abs(y / (m - 1) - .5) * 2 : 0); } g.putImageData(z, 0, 0); return c; }
  var kage_, boke_, obik_;
  function obik() { if (obik_) return obik_; var c = cvs(2, 96), g = c.getContext('2d'), z = g.createImageData(2, 96); for (var i = 0; i < 192; i++) { var v = (Math.floor(i / 2) / 95 - .5) * 2; z.data[i * 4] = 46; z.data[i * 4 + 1] = 34; z.data[i * 4 + 2] = 22; z.data[i * 4 + 3] = 255 * Math.exp(-v * v * 3.4) * Math.pow(1 - Math.abs(v), .6); } g.putImageData(z, 0, 0); return obik_ = c; }
  function kage() { return kage_ || (kage_ = kageE(64, 64, function (u, v) { return Math.pow(1 - u, 2.1) * (1 - Math.pow(v, 3.2)); })); }
  function boke() { return boke_ || (boke_ = kageE(96, 2, function (u) { u = (u - .5) * 2; return Math.exp(-u * u * 4.2) * (1 - Math.abs(u)); })); }

  // ── 大きな布 ────────────────────────────────
  // new ITO.Nuno(canvas, {dan 1段の高さ, yokofuto よこ糸の太さ（段に対する比）, soko 布の下端の y, oku 奥の面の色, kami 紙に隠れる左上の四角 {w, h}, maki 巻き取るか})
  // 段は下から上へ積む。1段 = {ue:[12個。1＝たて糸が上], iro:'ko|sumi|sashi', h:高さ（省ける）}。値には関数も渡せる（布を受け取る）
  function Nuno(cv, o) {
    this.cv = cv; this.g = cv.getContext('2d'); this.o = o || {}; this.D = []; this.q = 1; this.W = this.H = 0; this.hiraki = 0; this.tsugi = null; this.hashiri = null; this.osu = 0; this.yure = null; this.okuriV = 0;
    this.matsu = []; this.ima = null; this.t = 0; this.ato = 9; this.hikari = -1; this.hikariA = 0; this.kawatta = true;
    this.okuri = this.okuriM = this.kasane = 0; this.ban = 0;                                         // 巻き取った長さ・その行き先・外した段の分・通し番号
  }
  var P = Nuno.prototype;
  P.yo = function (k, moto) { var v = this.o[k]; return v === undefined ? moto : typeof v === 'function' ? v(this) : v; };
  P.hakaru = function (w, h, q) {
    this.W = w; this.H = h; this.q = q || Math.min(2, window.devicePixelRatio || 1); this.ma = w / HON; this.cv.width = Math.round(w * this.q); this.cv.height = Math.round(h * this.q);
    this.dan = this.yo('dan', this.ma / 2); this.dt = this.ma * this.yo('futosa', D0 / W0); this.yf = this.yo('yokofuto', .86); this.kawatta = true; this.obiC = this.ukiC = this.nuno = null; for (var i = 0; i < this.D.length; i++) this.takaku(this.D[i]); return this;
  };
  P.takaku = function (D) { if (D.ht) D.h = Math.round(D.ht * this.ma * 2) / 2; return D; };   // ht：糸の間隔に対する、段の高さの比
  P.x = function (k) { return (k + .5) * this.ma; };             // k 本目（0〜11）の中心
  P.fut = function () { return this.dt; };
  P.iso = function (k) { return k < N0 ? 0 : this.ma * 2.6; };          // 右の6本は、撚りの位置をずらす（背景の絵と同じ）
  P.soko = function () { return this.yo('soko', this.H) + this.okuri; };
  P.zen = function () { for (var s = 0, i = 0; i < this.D.length; i++) s += this.D[i].h || this.dan; return s; };
  P.kuchi = function () { return this.soko() - this.zen(); };    // 織り口の y
  P.danNo = function (y) { for (var b = this.soko(), i = 0; i < this.D.length; i++) { b -= this.D[i].h || this.dan; if (y >= b) return y <= this.soko() ? i : -1; } return -1; };   // y の所の段
  P.danY = function (i) { for (var b = this.soko(), j = 0; j <= i; j++) b -= this.D[j].h || this.dan; return [b, b + (this.D[i].h || this.dan)]; };
  // よこ糸の高さ（+1 たて糸の上、-1 たて糸の下）
  function takasa(ue, ma, x) {
    var t = x / ma - .5, k = Math.floor(t), v = function (i) { return i < 0 ? (ue[0] ? 1 : -1) : i > HON - 1 ? (ue[HON - 1] ? 1 : -1) : ue[i] ? -1 : 1; }, a = v(k); return a + (v(k + 1) - a) * nameraka(t - k);
  }
  // よこ糸1本を、まっすぐな帯として描く（上下のうねりの明暗つき）。u はうねりの強さ 0〜1
  P.obi = function (dy, iro, ue, u, n) {
    var q = this.q, W = this.W, s = dy / D0, th = W0 * s, S = somete(iro || 'ko'), L = L0 * s, c = this.obiC && this.obiC.height >= Math.ceil(th * q) ? this.obiC : (this.obiC = cvs(W * q, Math.ceil(th * q) + 2)), g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.setTransform(0, q, q, 0, 0, 0);
    for (var y = -tane(n * 7 + 1) * L; y < W; y += L) g.drawImage(S.c, (n % N0) * S.w, 0, S.w, S.h, 0, y, th, L + .6);
    if (u > .01) {
      g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'source-atop'; var G = g.createLinearGradient(0, 0, W, 0), M = HON * 12;
      for (var i = 0; i <= M; i++) {
        var x = i * W / M, z = takasa(ue, this.ma, x), k = (takasa(ue, this.ma, x + 1) - takasa(ue, this.ma, x - 1)) * this.ma * .15, v = (-Math.pow((1 - z) / 2, 1.7) * .60 + Math.max(0, z) * .05 + (k > 0 ? k * .10 : k * .20)) * u;
        G.addColorStop(i / M, v > 0 ? 'rgba(255,252,242,' + Math.min(.5, v).toFixed(3) + ')' : 'rgba(34,24,14,' + Math.min(.86, -v).toFixed(3) + ')');
      }
      g.fillStyle = G; g.fillRect(0, 0, W, th + 2); g.globalCompositeOperation = 'source-over';
    }
    return { c: c, th: th };
  };
  // 帯を、短い区間に切って曲げながら描く。yf(x) 中心の高さ、p どこまで通ったか
  P.magete = function (g, B, ue, u, yf, p, muki) {
    var q = this.q, W = this.W, w = Math.max(3, this.ma / 14), n = Math.ceil(W / w), hosoku = this.dan * .9;
    for (var i = 0; i < n; i++) {
      var x = i * w, xm = x + w / 2, sc = 1 + takasa(ue, this.ma, xm) * .075 * u, ww = Math.min(w, W - x);
      if (p < 1) { var r = muki < 0 ? xm - W * (1 - p) : W * p - xm; if (r < 0) continue; if (r < hosoku) sc *= .12 + .88 * Math.sqrt(1 - Math.pow(1 - r / hosoku, 2)); }
      var h = B.th * sc; g.drawImage(B.c, x * q, 0, (ww + .7) * q, B.th * q, x, yf(xm) - h / 2, ww + .7, h);
    }
  };
  // たて糸の、上に出ている区間。ueH / shitaH：その端が、よこ糸の下へもぐるなら 1
  P.uki = function (g, k, y0, y1, ueH, shitaH) {
    var q = this.q, dk = this.fut(k), s = dk / D0, w = W0 * s, L = L0 * s, S = somete('kinari'), x = this.x(k), h = y1 - y0, yy, wz = this.ma * 1.6, R = this.dan * .5, iso = this.iso(k) + this.zure, K = kage();
    var c = this.ukiC && this.ukiC.height >= h * q + 8 ? this.ukiC : (this.ukiC = cvs(wz * q, h * q + 80)), t = c.getContext('2d');
    g.globalAlpha = .50; g.drawImage(K, x + dk * .38, y0 - 1, this.ma * .30, h + 3); g.globalAlpha = .30; g.save(); g.translate(x - dk * .40, 0); g.scale(-1, 1); g.drawImage(K, 0, y0, this.ma * .12, h); g.restore(); g.globalAlpha = 1;   // よこ糸へ落ちる影
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, c.width, Math.ceil(h * q) + 8); t.setTransform(q, 0, 0, q, 0, 0); t.imageSmoothingQuality = 'high';
    for (yy = 0; yy < h; yy += 4) {
      var e = Math.max(ueH ? kagiru(1 - (yy + 2) / R, 0, 1) : 0, shitaH ? kagiru(1 - (h - yy - 2) / R, 0, 1) : 0), sc = 1 + .03 * Math.min(1, ueH ? 1 : yy / R / 2) * (1 - e) - .12 * e * e, ph = amari(y0 + yy + iso, L), hh = Math.min(4, h - yy), sh = Math.min((hh + .5) / L * S.h, S.h - ph / L * S.h);
      t.drawImage(S.c, (k % N0) * S.w, ph / L * S.h, S.w, sh, wz / 2 - w * sc / 2, yy, w * sc, hh + .5);
    }
    t.globalCompositeOperation = 'source-atop'; var G = t.createLinearGradient(0, 0, 0, h), r = Math.min(.5, R / h), ka = function (a) { return 'rgba(44,32,19,' + a + ')'; };
    if (ueH) { G.addColorStop(0, ka(.60)); G.addColorStop(r * .30, ka(.30)); G.addColorStop(r * .75, ka(.05)); G.addColorStop(r * .98, 'rgba(255,252,242,.06)'); } else G.addColorStop(0, ka(0));
    if (shitaH) { G.addColorStop(1 - r * .8, ka(.01)); G.addColorStop(1 - r * .30, ka(.18)); G.addColorStop(1, ka(.48)); } else G.addColorStop(1, ka(0));
    t.fillStyle = G; t.fillRect(0, 0, wz, h);
    t.globalCompositeOperation = 'destination-out'; var b = this.dan * .11;                          // 端は、隣の段のよこ糸のふくらみに沿って隠れる
    if (ueH) { t.beginPath(); t.moveTo(0, -2); t.lineTo(0, 0); t.quadraticCurveTo(wz / 2, b * 2, wz, 0); t.lineTo(wz, -2); t.fill(); }
    if (shitaH) { t.beginPath(); t.moveTo(0, h + 4); t.lineTo(0, h); t.quadraticCurveTo(wz / 2, h - b * 2, wz, h); t.lineTo(wz, h + 4); t.fill(); }
    g.drawImage(c, 0, 0, wz * q, Math.ceil(h * q), x - wz / 2, y0, wz, Math.ceil(h * q) / q);
  };
  // 打ち込まれたよこ糸の、わずかな波（たて糸に押されて上下する）
  P.nami = function (y, ue, n) { var me = this, a = this.dan * .026, f = tane(n) * 6.3; return function (x) { return y + takasa(ue, me.ma, x) * a + Math.sin(x / me.W * 9.4 + f) * a * .8 + Math.sin(x / me.W * 23 + f * 2) * a * .4; }; };
  // 織り上がった所を、1枚に描きとめる
  P.yaku = function () {
    var q = this.q, W = this.W, H = this.zen(), ue = this.dan * 1.2, zh = (H + ue + this.dan * 5) * q, c = this.nuno && this.nuno.height >= (H + ue) * q + 4 ? this.nuno : (this.nuno = cvs(W * q, zh)), g = c.getContext('2d'), i, k, y, n = this.D.length;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; this.kawatta = false; if (!n) return;
    var Y = [ue + H], N = function (i, D) { return D.n === undefined ? i * 5 + 2 : D.n; }; for (i = 0; i < n; i++) Y.push(Y[i] - (this.D[i].h || this.dan));   // Y[i] 段 i の下端
    this.ue = ue; this.zure = this.yo('soko', this.H) - this.kasane - (ue + H); this.oki = this.soko() - (ue + H);
    // 沈んでいる糸と、奥の暗がり（目のすき間から見える）
    for (k = 0; k < HON; k++) this.tate(g, k, ue + this.dan * .3, ue + H, 0, 1, this.zure, .97);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(52,39,25,.46)'; g.fillRect(0, 0, W, ue + H); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#84786a'; g.fillRect(0, ue + this.dan * .3, W, H - this.dan * .3); g.globalCompositeOperation = 'source-over';
    for (i = 0; i < n; i++) { var D = this.D[i], h = D.h || this.dan; this.magete(g, this.obi(Math.max(h, this.dan * .84) * this.yf, D.iro, D.ue, 1, N(i, D)), D.ue, 1, this.nami((Y[i] + Y[i + 1]) / 2, D.ue, N(i, D)), 1, 1); }
    for (k = 0; k < HON; k++) for (i = 0; i < n; i++) {
      if (!this.D[i].ue[k]) continue; var j = i; while (j + 1 < n && this.D[j + 1].ue[k]) j++; var su = this.dan * (1 - this.yf) * .5;
      this.uki(g, k, Y[j + 1] - (j === n - 1 ? this.dan * .32 : su), Y[i] + (i ? su : 0), j < n - 1 ? 1 : 0, i || this.o.mogura ? 1 : 0); i = j;
    }
  };
  // 張られているだけのたて糸。hir は開き具合、dochira +1 手前へ上がる / -1 奥へ下がる
  P.tate = function (g, k, y0, y1, hir, dochira, zure, fut) {
    var dk = this.fut(k), s0 = dk / D0, L = L0 * s0, S = somete('kinari'), iso = this.iso(k) + (zure === undefined ? -this.okuri - this.kasane - this.osu : zure), x = this.x(k), y = y0, yu = this.yure && zure === undefined ? this.yure[k] : 0, HI = this.dan * 2.6;
    if (yu) { g.save(); g.transform(1, 0, -yu / y1, 1, yu, 0); }   // 揺れは、織り口で0、上へ行くほど大きい
    while (y < y1 - .01) {
      var ph = amari(y + iso, L), kiwa = hir > .004 && y >= y1 - HI, hh = Math.min(kiwa ? 14 : 4000, (hir > .004 && !kiwa ? y1 - HI : y1) - y, L - ph), t = hir > .004 ? hir * nameraka((y1 - y - hh / 2) / HI) : 0, w = W0 * s0 * ((fut || 1) + dochira * .10 * t);
      g.drawImage(S.c, (k % N0) * S.w, ph / L * S.h, S.w, hh / L * S.h, x - w / 2, y, w, hh + .6); y += hh;
    }
    if (yu) g.restore();
  };
  P.kageYoko = function (g, h) {                                 // 走るよこ糸が、奥へ下がった糸と、奥の面へ落とす影
    var q = this.q, W = this.W, w = Math.round(this.ma / 9 * q) / q, B = obik(), a = Math.round((h.muki < 0 ? W * (1 - h.p) : 0) * q) / q, b = h.muki < 0 ? W : W * h.p, th = this.dan * 1.7; g.globalAlpha = .46;
    for (var x = a; x < b; x += w) g.drawImage(B, 0, 0, 2, 96, x, h.y(x + w / 2) + this.dan * .40 - th / 2, Math.min(w, b - x), th);
    g.globalAlpha = 1;
  };
  P.egaku = function () {
    if (!moto || !this.W) return; if (this.kawatta) this.yaku(); var g = this.g, q = this.q, W = this.W, H = this.H, k, me = this, kuchi = this.kuchi() + this.osu, T = this.tsugi, hir = this.hiraki, n = this.D.length, ue = T ? T.ue : hir > .004 && n ? this.D[n - 1].ue : null, B = boke(), kb = Math.min(H, kuchi + this.dan * .4);
    g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high'; var oku = this.yo('oku', '#ECE6DA'); var K = this.kami = this.yo('kami', null), kake = function (k) { return K && (k + 1) * me.ma <= K.w + 2 ? K.h - 4 : 0; };   // 紙に隠れる所は描かない
    g.fillStyle = oku; g.fillRect(0, K ? K.h - 4 : 0, W, H); if (K) g.fillRect(K.w - 4, 0, W, K.h);
    for (k = 0; k < HON; k++) { var a = ue ? (ue[k] ? hir : -hir * .6) : 0, wb = this.dt * (1.5 + a * .5); g.globalAlpha = .40 - a * .11; var yk = kake(k); g.drawImage(B, this.x(k) + this.ma * (.17 + a * .11) - wb / 2, yk, wb, kb - yk); } g.globalAlpha = 1;   // 奥の面へ落ちる影
    var hiku = function (dare) { for (var k = 0; k < HON; k++) if (!!(ue ? ue[k] : 1) === dare) { if (dare && hir > .02 && me.hashiri) { g.globalAlpha = .40 * hir; g.drawImage(kage(), me.x(k) + me.dt * .36, kuchi - me.dan * 3.6, me.ma * (.22 + .16 * hir), me.dan * 3.6); g.globalAlpha = 1; } me.tate(g, k, kake(k), kuchi + me.dan * .4, hir, dare ? 1 : -1); } };
    var zn = this.zen(), z = zn + this.ue, c = zn ? 1 - this.osu / zn : 1, oku_ = function (a, b) { g.drawImage(me.nuno, 0, a * q, W * q, (b - a) * q, 0, me.soko() - (z - a) * c, W, (b - a) * c); };   // 布の絵の、上から a〜b だけを置く
    if (ue) hiku(false);                                         // 奥の糸 → 布の上の端 → 走るよこ糸 → 手前の糸 → 布
    if (n && this.hashiri) oku_(0, this.ue);
    if (this.hashiri) { var h = this.hashiri; this.kageYoko(g, h); this.magete(g, this.obi(this.dan * this.yf, T.iro, T.ue, h.u, T.n || n * 5 + 2), T.ue, h.u, h.y, h.p, h.muki); }
    hiku(true);
    if (n) {
      oku_(this.hashiri ? this.ue : 0, z);
      if (this.hikariA > .01 && this.hikari >= 0 && this.hikari < n) { var y = this.danY(this.hikari), th = y[1] - y[0], u = this.hikariA; g.globalAlpha = .30 * u; g.fillStyle = 'rgb(40,29,17)'; g.fillRect(0, y[0] - th * .08, W, th * 1.3); g.globalAlpha = 1; g.drawImage(this.nuno, 0, (y[0] - this.soko() + z) * q, W * q, th * q, 0, y[0] - th * .035 * u, W, th * (1 + .07 * u)); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .34 * u; g.fillStyle = '#fff'; g.fillRect(0, y[0] - th * .035, W, th * 1.07); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    }
    if (this.o.ato) this.o.ato(g, this);
  };

  // ── 1段を織る：開く → 通る → 打ち込む ───────────────────────
  // oru(段, {muki 1＝左から, tsuyosa 0〜1, hayasa 倍, hajime(), owari(段)})。続けて呼ぶと、順番に織る
  P.oru = function (dan, o) { this.matsu.push({ dan: dan, o: o || {} }); return this; };
  P.isogashii = function () { return !!(this.ima || this.matsu.length || this.ato < 1.1 || this.hiraki > .001 || this.okuri !== this.okuriM); };
  P.uchikomi = function (tsuyosa) { var T = this.takaku(this.tsugi); T.h = T.h || Math.round(this.dan * (1.09 - .22 * tsuyosa) * 2) / 2; this.D.push(T); this.kawatta = true; if (this.o.maki) { this.okuriM += T.h; while (this.D.length > 5 && this.soko() - this.D[0].h - this.H > this.dan * 1.4) { var S = this.D.shift(); this.okuri -= S.h; this.okuriM -= S.h; this.kasane += S.h; } } this.osu = 0; this.ato = 0; this.atoT = tsuyosa; this.tsugi = this.hashiri = null; };
  P.tick = function (dt) {
    var me = this, H = HAKU, ugoita = false;
    if (!this.ima && this.matsu.length && this.ato > H * 1.6) { var m = this.matsu.shift(), D = m.dan, o = m.o; this.ima = { D: D, o: o, t: 0, muki: o.muki || (this.muki = -(this.muki || -1)), v: o.hayasa || 1 }; this.tsugi = D; D.n = D.n === undefined ? this.ban++ * 5 + 3 : D.n; if (o.hajime) o.hajime(D); }
    if (this.ima) {
      var i = this.ima; i.t += dt * i.v; var t = i.t, te = i.te, kuchi = this.kuchi(), dn = this.dan, W = this.W; ugoita = true;
      var p = te ? te.p : tomari((t - H * 1.5) / (H * 6)), T1 = te ? te.uchi : H * 7.2, w = T1 === null ? 0 : kagiru((t - T1) / (H * 1.05), 0, 1), oti = w * w * w;
      this.hiraki = tomari(t / (H * 3)) * (1 - .55 * oti);
      var y0 = kuchi - dn * 1.62, yT = kuchi - dn * .5, A = dn * .62, tarumi = te ? te.tarumi : 0, hare = p >= 1 && !te ? Math.exp(-(t - H * 6.4) * 14) * Math.sin((t - H * 6.4) * 46) * dn * .05 : 0, osa = y0 - A - dn * .4 + (yT - y0 + A + dn * .4) * oti, muki = i.muki;
      this.hashiri = { p: p, muki: muki, u: Math.max(0, oti * 1.6 - .6), y: function (x) { var s = x / W, saki = muki < 0 ? 1 - s : s, a = y0 - Math.sin(Math.PI * s) * A * (.45 + .55 * p) + (1 - saki) * dn * .30 * (1 - p * .4) + hare * Math.sin(s * 9.4) + (tarumi ? tarumi * dn * 1.05 * Math.sin(Math.PI * kagiru(saki / Math.max(.02, p), 0, 1)) : 0); return Math.min(yT, Math.max(a, osa)); } };
      if (w >= 1) { var o2 = i.o; this.uchikomi(o2.tsuyosa === undefined ? .5 : o2.tsuyosa); this.ima = null; if (o2.owari) o2.owari(this.D[this.D.length - 1], this); }
    } else if (this.ato < 3) {
      this.ato += dt; ugoita = this.ato < 1.2; var a = this.ato, z = this.atoT || .5;
      this.osu = a < .9 ? Math.exp(-a * 13) * Math.sin(a * 27) * 1.98 * this.dan * (.11 + .22 * z) : 0; this.hiraki = a < H * 3 ? .45 * (1 - tomari(a / (H * 3))) : 0;
      this.yure = a < 1.2 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { return (1 - Math.exp(-a * 50)) * Math.exp(-a * 6.5) * Math.sin(a * 58 + k * 1.9) * me.ma * .020 * (.5 + z); }) : null;
    }
    if (Math.abs(this.okuriM - this.okuri) > .05 || Math.abs(this.okuriV) > 1) { if (this.ato > H * .9) for (var s2 = 0; s2 < 2; s2++) { this.okuriV += ((this.okuriM - this.okuri) * 170 - this.okuriV * 26) * dt / 2; this.okuri += this.okuriV * dt / 2; } ugoita = true; } else { this.okuri = this.okuriM; this.okuriV = 0; }   // 巻き取り：ひと呼吸おいて、すっと下がる
    if (this.hikariM !== undefined && Math.abs(this.hikariA - this.hikariM) > .004) { this.hikariA += (this.hikariM - this.hikariA) * Math.min(1, dt * 12); ugoita = true; } else if (this.hikariM === 0 && this.hikariA) { this.hikariA = 0; ugoita = true; }
    return ugoita;
  };
  // 手で引く。hiku(p) で通り具合を直接決める。hanasu() で手を離す（途中なら、たるんで待つ）
  P.tsukamu = function (dan, muki) { if (this.ima && !this.ima.te) return false; if (!this.ima) { dan.n = dan.n === undefined ? this.ban++ * 5 + 3 : dan.n; this.tsugi = dan; this.ima = { D: dan, o: {}, t: 0, muki: muki, v: 1, te: { p: 0, uchi: null, tarumi: 0 } }; } this.ima.te.motsu = true; return true; };
  P.hiku = function (p) { var i = this.ima; if (i && i.te) { i.te.p = Math.max(i.te.p, kagiru(p, 0, 1)); i.te.tarumi *= .7; } };
  P.hanasu = function () { var i = this.ima; if (i && i.te) i.te.motsu = false; };
  P.uchikomu = function (tsuyosa, owari) { var i = this.ima; if (i && i.te && i.te.p >= 1 && i.te.uchi === null) { i.te.uchi = i.t; i.o.tsuyosa = tsuyosa; if (owari) i.o.owari = owari; return true; } return false; };
  P.teate = function (dt) { var i = this.ima; if (!i || !i.te || i.te.uchi !== null) return; var m = i.te.motsu || i.te.p >= 1 ? 0 : 1; i.te.tarumi += (m - i.te.tarumi) * Math.min(1, dt * 5); };
  // 段に触れた時の応え。i 番目の段を、少し手前へ
  P.fureru = function (i) { if (i >= 0) { if (this.hikari !== i) this.hikariA *= .4; this.hikari = i; this.hikariM = 1; } else this.hikariM = 0; };
  ITO.Nuno = Nuno; ITO.takasa = takasa; ITO.tane = tane; ITO.somete = somete; ITO.tomari = tomari; ITO.cvs = cvs;
})();
