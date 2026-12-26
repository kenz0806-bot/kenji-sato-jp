// 窓あかり：夜のビルの部品。WebGL の1枚の面に、窓ごとに奥行きのある部屋を描く（外部の部品なし）
//
// 使い方
//   import { madoakari } from './madoakari.js';
//   const b = madoakari(canvas, { gaso: 1.5, tou: [{
//     waku: (W, H) => [0, 0, W, H],                                   // canvas の中での置き場所（px）
//     masu: (w, h) => ({ x: 0, y: 0, w: 20, h: 26, retsu: 72, dan: 30 }), // 窓の並べ方（px）
//     heya: w => TOOI_NAMAE.map(n => tooi(n, w)),                    // 使う部屋（heya.js の家具データ。w は部屋の幅 m）
//   }] });
//   if (!b) … WebGL2 が使えない（呼んだ側で静止画を見せる）
//   b.tou[0].ji(ten('よく、眠れる。'), 列, 段)   字の形に明かりを残す準備（moji.js の点の字）
//   b.tou[0].tomosu(窓, true|false, 待つ秒)      1つ点ける・消す
//   b.tou[0].yoru(窓, { haba: .6 }) / hiku()    窓へまっすぐ近づく・引く
//   b.resize(); b.tick(秒); b.dispose();        大きさ・時間・片づけ
import { TATE, YOKO } from './egaku.glsl.js';
import { TAKASA } from './heya.js';
import { kagee } from './kagee.js';

const NA = 'uMen uBai uKu uCam uMe uMasu uKazu uAna uKabeP uIshi uSora uHaji uHikari uKurai uKukaku uKugiri uYoko uYami uDake uSs uKomaka uMado uNiji uHeya uKage'.split(' ');
const sen = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
const iro3 = h => [1, 3, 5].map(i => sen(parseInt(h.slice(i, i + 2), 16)));
const kagiri = (v, a, b) => v < a ? a : v > b ? b : v;

const ISHI = [.0084, .0156, .0322]; // 外壁の色（光の強さ）

// ばね（追いかける値）
export const bane = (x = 0, k = 60, d = 14) => ({ x, v: 0, to: x, k, d, step(dt) {
  for (let n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; n--;) { this.v += (this.k * (this.to - this.x) - this.d * this.v) * h; this.x += this.v * h; }
  if (Math.abs(this.to - this.x) < 1e-4 && Math.abs(this.v) < 1e-3) { const u = this.x !== this.to; this.x = this.to; this.v = 0; return u; } return true; } });

// 蛍光灯の点き方（t：点けてからの秒、kuse：窓ごとの癖 0〜1）
const chikachika = (t, kuse) => {
  if (kuse > .55) return t < .035 ? .55 : 1 - .3 * Math.exp(-(t - .035) * 9);
  if (t < .04) return .7; if (t < .1) return .03; if (t < .135) return .5; if (t < .215 + kuse * .2) return .015;
  return 1 - .38 * Math.exp(-(t - .215) * 6);
};

// 横（yoko=1）か縦に、前後3つずつの平均をとる
const hiroi = (s, d, C, R, yoko) => { const [n, m, a, b] = yoko ? [R, C, C, 1] : [C, R, 1, C]; for (let j = 0; j < n; j++) { let t = 0; const o = j * a; for (let k = -3; k < m; k++) { if (k + 3 < m) t += s[o + (k + 3) * b]; if (k - 4 >= 0) t -= s[o + (k - 4) * b]; if (k >= 0) d[o + k * b] = t / 7; } } };

// 近づく・引くときの、いちばん自然な道のり（van Wijk & Nuij）
function michi(a, b) {
  const r = 1.25, r2 = r * r, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, w0 = a.w, w1 = b.w;
  if (d2 < 1e-6) { const S = Math.log(w1 / w0) / r; return { S: Math.abs(S), at: t => ({ x: a.x + dx * t, y: a.y + dy * t, w: w0 * Math.exp(r * t * S) }) }; }
  const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / r, c0 = Math.cosh(r0);
  return { S, at: t => { const s = t * S, u = w0 / (r2 * d1) * (c0 * Math.tanh(r * s + r0) - Math.sinh(r0)); return { x: a.x + u * dx, y: a.y + u * dy, w: w0 * c0 / Math.cosh(r * s + r0) }; } };
}

class Tou { // 棟：窓の格子ひとつ分
  constructor(oya, o) {
    this.oya = oya; this.o = Object.assign({ ana: [.13, .08, 2.62, .34], kai: 3.4, yuka: .18, san: 0, hikari: [1, 1, 1, 1], sora: null, haji: null, me: [0, 0], kyori: 1.6, kyoriP: 1, iro: .24, sudare: .2, komaka: 0, mieru: true }, o);
    this.cam = { x: 0, y: 0, w: 1 }; this.mae = null; this.p = bane(1, 26, 10.2); this.moku = bane(1, 90, 19); this.me = [bane(0, 30, 11), bane(0, 30, 11)]; this.kurai = [-1e5, -1e5, 1, 0]; this.kukaku = null; this.yami = 1; this.kawari = true; this.n = 0;
  }
  // 大きさが決まったら窓を並べ直す（点いている窓は、同じ割合の所へ引き継ぐ）
  okinaosu(W, H) {
    const g = this.oya.g, o = this.o; this.ku = o.waku(W, H); const m = this.m = o.masu(this.ku[2], this.ku[3]); Object.assign(o, m.o); const n = m.retsu * m.dan, mp = m.h / o.kai, hw = o.heyaHaba ?? m.w / mp - .12;
    this.mp = mp; this.kyori = o.kyori * Math.max(this.ku[3], this.ku[2] * .42);
    this.cam = this.yotta ? this.yoriCam(this.yotta.i, this.yotta.o) : this.hikiCam(); this.mae = null;
    if (n !== this.n || Math.abs(hw - (this.hw || 0)) > .02) {
      this.n = n; this.hw = hw; this.L = new Float32Array(n); this.E = new Float32Array(n); this.T = new Uint8Array(n); this.P = new Float32Array(n).fill(9); this.Q = new Float32Array(n).fill(-1); this.QT = new Float32Array(n); this.A = new Float32Array(n).fill(1); this.K = new Float32Array(n);
      this.a = new Float32Array(n * 8); this.b = new Uint8Array(n * 4);
      this.heya = o.heya(hw); this.heyaTex(this.heya); const R = o.tane || 7; let s = R * 7919 + 13; const rnd = this.rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = 0; i < n; i++) { const c = i % m.retsu, r = i / m.retsu | 0, w = o.wariate ? o.wariate(i, c, r, rnd) : {}, k = i * 4, k2 = (n + i) * 4; const h = w.heya ?? (rnd() * this.heya.length | 0), ura = w.ura ?? rnd() < .5; this.K[i] = rnd();
        this.a[k + 2] = h + (ura ? .5 : 0); this.a[k + 3] = rnd(); this.a[k2] = w.iro ?? kagiri(o.iro + (rnd() - .5) * .3 + (rnd() < .1 ? .55 : 0), 0, 1); const su = w.sudare ?? (rnd() < o.sudare ? .12 + rnd() * rnd() * .95 : 0); this.a[k2 + 1] = su; this.a[k2 + 2] = (w.maku ?? (rnd() < .3 ? 2 : 1)) + (w.temoto ?? 0) * .8; this.a[k2 + 3] = w.akarusa ?? .84 + rnd() * .3; }
      if (this.tm) { g.deleteTexture(this.tm); g.deleteTexture(this.tn); }
      this.tm = this.oya.tex(m.retsu, m.dan * 2, g.RGBA32F, g.RGBA, g.FLOAT, g.NEAREST, this.a); this.tn = this.oya.tex(m.retsu, m.dan, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.LINEAR, this.b); this.naosu = true; o.narabeta?.(this);
    }
    this.kawari = true;
  }
  // 部屋の家具データを面に写す
  heyaTex(L) {
    const g = this.oya.g, HABA = Math.max(this.thh || 0, 4 + Math.max(...L.map(h => h.o.hako.length + h.o.ita.length)) * 3), d = new Float32Array(HABA * L.length * 4), put = (r, i, v) => d.set(v, (r * HABA + i) * 4);
    L.forEach((h, r) => { const { hako, ita } = h.o, te = h.te || [0, 1.5]; ita.sort((a, b) => b[2] - a[2]);
      put(r, 0, [h.oku, hako.length, ita.length, h.tomo]); put(r, 1, [...iro3(h.kabe), h.retsu]); put(r, 2, [...iro3(h.okukabe), te[0]]); put(r, 3, [...iro3(h.yuka), te[1]]);
      [...hako, ...ita].forEach((v, i) => { for (let k = 0; k < 3; k++) put(r, 4 + i * 3 + k, v.slice(k * 4, k * 4 + 4)); }); });
    if (this.th && this.thh === HABA) { g.bindTexture(g.TEXTURE_2D, this.th); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, HABA, L.length, g.RGBA, g.FLOAT, d); return; }
    if (this.th) g.deleteTexture(this.th); this.thh = HABA; this.th = this.oya.tex(HABA, L.length, g.RGBA32F, g.RGBA, g.FLOAT, g.NEAREST, d);
  }
  temoto(i, v) { this.a[(this.n + i) * 4 + 2] = Math.floor(this.a[(this.n + i) * 4 + 2] + .01) + v * .8; this.ura = this.naosu = true; } // 手元の灯り（0〜1）
  heyaKae(r, h) { this.heya[r] = h; this.heyaTex(this.heya); this.kawari = true; } // 部屋の中身を入れ替える（家具を動かす）
  // ---- 明かり ----
  sugu(i, on) { this.T[i] = on ? 1 : 0; this.L[i] = on ? 1 : 0; this.A[i] = 1; this.E[i] = 0; this.P[i] = 9; this.Q[i] = -1; this.naosu = true; }
  // on は true / false、または明るさ（0〜1）。matsu 秒だけ待ってから変わる
  tomosu(i, on, matsu = 0) {
    if (i < 0 || i >= this.n) return; const v = +on; this.naosu = true;
    if (matsu > 0) { this.Q[i] = matsu; this.QT[i] = v; return; }
    this.Q[i] = -1; const mae = this.T[i]; this.T[i] = v > 0 ? 1 : 0; if (v > 0) this.A[i] = v;
    if (mae === this.T[i]) return; this.P[i] = 0; if (!this.T[i]) this.E[i] = Math.max(this.E[i], this.L[i]);
  }
  ji(z, c0, r0) { const { retsu, dan } = this.m, M = this.M = new Uint8Array(this.n); z.forEach((l, r) => { for (let c = 0; c < l.length; c++) if (l[c] === '#') { const x = c0 + c, y = r0 + r; if (x >= 0 && y >= 0 && x < retsu && y < dan) M[y * retsu + x] = 1; } }); return M; }
  // 画面の点 → 窓の番号（なければ -1）。x,y は棟の中の px
  sasu(x, y) { const c = this.cam, m = this.m, z = this.ku[2] / c.w, wx = c.x + (x - this.ku[2] / 2) / z, wy = c.y + (y - this.ku[3] / 2) / z, C = Math.floor((wx - m.x) / m.w), R = Math.floor((wy - m.y) / m.h); return C < 0 || R < 0 || C >= m.retsu || R >= m.dan ? -1 : R * m.retsu + C; }
  mannaka(i) { const m = this.m, o = this.o, c = i % m.retsu, r = i / m.retsu | 0; return { x: m.x + (c + .5) * m.w, y: m.y + (r + 1) * m.h - ((o.ana[1] + o.ana[2]) / 2 + o.yuka) * this.mp }; }
  // ---- 目の動き ----
  hikiCam() { const k = this.o.hiki?.(this) ?? {}; return { x: k.x ?? this.ku[2] / 2, y: k.y ?? this.ku[3] / 2, w: this.ku[2] / (k.bai ?? 1) }; }
  yoriCam(i, { haba = .6, x = .5, y = .5, takasa = 0 } = {}) { const c = this.mannaka(i), o = this.o, ow = (this.m.w - o.ana[0] * 2 * this.mp), oh = (o.ana[2] - o.ana[1]) * this.mp; let w = ow / haba; if (takasa) w = Math.max(w, oh / takasa * this.ku[2] / this.ku[3]); const z = this.ku[2] / w; return { x: c.x - (x - .5) * w, y: c.y - (y - .5) * this.ku[3] / z, w }; }
  mukau(c, sugu) { if (sugu) { this.cam = c; this.mae = null; this.p.x = this.p.to = this.moku.x = this.moku.to = 1; this.p.v = this.moku.v = 0; this.kawari = true; return; }
    const v = this.v || { x: 0, y: 0, w: 0 }; this.mae = michi(this.cam, c); this.saki = c; this.kan = { ...v, t: 0 }; this.p.x = 0; this.p.v = 0; this.moku.x = 0; this.moku.v = 0; this.moku.to = 1; const S = Math.max(.7, this.mae.S); this.p.k = 30 / Math.max(.8, S * .52); this.p.d = 2 * Math.sqrt(this.p.k) * .98; this.kawari = true; }
  yoru(i, o = {}) { this.yotta = { i, o }; this.dake = i; this.mukau(this.yoriCam(i, o), o.sugu); }
  hiku(o = {}) { this.yotta = null; this.mukau(this.hikiCam(), o.sugu); }
  // 時間を進める。描き直しが要るなら true
  susumu(dt) {
    let u = this.kawari; this.kawari = false;
    if (this.mae) { this.moku.step(dt); this.p.to = this.moku.x; this.p.step(dt); const c0 = this.cam, c = this.mae.at(this.p.x), k = this.kan; k.t += dt; const e = k.t * Math.exp(-k.t / .16); c.x += k.x * e; c.y += k.y * e; c.w *= Math.exp(k.w * e); this.v = dt > 0 ? { x: (c.x - c0.x) / dt, y: (c.y - c0.y) / dt, w: Math.log(c.w / c0.w) / dt } : this.v; this.cam = c; u = true; if (Math.abs(1 - this.p.x) < 2e-4 && Math.abs(this.p.v) < 2e-3) { this.cam = this.saki; this.mae = null; this.v = null; } }
    for (const b of this.me) if (b.x !== b.to || b.v) u = b.step(dt) || u;
    if (this.naosu) { const { L, E, T, P, Q, QT, K, a, n } = this; let nao = false;
      for (let i = 0; i < n; i++) { if (Q[i] > 0) { nao = true; Q[i] -= dt; if (Q[i] <= 0) { Q[i] = -1; this.tomosu(i, QT[i]); } }
        if (T[i]) { if (P[i] < 2) { P[i] += dt; L[i] = chikachika(P[i], K[i]) * this.A[i]; nao = true; if (P[i] >= 2) L[i] = this.A[i]; } E[i] = E[i] > .003 ? E[i] * Math.exp(-dt / .1) : 0; }
        else { if (L[i] > .002) { L[i] *= Math.exp(-dt / .022); nao = true; } else L[i] = 0; if (E[i] > .004) { E[i] *= Math.exp(-dt / (.2 + K[i] * .16)); nao = true; } else E[i] = 0; }
        a[i * 4] = L[i]; a[i * 4 + 1] = E[i]; }
      this.naosu = nao; this.utsusu(); u = true; }
    return u;
  }
  utsusu() { // 明かりの状態とにじみを面へ
    const g = this.oya.g, { retsu: C, dan: R } = this.m, L = this.L, b = this.b, n = this.n; const w = this.wk ||= new Float32Array(n), w2 = this.wk2 ||= new Float32Array(n); if (w.length !== n) { this.wk = null; this.wk2 = null; return this.utsusu(); }
    const boka = (s, d) => { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { let t = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const rr = r + y, cc = c + x; if (rr >= 0 && cc >= 0 && rr < R && cc < C) t += s[rr * C + cc] * (x ? 1 : 2) * (y ? 1 : 2); } d[r * C + c] = t / 16; } };
    boka(L, w); boka(w, w2); for (let i = 0; i < n; i++) b[i * 4] = kagiri(w2[i] * 255, 0, 255); for (let k = 0; k < 3; k++) { hiroi(w2, w, C, R, 1); hiroi(w, w2, C, R, 0); } for (let i = 0; i < n; i++) b[i * 4 + 1] = kagiri(w2[i] * 510, 0, 255);
    g.bindTexture(g.TEXTURE_2D, this.tm); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, C, this.ura ? R * 2 : R, g.RGBA, g.FLOAT, this.a, 0); this.ura = false; g.bindTexture(g.TEXTURE_2D, this.tn); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, C, R, g.RGBA, g.UNSIGNED_BYTE, b);
  }
  egaku(bai, men, ss) {
    const { g, u } = this.oya, [x, y, w, h] = this.ku, o = this.o, m = this.m, c = this.cam, z = w / c.w; if (w < 1 || h < 1) return;
    const X = Math.max(0, Math.floor(x * bai)), Y = Math.max(0, Math.floor(y * bai)), X2 = Math.min(men[0], Math.ceil((x + w) * bai)), Y2 = Math.min(men[1], Math.ceil((y + h) * bai)); if (X2 <= X || Y2 <= Y) return; g.scissor(X, men[1] - Y2, X2 - X, Y2 - Y);
    g.uniform4f(u.uKu, x, y, w, h); g.uniform4f(u.uCam, c.x, c.y, z, this.kyori / Math.pow(z, o.kyoriP)); g.uniform2f(u.uMe, (o.me[0] * w + this.me[0].x) / z, (o.me[1] * h + this.me[1].x) / z); g.uniform4f(u.uMasu, m.x, m.y, m.w, m.h); g.uniform2i(u.uKazu, m.retsu, m.dan); g.uniform4fv(u.uAna, o.ana); g.uniform4f(u.uKabeP, o.kai, o.yuka, o.san, o.tenjo ?? TAKASA); g.uniform3fv(u.uIshi, o.ishi ?? ISHI);
    const s = o.sora?.(w, h), e = o.haji?.(w, h) ?? [-1e5, 1e5]; g.uniform4f(u.uSora, s ? s[0] : -1e5, s ? s[1] : 0, s ? s[2] ?? s[0] : 0, s ? s[3] ?? 0 : 0); g.uniform2f(u.uHaji, e[0], e[1]); g.uniform4fv(u.uKukaku, this.kukaku || [1, 1, 1, 1]); g.uniform1f(u.uKugiri, this.kukaku ? 1 : 0); g.uniform1f(u.uYoko, this.hw / 2); g.uniform1f(u.uYami, this.yami); g.uniform2f(u.uDake, this.dake ?? -1, o.dake ? kagiri((z - 1.2) / .8, 0, 1) : 0); g.uniform4fv(u.uHikari, o.hikari); g.uniform4fv(u.uKurai, this.kurai); g.uniform1f(u.uKomaka, o.komaka || m.h * z > 90 ? 1 : 0); g.uniform1i(u.uSs, ss);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tm); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tn); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.th); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, this.oya.kage); g.activeTexture(g.TEXTURE0); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}

export function madoakari(canvas, opt = {}) {
  const g = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) /* Safari系は、描いた絵を残さないと黒くなる */ }); if (!g) return null;
  const oya = { g, u: {}, tex(w, h, i, f, t, s, d) { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, d); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, s); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); return x; } };
  const mk = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; };
  const heiko = g.getExtension('KHR_parallel_shader_compile'), pr = g.createProgram(), v = mk(g.VERTEX_SHADER, TATE), f = mk(g.FRAGMENT_SHADER, YOKO); g.attachShader(pr, v); g.attachShader(pr, f); g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr);
  const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  // 人・椅子・植木の絵を1枚だけ用意する
  const kage = oya.kage = g.createTexture(); g.bindTexture(g.TEXTURE_2D, kage); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, kagee(opt.kage ?? 2048)); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const ji = (opt.ji || '#0a1426').match(/\w\w/g).map(v => parseInt(v, 16) / 255);
  let ma = 1 / 60, mk2 = 0;
  let jun = false, W = 0, H = 0, bai = 1, fb = null, ft = null, fw = 0, fh = 0, ima = 0, tome = 0, lost = false;
  const kansei = () => { if (jun) return true; if (heiko && !g.getProgramParameter(pr, heiko.COMPLETION_STATUS_KHR)) return false; if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.error(g.getShaderInfoLog(f) || g.getProgramInfoLog(pr)); lost = true; return false; } g.useProgram(pr); for (const n of NA) oya.u[n] = g.getUniformLocation(pr, n); g.uniform1i(oya.u.uMado, 0); g.uniform1i(oya.u.uNiji, 1); g.uniform1i(oya.u.uHeya, 2); g.uniform1i(oya.u.uKage, 3); g.enable(g.SCISSOR_TEST); return jun = true; };
  const men = { g, canvas, tou: [], saikou: opt.gaso ?? 1.5, seishi: opt.seishi ?? 2, karui: 1, ss: 1, get jun() { return kansei(); }, get dame() { return lost; }, get bai() { return bai; } };
  men.tou = (opt.tou || []).map(o => new Tou(oya, o));
  men.resize = (w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(window.devicePixelRatio || 1, men.saikou)) => { W = w; H = h; bai = d; const cw = Math.max(1, Math.round(w * d)), ch = Math.max(1, Math.round(h * d)); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } for (const t of men.tou) if (t.o.mieru) t.okinaosu(w, h); };
  const kaku = (b, ss) => { const m = [Math.max(1, Math.round(W * b)), Math.max(1, Math.round(H * b))]; let fbo = null;
    if (m[0] !== canvas.width || m[1] !== canvas.height) { if (!fb) { fb = g.createFramebuffer(); } if (fw !== m[0] || fh !== m[1]) { if (ft) g.deleteTexture(ft); ft = oya.tex(m[0], m[1], g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.LINEAR, null); fw = m[0]; fh = m[1]; g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ft, 0); } fbo = fb; }
    g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.viewport(0, 0, m[0], m[1]); g.scissor(0, 0, m[0], m[1]); g.clearColor(ji[0], ji[1], ji[2], 1); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(pr); g.uniform2f(oya.u.uMen, m[0], m[1]); g.uniform1f(oya.u.uBai, b); for (const t of men.tou) if (t.o.mieru && t.n && t.ku[1] < H && t.ku[1] + t.ku[3] > 0) t.egaku(b, m, ss);
    if (fbo) { g.bindFramebuffer(g.READ_FRAMEBUFFER, fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); g.scissor(0, 0, canvas.width, canvas.height); g.blitFramebuffer(0, 0, m[0], m[1], 0, 0, canvas.width, canvas.height, g.COLOR_BUFFER_BIT, g.LINEAR); } };
  // 動いている間は軽く（men.karui）、止まったら一度だけきれいに描いて、あとは何もしない
  men.tick = (dt, kanarazu = false) => { if (lost || !kansei()) return false; ima += dt; let u = kanarazu; for (const t of men.tou) if (t.o.mieru && t.n) u = t.susumu(dt) || u; if (u) { tome = 0; // 動いている間は、コマの間隔を見て画素の割合を加減する
      ma += (dt - ma) * .1; if (++mk2 > 16) { if (ma > .0235 && men.karui > .45) { men.karui *= .84; mk2 = 0; ma = 1 / 60; } else if (ma < .0145 && men.karui < 1 && mk2 > 120) { men.karui = Math.min(1, men.karui * 1.12); mk2 = 0; } }
      kaku(bai * men.karui, men.ss); }
    else if (tome === 0) { tome = 1; if (men.karui < 1 || men.ss < men.seishi) kaku(bai, men.seishi); } return u; };
  men.dispose = () => { for (const t of men.tou) for (const x of [t.tm, t.tn, t.th]) x && g.deleteTexture(x); g.deleteTexture(kage); if (ft) g.deleteTexture(ft); if (fb) g.deleteFramebuffer(fb); g.deleteBuffer(buf); g.deleteProgram(pr); g.deleteShader(v); g.deleteShader(f); g.getExtension('WEBGL_lose_context')?.loseContext(); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; opt.ushinatta?.(); });
  return men;
}
