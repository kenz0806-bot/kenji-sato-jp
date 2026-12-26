// nuno.js ── のれんの部品（WebGL2。外部の部品は使わない）
//
// 使い方
//   import { nuno } from './nuno.js';
//   const n = nuno(canvas, {
//     heya: [{ hi:[.05,.065,.09] }, { hi:[4.4,4.1,3.7] }],   // 部屋の光。手前から順に（haku:1 で、まっ白な間）
//     noren: [{ na:'ai', maku:5, haba:4, take:1.55, saki:.42, takasa:1.83, iro:'ai',
//               some:(c, w, h, m) => { …白で描いた所が染まらない。m は 1m の px… } }] });
//   if (!n) …              WebGL2 が使えないときは null。呼ぶ側で、動かない版を見せる
//   n.me                   見る位置 { x, y, z, yaw, pitch, f, sx, sy }（m とラジアン。f は画面の高さを1とした焦点距離）
//   n.karada               くぐる体 { x, y, z, vz, haba, on }（on:1 で、布が左右に押される）
//   n.te(x, y, osu)        触る（canvas の中の座標。n.te(null) で離す）
//   n.noren.ai             のれん1つの状態 { kaze, mieru, zure, … }。someru() で字を描き直す
//   n.tick(dt)             時間を進めて描く　n.resize()　n.dispose()
//
// しくみ：布は1枚ごとに質点の格子（ばね・重さ・風）。描くときに、なめらかな曲面に直し、
// 麻の糸・染めむら・縫い目・裏からの光を、画素ごとに計算する。字は 2D の canvas に描いて、布に写す。

// ───────────────────────── 染め色（光を線形にした値。han＝表で返す色、suke＝裏から透ける色）
export const IRO = {
  asa:   { han: [.62, .575, .49], suke: [.60, .555, .46] },       // 染めていない麻
  shiro: { han: [.78, .77, .73], suke: [.70, .685, .63] },        // 晒した麻
  ai:    { han: [.0055, .015, .050], suke: [.0016, .0255, .122] },  // 藍（光がいちばん通る所で #0A4EA0）
  sumi:  { han: [.011, .011, .012], suke: [.013, .012, .012] },   // 墨
  benga: { han: [.075, .013, .009], suke: [.150, .0125, .0065] },   // 弁柄
  koke:  { han: [.024, .031, .017], suke: [.040, .056, .022] },   // 苔
};

const PI = Math.PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const nameraka = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const tani = v => { const l = Math.hypot(...v); return v.map(x => x / l); };

// ───────────────────────── 風のむら（なめらかな乱数）
const RAN = new Float32Array(4096);
{ let s = 20261223; for (let i = 0; i < 4096; i++) { s = (s * 1664525 + 1013904223) >>> 0; RAN[i] = s / 2147483648 - 1; } }
function mura3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const h = (a, b, c) => RAN[(a * 73 + b * 1031 + c * 3389) & 4095];
  const men = k => {
    const a = h(xi, yi, k), b = h(xi + 1, yi, k), c = h(xi, yi + 1, k), d = h(xi + 1, yi + 1, k);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const p = men(zi); return p + (men(zi + 1) - p) * w;
}

// ───────────────────────── 布の計算（のれん1つ＝何枚かの布）
const H = 1 / 240;                          // 1回の計算で進める時間（秒）

class Nuno {
  constructor(o) {
    Object.assign(this, {
      na: 'noren',
      maku: 5, hiritsu: null, suki: 0,      // 布の枚数と、幅の割合（省くと同じ幅）、布と布のすき間（m）
      haba: 4, take: 1.55, saki: .42,       // 全体の幅、丈、上から縫い合わせてある長さ（m）
      x: 0, z: 0, takasa: 1.83,             // 掛ける場所と、竿の高さ
      shitate: 'chi', wa: 12, waHaba: .5, chi: .045,   // 竿の通し方（chi＝輪、fukuro＝袋）、輪の数、輪の太さの割合、輪の長さ
      sao: .017, saoNobi: 2,                // 竿の太さと、左右に出る長さ
      iro: 'ai', ji: 'asa', nuki: 1,        // 染め色、地の布、1＝字を染め抜く、0＝字のほうを染める（間の値で移り変わる）
      ito: 367,                             // 経糸の本数（幅の割合が1の布で）
      omosa: .37, koshi: .05, chijimi: .6, yutori: .11, // 重さ（kg/m2）、張り、縮みにくさ（大きいほど、ひだになる）、幅のゆとり
      kaze: 1, nx: 0, ny: 25, hida: .34,    // hida＝ひだの間隔（m）
      zure: 0,                              // 竿を上げ下げする量（m）
      mieru: true, ugoku: true, some: null, someBai: 500, koiSa: 1, tatami: .5, chu: null, yoru: null, yoruHeya: undefined, kasumi: 0, shimi: 1, kageDake: false,   // kageDake＝布は描かず、影だけ落とす
    }, o);
    if (!this.nx) this.nx = clamp(Math.round(this.haba / this.maku / .062) + 1, 6, 17);
    const { maku: N, nx, ny } = this;
    this.M = N * nx; this.T = this.M * ny;
    for (const k of ['X', 'Y', 'Z', 'PX', 'PY', 'PZ', 'VX', 'VY', 'VZ', 'AX', 'AY', 'AZ', 'O']) this[k] = new Float32Array(this.T);
    this.W = new Float32Array(this.T); this.XS = new Float32Array(this.M);
    this.toki = 40 + (this.na.charCodeAt(0) % 17) * 3.7; this.nokori = 0;
    this.kumu();
  }

  // 形を決めて、竿に掛ける
  kumu() {
    const { maku: N, nx, ny, M, W } = this, r = this.hiritsu || Array(N).fill(1), goukei = r.reduce((a, b) => a + b, 0);
    this.habaP = r.map(v => v / goukei * this.haba);                       // 1枚ごとの幅
    this.hidariP = []; this.habaP.reduce((x, w, i) => (this.hidariP[i] = x + this.suki / 2, x + w), 0); this.habaP = this.habaP.map(w => w - this.suki);
    this.dxP = this.habaP.map(w => w * (1 + this.yutori) / (nx - 1));
    this.dy = this.take / (ny - 1); this.ue = this.takasa + this.zure - (this.shitate === 'chi' ? this.sao + this.chi : 0);
    this.js = Math.round(this.saki / this.dy); this.itoP = r.map(v => Math.round(v * this.ito)); this.itoZen = this.itoP.reduce((a, b) => a + b, 0);
    let iso = 0, mx = 0; // iso＝ひだの波の進み
    for (let p = 0; p < N; p++) for (let i = 0; i < nx; i++) {
      const c = p * nx + i, sx = this.hidariP[p] + i / (nx - 1) * this.habaP[p]; this.XS[c] = this.x - this.haba / 2 + sx;
      const nami = this.hida * (1 + .55 * mura3(sx * 1.7, 4.4, 2.2)); iso += 2 * PI * (sx - mx) / nami; mx = sx;
      const hida = nami / PI * Math.sqrt(this.yutori) * Math.sin(iso) * (.7 + .8 * mura3(sx * 1.1, 8.1, .4));
      for (let j = 0; j < ny; j++) {
        const n = c + j * M; W[n] = j ? 1 : 0; this.X[n] = this.XS[c]; this.Y[n] = this.ue - j * this.dy;
        this.Z[n] = this.z + hida * (1 - .45 * j / ny) + .008 * mura3(c * .31, j * .10, 3.3) * Math.min(1, j / 8);
        this.VX[n] = this.VY[n] = this.VZ[n] = 0;
      }
    }
  }

  // 風と空気の抵抗。1コマに1回、面の向きから力を求める
  kazeda(t) {
    const { X, Y, Z, VX, VY, VZ, AX, AY, AZ, W, M, nx, ny, maku: N } = this, K = .78 / this.omosa, k = this.kaze;
    const iki = mura3(t * .21, 7.7, 1.1) * .5 + mura3(t * .53, 2.2, 5.1) * .28;
    for (let j = 1; j < ny; j++) for (let p = 0; p < N; p++) for (let i = 0; i < nx; i++) {
      const n = p * nx + i + j * M, l = i ? n - 1 : n, r = i < nx - 1 ? n + 1 : n, u = n - M, d = j < ny - 1 ? n + M : n;
      const ax = X[r] - X[l], ay = Y[r] - Y[l], az = Z[r] - Z[l], bx = X[u] - X[d], by = Y[u] - Y[d], bz = Z[u] - Z[d];
      let mx = ay * bz - az * by, my = az * bx - ax * bz, mz = ax * by - ay * bx;
      const q = 1 / (Math.sqrt(mx * mx + my * my + mz * mz) + 1e-9); mx *= q; my *= q; mz *= q;
      const x = X[n] - this.x, y = Y[n];
      const g = mura3((x - 1.7 * t) * .52, y * .35 + 9, t * .3), s = mura3((x + .6 * t) * 1.5, y * 1.2 - t * .9, t * .55 + 30);
      const wz = k * (iki * .9 + g * .85 + s * .42), wx = k * (g * .3 + .03), wy = k * s * .16;
      const rx = wx - VX[n], ry = wy - VY[n], rz = wz - VZ[n];
      const dn = rx * mx + ry * my + rz * mz, sp = Math.sqrt(rx * rx + ry * ry + rz * rz), f = K * (.22 + sp) * dn, e = K * .07 * (.3 + sp);
      AX[n] = f * mx + e * rx; AY[n] = f * my + e * ry - 9.8; AZ[n] = f * mz + e * rz;
    }
  }

  // 質点を h 秒進める
  susumu(h, karada, te) {
    const { X, Y, Z, PX, PY, PZ, VX, VY, VZ, AX, AY, AZ, W, T, M, nx, ny, maku: N, dy, js, ue } = this, ko = this.koshi, kc = this.chijimi;
    const damp = Math.exp(-.55 * h);
    for (let n = 0; n < M; n++) { Y[n] = ue; PX[n] = X[n]; PY[n] = Y[n]; PZ[n] = Z[n]; }
    for (let n = M; n < T; n++) {
      PX[n] = X[n]; PY[n] = Y[n]; PZ[n] = Z[n];
      VX[n] = (VX[n] + AX[n] * h) * damp; VY[n] = (VY[n] + AY[n] * h) * damp; VZ[n] = (VZ[n] + AZ[n] * h) * damp;
      X[n] += VX[n] * h; Y[n] += VY[n] * h; Z[n] += VZ[n] * h;
    }
    // ばね：伸びは強く止め、縮みは弱く（布は縮まずに、ひだになる）
    const hipparu = (a, b, L, ks, kc) => {
      const wa = W[a], wb = W[b], w = wa + wb; if (!w) return;
      const ex = X[b] - X[a], ey = Y[b] - Y[a], ez = Z[b] - Z[a], l = Math.sqrt(ex * ex + ey * ey + ez * ez) + 1e-9, c = l - L, k = (c > 0 ? ks : kc) * c / (l * w);
      if (wa) { X[a] += ex * k; Y[a] += ey * k; Z[a] += ez * k; }
      if (wb) { X[b] -= ex * k; Y[b] -= ey * k; Z[b] -= ez * k; }
    };
    for (let j = 1; j < ny; j++) for (let p = 0; p < N; p++) {
      const o = p * nx + j * M, dx = this.dxP[p], dg = Math.sqrt(dx * dx + dy * dy);
      for (let i = 0; i < nx; i++) hipparu(o + i - M, o + i, dy, 1, .35);
      for (let i = 0; i < nx - 1; i++) {
        hipparu(o + i, o + i + 1, dx, .95, kc);
        hipparu(o + i - M, o + i + 1, dg, .20, .10); hipparu(o + i + 1 - M, o + i, dg, .20, .10);
        if (i) hipparu(o + i - 1, o + i + 1, dx * 2, 0, ko);
      }
      if (j > 1) for (let i = 0; i < nx; i++) hipparu(o + i - 2 * M, o + i, dy * 2, 0, ko * .8);
    }
    // 上のほうは、隣の布と縫い合わせてある
    for (let j = 1; j <= js; j++) for (let p = 0; p < N - 1; p++) {
      const a = p * nx + nx - 1 + j * M, b = a + 1;
      X[a] = X[b] = (X[a] + X[b]) * .5; Y[a] = Y[b] = (Y[a] + Y[b]) * .5; Z[a] = Z[b] = (Z[a] + Z[b]) * .5;
    }
    // 竿からの長さは伸びない。横は、もとの位置へゆるく戻る（ゆとりは、ひだになる）
    for (let j = 1; j < ny; j++) {
      const L = j * dy * 1.012, L2 = L * L;
      for (let c = 0; c < M; c++) {
        const n = c + j * M; X[n] += (this.XS[c] - X[n]) * .0035;
        const ex = X[n] - X[c], ey = Y[n] - ue, ez = Z[n] - Z[c], l2 = ex * ex + ey * ey + ez * ez;
        if (l2 > L2) { const k = L / Math.sqrt(l2); X[n] = X[c] + ex * k; Y[n] = ue + ey * k; Z[n] = Z[c] + ez * k; }
      }
    }
    if (karada && karada.on > 0) this.kuguru(karada, h);
    if (te && te.on > .001) this.sawaru(te, h);
    const q = 1 / h;
    for (let n = M; n < T; n++) { VX[n] = (X[n] - PX[n]) * q; VY[n] = (Y[n] - PY[n]) * q; VZ[n] = (Z[n] - PZ[n]) * q; }
  }

  // くぐる：先に差し入れた手が、手の高さで布を分け、そのあとを肩が広げる。過ぎると閉じる
  kuguru(k, h) {
    const { X, Y, Z, PZ, M, nx, ny } = this, wake = k.wake?.[this.na] ?? Math.ceil(this.maku / 2), muki = k.muki || 1, { mae: A, ato: B } = k;
    const dj = (this.z - k.z) * muki + A; if (dj < -.6 || dj > A + B + .6) return;
    for (let j = 1; j < ny; j++) for (let c = 0; c < M; c++) {
      const n = c + j * M, d = (Z[n] - k.z) * muki + A;                           // 手の先からの奥行き（＋が体の中）
      if (d < 0 || d > A + B) continue;
      const u = d / A, y = Y[n], q = (y - k.y + .14) / .19, s = ((c / nx) | 0) < wake ? -1 : 1;
      const te = k.haba * .78 * nameraka(0, .5, u) * (1 - nameraka(1, 1.25, u)) * Math.exp(-q * q);
      const mi = k.haba * nameraka(.45, 1, u) * (1 - nameraka(k.y - .05, k.y + .40, y)) * (d > A + .25 ? 1 - nameraka(A + .25, A + B, d) : 1);
      const r = Math.max(te, mi) * k.on; if (r < .004) continue;
      if ((X[n] - k.x) * s < r) { X[n] += (k.x + s * r - X[n]) * .6; Z[n] += (PZ[n] + k.vz * h - Z[n]) * .22 * k.on; }   // 体にこすれて、少し運ばれる
    }
  }

  // 触る：手のひらの丸みで布を押し、動かした向きへ連れていく
  sawaru(t, h) {
    const { X, Y, Z, PX, PY, T, M } = this, R = t.r, cz = this.z + (R - t.oshi) * t.muki, m = t.on;
    for (let n = M; n < T; n++) {
      const ex = X[n] - t.x, ey = Y[n] - t.y, ez = Z[n] - cz, l = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (l < R) {
        const k = (R / (l + 1e-6) - 1) * m, f = t.masatsu * m;
        X[n] += ex * k; Y[n] += ey * k; Z[n] += ez * k;
        X[n] += (PX[n] + t.vx * h - X[n]) * f; Y[n] += (PY[n] + t.vy * h - Y[n]) * f;
      }
    }
  }

  // dt 秒進める
  tick(dt, karada, te) {
    this.toki += dt; this.nokori += Math.min(dt, .05);
    const k = Math.floor(this.nokori / H + 1e-6); if (!k) return; this.nokori -= k * H;
    this.kazeda(this.toki);
    this.dy = this.take / (this.ny - 1); this.js = Math.round(this.saki / this.dy); const y0 = this.ue, y1 = this.takasa + this.zure - (this.shitate === 'chi' ? this.sao + this.chi : 0);
    const d = y1 - y0, hako = Math.abs(d) > .10 ? d - Math.sign(d) * .10 : 0; if (hako) { for (let n = 0; n < this.T; n++) this.Y[n] += hako; }
    for (let i = 0; i < k; i++) { this.ue = y0 + hako + (d - hako) * (i + 1) / k; this.susumu(H, karada, te); }
    this.narasu();
  }

  // 細かいふるえを、隣どうしでならす
  narasu() {
    const { VX, VY, VZ, M, nx, ny, maku: N } = this, m = .06;
    for (let j = 1; j < ny - 1; j++) for (let p = 0; p < N; p++) for (let i = 1; i < nx - 1; i++) {
      const n = p * nx + i + j * M;
      VX[n] += ((VX[n - 1] + VX[n + 1] + VX[n - M] + VX[n + M]) * .25 - VX[n]) * m;
      VY[n] += ((VY[n - 1] + VY[n + 1] + VY[n - M] + VY[n + M]) * .25 - VY[n]) * m;
      VZ[n] += ((VZ[n - 1] + VZ[n + 1] + VZ[n - M] + VZ[n + M]) * .25 - VZ[n]) * m;
    }
  }

  // 描くための点の表（端に1列ずつ、延長の点を足す）。4つ目の値は、ひだの谷の深さ（表から見て谷なら＋）
  hyou(D) {
    const { X, Y, Z, O, M, nx, ny, maku: N } = this, w = M + 2 * N, S = [2, 4];
    for (let j = 0; j < ny; j++) for (let p = 0; p < N; p++) for (let i = 0; i < nx; i++) {
      const n = p * nx + i + j * M; let o = 0;
      for (const s of S) { const a = i - s >= 0 ? n - s : n - i, b = i + s < nx ? n + s : n - i + nx - 1; o += (Z[a] + Z[b] - 2 * Z[n]) / (s * this.dxP[p]); }
      const a = j >= 3 ? n - 3 * M : n - j * M, b = j + 3 < ny ? n + 3 * M : n + (ny - 1 - j) * M;
      O[n] = o + .5 * (Z[a] + Z[b] - 2 * Z[n]) / (3 * this.dy);
    }
    const nobasu = (q, a, b) => { for (let k = 0; k < 4; k++) D[q + k] = 2 * D[a + k] - D[b + k]; };
    for (let j = 0; j < ny; j++) for (let p = 0; p < N; p++) {
      const o = ((j + 1) * w + p * (nx + 2)) * 4;
      for (let i = 0; i < nx; i++) { const n = p * nx + i + j * M, q = o + (i + 1) * 4; D[q] = X[n]; D[q + 1] = Y[n]; D[q + 2] = Z[n]; D[q + 3] = O[n]; }
      nobasu(o, o + 4, o + 8); nobasu(o + (nx + 1) * 4, o + nx * 4, o + (nx - 1) * 4);
    }
    const r = w * 4;
    for (let c = 0; c < w; c++) { nobasu(c * 4, r + c * 4, 2 * r + c * 4); nobasu((ny + 1) * r + c * 4, ny * r + c * 4, (ny - 1) * r + c * 4); }
    return D;
  }
}

// ───────────────────────── シェーダー
const ATAMA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
const MIDARE = `
float ran(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// 端がつながる乱数（k は1周の数）
float mn(vec2 p, vec2 k){ vec2 i=floor(p), f=p-i; f=f*f*(3.-2.*f); vec2 a=mod(i,k), b=mod(i+1.,k);
  return mix(mix(ran(a),ran(vec2(b.x,a.y)),f.x), mix(ran(vec2(a.x,b.y)),ran(b),f.x), f.y); }
float fb(vec2 u, float k){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*mn(u*k+float(i)*7., vec2(k)); k*=2.; a*=.5; } return s; }
`;
const V_MEN = ATAMA + `out vec2 u; void main(){ u=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(u*2.-1.,0.,1.); }`;

// 織り：平織りの糸 96本ぶん。rg＝面の傾き、b＝糸のある所（0 はすき間）、a＝糸の明るさ
const F_ORI = ATAMA + MIDARE + `in vec2 u; out vec4 c; const float N=96.;
vec3 ito(vec2 p){ // x:高さ y:有無 z:明るさ
  vec2 i=floor(p), f=p-i-.5; float od=mod(i.x+i.y,2.);
  float ta=mn(vec2(p.y*.375, i.x), vec2(36.,N)), yo=mn(vec2(p.x*.375, i.y+500.), vec2(36.,N+500.));
  float ka=mn(vec2(i.x*3., p.y*.25), vec2(N*3.,24.))-.5, kb=mn(vec2(p.x*.25, i.y*3.), vec2(24.,N*3.))-.5;
  float ra=.36+.17*ta, rb=.36+.17*yo; vec2 g=f+vec2(ka,kb)*.22;
  float a=clamp(1.-pow(abs(g.x)/ra,2.),0.,1.), b=clamp(1.-pow(abs(g.y)/rb,2.),0.,1.);
  float s=cos(3.14159*f.y)*(od>.5?1.:-1.), t=cos(3.14159*f.x)*(od>.5?-1.:1.);
  float ha=a>0.?sqrt(a)*.8+s*.45:-1., hb=b>0.?sqrt(b)*.8+t*.45:-1.;
  float yori=ha>hb? sin((g.x*3.+p.y*2.)*6.2832+ta*9.) : sin((g.y*3.+p.x*2.)*6.2832+yo*9.);
  return vec3(max(max(ha,hb),-.7)+yori*.05, smoothstep(0.,.12,max(a,b)), (ha>hb?ta:yo)*.6+.2+yori*.09); }
void main(){ vec2 p=u*N; float e=N/1024.; vec3 o=ito(p); float x=ito(p+vec2(e,0)).x-ito(p-vec2(e,0)).x, y=ito(p+vec2(0,e)).x-ito(p-vec2(0,e)).x;
  vec2 g=-vec2(x,y)/(2.*e); c=vec4(clamp(g*.16+.5,0.,1.), o.y, clamp(o.z*(.55+.45*smoothstep(-.6,.9,o.x)),0.,1.)); }`;

// むら：r＝緯糸の節、g＝経糸の節、b＝染めの雲
const F_MURA = ATAMA + MIDARE + `in vec2 u; out vec4 c; const float N=512.;
float fushi(vec2 q, float t){ float r=floor(q.y*N)+t; float a=mn(vec2(q.x*9.,r), vec2(9.,N*3.)), b=mn(vec2(q.x*31.,r+77.), vec2(31.,N*3.)), d=mn(vec2(q.x*5.,floor(q.y*N*.5)+t+31.), vec2(5.,N*3.));
  return clamp(.46+(a-.5)*.55+(d-.5)*.5+pow(b,7.)*1.5,0.,1.); }
void main(){ float k=mix(fb(u,4.), fb(u.yx+.3,9.), .35); c=vec4(fushi(u,0.), fushi(u.yx,900.), clamp((k-.5)*1.9+.5,0.,1.), 1.); }`;

// しわ：rg＝面の傾き
const F_SHIWA = ATAMA + MIDARE + `in vec2 u; out vec4 c;
float ta(vec2 q){ vec2 w=vec2(fb(q+.13,3.),fb(q.yx+.57,3.))-.5, p=q+w*.16; float r=0., a=.55, k=5.; for(int i=0;i<4;i++){ r+=a*(1.-abs(mn(p*k+float(i)*3., vec2(k))*2.-1.)); a*=.5; k*=2.; } return r+fb(q,6.)*.5; }
void main(){ float e=1./512.; vec2 g=vec2(ta(u+vec2(e,0))-ta(u-vec2(e,0)), ta(u+vec2(0,e))-ta(u-vec2(0,e)))/(2.*e); c=vec4(clamp(-g*.055+.5,0.,1.), .5, 1.); }`;

// 色の仕上げ（明るい所をなだらかに、暗い所の縞を消す）
const SHIAGE = `
vec3 shiage(vec3 c, vec2 p){ c=max(c,0.); c=c*(1.+c*.22)/(1.+c*.78); c=pow(c,vec3(1./2.2)); return c+(fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5)/255.*1.4; }
`;
// 布の曲面（点の表から、なめらかな面と向きを作る）
const KYOKUMEN = `
layout(location=0) in vec2 aU; layout(location=1) in vec4 aM; // aM: 表の列, 左端(m), 幅(m), 番号×4＋端の印
uniform sampler2D uTen; uniform vec2 uKazu; uniform vec4 uOok; // uOok: 全体の幅, 丈, 縫い合わせ, 糸1本の幅
void bs(float t, out vec4 w, out vec4 d){ float s=t*t,c=s*t; w=vec4(1.-3.*t+3.*s-c,4.-6.*s+3.*c,1.+3.*t+3.*s-3.*c,c)/6.; d=vec4(-1.+2.*t-s,-4.*t+3.*s,1.+2.*t-3.*s,s)*.5; }
void men(out vec4 P, out vec3 U, out vec3 V){ vec2 g=aU*(uKazu-1.), c=min(floor(g),uKazu-2.), f=g-c; vec4 wx,dx,wy,dy; bs(f.x,wx,dx); bs(f.y,wy,dy);
  ivec2 o=ivec2(int(aM.x)+int(c.x),int(c.y)); P=vec4(0.); U=vec3(0.); V=vec3(0.);
  for(int j=0;j<4;j++){ vec4 r=vec4(0.); vec3 k=vec3(0.); for(int i=0;i<4;i++){ vec4 q=texelFetch(uTen,o+ivec2(i,j),0); r+=q*wx[i]; k+=q.xyz*dx[i]; } P+=r*wy[j]; U+=k*wy[j]; V+=r.xyz*dy[j]; } }
`;
const V_NUNO = ATAMA + KYOKUMEN + `uniform mat4 uVP; uniform float uYutori; out vec3 vP,vN,vU,vV; out vec2 vS,vQ; out float vO,vT; flat out vec3 vM;
void main(){ vec4 P; vec3 U,V; men(P,U,V); vP=P.xyz; vO=P.w; vU=U; vT=length(U)*(uKazu.x-1.)/(aM.z*uYutori); vV=V; vN=cross(V,U); vS=vec2(aM.y+aU.x*aM.z, aU.y*uOok.y); vQ=vec2(aU.x,1.-aU.x)*aM.z; vM=vec3(floor(aM.w/4.),mod(aM.w,4.),0.); gl_Position=uVP*vec4(P.xyz,1.); }`;
// 竿の輪など、形の変わらない布
const V_WA = ATAMA + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aS; uniform mat4 uVP; uniform float uZure; out vec3 vP,vN,vU,vV; out vec2 vS,vQ; out float vO,vT; flat out vec3 vM;
void main(){ vP=aP+vec3(0.,uZure,0.); vN=aN; vU=vec3(1,0,0); vV=normalize(cross(aN,vec3(1,0,0))); vS=aS; vQ=vec2(1.); vO=0.; vT=1.; vM=vec3(0.,0.,1.); gl_Position=uVP*vec4(vP,1.); }`;

const F_NUNO = ATAMA + SHIAGE + `
in vec3 vP,vN,vU,vV; in vec2 vS,vQ; in float vO,vT; flat in vec3 vM; out vec4 c;
uniform sampler2D uOri,uMura,uShiwa,uSome,uKasa; uniform vec4 uOok; uniform vec3 uMe; uniform vec2 uGa;
uniform vec3 uHan0,uSuke0,uHan1,uSuke1;                 // 0＝地の布 1＝染めた布
uniform vec3 uOku,uMae,uLoku,uLmae; uniform vec4 uChu;  // 奥の光, 手前の光, それぞれの向き, 光の中心と広がり
uniform float uNuki,uKoi,uTatami,uYoru; uniform vec2 uSomeOok; uniform float uKasumi,uShimi,uNijimi; uniform vec3 uShiro;
float sen(float d, float w){ float a=fwidth(d)*.8+1e-5; return 1.-smoothstep(w-a,w+a,abs(d)); }
void main(){
  vec3 V=normalize(uMe-vP), G=normalize(vN); float men=dot(G,V)>=0.?1.:-1., wa=vM.z;
  vec2 zure=vec2(vM.x*.371,vM.x*.173);
  vec4 o=texture(uOri, vS/(uOok.w*96.)), m=texture(uMura, vS/1.28+zure), w=texture(uShiwa, vS/.92+zure*.7), w2=texture(uShiwa, vS.yx/2.3+zure);
  // 端からの距離（m）と、縫い代。重なった所は厚い
  float eB=uOok.y-vS.y, mimi=min(vQ.x,vQ.y); bool soto=(vQ.x<vQ.y)?(vM.y==1.||vM.y==3.):(vM.y>=2.);
  float hw=.012, hb=.030, a1=fwidth(mimi)*.7+1e-5, a2=fwidth(eB)*.7+1e-5, atsu=1., nuime=0., fuku=0.;
  if(wa<.5){
    float hem=1.-smoothstep(hw-a1,hw+a1,mimi), suso=1.-smoothstep(hb-a2,hb+a2,eB); atsu+=1.5*max(hem,suso)+.6*min(hem,suso);
    float to=.0085, dd=.0011, fa=clamp(.0085/(fwidth(vS.y)*2.5+1e-6)-.6,0.,1.); // 針目
    float ha=sen(mimi-hw*.80,dd)*smoothstep(.30,.36,abs(fract(vS.y/to)-.5)), hc=sen(eB-hb*.86,dd)*smoothstep(.30,.36,abs(fract(vS.x/to)-.5));
    nuime=max(ha*step(hb*.9,eB),hc*step(hw*.9,mimi))*fa; fuku=exp(-abs(mimi-hw)*70.)+exp(-abs(eB-hb)*55.);
    if(!soto){ float t=vS.y-uOok.z, k=(1.-smoothstep(.010,.012,mimi))*(1.-smoothstep(.016,.018,abs(t))); atsu+=1.6*k; nuime=max(nuime,k*.5*step(.5,fract(vS.y/.0022))); } // 切れ目の始まりの留め
    float ue=1.-smoothstep(.022,.024,vS.y); atsu+=1.2*ue; fuku+=exp(-abs(vS.y-.024)*60.); nuime=max(nuime,sen(vS.y-.020,dd)*smoothstep(.30,.36,abs(fract(vS.x/to)-.5))*fa);
  } else atsu=2.;
  // 字：糸の目にそって、わずかににじむ
  vec2 q=vS/uOok.xy+((o.rg-.5)*.0013+(m.rg-.5)*.0011)/uOok.xy, px=q*uSomeOok, dx=dFdx(px), dy=dFdy(px); float lod=.5*log2(max(dot(dx,dx),dot(dy,dy))+1e-9), e=max(.5*exp2(min(lod,0.)),.07);
  float na=wa>.5?0.:texture(uSome,q).r, fu=4.*na*(1.-na); na=wa>.5?0.:smoothstep(.5-e,.5+e,na);
  if(uShimi<1.&&na>0.){ // 染まってゆく：線のまん中から、糸の目にそって広がる
    float p=clamp(uShimi*1.45-q.x*.45,0.,1.), b=textureLod(uSome,q,3.6).r; na*=smoothstep(-.10,.16,p*1.35-(1.-b)*.95-.05+((o.a-.5)*.30+(m.r-.5)*.34)*(1.-p)); }
  float d=mix(na,1.-na,uNuki)*uKoi; d*=1.+.26*(m.b-.5)+.20*(o.a-.5)+.11*(m.r-.5)+.08*(m.g-.5)+.14*fu;   // 染まった量
  // 面の傾き：糸・しわ・縫い縮み・たたみ皺
  float shi=wa>.5?.4:1.; vec2 k=(o.rg-.5)*1.5+(w.rg-.5)*.30*shi+(w2.rg-.5)*.36*shi;
  if(wa<.5){
    k.y+=(texture(uShiwa,vec2(vS.y*3.1,.37+vM.x*.1)).g-.5)*1.5*exp(-mimi*26.); k.x+=(texture(uShiwa,vec2(vS.x*3.1,.71)).r-.5)*1.1*exp(-eB*18.);
    float y1=vS.y-uOok.y*.5, y2=vS.y-uOok.y*.25, y3=vS.y-uOok.y*.75; k.y+=uTatami*(sign(y1)*exp(-abs(y1)*150.)*.34-sign(y2)*exp(-abs(y2)*170.)*.24-sign(y3)*exp(-abs(y3)*170.)*.24);
  }
  // 横に詰まった所は、詰まった分だけ細かいひだになる
  float ts=clamp(vT,.36,1.), hi=sqrt(1./(ts*ts)-1.)*smoothstep(.97,.80,ts), hp=vS.x*6.2832/.078+(texture(uMura,vec2(vS.x*.9+zure.x,vS.y*.22)).b-.5)*9.; hi=min(hi,1.7)*step(wa,.5); k.x+=cos(hp)*hi*.95; float hk=1.+hi*abs(cos(hp))*.55;
  vec3 N=normalize(G*men+normalize(vU)*k.x+normalize(vV)*k.y); float cg=clamp(abs(dot(G,V)),.12,1.);
  // 厚み：斜めに見える所ほど、光の通り道が長い。節の太い糸は暗い
  float th=atsu*hk*(1.+.9*(1./cg-1.))*(1.+.20*(m.r-.5)+.15*(m.g-.5)), tani=(vO-sin(hp)*hi*.42)*men;       // tani ＋：こちらから見て谷
  float ao=clamp(1.-max(tani,0.)*.85,.28,1.), ura=clamp(1.-max(-tani,0.)*.60,.40,1.);
  vec3 Lo=men>0.?uLoku:uLmae, Lm=men>0.?uLmae:uLoku, Eo=men>0.?uOku:uMae, Em=men>0.?uMae:uOku;
  // 表で返す光
  vec3 han=uHan0*exp(log(uHan1/uHan0)*d)*(.86+.28*o.a); vec3 omote=han*Em*(.36+.24*N.y+.95*max(dot(N,Lm)*.75+.25,0.))*ao;
  // 裏から透ける光
  vec4 ka=textureLod(uKasa, gl_FragCoord.xy/uGa, 2.2); float ushiro=max(ka.g-ka.r,0.)*4.;
  vec3 su=uSuke0*exp(log(uSuke1/uSuke0)*d*(.62+.38*th))*exp(-.52*(th-1.)-ushiro*1.35);
  vec2 r=(vP.xy-uChu.xy)/uChu.zw; float hiro=mix(1.,exp(-dot(r,r)),uYoru); vec3 sukashi=su*Eo*(.26+1.12*max(dot(-N,Lo),0.))*ura*(.05+.95*hiro);
  // 糸のすき間からのぞく奥
  float ana=(1.-o.b)*pow(cg,1.5)*exp(-ushiro*2.)*(atsu<1.3?1.:0.)*(1.-.86*d); vec3 iro=mix(omote+sukashi, Eo*(.06+.94*hiro)*(.55-.28*d), ana);
  iro*=1.-.05*fuku; iro=mix(iro, iro*1.55+Em*uHan0*.05, nuime*.75);
  vec2 gq=gl_FragCoord.xy/uGa; float n1=1.-min(textureLod(uKasa,gq,3.4).g*4.,1.), n2=1.-min(textureLod(uKasa,gq,5.3).g*4.,1.); iro+=Eo*(n1*n1*.055+n2*n2*.075)*hiro*uNijimi*(wa>.5?.22:1.);   // 明るい切れ目と裾のまわりの、にじみ
  iro=mix(iro,uShiro,uKasumi);
  c=vec4(shiage(iro,gl_FragCoord.xy),1.);
}`;

// 重なりの濃さ（低い解像度）。r＝いちばん手前の1枚、g＝全部
const F_KASA = ATAMA + `in vec3 vP,vN; in vec2 vS; flat in vec3 vM; out vec4 c; uniform sampler2D uSome; uniform vec4 uOok; uniform float uNuki,uKoi; uniform vec3 uMe;
void main(){ float na=texture(uSome,vS/uOok.xy).r, d=mix(na,1.-na,uNuki)*uKoi, cg=clamp(abs(dot(normalize(vN),normalize(uMe-vP))),.2,1.), t=(.55+.45*d)*(1.+.3*(1./cg-1.)); c=vec4(t*.25,t*.25,0.,1.); }`;
// 布を通った光の色（正面から見た絵）。床に落ちる光に使う
const V_TOSHI = ATAMA + KYOKUMEN + `uniform vec4 uHani; out vec2 vS; out float vO; void main(){ vec4 P; vec3 U,V; men(P,U,V); vec3 G=normalize(cross(V,U)); vO=clamp(abs(G.z)+G.x*.22,.2,1.2)-abs(P.w)*.30; vS=vec2(aM.y+aU.x*aM.z,aU.y*uOok.y); gl_Position=vec4((P.x-uHani.x)*uHani.z*2.-1.,(P.y-uHani.y)*uHani.w*2.-1.,0.,1.); }`;
const F_TOSHI = ATAMA + `in vec2 vS; in float vO; out vec4 c; uniform sampler2D uSome; uniform vec4 uOok; uniform vec3 uSuke0,uSuke1; uniform float uNuki,uKoi;
void main(){ float na=texture(uSome,vS/uOok.xy).r, d=mix(na,1.-na,uNuki)*uKoi; c=vec4(uSuke0*exp(log(uSuke1/uSuke0)*d)*.9*mix(.42,1.,clamp(pow(max(vO,0.),3.),0.,1.2)),1.); }`;

// 竿と輪も、光をさえぎる
const V_SAEGIRI = ATAMA + `layout(location=0) in vec3 aP; uniform vec4 uHani; uniform float uZure; void main(){ gl_Position=vec4((aP.x-uHani.x)*uHani.z*2.-1.,(aP.y+uZure-uHani.y)*uHani.w*2.-1.,0.,1.); }`;
const F_SAEGIRI = ATAMA + `out vec4 c; uniform vec3 uIro; void main(){ c=vec4(uIro,1.); }`;

// 部屋：土間と、のれんの掛かる口。床には、布を通った光が落ちる。白い間では、壁と床に影だけが落ちる
const F_HEYA = ATAMA + MIDARE + SHIAGE + `in vec2 u; out vec4 c;
uniform mat3 uKai; uniform vec4 uRe; uniform vec3 uMe;   // 視線を作る値
uniform sampler2D uToshi,uMura; uniform vec4 uHani,uNo;  // uNo: のれんの z, 口の上の高さ, 口の半幅, 向き(+1: 手前から見る)
uniform vec3 uKoko,uSaki,uLsaki,uYuka,uShiro; uniform vec4 uChu; // こちらの光, 向こうの光, その向き, 床の色, 白い間の色, 奥の光の中心と広がり
uniform float uKabe,uNoX,uBoke,uYoru,uTsuya,uKiwa,uWaki;
uniform vec2 uHaku; uniform vec4 uKage; uniform vec2 uKageY; // 白い間の割合（こちら, 向こう） / 壁の影：傾き, 下へ, ぼけ（m）, 濃さ / 床の影：濃さ, 消える速さ
vec3 yuka(vec2 p){ float a=texture(uMura,p*.21).b, b=texture(uMura,p.yx*.83).b; return uYuka*(.86+.14*a+.12*b+.04*ran(floor(p*420.))); }
vec3 tooru(vec2 p, float l){ return textureLod(uToshi,clamp((p-uHani.xy)*uHani.zw,vec2(.004),vec2(.996)),l).rgb; }
float hirogari(vec2 p){ vec2 q=(p-uChu.xy)/uChu.zw; return mix(1.,.045+.955*exp(-dot(q,q)),uYoru); }   // 奥の光の広がり
// 光の当たった床：地の色と、低い光の照り返し
vec3 hinata(vec3 P, vec3 rd){ vec3 rf=vec3(rd.x,-rd.y,rd.z); float s=max(dot(rf,uLsaki),0.);
  return uSaki*hirogari(vec2(P.x,uChu.y))*(yuka(P.xz)*2.1+(.05+.55*pow(s,5.)+.9*pow(s,24.))*uTsuya*.36*(.92+.16*texture(uMura,P.xz*vec2(1.3,.4)).b)); }
vec3 kabekage(vec2 p, float r){ p.x+=uKage.x*(uNo.y-p.y); p.y+=uKage.y; vec3 s=vec3(0.); float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, l=max(log2(r*1024.*uHani.z*.62),0.);
  for(int i=0;i<10;i++){ float t=a+float(i)*2.39996, q=r*sqrt((float(i)+.5)/10.); s+=tooru(p+vec2(cos(t),sin(t))*q,l)*.1; } return s; }
void main(){
  vec3 rd=normalize(uKai*vec3((u*2.-1.)*uRe.xy+uRe.zw,-1.)), ro=uMe; float sg=uNo.w, zn=uNo.x; vec3 col;
  float tf=rd.y<-1e-4?-ro.y/rd.y:1e4, tw=abs(rd.z)>1e-5?(zn-ro.z)/rd.z:1e4; if(tw<0.) tw=1e4;
  vec3 W=ro+rd*tw; float he=max(abs(W.x-uNoX)-uNo.z, W.y-uNo.y);      // のれんの掛かる口の外なら＋
  bool oku=tw<tf&&he<0.; float hk=oku?uHaku.y:uHaku.x;
  vec3 Pf=ro+rd*min(tf,40.); float dz=max((Pf.z-zn)*sg,0.), m=1./max(abs(uLsaki.z),.05), yy=dz*uLsaki.y*m, xx=Pf.x+dz*uLsaki.x*m, l=log2(1.+length(vec3(dz,yy,xx-Pf.x))*uBoke*1024.*uHani.z);
  if(hk<1.){
    if(!oku&&tw<tf){ // 口のまわりの壁
      float g=texture(uMura,W.xy*.5).b, k=exp(-max(he,0.)*6.); col=uKoko*uKabe*(.80+.4*g)*(.45+.55*exp(-max(W.y-uNo.y,0.)*1.6))+uSaki*.006*k*hirogari(vec2(W.x,uChu.y));
    } else if(!oku){ // こちら側の土間。光が、裾の下と切れ目をぬけ、布を通って、落ちる
      float xc=clamp(xx,uNoX-uNo.z+.10,uNoX+uNo.z-.10); vec3 T=tooru(vec2(xc,yy),l)*.6+tooru(vec2(xc,yy*.94+.01),l+1.)*.4; T*=(1.-smoothstep(uNo.y*(.95-.30*uWaki),uNo.y*(1.02+.16*uWaki),yy))*(1.-uWaki*smoothstep(-.02-dz*.10,.04+dz*.20,abs(xx-uNoX)-uNo.z)); float ot=smoothstep(0.,.5,dz); col=hinata(Pf,rd)*T/(1.+dz*uKiwa*.55+dz*dz*uKiwa)+yuka(Pf.xz)*uKoko*.9*ot;
      // 照り返し：床に映る、のれんと裾の下の明かり（縦に長くぼける）
      vec3 rf=vec3(rd.x,-rd.y,rd.z); float tr=(zn-Pf.z)/rf.z; vec3 Q=Pf+rf*tr; float fr=ot*(.035+.55*pow(1.-clamp(rf.y,0.,1.),5.))*uTsuya, b=.04+dz*.16, lr=2.6+log2(1.+dz*6.); vec3 U=vec3(0.);
      if(tr>0.){ float bx=.015+dz*.11, xq=clamp(Q.x,uNoX-uNo.z+.02,uNoX+uNo.z-.02); for(int i=0;i<4;i++){ float h=Q.y+(float(i)-1.2)*b; U+=tooru(vec2(xq,clamp(h,0.,uNo.y)),lr)*hirogari(vec2(xq,max(h,.1)))*.25*(1.-smoothstep(uNo.y-b*1.4,uNo.y+b*1.4,h)); } col+=uSaki*U*fr*(1.-smoothstep(-bx,bx,abs(Q.x-uNoX)-uNo.z))*(.86+.28*texture(uMura,Pf.xz*vec2(1.3,.4)).b); }
      col*=exp(-dz*.16);
    } else { float to=abs(Pf.z-zn); vec3 kuki=uSaki*.34*hirogari(vec2(W.x,W.y)); col=tf<1e3?mix(hinata(Pf,rd),kuki,1.-exp(-to*to*.045)):kuki; }   // のれんの向こう：光の入った土間が、明るい空気に溶ける
  }
  if(hk>0.){ // 白い間
    vec3 k=vec3(1.);
    if(uKageY.x>0.&&tf<39.){ vec3 T=pow(tooru(vec2(xx,yy),l+.6),vec3(.42)); T=mix(vec3(1.),T,(1.-smoothstep(uNo.y*.9,uNo.y*1.02,yy))*smoothstep(0.,.03,dz)); k*=mix(vec3(1.),T,uKageY.x*exp(-dz*uKageY.y)); }
    if(uKage.w>0.) k*=mix(vec3(1.),pow(kabekage(W.xy,uKage.z),vec3(.50,.36,.24)),uKage.w);
    col=mix(col,uShiro*k*hirogari(oku?W.xy+rd.xy*.6:W.xy),hk);
  }
  c=vec4(shiage(col,gl_FragCoord.xy),1.);
}`;

// 竿
const V_SAO = ATAMA + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uVP; uniform float uZure; out vec3 vP,vN; void main(){ vP=aP+vec3(0.,uZure,0.); vN=aN; gl_Position=uVP*vec4(vP,1.); }`;
const F_SAO = ATAMA + SHIAGE + `in vec3 vP,vN; out vec4 c; uniform vec3 uMe,uOku,uMae,uLoku,uLmae,uShiro; uniform sampler2D uMura; uniform float uKasumi;
void main(){ vec3 N=normalize(vN), V=normalize(uMe-vP); float g=texture(uMura,vec2(vP.x*.35,atan(N.y,N.z)*.12)).r; vec3 al=vec3(.055,.038,.028)*(.6+.9*g);
  float a=max(dot(N,uLmae),0.), b=max(dot(N,uLoku),0.); vec3 h=normalize(V+uLmae), col=al*(uMae*(.35+.9*a)+uOku*.35*b)+uMae*.05*pow(max(dot(N,h),0.),40.)+uOku*.22*pow(1.-max(dot(N,V),0.),3.)*(.3+.7*b);
  c=vec4(shiage(mix(col,uShiro,uKasumi),gl_FragCoord.xy),1.); }`;

// ───────────────────────── 舞台：いくつかの のれん と部屋を、1枚の canvas に描く
export function nuno(canvas, o = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.nokosu });
  if (!gl) return null;
  const suteru = [];

  const kumi = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('シェーダーの誤り ' + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    suteru.push(() => gl.deleteProgram(p)); return { p, u };
  };
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const P = {
    nuno: kumi(V_NUNO, F_NUNO), wa: kumi(V_WA, F_NUNO), sao: kumi(V_SAO, F_SAO), heya: kumi(V_MEN, F_HEYA),
    kasa: kumi(V_NUNO, F_KASA), toshi: kumi(V_TOSHI, F_TOSHI), saegiri: kumi(V_SAEGIRI, F_SAEGIRI), ori: kumi(V_MEN, F_ORI), mura: kumi(V_MEN, F_MURA), shiwa: kumi(V_MEN, F_SHIWA),
  };
  const kara = gl.createVertexArray();

  const filt = (mip, wrap) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  };
  const ita = (w, h, wrap) => { // 絵を描き込む板（縮小版つき）
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); filt(true, wrap);
    if (aniso && wrap === gl.REPEAT) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
  };
  const waku = (t, w, h, fukasa) => {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let r = null;
    if (fukasa) { r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); }
    return { f, t, r, w, h };
  };
  // 布の下地（織り・むら・しわ）を、はじめに1回だけ描く
  const shitaji = (prg, s) => {
    const t = ita(s, s, gl.REPEAT), k = waku(t, s, s); gl.viewport(0, 0, s, s); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(prg.p); gl.bindVertexArray(kara); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.deleteFramebuffer(k.f); return t;
  };
  const T = { ori: shitaji(P.ori, 1024), mura: shitaji(P.mura, 1024), shiwa: shitaji(P.shiwa, 512) };

  // 布1枚ぶんの網（どの布も同じ網を使い、点の表で形を変える）
  const MU = 40, MV = 88, ami = gl.createBuffer(), amiI = gl.createBuffer(); let kazuI = 0;
  {
    const v = new Float32Array((MU + 1) * (MV + 1) * 2), x = new Uint16Array(MU * MV * 6); let k = 0;
    for (let j = 0; j <= MV; j++) for (let i = 0; i <= MU; i++) { v[k++] = i / MU; v[k++] = j / MV; }
    for (let j = 0; j < MV; j++) for (let i = 0; i < MU; i++) { const a = j * (MU + 1) + i, b = a + MU + 1; x.set([a, b, a + 1, a + 1, b, b + 1], kazuI); kazuI += 6; }
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, ami); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, amiI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, x, gl.STATIC_DRAW);
  }

  const noren = {}, narabi = [];
  function kakeru(sp) { // のれんを1つ掛ける
    const n = new Nuno(sp), N = n.maku, g = n.gl = {};
    g.w = n.M + 2 * N; g.h = n.ny + 2; g.D = new Float32Array(g.w * g.h * 4);
    g.ten = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.ten); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, g.w, g.h);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    const a = new Float32Array(N * 4); for (let p = 0; p < N; p++) a.set([p * (n.nx + 2), n.hidariP[p], n.habaP[p], p * 4 + (p === 0 ? 1 : 0) + (p === N - 1 ? 2 : 0)], p * 4);
    g.vao = gl.createVertexArray(); gl.bindVertexArray(g.vao); gl.bindBuffer(gl.ARRAY_BUFFER, ami); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    g.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.buf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, amiI); gl.bindVertexArray(null);
    g.some = gl.createTexture(); n.someru = () => somekaku(n); n.someru(); saoami(n);
    noren[n.na] = n; narabi.push(n); return n;
  }
  function hazusu(n) {
    const g = n.gl; for (const t of [g.ten, g.some]) gl.deleteTexture(t); gl.deleteVertexArray(g.vao); gl.deleteBuffer(g.buf);
    for (const k of [g.sao, g.wa]) { gl.deleteVertexArray(k.vao); gl.deleteBuffer(k.b); }
    narabi.splice(narabi.indexOf(n), 1); delete noren[n.na];
  }

  // 字を 2D の canvas に描いて、布に写す
  const kami = document.createElement('canvas'), fude = kami.getContext('2d');
  function somekaku(n) {
    const g = n.gl, m = Math.min(n.someBai, 2048 / n.haba, 2048 / n.take), w = g.sw = Math.max(8, Math.round(n.haba * m)), h = g.sh = Math.max(8, Math.round(n.take * m));
    kami.width = w; kami.height = h; fude.fillStyle = '#000'; fude.fillRect(0, 0, w, h); fude.fillStyle = '#fff';
    if (n.some) { fude.save(); n.some(fude, w, h, m); fude.restore(); }
    gl.bindTexture(gl.TEXTURE_2D, g.some); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, kami); gl.generateMipmap(gl.TEXTURE_2D); filt(true, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }

  // 竿と、竿を通す輪の形
  function saoami(n) {
    const g = n.gl, R = n.sao, y0 = n.takasa, z0 = n.z, x0 = n.x - n.haba / 2 - n.saoNobi, x1 = n.x + n.haba / 2 + n.saoNobi, v = [], S = 20;
    const mk = (d, at, st) => {
      const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      let q = 0; at.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, st * 4, q * 4); q += s; }); gl.bindVertexArray(null); return { vao, b, n: d.length / st };
    };
    for (let i = 0; i < S; i++) {
      const f = k => [0, Math.sin(k / S * 2 * PI), Math.cos(k / S * 2 * PI)], a = f(i), b = f(i + 1), p = (x, q) => [x, y0 + q[1] * R, z0 + q[2] * R, ...q];
      v.push(...p(x0, a), ...p(x1, a), ...p(x0, b), ...p(x0, b), ...p(x1, a), ...p(x1, b));
      for (const [x, s] of [[x0, -1], [x1, 1]]) v.push(x, y0, z0, s, 0, 0, x, y0 + a[1] * R, z0 + a[2] * R, s, 0, 0, x, y0 + b[1] * R, z0 + b[2] * R, s, 0, 0);
    }
    g.sao = mk(v, [3, 3], 6);
    const w = [], obi = (xa, xb, m, B) => { // 道すじ m(0..1) → [y, z, 法線y, 法線z, 長さ] にそった帯
      for (let k = 0; k < B; k++) { const a = m(k / B), b = m((k + 1) / B), pt = (q, x) => [x, q[0], q[1], 0, q[2], q[3], x + 9, q[4]]; w.push(...pt(a, xa), ...pt(a, xb), ...pt(b, xa), ...pt(b, xa), ...pt(a, xb), ...pt(b, xb)); }
    };
    if (n.shitate === 'chi') {
      const r = R + .004, L = n.chi + .010, A = PI * r, zen = 2 * L + A;
      const m = t => { // 前を上がり、竿を越えて、後ろへ下りる
        const s = t * zen; if (s < L) return [y0 - L + s, z0 + r, 0, 1, s];
        if (s < L + A) { const a = (s - L) / r; return [y0 + Math.sin(a) * r, z0 + Math.cos(a) * r, Math.sin(a), Math.cos(a), s]; }
        return [y0 - (s - L - A), z0 - r, 0, -1, s];
      };
      for (let p = 0; p < n.maku; p++) {
        const kazu = Array.isArray(n.wa) ? n.wa[p] : n.wa, ma = n.habaP[p] / kazu, hw = ma * n.waHaba * .5, x = n.x - n.haba / 2 + n.hidariP[p];
        for (let i = 0; i < kazu; i++) { const c = x + (i + .5) * ma; obi(c - hw, c + hw, m, 16); }
      }
    } else { // 袋縫い：布が竿をくるむ
      const r = R + .006; obi(n.x - n.haba / 2, n.x + n.haba / 2, t => { const a = -PI * .5 + t * 2 * PI; return [y0 + Math.sin(a) * r, z0 + Math.cos(a) * r, Math.sin(a), Math.cos(a), t * .3]; }, 24);
    }
    g.wa = mk(w, [3, 3, 2], 8);
  }

  // ───────── 見る位置と光
  const me = { x: 0, y: 1.35, z: 3.7, yaw: 0, pitch: 0, f: 1.378, sx: 0, sy: 0 };
  // 部屋の光。heya[0] がいちばん手前、のれんを1つくぐるごとに次の番号。hi＝光の強さ、haku＝白い間の割合
  const heya = [{ hi: [.05, .065, .09], haku: 0 }, { hi: [4.4, 4.1, 3.7], haku: 0 }];
  // 光：向き（奥から・手前から）、奥の光の中心と広がり、床の色、白い間の色、壁の明るさ、ぼけ、まぶしさ、照り、絞り、床の影、壁の影
  const hikari = { Loku: [.42, .707, -.707], Lmae: [-.42, .707, .707], chu: [.4, .45, 1.5, 1.1], yuka: [.150, .138, .122], shiro: '#f1ece2', kabe: .075, kiwa: 2.6, boke: .16, akari: 1, tsuya: 1.2, nijimi: 1, yoru: 1, kageY: [.5, .5], kage: [0, 0, .05, 0] };
  Object.assign(me, o.me); Object.assign(hikari, o.hikari); (o.heya || []).forEach((h, i) => heya[i] = { ...heya[Math.min(i, heya.length - 1)], ...h });
  const karada = { on: 0, x: 0, y: 1.05, z: 99, vz: 0, haba: .38, mae: 1.9, ato: 1.0, muki: 1, wake: {} };
  const te = { on: 0, x: 0, y: 0, vx: 0, vy: 0, r: .20, oshi: 0, masatsu: .10, muki: 1, osu: false, ima: null, no: null };
  let W = 1, Hh = 1, kasa = null, toshi = null; const VP = new Float32Array(16), KAI = new Float32Array(9);

  function resize() {
    const d = Math.min(o.bai || 1.5, window.devicePixelRatio || 1) * (o.sage || 1), cw = canvas.clientWidth || 2, ch = canvas.clientHeight || 2, w = Math.max(2, Math.round(cw * d)), h = Math.max(2, Math.round(ch * d));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; Hh = h;
    const kw = Math.max(2, Math.round(cw / 3)), kh = Math.max(2, Math.round(ch / 3));
    if (!kasa || kasa.w !== kw || kasa.h !== kh) { if (kasa) { gl.deleteFramebuffer(kasa.f); gl.deleteTexture(kasa.t); gl.deleteRenderbuffer(kasa.r); } kasa = waku(ita(kw, kh, gl.CLAMP_TO_EDGE), kw, kh, true); }
    if (!toshi) toshi = waku(ita(1024, 512, gl.CLAMP_TO_EDGE), 1024, 512);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function gyoretsu() { // 視点の行列（レンズをずらす分 sx, sy も入れる。縦の線は、いつも縦に見える）
    const a = W / Hh, f = me.f * 2, n = .04, r = 60, cy = Math.cos(me.yaw), sy = Math.sin(me.yaw), cp = Math.cos(me.pitch), sp = Math.sin(me.pitch);
    const X = [cy, 0, -sy], Z = [sy * cp, -sp, cy * cp], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
    KAI.set([...X, ...Y, ...Z]); const d = v => -(v[0] * me.x + v[1] * me.y + v[2] * me.z);
    const Vm = [X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, d(X), d(Y), d(Z), 1], Pm = [f / a, 0, 0, 0, 0, f, 0, 0, -me.sx * 2, -me.sy * 2, -(r + n) / (r - n), -1, 0, 0, -2 * r * n / (r - n), 0];
    for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) { let s = 0; for (let k = 0; k < 4; k++) s += Pm[k * 4 + q] * Vm[c * 4 + k]; VP[c * 4 + q] = s; }
  }
  // 画面の点から、のれんの面（z）の上の位置を求める
  function ate(px, py, z) {
    const a = W / Hh, u = px / canvas.clientWidth * 2 - 1, v = 1 - py / canvas.clientHeight * 2, d = [(u - me.sx * 2) * a / (me.f * 2), (v - me.sy * 2) / (me.f * 2), -1];
    const r = [0, 1, 2].map(i => KAI[i] * d[0] + KAI[3 + i] * d[1] + KAI[6 + i] * d[2]), t = (z - me.z) / r[2]; return t > 0 ? [me.x + r[0] * t, me.y + r[1] * t, t] : null;
  }
  // 世界の点が、画面のどこに見えるか
  function utsuru(x, y, z) { const q = i => VP[i] * x + VP[4 + i] * y + VP[8 + i] * z + VP[12 + i], w = q(3); return [(q(0) / w * .5 + .5) * canvas.clientWidth, (.5 - q(1) / w * .5) * canvas.clientHeight, w]; }

  // ───────── 描く
  const tex = (u, t, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); if (u) gl.uniform1i(u, k); };
  function nunoAtai(p, n) { // 布の大きさと染め色を渡す
    const a = IRO[n.ji] || n.ji, b = IRO[n.iro] || n.iro, u = p.u;
    gl.uniform4f(u.uOok, n.haba, n.take, n.saki, n.haba / n.itoZen); gl.uniform2f(u.uKazu, n.nx, n.ny); gl.uniform1f(u.uYutori, 1 + n.yutori); gl.uniform1f(u.uNuki, +n.nuki); gl.uniform1f(u.uKoi, n.koiSa);
    gl.uniform3fv(u.uHan0, a.han); gl.uniform3fv(u.uSuke0, a.suke); gl.uniform3fv(u.uHan1, b.han); gl.uniform3fv(u.uSuke1, b.suke);
  }
  const chuo = (u, n, y) => { const C = (n && n.chu) || hikari.chu; gl.uniform4f(u.uChu, (n ? n.x : 0) + C[0], C[1] + (n ? n.zure : 0), C[2], C[3]); gl.uniform1f(u.uYoru, y ?? (n && n.yoru) ?? hikari.yoru); };
  const amiDraw = n => { gl.bindVertexArray(n.gl.vao); gl.drawElementsInstanced(gl.TRIANGLES, kazuI, gl.UNSIGNED_SHORT, 0, n.maku); };
  const mae = n => (me.z - n.z) * Math.cos(me.yaw);                    // 見ている向きに、どれだけ先にあるか
  const gyaku = h => [1, 3, 5].map(i => { // 画面の色（#rrggbb）を、仕上げの前の値に戻す。もやの色を、ページの地の色と合わせるため
    const c = Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2), B = 1 - .78 * c; return (-B + Math.sqrt(B * B + .88 * c)) / .44;
  });

  function egaku() {
    gyoretsu();
    const mieru = narabi.filter(n => n.mieru && mae(n) > -1.6).sort((a, b) => mae(b) - mae(a));      // 遠い順
    const aite = mieru.filter(n => mae(n) > .001), saki = aite[aite.length - 1] || null;               // いちばん手前の、これからくぐるのれん
    const nakama = saki ? mieru.filter(n => Math.abs(n.z - saki.z) < 1) : [];                         // それと重ねて掛けてあるもの
    for (const n of mieru) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, n.gl.ten); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n.gl.w, n.gl.h, gl.RGBA, gl.FLOAT, n.hyou(n.gl.D)); }
    const hx0 = Math.min(...nakama.map(n => n.x - n.haba / 2)) - .35, hx1 = Math.max(...nakama.map(n => n.x + n.haba / 2)) + .35;   // 影を写す範囲
    const hani = saki ? [hx0, 0, 1 / (hx1 - hx0), 1 / (saki.takasa + saki.zure + .08)] : [0, 0, 1, 1];
    // 1. 正面から見た、光の通り方
    gl.bindFramebuffer(gl.FRAMEBUFFER, toshi.f); gl.viewport(0, 0, 1024, 512); gl.disable(gl.DEPTH_TEST); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.useProgram(P.toshi.p);
    for (const n of nakama) { const u = P.toshi.u; tex(u.uTen, n.gl.ten, 0); tex(u.uSome, n.gl.some, 1); nunoAtai(P.toshi, n); gl.uniform4fv(u.uHani, hani); amiDraw(n); }
    gl.useProgram(P.saegiri.p); gl.uniform4fv(P.saegiri.u.uHani, hani);
    for (const n of nakama) { const u = P.saegiri.u; gl.uniform1f(u.uZure, n.zure); for (const [k, v] of [[n.gl.sao, [.02, .02, .02]], [n.gl.wa, IRO[n.iro]?.suke.map(Math.sqrt) || [.5, .5, .5]]]) { gl.uniform3fv(u.uIro, v); gl.bindVertexArray(k.vao); gl.drawArrays(gl.TRIANGLES, 0, k.n); } }
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, toshi.t); gl.generateMipmap(gl.TEXTURE_2D);
    // 2. 布の重なりの濃さ
    gl.bindFramebuffer(gl.FRAMEBUFFER, kasa.f); gl.viewport(0, 0, kasa.w, kasa.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P.kasa.p);
    gl.uniformMatrix4fv(P.kasa.u.uVP, false, VP); gl.uniform3f(P.kasa.u.uMe, me.x, me.y, me.z); gl.depthFunc(gl.LESS);
    for (const z of [true, false]) for (const n of nakama) {
      if (z) { gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.colorMask(true, false, false, false); } else { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.colorMask(false, true, false, false); }
      tex(P.kasa.u.uTen, n.gl.ten, 0); tex(P.kasa.u.uSome, n.gl.some, 1); nunoAtai(P.kasa, n); amiDraw(n);
    }
    gl.disable(gl.BLEND); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, kasa.t); gl.generateMipmap(gl.TEXTURE_2D);

    // 3. 部屋
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    const Hk = hikari, a = W / Hh, sg = Math.cos(me.yaw) >= 0 ? 1 : -1, Lo = tani(Hk.Loku), Lm = tani(Hk.Lmae), sr = gyaku(Hk.shiro).map(v => v * Hk.akari);
    const jun = narabi.filter(n => n.mieru && !n.tsuduki).sort((p, q) => q.z - p.z), ban = n => jun.filter(k => k.z > n.z + 1e-6).length, he = i => heya[clamp(i, 0, heya.length - 1)];
    const i0 = saki ? (sg > 0 ? ban(saki) : ban(saki) + 1) : jun.filter(n => n.z > me.z).length, i1 = saki ? i0 + sg : i0, koko = he(i0), mukou = he(i1);   // いまいる部屋と、のれんの向こうの部屋
    {
      const u = P.heya.u; gl.useProgram(P.heya.p); gl.uniformMatrix3fv(u.uKai, false, KAI); gl.uniform4f(u.uRe, a / (me.f * 2), 1 / (me.f * 2), -me.sx * 2 * a / (me.f * 2), -me.sy * 2 / (me.f * 2)); gl.uniform3f(u.uMe, me.x, me.y, me.z);
      tex(u.uToshi, toshi.t, 0); tex(u.uMura, T.mura, 1); gl.uniform4fv(u.uHani, hani); gl.uniform4f(u.uNo, saki ? saki.z : me.z - 500 * sg, saki ? saki.takasa + saki.zure + (saki.guchi ?? .045) : 0, saki ? saki.haba / 2 + (saki.waki ?? .03) : 0, sg);
      gl.uniform1f(u.uNoX, saki ? saki.x : 0); gl.uniform1f(u.uWaki, saki && (saki.waki ?? 0) > 0 ? 1 : 0); gl.uniform3fv(u.uKoko, koko.hi); gl.uniform3fv(u.uSaki, mukou.hi); gl.uniform3fv(u.uLsaki, sg > 0 ? Lo : Lm); gl.uniform3fv(u.uYuka, Hk.yuka); gl.uniform3fv(u.uShiro, sr);
      gl.uniform1f(u.uKiwa, Hk.kiwa); gl.uniform1f(u.uKabe, Hk.kabe); const usui = saki ? 1 - saki.kasumi : 0;
      gl.uniform2f(u.uHaku, koko.haku, mukou.haku); gl.uniform2f(u.uKageY, Hk.kageY[0] * usui, Hk.kageY[1]); gl.uniform4f(u.uKage, Hk.kage[0], Hk.kage[1], Hk.kage[2], Hk.kage[3] * usui); gl.uniform1f(u.uBoke, Hk.boke); gl.uniform1f(u.uTsuya, Hk.tsuya); chuo(u, saki, saki?.yoruHeya); gl.bindVertexArray(kara); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // 4. 竿と布
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    for (const n of mieru) {
      if (n.kageDake || n.kasumi >= 1) continue;
      const b = ban(n), Eo = he(b + 1).hi, Em = he(b).hi;
      const hikaru = p => {
        const u = p.u; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3f(u.uMe, me.x, me.y, me.z); gl.uniform3fv(u.uOku, Eo); gl.uniform3fv(u.uMae, Em); gl.uniform3fv(u.uLoku, Lo); gl.uniform3fv(u.uLmae, Lm);
        gl.uniform1f(u.uKasumi, n.kasumi); gl.uniform1f(u.uShimi, n.shimi); gl.uniform1f(u.uNijimi, Hk.nijimi); gl.uniform3fv(u.uShiro, sr); gl.uniform1f(u.uZure, n.zure);
      };
      hikaru(P.sao); tex(P.sao.u.uMura, T.mura, 0); gl.bindVertexArray(n.gl.sao.vao); gl.drawArrays(gl.TRIANGLES, 0, n.gl.sao.n);
      for (const p of [P.nuno, P.wa]) {
        const u = p.u; hikaru(p); gl.uniform2f(u.uGa, W, Hh); tex(u.uTen, n.gl.ten, 0); tex(u.uOri, T.ori, 1); tex(u.uMura, T.mura, 2); tex(u.uShiwa, T.shiwa, 3); tex(u.uSome, n.gl.some, 4); tex(u.uKasa, kasa.t, 5);
        nunoAtai(p, n); gl.uniform2f(u.uSomeOok, n.gl.sw, n.gl.sh); chuo(u, n); gl.uniform1f(u.uTatami, n.tatami);
        if (p === P.nuno) amiDraw(n); else { gl.bindVertexArray(n.gl.wa.vao); gl.drawArrays(gl.TRIANGLES, 0, n.gl.wa.n); }
      }
    }
  }

  // ───────── 手：カーソルや指の位置。触れているだけなら手のひら、押すと奥まで払う
  function sawari(px, py, osu) { te.ima = px === null || px === undefined ? null : [px, py]; te.osu = !!osu; }
  function tefude(dt) {
    const n = te.no = narabi.filter(n => n.mieru && n.ugoku && mae(n) > .9).sort((a, b) => mae(a) - mae(b))[0] || null, p = te.ima && n ? ate(te.ima[0], te.ima[1], n.z) : null;
    const on = p && Math.abs(p[0] - n.x) < n.haba / 2 + .2 && p[1] < n.takasa + .1 && p[1] > n.ue - n.take - .25;
    if (p) {
      if (te.on < .02) { te.x = p[0]; te.y = p[1]; te.vx = te.vy = 0; }
      const k = 1 - Math.exp(-dt * 26), x = te.x + (p[0] - te.x) * k, y = te.y + (p[1] - te.y) * k; te.vx = clamp((x - te.x) / dt, -7, 7); te.vy = clamp((y - te.y) / dt, -7, 7); te.x = x; te.y = y; te.muki = Math.sign(me.z - n.z) || 1;
    }
    te.on += ((on ? 1 : 0) - te.on) * (1 - Math.exp(-dt * (on ? 14 : 9))); const hayasa = Math.hypot(te.vx, te.vy), k = 1 - Math.exp(-dt * 12);
    te.oshi += ((te.osu ? .34 : .085 + Math.min(hayasa * .035, .12)) - te.oshi) * k; te.r += ((te.osu ? .27 : .20) - te.r) * k; te.masatsu = te.osu ? .34 : .12;
  }

  // dt 秒進める。kaku を false にすると、計算だけ進める
  function tick(dt, kaku = true) {
    tefude(Math.max(dt, 1e-3));
    for (const n of narabi) if (n.mieru && n.ugoku) n.tick(dt, karada, te.no === n ? te : null);
    if (kaku) egaku();
  }
  function dispose() {
    for (const n of [...narabi]) hazusu(n); for (const f of suteru) f(); for (const t of Object.values(T)) gl.deleteTexture(t);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  gyoretsu(); (o.noren || []).forEach(kakeru); resize();
  return { gl, canvas, me, hikari, heya, karada, noren, narabi, kakeru, hazusu, te: sawari, tenohira: te, tick, egaku, resize, dispose, ate, utsuru, sage(v) { o.sage = v; resize(); } };   // sage(.5) で、描く細かさを半分に
}
