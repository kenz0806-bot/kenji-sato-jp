/* 海の絵（WebGL2）。u = Umi(canvas) で作り、u.okisa(幅,高さ,倍率) → u.susumu(秒,状態) → u.egaku(状態) の順に呼ぶ。作れないときは null */
(() => {
  'use strict';
  const ATAMA = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  const MEN = ATAMA + 'out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}';
  const NN = 44, TEN = 256, JJ = 60;
  // 文のある所（uW）では、白いものを暗く沈めて、いつでも読めるようにする
  const OI = 'uniform vec4 uW[5];float oi(vec2 p){float a=0.;for(int i=0;i<5;i++){vec2 d=max(uW[i].xy-p,p-uW[i].zw);a=max(a,smoothstep(16.,-2.,max(d.x,d.y)));}return a;}\n';

  // 波の1枚：向きのちがう波を足して、傾き（xy）と高さ（z）にする。端がつながる
  const NAMI = ATAMA + `uniform vec4 w[${NN}];in vec2 v;out vec4 o;void main(){vec2 s=vec2(0);float h=0.;for(int i=0;i<${NN};i++){vec4 a=w[i];float n=length(a.xy),t=6.2831853*dot(a.xy,v)+a.w;s+=a.xy/n*a.z*cos(t);h+=a.z/n*sin(t);}o=vec4(s,h,dot(s,s));}`;

  // 泡の模様（はじめに1回だけ）：R 大きい網、G 細かい網、B ゆるいむら、A 粒
  const MOYOU = ATAMA + `in vec2 v;out vec4 o;
uvec2 H(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 h2(vec2 p,float n,float s){return vec2(H(uvec2(ivec2(mod(p,n))+ivec2(s))))/4294967295.;}
vec2 sel(vec2 x,float n,float s){x*=n;vec2 i=floor(x),f=x-i;float a=9.,b=9.;for(int y=-1;y<2;y++)for(int X=-1;X<2;X++){vec2 c=vec2(X,y),d=c+.12+.76*h2(i+c,n,s)-f;float l=length(d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return vec2(a,b-a);}
float vn(vec2 x,float n,float s){x*=n;vec2 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i,n,s).x,h2(i+vec2(1,0),n,s).x,f.x),mix(h2(i+vec2(0,1),n,s).x,h2(i+vec2(1,1),n,s).x,f.x),f.y);}
float fb(vec2 x,float n,float s){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*vn(x,n,s+float(i)*17.);n*=2.;w*=.5;}return a/.97;}
void main(){vec2 q=v+.035*(vec2(fb(v,5.,3.),fb(v,5.,91.))-.5);
vec2 a=sel(q,7.,11.),b=sel(q+.02*(vec2(fb(v,11.,7.),fb(v,11.,57.))-.5),19.,31.),c=sel(v,46.,71.);
float A=smoothstep(.0,.42,a.y)*(.55+.45*smoothstep(.75,.2,a.x)),B=smoothstep(.0,.4,b.y)*(.5+.5*smoothstep(.75,.2,b.x));
o=vec4(A,B,fb(v,4.,131.),mix(vn(v,128.,5.),smoothstep(0.,.5,c.y),.5));}`;

  // 船の跡の波：航路の1点ごとに、そこで生まれた波がいまどこまで来たかを置いて、足し合わせる
  const ATO_V = ATAMA + `uniform sampler2D uT;uniform float uI,uG;uniform vec2 uR;uniform int uY;uniform vec4 uC,uZ;out vec2 vp;flat out int ii;out vec4 vk;
void main(){int i=gl_InstanceID+(gl_VertexID&1),j=gl_VertexID>>1;float u=float(j)/float(${JJ})*2.-1.,a=abs(u),t=sign(u)*(a<.5?a*1.2308:.6154+(a-.5)*(a-.5)*1.0+(a-.5)*.82);
vec4 P=texelFetch(uT,ivec2(i,uY),0),Q=texelFetch(uT,ivec2(i,uY+1),0);float V=Q.x,A=max(uI-Q.y,0.),c=cos(t),s=sin(t);vec2 d=vec2(P.z*c-P.w*s,P.w*c+P.z*s);
vec2 X=P.xy+d*(V*c*.5*A);float k=uG/(V*V*c*c);
float m=k*uZ.x*Q.z;m=m/(1.+m*2.2);float sen=6.2831853/k;
m*=exp(-A*uZ.y)*smoothstep(uZ.z,uZ.z*2.4,sen)*(1.-smoothstep(.93,1.,a))*(.36+1.15*exp(-(abs(t)-.6154)*(abs(t)-.6154)/.04)+.55*smoothstep(.62,1.,abs(t)))/sqrt(1.+A*uZ.w);
vk=vec4(d*m,uG*A/(2.*V*c),m/k);vp=X;vec2 q=(X-uC.xy)/uC.z/uR;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`;
  const ATO_F = ATAMA + `in vec2 vp;in vec4 vk;out vec4 o;void main(){o=vec4(vk.xy*sin(vk.z),vk.w*cos(vk.z),0);}`;

  // 泡の場：R 泡、G 水にまざった細かい気泡、BA 水の動いた向きと長さ
  const AWA = ATAMA + `in vec2 v;out vec4 o;uniform sampler2D uF,uM,uK;uniform vec2 uR;uniform float dt,uT,uKi,uKu,uSk;uniform vec4 uP[2],uQ[2],uZ[2];
vec2 naga(vec2 p,vec4 P,vec4 Z,float V){vec2 d=p-P.xy,l=vec2(dot(d,P.zw),dot(d,vec2(-P.w,P.z)));float a=Z.y*.55;vec2 m=l-vec2(Z.x*.44,0),n=l+vec2(Z.x*.44,0);vec2 u=V*Z.y*.17*(m/(dot(m,m)+a*a)-n/(dot(n,n)+a*a));return u.x*P.zw+u.y*vec2(-P.w,P.z);}
void main(){vec2 p=vec2(v.x,1.-v.y)*uR;vec4 f0=texture(uF,v);
vec2 m=p/460.+vec2(.011,-.008)*uT,m2=p/170.-vec2(.02,.013)*uT;float e=.012,n=texture(uM,m).b;
vec2 uz=vec2(texture(uM,m+vec2(0,e)).b-n,n-texture(uM,m+vec2(e,0)).b)/e;float n2=texture(uM,m2).b;uz=uz*.6+vec2(texture(uM,m2+vec2(0,e)).b-n2,n2-texture(uM,m2+vec2(e,0)).b)/e*.4;
vec2 u=vec2(-1.2,2.6)+uz*(.7+9.*f0.g*f0.g);
vec2 us=vec2(0);for(int i=0;i<2;i++)us+=naga(p,uP[i],uZ[i],uZ[i].z);u+=us;
vec2 uv=v-vec2(u.x,-u.y)*dt/uR,t=1./vec2(textureSize(uF,0));vec4 f=texture(uF,uv);
vec4 w=(texture(uF,uv+vec2(t.x,0))+texture(uF,uv-vec2(t.x,0))+texture(uF,uv+vec2(0,t.y))+texture(uF,uv-vec2(0,t.y)))*.25;
f.rg=mix(f.rg,w.rg,clamp(dt*vec2(9.,14.),0.,.6));
f.ba=(f.ba-us*dt)*exp(-dt*uKu);
f.r*=exp(-dt*uKi*(.45+1.3*n2));f.r=max(0.,f.r-dt*uKi*.05);f.g*=exp(-dt*uKi*.42);
for(int i=0;i<2;i++){vec4 P=uP[i],Q=uQ[i],Z=uZ[i];vec2 ax=P.zw,b=P.xy-ax*Z.x*.46,ab=b-Q.xy;float h=clamp(dot(p-Q.xy,ab)/max(dot(ab,ab),1e-3),0.,1.),d=length(p-Q.xy-ab*h),c=Q.z,W=Z.y*(.34+.2*c)*(.80+.42*texture(uM,b/190.+uT*.05).b);float yo=dot(p-b,vec2(-ax.y,ax.x))/Z.y,su=texture(uM,vec2(yo*.42+.13+float(i)*.37,uT*.041)).b,su2=texture(uM,vec2(yo*.9+.61,uT*.11)).b;c*=clamp(.52+1.5*(su-.36)+.7*(su2-.45)+.22*smoothstep(.22,.5,abs(yo)),.18,1.15);
f.r=max(f.r,c*(1.25*(1.-smoothstep(W*.62,W*1.25,d))));f.g=max(f.g,min(Q.z,1.)*(1.-smoothstep(W*.8,W*1.7,d)));
vec2 q=p-P.xy,l=vec2(dot(q,ax),dot(q,vec2(-ax.y,ax.x)));float x=l.x/Z.x+.5,y=abs(l.y)-Z.y*.5*sqrt(clamp((1.-x)*3.4,0.,1.));
f.r=max(f.r,Q.z*.92*(1.-smoothstep(0.,Z.y*.17,y))*smoothstep(-.02,.06,x)*(1.-smoothstep(.985,1.03,x))*(.42+.58*smoothstep(.45,1.,x)));}
float k=length(texture(uK,v).xy);f.r=max(f.r,smoothstep(.40,.80,k)*.82*uSk);
o=f;}`;

  // 海：深さの色・うねり・空の映り・きらめき・泡・題
  const UMI = ATAMA + OI + `in vec2 v;out vec4 o;uniform sampler2D uA,uB,uK,uF,uM,uD,uTa;uniform vec2 uR;uniform float uT,uTz,uE,uSc,uGl,uKk,uSz;uniform vec4 uC,uJ,uS[4];
const vec3 HI=vec3(.5736,-.5160,.6361);
void main(){vec2 s0=vec2(v.x,1.-v.y),p=uC.xy+s0*uR*uC.z;vec4 f=texture(uF,v),k=texture(uK,v);
vec4 a=texture(uA,p/1500.);vec2 q=p+a.xy*60.;a=texture(uA,q/1500.);
mat2 r1=mat2(.891,.454,-.454,.891),r2=mat2(.777,-.629,.629,.777);
vec4 aw=texture(uA,p/1500.,3.4),b=texture(uB,r1*q/300.),c=texture(uB,r2*q/523.+.31);
float mu=texture(uM,p/3100.+uT*.0011).b,mu2=texture(uM,p/1270.-uT*.0017).b,kaze=.42+1.35*smoothstep(.3,.72,mu2*.6+mu*.4);
float nagi=1.-.75*clamp(f.g*1.3,0.,1.);
vec2 fine=(b.xy*(1.+2.6*a.z)*.80+c.xy*.78)*kaze*nagi,s=a.xy*(.9+.1*nagi)+fine+k.xy*1.25;
vec3 n=normalize(vec3(-s,1)),V=normalize(vec3((.5-s0)*uR/uR.y*.86,1)),r=reflect(-V,n);
vec2 h2=normalize(HI.xy);float d=dot(-s,h2),da=dot(-a.xy-k.xy,h2),iti=dot(s0-.5,vec2(.62,-.78));
// 深さの色
float ao=clamp(.33+.70*iti+(mu-.5)*1.0+(mu2-.5)*.5,0.,1.);
vec3 fuka=mix(vec3(.0024,.0270,.0560),vec3(.0042,.0680,.1040),ao);
float asa=0.;for(int i=0;i<4;i++){if(uS[i].w<=0.)continue;vec2 pz=p+s*11.,e=(pz-uS[i].xy)/uS[i].z,o=vec2(float(i)*.37,float(i)*.71);float l=length(mat2(.92,.39,-.39,.92)*e*vec2(.70,1.24))+(texture(uM,r1*pz/1150.+o).b-.5)*2.3+(texture(uM,r2*pz/520.+o).b-.5)*1.5+(texture(uM,r1*pz/210.+o).b-.5)*.8;float z=smoothstep(1.25,-.35,l);asa=max(asa,uS[i].w*z*(.8+.7*(texture(uM,r2*pz/300.+o).b-.5)));}
fuka=mix(fuka,mix(vec3(.0050,.086,.120),vec3(.012,.150,.170),clamp(asa,0.,1.)),clamp(asa*1.35,0.,.80));
fuka=mix(fuka,vec3(.016,.205,.235),clamp(f.g*.60,0.,.68)*(.82+.5*(mu2-.5)));
vec3 col=fuka*(1.+1.05*clamp(d*2.2,-.36,1.8))*(1.+clamp(aw.z*17.+dot(-aw.xy,h2)*3.4,-.42,.75));
// 空の映り
float F=.02+.98*pow(1.-max(dot(n,V),0.),5.),z=clamp(dot(r.xy,h2)*.92+.30,0.,1.);
col+=mix(vec3(.012,.105,.215),vec3(.26,.74,1.02),z*z)*F*1.30;
// きらめき
vec3 H=normalize(V+HI);vec2 hs=-H.xy/H.z,e=s*1.25+(vec2(b.w,c.w)-.02)*1.4*normalize(hs+1e-5)-hs;float g=exp(-dot(e,e)*30.);
vec4 tb=texture(uM,p/61.+vec2(uT*.021,-uT*.017)),tc=texture(uM,p/47.-vec2(uT*.019,uT*.023));
float ts=smoothstep(.60,.90,tb.a*.5+tc.a*.5+.05);
col+=(vec3(.35,.90,1.1)*g*.016+vec3(1.,.97,.90)*g*3.4*ts*ts)*uGl*nagi;
// 題
float ji=0.,haji=0.,fuchi=0.,D=-99.;vec2 yu=vec2(0);
if(uE>0.&&p.x>uJ.x&&p.y>uJ.y&&p.x<uJ.x+uJ.z&&p.y<uJ.y+uJ.w){
vec2 pj=p/uSz,n1=vec2(texture(uM,pj/330.+vec2(uT*.010,.0)).b,texture(uM,pj/330.+vec2(.5,.5-uT*.009)).b)-.5,n2=vec2(texture(uM,pj/96.+vec2(.0,uT*.021)).b,texture(uM,pj/96.+vec2(.37+uT*.019,.2)).b)-.5;
yu=a.xy*9.+k.xy*8.;vec2 y=f.ba*(.10+.75*uKk)+(yu+n1*5.+n2*3.6)*uSz,j=(p+y-uJ.xy)/uJ.zw;
float ta=uTz-texture(uTa,j).r;D=texture(uD,j).r;vec4 w=texture(uM,(p+y)/uSz/150.),w2=texture(uM,(p+y)/uSz/74.);
float ara=52.*uSz*exp(-max(ta,0.)*5.4),E=D+((w.r*.55+w2.r*.45)-.52)*ara+(w2.b-.5)*2.4*uSz-smoothstep(.40,.66,f.r*.8+f.g*.12+(w.r-.5)*.24)*uKk*70.;
float de=smoothstep(0.,.10,ta);ji=smoothstep(-.75,.85,E)*de*uE;
D/=uSz;haji=smoothstep(-26.,-3.,D)*de*uE;
fuchi=(exp(-max(-D,0.)/7.5)*.58*smoothstep(.36,.60,texture(uM,pj/240.+uT*.011).b)+exp(-ta*1.05)*exp(-max(-D,0.)/40.)*.80)*de*uE;
col=mix(col,vec3(.008,.142,.172)*(1.+1.3*clamp(d*2.,-.5,1.5)),pow(smoothstep(-40.,0.,D),2.2)*mix(.36,.50,exp(-max(ta-1.5,0.)*.4))*de*uE);}
// 泡：濃い所は白い幕、うすれると網になって、青緑へとける
vec3 umi=col;vec2 qa=(p+f.ba+a.xy*10.)/uSz;float R0=f.r*(1.-.78*haji);R0=max(R0,fuchi);
vec4 t0=texture(uM,qa/138.),t1=texture(uM,qa/59.+.37),t5=texture(uM,qa/290.+.11);
vec4 t2=texture(uM,qa/88.+.63);float fw=clamp(fuchi*2.6,0.,1.),m=mix(t2.r*.26+t1.r*.26+t2.g*.24+t1.a*.24,t0.r*.44+t1.r*.24+t0.g*.18+t1.a*.14,fw);m=m*1.03+(t5.b-.5)*mix(.66,.50,fw);
float A=smoothstep(m-.06,m+.26,R0)*smoothstep(.03,.12,R0),u=smoothstep(.16,.95,R0);
col=mix(col,vec3(.115,.42,.46),smoothstep(.10,1.05,R0)*.60);
vec4 tn=texture(uM,qa/46.),tm=texture(uM,(qa+h2*1.8)/46.);
vec3 siro=mix(vec3(.46,.72,.75),vec3(.90,.945,.955),u)*(1.+.16*(tn.g-tm.g)+.20*(t5.b-.5)+.10*(tn.a-.5)+.55*clamp(da,-.22,.22));
col=mix(col,siro,A*mix(.55,.97,u)*uSc);
col=mix(col,vec3(.915,.955,.962)*(1.+.045*(tn.g-tm.g)+.05*(tn.a-.5)+.09*(t5.b-.5)+.42*clamp(da,-.2,.2)),ji);
col=col/(1.+max(max(col.r,col.g),col.b)*.045);float ku=oi(p)*(1.-ji);vec3 LU=vec3(.2126,.7152,.0722);float hk=min(1.,.072*exp((1.-ku)*5.)/max(dot(col,LU),1e-4));col=mix(umi*min(1.,.05/max(dot(umi,LU),1e-4)),col*mix(vec3(.22,1.02,1.34),vec3(1.),hk),hk);
col=mix(col*12.92,1.055*pow(max(col,vec3(0)),vec3(1./2.4))-.055,step(.0031308,col));
o=vec4(col+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1);}`;

  // 船：高さの絵から、日の当たり方と、海に落ちる影を出す
  const FU_V = ATAMA + `uniform vec4 uP,uC;uniform vec3 uZ;uniform vec2 uR;out vec2 q,wp;void main(){vec2 c=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1)*uZ.z;q=c;wp=uP.xy+c;vec2 p=(uP.xy+c-uC.xy)/uC.z/uR;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}`;
  const FU_F = ATAMA + OI + `in vec2 q,wp;out vec4 o;uniform sampler2D uI;uniform vec4 uP;uniform vec3 uZ;uniform float uTk,uAl;const vec3 HI=vec3(.5736,-.5160,.6361);
vec4 I(vec2 l){vec2 u=l/uZ.xy+.5;return any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))?vec4(0):texture(uI,u);}
void main(){vec2 l=vec2(dot(q,uP.zw),dot(q,vec2(-uP.w,uP.z)));vec2 h=normalize(HI.xy);vec2 hl=vec2(dot(h,uP.zw),dot(h,vec2(-uP.w,uP.z)));float ta=HI.z/length(HI.xy);
vec4 c=I(l);float z0=c.g*uTk*c.b,K=0.,st=uTk*.135;for(int i=1;i<13;i++){float s=float(i)*st;vec4 m=I(l+hl*s);float dz=m.g*m.b*uTk-z0-s*ta;K=max(K,smoothstep(0.,.9+s*.05,dz));}
vec2 e=vec2(uZ.x/200.*1.1,0);vec2 gr=vec2(I(l+e.xy).g-I(l-e.xy).g,I(l+e.yx).g-I(l-e.yx).g)*uTk/(2.*e.x);vec3 n=normalize(vec3(-gr*.55,1));float dl=max(dot(n,vec3(hl*length(HI.xy),HI.z)),0.);
float al=c.r*c.r;vec3 col=al*(vec3(1.06,1.01,.94)*dl*(1.-K)*1.12+vec3(.25,.33,.39));
col=mix(col*12.92,1.055*pow(max(col,vec3(0)),vec3(1./2.4))-.055,step(.0031308,col));float A=smoothstep(.35,.65,c.b);
o=vec4(min(col,1.)*A,A+(1.-A)*K*.50)*uAl*(1.-.90*oi(wp));}`;

  const ran = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // 波の表：1枚の中の山の数 lo〜hi を、対数で等しく分ける
  const hyou = (sd, lo, hi, muki, hiro, tsuyosa) => { const r = ran(sd), o = []; for (let i = 0; i < NN; i++) { const m = lo * Math.pow(hi / lo, (i + r()) / NN), a = muki + (r() + r() + r() - 1.5) * hiro(m), x = Math.round(m * Math.cos(a)) || 1, y = Math.round(m * Math.sin(a)), k = Math.hypot(x, y); o.push([x, y, tsuyosa(k) * (.55 + .9 * r()), r() * 6.283, k]); } return o; };

  // 船の絵：R 明るさ、G 高さ、B 形。船首が右
  const FUNE = [
    { L: 200, tk: 44, w: 1024, h: 192, bu: k => {
      const gai = n => { const p = new Path2D(), b = 15 - n; p.moveTo(-100 + n, -b * .74); p.quadraticCurveTo(-99 + n, -b * .93, -88, -b); p.lineTo(38, -b); p.bezierCurveTo(66, -b, 86, -b * .52, 100 - n * 2, 0); p.bezierCurveTo(86, b * .52, 66, b, 38, b); p.lineTo(-88, b); p.quadraticCurveTo(-99 + n, b * .93, -100 + n, b * .74); p.closePath(); return p; };
      k.p(gai(0), 1, 13.6); k.p(gai(1.1), .80, 12); k.kiri(gai(1.1), () => { k.h(70, 100, 15, .88, 14.6); k.h(68.6, 70, 12.5, 1, 18.5); });
      let x = 65.5; for (let i = 0; i < 12; i++) { if (i === 9) x = -60.4; k.h(x - 10, x, 11.8, .90, 16.2); for (let y = 0; y < 9; y++) { const c = -11.6 + y * 2.578; k.h2(x - 9.8, x - .2, c + 1.289, 1.16, .955 + .045 * ((i * 7 + y * 5) % 4) / 3, 16.2 + ((i * 5 + y * 3) % 3) * .5); } x -= 10 + (i % 3 === 2 ? 3.4 : 1.6); }
      k.h(-55, -43, 13.8, .97, 20); k.h(-52.4, -44.2, 15.6, 1, 22.6); k.h(-51, -46, 8, .93, 23.4);
      
      k.m(78, 0, 2.1, .7, 17); k.m(84, 3, 1.1, .62, 17); k.m(84, -3, 1.1, .62, 17); k.h(90, 90.8, .5, 1, 24); k.m(-96, 6, 1.2, .62, 14.4); k.m(-96, -6, 1.2, .62, 14.4); } },
    { L: 30, tk: 9, w: 256, h: 96, bu: k => {
      const gai = n => { const p = new Path2D(), b = 4.3 - n; p.moveTo(-15 + n, -b * .86); p.quadraticCurveTo(-14.8 + n, -b, -13, -b); p.lineTo(2, -b); p.bezierCurveTo(9, -b, 13.4, -b * .55, 15 - n, 0); p.bezierCurveTo(13.4, b * .55, 9, b, 2, b); p.lineTo(-13, b); p.quadraticCurveTo(-14.8 + n, b, -15 + n, b * .86); p.closePath(); return p; };
      k.p(gai(0), .55, 2.4); k.p(gai(.62), .97, 2.2); k.h(-1.4, 8.2, 3.1, .34, 5.4); k.h(-.9, 7.3, 2.75, 1, 6.6); k.h(1.4, 5, 1.5, .96, 7.4); k.h(2.6, 3.2, 2, .9, 8.8); k.h(-11.5, -3.2, 2.5, .9, 3.3); k.h(-10.6, -4.2, 1.8, .97, 3.6); } }
  ];
  const kakuFune = F => { const kan = [0, 1, 2].map(ch => { const c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const x = c.getContext('2d', { willReadFrequently: true }), s = F.w / (F.L * 1.02); x.setTransform(s, 0, 0, s, F.w / 2, F.h / 2);
      const iro = (a, t) => { const u = Math.round(255 * (ch === 0 ? a : ch === 1 ? t / F.tk : 1)); x.fillStyle = `rgb(${u},${u},${u})`; };
      const k = { p: (p, a, t) => { iro(a, t); x.fill(p); }, h: (x0, x1, y, a, t) => { iro(a, t); x.fillRect(x0, -y, x1 - x0, y * 2); }, h2: (x0, x1, y, b, a, t) => { iro(a, t); x.fillRect(x0, y - b, x1 - x0, b * 2); }, m: (X, y, r, a, t) => { iro(a, t); x.beginPath(); x.arc(X, y, r, 0, 7); x.fill(); }, kiri: (p, f) => { x.save(); x.clip(p); f(); x.restore(); } };
      F.bu(k); return x.getImageData(0, 0, F.w, F.h).data; });
    const o = new Uint8Array(F.w * F.h * 4); for (let i = 0; i < o.length; i += 4) { o[i] = kan[0][i]; o[i + 1] = kan[1][i]; o[i + 2] = kan[2][i + 3]; o[i + 3] = 255; } return o; };

  // 字の形から、ふちまでの距離（内が正。画素）
  const kyori = (A, w, h) => { const I = 1e12, n = w * h, so = new Float64Array(n), ut = new Float64Array(n), m = Math.max(w, h), f = new Float64Array(m), z = new Float64Array(m + 1), v = new Uint16Array(m);
    for (let i = 0; i < n; i++) { const a = A[i * 4 + 3] / 255; so[i] = a >= 1 ? 0 : a <= 0 ? I : Math.max(0, .5 - a) ** 2; ut[i] = a >= 1 ? I : a <= 0 ? 0 : Math.max(0, a - .5) ** 2; }
    const ichi = (g, o, st, c) => { v[0] = 0; z[0] = -I; z[1] = I; f[0] = g[o]; for (let q = 1, k = 0, s; q < c; q++) { f[q] = g[o + q * st]; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = I; } for (let q = 0, k = 0; q < c; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[o + q * st] = f[r] + d * d; } };
    for (const g of [so, ut]) { for (let x = 0; x < w; x++) ichi(g, x, w, h); for (let y = 0; y < h; y++) ichi(g, y * w, 1, w); }
    const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = Math.sqrt(ut[i]) - Math.sqrt(so[i]); return o; };

  window.Umi = cv => {
    const g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) });
    if (!g || !(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'))) return null;
    const puro = (a, b) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, a], [g.FRAGMENT_SHADER, b]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); p['s' + t] = x; } g.linkProgram(p); return p; };
    const P = { nami: puro(MEN, NAMI), moyou: puro(MEN, MOYOU), ato: puro(ATO_V, ATO_F), awa: puro(MEN, AWA), umi: puro(MEN, UMI), fune: puro(FU_V, FU_F) };
    for (const k in P) { const p = P[k]; if (!g.getProgramParameter(p, g.LINK_STATUS)) { if (!g.isContextLost()) console.warn('umi', k, g.getProgramInfoLog(p), g.getShaderInfoLog(p['s' + g.VERTEX_SHADER]), g.getShaderInfoLog(p['s' + g.FRAGMENT_SHADER])); return null; }
      p.u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i), na = a.name.replace('[0]', ''); p.u[na] = g.getUniformLocation(p, a.name); } }
    const vao = g.createVertexArray(); g.bindVertexArray(vao);
    const e = (w, h, naka, f, o = {}) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); const F = { h4: [g.RGBA16F, g.RGBA, g.HALF_FLOAT], f4: [g.RGBA32F, g.RGBA, g.FLOAT], h1: [g.R16F, g.RED, g.FLOAT], b4: [g.RGBA8, g.RGBA, g.UNSIGNED_BYTE] }[f]; g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, F[0], w, h, 0, F[1], F[2], naka); const s = o.kuri ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, s); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, s); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, o.ten ? g.NEAREST : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, o.mip ? g.LINEAR_MIPMAP_LINEAR : o.ten ? g.NEAREST : g.LINEAR); if (o.mip && naka) g.generateMipmap(g.TEXTURE_2D); return { t, w, h, F, b: null }; };
    const waku = x => { x.b = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, x.b); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, x.t, 0); return x; };
    const tsukau = (p, o) => { g.useProgram(p); let n = 0; for (const k in o) { const x = o[k], u = p.u[k]; if (u === undefined || u === null) continue; if (x && x.t) { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, x.t); g.uniform1i(u, n++); } else if (typeof x === 'number') k === 'uY' ? g.uniform1i(u, x) : g.uniform1f(u, x); else (x.length % 4 === 0 ? g.uniform4fv : x.length === 3 ? g.uniform3fv : g.uniform2fv).call(g, u, x); } };
    const he = x => { g.bindFramebuffer(g.FRAMEBUFFER, x ? x.b : null); g.viewport(0, 0, x ? x.w : cv.width, x ? x.h : cv.height); };
    const nuru = () => g.drawArrays(g.TRIANGLES, 0, 3);

    // 変わらないもの
    const M = waku(e(512, 512, null, 'b4', { kuri: 1, mip: 1 })); he(M); tsukau(P.moyou, {}); nuru(); g.bindTexture(g.TEXTURE_2D, M.t); g.generateMipmap(g.TEXTURE_2D);
    const A = waku(e(256, 256, null, 'h4', { kuri: 1, mip: 1 })), B = waku(e(256, 256, null, 'h4', { kuri: 1, mip: 1 }));
    const wA = hyou(7, 2.6, 46, 1.92, m => m < 8 ? .42 : 1.0, k => k < 8 ? .0175 : .0175 * Math.pow(k / 8, -.42)), wB = hyou(23, 9, 74, 1.78, () => 1.5, k => .0235 * Math.pow(k / 30, .06));
    const G1 = 74, wb = new Float32Array(NN * 4);
    const nami = (x, w, L, t) => { w.forEach((a, i) => { wb[i * 4] = a[0]; wb[i * 4 + 1] = a[1]; wb[i * 4 + 2] = a[2]; wb[i * 4 + 3] = (a[3] - Math.sqrt(G1 * 6.2831853 * a[4] / L) * t) % 6.2831853; }); he(x); tsukau(P.nami, { w: wb }); nuru(); g.bindTexture(g.TEXTURE_2D, x.t); g.generateMipmap(g.TEXTURE_2D); };
    const I = FUNE.map(F => e(F.w, F.h, kakuFune(F), 'b4', { mip: 1 }));
    const tenT = e(TEN, 4, null, 'f4', { ten: 1 }), tenB = new Float32Array(TEN * 16);
    const kara = e(1, 1, new Float32Array([0]), 'h1');
    let W = 1, H = 1, F = [], K = null, D = kara, Ta = kara, J = [0, 0, 1, 1], S4 = new Float32Array(16), W5 = new Float32Array(20).fill(-1e6); const S0 = new Float32Array(16), W0 = new Float32Array(20).fill(-1e6), kuro = e(1, 1, new Uint8Array(4), 'b4');
    const ato = [{ n: 0, a: [] }, { n: 0, a: [] }];   // 船ごとの、通ってきた点

    const u = {
      cv, g,
      okisa(w, h, bai) { const x = Math.max(1, Math.round(w * bai)), y = Math.max(1, Math.round(h * bai)); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; } if (w === W && h === H && K) return; W = w; H = h;
        const s = Math.min(.5, 900 / Math.max(w, h)), a = Math.max(8, Math.round(w * s)), b = Math.max(8, Math.round(h * s)); for (const z of [...F, K]) if (z) { g.deleteTexture(z.t); g.deleteFramebuffer(z.b); } F = [0, 1].map(() => waku(e(a, b, null, 'h4'))); K = waku(e(a, b, null, 'h4')); for (const z of [...F, K]) { he(z); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } },
      // 題：kaku(2D の筆) で字を描いてもらい、枠（画面の画素）と、字が出る時刻の表を受け取る
      dai(waku4, kaku, toki) { const [x, y, w, h] = waku4, s = Math.min(1, 1500 / w), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const q = c.getContext('2d', { willReadFrequently: true }); q.setTransform(s, 0, 0, s, -x * s, -y * s); kaku(q); const d = kyori(q.getImageData(0, 0, c.width, c.height).data, c.width, c.height); for (let i = 0; i < d.length; i++) d[i] /= s;
        if (D !== kara) { g.deleteTexture(D.t); g.deleteTexture(Ta.t); } D = e(c.width, c.height, d, 'h1'); const a = Math.min(160, Math.ceil(w / 9)), b = Math.max(6, Math.ceil(h / 9)), t = new Float32Array(a * b); for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) t[i * a + j] = toki(x + (j + .5) / a * w, y + (i + .5) / b * h); Ta = e(a, b, t, 'h1'); J = waku4; },
      bun(a) { W5.fill(-1e6); a.slice(0, 5).forEach((z, i) => W5.set(z, i * 4)); },
      asase(a) { S4.fill(0); a.slice(0, 4).forEach((z, i) => S4.set(z, i * 4)); },
      kesu() { for (const z of F) { he(z); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } ato.forEach(a => { a.a = []; a.ima = null; }); },
      // 通った点を残す。船が 5 画素うごくたびに1つ
      nokosu(i, f, umi) { const a = ato[i].a, z = a[a.length - 1], x = f.x + Math.cos(f.psi) * f.L * .40, y = f.y + Math.sin(f.psi) * f.L * .40; const t = [x, y, Math.cos(f.chi), Math.sin(f.chi), Math.max(f.v / (f.haya || 1), 8), umi, f.v > 6 ? 1 : 0, 0]; if (!z || Math.hypot(x - z[0], y - z[1]) > (i ? 6 : 6.5)) { a.push(t); if (a.length > (i ? 120 : TEN - 2)) a.shift(); } ato[i].ima = t; },
      susumu(dt, s) { this.atoKaku(s); const f = s.fune, uP = [], uQ = [], uZ = []; for (let i = 0; i < 2; i++) { const a = f[i], c = Math.cos(a.psi), n = Math.sin(a.psi); if (a.x < -9000) { uP.push(-9999, 0, 1, 0); uQ.push(-9999, 0, 0, 0); uZ.push(a.L, a.B, 0, 0); a.bx = undefined; continue; } uP.push(a.x, a.y, c, n); const bx = a.x - c * a.L * .46, by = a.y - n * a.L * .46; uQ.push(a.bx ?? bx, a.bx === undefined ? by : a.by, a.awa, 0); a.bx = bx; a.by = by; uZ.push(a.L, a.B, Math.min(a.v, a.L * 1.4), 0); }
        const [m, t] = F; g.disable(g.BLEND); he(t); tsukau(P.awa, { uF: m, uM: M, uK: K, uR: [W, H], dt, uT: s.t, uKi: s.kie ?? .34, uKu: s.modoru ?? 1.05, uSk: s.nami ?? 1, uP: new Float32Array(uP), uQ: new Float32Array(uQ), uZ: new Float32Array(uZ) }); nuru(); F.reverse(); },
      atoKaku(s, C = [0, 0, 1, 0]) { he(K); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
        ato.forEach((o, i) => { const a = o.ima ? [...o.a, o.ima] : o.a; a.forEach((z, j) => { tenB.set(z.slice(0, 4), (i * 2 * TEN + j) * 4); tenB.set(z.slice(4), ((i * 2 + 1) * TEN + j) * 4); }); o.n = a.length; });
        g.bindTexture(g.TEXTURE_2D, tenT.t); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, TEN, 4, g.RGBA, g.FLOAT, tenB);
        ato.forEach((o, i) => { if (o.n < 3) return; tsukau(P.ato, { uT: tenT, uY: i * 2, uI: s.umi, uG: s.g, uR: [W, H], uC: C, uZ: i ? [.62, .20, 5, .5] : [4.2, .085, 5.5, .16] }); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, (JJ + 1) * 2, o.n - 1); }); g.disable(g.BLEND); },
      egaku(s, saki = null, w = W, h = H) { const C = s.C || [0, 0, 1, 0], bt = saki ? W0 : W5; if (s.funeDake) { he(saki); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); } else { nami(A, wA, 1500, s.t); nami(B, wB, 300, s.t); he(saki); g.disable(g.BLEND);
        tsukau(P.umi, { uA: A, uB: B, uK: saki ? kuro : K, uF: saki ? kuro : F[0], uM: M, uD: D, uTa: Ta, uW: bt, uR: [w, h], uT: s.t, uTz: s.dai ?? 0, uE: s.daiE ?? 1, uSc: 1, uKk: s.kake ?? 0, uSz: s.sz ?? 1, uGl: s.hikari ?? 1, uC: C, uJ: J, uS: saki ? S0 : S4 }); nuru(); }
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        for (let i = 1; i >= 0; i--) { const a = s.fune[i], T = FUNE[i], tk = T.tk * a.L / T.L; if (a.al <= 0 || a.x < -9000) continue; tsukau(P.fune, { uI: I[i], uW: bt, uP: [a.x, a.y, Math.cos(a.psi), Math.sin(a.psi)], uC: C, uR: [w, h], uZ: [a.L * 1.02, a.L * 1.02 * T.h / T.w, a.L * .54 + tk * 1.5], uTk: tk, uAl: a.al ?? 1 }); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } g.disable(g.BLEND); },
      // 画面とは別に、海と船だけの1枚を描く（funeDake なら、船だけを透明な紙に）
      shashin(w, h, s) { const t = waku(e(w, h, null, 'b4')); this.egaku({ ...s, daiE: 0 }, t, w, h); const p = new Uint8Array(w * h * 4); g.bindFramebuffer(g.FRAMEBUFFER, t.b); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, p); g.deleteTexture(t.t); g.deleteFramebuffer(t.b); g.bindFramebuffer(g.FRAMEBUFFER, null);
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h); for (let y = 0; y < h; y++) d.data.set(p.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); const z = d.data; for (let i = 3; i < z.length; i += 4) if (!s.funeDake) z[i] = 255; else if (z[i]) for (let j = 1; j < 4; j++) z[i - j] = Math.min(255, z[i - j] * 255 / z[i]); x.putImageData(d, 0, 0); return c; },
      owari() { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    };
    return u;
  };
})();
