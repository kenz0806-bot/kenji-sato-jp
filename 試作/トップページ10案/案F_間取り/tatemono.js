/* tatemono.js — 箱でできた建物を、平面図（真上）⇄ 模型（斜め上）で描く部品。外部の部品は使わない（WebGL2）。
 *
 * 使い方
 *   import { tatemono } from './tatemono.js';
 *   const t = tatemono(canvas, {
 *     hako: [{ x:0, y:0, w:4, d:.6, h:1.1, iro:'#7e2b22' }],   // 箱。x,y=中心、w,d=幅と奥行き、h=高さ、z=底の高さ、r=向き（ラジアン）
 *     sen:  [{ p:[[-5,5.6],[5,5.6]], futo:1.2, iro:'#17181b' }], // 床に引く線。p は折れ線。t=0〜1 で描きかけにできる
 *     hito: [{ x:0, y:3, ookisa:1 }],                          // 木の人形
 *     kamera: { a:-24, e:52, s:80, px:400, py:400, ox:0, oy:0 }, // a=向き e=見下ろす角度（90で平面図） s=1目盛りの画素 px,py に床の ox,oy が来る
 *     iro: { yuka:'#e7e4dc', sumi:'#17181b' } });
 *   t.hako[0].h = 2; t.katachi();   // 形を変えたら katachi() を呼ぶ（床の陰を計算し直す）
 *   t.tick(dt);                     // 1コマ描く（毎コマ呼ぶ。何も変わっていなければ描かない）
 *   t.resize(); t.dispose();
 *   t.gamen(x,y,z) → 画面の位置 / t.yuka(px,py) → 床の位置 / t.matrix('yuka',x,y,z,k) → 床や壁に寝かせる CSS の transform
 *   t.yane = [左, 奥, 右, 手前, 軒の高さ];   // 屋根をかけた範囲（奥ほど暗くなる）。無いときは null
 *   t.ng … WebGL2 が使えないとき true（何も描かない）
 *
 * 光は1方向。影は日の側から見た深度で作り、床の暗がりと照り返しは「上から見た地図」（＝平面図）から求める。
 */

const PI = Math.PI, RAD = PI / 180;
/** '#rrggbb' を計算用の明るさ（線形）へ */
function sen2(s) {
  const n = parseInt(s.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
}
const iroOboe = new Map();
const iro = c => Array.isArray(c) ? c : iroOboe.get(c) || iroOboe.set(c, sen2(c)).get(c);

// ---------------------------------------------------------------- シェーダ
const ATAMA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`;
const HAKO_V = `
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
layout(location=2) in vec4 ax; layout(location=3) in vec4 ay; layout(location=4) in vec4 az;   // 箱の3つの軸（長さ込み）と位置
layout(location=5) in vec4 c0; layout(location=6) in vec4 c1;                                  // 側面の色＋材 / 切り口の色＋縁
uniform mat4 V;
out vec3 P, N, C0, C1; out vec4 Q; flat out float zai;
void main(){
  vec3 w = vec3(ax.w, ay.w, az.w) + ax.xyz*p.x + ay.xyz*p.y + az.xyz*p.z;
  if(p.z < .5 && w.z < .02 && az.z > .5*length(az.xyz)) w.z -= .06;                             // 立っている箱は、底を床の下まで延ばす（足もとに光が漏れない）
  P = w; N = normalize(n.x!=0. ? ax.xyz*n.x : n.y!=0. ? ay.xyz*n.y : az.xyz*n.z);
  C0 = c0.rgb; C1 = c1.rgb; zai = c0.a; Q = vec4(p, n.z);
  gl_Position = V*vec4(w, 1.); if(n.z == 0.) gl_Position.z += .0006;                            // 箱どうしの継ぎ目が切り口に出ないよう、側面をわずかに奥へ
}`;
const HITO_V = `
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
layout(location=2) in vec4 b; layout(location=3) in vec4 k; layout(location=4) in vec3 c;
uniform mat4 V;
out vec3 P, N, C0, C1; out vec4 Q; flat out float zai;
void main(){
  vec3 q = p*b.w; q.xy += k.xy*q.z; vec3 w = b.xyz + q; P = w;
  N = normalize(vec3(n.xy, n.z - dot(n.xy, k.xy))); C0 = c; C1 = c; zai = 9.; Q = vec4(p, 0.);
  gl_Position = V*vec4(w, 1.);
}`;
const HIKARI = `
uniform vec3 L, hi, sora, iroYuka; uniform vec4 yane; uniform float noki; uniform mat4 S; uniform vec4 M; uniform vec2 yawa; uniform float kami;
uniform sampler2DShadow fukasa; uniform sampler2D fukasaR, chizu, hikari;
const vec2 V16[16] = vec2[](vec2(.177,0.),vec2(-.226,.207),vec2(.035,-.394),vec2(.285,.371),vec2(-.522,-.092),vec2(.495,-.315),vec2(-.166,.616),vec2(-.315,-.607),vec2(.684,.25),vec2(-.712,.294),vec2(.344,-.733),vec2(.254,.81),vec2(-.765,-.443),vec2(.898,-.196),vec2(-.547,.779),vec2(-.126,-.976));
vec2 uvM(vec2 p){ return (p - M.xy)*M.z + .5; }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float mura(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
/* 日が届くか。遮るものが近ければ輪郭はくっきり、遠いほどわずかにほどける */
float kage(vec3 P, vec3 N){
  vec3 t = (S*vec4(P + N*.022, 1.)).xyz*.5 + .5;
  if(t.x < .003 || t.y < .003 || t.x > .997 || t.y > .997 || t.z > 1.) return 1.;
  float zb = 0., nb = 0.;
  for(int i = 0; i < 16; i += 2){ float d = texture(fukasaR, t.xy + V16[i]*yawa.y).r; if(d < t.z - .0012){ zb += d; nb += 1.; } }
  if(nb < .5) return 1.;
  float w = clamp((t.z - zb/nb)*yawa.x, yawa.y*.13, yawa.y), s = 0.;
  for(int i = 0; i < 16; i++) s += texture(fukasa, vec3(t.xy + V16[i]*w, t.z - .0009));
  return s*.0625;
}
vec3 E0(){ return hi*L.z + sora; }
/* 屋根の下（yane=左,奥,右,手前 noki=軒の高さ）では、奥へ行くほど空の光が弱まる */
float okunai(vec3 P){ if(P.z > noki || P.x < yane.x || P.x > yane.z || P.y < yane.y || P.y > yane.w) return 1.; return mix(.42, 1., smoothstep(0., 1., (P.y - yane.y)/(yane.w - yane.y))*.8 + .2*(1. - P.z/noki)); }
vec3 yukaE(vec3 P, vec3 N, float s){
  vec2 u = uvM(P.xy); float ao = textureLod(hikari, u, 1.6).r; vec3 B = vec3(0.);
  for(int i = 0; i < 4; i++){                                                   // 四方の壁の色が、床ににじむ
    vec2 d = i == 0 ? vec2(1,0) : i == 1 ? vec2(-1,0) : i == 2 ? vec2(0,1) : vec2(0,-1);
    vec3 c = textureLod(chizu, u + d*M.z*.42, 4.2).rgb*.62 + textureLod(chizu, u + d*M.z*.95, 5.2).rgb*.38;
    B += c*(hi*max(dot(-d, L.xy), 0.)*.95 + sora*.5);
  }
  vec2 e = abs(u - .5); float naka = 1. - smoothstep(.36, .47, max(e.x, e.y));                   // 建物から離れたら、にじみも陰も無し
  float o = okunai(P); return hi*max(dot(N, L), 0.)*s + (sora*mix(1., ao, naka) + B*.55*kami*naka)*o;
}
`;
const HAKO_F = HIKARI + `
in vec3 P, N, C0, C1; in vec4 Q; flat in float zai; out vec4 o;
uniform vec3 me; uniform float takasa, tsubu;
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
void main(){
  vec3 n = normalize(N), al = C0, E; float s = 1.;
  if(abs(Q.w) > .5 && zai < 8.){                                                     // 切り口（上の面）
    al = C1; s = kage(P, n);
    float ao = P.z < .03 ? texture(hikari, uvM(P.xy)).r : 1.;
    E = hi*max(dot(n, L), 0.)*s + sora*ao*okunai(P);
    if(zai > 1.5 && zai < 2.5){                                                 // 床板：木目
      float g = mura(vec2(P.x*2.2, P.y*46.) + C1.xy*90.)*.6 + mura(vec2(P.x*.7, P.y*150.))*.4; al *= .84 + .3*g;
    } else al *= 1. + (mura(P.xy*34.) - .5)*.10*tsubu;
    al += vec3(.006, .0065, .008)*(1. - me.z);                                  // 墨も、斜めから見れば空を少し映す
  } else {
    float z = P.z, k = clamp(z/max(takasa, .05), 0., 1.);
    vec2 f = P.xy + n.xy*.13; float ao = textureLod(hikari, uvM(f), 1.5).r;
    float nl = dot(n, L); s = nl > 0. ? kage(P, n) : 0.;
    float lod = clamp(log2((z*.9 + .12)*M.w), 0., 6.);
    vec2 h = textureLod(hikari, uvM(P.xy + n.xy*(z*.75 + .16)), lod).rg;
    vec3 teri = iroYuka*(hi*L.z*h.g + sora*h.r)*(.5 - .5*n.z);                  // 床からの照り返し
    vec3 mukai = textureLod(chizu, uvM(P.xy + n.xy*.9), 4.6).rgb*(hi*.16 + sora*.42);
    float sv = (.62 + .38*n.z)*mix(ao, 1., k*k*(3. - 2.*k)*.86);
    E = hi*max(nl, 0.)*s + (sora*sv + (teri*1.7*(1. - .3*k) + mukai*.8*(1. - k*.6))*kami)*okunai(P + n*.02);
    if(zai > 8.){                                                               // 木の人形
      al *= .95 + .1*mura(vec2(Q.x*22. + Q.y*9., Q.z*9.));
      vec3 hv = normalize(L + me); E += hi*s*pow(max(dot(n, hv), 0.), 36.)*.22;
    } else {
      al *= 1. + (mura(vec2(dot(P.xy, vec2(-n.y, n.x)), z)*42.) - .5)*.09*tsubu + (mura(vec2(dot(P.xy, vec2(-n.y, n.x))*1.7, z*2.1)) - .5)*.07*tsubu;
      float w = fwidth(Q.z), e = 1. - smoothstep(0., 1.6, (1. - Q.z)/max(w, 1e-5));  // 上の縁は、光を拾って細く光る
      al = mix(al, al*1.35 + .02, e*.6*smoothstep(.02, .2, takasa*(1. - me.z)));
      if(zai > .5 && zai < 1.5){ vec3 hv = normalize(L + me); E += (hi*s + sora*.25)*pow(max(dot(n, hv), 0.), 24.)*.35; }
    }
  }
  o = vec4(srgb(al*E/E0()), 1.);
}`;
const YUKA_V = `
uniform mat4 V; uniform vec4 R[4]; out vec3 P;
void main(){ P = vec3(R[gl_VertexID].xy, 0.); gl_Position = V*vec4(P, 1.); }`;
const YUKA_F = HIKARI + `
in vec3 P; out vec4 o; uniform vec4 ashi[8]; uniform int nAshi; uniform float tsubu;
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
void main(){
  float s = kage(P, vec3(0,0,1)); vec3 E = yukaE(P, vec3(0,0,1), s);
  float k = 1.; for(int i = 0; i < nAshi; i++){ float d = length(P.xy - ashi[i].xy)/ashi[i].z; k *= 1. - .62*exp(-d*d*1.6); }   // 人形の足もと
  E -= sora*(1. - k)*.9;
  vec2 u = abs(uvM(P.xy) - .5); float naka = 1. - smoothstep(.36, .5, max(u.x, u.y));
  float g = (mura(P.xy*38.) - .5)*.030 + (mura(P.xy*7.) - .5)*.018 + (mura(P.xy*.9) - .5)*.014;                             // 漆喰のむら
  o = vec4(srgb(iroYuka*E/E0()*(1. + g*naka*tsubu)), 1.);
}`;
const NURANAI_F = `out vec4 o; void main(){ o = vec4(1.); }`;                      // 深度だけ
const CHIZU_F = `in vec3 P, N, C0, C1; in vec4 Q; flat in float zai; uniform float takasa; out vec4 o;
void main(){ o = vec4(C0*step(.12, P.z), clamp(P.z/takasa, 0., 1.)); }`;
const ZENMEN_V = `out vec2 u; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); u = p; gl_Position = vec4(p*2. - 1., 0., 1.); }`;
/* 上から見た地図（高さ）から、床のそれぞれの点で空がどれだけ見えるかを数える */
const KURAGARI_F = HIKARI + `
in vec2 u; out vec4 o; uniform float takasa;
void main(){
  vec2 p = (u - .5)/M.z + M.xy; float v = 0.;
  float j0 = hash(gl_FragCoord.xy);
  for(int i = 0; i < 16; i++){
    float a = (float(i) + hash(gl_FragCoord.yx + 7.))*.3926991; vec2 d = vec2(cos(a), sin(a)); float m = 0., r = .03*(1. + j0*.5);
    for(int j = 0; j < 11; j++){ float h = textureLod(chizu, uvM(p + d*r), 0.).a*takasa; m = max(m, h/r - .05 - r*.02); r *= 1.5; }
    v += 1./(1. + m*m);
  }
  float g = 0.; for(int i = 0; i < 16; i += 4) g += texture(fukasa, (S*vec4(p + V16[i]*.05, .01, 1.)).xyz*.5 + .5 - vec3(0,0,.001));
  v = 1. - v/16.; v = v*v/(v + .06);                                              // 遠くのごく弱い陰は消して、地をまっさらに
  o = vec4(1. - v, g*.25, 0., 1.);
}`;
const SEN_V = `
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; layout(location=3) in vec4 e;  // 始点xyz太さ 終点xyz破線 色 長さ
uniform mat4 V; uniform vec2 G; out vec3 q; out vec4 C; flat out vec2 D;
void main(){
  vec4 A = V*vec4(a.xyz, 1.), B = V*vec4(b.xyz, 1.); vec2 pa = A.xy*G, pb = B.xy*G, d = pb - pa; float l = max(length(d), 1e-4); d /= l;
  vec2 n = vec2(-d.y, d.x); float w = a.w*.5 + 1., x = float(gl_VertexID & 1), y = float(gl_VertexID >> 1)*2. - 1.;
  vec2 p = mix(pa - d, pb + d, x) + n*w*y; q = vec3(y*w, mix(-1., l + 1., x), l); C = c; D = vec2(a.w*.5, b.w);
  gl_Position = vec4(p/G, mix(A.z, B.z, x), 1.);
}`;
const SEN_F = `in vec3 q; in vec4 C; flat in vec2 D; out vec4 o;
void main(){
  float k = clamp(D.x + .5 - abs(q.x), 0., 1.)*clamp(q.y + .5, 0., 1.)*clamp(q.z - q.y + .5, 0., 1.);
  if(D.y > .5){ float m = mod(q.y, D.y*4.); k *= clamp(D.y*2.4 - m + .5, 0., 1.) + clamp(m - D.y*3. + .5, 0., 1.)*clamp(D.y*3.4 - m + .5, 0., 1.); }  // 一点鎖線
  o = vec4(C.rgb, C.a*k);
}`;

// ---------------------------------------------------------------- 全部の建物で使い回す描画器（WebGL は1つだけ開く）
let K = null;
function hirakuGL() {
  if (K) return K;
  const cv = document.createElement('canvas');
  const g = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!g) return null;
  const tsukuru = (v, f) => {
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) {
      const h = g.createShader(t); g.shaderSource(h, ATAMA + s); g.compileShader(h);
      if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h) || 'shader');
      g.attachShader(p, h);
    }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || 'link');
    const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i), k = a.name.replace(/\[0\]$/, ''); u[k] = g.getUniformLocation(p, a.name); }
    g.useProgram(p); ['fukasa', 'fukasaR', 'chizu', 'hikari'].forEach((k, i) => u[k] && g.uniform1i(u[k], i));
    return { p, u };
  };
  const P = { hako: tsukuru(HAKO_V, HAKO_F), hito: tsukuru(HITO_V, HAKO_F), yuka: tsukuru(YUKA_V, YUKA_F), hakoD: tsukuru(HAKO_V, NURANAI_F), hitoD: tsukuru(HITO_V, NURANAI_F), chizu: tsukuru(HAKO_V, CHIZU_F), kuragari: tsukuru(ZENMEN_V, KURAGARI_F), sen: tsukuru(SEN_V, SEN_F) };

  // 単位の箱
  const v = [], men = (n, a, b, c, d) => [a, b, c, a, c, d].forEach(p => v.push(...p, ...n)), h = .5;
  men([0, 0, 1], [-h, -h, 1], [h, -h, 1], [h, h, 1], [-h, h, 1]); men([0, 1, 0], [-h, h, 0], [-h, h, 1], [h, h, 1], [h, h, 0]);
  men([0, -1, 0], [-h, -h, 0], [h, -h, 0], [h, -h, 1], [-h, -h, 1]); men([1, 0, 0], [h, -h, 0], [h, h, 0], [h, h, 1], [h, -h, 1]); men([-1, 0, 0], [-h, -h, 0], [-h, -h, 1], [-h, h, 1], [-h, h, 0]); men([0, 0, -1], [-h, -h, 0], [-h, h, 0], [h, h, 0], [h, -h, 0]);
  // 木の人形（ろくろで挽いた、頭と胴だけの形）
  const w = [], sugata = [[0, 0], [.098, 0], [.104, .012], [.100, .05], [.080, .34], [.079, .46], [.066, .525], [.034, .556]], m = 9;
  for (let i = 0; i <= m; i++) { const t = -1.05 + (PI / 2 + 1.05) * i / m; sugata.push([Math.cos(t) * .083, .636 + Math.sin(t) * .083]); }
  const hou = sugata.map((p, i) => { const a = sugata[Math.max(0, i - 1)], b = sugata[Math.min(sugata.length - 1, i + 1)], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [z / l, -x / l]; });
  const NN = 22; for (let i = 0; i < sugata.length - 1; i++) for (let j = 0; j < NN; j++) {
    const t = (i, j) => { const a = j / NN * 2 * PI, c = Math.cos(a), s = Math.sin(a), [r, z] = sugata[i], [nr, nz] = hou[i]; return [c * r, s * r, z, c * nr, s * nr, nz]; };
    const a = t(i, j), b = t(i, j + 1), c = t(i + 1, j + 1), d = t(i + 1, j); w.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const oku = d => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW); return b; };
  const bHako = oku(v), bHito = oku(w), HN = w.length / 6;
  const uketori = () => { const b = g.createBuffer(); return { b, n: 0, d: new Float32Array(0) }; };
  const iHako = uketori(), iHito = uketori(), iSen = uketori();
  const narabe = (moto, uke, katachi) => {                                     // 頂点の並びを覚えさせる
    const a = g.createVertexArray(); g.bindVertexArray(a); let l = 0;
    if (moto) { g.bindBuffer(g.ARRAY_BUFFER, moto); for (let i = 0; i < 2; i++, l++) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 3, g.FLOAT, false, 24, i * 12); } }
    g.bindBuffer(g.ARRAY_BUFFER, uke.b); const st = katachi.reduce((s, n) => s + n * 4, 0); let of = 0;
    for (const n of katachi) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, st, of); g.vertexAttribDivisor(l, 1); of += n * 4; l++; }
    g.bindVertexArray(null); return a;
  };
  const aHako = narabe(bHako, iHako, [4, 4, 4, 4, 4]), aHito = narabe(bHito, iHito, [4, 4, 3]), aSen = narabe(null, iSen, [4, 4, 4, 4]), aKara = g.createVertexArray();

  // 日の側から見た深度
  const DN = Math.min(2048, g.getParameter(g.MAX_TEXTURE_SIZE)), tD = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tD);
  g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, DN, DN);
  const fD = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fD); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, tD, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE);
  const sp = (o) => { const s = g.createSampler(); for (const [k, x] of o) g.samplerParameteri(s, k, x); return s; };
  const E = g.CLAMP_TO_EDGE, sKage = sp([[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, E], [g.TEXTURE_WRAP_T, E], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]);
  const sNama = sp([[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, E], [g.TEXTURE_WRAP_T, E]]);
  g.bindFramebuffer(g.FRAMEBUFFER, null);
  g.enable(g.DEPTH_TEST);
  K = { cv, g, P, HN, iHako, iHito, iSen, aHako, aHito, aSen, aKara, DN, tD, fD, sKage, sNama, sute: false };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); K = null; });
  return K;
}
const okuru = (g, u, d, n) => {                                                // 並べた数を GPU へ
  g.bindBuffer(g.ARRAY_BUFFER, u.b);
  if (u.n < d.length) { u.n = d.length; g.bufferData(g.ARRAY_BUFFER, d, g.DYNAMIC_DRAW); } else g.bufferSubData(g.ARRAY_BUFFER, 0, d, 0, n);
};

// ---------------------------------------------------------------- 建物1つ
export function tatemono(canvas, opt = {}) {
  const o2 = canvas.getContext('2d', { alpha: false });
  let k = null; try { k = hirakuGL(); } catch (e) { console.warn('tatemono', e.message); }
  const cam = Object.assign({ a: 0, e: 90, s: 60, px: 0, py: 0, ox: 0, oy: 0 }, opt.kamera);
  const col = Object.assign({ yuka: '#e7e4dc', sumi: '#17181b', kabe: '#842e28', tobira: '#0a4ea0', hito: '#d8c4a2' }, opt.iro);
  const hi = Object.assign({ hougaku: 25.97, takasa: 37.91, tsuyosa: 1.06, sora: .40, yawaraka: .013, teri: 1 }, opt.hi);
  const T = {
    canvas, kamera: cam, iro: col, hi, hako: opt.hako || [], sen: opt.sen || [], hito: opt.hito || [], tsubu: opt.tsubu ?? 1, yane: null,
    bai: opt.bai || 0, W: 0, H: 0, ng: !k, version: 1, kaita: 0,
  };
  let dH = new Float32Array(20 * 64), dJ = new Float32Array(11 * 8), dS = new Float32Array(16 * 128), nH = 0, nHs = 0, nS = 0, katachiV = 0, tex = null, mae = '';
  const V = new Float32Array(16), S = new Float32Array(16), VM = new Float32Array(16), R = new Float32Array(16), ashi = new Float32Array(32), han = { x: 0, y: 0, r: 8, h: 1 };

  // ---- 平行投影：床の点 → 画面。床の上ではただの一次変換なので、CSS の matrix にそのまま写せる
  let ca = 1, sa = 0, ce = 0, se = 1;
  const kaku = () => { ca = Math.cos(cam.a * RAD); sa = Math.sin(cam.a * RAD); ce = Math.cos(cam.e * RAD); se = Math.sin(cam.e * RAD); };
  T.gamen = (x, y, z = 0) => { kaku(); x -= cam.ox; y -= cam.oy; return [(x * ca - y * sa) * cam.s + cam.px, ((x * sa + y * ca) * se - z * ce) * cam.s + cam.py]; };
  T.yuka = (px, py) => { kaku(); const u = (px - cam.px) / cam.s, v = (py - cam.py) / cam.s / se; return [u * ca + v * sa + cam.ox, -u * sa + v * ca + cam.oy]; };
  /** men='yuka' 床 / 'mae' 手前を向いた壁 / 'hidari' 左を向いた壁 / 'migi' 右を向いた壁。k=文字1画素あたりの目盛り */
  T.matrix = (men, x, y, z = 0, k = 1 / cam.s) => {
    const [px, py] = T.gamen(x, y, z), s = cam.s * k, f = n => n.toFixed(5);
    const m = men === 'yuka' ? [ca, sa * se, -sa, ca * se] : men === 'mae' ? [ca, sa * se, 0, ce] : men === 'hidari' ? [-sa, ca * se, 0, ce] : [sa, -ca * se, 0, ce];
    return `matrix(${f(m[0] * s)},${f(m[1] * s)},${f(m[2] * s)},${f(m[3] * s)},${px.toFixed(2)},${py.toFixed(2)})`;
  };
  T.katachi = () => { T.version++; };

  T.resize = () => {
    const r = canvas.getBoundingClientRect ? { width: canvas.clientWidth, height: canvas.clientHeight } : canvas;
    T.W = r.width; T.H = r.height; mae = '';
    const b = T.bai || Math.min(2, Math.max(devicePixelRatio || 1, 1)), w = Math.max(1, Math.round(T.W * b)), h = Math.max(1, Math.round(T.H * b));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  };

  function hakowoNaraberu() {
    const A = T.hako; if (dH.length < A.length * 20) dH = new Float32Array(A.length * 26); let n = 0; nH = 0;
    for (let kai = 0; kai < 2; kai++) { if (kai) nHs = nH; for (const b of A) {                  // 屋根は後ろへ回す（上から見た地図には写さない）
      if (b.kesu || !(b.w > 0) || !(b.d > 0) || (b.yane ? 1 : 0) !== kai) continue;
      const h = Math.max(.002, b.h), r = b.r || 0, c = Math.cos(r), s = Math.sin(r), q = b.q || 0, cq = Math.cos(q), sq = Math.sin(q);
      const o = b.zoku;                                                        // 傾き q は、箱の左右の軸のまわり
      dH[n] = c * b.w; dH[n + 1] = s * b.w; dH[n + 2] = 0; dH[n + 3] = b.x;
      dH[n + 4] = -s * b.d * cq; dH[n + 5] = c * b.d * cq; dH[n + 6] = sq * b.d; dH[n + 7] = b.y;
      dH[n + 8] = s * sq * h; dH[n + 9] = -c * sq * h; dH[n + 10] = cq * h; dH[n + 11] = b.z || 0;
      const a = iro(b.iro || col.kabe), e = iro(b.kiri || col.sumi);
      dH[n + 12] = a[0]; dH[n + 13] = a[1]; dH[n + 14] = a[2]; dH[n + 15] = b.zai || 0;
      dH[n + 16] = e[0]; dH[n + 17] = e[1]; dH[n + 18] = e[2]; dH[n + 19] = 0; n += 20; nH++;
    } }
    return n;
  }
  function senwoNaraberu() {
    let n = 0; nS = 0;
    for (const s of T.sen) {
      const t = s.t ?? 1, a = (s.a ?? 1); if (t <= 0 || a <= 0) continue; const c = iro(s.iro || col.sumi), m = s.p.length - 1, z = (s.z || 0) + .004;
      for (let i = 0; i < m; i++) {
        const t0 = i / m, t1 = (i + 1) / m; if (t <= t0) break; const f = Math.min(1, (t - t0) / (t1 - t0)), p = s.p[i], q = s.p[i + 1];
        if (dS.length < n + 16) { const e = new Float32Array(dS.length * 2); e.set(dS); dS = e; }
        dS[n] = p[0]; dS[n + 1] = p[1]; dS[n + 2] = z; dS[n + 3] = (s.futo || 1.2) * baiNow; dS[n + 4] = p[0] + (q[0] - p[0]) * f; dS[n + 5] = p[1] + (q[1] - p[1]) * f; dS[n + 6] = z; dS[n + 7] = (s.kusari || 0) * baiNow;
        dS[n + 8] = srgb1(c[0]); dS[n + 9] = srgb1(c[1]); dS[n + 10] = srgb1(c[2]); dS[n + 11] = a; n += 16; nS++;
      }
    }
    return n;
  }
  const srgb1 = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
  let baiNow = 1;

  /** 建物の広がりを測る */
  function hirogari() {
    if (opt.han) { Object.assign(han, opt.han); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, h = .3;
    for (const b of T.hako) { if (b.kesu) continue; const r = Math.hypot(b.w, b.d) / 2, c = b.r ? r : b.w / 2, d = b.r ? r : b.d / 2; x0 = Math.min(x0, b.x - c); x1 = Math.max(x1, b.x + c); y0 = Math.min(y0, b.y - d); y1 = Math.max(y1, b.y + d); h = Math.max(h, (b.z || 0) + b.h, b.hm || 0); }
    if (x1 < x0) { x0 = y0 = -1; x1 = y1 = 1; }
    han.x = (x0 + x1) / 2; han.y = (y0 + y1) / 2; han.r = Math.max(x1 - x0, y1 - y0) / 2 + 3.4; han.h = Math.max(h, .8);
    han.x0 = x0; han.x1 = x1; han.y0 = y0; han.y1 = y1;
  }

  T.tick = (dt = 0) => {
    if (!k || k !== K) { try { k = hirakuGL(); } catch (e) { k = null; } tex = null; katachiV = 0; if (!k) { T.ng = true; return false; } }
    if (!T.W || !T.H) return false;
    const { g, P } = k, w = canvas.width, h = canvas.height; baiNow = w / T.W;
    kaku();
    // 何も変わっていなければ描かない
    let j = `${cam.a},${cam.e},${cam.s},${cam.px},${cam.py},${cam.ox},${cam.oy},${hi.hougaku},${hi.takasa},${T.version},${w},${h}`;
    for (const p of T.hito) j += `,${p.x},${p.y},${p.z || 0},${p.kx || 0},${p.ky || 0},${p.ookisa}`;
    for (const s of T.sen) j += `,${s.t ?? 1},${s.a ?? 1}`;
    if (j === mae) return false; mae = j;

    if (k.cv.width < w || k.cv.height < h) { k.cv.width = Math.max(k.cv.width, w); k.cv.height = Math.max(k.cv.height, h); }
    const kawari = katachiV !== T.version;
    if (kawari) hirogari();
    const nHd = hakowoNaraberu(); okuru(g, k.iHako, dH, nHd);
    const nJ = Math.min(8, T.hito.length); if (dJ.length < T.hito.length * 11) dJ = new Float32Array(T.hito.length * 11);
    T.hito.forEach((p, i) => { const c = iro(p.iro || col.hito), n = i * 11; dJ[n] = p.x; dJ[n + 1] = p.y; dJ[n + 2] = p.z || 0; dJ[n + 3] = p.ookisa ?? 1; dJ[n + 4] = p.kx || 0; dJ[n + 5] = p.ky || 0; dJ[n + 6] = 0; dJ[n + 7] = 0; dJ[n + 8] = c[0]; dJ[n + 9] = c[1]; dJ[n + 10] = c[2]; if (i < 8) { ashi[i * 4] = p.x; ashi[i * 4 + 1] = p.y; ashi[i * 4 + 2] = Math.max(.02, .17 * (p.ookisa ?? 1) * (1 + (p.z || 0) * 1.5)); } });
    if (T.hito.length) okuru(g, k.iHito, dJ, T.hito.length * 11);
    const nSd = senwoNaraberu(); if (nS) okuru(g, k.iSen, dS, nSd);

    // 画面へ写す行列（画面の下向き・手前ほど浅い）
    const sx = 2 * cam.s / T.W, sy = 2 * cam.s / T.H, zf = .012, ox = cam.ox, oy = cam.oy;
    V.set([ca * sx, -sa * se * sy, -sa * ce * zf, 0, -sa * sx, -ca * se * sy, -ca * ce * zf, 0, 0, ce * sy, -se * zf, 0,
      (-ox * ca + oy * sa) * sx + 2 * cam.px / T.W - 1, (ox * sa + oy * ca) * se * sy - 2 * cam.py / T.H + 1, (ox * sa + oy * ca) * ce * zf, 1]);
    // 日の側から見る行列
    const az = hi.hougaku * RAD, el = hi.takasa * RAD, Lx = Math.cos(az) * Math.cos(el), Ly = Math.sin(az) * Math.cos(el), Lz = Math.sin(el);
    const ux = -Math.sin(az), uy = Math.cos(az), vx = -Math.cos(az) * Lz, vy = -Math.sin(az) * Lz, vz = Math.cos(el);     // 日から見た右と上
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < 8; i++) { const x = i & 1 ? han.x1 + .4 : han.x0 - .4, y = i & 2 ? han.y1 + .4 : han.y0 - .4, z = i & 4 ? han.h + .1 : -.1, a = x * ux + y * uy, b = x * vx + y * vy + z * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const rr = Math.max(a1 - a0, b1 - b0) / 2, am = (a0 + a1) / 2, bm = (b0 + b1) / 2, zr = han.r * 1.5 + han.h * 2, cm = han.x * Lx + han.y * Ly;
    S.set([ux / rr, vx / rr, -Lx / zr, 0, uy / rr, vy / rr, -Ly / zr, 0, 0, vz / rr, -Lz / zr, 0, -am / rr, -bm / rr, cm / zr, 1]);

    const hiC = [1.06 * hi.tsuyosa, 1.0 * hi.tsuyosa, .90 * hi.tsuyosa], so = [.80 * hi.sora, .92 * hi.sora, 1.10 * hi.sora], yuka = iro(col.yuka), Mz = 1 / (2 * han.r), MN = 512, takasaM = han.h * 1.02;
    const hikaru = q => {                                                       // 光の条件を渡す
      const u = q.u; g.useProgram(q.p);
      u.L && g.uniform3f(u.L, Lx, Ly, Lz); u.hi && g.uniform3fv(u.hi, hiC); u.sora && g.uniform3fv(u.sora, so); u.iroYuka && g.uniform3fv(u.iroYuka, yuka); u.S && g.uniformMatrix4fv(u.S, false, S);
      u.M && g.uniform4f(u.M, han.x, han.y, Mz, MN * Mz); u.yawa && g.uniform2f(u.yawa, zr * hi.yawaraka / rr, .075 / rr); u.takasa && g.uniform1f(u.takasa, takasaM); u.kami && g.uniform1f(u.kami, hi.teri);
      u.noki && g.uniform1f(u.noki, T.yane ? T.yane[4] : -9); u.yane && g.uniform4f(u.yane, ...(T.yane || [9, 9, -9, -9]).slice(0, 4)); u.me && g.uniform3f(u.me, sa * ce, ca * ce, se); u.tsubu && g.uniform1f(u.tsubu, T.tsubu); u.V && g.uniformMatrix4fv(u.V, false, V);
    };
    const hakoKaku = n => { if (!n) return; g.bindVertexArray(k.aHako); g.drawArraysInstanced(g.TRIANGLES, 0, 36, n); };
    const hitoKaku = () => { if (!T.hito.length) return; g.bindVertexArray(k.aHito); g.drawArraysInstanced(g.TRIANGLES, 0, k.HN, T.hito.length); };

    // 1) 日の側からの深度
    g.disable(g.BLEND); g.disable(g.CULL_FACE); g.depthMask(true); g.depthFunc(g.LEQUAL);
    for (let i = 0; i < 4; i++) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, null); }
    g.bindFramebuffer(g.FRAMEBUFFER, k.fD); g.viewport(0, 0, k.DN, k.DN); g.clearDepth(1); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.2, 2);
    g.useProgram(P.hakoD.p); g.uniformMatrix4fv(P.hakoD.u.V, false, S); hakoKaku(nH); g.useProgram(P.hitoD.p); g.uniformMatrix4fv(P.hitoD.u.V, false, S); hitoKaku(); g.disable(g.POLYGON_OFFSET_FILL);

    // 2) 上から見た地図（形が変わったときだけ）
    if (!tex) {
      const ts = (f) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 10, f, MN, MN); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; };
      g.activeTexture(g.TEXTURE0); const c = ts(g.RGBA8), l = ts(g.RGBA8), db = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, db); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, MN, MN);
      const f1 = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f1); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, db);
      const f2 = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f2); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, l, 0);
      tex = { c, l, f1, f2, db, g }; katachiV = 0; g.bindTexture(g.TEXTURE_2D, null);
    }
    const tsunagu = () => { [[k.tD, k.sKage], [k.tD, k.sNama], [tex.c, null], [tex.l, null]].forEach(([t, s], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.bindSampler(i, s); }); };
    if (katachiV !== T.version) {
      katachiV = T.version; const m = Mz * 2;
      VM.set([m, 0, 0, 0, 0, m, 0, 0, 0, 0, -.9 / takasaM, 0, -han.x * m, -han.y * m, 0, 1]);
      g.bindFramebuffer(g.FRAMEBUFFER, tex.f1); g.viewport(0, 0, MN, MN); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.useProgram(P.chizu.p); g.uniformMatrix4fv(P.chizu.u.V, false, VM); g.uniform1f(P.chizu.u.takasa, takasaM); hakoKaku(nHs);
      g.activeTexture(g.TEXTURE2); g.bindSampler(2, null); g.bindTexture(g.TEXTURE_2D, tex.c); g.generateMipmap(g.TEXTURE_2D);
      g.bindFramebuffer(g.FRAMEBUFFER, tex.f2); tsunagu(); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, null); hikaru(P.kuragari); g.disable(g.DEPTH_TEST); g.bindVertexArray(k.aKara); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST);
      g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, tex.l); g.generateMipmap(g.TEXTURE_2D);
    }

    // 3) 本番
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, w, h); g.clear(g.DEPTH_BUFFER_BIT); tsunagu();
    [[-9, -9], [T.W + 9, -9], [-9, T.H + 9], [T.W + 9, T.H + 9]].forEach(([x, y], i) => { const q = T.yuka(x, y); R[i * 4] = q[0]; R[i * 4 + 1] = q[1]; });
    hikaru(P.yuka); g.uniform4fv(P.yuka.u.R, R); g.uniform4fv(P.yuka.u.ashi, ashi); g.uniform1i(P.yuka.u.nAshi, nJ); g.bindVertexArray(k.aKara); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    if (nS) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.useProgram(P.sen.p); g.uniformMatrix4fv(P.sen.u.V, false, V); g.uniform2f(P.sen.u.G, w / 2, h / 2); g.bindVertexArray(k.aSen); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, nS); g.disable(g.BLEND); g.depthMask(true); }
    hikaru(P.hako); hakoKaku(nH); hikaru(P.hito); hitoKaku();
    g.disable(g.SCISSOR_TEST); g.bindVertexArray(null);
    o2.drawImage(k.cv, 0, k.cv.height - h, w, h, 0, 0, w, h); T.kaita++;
    return true;
  };
  T.dispose = () => { if (tex && k && tex.g === k.g) { const g = k.g; g.deleteTexture(tex.c); g.deleteTexture(tex.l); g.deleteFramebuffer(tex.f1); g.deleteFramebuffer(tex.f2); g.deleteRenderbuffer(tex.db); } tex = null; k = null; T.hako = []; T.sen = []; T.hito = []; };
  T.resize();
  return T;
}
