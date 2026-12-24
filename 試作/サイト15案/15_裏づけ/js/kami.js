// 厚い紙を、切った形のまま裏返す描画（WebGL2）。使えない環境では null を返す。
//   const k = kami(canvas, { ai: '#0b3a80', ka: '#f1f0ec' });
//   k.resize(幅, 高さ, 倍率)
//   const t = k.han();  k.suru(t, 刷った canvas)          版＝1画面ぶんの絵
//   k.draw({ mai, o, u, dai, utsu, oshi, yubi, hito })     o＝表の版、u＝裏の版、dai＝返った跡に先に敷いてある色の版（なければ u）
// 版の色：赤＝紙の色の割合（0は藍）、緑＝押された字、青＝地の色（1は紙、0は藍）。
// mai の1枚：{ x, y, w, h, tate（true なら横の軸で返る）, saki（+1／-1 先に持ち上がる辺）, p（0〜1）, neji, shinari, uki, dx, dy, rz, f（返らずに字だけ入れかわる割合）, nuki（下に色を敷かない） }
// utsu：返らない所の字の入れかわり（0〜1）。oshi：字の押し跡の深さ。yubi：[x, y, 深さ] 押した所が沈み、画面を180度回した所が同じだけ浮く

const NS = 48, NT = 14, NSs = 10, MAXN = 128;

const KATA = `
layout(location=0) in vec4 a; layout(location=1) in vec4 r; layout(location=2) in vec4 q; layout(location=3) in vec4 z4;
uniform highp sampler2D tP; uniform float ns, atsu; uniform vec4 cam; uniform vec3 hi;
out vec3 vp, vn, vx, vy; out vec2 vF, vB; flat out float men; out float vh; flat out vec4 vr; flat out vec2 jf;
vec3 kata(){
  float f0 = a.x*ns, fk = min(floor(f0 + .001), ns - 1.), fr = f0 - fk; int k = int(fk), g = int(q.y + .5)*2;
  vec4 A = mix(texelFetch(tP, ivec2(k, g), 0), texelFetch(tP, ivec2(k + 1, g), 0), fr), B = mix(texelFetch(tP, ivec2(k, g + 1), 0), texelFetch(tP, ivec2(k + 1, g + 1), 0), fr), P = mix(A, B, a.y);
  bool t = q.x > .5; float L = t ? r.w : r.z, M = t ? r.z : r.w;
  vec2 cs = normalize(P.zw); vec3 ts = vec3(cs.x, 0., cs.y), tt = normalize(vec3(B.x - A.x, M, B.y - A.y)), n = normalize(cross(ts, tt));
  vec3 p = vec3(P.x, (a.y - .5)*M, P.y);
  float s = a.x*L, sb = (1. - a.x)*L, c = a.y*M;
  if (t) { p = p.yxz; n = n.yxz; ts = ts.yxz; tt = tt.yxz; vF = r.xy + vec2(c, s); vB = r.xy + vec2(c, sb); vx = tt; vy = ts; }
  else { vF = r.xy + vec2(s, c); vB = r.xy + vec2(sb, c); vx = ts; vy = tt; }
  men = a.w; vh = a.z; jf = vec2(q.x, q.z); vr = r; vn = n;
  if (a.w > 1.5) vn = a.w > 3.5 ? ts*(a.w > 4.5 ? 1. : -1.) : tt*(a.w > 2.5 ? 1. : -1.);
  p += n*(a.z*atsu*z4.w); p.z += q.w - .5*atsu*z4.w;
  if (z4.z != 0.) { float c = cos(z4.z), k = sin(z4.z); mat2 R = mat2(c, k, -k, c); p.xy = R*p.xy; vn.xy = R*vn.xy; vx.xy = R*vx.xy; vy.xy = R*vy.xy; }
  p.xy += r.xy + r.zw*.5 + z4.xy; vp = p; return p;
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
// 色・光・繊維。平らで静かな時は、CSS の紙（img/kami-*.webp）と同じ色になる
const IRO = `
uniform vec3 ai, ka; uniform sampler2D tK, tS, tO, tU, tD; uniform vec4 cam; uniform vec3 hi; uniform vec2 oo; uniform float d, oshi;
float kage(vec2 p, float z){ vec3 k = texture(tK, (p - cam.xy)/cam.xy/2.4 + .5).rgb; return 1. - (k.r*.28 + k.g*.22)*smoothstep(3., 34., k.b*400. - max(z, 0.))*(1. - smoothstep(8., 90., z)); }
vec2 kobo(sampler2D t, vec2 p){ float s = .8, l = .6*d - .2; vec2 e = vec2(s, 0.)/oo, f = vec2(0., s)/oo, c = p/oo; return vec2(textureLod(t, c + e, l).g - textureLod(t, c - e, l).g, textureLod(t, c + f, l).g - textureLod(t, c - f, l).g); }
float akarusa(vec3 m, vec3 L, float r, float katamuki){ float sh = (.5 + .5*max(dot(m, L), 0.) + max(dot(-m, L), 0.)*.3)/(.5 + .5*L.z); sh = mix(sh, pow(max(sh, 0.), mix(1.55, 1.12, r)), smoothstep(0., .25, katamuki)); return sh > 1. ? 1. + (sh - 1.)*mix(1., .2, r) : sh; }
float seni(vec2 p, vec2 g, vec3 n, vec3 tx, vec3 ty, vec3 L, float r, float sh0, float kt){ vec3 s = texture(tS, p/210.).rgb; vec2 k = (s.rg - .5)*.30 + g; vec3 m = normalize(n + normalize(tx)*k.x + normalize(ty)*k.y); float b = akarusa(m, L, r, kt)/max(sh0, .001)*mix(.975, 1.018, s.b)/mix(.99624, .99178, r); return 1. + (b - 1.)*mix(1., .66, r); }
float kawari(vec3 a, vec3 b, float t){ return mix(a.b, b.b, smoothstep(.2, .8, t)) + (a.r - a.b)*(1. - smoothstep(0., .42, t)) + (b.r - b.b)*smoothstep(.5, 1., t); }`;
// 台：返らない所（字だけが入れかわる）と、返る紙の下（返った後の色が、先に敷いてある）
const VT = `#version 300 es
layout(location=1) in vec4 r; uniform vec4 cam; uniform float ji; out vec2 wp;
void main(){ vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); wp = ji > .5 ? c*cam.xy*2. : r.xy + c*r.zw; vec2 g = wp/cam.xy - 1.; gl_Position = vec4(g.x, -g.y, ji > .5 ? .9999 : .9997, 1.); }`;
const FT = `#version 300 es
precision highp float; in vec2 wp; out vec4 o; ${IRO} uniform sampler2D tI; uniform vec4 mI; uniform float ji, utsu, yr, obi, obk; uniform vec3 yubi;
void main(){
  vec3 L = normalize(hi), n = vec3(0., 0., 1.); vec2 p = wp;
  if (yubi.z != 0.) { vec2 a = wp - yubi.xy, b = wp - (cam.xy*2. - yubi.xy); float s2 = yr*yr, ga = exp(-dot(a, a)/(2.*s2)), gb = exp(-dot(b, b)/(2.*s2)), h = yubi.z*(gb - ga); vec2 dh = yubi.z*(a*ga - b*gb)/s2; p = cam.xy + (wp - cam.xy)*(1. - h/cam.z*2.2); n = normalize(vec3(-dh*2.4, 1.)); }
  vec2 q = (p - mI.xy)/max(mI.zw, vec2(1.)), u = p/oo; float r; vec2 g = vec2(0.);
  if (ji > .5) { vec3 a = texture(tO, u).rgb, b = texture(tU, u).rgb; r = utsu <= 0. ? a.r : utsu >= 1. ? b.r : wp.y < obi || wp.y > cam.y*2. - obi ? (utsu < .5 ? a.r : b.r) : kawari(a, b, utsu); if (oshi > 0.) g = (kobo(tO, p)*(1. - smoothstep(0., .42, utsu)) + kobo(tU, p)*smoothstep(.5, 1., utsu))*mix(.39, .57, r)*oshi; } else { r = texture(tD, u).b; if (wp.y < obi && wp.x < cam.x) { vec3 w = texture(tO, u).rgb; r = mix(r, 1. - r, abs(w.r - w.b)); } }
  float sh = akarusa(n, L, r, 1. - n.z); vec3 c = mix(ai, ka, r)*sh*seni(p, g, n, vec3(1., 0., 0.), vec3(0., 1., 0.), L, r, sh, 1. - n.z);
  if (mI.z > 0. && q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) c = texture(tI, q).rgb;
  o = vec4(c*(obk < .5 && (wp.y < obi || wp.y > cam.y*2. - obi) ? 1. : kage(wp, 0.)), 1.);
}`;
const FS = `#version 300 es
precision highp float; in vec3 vp, vn, vx, vy; in vec2 vF, vB; flat in float men; in float vh; flat in vec4 vr; flat in vec2 jf; out vec4 o; ${IRO}
uniform vec4 mO, mU; uniform float obi;
bool mado(vec4 m, vec2 p){ return m.z > 0. && p.x > m.x && p.y > m.y && p.x < m.x + m.z && p.y < m.y + m.w; }
void main(){
  float sy = oo.y - gl_FragCoord.y/d; if ((sy < obi || sy > oo.y - obi) && vr.y > obi - 1. && vr.y + vr.w < oo.y - obi + 1.) discard;      // 返る紙は、上下の帯の下をくぐる
  vec3 L = normalize(hi); vec2 e = vec2(.75/d), F = clamp(vF, vr.xy + e, vr.xy + vr.zw - e), B = clamp(vB, vr.xy + e, vr.xy + vr.zw - e);
  bool kaeri = normalize(vn).z < 0.; vec3 n = normalize(vn);
  if (men > 1.5) {                                  // 断面：藍と紙の合紙
    if (mado(mO, F) || mado(mU, B)) discard;
    float a = texture(tO, F/oo).b, b = texture(tU, B/oo).b; vec3 c = mix(ai, ka, vh > 0. ? a : b); float s = akarusa(n, L, vh > 0. ? a : b, .3); o = vec4(c*s*.94*kage(vp.xy, vp.z), 1.); return; }
  if (dot(men > .5 ? -n : n, vec3(cam.xy - vp.xy, cam.z - vp.z)) < 0.) discard;
  bool u = men > .5; vec2 p = u ? B : F; vec3 tx = vx, ty = vy;
  if (u) { n = -n; if (jf.x > .5) ty = -ty; else tx = -tx; }
  if (mado(kaeri ? mU : mO, kaeri ? B : F)) discard;
  vec3 t = u ? texture(tU, p/oo, -.4).rgb : texture(tO, p/oo, -.4).rgb; float r = t.r;
  if (!u && jf.y > 0.) r = kawari(t, texture(tU, p/oo, -.4).rgb, jf.y);
  bool fuda = vr.x < 1. && vr.y + vr.w < obi + 1.; if (fuda) { vec2 q = vec2(gl_FragCoord.x/d, sy); vec3 w = texture(tO, q/oo).rgb; r = mix(t.b, 1. - t.b, all(lessThan(q, vr.xy + vr.zw)) ? abs(w.r - w.b) : 0.); }
  float kt = 1. - abs(n.z), sh = akarusa(n, L, r, kt);
  vec2 g = oshi > 0. && !fuda ? (u ? kobo(tU, p) : kobo(tO, p)*(1. - smoothstep(0., .42, jf.y)))*mix(.39, .57, r)*oshi : vec2(0.);
  vec3 c = mix(ai, ka, r)*sh*seni(p, g, n, tx, ty, L, r, sh, kt);
  vec3 v = normalize(vec3(cam.xy - vp.xy, cam.z - vp.z)), hv = normalize(L + v); float sp = pow(max(dot(n, hv), 0.), 22.)*kt*mix(.30, .10, r);
  o = vec4((c + sp)*kage(vp.xy, vp.z), 1.);
}`;

export function kami(canvas, opt = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) });
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pg = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const P = pg(VS, FS), K = pg(VK, FK), Bo = pg(VB, FBO), T = pg(VT, FT);
  const par = (...a) => { for (const [k, v] of a) gl.texParameteri(gl.TEXTURE_2D, k, v); }, C = gl.CLAMP_TO_EDGE;
  const ibuf = new Float32Array(MAXN*12), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, ibuf.byteLength, gl.DYNAMIC_DRAW);

  // 網：表・裏・四つの断面
  const ami = (ns, nt) => {
    const v = [], ix = []; const men = (id, h) => { const o = v.length/4; for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) v.push(i/ns, j/nt, h, id); for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = o + j*(ns + 1) + i, b = a + ns + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } };
    men(0, .5); men(1, -.5);
    for (const [id, t] of [[2, 0], [3, 1]]) { const o = v.length/4; for (let i = 0; i <= ns; i++) v.push(i/ns, t, .5, id, i/ns, t, .01, id, i/ns, t, -.01, id, i/ns, t, -.5, id); for (let i = 0; i < ns; i++) for (const q of [0, 2]) { const a = o + i*4 + q; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5); } }
    for (const [id, s] of [[4, 0], [5, 1]]) { const o = v.length/4; for (let j = 0; j <= nt; j++) v.push(s, j/nt, .5, id, s, j/nt, .01, id, s, j/nt, -.01, id, s, j/nt, -.5, id); for (let j = 0; j < nt; j++) for (const q of [0, 2]) { const a = o + j*4 + q; ix.push(a, a + 1, a + 4, a + 4, a + 1, a + 5); } }
    const va = gl.createVertexArray(); gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (const l of [1, 2, 3]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, (l - 1)*16); gl.vertexAttribDivisor(l, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return { va, n: ix.length, ns };
  };
  const dai = ami(NS, NT), sho = ami(NSs, 1);
  const vq = gl.createVertexArray(); gl.bindVertexArray(vq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const vs = gl.createVertexArray(), sbuf = new Float32Array(MAXN*4), sb = gl.createBuffer(); gl.bindVertexArray(vs); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, sbuf.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(1, 1); gl.bindVertexArray(null);

  // 形の表（1枚に2行）
  const pw = NS + 1, pdat = new Float32Array(pw*MAXN*2*4), tP = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tP); par([gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, pw, MAXN*2, 0, gl.RGBA, gl.FLOAT, null);

  // 紙の繊維：継ぎ目なくつながる256角（赤緑＝傾き、青＝濃さ）
  const tS = gl.createTexture(); {
    const N = 256, r = new Float32Array(N*N); let sd = 7; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
    const so = (gx, gy, am) => { const g = Float32Array.from({ length: gx*gy }, rnd); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x/N*gx, v = y/N*gy, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a*a*(3 - 2*a); b = b*b*(3 - 2*b); const i1 = (i + 1) % gx, j1 = (j + 1) % gy; r[y*N + x] += am*((g[j*gx + i]*(1 - a) + g[j*gx + i1]*a)*(1 - b) + (g[j1*gx + i]*(1 - a) + g[j1*gx + i1]*a)*b); } };
    so(128, 128, .34); so(34, 150, .22); so(150, 30, .2); so(64, 64, .14); so(9, 9, .1);
    const o = new Uint8Array(N*N*4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = r[y*N + x], i = (y*N + x)*4; o[i] = 127.5 + (r[y*N + (x + 1) % N] - c)*408; o[i + 1] = 127.5 + (r[((y + 1) % N)*N + x] - c)*408; o[i + 2] = Math.max(0, Math.min(255, c*255)); o[i + 3] = 255; }
    gl.bindTexture(gl.TEXTURE_2D, tS); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.generateMipmap(gl.TEXTURE_2D); par([gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]);
  }

  // 影の下絵
  const kg = [0, 1].map(() => ({ t: gl.createTexture(), f: gl.createFramebuffer() })); let kw = 0, kh = 0;
  const kageSize = (w, h) => { kw = w; kh = h; for (const g of kg) { gl.bindTexture(gl.TEXTURE_2D, g.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); par([gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]); gl.bindFramebuffer(gl.FRAMEBUFFER, g.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, g.t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); };

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)/255);
  const S = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*x*(x*(x*6 - 15) + 10);
  const me = {
    gl, W: 1, H: 1, D: 1, ai: rgb(opt.ai || '#0b3a80'), ka: rgb(opt.ka || '#f1f0ec'), atsu: opt.atsu || 5, shinari: opt.shinari ?? .1, kageari: false, obi: 0,
    resize(w, h, d) { me.W = w; me.H = h; me.D = d; canvas.width = Math.round(w*d); canvas.height = Math.round(h*d); kageSize(Math.max(64, Math.round(w/4)), Math.max(64, Math.round(h/4))); },
    han() { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 0, 255, 255])); par([gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, C], [gl.TEXTURE_WRAP_T, C]); return t; },
    suru(t, c) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); },
    suteru(t) { gl.deleteTexture(t); },
    shashin(img) { const t = me.han(); me.suru(t, img); return t; },
    draw,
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

  function draw({ mai = [], o, u, dai: td, utsu = 0, oshi = 1, yubi = [0, 0, 0], hito = null }) {
    const { W, H, D } = me, n = Math.min(mai.length, MAXN), A = n <= 12 ? dai : sho, ns = A.ns; let ns2 = 0;
    for (let i = 0; i < n; i++) {
      const m = mai[i], j = i*12; katachi(m, i, ns);
      ibuf[j] = m.x; ibuf[j + 1] = m.y; ibuf[j + 2] = m.w; ibuf[j + 3] = m.h; ibuf[j + 4] = m.tate ? 1 : 0; ibuf[j + 5] = i; ibuf[j + 6] = m.f || 0; ibuf[j + 7] = 0; ibuf[j + 8] = m.dx || 0; ibuf[j + 9] = m.dy || 0; ibuf[j + 10] = m.rz || 0; { const q = Math.min(m.p, 1 - m.p)*16; ibuf[j + 11] = Math.max(m.atsu || 0, q >= 1 ? 1 : q <= 0 ? 0 : q*q*(3 - 2*q)); }
      if (!m.nuki) { sbuf[ns2*4] = m.x; sbuf[ns2*4 + 1] = m.y; sbuf[ns2*4 + 2] = m.w; sbuf[ns2*4 + 3] = m.h; ns2++; }
    }
    if (n) {
      gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ibuf, 0, n*12); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sbuf, 0, ns2*4);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tP); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, pw, n*2, gl.RGBA, gl.FLOAT, pdat, 0);
    }
    const cam = [W/2, H/2, Math.max(W, H)*2.4, 0], hi = [-.55, -.62, .74];
    const kata = Q => { gl.useProgram(Q.p); gl.uniform1i(Q.u.tP, 0); gl.uniform1f(Q.u.ns, ns); gl.uniform1f(Q.u.atsu, me.atsu); gl.uniform4f(Q.u.cam, ...cam); if (Q.u.hi) gl.uniform3f(Q.u.hi, ...hi); };
    if (n || me.kageari) {
      gl.disable(gl.DEPTH_TEST); gl.viewport(0, 0, kw, kh); gl.bindFramebuffer(gl.FRAMEBUFFER, kg[0].f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      if (n) { kata(K); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.bindVertexArray(A.va); gl.drawElementsInstanced(gl.TRIANGLES, A.n, gl.UNSIGNED_SHORT, 0, n); gl.disable(gl.BLEND);
        gl.useProgram(Bo.p); gl.bindVertexArray(vq); gl.uniform1i(Bo.u.t, 1); gl.activeTexture(gl.TEXTURE1);
        for (const [a, b, x, y] of [[0, 1, 1/kw, 0], [1, 0, 0, 1/kh]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, kg[b].f); gl.bindTexture(gl.TEXTURE_2D, kg[a].t); gl.uniform2f(Bo.u.d, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
      me.kageari = n > 0;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);
    [[1, o], [2, u || o], [3, kg[0].t], [4, tS], [6, td || u || o]].forEach(([i, t]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); if (hito) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, hito.tex); }
    const iro = Q => { gl.uniform3f(Q.u.ai, ...me.ai); gl.uniform3f(Q.u.ka, ...me.ka); gl.uniform1i(Q.u.tK, 3); gl.uniform1i(Q.u.tS, 4); gl.uniform1i(Q.u.tO, 1); gl.uniform1i(Q.u.tU, 2); if (Q.u.tD) gl.uniform1i(Q.u.tD, 6); gl.uniform4f(Q.u.cam, ...cam); gl.uniform3f(Q.u.hi, ...hi); gl.uniform2f(Q.u.oo, W, H); gl.uniform1f(Q.u.d, D); gl.uniform1f(Q.u.oshi, oshi); };
    const nashi = [0, 0, 0, 0];
    gl.useProgram(T.p); iro(T); gl.uniform1i(T.u.tI, 5); gl.uniform4f(T.u.mI, ...(hito ? hito.r : nashi)); gl.uniform1f(T.u.utsu, utsu); gl.uniform1f(T.u.obi, me.obi); gl.uniform1f(T.u.obk, mai.some(m => m.y < me.obi - 1 || m.y + m.h > H - me.obi + 1) ? 1 : 0); gl.uniform3f(T.u.yubi, ...yubi); gl.uniform1f(T.u.yr, Math.min(W, H)*.16);
    gl.bindVertexArray(vs); gl.uniform1f(T.u.ji, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); if (ns2) { gl.uniform1f(T.u.ji, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ns2); }
    if (n) { kata(P); iro(P); gl.uniform1f(P.u.obi, me.obi); gl.uniform4f(P.u.mO, ...(hito?.omote ? hito.r : nashi)); gl.uniform4f(P.u.mU, ...(hito?.ura ? hito.r : nashi)); gl.bindVertexArray(A.va); gl.drawElementsInstanced(gl.TRIANGLES, A.n, gl.UNSIGNED_SHORT, 0, n); }
    gl.bindVertexArray(null);
  }
  return me;
}
