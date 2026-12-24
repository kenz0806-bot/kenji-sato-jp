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
  susumu(dt, c = 72, modori = 74, nebari = .9, gen = 3.2) {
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

/* 乗って、沈んで、跳ぶもの。y は底の高さ（平らな網が 0）。深さ d で折り返したものは、高さ d まで跳ぶ。tome なら、そのいちばん高い所で止まる（s は、マイナスなら宙の高さ） */
export class Noru {
  constructor(o = {}) { Object.assign(this, { y: 0, v: 0, s: 1.5, jou: 'yasumi', on: true, fukasa: 0, takasa: 0 }, o); }   // s は重みでの沈み
  otosu(h) { this.jou = 'kuu'; this.nobori = false; this.y = h; this.v = 0; this.on = false; this.hazumu = 0; }
  osu(d) { this.jou = 'osu'; this.d = d; this.on = true; }                                       // 指で d まで
  hanasu(d) { this.shizumu(Math.max(d, -this.y)); }                                              // d まで沈みきってから、d だけ跳ぶ
  /* tameru は、沈みきった所でとどまる秒 */
  shizumu(d) { this.d = d; this.jou = 'shizumi'; this.on = true; this.t = 0; this.y0 = this.y; this.v0 = Math.min(0, this.v); this.naga = Math.max(.04, 1.5 * (d + this.y) / Math.max(-this.v0, sokudo(d) * .55)); }
  susumu(dt) { const n = Math.max(1, Math.ceil(dt * 240)), s = dt / n; for (let i = 0; i < n; i++) this.ippo(s); return this.jou !== 'yasumi'; }
  ippo(s) {
    const q = this;
    if (q.jou === 'kuu') {                                       // 空の上
      q.y += q.v * s - G * s * s / 2; q.v -= G * s; q.takasa = Math.max(q.takasa, q.y);
      if (q.tome && q.nobori && q.v <= 0) { q.v = 0; q.nobori = false; q.jou = 'uke'; q.on = true; return; }
      if (q.v < 0 && q.y <= 0) { q.on = true; if (q.hazumu) { const d = q.hazumu; q.hazumu = 0; q.shizumu(d); } else q.jou = 'uke'; }
    } else if (q.jou === 'shizumi') {                            // ちょうど d の深さで、止まる
      q.t += s; const t = Math.min(1, q.t / q.naga), u = 1 - t, y = (1 + 2 * t) * u * u * q.y0 + t * u * u * q.v0 * q.naga - t * t * (3 - 2 * t) * q.d; q.v = (y - q.y) / s; q.y = y;
      if (t === 1) { q.y = -q.d; q.v = 0; q.t = 0; q.fukasa = q.d; q.jou = q.tameru ? 'tamaru' : 'agari'; }
    } else if (q.jou === 'tamaru') { q.t += s; if (q.t >= q.tameru) { q.t = q.tameru = 0; q.jou = 'agari'; }
    } else if (q.jou === 'agari') {                              // 網に押されて、平らな高さまで
      q.t += s; const w = sokudo(q.d) / q.d, k = q.t * w; if (k < Math.PI / 2) { q.y = -q.d * Math.cos(k); q.v = q.d * w * Math.sin(k); } else { q.y = 0; q.v = sokudo(q.d); q.jou = 'kuu'; q.nobori = true; q.on = false; q.takasa = 0; }
    } else if (q.jou === 'osu') { q.v += (190 * (-q.d - q.y) - 27 * q.v) * s; q.y += q.v * s; }  // 指についてくる
    else if (q.jou === 'uke') { q.v += (-92 * (q.y + q.s) - 11.4 * q.v) * s; q.y += q.v * s; if (Math.abs(q.v) < .05 && Math.abs(q.y + q.s) < .012) { q.y = -q.s; q.v = 0; q.jou = 'yasumi'; } }   // 受けとめて、静まる
  }
}

/* 網を、手前で切った断面で描く（2D）。いちばん手前の1本だけ太い。沈んだ深さが、そのまま見える */
export function egaku(x, ami, o) {
  const { W, H, u, y0, cx, fu, D, kiri } = o, { nx, nz, m, w, d, h } = ami, c = Math.cos(fu), n = Math.sin(fu), P = o.P || (o.P = new Float32Array(nx * nz * 2)), J = Math.round((kiri + d / 2) / m);
  for (let j = 0, k = 0; j <= J; j++) { const Z = j * m - d / 2 - kiri; for (let i = 0; i < nx; i++, k++) { const Y = h[k], s = u * D / (D - Y * n - Z * c); P[k * 2] = cx + s * (i * m - w / 2); P[k * 2 + 1] = y0 - s * (Y * c - Z * n); } }
  const sen = j => { let k = j * nx * 2; x.beginPath(); x.moveTo(P[k], P[k + 1]); for (let i = 1; i < nx - 1; i++) { k += 2; x.quadraticCurveTo(P[k], P[k + 1], (P[k] + P[k + 2]) / 2, (P[k + 1] + P[k + 3]) / 2); } x.stroke(); };
  x.clearRect(0, 0, W, H); x.lineJoin = 'round'; x.strokeStyle = '#0A4EA0';
  for (let j = J % 2; j < J; j += 2) { const t = j / J; x.globalAlpha = .08 + .62 * t * t; x.lineWidth = .8 + .5 * t; sen(j); }
  x.lineWidth = .9; for (let j = J % 2; j < J; j += 2) { const t = (j + 1) / J; x.globalAlpha = .05 + .3 * t * t; x.beginPath(); for (let i = (nx >> 1) % 5; i < nx; i += 5) { let k = (j * nx + i) * 2; x.moveTo(P[k], P[k + 1]); k += nx * 2; x.lineTo(P[k], P[k + 1]); k += nx * 2; x.lineTo(P[k], P[k + 1]); } x.stroke(); }
  x.globalAlpha = 1; x.lineWidth = o.futo || 3; sen(J);
}
