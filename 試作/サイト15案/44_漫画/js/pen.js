/* 立体を、ペンの線・ベタ・網点・水色の線で描く道具。WebGL2。window.PEN に入る */
(() => {
  'use strict';
  const { sin, cos, sqrt, abs, min, max, floor, ceil, round, hypot, PI } = Math, TAU = PI * 2;
  const V = {
    tasu: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], hiku: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], bai: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    nai: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], gai: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    naga: a => hypot(a[0], a[1], a[2]), tani: a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, maze: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  };
  // 列が先の 4x4
  const M = {
    i: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    x: (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    t: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], s: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
    rx: a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, ry: a => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, rz: a => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    p: (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]],
    d: (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]],
    kasane: (...a) => a.reduce((x, y) => M.x(x, y)),
    miru: (e, at, up) => { const z = V.tani(V.hiku(e, at)), x = V.tani(V.gai(up, z)), y = V.gai(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.nai(x, e), -V.nai(y, e), -V.nai(z, e), 1]; },
    en: (ty, as, n, f, sx = 0, sy = 0) => [1 / (ty * as), 0, 0, 0, 0, 1 / ty, 0, 0, -sx, -sy, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0],
    hira: (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1],
    modosu: (m, v) => { const w = [v[0] - m[12], v[1] - m[13], v[2] - m[14]], k = m[0] * m[0] + m[1] * m[1] + m[2] * m[2]; return [(m[0] * w[0] + m[1] * w[1] + m[2] * w[2]) / k, (m[4] * w[0] + m[5] * w[1] + m[6] * w[2]) / k, (m[8] * w[0] + m[9] * w[1] + m[10] * w[2]) / k]; }
  };
  const tane = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ── 形。面（三角）と線（点の列）をためる
  class Kata {
    constructor(sd = 1) { this.p = []; this.n = []; this.m = []; this.u = []; this.i = []; this.s = []; this.nm = []; this.mt = [M.i()]; this.iro = [0, .3, 0, 0]; this.w = 1; this.jun = null; this.r = tane(sd); }
    get T() { return this.mt[this.mt.length - 1]; }
    oku(m, f) { this.mt.push(M.x(this.T, m)); f(this); this.mt.pop(); return this; }
    nuru(iro, f) { const o = this.iro; this.iro = iro; f(this); this.iro = o; return this; }
    ten(p, n, u, iro) { const a = M.p(this.T, p), b = V.tani(M.d(this.T, n)), q = iro || this.iro; this.p.push(...a); this.n.push(...b); this.m.push(q[0], q[1], q[2], u ? q[3] || 1 : 0); this.u.push(u ? u[0] : 0, u ? u[1] : 0); return this.p.length / 3 - 1; }
    // 四角い面。左上・右上・右下・左下（表から見て）。uv は [x0,y0,x1,y1]
    shikaku(a, b, c, d, o = {}) { const n = o.n || V.tani(V.gai(V.hiku(d, a), V.hiku(b, a))), u = o.uv, t = u ? [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]] : [], k = [a, b, c, d].map((p, i) => this.ten(p, n, t[i], o.iro)); this.i.push(k[0], k[3], k[2], k[0], k[2], k[1]); return this; }
    // 線。o: w 太さ・c 色(0墨 1白 2おまかせ)・k 種類(0稜線 1いつも 3下描きだけ 4墨だけ)・n1 n2 となりの面の向き・to 閉じる
    sen(P, o = {}) { const T = this.T, f = (n, i) => n ? V.tani(M.d(T, Array.isArray(n[0]) ? n[min(i, n.length - 1)] : n)) : [0, 0, 0], kuro = (o.iro || this.iro)[0] > .9; this.s.push({ p: P.map(p => M.p(T, p)), n1: P.map((_, i) => f(o.n1, i)), n2: P.map((_, i) => f(o.n2, i)), w: (o.w ?? 1) * this.w, c: o.c ?? (kuro ? 2 : 0), k: o.k ?? (o.n1 ? 0 : 1), to: !!o.to, jun: o.jun ?? this.jun ?? this.r() * .8, sd: this.r() * 97, u: o.u }); return this; }
    // 箱。x・z は真ん中、y は底
    hako(x, y, z, w, h, d, o = {}) {
      const X = w / 2, Z = d / 2, q = [[-X, 0, Z], [X, 0, Z], [X, 0, -Z], [-X, 0, -Z], [-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]].map(p => [p[0] + x, p[1] + y, p[2] + z]), uv = o.uv || {}, g = (k, a, b, c, e, n) => { if (o.nai && o.nai.includes(k)) return; this.shikaku(q[a], q[b], q[c], q[e], { n, uv: uv[k], iro: o['iro_' + k] || o.iro }); };
      g('mae', 4, 5, 1, 0, [0, 0, 1]); g('ushiro', 6, 7, 3, 2, [0, 0, -1]); g('ue', 7, 6, 5, 4, [0, 1, 0]); g('shita', 0, 1, 2, 3, [0, -1, 0]); g('migi', 5, 6, 2, 1, [1, 0, 0]); g('hidari', 7, 4, 0, 3, [-1, 0, 0]);
      if (o.sen === false) return this; const F = [0, 0, 1], B = [0, 0, -1], U = [0, 1, 0], D = [0, -1, 0], R = [1, 0, 0], L = [-1, 0, 0], so = { w: o.w, iro: o.iro, c: o.c };
      for (const [a, b, n1, n2] of [[4, 5, F, U], [7, 6, B, U], [4, 7, L, U], [5, 6, R, U], [0, 1, F, D], [3, 2, B, D], [0, 3, L, D], [1, 2, R, D], [4, 0, F, L], [5, 1, F, R], [7, 3, B, L], [6, 2, B, R]]) this.sen([q[a], q[b]], { ...so, n1, n2 });
      return this;
    }
    // 回して作る形。線は [半径, 高さ] の列（下から上）。kado に入れた番号は、かどの線を引く
    mawasu(P, o = {}) {
      const N = o.n || 40, kado = o.kado || [], a0 = o.a0 || 0, a1 = o.a1 ?? TAU, z = a1 - a0 >= TAU - 1e-6; let mae = null;
      for (let j = 0; j < P.length - 1; j++) {
        const A = P[j], B = P[j + 1], dr = B[0] - A[0], dy = B[1] - A[1], l = hypot(dr, dy) || 1, nn = [dy / l, -dr / l]; let n0 = nn, n1 = nn;
        const k = (x, y) => { const X = P[x], Y = P[y]; if (!X || !Y) return nn; const l2 = hypot(Y[0] - X[0], Y[1] - X[1]) || 1; return [(Y[1] - X[1]) / l2, -(Y[0] - X[0]) / l2]; };
        if (!kado.includes(j) && j > 0) { const m = k(j - 1, j); n0 = [(nn[0] + m[0]) / 2, (nn[1] + m[1]) / 2]; } if (!kado.includes(j + 1) && j + 2 < P.length) { const m = k(j + 1, j + 2); n1 = [(nn[0] + m[0]) / 2, (nn[1] + m[1]) / 2]; }
        const iro = o.iros ? o.iros[j] : o.iro, L = []; for (let i = 0; i <= N; i++) { const t = a0 + (a1 - a0) * i / N, c = cos(t), s = sin(t); L.push([this.ten([A[0] * c, A[1], A[0] * s], [n0[0] * c, n0[1], n0[0] * s], null, iro), this.ten([B[0] * c, B[1], B[0] * s], [n1[0] * c, n1[1], n1[0] * s], null, iro)]); }
        for (let i = 0; i < N; i++) { const [a, b] = L[i], [c, d] = L[i + 1]; if (A[0] > 1e-6) { this.i.push(a, b, c); if (hypot(dr, dy) > 1e-6) this.nm.push(a, b, c); } if (B[0] > 1e-6) { this.i.push(c, b, d); this.nm.push(c, b, d); } }
        if (mae && kado.includes(j)) this.wa(A[0], A[1], mae, nn, { ...o, a0, a1, z, iro }); mae = nn;
      }
      const e = P.length - 1; if (kado.includes(0)) this.wa(P[0][0], P[0][1], [0, -1], mae && P.length === 2 ? mae : this._n(P, 0), { ...o, a0, a1, z }); if (kado.includes(e)) this.wa(P[e][0], P[e][1], [0, 1], this._n(P, e - 1), { ...o, a0, a1, z });
      return this;
    }
    _n(P, j) { const A = P[j], B = P[j + 1], l = hypot(B[0] - A[0], B[1] - A[1]) || 1; return [(B[1] - A[1]) / l, -(B[0] - A[0]) / l]; }
    wa(r, y, a, b, o = {}) { if (r < 1e-4) return this; const N = o.n || 40, a0 = o.a0 || 0, a1 = o.a1 ?? TAU, P = [], A = [], B = []; for (let i = 0; i <= N; i++) { const t = a0 + (a1 - a0) * i / N, c = cos(t), s = sin(t); P.push([r * c, y, r * s]); if (a) { A.push([a[0] * c, a[1], a[0] * s]); B.push([b[0] * c, b[1], b[0] * s]); } } return this.sen(P, { n1: a ? A : null, n2: a ? B : null, w: o.w, to: o.z !== false, iro: o.iro, k: o.k, c: o.c }); }
    futa(r, y, muki, o = {}) { const N = o.n || 40, c = this.ten([0, y, 0], [0, muki, 0], null, o.iro); let m = null; for (let i = 0; i <= N; i++) { const t = TAU * i / N, k = this.ten([r * cos(t), y, r * sin(t)], [0, muki, 0], null, o.iro); if (m !== null) { if (muki > 0) this.i.push(c, k, m); else this.i.push(c, m, k); } m = k; } return this; }
    // まっすぐな筒（上下に蓋）
    tsutsu(r, y0, y1, o = {}) { this.mawasu([[r, y0], [o.r2 ?? r, y1]], { ...o, kado: o.kado || [0, 1] }); if (!o.akeru) { this.futa(o.r2 ?? r, y1, 1, o); this.futa(r, y0, -1, o); } return this; }
    // 点の列にそった管。r は数か、t の式
    kuda(P, r, o = {}) {
      const n = o.n || 10, m = P.length, R = typeof r === 'function' ? r : () => r; let up = V.tani(V.gai(V.hiku(P[1], P[0]), abs(V.tani(V.hiku(P[1], P[0]))[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); const K = [];
      for (let i = 0; i < m; i++) { const t = V.tani(V.hiku(P[min(m - 1, i + 1)], P[max(0, i - 1)])), b = V.tani(V.gai(t, up)); up = V.tani(V.gai(b, t)); const e = R(i / (m - 1)), rr = Array.isArray(e) ? e : [e, e], L = []; for (let j = 0; j <= n; j++) { const a = TAU * j / n, c = cos(a), s = sin(a); L.push(this.ten([0, 1, 2].map(k => P[i][k] + up[k] * c * rr[0] + b[k] * s * rr[1]), [0, 1, 2].map(k => up[k] * c / rr[0] + b[k] * s / rr[1]), null, o.iro)); } K.push(L); }
      for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = K[i][j], b = K[i][j + 1], c = K[i + 1][j], d = K[i + 1][j + 1]; this.i.push(a, b, c, b, d, c); if (o.nm !== false) this.nm.push(a, b, c, b, d, c); }
      return this;
    }
    // 平らな形（x,y の点の列。反時計回り）を z へ押し出す
    oshi(P, d, o = {}) {
      const T = kiru3(P), z = d / 2, a = P.map(p => this.ten([p[0], p[1], z], [0, 0, 1], null, o.iro)), b = P.map(p => this.ten([p[0], p[1], -z], [0, 0, -1], null, o.iro)); for (const [i, j, k] of T) { this.i.push(a[i], a[j], a[k]); this.i.push(b[i], b[k], b[j]); }
      const m = P.length, N = P.map((p, i) => { const q = P[(i + 1) % m], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, 0]; }), kado = P.map((_, i) => { const x = N[(i + m - 1) % m], y = N[i]; return x[0] * y[0] + x[1] * y[1] < (o.maru ?? .7); });
      for (let i = 0; i < m; i++) { const j = (i + 1) % m, h = N[(i + m - 1) % m], g = N[j], n0 = kado[i] ? N[i] : V.tani(V.tasu(N[i], h)), n1 = kado[j] ? N[i] : V.tani(V.tasu(N[i], g)), q = [this.ten([...P[i], z], n0, null, o.iro), this.ten([...P[j], z], n1, null, o.iro), this.ten([...P[j], -z], n1, null, o.iro), this.ten([...P[i], -z], n0, null, o.iro)]; this.i.push(q[0], q[3], q[2], q[0], q[2], q[1]); if (!kado[i] || !kado[j]) this.nm.push(q[0], q[3], q[2], q[0], q[2], q[1]); if (kado[i]) this.sen([[...P[i], z], [...P[i], -z]], { n1: h, n2: N[i], w: o.w, iro: o.iro }); }
      const K = kado.map((k, i) => k ? i : -1).filter(i => i >= 0), seg = K.length ? K.map((s, x) => [s, (K[(x + 1) % K.length] - s + m - 1) % m + 1]) : [[0, m]];
      for (const [s, l] of seg) for (const f of [1, -1]) { const q = [], n = []; for (let t = 0; t <= l; t++) { q.push([...P[(s + t) % m], z * f]); n.push(N[(s + min(t, l - 1)) % m]); } this.sen(q, { n1: [0, 0, f], n2: n, w: o.w, iro: o.iro, to: !K.length }); }
      return this;
    }
    // 左右を入れかえる
    kagami() { for (let i = 0; i < this.p.length; i += 3) { this.p[i] *= -1; this.n[i] *= -1; } for (const L of [this.i, this.nm]) for (let i = 0; i < L.length; i += 3) { const t = L[i + 1]; L[i + 1] = L[i + 2]; L[i + 2] = t; } const f = v => [-v[0], v[1], v[2]]; for (const s of this.s) { s.p = s.p.map(f); if (s.n1) s.n1 = s.n1.map(f); if (s.n2) s.n2 = s.n2.map(f); } return this; }
    // できあがった網（点・向き・三角）を足す
    ami(g, iro) { const b = this.p.length / 3; for (let i = 0; i < g.p.length; i += 3) this.ten([g.p[i], g.p[i + 1], g.p[i + 2]], [g.n[i], g.n[i + 1], g.n[i + 2]], null, iro); for (const i of g.i) { this.i.push(b + i); this.nm.push(b + i); } return this; }
  }
  // 多角形を三角に切る（耳を落とす）
  const kiru3 = P => { const I = P.map((_, i) => i), o = [], s = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]); let g = 0; while (I.length > 3 && g++ < 9999) { let y = false; for (let i = 0; i < I.length; i++) { const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length]; if (s(a, b, c) <= 1e-9) continue; if (I.some(k => k !== a && k !== b && k !== c && s(a, b, k) >= 0 && s(b, c, k) >= 0 && s(c, a, k) >= 0)) continue; o.push([a, b, c]); I.splice(i, 1); y = true; break; } if (!y) break; } if (I.length === 3) o.push([I[0], I[1], I[2]]); return o; };
  // 角の丸い四角（x,y の点の列。反時計回り）
  const marukado = (w, h, r, n = 5) => { const o = [], X = w / 2 - r, Y = h / 2 - r; for (const [cx, cy, a] of [[X, -Y, -PI / 2], [X, Y, 0], [-X, Y, PI / 2], [-X, -Y, PI]]) for (let i = 0; i <= n; i++) { const t = a + PI / 2 * i / n; o.push([cx + r * cos(t), cy + r * sin(t)]); } return o; };

  // ── 距離の式から、なめらかな網を作る
  const kawa = (f, lo, hi, h) => {
    const N = [0, 1, 2].map(k => ceil((hi[k] - lo[k]) / h) + 1), [nx, ny, nz] = N, G = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), B = 4, han = h * B * .9, F = new Map();
    for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {
      const X = lo[0] + (a + 1.5) * h, Y = lo[1] + (b + 1.5) * h, Z = lo[2] + (c + 1.5) * h, v = f(X, Y, Z), chika = abs(v) < han + .3, g = chika && f.chikaku ? f.chikaku(X, Y, Z, han) : f; if (chika) F.set(at(a / B, b / B, c / B), g);
      for (let k = c; k < min(nz, c + B); k++) for (let j = b; j < min(ny, b + B); j++) for (let i = a; i < min(nx, a + B); i++) G[at(i, j, k)] = chika ? g(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h) : v;
    }
    const id = new Int32Array(nx * ny * nz).fill(-1), p = [], n = [], I = [], e = .015, muki = (x, y, z, f) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
    const K = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const g = K.map(q => G[at(i + q[0], j + q[1], k + q[2])]); let m = 0; for (const x of g) if (x < 0) m++; if (!m || m === 8) continue;
      let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of E) if (g[a] < 0 !== g[b] < 0) { const t = g[a] / (g[a] - g[b]); x += K[a][0] + (K[b][0] - K[a][0]) * t; y += K[a][1] + (K[b][1] - K[a][1]) * t; z += K[a][2] + (K[b][2] - K[a][2]) * t; c++; }
      x = lo[0] + (i + x / c) * h; y = lo[1] + (j + y / c) * h; z = lo[2] + (k + z / c) * h; const fk = F.get(at(i / B | 0, j / B | 0, k / B | 0)) || f; let q = muki(x, y, z, fk), d = fk(x, y, z); x -= q[0] * d; y -= q[1] * d; z -= q[2] * d; q = muki(x, y, z, fk); id[at(i, j, k)] = p.length / 3; p.push(x, y, z); n.push(...q);
    }
    const S = [1, nx, nx * ny]; for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, k), a = G[o] < 0; for (let d = 0; d < 3; d++) { if (a === G[o + S[d]] < 0) continue; const u = S[(d + 1) % 3], v = S[(d + 2) % 3], q = [id[o], id[o - u], id[o - u - v], id[o - v]]; if (q.some(x => x < 0)) continue; if (a) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
    return { p, n, i: I };
  };

  // ── 絵の具の式
  const ATAMA = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
float hs(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f)*2.-1.;}
`;
  const TV = ATAMA + `layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 m;layout(location=3)in vec2 u;
uniform mat4 Mo,VP,LP;out vec3 N,W;out vec4 T;out vec2 U;out vec3 L;
void main(){vec4 w=Mo*vec4(p,1.);W=w.xyz;N=mat3(Mo)*n;T=m;U=u;L=(LP*w).xyz*.5+.5;gl_Position=VP*w;}`;
  const TF = ATAMA + `in vec3 N,W;in vec4 T;in vec2 U;in vec3 L;uniform vec3 hi,eye;uniform sampler2D kg,ji;uniform float kyo,tx;uniform vec4 gra;out vec4 o;
float ka(float b){float he=4./tx;if(any(lessThan(L.xy,vec2(he)))||any(greaterThan(L.xy,vec2(1.-he)))||L.z<0.||L.z>1.)return 0.;vec2 q=L.xy*tx-.5,i=floor(q),f=q-i;float s=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){float g=texelFetch(kg,ivec2(i)+ivec2(x,y),0).r+b<L.z?1.:0.;s+=g*(x==-1?1.-f.x:x==2?f.x:1.)*(y==-1?1.-f.y:y==2?f.y:1.);}return smoothstep(.3,.7,s/9.);}
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float d=dot(n,hi),e=fwidth(d)+1e-4,c=1.-smoothstep(kyo-e,kyo+e,d);c=max(c,ka(.0006+.004*(1.-abs(d))));
float A=T.x,B=T.y;if(T.z>0.){vec3 h=normalize(hi+normalize(eye-W));float s=pow(max(dot(n,h),0.),18.),f=fwidth(s)+1e-4;float g=smoothstep(1.-T.z-f,1.-T.z+f,s)*(1.-c);A*=1.-g;}
if(T.z<0.){float g=clamp((dot(W,gra.xyz)-gra.w)*-T.z,0.,1.);A=mix(A,B,g);}
o=T.w>1.5?vec4(0,0,smoothstep(.35,.65,texture(ji,U).r),0):vec4(A,B,c,T.w>.5?texture(ji,U).r:0.);}`;
  const KV = ATAMA + `layout(location=0)in vec3 p;uniform mat4 Mo,LP;void main(){gl_Position=LP*Mo*vec4(p,1.);}`, KF = ATAMA + `out vec4 o;void main(){o=vec4(1);}`;
  const SV = ATAMA + `layout(location=0)in vec2 q;layout(location=1)in vec3 p0;layout(location=2)in vec3 p1;layout(location=3)in vec3 n0;layout(location=4)in vec3 n1;layout(location=5)in vec4 a;layout(location=6)in vec4 b;
uniform mat4 Mo,VP;uniform vec3 eye,hi;uniform vec2 res,nf;uniform float haba,yure,kaku,sho,pin;uniform int hon;uniform sampler2D fuka;
flat out vec4 A;flat out vec4 R;
float zl(vec2 s){float d=texelFetch(fuka,clamp(ivec2(s),ivec2(0),ivec2(res)-1),0).r*2.-1.;return 2.*nf.x*nf.y/(nf.x+nf.y-d*(nf.y-nf.x));}
float mi(vec2 s,float z,vec2 t,float r){float o=r+1.5;return max(zl(s),max(zl(s+t*o),zl(s-t*o)))>z*.9975-.02?1.:0.;}
float L;
float ta(float s){if(b.w<0.)return 1.+.16*ns(a.w*5.+s*L/70.);float i=min(14.,L*.3),n=min(38.,L*.42);return mix(.34,1.,smoothstep(0.,i,s*L))*mix(.14,1.,smoothstep(0.,n,(1.-s)*L))*(1.+.16*ns(a.w*5.+s*L/70.));}
vec2 yu(float s){return yure*vec2(ns(a.w*31.+s*L/44.),ns(a.w*57.+s*L/44.));}
void main(){gl_Position=vec4(2,2,2,1);A=vec4(0);R=vec4(0);
vec3 w0=(Mo*vec4(p0,1.)).xyz,w1=(Mo*vec4(p1,1.)).xyz,a0=mat3(Mo)*n0,a1=mat3(Mo)*n1,e=eye-(w0+w1)*.5;float w=a.z,ha=1.;int c=int(b.x+.5);
if(b.y<.5){float f0=dot(a0,e),f1=dot(a1,e);if(f0<=0.&&f1<=0.){if(hon<3)return;ha=.5;}else if(f0>0.&&f1>0.){w*=.52;if(c==2)c=1;}else{if(c==2)c=0;w*=mix(1.22,.84,dot(normalize(a0+a1),hi)*.5+.5);}}else if(c==2)c=0;
if(hon<2&&c!=hon)return;if(hon==2&&(c!=0||w<.6))return;if(hon<3&&b.y>2.5&&b.y<3.5)return;if(hon==3&&b.y>3.5)return;
vec3 m=b.y<.5?normalize(a0+a1+1e-5):vec3(0);float z=length(e);vec3 o=m*z*.0022;
vec4 c0=VP*vec4(w0+o,1.),c1=VP*vec4(w1+o,1.);float nr=nf.x*1.02;if(c0.w<nr&&c1.w<nr)return;if(c0.w<nr)c0=mix(c0,c1,(nr-c0.w)/(c1.w-c0.w));else if(c1.w<nr)c1=mix(c1,c0,(nr-c1.w)/(c0.w-c1.w));
L=abs(b.w)*sho;vec2 s0=(c0.xy/c0.w*.5+.5)*res,s1=(c1.xy/c1.w*.5+.5)*res;if((s0.x<-40.&&s1.x<-40.)||(s0.y<-40.&&s1.y<-40.)||(s0.x>res.x+40.&&s1.x>res.x+40.)||(s0.y>res.y+40.&&s1.y>res.y+40.))return;
vec2 t=s1-s0;float l=length(t);t=l>1e-3?t/l:vec2(1,0);vec2 y=vec2(-t.y,t.x);float dk=clamp(sqrt(pin/z),.42,1.7);
float r0=max(haba*.5*w*dk*ta(a.x),.3),r1=max(haba*.5*w*dk*ta(a.y),.3),v0=mi(s0,c0.w,y,r0),v1=mi(s1,c1.w,y,r1);
if(hon==3){v0=mix(.42,1.,v0)*ha;v1=mix(.42,1.,v1)*ha;r0=r1=haba*.5*w;}
if(kaku<1.){float g=clamp((kaku*1.6-b.z)/.6,0.,1.)*1.02-.01;v0*=step(a.x,g);v1*=step(a.y,g);}
if(v0+v1<=0.)return;s0+=yu(a.x);s1+=yu(a.y);if(hon!=3){r0=mix(-1.2,r0,v0);r1=mix(-1.2,r1,v1);}
t=s1-s0;l=length(t);t=l>1e-3?t/l:vec2(1,0);y=vec2(-t.y,t.x);float k=max(max(r0,r1),0.)+(hon==2?6.:1.6);vec2 g=mix(s0,s1,q.x*.5+.5)+t*q.x*k+y*q.y*k;A=vec4(s0,s1);R=vec4(r0,r1,hon==3?v0*b.x:c0.w,hon==3?v1*b.x:c1.w);gl_Position=vec4(g/res*2.-1.,0,1);}`;
  const SF = ATAMA + `flat in vec4 A;flat in vec4 R;uniform int hon;uniform vec2 res,nf;uniform float fuchi;uniform sampler2D fuka;out vec4 o;
float zl(vec2 s){float d=texelFetch(fuka,ivec2(s),0).r*2.-1.;return 2.*nf.x*nf.y/(nf.x+nf.y-d*(nf.y-nf.x));}
void main(){vec2 p=gl_FragCoord.xy-A.xy,b=A.zw-A.xy;float h=clamp(dot(p,b)/max(dot(b,b),1e-6),0.,1.),r=mix(R.x,R.y,h),d=length(p-b*h),z=mix(R.z,R.w,h);
if(hon==3){o=vec4(clamp(r-d+.5,0.,1.)*z);return;}
if(hon==2){if(r<.2||zl(gl_FragCoord.xy)<z*1.012+.25)discard;o=vec4(.5+(r+fuchi-d)/12.);return;}
o=vec4(.5+(r-d)/8.);}`;
  const JV = ATAMA + `layout(location=0)in vec2 q;uniform vec4 ba,uv;uniform vec2 res,muki;out vec2 U;void main(){U=mix(uv.xy,uv.zw,vec2(q.x*.5+.5,.5-q.y*.5));vec2 d=q*.5*ba.zw;d=vec2(d.x*muki.x-d.y*muki.y,d.x*muki.y+d.y*muki.x);gl_Position=vec4((ba.xy+d)/res*2.-1.,0,1);}`;
  const JF = ATAMA + `in vec2 U;uniform sampler2D ji;uniform float ko;out vec4 o;void main(){o=vec4(clamp(texture(ji,U,-.7).r*1.25,0.,1.)*ko);}`;
  const GV = ATAMA + `layout(location=0)in vec2 q;void main(){gl_Position=vec4(q,0,1);}`;
  const GF = ATAMA + `uniform sampler2D ton,sen,fuka;uniform vec2 res;uniform float a,ami,oku,toki;uniform vec4 mado,shu,shw,aki;uniform vec2 nobi;uniform vec3 mizu;uniform int suke;out vec4 o;
float ten(vec2 p,float d){if(d<.02)return 0.;vec2 c=p/a,f=fract(c)-.5,g=fract(c+.5)-.5;float r=min(length(f),length(g))*a,R=a*(d<.785?sqrt(d/6.28318):mix(.35355,.56,(d-.785)/.215));return clamp(R-r+.5,0.,1.);}
float tn(vec2 p,float d,float g){return d>.9?ten(p,d*g):d>.6?.2*g:ten(p,d*g)*.45;}
float cv(float v,float h,float e){return clamp((v-.5)*h-e+.5,0.,1.);}
float shuchu(vec2 p){if(shu.w<=0.||(p.x>aki.x&&p.y>aki.y&&p.x<aki.z&&p.y<aki.w))return 0.;vec2 d=(p-shu.xy)*vec2(1.,shw.x);float r=length(d),n=shw.y,th=(atan(d.y,d.x)/6.283185+.5)*n,c=0.;float sr=length(p-shu.xy);
for(float i=0.;i<2.;i++){float q=th+i*.5,k=mod(floor(q),n)+i*977.;if(hs(k)<shw.w)continue;float f=fract(q)-.5+(hs(k*2.3)-.5)*.5,u=shu.z*(1.+1.5*hs(k*3.1)*hs(k*5.3))*mix(3.4,1.,shu.w),w=shw.z*(.35+.9*hs(k*7.7))*smoothstep(u,u+shu.z*2.6,r),D=abs(f)/n*6.283185*sr;if(r>u)c=max(c,clamp(w*.5-D+.5,0.,1.)*min(1.,w*1.6));}return c;}
void main(){vec2 p=gl_FragCoord.xy;ivec2 i=ivec2(p);vec4 t=texelFetch(ton,i,0),s=texelFetch(sen,i,0);float k=0.;
if(mado.w>0.){vec2 d=p-mado.xy;float nq=dot(nobi,nobi);if(nq>1e-6)d-=nobi*dot(d,nobi)/nq*(1.-1./(1.+sqrt(nq)));float th=atan(d.y,d.x);k=(1.-smoothstep(mado.z*.62,mado.z,length(d)*(1.+.035*sin(th*3.+toki*.7)+.02*sin(th*7.-toki*.5))))*mado.w;}
float m=1.-k,q=1.;if(ami<1.)q=smoothstep(0.,.02,ami*1.7-(p.x/res.x*.35+(1.-p.y/res.y)*.65)-.02);
float g=m*m*q;if(aki.z>aki.x)g*=smoothstep(-24.,0.,max(max(aki.x-p.x,p.x-aki.z),max(aki.y-p.y,p.y-aki.w)));float y=mix(tn(p,t.r,g),tn(p,t.g,g),t.b);y=max(y,t.a*smoothstep(.35,1.,m)*q);y=max(y,shuchu(p)*m*(1.-step(.5,t.a)));
float e=k*4.6;y*=1.-cv(s.a,12.,k*9.);y*=1.-cv(s.b,8.,e)*q;y=max(y,cv(s.r,8.,e));
vec3 c=mix(vec3(1),vec3(.0431,.0431,.051),y);c*=mix(vec3(1),mizu,clamp(s.g*1.15,0.,1.)*k);
float al=1.;if(suke==1){float z=texelFetch(fuka,i,0).r;al=max(z<1.?1.:0.,y);}o=vec4(c*al,al);}`;

  // ── 道具の本体
  const tsukuru = () => {
    const cv = document.createElement('canvas'); let gl; try { gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false }); } catch (e) { gl = null; } if (!gl) return null;
    const pr = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); p['_' + t] = x; } gl.linkProgram(p); return p; };
    const na = p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('式：' + (gl.getShaderInfoLog(p['_' + gl.VERTEX_SHADER]) || '') + (gl.getShaderInfoLog(p['_' + gl.FRAGMENT_SHADER]) || '') + (gl.getProgramInfoLog(p) || '')); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const x = gl.getActiveUniform(p, i); u[x.name] = gl.getUniformLocation(p, x.name); } return { p, u }; };
    const moto = { t: pr(TV, TF), k: pr(KV, KF), s: pr(SV, SF), j: pr(JV, JF), g: pr(GV, GF) }, S = {}; for (const k in moto) S[k] = na(moto[k]);
    const KS = 2048, tex = (w, h, f, i, t, l) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, l); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, l); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; };
    const fb = (c, d) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return f; };
    const kgT = tex(KS, KS, gl.DEPTH_COMPONENT, gl.DEPTH_COMPONENT24, gl.UNSIGNED_INT, gl.NEAREST), kgF = fb(null, kgT); let W = 0, H = 0, tn, fk, sn, tnF, snF;
    const hiro = (w, h) => { if (w <= W && h <= H) return; W = max(W, w); H = max(H, h); cv.width = W; cv.height = H; for (const x of [tn, fk, sn]) if (x) gl.deleteTexture(x); for (const x of [tnF, snF]) if (x) gl.deleteFramebuffer(x); tn = tex(W, H, gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE, gl.NEAREST); fk = tex(W, H, gl.DEPTH_COMPONENT, gl.DEPTH_COMPONENT24, gl.UNSIGNED_INT, gl.NEAREST); sn = tex(W, H, gl.RGBA, gl.RGBA8, gl.UNSIGNED_BYTE, gl.NEAREST); tnF = fb(tn, fk); snF = fb(sn, null); };
    const kabu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, kabu); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const kaku = gl.createVertexArray(); gl.bindVertexArray(kaku); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    const jiT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, jiT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0])); const ho = gl.getExtension('EXT_texture_filter_anisotropic');
    const NS = 20;
    const senVao = () => { const b = gl.createBuffer(), v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, kabu); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (const [l, n] of [[1, 3], [2, 3], [3, 3], [4, 3], [5, 4], [6, 4]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, NS * 4, o * 4); gl.vertexAttribDivisor(l, 1); o += n; } gl.bindVertexArray(null); return { b, v, n: 0 }; };
    // 線を短く切って並べる。me で見たときの1画素の大きさに合わせる
    const naraberu = (L, eye, px, shita) => {
      const o = [], tasu = (p, n1, n2, w, c, k, jun, sd, to, iro) => {
        let l = 0; const Z = [0]; for (let i = 1; i < p.length; i++) { l += V.naga(V.hiku(p[i], p[i - 1])); Z.push(l); } if (l < 1e-5) return; const mk = V.naga(V.hiku(p[p.length >> 1], eye)) || 1, lp = l / (mk * px) * (to ? -1 : 1);
        for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], d = Z[i] - Z[i - 1]; if (d < 1e-6) continue; const z = min(V.naga(V.hiku(a, eye)), V.naga(V.hiku(b, eye)), V.naga(V.hiku(V.maze(a, b, .5), eye))), n = min(240, ceil(d / max(z * px * 7, .012))), na = n1 ? n1[i - 1] : [0, 0, 0], nb = n2 ? n2[i - 1] : [0, 0, 0]; for (let q = 0; q < n; q++) { const s = V.maze(a, b, q / n), t = V.maze(a, b, (q + 1) / n); o.push(...s, ...t, ...na, ...nb, (Z[i - 1] + d * q / n) / l, (Z[i - 1] + d * (q + 1) / n) / l, w, sd, shita ? iro : c, k, jun, lp); } }
      };
      for (const s of L) {
        if (!shita) { if (s.k !== 3) tasu(s.p, s.n1, s.n2, s.w, s.c, s.k, s.jun, s.sd, s.to); continue; }
        if (s.k === 4) continue; const ur = s.k === 0;
        if (s.p.length === 2 && s.k !== 3) { const d = V.hiku(s.p[1], s.p[0]), l = V.naga(d), e = min(.09, 26 * px * V.naga(V.hiku(s.p[0], eye)) / l) * (.5 + (s.sd % 1)); for (const [x, y, a] of [[e, e * .7, .9], [e * .4, e * 1.3, .55]]) tasu([V.maze(s.p[0], s.p[1], -x), V.maze(s.p[0], s.p[1], 1 + y)], ur ? s.n1 : null, ur ? s.n2 : null, .9, 0, ur ? 0 : 1, s.jun, s.sd + x * 50, false, a); }
        else { tasu(s.p, ur ? s.n1 : null, ur ? s.n2 : null, s.k === 3 ? s.w : .9, 0, ur ? 0 : s.k === 3 ? 3 : 1, s.jun, s.sd, s.to, s.k === 3 ? s.u ?? .8 : .85); if (s.to) tasu(s.p, ur ? s.n1 : null, ur ? s.n2 : null, .8, 0, ur ? 0 : 1, s.jun, s.sd + 9.3, s.to, .5); }
      }
      return new Float32Array(o);
    };
    // なめらかな面の、見え方の境（目から見て表と裏が入れかわる所）を、線につなぐ
    const rinkaku = (K, eye, px) => {
      const { P, N, G } = K, n = P.length / 3, g = K._g || (K._g = new Float32Array(n)); for (let i = 0; i < n; i++) { const a = i * 3; g[i] = N[a] * (eye[0] - P[a]) + N[a + 1] * (eye[1] - P[a + 1]) + N[a + 2] * (eye[2] - P[a + 2]); }
      const H = new Map(), Q = [], E = [], ten = (a, b) => { const lo = min(a, b), hi = max(a, b), k = lo * 1048576 + hi; let i = H.get(k); if (i === undefined) { const t = g[lo] / (g[lo] - g[hi]), x = lo * 3, y = hi * 3; i = Q.length; H.set(k, i); Q.push([P[x] + (P[y] - P[x]) * t, P[x + 1] + (P[y + 1] - P[x + 1]) * t, P[x + 2] + (P[y + 2] - P[x + 2]) * t]); E.push([]); } return i; };
      for (let i = 0; i < G.length; i += 3) { const a = G[i], b = G[i + 1], c = G[i + 2], x = g[a] > 0, y = g[b] > 0, z = g[c] > 0; if (x === y && y === z) continue; const q = []; if (x !== y) q.push(ten(a, b)); if (y !== z) q.push(ten(b, c)); if (z !== x) q.push(ten(c, a)); if (q.length === 2 && q[0] !== q[1]) { E[q[0]].push(q[1]); E[q[1]].push(q[0]); } }
      const o = [], mita = new Uint8Array(Q.length), hashi = [...Q.keys()].filter(i => E[i].length === 1); for (const s of [...hashi, ...Q.keys()]) { if (mita[s]) continue; const L = [s]; mita[s] = 1; let c = s, to = false; for (;;) { const t = E[c].find(x => !mita[x]); if (t === undefined) { to = L.length > 4 && E[c].includes(s); break; } mita[t] = 1; L.push(t); c = t; } if (L.length < 3) continue; let p = L.map(i => Q[i]); if (to) p.push(p[0]);
        const h = V.naga(V.hiku(p[p.length >> 1], eye)) * px * 3.2; const q = [p[0]]; for (let i = 1; i < p.length - 1; i++) if (V.naga(V.hiku(p[i], q[q.length - 1])) > h) q.push(p[i]); q.push(p[p.length - 1]); p = q; for (let r = 0; r < 2; r++) p = p.map((v, i) => i && i < p.length - 1 ? [0, 1, 2].map(k => v[k] * .5 + (p[i - 1][k] + p[i + 1][k]) * .25) : v);
        let l = 0; for (let i = 1; i < p.length; i++) l += V.naga(V.hiku(p[i], p[i - 1])); if (l < h * 3) continue; const e = p[0]; o.push({ p, w: K.rw ?? 1.1, c: 0, k: 2, to, jun: ((e[0] * 7.3 + e[1] * 3.1 + e[2] * 5.7) % 1 + 1) % 1 * .6, sd: abs(floor(e[0] * 2) * 3.7 + floor(e[2] * 2) * 1.9) % 91 }); }
      return o;
    };
    // 形を、GPU に上げる
    const ageru = k => { const n = k.p.length / 3, a = new Float32Array(n * 12); for (let i = 0; i < n; i++) { const o = i * 12; for (let j = 0; j < 3; j++) { a[o + j] = k.p[i * 3 + j]; a[o + 3 + j] = k.n[i * 3 + j]; } for (let j = 0; j < 4; j++) a[o + 6 + j] = k.m[i * 4 + j]; a[o + 10] = k.u[i * 2]; a[o + 11] = k.u[i * 2 + 1]; }
      const v = gl.createVertexArray(), b = gl.createBuffer(), e = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); let o = 0; for (const [l, c] of [[0, 3], [1, 3], [2, 4], [3, 2]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 48, o * 4); o += c; } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(k.i), gl.STATIC_DRAW); gl.bindVertexArray(null);
      // なめらかな面だけの点を、別に持つ
      const id = new Map(), P = [], N = [], G = []; for (const i of k.nm) { let j = id.get(i); if (j === undefined) { j = P.length / 3; id.set(i, j); P.push(k.p[i * 3], k.p[i * 3 + 1], k.p[i * 3 + 2]); N.push(k.n[i * 3], k.n[i * 3 + 1], k.n[i * 3 + 2]); } G.push(j); }
      return { v, n: k.i.length, s: k.s, P: new Float32Array(P), N: new Float32Array(N), G: new Uint32Array(G), rw: k.rw, su: senVao(), sh: senVao(), ru: senVao(), rs: senVao(), me: null }; };
    const tsumeru = (x, d, use) => { gl.bindBuffer(gl.ARRAY_BUFFER, x.b); gl.bufferData(gl.ARRAY_BUFFER, d, use); x.n = d.length / NS; };
    const u = (s, o) => { for (const k in o) { const l = s.u[k], v = o[k]; if (l === undefined) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); else gl['uniform' + v.length + 'fv'](l, v); } }, ui = (s, k, v) => s.u[k] !== undefined && gl.uniform1i(s.u[k], v);
    const T = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

    // 場を1枚に描く。ba {mono:[{k,m}], hi, kc, kr, ji:[…]}  me {eye, at, ty, near, far, sx, sy}  o {w,h,a,haba,…}
    const egaku = (ba, me, o) => {
      const w = round(o.w), h = round(o.h); hiro(w, h); const as = w / h, n = me.near || 4, f = me.far || 6000, hi = V.tani(ba.hi), VP = M.x(M.en(me.ty, as, n, f, me.sx || 0, me.sy || 0), M.miru(me.eye, me.at, me.up || [0, 1, 0])), px = 2 * me.ty / h, up = abs(hi[1]) > .95 ? [0, 0, 1] : [0, 1, 0];
      const LP = M.x(M.hira(ba.kr, 1, ba.kr * 6), M.miru(V.tasu(ba.kc, V.bai(hi, ba.kr * 3)), ba.kc, up)), zen = ba.mono.filter(x => x.k && !x.nai && (!o.dake || o.dake.includes(x))), mono = zen.filter(x => !x.kasane), kasane = zen.filter(x => x.kasane);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
      // 影
      const kk = mono.map(x => x.m.join()).join('|') + LP.join(); if (kabuKage.ba !== ba || kabuKage.k !== kk) { kabuKage.ba = ba; kabuKage.k = kk; gl.bindFramebuffer(gl.FRAMEBUFFER, kgF); gl.viewport(0, 0, KS, KS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(S.k.p); u(S.k, { LP }); for (const x of mono) { if (x.kagenashi) continue; u(S.k, { Mo: x.m }); gl.bindVertexArray(x.k.v); gl.drawElements(gl.TRIANGLES, x.k.n, gl.UNSIGNED_INT, 0); } }
      // 濃さ
      gl.bindFramebuffer(gl.FRAMEBUFFER, tnF); gl.viewport(0, 0, w, h); const so = o.sora || ba.sora || [0, 0]; gl.clearColor(so[0], so[1], 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(S.t.p); T(0, kgT); T(1, jiT); ui(S.t, 'kg', 0); ui(S.t, 'ji', 1); u(S.t, { VP, LP, hi, eye: me.eye, kyo: ba.kyo ?? .12, tx: KS, gra: ba.gra || [0, 0, 0, 0] }); for (const x of mono) { u(S.t, { Mo: x.m }); gl.bindVertexArray(x.k.v); gl.drawElements(gl.TRIANGLES, x.k.n, gl.UNSIGNED_INT, 0); }
      if (kasane.length) { gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.colorMask(false, false, true, false); for (const x of kasane) { u(S.t, { Mo: x.m }); gl.bindVertexArray(x.k.v); gl.drawElements(gl.TRIANGLES, x.k.n, gl.UNSIGNED_INT, 0); } gl.colorMask(true, true, true, true); gl.disable(gl.BLEND); gl.depthMask(true); }
      // 線
      for (const x of mono) { const e = M.modosu(x.m, me.eye), kg = [round(e[0] / 3), round(e[1] / 3), round(e[2] / 3), round(px * 1e5)].join(); if (x.k.me !== kg) { x.k.me = kg; tsumeru(x.k.su, naraberu(x.k.s, e, px, false), gl.STATIC_DRAW); tsumeru(x.k.sh, naraberu(x.k.s, e, px, true), gl.STATIC_DRAW); }
        const kr = e.map(v => v.toFixed(3)).join() + px; if (x.k.G.length && x.k.mr !== kr) { x.k.mr = kr; const L = rinkaku(x.k, e, px); tsumeru(x.k.ru, naraberu(L, e, px, false), gl.DYNAMIC_DRAW); tsumeru(x.k.rs, naraberu(L, e, px, true), gl.DYNAMIC_DRAW); } }
      gl.bindFramebuffer(gl.FRAMEBUFFER, snF); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.useProgram(S.s.p); T(0, fk); ui(S.s, 'fuka', 0);
      const pin = o.pin || V.naga(V.hiku(me.eye, me.at)); u(S.s, { VP, eye: me.eye, hi, res: [w, h], nf: [n, f], haba: o.haba || 2.4, yure: o.yure ?? .5, kaku: o.sumi ?? 1, sho: 1, pin, fuchi: o.fuchi ?? 2 });
      const hiku = (hon, k) => { ui(S.s, 'hon', hon); for (const x of mono) { u(S.s, { Mo: x.m }); for (const y of k) { const d = x.k[y]; if (!d.n) continue; gl.bindVertexArray(d.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, d.n); } } };
      gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.colorMask(true, false, false, false); hiku(0, ['su', 'ru']); gl.colorMask(false, false, true, false); hiku(1, ['su']); if (o.fuchi !== 0) { gl.colorMask(false, false, false, true); hiku(2, ['su', 'ru']); }
      if (o.mado && o.mado[3] > 0) {
        gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.colorMask(false, true, false, false); u(S.s, { haba: o.shaba || 1.7, yure: (o.yure ?? .5) * 1.7, kaku: 1 }); hiku(3, ['sh', 'rs']);
        if (ba.ji) { gl.useProgram(S.j.p); T(1, jiT); ui(S.j, 'ji', 1); gl.bindVertexArray(kaku); for (const j of ba.ji) { const q = M.p(M.miru(me.eye, me.at, me.up || [0, 1, 0]), j.m ? M.p(j.m(), j.p) : j.p); if (q[2] > -n) continue; const tx = q[0] / -q[2] / (me.ty * as) + (me.sx || 0), ty = q[1] / -q[2] / me.ty + (me.sy || 0), hh = j.h * (o.jiB || 1), ww = hh * j.as; u(S.j, { ba: [(tx * .5 + .5) * w + (j.dx || 0) * hh, (ty * .5 + .5) * h + (j.dy || 0) * hh, ww, hh], uv: j.uv, res: [w, h], muki: [cos(j.a || 0), sin(j.a || 0)], ko: j.ko ?? 1 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      }
      // 1枚にまとめる
      gl.disable(gl.BLEND); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(S.g.p); T(0, tn); T(1, sn); T(2, fk); ui(S.g, 'ton', 0); ui(S.g, 'sen', 1); ui(S.g, 'fuka', 2); ui(S.g, 'suke', o.suke ? 1 : 0);
      u(S.g, { res: [w, h], a: o.a || 8, ami: o.ami ?? 1, toki: o.toki || 0, mado: o.mado || [0, 0, 1, 0], shu: o.shu || [0, 0, 1, 0], shw: o.shw || [1, 100, 2, .5], aki: o.aki || [0, 0, 0, 0], nobi: o.nobi || [0, 0], mizu: [158 / 255, 216 / 255, 234 / 255] }); gl.bindVertexArray(kaku); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
      return [cv, 0, H - h, w, h];
    };
    const kabuKage = {};
    const jiIreru = c => { gl.bindTexture(gl.TEXTURE_2D, jiT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (ho) gl.texParameterf(gl.TEXTURE_2D, ho.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(ho.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); };
    const X = { gl, cv, ageru, egaku, jiIreru, ochita: null }; cv.addEventListener('webglcontextlost', () => X.ochita && X.ochita()); return X;
  };
  // 3次元の点が、絵の中のどこに来るか（左上が 0,0。0..1）
  const doko = (p, me, as) => { const q = M.p(M.miru(me.eye, me.at, me.up || [0, 1, 0]), p); return [(q[0] / -q[2] / (me.ty * as) + (me.sx || 0)) * .5 + .5, .5 - (q[1] / -q[2] / me.ty + (me.sy || 0)) * .5, -q[2]]; };
  const kamae = (eye, at, p, haba, W, H, X, Y, px, moto) => { const q = M.p(M.miru(eye, at, [0, 1, 0]), p), z = -q[2], z0 = moto ? -M.p(M.miru(moto, at, [0, 1, 0]), p)[2] : z, ty = haba * H / (2 * z0 * px), as = W / H; return { eye, at, ty, sx: X / W * 2 - 1 - q[0] / (z * ty * as), sy: 1 - 2 * Y / H - q[1] / (z * ty) }; };
  // 画面の点から、高さ y の面の上の点へ
  const ate = (me, as, x, y, taka) => { const f = V.tani(V.hiku(me.at, me.eye)), r = V.tani(V.gai(f, [0, 1, 0])), u = V.gai(r, f), a = (x * 2 - 1 - (me.sx || 0)) * me.ty * as, b = (1 - y * 2 - (me.sy || 0)) * me.ty, d = V.tasu(V.tasu(V.bai(r, a), V.bai(u, b)), f); if (d[1] > -1e-4) return null; const t = (taka - me.eye[1]) / d[1]; return V.tasu(me.eye, V.bai(d, t)); };
  window.PEN = { V, M, Kata, tane, kawa, marukado, tsukuru, doko, kamae, ate };
})();
