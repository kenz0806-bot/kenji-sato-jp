/* 石を描く部品。window.KSishi に入る。最初の画面・色の場面・いちばん下の3か所で使う
   KSishi.oku(要素, 割合, 月)  要素の中に、石の組を1つ置く
     割合 [流動資産, 固定資産, 流動負債, 固定負債]（純資産は引き算）。月 1〜12。省くと、しまってある組。無ければ、はじめの例 */
(() => {
  'use strict';
  const D = document, RAD = Math.PI / 180, KS = window.KS || {}, lin = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, iro = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const maze = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), kiru = (x, a, b) => Math.min(b, Math.max(a, x));

  // ── 石の種類：名前・屈折率 n・分散 b・ひとまわりした光の色 c・まわりの明るさ u ──
  const SHU = {
    daidai: { na: 'ガーネット', n: 1.800, b: .027, c: '#FF8C18', u: 1.55, ko: 1.35 },
    murasaki: { na: 'アメシスト', n: 1.549, b: .013, c: '#8E40DC', u: 1.05 },
    mizu: { na: 'アクアマリン', n: 1.577, b: .014, c: '#58CEF4', u: 1.1 },
    momo: { na: 'モルガナイト', n: 1.585, b: .014, c: '#FF6CB2', u: 1.12, ko: 1.45 },
    midori: { na: 'エメラルド', n: 1.580, b: .014, c: '#0AA85C', u: 1.05 },
    chichi: { na: 'ムーンストーン', n: 1.525, b: .012, c: '#EEF3FC', u: 1.4, chi: .72 },
    kimidori: { na: 'スフェーン', n: 1.900, b: .051, c: '#B2E61E', u: 1.3 },
    koimomo: { na: 'スピネル', n: 1.718, b: .020, c: '#F22CA6', u: 1.12, ko: 1.6 },
    ao: { na: 'サファイア', n: 1.770, b: .018, c: '#164CEC', u: .95 },
    aomidori: { na: 'トルマリン', n: 1.634, b: .017, c: '#06ACA8', u: 1 },
    ki: { na: 'シトリン', n: 1.549, b: .013, c: '#FFE21C', u: 1.6 },
    aomurasaki: { na: 'タンザナイト', n: 1.695, b: .012, c: '#5650EA', u: 1 },
    tomei: { na: '', n: 1.544, b: .013, c: '#FFFFFF', u: 1, suki: 1 }
  };
  for (const k in SHU) { const s = SHU[k]; s.a = iro(s.c).map(x => -Math.log(Math.max(x, .003))); s.l = iro(s.c); s.chi ||= 0; s.suki ||= 0; s.ko ||= 3.15; const m = s.a.map(x => Math.exp(-x * s.ko / .79)); s.ak = [k === 'ki' ? .68 : Math.min(.45, Math.max(k === 'daidai' ? .2 : .03, m[1] / m[0])), Math.min(.45, k === 'daidai' || k === 'ki' ? .004 : Math.max(k === 'kimidori' ? .004 : .30, m[2] / m[0]))]; }
  // ── 12か月：面の色・字の色・石5つ（流動資産・固定資産・流動負債・固定負債・純資産） ──
  const KON = '#0E1530', SHIRO = '#FFFFFF', T = (men, ji, s) => ({ men, ji, s: s.split(' ') });
  // 光の来る向き。せまい画面では石が正方形に近いので、上から当てる
  const HI = matchMedia('(max-width:700px)').matches ? [.45, -.89] : [.84, -.54];
  const TSUKI = [null,
    T('#1E4E8C', SHIRO, 'aomidori midori ki momo daidai'), T('#F6D46E', KON, 'midori aomidori momo daidai murasaki'), T('#E68A4C', KON, 'ao midori momo murasaki mizu'),
    T('#16264F', SHIRO, 'aomidori murasaki ki midori momo'), T('#F08FB0', KON, 'ao murasaki ki daidai midori'), T('#5B3A96', SHIRO, 'aomidori ao momo daidai chichi'),
    T('#2A3C9C', SHIRO, 'momo murasaki daidai aomidori kimidori'), T('#0F6E58', SHIRO, 'ki daidai ao murasaki koimomo'), T('#E6A262', KON, 'ki momo aomidori midori ao'),
    T('#F4A9B8', KON, 'ki daidai ao murasaki aomidori'), T('#3E2F8F', SHIRO, 'mizu ao momo midori ki'), T('#6CC6BF', KON, 'ki daidai momo midori aomurasaki')];

  // ── 形 ──────────────────────────────────
  // 下側の3段の角度。全反射の角度より深く、向かいの面でも抜けない所におさめる
  const kakudo = n => { const rin = Math.asin(1 / n) / RAD, ue = (180 - rin) / 3, h = ue - rin, c = rin + Math.max(2, h * .3), a = ue - h * .06; return { rin, ue, b: [a, (a + c) / 2, c] }; };
  // 大きさから、面の式（sin・cos・ずれ）を出す。大きさが変わっても、角度は変わらない
  const dan = (hx, hy, n) => {
    const m = Math.min(hx, hy) * 2, A = [44 * RAD, 30 * RAD], w = [.085 * m, .095 * m], z1 = w[0] * Math.tan(A[0]), g = .02 * m, s = Math.sin, c = Math.cos;
    const K = kakudo(n).b.map(x => x * RAD), p = [.15 * m, .16 * m], q1 = g + p[0] * Math.tan(K[0]), q2 = q1 + p[1] * Math.tan(K[1]);
    return { m, wa: [w[0], w[0] + w[1]], ta: z1 + w[1] * Math.tan(A[1]), fuka: q2 + (m / 2 - p[0] - p[1]) * Math.tan(K[2]),
      d: [s(A[0]), c(A[0]), 0, s(A[1]), c(A[1]), c(A[1]) * z1 - s(A[1]) * w[0], 1, 0, 0, s(K[0]), -c(K[0]), c(K[0]) * g, s(K[1]), -c(K[1]), c(K[1]) * q1 - s(K[1]) * p[0], s(K[2]), -c(K[2]), c(K[2]) * q2 - s(K[2]) * (p[0] + p[1])] };
  };

  // ── 光の道（GPU の中で、画素ごとにたどる） ──
  const KYO = `
uniform vec2 uC,uH;uniform float uTa,uKo;uniform vec3 uDan[6],uN,uA;
float sai(vec4 q){return min(min(q.x,q.y),min(q.z,q.w));}
vec3 muki(vec4 q,float m,vec3 s){return q.x<=m?vec3(s.x,0.,s.y):q.y<=m?vec3(-s.x,0.,s.y):q.z<=m?vec3(0.,s.x,s.y):vec3(0.,-s.x,s.y);}
float ataru(vec3 o,vec3 v,out vec3 n){
  float t=1e6;n=vec3(0.,0.,1.);if(v.z>1e-5)t=(uTa-o.z)/v.z;vec4 P=vec4(o.x,-o.x,o.y,-o.y),V=vec4(v.x,-v.x,v.y,-v.y);
  for(int i=0;i<6;i++){vec3 s=uDan[i];vec4 b=s.x*V+s.y*v.z,a=max(s.x*(uH.xxyy-P)+s.z-s.y*o.z,0.),q=a/max(b,vec4(1e-6))+step(b,vec4(1e-5))*1e6;float m=sai(q);if(m<t){t=m;n=muki(q,m,s);}}
  return t;}
float hairu(vec2 p,vec3 v,out vec3 n){
  float t=uTa/v.z;n=vec3(0.,0.,1.);vec4 P=vec4(p.x,-p.x,p.y,-p.y),V=vec4(v.x,-v.x,v.y,-v.y);
  for(int i=0;i<2;i++){vec3 s=uDan[i];vec4 b=min(s.x*V+s.y*v.z,vec4(-1e-5)),q=-max(s.x*(uH.xxyy-P)+s.z,0.)/b;float m=sai(q);if(-m>t){t=-m;n=muki(q,m,s);}}
  return t;}
float furi(float c,float N){float s=N*N*(1.-c*c);if(s>=1.)return 1.;float k=sqrt(1.-s),a=(N*c-k)/(N*c+k),b=(N*k-c)/(N*k+c);return .5*(a*a+b*b);}
float koi(float a,float L){return exp(-a*L/(1.+L*uKo));}`;
  const ATAMA = '#version 300 es\nprecision highp float;precision highp int;\n';
  const VS = ATAMA + 'in vec2 a;uniform vec2 uC2,uH2,uR;out vec2 vP;void main(){vP=uC2+a*uH2;gl_Position=vec4(vP.x/uR.x*2.-1.,1.-vP.y/uR.y*2.,0.,1.);}';
  const FS = ATAMA + 'in vec2 vP;out vec4 oC;' + KYO + `
uniform vec4 uE,uHi;uniform vec3 uTen,uYuka,uObi;uniform vec2 uWa,uAk;uniform float uChi,uPx,uAka;uniform int uSS,uKai;
vec3 heya(vec3 r,vec3 o){
  if(r.z<0.)return uYuka*(.95-.45*r.z);
  vec2 q=(o.xy+uC-uE.xy)/uE.w*.5+r.xy/(r.z+.05)*1.45;float a=dot(q,uHi.xy),b=abs(dot(q,vec2(-uHi.y,uHi.x)));
  vec3 c=uTen*(1.+.32*clamp(a,-1.,1.))*(1.-.25*exp(-dot(q,q)*9.));
  float w=smoothstep(uHi.z-.012,uHi.z+.012,a)*(1.-smoothstep(uHi.z+1.28,uHi.z+1.3,a))*(1.-smoothstep(.98,1.,b)),x=smoothstep(.62,.64,-a)*(1.-smoothstep(1.26,1.28,-a))*(1.-smoothstep(.56,.58,b));
  c+=uHi.w*(w*(1.15-.3*(a-uHi.z))+.5*x);
  return mix(c,uYuka,.7*(1.-smoothstep(.0,.35,r.z)));}
float tadoru(vec3 o,vec3 v,int ch){
  float N=uN[ch],a=uA[ch],L=0.,w=1.,s=0.;vec3 n;
  for(int i=0;i<uKai;i++){float t=ataru(o,v,n);o+=v*t;L+=t;float F=furi(dot(v,n),N);
    if(F<1.){s+=w*(1.-F)*koi(a,L)*heya(refract(v,-n,N),o)[ch];w*=F;if(w<.02)return s;}
    v=reflect(v,n);}
  return s+w*koi(a,L)*uTen[ch];}
vec3 hitotsu(vec2 P){
  vec2 p=P-uC;vec3 V=normalize(vec3(P-uE.xy,-uE.z)),n,s;float t=hairu(p,V,n);vec3 o=vec3(p,0.)+V*t;
  float f=(uN.y-1.)/(uN.y+1.);f=f*f;f+=(1.-f)*pow(1.+dot(V,n),5.);
  for(int ch=0;ch<3;ch++)s[ch]=tadoru(o,refract(V,n,1./uN[ch]),ch);
  s.gb=max(s.gb,s.r*uAk);
  float ue=max(0.,dot(heya(reflect(V,n),o)-uTen*1.3,vec3(.333)))*.5;
  if(uChi>0.){vec2 h=p/(2.*min(uH.x,uH.y));float g=dot(h,uHi.xy)-.05+.1*n.x-.1*n.y;s=mix(s,vec3(.70,.77,.90)*.86+vec3(.16,.42,.86)*exp(-g*g*15.),uChi);}
  float b=dot((P-uE.xy)/uE.w,uHi.xy)-uObi.x,h=mix(uAka,1.,smoothstep(-.12,.3,b))+uObi.z*exp(-b*b/(uObi.y*uObi.y));
  vec2 z=uH-abs(p);float d=min(z.x,z.y),r=min(abs(d-uWa.x),abs(d-uWa.y));if(d<uWa.y)r=min(r,abs(z.x-z.y)*.7);
  s+=(s*.55+uTen*.10)*(1.-smoothstep(.25/uPx,1.05/uPx,r));return (s*(1.-f)+ue*f)*h;}
vec3 maru(vec3 c){float m=max(c.r,max(c.g,c.b)),k=m<.7?1.:(.7+.3*(1.-exp(-(m-.7)/.3)))/m;return mix(c*k,vec3(1.),.5*smoothstep(1.,4.,m));}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
  vec2 e=uH-abs(vP-uC);float k=clamp(min(e.x,e.y)*uPx+.5,0.,1.);if(k<=0.)discard;
  vec3 s=vec3(0.);vec2 A=uC-uH+.01,B=uC+uH-.01;
  for(int i=0;i<uSS;i++){vec2 j=uSS<2?vec2(0.):vec2((float(i)+.5)/float(uSS),fract(float(i)*.618034+.25))-.5;s+=maru(hitotsu(clamp(vP+j/uPx,A,B)));}
  oC=vec4(srgb(s/float(uSS))*k,k);}`;
  // 面：色と、石を通って落ちた光。光は、段の位置からまっすぐ伸びる
  const MS = ATAMA + `in vec2 vP;out vec4 oC;uniform vec2 uR;uniform vec3 uMen,uMen2;uniform vec4 uIshi[6];uniform vec3 uIro[6],uKage;uniform float uSakai,uKosa,uUsu,uFuchi;
vec2 ef(vec2 x){vec2 s=sign(x),a=abs(x);x=1.+(.278393+(.230389+.078108*(a*a))*a)*a;x*=x;return s-s/(x*x);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
vec4 ochiru(vec2 P,out float s){
  vec2 D=uKage.xy,v=1./vec2(abs(D.x)<1e-4?1e-4:D.x,abs(D.y)<1e-4?1e-4:D.y);s=1e5;float n=0.;vec3 c=vec3(0.);
  for(int i=0;i<6;i++){vec4 r=uIshi[i];if(r.z<=0.)continue;vec2 a=(r.xy-P)*v,b=(r.xy+r.zw-P)*v,lo=min(a,b),hi=max(a,b);float s0=max(lo.x,lo.y),s1=min(hi.x,hi.y);
    if(s1>max(s0,0.)&&s0<s){s=s0;vec2 E=P+D*s0;bool y=lo.x>lo.y;float W=y?r.w:r.z,e=y?E.y-r.y:E.x-r.x,d=min(e,W-e)/min(r.z,r.w);c=uIro[i];n=d<.085?.22:d<.18?1.:d<.335?.34:.80;}}
  float t=s/uKage.z;n*=t<1.?(1.-t)*(1.-t*.55)*(1.-smoothstep(.72,1.,t)):0.;return vec4(c*n,n);}
void main(){
  vec3 m=vP.x<uSakai?uMen:uMen2;float k=0.;for(int i=0;i<6;i++){vec4 r=uIshi[i];for(int j=0;j<2;j++){float g=j<1?5.:16.;vec2 q=vP+uKage.xy*g*.8,a=ef((q-r.xy)/g)-ef((q-r.xy-r.zw)/g);k+=.125*a.x*a.y;}}k=min(k,1.);
  vec4 o=vec4(0.);if(uKosa>0.&&uKage.z>.5){float g=1e5;for(int i=0;i<6;i++){vec4 r=uIshi[i];g=min(g,length(max(max(r.xy-vP,vP-r.xy-r.zw),0.)));}g=.5+.034*min(g,uKage.z);for(int i=0;i<8;i++){float f=(float(i)+.5)*.7853982,z;o+=ochiru(vP+vec2(cos(f*2.4),sin(f*2.4))*g*sqrt((float(i)+.5)/8.),z)/8.;}}
  vec2 f=smoothstep(vec2(0.),vec2(max(uFuchi,.001)),min(vP,uR-vP));float h=uFuchi>0.?f.x*f.y:1.;
  vec3 c=m;if(o.a>0.){vec3 l=o.rgb/o.a;float w=o.a*uKosa*h;c+=mix(l,vec3(.92,.88,1.),.26)*w*.72;c=mix(c,l*1.06,smoothstep(.30,.98,w)*.95);}c*=1.-uUsu*k*h;oC=vec4(srgb(min(c,1.)),1.);}`;

  // 落ちた光の色：石の色を少し明るくしたもの。濃紺の字が、いつも読める明るさより暗くしない
  const akarusa = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2], otsuru = l => { const c = l.map(x => x * .95 + .05), a = Math.max(0, .17 - akarusa(c)); return c.map(x => x + a); };

  // ── 描く道具。1つの canvas に1つ ──
  const tsukuru = cv => {
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) }); if (!gl) return null;
    const heikou = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, u: {} }; };
    const P = { ishi: pr(VS, FS), men: pr(VS, MS) }, bu = gl.createBuffer(); let dekita = false;
    const tsunagu = () => {
      for (const k in P) { const { p, u } = P[k]; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link'); for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const x = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[x] = gl.getUniformLocation(p, x); } }
      gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); dekita = true;
    };
    const junbi = new Promise((ok, ng) => { const mite = () => { try { if (gl.isContextLost()) return ng(new Error('lost')); if (heikou && !Object.values(P).every(x => gl.getProgramParameter(x.p, heikou.COMPLETION_STATUS_KHR))) return setTimeout(mite, 16); tsunagu(); ok(); } catch (e) { ng(e); } }; mite(); });
    const kataUni = (u, i, S) => { const hx = i.w / 2, hy = i.h / 2, z = i.z, d = i.d, L0 = d.m * .79; gl.uniform2f(u.uC, i.x + hx, i.y + hy); gl.uniform2f(u.uH, hx, hy); gl.uniform1f(u.uTa, d.ta); gl.uniform3fv(u.uDan, d.d); gl.uniform3f(u.uN, z.n - .064 * z.b, z.n + .134 * z.b, z.n + .534 * z.b); gl.uniform3f(u.uA, z.a[0] / L0, z.a[1] / L0, z.a[2] / L0); gl.uniform1f(u.uKo, 1 / (z.ko * d.m)); };
    // S：W,H 画面の大きさ／px 1あたりの画素／men,men2,sakai 面の色と境目／me 見る所／hi 光／obi 通る光／ishi 石／naga,kosa 落ちる光の長さと濃さ
    const kaku = S => {
      if (!dekita || gl.isContextLost()) return false; const { W, H, px } = S, I = S.ishi.filter(i => i.w > .8 && i.h > .8); let u; for (const i of I) i.d = dan(i.w / 2, i.h / 2, i.z.n);
      gl.disable(gl.BLEND); gl.viewport(0, 0, cv.width, cv.height);
      u = P.men.u; gl.useProgram(P.men.p); gl.uniform2f(u.uC2, W / 2, H / 2); gl.uniform2f(u.uH2, W / 2, H / 2); gl.uniform2f(u.uR, W, H); gl.uniform3fv(u.uMen, S.men); gl.uniform3fv(u.uMen2, S.men2 || S.men); gl.uniform1f(u.uSakai, S.sakai ?? 1e6); gl.uniform1f(u.uKosa, S.kosa); gl.uniform1f(u.uUsu, S.usu); gl.uniform1f(u.uFuchi, S.fuchi || 0);
      const R = new Float32Array(24), C = new Float32Array(18); for (let k = 0; k < 6; k++) { const i = I[k]; if (i) { R.set([i.x, i.y, i.w, i.h], k * 4); C.set(otsuru(i.z.l), k * 3); } else R.set([-9e4, -9e4, 0, 0], k * 4); }
      gl.uniform4fv(u.uIshi, R); gl.uniform3fv(u.uIro, C); gl.uniform3f(u.uKage, S.hi[0], S.hi[1], S.naga); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = P.ishi.u; gl.useProgram(P.ishi.p);
      gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uPx, px); gl.uniform4f(u.uE, ...S.me); gl.uniform4f(u.uHi, ...S.hi); gl.uniform3f(u.uObi, ...S.obi); gl.uniform1f(u.uAka, S.aka); gl.uniform1i(u.uSS, S.ss); gl.uniform1i(u.uKai, 6);
      for (const i of I) {
        const z = i.z, m = i.x + i.w / 2 > (S.sakai ?? 1e6) ? S.men2 : S.men; kataUni(u, i, S); gl.uniform2f(u.uC2, i.x + i.w / 2, i.y + i.h / 2); gl.uniform2f(u.uH2, i.w / 2 + 1, i.h / 2 + 1); gl.uniform1f(u.uChi, z.chi); gl.uniform2f(u.uWa, ...i.d.wa); gl.uniform2f(u.uAk, ...z.ak);
        gl.uniform3f(u.uTen, ...m.map(x => S.ten * (z.u + (x * 1.1 + .38 - z.u) * z.suki))); gl.uniform3f(u.uYuka, ...m.map((x, k) => 1.1 * (z.l[k] * .82 + x * .18 + (x - z.l[k] * .82 - x * .18) * z.suki))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      return true;
    };
    return { gl, kaku, junbi, suteru: () => { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } };
  };

  // ── 割合。1万を全体とする整数で持つ（左の合計と右の合計が、いつもぴったり同じになるように） ──
  const NA = ['ca', 'fa', 'ka', 'cl', 'fl', 'eq'], REI = [620, 380, 270, 230], ZEN = 10000;
  const wari = x => {
    if (typeof x === 'string') { try { x = JSON.parse(x); } catch (e) { x = null; } } if (x && !Array.isArray(x)) x = x.w || [x.ca, x.fa, x.cl, x.fl];
    let [ca, fa, cl, fl] = (Array.isArray(x) && x.length >= 4 ? x : REI).map(Number); const hidari = ca + fa, fusai = cl + fl, t = Math.max(hidari, fusai); if (![ca, fa, cl, fl].every(v => isFinite(v) && v >= 0) || !(t > 0)) return null;
    const z = v => Math.round(v / t * ZEN); ca = z(ca); cl = z(cl); fa = Math.min(ZEN - ca, z(fa)); fl = Math.min(ZEN - cl, z(fl));
    if (hidari >= fusai) { fa = ZEN - ca; return { ca, fa, ka: 0, cl, fl, eq: ZEN - cl - fl }; } fl = ZEN - cl; return { ca, fa, ka: ZEN - ca - fa, cl, fl, eq: 0 };
  };
  const shimatta = () => { let j = null; try { j = JSON.parse(KS.toki && KS.toki('iro') || 'null'); } catch (e) { /* 無ければ、はじめの例 */ } return { w: wari(j && j.w) || wari(REI), t: j && TSUKI[j.t] ? j.t : 3 }; };

  // ── 石の組 ───────────────────────────────
  // hako：canvas を入れる要素　waku：石の組の場所を決める要素　o：{ tsuki, wari, men, kawatta, otosu, fuchi }
  const ZERO = [0, 0, 0, 0, 0, 0], ugoki = () => !KS.ugoki || KS.ugoki();
  class Kumi {
    constructor(hako, waku, o = {}) {
      Object.assign(this, { hako, waku, o, t: o.tsuki || 3, v: { ...(o.wari || wari(REI)) }, ue: 0, zure: ZERO.map(() => [0, 0]), hi: [...HI], hv: [0, 0], ht: [...HI], obi: [-3, .2, 0], aka: 1, otosu: o.otosu ?? 1, nobi: 1, hiraki: 0, karui: 0, mie: true, shigoto: new Map(), osoi: 0, junbi: null });
      this.z = this.zai(this.t); this.men = o.men || iro(TSUKI[this.t].men); this.men2 = null; this.cv = D.createElement('canvas'); this.cv.setAttribute('aria-hidden', 'true'); this.cv.className = 'k-cv'; hako.append(this.cv);
      try { this.R = tsukuru(this.cv); } catch (e) { this.R = null; } if (!this.R) this.hiraku(); this.junbi = this.R ? this.R.junbi.then(() => true, () => { this.R = null; this.hiraku(); return false; }) : Promise.resolve(false);
      this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!this.sutete) { this.R = null; this.hiraku(); this.egaku(true); } });
      new ResizeObserver(() => { this.hakaru(); this.egaku(true); }).observe(hako); new ResizeObserver(() => { this.hakaru(); this.egaku(true); }).observe(waku);
      new IntersectionObserver(e => { this.mie = e[e.length - 1].isIntersecting; if (this.mie) this.ugoku(); }, { rootMargin: '80px' }).observe(hako); this.hakaru();
    }
    zai(t) { const s = TSUKI[t].s; return [s[0], s[1], 'tomei', s[2], s[3], s[4]].map(k => SHU[k]); }
    // 立体に描けないときの、平らな石
    hiraku() { if (this.hira) return; this.cv.remove(); this.hira = NA.map(() => { const e = D.createElement('i'); e.className = 'hs'; e.innerHTML = '<i><i><i></i></i></i>'; this.hako.append(e); return e; }); this.hako.querySelectorAll('.hs-moto').forEach(e => e.remove()); }
    hakaru() { const a = this.hako.getBoundingClientRect(), b = this.waku.getBoundingClientRect(); this.W = a.width; this.H = a.height; this.k = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; }
    zentai() { const v = this.v; return v.ca + v.fa + v.ka; }
    // いまの値から、石の四角を出す。左も右も、同じ上端と下端を使う
    katachi() {
      const { k, v } = this, s = (this.o.hirogari || 1) * k.h / ZEN, y0 = k.y - s * this.ue, y1 = y0 + s * this.zentai(), g = 2.4 + this.hiraki, w = k.w / 2, R = [];
      // 薄すぎて見えない石は飛ばす。列のいちばん上は必ず y0、いちばん下は必ず y1。すき間は、石が薄いほど狭くする
      [['ca', 'fa', 'ka'], ['cl', 'fl', 'eq']].forEach((L, j) => { let n = 0; const aru = L.filter(a => v[a] * s > 1.6), saki = aru[0], sue = aru[aru.length - 1]; L.forEach((a, i) => { const z = j * 3 + i, t = a === saki ? y0 : y0 + s * n; n += v[a]; const b = a === sue ? y1 : y0 + s * n, m = g / 2 * Math.min(1, (b - t) / (2 * g)), u = a === saki ? 0 : m, d = a === sue ? 0 : m, ari = aru.includes(a); R[z] = { na: a, z: this.z[z], x: k.x + (j ? w + g / 2 : 0) + this.zure[z][0], y: t + u + this.zure[z][1], w: ari ? w - g / 2 : 0, h: ari ? b - t - u - d : 0, sen: b }; }); });
      this.y0 = y0; this.y1 = y1; this.s = s; return R;
    }
    joutai(px, ss) {
      const k = this.k, S = Math.max(k.w, k.h) * .92, r = Math.hypot(...this.hi) || 1e-3, y = (this.y0 + this.y1) / 2;
      return { W: this.W, H: this.H, px, ss, men: this.men, men2: this.men2, sakai: this.men2 ? this.sakai : null, me: [k.x + k.w / 2, k.y + k.h / 2, S * 3.3, S], hi: [this.hi[0] / r, this.hi[1] / r, -.15 + Math.min(r, 1.4) * .29, 1.75 + .55 * Math.min(r, 1)], naga: this.nobi * (this.o.naga ? this.o.naga(this) : S * .50) * (.25 + .75 * Math.min(r, 1.4)), obi: this.obi, aka: this.aka, kosa: Math.min(1, this.otosu * 3), usu: .42, ten: .70, fuchi: this.o.fuchi };
    }
    egaku(saigo) {
      if (!this.W || !this.H) return; const I = this.katachi();
      if (this.R) {
        const q = saigo ? 1 : [1, 1, .75, .55, .4][this.karui], b = Math.min(devicePixelRatio || 1, 1.5) * q, w = Math.max(1, Math.round(this.W * b)), h = Math.max(1, Math.round(this.H * b)); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
        this.R.kaku({ ...this.joutai(w / this.W, saigo ? 4 : this.karui ? 1 : 2), ishi: I });
      } else if (this.hira) I.forEach((i, n) => { const e = this.hira[n]; e.hidden = !(i.h > .8); e.style.cssText = `left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px;--c:${i.z.c}`; });
      if (this.o.kawatta) this.o.kawatta(this, I);
    }
    // 動くものがある間だけ回す。全部止まったら、いちばん細かい1枚を描いて休む
    suru(na, f) { this.shigoto.set(na, f); this.ugoku(); }
    ugoku() {
      if (this.mawatteru) return; if (!this.mie) return; this.mawatteru = true; let mae = 0;
      const koma = t => {
        const dt = mae ? Math.min(.3, (t - mae) / 1000) : .016, ko = Math.max(1, Math.ceil(dt / .02)); if (mae && this.R) { const d = t - mae; this.osoi = this.osoi * .7 + (d > 42 ? 1 : 0) * .3; if (this.osoi > .8 && this.karui < 4) { this.karui++; this.osoi = 0; } } mae = t;
        for (const [n, f] of this.shigoto) for (let i = 0; i < ko; i++) if (!f(t, dt / ko)) { this.shigoto.delete(n); break; }
        if (this.shigoto.size && this.mie) { this.egaku(false); requestAnimationFrame(koma); } else { this.mawatteru = false; this.egaku(true); }
      };
      requestAnimationFrame(koma);
    }
    // 光を、重さをもって動かす
    hikari(x, y) { this.ht = [x, y]; this.suru('hi', (t, dt) => { let n = 0; for (const i of [0, 1]) { const a = 46 * (this.ht[i] - this.hi[i]) - 13 * this.hv[i]; this.hv[i] += a * dt; this.hi[i] += this.hv[i] * dt; n += Math.abs(this.hv[i]) + Math.abs(this.ht[i] - this.hi[i]) * 4; } if (n < .012) { this.hi = [...this.ht]; this.hv = [0, 0]; return false; } return true; }); }
    // 割合を、重さをもって変える
    wariai(w) {
      if (!w) return; this.m = w; if (!ugoki()) { this.v = { ...w }; this.shigoto.delete('w'); this.egaku(true); return; } this.r ||= Object.fromEntries(NA.map(n => [n, [this.v[n], 0]]));
      this.suru('w', (t, dt) => { let s = 0; for (const n of NA) { const c = this.r[n]; c[1] += (90 * (this.m[n] - c[0]) - 17.5 * c[1]) * dt; c[0] += c[1] * dt; s += Math.abs(c[1]) * .1 + Math.abs(this.m[n] - c[0]); } if (s < 6) { this.v = { ...this.m }; this.r = null; return false; } this.v = this.totonou(n => this.r[n][0]); return true; });
    }
    // 途中の値を整数にする。はしたは、列でいちばん大きい石が受け持つ
    totonou(f) { const o = {}; for (const L of [['ca', 'fa', 'ka'], ['cl', 'fl', 'eq']]) { let s = 0, b = L[0]; for (const n of L) { o[n] = Math.max(0, Math.round(f(n))); s += o[n]; if (o[n] > o[b]) b = n; } o[b] += ZEN - s; } return o; }
    // 月を替える：面が右から左へ入れ替わり、石が少し離れて、色が変わって、またそろう
    tsukiKaeru(t) {
      const a = this.z, b = this.zai(t), m = iro(TSUKI[t].men); this.t = t; if (!ugoki()) { this.z = b; this.men = m; this.men2 = null; this.egaku(true); return; }
      if (this.men2) this.men = this.men2; this.men2 = m; let t0 = 0; const na = ['n', 'b', 'u', 'chi', 'suki', 'ko'];
      this.suru('t', now => { t0 ||= now; const x = (now - t0) / 1000, p = kiru(x / .62, 0, 1), e = 1 - (1 - p) ** 3; this.sakai = this.W * (1 - e); this.hiraki = 15 * Math.sin(Math.PI * kiru(x / .95, 0, 1)) ** 1.5; this.z = a.map((A, i) => { const B = b[i], s = kiru((x - .1 - i * .05) / .42, 0, 1), k = s * s * (3 - 2 * s), o = { c: B.c, a: maze(A.a, B.a, k), l: maze(A.l, B.l, k), ak: maze(A.ak, B.ak, k) }; for (const n of na) o[n] = A[n] + (B[n] - A[n]) * k; return o; }); if (p >= 1 && this.men2) { this.men = this.men2; this.men2 = null; } if (x < 1) return true; this.hiraki = 0; this.z = b; return false; });
    }
    // 光が、右上から左下へひとすじ通って、落ちた色が伸びる。はじめの明るさは aka
    tooru(ato) { let t0 = 0; this.suru('to', now => { t0 ||= now; const x = (now - t0) / 1000, p = kiru(x / .78, 0, 1), n = kiru((x - .12) / 1.35, 0, 1), e = 1 - (1 - n) ** 3; this.obi = [1.25 - 2.75 * p, .17, .85 * Math.sin(Math.PI * Math.min(1, p * 1.02))]; this.otosu = this.nobi = e; if (x < 1.5) return true; this.aka = 1; this.obi = [-3, .2, 0]; this.otosu = this.nobi = 1; if (ato) ato(); return false; }); }
    // 石が、外からすべり込んで組み合わさる。kara：石ごとの [向き, 始まり, 長さ]
    hairu(kara, ato) {
      const M = { ue: () => [0, -(this.k.y + this.k.h + 40)], shita: () => [0, this.H - this.k.y + 40], migi: () => [this.W - this.k.x + 40, 0], hidari: () => [-(this.k.x + this.k.w + 40), 0] }; this.aka = .8; this.otosu = this.nobi = 0; this.obi = [9, .2, 0]; let t0 = 0; const sue = Math.max(...kara.map(k => k ? k[1] + k[2] : 0));
      const oku = x => { this.zure = kara.map(k => { if (!k) return [0, 0]; const p = kiru((x - k[1]) / k[2], 0, 1), r = (1 - p) ** 3.2, m = M[k[0]](); return [m[0] * r, m[1] * r]; }); };
      this.hiraki = 7; oku(0); this.suru('ha', now => { t0 ||= now; const x = (now - t0) / 1000, p = kiru((x - sue + .16) / .16, 0, 1); oku(x); this.hiraki = 7 * (1 - p * p); if (x < sue) return true; this.hiraki = 0; this.zure = ZERO.map(() => [0, 0]); if (ato) ato(); return false; });
    }
  }

  // ── いちばん下などに置く、石の組1つ ──
  const oku = (el, w, t) => {
    if (typeof el === 'string') el = D.querySelector(el); if (!el || el.__ishi) return el && el.__ishi; const s = shimatta(); w = w ? wari(w) || s.w : s.w; t = TSUKI[t] ? +t : s.t;
    const waku = D.createElement('div'); waku.className = 'k-waku'; el.classList.add('k-oku'); el.append(waku); let b = el, c = ''; while (b) { c = getComputedStyle(b).backgroundColor; if (c && !/rgba\(.*, 0\)|transparent/.test(c)) break; b = b.parentElement; }
    const m = (c.match(/[\d.]+/g) || [230, 138, 76]).slice(0, 3).map(x => lin(x / 255)); let K = null;
    const hajime = () => { if (K) return; K = el.__ishi = new Kumi(el, waku, { tsuki: t, wari: w, men: m, fuchi: 26 }); K.tsukiKaeru = n => { K.t = n; K.z = K.zai(n); K.egaku(true); }; if (ugoki()) { K.aka = .8; K.otosu = K.nobi = 0; let mita = false; new IntersectionObserver((e, o) => { if (mita || !e[e.length - 1].isIntersecting) return; mita = true; o.disconnect(); K.junbi.then(() => K.tooru()); }, { threshold: .6 }).observe(waku); } K.junbi.then(() => K.egaku(true)); };
    const io = new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) { io.disconnect(); hajime(); } }, { rootMargin: '600px' }); io.observe(el);
    D.addEventListener('ishi:kawatta', () => { const n = shimatta(); w = n.w; t = n.t; if (K) { K.v = { ...w }; K.r = null; K.z = K.zai(t); K.t = t; K.egaku(true); } });
    el.addEventListener('pointermove', e => { if (!K || !ugoki()) return; const r = waku.getBoundingClientRect(); K.hikari(kiru((e.clientX - r.left - r.width / 2) / (r.width * .7), -1.5, 1.5), kiru((e.clientY - r.top - r.height / 2) / (r.height * .7), -1.5, 1.5)); });
    el.addEventListener('pointerleave', () => K && K.hikari(...HI)); return el;
  };
  window.KSishi = { SHU, TSUKI, HI, KON, SHIRO, ZEN, REI, iro, kakudo, dan, wari, shimatta, tsukuru, Kumi, oku, kiru, ugoki };
})();
