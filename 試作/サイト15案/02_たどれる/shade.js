// 質感。色は画面にそのまま出す値で組む（変換なし）
// TONE 0=黒い階（黒い壁に黒い数字。稜線だけが光を拾う） 1=白い階（影だけで見せる） 2=青い階
import * as THREE from './three.module.min.js';

const COMMON = `
precision highp float;
uniform vec2 uKey;      // 主な光が来る方位
uniform vec2 uRim;      // 反対側からの弱い光
uniform vec2 uSheen;    // 面に映り込む大きな光の位置
uniform vec4 uBand;     // 磨いた面に映る斜めの光：向き(x,y)・位置・幅
uniform vec2 uReveal;   // 最初の演出：光が届いた x と、通過中の強さ
uniform float uGlow;    // 階の明るさ
uniform vec3 uNext;     // 奥の階の色
uniform float uDeep;    // 壁の厚み
varying vec3 vN, vV, vP; varying float vK; varying vec2 vC;
float fall(float hi,float lo,float x){ return 1.-smoothstep(lo,hi,x); }   // lo で1、hi で0
float grain(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))); }
vec3 put(vec3 c){ return c*uGlow + (grain()-.5)/200.; }
`;

const VERT = `
uniform vec3 uOrg; uniform float uScl;
attribute float kind;
varying vec3 vN, vV, vP; varying float vK; varying vec2 vC;
#ifdef BOX
attribute vec4 cell;    // x, y, 順番(0-1), 印
uniform float uWave; uniform float uBoxH;
float ease(float t){ t=clamp(t,0.,1.); float s=t-1.; return 1.+2.2*s*s*s+1.2*s*s; }
float rise(){
  #if BOX==2
    return mix(.10, 1., ease((uWave*1.4-cell.z)/.4));                     // 確かめた箱から、せり上がる
  #elif BOX==3
    float s=smoothstep(0.,1.,(uWave*1.5-cell.z)/.28);                     // 合った箱は沈み、合わない8つだけ残る
    return mix(mix(1.,.07,s), 1.+.75*ease((uWave-.72)/.28), cell.w);
  #else
    return mix(.10, 1., ease((uWave*1.4-(1.-cell.z))/.4));                // 審査の日から、逆に並ぶ
  #endif
}
#endif
void main(){
  vec3 p = position; vC = vec2(0.);
  #ifdef BOX
    float r = rise(); vC = vec2(r, cell.w);
    #ifdef SHADE
      p.xy = position.xy + cell.xy; p.z = .015; vC = vec2(r*(1.+cell.w*.4), cell.w);
    #else
      p += vec3(cell.xy, -uBoxH*(1.-r));
    #endif
  #endif
  vec4 w = modelMatrix*vec4(p,1.);
  vN = normal; vV = -w.xyz; vP = (w.xyz-uOrg)/uScl; vK = kind;
  #ifdef SHADE
    vP = vec3(position.xy, 0.);
  #endif
  gl_Position = projectionMatrix*viewMatrix*w;
}`;

const SOLID = COMMON + `
void main(){
  vec3 N=normalize(vN), V=normalize(vV), R=reflect(-V,N), c;
  vec2 rd=R.xy/max(length(R.xy),1e-4);
  float cap=smoothstep(.965,.998,N.z);
  float hi=vP.z;
  // 稜線の反射：光の帯の方位と高さが合った所だけが光る
  float key=smoothstep(.0,.92,dot(rd,uKey))*smoothstep(-.12,.25,R.z)*fall(.985,.66,R.z)*(1.-cap);
  float rim=smoothstep(.35,.96,dot(rd,uRim))*smoothstep(-.3,.05,R.z)*fall(.9,.45,R.z)*(1.-cap);
  vec2 q=R.xy-uSheen; float sheen=exp(-dot(q,q)*2.6);
  float face=dot(N.xy,uKey);
#if TONE==0
  // 磨いた黒。面には斜めの映り込みが1本、稜線には光の帯が走る
  float u=dot(R.xy/max(R.z,.3),uBand.xy)-uBand.z;
  float band=smoothstep(-.012,.016,u)*exp(-max(u,0.)/uBand.w);
  c = vec3(.012,.013,.016);
  c += cap*(sheen*vec3(.045,.048,.056) + band*vec3(.27,.285,.32));
  c += (1.-cap)*step(N.z,.2)*(pow(max(face,0.),1.3)*vec3(.24,.25,.28)+band*.06)*smoothstep(-.4,2.,hi);
  c += key*vec3(1.05,1.07,1.1) + rim*vec3(.50,.55,.66);
  #ifdef BOX
    c *= mix(.5,1.,smoothstep(.1,1.,vC.x)); c += cap*smoothstep(.3,1.,vC.x)*vec3(.075,.08,.092);
  #endif
#elif TONE==1
  float k=smoothstep(-.55,.75,dot(normalize(vec3(uKey*1.05,.5)),N));
  c = mix(vec3(.47,.51,.60), vec3(1.), k);
  c = mix(c*mix(.74,1.,smoothstep(-.1,1.7,hi)), vec3(.985,.99,1.)-.035*(1.-sheen), cap);
#else
  float k=smoothstep(-.5,.85,dot(normalize(vec3(uKey*1.05,.42)),N));
  vec3 lo=vec3(.008,.10,.235), up=vec3(.33,.60,.93), top=vec3(.055,.335,.665);
  #ifdef BOX
    lo=mix(lo,vec3(.36,.05,.03),vC.y); up=mix(up,vec3(1.,.55,.45),vC.y); top=mix(top,vec3(.80,.205,.135),vC.y*smoothstep(1.,1.3,vC.x));
    top=mix(vec3(.030,.26,.55),top,smoothstep(.1,.8,vC.x));
  #endif
  c = mix(lo,up,k)*mix(.7,1.,smoothstep(-.1,1.4,hi));
  c = mix(c, top+sheen*.05, cap) + key*vec3(.42,.38,.30)*.6;
#endif
#if TONE==0
  // 最初の演出：光が左から右へなめて、輪郭が順に浮かぶ
  float on=fall(uReveal.x+.2,uReveal.x-4.5,vP.x), d=(vP.x-uReveal.x)/2.6;
  c = mix(vec3(.004), c, on) + key*exp(-d*d)*uReveal.y + (1.-cap)*max(face,-.2)*exp(-d*d)*uReveal.y*.25;
#endif
  // 通り抜ける穴の内側は、奥の階の光に染まる
  if(vK>1.5){ float g=clamp((hi+uDeep)/(uDeep+1.9),0.,1.); float s=pow(1.-g,1.35); c=mix(c, uNext*(.86+.14*face), s*.96); }
  gl_FragColor=vec4(put(c),1.);
}`;

const WALL = COMMON + `
uniform float uAke;      // まわりの黒の明るさ（下りるごとに1段ずつ明るい）
uniform float uTrace;    // 道筋の数字（406・196・8）の影を、どの x まで見せるか
uniform sampler2D uMask; uniform vec4 uRect; uniform vec3 uHigh; uniform vec3 uPool; uniform float uTex;
vec3 tap(vec2 p,float lod){ vec2 uv=(p-uRect.xy)/uRect.zw; return texture2DLodEXT(uMask,uv,lod).rgb; }
float shadow(vec2 p){                                    // 数字の高さぶん光をさかのぼって、影をさがす
  float s=0., j=grain();
  for(int i=0;i<9;i++){
    float t=(float(i)+j)/9.; vec3 h=uHigh*t;
    #if TONE==1
      vec2 L=uKey*.95+vec2(0.,.12);
    #else
      vec2 L=uKey*.8;
    #endif
    float a=tap(p+L*h.r, log2(1.+h.r*uTex*.34)).r*step(.02,uHigh.r), b=tap(p+L*h.g, log2(1.+h.g*uTex*.34)).g*step(.02,uHigh.g), c=tap(p+L*h.b, log2(1.+h.b*uTex*.34)).b*step(.02,uHigh.b);
    #if TONE==0
      b*=step(p.x,uTrace);
    #endif
    s=max(s, max(a,max(b,c))*(1.-t*.34));
  }
  return s;
}
void main(){
  vec3 V=normalize(vV), c; vec2 p=vP.xy;
#ifdef CARVE
  // お問い合わせ：書いた言葉を壁に刻む
  float px=max(1.,length(fwidth(p))*.72*uTex), lod=log2(px);      // 画面の1画素が、絵の何画素ぶんか（小さい画面でもざらつかせない）
  float e=max(1.6,px)/uTex; vec2 g=vec2(tap(p+vec2(e,0.),max(1.2,lod)).r-tap(p-vec2(e,0.),max(1.2,lod)).r, tap(p+vec2(0.,e),max(1.2,lod)).r-tap(p-vec2(0.,e),max(1.2,lod)).r);
  float m=tap(p,max(.4,lod)).r, inS=tap(p+uKey*.16,max(2.,lod+.6)).r;
  vec3 N=normalize(vec3(g*2.6,1.)); vec3 R=reflect(-V,N); vec2 rd=N.xy/max(length(N.xy),1e-4);
  float slope=smoothstep(.12,.75,length(g));
  vec2 q=p-uPool.xy; float pool=exp(-dot(q,q)/(uPool.z*uPool.z));
  c=vec3(.010,.011,.013)+pool*vec3(.085,.09,.102)*mix(1.,mix(1.,.30,inS),m);
  c+=slope*smoothstep(.1,.95,dot(rd,uKey))*vec3(.92,.95,1.)*(.35+.65*pool);
  c-=slope*max(-dot(rd,uKey),0.)*.06;
  c+=m*vec3(.28,.30,.34);                                          // 彫った字の内側を、まわりの壁より明るく
#else
  float s=shadow(p); vec2 q=p-uPool.xy; float pool=exp(-dot(q,q)/(uPool.z*uPool.z));
  #if TONE==0
    c=vec3(.008,.0085,.0105)+(pool*vec3(.128,.135,.154)+uAke*vec3(.96,1.,1.12))*(1.-s*.93);
    float d=(p.x-uReveal.x)/6.; c=mix(vec3(.004),c,fall(uReveal.x+1.,uReveal.x-9.,p.x)) + exp(-d*d)*uReveal.y*vec3(.028,.03,.036)*(1.-s*.8);
  #elif TONE==1
    vec3 w=mix(vec3(.835,.85,.878),vec3(.948,.955,.968),pool);
    s*=fall(uReveal.x+1.,uReveal.x-5.,p.x);
    c=mix(w,w*vec3(.50,.545,.635),s*.86);
  #else
    vec3 w=mix(vec3(.020,.215,.475),vec3(.039,.306,.627),pool);
    c=mix(w,w*vec3(.25,.36,.50),s*.86);
  #endif
#endif
  gl_FragColor=vec4(put(c),1.);
}`;

const TUBE = COMMON + `
void main(){
  vec3 N=normalize(vN); float f=dot(N.xy,uKey), g=clamp((vP.z+uDeep)/(uDeep+1.9),0.,1.), s=pow(1.-g,1.35); vec3 c;
#if TONE==0
  c=vec3(.012);
#elif TONE==1
  c=mix(vec3(.52,.56,.65),vec3(.97),smoothstep(-.6,.8,f))*.86;
#else
  c=mix(vec3(.008,.10,.235),vec3(.20,.46,.82),smoothstep(-.5,.85,f))*.8;
#endif
  c=mix(c,uNext*(.86+.14*f),s*.96);
  gl_FragColor=vec4(put(c),1.);
}`;

// 青い階の箱の影（壁に落ちる、ふちのぼけた四角）
const SHADE = COMMON + `
uniform float uHalf;
float box(vec2 p,float w,float b){ vec2 a=smoothstep(-b,b,p+w)*(1.-smoothstep(-b,b,p-w)); return a.x*a.y; }
void main(){
  float r=vC.x, s=0.; for(int i=1;i<5;i++){ float t=float(i)/4.; s=max(s, box(vP.xy+uKey*.62*r*t, uHalf, .05+.17*r*t)*(1.-t*.3)); }
  gl_FragColor=vec4(vec3(.004,.05,.14)*uGlow, s*.72*smoothstep(.05,.3,r));
}`;

const shared = () => ({ uKey: { value: new THREE.Vector2(-.7, .7) }, uRim: { value: new THREE.Vector2(.8, -.6) }, uSheen: { value: new THREE.Vector2(-.3, .3) }, uBand: { value: new THREE.Vector4(.88, -.47, 0, .3) } });
export const LIGHT = shared();   // 光は全階で共通

export function levelUniforms() {
  return { ...LIGHT, uOrg: { value: new THREE.Vector3() }, uScl: { value: 1 }, uGlow: { value: 1 }, uReveal: { value: new THREE.Vector2(1e4, 0) }, uNext: { value: new THREE.Color(0, 0, 0) }, uDeep: { value: 1.6 },
    uMask: { value: null }, uRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uTex: { value: 20 }, uHigh: { value: new THREE.Vector3() }, uTrace: { value: 1e4 }, uAke: { value: 0 }, uPool: { value: new THREE.Vector3(0, 0, 20) }, uWave: { value: 0 }, uBoxH: { value: .9 }, uHalf: { value: .4 } };
}
export function material(type, tone, u, defines = {}) {
  const frag = { solid: SOLID, wall: WALL, tube: TUBE, shade: SHADE }[type].replace(/texture2DLodEXT/g, 'textureLod');
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: frag, defines: { TONE: tone, ...defines } });
  if (type === 'wall') { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 8; } // 数字との境目がちらつかないよう、壁をほんの少し奥へ
  if (type === 'shade') { m.defines.SHADE = 1; m.transparent = true; m.depthWrite = false; }
  return m;
}
