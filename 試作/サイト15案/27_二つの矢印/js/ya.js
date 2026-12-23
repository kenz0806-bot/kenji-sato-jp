/* 2つの矢印。形は1つだけで、緑は黒の左右の裏返し。値を渡すと、場所・大きさ・傾き・幅が変わる。
   YA.ten(x, y, u, {ura, kaku, haba})  7つの点。x,y＝指す点、u＝大きさ（19.1u が矢印の高さ）、ura＝裏返し、kaku＝傾き（度）、haba＝幅（1〜0。0で縦の棒）
   YA.poly(点)                          clip-path に入れる字
   YA.michi(d, u, x, y)                 katachi.mjs の形（u単位の d）を、画素の path に直す。題の色の切り替えに使う
   YA.futari({...})                     離れて立つ→合う→寄る→2つの面→縮む。トップだけが使う
   YA.tonari                            となりの緑の矢印。iku(要素) hanareru() modoru() */
(function () {
  'use strict';
  var d = document, root = d.documentElement, YA = window.YA = {}, KATA = [[0, 0], [0, 17], [3.9, 13.3], [6.3, 19.1], [9, 18], [6.6, 12.2], [12, 12]], RAD = Math.PI / 180;
  YA.TAKASA = 19.1; YA.TE = 24 / 19.1;                       // 手元の矢印は、高さ24px
  YA.ten = function (x, y, u, o) {
    o = o || {}; var s = o.ura ? -1 : 1, h = o.haba === undefined ? 1 : o.haba, b = 2.4 * (1 - h), a = (o.kaku || 0) * RAD, c = Math.cos(a), n = Math.sin(a);
    return KATA.map(function (p) { var X = s * (p[0] * h + (p[0] ? b : 0)) * u, Y = p[1] * u; return [x + X * c - Y * n, y + X * n + Y * c]; });
  };
  YA.poly = function (t) { return 'polygon(' + t.map(function (p) { return p[0].toFixed(2) + 'px ' + p[1].toFixed(2) + 'px'; }).join(',') + ')'; };
  YA.michi = function (e, u, x, y) {
    var f = function (v) { return +v.toFixed(2); };
    return e.replace(/([MLAZ])([^MLAZ]*)/g, function (m, k, r) { var n = r.trim() ? r.trim().split(/[\s,]+/).map(Number) : []; if (k === 'Z') return 'Z'; if (k === 'A') return 'A' + [f(n[0] * u), f(n[1] * u), n[2], n[3], n[4], f(n[5] * u + x), f(n[6] * u + y)].join(' '); return k + f(n[0] * u + x) + ' ' + f(n[1] * u + y); });
  };
  YA.e = function (ura, cls) { return '<svg class="ya ' + (ura ? 'ya-m' : 'ya-k') + (cls ? ' ' + cls : '') + '" viewBox="' + (ura ? '-12 0 12 19.1' : '0 0 12 19.1') + '" aria-hidden="true" focusable="false"><path d="M' + KATA.map(function (p) { return (ura ? -p[0] : p[0]) + ' ' + p[1]; }).join('L') + 'Z"/></svg>'; };
  // 速さの型。hairu＝先に一気に、あとは静かに　te＝人の手の動き
  var hairu = YA.hairu = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }, te = YA.te = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * t * (10 + t * (6 * t - 15)); };
  // ゆっくり動き出して、長く静かに止まる曲線（4つの値は、CSS の cubic-bezier と同じ）
  YA.kyoku = function (a, b, c, e) { function v(p, q, s) { var r = 1 - s; return 3 * r * r * s * p + 3 * r * s * s * q + s * s * s; } return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var l = 0, h = 1, m = x; for (var i = 0; i < 18; i++) { m = (l + h) / 2; if (v(a, c, m) < x) l = m; else h = m; } return v(b, e, m); }; };
  YA.jikan = function (kyori, haba) { return (0.18 + 0.16 * Math.log2(kyori / Math.max(12, haba || 24) + 1)) * 1000; };   // 遠いほど、的が小さいほど、長くかかる
  var ugoki = function () { return window.KS ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches; };
  YA.ugoki = ugoki;

  /* ── 2つの面 ── o.men 面の入れ物、o.utsusu 写す要素の並び、o.hakaru() → {W,H,tate,g,y0,te:[x,y,u]}、o.kawatta(姿) */
  YA.futari = function (o) {
    var men = o.men, W, H, Z, m = [], sugata = 'mada', t = 0, raf = 0, mae = 0, osoi = 0, kazu = 0, S = null, moto = null, mado = { x: null, y: null }, owari = false, sen = 0, y0 = 0;
    // 写しを2枚。同じ字を、同じ場所に、白で。切り抜く点は2枚とも同じ1つの先端から出す
    function utsushi() {
      ['m', 'k'].forEach(function (k, i) {
        var f = d.createElement('div'); f.className = 'men-' + k; f.setAttribute('aria-hidden', 'true'); f.setAttribute('inert', '');
        o.utsusu.forEach(function (e) { var c = e.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(function (x) { x.removeAttribute('id'); }); c.querySelectorAll('[for],[aria-controls]').forEach(function (x) { x.removeAttribute('for'); x.removeAttribute('aria-controls'); }); f.appendChild(c); });
        men.appendChild(f); m[i] = f;
      });
    }
    function hakaru() { Z = o.hakaru(); W = Z.W; H = Z.H; }
    // 面になったときの、先端と大きさ。縁が画面の角をちょうど通る所
    function MEN() { return Z.tate ? { x: W + Z.g, y: Z.g, u: Z.U, a: 90 } : { x: Z.g, y: -Z.g, u: Z.U, a: 0 }; }
    function kaku(a, b) { b = b || a; m[0].style.clipPath = YA.poly(YA.ten(a.x, a.y, a.u, { ura: true, kaku: a.a })); m[1].style.clipPath = YA.poly(YA.ten(b.x, b.y, b.u, { kaku: b.a })); S = a; }
    // 2つの姿の間。大きさは比でつなぐので、寄る速さがずっと同じに感じる
    function aida(A, B, k) { var u = A.u * Math.pow(B.u / A.u, k), r = B.u / A.u, q = (1 - u / A.u) / (1 - r); if (Math.abs(1 - r) < 1e-6) q = k; return { x: A.x + (B.x - A.x) * q, y: A.y + (B.y - A.y) * q, u: u, a: (A.a || 0) + ((B.a || 0) - (A.a || 0)) * k }; }
    function naru(s) { if (sugata === s) return; sugata = s; root.setAttribute('data-futari', s); men.hidden = s === 'shiro'; if (o.kawatta) o.kawatta(s); }
    function koko() { return Z.tate ? { x: Z.g * 0 + W * .5, y: Z.g, u: 5, a: 90 } : { x: Z.g, y: Z.ty, u: Z.s / 19.1, a: 0 }; }
    function hiku(v) { root.style.setProperty('--sen', v.toFixed(4)); }
    // はじめ：離れて立つ→黒が先に着く→0.4秒あとに緑→止まる→寄る→線
    function hajime(T) {
      var K = koko(), u = K.u, A, B;
      if (Z.tate) { A = { x: W * .74, y: Z.g * .52, u: u, a: 90 }; B = { x: W * .34, y: Z.g + (H - Z.g) * .72, u: u, a: 90 }; }
      else { A = { x: Z.g * .31, y: H * .8, u: u, a: 0 }; B = { x: Z.g + (W - Z.g) * .7, y: Z.y0 * .74, u: u, a: 0 }; }
      var k = te((T - 80) / 420), n = te((T - 430) / 470), ko = function (P, v, s) { var c = 1 - v, cx = (P.x + K.x) / 2 + s * Math.abs(P.y - K.y) * .28, cy = (P.y + K.y) / 2 + s * Math.abs(P.x - K.x) * .16; return { x: c * c * P.x + 2 * c * v * cx + v * v * K.x, y: c * c * P.y + 2 * c * v * cy + v * v * K.y, u: u, a: K.a }; };
      if (T < 1000) kaku(ko(A, n, 1), ko(B, k, -1));
      else { var z = hairu((T - 1000) / 620); kaku(aida(K, MEN(), z)); }
      hiku(hairu((T - 1700) / 300));
      if (T >= 2000) { kaku(MEN()); hiku(1); naru('men'); }
    }
    function mato() { var e; if (mado.x !== null) return { x: mado.x, y: mado.y + scrollY, u: YA.TE, a: 0 }; e = Z.te; return { x: e[0], y: e[1] + (e[3] ? scrollY : 0), u: e[2], a: 0 }; }
    // 縮む：黒が先に手元へ。緑は、少しあとから追いついて、同じ1点を指す
    var NAGASA = 820, OKURE = 110;
    var hayasa = YA.kyoku(.36, .02, .14, 1);
    function chijimu(T) {
      var B = mato(), A = moto, f = function (T) { var P = aida(A, B, hayasa(T / NAGASA)); if (T >= NAGASA) { var j = Math.min(1, (T - NAGASA) / 90), n = Math.hypot(B.x - A.x, B.y - A.y) || 1, s = 2 * (1 - j); P = { x: B.x + (B.x - A.x) / n * s, y: B.y + (B.y - A.y) / n * s, u: B.u, a: 0 }; } return P; };
      kaku(f(T - OKURE), f(T)); if (T >= NAGASA + OKURE + 90) { naru('shiro'); if (o.tsuita) o.tsuita(B.x, B.y, mado.x !== null); }
    }
    function hirogaru(T) { var k = hairu(T / 900); kaku(aida(moto, MEN(), k)); if (T >= 900) naru('men'); }
    // 送りに合わせて縮む（スマホ）。280px ぶんで、頭の印に入る
    function okuri() { var p = Math.min(1, Math.max(0, scrollY / 280)), e = Z.te, B = { x: e[0], y: e[1] + scrollY, u: e[2], a: 0 }; if (p >= 1) { if (sugata !== 'shiro') naru('shiro'); return; } men.hidden = false; if (p <= 0) { kaku(MEN()); naru('men'); return; } naru('okuri'); var k = p * p * (3 - 2 * p); kaku(aida(MEN(), B, k)); }
    function tick(dt, n) { n = n || 1; while (n--) { if (owari) return; t += dt; if (sugata === 'hajime') hajime(t); else if (sugata === 'chijimu') chijimu(t); else if (sugata === 'hirogaru') hirogaru(t); } }
    function mawasu(now) {
      raf = 0; if (owari) return; var dt = mae ? now - mae : 16; mae = now; if (++kazu > 3 && dt > 24) osoi++; if (osoi >= 3 && sugata === 'hajime') { hiku(1); kaku(MEN()); naru('men'); return; }
      tick(Math.min(dt, 48)); if (/hajime|chijimu|hirogaru/.test(sugata)) hashiru();
    }
    function hashiru() { if (!raf && !window.__manual) raf = requestAnimationFrame(mawasu); }
    function kiru(s) { t = 0; mae = 0; kazu = 0; osoi = 0; moto = S || MEN(); men.hidden = false; naru(s); hashiru(); }
    var F = {
      sugata: function () { return sugata; }, tick: tick, ima: function () { return S; },
      hajimeru: function (sugu) { hakaru(); if (!m.length) utsushi(); if (Z.tate && scrollY > 2) { naru('men'); hiku(1); okuri(); return; } if (sugu) { hiku(1); kaku(MEN()); naru('men'); } else { hiku(0); hajime(0); kiru('hajime'); hajime(0); } },
      chijimeru: function (x, y) { if (sugata === 'shiro' || sugata === 'chijimu' || sugata === 'mada') return; if (x !== undefined) { mado.x = x; mado.y = y; } hiku(1); if (Z.tate && x === undefined) return okuri(); kiru('chijimu'); },
      hirogeru: function () { if (sugata !== 'shiro' && sugata !== 'chijimu') return; hakaru(); var B = mato(); if (sugata === 'shiro') S = B; kiru('hirogaru'); },
      mado: function (x, y) { mado.x = x; mado.y = y; }, okuri: function () { if (Z && Z.tate && !/hajime|chijimu|hirogaru|mada/.test(sugata)) okuri(); },
      resize: function () { if (!Z) return; hakaru(); if (sugata === 'men') kaku(MEN()); else if (Z.tate) F.okuri(); },
      dispose: function () { owari = true; cancelAnimationFrame(raf); men.textContent = ''; }
    };
    return F;
  };

  /* ── となりの緑の矢印 ── 先に行って待つ。読む人が止まって0.3秒たつと、1回だけ動く。本文の上には乗らない */
  YA.tonari = (function () {
    var e = null, x = 0, y = 0, raf = 0, A = null, saki = null, hanare = false, machi = 0;
    function tsukuru() { if (e) return e; e = d.createElement('div'); e.className = 'tonari'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = YA.e(true); d.body.appendChild(e); return e; }
    function oku(X, Y) { x = X; y = Y; tsukuru().style.transform = 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px)'; }
    function mawasu(now) { raf = 0; if (!A) return; if (!A.t) A.t = now; var k = te((now - A.t) / A.L); oku(A.x + (A.X - A.x) * k, A.y + (A.Y - A.y) * k + Math.sin(k * Math.PI) * A.s); if (k < 1) raf = requestAnimationFrame(mawasu); else { A = null; e.removeAttribute('data-ugoku'); if (saki) saki.setAttribute('data-sashita', ''); } }
    function basho(el) { var r = el.getClientRects()[0] || el.getBoundingClientRect(), u = innerWidth < 700 ? 6 : 12, n = parseFloat(getComputedStyle(el).fontSize) || 17; return [r.left + scrollX - u, r.top + scrollY + r.height / 2 - n * .18, r.height]; }
    var T = {
      e: tsukuru, oku: function (X, Y) { tsukuru().setAttribute('data-deta', ''); oku(X, Y); },
      iku: function (el) { if (!el || hanare) return; if (saki === el && !A) return; var p = basho(el); if (p[0] < 8) return; if (saki) saki.removeAttribute('data-sashita'); saki = el; var hajimete = !e || !e.hasAttribute('data-deta'); tsukuru(); if (hajimete || !ugoki()) { e.setAttribute('data-deta', ''); oku(p[0], p[1]); el.setAttribute('data-sashita', ''); return; } var L = Math.hypot(p[0] - x, p[1] - y); if (L > innerHeight * 1.6) { oku(p[0], p[1] > y ? scrollY - 30 : scrollY + innerHeight + 10); L = Math.hypot(p[0] - x, p[1] - y); } e.setAttribute('data-ugoku', ''); A = { x: x, y: y, X: p[0], Y: p[1], L: YA.jikan(L, p[2]), s: Math.min(24, L * .06), t: 0 }; if (!raf) raf = requestAnimationFrame(mawasu); },
      naosu: function () { if (saki && !A && !hanare) { var p = basho(saki); oku(p[0], p[1]); } },
      hanareru: function () { hanare = true; tsukuru().setAttribute('data-hanare', ''); }, modoru: function () { hanare = false; tsukuru().removeAttribute('data-hanare'); saki = null; },
      hanare: function () { return hanare; }, saki: function () { return saki; }, dispose: function () { cancelAnimationFrame(raf); clearTimeout(machi); if (e) e.remove(); e = null; }
    };
    return T;
  })();
})();
