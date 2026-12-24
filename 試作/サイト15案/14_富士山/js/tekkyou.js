/* トップの窓だけに要る物：鉄骨の橋と、景色の中に立つ文。keshiki.js に差し込んで使う。
     TEKKYOU(k)                      k（描画器）に、次の2つを足す
     k.kakeru(窓, {kara, made})      橋を掛ける。kara〜made は、手前の層の m
     k.tateru(窓, [{bun, d 距離 m, taka 高さ m, px 字の大きさ, x 左の位置, a 濃さ, T 空気, mawaru 一周の幅, tomaru 窓に対して動かない, ashi 足}])
                                     文を立てる。遠い文は実物が大きく、近い文は小さい。見かけの大きさは px で決める */
(function () {
  'use strict';
  var M = window.MONO, HASHI = 5, TEMAE = 50, F = M.fude, kara = M.kara, men = F.men, sen = F.sen;
  function yuru(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  /* ── 鉄骨 ── 横 4.8m・縦 2.4m ぶんを焼き、上下左右へくり返して使う。細い平たい材を斜めに組み、柱で留める。
     平たい面・右上の光・左下の影・びょうの4段で彫る */
  function tekkotsu(s) { // s：1m が何画素か
    var KAN = 1.2, W = 4.8, H = 2.4, can = document.createElement('canvas'), c, i, j, x, y; can.width = W * s; can.height = H * s; c = can.getContext('2d'); c.scale(s, s);   // KAN：綾の目の幅（m）
    function byou(x, y, r) { c.fillStyle = '#586873'; c.beginPath(); c.arc(x - r * .3, y + r * .35, r, 0, 7); c.fill(); c.fillStyle = '#b3bfc2'; c.beginPath(); c.arc(x + r * .2, y - r * .2, r * .72, 0, 7); c.fill(); }
    // 平たい材。a から b へ。w は幅
    function zai(a, b, w, iro) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; if (nx < 0) { nx = -nx; ny = -ny; }
      function e(p, q) { return [[a[0] + nx * p, a[1] + ny * p], [b[0] + nx * p, b[1] + ny * p], [b[0] + nx * q, b[1] + ny * q], [a[0] + nx * q, a[1] + ny * q]]; }
      men(c, e(-w / 2 - .013, w / 2), '#566671'); men(c, e(-w / 2, w / 2), iro); men(c, e(w * .1, w / 2), 'rgba(220,227,226,.17)'); men(c, e(w / 2 - .009, w / 2 + .004), '#cdd5d3');
    }
    for (i = -3; i < 7; i++) zai([i * KAN - .1, -.1], [i * KAN + H + .1, H + .1], .074, '#7a8a96');          // 奥の斜め
    for (i = -3; i < 7; i++) { c.globalAlpha = .24; sen(c, [[i * KAN + H + .07, -.06], [i * KAN - .13, H + .14]], .08, '#2f3f4b'); c.globalAlpha = 1; zai([i * KAN + H + .1, -.1], [i * KAN - .1, H + .1], .074, '#8b9ba6'); }   // 手前の斜めと、その影
    // 斜めどうしの交わる所は、4つのびょうで留める
    for (i = -1; i < 10; i++) for (j = -1; j < 6; j++) if (!((i + j) % 2)) [[0, -.028], [.028, 0], [0, .028], [-.028, 0]].forEach(function (q) { byou(i * KAN / 2 + q[0], j * KAN / 2 + q[1], .009); });
    // 柱。幅の広い板に、びょうが2列
    [.12, 2.52, 4.92].forEach(function (x) {
      c.globalAlpha = .22; sen(c, [[x - .06, 0], [x - .06, H]], .17, '#2f3f4b'); c.globalAlpha = 1; zai([x, H + .1], [x, -.1], .18, '#7f909b');
      for (y = .06; y < H; y += .12) { byou(x - .062, y, .011); byou(x + .062, y, .011); }
    });
    return can;
  }

  /* ── 文を焼く ── 1つずつ、見える大きさのままで。左下に厚み、右上に光 */
  function bun(L, fonto) {
    var can = document.createElement('canvas'), c = can.getContext('2d'), W = 64, H = 0, o; function fs(p) { return '400 ' + p + 'px ' + fonto; }
    o = L.map(function (b) { c.font = fs(b[1]); var w = Math.ceil(c.measureText(b[0]).width + b[1]), h = Math.ceil(b[1] * 1.7), y = H; W = Math.max(W, w); H += h; return { w: w, h: h, y: y, p: b[1] }; }); can.width = W; can.height = H;
    return { can: can, o: o.map(function (q, i) {
      var p = q.p, x = p * .5, y = q.y + p * 1.14, j, n = Math.max(2, Math.round(p / 14)); c.font = fs(p);
      for (j = n; j > 0; j--) { c.fillStyle = 'rgba(16,34,52,.92)'; c.fillText(L[i][0], x - j * .5, y + j * .5); } c.fillStyle = '#a9bac5'; c.fillText(L[i][0], x + .6, y - .6); c.fillStyle = '#1f3c59'; c.fillText(L[i][0], x, y);
      return { u0: 0, u1: q.w / W, v0: (q.y + .5) / H, v1: (q.y + q.h - .5) / H, l: q.w / p, m: 1, ue: 1.14, sh: q.h / p - 1.14 };
    }) };
  }

  window.TEKKYOU = function (k) {
    var D = k.dougu, SEN = [.26, .33, .39], F_HASHI = D.KYOTSU + `uniform sampler2D uTk; uniform vec4 uHs; uniform float uBu,uKoi; ${D.KUJI}
    void main(){
      vec2 p=basho(); float y=(p.y-uH)*uHs.w, n=clamp(ceil(uBu/2.5),1.,18.), j=mix(.5,h1(floor(p.y/1.6)),smoothstep(24.,60.,uBu)); vec4 t=vec4(0.);
      for(float i=0.;i<18.;i++){if(i>=n)break;float x=p.x+uBu*((i+j)/n-.5);if(x>uHs.x&&x<uHs.y)t+=textureLod(uTk,vec2((x-uHs.x)/uHs.z,y),clamp(log2(uBu/n/1.4),0.,3.));}
      t/=n; if(t.a<.004)discard; vec3 c=mix(uKu,t.rgb/t.a*uHi,uKoi); o=vec4(c*t.a,t.a);
    }`, e1, e2, P;
    k.kakeru = function (x, h) { var m = D.sagasu(x); if (m) m.hashi = h; };
    k.tateru = function (x, L) { var m = D.sagasu(x); if (m) { m.ji = null; m.bun = L; k.kakinaosu(); } };
    // 鉄骨。d の所に立つ1枚。速すぎて目に見えない間は、うすい幕になる
    function tetsu(V, q, hj, d, zure, koi) {
      var gl = k.gl, T = D.T, W = D.W(), sp = V.f / TEMAE, b = TEMAE / d, g = V.f / d, x0 = (V.n - hj.made * sp) * b + zure * V.f * .3, x1 = x0 + (hj.made - hj.kara) * sp * b, kan = 2.4 * g; if (x0 > W + 700 || x1 < -700) return;
      if (!T.hashi) T.hashi = D.kumu(D.V_ZEN, F_HASHI, ['a']); if (!T.tk) T.tk = D.e(e1 = e1 || tekkotsu(320), 0, 0, { kake: 1, yoko: 1, tate: 1, mip: 3 }); P = T.hashi;
      var u = D.tsukau(P, V, q), kazu = V.haya * b / kan, h = yuru(4, 8, kazu); D.haru(P, 'uTk', T.tk, 1); D.f4(u, 'uHs', x0, x1, 4.8 * g, 1 / (2.4 * g)); D.f1(u, 'uBu', kara(V.bure * b, kan * .8, h)); D.f1(u, 'uKoi', koi * kara(1, .34, h)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); D.zenmen(); gl.disable(gl.BLEND);
    }
    function tateta(m, q, d0, d1) {
      var V = m.V, L = m.bun, gl = k.gl, r = D.r(), W = D.W(); if (!L || !L.length) return;
      if (!m.ji) { e2 = bun(L.map(function (b) { return [b.bun, Math.round(b.px * r)]; }), getComputedStyle(document.documentElement).getPropertyValue('--min') || 'serif'); if (m.jt) gl.deleteTexture(m.jt); m.jt = D.e(e2.can, 0, 0, { kake: 1 }); m.ji = e2.o; }
      L.forEach(function (b, i) {
        if (b.d < d0 || b.d >= d1 || !(b.a > .01)) return; var g = m.ji[i], n = b.tomaru ? 0 : V.n * TEMAE / b.d, w = b.px * g.l, x = b.x + n, Z = b.mawaru; if (Z) x = ((x + w) % Z + Z) % Z - w; b.X = x;
        var y = D.ashimoto(V, b.d) - V.f * (b.taka || 0) / b.d, T = Math.max(b.T || 0, Math.exp(-b.d / V.D)), s = V.f / b.d; if (!b.ashi || x > W || x + w < 0) return;
        for (var j = 0; j < 4; j++) { var px = x + b.px * .5 + (w - b.px) * (.05 + j * .3); D.hiku(q.o.sen, px, y + b.px * .1, px, D.ashimoto(V, b.d) + 4, Math.max(1, .11 * s), SEN, T, b.a); }
      });
      D.nagasu(V, q);
      L.forEach(function (b, i) { if (b.d < d0 || b.d >= d1 || !(b.a > .01)) return; D.oku(V, m.ji[i], Math.round(b.X * r) / r, Math.round((D.ashimoto(V, b.d) - V.f * (b.taka || 0) / b.d) * r) / r, b.d, { px: Math.round(b.px * r) / r, T: Math.max(b.T || 0, Math.exp(-b.d / V.D)), a: b.a }); });
      D.nagasu(V, q, m.jt);
    }
    // 描く順：遠く → 中ほど → 手前 → 橋
    k.sashi = function (m, q, dan) { if (dan === 1) tateta(m, q, 2000, 1e9); else if (dan === 2) { tateta(m, q, 100, 2000); tateta(m, q, 0, 100); } else if (m.hashi) { tetsu(m.V, q, m.hashi, 9, .375, .46); tetsu(m.V, q, m.hashi, HASHI, 0, .92); } };
  };
})();
