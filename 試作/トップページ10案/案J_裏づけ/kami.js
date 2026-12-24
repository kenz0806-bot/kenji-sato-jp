// 厚い紙を何枚にも切って、しならせながら裏返す描画。
//   const k = kami(canvas);  使えない環境では null を返す
//   k.resize(幅, 高さ, 倍率)
//   const t = k.han();  k.suru(t, 刷り下ろした canvas)        … 版（1画面ぶんの絵）を作って写す
//   k.draw({mai, omote: t1, ura: t2, hikari: [x, y], sukashi, kado})
// 版の色の約束：赤＝紙の色の割合（0は藍）、緑＝押された字、青＝切れ目。
// mai の1枚：{x, y, w, h, tate(true なら横軸でまわる), saki(+1／-1 先に持ち上がる辺), p(0〜1), neji}

const NS = 56, NT = 24, NSs = 12;                 // 大きい紙・小さい札の網の細かさ
const MAXN = 128;

const KATA = `
layout(location=0) in vec4 a; layout(location=1) in vec4 r; layout(location=2) in vec4 q; layout(location=3) in vec4 z4;
uniform highp sampler2D tP; uniform float ns, atsu; uniform vec4 cam; uniform vec3 hi; uniform vec4 maku; uniform vec4 maku2;
out vec3 vp, vn, vx, vy; out vec2 vF, vB; flat out float men; out float vh; flat out float jiku; 
vec3 kata(){
  float f0 = a.x*ns, fk = min(floor(f0 + .001), ns - 1.), fr = f0 - fk; int k = int(fk), g = int(q.y + .5)*2;
  vec4 A = mix(texelFetch(tP, ivec2(k, g), 0), texelFetch(tP, ivec2(k + 1, g), 0), fr), B = mix(texelFetch(tP, ivec2(k, g + 1), 0), texelFetch(tP, ivec2(k + 1, g + 1), 0), fr), P = mix(A, B, a.y);
  bool t = q.x > .5; float L = t ? r.w : r.z, M = t ? r.z : r.w;
  vec2 cs = normalize(P.zw); vec3 ts = vec3(cs.x, 0., cs.y), tt = normalize(vec3(B.x - A.x, M, B.y - A.y)), n = normalize(cross(ts, tt));
  vec3 p = vec3(P.x, (a.y - .5)*M, P.y);
  float s = a.x*L, sb = (1. - a.x)*L, c = a.y*M;
  if (t) { p = p.yxz; n = n.yxz; ts = ts.yxz; tt = tt.yxz; vF = r.xy + vec2(c, s); vB = r.xy + vec2(c, sb); vx = tt; vy = ts; }
  else { vF = r.xy + vec2(s, c); vB = r.xy + vec2(sb, c); vx = ts; vy = tt; }
  p.xy += r.xy + r.zw*.5;
  if (q.z > .5 && maku.z > 0.) {                   // 角のめくれ：斜めの軸で巻く
    vec2 u = maku2.xy; float R = maku2.z, e = maku.z - dot(p.xy - maku.xy, u);
    if (e > 0.) { float f = min(e/R, 3.42), w = e - f*R; vec2 cf = vec2(cos(f), sin(f));
      p.xy += u*(e - (R*cf.y + w*cf.x)); p.z += R*(1. - cf.x) + w*cf.y;
      n = vec3(u*cf.y, cf.x); vec3 ux = vec3(u*cf.x, -cf.y); vec2 v = vec2(-u.y, u.x);
      vx = ux*u.x + vec3(v, 0.)*v.x; vy = ux*u.y + vec3(v, 0.)*v.y; } }
  men = a.w; vh = a.z; jiku = q.x; vn = n;
  if (a.w > 1.5) { vec3 yo = a.w > 3.5 ? ts*(a.w > 4.5 ? 1. : -1.) : tt*(a.w > 2.5 ? 1. : -1.); vn = yo; }
  p += n*(a.z*atsu); p.z += q.w - .5*atsu;
  if (z4.z != 0.) { vec2 o = z4.w > .5 ? cam.xy : r.xy + r.zw*.5; float c = cos(z4.z), k = sin(z4.z); mat2 R = mat2(c, k, -k, c); p.xy = o + R*(p.xy - o); vn.xy = R*vn.xy; vx.xy = R*vx.xy; vy.xy = R*vy.xy; }
  p.xy += z4.xy; vp = p; return p;
}`;
const VS = `#version 300 es
precision highp float;${KATA}
void main(){ vec3 p = kata(); float w = cam.z - p.z; gl_Position = vec4((p.x - cam.x)*cam.z/cam.x, -(p.y - cam.y)*cam.z/cam.y, (w - cam.z*.9)*.62*w/cam.z, w); }`;
const VK = `#version 300 es
precision highp float;${KATA}
void main(){ vec3 p = kata(); vec2 s = p.xy - hi.xy/hi.z*max(p.z, 0.); vec2 c = (s - cam.xy)/cam.xy/1.2; gl_Position = vec4(c.x, c.y, 0., 1.); }`;
const FK = `#version 300 es
precision highp float; in vec3 vp; out vec4 o;
void main(){ float z = vp.z, n = smoothstep(0., 14., z), f = smoothstep(24., 220., z); o = vec4(n*(1. - f), n*f, z/400., 1.); }`;
const VB = `#version 300 es
layout(location=0) in vec2 p; out vec2 u; void main(){ u = p*.5 + .5; gl_Position = vec4(p, .9999, 1.); }`;
const FBO = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 d;
void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = -7; i <= 7; i++) { float x = float(i), g = exp(-x*x*.055); vec3 a = texture(t, u + d*x*.9).rgb, b = texture(t, u + d*x*3.1).rgb; s += vec3(a.r, b.g, a.b)*g; w += g; } o = vec4(s/w, 1.); }`;
const IRO = `
uniform vec3 ai, ka; uniform sampler2D tK, tS; uniform vec4 cam; uniform vec3 hi;
float kage(vec2 p, float z){ vec3 k = texture(tK, (p - cam.xy)/cam.xy/2.4 + .5).rgb; return 1. - (k.r*.46 + k.g*.36)*smoothstep(3., 34., k.b*400. - max(z, 0.))*(1. - smoothstep(8., 90., z)); }`;
const FT = `#version 300 es
precision highp float; in vec2 u; out vec4 o; ${IRO} uniform vec3 oku; uniform sampler2D tI; uniform vec4 mI;
void main(){ vec2 p = vec2(u.x, 1. - u.y)*cam.xy*2., q = (p - mI.xy)/max(mI.zw, vec2(1.)); vec3 c = oku; if (mI.z > 0. && q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) c = texture(tI, q).rgb; o = vec4(c*kage(p, 0.), 1.); }`;
const FS = `#version 300 es
precision highp float; in vec3 vp, vn, vx, vy; in vec2 vF, vB; flat in float men; in float vh; flat in float jiku; out vec4 o; ${IRO}
uniform sampler2D tO, tU; uniform vec2 oo; uniform float d, sukashi; uniform vec3 yubi; uniform vec4 mO, mU;
bool mado(vec4 m, vec2 p){ return m.z > 0. && p.x > m.x && p.y > m.y && p.x < m.x + m.z && p.y < m.y + m.w; }
vec2 kobo(sampler2D t, vec2 p, float s, float l){ vec2 e = vec2(s, 0.)/oo, f = vec2(0., s)/oo, c = p/oo; return vec2(textureLod(t, c + e, l).g - textureLod(t, c - e, l).g, textureLod(t, c + f, l).g - textureLod(t, c - f, l).g); }
void main(){
  vec3 L = normalize(hi); float flatL = .5 + .5*L.z;
  bool u = men > .5 && men < 1.5; vec2 p = u ? vB : vF; vec3 n = normalize(vn), tx = vx, ty = vy;
  if (men > 1.5) {                                  // 断面：藍と紙の合紙
    float a = texture(tO, clamp(vF, vec2(1.), oo - 1.)/oo).r, b = texture(tU, clamp(vB, vec2(1.), oo - 1.)/oo).r;
    vec3 c = mix(ai, ka, vh > 0. ? a : b); float s = (.5 + .5*max(dot(n, L), 0.))/flatL; s = s > 1. ? 1. + (s - 1.)*.2 : s; o = vec4(c*s*.94*kage(vp.xy, vp.z), 1.); return; }
  if (u) { n = -n; if (jiku > .5) ty = -ty; else tx = -tx; }
  bool kaeri = normalize(vn).z < 0.; if (mado(kaeri ? mU : mO, kaeri ? vB : vF)) discard;
  vec4 t = u ? texture(tU, p/oo) : texture(tO, p/oo);
  vec3 s = texture(tS, p/210.).rgb; vec2 k = (s.rg - .5)*.30;
  vec2 g = u ? kobo(tU, p, .8, .6*d - .2) : kobo(tO, p, .8, .6*d - .2); k += g*mix(.34, .5, t.r)*1.15;
  vec2 cu = (u ? vF : vB); vec2 h = u ? kobo(tO, cu, 1.5, 1.2 + d*.4) : kobo(tU, cu, 1.5, 1.2 + d*.4);     // 裏から押された字のふくらみ
  if (jiku > .5) h.y = -h.y; else h.x = -h.x;
  float yo = exp(-dot(vp.xy - yubi.xy, vp.xy - yubi.xy)/52000.)*yubi.z; k -= h*sukashi*(.12 + .95*yo);
  vec3 m = normalize(n - normalize(tx)*k.x*-1. - normalize(ty)*k.y*-1.);
  float dif = .5 + .5*max(dot(m, L), 0.), usu = max(dot(-m, L), 0.)*.3, sh = (dif + usu)/flatL;
  vec3 c = mix(ai, ka, t.r); c *= mix(.975, 1.018, s.b);
  float kire = t.b*(.20 + .16*t.r);
  vec3 v = normalize(vec3(cam.xy - vp.xy, cam.z - vp.z)), hv = normalize(L + v);
  float ka2 = 1. - abs(n.z), sp = pow(max(dot(m, hv), 0.), 22.)*ka2*mix(.30, .10, t.r);
  sh = mix(sh, pow(max(sh, 0.), mix(1.55, 1.12, t.r)), smoothstep(0., .25, ka2));
  sh = sh > 1. ? 1. + (sh - 1.)*mix(1., .2, t.r) : sh;
  o = vec4((c*sh*(1. - kire) + sp)*kage(vp.xy, vp.z), 1.);
}`;

export function kami(canvas, opt = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.nokosu });
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pg = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const P = pg(VS, FS), K = pg(VK, FK), Bo = pg(VB, FBO), T = pg(VB, FT);
  const par = (...a) => { for (const [k, v] of a) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const C = gl.CLAMP_TO_EDGE;

  // 網：表・裏・四つの断面
  const ami = (ns, nt) => {
    const v = [], ix = []; const men = (id, h, f) => { const o = v.length/4; for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) v.push(i/ns, j/nt, h, id); for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = o + j*(ns + 1) + i, b = a + ns + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } };
    men(0, .5); men(1, -.5);
    for (const [id, t] of [[2, 0], [3, 1]]) { const o = v.length/4; for (let i = 0; i <= ns; i++) v.push(i/ns, t, .5, id, i/ns, t, 0.01, id, i/ns, t, -0.01, id, i/ns, t, -.5, id); for (let i = 0; i < ns; i++) for (const q of [0, 2]) { const a = o + i*4 + q; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5); } }
    for (const [id, s] of [[4, 0], [5, 1]]) { const o = v.length/4; for (let j = 0; j <= nt; j++) v.push(s, j/nt, .5, id, s, j/nt, 0.01, id, s, j/nt, -0.01, id, s, j/nt, -.5, id); for (let j = 0; j < nt; j++) for (const q of [0, 2]) { const a = o + j*4 + q; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5); } }
    const va = gl.createVertexArray(); gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (const l of [1, 2, 3]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, (l - 1)*16); gl.vertexAttribDivisor(l, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return { va, n: ix.length, ns, men0: ns*nt*6 };
  };
  const ibuf = new Float32Array(MAXN*12), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, ibuf.byteLength, gl.DYNAMIC_DRAW);
  const dai = ami(NS, NT), sho = ami(NSs, 1); let hoso = null; const HS = [120, 84];
  const vq = gl.createVertexArray(); gl.bindVertexArray(vq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  // 形の表（1枚に2行）
  const pw = NS + 1, pdat = new Float32Array(pw*MAXN*2*4), tP = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tP); par([gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, pw, MAXN*2, 0, gl.RGBA, gl.FLOAT, null);

  // 紙の繊維：継ぎ目なくつながる256角（赤緑＝傾き、青＝濃さ）
  const tS = gl.createTexture(); {
    const N = 256, r = new Float32Array(N*N); let sd = 7; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
    const so = (gx, gy, am) => { const g = Float32Array.from({ length: gx*gy }, rnd); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x/N*gx, v = y/N*gy, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a*a*(3 - 2*a); b = b*b*(3 - 2*b); const i1 = (i + 1) % gx, j1 = (j + 1) % gy; r[y*N + x] += am*((g[j*gx + i]*(1 - a) + g[j*gx + i1]*a)*(1 - b) + (g[j1*gx + i]*(1 - a) + g[j1*gx + i1]*a)*b); } };
    so(128, 128, .34); so(34, 150, .22); so(150, 30, .2); so(64, 64, .14); so(9, 9, .1);
    const o = new Uint8Array(N*N*4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = r[y*N + x], i = (y*N + x)*4; o[i] = 127.5 + (r[y*N + (x + 1) % N] - c)*255*1.6; o[i + 1] = 127.5 + (r[((y + 1) % N)*N + x] - c)*255*1.6; o[i + 2] = Math.max(0, Math.min(255, c*255)); o[i + 3] = 255; }
    gl.bindTexture(gl.TEXTURE_2D, tS); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.generateMipmap(gl.TEXTURE_2D); par([gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]);
  }

  // 影の下絵
  const kg = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); return { t, f }; }); let kw = 0, kh = 0;
  const kageSize = (w, h) => { kw = w; kh = h; for (const g of kg) { gl.bindTexture(gl.TEXTURE_2D, g.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); par([gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]); gl.bindFramebuffer(gl.FRAMEBUFFER, g.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)/255);
  const S = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*x*(x*(x*6 - 15) + 10);
  const me = {
    gl, W: 1, H: 1, D: 1, ai: rgb(opt.ai || '#14306f'), ka: rgb(opt.ka || '#f3f1ea'), oku: rgb(opt.oku || '#0b1a40'), atsu: opt.atsu || 5, shinari: opt.shinari ?? .55, kageari: false,
    resize(w, h, d) { me.W = w; me.H = h; me.D = d; canvas.width = Math.round(w*d); canvas.height = Math.round(h*d); kageSize(Math.max(64, Math.round(w/4)), Math.max(64, Math.round(h/4))); },
    han() { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 0, 0, 255])); par([gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]); return t; },
    suru(t, c) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); },
    suteru(t) { gl.deleteTexture(t); },
    shashin(img) { const t = me.han(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); return t; },
    draw, dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };

  // 1枚の形：先の辺から持ち上がり、こちらを通って裏返る。いちばん低い所は、いつも台に触れている
  function katachi(m, i, ns) {
    const L = m.tate ? m.h : m.w, ds = L/ns, G = m.shinari ?? me.shinari, sg = m.saki < 0 ? -1 : 1, p = m.p, nj = (m.neji || 0)*Math.sin(Math.PI*Math.min(1, Math.max(0, p))); let lo = 0;
    for (let e = 0; e < 2; e++) {
      const o = (i*2 + e)*pw*4, phi = s => sg*Math.PI*S(p*(1 + G) - G*(sg > 0 ? 1 - s : s) + nj*(e - .5)), mid = ns/2; let x = 0, z = 0;
      const put = (k, a, b, f) => { pdat[o + k*4] = a; pdat[o + k*4 + 1] = b; pdat[o + k*4 + 2] = Math.cos(f); pdat[o + k*4 + 3] = Math.sin(f); if (b < lo) lo = b; };
      put(mid, 0, 0, phi(.5));
      for (let k = mid + 1; k <= ns; k++) { const f = phi((k - .5)/ns); x += Math.cos(f)*ds; z += Math.sin(f)*ds; put(k, x, z, phi(k/ns)); }
      x = z = 0; for (let k = mid - 1; k >= 0; k--) { const f = phi((k + .5)/ns); x -= Math.cos(f)*ds; z -= Math.sin(f)*ds; put(k, x, z, phi(k/ns)); }
    }
    const up = -lo + (m.uki || 0); if (up) for (let e = 0; e < 2; e++) { const o = (i*2 + e)*pw*4; for (let k = 0; k <= ns; k++) pdat[o + k*4 + 1] += up; }
  }

  function draw({ mai, omote, ura, hikari = [0, 0], sukashi = 0, kado = null, yubi = [0, 0, 0], hito = null }) {
    const { W, H, D } = me, n = Math.min(mai.length, MAXN), ka = kado && kado.n > 0, A = ka ? (hoso ||= ami(...HS)) : n <= 12 ? dai : sho, ns = A === hoso ? NS : A.ns; let ugoku = false;
    for (let i = 0; i < n; i++) { const m = mai[i], o = i*12; katachi(m, i, ns); if (m.p > 0 || m.uki) ugoku = true; ibuf[o] = m.x; ibuf[o + 1] = m.y; ibuf[o + 2] = m.w; ibuf[o + 3] = m.h; ibuf[o + 4] = m.tate ? 1 : 0; ibuf[o + 5] = i; ibuf[o + 6] = m.kado ? 1 : 0; ibuf[o + 7] = m.z || 0; ibuf[o + 8] = m.dx || 0; ibuf[o + 9] = m.dy || 0; ibuf[o + 10] = m.rz || 0; ibuf[o + 11] = m.naka ? 1 : 0; if (m.rz || m.dx || m.dy) ugoku = true; }
    if (ka) ugoku = true;
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ibuf, 0, n*12);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tP); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, pw, n*2, gl.RGBA, gl.FLOAT, pdat, 0);
    const cam = [W/2, H/2, Math.max(W, H)*1.6, 0], hi = [-.55 + hikari[0]*.35, -.62 + hikari[1]*.3, .74], m2 = Math.min(W, H);
    const kata = Q => { gl.useProgram(Q.p); gl.uniform1i(Q.u.tP, 0); gl.uniform1f(Q.u.ns, ns); gl.uniform1f(Q.u.atsu, me.atsu); gl.uniform4f(Q.u.cam, ...cam); if (Q.u.hi) gl.uniform3f(Q.u.hi, ...hi);
      if (ka) { gl.uniform4f(Q.u.maku, kado.x, kado.y, kado.n, 1); gl.uniform4f(Q.u.maku2, kado.ux, kado.uy, kado.R || m2*.12, 0); } else gl.uniform4f(Q.u.maku, 0, 0, 0, 0); };
    if (ugoku || me.kageari) {
      gl.disable(gl.DEPTH_TEST); gl.viewport(0, 0, kw, kh); gl.bindFramebuffer(gl.FRAMEBUFFER, kg[0].f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      if (ugoku) { kata(K); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.bindVertexArray(A.va); gl.drawElementsInstanced(gl.TRIANGLES, A.n, gl.UNSIGNED_SHORT, 0, n); gl.disable(gl.BLEND);
        gl.useProgram(Bo.p); gl.bindVertexArray(vq); gl.uniform1i(Bo.u.t, 1); gl.activeTexture(gl.TEXTURE1);
        for (const [a, b, x, y] of [[0, 1, 1/kw, 0], [1, 0, 0, 1/kh]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, kg[b].f); gl.bindTexture(gl.TEXTURE_2D, kg[a].t); gl.uniform2f(Bo.u.d, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
      me.kageari = ugoku;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, omote); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, ura || omote); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, kg[0].t); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tS); if (hito) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, hito.tex); }
    const iro = Q => { gl.uniform3f(Q.u.ai, ...me.ai); gl.uniform3f(Q.u.ka, ...me.ka); gl.uniform1i(Q.u.tK, 3); gl.uniform1i(Q.u.tS, 4); gl.uniform4f(Q.u.cam, ...cam); gl.uniform3f(Q.u.hi, ...hi); };
    const nashi = [0, 0, 0, 0];
    if (ugoku || hito) { gl.useProgram(T.p); iro(T); gl.uniform3f(T.u.oku, ...me.oku); gl.uniform1i(T.u.tI, 5); gl.uniform4f(T.u.mI, ...(hito ? hito.r : nashi)); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    kata(P); iro(P); gl.uniform1i(P.u.tO, 1); gl.uniform1i(P.u.tU, 2); gl.uniform4f(P.u.mO, ...(hito?.omote ? hito.r : nashi)); gl.uniform4f(P.u.mU, ...(hito?.ura ? hito.r : nashi)); gl.uniform2f(P.u.oo, W, H); gl.uniform1f(P.u.d, D); gl.uniform1f(P.u.sukashi, sukashi); gl.uniform3f(P.u.yubi, ...yubi);
    gl.bindVertexArray(A.va); gl.drawElementsInstanced(gl.TRIANGLES, ugoku ? A.n : A.men0, gl.UNSIGNED_SHORT, 0, n); gl.bindVertexArray(null);
  }
  return me;
}
