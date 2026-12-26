/* 筒の重さ、中の棒の動き、出てくる1本の選び方。画面には触らない
     const F = Furu({ r, x, y, a })      r 角までの長さ（CSS の画素）、x y a 置き場所と傾き（右回り。0 で口が上）
     F.susumu(dt)                        時間を進める（秒）
     F.motsu(x, y) / ugokasu / hanasu    つかむ・動かす・はなす
     F.hiku()                            2回ふって、1本出す（nuku は、動かさずに抜く）
     F.yusuru(x, y, z, dt)               手に持った機械の揺れ（m/s2）を伝える。F.yure が true の間だけ
     F.hajime()                          はじめから
     F.kiku = { deta(o), ate(j), kawatta(n) }   1本出た／棒が当たった／残りが変わった  */
(function (g) {
  'use strict';
  const PI = Math.PI, N = 20, H = 1.74, RI = .66, Y0 = -1.56, Y1 = 1.58, RR = .034, L = 2.62, JU = 62, FURE = 12, KIZAMI = 1 / 240;
  const kiru = (x, a, b) => x < a ? a : x > b ? b : x, nami = (a, b, x) => { x = kiru((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // 0 から n-1 までを、かたよりなく1つ選ぶ。あまりの出る所を引いたら、引き直す
  const erabu = n => { const a = new Uint32Array(1), m = 4294967296 - 4294967296 % n; do g.crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
  // いつも同じ並びから始めるための数
  const tane = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  const Furu = o => {
    const X = new Float64Array(120), Q = new Float64Array(120), M = new Float64Array(9), Mp = new Float64Array(9), P = [0, 0, 0], Pp = [0, 0, 0], Y = [0, 0, 0], V = [0, 0, 0];
    const A = new Float32Array(80), B = new Float32Array(80), M32 = new Float32Array(9), iru = new Uint8Array(N);
    const T = { r: o.r, x: o.x, y: o.y, a: o.a, vx: 0, vy: 0, om: 0, hx: o.x, hy: o.y, ha: o.a, ph: o.ph === undefined ? .34 : o.ph, vph: 0, ps: .30, vps: 0, hph: 0, hps: 0, toki: 0 };
    let mochi = null, nokori = [], D = null, ikioi = 0, ate = 0, ateT = 0, ateN = 0, jidou = null, amari = 0, saigo = 0;
    const F = { T, A, B, M: M32, n: N, e: 0, kiku: {}, get nokori() { return nokori.length + (D && D.s !== 'soto' ? 1 : 0); }, get mochi() { return !!mochi; }, get isogashii() { return !!(D || jidou); }, get ikioi() { return ikioi; } };
    const omosa = () => .42 + .58 * nokori.length / N, zure = () => T.r * .62 * nokori.length / N;

    const muki = () => {
      const c = Math.cos(-T.a), s = Math.sin(-T.a), cp = Math.cos(T.ps + T.hps), sp = Math.sin(T.ps + T.hps), cf = Math.cos(T.ph + T.hph), sf = Math.sin(T.ph + T.hph);
      // 画面の中の回り × 手前への倒れ × 筒の回り（列ごと）
      M[0] = c * cf - s * sp * sf; M[1] = s * cf + c * sp * sf; M[2] = -cp * sf;
      M[3] = -s * cp; M[4] = c * cp; M[5] = sp;
      M[6] = c * sf + s * sp * cf; M[7] = s * sf - c * sp * cf; M[8] = cp * cf;
      P[0] = T.x / T.r; P[1] = -T.y / T.r; P[2] = 0;
    };
    const oboeru = () => { for (let i = 0; i < 9; i++) Mp[i] = M[i]; for (let i = 0; i < 3; i++) Pp[i] = P[i]; };

    // 筒そのものの動き
    const tsutsu = h => {
      const r = T.r, z = zure(), sa = Math.sin(T.a), ca = Math.cos(T.a);
      let cx = T.x + sa * z, cy = T.y - ca * z; // 重さのまん中は、棒の寄っている側
      let ax = 0, ay = 0, aa = 0;
      if (mochi) {
        const m = omosa(), I = m * 1.3 * r * r, gx = mochi.gx * ca - mochi.gy * sa, gy = mochi.gx * sa + mochi.gy * ca, rx = T.x + gx - cx, ry = T.y + gy - cy;
        const vx = T.vx - T.om * ry, vy = T.vy + T.om * rx, k = 460, c = 25;
        const fx = k * (mochi.x - T.x - gx) + c * (mochi.vx * .75 - vx), fy = k * (mochi.y - T.y - gy) + c * (mochi.vy * .75 - vy);
        ax = fx / m; ay = fy / m + 9.2 * r; aa = (rx * fy - ry * fx) / I - 34 * Math.sin(T.a - PI) - 3.4 * T.om;
      } else {
        const j = jidou, k = j ? j.k : F.yure ? 34 : 9.5, c = j ? j.c : F.yure ? 7.5 : 4.4, ka = j ? j.ka : 8.5, ca2 = j ? j.ca : 3.6, u = T.toki;
        const tx = (j ? j.x : T.hx) + (j && j.kata ? 0 : Math.sin(u * .47) * r * .035), ty = (j ? j.y : T.hy) + (j && j.kata ? 0 : Math.sin(u * .71 + .6) * r * .075), ta = (j ? j.a : T.ha) + (j && j.kata ? 0 : Math.sin(u * .39 + 1) * .035);
        let d = ta - T.a; if (!j) d = Math.atan2(Math.sin(d), Math.cos(d));
        aa = ka * d - ca2 * T.om;
        const gx = tx - T.x, gy = ty - T.y, ox = T.vx - T.om * (T.y - cy), oy = T.vy + T.om * (T.x - cx);
        ax = k * gx - c * ox; ay = k * gy - c * oy;
      }
      T.vx += ax * h; T.vy += ay * h; T.om += aa * h;
      const v = Math.hypot(T.vx, T.vy), vm = r * 34; if (v > vm) { T.vx *= vm / v; T.vy *= vm / v; } T.om = kiru(T.om, -26, 26);
      cx += T.vx * h; cy += T.vy * h; T.a += T.om * h;
      T.x = cx - Math.sin(T.a) * z; T.y = cy + Math.cos(T.a) * z;
      // 横に動くと、筒が少し回る。上下に動くと、少し倒れる
      const hayai = T.vx / r; T.vph += ((mochi ? 1 : .6) * hayai * .42 - T.vph) * Math.min(1, h * 9); T.ph += (T.vph + (mochi ? 0 : Math.cos(T.toki * .19) * .05)) * h;
      T.hps += (kiru(T.vy / r * .012, -.12, .12) - T.hps) * Math.min(1, h * 8);
      T.toki += h;
    };

    // 点を筒の中へ戻す。当たった速さを返す
    const kabe = (i, saki) => {
      const x = X[i] - P[0], y = X[i + 1] - P[1], z = X[i + 2] - P[2];
      let a = M[0] * x + M[1] * y + M[2] * z, b = M[3] * x + M[4] * y + M[5] * z, c = M[6] * x + M[7] * y + M[8] * z, na = 0, nb = 0, nc = 0, hit = false, tomo = 0;
      const q = Math.hypot(a, c), R = RI - RR;
      if (b < Y0 + RR) { b = Y0 + RR; nb = -1; hit = true; } else if (b > Y1 - RR) { b = Y1 - RR; nb = 1; hit = true; tomo = 1; }
      if (q > R) { if (hit) hane(i, a, b, c, 0, nb, 0, .30, .05, tomo && saki); na = a / q; nc = c / q; a = na * R; c = nc * R; nb = 0; hit = true; tomo = 0; }
      if (hit) hane(i, a, b, c, na, nb, nc, nb ? .30 : .34, nb ? .05 : .035, tomo && saki);
    };
    const hane = (i, a, b, c, na, nb, nc, e, mu, kuchi) => {
      const wx = M[0] * a + M[3] * b + M[6] * c + P[0], wy = M[1] * a + M[4] * b + M[7] * c + P[1], wz = M[2] * a + M[5] * b + M[8] * c + P[2];
      const kx = wx - (Mp[0] * a + Mp[3] * b + Mp[6] * c + Pp[0]), ky = wy - (Mp[1] * a + Mp[4] * b + Mp[7] * c + Pp[1]), kz = wz - (Mp[2] * a + Mp[5] * b + Mp[8] * c + Pp[2]);
      const Nx = M[0] * na + M[3] * nb + M[6] * nc, Ny = M[1] * na + M[4] * nb + M[7] * nc, Nz = M[2] * na + M[5] * nb + M[8] * nc;
      let vx = X[i] - Q[i] - kx, vy = X[i + 1] - Q[i + 1] - ky, vz = X[i + 2] - Q[i + 2] - kz; const vn = vx * Nx + vy * Ny + vz * Nz;
      if (vn > 0) { const s = vn / KIZAMI; if (s > 1.1) { ate += s; if (kuchi) ateN += s; } const k = s < 1.1 ? 1 : 1 + e; vx -= k * vn * Nx; vy -= k * vn * Ny; vz -= k * vn * Nz; }
      const t = vx * Nx + vy * Ny + vz * Nz, m = 1 - mu; vx = t * Nx + (vx - t * Nx) * m; vy = t * Ny + (vy - t * Ny) * m; vz = t * Nz + (vz - t * Nz) * m;
      X[i] = wx; X[i + 1] = wy; X[i + 2] = wz; Q[i] = wx - vx - kx; Q[i + 1] = wy - vy - ky; Q[i + 2] = wz - vz - kz;
    };
    const nagasa = i => {
      const a = i * 6, b = a + 3; let x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2]; const l = Math.hypot(x, y, z) || 1e-6, k = (l - L) / l * .5; x *= k; y *= k; z *= k;
      X[a] += x; X[a + 1] += y; X[a + 2] += z; X[b] -= x; X[b + 1] -= y; X[b + 2] -= z;
    };
    // 棒どうしが重ならないように押す
    const osu = (i, j) => {
      const a = i * 6, b = j * 6, ux = X[a + 3] - X[a], uy = X[a + 4] - X[a + 1], uz = X[a + 5] - X[a + 2], vx = X[b + 3] - X[b], vy = X[b + 4] - X[b + 1], vz = X[b + 5] - X[b + 2], wx = X[a] - X[b], wy = X[a + 1] - X[b + 1], wz = X[a + 2] - X[b + 2];
      const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, uw = ux * wx + uy * wy + uz * wz, vw = vx * wx + vy * wy + vz * wz, d = uu * vv - uv * uv;
      let s = d > 1e-6 ? kiru((uv * vw - vv * uw) / d, 0, 1) : .5, t = (uv * s + vw) / vv; if (t < 0) { t = 0; s = kiru(-uw / uu, 0, 1); } else if (t > 1) { t = 1; s = kiru((uv - uw) / uu, 0, 1); }
      let x = wx + ux * s - vx * t, y = wy + uy * s - vy * t, z = wz + uz * s - vz * t, r = x * x + y * y + z * z; const m = RR * 2.04; if (r >= m * m) return; r = Math.sqrt(r) || 1e-5;
      const k0 = (1 - s) * (1 - s) + s * s + (1 - t) * (1 - t) + t * t, k = (m - r) / r / k0 * .9; x *= k; y *= k; z *= k;
      const p = 1 - s, q = 1 - t; X[a] += x * p; X[a + 1] += y * p; X[a + 2] += z * p; X[a + 3] += x * s; X[a + 4] += y * s; X[a + 5] += z * s; X[b] -= x * q; X[b + 1] -= y * q; X[b + 2] -= z * q; X[b + 3] -= x * t; X[b + 4] -= y * t; X[b + 5] -= z * t;
    };
    const naka = (i, y) => { const x = X[i] - P[0], b = X[i + 1] - P[1], z = X[i + 2] - P[2]; y[0] = M[0] * x + M[1] * b + M[2] * z; y[1] = M[3] * x + M[4] * b + M[5] * z; y[2] = M[6] * x + M[7] * b + M[8] * z; return y; };
    const oku = (i, a, b, c) => { const x = M[0] * a + M[3] * b + M[6] * c + P[0], y = M[1] * a + M[4] * b + M[7] * c + P[1], z = M[2] * a + M[5] * b + M[8] * c + P[2]; Q[i] = X[i]; Q[i + 1] = X[i + 1]; Q[i + 2] = X[i + 2]; X[i] = x; X[i + 1] = y; X[i + 2] = z; };

    // 口に来た1本。勢いが足りないと、少し出て戻る
    const kuchi = h => {
      if (!D || D.s === 'soto') return;
      const i = D.i * 6, sakasa = -M[4]; D.t += h;
      if (D.s === 'kuru') {
        const mokuteki = kiru(ikioi, 0, 1) * .62; D.v += ((mokuteki - D.e) * 170 - D.v * 17) * h; D.e = Math.max(0, D.e + D.v * h); D.y = Math.min(1, D.y + h / .13);
        if (!jidou && ikioi < .06 && D.e < .02) { D.y -= h / .05; if (D.y <= 0 || D.t > 1.2) { nokori.push(D.no); D = null; F.e = 0; return; } }
        if (D.kimari) { D.s = 'deru'; D.t = 0; D.v = Math.max(D.v, .6); }
      }
      if (D.s === 'deru') { D.v += (D.g * Math.max(.45, sakasa) - D.v * 1.4) * h; D.e += D.v * h; D.y = Math.min(1, D.y + h / .07); }
      naka(i + 3, Y); naka(i, V);
      const k = nami(0, 1, D.y), y1 = Y1 - RR + D.e, bx = Y[0] * (1 - k), bz = Y[2] * (1 - k), g = Math.max(0, 1 - D.e / .9) * (D.s === 'deru' ? Math.exp(-h * 9) : 1);
      const ax = V[0] * g, az = V[2] * g, q = Math.min(L * .9, Math.hypot(ax - bx, az - bz)), y = D.y >= 1 ? y1 : Y[1] + (y1 - Y[1]) * k;
      oku(i + 3, bx, y, bz); oku(i, ax, y - Math.sqrt(L * L - q * q), az);
      F.e = D.e;
      if (D.s === 'deru' && D.e > L + (H - Y1) + .05) deta();
    };
    const deta = () => { // 筒の外へ出た
      const no = D.no, v = D.v; iru[D.i] = 0; D = null; F.e = 0; ikioi = 0; 
      T.vy -= T.r * 1.1; if (F.kiku.kawatta) F.kiku.kawatta(nokori.length); if (F.kiku.deta) F.kiku.deta({ no, v });
    };
    // つぎに出る1本を決める。残っている中から、かたよりなく
    const kimeru = () => { if (D || !nokori.length) return null; const no = nokori.splice(erabu(nokori.length), 1)[0]; D = { i: no, no, s: 'kuru', e: 0, v: 0, y: 0, t: 0, g: 26, kimari: false }; return D; };

    // 当たる相手がいなくなったら、筒の中の見えない重り1つで、口に当たる勢いを測る
    const omo = { y: Y1, v: 0, x: 0, z: 0 };
    const omori = h => {
      const vx = (P[0] - Pp[0]) / h, vy = (P[1] - Pp[1]) / h, a = kiru(((vx - omo.x) * M[3] + (vy - omo.z) * M[4]) / h, -900, 900); omo.x = vx; omo.z = vy; omo.v += (-JU * M[4] - a) * h; omo.y += omo.v * h;
      let s = 0; if (omo.y > Y1) { omo.y = Y1; s = omo.v; omo.v *= -.25; } else if (omo.y < Y0) { omo.y = Y0; omo.v *= -.25; } return s > 1.1 ? s : 0;
    };
    const hitokoma = h => {
      if (jidou) jidou.f(jidou, h);
      oboeru(); tsutsu(h); muki();
      const gg = -JU * h * h, d = .9994;
      for (let i = 0; i < N; i++) if (iru[i]) for (let e = 0; e < 2; e++) { const a = i * 6 + e * 3; for (let j = 0; j < 3; j++) { const v = (X[a + j] - Q[a + j]) * d; Q[a + j] = X[a + j]; X[a + j] += v; } X[a + 1] += gg; }
      const deru = D ? D.i : -1;
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < N; i++) if (iru[i]) for (let j = i + 1; j < N; j++) if (iru[j]) osu(i, j);
        for (let i = 0; i < N; i++) if (iru[i] && i !== deru) nagasa(i);
      }
      ate = 0; ateN = 0;
      for (let i = 0; i < N; i++) if (iru[i] && i !== deru) { kabe(i * 6, false); kabe(i * 6 + 3, true); }
      if (deru >= 0) kuchi(h);
      // 勢い：逆さで、棒の束が口の側に当たるほどたまる。待つと減る
      const n = Math.max(1, nokori.length); ikioi *= Math.exp(-h * 1.15); F.uchi = (F.uchi || 0) + (nokori.length > 1 ? ateN / n : omori(h)); F.uchi *= Math.exp(-h * 26);
      saigo -= h; if (saigo <= 0 && ate / n > .5 && F.kiku.ate) { F.kiku.ate(ate / n); saigo = .055; }
      if (mochi || F.yure) { ateT -= h; if (ateT <= 0 && -M[4] > .42 && F.uchi > .85) { ikioi += kiru(F.uchi / 5.2, 0, .5); ateT = .13; if (!D && !F.matsu) kimeru(); } if (D && !D.kimari && ikioi > .96) D.kimari = true; }
    };

    F.susumu = dt => { amari += Math.min(dt, .6); let k = 0; while (amari >= KIZAMI && k++ < 160) { hitokoma(KIZAMI); amari -= KIZAMI; } if (amari > KIZAMI) amari = 0; F.utsusu(); };
    F.utsusu = () => { // 描くための形に
      let n = 0; const ireru = i => { naka(i * 6, Y); naka(i * 6 + 3, V); A[n * 4] = Y[0]; A[n * 4 + 1] = Y[1]; A[n * 4 + 2] = Y[2]; A[n * 4 + 3] = i; B[n * 4] = V[0]; B[n * 4 + 1] = V[1]; B[n * 4 + 2] = V[2]; n++; };
      if (D) ireru(D.i); for (let i = 0; i < N; i++) if (iru[i] && !(D && D.i === i)) ireru(i);
      F.n = n; for (let i = 0; i < 9; i++) M32[i] = M[i];
    };
    // 口のまん中と、出ている向き（CSS の画素）
    F.kuchi = () => ({ x: T.x + M[3] * H * T.r, y: T.y - M[4] * H * T.r, a: Math.atan2(-M[4], M[3]), k: Math.hypot(M[3], M[4]), e: D ? Math.max(0, D.e - (H - Y1) - RR) : 0 });
    F.motsu = (x, y) => { jidou = null; const c = Math.cos(T.a), s = Math.sin(T.a), dx = x - T.x, dy = y - T.y; mochi = { x, y, vx: 0, vy: 0, gx: dx * c + dy * s, gy: -dx * s + dy * c }; };
    F.ugokasu = (x, y, dt) => { if (!mochi) return; if (dt > 0) { const k = Math.min(1, dt * 40); mochi.vx += ((x - mochi.x) / dt - mochi.vx) * k; mochi.vy += ((y - mochi.y) / dt - mochi.vy) * k; } mochi.x = x; mochi.y = y; };
    F.tomaru = () => { if (mochi) { mochi.vx *= .6; mochi.vy *= .6; } };
    F.hanasu = () => { mochi = null; };
    // 機械の揺れ。いちばん強く振れている向きを追いかけて、筒の長さの向きの動きに置きかえる
    const U = [.55, .8, .25];
    F.yusuru = (x, y, z, dt) => {
      const s = x * x + y * y + z * z, p = x * U[0] + y * U[1] + z * U[2], k = Math.min(.3, dt * .1 * s) / (s || 1) * p; U[0] += k * x + .0011; U[1] += k * y + .0016; U[2] += k * z + .0005; const l = Math.hypot(U[0], U[1], U[2]) || 1; U[0] /= l; U[1] /= l; U[2] /= l;
      if (!F.yure || mochi || jidou || s < .4) return; const v = kiru(p, -40, 40) * T.r * FURE * dt; T.vx += M[3] * v; T.vy -= M[4] * v;
    };
    // 上下に2回ふる。u は、ふり始めてからの秒
    const furi = (u, h) => { const p = (a, b, c) => nami(a, b, u) - nami(b, c, u); return h * (p(0, .075, .15) + p(.17, .245, .32)); };
    F.hiku = () => {
      if (D && D.kimari || !nokori.length && !D) return false; mochi = null; let u = 0; if (!D) kimeru(); const x = T.hx, y = T.hy, a0 = T.a, sa = Math.atan2(Math.sin(PI - .1 - a0), Math.cos(PI - .1 - a0));
      jidou = { x, y, a: a0 + (Math.abs(sa) > 1.2 ? sa : Math.atan2(Math.sin(T.ha - a0), Math.cos(T.ha - a0))), k: 900, c: 34, ka: 150, ca: 14, kata: true, f(j, h) { u += h; const m = Math.abs(sa) > 1.2 ? .24 : 0; j.y = y - furi(u - m, T.r * .5); if (u > m + .20 && D) D.kimari = true; if (u > m + .36) { ikioi = 0; jidou = null; } } }; return true;
    };
    // 開いたときの動き。立っている所から逆さになり、2回ふれて、1本出る。(x1, y1) は、逆さになる場所
    F.hajimeru = (x1, y1) => {
      let u = 0; const x0 = T.x, y0 = T.y, a0 = T.a, r = T.r; let d = null;
      jidou = { x: x0, y: y0, a: a0, k: 60, c: 13, ka: 90, ca: 11, kata: true, f(j, h) {
        u += h; const q = nami(.34, .74, u), g = nami(.32, .92, u), w = nami(1.92, 3.0, u);
        j.a = a0 - .14 * nami(.12, .34, u) * (1 - q) + (T.ha - a0) * q; j.x = x0 + (x1 - x0) * g + (T.hx - x1) * w; j.y = y0 + (y1 - y0) * g + (T.hy - y1) * w - r * .30 * nami(.28, .52, u) * (1 - nami(.60, .82, u));
        if (u > .82) { j.k = 900; j.c = 34; j.y -= furi(u - .82, r * .46); j.ka = 130; j.ca = 15; }
        if (u > .6 && !d && nokori.length) d = kimeru(); if (u > 1.16 && D && D === d) { D.g = 17; D.kimari = true; }
        if (u > 1.24) { j.k = 60; j.c = 12; j.ka = 40; j.ca = 10; } if (u > 3.0) { ikioi = 0; jidou = null; }
      } };
    };
    // 起き上がって、はじめの場所へ戻る
    F.okiru = (x, y, a, s) => { let u = 0; const a0 = T.a, d = Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); jidou = { x, y, a: a0, k: 46, c: 12, ka: 70, ca: 13, kata: true, f(j, h) { u += h; j.a = a0 + d * nami(0, s, u); } }; };
    // 動かさずに1本抜く
    F.nuku = () => { if (!D && !kimeru()) return -1; const no = D.no; iru[D.i] = 0; D = null; ikioi = 0; F.e = 0; F.utsusu(); if (F.kiku.kawatta) F.kiku.kawatta(nokori.length); return no; };
    F.naraberu = () => {
      const s = tane(20431); muki(); oboeru();
      // 底に立てて、少しずつ寄りかからせる
      for (let i = 0; i < N; i++) {
        const k = i < 1 ? 0 : i < 7 ? .24 : .50, w = i < 1 ? 0 : i < 7 ? (i - 1) / 6 * PI * 2 : (i - 7) / 13 * PI * 2 + .2, x = Math.cos(w) * k, z = Math.sin(w) * k, y = Y0 + RR + .015 * s(), t = w + 1.1 + s() * 2.6, e = .16 + .62 * s();
        let bx = x + Math.cos(t) * e, bz = z + Math.sin(t) * e; const m = Math.hypot(bx, bz), l = RI - RR - .01; if (m > l) { bx *= l / m; bz *= l / m; } const q = Math.hypot(bx - x, bz - z);
        oku(i * 6, x, y, z); oku(i * 6 + 3, bx, y + Math.sqrt(L * L - q * q), bz); for (let j = 0; j < 6; j++) Q[i * 6 + j] = X[i * 6 + j];
      }
      F.utsusu();
    };
    F.hajime = () => { nokori = Array.from({ length: N }, (_, i) => i); iru.fill(1); D = null; F.e = 0; ikioi = 0; F.uchi = 0; F.naraberu(); if (F.kiku.kawatta) F.kiku.kawatta(N); };
    // 引いた番号を外して始める（残りだけを入れておく）
    F.nokosu = L2 => { F.hajime(); nokori = L2.slice(); for (let i = 0; i < N; i++) iru[i] = L2.indexOf(i) >= 0 ? 1 : 0; F.utsusu(); };
    F.oku = (r, x, y, a) => { const k = T.r; T.hx = x; T.hy = y; T.ha = a; T.r = r; if (k !== r) { /* 大きさが変わったら、その場で置き直す */ const m = r / k; T.x = x; T.y = y; T.vx *= m; T.vy *= m; muki(); oboeru(); } };
    F.soroeru = () => { T.x = T.hx; T.y = T.hy; T.a = T.ha; T.vx = T.vy = T.om = T.vph = 0; };
    // いまの向きの筒の中で、棒を口の側に落ち着かせる
    F.ochitsuku = () => { jidou = null; mochi = null; F.soroeru(); F.naraberu(); for (let i = 0; i < 100; i++) F.susumu(1 / 60); F.soroeru(); F.naraberu(); for (let i = 0; i < 70; i++) { F.soroeru(); F.susumu(1 / 60); } F.soroeru(); F.utsusu(); };
    F.hajime();
    return F;
  };
  Furu.erabu = erabu; Furu.L = L; Furu.RR = RR; Furu.H = H; g.Furu = Furu;
})(typeof window === 'undefined' ? globalThis : window);
