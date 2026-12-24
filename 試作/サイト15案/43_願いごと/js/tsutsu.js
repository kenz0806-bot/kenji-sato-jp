/* 透明な六角の筒を描く（WebGL2）。使えない機械では null を返す
     const T = Tsutsu(canvas)
     T.ookisa(w, h, k)   画面の大きさ（CSS の画素）と、描く細かさ
     T.ji(0, e)          うしろの字の絵（いつもの字。色つき）
     T.ji(1, e)          うしろの字の絵（問いの字。濃さだけ使う）
     T.egaku(s)          1こま描く
       s.x s.y s.r       筒のまん中（CSS の画素）と、角までの長さ
       s.M               筒の向き（3×3、列ごと）
       s.shiro           白さの境（筒の長さを単位にした高さ。これより下が白い）
       s.A s.B s.n       棒の両端（筒の中の座標。4つずつ）と本数
       s.kobu            問いの字のかたまり4つ：もとの場所 [x0,y0,x1,y1]×4 と、いまの場所 [x,y,倍率,濃さ]×4
       s.toi             問いの字の色
      s.kasane          画素の中でずらして重ねる回数（1・2・4）。多いほど線がなめらか */
window.Tsutsu = canvas => {
  'use strict';
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  // 筒の形（角までの長さを1とする）：面までの長さ .866、半分の高さ、中の空いている所の半径と上下、棒の太さ、口の半径
  const K = { H: 1.74, RI: .66, Y0: -1.56, Y1: 1.58, RR: .034, RA: .125, CAM: 8.5, DK: 1.05 };
  const f = x => x.toFixed(5);
  const ATAMA = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 uG;uniform float uK,uS,uTk;uniform vec3 uC,uJc,uQc;uniform mat3 uM;uniform vec4 uA[20],uB[20],uQ[4],uT[4];uniform int uN;uniform sampler2D uJi,uTo;
out vec4 o;
const float AP=.8660254,H=${f(K.H)},RI=${f(K.RI)},Y0=${f(K.Y0)},Y1=${f(K.Y1)},RR=${f(K.RR)},RA=${f(K.RA)},CAM=${f(K.CAM)},DK=${f(K.DK)},N=1.49;
const vec3 S[3]=vec3[3](vec3(1.,0.,0.),vec3(.5,0.,.8660254),vec3(-.5,0.,.8660254)),HI=normalize(vec3(-.46,.72,.52)),PI1=vec3(.941,.263,.482),PI2=vec3(1.,.60,.735);
const vec2 ZURE=vec2(.60,-.66);
// 白さ。高さ y の所がどれだけ白いか
float shiro(float y){return 1.-smoothstep(uS-.34,uS+.34,y);}
// 筒が、うしろの面に落とす影。地の色にかける色で返す（1より明るい所は、光が集まる所）
vec3 kage(vec2 s){
  vec2 q=(s-uC.xy)/uC.z;q.y=-q.y;q=q*(CAM+DK)/CAM-ZURE;
  vec2 a=uM[1].xy;float l=length(a);vec2 u=a/max(l,1e-3);float y=dot(q,u),x=dot(q,vec2(u.y,-u.x));
  float hl=H*l+.8*sqrt(max(1.-l*l,0.)),b=.34,iy=smoothstep(-hl-b,-hl+b,y)*(1.-smoothstep(hl-b,hl+b,y)),r=abs(x)/.95;
  float ix=1.-smoothstep(1.-b,1.+b,r);if(ix*iy<=0.)return vec3(1.);
  float k=shiro(q.y+ZURE.y),j=atan(uM[0].z,uM[2].z);
  float su=exp(-pow((x-.18*sin(j*6.)-.10)/.10,2.))*.75+exp(-pow((x+.38+.1*sin(j*6.+1.))/.055,2.))*.55+exp(-pow((x-.56)/.045,2.))*.35;
  float he=exp(-pow((r-.88)/.15,2.)),t=.020+he*.070-su*.052;
  vec3 c=vec3(1.)-iy*mix(ix*t*vec3(1.,.97,.92),ix*vec3(.150,.142,.128),k);
  c-=iy*he*(1.-k*.5)*vec3(.0,.026,.013);
  return c;
}
`;
  const TSUTSU = ATAMA + `
// 外の形：入る所と出る所。面は、角の柱の3組と上下
void soto(vec3 p,vec3 d,out float tn,out float tf,out vec3 nn,out vec3 nf){
  tn=-1e5;tf=1e5;nn=nf=vec3(0.,1.,0.);
  for(int i=0;i<4;i++){vec3 n=i<3?S[i]:vec3(0.,1.,0.);float w=i<3?AP:H,c=dot(n,d),g=c<0.?-1.:1.,e=dot(n,p)*g;c=max(abs(c),1e-6);
    float a=(-w-e)/c,b=(w-e)/c;if(a>tn){tn=a;nn=-g*n;}if(b<tf){tf=b;nf=g*n;}}
}
// 面の上の点から、いちばん近い角の線までの長さと、となりの面
float kado(vec3 p,vec3 n,out vec3 t){
  float m=1e3;t=n;
  for(int i=0;i<3;i++){float c=dot(S[i],n);if(abs(c)<.99){float e=dot(S[i],p),q=(AP-abs(e))/sqrt(1.-c*c);if(q<m){m=q;t=S[i]*(e<0.?-1.:1.);}}}
  if(abs(n.y)<.5&&H-abs(p.y)<m){m=H-abs(p.y);t=vec3(0.,p.y<0.?-1.:1.,0.);}
  return m;
}
// 明るい部屋。横は暗く、左の上に窓、右に細い光
vec3 heya(vec3 d,float tsuya){
  vec3 c=mix(vec3(.800,.815,.850),vec3(.985,.988,.996),smoothstep(-.7,.6,d.y));
  c=mix(c,vec3(.56,.585,.64),smoothstep(.70,1.,abs(d.x))*(.70-.3*d.y));
  float a=atan(d.x,d.z),e=d.y;vec2 w=vec2((a+1.13)/.30,(e-.42)/.30),v=vec2((a-1.32)/.075,(e-.12)/.55),q=abs(w),r=abs(v);
  float k=(1.-smoothstep(.90,1.08,q.x))*(1.-smoothstep(.90,1.08,q.y))*(.18+.82*smoothstep(.035,.085,q.x))*(.18+.82*smoothstep(.035,.085,abs(w.y+.12)));
  k+=(1.-smoothstep(.8,1.2,r.x))*(1.-smoothstep(.9,1.1,r.y))*.7;
  return c+k*tsuya*vec3(1.,1.01,1.03);
}
// 棒1本の色。木の肌に、先の近くへ朱の帯を1本。kire は、平らな切り口を見ているとき
vec3 bouiro(int i,vec3 d,vec4 v,float fu,float kire){
  vec3 u=uB[i].xyz-uA[i].xyz;float l=length(u);u/=l;
  vec3 w=normalize(u*dot(d,u)-d);float r=length(v.xyz),x=min(r/RR,1.);
  vec3 n=uM*(kire>.5?(v.w>.5?u:-u):v.xyz/max(r,1e-5)*x+w*sqrt(1.-x*x)),e=uM*d;
  float g=.5+.5*dot(n,HI),s=(1.-v.w)*l,z=smoothstep(.050,.060,s)*(1.-smoothstep(.098,.108,s));
  vec3 c=mix(vec3(.650,.500,.340),vec3(1.,.925,.790)-.05*fract(float(i)*.618),smoothstep(.0,.68,g));
  c=mix(c,mix(vec3(.55,.12,.05),vec3(.925,.365,.215),smoothstep(.05,.85,g)),z);
  return (c+pow(max(dot(reflect(e,n),HI),0.),22.)*.08)*fu;
}
// 光の道と棒。手前の2本までを重ねる。返すのは、色と、うしろが見える割合
vec4 bou(vec3 p,vec3 d,float tm,float w){
  float ta=1e5,tb=1e5;int ia=-1,ib=-1;vec4 va=vec4(0.),vb=vec4(0.);vec2 ca=vec2(0.),cb=ca;   // ca・cb：切り口のふちと、切り口を見ているか
  for(int i=0;i<uN;i++){
    vec3 u=uB[i].xyz-uA[i].xyz,q=p-uA[i].xyz;float g=dot(d,u),c=dot(u,u),e=dot(d,q),h=dot(u,q),m=max(c-g*g,1e-5),s=(h-g*e)/m,t=g*s-e,l=sqrt(c);
    vec3 v=q+d*t-u*s;float r=dot(v,v);if(r>(RR+w)*(RR+w)||t<0.||t>tm+RR)continue;
    float k=sqrt(max(RR*RR-r,0.)*c/m),z=s-g*k/c,y=clamp(z,0.,1.);vec2 j=vec2(smoothstep(-w,w,(min(s,1.-s)+abs(g)*k/c)*l),step(w*.4,abs(y-z)*l));if(j.x<=0.)continue;
    t+=min(abs(y-z)*c/max(abs(g),1e-4),k*2.)-k;if(t<ta){tb=ta;ib=ia;vb=va;cb=ca;ta=t;ia=i;va=vec4(v,y);ca=j;}else if(t<tb){tb=t;ib=i;vb=vec4(v,y);cb=j;}
  }
  vec4 c=vec4(0.,0.,0.,1.);
  if(ia>=0){float k=(1.-smoothstep(RR-w,RR+w,length(va.xyz)))*ca.x;c=vec4(bouiro(ia,d,va,1.-.13*clamp((ta-.3)/1.3,0.,1.),ca.y)*k,1.-k);}
  if(ib>=0&&c.a>.01){float k=(1.-smoothstep(RR-w,RR+w,length(vb.xyz)))*cb.x;c.rgb+=bouiro(ib,d,vb,.86-.10*clamp((tb-.3)/1.3,0.,1.),cb.y)*k*c.a;c.a*=1.-k;}
  return c;
}
// 角の線。芯は細く、まわりにうっすら。hi は、その線の明るさ
vec3 sen(vec3 c,float m,float w,float k,float hi){
  float a=1.-smoothstep(w*.42,w*1.05,m),b=1.-smoothstep(0.,w*6.5,m);
  c*=mix(vec3(1.),vec3(1.,.82,.885),b*b*.55*k);return mix(c,mix(PI1,PI2,hi),a*k);
}
// 中の空いている所のふち（底・ふた・横）を、うっすら
float wa(vec3 p,vec3 d,float tm,float w){
  float g=0.;for(int i=0;i<2;i++){float t=((i<1?Y0:Y1)-p.y)/(abs(d.y)<1e-5?1e-5:d.y);if(t>0.&&t<tm)g=max(g,1.-smoothstep(w*.4,w*1.6,abs(length(p.xz+d.xz*t)-RI)));}
  float a=dot(d.xz,d.xz),t=-dot(p.xz,d.xz)/max(a,1e-6),y=p.y+d.y*t;if(t>0.&&t<tm&&y>Y0&&y<Y1)g=max(g,(1.-smoothstep(w*.4,w*2.2,abs(length(p.xz+d.xz*t)-RI)))*.55);
  return g;
}
void main(){
  vec2 s=vec2(gl_FragCoord.x,uG.y*uK-gl_FragCoord.y)/uK,q=(s-uC.xy)/uC.z;q.y=-q.y;
  vec3 ro=vec3(0.,0.,CAM),rd=normalize(vec3(q,0.)-ro),p=ro*uM,d=rd*uM,n,nf,t;float tn,tf;
  soto(p,d,tn,tf,n,nf);float g=tf-tn,co=clamp(g/clamp(fwidth(g),1e-5,.10)+.5,0.,1.);
  p+=d*(g>0.?tn:.5*(tn+tf));
  float w=max(.0120,1.05/(uC.z*min(uK,1.))),m=kado(p,n,t),hu=abs(n.y),wm=max(w,min(fwidth(m),.05)*1.15);vec3 nb=normalize(mix(n,t,.22*(1.-smoothstep(0.,w*2.4,m)))),W=uM*p,nw=uM*nb,ng=uM*n;
  float ci=clamp(-dot(d,nb),0.,1.),F=.039+.961*pow(1.-ci,5.),k=shiro(W.y),ro2=length(p.xz);bool ana=n.y>.5&&ro2<RA;
  // 中を抜けていく光：入って曲がり、棒のそばを通り、出る。出られないときは、1回だけはね返る
  float px=1.15/(uC.z*uK)+k*.075,nag,ty,tx,m2,ura=1.;vec3 ny,nx,c=vec3(0.),e=ana?d:refract(d,nb,1./N),t2,h=vec3(1.);float al=1.;
  soto(p,e,ty,tx,ny,nx);nag=tx;
  if(k<.995&&co>0.){vec4 b=bou(p,e,tx,px);c=b.rgb;al=b.a;float r=wa(p,e,tx,w);c+=al*r*.30*vec3(.93,.70,.79);al*=1.-r*.30;}
  p+=e*tx;m2=kado(p,nx,t2);vec3 z=refract(e,-nx,N);
  if(dot(z,z)==0.){
    float r=1.-smoothstep(w*.4,w,m2);c+=al*r*PI2*.4;al*=1.-r*.4;h*=vec3(.965,.968,.975);
    e=reflect(e,-nx);soto(p,e,ty,tx,ny,nx);nag+=tx;
    if(k<.995&&co>0.&&al>.02){vec4 b=bou(p,e,tx,px*1.3);c+=b.rgb*al*.95;al*=b.a;}
    p+=e*tx;m2=kado(p,nx,t2);z=refract(e,-nx,N);if(dot(z,z)==0.)z=reflect(e,-nx);ura=.75;
  }
  if(abs(nx.y)>.5)h*=vec3(1.,.93,.955);
  // うしろの面のどこが見えるか
  vec3 zw=uM*z,pw=uM*p,en=min(heya(zw,1.),vec3(1.));en=mix(en,vec3(.925,.932,.948),.30+.52*smoothstep(1.5,-1.7,W.y+.25*sin(W.y*2.1+p.z*2.)));float zz=min(zw.z,-.03);vec2 qq=(pw.xy+zw.xy*(-DK-pw.z)/zz)*(CAM/(CAM+DK)),u=uC.xy+vec2(qq.x,-qq.y)*uC.z;
  float wn=max(w*.8,min(fwidth(m2),.06)*1.1);vec2 dx=dFdx(u),dy=dFdy(u);float bo=max(log2(max(max(length(dx),length(dy)),1e-3)*uTk),k*5.);bo=clamp(bo,0.,7.);
  vec3 y=uJc*kage(u);vec4 j=textureLod(uJi,u/uG,bo);y=y*(1.-j.a)+j.rgb;
  for(int i=0;i<4;i++){vec2 f=uQ[i].xy+(u-uT[i].xy)/uT[i].z;if(uT[i].w>0.&&all(greaterThan(f,uQ[i].xy))&&all(lessThan(f,uQ[i].zw)))y=mix(y,uQc,textureLod(uTo,f/uG,bo).a*uT[i].w);}
  y=mix(en,y,smoothstep(.06,.40,-zw.z))*h*mix(vec3(1.026,1.025,1.022),vec3(1.012,.925,.955),1.-exp(-nag*.07));
  y=sen(y,m2,wn,.46*ura,.35);c+=al*y;
  if(hu>.5)c*=vec3(1.,.962,.976);
  // 白いとき：つやのある、中の見えない肌。ふちだけ、うっすら透ける
  if(k>.005){float l=.5+.5*dot(ng,HI);vec3 v=mix(vec3(.760,.776,.818),vec3(.996,.997,1.),smoothstep(.12,.90,l));
    v*=1.012-.052*smoothstep(1.7,-1.8,W.y);v=mix(v,vec3(.990,.955,.968),.42*exp(-m*7.));if(ana)v*=.72;c=mix(c,v,smoothstep(.06,.90,k));}
  if(n.y>.5){float r=abs(ro2-RA);c=mix(c,PI1,(1.-smoothstep(w*.35,w,r))*.75);}
  float hk=.12+.80*smoothstep(-.2,.95,dot(normalize(ng+uM*t),HI));
  c=sen(c,m,wm,mix(1.,.66,k)*(hu>.5?1.:.92),hk);
  c=c*(1.-F)+heya(reflect(rd,ng),mix(5.2,3.4,k))*F;
  o=vec4(clamp(c,0.,1.)*co,co);
}`;
  const KAGE = ATAMA + `
void main(){vec2 s=vec2(gl_FragCoord.x,uG.y*uK-gl_FragCoord.y)/uK;vec3 k=kage(s);float a=max(0.,1.-min(k.r,min(k.g,k.b)));o=vec4(clamp(uJc*(k-1.+a),0.,1.),a);}`;
  const kumu = src => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, src]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p['h' + t] = h; }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
  };
  const P = [kumu(KAGE), kumu(TSUTSU)], U = [];
  const migaku = () => { // できたか確かめて、受け口を調べる
    for (const p of P) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const x = gl.getProgramInfoLog(p) + '\n' + gl.getShaderInfoLog(p['h' + gl.FRAGMENT_SHADER]); window.__tsutsuNg = x; return false; } const u = {}; for (const k of ['uG', 'uK', 'uS', 'uTk', 'uC', 'uJc', 'uQc', 'uM', 'uA', 'uB', 'uQ', 'uT', 'uN', 'uJi', 'uTo']) u[k] = gl.getUniformLocation(p, k); U.push(u); }
    return true;
  };
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const TX = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; });
  let W = 1, Hh = 1, k = 1, tk = 1, yoi = null, kieta = false;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); kieta = true; });
  const JI = [0.9294, 0.9333, 0.9451], KARA = new Float32Array(16), ZURASU = { 1: [[0, 0]], 2: [[.25, .20], [-.25, -.20]], 4: [[.125, .375], [-.125, -.375], [.375, -.125], [-.375, .125]] };
  return {
    K, gl,
    get yoi() { if (yoi === null) yoi = migaku(); return yoi && !kieta; },
    ookisa(w, h, kk) { W = w; Hh = h; k = kk; const a = Math.round(w * k), b = Math.round(h * k); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } },
    ji(i, e) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, TX[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); tk = e.width / W; },
    egaku(s) {
      if (!this.yoi) return false;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND);
      const L = Math.hypot(K.H, 1) * 1.06; // 筒を囲む円
      const Z = ZURASU[s.kasane] || ZURASU[1];
      for (let i = 1; i >= 0; i--) { // 筒を重ねて平らにならし、そのあと、影を下に敷く
        const u = U[i], c = i ? [s.x, s.y] : [s.x + .6 * s.r, s.y + .66 * s.r], r = (i ? L : L + .4) * s.r; let x0 = Math.floor((c[0] - r) * k), y0 = Math.floor(canvas.height - (c[1] + r) * k), n = Math.ceil(r * 2 * k);
        // 囲む箱を、向きに合わせて締める
        if (i) { const a = Math.abs(s.M[3]), b = Math.abs(s.M[4]), hx = (a * K.H + 1.06) * s.r * 1.06, hy = (b * K.H + Math.sqrt(Math.max(0, 1 - b * b)) + .08) * s.r * 1.10; x0 = Math.floor((s.x - hx) * k); y0 = Math.floor(canvas.height - (s.y + hy) * k); gl.scissor(x0, y0, Math.ceil(hx * 2 * k), Math.ceil(hy * 2 * k)); }
        else gl.scissor(x0, y0, n, n);
        gl.useProgram(P[i]);
        gl.uniform2f(u.uG, W, Hh); gl.uniform1f(u.uK, k); gl.uniform3f(u.uC, s.x, s.y, s.r); gl.uniformMatrix3fv(u.uM, false, s.M); gl.uniform1f(u.uS, s.shiro); gl.uniform3fv(u.uJc, s.jiiro || JI);
        if (i) { gl.uniform1f(u.uTk, tk); gl.uniform4fv(u.uA, s.A); gl.uniform4fv(u.uB, s.B); gl.uniform1i(u.uN, s.n); gl.uniform1i(u.uJi, 0); gl.uniform1i(u.uTo, 1); gl.uniform4fv(u.uQ, s.kobu ? s.kobu[0] : KARA); gl.uniform4fv(u.uT, s.kobu ? s.kobu[1] : KARA); gl.uniform3fv(u.uQc, s.toi || [.082, .09, .11]); }
        if (i) { gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); Z.forEach(([a, b], j) => { gl.blendColor(0, 0, 0, 1 / (j + 1)); gl.uniform3f(u.uC, s.x + a / k, s.y + b / k, s.r); gl.drawArrays(gl.TRIANGLES, 0, 3); }); }
        else { gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      }
      return true;
    }
  };
};
