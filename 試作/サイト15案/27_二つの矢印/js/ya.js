/* 2つの矢印。形は1つだけで、緑は黒の左右の裏返し。値を渡すと、場所・大きさ・傾き・幅が変わる。
   YA.ten(x, y, u, {ura, kaku, haba})  7つの点。x,y＝指す点、u＝大きさ（19.1u が矢印の高さ）、ura＝裏返し、kaku＝傾き（度）、haba＝幅（1〜0。0で縦の棒）
   YA.poly(点)                          clip-path に入れる字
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
  YA.e = function (ura, cls) { return '<svg class="ya ' + (ura ? 'ya-m' : 'ya-k') + (cls ? ' ' + cls : '') + '" viewBox="' + (ura ? '-12 0 12 19.1' : '0 0 12 19.1') + '" aria-hidden="true" focusable="false"><path d="M' + KATA.map(function (p) { return (ura ? -p[0] : p[0]) + ' ' + p[1]; }).join('L') + 'Z"/></svg>'; };
  // 速さの型。hairu＝先に一気に、あとは静かに　te＝人の手の動き
  var hairu = YA.hairu = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }, te = YA.te = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * t * (10 + t * (6 * t - 15)); };
  // ゆっくり動き出して、長く静かに止まる曲線（4つの値は、CSS の cubic-bezier と同じ）
  YA.kyoku = function (a, b, c, e) { function v(p, q, s) { var r = 1 - s; return 3 * r * r * s * p + 3 * r * s * s * q + s * s * s; } return function (x) { if (x <= 0) return 0; if (x >= 1) return 1; var l = 0, h = 1, m = x; for (var i = 0; i < 18; i++) { m = (l + h) / 2; if (v(a, c, m) < x) l = m; else h = m; } return v(b, e, m); }; };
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
    // はじめ：黒は、合う場所に立っている→緑が着く→止まる→寄る→線
    function hajime(T) {
      var K = koko(), u = K.u, A;
      if (Z.tate) { A = { x: W * .74, y: Z.g * .52, u: u, a: 90 }; }
      else { A = { x: Z.g * .31, y: H * .8, u: u, a: 0 }; }
      var n = te((T - 80) / 520), ko = function (P, v, s) { var c = 1 - v, cx = (P.x + K.x) / 2 + s * Math.abs(P.y - K.y) * .28, cy = (P.y + K.y) / 2 + s * Math.abs(P.x - K.x) * .16; return { x: c * c * P.x + 2 * c * v * cx + v * v * K.x, y: c * c * P.y + 2 * c * v * cy + v * v * K.y, u: u, a: K.a }; };
      if (T < 640) kaku(ko(A, n, 1), K);
      else { var z = hairu((T - 640) / 620); kaku(aida(K, MEN(), z)); }
      hiku(hairu((T - 1340) / 300));
      if (T >= 1640) { kaku(MEN()); hiku(1); naru('men'); }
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
    // スマホ：縮めずに、送りにまかせて流れる。最初の画面を過ぎたら、しまう
    function okuri() { if (scrollY >= H) { naru('shiro'); return; } if (sugata !== 'men' || !S) kaku(MEN()); naru('men'); }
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

  /* ── となりの緑の矢印 ── 読む人が止まって0.3秒たつと、行き先の左の余白に立つ。動くのは、その余白の中だけで短く1回。字の上は通らない */
  YA.tonari = (function () {
    var e = null, saki = null, hanare = false;
    function tsukuru() { if (e) return e; e = d.createElement('div'); e.className = 'tonari'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = YA.e(true); d.body.appendChild(e); return e; }
    function oku(x, y) { tsukuru().setAttribute('data-deta', ''); e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
    function basho(el) { var r = el.getClientRects()[0] || el.getBoundingClientRect(), u = innerWidth < 700 ? 6 : 8, n = parseFloat(getComputedStyle(el).fontSize) || 17; return [r.left + scrollX - u, r.top + scrollY + r.height / 2 - n * .18]; }
    return {
      oku: oku,
      iku: function (el) { if (!el || hanare) return; var p = basho(el), onaji = saki === el; if (p[0] < 8) return; saki = el; oku(p[0], p[1]); if (!onaji && ugoki() && e.animate) e.firstChild.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.45,0,.2,1)' }); },
      naosu: function () { if (saki && !hanare) { var p = basho(saki); oku(p[0], p[1]); } },
      shimau: function () { if (e && !saki) e.removeAttribute('data-deta'); },   // 手元に出たまま、行き先が無いとき
      hanareru: function () { hanare = true; tsukuru().setAttribute('data-hanare', ''); }, modoru: function () { hanare = false; tsukuru().removeAttribute('data-hanare'); saki = null; },
      hanare: function () { return hanare; }
    };
  })();
})();
