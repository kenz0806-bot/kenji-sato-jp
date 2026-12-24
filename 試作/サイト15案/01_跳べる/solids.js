// 白い部屋に置いた「会社」と、それを受けとめる網を描く。WebGL2 だけで書く
import { ATSUMI, FUCHI, TAKASA, WA, TEN, NARASU, SANKAKU, KURASA } from './glyphs.js';

const kaku = (T, s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
export let EM, TAKE, ATSU;                                       // 1字の高さは 9行ぶん。「会社」の高さと厚み（行）
export const ookisa = k => { EM = 9 / 1000 * k; TAKE = TAKASA * EM; ATSU = ATSUMI * EM; }; ookisa(1);
const masume = [2.5, 1];                                         // 1マスの幅と奥行き（行）

/* 輪郭から、壁・面取り・正面の三角を作る。2字を別々に返す */
export function katachi() {
  const ten = kaku(Int16Array, TEN), nara = kaku(Uint8Array, NARASU), san = kaku(Uint16Array, SANKAKU), kura = kaku(Uint8Array, KURASA);
  const wa = []; let s = 0; for (const n of WA) { const p = []; let x = 0; for (let i = 0; i < n; i++) { p.push([ten[(s + i) * 2] / 10, ten[(s + i) * 2 + 1] / 10]); x += p[i][0]; } wa.push({ s, p, ji: x < 0 ? 0 : 1 }); s += n; }
  const D = ATSUMI, dz = [1, .75, .5, .25, 0].map(t => (t - .5) * (D - 2 * FUCHI)), out = [[], []], idx = [[], []], naka = [], ji = [];
  const muki = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; };
  const oku = (L, x, y, z, nx, ny, nz, a) => { const o = out[L]; o.push(x * EM, y * EM, z * EM, nx, ny, nz, a); return o.length / 7 - 1; };
  for (const w of wa) {
    const { p, ji: L } = w, n = p.length, e = p.map((a, i) => muki(a, p[(i + 1) % n])), v = p.map((a, i) => {
      const n0 = e[(i - 1 + n) % n], n1 = e[i], maru = nara[w.s + i]; let m = [n0[0] + n1[0], n0[1] + n1[1]]; const l = Math.hypot(...m) || 1; m = [m[0] / l, m[1] / l]; const k = Math.max(.35, m[0] * n1[0] + m[1] * n1[1]);
      return { n0: maru ? m : n0, n1: maru ? m : n1, uchi: [a[0] - m[0] * FUCHI / k, a[1] - m[1] * FUCHI / k] };
    });
    v.forEach((q, i) => { naka[w.s + i] = q.uchi; ji[w.s + i] = L; });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, A = [], K = [];
      for (let k = 0; k < 5; k++) { const a0 = kura[((w.s + i) * 2 + 1) * 5 + k] / 255, a1 = kura[((w.s + j) * 2) * 5 + k] / 255; A.push(oku(L, ...p[i], dz[k], ...v[i].n1, 0, a0), oku(L, ...p[j], dz[k], ...v[j].n0, 0, a1)); }
      for (let k = 0; k < 4; k++) idx[L].push(A[k * 2], A[k * 2 + 2], A[k * 2 + 1], A[k * 2 + 1], A[k * 2 + 2], A[k * 2 + 3]);
      const z0 = D / 2 - FUCHI; for (let k = 0; k < 4; k++) { const f = k / 3 * Math.PI / 2, c = Math.cos(f), sn = Math.sin(f); for (const [q, r, nn, ao] of [[p[i], v[i].uchi, v[i].n1, kura[((w.s + i) * 2 + 1) * 5] / 255], [p[j], v[j].uchi, v[j].n0, kura[((w.s + j) * 2) * 5] / 255]]) K.push(oku(L, q[0] + (r[0] - q[0]) * (1 - c), q[1] + (r[1] - q[1]) * (1 - c), z0 + FUCHI * sn, nn[0] * c, nn[1] * c, sn, ao + (1 - ao) * sn)); }
      for (let k = 0; k < 3; k++) idx[L].push(K[k * 2], K[k * 2 + 1], K[k * 2 + 2], K[k * 2 + 1], K[k * 2 + 3], K[k * 2 + 2]);
    }
  }
  const men = naka.map((q, i) => oku(ji[i], q[0], q[1], D / 2, 0, 0, 1, 1)); for (let i = 0; i < san.length; i += 3) idx[ji[san[i]]].push(men[san[i]], men[san[i + 1]], men[san[i + 2]]);
  return { ji: out.map((o, L) => { let a = 1e9, b = -1e9; for (let i = 0; i < o.length; i += 7) { a = Math.min(a, o[i]); b = Math.max(b, o[i]); } return { v: new Float32Array(o), i: new Uint16Array(idx[L]), x: (a + b) / 2, hw: (b - a) / 2 }; }), wa };
}

const SEN = `
vec2 ito2(vec2 uv, vec2 futo){                                  // 糸。どこから見ても、太さが変わらない
  vec2 dv = vec2(length(vec2(dFdx(uv.x), dFdy(uv.x))), length(vec2(dFdx(uv.y), dFdy(uv.y)))), k = abs(fract(uv + .5) - .5) / dv;
  vec2 a = clamp(futo * .5 + .5 - k, 0., 1.) * min(vec2(1.), futo), usu = clamp(futo * dv, 0., 1.);
  return mix(a, usu, smoothstep(.22, .5, dv)); }`;

const AMI_V = `#version 300 es
precision highp float; in vec2 aP; in vec3 aH; uniform mat4 uP; uniform vec4 uS; out vec3 vW; out vec2 vG;
void main(){ vW = vec3(aP.x * uS.x + uS.z, aH.x, aP.y * uS.y + uS.w); vG = aH.yz; gl_Position = uP * vec4(vW, 1.); }`;
const AMI_F = `#version 300 es
precision highp float; in vec3 vW; in vec2 vG; out vec4 o;
uniform vec3 uE, uB; uniform vec2 uHan, uFuto; uniform vec4 uKoi, uK; uniform float uFuchi, uWaku, uZen, uTat, uQ, uD, uOku; uniform sampler2D uKage, uNe, uMoji; uniform vec4 uAna[3]; uniform float uYawa;
const vec3 AI = vec3(.0392, .3059, .6275); ${SEN}
vec3 kage(sampler2D t, vec2 p){ return texture(t, p).rgb; }
void main(){
  vec2 uv = vec2((vW.x + uHan.x) / ${masume[0].toFixed(1)}, (vW.z + uHan.y) / ${masume[1].toFixed(1)});
  float w = distance(uE, vW), en = uD / w; vec2 a = ito2(uv, uFuto * uQ * en);
  float oku = mix(1., clamp(1.12 - (w / uD - .8) * 1.15, .12, 1.), uOku);
  vec3 n = normalize(vec3(-vG.x, 1., -vG.y));
  // 糸の濃さ：傾いて束になる所ほど濃い
  float kata = 1. - n.y, sen = 1. - (1. - a.y * uKoi.x) * (1. - a.x * uKoi.y);
  sen *= mix(1., 1.5, clamp(kata * 2., 0., 1.)) * oku;
  // 面：沈んだ所だけ、うすく陰る
  float hi = dot(n, normalize(vec3(-.42, .8, -.44))), men = uKoi.z * clamp((.8 - hi) * 1.6 + .02, 0., 1.) * uZen;
  // 影
  float b = max(0., uB.y - vW.y), k1 = smoothstep(0., 5., b), k2 = smoothstep(3., 12., b);
  vec2 q = vec2(vW.x - uB.x - (b + uK.w) * uK.x, vW.z - uB.z - (b + uK.w) * uK.y), t = vec2(q.x / 40. + .5, q.y / 20. + .5);
  vec3 s = mix(texture(uNe, t).rgb, texture(uKage, t).rgb, uTat); float ks = mix(mix(s.r, s.g, k1), s.b, k2) * uK.z;
  float ti = texture(uKage, vec2((vW.x - uB.x) / 40. + .5, (vW.z - uB.z) / 20. + .5)).a * exp(-b * 1.6) * uTat;   // 触れている所
  vec4 c = vec4(AI * .7, 1.) * (1. - (1. - ks) * (1. - ti * .62));   // 影も藍
  c = c + vec4(AI, 1.) * men * (1. - c.a);
  // 数字
  if (uKoi.w > .003) { float m = texture(uMoji, vec2(vW.x / (uHan.x * 2.) + .5, vW.z / (uHan.y * 2.) + .5)).r * uKoi.w; c = mix(c, vec4(.42, .5, .62, 1.), m); }
  c = mix(c, vec4(AI, 1.), clamp(sen, 0., 1.));
  // 選んだ範囲の枠
  if (uFuchi > 0.) { vec2 e = uHan - abs(vW.xz), d = e / vec2(length(vec2(dFdx(vW.x), dFdy(vW.x))), length(vec2(dFdx(vW.z), dFdy(vW.z)))); float f = uFuchi * uQ * en, r = max(1. - clamp(abs(d.x) - f * .5 + .5, 0., 1.), 1. - clamp(abs(d.y) - f * .5 + .5, 0., 1.)); r *= step(-f * .5 - .5, min(d.x, d.y)); if (min(e.x, e.y) < 0.) c = vec4(0.); c = mix(c, vec4(AI, 1.), r * mix(1., oku, .5) * uWaku); }
  // 文字の置いてある所は、糸を出さない
  for (int i = 0; i < 3; i++) if (uAna[i].z > 0.) { vec2 h = abs(gl_FragCoord.xy - uAna[i].xy) - uAna[i].zw; c *= clamp(max(h.x, h.y) / (uYawa * uQ) + .5, 0., 1.); }
  o = c * uZen; }`;
const KAI_V = `#version 300 es
precision highp float; in vec3 aP, aN; in float aA; uniform mat4 uP; uniform vec3 uO; uniform vec4 uR; uniform vec4 uJ; out vec3 vN, vW, vL; out float vA;
mat3 rx(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 ry(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rz(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
void main(){ vec3 c = vec3(uJ.x, uJ.y, 0.), p = aP - c; p *= vec3(uJ.z, uR.w, uJ.z); mat3 m = rz(uR.z);
  vec3 q = vec3(uJ.x, 0., 0.) + m * p; mat3 g = ry(uR.y) * rx(-uR.x); vW = g * q + uO; vN = g * (m * aN); vL = aP; vA = aA; gl_Position = uP * vec4(vW, 1.); }`;
const KAI_F = `#version 300 es
precision highp float; in vec3 vN, vW, vL; in float vA; out vec4 o; uniform vec3 uE, uB; uniform vec2 uHan; uniform float uQ, uD, uTat, uUtsu; ${SEN}
const vec3 KAGE = vec3(.0010, .0240, .1330), HIKARI = vec3(.0046, .0800, .3500);
float hako(vec3 r, vec3 c, vec2 h, float b){ vec3 d = normalize(c), x = normalize(cross(vec3(0.,1.,0.), d)), y = cross(d, x); float z = dot(r, d); if (z <= 0.) return 0.; vec2 p = abs(vec2(dot(r, x), dot(r, y)) / z) - h; return (1. - smoothstep(-b, b, p.x)) * (1. - smoothstep(-b, b, p.y)); }
void main(){
  vec3 N = normalize(vN), V = normalize(uE - vW), R = reflect(-V, N); float nv = max(dot(N, V), 0.), h = clamp((vW.y - uB.y) / 8.5, 0., 1.);
  // 白い部屋の光：上の大きな面、左奥の強い光、手前のやわらかい光、下の白いシートの照り返し
  float ue = N.y * .5 + .5, oku = max(dot(N, normalize(vec3(-.42, .8, -.44))), 0.), shita = (1. - ue) * (1. - h) * (1. - h);
  vec3 l = vec3(uB.x - 13., 13., 15.) - vW; float mae = mix(max(dot(N, normalize(vec3(-.55, .25, .8))), 0.), max(dot(N, normalize(l)), 0.) * 420. / dot(l, l), .7);   // 左の手前にある、大きな窓
  float d = .22 + .26 * ue + .60 * oku + .48 * mae + .30 * shita;
  d *= mix(.62, 1., smoothstep(-.02, .10, h));                                          // 足もと
  float A = vA * vA * .5 + vA * .5; A = mix(A, 1., smoothstep(.12, .75, N.z) * .8); vec3 c = mix(KAGE, HIKARI, smoothstep(.16, 1.35, d)) * mix(.42, 1., A);
  // 映り込み：正面には遠くの床の光と網、角と上の面には部屋の光
  float F = .07 + .5 * pow(1. - nv, 5.), sora = hako(R, vec3(-.5, .9, .35), vec2(.75, .42), .35) * .9 + hako(R, vec3(-1., .35, .3), vec2(.3, .8), .3) * .5 + .16;
  float obi = exp(-pow((R.y + .10) / .075, 2.)) * (.75 + .5 * smoothstep(.2, -.5, R.x));   // 床の果ての、明るい帯
  if (R.y < -.01 && uUtsu > 0.) { float t = (uB.y - vW.y) / R.y; vec2 p = vW.xz + R.xz * t, g = vec2((p.x + uHan.x) / ${masume[0].toFixed(1)}, p.y + uHan.y), a = ito2(g, vec2(1.4) * uQ); float usu = exp(-t * .07); sora = mix(.2, 1. - max(a.x, a.y) * .4, usu * uUtsu * .8); }
  c += mix(vec3(.06, .40, 1.), vec3(.30, .66, 1.), smoothstep(.08, .4, F)) * (sora + obi * 1.5) * F * mix(.25, 1., A) * .4;
  c += vec3(.15, .30, .55) * pow(max(dot(N, normalize(normalize(l) + V)), 0.), 50.) * mix(.05, .46, smoothstep(.004, .05, length(fwidth(N)))) * mix(.4, 1., A);   // 角だけを走る、細い光
  o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;

/* 影の元。形を床に倒して、3段にぼかす */
function kageru(wa, neru, SX, SZ) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), S = W / 40; x.fillStyle = '#fff';
  const n = neru ? 1 : 14; for (let k = 0; k < n; k++) { const z0 = neru ? 0 : (k / (n - 1) - .5) * ATSU; x.beginPath(); for (const w of wa) w.p.forEach((p, i) => { const px = p[0] * EM, py = p[1] * EM, X = neru ? px : px + py * SX, Z = neru ? TAKE / 2 - py : z0 + py * SZ; x[i ? 'lineTo' : 'moveTo']((X + 20) * S, (Z + 10) * S); }); x.fill('evenodd'); }
  const a = x.getImageData(0, 0, W, H).data, m = new Float32Array(W * H), out = new Uint8Array(W * H * 4); for (let i = 0; i < m.length; i++) m[i] = a[i * 4] * (a[i * 4 + 3] / 255);
  const boke = (s, r) => { let p = Float32Array.from(s), q = new Float32Array(s.length); for (let t = 0; t < 3; t++) { for (let j = 0; j < H; j++) { let u = 0; for (let i = -r; i < W; i++) { if (i + r < W) u += p[j * W + i + r]; if (i - r - 1 >= 0) u -= p[j * W + i - r - 1]; if (i >= 0) q[j * W + i] = u / (2 * r + 1); } } for (let i = 0; i < W; i++) { let u = 0; for (let j = -r; j < H; j++) { if (j + r < H) u += q[(j + r) * W + i]; if (j - r - 1 >= 0) u -= q[(j - r - 1) * W + i]; if (j >= 0) p[j * W + i] = u / (2 * r + 1); } } } return p; };
  [2, 9, 24].forEach((r, k) => { const b = boke(m, r); for (let i = 0; i < b.length; i++) out[i * 4 + k] = Math.min(255, b[i]); });
  // いちばん下の切り口を、厚みのぶんだけ床に広げる
  x.clearRect(0, 0, W, H); if (!neru) { x.save(); x.beginPath(); x.rect(0, (10 - ATSU / 2) * S, W, ATSU * S); x.clip(); x.beginPath(); for (const w of wa) w.p.forEach((p, i) => { x[i ? 'lineTo' : 'moveTo']((p[0] * EM + 20) * S, (10 - (p[1] * EM - .2) * 400) * S); }); x.fill('evenodd'); x.restore(); }
  const f = x.getImageData(0, 0, W, H).data; for (let i = 0; i < m.length; i++) m[i] = f[i * 4 + 3]; const t = boke(m, 4); for (let i = 0; i < m.length; i++) out[i * 4 + 3] = Math.min(255, t[i] * 1.25);
  return { out, W, H };
}

export function butai(canvas, han) {
  const g = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: true, stencil: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!g) return null;
  const pg = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p, u, a: s => g.getAttribLocation(p, s) }; };
  const A = pg(AMI_V, AMI_F), K = pg(KAI_V, KAI_F), kt = katachi(), SX = .30, SZ = .52;
  const buf = (t, d, u) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, u || g.STATIC_DRAW); return b; };
  // 網の面
  const { w, d, m } = han, NX = Math.round(w / m) * 2 + 1, NZ = Math.round(d / m) * 2 + 1, xz = new Float32Array(NX * NZ * 2), ix = new Uint32Array((NX - 1) * (NZ - 1) * 6), H = new Float32Array(NX * NZ * 3);
  for (let j = 0, o = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { xz[o++] = i / (NX - 1) - .5; xz[o++] = j / (NZ - 1) - .5; }
  for (let j = 0, o = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; ix[o++] = a; ix[o++] = a + NX; ix[o++] = a + 1; ix[o++] = a + 1; ix[o++] = a + NX; ix[o++] = a + NX + 1; }
  const va = g.createVertexArray(); g.bindVertexArray(va); buf(g.ARRAY_BUFFER, xz); g.enableVertexAttribArray(A.a('aP')); g.vertexAttribPointer(A.a('aP'), 2, g.FLOAT, false, 0, 0); const hb = buf(g.ARRAY_BUFFER, H, g.DYNAMIC_DRAW); g.enableVertexAttribArray(A.a('aH')); g.vertexAttribPointer(A.a('aH'), 3, g.FLOAT, false, 0, 0); buf(g.ELEMENT_ARRAY_BUFFER, ix);
  // 外に広がるシート（平ら）
  const vb = g.createVertexArray(); g.bindVertexArray(vb); buf(g.ARRAY_BUFFER, new Float32Array([-.5, -.5, -.5, .5, .5, -.5, .5, .5])); g.enableVertexAttribArray(A.a('aP')); g.vertexAttribPointer(A.a('aP'), 2, g.FLOAT, false, 0, 0); g.disableVertexAttribArray(A.a('aH')); g.vertexAttrib3f(A.a('aH'), 0, 0, 0);
  const ji = kt.ji.map(j => { const v = g.createVertexArray(); g.bindVertexArray(v); buf(g.ARRAY_BUFFER, j.v); for (const [n, s, o] of [['aP', 3, 0], ['aN', 3, 12], ['aA', 1, 24]]) { const l = K.a(n); if (l < 0) continue; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, s, g.FLOAT, false, 28, o); } buf(g.ELEMENT_ARRAY_BUFFER, j.i); return { v, n: j.i.length, x: j.x, hw: j.hw }; }); g.bindVertexArray(null);
  const tex = (u, f) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); f(t); return t; };
  const nuru = o => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, o.W, o.H, 0, g.RGBA, g.UNSIGNED_BYTE, o.out);
  tex(0, () => nuru(kageru(kt.wa, false, SX, SZ))); tex(1, () => nuru(kageru(kt.wa, true)));
  tex(2, () => g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])));
  const P = new Float32Array(16), ANA = new Float32Array(12); let W = 0, Hh = 0, q = 1, ME = null;
  return {
    g, ji, H, NX, NZ,
    moji(c) { g.activeTexture(g.TEXTURE2); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); },
    /* 画面の点の、ちょうど下にあるシートの場所 [x, z] */
    jimen(px, py) { if (!ME) return null; const { u, sx, sy, T, D, X, Y, Z } = ME, a = (px - sx) / u, b = (sy - py) / u, r = [0, 1, 2].map(i => X[i] * a + Y[i] * b - Z[i] * D), e = [0, 1, 2].map(i => T[i] + Z[i] * D); if (r[1] > -1e-4) return null; const t = -e[1] / r[1]; return [e[0] + r[0] * t, e[2] + r[2] * t]; },
    hiroge(w, h, r) { W = w; Hh = h; q = r; canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); },
    /* s：{u 1行のpx, sx sy 注視点の画面の位置, T 注視点, fu 見おろす角, D 距離, ami {h}, B 会社の底, kai [{y,x,ro,no}], neru 0〜1, yaw …} */
    kaku(s) {
      const { u, sx, sy, T, fu, D } = s, c = Math.cos(fu), n = Math.sin(fu), ne = 4, fa = D * 6, a = (fa + ne) / (fa - ne), b = -2 * fa * ne / (fa - ne);
      // 画面の好きな位置に置いても、形がゆがまない（レンズだけをずらす）
      const f = (r) => r[0] * T[0] + r[1] * T[1] + r[2] * T[2], X = [1, 0, 0], Y = [0, c, -n], Z = [0, n, c], ax = 2 * u * D / W, ay = 2 * u * D / Hh, ox = 2 * sx / W - 1, oy = 1 - 2 * sy / Hh;
      ME = { u, sx, sy, T, D, X, Y, Z };
      const row = (k, v) => { P[k] = v[0]; P[k + 4] = v[1]; P[k + 8] = v[2]; P[k + 12] = v[3]; }, wv = [-Z[0], -Z[1], -Z[2], D + f(Z)], xv = [...X, -f(X)], yv = [...Y, -f(Y)];
      row(0, wv.map((v, i) => ax * xv[i] + ox * v)); row(1, wv.map((v, i) => ay * yv[i] + oy * v)); row(2, wv.map((v, i) => a * v + (i === 3 ? b : 0))); row(3, wv);
      const E = [T[0] + Z[0] * D, T[1] + Z[1] * D, T[2] + Z[2] * D];
      g.viewport(0, 0, canvas.width, canvas.height); g.clearColor(0, 0, 0, 0); g.clearStencil(0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT | g.STENCIL_BUFFER_BIT); g.disable(g.CULL_FACE);
      const men = (sen, kazu) => {
        g.useProgram(A.p); g.uniformMatrix4fv(A.u.uP, false, P); g.uniform3fv(A.u.uE, E); g.uniform3f(A.u.uB, s.B[0], s.B[1], s.B[2]); g.uniform2f(A.u.uHan, w / 2, d / 2); g.uniform1i(A.u.uKage, 0); g.uniform1i(A.u.uNe, 1); g.uniform1i(A.u.uMoji, 2);
        g.uniform2f(A.u.uFuto, s.futo[0], s.futo[1]); g.uniform4f(A.u.uKoi, sen[0], sen[1], sen[2], kazu); g.uniform4f(A.u.uK, SX, SZ, s.kage, s.uku || 0); g.uniform1f(A.u.uTat, 1 - s.neru); g.uniform1f(A.u.uQ, q); g.uniform1f(A.u.uD, D); g.uniform1f(A.u.uOku, s.oku); g.uniform1f(A.u.uYawa, s.yawa || 40); g.uniform1f(A.u.uWaku, s.waku === undefined ? 1 : s.waku); const h = s.ana || []; for (let i = 0; i < 3; i++) { const o = i * 4; ANA[o] = (h[o] || 0) * q; ANA[o + 1] = (Hh - (h[o + 1] || 0)) * q; ANA[o + 2] = (h[o + 2] || 0) * q; ANA[o + 3] = (h[o + 3] || 0) * q; } g.uniform4fv(A.u['uAna[0]'], ANA);
      };
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST); g.disable(g.STENCIL_TEST);
      if (s.soto > .003) { men([s.soto * .5, s.soto * .5, 0], 0); g.uniform1f(A.u.uFuchi, 0); g.uniform1f(A.u.uZen, 1); g.uniform4f(A.u.uS, w * 5, d * 7, 0, 0); g.bindVertexArray(vb); g.enable(g.STENCIL_TEST); g.stencilFunc(g.ALWAYS, 0, 255); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.disable(g.STENCIL_TEST); }
      g.bindVertexArray(va); if (s.h) { g.bindBuffer(g.ARRAY_BUFFER, hb); g.bufferSubData(g.ARRAY_BUFFER, 0, H); }
      men(s.koi, s.kazu); g.uniform1f(A.u.uFuchi, s.fuchi); g.uniform1f(A.u.uZen, s.zen); g.uniform4f(A.u.uS, w, d, 0, 0); g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_INT, 0);
      if (s.kai) {
        g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.disable(g.BLEND); g.enable(g.STENCIL_TEST); g.stencilFunc(g.ALWAYS, 1, 255); g.stencilOp(g.KEEP, g.KEEP, g.REPLACE);
        g.useProgram(K.p); g.uniformMatrix4fv(K.u.uP, false, P); g.uniform3fv(K.u.uE, E); g.uniform3f(K.u.uB, s.B[0], s.B[1], s.B[2]); g.uniform2f(K.u.uHan, w / 2, d / 2); g.uniform1f(K.u.uQ, q); g.uniform1f(K.u.uD, D); g.uniform1f(K.u.uUtsu, s.utsu);
        s.kai.forEach((o, i) => { g.uniform3f(K.u.uO, o.x, o.y, o.z); g.uniform4f(K.u.uR, o.ne, o.yaw, o.ro, o.no); g.uniform4f(K.u.uJ, ji[i].x, TAKE / 2, 1 / Math.sqrt(o.no), 0); g.bindVertexArray(ji[i].v); g.drawElements(g.TRIANGLES, ji[i].n, g.UNSIGNED_SHORT, 0); });
        // 手前の糸を、もう一度だけ「会社」の上に重ねる
        g.enable(g.BLEND); g.stencilFunc(g.EQUAL, 1, 255); g.stencilOp(g.KEEP, g.KEEP, g.KEEP); g.depthMask(false); g.bindVertexArray(va); men([s.koi[0], s.koi[1], s.koi[2] * .4], 0); g.uniform1f(A.u.uFuchi, s.fuchi); g.uniform1f(A.u.uZen, s.zen); g.uniform4f(A.u.uS, w, d, 0, 0); g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_INT, 0); g.depthMask(true); g.disable(g.STENCIL_TEST); g.disable(g.DEPTH_TEST);
      }
      // 右下の、つまむ所。いつも正面を向いた四角
      if (s.tumami > .02) { const p = [w / 2, 0, d / 2], v = [0, 1, 2, 3].map(k => P[k] * p[0] + P[k + 4] * p[1] + P[k + 8] * p[2] + P[k + 12]), X0 = (v[0] / v[3] * .5 + .5) * canvas.width, Y0 = (v[1] / v[3] * .5 + .5) * canvas.height; g.enable(g.SCISSOR_TEST); for (const [k, c1] of [[17, [1, 1, 1]], [13, [.0392, .3059, .6275]]]) { const e = Math.round(k * q * s.tumami); g.scissor(Math.round(X0 - e / 2), Math.round(Y0 - e / 2), e, e); g.clearColor(...c1, 1); g.clear(g.COLOR_BUFFER_BIT); } g.disable(g.SCISSOR_TEST); }
      g.bindVertexArray(null);
    },
  };
}
