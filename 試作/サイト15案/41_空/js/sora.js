/* いまの京都の空：時刻・光の向き・空の色。全ページの最初に読む */
(() => {
  'use strict';
  const D = Math.PI / 180, { sin, cos, tan, asin, acos, atan2, hypot, floor, ceil, round, min, max, abs, sqrt, pow, exp } = Math;
  const mod = (x, n) => ((x % n) + n) % n, sd = x => sin(x * D), cd = x => cos(x * D), hasamu = (x, a, b) => x < a ? a : x > b ? b : x;
  const IDO = 35.01 * D, KEIDO = 135.77, HI = 864e5, JST = 324e5;

  // ── 時刻（日本時間） ──
  const bubun = ms => { const d = new Date(ms + JST); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), n: d.getUTCMinutes(), w: d.getUTCDay() }; };
  const toki = (y, m, d, h = 0, n = 0) => Date.UTC(y, m - 1, d, h, n) - JST, asa = ms => floor((ms + JST) / HI) * HI - JST;

  // ── 向き。返す高度は、見かけ（空気で浮き上がって見える分を足す） ──
  const nichi = ms => ms / HI - 10957.5, seiki = ms => (nichi(ms) + 8.1e-4) / 36525;
  const uki = h => h < -2 ? 0 : 1.02 / tan((h + 10.3 / (h + 5.11)) * D) / 60 * hasamu(h + 2, 0, 1);
  const muki = (e, u, n) => { const h = asin(hasamu(u, -1, 1)) / D; return { az: mod(atan2(e, n) / D, 360), h, alt: h + uki(h) }; };
  const kaiten = ms => { const t = (280.46061837 + 360.98564736629 * nichi(ms) + KEIDO) * D; return [cos(t), sin(t)]; };
  // 赤道の向き → 東・上・北
  const chihei = (x, y, z, [ct, st]) => { const m = x * ct + y * st; return [y * ct - x * st, sin(IDO) * z + cos(IDO) * m, cos(IDO) * z - sin(IDO) * m]; };
  const sekidou = (l, b, T, r = 1) => { const e = (23.439291 - .0130042 * T) * D, x = cd(b) * cd(l), y = cd(b) * sd(l), z = sd(b); return [r * x, r * (y * cos(e) - z * sin(e)), r * (y * sin(e) + z * cos(e))]; };

  const koukei = ms => { const T = seiki(ms), M = 357.52911 + 35999.05029 * T; return mod(280.46646 + 36000.76983 * T + 3.032e-4 * T * T + (1.914602 - .004817 * T) * sd(M) + .019993 * sd(2 * M) + 2.89e-4 * sd(3 * M) - .00569 - .00478 * sd(125.04 - 1934.136 * T), 360); };
  const hi = ms => { const v = chihei(...sekidou(koukei(ms), 0, seiki(ms)), kaiten(ms)); return Object.assign(muki(...v), { v }); };

  const TL = [6.288774, 0, 0, 1, 0, 1.274027, 2, 0, -1, 0, .658314, 2, 0, 0, 0, .213618, 0, 0, 2, 0, -.185116, 0, 1, 0, 0, -.114332, 0, 0, 0, 2, .058793, 2, 0, -2, 0, .057066, 2, -1, -1, 0, .053322, 2, 0, 1, 0, .045758, 2, -1, 0, 0, -.040923, 0, 1, -1, 0, -.03472, 1, 0, 0, 0, -.030383, 0, 1, 1, 0, .015327, 2, 0, 0, -2, -.012528, 0, 0, 1, 2, .01098, 0, 0, 1, -2, .010675, 4, 0, -1, 0, .010034, 0, 0, 3, 0];
  const TB = [5.128122, 0, 0, 0, 1, .280602, 0, 0, 1, 1, .277693, 0, 0, 1, -1, .173237, 2, 0, 0, -1, .055413, 2, 0, -1, 1, .046271, 2, 0, -1, -1, .032573, 2, 0, 0, 1, .017198, 0, 0, 2, 1, .009266, 2, 0, 1, -1, .008822, 0, 0, 2, -1, .008216, 2, -1, 0, -1];
  const TR = [-20905.355, 0, 0, 1, 0, -3699.111, 2, 0, -1, 0, -2955.968, 2, 0, 0, 0, -569.925, 0, 0, 2, 0, 48.888, 0, 1, 0, 0, 246.158, 2, 0, -2, 0, -152.138, 2, -1, -1, 0, -170.733, 2, 0, 1, 0, -204.586, 2, -1, 0, 0, -129.62, 0, 1, -1, 0, 108.743, 1, 0, 0, 0, 104.755, 0, 1, 1, 0];
  const tsuki = ms => {
    const T = seiki(ms), L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T, A = [297.8501921 + 445267.1114034 * T - .0018819 * T * T, 357.5291092 + 35999.0502909 * T, 134.9633964 + 477198.8675055 * T + .0087414 * T * T, 93.272095 + 483202.0175233 * T - .0036539 * T * T];
    const tasu = (X, f) => { let s = 0; for (let i = 0; i < X.length; i += 5) s += X[i] * f(X[i + 1] * A[0] + X[i + 2] * A[1] + X[i + 3] * A[2] + X[i + 4] * A[3]); return s; };
    const l = L + tasu(TL, sd), b = tasu(TB, sd), r = (385000.56 + tasu(TR, cd)) / 6378.14, v = chihei(...sekidou(l, b, T, r), kaiten(ms)); v[1] -= 1;
    const n = hypot(...v), u = v.map(x => x / n), s = koukei(ms); return Object.assign(muki(...u), { v: u, michi: (1 - cd(b) * cd(l - s)) / 2, r: n, kita: chihei(0, -sd(23.439), cd(23.439), kaiten(ms)) });
  };

  // 明るい5つ。軌道の形と、100年ごとのずれ
  const W = [[.38709927, 3.7e-7, .20563593, 1.906e-5, 7.00497902, -.00594749, 252.2503235, 149472.67411175, 77.45779628, .16047689, 48.33076593, -.12534081], [.72333566, 3.9e-6, .00677672, -4.107e-5, 3.39467605, -7.889e-4, 181.9790995, 58517.81538729, 131.60246718, .00268329, 76.67984255, -.27769418], [1.52371034, 1.847e-5, .0933941, 7.882e-5, 1.84969142, -.00813131, -4.55343205, 19140.30268499, -23.94362959, .44441088, 49.55953891, -.29257343], [5.202887, -1.1607e-4, .04838624, -1.3253e-4, 1.30439695, -.00183714, 34.39644051, 3034.74612775, 14.72847983, .21252668, 100.47390909, .20469106], [9.53667594, -.0012506, .05386179, -5.0991e-4, 2.48599187, .00193609, 49.95424423, 1222.49362201, 92.59887831, -.41897216, 113.66242448, -.28867794]];
  const E3 = [1.00000261, 5.62e-6, .01671123, -4.392e-5, -1.531e-5, -.01294668, 100.46457166, 35999.37244981, 102.93768193, .32327364, 0, 0];
  const kidou = (P, T) => {
    const q = i => P[i * 2] + P[i * 2 + 1] * T, a = q(0), e = q(1), w = q(4), O = q(5), M = mod(q(3) - w + 180, 360) - 180; let E = M; for (let i = 0; i < 6; i++) E += (M - (E - e / D * sd(E))) / (1 - e * cd(E));
    const x = a * (cd(E) - e), y = a * sqrt(1 - e * e) * sd(E), o = w - O, I = q(2), X = x * cd(o) - y * sd(o), Y = x * sd(o) + y * cd(o);
    return [X * cd(O) - Y * cd(I) * sd(O), X * sd(O) + Y * cd(I) * cd(O), Y * sd(I)];
  };
  const TOU = [(L, i) => -.42 + L + .038 * i - 2.73e-4 * i * i + 2e-6 * i ** 3, (L, i) => -4.4 + L + 9e-4 * i + 2.39e-4 * i * i - 6.5e-7 * i ** 3, (L, i) => -1.52 + L + .016 * i, (L, i) => -9.25 + L + .005 * i, (L, i) => -9.55 + L + .044 * i], IRO5 = [.7, .1, 1.5, .5, .85];

  // 2000年の星の向きを、その日の向きへ
  const zure = T => { const a = .6406161 * T * D, t = .556753 * T * D, [ca, sa, ct, st] = [cos(a), sin(a), cos(t), sin(t)]; return (x, y, z) => { const X = x * ca - y * sa, Y = x * sa + y * ca, U = X * ct - z * st; return [U * ca - Y * sa, U * sa + Y * ca, X * st + z * ct]; }; };
  const HOSHI = '101.287,-16.716,-1.46,0 95.988,-52.696,-0.74,0.15 213.915,19.183,-0.05,1.23 279.235,38.784,0.03,0 79.172,45.998,0.08,0.8 78.635,-8.202,0.13,-0.03 114.825,5.225,0.34,0.42 88.793,7.407,0.42,1.85 297.696,8.868,0.76,0.22 68.98,16.509,0.86,1.54 201.298,-11.161,0.97,-0.23 247.352,-26.432,0.96,1.83 116.329,28.026,1.14,1 344.413,-29.622,1.16,0.09 310.358,45.28,1.25,0.09 152.093,11.967,1.35,-0.11 104.656,-28.972,1.5,-0.21 113.65,31.888,1.58,0.04 263.402,-37.104,1.62,-0.22 81.283,6.35,1.64,-0.22 81.573,28.608,1.65,-0.13 84.053,-1.202,1.69,-0.18 85.19,-1.943,1.74,-0.2 332.058,-46.961,1.74,-0.13 193.507,55.96,1.77,-0.02 122.383,-47.337,1.78,-0.22 165.932,61.751,1.79,1.07 51.081,49.861,1.8,0.48 107.098,-26.393,1.84,0.68 276.043,-34.385,1.85,-0.03 206.885,49.313,1.86,-0.19 264.33,-42.998,1.87,0.4 89.882,44.947,1.9,0.08 99.428,16.399,1.92,0 95.675,-17.956,1.98,-0.23 141.897,-8.659,1.98,1.44 31.793,23.462,2,1.15 37.955,89.264,2.02,0.6 10.898,-17.987,2.02,1.02 283.816,-26.297,2.05,-0.22 200.981,54.925,2.04,0.02 17.433,35.621,2.06,1.58 2.097,29.091,2.06,-0.11 211.671,-36.37,2.06,0.99 86.939,-9.67,2.06,-0.17 222.676,74.156,2.08,1.47 263.734,12.56,2.08,0.15 30.975,42.33,2.1,1.37 340.667,-46.885,2.1,1.6 47.042,40.956,2.12,-0.05 177.265,14.572,2.14,0.09 136.999,-43.432,2.21,1.66 269.152,51.489,2.23,1.52 305.557,40.257,2.23,0.68 83.002,-0.299,2.23,-0.22 233.672,26.715,2.23,-0.02 10.127,56.537,2.24,1.17 120.896,-40.003,2.25,-0.26 2.295,59.15,2.27,0.34 154.993,19.842,2.01,1.14 252.541,-34.293,2.29,1.15 240.083,-22.622,2.32,-0.12 165.46,56.383,2.37,-0.02 221.247,27.074,2.37,0.97 326.047,9.875,2.39,1.53 6.571,-42.306,2.39,1.09 345.944,28.083,2.42,1.67 257.595,-15.725,2.43,0.06 178.457,53.695,2.44,0 111.024,-29.303,2.45,-0.08 311.553,33.97,2.46,1.03 14.177,60.717,2.47,-0.15 346.19,15.205,2.49,-0.04 319.645,62.586,2.51,0.22 249.29,-10.567,2.56,0.02 168.527,20.524,2.56,0.12 83.182,-17.822,2.58,0.21 183.952,-17.542,2.59,-0.11 285.653,-29.88,2.59,0.08 229.252,-9.383,2.61,-0.11 241.359,-19.806,2.62,-0.07 89.93,37.213,2.62,-0.08 236.067,6.426,2.63,1.17 28.66,20.808,2.64,0.13 188.597,-23.397,2.65,0.89 21.454,60.235,2.68,0.13 208.671,18.398,2.68,0.58 74.248,33.166,2.69,1.53 275.248,-29.828,2.7,1.38 190.415,-1.449,2.74,0.36 222.72,-16.042,2.75,0.15 83.858,-5.91,2.77,-0.24 247.555,21.49,2.77,0.94 276.993,-25.422,2.81,1.04 3.309,15.184,2.83,-0.23 56.871,24.105,2.87,-0.09 296.244,45.131,2.87,-0.03 187.466,-16.516,2.95,-0.05 84.411,21.142,3,-0.19 182.531,-22.62,3,1.33 292.68,27.96,3.08,1.13 183.857,57.032,3.31,0.08 28.599,63.67,3.37,-0.15 57.29,24.053,3.62,-0.08 56.219,24.113,3.7,-0.11 56.457,24.368,3.87,-0.07 56.582,23.948,4.14,-0.06 56.302,24.467,4.3,-0.11'.split(' ').map(s => { const [a, d, m, c] = s.split(',').map(Number); return [cd(d) * cd(a), cd(d) * sd(a), sd(d), m, c]; });
  // 返すのは [東, 上, 北, 等級, 色み] の並び
  const hoshi = ms => {
    const T = seiki(ms), k = kaiten(ms), z = zure(T), e0 = 23.439291 * D, E = kidou(E3, T), O = HOSHI.map(h => [...chihei(...z(h[0], h[1], h[2]), k), h[3], h[4]]);
    W.forEach((P, i) => { const p = kidou(P, T), g = p.map((x, j) => x - E[j]), r = hypot(...p), d = hypot(...g), R = hypot(...E), u = g.map(x => x / d); O.push([...chihei(...z(u[0], u[1] * cos(e0) - u[2] * sin(e0), u[1] * sin(e0) + u[2] * cos(e0)), k), TOU[i](5 * Math.log10(r * d), acos(hasamu((r * r + d * d - R * R) / (2 * r * d), -1, 1)) / D), IRO5[i]]); });
    return O;
  };

  // ── その日の、出と入り ──
  const deiri = ms => { const a = asa(ms), f = t => hi(t).h + .833, r = []; let y = f(a); for (let i = 1; i <= 48; i++) { const t = a + i * 18e5, z = f(t); if (y * z < 0) { let p = t - 18e5, q = t; for (let j = 0; j < 14; j++) { const m = (p + q) / 2; (f(m) * y > 0) ? p = m : q = m; } r.push(p); } y = z; } return r; };

  // ── 休みの日（日本） ──
  const kawari = {};
  const yasumi = (y, m, d) => {
    if (!kawari[y]) {
      const S = new Set(), k = (m, d) => m * 100 + d, yo = (m, d) => bubun(toki(y, m, d)).w, getsu = (m, n) => 1 + mod(1 - yo(m, 1), 7) + 7 * (n - 1), bun = (m, r) => { for (let d = 18; d < 26; d++) if (mod(koukei(toki(y, m, d + 1)) - r + 180, 360) >= 180) return d; };
      [[1, 1], [1, getsu(1, 2)], [2, 11], [2, 23], [3, bun(3, 0)], [4, 29], [5, 3], [5, 4], [5, 5], [7, getsu(7, 3)], [8, 11], [9, getsu(9, 3)], [9, bun(9, 180)], [10, getsu(10, 2)], [11, 3], [11, 23]].forEach(([m, d]) => S.add(k(m, d)));
      const moto = [...S]; for (const x of moto) { let m = floor(x / 100), d = x % 100; if (yo(m, d) === 0) { do d++; while (S.has(k(m, d))); S.add(k(m, d)); } if (S.has(k(m, d + 2)) && !S.has(k(m, d + 1)) && yo(m, d + 1)) S.add(k(m, d + 1)); }
      kawari[y] = S;
    }
    return kawari[y].has(m * 100 + d);
  };
  const akiru = ms => { const b = bubun(ms); return b.w === 0 || b.w === 6 || yasumi(b.y, b.m, b.d); };

  // ── その時刻の、ひと言 ──
  const hitokoto = ms => {
    const { y, m, d, h, w } = bubun(ms), do_ = w === 0 || w === 6;
    if (m === 12 && d === 31) return 'よいお年を。';
    if (m === 3 && d === 31 && h >= 18) return '期末の夜ですね。';
    if (m === 5 && d <= 15 && h >= 20 && !do_ && !yasumi(y, m, d)) return '短信の追い込みですね。';
    if (h < 5) return 'おつかれさまです。';
    if (h < 7) return '早いですね。おはようございます。';
    if (do_ && h < 19) return 'お休みの日に、ありがとうございます。';
    return '';
  };

  // ── 空の色 ──
  // 太陽の高さごとの、上と地平の明るさの合わせ方（対数）
  const AWASE = [[-18,18.02,12.41],[-15,15.99,1.29],[-12,13.27,8.29],[-10,12.74,7.49],[-8,9.98,6.85],[-6,8.48,6.16],[-4,6.29,5.39],[-2,5.1,4.59],[0,4.26,3.84],[1.5,3.93,3.51],[1.5,4.81,3.7],[4,4.49,3.39],[8,4.25,3.17],[12,4.1,3.08],[20,3.92,3],[32,3.73,2.92],[50,3.57,2.88],[90,3.4,2.89]];
  const HS = [-18, -15, -12, -10, -8, -6, -4, -2, 0, 1.49, 1.51, 4, 8, 14, 24, 40, 78], AL = [0, 1.5, 4, 8, 15, 26, 42, 70], DZ = [0, 40, 100, 180], IRO = atob('IyIuEx4uER4uER4uFh8vEh8vER4uER4uEh8vER4vEB4vEB4vDx0wDx0wDh0vDR0vChsyCRowCBouBxouBBc0BBYxAxYvAxUtCho9CRk8CBg5Bxc2Bhg3Bhg3Bhc2Bhc2Qy8tGSAuER4uER4uKywxFR8uER4uER4uFyAwER4uEB0uEB0uDx0vDh0vDRwuDRwuCRovCBovCBkuBxktBxc0BxczBRYwAxUtDxxCDxxBDBo9Chk5Chk7Chk7CRk5CRg4WTgmKSEnDRknDRgnQjkvISIpDRknDRgnKC00FR4rDBgnDBgnFR8vDRkqChcoChcnCBcsBhYrBhUqBRUpBBc5Axc5AhY2ARUzBh5NBR5NBB1KAhtHAxpEAxpEAxpDAhlCeEgdRCoeCRIeCRIeYk8zNy4mCRIeCBIeQkNDJyguCBIfCBIfKTFAGB8tBxEgBhEgHCU9EBkvBBElBBAkGSNJDhtAAhU6AhU5FCVaDyNZBSFYBCBWBR1OBBxOAxxOAxxNo2MkbUAmDxYkCREgim5HXUk3DBUmCBEhZWJhRUNIChQoBxEjRkxjMTZMCBQtBhEoMjxiIy1RBhY5BBM1KjpwHzBmBx9UARxQIjZ3GzFyDChoBSRkDiVgDSRfCSJdByFbyn8qnl0nERYjDBIhto1YjWpGEBUlChEjkoN/cGRkERUpBxAlbm6IVVZtFRcvBQ8pVl2IRktxGx4+BREzUFmOQ0p9JSpWGh5JRU6GPUV8LDJlKi5eKzJiKTBgJSxbJitZ4JZVwHpVQT9RKDFK0qZ1topqQ0BVJC9LtZ+ZnIeIR0JcIC1OkoqlfnaTR0NlIytRdHOjZWWTQ0JvPDZeYGKcVViQQEJ2RkFyTVGKR0uDOz90Q0N2NjttNDlrMjdoNDhp+atX149VcEZQMzhO57d6zqBvh1ZVLTdRzbGft52PhmRldT9RrZ6sm46deGR1iF1jj4eqgXqcaF19f2Z+d3SgbGmVW1Z+cWOJYV+MWlmFUE13YFmCR0ZvRUVuQ0NrR0Vt/9Js3a1psn1isW1c8s2Lz7WCqopsvYNe2MGqt66el4uBspR0tq20mp2pf4GOnZSSkJazfomoaHKRhYmgc4GqZ3egV2aOb3ufXGyXVWWQS1uEWmmRQlJ6QVB5P052QlF5/+CM2rx+t5hwzJ9t8dejy76Wq51/xax718q5srWslZiTs66atLW/laS0fIudm6Sti529d5CzY3qef5SzbIi0YX6rUW2ZZ4OuVnOhT2yaRWCOU3CdPViDPFaCOVN+PFaB/uev4Mabv6OG0auH9eC91MistamTzbeU4dXLwcG8o6SiwLqtx8XQqrTEj5qsr7W+qbfUlanJfpK1nK7Kl6/ZiaTQdZC+karThaHRfJnKbou9gp7NZICxYn6vX3qsYn6v/fDT39a8xbyo3NC28+rZ09THuLyx1NPC4d/evsvPpbO6w83PyNHep77Sj6e/rsPVqMLgkbPXe53FmLnbk7rlha7dcZrNi7ThgazeeaTXapTKe6bZYYq/X4e9W4O5XYa8+ffn4OPWy9DF4+XY7/Hp0+DbvczK2OPe3ujpv9bdqMHNxdvhydzpp8jekLPOrs/irM7qkL3ieqjSlsPmk8Tug7nnb6TYhrzpgLbnd67iaJ7Vdq3hYJTMXpHJWYzEWo3F9fbw5Orm09za6O7q6fHw1+boxdfc3Orr2OnwwtzorsvbyOHrxd7vqs7nlrzar9Tqs9XxksPqfa/clcbsl8rzg73ucKnggrztgLvueLPpZ6HbcazkYZrUX5fSWZDMWI/L8fX06PDv3Ofo6/Ly5fH02+vwzuHo4O/y0unzx+Hut9Xmy+XxvN3yrtTtncXjsdfvqtT0lcjvgrbkk8fvpNH3hcHycq/mfrvuhb/yerftaabhbarkZaDcY57aXJbTWZLQ7/X26/P05O7x7fX25PL23+/01+nw4fD10On1yuXywN3tzOfzuN3zsdjwps7qsdfwn9H1l8vyib7qkcbvk8v4hsP0d7TrerjtlMb0fLrwbavla6jjaqfiaKXgYZ3aXZjV7/b47vb47vb47vb44/L34/L34vH34/L3z+n1zun1zej0zej1tNvztNrystnystnylsvylcryk8jxksfwgcDygL/yfbvve7nud7btdrXscrHqcK7ndazkcKrjaqbhZ6Tg');
  const doko = (L, x) => { let i = 0; while (i < L.length - 2 && x >= L[i + 1]) i++; return [i, hasamu((x - L[i]) / (L[i + 1] - L[i]), 0, 1)]; };
  const sen = x => x <= .04045 ? x / 12.92 : pow((x + .055) / 1.055, 2.4), modosu = x => x <= .0031308 ? x * 12.92 : 1.055 * pow(x, 1 / 2.4) - .055;
  const KIRE = 1.5; // 字の色が替わる、太陽の高さ
  const awase = (h, kurai) => { const L = AWASE.filter((r, i) => kurai ? i < 10 : i > 9), [i, t] = doko(L.map(r => r[0]), h); return [1, 2].map(k => exp(L[i][k] + (L[i + 1][k] - L[i][k]) * t)); };
  // 見える色（0〜1、まっすぐな明るさ）
  const iro = (h, alt, daz, kurai = h < KIRE) => { const [i, t] = doko(HS, kurai ? min(h, 1.49) : max(h, 1.51)), [j, u] = doko(AL, alt), [k, v] = doko(DZ, abs(mod(daz + 180, 360) - 180)), o = [0, 0, 0]; for (let q = 0; q < 8; q++) { const w = (q & 1 ? t : 1 - t) * (q & 2 ? u : 1 - u) * (q & 4 ? v : 1 - v); if (w) for (let c = 0; c < 3; c++) o[c] += w * sen(IRO.charCodeAt((((i + (q & 1)) * 8 + j + (q >> 1 & 1)) * 4 + k + (q >> 2)) * 3 + c) / 255); } return o; };
  // 空気を通ってきた光の色
  const tooru = h => { const r = 6362.6, m = sin(h * D), d = -r * m + sqrt(max(0, r * r * (m * m - 1) + 6460 ** 2)), o = [0, 0, 0], N = 48; if (r * r * (m * m - 1) + 6360 ** 2 >= 0 && m < 0) return [0, 0, 0]; for (let i = 0; i < N; i++) { const t = d * ((i + .5) / N) ** 2, w = d * ((i + 1) ** 2 - i * i) / N / N, H = sqrt(r * r + t * t + 2 * r * m * t) - 6360; o[0] += exp(-H / 8) * w; o[1] += exp(-H / 1.2) * w; o[2] += max(0, 1 - abs(H - 25) / 15) * w; } return [[5.802e-3, 1.85e-3], [13.558e-3, 1.86e-3], [33.1e-3, 1.2e-4]].map(([a, b]) => exp(-(a * o[0] + 4.44e-3 * o[1] + b * o[2]))); };

  // ── 雲と月に当たる光 ──
  const mix = (a, b, t) => a + (b - a) * t, yaw = (a, b, x) => { x = hasamu((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, ten = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], akaru = c => ten(c, [.2126, .7152, .0722]);
  // 太陽の高さ、雲の中、その明るい所、薄い雲、雲の海の影、雲の海の光
  const KUMO = [[-14, 34, 44, 70, 70, 86, 124, 66, 78, 106, 10, 18, 32, 0, 0, 0], [-8, 54, 60, 94, 92, 92, 134, 108, 96, 126, 31, 36, 58, 40, 36, 52], [-4, 86, 82, 114, 128, 102, 122, 198, 142, 150, 53, 54, 78, 90, 66, 78], [-1, 112, 99, 119, 150, 105, 112, 246, 186, 158, 66, 63, 84, 134, 90, 78], [1.49, 116, 104, 118, 152, 110, 106, 250, 212, 172, 71, 69, 85, 146, 110, 84], [1.51, 232, 220, 210, 255, 238, 212, 255, 238, 214, 0, 0, 0, 0, 0, 0], [5, 240, 236, 231, 255, 248, 236, 255, 246, 230, 0, 0, 0, 0, 0, 0], [14, 238, 242, 246, 255, 255, 255, 252, 253, 255, 0, 0, 0, 0, 0, 0], [90, 238, 243, 248, 255, 255, 255, 252, 253, 255, 0, 0, 0, 0, 0, 0]];
  const hikari = ms => {
    const H = hi(ms), ts = tsuki(ms), h = H.h, kurai = h < KIRE, [et, eg] = awase(h, kurai), o = { hi: H, ts, h, kurai, aw: [Math.log(et), Math.log(eg)] };
    const ue = iro(h, 55, 100), yoko = iro(h, 3, 0), hs = tooru(max(h, -.2)), hm = max(...hs, 1e-4), tsuyoi = yaw(-1.2, 5, h), yo = o.yoru = yaw(-5, -16, h);
    const tk = o.tk = ts.alt > -1 ? pow(ts.michi, 3) * yaw(-1, 14, ts.alt) * yo : 0;
    // 光の向き：太陽、日の出入りの前後は地平の明るい方、夜は月
    const a = max(h, 1.6) * D, z = H.az * D, t = yaw(-7, -10, h) * (tk > .01 ? 1 : 0), L = [cos(a) * sin(z), sin(a), cos(a) * cos(z)].map((x, i) => mix(x, ts.v[i], t)), n = hypot(...L); o.L = L.map(x => x / n);
    // 雲の中の色。字がいつも読める明るさに
    const [i, u] = doko(KUMO.map(r => r[0]), h), nuki = k => [0, 1, 2].map(c => mix(sen(KUMO[i][k + c] / 255), sen(KUMO[i + 1][k + c] / 255), u)); o.naka = nuki(1); o.teri = nuki(4); o.usu = nuki(7).map(x => x * (1 + tk * .8));
    if (kurai) { o.kan = nuki(10).map((x, i) => x + [.0016, .003, .0062][i] * tk); o.hikari = nuki(13).map((x, i) => x + [.085, .105, .145][i] * tk * t); }
    else { o.hikari = hs.map(x => x / hm * .62 * tsuyoi); o.kan = ue.map((x, i) => x * .78 + .2 * yoko[i]); }
    o.gl = hs.map(x => (x / hm * .85 + .15) * yaw(-1.4, .3, h) * mix(.9, 1.25, yaw(0, 12, h)));
    o.gen = mix(4.6, -4.6, yaw(-15, 3, h)) - tk * .9; o.machi = [.0095, .0068, .0062].map(x => x * yaw(-2, -9, h));
    // 月の円の、光の当たる向きと、北の向き
    const A = ts.az * D, B = ts.h * D, mg = [cos(A), 0, -sin(A)], mu = [-sin(B) * sin(A), cos(B), -sin(B) * cos(A)], kx = ten(ts.kita, mg), ky = ten(ts.kita, mu), kn = hypot(kx, ky) || 1;
    o.td = [ten(H.v, mg), ten(H.v, mu), -ten(H.v, ts.v)]; o.ta = [kx / kn, ky / kn, .075 * yaw(-9, -2, h) * (1 - yaw(1.5, 7, h))]; o.ti = [mix(.2, 1.02, yaw(2, -9, h)), .035 * yo * (1 - ts.michi), .25];
    return o;
  };

  // ── いま。?t=0732 と ?d=2026-12-24 で、時刻を決めて見られる ──
  const DOC = typeof document === 'undefined' ? null : document, Q = new URLSearchParams(DOC ? location.search : ''), qt = /^([01]\d|2[0-3])([0-5]\d)$/.exec(Q.get('t') || ''), qd = /^(\d{4})-(\d\d)-(\d\d)$/.exec(Q.get('d') || '');
  const ima = () => { const n = Date.now(), b = bubun(n); return qt || qd ? toki(qd ? +qd[1] : b.y, qd ? +qd[2] : b.m, qd ? +qd[3] : b.d, qt ? +qt[1] : b.h, qt ? +qt[2] : b.n) : n; };
  const fuda = (ms, genzai = 1) => { const b = bubun(ms); return `${b.y}年${b.m}月${b.d}日 ${b.h}時${b.n}分${genzai ? '現在' : ''}`; };

  // ── 絵の用意ができるまで・動かせない機械・ほかの頁のための、空の帯と雲 ──
  const TK = a => (pow(a + 6, .7) - pow(6, .7)) / 18.802, css = c => 'rgb(' + c.map(x => round(modosu(hasamu(x, 0, 1)) * 255)) + ')';
  // 字のうしろで、いつも読める明るさに
  const osameru = (c, kurai) => { const y = max(akaru(c), 1e-4), z = kurai ? (y < .11 ? y : .11 + .05 * (1 - exp(-(y - .11) / .05))) : y > .33 ? y : .262 + .068 * exp((y - .33) / .068); return c.map(x => x * z / y); };
  // chi＝地平の高さ（CSSの長さ）、shita＝この角度より上は字がのる
  const obi = (o, chi, shita = 9, daz = 50) => { const P = [78, 60, 45, 33, 24, 17, 12, 8, 5, 3, 1.5, .5, 0].map(a => { let c = iro(o.h, a, daz); if (a >= shita) c = osameru(c, o.kurai); return css(c) + ` calc(${chi}*${(1 - TK(a) / TK(78)).toFixed(3)})`; }), k = o.kan.map((x, i) => x + o.hikari[i] * .3); return `linear-gradient(180deg,${P},${css(k)} calc(${chi}*1.012 + 2px))`; };
  // 地平のすぐ上の光。字の下の端より、下だけに
  const akari = (o, daz, chi) => { const c = iro(o.h, .6, daz).map(x => round(modosu(hasamu(x, 0, 1)) * 255)); return 'linear-gradient(180deg,' + [[1, 0], [.74, .13], [.48, .45], [.22, .84], [.02, 1], [-.04, 0]].map(([p, a]) => `rgba(${c},${a}) calc(${chi} - var(--suki,54px)*${p})`) + ')'; };
  const irodoru = (ms = ima(), daz = 50) => { const R = DOC.documentElement, o = hikari(ms), ue = R.dataset.p === 'index', s = R.style, hoso = !ue || innerWidth < 821, chi = ue ? 'var(--chi,72%)' : '(100% - var(--umi,72px))'; o.ms = ms; R.toggleAttribute('data-yoru', o.kurai); if (ue) R.toggleAttribute('data-hito', !!hitokoto(ima())); s.setProperty('--sora', (hoso ? akari(o, daz, chi) + ',' : '') + obi(o, chi, hoso ? .3 : 9, daz)); s.setProperty('--kumo', css(o.naka)); return o; };

  // ── 空の1枚：星・月・日の光・雲の海。g の下には、CSSの空が敷いてある ──
  let RN; const ran = (x, y) => { // なめらかな乱れ
    if (!RN) { RN = new Float32Array(131072); for (let i = 0, s = 11; i < 65536; i++) { s = s * 16807 % 2147483647; const a = s / 2147483647 * 6.2832; RN[i * 2] = cos(a); RN[i * 2 + 1] = sin(a); } }
    const i = floor(x), j = floor(y), u = x - i, v = y - j, p = u * u * u * (u * (u * 6 - 15) + 10), q = v * v * v * (v * (v * 6 - 15) + 10), a = (j & 255) << 9, b = (j + 1 & 255) << 9, m = (i & 255) << 1, n = (i + 1 & 255) << 1;
    const A = RN[a | m] * u + RN[a | m | 1] * v, B = RN[a | n] * (u - 1) + RN[a | n | 1] * v, C = RN[b | m] * u + RN[b | m | 1] * (v - 1), E = RN[b | n] * (u - 1) + RN[b | n | 1] * (v - 1), s = A + (B - A) * p; return s + (C + (E - C) * p - s) * q; };
  // 雲の頭の高さ。大きなうねりの上に、丸いこぶ
  const moku = (x, z, kobu = 4) => { const w = ran(x * .23 + 9, z * .23), u = x + .5 * ran(x * .9 + 3, z * .9), v = z + .5 * ran(x * .9, z * .9 + 7); let h = .3 + .42 * w, a = .95 * (.55 + .7 * hasamu(w + .35, 0, 1)), X = u, Z = v; for (let i = 0; i < kobu; i++) { const n = abs(ran(X, Z)); h += a * (n - .5 * n * n) ; const t = X * 1.58 - Z * 1.2; Z = X * 1.2 + Z * 1.58 + 5.3; X = t; a *= .46; } return h; };
  const oku = (c, jou) => { const y = akaru(c); return y > jou ? c.map(x => x * jou / y) : c; };
  // w×hの点。上の端が地平。見る向き az
  const umi = (o, w, h, az, jou = 9) => {
    const P = new Uint8ClampedArray(w * h * 4), a = az * D, L = o.L, lx = L[0] * cos(a) - L[2] * sin(a), lz = L[0] * sin(a) + L[2] * cos(a), f = max(w * .5, h * 2.6), TA = .4, z0 = .42 * f / h, Z = [];
    for (let z = z0; z < 220; z *= 1 + max(.0135, .5 * z / f)) Z.push(z); const N = Z.length, mh = new Float32Array(N), ml = new Float32Array(N), tooi = iro(o.h, .7, 50).map((x, i) => x + [.045, .02, .01][i] * o.yoru), ue = oku(tooi, jou), zu = (asa(o.ms || ima()) / HI) % 97 * 2.3, k8 = x => modosu(hasamu(x, 0, 1)) * 255;
    for (let x = 0; x < w; x++) { let yb = h, he = 0, li = 0; const s = (x - w / 2) / f;
      for (let k = 0; k < N && yb > 0; k++) { const z = Z[k], dz = k ? z - Z[k - 1] : 1, t = moku(s * z + zu, z * .8 + 40, z > 16 ? 3 : 4), y = max(0, (1 - t * TA) * f / z), Y = ceil(y); const sx = x ? (t - mh[k]) * f / z * TA : 0, sz = k ? (t - he) / dz * TA : 0; mh[k] = t; he = t;
        const n = 1 / sqrt(1 + sx * sx + sz * sz), l0 = hasamu(((-sx * lx + max(L[1], .22) * 1.2 - sz * lz) * n + .55) / 1.5, 0, 1); li = mix(l0, k ? li : l0, .72); const l = ml[k] = mix(li, x ? ml[k] : li, .72);
        if (Y < yb) { const ao = yaw(.1, .95, t), ka = 1 - exp(-z / 26), c = oku([0, 1, 2].map(i => mix(o.kan[i] * (.62 + .5 * ao) + o.hikari[i] * 1.25 * l * (.35 + .75 * ao), tooi[i], ka)), jou), R = k8(c[0]), G = k8(c[1]), B = k8(c[2]); for (let r = Y; r < yb; r++) { const p = (r * w + x) * 4; P[p] = R; P[p + 1] = G; P[p + 2] = B; P[p + 3] = 255; } yb = Y; } }
      for (let r = 0; r < yb; r++) { const p = (r * w + x) * 4; for (let i = 0; i < 3; i++) P[p + i] = k8(ue[i]); P[p + 3] = 255; } }
    return P; };
  // cv＝描く板、yh＝地平の高さ、basho(方位, 高度)→[x, y]、az＝見る向き、jou＝雲の明るさの上限
  const egaku = (cv, o, w, h, yh, basho, az, { jou = 9, tsukiY, hira = 0 } = {}) => {
    const b = min(devicePixelRatio || 1, 1.5); cv.width = round(w * b); cv.height = round(h * b); const g = cv.getContext('2d'); g.scale(b, b);
    const maru = (x, y, r, I) => { const G = g.createRadialGradient(x, y, 0, x, y, r); for (const [t, c] of I) G.addColorStop(t, c); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); };
    g.save(); g.beginPath(); g.rect(0, 0, w, yh); g.clip();
    if (o.h < -4) for (const [e, u, n, tou] of hoshi(o.ms)) { const alt = asin(hasamu(u, -1, 1)) / D; if (alt < 1) continue; const [x, y] = basho(mod(atan2(e, n) / D, 360), alt); if (x < 0 || x > w) continue; const t = yaw(-4 - tou * 1.6, -9 - tou * 1.8, o.h) * yaw(0, 9, alt); if (t < .02) continue; g.globalAlpha = t * hasamu(1.05 - tou * .16, .4, 1); g.fillStyle = '#F4F7FF'; g.beginPath(); g.arc(x, y, hasamu(1.75 - tou * .36, .6, 2.3), 0, 7); g.fill(); }
    g.globalAlpha = 1; const T = o.ts, [tx, y0] = basho(T.az, T.alt), ty = tsukiY ? tsukiY(tx, y0) : y0;
    if (o.yoru > .05 && T.alt > 1 && T.michi > .02) { const r = max(8, h * .015), k = T.michi; g.globalAlpha = o.yoru; maru(tx, ty, r * 9, [[0, `rgba(190,208,240,${.26 * k})`], [.35, `rgba(150,176,224,${.07 * k})`], [1, 'rgba(150,176,224,0)']]); g.translate(tx, ty); g.rotate(-atan2(o.td[1], o.td[0])); g.fillStyle = '#F6F3EA'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, abs(1 - 2 * k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k < .5); g.fill(); g.setTransform(b, 0, 0, b, 0, 0); g.globalAlpha = 1; }
    // 夜は、空と雲の境に、明ける前の細い光を1本
    if (o.yoru > .02) for (const [t, c, k] of [[46, '206,122,78', .36], [7, '232,152,98', .9]]) { g.save(); g.globalAlpha = o.yoru; g.translate(w / 2, yh); g.scale(1, t / w); maru(0, 0, w, [[0, `rgba(${c},${k})`], [.5, `rgba(${c},${k * .4})`], [1, `rgba(${c},0)`]]); g.restore(); }
    if (o.h > -1.2) { const [x, y] = basho(o.hi.az, max(o.hi.alt, .3)), s = yaw(-1.2, 2.5, o.h), [r0, g0, b0] = o.kurai ? [255, 196, 138] : [255, 250, 236], r = max(150, w * .2); g.translate(x, y); g.scale(1, hira && o.kurai ? hasamu((hira - yh + y) / r, .035, 1) : 1); maru(0, 0, r, [[0, `rgba(${r0},${g0},${b0},${.96 * s})`], [.045, `rgba(${r0},${g0},${b0},${.7 * s})`], [.16, `rgba(${r0},${g0},${b0},${.3 * s})`], [.45, `rgba(${r0},${g0},${b0},${.08 * s})`], [1, `rgba(${r0},${g0},${b0},0)`]]); }
    g.restore(); const bw = round(min(w, 560)), bh = max(2, round((h - yh) * bw / w)); g.imageSmoothingQuality = 'high'; const c2 = DOC.createElement('canvas'); c2.width = bw; c2.height = bh; c2.getContext('2d').putImageData(new ImageData(umi(o, bw, bh, az, jou), bw, bh), 0, 0); g.drawImage(c2, 0, yh, w, h - yh + 1); };
  // ほかの頁の、頭の帯
  const obiE = (a, cv) => { const o = irodoru(), w = a.clientWidth, h = a.clientHeight, u = parseFloat(getComputedStyle(a).getPropertyValue('--umi')) || 72, yh = h - u, sp = w < 821, gaku = sp ? 62 : 96, tsu = o.yoru > .3 && o.ts.alt > 2 && o.ts.michi > .04, az = tsu ? o.ts.az - gaku * .33 : o.hi.az - gaku * (sp ? .3 : .33), ue = a.getBoundingClientRect().top, g = DOC.createRange();
    // 月の通り道は、その列の字のいちばん下から、雲のすぐ上まで
    const tsukiY = (x, y) => { const ji = [...a.children].filter(e => e !== cv).flatMap(e => { g.selectNodeContents(e); return [...g.getClientRects()]; }).filter(r => r.right > x - 70 && r.left < x + 70), s = yh - 26, t = min(s, max(0, ...ji.map(r => r.bottom - ue)) + 64); return t + (s - t) * y / yh; };
    egaku(cv, o, w, h, yh, (z, alt) => [w / 2 + (mod(z - az + 180, 360) - 180) * w / gaku, yh * (1 - TK(alt) / TK(78))], az, { jou: 9, hira: 54, tsukiY }); };
  if (DOC) { irodoru(); if (DOC.documentElement.dataset.p !== 'index') DOC.addEventListener('DOMContentLoaded', () => { const a = DOC.querySelector('.d-atama'); if (!a) return; const p = DOC.createElement('p'), cv = DOC.createElement('canvas'); p.className = 'd-ima'; cv.className = 'd-sora'; cv.setAttribute('aria-hidden', 'true'); a.prepend(cv); a.append(p); let m = '', w = 0; const f = () => { const s = fuda(ima()) + '　京都', x = a.clientWidth + '/' + a.clientHeight; if (s === m && x === w || DOC.hidden) return; m = s; w = x; p.textContent = s; obiE(a, cv); }; f(); setInterval(f, 15000); addEventListener('resize', f); addEventListener('load', f); DOC.addEventListener('visibilitychange', f); if (DOC.fonts) DOC.fonts.ready.then(f); }); }
  (typeof window === 'undefined' ? globalThis : window).SORA = { bubun, toki, asa, hi, tsuki, hoshi, deiri, yasumi, akiru, hitokoto, iro, awase, tooru, sen, modosu, KIRE, hikari, ima, tomaru: !!qt, fuda, obi, irodoru, egaku, umi };
})();
