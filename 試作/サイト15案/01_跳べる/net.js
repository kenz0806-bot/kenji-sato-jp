// 網。糸の高さを波の式で進める。長さの単位は「行」（1行＝画面の --u）
export const G = 75;                                             // 6行ぶん落ちるのに 0.4秒

/* 沈んで跳ぶものの、決まった形。深さと高さは、いつも同じ d */
export const nagasa = d => Math.sqrt(2 * d / G);                 // d だけ跳び上がる（落ちる）のにかかる秒
export const sokudo = d => Math.sqrt(2 * d * G);                 // d の深さから離れるときの速さ

export class Ami {
  constructor(w = 40, d = 20, m = .5) {
    Object.assign(this, { w, d, m, nx: Math.round(w / m) + 1, nz: Math.round(d / m) + 1 });
    const n = this.nx * this.nz; this.h = new Float32Array(n); this.v = new Float32Array(n); this.a = new Float32Array(n);
    this.oshi = [];                                              // 乗っているもの {x,z,hw,hd,y,vy,on}
    this.yubi = [];                                              // 指の跡 {x,z,r,f}
    this.haya = 0;
  }
  /* 乗っているものより上へは出られない。角は丸く受ける */
  osaeru(v) {
    const { nx, nz, m, w, d, h } = this;
    for (const o of this.oshi) {
      if (!o.on) continue; const R = .9, i0 = Math.max(1, Math.ceil((o.x - o.hw - R + w / 2) / m)), i1 = Math.min(nx - 2, Math.floor((o.x + o.hw + R + w / 2) / m)), j0 = Math.max(1, Math.ceil((o.z - o.hd - R + d / 2) / m)), j1 = Math.min(nz - 2, Math.floor((o.z + o.hd + R + d / 2) / m));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = Math.max(0, Math.abs(i * m - w / 2 - o.x) - o.hw), dz = Math.max(0, Math.abs(j * m - d / 2 - o.z) - o.hd), r2 = dx * dx + dz * dz; if (r2 > R * R) continue;
        const k = j * nx + i, y = o.y + r2 * .55; if (h[k] > y) { h[k] = y; if (v && v[k] > o.vy) v[k] = o.vy; }
      }
    }
  }
  /* dt 秒すすめる。c は波の速さ、modori は平らに戻る強さ */
  susumu(dt, c = 72, modori = 74, nebari = .9, gen = 2.6) {
    const N = Math.max(1, Math.min(24, Math.ceil(dt * c / this.m / .62))), s = dt / N, { nx, nz, h, v, a, m, w, d } = this, k2 = c * c / m / m, nu = nebari / m / m;
    let saidai = 0;
    for (let n = 0; n < N; n++) {
      for (let j = 1; j < nz - 1; j++) for (let k = j * nx + 1, e = k + nx - 2; k < e; k++)
        a[k] = k2 * (h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx] - 4 * h[k]) + nu * (v[k - 1] + v[k + 1] + v[k - nx] + v[k + nx] - 4 * v[k]) - gen * v[k] - modori * h[k];
      for (const y of this.yubi) { if (!y.f) continue; const i0 = Math.max(1, Math.floor((y.x - y.r * 2 + w / 2) / m)), i1 = Math.min(nx - 2, Math.ceil((y.x + y.r * 2 + w / 2) / m)), j0 = Math.max(1, Math.floor((y.z - y.r * 2 + d / 2) / m)), j1 = Math.min(nz - 2, Math.ceil((y.z + y.r * 2 + d / 2) / m)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (i * m - w / 2 - y.x) / y.r, Z = (j * m - d / 2 - y.z) / y.r; a[j * nx + i] -= y.f * Math.exp(-X * X - Z * Z); } }
      for (let j = 1; j < nz - 1; j++) for (let k = j * nx + 1, e = k + nx - 2; k < e; k++) { v[k] += a[k] * s; h[k] += v[k] * s; }
      this.osaeru(v);
    }
    for (let k = 0; k < v.length; k += 3) { const q = v[k] < 0 ? -v[k] : v[k]; if (q > saidai) saidai = q; }
    return this.haya = saidai;
  }
  /* 揺れがおさまったあとの形を、すぐに求める */
  shizumeru(n = 160, c = 72, modori = 74) {
    const { nx, nz, h, m } = this, b = 4 + modori * m * m / c / c; this.v.fill(0);
    for (let t = 0; t < n; t++) { for (let j = 1; j < nz - 1; j++) for (let k = j * nx + 1, e = k + nx - 2; k < e; k++) h[k] += 1.86 * ((h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx]) / b - h[k]); this.osaeru(); }
    for (let t = 0; t < 12; t++) { for (let j = 1; j < nz - 1; j++) for (let k = j * nx + 1, e = k + nx - 2; k < e; k++) h[k] = (h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx]) / b; this.osaeru(); }
  }
  /* 倍の細かさの面にする。out は [高さ, x の傾き, z の傾き] の並び */
  men(out) {
    const { nx, nz, h, m } = this, NX = nx * 2 - 1, NZ = nz * 2 - 1, g = this.g || (this.g = new Float32Array(NX * nz * 2)), E = (i, n) => i < 0 ? 0 : i >= n ? n - 1 : i;
    for (let j = 0, o = 0; j < nz; j++) for (let i = 0; i < NX; i++, o += 2) {
      const p = i >> 1, r = j * nx, A = h[r + E(p - 1, nx)], B = h[r + p], C = h[r + E(p + 1, nx)];
      if (i & 1) { const D = h[r + E(p + 2, nx)]; g[o] = (A + 23 * B + 23 * C + D) / 48; g[o + 1] = (-A - 5 * B + 5 * C + D) / 8 / m; } else { g[o] = (A + 4 * B + C) / 6; g[o + 1] = (C - A) / 2 / m; }
    }
    for (let j = 0, o = 0; j < NZ; j++) {
      const p = j >> 1, R = NX * 2, a = E(p - 1, nz) * R, b = p * R, c = E(p + 1, nz) * R, d = E(p + 2, nz) * R, odd = j & 1;
      for (let i = 0; i < NX; i++, o += 3) { const q = i * 2, A = g[a + q], B = g[b + q], C = g[c + q], A1 = g[a + q + 1], B1 = g[b + q + 1], C1 = g[c + q + 1];
        if (odd) { const D = g[d + q], D1 = g[d + q + 1]; out[o] = (A + 23 * B + 23 * C + D) / 48; out[o + 1] = (A1 + 23 * B1 + 23 * C1 + D1) / 48; out[o + 2] = (-A - 5 * B + 5 * C + D) / 8 / m; } else { out[o] = (A + 4 * B + C) / 6; out[o + 1] = (A1 + 4 * B1 + C1) / 6; out[o + 2] = (C - A) / 2 / m; } }
    }
    return out;
  }
  /* (x,z) の高さ */
  takasa(x, z) {
    const { nx, nz, m, w, d, h } = this, i = Math.max(0, Math.min(nx - 1.001, (x + w / 2) / m)), j = Math.max(0, Math.min(nz - 1.001, (z + d / 2) / m)), a = i | 0, b = j | 0, u = i - a, t = j - b, k = b * nx + a;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - t) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * t;
  }
}

/* 乗って、沈んで、跳ぶもの。y は底の高さ（平らな網が 0） */
export class Noru {
  constructor(o = {}) { Object.assign(this, { y: 0, v: 0, s: 1.5, jou: 'yasumi', on: true, fukasa: 0, takasa: 0 }, o); }   // s は重みでの沈み
  otosu(h, v = 0) { this.jou = 'kuu'; this.y = h; this.v = v; this.on = false; this.hazumu = false; }
  /* 触れた所から d まで沈んで、d だけ跳ぶ */
  osu(d) { this.jou = 'osu'; this.d = d; this.on = true; }
  hanasu(d) { this.jou = 'tobu'; this.d = Math.max(d || 0, -this.y, this.min || 0); this.on = true; const w = sokudo(this.d) / this.d; this.w = w; this.ph = Math.asin(Math.max(-1, Math.min(1, this.y / this.d))); if (this.v < 0 || -this.y < this.d * .98) { this.mukau = true; } else this.mukau = false; }
  susumu(dt) {
    const n = Math.max(1, Math.ceil(dt * 240)), s = dt / n;
    for (let i = 0; i < n; i++) this.ippo(s);
    return this.jou !== 'yasumi';
  }
  ippo(s) {
    const q = this;
    if (q.jou === 'kuu') { q.v -= G * s; q.y += q.v * s; if (q.v < 0 && q.y <= 0) { q.on = true; q.hayasa = -q.v; if (q.hazumu) { q.d = q.hazumu; q.hazumu = 0; q.jou = 'tobu'; q.mukau = true; } else q.jou = 'uke'; q.tsuita && q.tsuita(q); } }
    else if (q.jou === 'osu') { const a = 190 * (-q.d - q.y) - 27 * q.v; q.v += a * s; q.y += q.v * s; }        // 指についてくる
    else if (q.jou === 'tobu') {                                                                             // 深さ d で折り返して、離れる
      const w = sokudo(q.d) / q.d;
      if (q.mukau) { const a = Math.max(0, q.d + q.y), t = Math.max(6, w * 1.15); q.v = Math.min(q.v, 0); const m = -Math.sqrt(Math.max(0, a * (2 * q.d - a))) * w - .4; q.v += (m - q.v) * Math.min(1, s * (Math.abs(q.v) > Math.abs(m) ? 60 : 26)); q.y += q.v * s; if (q.y <= -q.d * .985 || q.v > -.45) { q.y = Math.max(q.y, -q.d); q.mukau = false; q.fukasa = -q.y; } }
      else { q.v = Math.sqrt(Math.max(0, q.d * q.d - q.y * q.y)) * w + .6; q.y += q.v * s; if (q.y >= 0) { q.y = 0; q.v = sokudo(q.d); q.jou = 'kuu'; q.on = false; q.hanareta && q.hanareta(q); } }
    }
    else if (q.jou === 'uke') { const a = -92 * (q.y + q.s) - 11.4 * q.v; q.v += a * s; q.y += q.v * s; if (Math.abs(q.v) < .05 && Math.abs(q.y + q.s) < .012) { q.y = -q.s; q.v = 0; q.jou = 'yasumi'; } }
    if (q.jou === 'kuu') q.takasa = Math.max(q.takasa, q.y);
  }
}

/* 平らな紙の上に、網を線だけで描く（2D）。箱 hako の後ろの糸は隠し、手前の糸は箱の縁に重ねる */
export function egaku(x, ami, o) {
  const { W, H, u, y0, cx, fu, D, hako } = o, { nx, nz, m, w, d, h } = ami, c = Math.cos(fu), n = Math.sin(fu), P = o.P || (o.P = new Float32Array(nx * nz * 2));
  for (let j = 0, k = 0; j < nz; j++) { const Z = j * m - d / 2; for (let i = 0; i < nx; i++, k++) { const Y = h[k], s = u * D / (D - Y * n - Z * c); P[k * 2] = cx + s * (i * m - w / 2); P[k * 2 + 1] = y0 - s * (Y * c - Z * n); } }
  x.clearRect(0, 0, W, H); x.lineJoin = 'round';
  const koi = j => Math.pow(Math.sin(Math.PI * (j + 1.2) / (nz + 1.4)), .7), hen = (a, b) => {
    for (let j = a; j <= b; j += 2) { const f = koi(j); x.globalAlpha = f * (.34 + .5 * j / nz); x.lineWidth = .9 + .7 * j / nz; x.beginPath(); let k = j * nx * 2; x.moveTo(P[k], P[k + 1]); for (let i = 1; i < nx - 1; i++) { k += 2; x.quadraticCurveTo(P[k], P[k + 1], (P[k] + P[k + 2]) / 2, (P[k + 1] + P[k + 3]) / 2); } x.stroke(); }
    x.lineWidth = .9; for (let j = a; j < b; j += 2) { x.globalAlpha = (koi(j) + koi(j + 2)) * .2; x.beginPath(); for (let i = (nx >> 1) % 5; i < nx; i += 5) { let k = (j * nx + i) * 2; x.moveTo(P[k], P[k + 1]); k += nx * 2; x.lineTo(P[k], P[k + 1]); k += nx * 2; x.lineTo(P[k], P[k + 1]); } x.stroke(); }
  };
  x.strokeStyle = '#0A4EA0'; const naka = (nz >> 1) & ~1; hen(0, naka); if (hako) x.clearRect(hako[0], hako[1], hako[2], hako[3]); hen(naka, nz - 1); x.globalAlpha = 1;
}
