/* 鋼の目盛り（この案の絵の核）。書き出し（node）と画面（ブラウザ）が、同じ計算を使う。
   値の渡し方は kata/kimari.md の「絵の核」。暦／彫った数字／目盛りの割り付け／鋼の光／動く鋼、の順 */
(function (G) {
  'use strict';
  var HG = G.HG = {};

  /* ── 1. 暦。日付は「通し日」（整数）で持つ ─────────────────── */
  HG.hi = function (s) { var a = String(s).split('-'); return Math.round(Date.UTC(+a[0], a[1] - 1, +a[2]) / 864e5); };
  HG.ymd = function (n) { var d = new Date(n * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() }; };
  HG.YOUBI = '日月火水木金土';
  var KIMATTA = { 101: '元日', 211: '建国記念の日', 223: '天皇誕生日', 429: '昭和の日', 503: '憲法記念日', 504: 'みどりの日', 505: 'こどもの日', 811: '山の日', 1103: '文化の日', 1123: '勤労感謝の日' };
  function iwai1(n) {
    var a = HG.ymd(n), c = a.m * 100 + a.d, ban = a.w === 1 ? Math.ceil(a.d / 7) : 0, z = .242194 * (a.y - 1980) - Math.floor((a.y - 1980) / 4);
    if (KIMATTA[c]) return KIMATTA[c];
    if (c === 300 + Math.floor(20.8431 + z)) return '春分の日';
    if (c === 900 + Math.floor(23.2488 + z)) return '秋分の日';
    return { '1-2': '成人の日', '7-3': '海の日', '9-3': '敬老の日', '10-2': 'スポーツの日' }[a.m + '-' + ban] || '';
  }
  // 祝日の名前。振替休日と、祝日にはさまれた休日も
  HG.iwai = function (n) {
    var s = iwai1(n); if (s) return s; if (HG.ymd(n).w === 0) return '';
    for (var k = n - 1; iwai1(k); k--) if (HG.ymd(k).w === 0) return '振替休日';
    return iwai1(n - 1) && iwai1(n + 1) ? '国民の休日' : '';
  };
  HG.yasumi = function (n) { var w = HG.ymd(n).w; return w === 0 || w === 6 || !!HG.iwai(n); };
  HG.hizuke = function (n, o) { var a = HG.ymd(n); return (o && o.nen ? a.y + '年' : '') + a.m + '月' + a.d + '日' + (o && o.youbi === false ? '' : '（' + HG.YOUBI[a.w] + '）'); };

  /* ── 2. 彫った数字。幅・高さ・線の太さを渡すと、その場で作図する ─────── */
  function ma(v) { return Math.round(v * 100) / 100; }
  function kousa(p, d, q, e) { var D = d[0] * e[1] - d[1] * e[0]; if (Math.abs(D) < 1e-6) return q; var t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / D; return [p[0] + d[0] * t, p[1] + d[1] * t]; }
  // 折れ線 [x, y, 角の半径, 切り口（h 水平・v 垂直）] を、太さ s の帯の外形にする
  function obi(T, s) {
    var n = T.length, o = s / 2, D = [], N = [], i;
    for (i = 0; i < n - 1; i++) { var dx = T[i + 1][0] - T[i][0], dy = T[i + 1][1] - T[i][1], L = Math.hypot(dx, dy) || 1; D.push([dx / L, dy / L]); N.push([dy / L, -dx / L]); }
    function gawa(g) {
      var R = [];
      for (var i = 0; i < n; i++) {
        var t = T[i], p = [t[0], t[1]], k = i ? i - 1 : 0, q1 = [p[0] + N[k][0] * o * g, p[1] + N[k][1] * o * g];
        if (i === 0 || i === n - 1) { R.push({ p: t[3] === 'h' ? kousa(q1, D[k], p, [1, 0]) : t[3] === 'v' ? kousa(q1, D[k], p, [0, 1]) : q1 }); continue; }
        var a = D[i - 1], b = D[i], q2 = [p[0] + N[i][0] * o * g, p[1] + N[i][1] * o * g], X = kousa(q1, a, q2, b);
        var m = a[0] * b[1] - a[1] * b[0], soto = m * g > 0, r = t[2] || 0;
        if (r > 0) {
          var phi = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))), w = r * Math.tan(phi / 2), rr = soto ? r + o : r - o;
          if (rr > .05) { R.push({ p: [q1[0] - a[0] * w, q1[1] - a[1] * w] }, { p: [q2[0] + b[0] * w, q2[1] + b[1] * w], r: rr, f: m > 0 ? 1 : 0 }); continue; }
        } else if (soto && t[3]) {   // とがった角は、箱の端でまっすぐ切る
          var v = t[3] === 'v' ? 0 : 1, c = p[v] + (X[v] > p[v] ? o : -o);
          if ((X[v] - c) * (X[v] - p[v]) > 0) { var e = v ? [1, 0] : [0, 1], z = v ? [0, c] : [c, 0]; R.push({ p: kousa(q1, a, z, e) }, { p: kousa(q2, b, z, e) }); continue; }
        }
        R.push({ p: X });
      }
      return R;
    }
    var A = gawa(1), B = gawa(-1), s0 = 'M' + ma(A[0].p[0]) + ' ' + ma(A[0].p[1]);
    function te(q, r, f) { return (r ? 'A' + ma(r) + ' ' + ma(r) + ' 0 0 ' + f + ' ' : 'L') + ma(q[0]) + ' ' + ma(q[1]); }
    for (i = 1; i < A.length; i++) s0 += te(A[i].p, A[i].r, A[i].f);
    for (i = B.length - 1; i >= 0; i--) { var u = B[i + 1]; s0 += u && u.r ? te(B[i].p, u.r, 1 - u.f) : te(B[i].p); }
    return s0 + 'Z';
  }
  function maru(x0, y0, x1, y1, r, gyaku) {   // 角の丸い四角の外形。gyaku で逆回り（穴）
    r = Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2)); var a = 'A' + ma(r) + ' ' + ma(r) + ' 0 0 ' + (gyaku ? 0 : 1) + ' ', p = function (x, y) { return ma(x) + ' ' + ma(y); };
    return gyaku ? 'M' + p(x0 + r, y0) + a + p(x0, y0 + r) + 'V' + ma(y1 - r) + a + p(x0 + r, y1) + 'H' + ma(x1 - r) + a + p(x1, y1 - r) + 'V' + ma(y0 + r) + a + p(x1 - r, y0) + 'Z'
      : 'M' + p(x0 + r, y0) + 'H' + ma(x1 - r) + a + p(x1, y0 + r) + 'V' + ma(y1 - r) + a + p(x1 - r, y1) + 'H' + ma(x0 + r) + a + p(x0, y1 - r) + 'V' + ma(y0 + r) + a + p(x0 + r, y0) + 'Z';
  }
  function wa(x0, y0, x1, y1, r, s) { var o = s / 2; return maru(x0 - o, y0 - o, x1 + o, y1 + o, r + o) + maru(x0 + o, y0 + o, x1 - o, y1 - o, r - o, true); }
  // 字の形。l,t,r,b は中心線の箱、R は角の半径、s は線の太さ
  var JI = {
    '0': function (l, t, r, b, R, s) { return wa(l, t, r, b, R, s); },
    '1': function (l, t, r, b, R, s) { return obi([[l - s / 2, t + (r - l + s) * .56 + s * .1, 0, 'v'], [r, t, 0, 'h'], [r, b + s / 2]], s); },
    '2': function (l, t, r, b, R, s) { var H = b - t; return obi([[l, t + H * .27], [l, t, R], [r, t, R], [r, t + H * .43, Math.min(R, H * .16)], [l, b, 0, 'v'], [r + s / 2, b]], s); },
    '3': function (l, t, r, b, R, s) { var H = b - t, m = t + H * .475, x = l + (r - l) * .36, q = Math.min(R, H * .2); return obi([[l, t + H * .235], [l, t, R], [r, t, R], [r, m, q], [x, m]], s) + obi([[x, m], [r, m, q], [r, b, R], [l, b, R], [l, b - H * .255]], s); },
    '4': function (l, t, r, b, R, s) { var H = b - t, W = r - l, y = t + H * .7, x = l + W * .73; return obi([[l + W * .5, t - s / 2, 0, 'h'], [l, y, 0, 'v'], [r + s / 2, y]], s) + obi([[x, t + H * .4], [x, b + s / 2]], s); },
    '5': function (l, t, r, b, R, s) { var H = b - t, m = t + H * .405, x = l + (r - l) * .05; return obi([[r - (r - l) * .03 + s / 2, t], [x, t], [x, m + s / 2]], s) + obi([[x - s / 2, m], [r, m, R], [r, b, R], [l, b, R], [l, b - H * .235]], s); },
    '6': function (l, t, r, b, R, s) { var H = b - t, m = t + H * .42; return obi([[r, t + H * .22], [r, t, R], [l, t, R], [l, b - R]], s) + wa(l, m, r, b, R, s); },
    '7': function (l, t, r, b, R, s) { var W = r - l; return obi([[l - s / 2, t], [r, t, 0, 'v'], [l + W * .3, b + s / 2, 0, 'h']], s); },
    '8': function (l, t, r, b, R, s) { var H = b - t, m = t + H * .465, k = (r - l) * .045; return wa(l + k, t, r - k, m, R, s) + wa(l, m, r, b, R, s); },
    '9': function (l, t, r, b, R, s) { var H = b - t, m = b - H * .42; return obi([[l, b - H * .22], [l, b, R], [r, b, R], [r, t + R]], s) + wa(l, t, r, m, R, s); },
    'N': function (l, t, r, b, R, s) { return obi([[l, b + s / 2], [l, t, 0, 'h'], [r, b, 0, 'h'], [r, t - s / 2]], s); },
    '-': function (l, t, r, b, R, s) { var m = t + (b - t) * .56; return obi([[l - s / 2, m], [r + s / 2, m]], s); },
    '.': function (l, t, r, b, R, s) { return obi([[l - s / 2, b], [l + s / 2, b]], s); }
  };
  var HABA = { '1': .4, '-': .52, '.': 0, '4': 1.06, '7': .92, 'N': 1.05 };
  // 数字の並びを、幅 w・高さ h にぴったり収めて返す。{d: 外形, s: 使った線の太さ, x: 字ごとの左端}
  HG.suuji = function (moji, w, h, s, o) {
    o = o || {}; moji = String(moji); var n = moji.length, hi = 0, i, X = [], d = '', aida = o.aida === undefined ? .66 : o.aida, ichi = 0;
    function haba(c) { return HABA[c] === undefined ? 1 : HABA[c]; }
    for (i = 0; i < n; i++) { hi += haba(moji[i]); if (moji[i] === '1') ichi++; }
    s = Math.min(s, w / (n + aida * (n - 1) + (hi || 1) * 1.15), h * .3);          // せまい所では、線も細くなる
    var g = s * aida, H = h - s, nokori = w - n * s - g * (n - 1), q = nokori / (hi || 1), q1 = q * HABA['1'], x = 0;
    if (ichi && ichi < n && q1 > H * .27) { q1 = H * .27; q = (nokori - q1 * ichi) / (hi - ichi * HABA['1']); }   // 1 の幅は、背の高さで頭打ち
    for (i = 0; i < n; i++) {
      var c = moji[i], W = c === '1' ? q1 : q * haba(c), R = Math.min(W / 2, H * .25, Math.max(s * 1.05, H * .2));
      if (JI[c]) d += JI[c](x + s / 2, s / 2, x + s / 2 + W, s / 2 + H, R, s); X.push(ma(x)); x += W + s + g;
    }
    return { d: d, s: s, x: X };
  };
  // 高さだけ決めて、ふつうの広さで組む（目盛りの小さい数字に使う）
  HG.suujiHaba = function (moji, h, s) { var hi = 0, n = String(moji).length; for (var i = 0; i < n; i++) { var k = HABA[String(moji)[i]]; hi += k === undefined ? 1 : k; } return hi * h * .4 + n * s + s * .95 * (n - 1); };

  /* ── 3. 目盛りの割り付け。どの目に、どの長さの線を引くか ─────────── */
  // o: {kara, made 目の範囲, haba 鋼の幅px, koyomi 0の日（通し日か 'YYYY-MM-DD'）, kazoe 数字を出す間隔, bai 数字に出すときの割り算, futoi [根拠のある目]}
  // 返る：sen [目, 縁（0 上／1 下）, 長さpx, 太さpx]、ji [目, 縁からpx, 縁, 文字, 高さpx, 太さpx]、ten [目, 縁, 縁からpx, 半径]、tsuki [目, 縁からpx, 縁, 月, 高さpx]
  HG.me = function (o) {
    var h = o.haba, S = [], J = [], T = [], M = [], z = o.koyomi === undefined || o.koyomi === null ? null : typeof o.koyomi === 'number' ? o.koyomi : HG.hi(o.koyomi), F = {}, n;
    (o.futoi || []).forEach(function (k) { F[k] = 1; });
    var dai = h >= 100, chu = h >= 54, sho = h >= 30, kz = o.kazoe || 10, naka = o.naka || kz / 2, bai = o.bai || 1;
    var L = dai ? [.15, .235, .36] : chu ? [.17, .27, .42] : sho ? [.2, .32, .5] : [.26, .42, .66];
    if (o.kizami) { o.kizami.forEach(function (n) { S.push([n, 0, h * .3, n ? 3 : 2], [n, 1, h * .3, n ? 3 : 2]); }); return { sen: S, ji: J, ten: T, tsuki: M, haba: h }; }   // 数の無い区切り：決まった目だけに、上下から線を入れる
    for (n = Math.ceil(o.kara); n <= o.made; n++) {
      if (o.kiri !== undefined && (n < 0 || n > o.kiri)) continue;               // 測る所の外は、刷らない
      var k = n % kz === 0 ? 2 : n % naka === 0 ? 1 : 0, f = F[n] ? (dai ? 4 : 3) : n === 0 ? 2 : k === 2 ? 1.5 : 1;
      S.push([n, 0, F[n] && !o.shita ? h * .5 : h * L[k], o.shita && F[n] ? 1 : f]); if (o.shita && F[n]) S.push([n, 1, h * .5, 3]);   // o.shita：根拠のある目を、下の縁から（下に続く引き出し線とつながる）
      if (k === 2 && sho && (o.gyaku ? n < 0 : n >= 0)) J.push([n, h * (dai ? .15 : chu ? .15 : .2), 0, String(Math.abs(n) / bai), h * (dai ? .185 : chu ? .24 : .3), dai ? 3.4 : chu ? 2.3 : 1.7]);
      if (z === null) { if (chu || dai) S.push([n, 1, h * L[k] * .62, k === 2 ? 1.5 : 1]); continue; }
      var a = HG.ymd(z + n), yasu = HG.yasumi(z + n);
      if (a.d === 1) { S.push([n, 1, h * (dai ? .43 : chu ? .46 : .6), 2]); if (sho) M.push([n, h * (dai ? .27 : chu ? .24 : .26), 1, a.m, h * (dai ? .15 : chu ? .23 : .34)]); }
      else if (yasu) { S.push([n, 1, h * (dai ? .035 : .05), 1]); if (sho) T.push([n, 1, h * (dai ? .072 : .11), dai ? 1.7 : 1.2]); }
      else if (a.w === 1) { S.push([n, 1, h * (dai ? .15 : .2), 1]); }
      else S.push([n, 1, h * (dai ? .088 : .12), 1]);
      if (dai && a.w === 1 && a.d !== 1) J.push([n, h * .165, 1, String(a.d), h * .078, 1.5]);
    }
    return { sen: S, ji: J, ten: T, tsuki: M, haba: h };
  };

  /* ── 4. 止まった鋼の SVG（書き出し・印刷・JavaScript が無いとき） ───────── */
  // 横は1目＝12 で作図し、CSS で --hi に合わせて伸び縮みさせる。縦は muki:'tate'
  HG.svg = function (o) {
    var u = o.hitome || 12, h = o.haba, m = HG.me(o), tate = o.muki === 'tate', W = (o.made - o.kara) * u, P = {}, s = '', x = function (n) { return ma((n - o.kara) * u); };
    m.sen.forEach(function (e) { var a = x(e[0]), y0 = e[1] ? h : 0, y1 = ma(e[1] ? h - e[2] : e[2]); (P[e[3]] = P[e[3]] || []).push(tate ? 'M' + y0 + ' ' + a + 'H' + y1 : 'M' + a + ' ' + y0 + 'V' + y1); });
    Object.keys(P).forEach(function (t) { s += '<path d="' + P[t].join('') + '" fill="none" stroke="currentColor" stroke-width="' + t + '" vector-effect="non-scaling-stroke"/>'; });
    var g = '';
    m.ji.forEach(function (e) { var w = HG.suujiHaba(e[3], e[4], e[5]), a = HG.suuji(e[3], w, e[4], e[5]), px = tate ? (e[2] ? h - e[1] - w : h * .21 + 3) : o.gyaku ? x(e[0]) + 5 : x(e[0]) - w - 5, py = tate ? x(e[0]) + (o.gyaku ? 4 : -e[4] - 4) : (e[2] ? h - e[1] : e[1] + (h >= 100 ? 1 : 0)); g += '<path transform="translate(' + ma(px) + ' ' + ma(py) + ')" d="' + a.d + '"/>'; });
    m.ten.forEach(function (e) { var a = x(e[0]), b = ma(e[1] ? h - e[2] : e[2]); g += '<circle cx="' + (tate ? b : a) + '" cy="' + (tate ? a : b) + '" r="' + e[3] + '"/>'; });
    m.tsuki.forEach(function (e) { var a = x(e[0]) + 7, b = ma(h - e[1]); g += '<text x="' + (tate ? ma(h - e[1] - 6) : a) + '" y="' + (tate ? ma(x(e[0]) + e[4] + 6) : ma(b + e[4] * .36)) + '" font-size="' + ma(e[4]) + '">' + e[3] + '月</text>'; });
    return '<svg class="hg-me" viewBox="0 0 ' + (tate ? h + ' ' + W : W + ' ' + h) + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + s + '<g fill="currentColor">' + g + '</g></svg>';
  };

  /* ── 5. 動きの緩急。HG.nobi 伸びる、HG.modori 巻き戻る ──────────── */
  HG.nobi = function (t) { return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3.4); };
  HG.modori = function (t) {   // 終わりに向かって速くなり、最後の1割で静かになる
    var a = .8, v = 2.3; if (t <= 0) return 0; if (t >= 1) return 1; var k = .88;
    if (t < a) return k * Math.pow(t / a, v); var u = (t - a) / (1 - a), m = k * v / a * (1 - a);
    return k + (1 - k) * (1 - Math.pow(1 - u, Math.max(1, m / (1 - k))));
  };

  /* ── 6. 鋼の光。反った白い面に、窓がひとつ映る ──────────────── */
  var HYO = null, KIZAMI = 8;                                  // 角度（−90〜90度）→ 明るさの表。1度を8つに刻む
  function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function hyo() {
    var n = 180 * KIZAMI + 1, t = { r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n), teri: new Float32Array(n), kr: new Float32Array(n), kg: new Float32Array(n), kb: new Float32Array(n), kteri: new Float32Array(n) };
    for (var i = 0; i < n; i++) {
      var a = i / KIZAMI - 90, e = .55 + .33 * sm(-88, -2, a) + .055 * sm(20, 62, a) - .1 * sm(62, 90, a), mi = sm(-14, -86, a);   // 手前を向いた側には、緑の面がうすく映る
      t.r[i] = 249 * e - 20 * mi; t.g[i] = 253 * e - 2 * mi; t.b[i] = 246 * e - 12 * mi;
      var mado = sm(9.6, 10.9, a) * sm(21.4, 20.1, a), nijimi = Math.exp(-Math.pow((a - 15.5) / (a < 15.5 ? 10 : 15), 2)), kabe = sm(-64, -57, a) * sm(-43, -50, a), fuchi = sm(66, 80, a) * sm(90, 86, a);
      t.teri[i] = mado * .92 + nijimi * .34 + kabe * .26 + fuchi * .42;
      var k = 138 + 62 * sm(-86, 30, a) + 34 * nijimi + 24 * kabe - 14 * mi - 16 * sm(50, 90, a);    // 塗っていない鋼の地
      t.kr[i] = k * .965; t.kg[i] = k; t.kb[i] = k * .985; t.kteri[i] = mado * .9 + nijimi * .16 + kabe * .3 + fuchi * .3;
    }
    return HYO = t;
  }
  function kuse(tane) {   // 鋼の癖（ゆるい捻れ）。名前から決まるので、いつも同じ
    var h = 2166136261, s = String(tane || 'hagane'); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    var r = function () { h = Math.imul(h ^ h >>> 15, h | 1); h ^= h + Math.imul(h ^ h >>> 7, h | 61); return ((h ^ h >>> 14) >>> 0) / 4294967296; };
    var a = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28], b = [.0021 + r() * .0012, .0058 + r() * .002, .0137 + r() * .005, .083 + r() * .02];
    return { f: function (u) { return Math.sin(u * b[0] + a[0]) * 2.2 + Math.sin(u * b[1] + a[1]) * 1.15 + Math.sin(u * b[2] + a[2]) * .35 + Math.sin(u * b[3] + a[3]) * .11; }, mado: r() };
  }
  HG.kuse = kuse;
  // 1コマ分の光を、小さな絵2枚（下地と、印刷の上にかかる照り）に計算する
  function hikari(H, W, h, dpr) {
    var t = HYO || hyo(), hosoku = H.hosoku = H.ugoiteru ? 3 : dpr >= 2 ? 1.5 : 2, nu = Math.max(2, Math.ceil(W / hosoku) + 1), nv = Math.max(4, Math.round(h * (H.ugoiteru ? Math.min(1, dpr) : dpr)));
    var c = H.cShita, k = H.cTeri; if (c.width !== nu || c.height !== nv) { c.width = k.width = nu; c.height = k.height = nv; H.iShita = c.getContext('2d').createImageData(nu, nv); H.iTeri = k.getContext('2d').createImageData(nu, nv); }
    var A = H.iShita.data, B = H.iTeri.data, sori = H.o.sori || 74, K = H.kuse, x0 = H.x0, u, v, i, q;
    var MW = H.o.madoHaba || Math.max(900, G.innerWidth * .82), mo = G.innerWidth * (.46 + (K.mado - .5) * .12) - MW / 2;      // 窓の位置（部屋に固定。鋼が動いても動かない）
    var osae = H.osae;
    for (u = 0; u < nu; u++) {
      var x = u * hosoku, hira = 0;
      for (i = 0; i < osae.length; i++) { var dd = (x - osae[i][0]) / osae[i][2]; if (dd > -3 && dd < 3) hira += osae[i][1] * Math.exp(-dd * dd); }
      if (hira > .92) hira = .92;
      var st = sori * (1 - hira), ne = (H.tate ? 4.2 : 0) + K.f(x - x0) + H.neru * (1 + .4 * Math.sin((x - x0) * .009));
      var p = (x + H.heya - mo) / MW, san = sm(-.02, .015, p) * sm(1.02, .985, p);       // 窓のはしと、桟
      san *= 1 - .86 * (sm(.318, .323, p) * sm(.337, .332, p) + sm(.658, .663, p) * sm(.677, .672, p));
      var hen = .8 + .2 * Math.sin(p * 2.6 + .4), hd = san * hen, d2 = .14 + .86 * hd;
      for (v = 0; v < nv; v++) {
        var vv = (v + .5) / nv * 2 - 1, g = (vv * st + ne + 90) * KIZAMI | 0; g = g < 0 ? 0 : g > 1440 ? 1440 : g; q = (v * nu + u) * 4;
        var w = t.teri[g]; w = w > .42 ? (w - .42) * hd + .42 * d2 : w * d2;
        A[q] = t.r[g]; A[q + 1] = t.g[g]; A[q + 2] = t.b[g]; A[q + 3] = 255;
        B[q] = 255; B[q + 1] = 255; B[q + 2] = 252; B[q + 3] = w * 255;
      }
    }
    c.getContext('2d').putImageData(H.iShita, 0, 0); k.getContext('2d').putImageData(H.iTeri, 0, 0);
  }
  // 塗っていない鋼の地。研いだ筋が、長い向きに通る
  function jigane(H, W, h, dpr) {
    var t = HYO || hyo(), nv = Math.max(4, Math.round(h * dpr)), c = H.cJi || (H.cJi = G.document.createElement('canvas')), nu = 64; if (c.width === nu && c.height === nv) return c;
    c.width = nu; c.height = nv; var x = c.getContext('2d'), I = x.createImageData(nu, nv), D = I.data, sori = H.o.sori || 74, r = 7;
    for (var v = 0; v < nv; v++) { r = (r * 1103515245 + 12345) & 0x7fffffff; var suji = (r / 0x7fffffff - .5) * 11 + Math.sin(v * .37) * 2.2, vv = (v + .5) / nv * 2 - 1, g = (vv * sori + 90) * KIZAMI | 0; for (var u = 0; u < nu; u++) { var q = (v * nu + u) * 4, w = t.kteri[g] * 74, z = suji * (.8 + .2 * Math.sin(u * .3)); D[q] = t.kr[g] + w + z; D[q + 1] = t.kg[g] + w + z; D[q + 2] = t.kb[g] + w + z; D[q + 3] = 255; } }
    x.putImageData(I, 0, 0); return c;
  }

  /* ── 7. 画面で動く鋼 ───────────────────────────── */
  // HG.haru(箱, 値) → 部品。箱の幅（縦なら高さ）が見える長さ、もう片方が鋼の幅
  // 値：muki, zero 0の位置（目）, kara/made 刷る範囲, koyomi, kazoe, bai, futoi, kiri, tsume [{n}], ji [[a,b]] 地の色の区間, tane, sumi 刷り色
  HG.haru = function (el, o) { return new Hagane(el, o); };
  function Hagane(el, o) {
    var d = G.document; this.el = el; this.o = o = o || {}; this.tate = o.muki === 'tate'; this.kuse = kuse(o.tane);
    this.cv = d.createElement('canvas'); this.cv.className = 'hg-cv'; this.cv.setAttribute('aria-hidden', 'true'); el.appendChild(this.cv); this.x = this.cv.getContext('2d');
    this.cShita = d.createElement('canvas'); this.cTeri = d.createElement('canvas'); this.cIn = d.createElement('canvas');
    this.heya = 0; this.okuri = o.okuri || 0; this.neru = 0; this.hayasa = 0; this.osae = []; this.tsume = (o.tsume || []).map(function (t) { return { n: t.n, osu: t.osu === undefined ? .3 : t.osu }; }); this.resize();
  }
  var Q = Hagane.prototype;
  Q.resize = function () {
    var r = this.el.getBoundingClientRect(), dpr = Math.min(2, G.devicePixelRatio || 1); if (!r.width || !r.height) return false;
    this.heya = this.tate ? r.top % G.innerHeight : r.left; this.L = this.tate ? r.height : r.width; this.h = this.tate ? r.width : r.height; this.dpr = dpr;
    this.hi = this.o.hitome || parseFloat(G.getComputedStyle(this.el).getPropertyValue('--hi')) || 12;
    this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr); this.suru(); this.kaku(); return true;
  };
  // 目盛りを1枚の帯に刷っておく（動くときは、この帯をずらすだけ）
  Q.suru = function () {
    var o = this.o, hi = this.hi, dpr = this.dpr, h = this.h, zero = o.zero || 0, kara = o.kara === undefined ? -zero : o.kara, made = o.made === undefined ? Math.ceil(this.L / hi) - zero + 1 : o.made, tate = this.tate, self = this;
    this.kara = kara; this.made = made;
    var W = Math.ceil((made - kara) * hi) + 4, c = this.cIn, m = HG.me({ kara: kara, made: made, haba: h, koyomi: o.koyomi, kazoe: o.kazoe, bai: o.bai, futoi: o.futoi, kiri: o.kiri, kizami: o.kizami, gyaku: o.gyaku, shita: o.shita, naka: o.naka });
    c.width = Math.round((tate ? h : W) * dpr); c.height = Math.round((tate ? W : h) * dpr); var x = c.getContext('2d'); x.scale(dpr, dpr); x.fillStyle = o.sumi || '#15201b';
    function X(n) { return Math.round((n - kara) * hi * dpr) / dpr; }
    m.sen.forEach(function (e) { var t = Math.max(1 / dpr, Math.round(e[3] * dpr) / dpr), a = X(e[0]) - Math.round(t * dpr / 2) / dpr, b = Math.round(e[2]); if (tate) x.fillRect(e[1] ? h - b : 0, a, b, t); else x.fillRect(a, e[1] ? h - b : 0, t, b); });
    m.ten.forEach(function (e) { var a = X(e[0]), b = e[1] ? h - e[2] : e[2]; x.beginPath(); x.arc(tate ? b : a, tate ? a : b, e[3], 0, 7); x.fill(); });
    m.ji.forEach(function (e) { var w = HG.suujiHaba(e[3], e[4], e[5]), a = HG.suuji(e[3], w, e[4], e[5]), px, py; if (tate) { px = e[2] ? h - e[1] - w : h * .21 + 3; py = X(e[0]) + (o.gyaku ? 4 : -e[4] - 4); } else { px = o.gyaku ? X(e[0]) + Math.max(7, h * .065) : X(e[0]) - w - Math.max(4, h * .035); py = e[2] ? h - e[1] : e[1]; } x.save(); x.translate(Math.round(px * dpr) / dpr, Math.round(py * dpr) / dpr); x.fill(new G.Path2D(a.d)); x.restore(); });
    m.tsuki.forEach(function (e) { x.font = '600 ' + e[4] + 'px ' + (o.shotai || self.shotai()); if (tate) { var fs = Math.min(e[4], h * .18); x.font = '600 ' + fs + 'px ' + (o.shotai || self.shotai()); x.textAlign = 'right'; x.fillText(e[3] + '月', h * (h >= 100 ? .86 : .845), X(e[0]) + fs + 4); } else x.fillText(e[3] + '月', X(e[0]) + Math.max(5, h * .045), h - e[1] + e[4] * .36); });
  };
  Q.shotai = function () { return this._s || (this._s = G.getComputedStyle(this.el).fontFamily || 'sans-serif'); };
  // 1コマ描く
  Q.kaku = function () {
    if (!this.cv.width) return; var x = this.x, dpr = this.dpr, L = this.L, h = this.h, hi = this.hi, o = this.o, tate = this.tate, self = this, x0 = (o.zero || 0) * hi + this.okuri; this.x0 = x0;
    var saki = o.saki === false ? -9 : x0;                                          // 鋼の先（0 の爪の所）。saki:false なら両側へ抜ける
    this.osae = this.tsume.map(function (t) { return [x0 + t.n * hi, t.osu, 26 + h * .22]; }); if (saki > -9) this.osae.push([x0 - 2, .3, 14 + h * .15]);
    hikari(this, L, h, dpr);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.cv.width, this.cv.height); if (saki >= L) return;
    x.save(); if (tate) x.setTransform(0, dpr, dpr, 0, 0, 0); else x.setTransform(dpr, 0, 0, dpr, 0, 0);   // 縦は、横を写しかえて描く（光はいつも左上から）
    x.beginPath(); x.rect(Math.max(0, saki), 0, L, h); x.clip(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    var nw = this.cShita.width * this.hosoku;
    x.drawImage(this.cShita, 0, 0, nw, h);
    (o.ji || []).forEach(function (z) { var a = x0 + z[0] * hi, b = x0 + z[1] * hi; if (b - a < .2) return; x.save(); x.beginPath(); x.rect(a, 0, b - a, h); x.clip(); x.drawImage(jigane(self, L, h, dpr), 0, 0, L, h); x.fillStyle = 'rgba(8,20,15,.5)'; x.fillRect(a, 0, .5, h); x.fillStyle = 'rgba(8,20,15,.16)'; x.fillRect(a + .5, 0, 1.5, h); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(b - .5, 0, .5, h); x.restore(); });
    this.sumi(x, x0);
    x.drawImage(this.cTeri, 0, 0, nw, h); if (tate) this.sumi(x, x0, .6);   // 縦の鋼は、光の帯が数字の上を通る。下の刷りが透けて読めるように
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, 0, L, 1); x.fillStyle = 'rgba(18,34,27,.1)'; x.fillRect(0, 1, L, 1.5); x.fillStyle = 'rgba(18,34,27,.3)'; x.fillRect(0, h - 2.5, L, .5); x.fillStyle = '#c9d1ca'; x.fillRect(0, h - 2, L, 1.5); x.fillStyle = 'rgba(8,22,15,.75)'; x.fillRect(0, h - .5, L, .5);
    x.restore();
  };
  // o.hani [a, b, 薄さ]：墨が入っているのは a〜b だけ。その外は、刻みが残っているだけで、墨が無い
  Q.sumi = function (x, x0, koi) {
    var s = this.o.hani, hi = this.hi, L = this.L, h = this.h; if (!s) { this.insatsu(x, x0, koi); return; }
    var a = x0 + s[0] * hi - 2, b = x0 + s[1] * hi + 1, u = s[2] === undefined ? .13 : s[2];
    if (b > a) { x.save(); x.beginPath(); x.rect(a, 0, b - a, h); x.clip(); this.insatsu(x, x0, koi); x.restore(); }
    if (u) { x.save(); x.beginPath(); if (a > 0) x.rect(0, 0, a, h); x.rect(Math.max(0, b), 0, L, h); x.clip(); this.insatsu(x, x0, u * (koi || 1)); x.restore(); }
  };
  Q.insatsu = function (x, x0, koi) {
    var c = this.cIn, dpr = this.dpr, a = x0 + this.kara * this.hi, v = Math.abs(this.hayasa), k = v > 5 ? Math.min(7, 1 + Math.round(v / 5)) : 1;   // 速いときは、目盛りが流れて見える
    var w = (this.tate ? c.height : c.width) / dpr, h = this.h; x.save(); a = k > 1 ? a : Math.round(a * dpr) / dpr;
    for (var i = 0; i < k; i++) { x.globalAlpha = (k > 1 ? 1.25 / k : 1) * (koi || 1); var d = k > 1 ? (i / (k - 1) - .5) * v : 0; if (this.tate) { x.save(); x.transform(0, 1, 1, 0, 0, 0); x.drawImage(c, 0, a + d, h, w); x.restore(); } else x.drawImage(c, a + d, 0, w, h); }
    x.restore();
  };
  Q.dispose = function () { this.cv.remove(); this.x = null; };

  /* ── 8. コマ送り。動いているものだけを、1本で回す ─────────────── */
  var mawari = [], raf = 0, mae = 0;
  function mawaru(t) { raf = 0; var dt = Math.min(.05, Math.max(.001, (t - mae) / 1000)); mae = t; if (!G.__manual) HG.susumu(dt); if (mawari.length && !raf && !G.__manual) raf = G.requestAnimationFrame(mawaru); }
  HG.susumu = function (dt) { mawari.slice().forEach(function (b) { if (!b.tick(dt)) { var i = mawari.indexOf(b); if (i >= 0) mawari.splice(i, 1); } }); };
  HG.okosu = function (b) { if (mawari.indexOf(b) < 0) mawari.push(b); if (!raf && !G.__manual) { mae = G.performance.now(); raf = G.requestAnimationFrame(mawaru); } };

  /* ── 9. 測る部品。爪が 0 に掛かり、その数まで走って止まる。数字の幅は、いつもその数の長さ ── */
  // o: {n 数, moji 出す字（省くと数のまま）, hitotsu 1つ＝何目か, mae 前の数, koyomi, futoi, tane, haba 鋼の幅（目）, su 数字の背（目）, made, id}
  function suSVG(o, W, H, s) {
    var k = 'hk-' + (o.id || 'a'), z = katachi(o, o.n, o.n * (o.hitotsu || 1), W, H, s), d = z[0];
    return '<svg class="hk-su" viewBox="0 0 ' + ma(W) + ' ' + ma(H) + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><clipPath id="' + k + '"><path class="hk-d" d="' + d + '"/></clipPath><linearGradient id="' + k + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dde3dc"/><stop offset=".42" stop-color="#eff2ec"/><stop offset="1" stop-color="#fbfcf9"/></linearGradient></defs>' +
      '<path class="hk-d hk-fuchi" transform="translate(1 1)" d="' + d + '"/><g clip-path="url(#' + k + ')"><rect class="hk-soko" width="100%" height="100%"/><path class="hk-d hk-kage" transform="translate(.9 1.2)" d="' + d + '"/><path class="hk-d hk-shiro" fill="url(#' + k + 'g)" transform="translate(1.9 2.6)" d="' + d + '"/></g>' + (o.tome ? '<mask id="' + k + 'm" maskUnits="userSpaceOnUse" x="-9" y="-9" width="' + ma(W + 18) + '" height="' + ma(H + 18) + '"><rect x="-9" y="-9" width="100%" height="110%" fill="#fff"/><path class="hk-d2" fill="#000" d="' + z[1] + '"/></mask><path class="hk-d2 hk-waku" mask="url(#' + k + 'm)" d="' + z[1] + '"/>' : '') + '</svg>';
  }
  // 数字の形。tome があるとき（30〜60 など）は、そこまでの数を置いて、次の数がそこから伸びる
  function katachi(o, n, me, W, H, s) {
    if (!o.tome || n <= o.tome) return [HG.suuji(o.moji && n === o.n ? o.moji : String(Math.max(1, Math.round(n))), W, H, s).d, ''];
    var a = W * o.tome / n, m = s * .5, b = HG.suuji(String(Math.round(n)), Math.max(4, W - a - m), H, s).d;
    return [HG.suuji(String(o.tome), a - m, H, s).d, b.replace(/([MLHVA])([^MLHVAZ]*)/g, function (_, c, v) { v = v.trim().split(/[ ,]+/).map(Number); if (c === 'M' || c === 'L') v[0] += a; else if (c === 'H') v[0] += a; else if (c === 'A') v[5] += a; return c + v.map(ma).join(' '); })];
  }
  HG.suSVG = suSVG;
  // naka：爪の中身（省くと、つまみと札 o.fuda）。o.n が無ければ爪は出さない。o.dai なら、題の右はしで止まる
  HG.hakariHTML = function (o, naka) {
    var u = 12, hi = o.hitotsu || 1, me = (o.n || 0) * hi, haba = o.haba || 12, su = o.su === undefined ? 20 : o.su, s = (o.futosa || su * .134) * u, made = o.made || 160;
    var ita = '<div class="hg-ita">' + HG.svg({ haba: haba * u, kara: 0, made: made, koyomi: o.koyomi, kazoe: o.kazoe, bai: o.bai, futoi: o.futoi, kiri: o.kokomade ? me : o.kiri, kizami: o.kizami }).replace('<svg ', '<svg style="--nagasa:' + made + '" ') + '</div>';
    return '<div class="hk' + (o.cls ? ' ' + o.cls : '') + '" style="--n:' + ma(me) + ';--haba:' + haba + ';--su:' + su + '"' + (o.jibun ? ' data-jibun' : '') + ' data-hk="' + JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">' + (su && o.n ? suSVG(o, me * u, su * u, s) : '') +
      '<div class="hg">' + ita + '<i class="hg-kagi" aria-hidden="true"></i>' + (o.mae ? '<i class="hg-mae" style="--n:' + ma(o.mae * hi) + '" aria-hidden="true"></i>' : '') + (o.n || o.dai ? naka || '<span class="hg-tsume" aria-hidden="true"><i class="hg-tsumami"></i>' + (o.fuda ? '<span class="hg-fuda">' + o.fuda + '</span>' : '') + '</span>' : '') + '</div></div>';
  };
  HG.hakari = function (el, o) { return new Hakari(el, o); };
  function Hakari(el, o) {
    var k = {}, m = JSON.parse(el.getAttribute('data-hk') || '{}'), a; for (a in m) k[a] = m[a]; for (a in o || {}) k[a] = o[a]; this.o = o = k; this.el = el;
    this.muki = G.getComputedStyle(el).getPropertyValue('--muki').trim() || 'yoko'; this.tate = this.muki === 'tate'; var hi = this.hitotsu = o.hitotsu || 1;
    this.ita = el.querySelector('.hg-ita'); this.N = (o.nsp && G.innerWidth < 768 ? o.nsp : o.n || 0) * hi; if (o.dai) this.N = this.daiNaga(); this.n = this.N; this.su = el.querySelector('.hk-su'); this.ds = el.querySelectorAll('.hk-d'); this.d2 = el.querySelectorAll('.hk-d2'); this.tsume = el.querySelector('.hg-tsume'); this.kagi = el.querySelector('.hg-kagi');
    this.hg = HG.haru(this.ita, { muki: this.muki, zero: 0, koyomi: o.koyomi, kazoe: o.kazoe, bai: o.bai, futoi: o.futoi, kiri: o.kiri, kizami: o.kizami, shita: o.shita, tane: o.tane, sori: o.sori, tsume: this.tsume || this.N ? [{ n: this.N }] : [], ji: o.mae ? [[Math.min(this.N, o.mae * hi), Math.max(this.N, o.mae * hi)]] : [] });
    el.setAttribute('data-hk-hatta', ''); this.dan = ''; this.t = 0; this.osu = .3; this.osuMe = .3; this.okurime = 0; this.neruV = 0;
    this.hayasaKimeru(); this.egaku(); }
  Hakari.prototype.hayasaKimeru = function () { var o = this.o, p = o.mae && o.mae > o.n ? Math.abs(o.mae - o.n) / o.n : o.yukisugi ? o.yukisugi / this.N : .16 / Math.max(6, this.N), l = Math.log(p); this.zeta = -l / Math.sqrt(Math.PI * Math.PI + l * l);   // 行き過ぎる量から、ばねの強さが決まる
    this.tp = o.tp || Math.min(.78, .34 + this.N * .0092); this.wd = Math.PI / this.tp; this.w = this.wd / Math.sqrt(1 - this.zeta * this.zeta);
  };
  var B = Hakari.prototype;
  // 数の無いページ：題の右はしが何目めかを測る（爪がそこで止まる）
  B.daiNaga = function () { var h = this.el.closest('header').querySelector('.d-na'), r = 0, x = this.ita.offsetParent.getBoundingClientRect().left + this.ita.offsetLeft, hi = parseFloat(G.getComputedStyle(this.el).getPropertyValue('--hi')) || 12; h.querySelectorAll(h.querySelector('.d-dai2') ? '.d-dai2 .nb' : 'h1 .nb').forEach(function (e) { r = Math.max(r, e.getBoundingClientRect().right); }); return r ? Math.max(6, Math.min(Math.floor(this.ita.offsetWidth / hi) - 6, Math.ceil((r - x) / hi) + 1)) : 0; };
  B.resize = function () { var m = G.getComputedStyle(this.el).getPropertyValue('--muki').trim() || 'yoko'; if (m !== this.muki) { this.muki = m; this.tate = m === 'tate'; this.hg.tate = this.tate; } if (this.o.dai) { this.N = this.n = this.daiNaga(); } this.hg.resize(); this.egaku(); };
  // 字の形がそろって題の幅が変わったら、測り直す
  B.naosu = function () { if (!this.o.dai) return; var m = this.daiNaga(); if (m === this.N || !m) return; this.N = m; if (!this.dan) { this.tomeru = m; this.dan = 'shizumaru'; HG.okosu(this); } };
  // いまの姿（爪の位置・数字の形・鋼の光）を画面に写す
  B.egaku = function () {
    var hg = this.hg, o = this.o, hi = hg.hi, n = this.n, x = Math.max(0, n) * hi;
    if (this.tsume) this.tsume.style.setProperty('--n', n.toFixed(3));
    if (this.su) {
      var r = this.suBox || (this.suBox = this.tate ? this.su.getBoundingClientRect().width : this.su.getBoundingClientRect().height), W = this.tate ? r : x, H = this.tate ? x : r, s = this.tate ? Math.min(r * .185, 4 * hi) : r * (o.futosa ? o.futosa / (o.su || 30) : .134);
      if (x > 2) { var z = katachi(o, n === this.N ? o.n : n / this.hitotsu, n, W, H, s), i; for (i = 0; i < this.ds.length; i++) this.ds[i].setAttribute('d', z[0]); for (i = 0; i < this.d2.length; i++) this.d2[i].setAttribute('d', z[1]); this.su.setAttribute('viewBox', '0 0 ' + ma(W) + ' ' + ma(H)); this.su.style[this.tate ? 'height' : 'width'] = ma(x) + 'px'; }
      this.su.style.visibility = x > 2 ? 'visible' : 'hidden';
    }
    if (hg.tsume[0]) { hg.tsume[0].n = n; hg.tsume[0].osu = this.osu; } if (o.kokomade) hg.o.hani = [0, o.kagiri ? Math.min(n, o.kagiri) : n, o.usu]; if (o.korekara) hg.o.hani = [n, 9999, o.usu];
    if (o.mae) { var m = o.mae * this.hitotsu, a = this.maeDeta ? Math.min(n, m) : n, b = this.maeDeta ? Math.max(n, m) : n; hg.o.ji = [[a, b]]; }
    hg.kaku();
  };
  // 開く：右の外から引き出し → 0 に掛かる → 数まで走り、行き過ぎて、戻って止まる
  B.hirake = function (kara) { if (kara === 'kake') { this.heya0 = this.hg.heya; this.dan = 'kake'; this.t = 0; this.n = 0; this.maeDeta = false; this.el.setAttribute('data-hk-dan', 'kake'); this.egaku(); HG.okosu(this); return; } this.hayasaKimeru(); this.dan = 'hiki'; this.t = 0; this.n = 0; this.maeDeta = false; this.el.setAttribute('data-hk-dan', 'hiki'); this.tick(0); HG.okosu(this); };
  // 出番を待つ：鋼を右の外に置いておく
  B.matsu = function () { this.n = 0; if (this.heya0 === undefined) this.heya0 = this.hg.heya; this.el.setAttribute('data-hk-dan', 'hiki'); this.oku(this.hg.L + 60); this.egaku(); };
  B.shimau = function () { this.n = this.N; this.dan = ''; this.maeDeta = true; this.el.setAttribute('data-hk-dan', ''); this.ita.style.transform = ''; this.kagi.style.transform = ''; this.hg.heya = this.heya0 || this.hg.heya; this.hg.hayasa = this.hg.neru = 0; this.egaku(); };
  B.oku = function (px) { var s = px ? 'translate' + (this.tate ? 'Y' : 'X') + '(' + px.toFixed(2) + 'px)' : ''; this.ita.style.transform = s; this.kagi.style.transform = s; };
  B.tick = function (dt) {
    var hg = this.hg, L = hg.L, t = this.t += dt, d = this.dan, nm = this.n, u;
    if (this.heya0 === undefined) this.heya0 = hg.heya;
    if (d === 'hiki') {
      var T = .46; u = Math.min(1, t / T); var px = L * Math.pow(1 - u, 1.9), v = (this._px === undefined ? 0 : px - this._px); this._px = px; hg.hayasa = dt ? Math.min(40, Math.abs(v)) : 0; hg.neru = Math.max(-9, v * .12); hg.ugoiteru = true; this.oku(px); hg.heya = this.heya0 + px;
      if (u >= 1) { this.dan = 'kake'; this.t = 0; this._px = undefined; hg.hayasa = 0; this.el.setAttribute('data-hk-dan', 'kake'); }
    } else if (d === 'kake') {
      px = 3.2 * Math.exp(-24 * t) * Math.sin(62 * t); this.oku(px); hg.heya = this.heya0 + px; hg.neru = 5 * Math.exp(-15 * t) * Math.cos(40 * t);
      if (t > .24) { this.oku(0); hg.heya = this.heya0; if (!this.N) { this.dan = 'shizumaru'; this.t = 0; this.el.setAttribute('data-hk-dan', ''); return true; } this.dan = 'hashiri'; this.t = 0; this.el.setAttribute('data-hk-dan', 'hashiri'); }
    } else if (d === 'hashiri') {
      var e = Math.exp(-this.zeta * this.w * t); this.n = this.N * (1 - e * (Math.cos(this.wd * t) + this.zeta * this.w / this.wd * Math.sin(this.wd * t)));
      if (this.o.ugoita) this.o.ugoita(this); if (!this.maeDeta && t >= this.tp) { this.maeDeta = true; this.el.setAttribute('data-hk-dan', 'modori'); if (this.o.kachi) { this.n = Math.round(this.n); this.dan = 'kachi'; this.t = 0; this.egaku(); return true; } }
      var vn = (this.n - nm) * hg.hi; hg.neru += ((Math.max(-7, Math.min(7, vn * .28))) - hg.neru) * Math.min(1, dt * 14); this.osu = .3 + Math.min(.4, Math.abs(vn) * .02);
      if (t > this.tp * 1.2 && Math.abs(this.N - this.n) < .012 && Math.abs(vn) < .02) { this.n = this.N; this.dan = 'shizumaru'; this.t = 0; this.el.setAttribute('data-hk-dan', ''); if (this.o.tomatta) this.o.tomatta(this); }
    } else if (d === 'kachi') {
      // 前の数の所で一拍おき、そこから1目ずつ、爪が歯に掛かるように戻る
      var k0 = this.o.mae * this.hitotsu, T0 = .3, Tk = .15, i = Math.floor((t - T0) / Tk), w = Math.max(0, (t - T0) - i * Tk) / Tk, kazu = k0 - this.N, p1 = w < .42 ? Math.pow(w / .42, 2.4) : 1 + .1 * Math.sin((w - .42) / .58 * Math.PI) * (1 - w);
      if (t < T0) { hg.neru += -hg.neru * Math.min(1, dt * 10); this.osu += (.3 - this.osu) * Math.min(1, dt * 9); }
      else { if (i !== this.kachiMae) { this.kachiMae = i; if (i > 0) { hg.neru = i >= kazu ? 5.5 : 3.2; this.osu = i >= kazu ? .86 : .6; } } this.n = i >= kazu ? this.N : k0 - i - p1; hg.neru += -hg.neru * Math.min(1, dt * 15); this.osu += (.3 - this.osu) * Math.min(1, dt * 11); }
      if (this.o.ugoita) this.o.ugoita(this);
      if (i >= kazu) { this.n = this.N; this.dan = 'shizumaru'; this.kachiMae = undefined; this.t = 0; hg.neru = 5.5; this.osu = .86; this.el.setAttribute('data-hk-dan', ''); if (this.o.tomatta) this.o.tomatta(this); }
    } else if (d === 'te') {
      // 手で引いている間：1目ごとに、かすかに引っかかる
      var g = this.mokuhyo, f0 = Math.floor(g), f = g - f0; f = f < .5 ? .5 * Math.pow(2 * f, 2.6) : 1 - .5 * Math.pow(2 * (1 - f), 2.6); this.n += (f0 + f - this.n) * Math.min(1, dt * 34); this.osu += (.78 - this.osu) * Math.min(1, dt * 16);
      vn = (this.n - nm) * hg.hi; hg.neru += ((Math.max(-8, Math.min(8, vn * .5))) - hg.neru) * Math.min(1, dt * 12); if (this.o.ugoita) this.o.ugoita(this);
    } else {
      // 静まる：止まる目へ吸い付き、反りが戻る
      var m = this.tomeru === undefined || this.o.dai ? this.N : this.tomeru; this.vn = (this.vn || 0) + ((m - this.n) * 420 - (this.vn || 0) * 30) * Math.min(.02, dt); this.n += this.vn * Math.min(.02, dt); this.osu += (.3 - this.osu) * Math.min(1, dt * 9); hg.neru += -hg.neru * Math.min(1, dt * 7);
      if (Math.abs(m - this.n) < .004 && Math.abs(this.osu - .3) < .004 && Math.abs(hg.neru) < .02) { this.n = m; this.vn = 0; this.osu = .3; hg.neru = 0; hg.ugoiteru = false; this.dan = ''; this.egaku(); if (this.o.ugoita) this.o.ugoita(this); return false; }
      if (this.o.ugoita) this.o.ugoita(this);
    }
    hg.ugoiteru = true; this.egaku(); return true;
  };
  B.tsumamu = function (n) { if (this.dan && this.dan !== 'te') { this.oku(0); if (this.heya0 !== undefined) this.hg.heya = this.heya0; this.maeDeta = true; } this.dan = 'te'; this.mokuhyo = n; this.el.setAttribute('data-hk-dan', 'te'); HG.okosu(this); };
  B.hanasu = function (n) { this.tomeru = n === undefined ? Math.round(this.mokuhyo) : n; this.dan = 'shizumaru'; this.vn = 0; this.t = 0; this.el.setAttribute('data-hk-dan', ''); HG.okosu(this); };
})(typeof window !== 'undefined' ? window : globalThis);
