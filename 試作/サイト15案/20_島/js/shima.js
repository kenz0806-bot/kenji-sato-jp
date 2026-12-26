/* 島と水。白い厚紙を20枚重ねた地形と、深さで色の決まる水。
   1) Shima.chikei({...})  文字の置き場所から、地形（高さの表）を計算する
   2) Shima.oku(入れ物, {...})  その地形と水を canvas に描き、水位を動かす。使い方は kata/kimari.md の6 */
(function (G) {
  'use strict';
  var DAN = 20;                                  // 紙の枚数。どのページも同じ
  var NAGARE = 0.42;                             // 面の上を水際が渡る割合（残りの時間は、縁で止まっている）

  // ── 色。深さだけで決まる1つの色相 ──────────────────────
  var IRO = [                                    // [深さ, 明るさ, 濃さ]（OKLCH。色相は動かさない）。浅瀬は平らな水色で、深い所へ段で変わる
    [0, .824, .058], [4, .786, .066], [5, .740, .076], [6, .676, .088], [8, .626, .096], [9.4, .534, .103],
    [10.4, .454, .104], [12, .378, .097], [14, .328, .089], [16, .305, .084], [18, .285, .079], [20, .268, .073]];
  var SHIKISOU = 252;
  function oklch(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]
      .map(function (v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055; });
  }
  function mizuiro(d) {
    d = d < 0 ? 0 : d > DAN ? DAN : d;
    for (var i = 1; i < IRO.length; i++) if (d <= IRO[i][0]) { var p = IRO[i - 1], q = IRO[i], t = (d - p[0]) / (q[0] - p[0]); return oklch(p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, SHIKISOU); }
  }

  // ── いつも同じ乱数と、なめらかな揺らぎ ──────────────────
  function tane(na) { var h = 2166136261; na = String(na); for (var i = 0; i < na.length; i++) { h ^= na.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = h + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 15, h | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function yuragi(na) {
    var r = tane(na), P = new Uint8Array(512), gx = new Float32Array(256), gy = new Float32Array(256), i, j, t;
    for (i = 0; i < 256; i++) { P[i] = i; var a = r() * 6.2831853; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    for (i = 255; i > 0; i--) { j = r() * (i + 1) | 0; t = P[i]; P[i] = P[j]; P[j] = t; }
    for (i = 0; i < 256; i++) P[i + 256] = P[i];
    return function (x, y) {
      var X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y; X &= 255; Y &= 255;
      var a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1];
      var U = u * u * u * (u * (u * 6 - 15) + 10), V = v * v * v * (v * (v * 6 - 15) + 10);
      var n0 = gx[a] * u + gy[a] * v, n1 = gx[b] * (u - 1) + gy[b] * v, n2 = gx[c] * u + gy[c] * (v - 1), n3 = gx[d] * (u - 1) + gy[d] * (v - 1);
      var p = n0 + (n1 - n0) * U, q = n2 + (n3 - n2) * U; return (p + (q - p) * V) * 1.5;
    };
  }

  // ── 地形 ─────────────────────────────────
  function smax(a, b, k) { var d = a > b ? a - b : b - a, m = a > b ? a : b; return d < k ? m + (k - d) * (k - d) / (4 * k) : m; }
  function smin(a, b, k) { return -smax(-a, -b, k); }
  /* o = { w, h（px）, tane, aki（表の1ます。既定8px）,
           oka:  [{x,y,w,h,t}]   この四角の上は、必ず高さ t の平らな陸（文を載せる所）。taira なら、まわりの裾も上に載せない
           mine: [{x,y,t,r}]     峰。t 高さ、r 裾野の広さ（0〜1）
           fuchi:[{x,y,w,h}]     この四角の下は、必ず深い水（題を置く所）
           tana: {y, s, kata}    y の手前から陸へ上がり、y より下は必ず陸（1段あたり s px。kata は左右の傾き）
           dodai:{t, x,y,a,b,s}  峰を1つにつなぐ低い土台。無ければ峰から決まる
           yure: 文から、岸の揺れが始まるまでの近さ（既定 250。小さいほど、文のすぐ外から岸が入り組む）,
           ryou: 紙の量（島のまわりの平均の段数）。渡すと、裾の広さを変えて、その量にそろえる } */
  var SOKO = -14;                                // いちばん深い底
  function chikei(o) {
    var W = o.w, H = o.h, st = o.aki || (W < 640 ? 6 : 8), nx = Math.ceil(W / st) + 3, ny = Math.ceil(H / st) + 3, z = new Float32Array(nx * ny);
    var na = String(o.tane || 'shima'), n1 = yuragi(na + 1), n2 = yuragi(na + 2), n3 = yuragi(na + 3), r = tane(na + 'k'), i, j;
    var S = o.shaku || Math.max(.58, Math.min(1.15, Math.sqrt(W * H) / 1140));   // 画面が小さいほど、段の幅も揺れもせまい
    var OK = (o.oka || []).map(function (b) { var e = b.fuchi === undefined ? 14 : b.fuchi, k = b.k || 1.36; return { x: b.x + b.w / 2, y: b.y + b.h / 2, a: (b.w / 2 + e) * k, b: (b.h / 2 + e) * k, t: b.t === undefined ? DAN : b.t, s: (b.s || 9) * S, A: b.A || 11, tai: b.taira, ji: (b.yutori || b.t > 19) && b.e, w2: b.w / 2, h2: b.h / 2, mu: r() * 6.28, T2: r() * 6.28, T3: r() * 6.28, T5: r() * 6.28 }; });
    var MI = (o.mine || []).map(function (m) { var k = m.r === undefined ? .5 : m.r, kaku = r() * 3.14; return { x: m.x, y: m.y, t: m.t, s: (6.4 + 3.4 * k) * S, A: 6 + 7 * k, n: (7 + 15 * k) * S, hen: .66 + .5 * r(), c: Math.cos(kaku), q: Math.sin(kaku) }; });
    var FU = (o.fuchi || []).map(function (b) { return { x: b.x + b.w / 2, y: b.y + b.h / 2, a: b.w / 2 * (b.k || 1.12) + 26 * S, b: b.h / 2 * (b.k || 1.12) + 22 * S, p: b.p || 4, d: b.d === undefined ? -3.4 : b.d, s: (b.s || 15) * S }; });
    var D = o.dodai;
    if (!D && OK.length + MI.length) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; OK.forEach(function (p) { x0 = Math.min(x0, p.x - p.a); x1 = Math.max(x1, p.x + p.a); y0 = Math.min(y0, p.y - p.b); y1 = Math.max(y1, p.y + p.b); }); MI.forEach(function (p) { x0 = Math.min(x0, p.x - 24); x1 = Math.max(x1, p.x + 24); y0 = Math.min(y0, p.y - 24); y1 = Math.max(y1, p.y + 24); }); D = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: (x1 - x0) / 2, b: (y1 - y0) / 2, t: 5 }; }
    var YU = (o.yure || 250) * S, mm = 1, TA = o.tana, ts = TA ? (TA.s || 8.2) * S : 0, ty = TA ? TA.y - 15 * ts - 40 * S - Math.abs(TA.kata || 0) / 2 : 0;
    // 1点の高さ
    function takasa(px, py) {
      // 文の近くでは揺れを弱める（文がかならず陸に載り、題がかならず水に載るように）
      var chika = 1e9, k, b, dx, dy, v, d;
      for (k = 0; k < OK.length; k++) { b = OK[k]; dx = Math.abs(px - b.x) - b.a * .8; dy = Math.abs(py - b.y) - b.b * .8; d = dx > dy ? dx : dy; if (d < chika) chika = d; }
      var yu = chika < 0 ? 0 : chika > YU ? 1 : chika / YU; yu = yu * yu * (3 - 2 * yu);
      var ax = n1(px / 270 / S, py / 270 / S), ay = n2(px / 270 / S, py / 270 / S), bx = n1(px / 96 / S + 40, py / 96 / S), by = n2(px / 96 / S, py / 96 / S + 40), cx = n3(px / 41 / S, py / 41 / S + 9);
      var qx = px + (ax * 84 + bx * 24 + cx * 4) * yu * S, qy = py + (ay * 84 + by * 24 + cx * 4) * yu * S, h = SOKO, u;
      if (D) { dx = (qx - D.x) / (D.a + 34 * S); dy = (qy - D.y) / (D.b + 34 * S); v = Math.sqrt(dx * dx + dy * dy); d = Math.sqrt((qx - D.x) * (qx - D.x) + (qy - D.y) * (qy - D.y)); d = v > 1 ? d * (1 - 1 / v) : (v - 1) * 90 * S; h = D.t - (d > 0 ? d / ((D.s || 13) * S * mm) : D.yama ? -D.yama * (1 - v * v) : d / (110 * S)); }
      if (TA) { u = (py + (ax * 50 + bx * 12) * S + (TA.kata || 0) * (px / W - .5) - ty) / ts; h = smax(h, u, 3.4); }
      for (k = 0; k < MI.length; k++) {
        b = MI[k]; dx = qx - b.x; dy = qy - b.y; d = Math.sqrt(dx * dx + dy * dy);
        if (b.t + .55 - b.A * Math.log(1 + Math.max(0, d * .8 - b.n * mm) / (b.A * b.s * 1.3 * mm)) < h - 2.6) continue;
        var ux = dx * b.c + dy * b.q, uy = (-dx * b.q + dy * b.c) / b.hen; v = 1 + .3 * (d > 1 ? (dx * .6 + dy * .8) / d : 0); d = Math.sqrt(ux * ux + uy * uy); d = d > b.n * mm ? d - b.n * mm : 0;
        u = b.t + .55 - b.A * Math.log(1 + d / (b.A * b.s * v * mm)) - d / (46 * S * mm); h = smax(h, u, 2.6);
      }
      var tk = 9;                                                // いちばん近い、高い島の名までの近さ
      for (k = 0; k < OK.length; k++) {
        b = OK[k]; dx = qx - b.x; dy = qy - b.y; var bx1 = Math.abs(dx) - b.a * 1.11, by1 = Math.abs(dy) - b.b * 1.11; v = bx1 > by1 ? bx1 : by1;
        if (v > 0 && b.t + .5 - b.A * Math.log(1 + v / (b.A * b.s * 1.5 * mm)) < h - 2.6) continue;
        var q = Math.atan2(dy, dx), g = 1 + .045 * Math.sin(2 * q + b.T2) + .038 * Math.sin(3 * q + b.T3) + .02 * Math.sin(5 * q + b.T5), ex = Math.abs(dx) / b.a / g, ey = Math.abs(dy) / b.b / g; v = Math.pow(Math.pow(ex, 2.6) + Math.pow(ey, 2.6), 1 / 2.6); d = Math.sqrt(dx * dx + dy * dy); if (!b.tai && v < tk) tk = v;
        u = 1 + .34 * (d > 1 ? (dx * .55 + dy * .83) / d : 0) + .16 * Math.sin(b.mu + 3 * q); d = v > 1 ? d * (1 - 1 / v) : 0;
        u = b.t + .5 - b.A * Math.log(1 + d / (b.A * b.s * u * mm)) - d / (40 * S * mm); h = smax(h, u, 2.6);
      }
      u = h > 19 ? 0 : h > 9 ? (19 - h) / 10 : 1; if (h > 14.2) u *= Math.max(.2, 1 - (h - 14.2) / 2); h += (n3(px / 170 / S, py / 170 / S) * 1.5 + bx * 1.9 + cx * .3) * u * (TA && py > TA.y - 50 ? Math.max(0, 1 - (py - TA.y + 50) / 40) : 1);   // 低い所ほど、岸が入り組む
      for (k = 0; k < FU.length; k++) { b = FU[k]; dx = (px - b.x + (ax * 36 + bx * 14) * S) / b.a; dy = (py - b.y + (ay * 36 + by * 14) * S) / b.b; v = b.p === 4 ? Math.sqrt(Math.sqrt(dx * dx * dx * dx + dy * dy * dy * dy)) : Math.pow(Math.pow(Math.abs(dx), b.p) + Math.pow(Math.abs(dy), b.p), 1 / b.p); if (v > 1) { d = Math.sqrt((px - b.x) * (px - b.x) + (py - b.y) * (py - b.y)) * (1 - 1 / v); u = b.d + d / b.s + d * d / (1150 * S * S); if (u > h + 7) continue; } else u = b.d - (1 - v) * 3; h = smin(h, u, 7); }
      if (TA) h = smax(h, 14 + (py - TA.y + (ax * 14 + bx * 6) * S) / (3.4 * S), 2);   // 下の陸の文にも、深い水を食い込ませない
      for (k = 0; k < OK.length; k++) { b = OK[k]; if (!b.ji) continue; d = Math.hypot(Math.max(0, Math.abs(px - b.x) - b.w2), Math.max(0, Math.abs(py - b.y) - b.h2)) / S - 14; if (d < 60) h = smax(h, 17 - Math.max(0, d) / 3.2, 2); }   // 文のまわりには、必ず岸までのゆとりを残す
      for (k = 0; k < OK.length; k++) { b = OK[k]; if (!b.tai) continue; dx = (px - b.x) / b.a; dy = (py - b.y) / b.b; v = Math.pow(Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.6), 1 / 2.6); if (v > 1.45) continue; u = Math.min(1, (1.45 - v) / .55); h += (b.t + .5 + (dx * .6 + dy * .8) * .16 - h) * u * u * (3 - 2 * u) * Math.max(0, Math.min(1, (tk - 1.15) / .35)); }   // 名の下は、わずかに傾いた平らな面（水際は、渡りきってから止まる）
      if (h < 1) h = 1 - (1 - h) * (1 + (1 - h) * .17);           // 岸を離れるほど、深さは速く増す
      return h < SOKO ? SOKO : h > DAN + .96 ? DAN + .96 : h;
    }
    var Hs = TA ? Math.max(H * .3, TA.y - 215 * S) : H;             // 島のまわり（下端の陸は、数に入れない）
    function hakaru(st2) { var g = 0, n = 0; for (var yy = st2 / 2; yy < Hs; yy += st2) for (var xx = st2 / 2; xx < W; xx += st2) { var hh = takasa(xx, yy); g += hh < 0 ? 0 : Math.min(DAN, Math.floor(hh)); n++; } return g / n; }
    if (o.ryou) { var lo = .4, hi = 2.6; for (i = 0; i < 9; i++) { mm = Math.sqrt(lo * hi); if (hakaru(st * 6) > o.ryou) hi = mm; else lo = mm; } }   // 紙の量をそろえる：裾の広さを、二分でさがす
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) z[j * nx + i] = takasa((i - 1) * st, (j - 1) * st);
    // 水面の広さと、水の量の表（水位 0〜21 を 0.1 きざみ）
    var B = 211, menseki = new Float32Array(B), ryou = new Float32Array(B), kei = 0;
    for (i = 0; i < z.length; i++) { var c = z[i], w0 = mizubeGyaku(c), q = Math.ceil(w0 * 10); if (q < 0) q = 0; if (q < B) menseki[q]++; }
    for (i = 1; i < B; i++) menseki[i] += menseki[i - 1];
    for (i = 0; i < B; i++) { menseki[i] /= z.length; ryou[i] = i ? ryou[i - 1] + (menseki[i] + .02) * .1 : 0; }
    kei = hakaru(st * 3);
    return { w: W, h: H, nx: nx, ny: ny, aki: st, z: z, menseki: menseki, ryou: ryou, kami: kei, suso: mm, dan: DAN, S: S };
  }
  // 節の峰を、文を載せる台地のまわりへ、節の順に時計まわりで置く。mine = [[高さ, 字数], …]、wa = 島を置いてよい四角
  function haichi(dai, mine, wa, na, S) {
    var r = tane(na + 'h'), n = mine.length, out = [], sai = 1, cx = dai.x + dai.w / 2, cy = dai.y + dai.h / 2, a = dai.w / 2 * 1.3 + 14, b = dai.h / 2 * 1.3 + 14; S = S || 1;
    mine.forEach(function (m) { sai = Math.max(sai, m[1]); });
    var ki = -2.2 + r() * .7;
    mine.forEach(function (m, i) {
      var k = Math.sqrt(m[1] / sai), kaku = ki + 6.2832 * (i + (r() - .5) * .34) / Math.max(n, 3), t, x, y, d = (66 + 74 * r() + 40 * k) * S;
      for (t = 0; t < 40; t++) { var c = Math.cos(kaku), q = Math.sin(kaku); x = cx + c * (a + d); y = cy + q * (b + d); if (x > wa.x && x < wa.x + wa.w && y > wa.y && y < wa.y + wa.h) break; if (t % 2) kaku += .09; else d *= .965; }
      out.push({ x: Math.max(wa.x, Math.min(wa.x + wa.w, x)), y: Math.max(wa.y, Math.min(wa.y + wa.h, y)), t: m[0], r: k, setsu: i });
    });
    return out;
  }
  // 構図。ページの中身から選んだ大きな形に、材料を組み替える（名と選び方は kata/kimari.md の6-0）。n＝その形で数える物の数
  function kouzu(z, k, n, hi_) {
    var o = z.oka[0], W = z.w, H = z.h, hi = W > 760, r = tane(z.tane + 'z'), B = z.tana ? z.tana.y : H, i, q, m = [], u, v; if (!o) return z;
    var cx = o.x + o.w / 2, cy = o.y + o.h / 2, D = function (x, y, a, b, t, s, yama) { z.dodai = { x: x, y: y, a: a, b: b, t: t, s: s, yama: yama }; };
    var t0 = 1e9, t1 = 0; z.fuchi.forEach(function (q) { if (q.y > 160) { t0 = Math.min(t0, q.y); t1 = Math.max(t1, q.y + q.h); } });       // 題の上と下
    var ko = function (x, y, w, h, t, s) { z.oka.push({ x: x - w / 2, y: y - h / 2, w: w, h: h, t: t, A: 8, s: s || 6, fuchi: 0, k: 1.2 }); };
    if (k === 'oki') z.mine.forEach(function (q, i) { if (i < n) { q.t = 15.4 + 1.5 * r(); q.r = .1 + .3 * r(); } else q.t = Math.min(12.4, q.t); });                // 沖の島。まわりに、質問の数だけ小さな島
    else if (k === 'hantou') { D(cx + (hi ? W * .03 : 0), (cy + B) / 2, hi ? o.w * .6 : W * .4, (B - cy) * .55, 15.2, 11, 2.2); if (!hi) z.mine = []; }               // 半島。下の陸へ、段で下りてつながる
    else if (k === 'misaki') { if (hi) D(W * 1.05, H * .44, W * .3, H * .44, 14.8, 13, 3.4); else D(W * 1.1, cy + 40, W * .55, o.h * .9, 14.8, 9, 2.4); }                       // 岬。右の外の広い陸から、張り出す
    else if (k === 'kaikyou') { D(cx, cy + 40, o.w * .3, o.h * .4, 4, 13); if (hi) { ko(W * (.7 + .1 * r()), (cy + o.h / 2 + B) / 2 + 26, W * .24, 34, 18, 6.4); z.mine = z.mine.slice(0, 2); } else ko(W * .7, (o.y + o.h + t0) / 2 + 12, W * .3, 12, 18, 5); }   // 海峡。2つの島が、細い水をはさんで向かい合う
    else if (k === 'hiroi') { z.ryou = 0; z.fuchi = z.fuchi.filter(function (q) { return q.y > 160; }); if (z.fuchi.length) { u = t0 = 1e9; v = t1 = 0; z.fuchi.forEach(function (q) { u = Math.min(u, q.x); v = Math.max(v, q.x + q.w); t0 = Math.min(t0, q.y); t1 = Math.max(t1, q.y + q.h); }); z.fuchi = [{ x: u, y: t0, w: v - u, h: t1 - t0, s: hi ? 12 : 8, k: hi ? 1.3 : 1.22, p: 2.5 }]; q = (t1 - t0) * .5;
      if (n === 1) z.fuchi.push({ x: -W * .5, y: t0 - q * .3, w: W * .5 + u * .6, h: q * 2.7, s: hi ? 14 : 9, p: 3 });   // 左の外へひらく入り江
      if (n === 2) z.fuchi.push({ x: v - 60, y: t1 - q * .22, w: W * 1.4 - v, h: q * .3, s: hi ? 7.5 : 6, p: 3 });   // 右の外から来る、ひと筋の流れ
      if (n === 3 && hi) z.fuchi.push({ x: W * .865, y: t1 - 34, w: 84, h: 44, s: 7.5, k: 1.2, p: 2.3 });   // 離れた、もう1つの湖
    } D(W * (hi ? .66 : .5), hi ? H * .4 : cy, W * (hi ? .74 : .9), H * (hi ? .62 : .7), 14.6, 30, 3.8); z.mine = []; }   // 広い白い陸。水は、題のまわりの湖だけ
    else if (k === 'hanare') { D(cx, cy, o.w * .3, o.h * .4, -2, 7); z.mine = []; o.s = 5.6; o.k = 1.5; if (hi) ko(W * 1.02, B - 40, W * .3, 60, 15, 12); }                       // 離れた島。広く深い水の中に、1つだけ立つ
    else if (k === 'maru') { D(cx, cy + (hi ? 34 : 14), o.w * (hi ? .8 : .56), o.h * (hi ? 1.15 : .7), 14.6, 12, 2.6); z.mine = z.mine.slice(0, 1); }                    // 1つの大きな島
    else if (k === 'koyomi') {                                                                                                                                       // 暦。作業の数だけの島が、日付の間隔のまま、左から右へ並ぶ。大きさは、その作業の字数
      var L = hi_ && hi_.length ? hi_ : [[.1, .5], [.4, 1], [.7, .3], [.9, .7]], mae = -1; z.mine = []; D(cx, cy, o.w * .3, o.h * .4, -2, 7); z.fuchi.forEach(function (q) { q.s = hi ? 6 : 7; });
      if (!hi) { u = []; L.forEach(function (q) { v = Math.round(q[0] * 7); u[v] = (u[v] || 0) + .3; }); L = []; u.forEach(function (q, i) { L.push([i / 7, Math.min(1, q)]); }); }      // 狭い画面では、12日ごとにまとめる。大きさは件数
      var y9 = hi ? (150 + t0) / 2 - 4 : (o.y + o.h + t0) / 2 + 8;
      L.forEach(function (q) { v = q[0] === mae ? 30 : 0; mae = q[0]; ko(hi ? 88 + (W - 176) * q[0] : 30 + (W - 60) * q[0], y9 + (hi ? 22 * Math.sin(q[0] * 8 + 2) - (v ? -26 : 0) : 14 * Math.sin(q[0] * 8 + 2)), hi ? 6 + 40 * q[1] * q[1] : 2 + 20 * q[1], hi ? 4 + 18 * q[1] * q[1] : 2 + 9 * q[1], 17.8, hi ? 4.4 : 3.6); });
    }
    else {                                                                                                                                                          // 群島。数えられる物を、同じ数だけ島にする
      var x0 = hi ? W * .5 : 26, x1 = W - (hi ? 80 : 26), y0 = hi ? 150 : o.y + o.h + 44, y1 = hi ? o.y - 76 : t0 - 40; z.mine = []; if (hi && k === 'mitsu') { q = B - o.y - o.h; y0 = o.y + o.h + q * .26; y1 = B - q * .3; } if (!hi) z.fuchi.forEach(function (q) { q.s = 7; });
      D(hi ? (x0 + x1) / 2 : cx, hi ? (y0 + y1) / 2 : cy, hi ? W * .12 : W * .2, hi ? 40 : 20, hi ? 5 : 3, 13);
      if (k === 'rettou') for (i = 0; i < n; i++) { u = (i + .5) / n; ko(x0 + (x1 - x0) * u, hi ? y0 + (y1 - y0) * (.5 + .42 * Math.sin(u * 5.2 + 3.6)) : y0 + (y1 - y0) * (i % 2 ? .82 : .2), hi ? 24 + 18 * r() : 9, hi ? 8 + 8 * r() : 5, 17.8, hi ? 1.7 : 4); }                     // 列島。1つずつ離れて並ぶ
      else if (k === 'mitsu') { [.15, .5, .85].forEach(function (p) { ko(x0 + (x1 - x0) * p, y0 + (y1 - y0) * (hi ? .2 - .24 * p : .36 - .36 * p), hi ? Math.min(108, W * .075) : 44, hi ? 40 : 10, 18.6, hi ? 6.5 : 4.6); }); for (i = 0; i < n; i++) { u = (i + .5) / n; ko(x0 + (x1 - x0) * u, y0 + (y1 - y0) * (hi ? 1 - .26 * u : .74 - .3 * u), hi ? 9 : 3, hi ? 5 : 2, 16.8, hi ? 4 : 3); } }   // 3つの高い峰と、同じ高さの小さな峰
      else if (k === 'yattsu') [[.1, .18, 18.2], [.62, .1, 18.2], [.9, .5, 18.2], [.34, .62, 18.2], [.36, .06, 11], [.6, .56, 11], [.12, .8, 11], [.82, .95, 6]].forEach(function (p) { ko(x0 + (x1 - x0) * p[0], y0 + (y1 - y0) * p[1], hi ? 92 : 34, hi ? 26 : 8, p[2], hi ? 6.4 : 4.6); });                                              // 8つの峰。高い4つだけが出ている
      else {                                                                                                                                                        // 群島。組の数だけまとまりを作り、まわりの小さな島は、その組のページの数（狭い画面では、島の大きさで）
        z.fuchi.forEach(function (q) { q.s = 6; }); D(hi ? W * .62 : cx, hi ? 250 : cy, hi ? W * .3 : W * .2, hi ? 50 : 20, hi ? 4 : 3, 13);
        for (i = 0; i < n; i++) { q = hi_ && hi_[i] ? hi_[i][1] : 6; u = hi ? W * (.27 + .64 * i / (n - 1)) : 44 + (W - 88) * i / (n - 1); v = hi ? 160 + 170 * [.7, .12, .78, .2, .66][i % 5] : y0 + (y1 - y0) * [.34, .66, .42, .64, .4][i % 5];
          ko(u, v, hi ? 14 + 7 * q : 5 + 2.3 * q, hi ? 8 + 2.4 * q : 3 + q, 18.2, hi ? 5.4 : 3.8);
          if (hi) for (var j = 1; j < q; j++) ko(u + Math.cos(j * 2.4 + i) * (62 + 21 * Math.sqrt(j) + 3.4 * q), v + Math.sin(j * 2.4 + i) * (36 + 14 * Math.sqrt(j)), 8, 4, 16.6, 3.4); }
      }                                                                                                                                                             // 群島
    }
    return z;
  }
  // 水位 w のとき、水際になる等高線の値。面の上はすっと渡り、紙の縁で止まる
  function mizube(w) { var k = Math.floor(w), f = w - k; return f < NAGARE ? k + f / NAGARE : k + 1; }
  function mizubeGyaku(c) { var k = Math.floor(c); return k + (c - k) * NAGARE; }
  // その点の高さ（px）
  function takasaDe(T, x, y) {
    var g = x / T.aki + 1, q = y / T.aki + 1, i = Math.floor(g), j = Math.floor(q), u = g - i, v = q - j, n = T.nx, z = T.z;
    if (i < 0 || j < 0 || i > n - 2 || j > T.ny - 2) return SOKO;
    var a = z[j * n + i], b = z[j * n + i + 1], c = z[j * n + n + i], d = z[j * n + n + i + 1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 高さ c の等高線を、とじた線の並びで返す（[[x,y], …] の配列。向きは陸が左）。印刷・小さな島・図に使う
  function tokosen(T, c) {
    var nx = T.nx + 2, ny = T.ny + 2, z = T.z, st = T.aki, seg = {}, out = [], i, j;
    function Z(i, j) { return i < 1 || j < 1 || i > T.nx || j > T.ny ? -99 : z[(j - 1) * T.nx + i - 1]; }
    function ten(i, j, e) { var a, b, t; if (e === 0) { a = Z(i, j); b = Z(i + 1, j); t = (c - a) / (b - a); return [i + (a < -50 || b < -50 ? (a < b ? 1 : 0) : t), j]; } a = Z(i, j); b = Z(i, j + 1); t = (c - a) / (b - a); return [i, j + (a < -50 || b < -50 ? (a < b ? 1 : 0) : t)]; }
    // 辺の名：横の辺 i,j,0 ／ 縦の辺 i,j,1
    var W2 = nx * 2;
    function na(i, j, e) { return j * W2 + i * 2 + e; }
    for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
      var k = (Z(i, j) >= c ? 1 : 0) | (Z(i + 1, j) >= c ? 2 : 0) | (Z(i + 1, j + 1) >= c ? 4 : 0) | (Z(i, j + 1) >= c ? 8 : 0); if (k === 0 || k === 15) continue;
      var U = na(i, j, 0), R = na(i + 1, j, 1), D = na(i, j + 1, 0), L = na(i, j, 1);
      switch (k) { case 1: seg[U] = L; break; case 2: seg[R] = U; break; case 3: seg[R] = L; break; case 4: seg[D] = R; break; case 5: seg[U] = L; seg[D] = R; break; case 6: seg[D] = U; break; case 7: seg[D] = L; break; case 8: seg[L] = D; break; case 9: seg[U] = D; break; case 10: seg[R] = U; seg[L] = D; break; case 11: seg[R] = D; break; case 12: seg[L] = R; break; case 13: seg[U] = R; break; case 14: seg[L] = U; break; }
    }
    for (var key in seg) { if (seg[key] < 0) continue; var p = +key, sen = [], kai = 0; while (seg[p] !== undefined && seg[p] >= 0 && kai++ < 1e5) { var e = p & 1, m = p >> 1, jj = Math.floor(m / nx), ii = m - jj * nx, q = ten(ii, jj, e); sen.push([(q[0] - 2) * st, (q[1] - 2) * st]); var tsugi = seg[p]; seg[p] = -1; p = tsugi; } if (sen.length > 3) out.push(sen); }
    return out;
  }
  // 線の並びを、なめらかな SVG の道にする（ma は間引き、k は倍率）
  function michi(sen, k, ma, dx, dy) {
    k = k || 1; ma = ma || 1; dx = dx || 0; dy = dy || 0; var f = function (v) { return String(Math.round(v * 10) / 10); };
    return sen.map(function (s) {
      var p = s.filter(function (_, i) { return i % ma === 0; }), n = p.length; if (n < 3) return ''; var mid = function (i) { var a = p[i % n], b = p[(i + 1) % n]; return f((a[0] + b[0]) / 2 * k + dx) + ' ' + f((a[1] + b[1]) / 2 * k + dy); };
      var d = 'M' + mid(0); for (var i = 1; i <= n; i++) d += 'Q' + f(p[i % n][0] * k + dx) + ' ' + f(p[i % n][1] * k + dy) + ' ' + mid(i); return d + 'Z';
    }).join('');
  }

  // 動かない絵（SVG）。WebGL の無い所・小さな島・図に使う。w は水位（−1 なら、水のない白い島）
  function e(T, w, at) {
    var o = '', c, rgb = function (v) { return 'rgb(' + v.map(function (x) { return Math.round(x * 255); }) + ')'; };
    for (c = Math.max(-12, Math.floor(w) - 18); c <= DAN; c++) { var kishi = c > w && c - 1 <= w; if (c % 2 && !kishi) continue; var d = michi(tokosen(T, c + .01), 1, 1); if (!d) continue; o += '<path d="' + d + '" fill="' + (c < w ? rgb(mizuiro(w - c)) : '#fcfcfd') + '"' + (c > w ? ' stroke="' + (kishi ? '#15487a' : '#c4d9f0') + '" stroke-width="' + (kishi ? 1.6 : .8) + '"' : '') + '/>'; }
    return '<svg class="shima-s" viewBox="0 0 ' + T.w + ' ' + T.h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"' + (at || '') + '><rect width="' + T.w + '" height="' + T.h + '" fill="' + rgb(mizuiro(Math.min(20, w + 12))) + '"/>' + o + '</svg>';
  }

  G.Shima = { e: e, DAN: DAN, NAGARE: NAGARE, SHIKISOU: SHIKISOU, IRO: IRO, oklch: oklch, mizuiro: mizuiro, tane: tane, yuragi: yuragi, chikei: chikei, haichi: haichi, kouzu: kouzu, mizube: mizube, mizubeGyaku: mizubeGyaku, takasaDe: takasaDe, tokosen: tokosen, michi: michi };
  if (typeof document === 'undefined') return;   // ここから下は、画面のあるときだけ
  // ── 描く ─────────────────────────────────
  var ATAMA = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'
    + 'vec3 tsume(float h){vec3 e=fract((h+16.)/40.*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);return e;}\n'
    + 'float hiraku(vec4 e){return dot(e.rgb,vec3(1.,1./255.,1./65025.))*40.-16.;}\n'
    + 'const float MA=2.;float dan(float h){return floor(h/MA)*MA;}\n';   // 紙の縁を見せるのは、2段ごと
  var TATE = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // 1枚目：高さの表を、画面の細かさまでなめらかに広げる
  var E1 = ATAMA + 'uniform sampler2D Z;uniform float N;out vec4 o;'
    + 'float at(ivec2 i){return texelFetch(Z,clamp(i,ivec2(0),textureSize(Z,0)-1),0).r;}'
    + 'vec4 B(float t){float s=1.-t;return vec4(s*s*s,(3.*t-6.)*t*t+4.,(3.*s-6.)*s*s+4.,t*t*t)/6.;}'
    + 'vec4 D(float t){float s=1.-t;return vec4(-s*s,(3.*t-4.)*t,-(3.*s-4.)*s,t*t)*.5;}'
    + 'void main(){vec2 g=gl_FragCoord.xy*N+1.,k=floor(g),t=g-k;ivec2 i=ivec2(k);vec4 bx=B(t.x),by=B(t.y),dx=D(t.x),dy=D(t.y);float h=0.;vec2 r=vec2(0.);'
    + 'for(int b=0;b<4;b++)for(int a=0;a<4;a++){float z=at(i+ivec2(a-1,b-1));h+=bx[a]*by[b]*z;r+=vec2(dx[a]*by[b],bx[a]*dy[b])*z;}'
    + 'o=vec4(tsume(clamp(h,-15.9,20.97)),sqrt(clamp(length(r)*N*2.,0.,1.)));}';
  // 2枚目：乾いた紙の影・縁の明るさ・傾きの向き（水位が動いても変わらない分を、先に焼いておく）
  var E2 = ATAMA + 'uniform sampler2D A;uniform float L,D;out vec4 o;'
    + 'vec4 t(ivec2 i){return texelFetch(A,clamp(i,ivec2(0),textureSize(A,0)-1),0);}'
    + 'void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 a=t(q);float h=hiraku(a);vec2 g=vec2(hiraku(t(q+ivec2(1,0)))-hiraku(t(q-ivec2(1,0))),hiraku(t(q+ivec2(0,1)))-hiraku(t(q-ivec2(0,1))));'
    + 'float G=max(a.a*a.a*.5,1e-4),hk=max(0.,dan(h)),f=h-dan(h),d0=f/G/D,d1=(MA-f)/G/D;vec2 n=length(g)>1e-6?normalize(g):vec2(1.,0.);float nl=dot(n,vec2(.62,.785)),s=0.;'
    + 'if(h<20.)for(int m=1;m<=10;m++){float mm=hk+float(m)*MA;if(mm>20.)break;float l=float(m)*L;ivec2 r=ivec2(vec2(q)+.5-vec2(.62,.785)*l);if(r.x<0||r.y<0)break;vec4 v=texelFetch(A,r,0);s=max(s,clamp((hiraku(v)-mm)/max(v.a*v.a*.5,1e-4)/(.6+.1*l/D)+.5,0.,1.));if(s>.99)break;}'
    + 'float e=max(0.,d0-.3)/.62,fu=h>0.?exp(-e*e):0.;o=vec4(s,h>=0.&&h<20.?exp(-d1/4.5):0.,.5+.5*nl*fu,atan(n.y,n.x)/6.2831853+.5);}';
  // 3枚目：水を入れる（毎コマ描くのは、ここだけ）
  var E3 = ATAMA + 'uniform sampler2D A,B;uniform vec3 M[22];uniform float w0,L,D;uniform vec2 R,K;uniform vec4 P[12];uniform int np;out vec4 o;'
    + 'float rnd(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}'
    + 'vec3 mizu(float d){d=clamp(d,0.,20.);float i=floor(d);return mix(M[int(i)],M[int(i)+1],d-i);}'
    + 'void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);ivec2 q=ivec2(p);vec4 a=texelFetch(A,q,0),b=texelFetch(B,q,0);'
    + 'float h=hiraku(a),G=max(a.a*a.a*.5,1e-4),an=(b.a-.5)*6.2831853,w=w0+dot(p/R-.5,K);vec2 dw=K/R;'
    + 'for(int i=0;i<np;i++){vec2 d=(p-P[i].xy)/P[i].z;float e=P[i].w*exp(-dot(d,d));w-=e;dw+=e*2.*d/P[i].z;}'
    + 'float k0=floor(w),fw=w-k0,c0,sl;if(fw<' + NAGARE + '){c0=k0+fw/' + NAGARE + ';sl=1./' + NAGARE + ';}else{c0=k0+1.;sl=0.;}'
    + 'float dd=(h-c0)/max(length(G*vec2(cos(an),sin(an))-sl*dw),1e-4);'
    + 'float hk=max(0.,dan(h)),f=h-dan(h),d0=f/G/D,d1=(MA-f)/G/D,kk=dan(h)-MA*clamp(.5-d0*D,0.,1.)+(hk<20.?MA*clamp(.5-d1*D,0.,1.):0.);'
    + 'float sk=b.r,ao=b.g,ne=b.b*2.-1.,r=rnd(p)-.5;'
    + 'vec3 kami=vec3(.998,1.,1.004)*(.957+.0016*hk+r*.006);kami=mix(kami,kami*mizu(3.6),clamp(.26*sk+.05*ao+max(0.,-ne)*.24,0.,1.));kami+=(1.-kami)*max(0.,ne)*.5;'
    + 'float sui=clamp(.5-dd,0.,1.);vec3 c=kami;'
    + 'if(sui>0.){float fd=exp(-max(0.,w-h)*.16),dep=max(0.,w-(h+(kk-h)*.94*exp(-max(0.,w-h)*.03))),sm=0.;'
    + 'for(int m=1;m<=5;m++){float mm=floor(w)+float(m);if(mm>20.)break;float l=(mm-w)*L;ivec2 s=ivec2(p-vec2(.62,.785)*l);if(s.x<0||s.y<0)break;vec4 v=texelFetch(A,s,0);sm=max(sm,clamp((hiraku(v)-mm)/max(v.a*v.a*.5,1e-4)/(.6+.1*l/D)+.5,0.,1.));}'
    + 'float fu=dep+fd*(.7*sk+max(0.,-ne)*.8-max(0.,ne)*.6*min(1.,dep))+.6*sm+((p.x/R.x-.5)+(p.y/R.y-.5)*.6)*2.2*clamp(dep/8.,0.,1.);'
    + 'fu=fu>14.?14.+4.5*(1.-exp(-(fu-14.)/4.5)):fu;c=mix(kami,mizu(fu)+r*.006,sui);}'
    + 'c=mix(c,mizu(12.6),clamp(1.45-abs(dd/D)/.7,0.,1.)*.92);o=vec4(c,1.);}';   // 岸の線を、1本

  // 動きの係。動いている間だけ、1本のコマ送りで全部を進める
  var KAKARI = [], hashiru = 0, mae = 0, miseru = true;
  function susumu(dt) { var ugoku = false; for (var i = 0; i < KAKARI.length; i++) if (KAKARI[i](dt)) ugoku = true; return ugoku; }
  function koma(t) { var dt = mae ? Math.min(.05, (t - mae) / 1000) : .016; mae = t; var u = susumu(dt); if (u && !window.__manual && !document.hidden) hashiru = requestAnimationFrame(koma); else { hashiru = 0; mae = 0; } }
  function okosu() { if (!hashiru && !window.__manual && !document.hidden) { mae = 0; hashiru = requestAnimationFrame(koma); } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) okosu(); });
  window.__tick = function (dt, n) { n = n || 1; dt = dt || 1 / 60; if (dt > 1) dt /= 1000; dt = Math.min(.1, dt); for (var i = 0; i < n; i++) { miseru = i === n - 1; susumu(dt); } miseru = true; };

  // 画面の中から、文の置き場所を読み取る。data-oka＝必ず陸、data-fuchi＝必ず深い水、data-tana＝ここから先は陸、data-mine＝節の峰
  function yomitoru(host, o) {
    var B = host.getBoundingClientRect(), W = host.clientWidth, H = host.clientHeight, d = document, g = d.createRange(), oya = o.oya || d;
    function sikaku(e, naka) { var r; if (naka) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, w = d.createTreeWalker(e, 4), n; while ((n = w.nextNode())) { if (!n.data.trim() || n.parentElement.closest('.vh')) continue; g.selectNodeContents(n); [].forEach.call(g.getClientRects(), function (q) { if (q.width < 2) return; x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom); }); } r = x1 > x0 ? { left: x0, top: y0, width: x1 - x0, height: y1 - y0 } : e.getBoundingClientRect(); } else r = e.getBoundingClientRect(); return { x: r.left - B.left, y: r.top - (e.closest('.k-atama') ? 0 : B.top), w: r.width, h: r.height }; }
    var out = { w: W, h: H, tane: o.tane || 'shima', oka: [], fuchi: [], mine: [], ryou: o.ryou };
    [].forEach.call(oya.querySelectorAll('[data-oka]'), function (e) { var r = sikaku(e), v = e.getAttribute('data-oka').split(' '); if (!r.w || r.y > H) return; r.t = +v[0] || DAN; if (v[1]) r.A = +v[1]; if (v[2]) r.s = +v[2]; if (v[3]) r.fuchi = +v[3]; r.e = e; out.oka.push(r); });
    [].forEach.call(oya.querySelectorAll('[data-fuchi]'), function (e) { var r = sikaku(e, 1); if (r.w && r.y < H) out.fuchi.push(r); });
    var t = oya.querySelector('[data-tana]'); if (t) { var r = sikaku(t); if (r.y < H) out.tana = { y: r.y, kata: (tane(out.tane + 't')() - .5) * Math.min(120, W * .1) }; }
    if (o.mine && out.oka.length) { var dai = out.oka[0], ue = o.ue || 84, shita = Math.min(H, out.tana ? out.tana.y - 130 : H) - 20, x0 = W > 760 ? W * .5 : 18; out.mine = haichi(dai, o.mine, { x: x0, y: ue + 78, w: W - x0 - (W > 760 ? 84 : 30), h: Math.max(60, shita - ue - 110) }, out.tane, Math.min(1, W / 900 + .2)); }
    if (o.naosu) out = o.naosu(out) || out;
    return out;
  }

  /* Shima.oku(host, o)：host の中に島と水を置く。
     o = { tane 名前（同じ名前なら同じ形）, mine [[高さ,字数],…], w 止まっている水位, w0 はじめの水位, ms 引くのにかける時間,
           ryou 紙の量, bai 画素の倍率の上限, hakaru(host) 地形の材料を自分で渡すとき, naosu(材料) 読み取った材料を直すとき, dekita(島) 描けたとき }
     返り { mizu(w,{ms}), ima(), fureru(名,x,y,深さ,広さ), hanasu(名), chikei, mine, hakarinaosu(), yameru() } */
  function oku(host, o) {
    o = o || {}; var d = document, cv = d.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'shima-e';
    var gl = null; try { gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: !!o.nokosu || /apple/i.test(navigator.vendor), powerPreference: 'low-power' }); } catch (e) { gl = null; }
    var ugoki = function () { return window.KS ? KS.ugoki() : !matchMedia('(prefers-reduced-motion: reduce)').matches; };
    var T = null, W = 0, H = 0, D = 1, p1, p2, p3, tx = {}, fb, w = o.w0 === undefined || !ugoki() ? o.w : o.w0, v = 0, mokuhyo = w, toki = null, ka = 0, va = 0, P = {}, yogore = true, mieru = true, ikiteru = true, hayasa = 0;
    var me = { host: host, canvas: cv, chikei: null, mine: [], oka: [] };
    function taiseki(x) { if (!T) return x; x = x < 0 ? 0 : x > 21 ? 21 : x; var i = Math.min(209, Math.floor(x * 10)), t = x * 10 - i; return T.ryou[i] + (T.ryou[i + 1] - T.ryou[i]) * t; }
    function suii(q) { if (!T) return q; var a = 0, b = 210; while (b - a > 1) { var m = a + b >> 1; if (T.ryou[m] <= q) a = m; else b = m; } var s = T.ryou[b] - T.ryou[a]; return (a + (s > 0 ? Math.min(1, (q - T.ryou[a]) / s) : 0)) / 10; }
    function yaku(vs, fs) { var p = gl.createProgram();[[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u }; }
    function kagami(na, W, H, f) { var t = tx[na] || (tx[na] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t);[[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); if (f) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, W, H, 0, gl.RED, gl.FLOAT, f); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; }
    function shitaku() {
      p1 = yaku(TATE, E1); p2 = yaku(TATE, E2); p3 = yaku(TATE, E3); tx = {}; fb = gl.createFramebuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND); gl.disable(gl.DITHER);
      var M = []; for (var i = 0; i < 22; i++) M = M.concat(mizuiro(i)); gl.useProgram(p3.p); gl.uniform3fv(p3.u.M, new Float32Array(M));
    }
    function yaku2(mato, p, f) { gl.bindFramebuffer(gl.FRAMEBUFFER, mato ? fb : null); if (mato) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mato, 0); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(p.p); f(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function tsunagu(i, t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
    function hakarinaosu() {
      if (!ikiteru) return; W = host.clientWidth; H = host.clientHeight; if (!W || !H) return;
      var z = o.hakaru ? o.hakaru(host) : yomitoru(host, o); T = chikei(z); me.chikei = T; me.mine = z.mine || []; me.oka = z.oka || []; v = taiseki(w); if (toki) { toki.v0 = v; toki.v1 = taiseki(mokuhyo); toki.ms *= Math.max(.3, 1 - toki.t); toki.t = 0; }
      if (gl && !gl.isContextLost()) {
        D = Math.min(window.devicePixelRatio || 1, o.bai || (W > 760 ? 1.5 : 2)); if (W * H * D * D > 4.2e6) D = Math.sqrt(4.2e6 / W / H);
        cv.width = Math.round(W * D); cv.height = Math.round(H * D); var L = 2.5 * Math.max(.72, Math.min(1, T.S)) * D; me.L = L / D;
        gl.activeTexture(gl.TEXTURE0); var z1 = kagami('z', T.nx, T.ny, T.z), a = kagami('a', cv.width, cv.height), b = kagami('b', cv.width, cv.height);
        yaku2(a, p1, function (u) { tsunagu(0, z1); gl.uniform1i(u.Z, 0); gl.uniform1f(u.N, 1 / (T.aki * D)); });
        yaku2(b, p2, function (u) { tsunagu(0, a); gl.uniform1i(u.A, 0); gl.uniform1f(u.L, L); gl.uniform1f(u.D, D); });
      }
      yogore = true; if (o.hakatta) o.hakatta(me);
    }
    function egaku() {
      if (!gl || !T || gl.isContextLost()) return; var q = [], n = 0, k; for (k in P) if (n < 12 && Math.abs(P[k].d) > .004) { q.push(P[k].x * D, P[k].y * D, P[k].r * D, P[k].d); n++; }
      yaku2(null, p3, function (u) { tsunagu(0, tx.a); tsunagu(1, tx.b); gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1f(u.w0, w); gl.uniform1f(u.L, me.L * D); gl.uniform1f(u.D, D); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.K, ka, ka * -.35); gl.uniform1i(u.np, n); if (n) gl.uniform4fv(u.P, new Float32Array(q)); });
      yogore = false;
    }
    // 水は「量」で動く。同じ速さで抜くので、広い段ではゆっくり、狭い段では速く、線が下がる
    function kizami(dt) {
      if (!T || !ikiteru) return false; var u = ugoki(), maeW = w, ugoku = false, k;
      if (!u) { if (w !== mokuhyo) { w = mokuhyo; v = taiseki(w); yogore = true; } toki = null; ka = va = 0; }
      else if (toki) { toki.t = Math.min(1, toki.t + dt * 1000 / toki.ms); var e = 1 - Math.pow(1 - toki.t, 2.6); v = toki.v0 + (toki.v1 - toki.v0) * e; w = suii(v); yogore = true; ugoku = true; if (toki.t >= 1) { w = mokuhyo; v = taiseki(w); toki = null; if (o.tomatta) o.tomatta(me); } }
      else { var vt = taiseki(mokuhyo), sa = vt - v; if (Math.abs(sa) > .0015) { var ido = sa * (1 - Math.exp(-dt / .16)), jou = 9 * dt; v += ido > jou ? jou : ido < -jou ? -jou : ido; w = suii(v); ugoku = true; yogore = true; } else if (w !== mokuhyo) { w = mokuhyo; v = vt; yogore = true; } }
      // 引いた勢いで、水面が一度だけ傾いて戻る
      hayasa += ((w - maeW) / Math.max(dt, .001) - hayasa) * Math.min(1, dt * 9);
      if (u) { va += (-30 * ka - 4.6 * va + hayasa * .55) * dt; ka += va * dt; if (Math.abs(ka) > .004 || Math.abs(va) > .01) { ugoku = true; yogore = true; } else if (ka) { ka = va = 0; yogore = true; } }
      for (k in P) { var q = P[k], m = q.m; if (Math.abs(q.d - m) > .004) { q.d = u ? q.d + (m - q.d) * (1 - Math.exp(-dt / (m > q.d ? .11 : .2))) : m; ugoku = true; yogore = true; } else { q.d = m; if (!m) { delete P[k]; yogore = true; } } }
      me.w = w; if (yogore && mieru) { if (miseru) egaku(); if (o.ugoita) o.ugoita(me); }
      return ugoku;
    }
    me.mizu = function (x, q) { q = q || {}; x = Math.max(0, Math.min(20.95, x)); if (x === mokuhyo && !q.ms) return; mokuhyo = x; toki = q.ms && T ? { t: 0, ms: q.ms, v0: v, v1: taiseki(x) } : null; okosu(); };
    me.hiku = function (t) { me.mizu(suii(taiseki(o.w) * (1 - t) + taiseki(o.soko === undefined ? .6 : o.soko) * t)); };
    me.ima = function () { return w; }; me.takasa = function (x, y) { return T ? takasaDe(T, x, y) : 0; };
    me.fureru = function (na, x, y, fuka, hiro, sugu) { var q = P[na] || (P[na] = { d: 0 }); q.x = x; q.y = y; q.m = fuka === undefined ? 2 : fuka; q.r = hiro || 90; if (sugu) { q.d = q.m; yogore = true; } okosu(); };   // fuka が負なら、そこだけ深く沈む。sugu なら、待たずにその深さ
    me.hanasu = function (na) { if (na === undefined) for (var k in P) P[k].m = 0; else if (P[na]) P[na].m = 0; okosu(); };
    me.hakarinaosu = function () { hakarinaosu(); kizami(0); okosu(); };
    me.egaku = egaku;
    me.yameru = function () { ikiteru = false; KAKARI = KAKARI.filter(function (f) { return f !== kizami; }); cv.remove(); };
    if (gl) { try { shitaku(); host.insertBefore(cv, host.firstChild); } catch (e) { gl = null; if (window.console) console.warn('shima', e.message); } }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); host.classList.remove('dekita'); });
    cv.addEventListener('webglcontextrestored', function () { shitaku(); hakarinaosu(); kizami(0); host.classList.add('dekita'); });
    hakarinaosu(); KAKARI.push(kizami); kizami(0);
    host.classList.add(gl ? 'dekita' : 'nashi'); if (o.dekita) o.dekita(me, !!gl);
    if (o.w0 !== undefined && ugoki() && o.w0 !== o.w) me.mizu(o.w, { ms: o.ms || 1700 });
    var haba = host.clientWidth, takasa0 = host.clientHeight, matsu = 0;
    if (window.ResizeObserver) new ResizeObserver(function () { if (!ikiteru || (host.clientWidth === haba && Math.abs(host.clientHeight - takasa0) < 2)) return; clearTimeout(matsu); matsu = setTimeout(function () { haba = host.clientWidth; takasa0 = host.clientHeight; me.hakarinaosu(); }, 90); }).observe(host);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { mieru = es[es.length - 1].isIntersecting; if (mieru && yogore) { egaku(); okosu(); } }, { rootMargin: '80px' }).observe(host);
    document.addEventListener('ks:ugoki', okosu);
    return me;
  }
  G.Shima.oku = oku; G.Shima.yomitoru = yomitoru; G.Shima.kakari = function (f) { KAKARI.push(f); }; G.Shima.okosu = okosu;
})(typeof window === 'undefined' ? globalThis : window);
