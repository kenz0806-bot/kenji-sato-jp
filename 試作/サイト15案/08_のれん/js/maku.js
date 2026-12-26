// maku.js ── 幕の部品（WebGL2。外部の部品は使わない）。トップの舞台と、下層の頭の幕が、同じものを使う
//
//   import { maku } from './js/maku.js';
//   const m = maku(canvas, { N: 37, wari: 18, hako: (w, h) => ({ x0, x1, y0, y1, aki, ex, ey, D }), kaku: (ctx, w, h) => { …字を白で描く… }, yuka: 'kuro' });
//   hako の tsuyosa 布の明るさ　hiki すそからもれる光の量（G.hiro で、床だけ広げる）　yugami 字のゆがみ　kieru すその上で字が消えていく幅　kurasa 床の暗さ
//             nagi [上の端, 下の端, 強さ] この高さの間だけ、ひだの明暗の差を弱める（小さな字の後ろ）　yukaIro 床の色（2.2乗した値）
//   if (!m) …　WebGL2 が使えない。呼ぶ側で、css の幕を見せたままにする
//   m.hiraku(0〜1) 幕を横へ寄せる　m.ageru(px) 幕を上げる　o.kaze 舞台のゆるい風（0 なら無風）　m.te(x, y) 触る（canvas の中の座標。m.te(null) で離す）　m.kehai() 幕の向こうを、だれかが通る
//   m.tick(dt, n) 手で進める　m.resize()　m.kakinaosu() 字を描き直す　m.dispose()
//
// しくみ：ひだとひだのあいだの谷を、N＋1本のくさり（重さ・空気・隣との張り）で動かす。
// 谷と谷のあいだは、布の長さが変わらない曲線で結ぶ。幕を寄せるほど、ひだは深く折れて重なる。
// 陰と照り返しは、その断面の中で光を飛ばして、先に計算しておく。床は、すそのすき間の幅から、光の広がりを計算する。

const PI = Math.PI, TAU = PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const LT = 64, LS = 32;                                  // 断面の表：ひだの中の位置 × 寄せぐあい

// ── ひだの断面。寄せぐあい s（谷と谷の間隔 ÷ 布の長さ）ごとに、形・陰・光・照り返しを求める
let HYOU = null;
function danmen() {
  if (HYOU) return HYOU;
  const kata = new Float32Array(LT * LS * 4), kage = new Float32Array(LT * LS * 4), n = 96, X = new Float32Array(n * 3 + 1), Z = new Float32Array(n * 3 + 1), hikari = [-.64, .78], hosa = [.72, .5];
  const heikin = m => { let a = 0; for (let i = 0; i < 64; i++) a += Math.cos(m * Math.sin(TAU * (i + .5) / 64)); return a / 64; };
  for (let r = 0; r < LS; r++) {
    const s = .1 + .9 * r / (LS - 1); let lo = 0, hi = 2.3; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (heikin(m) > s) lo = m; else hi = m; } const m = (lo + hi) / 2;
    let x = 0, z = 0; const px = [0], pz = [0]; for (let i = 0; i < n; i++) { const a = m * Math.sin(TAU * (i + .5) / n); x += Math.cos(a) / n; z += Math.sin(a) / n; px.push(x); pz.push(z); }
    const W = x, ue = Math.max(...pz); for (let i = 0; i <= n * 3; i++) { const k = Math.floor(i / n), j = i % n; X[i] = (k - 1) * W + px[j]; Z[i] = pz[j]; }
    const ataru = (ox, oz, dx, dz) => { let best = 1e9, bi = -1; for (let i = 0; i < n * 3; i += 2) { const ax = X[i] - ox, az = Z[i] - oz, ex = X[i + 2 > n * 3 ? n * 3 : i + 2] - X[i], ez = Z[i + 2 > n * 3 ? n * 3 : i + 2] - Z[i], det = dx * -ez + dz * ex; if (Math.abs(det) < 1e-9) continue; const t = (ax * -ez + az * ex) / det, u = (dx * az - dz * ax) / det; if (t > 1e-4 && u >= 0 && u <= 1 && t < best) { best = t; bi = i; } } return bi; };
    const teri = new Float32Array(n * 3);
    const mieru = (ox, oz, nx, nz, l) => { let v = 0; for (const d of [-.16, 0, .16]) { const c = Math.cos(d), q = Math.sin(d), dx = l[0] * c - l[1] * q, dz = l[0] * q + l[1] * c; if (nx * dx + nz * dz > 0 && ataru(ox, oz, dx, dz) < 0) v++; } return v / 3; };
    const ten = i => { const a = m * Math.sin(TAU * i / n), nx = -Math.sin(a), nz = Math.cos(a), k = Math.min(i, n); return [px[k] + nx * .004, pz[k] + nz * .004, nx, nz]; };
    for (let i = 0; i < n; i += 2) { const [ox, oz, nx, nz] = ten(i), h = Math.hypot(...hikari), v = Math.max(0, (nx * hikari[0] + nz * hikari[1]) / h) * mieru(ox, oz, nx, nz, hikari); for (let k = 0; k < 3; k++) teri[i + k * n] = teri[i + 1 + k * n] = v; }
    for (let t = 0; t < LT; t++) {
      const i = t / (LT - 1) * n, [ox, oz, nx, nz] = ten(i), f = i - Math.floor(i), i0 = Math.floor(i), i1 = Math.min(n, i0 + 1), o = (r * LT + t) * 4; let ao = 0, b = 0, w = 0;
      for (let q = 0; q < 14; q++) { const a = (q + .5) / 14 * PI, dx = Math.cos(a), dz = Math.sin(a), c = nx * dx + nz * dz; const cc = Math.max(0, nx * dx + nz * dz), g = Math.abs(c); if (c <= 0) { w += 0; continue; } w += g; const k = ataru(ox, oz, dx, dz); if (k < 0) ao += cc; else b += teri[k] * cc; }
      for (const a of [-.25, -.7]) { const dx = Math.cos(a) * (nx > 0 ? 1 : -1), dz = Math.sin(a), c = nx * dx + nz * dz; if (c > 0) { w += c; const k = ataru(ox, oz, dx, dz); if (k >= 0) b += teri[k] * c; } }
      kata.set([(px[i0] + (px[i1] - px[i0]) * f) / W, pz[i0] + (pz[i1] - pz[i0]) * f, m, ue], o); kage.set([ao / Math.max(w, .5), mieru(ox, oz, nx, nz, hikari), b / Math.max(w, .5), mieru(ox, oz, nx, nz, hosa)], o);
    }
  }
  return HYOU = { kata, kage };
}

const ATAMA = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const VS = ATAMA + `layout(location=0) in vec2 a;
uniform sampler2D uS,uK;uniform vec4 uC;uniform vec2 uW;uniform float uM,uY,uH;uniform int uB,uR;
out vec4 vT;out vec3 vP;out vec4 vA;out vec2 vJ;flat out float vI;
vec4 S(int c,int j){return texelFetch(uS,ivec2(j,c),0);}
void K(int c,float v,out vec3 p,out vec3 d){
  int m=int(uM);float f=v*uM;int j=min(int(f),m-1);float k=f-float(j);
  vec3 b=S(c,j).xyz,e=S(c,j+1).xyz,a=j>0?S(c,j-1).xyz:2.*b-e,g=j<m-1?S(c,j+2).xyz:2.*e-b,s=(e-a)*.5,t=(g-b)*.5;float q=k*k,r=q*k;
  p=(2.*r-3.*q+1.)*b+(r-2.*q+k)*s+(3.*q-2.*r)*e+(r-q)*t;d=(6.*q-6.*k)*(b-e)+(3.*q-4.*k+1.)*s+(3.*q-2.*k)*t;
}
void main(){
  int k=gl_InstanceID,c=k+(uB>0&&k>=uB?1:0);vec3 p,q,dp,dq;K(c,a.y,p,dp);K(c+1,a.y,q,dq);
  float L=S(c,0).w;vec2 h=q.xz-p.xz;float s=max(length(h),.01),z=clamp(s/L,.1,.999);vec2 u=h/s;
  vec4 l=textureLod(uK,vec2((a.x*${LT - 1}.+.5)/${LT}.,((z-.1)/.9*${LS - 1}.+.5)/${LS}.),0.);
  vec2 w=p.xz+u*l.x*s+vec2(-u.y,u.x)*l.y*L;float y=mix(p.y,q.y,a.x);vec3 d=mix(dp,dq,a.x);
  vT=vec4(a.x,z,l.z,(1.-a.y)*uH);vP=vec3(w.x,y,w.y);vA=vec4(u,d.x/max(abs(d.y),1.),d.z/max(abs(d.y),1.));vI=float(k);
  float P=uC.z/(uC.z-w.y);vJ=uC.xy+(vec2(w.x,y)-uC.xy)*P;vec2 g=uR==1?uC.xy+(vec2(w.x,2.*uY-y)-uC.xy)*P:vJ;
  gl_Position=vec4(g.x/uW.x*2.-1.,1.-g.y/uW.y*2.,-w.y/6000.,1.);
}`;
const FS = ATAMA + `in vec4 vT;in vec3 vP;in vec4 vA;in vec2 vJ;flat in float vI;out vec4 o;
uniform sampler2D uQ,uJ,uG,uN;uniform vec2 uW;uniform vec4 uL;uniform vec3 uI,uO;uniform float uA,uT,uX,uE,uHi;
void main(){
  float t=vT.x,z=vT.y,th=vT.z*sin(6.2831853*t);
  vec3 n=texture(uN,vec2(vI*.1137+t*.034,vP.y*.00016+vI*.071)).rgb-.5,m=texture(uN,vec2(vI*.317+t*.62,vP.y*.0009)).rgb-.5;
  th+=(n.r*.62+m.r*.10)*(1.-z*.5);float c=cos(th),s=sin(th);vec2 g=vec2(c*vA.x-s*vA.y,c*vA.y+s*vA.x);
  vec3 N=normalize(vec3(-g.y,g.y*vA.z-g.x*vA.w+n.g*.16,g.x)),L=normalize(vec3(-.52,-.50,.70)),E=normalize(vec3(.74,-.16,.60));
  vec4 q=texture(uQ,vec2((t*${LT - 1}.+.5)/${LT}.,((z-.1)/.9*${LS - 1}.+.5)/${LS}.)),G=texture(uG,vec2(vJ.x/uW.x,.5))*uHi;
  vec2 r=(vJ-uL.xy)/uL.zw;float I=mix(uI.y,1.,exp(-dot(r,r)))*uI.x;
  vec3 A=vec3(.0034,.0800,.0705);float a=max(dot(N,L),0.)*q.y,b=max(dot(N,E),0.)*q.w,f=1.+m.g*.34;
  vec3 K=A*(a*2.35*f+b*.30+q.x*.26)*I+A*vec3(.35,1.25,1.05)*q.z*1.15*I;
  vec3 H=normalize(L+vec3(0,0,1));float p=max(dot(N,H),0.),e=1.-clamp(N.z,0.,1.);
  K+=vec3(.30,.62,.56)*(pow(p,42.)*.085*f+pow(p,9.)*.030)*q.y*I+vec3(.10,.34,.30)*pow(e,2.4)*(.10+.5*q.y)*q.x*.34*I;
  K=mix(K,vec3(.0102,.140,.124)*I,uO.z*smoothstep(uO.x-150.,uO.x,vJ.y)*(1.-smoothstep(uO.y,uO.y+90.,vJ.y)));
  float u=G.y/(G.y+7.)*exp(-vT.w/(13.+G.y*.85))+G.z/(G.z+70.)*.55*exp(-vT.w/(70.+G.z*1.1));
  K+=(A*7.+vec3(.030,.060,.054))*u*(.34+.66*clamp(N.y*.6+.62,0.,1.))*(.35+.65*q.x)*1.5*uI.z;
  K=1.-exp(-K*1.12);
  float j=texture(uJ,(vJ+vec2(vP.z*.085+N.x*1.1,-vP.z*.05)*uX)/uW).r*uA;if(uE>0.)j*=smoothstep(.2*uE,1.2*uE,vT.w);
  K=mix(K,vec3(.90,.985,.955)*(.75+.15*clamp(a*1.5+b*.3,0.,1.)+.10*q.x),j);
  K=pow(K,vec3(.4545));K+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(K,1.);
}`;
const VY = ATAMA + `layout(location=0) in vec2 a;uniform vec2 uW;uniform float uY;out vec2 p;void main(){p=vec2(a.x*uW.x,mix(uY-2.,uW.y,a.y));gl_Position=vec4(p.x/uW.x*2.-1.,1.-p.y/uW.y*2.,.5,1.);}`;
const FY = ATAMA + `in vec2 p;out vec4 o;uniform sampler2D uF,uG;uniform vec2 uW;uniform float uY,uZ,uU,uHi,uKu;uniform vec3 uI,uJi;
void main(){
  float d=max(p.y-uY,0.),x=p.x/uW.x;vec4 G=texture(uG,vec2(x,.5))*uHi;vec2 v=vec2(x,1.-p.y/uW.y);
  float l=clamp(log2(1.+d*.055),0.,4.2),w=(2.+d*.10)/uW.y;vec4 R=vec4(0);
  for(int i=-3;i<=3;i++){float k=float(i);R+=textureLod(uF,v+vec2(sin(k*2.1)*w*.25,k*w*.5),l)*(1.-abs(k)*.19);}R/=4.72;
  float h=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
  float a=1.-smoothstep(G.x*.62-1.5,G.x*1.12+2.+d*.30,d);
  float b=G.y/(G.y+d*.95+1.)*exp(-d/(34.+G.y*4.2))*.86,c=G.z/(G.z+d*2.1+26.)*.80,e=smoothstep(60.,420.,G.w)*.9;
  float J=1.-(1.-a)*(1.-b)*(1.-c)*(1.-e*smoothstep(0.,1.,G.z/(G.z+d*.6)));J=clamp(J*uI.z,0.,1.);
  if(uZ<.5){                                                       // 磨いた黒い床
    vec3 S=pow(R.rgb/max(R.a,.001),vec3(2.2))*R.a*mix(.62,.20,clamp(d/(uW.y-uY+1.),0.,1.));
    vec3 K=uJi+S*uI.x;float t=pow(1.-pow(1.-J,1.9),uKu);K=mix(K,vec3(.905,.930,.921)*mix(vec3(1.),mix(vec3(.55,1.,.9),vec3(1.),t),min(uKu-1.,1.)),t);
    K=pow(K,vec3(.4545))+(h-.5)/200.;o=vec4(K,1.)*smoothstep(0.,1.,p.y-uY+1.);
  }else{                                                           // 明るい床に、幕がうすく映る
    float k=R.a*(.40*exp(-d/uU)+.10*exp(-d/(uU*2.6)))*(1.-smoothstep(uW.y-uY-26.,uW.y-uY,d)),g=(1.-smoothstep(G.x*.7,G.x*1.3+3.,d))*step(.01,R.a+.02);
    vec3 S=R.rgb/max(R.a,.001);o=vec4(S*k*(1.-g)+vec3(g*.96),k*(1.-g)+g*.96);
  }
}`;

export function maku(cv, o) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const M = 13, N = o.N, B = o.wari || 0, C = N + 1 + (B ? 1 : 0), KX = 18, KY = 26, HB = 256;
  const kumu = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('maku：' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('maku：' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };
  let pm, py; try { pm = kumu(VS, FS); py = kumu(VY, FY); } catch (e) { console.warn(String(e).slice(0, 400)); return null; }
  const e2 = (f, k, w, h, d, min, mag, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, k, w, h, 0, gl.RGBA, f, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; };
  const D = danmen(), CL = gl.CLAMP_TO_EDGE, LI = gl.LINEAR, NE = gl.NEAREST;
  const tK = e2(gl.FLOAT, gl.RGBA16F, LT, LS, D.kata, LI, LI, CL), tQ = e2(gl.FLOAT, gl.RGBA16F, LT, LS, D.kage, LI, LI, CL);
  let ran = o.tane || 7; const R0 = () => (ran = (ran * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const mura = new Uint8Array(64 * 64 * 4); for (let i = 0; i < mura.length; i++) mura[i] = R0() * 255; const tN = e2(gl.UNSIGNED_BYTE, gl.RGBA8, 64, 64, mura, LI, LI, gl.REPEAT);
  const J = new Float32Array(M * C * 4), tS = e2(gl.FLOAT, gl.RGBA32F, M, C, J, NE, NE, CL), sukima = new Float32Array(HB * 4), tG = e2(gl.FLOAT, gl.RGBA16F, HB, 1, sukima, LI, LI, CL), tJ = e2(gl.UNSIGNED_BYTE, gl.RGBA8, 1, 1, new Uint8Array(4), LI, LI, CL);
  const tF = gl.createTexture(), fb = gl.createFramebuffer(), jc = document.createElement('canvas'), jx = jc.getContext('2d');
  // 網：ひだ1本ぶんを、N 本くり返して描く
  const va = gl.createVertexArray(); gl.bindVertexArray(va); { const v = [], i = []; for (let y = 0; y <= KY; y++) for (let x = 0; x <= KX; x++) v.push(x / KX, y / KY); for (let y = 0; y < KY; y++) for (let x = 0; x < KX; x++) { const a = y * (KX + 1) + x; i.push(a, a + 1, a + KX + 1, a + 1, a + KX + 2, a + KX + 1); } gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW); }
  const vy = gl.createVertexArray(); gl.bindVertexArray(vy); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  // ── くさり。1本に M 個の点。n = c * M + j
  const T = C * M, X = new Float32Array(T), Y = new Float32Array(T), Z = new Float32Array(T), VX = new Float32Array(T), VY_ = new Float32Array(T), VZ = new Float32Array(T), AX = new Float32Array(T), AY = new Float32Array(T), AZ = new Float32Array(T);
  const omomi = Array.from({ length: N }, () => 1 + (R0() - .5) * .30), nagasa = Array.from({ length: N }, () => 1 + (R0() - .5) * .22), suso = Array.from({ length: C }, () => (R0() - .5) * 2.2), RX = new Float32Array(C), UX = new Float32Array(C), LL = new Float32Array(N);
  const kumi = B ? [[0, B, -1], [B + 1, N + 1, 1]] : [[0, N, o.muki || 1]];           // 幕の1枚ずつ：始めの谷、終わりの谷、開く向き
  const hidaC = k => k + (B && k >= B ? 1 : 0);
  const G = { w: 0, h: 0, bai: 1, aki: 0, akiV: 0, aki_: 0, hajime: true, yasumi: 0, shizuka: 0, te: null, kehai: -1, kehaiT: 0, hakaru: 0, mukou: 1, jikoku: 0, koma: 0, akarusa: 1, sukima: 0, jiA: 1, age: 0, age_: 0, ageV: 0 };
  let S = null, ell = 1, g = 1000;
  function okihaba() {      // 休んでいるときの形
    S = o.hako(G.w, G.h); const H = S.y1 - S.aki - S.y0; ell = H / (M - 1); g = 1.96 * H * (o.omosa || 1); S.ue0 = S.y0; S.aki0 = S.aki; tsuru();
    for (const [a, b] of kumi) { const k0 = a - (B && a > B ? 1 : 0), n = b - a, haji = B ? S.x0 + (S.x1 - S.x0) * k0 / N : S.x0, haba = (S.x1 - S.x0) * n / N, w = omomi.slice(k0, k0 + n), s = w.reduce((p, q) => p + q, 0); let x = haji; const f = haba / n; for (let i = 0; i <= n; i++) { RX[a + i] = x; if (i < n) x += w[i] / s * haba; } for (let i = 0; i < n; i++) LL[k0 + i] = f * (S.yori || 2.08) * nagasa[k0 + i]; if (B && a === 0) RX[b] += f * .55; }
  }
  const tsuru = () => { S.y0 = S.ue0 - G.age; S.aki = S.aki0 + G.age; };      // 上の端とすそのすき間を、上げた分だけずらす
  const nameraka = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };      // なめらかな小さいほう
  function ue() {           // 上の端：引かれた端から順に、寄せられて重なる
    for (const [a, b, m] of kumi) {
      const n = b - a, f = Math.abs(RX[b] - RX[a]) / n, sm = f * (S.yori || 2.08) * .165, tabane = sm * n, saki = m < 0 ? b : a, moto = m < 0 ? a : b, iki = Math.abs(RX[saki] - RX[moto]) - tabane + (S.soto ?? tabane + f), xs = RX[saki] + m * iki * G.aki;
      for (let c = a; c <= b; c++) { const i = Math.abs(c - saki), k = xs + m * i * sm; UX[c] = G.aki < 1e-4 ? RX[c] : m < 0 ? nameraka(RX[c], k + f * .02, f * 2.2 * Math.min(1, G.aki * 12)) : -nameraka(-RX[c], -k + f * .02, f * 2.2 * Math.min(1, G.aki * 12)); }
    }
  }
  function modosu() { okihaba(); ue(); for (let c = 0; c < C; c++) for (let j = 0; j < M; j++) { const n = c * M + j; X[n] = UX[c] + 5 * Math.sin(c * .43 + j * .22) * j / M; Y[n] = S.y0 + j * ell; Z[n] = 0; VX[n] = VY_[n] = VZ[n] = 0; } }

  function susumu(h) {
    G.jikoku += h; const w = o.hayasa || 4.4, d = G.aki_ - G.aki; G.akiV += (w * w * d - 2 * w * G.akiV) * h; G.aki += G.akiV * h; if (Math.abs(d) < 1e-4 && Math.abs(G.akiV) < 1e-4) { G.aki = G.aki_; G.akiV = 0; } ue();
    if (G.age !== G.age_) { const a = G.age_ - G.age; G.ageV += (144 * a - 24 * G.ageV) * h; G.age += G.ageV * h; if (Math.abs(a) < .05 && Math.abs(G.ageV) < .5) { G.age = G.age_; G.ageV = 0; } tsuru(); }
    const fu = o.kaze ? o.kaze * g * (.62 + .38 * Math.sin(G.jikoku * .41)) : 0;
    const te = G.te, nemu = G.shizuka > .1 ? 1.6 : 0, H = S.y1 - S.y0; let kx = 0, kz = 0;
    if (te) { te.vx *= Math.exp(-7 * h); te.vy *= Math.exp(-7 * h); te.maku += ((te.on && te.y > S.y1 - H * .20 && te.y < S.y1 + 90 ? 1 : 0) - te.maku) * (1 - Math.exp(-6 * h)); if (!te.on && te.maku < .004 && Math.abs(te.vx) < 2) G.te = null; }
    if (G.kehai >= 0) { G.kehai += h; kx = S.x0 + (S.x1 - S.x0) * (-.06 + 1.12 * G.kehai / G.kehaiT) ; kz = Math.min(1, G.kehai * 3); if (G.kehai > G.kehaiT) G.kehai = -1; }
    AX.fill(0); AY.fill(g); AZ.fill(0);
    for (const [a, b] of kumi) for (let c = a; c < b; c++) {      // 隣どうし
      const L = LL[c - (B && c > B ? 1 : 0)], du = UX[c + 1] - UX[c]; for (let j = 1; j < M; j++) { const n = c * M + j, p = n + M, dd = X[p] - X[n]; let f = 34 * (dd - du) + 3.4 * (VX[p] - VX[n]); if (dd < L * .13) f -= 620 * (L * .13 - dd); else if (dd > L * .96) f += 620 * (dd - L * .96); AX[n] += f; AX[p] -= f; const fz = 30 * (Z[p] - Z[n]) + 3 * (VZ[p] - VZ[n]), fy = 26 * (Y[p] - Y[n]) + 3 * (VY_[p] - VY_[n]); AZ[n] += fz; AZ[p] -= fz; AY[n] += fy; AY[p] -= fy; }
    }
    let sa = 0;
    for (let c = 0; c < C; c++) {
      let n = c * M; const x0 = X[n]; X[n] = UX[c]; Y[n] = S.y0; Z[n] = 0; VX[n] = (X[n] - x0) / h; let px = X[n], pyy = Y[n], pz = 0, mx = 0, my = 0, mz = 0;
      for (let j = 1; j < M; j++) {
        n++; const v = j / (M - 1); let ax = AX[n] - (.62 + nemu) * VX[n], ay = AY[n] - .5 * VY_[n], az = AZ[n] - (1.9 + nemu) * VZ[n];
        if (fu) { const q = Math.sin(X[n] * .0043 - G.jikoku * 1.15 + v) + .55 * Math.sin(X[n] * .0097 - G.jikoku * 1.9 + 1.3); az += fu * v * q; ax += fu * .16 * v * q; }
        if (kz) { const q = (X[n] - kx) / (f0() * 2.6), e = Math.exp(-q * q) * kz * Math.sin(PI * clamp((v - .18) / .98, 0, 1)); az += e * g * .052; ax += e * 40; }
        if (te) {
          const qx = (X[n] - te.x) / te.r, qy = (Y[n] - te.y) / (te.r * 1.5), e = Math.exp(-qx * qx - qy * qy), sp = Math.hypot(te.vx, te.vy); if (e > .004) { ax += e * 7.5 * (te.vx - VX[n]) * Math.min(1, sp / 90); az -= e * (te.on * g * .022 + Math.min(sp, 1500) * .62); }
          if (te.maku > .01) { const e2_ = Math.exp(-qx * qx * .62) * te.maku * Math.pow(v, 9), ty = Math.min(te.y - 8, S.y1 - S.aki - 18); ay += e2_ * (70 * (ty - Y[n]) * (Y[n] > ty ? 1 : 0) - g - 9 * VY_[n]); az += e2_ * (g * .75 - 5 * VZ[n]); ax += e2_ * 9 * (te.x - X[n]) * .35; }
        }
        VX[n] += ax * h; VY_[n] += ay * h; VZ[n] += az * h; const qx = X[n], qy = Y[n], qz = Z[n]; let tx = qx + VX[n] * h, ty = qy + VY_[n] * h, tz = qz + VZ[n] * h;
        let dx = tx - px, dy = ty - pyy, dz = tz - pz; const l = ell * (j === M - 1 ? 1 + suso[c] / ell : 1) / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1); dx *= l; dy *= l; dz *= l; const nx = px + dx, ny = Math.min(pyy + dy, S.y1 - 1), nz = pz + dz, cx = nx - tx, cy = ny - ty, cz = nz - tz;
        VX[n] = (nx - qx) / h; VY_[n] = (ny - qy) / h; VZ[n] = (nz - qz) / h; if (j > 1) { const m = n - 1; VX[m] -= .92 * cx / h; VY_[m] -= .92 * cy / h; VZ[m] -= .92 * cz / h; } X[n] = px = nx; Y[n] = pyy = ny; Z[n] = pz = nz; const s = VX[n] * VX[n] + VY_[n] * VY_[n] + VZ[n] * VZ[n]; if (s > sa) sa = s;
      }
    }
    G.sa = Math.sqrt(sa); if (G.sa < 26 && !(te && te.on && te.maku > .02) && G.kehai < 0 && G.aki === G.aki_ && G.age === G.age_ && !fu) G.shizuka += h; else G.shizuka = 0;
  }
  const f0 = () => (S.x1 - S.x0) / N;

  // すそのすき間を、横に 256 に分けて測り、4つの広さにぼかす（鋭い・近い・広い・とても広い）
  const b0 = new Float32Array(HB), b1 = new Float32Array(HB), b2 = new Float32Array(HB);
  function hakaruSukima() {
    const zen = S.y1 - S.y0, k = HB / G.w; b0.fill(zen); let goukei = 0;
    for (let p = 0; p < N; p++) { const c = hidaC(p), a = c * M + M - 1, b = a + M, P = S.D / (S.D - (Z[a] + Z[b]) / 2), xa = S.ex + (X[a] - S.ex) * P, xb = S.ex + (X[b] - S.ex) * P, i0 = Math.max(0, Math.ceil(Math.min(xa, xb) * k - .5)), i1 = Math.min(HB - 1, Math.floor(Math.max(xa, xb) * k + .5)); for (let i = i0; i <= i1; i++) { const t = clamp((i / k - xa) / (xb - xa || 1), 0, 1), v = Math.max(0, S.y1 - (Y[a] + (Y[b] - Y[a]) * t)); if (v < b0[i]) b0[i] = v; } }
    if (S.kabe) { const a = Math.max(0, Math.floor(S.kabe[0] * k)), b = Math.min(HB, Math.ceil(S.kabe[1] * k)); for (let i = 0; i < a; i++) b0[i] = 0; for (let i = b; i < HB; i++) b0[i] = 0; }
    const bokasu = (s, d, r) => { let t = 0; for (let i = -r; i <= r; i++) t += s[clamp(i, 0, HB - 1)]; for (let i = 0; i < HB; i++) { d[i] = t / (2 * r + 1); t += s[Math.min(HB - 1, i + r + 1)] - s[Math.max(0, i - r)]; } };
    const ire = (a, q) => { for (let i = 0; i < HB; i++) sukima[i * 4 + q] = a[i]; }, px = v => Math.max(1, Math.round(v * k)); bokasu(b0, b1, 1); ire(b1, 0); bokasu(b0, b1, px(16)); bokasu(b1, b2, px(16)); ire(b2, 1); bokasu(b2, b1, px(70)); bokasu(b1, b2, px(70)); ire(b2, 2); bokasu(b2, b1, px(190)); bokasu(b1, b2, px(190)); ire(b2, 3);
    for (let i = 0; i < HB; i++) goukei += sukima[i * 4]; G.sukima = goukei / HB / zen;
  }

  function kaku() {
    G.koma++; for (let c = 0; c < C; c++) for (let j = 0; j < M; j++) { const n = c * M + j, q = n * 4; J[q] = X[n]; J[q + 1] = Y[n]; J[q + 2] = Z[n]; J[q + 3] = LL[Math.min(N - 1, c - (B && c > B ? 1 : 0))]; } hakaruSukima();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tS); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, M, C, gl.RGBA, gl.FLOAT, J); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tK); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tQ); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tJ); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tG); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, HB, 1, gl.RGBA, gl.FLOAT, sukima); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tN);
    const m = pm.u, y = py.u, hi = S.hi || [S.x0 + (S.x1 - S.x0) * .42, S.y0 + (S.y1 - S.y0) * .62, (S.x1 - S.x0) * .62, (S.y1 - S.y0) * .95], I = [G.akarusa * (S.tsuyosa || 1), S.soto_ ?? .42, G.mukou];
    const nuno = r => { gl.useProgram(pm.p); gl.bindVertexArray(va); gl.uniform1i(m.uS, 0); gl.uniform1i(m.uK, 1); gl.uniform1i(m.uQ, 2); gl.uniform1i(m.uJ, 3); gl.uniform1i(m.uG, 4); gl.uniform1i(m.uN, 5); gl.uniform4f(m.uC, S.ex, S.ey, S.D, 0); gl.uniform2f(m.uW, G.w, G.h); gl.uniform1f(m.uM, M - 1); gl.uniform1f(m.uY, S.y1); gl.uniform1f(m.uH, S.y1 - S.aki - S.y0); gl.uniform1i(m.uB, B); gl.uniform1i(m.uR, r); gl.uniform4f(m.uL, ...hi); gl.uniform3f(m.uI, ...I); gl.uniform3f(m.uO, ...(S.nagi || [0, 0, 0])); gl.uniform1f(m.uA, G.jiA); gl.uniform1f(m.uX, S.yugami ?? 1); gl.uniform1f(m.uE, S.kieru || 0); gl.uniform1f(m.uHi, S.hiki ? S.hiki * S.aki0 / S.aki : 1); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.drawElementsInstanced(gl.TRIANGLES, KX * KY * 6, gl.UNSIGNED_SHORT, 0, N); };
    if (o.yuka) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, G.fw, G.fh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); nuno(1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, tF); gl.generateMipmap(gl.TEXTURE_2D); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (o.yuka) { gl.useProgram(py.p); gl.bindVertexArray(vy); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(y.uF, 6); gl.uniform1i(y.uG, 4); gl.uniform2f(y.uW, G.w, G.h); gl.uniform1f(y.uY, S.y1); gl.uniform1f(y.uZ, o.yuka === 'kuro' ? 0 : 1); gl.uniform1f(y.uU, S.utsuri || 30); gl.uniform1f(y.uHi, G.hiro ?? S.hiki ?? 1); gl.uniform1f(y.uKu, S.kurasa || 1); gl.uniform3f(y.uI, ...I); gl.uniform3f(y.uJi, ...(S.yukaIro || [.0021, .0032, .0031])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    nuno(0); gl.bindVertexArray(null);
  }
  function kakinaosu() {
    if (!o.kaku) return; jc.width = Math.round(G.w * G.bai); jc.height = Math.round(G.h * G.bai); jx.setTransform(G.bai, 0, 0, G.bai, 0, 0); jx.fillStyle = '#fff'; jx.textBaseline = 'alphabetic'; o.kaku(jx, G.w, G.h);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tJ); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, jc);
  }
  function resize() {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const hen = w !== G.w || h !== G.h; G.w = w; G.h = h; G.bai = Math.min(devicePixelRatio || 1, o.bai || 2); cv.width = Math.round(w * G.bai); cv.height = Math.round(h * G.bai);
    if (o.yuka) { G.fw = Math.max(64, Math.round(w / 3)); G.fh = Math.max(64, Math.round(h / 3)); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tF); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, G.fw, G.fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, LI], [gl.TEXTURE_WRAP_S, CL], [gl.TEXTURE_WRAP_T, CL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tF, 0); const rb = G.rb || (G.rb = gl.createRenderbuffer()); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, G.fw, G.fh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    if (hen || G.hajime) { G.hajime = false; modosu(); for (let i = 0; i < 240; i++) susumu(1 / 120); } kakinaosu(); okiru();
  }

  // ── 時間。動くものが無くなったら、描くのをやめる
  let raf = 0, mae = 0, oso = 0, yameta = false, mienai = false;
  const tick = (dt = 1 / 60, n = 1) => { if (yameta || !S) return; for (let i = 0; i < n; i++) { const k = Math.max(1, Math.round(dt * 120)); for (let j = 0; j < k; j++) susumu(dt / k); } kaku(); };
  const loop = t => { raf = 0; if (yameta || mienai || window.__manual) return; const ma = t - mae, dt = clamp(ma / 1000 || 1 / 60, 1 / 240, 1 / 24); mae = t; if (o.kaze) { oso = ma > 48 && ma < 900 ? oso + 1 : Math.max(0, oso - 1); if (oso > 20) o.kaze = 0; } tick(dt);      /* 描くのが追いつかない機械では、風を止める */ if (o.mai) o.mai(G); if (G.shizuka > .5) { G.yasumi = 1; return; } raf = requestAnimationFrame(loop); };
  function okiru() { if (yameta) return; G.shizuka = 0; G.yasumi = 0; if (window.__manual || raf || mienai) return; mae = performance.now(); raf = requestAnimationFrame(loop); }
  const mi = window.IntersectionObserver ? new IntersectionObserver(L => { mienai = !L[L.length - 1].isIntersecting; if (!mienai) okiru(); }) : null; if (mi) mi.observe(cv);
  const kieta = e => { e.preventDefault(); yameta = true; if (o.kieta) o.kieta(); }; cv.addEventListener('webglcontextlost', kieta);
  resize();
  return {
    G, tick, resize, kakinaosu, okiru, X, Y, Z, C, M,
    get S() { return S; },
    hiraku(p, ima) { p = clamp(p, 0, 1); if (Math.abs(p - G.aki_) < 1e-5 && !ima) return; G.aki_ = p; if (ima) { G.aki = p; G.akiV = 0; } okiru(); },
    te(x, y, osu) { const t = G.te; if (x === null || x === undefined) { if (t) { t.on = 0; okiru(); } return; } const im = performance.now(); if (!t) G.te = { x, y, vx: 0, vy: 0, on: 1, maku: 0, r: o.te || 96, t: im }; else { const dt = clamp((im - t.t) / 1000, 1 / 120, .1); t.vx += ((x - t.x) / dt - t.vx) * .5; t.vy += ((y - t.y) / dt - t.vy) * .5; t.x = x; t.y = y; t.on = 1; t.t = im; } if (osu !== undefined) G.te.osu = osu; okiru(); },
    ageru(z, ima) { if (Math.abs(z - G.age_) < .3 && !ima) return; G.age_ = z; if (ima) { G.age = z; G.ageV = 0; if (S) tsuru(); } okiru(); },
    kehai(t = 2.6) { G.kehai = 0; G.kehaiT = t; okiru(); },
    yurasu(k = 1) { for (let c = 0; c < C; c++) for (let j = 1; j < M; j++) { const n = c * M + j; VX[n] += k * 90 * Math.sin(c * .21 + 1) * j / M; VZ[n] += k * 150 * Math.sin(c * .33) * j / M; } okiru(); },
    dispose() { yameta = true; cancelAnimationFrame(raf); if (mi) mi.disconnect(); cv.removeEventListener('webglcontextlost', kieta); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); },
  };
}

// ── 下層の頭の幕。css の幕と掛けかえる（js/kihon.js が呼ぶ）
export default async function kami(dai) {
  const oya = dai.closest('.d-atama'), H = document.documentElement, V = getComputedStyle(H), cs = getComputedStyle(dai), kurai = /^(kansayaku)$/.test(H.dataset.shurui) || H.dataset.p === 'candidate';
  const N = +V.getPropertyValue('--hida') || 17, sema = innerWidth < 768, n = sema ? sosuu(N / 2.4) : N, aki = parseFloat(V.getPropertyValue('--akari')) || 8, yuka = () => parseFloat(getComputedStyle(oya, '::before').height) || 128;
  const cv = document.createElement('canvas'); cv.className = 'nuno-e'; cv.setAttribute('aria-hidden', 'true'); let R, Q;
  const oku = () => { R = dai.getBoundingClientRect(); Q = oya.getBoundingClientRect(); const zen = R.width > innerWidth * .9; Object.assign(cv.style, { left: (zen ? 0 : R.left - Q.left - 40) + 'px', top: (R.top - Q.top) + 'px', width: (zen ? Q.width : Q.right - R.left + 40) + 'px', height: (R.height + aki * 2 + yuka()) + 'px' }); };
  oku(); oya.append(cv); const wari = R.width > innerWidth * .9 ? (n - 1) / 2 : 0;
  const m = maku(cv, {
    N: n, wari, muki: 1, yuka: kurai ? 'kuro' : 'shiro', bai: 1.75, te: sema ? 70 : 104, tane: N * 31 + H.dataset.p.length,
    hako: (w, h) => { const zen = R.width > innerWidth * .9, x0 = zen ? -14 : 40, y1 = R.height + aki; return { x0, x1: w + 14, y0: -6, y1, aki, ex: w * .5, ey: y1 * .36, D: 1500, utsuri: 34, kabe: zen ? null : [40, w], soto: zen ? undefined : 0 }; },
    kaku: x => { x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const c = cv.getBoundingClientRect(); for (const e of dai.querySelectorAll('.nb').length ? dai.querySelectorAll('.nb') : [dai]) { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), t = e.textContent.trim(), k = x.measureText(t); x.fillText(t, b.left - c.left, b.top - c.top + (b.height + k.fontBoundingBoxAscent - k.fontBoundingBoxDescent) / 2); } },
    kieta: () => H.classList.remove('fuku'),
  });
  if (!m) { cv.remove(); return null; }
  if (!window.__manual) m.tick(1 / 60, 1); H.classList.add('fuku');
  const fureru = matchMedia('(hover: hover) and (pointer: fine)').matches, ac = new AbortController(), sg = { signal: ac.signal, passive: true };
  const ugoku = e => { const c = cv.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top; if (y > -20 && y < c.height && x > -40 && x < c.width + 40) m.te(x, y); else m.te(null); };
  if (fureru) addEventListener('pointermove', ugoku, sg); else { oya.addEventListener('touchmove', e => ugoku(e.touches[0]), sg); oya.addEventListener('touchend', () => m.te(null), sg); }
  const okuri = () => { const t = R.height || 1; m.hiraku(clamp((scrollY - 24) / (t * .92), 0, 1) * (wari ? 1 : .62)); }; addEventListener('scroll', okuri, sg); okuri();
  let hen = 0, w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(hen); hen = setTimeout(() => { oku(); m.resize(); }, 160); }, sg);
  if (!window.__manual) setTimeout(() => { if (scrollY < 40) m.kehai(2.4); }, 500);
  return { G: m.G, m, te: m.te, tick: m.tick, yurasu: m.yurasu, tomeru() { ac.abort(); H.classList.remove('fuku'); m.dispose(); cv.remove(); } };
}
const sosuu = n => { for (let v = Math.max(3, Math.ceil(n)); ; v++) { let i = 2; while (i * i <= v && v % i) i++; if (i * i > v) return v; } };
