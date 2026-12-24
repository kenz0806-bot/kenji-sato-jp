/* 最初の画面の動き。絵は js/umi.js、ここは船の動きと、触ったときの応え */
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = s => D.querySelector(s), KS = window.KS || {}, { hypot, atan2, cos, sin, abs, sign, min, max, PI, exp, sqrt, acos } = Math;
  const hero = $('.t-hero'), oku = $('.t-e'), copy = $('.t-copy'), nb = [...D.querySelectorAll('.t-copy .nb')];
  const JI = ['M558 74V-230H332V-676H558V-835H706V-676H940V-230H706V74ZM178 76 45 -8Q76 -52 106 -110Q135 -167 158 -227Q182 -287 194 -335Q219 -313 255 -290Q291 -267 318 -252Q303 -200 280 -140Q257 -80 230 -24Q204 33 178 76ZM211 -369Q194 -385 162 -407Q129 -429 94 -450Q58 -471 31 -482L104 -606Q134 -592 169 -574Q204 -555 236 -535Q269 -515 293 -496Q283 -484 266 -460Q250 -435 234 -410Q219 -384 211 -369ZM250 -599Q233 -615 200 -638Q168 -660 132 -682Q97 -703 70 -714L146 -834Q173 -823 210 -802Q246 -782 280 -760Q315 -739 334 -723Q323 -710 306 -686Q290 -663 274 -639Q258 -615 250 -599ZM706 -362H792V-545H706ZM479 -362H558V-545H479ZM1864 -108Q1828 -127 1782 -157Q1735 -187 1684 -224Q1632 -260 1581 -298Q1530 -337 1486 -374Q1441 -410 1409 -440Q1399 -450 1392 -450Q1386 -449 1377 -441Q1330 -395 1268 -346Q1206 -296 1141 -250L1024 -376Q1057 -391 1102 -417Q1147 -443 1195 -474Q1243 -506 1285 -538Q1327 -570 1353 -597Q1375 -620 1395 -618Q1415 -617 1440 -596Q1463 -577 1508 -542Q1554 -507 1613 -465Q1672 -423 1736 -381Q1800 -339 1859 -304Q1918 -270 1964 -251Q1946 -236 1926 -210Q1905 -185 1888 -158Q1872 -130 1864 -108ZM2219 63Q2198 29 2168 -8Q2137 -44 2102 -78Q2068 -111 2035 -133L2128 -217Q2151 -202 2178 -179Q2206 -156 2234 -130Q2263 -103 2287 -78Q2311 -53 2326 -34Z', 'M77 38V-329H230V-106H422V-373H109V-755H267V-514H422V-829H577V-514H730V-755H889V-373H577V-106H770V-329H923V38ZM1408 67Q1404 47 1394 20Q1383 -8 1368 -36Q1354 -63 1338 -81Q1497 -74 1582 -113Q1668 -152 1668 -225Q1668 -262 1637 -285Q1606 -308 1553 -308Q1509 -308 1460 -296Q1410 -284 1366 -254Q1322 -225 1293 -174L1161 -231Q1181 -267 1195 -320Q1209 -372 1218 -429Q1228 -486 1231 -537Q1234 -588 1231 -621L1386 -602Q1387 -554 1379 -495Q1371 -436 1355 -377Q1406 -408 1460 -424Q1513 -441 1559 -441Q1641 -441 1702 -412Q1764 -384 1798 -334Q1832 -285 1832 -222Q1832 -144 1787 -80Q1742 -16 1648 24Q1554 63 1408 67ZM1573 -576Q1538 -603 1488 -631Q1437 -659 1384 -680Q1332 -701 1292 -708L1366 -835Q1393 -828 1431 -814Q1469 -799 1510 -780Q1551 -762 1587 -743Q1623 -724 1647 -708ZM2230 64V-205Q2197 -168 2172 -137Q2146 -106 2132 -86L2025 -180Q2067 -212 2120 -264Q2172 -317 2230 -375V-496Q2189 -486 2150 -478Q2111 -469 2087 -464L2057 -599Q2086 -601 2134 -609Q2181 -617 2230 -627V-820H2367V-663L2438 -610L2399 -535Q2460 -587 2518 -620Q2576 -654 2625 -654Q2702 -654 2732 -608Q2763 -561 2755 -465Q2753 -444 2749 -402Q2745 -361 2740 -312Q2736 -264 2732 -221Q2727 -178 2725 -155Q2724 -124 2753 -124Q2791 -124 2824 -153Q2858 -182 2883 -224Q2889 -206 2902 -180Q2916 -155 2932 -132Q2948 -108 2960 -96Q2937 -60 2900 -32Q2863 -4 2822 12Q2780 28 2740 28Q2563 28 2578 -149Q2580 -170 2583 -204Q2586 -238 2590 -278Q2594 -317 2598 -356Q2602 -394 2604 -424Q2607 -454 2608 -468Q2610 -493 2604 -504Q2598 -514 2581 -514Q2564 -514 2530 -492Q2497 -469 2455 -432Q2413 -394 2367 -349V64ZM3497 46Q3411 46 3355 23Q3299 0 3272 -39Q3245 -78 3245 -126Q3245 -173 3268 -206Q3290 -240 3328 -258Q3365 -276 3409 -276Q3465 -276 3504 -254Q3544 -233 3569 -197Q3594 -161 3605 -118Q3661 -157 3661 -236Q3661 -274 3642 -306Q3623 -337 3588 -356Q3553 -375 3506 -375Q3439 -375 3394 -360Q3349 -346 3314 -315Q3295 -299 3266 -274Q3237 -250 3211 -229L3109 -337Q3151 -361 3200 -398Q3248 -434 3298 -479Q3348 -524 3394 -572Q3440 -621 3478 -669Q3433 -660 3386 -652Q3340 -643 3299 -638Q3258 -633 3230 -631L3203 -771Q3229 -769 3270 -771Q3311 -773 3358 -778Q3406 -782 3452 -788Q3498 -795 3534 -802Q3570 -810 3588 -818L3701 -744Q3667 -680 3611 -611Q3555 -542 3490 -477Q3501 -481 3514 -482Q3528 -484 3542 -484Q3627 -484 3688 -453Q3750 -422 3784 -366Q3817 -310 3817 -236Q3817 -158 3778 -94Q3739 -30 3668 8Q3596 46 3497 46ZM3464 -89H3476Q3469 -119 3453 -138Q3437 -157 3409 -157Q3399 -157 3390 -152Q3381 -146 3381 -132Q3381 -116 3400 -104Q3418 -93 3464 -89ZM4167 65Q4126 65 4091 44Q4056 24 4036 -11Q4015 -46 4015 -89Q4015 -131 4036 -166Q4056 -200 4090 -220Q4125 -241 4167 -241Q4210 -241 4244 -220Q4279 -200 4300 -166Q4320 -131 4320 -89Q4320 -46 4300 -11Q4279 24 4244 44Q4209 65 4167 65ZM4167 0Q4204 0 4230 -26Q4255 -53 4255 -88Q4255 -124 4230 -150Q4205 -177 4167 -177Q4130 -177 4104 -151Q4079 -125 4079 -88Q4079 -52 4104 -26Q4130 0 4167 0Z'].map(d => new Path2D(d));
  const seigen = (x, a, b) => min(b, max(a, x)), maku = a => atan2(sin(a), cos(a)), nameraka = (a, b, x) => { x = seigen((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const cv = D.createElement('canvas'); cv.className = 't-umi'; oku.append(cv);
  const U = window.Umi && window.Umi(cv); if (!U) { R.dataset.umi = 'nai'; window.__ready = true; return; }

  // 縮尺：大きな船を 200 メートルとする。船の速さから、海の時計の進みと、跡の波の形が決まる
  const FUNE_M = 200, KAIRI = 1852, HAYASA = 20 * KAIRI / 3600;
  const KIKI = 3.1, T0 = .4, T1 = 2.6;   // 横切り始め・横切り終わり
  let W = 0, H = 0, L = 0, V0 = 0, dai = null, asase = [], michi = null, wa = null, kuru = null, bai = 1;
  const O = {}, K = {}, S = { t: 0, umi: 0, dai: 0, daiE: 1, fune: [O, K], g: 1, hikari: 1 };
  const te = { x: 0, y: 0, itsu: -99, osu: 0, kagi: 0, kagiItsu: -99, toki: 0 };

  // なめらかな道：点の並びを通る曲線（端をつなぐなら wa）
  const sen = (p, tojiru) => { const n = p.length, q = i => tojiru ? p[(i % n + n) % n] : p[seigen(i, 0, n - 1)], o = [], m = tojiru ? n : n - 1; for (let i = 0; i < m; i++) for (let j = 0; j < 24; j++) { const t = j / 24, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } if (!tojiru) o.push(p[n - 1].slice()); let s = 0; o.forEach((z, i) => { if (i) s += hypot(z[0] - o[i - 1][0], z[1] - o[i - 1][1]); z[2] = s; }); return { o, L: s }; };
  // 直線（長さ）と円弧（[半径, 角度]。正が右回り）をつないだ道。{ o, L, kaeri }：いちばん後ろまで来たら kaeri の所へ戻る
  const tsunagu = (x, y, h, hajime, kurikaesu) => { const o = [[x, y, 0]]; let s = 0, k = 0; const f = c => { const [R, a] = c.length ? c : [0, 0], l = R ? R * abs(a) : c; if (!(l > .5)) return; const n = Math.ceil(l / 5), d = l / n; for (let i = 0; i < n; i++) { const e = R ? sign(a) * d / R : 0; h += e / 2; x += cos(h) * d; y += sin(h) * d; h += e / 2; s += d; o.push([x, y, s]); } }; hajime.forEach(f); k = s; kurikaesu.forEach(f); return { o, L: s, kaeri: k }; };
  const mawatta = (m, q) => q <= m.L ? max(q, 0) : m.kaeri + (q - m.kaeri) % (m.L - m.kaeri);
  const tokoro = (m, s) => { const o = m.o; let a = 0, b = o.length - 1; s = seigen(s, 0, m.L); while (b - a > 1) { const c = a + b >> 1; o[c][2] <= s ? a = c : b = c; } const d = o[b][2] - o[a][2] || 1, t = (s - o[a][2]) / d; return [o[a][0] + (o[b][0] - o[a][0]) * t, o[a][1] + (o[b][1] - o[a][1]) * t, atan2(o[b][1] - o[a][1], o[b][0] - o[a][0])]; };

  // 文のある所（船は、ここへは入らない）
  let bun = [], yoke = [], ana = null, x1v = 0;
  function hakaru() {
    const h = hero.getBoundingClientRect(); W = h.width; H = h.height; const sp = W < 700;
    const waku = (e, m) => { const q = D.createRange(); q.selectNodeContents($(e)); const r = q.getBoundingClientRect(); return [r.left - h.left - m, r.top - h.top - m, r.right - h.left + m, r.bottom - h.top + m]; };
    const fs = parseFloat(getComputedStyle(copy).fontSize), r = nb.map(e => e.getBoundingClientRect());
    const g = r.map(z => ({ x: z.left - h.left, y: z.top - h.top + z.height / 2 + fs * .436 }));
    const x0 = min(...r.map(z => z.left)) - h.left, x1 = max(...r.map(z => z.right)) - h.left, y0 = min(...g.map(z => z.y)) - fs * .84, y1 = max(...g.map(z => z.y)) + fs * .08;
    dai = { x0, x1, y0, y1, fs, g }; S.sz = seigen(fs / 152, .45, 1.25); x1v = x1 - fs * .66; ana = [x0 - 14, y0 - 4, x1v + 8, y1 + 8];
    const nani = waku('.t-nani', 10), soba = waku('.t-soba', 10); { const k = waku('.t-kaki', 6), m = waku('.t-mei', 6); k[0] = min(k[0], m[0]); k[1] = min(k[1], m[1]); k[2] = max(k[2], m[2]); k[3] = min(k[3] - 6, y0 - 16); bun = [[-1e4, -1e4, 1e5, sp ? 60 : 70], k, nani, soba]; }
    // 船の大きさは、題と本文のあいだで、ひと回りできるだけ
    const obi = min(nani[1], soba[1]) - y1, Lb = min(W * .145, min(H, innerHeight) * .24), Lo = (obi - fs * .06 - 16) / 1.31, Lr = (W - x1v - 22) / 2.3, migi = !sp && Lo < Lb * .88 && Lr > 90; L = seigen(sp ? Lb : min(Lb, migi ? Lr : max(Lo, 118)), 90, 240); V0 = L * .42;
    Object.assign(O, { L, B: L * .15 }); Object.assign(K, { L: L * .175, B: L * .05 });
    const m = V0 * (FUNE_M / L) / HAYASA; S.g = 9.80665 * (L / FUNE_M) * m * m;
    const ym = (y0 + y1) / 2, w = x1v - x0, Bh = O.B * .5;
    // 触らないとき：右へ出て大きく回り、本文の上を左へ、題の下を右へ。曲がりきれない高さのときは、両はしでふくらんで回る（せまい画面では、沈んで見える本文の下も通る）
    const Bs = Bh + 3, yT = min(y1 + fs * .06 + Bh + (sp ? 9 : 12), sp ? 1e4 : min(nani[1], soba[1]) - Bs - 40), yB0 = min(nani[1], soba[1]) - Bs, R = max((yB0 - yT) / 2, L * .58), yB = sp ? yT + 2 * R : yB0, nobi = 2 * R - (yB - yT), fi = nobi > 1 ? acos(1 - nobi / 2 / R) : 0, yoko = 2 * R * sin(fi), S1 = [[R, -fi], [R, fi]], S2 = [[R, fi], [R, -fi]];
    let xr = sp ? W - Bh - 32 : max(min(W - L * .52, x1v + R + L * .3), fi ? x1v + Bh + 16 + yoko + R : x1v + Bh + 30), xl = fi ? ana[0] - Bh - yoko : R + Bs + 4, ye = sp ? y0 + fs * .42 : max(y0 - Bh - 14, 72 + Bh + 10), R2 = min(L * .74, yB - R - ye), sx = xr - R2 * 1.14 - L * .14;
    const y72 = 72 + Bh + L * .17, Rm = max(L * .56, min((W - x1v - 22 - L * .54) / 2, L * .85, (yB0 - y72) / 2)); if (migi) { R2 = Rm; xr = W - L * .31 - 10; ye = max(min(ye, yB0 - 2 * Rm), y72); sx = xr - R2 * 1.14 - L * .14; }
    michi = sen(sp || y1 - y0 > fs * 1.5 ? [[-L * 1.2, y1 + fs * 1.1], [x0 + w * .12, y1 - fs * .2], [x0 + w * .46, ym + fs * .1], [sx - L * .5, ye + L * .1], [sx, ye]] : [[-L * 1.1, ym + fs * 1.9], [x0 + w * .13, ym + fs * .62], [x0 + w * .46, ym + fs * .14], [x0 + (sx - x0) * .74, ym - fs * .20], [sx - L * .52, ye + L * .055], [sx, ye]]);
    { const h = tokoro(michi, michi.L)[2], cx = sx + cos(h) * L * .14 - sin(h) * R2, cy = ye + sin(h) * L * .14 + cos(h) * R2; const nagasa = yB0 - R2 - cy; wa = migi ? tsunagu(sx, ye, h, [L * .14, [R2, PI / 2 - h], nagasa], [[R2, PI], nagasa, [R2, PI], nagasa]) : tsunagu(sx, ye, h, [L * .14, [R2, PI / 2 - h], yB - R - cy], [[R, PI / 2], cx + R2 - R - xl, [R, PI], ...S2, max(cx + R2 - R - yoko - xl - yoko, 0), ...S1, [R, PI / 2]]); }
    const yc = (yT + yB) / 2; yoke = sp ? bun.slice(0, 1) : bun;
    asase = sp ? (yB0 - yT > L * 1.9 ? [{ x: W * .5, y: yc, r: L * .30, s: .95 }] : []) : [{ x: W * (migi ? .52 : .575), y: yc, r: L * .33, s: 1 }, { x: W * .235, y: yc + L * .02, r: L * .2, s: .85 }, { x: W * 1.01, y: yB + L * .2, r: L * .36, s: .95 }];
    { const b = Bh + K.B * .5 + L * .078, a = -cos(1.40) * L * .6; kuru = sen([[W - michi.o[michi.o.length - 1][0] + L * .5, -L * .20], [L * .55, -L * .225], [-L * .30, -L * .215], [-L * .62, -L * .165], [-L * .765, -L * .01], [-L * .66, L * .115], [-L * .42, b * 1.06], [a, b]]); }
    shirase();
  }
  const shirase = () => { U.asase(asase.map(a => [a.x, a.y, a.r * 1.75, a.s])); U.bun(bun); };
  // 横切る船の、ある時刻の道のり。はじめは速く、終わりはふだんの速さ
  const susumi = t => { const T = T1 - T0, u = seigen((t - T0) / T, 0, 1), b = V0 * T, a = michi.L * 2.15 - b * .55, l = michi.L; const s = (u * u * u - 2 * u * u + u) * a + (-2 * u * u * u + 3 * u * u) * l + (u * u * u - u * u) * b, v = ((3 * u * u - 4 * u + 1) * a + (-6 * u * u + 6 * u) * l + (3 * u * u - 2 * u) * b) / T; return [s, v]; };
  // 題の、ある所に、船の波が届く時刻
  function todoku() { const p = []; for (let t = T0; t < T1 + 1.6; t += .02) { const [s, v] = susumi(min(t, T1)); const z = tokoro(michi, s); if (t > T1) { const d = (t - T1) * V0; z[0] += cos(z[2]) * d; z[1] += sin(z[2]) * d; } p.push([z[0], z[1], cos(z[2]), sin(z[2]), t]); }
    return (x, y) => { let q = 9, k = 1e9, tk = 9; for (let i = 0; i < p.length; i += 2) { const z = p[i], dx = x - z[0], dy = y - z[1], a = -(dx * z[2] + dy * z[3]) + L * .42, b = abs(-dx * z[3] + dy * z[2]), d = hypot(dx, dy); if (d < k) { k = d; tk = z[4]; } if (q > 8 && a > 0 && b < a * .3536 + O.B * .5) q = z[4]; } return min(q, tk + k / (H * .62), T1 - .42 + .22 * x / W); }; }

  const bairitsu = () => min(devicePixelRatio || 1, 1.5) * bai;
  function okisa() { hakaru(); U.okisa(W, H, bairitsu());
    const m = max(24, 46 * S.sz), f = dai; U.dai([f.x0 - m, f.y0 - m, f.x1 - f.x0 + m * 2, f.y1 - f.y0 + m * 2], q => { q.fillStyle = '#000'; f.g.forEach((z, i) => { q.save(); q.translate(z.x, z.y); q.scale(f.fs / 1000, f.fs / 1000); q.fill(JI[i]); q.restore(); }); }, todoku()); }

  function hajime() { Object.assign(S, { t: 0, umi: 0, dai: 0 }); Object.assign(O, { x: -9999, y: 0, psi: 0, chi: 0, r: 0, del: 0, v: 0, haya: 1, awa: 0, al: 1, bx: undefined, by: undefined }); Object.assign(K, { x: -9999, y: 0, psi: 0, chi: 0, vx: 0, vy: 0, v: 0, haya: 1, awa: 0, al: 1, fi: 1.40, kita: 0, gawa: 1, saki: 0, made: -9, bx: undefined, by: undefined }); wa.s = 0; U.kesu(); }

  // 重い船の舵。向かいたい方位 mu と、押す力 c
  function kaji(f, mu, c, dt, del) {
    const LV = f.L / max(f.v, 4), e = maku(mu - f.psi), d = del ?? seigen(1.6 * e - .82 * f.r * LV, -.61, .61);
    f.del += seigen(d - f.del, -1.5 * dt, 1.5 * dt); f.r += (KIKI * f.del / LV - f.r) / (.46 * LV) * dt; f.psi = maku(f.psi + f.r * dt);
    f.chi = maku(f.psi - .30 * f.r * LV); const vt = V0 * (1 + .55 * c) * (1 - .2 * min(1, (f.r * LV) ** 2)) * f.osoku; f.v += (vt - f.v) * (1 - exp(-dt / 1.1));
    f.x += cos(f.chi) * f.v * dt; f.y += sin(f.chi) * f.v * dt; f.awa += ((.72 + .4 * c + .25 * min(1, abs(f.r * LV))) - f.awa) * (1 - exp(-dt / .35));
  }
  // 数秒先まで読む。方位 mu へ向かう（または舵 d のままの）ときの道と、外れぐあい（w ふち、a 浅い所）
  function yomi(mu, d) {
    let x = O.x, y = O.y, p = O.psi, q = O.r, e = O.del, w = 0, a = 0; const v = max(O.v, V0 * .5), LV = L / v, m = [], h = .15;
    for (let i = 0; i < 38; i++) { const o = d ?? seigen(1.6 * maku(mu - p) - .82 * q * LV, -.61, .61); e += seigen(o - e, -1.5 * h, 1.5 * h); q += (KIKI * e / LV - q) / (.46 * LV) * h; p += q * h; const c = p - .30 * q * LV; x += cos(c) * v * h; y += sin(c) * v * h; m.push([x, y]);
      const cp = cos(p) * L * .5, sp = sin(p) * L * .5; { const s = max(L * .06 - x, x - W + L * .06, 0) / L; w += s * s * 4; const yb = max(y + abs(sp) - H + 12, 0) / L; w += yb * yb * 4; }
      for (let n = 0; n < (jidou ? yoke.length + 1 : yoke.length); n++) { const z = yoke[n] || ana; for (let j = -1; j < 2; j++) { const X = x + cp * j, Y = y + sp * j, u = min(X - z[0], z[2] - X, Y - z[1], z[3] - Y) + O.B * .5; if (u > 0) { const q = min(u, L * .6) / L; w += .05 * q + q * q; } } }
      for (const z of asase) { const r = z.r + L * .19, k = hypot(z.x - x, z.y - y) / r; if (k < 1) a += (1 - k) * (i < 24 ? 1 : .4); } }
    return { m, w, a };
  }
  // 向かう方位を決める。そのままで外れるときだけ、いちばんましな方位を選ぶ
  let mae = null, jidou = false, mawaru = 0;
  function kimeru(mu, del) {
    const o = yomi(mu, del); if (o.w < .004 && o.a < .05) { mae = null; return { mu, del, m: o.m, a: 0 }; }
    let b = null, t = 1e9, u = 0; for (let j = -9; j < 10; j++) { const z = maku(mu + j * PI / 9.5), k = yomi(z), n = k.w * 26 + k.a * 5 + abs(maku(z - mu)) * .5 + (mae === null ? 0 : abs(maku(z - mae)) * .35); if (n < t) { t = n; b = k; u = z; } }
    mae = u; return { mu: u, m: b.m, a: o.a };
  }
  const KAZE = [-.24, .97];
  function chiisana(dt, saki, m) {
    if (K.kita < 1) { // 沖のほうから来て、船尾をまわり、横につく
      const u = K.kita = min(1, K.kita + dt / 2.7), q = u < .82 ? u * 1.07 : 1 - (1 - u) * (1 - u) * 3.8 * .9953, z = tokoro(kuru, kuru.L * seigen(q, 0, 1)), c = cos(O.psi), s = sin(O.psi), n = nameraka(.35, 1, u), x = O.x + z[0] * (1 - n) + (z[0] * c - z[1] * s) * n, y = O.y + z[1] * (1 - n) + (z[0] * s + z[1] * c) * n;
      if (K.x > -9000) { K.vx = (x - K.x) / dt; K.vy = (y - K.y) / dt; K.v = min(hypot(K.vx, K.vy), V0 * 4); const mk = atan2(K.vy, K.vx); K.psi = K.chi = K.v > V0 * .2 ? K.psi + maku(mk - K.psi) * (1 - exp(-dt / .07)) : K.psi; } else { K.psi = K.chi = PI; } K.x = x; K.y = y; K.awa = seigen(K.v / V0 * .5, 0, 1.15); K.fi = 1.40; return; }
    const c = cos(O.psi), s = sin(O.psi), kz = -s * KAZE[0] + c * KAZE[1]; if (K.gawa * kz < -.5) K.gawa = -K.gawa;
    K.saki += ((saki ? 1 : 0) - K.saki) * (1 - exp(-dt / .55)); const mokuhyou = K.gawa * 1.40; let f = mokuhyou; if (K.saki > .5) f = (K.fi >= 0 ? 1 : -1) * 2.9;
    { const dx = K.x - O.x, dy = K.y - O.y, fa = atan2((-dx * s + dy * c) / (O.B * .5 + K.B * .5 + L * .078), -(dx * c + dy * s) / (L * .76)), z = seigen(f - K.fi, -2.6 * dt, 2.6 * dt), n = K.fi + z; if (abs(n - fa) < .75 || abs(n - fa) < abs(K.fi - fa)) K.fi = n; }
    const a = L * (.76 + .42 * K.saki), b = O.B * .5 + K.B * .5 + L * .078, sn = sin(K.fi), ax = -cos(K.fi) * a, ay = sign(sn) * Math.pow(abs(sn), .55) * b, sk = m ? m[min(m.length - 1, 15)] : null, h = O.psi + (sk ? seigen(maku(atan2(sk[1] - O.y, sk[0] - O.x) - O.psi), -1.1, 1.1) * K.saki : 0), ch = cos(h), sh = sin(h);
    let gx = O.x + ch * ax - sh * ay, gy = O.y + sh * ax + ch * ay; for (const z of yoke) { const m = 14, u = [gx - z[0] + m, z[2] + m - gx, gy - z[1] + m, z[3] + m - gy], d = min(...u); if (d > 0) { const i = u.indexOf(d); if (i < 2) gx += i ? d : -d; else gy += i > 2 ? d : -d; } } const ox = cos(O.chi) * O.v, oy = sin(O.chi) * O.v;
    const w = 2.9; let axx = w * w * (gx - K.x) + 2 * .86 * w * (ox - K.vx), ayy = w * w * (gy - K.y) + 2 * .86 * w * (oy - K.vy); const am = hypot(axx, ayy), lim = L * 6; if (am > lim) { axx *= lim / am; ayy *= lim / am; }
    K.vx += axx * dt; K.vy += ayy * dt; { const u = K.vx * cos(O.chi) + K.vy * sin(O.chi), z = min(O.v * .3, V0 * .3); if (u < z) { K.vx += cos(O.chi) * (z - u); K.vy += sin(O.chi) * (z - u); } } const v = hypot(K.vx, K.vy), vm = V0 * 3.4; if (v > vm) { K.vx *= vm / v; K.vy *= vm / v; } K.x += K.vx * dt; K.y += K.vy * dt; K.v = min(v, vm);
    // 大きな船には、ぶつからない
    const dx = K.x - O.x, dy = K.y - O.y, lx = dx * c + dy * s, ly = -dx * s + dy * c, nx = L * .5 + K.L * .5 - abs(lx), wy = (O.B * .5 + K.B * .62) * sqrt(seigen((1 - abs(lx) / (L * .5 + K.L * .5)) * 4, 0, 1)), ny = wy - abs(ly);
    if (nx > 0 && ny > 0) { if (nx < ny * 1.6) { const z = sign(lx) * nx; K.x += c * z; K.y += s * z; } else { const z = (ly >= 0 ? 1 : -1) * ny; K.x += -s * z; K.y += c * z; } }
    const mk = K.v > V0 * .25 ? atan2(K.vy, K.vx) : O.psi; K.psi = maku(K.psi + maku(mk - K.psi) * (1 - exp(-dt / .16))); K.chi = K.psi; K.awa = seigen(K.v / V0 * .62, 0, 1.1);
  }

  function ippo(dt) {
    S.t += dt; S.dai = S.t;
    if (S.t < T0) { S.umi += dt; return; }
    if (S.t < T1) { const [s, v] = susumi(S.t), z = tokoro(michi, s); O.x = z[0]; O.y = z[1]; O.r = maku(tokoro(michi, s + L * .15)[2] - tokoro(michi, s - L * .15)[2]) / (L * .3) * v; O.psi = O.chi = z[2]; O.v = v; O.haya = max(1, v / V0); O.awa = .95; S.umi += dt * O.haya; return; }
    O.haya = 1; S.umi += dt; O.osoku = te.itsu > 0 || te.kagiItsu > 0 ? 1 : .34 + .54 * nameraka(T1 + 2.2, T1 + 4.8, S.t);
    const sawaru = S.t - te.itsu < 3.2 || te.osu, kagi = te.kagi || S.t - te.kagiItsu < 2.2; let mu, c = 0, del, michibiki = 0; jidou = !sawaru && !kagi && S.t > T1;
    if (kagi) { mu = O.psi + te.kagi * 1.1; del = te.kagi * .61; c = .15; }
    else if (sawaru) { const gx = seigen(te.x, L * .2, W - L * .2), gy = seigen(te.y, 72 + L * .2, H - L * .2), d = hypot(gx - O.x, gy - O.y); mu = d < L * .75 ? O.psi + O.r * .3 : atan2(gy - O.y, gx - O.x); c = te.osu ? 1 : seigen((d - L * 1.2) / (L * 3), 0, .55); }
    else { let s = wa.s, b = 1e9; if (!mawaru) { mawaru = 1; if (S.t > T1 + .3) for (let i = 0; i < wa.L; i += 12) { const z = tokoro(wa, i), d = hypot(z[0] - O.x, z[1] - O.y) + L * .8 * abs(maku(z[2] - O.chi)); if (d < b) { b = d; s = i; } } wa.s = s; b = 1e9; } for (let i = 0; i < 40; i++) { const q = mawatta(wa, wa.s + i * 9), z = tokoro(wa, q), d = hypot(z[0] - O.x, z[1] - O.y); if (d < b) { b = d; s = q; } } wa.s = s; const T = q => tokoro(wa, mawatta(wa, q)), z = T(s), y = -(O.x - z[0]) * sin(z[2]) + (O.y - z[1]) * cos(z[2]);
      if (abs(y) < L * .5 && abs(maku(z[2] - O.chi)) < 1.2) { const n = s + L * .40 + O.v * .3, k = maku(T(n + L * .16)[2] - T(n - L * .16)[2]) / (L * .32), LV = L / max(O.v, 4), h = T(s)[2] - seigen(y / L * .8, -.6, .6); del = seigen(k * L / KIKI * .7 + .9 * maku(h - O.chi) - .4 * (O.r - k * O.v) * LV, -.61, .61); mu = h; michibiki = 1; }
      else { const z = T(s + L * .95); mu = atan2(z[1] - O.y, z[0] - O.x); } }
    if (sawaru || kagi) mawaru = 0; te.ugokasu = !!(sawaru || kagi);
    if (michibiki) { const m = []; for (let i = 1; i < 39; i++) m.push(tokoro(wa, mawatta(wa, wa.s + O.v * .15 * i))); let a = 0; for (const z of asase) for (const q of m) a = max(a, 1 - hypot(q[0] - z.x, q[1] - z.y) / (z.r + L * .24)); if (a > 0) K.made = S.t + 1.4; kaji(O, mu, c, dt, del); chiisana(dt, S.t < K.made, m); return; }
    const k = kimeru(mu, del); if (k.a > .3) K.made = S.t + 1.4; kaji(O, k.mu, c, dt, k.del); chiisana(dt, S.t < K.made, k.m);
  }
  let amari = 0;
  function susumeru(dt) { S.kake = nameraka(T1 + 3.4, T1 + 5.4, S.t); amari += min(dt, .3); while (amari > 1 / 120) { const d = min(amari, 1 / 60); ippo(d); amari -= d; if (O.x > -9000) U.nokosu(0, O, S.umi); if (K.x > -9000) U.nokosu(1, K, S.umi); if (S.t > T1) shirusu(d); } }

  // いちばん下の海。大きな船は1そうで沖へ、小さな船は引き返す
  const sou = $('.t-soudan'), oku2 = D.createElement('div'); if (sou) { oku2.className = 't-e'; oku2.setAttribute('aria-hidden', 'true'); sou.prepend(oku2); }
  const O2 = {}, K2 = {}, S2 = { t: 0, umi: 300, dai: 0, daiE: 0, fune: [O2, K2], g: 1, hikari: 1, sz: .62, kie: .19 }; let ba = 0, W2 = 0, H2 = 0, V2 = 0, mo2 = null, mk2 = null, bun2 = [], deta = 0;
  function hajime2() {
    const h = sou.getBoundingClientRect(), d = window.Kouro ? window.Kouro.deguchi() : { x: h.width * .74, muki: PI / 2, L: 96, ko: [h.width * .74 - 96, -40], tsuita: true }, l = d.L, hiro = h.width > 820; W2 = h.width; H2 = h.height; V2 = l * .80;
    { const m = V2 * (FUNE_M / l) / HAYASA; S2.g = 9.80665 * (l / FUNE_M) * m * m; }
    const f = { x: -9999, y: 0, psi: PI / 2, chi: PI / 2, r: 0, del: 0, v: V2, haya: 1, awa: 1.25, al: 1, bx: undefined, by: undefined }; Object.assign(O2, f, { L: l, B: l * .15 }); Object.assign(K2, f, { L: l * .175, B: l * .05, awa: 1.1 }); S2.t = 0; deta = d.tsuita ? 1e-6 : 0;
    const R2 = hiro ? min(W2 - d.x - l * .2, H2 * .4) : 88; mo2 = tsunagu(d.x - cos(d.muki) * l * .62, -sin(d.muki) * l * .62, d.muki, [l * (hiro ? 1.1 : .8), [R2, -(d.muki + .12)], W2], []);
    mk2 = tsunagu(d.ko[0], min(d.ko[1], -l * .2), PI / 2, [l * (hiro ? 1.5 : .8) - min(d.ko[1], -l * .2), [l * .52, PI], l * 3.4], []);
    const waku = a => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of a) { const q = D.createRange(); q.selectNodeContents(e); for (const r of e.tagName === 'FORM' ? [e.getBoundingClientRect()] : [q.getBoundingClientRect()]) { x0 = min(x0, r.left); y0 = min(y0, r.top); x1 = max(x1, r.right); y1 = max(y1, r.bottom); } } return [x0 - h.left - 12, y0 - h.top - 10, x1 - h.left + 12, y1 - h.top + 10]; };
    const z = [...sou.children].filter(e => e !== oku2), y = sou.querySelector('.t-yoin'); bun2 = [waku(z.filter(e => e !== y))]; if (y) bun2.push(waku([y]));
  }
  function ippo2(dt) {
    S2.t += dt; S2.umi += dt; if (!deta) return; deta += dt; const f = (F, m, s, v) => { const z = tokoro(m, s); if (z[0] > W2 + F.L * 2.4 || s >= m.L) { F.x = -9999; F.bx = F.by = undefined; return; } F.r = F.x > -9000 ? maku(z[2] - F.psi) / dt : 0; F.x = z[0]; F.y = z[1]; F.psi = F.chi = z[2]; F.v = v; };
    f(O2, mo2, V2 * deta, V2); f(K2, mk2, V2 * .96 * deta, V2 * .96);
  }
  let amari2 = 0;
  function susumeru2(dt) { amari2 += min(dt, .3); while (amari2 > 1 / 120) { const d = min(amari2, 1 / 60); ippo2(d); amari2 -= d; if (O2.x > -9000) U.nokosu(0, O2, S2.umi); if (K2.x > -9000) U.nokosu(1, K2, S2.umi); } }
  if (window.Kouro) window.Kouro.yobu(on => { if (on && ba && !deta) { deta = 1e-6; if (osoi) { S2.t = 0; tomaru(); } } });

  // 航海の記録。はじめて舵に触れた時から、実際に動いた分だけを数える（長さはメートル）
  const ki = { on: 0, te: 0, zen: 0, michi: 0, kaji: 0, muki: 0, asa: 0, chikai: 0, hanare: 0, x: 0, y: 0, ten: [] };
  function shirusu(dt) {
    if (!ki.on) { if (!te.ugokasu) return; ki.on = 1; }
    const m = FUNE_M / L; ki.zen += dt; ki.michi += O.v * dt * m; ki.x += cos(O.chi) * O.v * dt * m; ki.y += sin(O.chi) * O.v * dt * m; ki.tx = ki.x - cos(O.psi) * FUNE_M * .45; ki.ty = ki.y - sin(O.psi) * FUNE_M * .45; { const z = ki.ten[ki.ten.length - 1]; if (!z || hypot(ki.tx - z[0], ki.ty - z[1]) > 7) ki.ten.push([ki.tx, ki.ty]); }
    if (te.ugokasu) { ki.te += dt; if (abs(O.del) < .07) ki.muki = 0; else if (abs(O.del) > .2 && sign(O.del) !== ki.muki) { ki.muki = sign(O.del); ki.kaji++; } }
    const a = S.t < K.made ? 1 : 0; if (a && !ki.chikai) ki.asa++; ki.chikai = a;
    const c = cos(O.psi), s = sin(O.psi), dx = K.x - O.x, dy = K.y - O.y; if (K.kita >= 1 && hypot(max(abs(dx * c + dy * s) - L * .5, 0), max(abs(-dx * s + dy * c) - O.B * .5, 0)) > L * .9) ki.hanare += dt;
    if (ki.te >= 20) kiroku();
  }
  let hako = null, dds = null, kakiItsu = -9;
  function kiroku() {
    if (!hako) {
      hako = D.createElement('div'); hako.className = 't-kiroku'; hako.innerHTML = '<p>航海の記録</p><dl>' + ['航程', '舵を切った', '浅い所に寄った', '小さな船が横にいた時間'].map(x => `<div><dt>${x}</dt><dd></dd></div>`).join('') + '</dl><button type="button">この航跡を1枚に</button>';
      dds = hako.querySelectorAll('dd'); hako.querySelector('button').addEventListener('click', ichimai); hero.append(hako); okuKiroku(); requestAnimationFrame(() => requestAnimationFrame(() => { hako.dataset.mieru = ''; }));
    }
    if (S.t - kakiItsu < .5) return; kakiItsu = S.t;
    [(ki.michi / KAIRI).toFixed(1) + '海里', ki.kaji + '回', ki.asa + '回', ki.hanare === 0 ? 'すべて' : (100 * (1 - ki.hanare / ki.zen)).toFixed(0) + '%'].forEach((x, i) => { if (dds[i].textContent !== x) dds[i].textContent = x; });
  }
  // 記録の置き場所：広い画面では本文の下、せまい画面では本文のすぐ上
  function okuKiroku() { if (!hako) return; const h = hero.getBoundingClientRect(); hako.style.bottom = W < 821 ? h.bottom - $('.t-soba').getBoundingClientRect().top + 8 + 'px' : ''; const r = hako.getBoundingClientRect(); bun[4] = [r.left - h.left - 14, r.top - h.top - 2, r.right - h.left + 14, r.bottom - h.top + 2]; if (!ba) shirase(); }

  // 通ってきた道を、1枚の絵にする
  let waku1 = null;
  function ichimai() {
    kakiItsu = -9; kiroku();
    const w = 1200, h = 1500, m = L / FUNE_M, p = ki.ten.concat([[ki.tx, ki.ty], [ki.x, ki.y]]), xs = p.map(z => z[0]), ys = p.map(z => z[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), s = min(900 / max(x1 - x0, 1), 980 / max(y1 - y0, 1), 1.1), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, gx = w / 2, gy = 640, X = z => (z[0] - cx) * s + gx, Y = z => (z[1] - cy) * s + gy; p.pop();
    const C = [cx * m - gx * m / s, cy * m - gy * m / s, m / s, 0], f = [{ ...O, x: ki.x * m, y: ki.y * m }, { ...K, x: ki.x * m + K.x - O.x, y: ki.y * m + K.y - O.y }], base = { t: S.t, umi: S.umi, hikari: .55, C }, umi = U.shashin(w, h, { ...base, fune: f.map(a => ({ ...a, al: 0 })) }), fune = U.shashin(w, h, { ...base, fune: f, funeDake: 1 });
    if (!waku1) { waku1 = D.createElement('dialog'); waku1.className = 't-ichimai'; waku1.setAttribute('aria-label', 'この航跡を1枚に'); waku1.innerHTML = '<canvas width="1200" height="1500" role="img" aria-label="この航跡の絵"></canvas><dl></dl><button type="button" class="bo">閉じる</button>'; waku1.querySelector('button').addEventListener('click', () => waku1.close()); waku1.addEventListener('click', e => { if (e.target === waku1) waku1.close(); }); waku1.addEventListener('close', hashiru); D.body.append(waku1); }
    waku1.querySelector('dl').innerHTML = hako ? hako.querySelector('dl').innerHTML : '';
    const c = waku1.querySelector('canvas'), q = c.getContext('2d'), futo = seigen(O.B / m * s * .30, 3.2, 11), kyo = [0]; for (let i = 1; i < p.length; i++) kyo.push(kyo[i - 1] + hypot(X(p[i]) - X(p[i - 1]), Y(p[i]) - Y(p[i - 1])));
    const zen = max(kyo[kyo.length - 1], 1), hi = new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
    // 航跡：細く始まって、だんだん太くなる1本の線
    const sen1 = l => { q.lineCap = 'round'; q.strokeStyle = '#F6FBFC'; let x = X(p[0]), y = Y(p[0]); for (let i = 1; i < p.length && kyo[i - 1] < l; i++) { const t = min(1, (l - kyo[i - 1]) / (kyo[i] - kyo[i - 1] || 1)), a = p[i - 1], b = p[i], u = X(a) + (X(b) - X(a)) * t, v = Y(a) + (Y(b) - Y(a)) * t; q.beginPath(); q.moveTo(x, y); q.lineTo(u, v); q.lineWidth = futo * (.22 + .78 * Math.pow(kyo[i] / zen, .7)); q.stroke(); x = u; y = v; } };
    const kasane = D.createElement('canvas'); kasane.width = w; kasane.height = h; { const k = kasane.getContext('2d'); k.drawImage(umi, 0, 0); k.fillStyle = 'rgba(2,18,31,.30)'; k.fillRect(0, 0, w, h); }
    const egaku = u => { const v = u * u * (3 - 2 * u); q.drawImage(kasane, 0, 0); q.save(); q.shadowColor = 'rgba(64,190,200,.34)'; q.shadowBlur = futo * 4; sen1(zen * v); q.restore(); if (u >= 1) q.drawImage(fune, 0, 0);
      const F = getComputedStyle(D.body).fontFamily; q.fillStyle = '#F2F8F9'; q.textAlign = 'right'; q.font = `700 36px ${F}`; q.fillText('佐藤健司がいれば、', 1118, 1322); q.font = `900 66px ${F}`; q.fillText('沖へ、出られる。', 1140, 1400); q.font = `400 26px ${F}`; q.fillText(hi, 1102, 1446); };
    waku1.showModal(); if (!(KS.ugoki ? KS.ugoki() : 1)) { egaku(1); return; } const t0 = performance.now(), k = n => { const u = seigen((n - t0) / 2400, 0, 1); egaku(u); if (u < 1 && waku1.open) requestAnimationFrame(k); }; egaku(0); requestAnimationFrame(k);
  }

  const yomu = e => { if (ba) return; const h = hero.getBoundingClientRect(); te.x = e.clientX - h.left; te.y = e.clientY - h.top; te.itsu = S.t; };
  addEventListener('pointermove', e => { if (S.t > T1) yomu(e); }, { passive: true });
  addEventListener('pointerdown', e => { if (S.t > T1 && !ba && hero.contains(e.target)) { yomu(e); te.osu = 1; } }, { passive: true });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { te.osu = 0; }, { passive: true });
  addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && S.t > T1 && !ba) { te.kagi = e.key === 'ArrowLeft' ? -1 : 1; te.kagiItsu = S.t; } });
  addEventListener('keyup', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { te.kagi = 0; te.kagiItsu = S.t; } });

  // 傾けて舵を取る（ことわりなしで傾きが届く機械だけ）
  let moto = null; if (window.DeviceOrientationEvent) addEventListener('deviceorientation', e => { if (e.gamma === null || S.t < T1 || ba) return; const g = abs(screen.orientation && screen.orientation.angle || 0) === 90 ? e.beta : e.gamma; if (moto === null) moto = g; moto += (g - moto) * .004; const k = seigen((g - moto) / 24, -1, 1); if (abs(k) > .3) { te.kagi = k; te.kagiItsu = S.t; te.katamuki = 1; } else if (te.katamuki) { te.kagi = te.katamuki = 0; } });

  // 回す・止める
  let mk = 0, raf = 0, mieru = true, kazoe = 0, wa1 = 0, osoi = false, oso = [];
  const ugoku = () => !osoi && (KS.ugoki ? KS.ugoki() : true);
  const susumi1 = dt => ba ? susumeru2(dt) : susumeru(dt);
  const koma = n => { raf = 0; if (!ugoku() || !mieru || D.hidden || waku1 && waku1.open) return; raf = requestAnimationFrame(koma); const jitsu = (n - mk) / 1000 || 0, dt = min(.25, jitsu); mk = n;
    // 絵を描く力が足りない機械では、終わりの姿を1枚だけ描いて止まる
    if (oso.length < 14) { oso.push(jitsu); const o = oso.slice(2), g = o.reduce((a, b) => a + b, 0) / o.length; if (o.length >= 4 && o.filter(x => x > .17).length >= o.length - 1 && g > .2 || o.length === 12 && g > .12) { osoi = true; raf = 0; tomaru(); return; } }
    susumi1(dt); const T = ba ? S2 : S; U.susumu(dt, T); U.egaku(T);
    // 遅い機械では、細かさを落とす
    if (dt > 0 && dt < .25) { wa1 += dt; if (++kazoe === 24) { const a = wa1 / kazoe; if (a > .027 && bai > .5) { bai = max(.5, bai * (a > .06 ? .6 : .8)); U.okisa(ba ? W2 : W, ba ? H2 : H, bairitsu()); U.egaku(T); } kazoe = wa1 = 0; } } };
  function hashiru() { if (raf || !ugoku()) return; mk = performance.now(); raf = requestAnimationFrame(koma); }
  // 動きを止めているとき：終わりの姿まで裏で進めて、1枚だけ描く
  const SHIZUKA = T1 + 2.7, SHIZUKA2 = 5.6; let ban = 0;
  function tomaru() { const b = ++ban, T = ba ? S2 : S, matsu = ba && osoi && window.Kouro && !deta, e = ba ? matsu ? .1 : SHIZUKA2 : SHIZUKA; if (ba && !matsu) deta = max(deta, 1e-6); const f = () => { if (b !== ban) return; for (let i = 0; i < 6 && T.t < e; i++) { susumi1(1 / 24); U.susumu(1 / 24, T); } if (T.t < e) { requestAnimationFrame(f); return; } S.kake = 0; U.egaku(T); R.dataset.umi = 'ari'; window.__ready = true; }; f(); }
  const kiri = () => { ban++; if (ugoku()) { R.dataset.umi = 'ari'; hashiru(); } else { cancelAnimationFrame(raf); raf = 0; tomaru(); } };
  // 海の絵は1枚。見えている場面へ移す
  function utsuru(n) { if (n === ba || !sou) return; ba = n; (n ? oku2 : oku).append(cv); if (n) { hajime2(); U.okisa(W2, H2, bairitsu()); U.asase([]); U.bun(bun2); } else { U.okisa(W, H, bairitsu()); shirase(); O.bx = K.bx = undefined; } U.kesu(); if (ugoku()) { U.egaku(n ? S2 : S); hashiru(); } else { R.dataset.umi = 'machi'; if (!n) hajime(); tomaru(); } }
  // 海をなぞっているあいだに、字が選ばれないように
  hero.addEventListener('mousedown', e => { if (!e.target.closest('a,button,.t-shita p,.t-kiroku')) e.preventDefault(); });
  let naosu = 0, w0 = innerWidth; const tsukuru = () => { okisa(); hajime(); };
  function hakariNaosu() { const h = hero.getBoundingClientRect(), a = h.width / W, b = h.height / H, n = ba; w0 = innerWidth; if (n) { ba = 0; oku.append(cv); } okisa(); okuKiroku(); for (const f of [O, K]) if (f.x > -9000) { f.x *= a; f.y *= b; f.bx = undefined; } wa.s = 0; mawaru = 0; U.kesu(); if (n) utsuru(1); else if (!ugoku()) { R.dataset.umi = 'machi'; tsukuru(); tomaru(); } }
  addEventListener('resize', () => { clearTimeout(naosu); naosu = setTimeout(() => { if (innerWidth !== w0 || abs(hero.getBoundingClientRect().height - H) >= 2) hakariNaosu(); }, 140); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ban++; cancelAnimationFrame(raf); raf = 1; R.dataset.umi = 'nai'; if (hako) hako.hidden = true; });
  const ji = D.fonts && D.fonts.ready || Promise.resolve(), haba = () => nb.map(e => { const z = e.getBoundingClientRect(); return [z.left, z.width, z.top + scrollY].map(Math.round); }).join();
  Promise.race([ji, new Promise(f => setTimeout(f, 700))]).then(() => {
    tsukuru(); const h0 = haba(); if (ugoku()) S.t = min(T0 - .1, performance.now() / 1000);
    { const mi = [false, false], k = new IntersectionObserver(a => { for (const x of a) mi[x.target === sou ? 1 : 0] = x.isIntersecting; if (!mi[ba] && mi[1 - ba]) utsuru(1 - ba); mieru = mi[ba]; if (mieru) hashiru(); }); k.observe(hero); if (sou) k.observe(sou); }
    D.addEventListener('visibilitychange', hashiru); D.addEventListener('ks:ugoki', () => { osoi = false; oso = []; kiri(); }); kiri(); window.__ready = true; ji.then(() => { if (haba() !== h0) hakariNaosu(); });
  });
})();
/* 文節で折れないブラウザでは、題を読点の後で折る */
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
