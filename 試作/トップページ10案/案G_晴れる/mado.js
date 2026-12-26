// mado.js — 窓ガラス1枚。くもり・ぬぐった跡・しずく・指の字・向こうの空を、自前の WebGL2 で描く（部品は使っていない）
//
//   import { mado } from './mado.js';
//   const m = mado(入れ物, { sora:'sora.webp' });      // 入れ物いっぱいに窓を張る。WebGL2 が無ければ null
//   m.nuguu(x, y, haba); m.hanasu();                   // 手でぬぐう（入れ物の左上からの px）。離すときは hanasu
//   m.iki(x, y, haba);                                 // 息をかけて、くもらせる
//   m.kaku([[ [x, y, 太さ, いつ(0〜1)], … ], … ]);     // 指で字を書く。m.ji を 0→1 にすると書かれていく
//   m.shizuku(x, y, 大きさ, { hashi:1 });              // しずくを1つ置く（hashi:1 で流れ落ちる）
//   m.set({ sui, ame, ue, hare, na, … });              // 場面の変わり方（水切り・雨・雲の上・1点から晴れる）と色
//   m.tick(dt); m.resize(); m.utsuru(別の入れ物); m.dispose();

const NS = 14;                                          // 1回の計算で受けとる「ぬぐい」の線の数
export const TOKEI = { modoru: 90, shitatari: 30, meguri: 365, tsuki: 12 }; // 窓の時計（秒）

/* ================= 計算（シェーダー） ================= */

const KYOTSU = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
float ran(vec2 p){uvec2 q=uvec2(ivec2(floor(p))+ivec2(40503,30011));uint n=q.x*2246822519u^(q.y*3266489917u+668265263u);n=(n^(n>>13))*1274126177u;return float((n^(n>>16))&0xffffffu)/16777215.;}
vec2 ran2(vec2 p){return vec2(ran(p),ran(p+vec2(71.,193.)));}
float mura(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(ran(i),ran(i+vec2(1,0)),f.x),mix(ran(i+vec2(0,1)),ran(i+vec2(1,1)),f.x),f.y);}
float muraf(vec2 p){return mura(p)*.55+mura(p*2.07+7.3)*.28+mura(p*4.3+3.1)*.17;}
vec3 L(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 G(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
`;
const VS = `#version 300 es
in vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;

/* 水の粒の型：くり返せる1枚を、最初に1度だけ焼く */
const FS_TSUBU = KYOTSU + `
in vec2 uv;out vec4 o;const float TS=336.;
// 升目 cs に粒を1つずつ置き、p がどの粒の中かを返す（x,y=粒の中の位置、z=中心からの遠さ、w=粒ごとの乱数）
vec4 oki(vec2 p,float cs,float r0,float r1,float pr,float sd){
 float n=TS/cs;vec2 g=floor(p/cs);vec4 b=vec4(0,0,9,0);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 c=g+vec2(i,j),id=mod(c,n)+sd*131.;if(ran(id+7.)>pr)continue;
  vec2 m=(c+.16+.68*ran2(id))*cs;float q=ran(id+31.),r=mix(r0,r1,q*q),k=ran(id+57.);
  vec2 d=p-m;float an=atan(d.y,d.x);r*=1.+.10*sin(an*2.+k*6.3)+.07*sin(an*3.+k*17.)+.04*sin(an*5.+k*29.);
  float l=length(d)/r;if(l<b.z)b=vec4(d/r,l,k);}
 return b;}
void main(){
 vec2 p=uv*TS;vec4 b=oki(p,16.8,3.0,6.2,.46,1.);
 if(b.z>1.){vec4 c=oki(p,8.4,1.5,3.3,.78,2.);if(c.z<1.&&b.z>1.12)b=c;
  else{c=oki(p,4.2,.8,1.75,.92,3.);if(c.z<1.&&b.z>1.10)b=c;else{c=oki(p,2.1,.45,.95,.95,4.);if(c.z<1.)b=c;}}}
 float l=min(b.z,1.);o=l>=1.?vec4(.5,.5,0.,0.):vec4(b.xy*.5+.5,1.-l*l,.15+.85*b.w);}`;

/* 向こうの景色：空・雲・山並み。uUe を上げると、雲の中を抜けて雲の上へ出る */
const FS_KESHIKI = KYOTSU + `
in vec2 uv;out vec4 o;const float KS=.74;uniform sampler2D uKumo,uUmi;uniform vec4 uMie,uAke;uniform float uToki,uUe,uAsp,uFuka,uKasumi;uniform vec2 uAru;
float ne(float x,float s){float i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(ran(vec2(i,s)),ran(vec2(i+1.,s)),f);}
// 尾根の高さ：大きなうねりに、木の並びのこまかいぎざぎざを重ねる
float one(float x,float s,float f,float ko){x*=f;return ne(x,s)*.52+ne(x*2.13+4.,s+1.)*.27+ne(x*4.7+9.,s+2.)*.13+ne(x*11.3,s+3.)*.055+(ne(x*ko,s+4.)*.6+ne(x*ko*2.3,s+5.)*.4)*.026;}
vec2 kumo(vec2 u){vec2 e=vec2(u.x,clamp(u.y,.003,.997)*.5);return vec2(texture(uKumo,e).r,texture(uKumo,e+vec2(0,.5)).r);}
void main(){
 vec2 q=uMie.xy+vec2(uv.x,1.-uv.y)*uMie.zw;q.y-=uUe*1.15;float x=q.x*1.6,y=q.y;
 // 空：天頂は濃い青、地平に向かって明るくかすむ
 float yi=min(y-uFuka*(1.-smoothstep(.55,.80,y)),uKasumi);vec3 c=mix(L(vec3(.031,.290,.612)),L(vec3(.078,.361,.690)),smoothstep(-.10,.20,yi));
 c=mix(c,L(vec3(.165,.465,.785)),smoothstep(.16,.42,yi));c=mix(c,L(vec3(.400,.655,.885)),smoothstep(.36,.60,yi));
 c=mix(c,L(vec3(.670,.815,.930)),smoothstep(.56,.75,yi));c=mix(c,L(vec3(.840,.900,.945)),smoothstep(.70,.83,yi));
 // 雲：光と厚みを縦に並べた、左右がつながる絵。一方へ流れて、ひとまわりする。形は、ずらした2枚を入れ替えながら、ゆっくり湧く
 if(y<.80&&y>.8*(1.-KS)&&uAru.x>.5){
  vec2 u=vec2(q.x/(.885*KS)+uToki/${TOKEI.meguri}.,(y-.8*(1.-KS))/(.8*KS));vec2 w=(vec2(muraf(q*5.),muraf(q*5.+40.))-.5)*.011;
  float a=fract(uToki*${TOKEI.tsuki}./${TOKEI.meguri}.),b=fract(a+.5),k=abs(a*2.-1.);
  vec2 s=mix(kumo(u+w*(a-.5)),kumo(u+w*(b-.5)),k);
  float ak=0.;if(uAke.z>uAke.x){vec2 v=vec2(uv.x,1.-uv.y),h=max(max(uAke.xy-v,v-uAke.zw),0.);h.x*=uAsp;ak=1.-smoothstep(-.02,.30,length(h));} // 字の後ろは空けておく：雲は、そこへ来ると薄れて消える
  float l=s.x*s.x,ks=ak*1.55-(s.x-.62)*1.1-(muraf(q*13.)-.5)*.55,al=smoothstep(.02,.97,s.y)*(1.-smoothstep(.52,.74,ks));
  vec3 kc=mix(vec3(.225,.345,.545),vec3(1.06,1.05,1.03),smoothstep(.22,.86,l))*mix(.70,1.04,smoothstep(.1,.95,l));
  kc=mix(kc,vec3(.70,.80,.90),smoothstep(.55,.80,y)*.35);c=mix(c,mix(c*.35+vec3(.26,.44,.62),kc,smoothstep(.05,.62,al)),al);}
 c=mix(c,vec3(.78,.86,.92),smoothstep(.70,.86,y)*.30*uKasumi);
 // 山並み：遠いほど空の色に溶ける。見える所まで、手前へ重ねる
 if(y>.66)for(int i=0;i<8;i++){
  float t=float(i)/4.,te=min(t,1.);float h=mix(.812,.912,t*t*.55+t*.45)-one(x+t*3.,20.+float(i)*9.,mix(2.1,1.25,te),mix(60.,95.,te)*(1.-.35*max(t-1.,0.)))*mix(.045,.130,te);if(h>1.35)break;
  float d=y-h;if(d>0.){
   vec3 m=mix(L(vec3(.545,.690,.805)),L(vec3(.050,.125,.180)),pow(te,.72))*mix(1.,.62,max(t-1.,0.));
   float ki=mura(vec2(x*mix(260.,150.,te),y*mix(420.,230.,te))+float(i)*13.)*.6+mura(vec2(x*42.,y*70.+x*30.)+float(i)*5.)*.8;
   m*=mix(1.,.72+.42*ki,.25+.6*te);m=mix(m,L(vec3(.66,.77,.85)),smoothstep(0.,mix(.05,.13,te),d)*mix(.55,.085,te)*mix(1.,.12,max(t-1.,0.)));
   c=mix(c,m,smoothstep(0.,.0016,d));}}
 // 雲の上：深い青と、雲の海
 if(uUe>0.){
  float yy=1.-uv.y,ha=smoothstep(.62,.80,uUe);
  float hz=.655+(1.-smoothstep(.72,1.,uUe))*.30;                                         // 雲の海の高さ
  vec3 s=mix(L(vec3(.016,.180,.420)),L(vec3(.039,.306,.627)),smoothstep(0.,.62,yy/hz));
  s=mix(s,L(vec3(.165,.455,.769)),smoothstep(.62,.91,yy/hz));s=mix(s,L(vec3(.44,.68,.89)),smoothstep(.85,.98,yy/hz));s=mix(s,L(vec3(.74,.86,.94)),smoothstep(.94,1.02,yy/hz));
  float v=(yy-hz+.022)/.552;
  if(v>0.&&uAru.y>.5){vec2 t=vec2(.5+(uv.x-.5)*min(1.,uAsp/1.6),clamp(v,.004,.996)*.5);float l=texture(uUmi,t).r,al=texture(uUmi,t+vec2(0,.5)).r;l*=l;
   vec3 kc=mix(vec3(.17,.30,.52),vec3(1.05,1.04,1.02),smoothstep(.30,.98,l));kc=mix(kc,vec3(.66,.79,.91),exp(-v*9.)*.55);s=mix(s,kc,smoothstep(.05,.9,al));}
  // 抜けるまでに通る、3つの雲の層
  vec2 m0=vec2(uv.x*uAsp*1.25,yy*1.05-uUe*9.);m0+=vec2(muraf(m0*1.7+5.),muraf(m0*1.7+25.))*.55;float mt=muraf(m0)*.62+muraf(m0*2.9+7.)*.27+muraf(m0*7.3)*.11,d=0.;
  for(int i=0;i<3;i++){float m=.18+.19*float(i),w=.098;d=max(d,1.-smoothstep(.40,1.,abs(uUe-m+(mt-.5)*.16)/w));}
  c=mix(c,s,ha);vec3 kiri=mix(vec3(.60,.72,.84),vec3(.97,.985,1.),smoothstep(.28,.68,mt+uUe*.25-yy*.16));c=mix(c,kiri,d*d*(3.-2.*d));}
 o=vec4(G(c),1.);}`;

/* ぼかし：くもりの向こうの、にじんだ光 */
const FS_BOKE = KYOTSU + `
in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform float uLod;
void main(){vec3 c=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float f=float(i),k=exp(-f*f/14.);c+=textureLod(uT,uv+uD*f,uLod).rgb*k;w+=k;}o=vec4(c/w,1.);}`;

/* くもりの面：R=くもり G=縁に寄った水 B=ぬれ。ぬぐった所は、時計どおりに同じ刻みで戻る */
const FS_MEN = KYOTSU + `
in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uR,uE;uniform float uFue,uMizu,uNure;uniform int uN,uNoko,uRetsu;uniform vec4 uA[${NS}],uB[${NS}],uKo;
void main(){
 vec2 p=vec2(uv.x,1.-uv.y)*uR;vec4 s=texture(uS,uv);float fu=uFue;if(uKo.z>0.){ivec2 c=ivec2(floor((p-uKo.xy)/uKo.zw));if(((uNoko>>(c.y*uRetsu+c.x))&1)==1)fu=0.;}
 float f=s.r+fu/255.,g=s.g-uMizu/255.,w=s.b-uNure/255.;
 float gu=texture(uS,uv+vec2(0.,uE.y)).g;g=mix(g,gu,.06*step(.5,uMizu));                 // 縁の水は、重さですこしずつ下がる
 for(int i=0;i<uN;i++){
  vec4 a=uA[i],b=uB[i];
  if(uKo.z>0.&&any(notEqual(floor((a.xy-uKo.xy)/uKo.zw),floor((p-uKo.xy)/uKo.zw))))continue; // 格子窓では、となりの窓へはみ出さない
  vec2 v=a.zw-a.xy,m=p-a.xy;float l2=dot(v,v),t=l2>1e-4?clamp(dot(m,v)/l2,0.,1.):0.;vec2 n=m-v*t;float d=length(n),R=b.x;if(d>R*1.6+16.)continue;
  vec2 dir=l2>1e-4?v/sqrt(l2):vec2(1,0);float yo=dot(vec2(-dir.y,dir.x),m)/R;             // 進む向きに対する横の位置
  if(b.w<.5){                                                                          // 手のひら・指
   float e=R*(1.+.09*(mura(p*.045+b.z)-.5)+.05*(mura(p*.16)-.5));float na=1.-smoothstep(e-2.5,e+.8,d);
   float su=mura(vec2(yo*7.+b.z*9.,.5+b.z*3.))*.6+mura(vec2(yo*23.+b.z*31.,2.5))*.4;        // 手の筋：ところどころ拭き残す
   float f0=f;f=min(f,mix(1.,b.y*smoothstep(.55,.95,su)*.13*smoothstep(20.,50.,R),na));
   float ri=smoothstep(e-1.,e+1.6,d)*(1.-smoothstep(e+2.,e+2.+R*.09+3.,d));
   float ka=.30+.70*smoothstep(-.35,.8,n.y/max(d,.01));                                    // 水は下の縁に多くたまる
   ri*=ka*smoothstep(.30,.72,mura(p*.060+3.)*.65+mura(p*.17+8.)*.35);
   g=max(g*(1.-na*.96),ri*f0*1.15);w=max(w,na*.9);}
  else if(b.w<1.5){R*=.72+.5*mura(vec2(p.y*.045,a.x*.3));float na=1.-smoothstep(R*.70,R*1.02,d);f=min(f,1.-na);g*=1.-na;w=max(w,na*.6);} // しずくの通り道
  else{float na=1.-smoothstep(R*.15,R*(1.+.25*(muraf(p*.03+b.z)-.5)),d);f=max(f,na*b.y);g*=1.-na;w*=1.-na;}}  // 息
 o=vec4(clamp(f,0.,1.),clamp(g,0.,1.),clamp(w,0.,1.),1.);}`;

/* しずく：1粒ずつの面の向きと厚み */
const VS_SHIZUKU = `#version 300 es
in vec2 a;in vec4 b;in vec4 c;uniform vec2 uR;out vec2 q;out vec4 k;
void main(){q=a;k=c;vec2 p=b.xy+a*b.zw;gl_Position=vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);}`;
const FS_SHIZUKU = KYOTSU + `
in vec2 q;in vec4 k;out vec4 o;                                                        // k.x=のび k.y=乱数 k.z=濃さ k.w=いびつさ
void main(){
 vec2 p=q*1.18;float y=p.y,w=mix(1.,.50+.50*smoothstep(-1.05,.42,y),k.x);                  // 走る粒は、上がすぼむ
 float an=atan(p.y,p.x),wa=1.+(1.-k.x*.7)*(.075*sin(an*2.+k.y*6.3)+.05*sin(an*3.+k.y*19.)+.03*sin(an*5.+k.y*41.))*k.w;
 vec2 n=vec2(p.x/w,y)/wa;float l=length(n),e=fwidth(l)*1.1,al=(1.-smoothstep(1.-e,1.+e*.3,l))*k.z;if(al<.004)discard;
 l=min(l,1.);n*=.42+.58*l*l;o=vec4((n*.5+.5)*al,(1.-l*l)*al,al);}`;

/* 重ねて、1枚の窓にする */
const FS_AWASE = KYOTSU + `
in vec2 uv;out vec4 o;
uniform sampler2D uS,uW,uT,uK,uB,uJ;uniform vec2 uR,uVp,uOki;uniform vec4 uIro,uKi,uSui,uAme,uHare;uniform float uJi,uTs,uKoi,uNa,uUsui;
vec2 Q(vec2 p){return (p+uOki)/uVp;}                                                   // ガラスの上の位置 → 景色の中の位置
vec3 kei(vec2 q,float l){return textureLod(uK,vec2(clamp(q.x,.002,.998),1.-clamp(q.y,.002,.998)),l).rgb;}
// 4つ取りでなめらかに拡大する（ぼかした小さな絵の、ひし形の跡を消す）
vec3 name(vec2 q){vec2 u=vec2(q.x,1.-q.y),s=vec2(textureSize(uB,0)),p=u*s-.5,i=floor(p),f=p-i;
 vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/s,h1=(i+1.5+w3/g1)/s;
 return (texture(uB,h0).rgb*g0.x+texture(uB,vec2(h1.x,h0.y)).rgb*g1.x)*g0.y+(texture(uB,vec2(h0.x,h1.y)).rgb*g0.x+texture(uB,h1).rgb*g1.x)*g1.y;}
// 水の粒の中：景色が上下左右さかさに映り、縁は光が抜けて暗い
vec3 mizu(vec2 q,vec2 n,float l,float lod){
 vec3 c=kei(vec2(q.x*.5+.25-n.x*.34,.47-n.y*.44),lod);c*=1.-.74*smoothstep(.45,1.,l)*(.72-.45*n.y);
 vec2 h=n-vec2(-.38,-.46);c+=vec3(.95,.98,1.)*exp(-dot(h,h)*46.)*.80;
 return c+vec3(.80,.90,1.)*smoothstep(.35,.95,n.y)*(1.-smoothstep(.86,1.,l))*.20;}
// 水切りの前にたまる水：太さは場所ごとに違う
float tamari(float d,float x){float h=2.6+4.2*mura(vec2(x*.019,7.))*mura(vec2(x*.007,17.))+2.2*mura(vec2(x*.10,9.));return exp(-pow((d-h*1.1)/h,2.))*(.30+.95*mura(vec2(x*.043,2.)));}
void main(){
 vec2 p=vec2(uv.x,1.-uv.y)*uR,q=Q(p);vec4 s=texture(uS,uv);float g=s.g,we=s.b;
 float mu=muraf(p*.0085+3.),f=pow(s.r,mix(.50,2.3,smoothstep(.18,.80,mu)))*uNa;               // 戻り方は場所ごとに違い、同じ時に戻り切る
 // 水切り：上から下へ、1本の線でぬぐう
 float yl=uSui.x+(p.x/uR.x-.5)*uSui.y+(mura(vec2(p.x*.012,3.))-.5)*5.,ds=p.y-yl;
 if(uSui.z>.5){
  float su=mura(vec2(p.x*.9,1.))*.6+mura(vec2(p.x*.23,5.))*.4;                             // ゴムの筋
  f=max(f*smoothstep(-1.2,1.2,ds),(1.-smoothstep(-1.2,1.2,ds))*smoothstep(.90,.99,su)*.10*exp(ds*.004));
  g=max(g,tamari(ds,p.x));we=max(we,(1.-step(0.,ds))*exp(ds*.010));}
 // 雨：同じ間で並んだ粒が、まっすぐ下りて、通った所から晴れる
 if(uAme.z>0.){float c=uR.x/uAme.y,i=floor(p.x/c),x=(fract(p.x/c)-.5)*c,na=smoothstep(0.,1.,(uAme.x-p.y)/uAme.z),w=mix(uAme.w,c*.56,na*na*(3.-2.*na));
  float cl=(1.-smoothstep(w-1.2,w+1.2,abs(x)+(mura(vec2(p.y*.05,i))-.5)*2.4*(1.-na)))*step(p.y,uAme.x);f*=1.-cl;we=max(we,cl*.7*exp((p.y-uAme.x)*.006));g*=1.-cl;}
 if(uHare.z>0.){float d=length((p-uHare.xy)*vec2(1.,1.12))+(mu-.5)*uHare.w*1.6;f*=smoothstep(uHare.z-uHare.w,uHare.z+uHare.w,d);g*=smoothstep(uHare.z-uHare.w*.6,uHare.z+uHare.w,d);}
 float ue=mura(vec2(p.x*.021,p.y*.0016))*.5+muraf(p*.0052)*.8;                             // くもりのむら（縦の流れ＋大きなむら）
 // 指の字：線の中だけ、くもりがない。輪郭は、指の腹のわずかな揺れで乱れる
 vec2 yr=((vec2(mura(p*.045),mura(p*.045+30.))-.5)*4.2+(vec2(mura(p*.15+9.),mura(p*.15+50.))-.5)*1.9+(vec2(mura(p*.5),mura(p*.5+20.))-.5)*.8)/uR;
 vec4 t=texture(uT,(mura(p*.0127+70.)>.5?p:vec2(-p.y,p.x)*.93+41.)/uTs);vec2 n=t.rg*2.-1.;float ka=smoothstep(.02,.25,t.b),tk=ka*(t.a-.58);   // tk：縁では、粒が1つずつ残るか消えるかに分かれる
 vec4 j=textureLod(uJ,uv+yr,1.2),jm=textureLod(uJ,uv+yr*.5,2.6);float ko=j.r>.01?1.-j.g/j.r:1.,km=jm.r>.02?1.-jm.g/jm.r:1.;
 float ji=smoothstep(.34,.66,j.r+tk*.62)*step(ko,uJi),jb=jm.r*step(km,uJi+.004);
 float fj=mura(p*.05)*.55+mura(p*.31)*.45,f1=f*(1.-ji*(.985-.12*smoothstep(.58,.9,fj)));f1=clamp(f1+tk*2.4*f1*(1.-f1),0.,1.);
 // 水の盛り上がり（面の傾きを、まわりとの差から出す）
 vec2 h=vec2(1.6)/uR;vec2 gd=vec2(texture(uS,uv+vec2(h.x,0)).g-texture(uS,uv-vec2(h.x,0)).g,texture(uS,uv-vec2(0,h.y)).g-texture(uS,uv+vec2(0,h.y)).g);
 if(uSui.z>.5)gd+=vec2(tamari(ds,p.x+1.6)-tamari(ds,p.x-1.6),tamari(ds+1.6,p.x)-tamari(ds-1.6,p.x));
 vec2 jd=vec2(textureLod(uJ,uv+yr+vec2(h.x,0)*1.5,2.).r-textureLod(uJ,uv+yr-vec2(h.x,0)*1.5,2.).r,textureLod(uJ,uv+yr-vec2(0,h.y)*1.5,2.).r-textureLod(uJ,uv+yr+vec2(0,h.y)*1.5,2.).r);
 float jl=length(jd),sh=jl>1e-4?-jd.y/jl:0.;                                             // sh：下の縁ほど 1
 float jr=smoothstep(.10,.42,jb)*(1.-smoothstep(.52,.80,jb))*f*(.12+.88*smoothstep(-.1,.95,sh))*smoothstep(.34,.70,mura(p*.055+2.)*.6+mura(p*.15)*.4);
 // 晴れた所：うすい水の膜が、向こうをわずかにゆがめる
 vec2 wa=vec2(mura(vec2(p.x*.10,p.y*.012))-.5,mura(vec2(p.x*.02,p.y*.05)+9.)-.5)*(we*(1.-f1))*3.2/uVp;
 vec3 su=kei(q+wa,.3+f1*4.5);su=mix(su,vec3(.86,.94,1.),ji*f*uUsui*(.62+.76*(mura(p*vec2(.05,.016))*.6+mura(p*vec2(.35,.06))*.4)));
 // くもり：にじんだ光＋散った光。こまかい粒の、上が暗く下が明るい
 vec3 bo=name(q);float hi=dot(bo,vec3(.2126,.7152,.0722));vec3 ku=mix(bo,vec3(hi),uIro.w)*uKi.x+uIro.rgb*uKi.y;ku*=.88+.24*ue;
 ku*=1.+uKi.z*ka*(n.y*.50+1.05*(t.a-.58));
 // くもりの中に育った、すこし大きい透きとおった粒（下ほど多い）
 vec2 pg=p*mat2(.8,.6,-.6,.8);vec4 t2=texture(uT,pg/(uTs*2.3)+.31);vec2 n2=(t2.rg*2.-1.)*mat2(.8,-.6,.6,.8);float ta=.985-.10*uKi.w*q.y*q.y-.05*mu;
 float k2=smoothstep(.06,.26,t2.b)*smoothstep(ta,ta+.02,t2.a)*step(.01,uKi.w);
 vec3 tb=mizu(q,n2,length(n2),3.2);ku=mix(ku,mix(ku*.90,tb,.30),k2*.75);
 float mk=smoothstep(.02,.62,f1+(t.b*.5-.25)*.5*smoothstep(0.,.3,f1));vec3 c=mix(su,ku,mk*uKoi);
 // 晴れた所に残る、まばらなこまかい粒
 float ma=step(.965-.075*we,t2.a)*smoothstep(.12,.34,t2.b)*(1.-mk)*step(.02,we)*(1.-ji);c=mix(c,tb,ma*.42);
 // 縁の水
 vec2 N=gd*1.9;float Nl=min(length(N),1.),co=smoothstep(.10,.42,g);if(co>0.){N*=min(1.,1./max(length(N),.001));c=mix(c,mix(kei(q-N*.10,2.),mizu(q,N,Nl,2.2),.55),co*.9);}
 vec2 J=jd*2.6;float Jl=min(length(J),1.);if(jr>.01)c=mix(c,mix(kei(q-J*.08,2.),mizu(q,J*min(1.,1./max(length(J),.001)),Jl,2.2),.5),jr*.85);
 c*=1.-.05*smoothstep(.02,.30,jb)*(1.-smoothstep(.30,.60,jb))*f*(1.-jr);                   // 字の縁の、くもりの厚み
 // しずく（まわりに落ちる、ごく薄い影も）
 float ks=texture(uW,uv+vec2(0.,2.2)/uR).a;c*=1.-.14*ks*mk;
 vec4 W=texture(uW,uv);if(W.a>.01){vec2 m=(W.rg/W.a)*2.-1.;float l=sqrt(clamp(1.-W.b/W.a,0.,1.));c=mix(c,mizu(q,m,l,1.6),W.a);}
 c+=(ran(gl_FragCoord.xy)-.5)*.014;o=vec4(c,1.);}`;

/* ================= 道具 ================= */

function kumitate(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.bindAttribLocation(p, 2, 'c');
  gl.linkProgram(p); return p;
}
const EDAIJI = new Map();                               // 読んだ絵は、窓どうしで使い回す
const eYomu = src => {
  if (!EDAIJI.has(src)) EDAIJI.set(src, new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  return EDAIJI.get(src);
};
const nerai = (v, a, b) => Math.min(b, Math.max(a, v));

/* ================= 窓 ================= */

export function mado(host, opt = {}) {
  const O = Object.assign({
    sora: 'sora.webp', umi: '',                         // 向こうの絵（空の雲／雲の海）
    kumori: 1, na: 1,                                   // はじめのくもり（0〜1）と、全体にかける濃さ
    modoru: TOKEI.modoru,                               // ぬぐった所が、元のくもりに戻り切るまでの秒（0 で戻らない）
    iro: [.54, .615, .69], kusumi: .56,                 // くもりの色と、にじんだ光の色の抜け具合
    hikari: .48, chiri: .325, kime: .12, tama: 1,       // 向こうの光・散った光・粒の陰影・大きい粒の多さ
    koi: .985, tsubu: 126, mie: [.60, .50, 1],          // くもりの濃さ・粒の大きさ・景色の切り取り（横の中心・縦の中心・寄り）
    sui: null, ame: null, ue: 0, hare: null,            // 水切り [y, 傾き]／雨 [先頭の y, 本数, 粒の太さ, 細る長さ]／雲の上へ 0〜1／1点から晴れる [x, y, 半径, ぼけ]
    ake: null, fuka: 0, kasumi: 1, usui: 0,             // 雲をよける所 [左, 上, 右, 下]（画面に対する割合）・空の深さ・地平のかすみ・指の字に残るうすいくもり
    koshi: null, nokoru: 0,                             // 格子 [x, y, 幅, 高さ, 桟, 列の数]と、くもりを戻さない窓（左上から数えた番号を2進で）
    bairitsu: 1.5, saidai: 2.4e6, toki: 0,
    matsu: false, ushinau: null                         // 組み立てを待ってから返す／描けなくなったときに呼ぶ
  }, opt);
  let shinda = false;
  const cv = document.createElement('canvas'); cv.className = 'mado'; cv.setAttribute('aria-hidden', 'true'); cv.style.visibility = 'hidden';   // はじめの1枚が描けるまでは見せない
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!O.nokosu });
  if (!gl) return null;
  host.prepend(cv);
  cv.addEventListener('webglcontextlost', () => { shinda = true; O.ushinau?.(); });

  const P = {}, U = {};
  for (const [k, v, f] of [['tsubu', VS, FS_TSUBU], ['keshiki', VS, FS_KESHIKI], ['boke', VS, FS_BOKE], ['men', VS, FS_MEN], ['shizuku', VS_SHIZUKU, FS_SHIZUKU], ['awase', VS, FS_AWASE]]) P[k] = kumitate(gl, v, f);
  const u = (k, n) => { const m = U[k] || (U[k] = {}); return n in m ? m[n] : (m[n] = gl.getUniformLocation(P[k], n)); };

  // 頂点：画面いっぱいの四角と、しずくの並び
  const MAX = 900, id = new Float32Array(MAX * 8);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const vao = [gl.createVertexArray(), gl.createVertexArray()];
  for (const v of vao) { gl.bindVertexArray(v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, id.byteLength, gl.DYNAMIC_DRAW);
  for (const [i, o] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }

  const men = (w, h, mip, wrap) => {                    // 描き先の面を1枚つくる
    const t = gl.createTexture(), f = gl.createFramebuffer(), wr = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
  };
  const kesu = x => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } };
  const mipmap = x => { gl.bindTexture(gl.TEXTURE_2D, x.t); gl.generateMipmap(gl.TEXTURE_2D); };
  const tsukau = (k, tx) => { gl.useProgram(P[k]); let i = 0; for (const n in tx) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[n].t || tx[n]); gl.uniform1i(u(k, n), i++); } gl.activeTexture(gl.TEXTURE0); };
  const nuru = x => { gl.bindFramebuffer(gl.FRAMEBUFFER, x ? x.f : null); gl.viewport(0, 0, x ? x.w : cv.width, x ? x.h : cv.height); gl.bindVertexArray(vao[0]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

  // 計算の組み立ては裏で進める（待つ間も、頁は止まらない）。済んだら、粒の型を焼いて面を用意する
  const ura = O.matsu ? null : gl.getExtension('KHR_parallel_shader_compile');
  let junbi = false, TSUBU;
  function kumiagari() {
    if (junbi || shinda) return junbi;
    if (ura && Object.values(P).some(p => !gl.getProgramParameter(p, ura.COMPLETION_STATUS_KHR))) return false;
    for (const k in P) if (!gl.getProgramParameter(P[k], gl.LINK_STATUS)) {
      console.warn('窓の計算を組み立てられない：' + k, gl.getProgramInfoLog(P[k]), gl.getAttachedShaders(P[k]).map(s => gl.getShaderInfoLog(s)).join('\n')); shinda = true; cv.remove(); O.ushinau?.(); return false;
    }
    junbi = true; TSUBU = men(1024, 1024, true, true); tsukau('tsubu', {}); nuru(TSUBU); mipmap(TSUBU); resize(true); return true;
  }

  const G = [];                                         // しずく
  let yogore = true;                    // yogore：描き直しが要る
  let W = 0, H = 0, D = 1, S = [], WT, K, B1, B2, JT, VW = 0, VH = 0;
  let toki = O.toki, keOld = -99, kumoT = 0, mizuT = 0, nureT = 0, sen = [], mae = null, ji = 0, oki = [0, 0], fude = null;
  const e = { kumo: 0, umi: 0 };
  const eNoMen = (src, k, wrap) => {                    // 雲の絵を読みこむ
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const y = !src ? null : eYomu(src).then(i => {
      if (!i || shinda) return; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); e[k] = 1; keOld = -99; });
    return [t, y];
  };
  const [KUMO, y1] = eNoMen(O.sora, 'kumo', true), [UMI, y2] = eNoMen(O.umi, 'umi', false), yomi = Promise.all([y1, y2, new Promise(ok => { const f = () => kumiagari() || shinda ? ok() : setTimeout(f, 30); setTimeout(f); })]);

  /* 大きさ */
  function resize(force) {
    const w = host.clientWidth, h = host.clientHeight, vw = innerWidth; let vh = Math.max(innerHeight, 320); if (!w || !h) return false;
    if (!junbi) { W = w; H = h; return true; }
    if (vw === VW && vw < 1000 && Math.abs(vh - VH) < 140) vh = VH;                         // スマホの番地の帯が出入りしても、景色は動かさない
    const kawaranai = w === W && h === H, d = O.D || Math.min(window.devicePixelRatio || 1, O.bairitsu, Math.sqrt(O.saidai / (w * h)));
    if (kawaranai && vw === VW && vh === VH && d === D && !force) return false;
    W = w; H = h; D = d; VW = vw; VH = vh; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    [WT, K, B1, B2, JT].forEach(kesu); WT = men(cv.width, cv.height);
    const kw = Math.min(1600, Math.round(VW * D)); K = men(kw, Math.round(kw * VH / VW), true); B1 = men(48, Math.max(8, Math.round(48 * VH / VW))); B2 = men(B1.w, B1.h); JT = men(cv.width, cv.height, true);
    if (!kawaranai || !S.length) { S.forEach(kesu); S = [men(Math.round(W / 2), Math.round(H / 2)), men(Math.round(W / 2), Math.round(H / 2))]; modosu(); }
    keOld = -99; kakinaosu(); yogore = true; return true;
  }
  function modosu(k = O.kumori) { for (const s of S) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(k, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } G.length = 0; sen = []; mae = null; yogore = true; }

  /* 指の字：どこに・いつ書いたかを1枚の絵にして渡す（赤＝線の中、緑＝早く書いた所ほど明るい） */
  const jc = document.createElement('canvas');
  function kaku(x) { fude = x; kakinaosu(); }
  function kakinaosu() {
    if (!JT) return; jc.width = cv.width; jc.height = cv.height; const c = jc.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, jc.width, jc.height); c.setTransform(D, 0, 0, D, 0, 0);
    if (typeof fude === 'function') fude(c, W, H);
    else if (fude) { c.globalCompositeOperation = 'lighten'; for (const s of fude) for (const [x, y, r, t] of s) { c.fillStyle = `rgb(255,${Math.round(255 * (1 - t))},0)`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
    gl.bindTexture(gl.TEXTURE_2D, JT.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, jc); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); mipmap(JT); yogore = true;
  }

  /* 手 */
  function nuguu(x, y, haba = 46, tsuyo = 1) {
    if (mae) sen.push([mae[0], mae[1], x, y, haba, tsuyo, mae[2], 0]); else { mae = [x, y, Math.random() * 40]; sen.push([x, y, x + .01, y, haba, tsuyo, mae[2], 0]); }
    mae[0] = x; mae[1] = y;
  }
  const hanasu = () => { mae = null; };
  const hiku = (x0, y0, x1, y1, haba, tsuyo = 1, tane = 0) => sen.push([x0, y0, x1, y1, haba, tsuyo, tane, 0]);  // 決まった道筋を1本
  const iki = (x, y, haba = 120, koi = 1) => { sen.push([x, y, x + .01, y, haba, koi, Math.random() * 40, 2]); for (let i = G.length; i--;) if (Math.hypot(G[i].x - x, G[i].y - y) < haba * .8) G.splice(i, 1); };
  // ぬぐった両側へ押し出された水が、粒になって残る。ぬぐった所にあった粒は消える
  const onaji = (x, y) => { const k = O.koshi; return Math.floor((x - k[0]) / k[2]) + 99 * Math.floor((y - k[1]) / k[3]); };
  function fuchi([x0, y0, x1, y1, r]) {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < .5) return; const ux = dx / l, uy = dy / l;
    for (let i = G.length; i--;) { const d = G[i], q = nerai((d.x - x0) * ux + (d.y - y0) * uy, 0, l), ex = d.x - x0 - ux * q, ey = d.y - y0 - uy * q; if (ex * ex + ey * ey < r * r * .92) G.splice(i, 1); }
    for (const s of [-1, 1]) for (let n = l / 9; n > 0; n--) if (Math.random() < n) {
      const q = Math.random() * l, w = r * (1.02 + Math.random() * .10) + 1, shita = ux * s > .2 ? 1 : 0; if (O.koshi && onaji(x0, y0) !== onaji(x0 + ux * q - uy * s * w, y0 + uy * q + ux * s * w)) continue;
      if (Math.random() < .46 + .3 * shita) shizuku(x0 + ux * q - uy * s * w, y0 + uy * q + ux * s * w, 1 + Math.pow(Math.random(), 2.2) * (2.4 + 3.8 * shita) * Math.min(1, r / 34));
    }
  }

  /* しずく */
  function shizuku(x, y, r, o = {}) { if (G.length < MAX) G.push(Object.assign({ x, y, r, vx: 0, vy: 0, k: Math.random(), hashi: 0, tome: 0, nobi: 0, sute: 0, al: 1, yure: 1 }, o)); yogore = true; }
  function ugoku(dt) {
    let ugoki = false;
    for (let i = G.length; i--;) {
      const d = G[i]; if (d.sadamari) continue;
      if (!d.hashi) {
        if (d.made) { ugoki = true; d.r = Math.min(d.made, d.r + dt * d.made / 1.4); if (d.r >= d.made) { d.made = 0; d.hashi = 1; } }       // 育って、流れ出す
        else if (d.kieru !== undefined && (d.kieru -= dt) < 0) { ugoki = true; d.r -= dt * .5; if (d.r < .4) G.splice(i, 1); }
        continue;
      }
      ugoki = true;                                                                       // 止まったり、急に走ったりしながら落ちる
      d.tome -= dt; if (d.tome < 0) { d.mokuhyo = Math.random() < .28 ? 4 + Math.random() * 14 : (90 + Math.random() * 330) * Math.min(1.6, d.r / 6); d.tome = .12 + Math.random() * .7; d.yoko = (Math.random() - .5) * .5; }
      d.vy += (d.mokuhyo - d.vy) * Math.min(1, dt * 5.5); d.vx += (d.yoko * d.vy - d.vx) * Math.min(1, dt * 6);
      const ox = d.x, oy = d.y; d.x += d.vx * dt; d.y += d.vy * dt; d.nobi += (Math.min(1, d.vy / 170) - d.nobi) * Math.min(1, dt * 7);
      sen.push([ox, oy, d.x, d.y, d.r * .92, 1, 0, 1]); d.sute += d.y - oy; d.r -= (d.y - oy) * .0017 * d.r;
      if (d.sute > 13 + Math.random() * 40) { d.sute = 0; shizuku(d.x + (Math.random() - .5) * d.r * .7, oy - d.r * .9, .7 + Math.random() * d.r * .30, { kieru: 6 + Math.random() * 10 }); }
      for (let j = G.length; j--;) { const f = G[j]; if (f === d || f.hashi) continue; const dx = f.x - d.x, dy = f.y - d.y, R = d.r + f.r; if (dx * dx + dy * dy < R * R * .8 && dy > -d.r) { d.r = Math.min(13, Math.cbrt(d.r ** 3 + f.r ** 3 * .7)); G.splice(j, 1); if (j < i) i--; } }
      if (d.tomari && d.y > d.tomari) { d.hashi = 0; d.nobi = 0; d.kieru = 60; continue; }
      const k = O.koshi, soko = k ? k[1] + (Math.floor((oy - k[1]) / k[3]) + 1) * k[3] - k[4] : H + 30;
      if (d.y > soko) G.splice(G.indexOf(d), 1); else if (d.r < 1.4) { d.hashi = 0; d.kieru = 8; }
    }
    return ugoki;
  }

  /* 向こうの景色のどこを見せるか（画面いっぱいになるように切り取る） */
  function mieru() { const a = VW / VH, ia = 1.6; let dv = 1 / O.mie[2], du = dv * a / ia; if (du > 1.25) { du = 1.25; dv = du * ia / a; } return [O.mie[0] - du / 2, O.mie[1] - dv * O.mie[1], du, dv]; }

  /* 1コマ */
  const toku = (t, s) => s ? Math.floor(t / (s / 255) + 1e-6) : 0;
  function tick(dt, egaku = true, sugita = dt) {                                            // dt：動きの刻み　sugita：実際に過ぎた秒
    if (shinda || !kumiagari() || !W) return false;
    toki += sugita; kumoT += sugita; mizuT += sugita; nureT += sugita; if (ugoku(dt)) yogore = true;
    // くもりの面：1刻み（1/255）ずつ、時計どおりに戻す
    const n1 = toku(kumoT, O.modoru), n2 = toku(mizuT, TOKEI.shitatari), n3 = toku(nureT, TOKEI.shitatari / 4);
    if (sen.length || n1 || n2) {
      kumoT -= n1 * O.modoru / 255; mizuT -= n2 * TOKEI.shitatari / 255; nureT -= n3 * TOKEI.shitatari / 4 / 255; let ichi = 1;
      do {
        const n = Math.min(NS, sen.length), A = new Float32Array(NS * 4), B = new Float32Array(NS * 4), t = sen.splice(0, n);
        t.forEach((s, i) => { A.set(s.slice(0, 4), i * 4); B.set(s.slice(4), i * 4); if (!s[7]) fuchi(s); });
        tsukau('men', { uS: S[0] }); gl.uniform2f(u('men', 'uR'), W, H); gl.uniform2f(u('men', 'uE'), 1 / S[0].w, 1 / S[0].h);
        gl.uniform1f(u('men', 'uFue'), n1 * ichi); gl.uniform1f(u('men', 'uMizu'), n2 * ichi); gl.uniform1f(u('men', 'uNure'), n3 * ichi); ichi = 0;
        gl.uniform1i(u('men', 'uN'), n); gl.uniform4fv(u('men', 'uA'), A); gl.uniform4fv(u('men', 'uB'), B); gl.uniform4fv(u('men', 'uKo'), O.koshi ? O.koshi.slice(0, 4) : [0, 0, 0, 0]); gl.uniform1i(u('men', 'uNoko'), O.nokoru); gl.uniform1i(u('men', 'uRetsu'), O.koshi ? O.koshi[5] : 1);
        nuru(S[1]); S.reverse();
      } while (sen.length);
      yogore = true;
    }
    if (!egaku) return false;
    // 景色：雲はゆっくりなので、1秒に10回だけ描く
    if (toki - keOld > .1) {
      keOld = toki; tsukau('keshiki', { uKumo: KUMO, uUmi: UMI }); gl.uniform4fv(u('keshiki', 'uMie'), mieru()); gl.uniform1f(u('keshiki', 'uToki'), toki); gl.uniform1f(u('keshiki', 'uUe'), O.ue); gl.uniform1f(u('keshiki', 'uFuka'), O.fuka); gl.uniform1f(u('keshiki', 'uKasumi'), O.kasumi); gl.uniform4fv(u('keshiki', 'uAke'), O.ake || [0, 0, 0, 0]); gl.uniform1f(u('keshiki', 'uAsp'), VW / VH); gl.uniform2f(u('keshiki', 'uAru'), e.kumo, e.umi);
      nuru(K); mipmap(K); const lod = Math.log2(K.w / 96);
      tsukau('boke', { uT: K }); gl.uniform1f(u('boke', 'uLod'), lod); gl.uniform2f(u('boke', 'uD'), 1.5 / B1.w, 0); nuru(B1);
      tsukau('boke', { uT: B1 }); gl.uniform1f(u('boke', 'uLod'), 0); gl.uniform2f(u('boke', 'uD'), 0, 1.5 / B1.h); nuru(B2); yogore = true;
    }
    if (!yogore) return false; yogore = false;
    let n = 0;
    for (const d of G) { const o = n++ * 8, st = d.nobi; id[o] = d.x; id[o + 1] = d.y - d.r * st * .75; id[o + 2] = d.r * 1.18 * (1 - .10 * st); id[o + 3] = d.r * 1.18 * (1 + .85 * st); id[o + 4] = st; id[o + 5] = d.k; id[o + 6] = d.al; id[o + 7] = d.yure; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, WT.f); gl.viewport(0, 0, WT.w, WT.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (n) { gl.useProgram(P.shizuku); gl.uniform2f(u('shizuku', 'uR'), W, H); gl.bindVertexArray(vao[1]); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, id, 0, n * 8); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); }
    const k = 'awase'; tsukau(k, { uS: S[0], uW: WT, uT: TSUBU, uK: K, uB: B2, uJ: JT });
    gl.uniform2f(u(k, 'uR'), W, H); gl.uniform2f(u(k, 'uVp'), VW, VH); gl.uniform2f(u(k, 'uOki'), oki[0], oki[1]); gl.uniform4f(u(k, 'uIro'), ...O.iro, O.kusumi); gl.uniform4f(u(k, 'uKi'), O.hikari, O.chiri, O.kime, O.tama);
    gl.uniform1f(u(k, 'uJi'), ji); gl.uniform1f(u(k, 'uKoi'), O.koi); gl.uniform1f(u(k, 'uTs'), O.tsubu); gl.uniform1f(u(k, 'uNa'), O.na); gl.uniform1f(u(k, 'uUsui'), O.usui);
    gl.uniform4f(u(k, 'uSui'), O.sui ? O.sui[0] : 0, O.sui ? O.sui[1] : 0, O.sui ? 1 : 0, 0); gl.uniform4f(u(k, 'uAme'), O.ame ? O.ame[0] : 0, O.ame ? O.ame[1] : 25, O.ame ? O.ame[3] || H * .42 : 0, O.ame ? O.ame[2] : 6);
    gl.uniform4f(u(k, 'uHare'), ...(O.hare || [0, 0, 0, 1])); nuru(null); if (cv.style.visibility) cv.style.visibility = ''; return true;
  }

  resize(); if (!ura) kumiagari();
  return {
    cv, gl, O, G, yomi, resize, tick, nuguu, hanasu, hiku, iki, kaku, kakinaosu, shizuku, modosu, get S() { return S; },
    set(o) { for (const k in o) if (O[k] !== o[k]) { O[k] = o[k]; yogore = true; if (/^(mie|ake|fuka|kasumi|ue)$/.test(k)) keOld = -99; } },
    basho(x, y) { if (Math.abs(x - oki[0]) + Math.abs(y - oki[1]) > .05) { oki = [x, y]; yogore = true; } },   // 窓が画面のどこにあるか。景色は画面に留まる
    utsuru(h) { host = h; h.prepend(cv); W = 0; S.forEach(kesu); S = []; resize(true); },
    sora(c2) { c2.drawImage(cv, 0, 0, c2.canvas.width, c2.canvas.height); },              // いま描いた1枚を、2D の面へ写す（描いた直後だけ）
    susumeru(s) { kumoT += s; mizuT += s; toki += s; },                        // 見ていない間に過ぎた秒を足す
    set ji(v) { if (v !== ji) { ji = v; yogore = true; } }, get ji() { return ji; }, get W() { return W; }, get H() { return H; }, get toki() { return toki; }, get junbi() { return junbi; },
    dispose() { shinda = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); }
  };
}
