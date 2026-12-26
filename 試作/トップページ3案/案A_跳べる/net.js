// 網の物理と、網・紙・光るマスの描き方。
// 網は「高さ場」：各節点の高さ H と速さ V を波の式で進め、落ちてきた物の底で押し下げる。
import * as THREE from './three.module.min.js';

export const CW = 1.92, CD = .9, COLS = 30, ROWS = 40;   // 1マスの幅と奥行き、動く範囲の列と行の数
export const X0 = -CW * COLS / 2, Z0 = -CD * ROWS / 2;
const GH = .72, NX = 81, NZ = 51;                        // 計算用の格子（マス目より細かい）
const C2 = 25 * 25 / (GH * GH);                          // 波の速さ（2乗を格子の幅で割った値）

export const H = new Float32Array(NX * NZ), V = new Float32Array(NX * NZ);
export const tex = new THREE.DataTexture(H, NX, NZ, THREE.RedFormat, THREE.FloatType);
tex.needsUpdate = true;

/* ───────── 物理 ───────── */

// 任意の点の高さと速さ
export const heightAt = (x, z) => sample(H, x, z);
export const speedAt = (x, z) => sample(V, x, z);
function sample(A, x, z) {
  const gx = Math.min(NX - 1.001, Math.max(0, (x - X0) / GH));
  const gz = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / GH));
  const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * NX + i;
  return (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fz) + (A[k + NX] * (1 - fx) + A[k + NX + 1] * fx) * fz;
}

// 1刻み進める。load=重さ（自然なたるみ）、damp=おさまる速さ
export function step(dt, load, damp) {
  const nu = 1.1 / (GH * GH), keep = Math.exp(-damp * dt);
  for (let j = 1; j < NZ - 1; j++) {
    for (let i = 1, k = j * NX + 1; i < NX - 1; i++, k++) {
      const lap = H[k - 1] + H[k + 1] + H[k - NX] + H[k + NX] - 4 * H[k];
      const lav = V[k - 1] + V[k + 1] + V[k - NX] + V[k + NX] - 4 * V[k];
      V[k] = (V[k] + (C2 * lap + nu * lav - load) * dt) * keep;
    }
  }
  for (let k = 0; k < H.length; k++) {
    H[k] += V[k] * dt;
    if (H[k] > 7) { H[k] = 7; V[k] = 0; } else if (H[k] < -12) { H[k] = -12; V[k] = 0; }
  }
}

// 点(x,z)のまわりにある節点を順に見る
function around(x, z, rx, rz, fn) {
  const a = Math.max(1, Math.ceil((x - rx - X0) / GH)), b = Math.min(NX - 2, Math.floor((x + rx - X0) / GH));
  const c = Math.max(1, Math.ceil((z - rz - Z0) / GH)), d = Math.min(NZ - 2, Math.floor((z + rz - Z0) / GH));
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) fn(j * NX + i, X0 + i * GH - x, Z0 + j * GH - z);
}
// 四角い底で押す（bottom より上にある節点を、底まで下げる）
export function pushBox(x, z, hw, hd, bottom, vy) {
  around(x, z, hw, hd, k => { if (H[k] > bottom) { H[k] = bottom; if (V[k] > vy) V[k] = vy; } });
}
// 指で押す（なめらかなくぼみ）
export function pushRound(x, z, r, depth) {
  around(x, z, r, r, (k, dx, dz) => {
    const q = 1 - (dx * dx + dz * dz) / (r * r); if (q <= 0) return;
    const to = -depth * q * q; if (H[k] > to) { H[k] += (to - H[k]) * .3; V[k] *= .72; }
  });
}
// 着地のまわりを輪の形に跳ね上げる。輪はそのまま波になって外へ走る
export function ringKick(x, z, r, width, v) {
  around(x, z, r + width * 2, r + width * 2, (k, dx, dz) => { const e = (Math.hypot(dx, dz) - r) / width; V[k] += v * Math.exp(-e * e); });
}
export function kick(x, z, v) {
  const i = Math.round((x - X0) / GH), j = Math.round((z - Z0) / GH);
  if (i > 0 && j > 0 && i < NX - 1 && j < NZ - 1) V[j * NX + i] += v;
}
export function flat() { H.fill(0); V.fill(0); }

/* ───────── 描く側で共有する値 ───────── */
export const U = {
  uH: { value: tex },
  uHit: { value: new THREE.Vector3(0, 0, 25) },          // 紙がはがれる波：中心x,z と速さ
  uT: { value: -1 },                                     // はがれ始めてからの秒数（負なら、まだ紙）
  uNow: { value: 0 },
  uRip: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)) },  // 光る波：x,z,始まり,強さ
  uPress: { value: new THREE.Vector4(0, 0, 1, 0) },      // 押している範囲：x,z,半径,強さ
  uRes: { value: new THREE.Vector2(1, 1) }, uFocal: { value: 1000 }, uDpr: { value: 1 },
  uFar: { value: new THREE.Color(.0232, .1589, .5972) },  // 縄の縁と、沈んだ所の青
  uBand: { value: 999 },                                 // 描く縄を、中央の数列だけに絞る（半分の幅）
  uQuiet: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uQuietK: { value: new THREE.Vector2() }, uSoft: { value: 90 }  // 文字の後ろで縄を溶かす四角（中心と半分の幅、px）、強さ、縁のぼかし
};
let slot = 0;
export function ripple(x, z, power) { U.uRip.value[slot = (slot + 1) % 4].set(x, z, U.uNow.value, power); }

// 高さは画像として渡し、頂点の側でなめらかに補間する。rip は外へ走る光の強さ
const GLSL = `
uniform highp sampler2D uH;uniform vec4 uRip[4];uniform float uNow;
const ivec2 N=ivec2(${NX},${NZ});
float hh(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),N-1),0).r;}
vec4 cr(float f){float g=f*f,h=g*f;return .5*vec4(-f+2.*g-h,2.-5.*g+3.*h,f+4.*g-3.*h,h-g);}
float H(vec2 p){
  vec2 g=(p-vec2(${X0.toFixed(4)},${Z0.toFixed(4)}))/${GH.toFixed(4)};
  if(g.x<-1.||g.y<-1.||g.x>${NX}.||g.y>${NZ}.)return 0.;
  ivec2 i=ivec2(floor(g));vec4 a=cr(g.x-float(i.x)),b=cr(g.y-float(i.y));float s=0.;
  for(int m=0;m<4;m++)s+=b[m]*(a.x*hh(i+ivec2(-1,m-1))+a.y*hh(i+ivec2(0,m-1))+a.z*hh(i+ivec2(1,m-1))+a.w*hh(i+ivec2(2,m-1)));
  return s;}
float rip(vec2 p){
  float g=0.;
  for(int i=0;i<4;i++){
    vec4 r=uRip[i];float t=uNow-r.z;if(t<0.||t>2.4||r.w<=0.)continue;
    float d=distance(p,r.xy),e=(d-26.*t)/(1.5+t*2.4);
    g+=r.w*(exp(-e*e)*exp(-t*1.7)+exp(-d*d*.05)*exp(-t*7.));}
  return g;}
`;

// 文字のある所だけ、縄と結び目と光を空に溶かす
const QUIET = `uniform vec4 uQuiet[2];uniform vec2 uQuietK;uniform float uSoft;
float quiet(){vec2 p=gl_FragCoord.xy,a=max(abs(p-uQuiet[0].xy)-uQuiet[0].zw,0.)/uSoft,b=max(abs(p-uQuiet[1].xy)-uQuiet[1].zw,0.)/uSoft;
return (1.-uQuietK.x*(1.-smoothstep(0.,1.,length(a))))*(1.-uQuietK.y*(1.-smoothstep(0.,1.,length(b))));}
`;

/* ───────── 縄：太さを持つ帯。遠いほど細く淡い ───────── */
const FAR = 116, NEAR = 58, WIDE = 122;                  // 動く範囲の外は、平らなまま地平まで続ける
export function makeLines() {
  const seg = [], wide = [], add = (a, b, c, d) => { seg.push(a, b, c, d); wide.push(1); };
  const nx = 80, nz = 50, W = CW * COLS, Dp = CD * ROWS;
  const run = (from, to, n, fn) => { for (let i = 0; i < n; i++) fn(from + (to - from) * i / n, from + (to - from) * (i + 1) / n); };
  for (let j = -Math.floor((FAR + Z0) / CD); j <= ROWS + Math.floor((NEAR + Z0) / CD); j++) {       // 横の縄
    const z = Z0 + CD * j, inside = j >= 0 && j <= ROWS, row = (a, b) => add(a, z, b, z);
    run(X0, X0 + W, inside ? nx : 4, row); run(-WIDE, X0, 3, row); run(X0 + W, WIDE, 3, row);
  }
  for (let i = -Math.floor((WIDE + X0) / CW); i <= COLS + Math.floor((WIDE + X0) / CW); i++) {     // 縦の縄
    const x = X0 + CW * i, inside = i >= 0 && i <= COLS, col = (a, b) => add(x, a, x, b);
    run(Z0, Z0 + Dp, inside ? nz : 4, col); run(-FAR, Z0, 5, col); run(Z0 + Dp, NEAR, 3, col);
  }
  return lineMesh(seg, wide, false);
}

function lineMesh(seg, wide, isCell) {
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = wide.length;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('seg', new THREE.InstancedBufferAttribute(new Float32Array(seg), 4));
  g.setAttribute('wide', new THREE.InstancedBufferAttribute(new Float32Array(wide), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, uW: { value: .05 }, uLift: { value: 0 }, uCell: { value: new THREE.Vector4(0, 0, 0, 0) }, uCol: { value: new THREE.Color('#ffffff') }, uSheet: { value: new THREE.Color('#ccd5e1') } },
    vertexShader: `${GLSL}
uniform vec3 uHit;uniform float uT,uFocal,uW,uDpr,uLift,uBand;uniform vec2 uRes;uniform vec4 uCell;
attribute vec4 seg;attribute float wide;varying float vD,vW,vK,vA,vY,vG,vF;
vec4 at(vec2 p){return projectionMatrix*viewMatrix*vec4(p.x,H(p)+uLift+min(rip(p),1.4)*.6,p.y,1.);}
void main(){
  vec4 s=seg;${isCell ? 's=uCell.xyxy+seg*uCell.zwzw;' : ''}
  vec4 A=at(s.xy),B=at(s.zw);
  // カメラの後ろにかかる線は、手前で切る
  float n=.25,cut=position.x;if(A.w<n&&B.w<n){gl_Position=vec4(2.,2.,2.,1.);return;}
  if(A.w<n){float k=(n-A.w)/(B.w-A.w);A=mix(A,B,k);cut=mix(k,1.,position.x);}
  else if(B.w<n){float k=(n-B.w)/(A.w-B.w);B=mix(B,A,k);cut=mix(0.,1.-k,position.x);}
  vec2 a=A.xy/A.w*uRes*.5,b=B.xy/B.w*uRes*.5,d=b-a;d/=max(length(d),1e-4);
  vec4 P=mix(A,B,position.x);vec2 q=mix(s.xy,s.zw,cut);
  vG=min(rip(q),1.4);vY=H(q);vK=smoothstep(0.,.16,uT-distance(q,uHit.xy)/uHit.z);
  float w=uFocal*uW*wide*(1.+vG*1.5)/P.w,mn=1.15*uDpr,gap=1.;
  ${isCell ? '' : `// 縄と縄の間が画面でつまる所は、そのぶん淡くする（地平が白くつぶれないように）
  vec2 o=abs(s.y-s.w)<1e-4?vec2(0.,${CD}):vec2(${CW},0.);vec4 Q=projectionMatrix*viewMatrix*vec4(q.x+o.x,vY,q.y+o.y,1.);
  if(Q.w>n)gap=clamp(length((Q.xy/Q.w-P.xy/P.w)*uRes*.5)/(4.6*uDpr),.04,1.);`}
  vF=smoothstep(24.,60.,P.w)*vK;                                      // 遠いほど、空の青に溶ける
  float sheet=step(abs(q.x),${(CW * COLS / 2 + .01).toFixed(3)})*step(abs(q.y),${(CD * ROWS / 2 + .01).toFixed(3)});   // 紙の外の線は、波が届くまで描かない
  vA=mix(sheet,clamp(w/mn,0.,1.)*gap*(1.-smoothstep(58.,112.,P.w))*(1.-smoothstep(uBand,uBand+1.,abs(q.y))),vK);
  w=min(mix(max(uDpr*wide,1.),max(w,mn),vK),uFocal*.03);
  vW=w*.5;vD=position.y*(vW+1.);
  vec2 px=mix(a,b,position.x)+vec2(-d.y,d.x)*vD+d*(position.x*2.-1.)*vW*.5;
  gl_Position=vec4(px/(uRes*.5)*P.w,P.z-.0005*P.w,P.w);}`,
    fragmentShader: `${QUIET}uniform vec3 uCol,uSheet,uFar;varying float vD,vW,vK,vA,vY,vG,vF;
void main(){
  float e=clamp(vW+.5-abs(vD),0.,1.),r=clamp(abs(vD)/max(vW,.5),0.,1.);
  vec3 c=mix(uCol,uFar,smoothstep(.35,1.,r)*.34*step(2.2,vW));        // 縄の丸み：縁をわずかに暗く
  c=mix(c,uFar,clamp(-vY*.05,0.,.34)*(1.-min(vG,1.)));c=mix(c,vec3(.20,.49,.87),vF*.9);
  gl_FragColor=vec4(mix(uSheet,c,vK),e*vA*quiet());if(gl_FragColor.a<.01)discard;}`
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/* ───────── 縄の結び目 ───────── */
export function makeKnots() {
  const p = []; for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) p.push(X0 + CW * i, Z0 + CD * j);
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = p.length / 2;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(p), 2));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: U,
    vertexShader: `${GLSL}
uniform vec3 uHit;uniform float uT,uFocal,uDpr,uBand;uniform vec2 uRes;attribute vec2 at;varying vec2 vQ;varying float vA;
void main(){
  float gl=min(rip(at),1.4);vec4 P=projectionMatrix*viewMatrix*vec4(at.x,H(at)+gl*.6,at.y,1.);
  float k=smoothstep(0.,.16,uT-distance(at,uHit.xy)/uHit.z),w=min(uFocal*.05*(1.+gl)/P.w,uFocal*.016);
  vA=k*smoothstep(1.2*uDpr,2.4*uDpr,w)*(1.-smoothstep(26.,48.,P.w))*(1.-smoothstep(uBand,uBand+1.,abs(at.y)));
  if(P.w<.3||vA<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
  vQ=position.xy;gl_Position=vec4(P.xy+position.xy*w/(uRes*.5)*P.w,P.z-.0006*P.w,P.w);}`,
    fragmentShader: `${QUIET}uniform vec3 uFar;varying vec2 vQ;varying float vA;
void main(){
  float a=(1.-smoothstep(.82,1.,length(vQ)))*vA*quiet();if(a<.01)discard;
  gl_FragColor=vec4(mix(vec3(1.),uFar,smoothstep(.55,1.,length(vQ-vec2(-.18,.22)))*.4),a);}`
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/* ───────── 光るマス：着地と指の力が、マス目ごとに光って持ち上がりながら外へ走る ───────── */
export function makeGlow() {
  const c = [], r = []; let s = 91; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let j = -14; j < ROWS + 8; j++) for (let i = -8; i < COLS + 8; i++) { c.push(X0 + CW * i, Z0 + CD * j); r.push(rnd()); }
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = r.length;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
  g.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(c), 2));
  g.setAttribute('rnd', new THREE.InstancedBufferAttribute(new Float32Array(r), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...U, uShade: { value: new THREE.Vector4(0, 0, 1, 1) }, uDark: { value: 0 } },
    vertexShader: `${GLSL}
uniform vec3 uHit;uniform float uT,uDark;uniform vec4 uShade,uPress;attribute vec2 cell;attribute float rnd;varying float vG,vS;varying vec2 vP;
void main(){
  vec2 S=vec2(${CW},${CD}),c=cell+S*.5,q=c+(position.xy-.5)*S*.93,n=abs(c-uShade.xy)/uShade.zw;
  float on=smoothstep(0.,.16,uT-distance(c,uHit.xy)/uHit.z);
  float g=rip(c)*(.55+.45*rnd)+uPress.w*(1.-smoothstep(uPress.z-.9,uPress.z+.5,distance(c,uPress.xy)))*(.62+.2*rnd);
  g=min(g,1.3)*on;vG=g;vS=uDark*on;vP=(q-uShade.xy)/uShade.zw;
  if(g<.02&&(vS<.02||max(n.x,n.y)>2.)){gl_Position=vec4(2.,2.,2.,1.);return;}
  gl_Position=projectionMatrix*viewMatrix*vec4(q.x,H(q)+g*.85,q.y,1.);}`,
    fragmentShader: `${QUIET}varying float vG,vS;varying vec2 vP;
void main(){
  float k=clamp(vG*.66,0.,.86),d=vS*(1.-smoothstep(0.,1.1,length(max(abs(vP)-.45,0.))));
  float a=max(k,d)*quiet();if(a<.01)discard;
  gl_FragColor=vec4(mix(vec3(.02,.13,.32),mix(vec3(.66,.84,1.),vec3(1.),min(vG,1.)),k/(k+d+.0001)),a);}`
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/* ───────── 白い紙のマス。波が届いたマスから青く光り、はがれて舞う ───────── */
export function makePaper(numbers, shadow) {
  const c = [], r = []; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { c.push(X0 + CW * i, Z0 + CD * j); r.push(rnd(), rnd(), rnd(), rnd()); }
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = c.length / 2;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
  g.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(c), 2));
  g.setAttribute('rnd', new THREE.InstancedBufferAttribute(new Float32Array(r), 4));
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...U, uNum: { value: numbers }, uReg: { value: new THREE.Vector4(0, 0, 1, 1) }, uSh: { value: shadow }, uShadow: { value: new THREE.Vector4(0, 0, 1, 0) } },
    vertexShader: `${GLSL}
uniform vec3 uHit;uniform float uT;uniform vec4 uReg;attribute vec2 cell;attribute vec4 rnd;varying vec2 vUv,vXZ;varying vec3 vN;varying float vY,vT;
mat3 rot(vec3 a,float t){float s=sin(t),c=cos(t),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void main(){
  vec2 S=vec2(${CW},${CD}),c=cell+S*.5,l=(position.xy-.5)*S,q=c+l;vXZ=q;vUv=(q-uReg.xy)/uReg.zw;
  float t=uT-distance(c,uHit.xy)/uHit.z-rnd.x*.08;vT=t;vec3 p;
  if(t<=0.){                                        // まだ紙：網に沿ってたわむ
    float e=.5,h=H(q);p=vec3(q.x,h,q.y);vN=normalize(vec3(h-H(q+vec2(e,0.)),e,h-H(q+vec2(0.,e))));vY=h;
  }else{                                            // はがれた：落ちた点の近くは下へ、遠くは舞い上がる
    vec3 ax=normalize(vec3(rnd.y-.5,(rnd.z-.5)*.7,rnd.w-.5)+.001);mat3 R=rot(ax,t*(3.+rnd.w*8.));
    float k=1.-smoothstep(.62,1.3,t),far=smoothstep(4.,8.5,distance(c,uHit.xy));
    vec2 away=normalize(c-uHit.xy+.001);
    p=vec3(c.x,H(c)*exp(-t*5.),c.y)+R*vec3(l.x,0.,l.y)*k;
    p.xz+=away*t*(2.+rnd.y*7.)*(1.+(1.-far)*.8);p.y+=t*mix(-9.,4.+rnd.z*13.,far)-15.*t*t;vN=R*vec3(0.,1.,0.);vY=0.;}
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D uNum,uSh;uniform vec4 uShadow;varying vec2 vUv,vXZ;varying vec3 vN;varying float vY,vT;
void main(){
  vec3 n=normalize(vN);bool f=gl_FrontFacing;float d=dot(f?n:-n,normalize(vec3(-.35,.78,.52)));
  vec3 c=mix(vec3(.55,.70,.94),vec3(1.),smoothstep(-.1,.74,d));c=mix(c,vec3(.30,.48,.80),clamp(-vY*.08,0.,.62));
  if(vT<=0.)c=mix(c,vec3(.50,.72,1.),smoothstep(-.13,0.,vT)*.85);     // 波の先頭で、マスが選ばれたように青く光る
  if(f&&vUv.x>0.&&vUv.x<1.&&vUv.y>0.&&vUv.y<1.)c*=texture2D(uNum,vec2(vUv.x,1.-vUv.y)).rgb;
  if(uShadow.w>0.&&vT<=0.){vec2 s=(vXZ-uShadow.xy)/vec2(uShadow.z,uShadow.z*.5)+.5;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)c=mix(c,vec3(.03,.13,.32),texture2D(uSh,vec2(s.x,1.-s.y)).a*uShadow.w);}
  gl_FragColor=vec4(c,1.);}`
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/* ───────── 選択中のマス（表計算の太枠）。網に沿ってたわむ ───────── */
export function makeCursor() {
  const s = [], w = [], n = 6;
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; s.push(a, 0, b, 0, a, 1, b, 1, 0, a, 0, b, 1, a, 1, b); w.push(1, 1, 1, 1); }
  const frame = lineMesh(s, w, true), u = frame.material.uniforms;
  u.uW.value = .12; u.uSheet.value = new THREE.Color('#0A4EA0'); u.uLift.value = .02;
  return { frame, cell: u.uCell.value };
}
