/* 最初の画面の動き：床が1日ずつ下りて、水が入る。3秒で着き、水面はもう3秒で静まる */
(() => {
  'use strict';
  const D = document, H = D.querySelector('.t-hero'), owari = () => { window.__ready = true; };
  if (!H) return owari();
  const ga = H.querySelector('.t-ga'), ike = H.querySelector('.t-ike'), mizu = H.querySelector('.t-mizu');
  const nashi = () => { H.classList.remove('t-on'); H.classList.add('t-nashi'); owari(); };
  const gl = ga.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) });
  if (!gl) return nashi();

  const V = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
  const F = `#version 300 es
precision highp float;
uniform vec4 uP;            // 水の所：左・上・幅・高さ
uniform vec2 uS;            // 日陰の左の縁、目地の太さ
uniform vec3 uW;            // 小さな字の所：日付の行の高さ、本文の上端・右端
uniform float uY,uK,uC,uZ;  // 画面の高さ、タイル1枚、1マス、着いた深さ
uniform float uF,uT,uA;     // 水の縁、水の時計、水面の揺れ
uniform float uD[5];        // 1日ごとの床の深さ
uniform sampler2D uJ;       // 底の字
out vec4 o;
const vec3 YUKA=vec3(.9686,.9569,.9490),MEJI=vec3(.941,.918,.902),KAGE=vec3(.9412,.8471,.8078),KON=vec3(.043,.165,.22);
const float USUI=.2;      // 床が下りる前の、底の字の濃さ
float ra(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float fuka(float i){return i<0.||i>4.?0.:uD[int(i)];}
vec3 iro(float z){return exp(-vec3(.4526,.0767,.0083)*z/uZ);}
float sen(vec2 q,float k){vec2 g=abs(fract((q-uS.y*.5)/k+.5)-.5)*k;return 1.-smoothstep(uS.y*.5-.35,uS.y*.5+.65,min(g.x,g.y));}
// 水面の傾きと曲がり
void nami(vec2 u,out vec2 g,out vec3 h){
  g=vec2(0);h=vec3(0);
  for(float i=0.;i<8.;i++){
    float w=2.399963*i+.4,n=6.2832*(1.25+1.6*fract(i*.618034+.2));vec2 k=vec2(cos(w),sin(w));
    float s=n*dot(k,u)+uT*(.5+.09*n)+i*i*1.3;
    g+=k*cos(s)/n;h-=vec3(k.x*k.x,k.x*k.y,k.y*k.y)*sin(s);
  }
}
// 水面で曲がった日の光が、底で集まる明るさ
float ami(vec2 u,float b){
  vec2 g,p=u;vec3 h;
  nami(p,g,h);p=u-b*g;nami(p,g,h);p=u-b*g;nami(p,g,h);
  return 1./(abs((1.+b*h.x)*(1.+b*h.z)-b*b*h.y*h.y)+.2);
}
vec3 yuka(vec2 a,vec2 p){
  vec2 t=floor(a/uK),m=a-t*uK;
  // 小さな字のうしろは、目地を引かない
  float n=max(smoothstep(-uW.x-uK*.5,-uW.x,a.y)*step(a.y,0.),smoothstep(uW.y,uW.y+uK*.6,a.y)*(1.-smoothstep(uW.z-uK*.5,uW.z,a.x)));
  vec3 c=mix(YUKA*(1.+.018*(ra(t)-.5)*(1.-n)),MEJI,step(min(m.x,m.y),uS.y)*(1.-n));
  c*=mix(vec3(1),KAGE/YUKA,smoothstep(-1.5,1.5,p.x-uS.x));
  vec2 q=max(-a,a-uP.zw);float d=max(q.x,q.y),e=min(fuka(clamp(floor(a.x/uC),0.,4.))/(uZ*.16),1.);
  if(d<0.&&a.y<uC)c=mix(c,KON,USUI*texture(uJ,a/vec2(uC*5.,uC)).a);
  if(d>0.){c=mix(c,c*vec3(.80,.94,.97),.22*e*exp(-d/(uC*.13)));c=mix(c,vec3(.55,.66,.70),e*(1.-smoothstep(uS.y*1.2,uS.y*1.2+1.,d)));}
  return c;
}
vec3 naka(vec2 a){
  vec2 u=a/uC,g;vec3 h;nami(u,g,h);
  float f=uF+uC*(.11*sin(u.y*1.9+.8)+.04*sin(u.y*4.7+2.))-a.x,w=smoothstep(0.,uK*.5,f);
  vec2 b=clamp(a-g*uC*uA*w,vec2(.5),uP.zw-.5);
  // 真上の目から、床の下へ
  vec2 v=(b-vec2(2.5,.5)*uC)/(uZ*11.5);v+=step(abs(v),vec2(1e-6))*1e-6;
  float i=floor(b.x/uC),z=fuka(i),x=(uC*(i+step(0.,v.x))-b.x)/v.x,men=0.;
  if(x<z){float n=i+sign(v.x),d=fuka(n);if(d<x){z=x;men=1.;}else{z=d;i=n;}}
  float y=((v.y<0.?0.:uP.w)-b.y)/v.y;if(y<z){z=y;men=2.;}
  vec2 q=b+v*z;
  vec3 c=YUKA,k;float s=1.,j,t=0.;
  if(men<.5){
    // 右の、少し手前からの低い日。となりの床と壁が影を落とす
    float r=(uC*(i+1.)-q.x-g.x*uC*.06)/.8,m=1.2+uS.y*.6+r*.03;
    s=1.-smoothstep(-m,m,z-r-fuka(i+1.));s*=1.-smoothstep(-m,m,z-(uP.w-q.y)/.2);
    j=sen(q,uK);c*=1.+.03*(ra(floor(q/uK))-.5);
    float l=mix(.863,.935+.085*min(ami((q+vec2(.8,.2)*z)/uC,.36*z/uZ),3.4),s);
    // 底の字と、コースの線
    t=(q.y<uC?texture(uJ,q/vec2(uC*5.,uC)).a:0.)*mix(USUI,1.,smoothstep(0.,uZ*.5,z));float e=uP.w-uC*.62,x0=abs(q.x-(i+.5)*uC);
    float n=e-uC*1.36>uC*.3?smoothstep(.8,-.8,max(x0-uC*.036,max(uC*1.36-q.y,q.y-e))):0.;
    n=max(n,e-uC*1.36>uC*.3?smoothstep(.8,-.8,max(x0-uC*.2,max(e-uC*.072-q.y,q.y-e))):0.);
    k=mix(mix(mix(c,c*vec3(.84,.90,.92),j),vec3(.10,.40,.50),n*.9),KON,t)*l*iro(z);k+=vec3(.012,.035,.04)*z/uZ;
  }else{
    j=.45*sen(vec2(men<1.5?q.y:q.x,uK*.5),uK);
    s=men<1.5?(v.x>0.?.78:1.03):(v.y>0.?.84:.98);k=mix(c,c*vec3(.86,.91,.93),j)*s*iro(z);
  }
  // 水がまだ来ていない所は、乾いたタイル。目地から先に濡れる
  vec3 n=mix(mix(c,MEJI,j)*(men<.5?mix(.90,1.,s):s*.98),KON,t*.9);n=mix(n,vec3(.62,.87,.93),.75*j*smoothstep(0.,uK*2.,f+uC*.24));
  return mix(n,k,w)+.10*exp(-f*f/(uK*uK*.10));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uY-gl_FragCoord.y),a=p-uP.xy;
  bool n=a.x>=0.&&a.y>=0.&&a.x<uP.z&&a.y<uP.w;
  o=vec4(n&&fuka(floor(a.x/uC))>.4?naka(a):yuka(a,p),1);
}`;
  const P = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); gl.attachShader(P, x); }
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return nashi();
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['uP', 'uS', 'uW', 'uY', 'uK', 'uC', 'uZ', 'uF', 'uT', 'uA', 'uD', 'uJ']) U[n] = gl.getUniformLocation(P, n);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);

  // 置き場所は、画面の組み方（CSS）から測る
  const tate = matchMedia('(max-width:900px)'); let C = 0, Z = 0;
  const hakaru = (arasa = 1) => {
    const h = H.getBoundingClientRect(), i = ike.getBoundingClientRect(), t = tate.matches, c = i.width / 5, k = c / (t ? 5 : 12);
    let r = Math.min(devicePixelRatio || 1, t ? 3 : 2); r = Math.min(r, Math.sqrt(6e6 / (h.width * h.height))) * arasa;
    const W = Math.round(h.width * r), T = Math.round(h.height * r); if (ga.width !== W || ga.height !== T) { ga.width = W; ga.height = T; } gl.viewport(0, 0, W, T);
    const x = Math.round((i.left - h.left) * r), y = Math.round((i.top - h.top) * r), K = k * r; C = c * r; Z = C * .9375;
    const nagasa = t ? Math.floor(i.height / k + .02) * K : i.height * r + C * 2;
    gl.uniform4f(U.uP, x, y, C * 5, nagasa); gl.uniform1f(U.uY, T); gl.uniform1f(U.uK, K); gl.uniform1f(U.uC, C); gl.uniform1f(U.uZ, Z);
    gl.uniform2f(U.uS, t ? W - 8 * r : x + C * 5 + Math.max(K * 6, 68 * r), Math.max(1, Math.round(r * .75))); gl.uniform3f(U.uW, K * (t ? 3 : 5), t ? nagasa + K * .4 : C, t ? 1e6 : 0);
    // 底の字。床の字と同じ大きさ・同じ高さ
    const j = D.createElement('canvas'), q = j.getContext('2d'), s = getComputedStyle(mizu); j.width = Math.ceil(C * 5); j.height = Math.ceil(C);
    q.font = `${s.fontWeight} ${parseFloat(s.fontSize) * r}px ${s.fontFamily}`; q.textAlign = 'center'; const m = q.measureText('連'), oy = C / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    [...mizu.textContent].forEach((x, n) => q.fillText(x, C * (n + .5), oy)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, j);
  };

  const hasami = x => Math.max(0, Math.min(1, x)), maru = (a, b, x) => { x = hasami((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // 下り方：cubic-bezier(.30,0,.10,1)
  const oriru = x => { if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, s = .5; for (let n = 0; n < 18; n++) { s = (a + b) / 2; (3 * s * (1 - s) * (1 - s) * .30 + 3 * s * s * (1 - s) * .10 + s * s * s < x) ? a = s : b = s; } return 3 * s * s * (1 - s) + s * s * s; };
  const HAJIME = .3, ZURE = .28, NAGASA = 1.58, SHIZUMARU = 6; let ima = 0;
  const kaku = t => {
    ima = t; const u = hasami((t - 3) / 3);
    gl.uniform1fv(U.uD, [0, 1, 2, 3, 4].map(i => Z * oriru((t - HAJIME - ZURE * i) / NAGASA)));
    gl.uniform1f(U.uF, C * Math.min(6, (t - HAJIME - .12) / ZURE)); gl.uniform1f(U.uT, Math.min(t, 3) + 3 * (u - u * u / 2)); gl.uniform1f(U.uA, .055 + .10 * (1 - maru(1.2, 3.2, t)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  ga.addEventListener('webglcontextlost', nashi);

  const s = getComputedStyle(mizu), moji = Promise.race([D.fonts.load(`${s.fontWeight} 100px ${s.fontFamily}`, mizu.textContent), new Promise(r => setTimeout(r, 1300))]).catch(() => {});
  moji.then(() => {
    // もう字が出ているとき（動きを止めている・読み込みが遅れた）は、着いた姿から
    const ugoku = (!window.KS || !window.KS.ugoki || window.KS.ugoki()) && getComputedStyle(mizu).opacity < .5;
    hakaru(); kaku(ugoku ? 0 : SHIZUMARU); H.classList.add('t-on');
    new ResizeObserver(() => { hakaru(); kaku(ima); }).observe(H);
    if (!ugoku) return owari();
    const t0 = performance.now(); let n = 0, ara = false;
    const koma = () => {
      const t = (performance.now() - t0) / 1000;
      if (++n === 5 && t > .5) { ara = true; hakaru(.6); }                         // 描くのが遅い端末は、動く間だけ粗く
      if (t < SHIZUMARU) { kaku(t); requestAnimationFrame(koma); } else { if (ara) hakaru(); kaku(SHIZUMARU); owari(); }
    };
    requestAnimationFrame(koma);
  });
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
