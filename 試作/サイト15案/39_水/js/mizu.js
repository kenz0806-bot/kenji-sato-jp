/* 水の面。底に刷った絵を、水ごしに見せる（WebGL2）
   const m = Mizu(canvas)              使えない機械では null
   m.ookisa(w, h, bai, tani, sosou)    大きさ（CSS の画素）、描く細かさ、水の目盛りの倍率、粗くするか
   m.soko(e, toki)                     底の絵（赤＝いつもある字、緑＝あとから足す字、青＝静かにしていると読めてくる行）
                                       と、その時刻の絵（赤＝静かにしている秒 0〜42.5、緑＝m.i.ima の秒 0〜6.375）
   m.otosu(x, y, r, a)                 しずくが着く（r 半径、a 深さ）
   m.nazoru(x0, y0, x1, y1, dt, r, t)  指でなぞる（r 太さ、t 強さ）
   m.susumu(dt)  m.egaku()  m.bai(b)  m.wasureru()  m.yameru()
   m.D m.E m.A m.ns                    落ちてくるしずく（x, y, 半径, ぼけ）、その影、濃さ、数
   m.Y                                 渦のくぼみ（x, y, 太さ, 深さ）を8つまで
   m.i                                 見え方の数 */
window.Mizu = canvas => {
  'use strict';
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) });
  if (!gl) return null;
  const F32 = !!gl.getExtension('EXT_color_buffer_float');
  if (!F32 && !gl.getExtension('EXT_color_buffer_half_float')) return null;

  // ── 計算の式 ─────────────────────────────
  const A = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n', PI2 = Math.PI * 2;
  const TATE = A + 'in vec2 a;void main(){gl_Position=vec4(a*2.-1.,0.,1.);}';
  // 水面を、波の長さごとに進める。重力 9.81、表面張力 7.28e-5、深さ 4cm。o＝触って立った波、z＝傾きに戻すための値（いつもの揺れ、立った波）
  const SUSUMU = A + `
uniform sampler2D S,Z;uniform ivec2 N;uniform vec2 L,he;uniform float dt,tau,yure,m1;uniform int n;uniform vec4 G[12],V[12];
layout(location=0)out vec4 o;layout(location=1)out vec4 z;
vec2 X(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),q=p-N*ivec2(greaterThanEqual(p*2,N));
  vec2 k=6.28318530718*vec2(q)/L;float k2=dot(k,k);
  if(k2==0.||p.x*2==N.x||p.y*2==N.y){o=vec4(0);z=vec4(0);return;}
  float km=sqrt(k2)/m1,w=sqrt((9.81*km+7.28e-5*km*km*km)*tanh(min(km*.04,9.)));
  vec4 s=texelFetch(S,p,0);
  for(int i=0;i<n;i++){
    float r2=G[i].z*G[i].z,e=exp(-.5*r2*k2)*r2,f=dot(k,G[i].xy);vec2 c=vec2(cos(f),-sin(f));
    s.xy+=c*(G[i].w*e*.5*r2*k2);
    s.zw+=X(vec2(-V[i].z,-dot(V[i].xy,k)),c)*(e/w);
  }
  float y=w*dt,C=cos(y),D=sin(y),f=exp(-dt*(he.x+he.y*k2));
  s=vec4(s.xy*C+s.zw*D,s.zw*C-s.xy*D)*f;o=s;
  vec4 h=texelFetch(Z,p,0);y=w*tau;vec2 t=vec2(cos(y),sin(y)),a=(X(h.xy,vec2(t.x,-t.y))+X(h.zw,t))*yure;
  z=vec4(-k.y*a.x-k.x*a.y,k.x*a.x-k.y*a.y,-k.y*s.x-k.x*s.y,k.x*s.x-k.y*s.y);
}`;
  // 波の長さごとの値を、場所ごとの値に戻す
  const MODOSU = A + `
uniform sampler2D S;uniform ivec2 N;uniform int m,yoko;uniform float f;out vec4 o;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);int i=yoko==1?p.x:p.y,n=yoko==1?N.x:N.y,h=m/2,j=i%m,e=(i/m)*h+j%h;
  vec4 a=texelFetch(S,yoko==1?ivec2(e,p.y):ivec2(p.x,e),0),b=texelFetch(S,yoko==1?ivec2(e+n/2,p.y):ivec2(p.x,e+n/2),0);
  float t=6.28318530718*float(j)/float(m);vec2 w=vec2(cos(t),sin(t));
  o=(a+vec4(w.x*b.x-w.y*b.y,w.x*b.y+w.y*b.x,w.x*b.z-w.y*b.w,w.x*b.w+w.y*b.z))*f;
}`;
  // 渦のくぼみ（x, y, 太さ, 深さ）の傾き
  const UZU = 'uniform vec4 Y[8];vec2 uzu(vec2 p){vec2 g=vec2(0);for(int i=0;i<8;i++)if(Y[i].w>.01){vec2 d=(p-Y[i].xy)/Y[i].z;float k=1.+dot(d,d);g+=d*(2.*Y[i].w/Y[i].z)/(k*k);}return g;}';
  // 升目のあいだを、なめらかにつないで読む
  const NAMERAKA = `vec4 bc(sampler2D t,vec2 u,vec2 n){u=u*n-.5;vec2 f=fract(u),i=u-f,a=f*f,b=a*f,c=1.-f,w0=c*c*c/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,p=(i+w1/g0-.5)/n,q=(i+w3/g1+1.5)/n;
  return (textureLod(t,p,0.)*g0.x+textureLod(t,vec2(q.x,p.y),0.)*g1.x)*g0.y+(textureLod(t,vec2(p.x,q.y),0.)*g0.x+textureLod(t,q,0.)*g1.x)*g1.y;}`;
  // 光の網。水面の升目を、光が曲がって届く底の場所へ動かして描く。集まるほど明るい
  const AMI_T = A + UZU + NAMERAKA + `
uniform sampler2D M;uniform ivec2 N,G0,G;uniform vec2 L,O,W,hi;uniform vec3 K;uniform vec4 hi1,hi2;uniform int st;out vec2 v;out float k;
void main(){ivec2 g=ivec2(gl_VertexID%G.x,gl_VertexID/G.x)+G0;vec2 p=vec2(g)*L/vec2(N*st)+O;v=p;float t=dot(p,hi1.xy);k=smoothstep(hi1.z-hi2.x,hi1.z+hi2.x,t)*(1.-smoothstep(hi1.w-hi2.x,hi1.w+hi2.x,t))*(1.-hi2.w*(1.-smoothstep(hi2.z,hi2.z+hi2.x*1.3,abs(t-hi2.y))));vec4 s=st==1?texelFetch(M,g&(N-1),0):bc(M,(p-O)/L+.5/vec2(N),vec2(N));
  gl_Position=vec4((p+hi+K.x*s.xy+K.y*s.zw+K.z*uzu(p))/W*2.-1.,0.,1.);}`;
  const AMI = A + 'in vec2 v;in float k;uniform float m;out vec4 o;void main(){vec2 a=dFdx(v),b=dFdy(v);o=vec4(min(abs(a.x*b.y-a.y*b.x)*m,14.)*k);}';
  // 静かにしていた秒数（x）と、にごり（y）
  const SHIZUKA = A + `
uniform sampler2D Q,M;uniform vec2 n,L;uniform float dt,dq;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/n,d=1./n;float s=texture(Q,u).x,b=min(min(texture(Q,u+vec2(d.x,0.)).x,texture(Q,u-vec2(d.x,0.)).x),min(texture(Q,u+vec2(0.,d.y)).x,texture(Q,u-vec2(0.,d.y)).x));
  float e=0.;for(int i=0;i<4;i++)e=max(e,length(texture(M,u+d*(vec2(i&1,i>>1)-.5)*.5).zw));
  float y=texture(Q,u).y;
  s=(mix(s,min(s,b),.2)+dq)*exp(-dt*max(e-.03,0.)*60.);
  y=y*exp(-dt*1.3)+max(e-.35,0.)*1.5*dt;
  o=vec4(s,min(y,1.),0.,1.);}`;
  // 見える絵
  const MIERU = A + UZU + NAMERAKA + `
uniform sampler2D M,C,B,I,T,Q;uniform vec2 W,N,L,O,kata;uniform vec4 D[4],E[4];uniform float A[4];uniform float H,bai,K,shiro,kage,sasu,tera,machi,nijimi,ima;uniform vec4 hi1,hi2,yo[2];uniform int ns;out vec4 o;
const vec3 ISHI=vec3(.815,.905,.955),SUMI=vec3(.0036,.018,.034),KASUMI=vec3(.90,.93,.95),SORA=vec3(.665,.825,.905),HI=vec3(.165,.150,.140);
float zara(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/bai,u=(p-O)/L+.5/N;
  vec4 s=bc(M,u,N);vec2 g=s.xy*.55+s.zw,b;vec2 gz=uzu(p);b=p+K*(g+gz+kata);vec2 q=texture(Q,u).xy;
  float ni=clamp(q.y,0.,1.),kr=0.,hu=0.,ka=1.;
  // 落ちてくるしずく：影と、逆さに映る底
  for(int i=0;i<ns;i++){
    vec2 e=p-E[i].xy;float r=length(e)/E[i].z;if(r<2.2)ka*=1.-E[i].w*(smoothstep(1.35,.55,r)-1.25*smoothstep(.5,.0,r));
    e=p-D[i].xy;r=length(e)/D[i].z;float f=(1.-smoothstep(1.-D[i].w,1.+D[i].w,r))*A[i];
    if(f>0.){float z=sqrt(max(0.,1.-r*r));b=mix(b,D[i].xy-e*(1.1+1.9*r*r*r),f);hu=max(hu,f*(smoothstep(.62,1.,r)*.62));vec2 l=e/D[i].z;kr+=f*(smoothstep(.2,.0,length(l-vec2(-.36,-.42)))*1.1+smoothstep(.34,.98,r)*smoothstep(.1,.95,dot(normalize(l+1e-4),vec2(.62,.78)))*.34);ni*=1.-f;}
  }
  vec2 bu=b/W;float bk=nijimi+ni*2.;
  vec4 e=texture(B,bu,bk),tk=texture(T,bu);
  float mi=mix(.52,1.,smoothstep(0.,1.,(q.x+machi-tk.r*42.5)*.9)),ao=texture(B,bu,bk+(1.-mi)*3.4).b*mi;
  float su=clamp(e.r+e.g*mix(.32,1.,smoothstep(0.,.2,ima-tk.g*6.375))+ao*.97,0.,1.);
  float tb=texture(I,b*.0052).x,ishi=(tb-.5)*.055+(texture(I,b*.00061+.37).y-.5)*.05-smoothstep(.70,.86,texture(I,b*.0031+.21).x)*.055;ka*=1.-tk.b*.30;
  vec2 cg=(g*K*.16+.6)/W;
  vec3 c=vec3(texture(C,bu-cg).x,texture(C,bu).x,texture(C,bu+cg).x);c=c/(1.+max(c-1.,0.)*.10);
  // 小さい字と表のうしろは、光の筋を弱める（明るさの平均は変えない）
  float ya=0.;for(int i=0;i<2;i++){vec2 d=max(abs(p-yo[i].xy)-yo[i].zw,0.);ya=max(ya,1.-smoothstep(0.,64.,length(d)));}
  float td=dot(p,hi1.xy);c=mix(c,vec3(smoothstep(hi1.z-hi2.x,hi1.z+hi2.x,td)*(1.-smoothstep(hi1.w-hi2.x,hi1.w+hi2.x,td))*.95),ya*.6);
  vec3 so=SORA*(1.+clamp(dot(g,vec2(.30,.40)),-.32,.32))*ka,h=so+HI*c*kage*ka;
  vec3 l=mix(ISHI*(1.+ishi),SUMI,su)*h+(so*.012+HI*c*.075)*sasu;
  l=mix(l,KASUMI*(so+HI*(.5+.5*c)*kage),clamp(shiro+ni*(.05+.16*texture(I,b*.0011).y),0.,.078));   // 白くなっても、字と地の差は 4.5 を割らない
  l*=1.-hu;
  // 水面の照り返し
  vec2 r=(g+s.xy)*1.5+(p/W-vec2(.40,.30))*vec2(1.,W.y/W.x)*.8;
  float m=smoothstep(.30,.0,abs(dot(r,vec2(.80,-.60))-.05))*smoothstep(.55,.05,abs(dot(r,vec2(.60,.80))));
  vec2 t=g-vec2(-.40,-.50);
  l+=(m*.022+exp(-dot(t,t)*26.)*.55)*tera+kr;
  l=clamp(l,0.,1.);l=mix(l*12.92,1.055*pow(l,vec3(1./2.4))-.055,step(.0031308,l));
  o=vec4(l+(zara(gl_FragCoord.xy)-.5)/255.,1.);
}`;

  // ── 道具 ──────────────────────────────
  const tsukuru = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p }; };
  const shiki = { susumu: tsukuru(TATE, SUSUMU), modosu: tsukuru(TATE, MODOSU), ami: tsukuru(AMI_T, AMI), shizuka: tsukuru(TATE, SHIZUKA), mieru: tsukuru(TATE, MIERU) };
  for (const k in shiki) {
    const P = shiki[k];
    if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(k, gl.getProgramInfoLog(P.p), gl.getAttachedShaders(P.p).map(x => gl.getShaderInfoLog(x)).join('')); return null; }
    P.u = {}; for (let i = 0, n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(P.p, i); P.u[a.name.replace(/\[0\]$/, '')] = { t: a.type, l: gl.getUniformLocation(P.p, a.name) }; }
  }
  const tsukau = (P, o) => {
    gl.useProgram(P.p); let i = 0;
    for (const k in o) {
      const u = P.u[k], v = o[k]; if (!u) continue;
      switch (u.t) {
        case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(u.l, i++); break;
        case gl.FLOAT: v.length ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v); break; case gl.INT: gl.uniform1i(u.l, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break; case gl.INT_VEC2: gl.uniform2iv(u.l, v);
      }
    }
  };
  const e = (w, h, uchi, kata, shu, nurui, kurikaesu, moto) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, uchi, w, h, 0, kata, shu, moto || null);
    const f = nurui ? gl.LINEAR : gl.NEAREST, r = kurikaesu ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r);
    return t;
  };
  const suteru = [], kesu = () => { for (const [k, x] of suteru.splice(0)) gl['delete' + k](x); };
  const E = (...a) => { const t = e(...a); suteru.push(['Texture', t]); return t; };
  const WK = (...t) => { const f = gl.createFramebuffer(); suteru.push(['Framebuffer', f]); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); if (t.length > 1) gl.drawBuffers(t.map((x, i) => gl.COLOR_ATTACHMENT0 + i)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return f; };
  const men = gl.createVertexArray(), awa = gl.createVertexArray();
  gl.bindVertexArray(men); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2, 0, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const nuru = (f, n) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, n[0], n[1]); gl.bindVertexArray(men); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const ran = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // 石の肌（くり返せる1枚。赤＝細かい粒、緑＝ゆるいむら）
  const hada = (() => {
    const n = 512, r = ran(39), b = new Uint8Array(n * n * 4), kasa = L => { const d = new Float32Array(n * n); let w = 0; for (const [z, a] of L) { const g = new Float32Array(z * z).map(() => r()); w += a; for (let y = 0, i = 0; y < n; y++) { const v = y * z / n, y0 = v | 0, fy = v - y0, sy = fy * fy * (3 - 2 * fy), a0 = y0 % z * z, a1 = (y0 + 1) % z * z; for (let x = 0; x < n; x++, i++) { const q = x * z / n, x0 = q | 0, fx = q - x0, sx = fx * fx * (3 - 2 * fx), b0 = x0 % z, b1 = (x0 + 1) % z; d[i] += a * ((g[a0 + b0] * (1 - sx) + g[a0 + b1] * sx) * (1 - sy) + (g[a1 + b0] * (1 - sx) + g[a1 + b1] * sx) * sy); } } } return d.map(x => x / w); };
    const f = kasa([[128, .6], [256, 1], [512, .8]]), y = kasa([[4, 1], [8, .6], [16, .3]]);
    for (let i = 0; i < n * n; i++) { b[i * 4] = Math.max(0, Math.min(255, 128 + (f[i] - .5) * 420)); b[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (y[i] - .5) * 330)); }
    const t = e(n, n, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true, true, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
  })();

  // ── 大きさ ─────────────────────────────
  let W = 0, H = 0, tani = 1, N, L, O, m1, S, FS, FF, R, FR, QT, FQ, qn, C, FC, cn, me, Z, tau = 0, ima = 0, qi = 0, tame = 0, B = null, T = null;
  const SC = 256, HI = [15, 22], kyuu = [];
  const m = {
    gl, ns: 0, D: new Float32Array(16), E: new Float32Array(16), A: new Float32Array(4), Y: new Float32Array(32),
    i: { K: 21, ami: [215, 16, 26], yure: .05, kage: 1, sasu: 1, hi1: [.88, .475, 700, 1240], hi2: [9, 1010, 7, 1], shiro: 0, tera: 1, machi: 0, nijimi: -.65, ima: 9, yo: new Float32Array(8), hayasa: .16, he: [1.15, 15], kata: [0, 0] },
    ookisa(w, h, b, tn = 1, sosou = false) {
      kesu(); W = w; H = h; tani = tn; canvas.width = Math.round(w * b); canvas.height = Math.round(h * b);
      const amari = 110 * tani; N = w >= h ? [512, 256] : [256, 512]; if (sosou) N = N.map(x => x / 2);
      const dx = Math.max((w + amari * 2) / N[0], (h + amari * 2) / N[1]); L = [N[0] * dx, N[1] * dx]; O = [(w - L[0]) / 2, (h - L[1]) / 2]; m1 = .0004 / tani;
      const f = F32 ? gl.RGBA32F : gl.RGBA16F, y = F32 ? gl.FLOAT : gl.HALF_FLOAT, F = [0, 1].map(() => E(N[0], N[1], f, gl.RGBA, y)), HF = gl.HALF_FLOAT;
      S = [0, 1].map(() => E(N[0], N[1], f, gl.RGBA, y)); FS = S.map(s => WK(s, F[0])); FF = F.map(t => [t, WK(t)]); R = E(N[0], N[1], gl.RGBA16F, gl.RGBA, HF, true, true); FR = WK(R);
      qn = N.map(x => x / 2); QT = [0, 1].map(() => E(qn[0], qn[1], gl.RGBA16F, gl.RGBA, HF, true, true)); FQ = QT.map(t => WK(t));
      const cb = Math.min(b, 1.25) * (sosou ? .58 : .66); cn = [Math.round(w * cb), Math.round(h * cb)]; C = E(cn[0], cn[1], gl.R16F, gl.RED, HF, true, false); FC = WK(C);
      // 光の網の升目：見える所と、そのまわり少し
      const st = sosou ? 2 : 1, y0 = 40 * tani, q = dx / st, G0 = [0, 1].map(i => Math.floor((-y0 - HI[i] * tani - O[i]) / q)), G = [w, h].map((v, i) => Math.ceil((v + y0 - HI[i] * tani - O[i]) / q) - G0[i] + 1), id = new Uint32Array((G[0] - 1) * (G[1] - 1) * 6); let c = 0;
      for (let j = 0; j < G[1] - 1; j++) for (let i = 0; i < G[0] - 1; i++) { const a = j * G[0] + i; id[c++] = a; id[c++] = a + 1; id[c++] = a + G[0]; id[c++] = a + 1; id[c++] = a + G[0] + 1; id[c++] = a + G[0]; }
      const bf = gl.createBuffer(); suteru.push(['Buffer', bf]); gl.bindVertexArray(awa); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, id, gl.STATIC_DRAW); gl.bindVertexArray(null); me = { st, G0, G, bf, kazu: c };
      // いつもある、ゆるい揺れ：長さと向きのちがう波を、たくさん重ねる
      const r = ran(7), nr = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(PI2 * r()), z = new Float32Array(N[0] * N[1] * 4), h0 = new Float32Array(N[0] * N[1] * 2), k0 = PI2 / (150 * tani); let sum = 0;
      for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
        const kx = PI2 * (i < N[0] / 2 ? i : i - N[0]) / L[0], ky = PI2 * (j < N[1] / 2 ? j : j - N[1]) / L[1], k = Math.hypot(kx, ky); if (!k || k > k0 * 4.5) continue;
        const l = Math.log(k / k0), a = nr(), b2 = nr(), c2 = (kx * .8 + ky * .6) / k, q = Math.sqrt(Math.exp(-l * l / (2 * .20)) / k * (.3 + .7 * c2 * c2)) / k, o = (j * N[0] + i) * 2; h0[o] = a * q; h0[o + 1] = b2 * q; sum += 2 * k * k * q * q * (a * a + b2 * b2);
      }
      const se = SC / Math.sqrt(sum);
      for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) { const o = j * N[0] + i, v = ((N[1] - j) % N[1] * N[0] + (N[0] - i) % N[0]) * 2; z[o * 4] = h0[o * 2] * se; z[o * 4 + 1] = h0[o * 2 + 1] * se; z[o * 4 + 2] = h0[v] * se; z[o * 4 + 3] = -h0[v + 1] * se; }
      Z = E(N[0], N[1], gl.RGBA32F, gl.RGBA, gl.FLOAT, false, false, z); ima = qi = 0; kyuu.length = 0;
    },
    soko(c, toki) {
      const up = (t, x, mip) => { t = t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
      if (c) B = up(B, c, true); if (toki) T = up(T, toki, false);
    },
    otosu(x, y, r, a) { if (kyuu.length < 12) kyuu.push([x, y, r * tani, -a * tani, 0, 0, 0]); },
    nazoru(x0, y0, x1, y1, dt, r = 9, t = 1) {
      const l = Math.hypot(x1 - x0, y1 - y0); if (!l || !dt) return; r *= tani; const v = l / dt / tani, n = Math.min(8, Math.ceil(l / (r * .9))), d = l / n, f = (4 + 17 * v / (v + 1000)) * tani * t, a = (x1 - x0) / n, b = (y1 - y0) / n;
      for (let i = 0; i < n && kyuu.length < 12; i++) kyuu.push([x0 + a * (i + .5), y0 + b * (i + .5), r, -f * d / (1.25 * r), a * f * 1.6, b * f * 1.6, 0]);
    },
    susumu(dt) {
      const c = PI2 / (L[0] * L[1]) * SC, k = kyuu.splice(0, 12), g = new Float32Array(48), v = new Float32Array(48);
      k.forEach((q, i) => { g.set([q[0] - O[0], q[1] - O[1], q[2], q[3] * c], i * 4); v.set([q[4] * c, q[5] * c, q[6] * c, 0], i * 4); });
      tau += dt * m.i.hayasa; gl.disable(gl.BLEND);
      tsukau(shiki.susumu, { S: S[ima], Z, N, L, dt, tau, yure: m.i.yure, m1, he: [m.i.he[0], m.i.he[1] * tani * tani], n: k.length, G: g, V: v }); ima ^= 1; nuru(FS[ima], N);
      let a = 0; const dan = []; for (let q = 2; q <= N[0]; q *= 2) dan.push([q, 1]); for (let q = 2; q <= N[1]; q *= 2) dan.push([q, 0]);
      dan.forEach(([q, y], i) => { const z = i === dan.length - 1; tsukau(shiki.modosu, { S: FF[a][0], N, m: q, yoko: y, f: z ? 1 / SC : 1 }); a ^= 1; nuru(z ? FR : FF[a][1], N); });
      tame += dt; let dq = 0; if (tame >= .1) { dq = tame; tame = 0; }
      tsukau(shiki.shizuka, { Q: QT[qi], M: R, n: qn, L, dt, dq }); qi ^= 1; nuru(FQ[qi], qn);
    },
    egaku() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, FC); gl.viewport(0, 0, cn[0], cn[1]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      tsukau(shiki.ami, { M: R, Y: m.Y, N, G0: me.G0, G: me.G, L, O, W: [W, H], hi: HI.map(x => x * tani), K: m.i.ami.map(x => x * tani), hi1: m.i.hi1, hi2: m.i.hi2, st: me.st, m: cn[0] / W * cn[1] / H }); gl.bindVertexArray(awa); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, me.bf); gl.drawElements(gl.TRIANGLES, me.kazu, gl.UNSIGNED_INT, 0); gl.disable(gl.BLEND);
      const q = m.i; tsukau(shiki.mieru, { M: R, Y: m.Y, C, B, I: hada, T, Q: QT[qi], W: [W, H], N, L, O, H: canvas.height, bai: canvas.width / W, K: q.K * tani, shiro: q.shiro, kage: q.kage, sasu: q.sasu, tera: q.tera, machi: tame + q.machi, nijimi: q.nijimi, ima: q.ima, kata: q.kata, hi1: q.hi1, hi2: q.hi2, yo: q.yo, ns: m.ns, D: m.D, E: m.E, A: m.A });
      nuru(null, [canvas.width, canvas.height]);
    },
    bai(b) { canvas.width = Math.round(W * b); canvas.height = Math.round(H * b); },
    wasureru() { for (const f of FQ) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } tame = 0; },
    yameru() { kesu(); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  };
  return m;
};
