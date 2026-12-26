/* 止まる所から逆に測る式と、同じ表をどの高さの目からでも描く部品。書き出し（node）と画面の両方で、同じものを使う。
   式　　 MICHI.kyori(時速) 止まれる距離m ／ hayasa(m) その距離で止まれる時速 ／ byou(m) 止まるまでの秒 ／ yokosen(m) 0.2秒ごとの横線の位置 [m…]（止まる線から逆に）
   絵　　 MICHI.egaku(表, 目, 秒) → SVG の文字列。秒＝走りはじめてからの時間（渡さなければ、止まった姿）
   目　　 {w,h, fx,fy, cx,cy, x,y, takasa, utsu}　w・h は絵の大きさ、cx・cy は目の正面の点、takasa は目の高さm、utsu はうつむき（度。90で真上から）
   　　　 MICHI.ue(w,h,{x0,x1,y0,y1})＝真上から見る目。MICHI.unten(w,h,{hy,cx,te})＝運転席の目（hy 水平線、te 足もとの見えはじめのy）
   表　　 [{k:'m',p:[[x,y]…],c:'色'}　面 ／ {k:'s',p,w,c}　線（既定は白） ／ {k:'j',t:'逆算',x,y,w,r,c}　路面に寝た字（幅w m。1字の幅の6倍の長さ）
   　　　 {k:'h',p:[通り道…終わりが止まる所],w:帯の幅,v:時速,o:遅れ,c:1橙0白,ato:1,yoko:1,saki:車の先から線まで,nokori:いつもこの残りm}　走ってきて止まる車と、止まれる距離の帯
   　　　 {k:'k',x,y,r,c}　止まっている車 ／ {k:'t',t:'文',x,y,s:字の大きさpx,a:'middle'}　ふつうの字（画面の向きのまま） ／ {k:'g',href,x,y,w,h}　絵 ] */
(function (g) {
  'use strict';
  var G = 1 / (.012 * 12.96), HAN = .36;   // 6.43 m/s²、はじめの0.36秒は同じ速さ
  function kyori(v) { return .1 * v + .006 * v * v; }
  function hayasa(m) { return (-.1 + Math.sqrt(.01 + .024 * Math.max(0, m))) / .012; }
  function byou(m) { return HAN + hayasa(m) / 3.6 / G; }
  function nokori(m, t) { var v = hayasa(m) / 3.6; if (t <= HAN) return m - v * t; var q = v - G * (t - HAN); return q <= 0 ? 0 : q * q / (2 * G); }   // t秒後の、残り
  function yokosen(m) { var o = [], T = byou(m); for (var k = 1; k * .2 < T; k++) o.push(nokori(m, T - k * .2)); return o; }
  var I = { michi: '#B4DCCB', michi2: '#C3E3D5', michi3: '#DDF0E7', shiro: '#fff', ji: '#0E2B26', sakura: '#FFC983', koi: '#A3D2BE', sora: '#F4FBF7', sora2: '#E4F4EC' };
  var S = function (n) { return (Math.round(n * 10) / 10).toString(); };

  // ── 目 ──
  function ue(w, h, o) { // 真上から。x0〜x1 m を幅いっぱいに
    var k = w / (o.x1 - o.x0), y0 = o.y0 === undefined ? -(h / k) / 2 : o.y0; return { w: w, h: h, fx: k, fy: k, cx: 0, cy: h, x: o.x0, y: y0, takasa: 1, utsu: 90 };
  }
  function unten(w, h, o) { // 運転席。目の高さは1.2m。te＝白い線の手前の縁が座る y、E＝そこまでの距離
    var E = 4.147, fy = (o.te - o.hy) * E / 1.2; return { w: w, h: h, fx: o.fx || fy, fy: fy, cx: o.cx, cy: o.hy, x: 0, y: -E, takasa: 1.2, utsu: 0, te: o.te, zoom: 1 };
  }
  function tou(w, h, o) { // 高い所から見おろす（塔20m・手もと3m・人の目1.6m）
    return { w: w, h: h, fx: o.f || w * 1.05, fy: o.f || w * 1.05, cx: o.cx === undefined ? w / 2 : o.cx, cy: o.cy === undefined ? h * .5 : o.cy, x: o.x || 0, y: o.y || 0, takasa: o.takasa, utsu: o.utsu };
  }
  function utsusu(me) { // 路面の点 → 画面の点
    var r = me.utsu * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), h = me.takasa; if (me.utsu === 90) { c = 0; s = 1; }
    var f = function (x, y) { x -= me.x; y -= me.y; var d = y * c + h * s, u = y * s - h * c; return [me.cx + me.fx * x / d, me.cy - me.fy * u / d, d]; };
    f.d = function (y) { return (y - me.y) * c + h * s; }; f.c = c; f.oku = c > .02 ? (.55 - h * s) / c + me.y : -1e9; return f;
  }
  function kiru(p, y0) { // 目の後ろへ回る分を切る
    if (y0 < -1e8) return p; var o = []; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], A = a[1] >= y0, B = b[1] >= y0; if (A) o.push(a); if (A !== B) { var t = (y0 - a[1]) / (b[1] - a[1]); o.push([a[0] + (b[0] - a[0]) * t, y0]); } } return o;
  }
  // ── 通り道 ──
  function yumi(cx, cy, r, a0, a1, n) { var o = []; n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) / 5)); for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
  function nagasa(p) { for (var n = 0, i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; }
  function soko(p, m) { // 終わりから m 戻った所と、向き（度。前＝y+ が0、右まわりが正）
    for (var i = p.length - 1; i > 0; i--) { var a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; if (m <= l || i === 1) return { x: b[0] - (b[0] - a[0]) * m / l, y: b[1] - (b[1] - a[1]) * m / l, r: Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI, i: i }; m -= l; }
  }
  function owari(p, m0, m1) { // 終わりから m0〜m1 戻った間の通り道
    var a = soko(p, m1), b = soko(p, m0); if (!a) return p; return [[a.x, a.y]].concat(p.slice(a.i, b.i), [[b.x, b.y]]);
  }
  function haba(p, w) { // 通り道に幅を付けて、面にする
    var L = [], R = [], n = p.length; for (var i = 0; i < n; i++) { var a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / l * w / 2, y = -(b[0] - a[0]) / l * w / 2; L.push([p[i][0] - x, p[i][1] - y]); R.unshift([p[i][0] + x, p[i][1] + y]); } return L.concat(R);
  }
  var JI = {};
  // ── 描く ──
  function egaku(hyou, me, byo, J) {
    var U = utsusu(me), o = [], ue_ = [], ku_ = [], ji = J || JI;
    function men(p, c, z) { p = kiru(p, U.oku); if (p.length < 3) return; o.push('<path fill="' + c + '"' + (z || '') + ' d="M' + p.map(function (q) { var a = U(q[0], q[1]); return S(a[0]) + ' ' + S(a[1]); }).join('L') + 'Z"/>'); }
    function sen(p, c, w, z) { // 画面の上で同じ太さの線（帯のふちなど）
      if (U.oku > -1e8) p = p.filter(function (q) { return q[1] >= U.oku; }); if (p.length > 1) o.push('<path fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (z || '') + ' d="M' + p.map(function (q) { var a = U(q[0], q[1]); return S(a[0]) + ' ' + S(a[1]); }).join('L') + '"/>');
    }
    function kuruma(x, y, r, c) { // 車の先が (x,y)。真上に近い眺めだけ
      var a = U(x, y), k = me.fx / a[2], q = U(x + Math.sin(r * Math.PI / 180), y + Math.cos(r * Math.PI / 180)), d = Math.atan2(q[1] - a[1], q[0] - a[0]) * 180 / Math.PI, L = 5 * k;
      ku_.push('<g transform="translate(' + S(a[0]) + ' ' + S(a[1]) + ') rotate(' + S(d) + ')"><ellipse cx="' + S(-2.25 * k) + '" cy="' + S(.10 * k) + '" rx="' + S(2.34 * k) + '" ry="' + S(1.03 * k) + '" fill="#0E2B26" opacity=".13"/><image href="img/' + (c ? 'kuruma' : 'kuruma-shiro') + '.webp" x="' + S(-L + .25 * k) + '" y="' + S(-L / 4) + '" width="' + S(L) + '" height="' + S(L / 2) + '" preserveAspectRatio="none"/></g>');
    }
    hyou.forEach(function (e) {
      if (e.k === 'm') men(e.p, I[e.c] || e.c || I.michi, e.z); else if (e.k === 's') men(haba(e.p, e.w || .3), I[e.c] || e.c || I.shiro, e.z);
      else if (e.k === 'f') sen(e.p, I[e.c] || e.c || I.ji, e.w || 2, e.z);
      else if (e.k === 'k') kuruma(e.x, e.y, e.r || 0, e.c);
      else if (e.k === 'j') { // 路面に寝た字
        var Z = Array.from(e.t), W = Z.reduce(function (a, c) { return a + (/[。、]/.test(c) ? .46 : 1); }, 0), w = e.w / W, l = w * (e.tate || 6), a = (e.r || 0) * Math.PI / 180, X = 0, d = '';
        Z.forEach(function (c) { var P = ji[c]; if (P) d += P.replace(/(-?\d+) (-?\d+)/g, function (m, x, y) { var i = X + x / 1000 * w, j = (+y + 120) / 1000 * l, q = U(e.x + i * Math.cos(a) + j * Math.sin(a), e.y - i * Math.sin(a) + j * Math.cos(a)); return S(q[0]) + ' ' + S(q[1]); }); X += (/[。、]/.test(c) ? .46 : 1) * w; });
        if (U.d(e.y) > .3) o.push('<path fill="' + (I[e.c] || e.c || I.ji) + '"' + (e.z || '') + ' d="' + d + '"/>');
      } else if (e.k === 'h') { // 止まる所を持つ、1本の走り
        var m = e.v ? kyori(e.v) : e.m || nagasa(e.p), r = e.nokori !== undefined ? e.nokori : byo === undefined ? 0 : nokori(m, Math.max(0, byo - (e.o || 0))), w = e.w || 1.75, s = e.saki === undefined ? 2.247 : e.saki;
        if (e.yoko) yokosen(m).forEach(function (y) { var q = soko(e.p, y); men(haba(owari(e.p, y - .06, y + .06), e.yoko > 1 ? e.yoko : w * 1.9), I.shiro, ' opacity=".95"'); });
        var mo = o; o = ue_; if (e.ato) { var A = owari(e.p, 0, m); [-1, 1].forEach(function (x) { sen(haba(A, w * .62).slice(x < 0 ? 0 : A.length, x < 0 ? A.length : undefined), I.sakura, e.ato, ' opacity=".9"'); }); }
        if (r > .02) { var B = owari(e.p, 0, r), P = haba(B, w); men(P, I.sakura, ' opacity=".94"'); sen(P.slice(0, B.length), I.ji, e.fuchi || 1.6); sen(P.slice(B.length), I.ji, e.fuchi || 1.6); }
        o = mo; if (e.c !== undefined) { var K = soko(e.p, r + s); kuruma(K.x, K.y, K.r, e.c); }
      } else if (e.k === 't') { var Q = U(e.x, e.y); ku_.push('<text x="' + S(Q[0] + (e.dx || 0)) + '" y="' + S(Q[1] + (e.dy || 0)) + '" font-size="' + (e.s || 14) + '"' + (e.a ? ' text-anchor="' + e.a + '"' : '') + ' fill="' + (I[e.c] || e.c || I.ji) + '"' + (e.b ? ' font-weight="' + e.b + '"' : '') + '>' + e.t + '</text>'); }
      else if (e.k === 'g') { var V = e.px ? [e.x, e.y] : U(e.x, e.y); ku_.push('<image href="' + e.href + '" x="' + S(V[0]) + '" y="' + S(V[1]) + '" width="' + S(e.w) + '" height="' + S(e.h) + '" preserveAspectRatio="none"/>'); }
    });
    return o.join('') + tsubu(me) + ue_.join('') + ku_.join('');
  }
  // 舗装の粒。先のある眺めでは、遠いほど細かく、うすく
  function tsubu(me) {
    var w = me.w, h = me.h, r = function (y0, y1, n, a) { return '<rect y="' + S(h * y0) + '" width="' + w + '" height="' + S(h * (y1 - y0)) + '" fill="url(#t' + n + ')" opacity="' + a + '"/>'; };
    return me.utsu > 80 ? r(0, 1, 3, .28) : r(0, .14, 1, .13) + r(.14, .42, 2, .21) + r(.42, 1, 3, .3);
  }
  g.MICHI = { G: G, HAN: HAN, IRO: I, kyori: kyori, hayasa: hayasa, byou: byou, nokori: nokori, yokosen: yokosen, ue: ue, unten: unten, tou: tou, utsusu: utsusu, yumi: yumi, nagasa: nagasa, soko: soko, owari: owari, haba: haba, egaku: egaku };
})(typeof window !== 'undefined' ? window : globalThis);
