// 質感。色は画面にそのまま出す値で組む（変換なし）
// TONE 0=黒い階（藍がかった灰の壁に、明るい灰の数字） 1=白い階（灰青の壁に、白い数字） 2=青い階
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
uniform vec4 uKiri;     // 奥の階にかかる霞：色と濃さ（くぐると晴れる）
uniform float uDeep;    // 壁の厚み
varying vec3 vN, vV, vP; varying float vK; varying vec2 vC;
float fall(float hi,float lo,float x){ return 1.-smoothstep(lo,hi,x); }   // lo で1、hi で0
float grain(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))); }
vec3 put(vec3 c,float k){ return mix(c*uGlow,uKiri.rgb,uKiri.a*k) + (grain()-.5)/200.; }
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
uniform float uAke;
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
  #ifdef BOX
    c = vec3(.142,.152,.182)+uAke*vec3(.80,.86,1.)+vec3(.135,.143,.160)*smoothstep(.1,1.,vC.x);   // 粒は、縁を光らせず面の濃淡だけ
    c *= mix(.72,1.,smoothstep(.0,.9,N.z));
  #else
    // つやのない明るい灰。面には淡い光が1本、ゆっくり通る
    float u=dot(R.xy/max(R.z,.3),uBand.xy)-uBand.z;
    float band=smoothstep(-.10,.16,u)*exp(-max(u,0.)/uBand.w);
    vec3 men=vec3(.560,.588,.650);
    c = men*mix(.36,.84,smoothstep(-.5,.9,face))*mix(.62,1.,smoothstep(-.4,1.7,hi));
    c = mix(c, men*(.95+.12*sheen)+band*cap*vec3(.055), smoothstep(.05,.86,N.z)) + key*vec3(.13,.135,.14);
  #endif
#elif TONE==1
  float k=smoothstep(-.55,.75,dot(normalize(vec3(uKey*1.05,.5)),N));
  c = mix(vec3(.38,.43,.53), vec3(.95,.96,.98), k);
  c = mix(c*mix(.74,1.,smoothstep(-.1,1.7,hi)), vec3(.900,.915,.942)-.03*(1.-sheen), cap);
#else
  float k=smoothstep(-.5,.85,dot(normalize(vec3(uKey*1.05,.42)),N));
  vec3 lo=vec3(.008,.10,.235), up=vec3(.33,.60,.93), top=vec3(.055,.335,.665);
  #ifdef BOX
    lo=mix(lo,vec3(.36,.05,.03),vC.y); up=mix(up,vec3(1.,.55,.45),vC.y); top=mix(top,vec3(.80,.205,.135),vC.y*smoothstep(1.,1.3,vC.x));
    top=mix(vec3(.030,.26,.55),top,smoothstep(.1,.8,vC.x));
  #endif
  c = mix(lo,up,k)*mix(.7,1.,smoothstep(-.1,1.4,hi));
  c = mix(c, top+sheen*.05, cap) + key*vec3(.42,.38,.30)*.6;
  c = mix(c, uKiri.rgb*1.5, uKiri.a*.7);   // 上の階の穴からのぞいている間は、青を光らせない
#endif
#if TONE==0
  // 最初の演出：うす暗い数字を、光が左から右へなめて、順に明るくする
  float on=fall(uReveal.x+1.,uReveal.x-9.,vP.x), d=(vP.x-uReveal.x)/4.;
  c = c*mix(.5,1.,on) + key*exp(-d*d)*uReveal.y;
#endif
  // 通り抜ける穴の内側は、奥の階の光に染まる
  float ana=step(1.5,vK);
  if(ana>.5){ float g=clamp((hi+uDeep)/(uDeep+1.9),0.,1.); float s=pow(1.-g,1.1); c=mix(c, uNext*(.88+.12*face), s*.97); }
#ifdef BOX
  ana=.94;
#endif
  gl_FragColor=vec4(put(c,mix(.42,1.,ana)),1.);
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
  // お問い合わせ：書いた言葉を壁に出す
  float px=max(1.,length(fwidth(p))*.72*uTex), lod=log2(px);      // 画面の1画素が、絵の何画素ぶんか（小さい画面でもざらつかせない）
  float m=tap(p,max(.4,lod)).r;
  vec2 q=p-uPool.xy; float pool=exp(-dot(q,q)/(uPool.z*uPool.z));
  c=mix(vec3(.066,.074,.100)+pool*vec3(.085,.09,.105),vec3(.935,.945,.965),m);   // 平らな白い字
#else
  float s=shadow(p); vec2 q=p-uPool.xy; float pool=exp(-dot(q,q)/(uPool.z*uPool.z));
  #if TONE==0
    c=vec3(.066,.074,.100)+(pool*vec3(.140,.150,.182)+uAke*vec3(.80,.86,1.))*(1.-s*.88);
    float d=(p.x-uReveal.x)/6.; c=mix(vec3(.066,.074,.100),c,fall(uReveal.x+1.,uReveal.x-9.,p.x)) + exp(-d*d)*uReveal.y*vec3(.028,.03,.036)*(1.-s*.8);
  #elif TONE==1
    vec3 w=mix(vec3(.585,.630,.712),vec3(.675,.715,.785),pool);
    s*=fall(uReveal.x+1.,uReveal.x-5.,p.x);
    c=mix(w,w*vec3(.50,.545,.635),s*.86);
  #else
    vec3 w=mix(vec3(.020,.215,.475),vec3(.039,.306,.627),pool);
    c=mix(w,w*vec3(.25,.36,.50),s*.86);
  #endif
#endif
  gl_FragColor=vec4(put(c,1.),1.);
}`;

const TUBE = COMMON + `
void main(){
  vec3 N=normalize(vN); float f=dot(N.xy,uKey), g=clamp((vP.z+uDeep)/(uDeep+1.9),0.,1.), s=pow(1.-g,1.1); vec3 c;
#if TONE==0
  c=mix(vec3(.19,.20,.24),vec3(.40,.42,.48),smoothstep(-.5,.9,f));
#elif TONE==1
  c=mix(vec3(.38,.43,.53),vec3(.90,.92,.95),smoothstep(-.6,.8,f))*.80;
#else
  c=mix(vec3(.008,.10,.235),vec3(.20,.46,.82),smoothstep(-.5,.85,f))*.8;
#endif
  c=mix(c,uNext*(.88+.12*f),s*.97);
#if TONE==0
  c=mix(vec3(.066,.074,.100),c,fall(uReveal.x+1.,uReveal.x-9.,vP.x));
#endif
  gl_FragColor=vec4(put(c,1.),1.);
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
  return { ...LIGHT, uOrg: { value: new THREE.Vector3() }, uScl: { value: 1 }, uGlow: { value: 1 }, uReveal: { value: new THREE.Vector2(1e4, 0) }, uNext: { value: new THREE.Color(0, 0, 0) }, uKiri: { value: new THREE.Vector4(0, 0, 0, 0) }, uDeep: { value: 1.6 },
    uMask: { value: null }, uRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uTex: { value: 20 }, uHigh: { value: new THREE.Vector3() }, uTrace: { value: 1e4 }, uAke: { value: 0 }, uPool: { value: new THREE.Vector3(0, 0, 20) }, uWave: { value: 0 }, uBoxH: { value: .9 }, uHalf: { value: .4 } };
}
export function material(type, tone, u, defines = {}) {
  const frag = { solid: SOLID, wall: WALL, tube: TUBE, shade: SHADE }[type].replace(/texture2DLodEXT/g, 'textureLod');
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: frag, defines: { TONE: tone, ...defines } });
  if (type === 'wall') { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 8; } // 数字との境目がちらつかないよう、壁をほんの少し奥へ
  if (type === 'shade') { m.defines.SHADE = 1; m.transparent = true; m.depthWrite = false; }
  return m;
}
