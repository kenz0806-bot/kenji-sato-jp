/* 紙を描く（WebGL2）。どの紙も「ある目の場所から見ると、決まった四角に見える」置き方だけを受け取る。
   MEN.tsukuru(canvas, 字の絵) → { kaku(絵の指示), okiru } ／ 使えなければ null
   MEN.te … 紙の計算（置き場所・当たり判定）。描画と同じ式を、JS の側でも使う */
(function () {
  'use strict';
  var R = Math.PI / 180;
  var MAX = 12;                                       // 1枚の紙に影を落とす相手の上限

  // ── 計算 ─────────────────────────────────
  // k: {x,y,w,h, d, yoko,tate, ex,ey,f}。n＝面の向き、K＝面の式の定数、c＝n·X
  function men(k) {
    var cp = Math.cos(k.tate * R), n = [Math.sin(k.yoko * R) * cp, Math.sin(k.tate * R), Math.cos(k.yoko * R) * cp];
    var mx = k.x + k.w / 2, my = k.y + k.h / 2, K = k.d * (n[0] * (mx - k.ex) + n[1] * (my - k.ey) - n[2] * k.f), dz = k.dz || 0;
    k.n = n; k.K = K; k.c = n[0] * k.ex + n[1] * k.ey + n[2] * (k.f + dz) + K;
    k.C = ten(k, .5, .5); var a = ten(k, 0, 0), b = ten(k, 1, 1), e = ten(k, 1, 0), g = ten(k, 0, 1);
    k.r = Math.max(kyori(k.C, a), kyori(k.C, b), kyori(k.C, e), kyori(k.C, g)); return k;
  }
  function ten(k, s, t) {                             // 紙の上の点（0〜1）の、空間での場所
    var vx = k.x + s * k.w - k.ex, vy = k.y + t * k.h - k.ey, l = k.K / (k.n[0] * vx + k.n[1] * vy - k.n[2] * k.f);
    return [k.ex + vx * l, k.ey + vy * l, k.f - k.f * l + (k.dz || 0)];
  }
  function kyori(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  // 見る人：me {x,y,f, yoko,tate, cx,cy,cz}。空間を (cx,cy,cz) のまわりに回して見る
  function mawari(m) {
    var a = m.yoko * R, b = m.tate * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    return [ca, 0, sa, sb * sa, cb, -sb * ca, -cb * sa, sb, cb * ca];   // 行ごと。横に回してから、縦に傾ける
  }
  function mawasu(r, m, p) { var x = p[0] - m.cx, y = p[1] - m.cy, z = p[2] - m.cz; return [m.cx + r[0] * x + r[1] * y + r[2] * z, m.cy + r[3] * x + r[4] * y + r[5] * z, m.cz + r[6] * x + r[7] * y + r[8] * z]; }
  function utsusu(r, m, p) { var q = mawasu(r, m, p), l = m.f / (m.f - q[2]); return [m.x + (q[0] - m.x) * l, m.y + (q[1] - m.y) * l, m.f - q[2]]; }
  // 画面の点 (x,y) に見えている、いちばん手前の紙
  function ataru(L, m, x, y) {
    var r = mawari(m), o = [m.x - m.cx, m.y - m.cy, m.f - m.cz], v = [x - m.x, y - m.y, -m.f];
    var g = function (a) { return [r[0] * a[0] + r[3] * a[1] + r[6] * a[2], r[1] * a[0] + r[4] * a[1] + r[7] * a[2], r[2] * a[0] + r[5] * a[1] + r[8] * a[2]]; };
    o = g(o); v = g(v); o = [o[0] + m.cx, o[1] + m.cy, o[2] + m.cz]; var best = null, bt = 1e9;
    L.forEach(function (k) {
      if (k.kie || !k.n) return; var u = k.n[0] * v[0] + k.n[1] * v[1] + k.n[2] * v[2], t = (k.c - k.n[0] * o[0] - k.n[1] * o[1] - k.n[2] * o[2]) / u; if (!(t > .02) || t > bt) return;
      var px = o[0] + v[0] * t, py = o[1] + v[1] * t, l = k.f / (k.f + (k.dz || 0) - o[2] - v[2] * t), s = (k.ex + (px - k.ex) * l - k.x) / k.w, w = (k.ey + (py - k.ey) * l - k.y) / k.h;
      if (l > 0 && s >= 0 && s <= 1 && w >= 0 && w <= 1) { bt = t; best = k; }
    }); return best;
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ── 影と紙の描き方 ────────────────────────────
  var VS = `#version 300 es
precision highp float;
in vec2 a; uniform vec4 uR,uM,uW; uniform vec3 uE,uN,uC,uG; uniform float uK,uDz,uSoto; uniform mat3 uT;
out vec3 vS; out vec3 vP; out float vD;
void main(){
  vec2 s=a; if(uSoto>0.) s=(a*(uR.zw+2.*uSoto)-uSoto)/uR.zw;
  vec3 v=vec3(uR.xy+s*uR.zw-uE.xy,-uE.z); float l=uK/dot(uN,v); vec3 P=vec3(uE.xy,uE.z+uDz)+v*l;
  vS=vec3(s*l,l); vP=P;
  vec3 Q=uC+uT*(P-uC); float D=uG.z-Q.z, w=D/uG.z; vD=D;
  vec2 x=uG.xy*w+Q.xy-uG.xy;                              // 画面の面での場所（×w）
  gl_Position=vec4((x.x-uW.x*w)/uW.z*2.-w,w-(x.y-uW.y*w)/uW.w*2.,(uM.x*D-uM.y)/uG.z,w);
}`;
  var FS = `#version 300 es
precision highp float;
in vec3 vS; in vec3 vP; in float vD; out vec4 o;
uniform vec4 uR,uJ,uH,uA,uHk; uniform float uOri; uniform vec3 uN,uL,uKu; uniform vec2 uZ; uniform sampler2D uMoji,uSen; uniform float uSoto,uKage;
uniform int uX; uniform vec4 uO1[${MAX}],uO2[${MAX}]; uniform vec4 uO3[${MAX}];
float sm(float x){x=clamp(.5+.5*x,0.,1.);return x*x*(3.-2.*x);}
float hako(vec2 p,vec2 b,float s){return sm(p.x/s)*sm((b.x-p.x)/s)*sm(p.y/s)*sm((b.y-p.y)/s);}
float ji(vec2 t,float ko){                                  // 大きく見えるときは、なめらかに補う
  float c=texture(uMoji,t,-.8).r; if(ko<=0.) return c;
  vec2 n=vec2(textureSize(uMoji,0)), x=t*n-.5, f=fract(x), i=x-f, f2=f*f, f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, g0=w0+w1, g1=w2+w3, a=(i-.5+w1/g0+0.)/n, b=(i+1.5+w3/g1)/n;
  float k=g0.y*(g0.x*textureLod(uMoji,vec2(a.x,a.y),0.).r+g1.x*textureLod(uMoji,vec2(b.x,a.y),0.).r)+g1.y*(g0.x*textureLod(uMoji,vec2(a.x,b.y),0.).r+g1.x*textureLod(uMoji,vec2(b.x,b.y),0.).r);
  return mix(c,k,ko);
}
void main(){
  vec2 s=vS.xy/vS.z, z=uR.zw, p=s*z;
  if(uSoto>0.){                                             // 何もない空間へ落ちる、淡い影
    float a=.30*hako(p-vec2(20.,44.)*uA.w,z,54.*uA.w+4.)+.20*hako(p-vec2(8.,18.)*uA.w,z,20.*uA.w+3.)+.12*hako(p-vec2(2.,4.)*uA.w,z,6.);
    a*=uA.z; o=vec4(vec3(.243,.282,.541)*a,a); return;
  }
  vec2 pp=fwidth(p); vec2 e=min(p,z-p)/max(pp,1e-4);
  vec2 sumi2=vec2(z.x-p.x,p.y); float ori=(sumi2.x+sumi2.y-uOri)/max(pp.x+pp.y,1e-4); if(uOri>0.&&ori<-.6) discard;   // 読んだ紙は、右上の角が折れている
  float katamuki=dot(uN,normalize(vec3(-.50,-.72,.62)));    // 面の向きで、わずかに明るさが違う
  vec3 kami=mix(vec3(.914,.924,.963),vec3(1.),smoothstep(.10,.66,katamuki));
  float sen=texture(uSen,p/256.).r-.5; kami+=sen*.022;
  // 字
  vec2 u=uJ.xy+(p-uA.xy)/uH.w, m=(u-uJ.xy)/uJ.zw; vec2 t=(u-uH.xy)/uZ;
  float g=0.; if(uH.z>0.){
    float bai=1./max(fwidth(t.x)*float(textureSize(uMoji,0).x),1e-4), ko=smoothstep(1.2,2.4,bai), c=ji(t,ko); g=mix(c,clamp((c-.5)/max(fwidth(c),.004)+.5,0.,1.),ko);
    vec2 q=step(vec2(0.),m)*step(m,vec2(1.))*step(vec2(0.),t)*step(t,vec2(1.)); g*=q.x*q.y*uH.z;
  }
  vec3 sumi=vec3(.082,.086,.114)+sen*.03;
  vec3 k=mix(kami,sumi,g);
  // ほかの紙が落とす影
  float ka=1.,hi=1.;
  for(int i=0;i<uX;i++){
    // 光は1点から来る。遠く離れた紙ほど、影は広く淡い
    vec4 n=uO1[i]; vec3 v=uL-vP; float T=(n.w-dot(n.xyz,vP))/dot(n.xyz,v); if(T<.0012||T>.985) continue;
    vec3 X=vP+v*T; vec4 r=uO2[i],E=uO3[i]; float l=E.z/(E.z+E.w-X.z); if(l<0.) continue;
    vec2 q=E.xy+(X.xy-E.xy)*l-r.xy;
    ka*=1.-hako(q,r.zw,(2.5+uHk.x*T)*l)*uHk.z;
    hi*=1.-hako(q,r.zw,(10.+uHk.y*T)*l)*uHk.w;
  }
  float kk=1.-(1.-ka*hi)*uKage; k*=mix(vec3(.40,.445,.68),vec3(1.),kk);
  // 縁：左と上に光、右と下に影。ごく細い
  float hl=max(1.-e.x,0.)*step(p.x,z.x*.5)+max(1.-e.y,0.)*step(p.y,z.y*.5), dl=max(1.-e.x,0.)*step(z.x*.5,p.x)+max(1.-e.y,0.)*step(z.y*.5,p.y);
  k=mix(k,vec3(1.),min(hl,1.)*.55); k*=1.-min(dl,1.)*.13;
  if(!gl_FrontFacing) k=vec3(.855,.875,.930)*mix(vec3(.6,.64,.82),vec3(1.),kk)+sen*.02;
  if(uOri>0.){ float hida=step(sumi2.x,uOri)*step(sumi2.y,uOri); vec2 kg=(sumi2-uOri)/uOri; k*=mix(vec3(1.),vec3(.70,.74,.90),(1.-hida)*smoothstep(.62,0.,max(kg.x,kg.y))); k=mix(k,mix(vec3(.93,.94,.975),vec3(.74,.77,.88),clamp((sumi2.x+sumi2.y-uOri)/uOri,0.,1.)),hida); k=mix(uKu,k,clamp(ori+.6,0.,1.)); }
  k=mix(k,uKu,uA.z);                                        // 遠いほど、空間の色に溶ける
  o=vec4(k,1.)*uA.w;
}`;

  function tsukuru(cv, zu) {
    var gl; try { gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }); } catch (e) { gl = null; }
    if (!gl) return null;
    var S = { gl: gl }, U = {}, pr, tex = {}, X0 = null, taiho = gl.getExtension('EXT_texture_filter_anisotropic');
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('men: ' + gl.getShaderInfoLog(x)); return x; }
    function okiru() {
      pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('men: ' + gl.getProgramInfoLog(pr));
      gl.useProgram(pr); U = {}; for (var i = 0, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i < n; i++) { var a = gl.getActiveUniform(pr, i); U[a.name.replace('[0]', '')] = gl.getUniformLocation(pr, a.name); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      // 紙の繊維。いつも同じ模様
      var N = 256, D = new Uint8Array(N * N), A = new Float32Array(N * N), r = 7, rnd = function () { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
      for (i = 0; i < 2600; i++) { var x = rnd() * N, y = rnd() * N, th = rnd() * 6.28, le = 6 + rnd() * 22, v = (rnd() - .5) * 1.1, bend = (rnd() - .5) * .08; for (var j = 0; j < le; j++) { x += Math.cos(th); y += Math.sin(th); th += bend; A[((y | 0) & 255) * N + ((x | 0) & 255)] += v; } }
      for (i = 0; i < N * N; i++) D[i] = Math.max(0, Math.min(255, 128 + A[i] * 62 + (rnd() - .5) * 26));
      tex.sen = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.sen); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, D); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      moji(zu); gl.uniform1i(U.uMoji, 0); gl.uniform1i(U.uSen, 1);
      gl.frontFace(gl.CW); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    }
    function moji(c) {
      zu = c; if (tex.moji) gl.deleteTexture(tex.moji); tex.moji = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.moji); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (taiho) gl.texParameterf(gl.TEXTURE_2D, taiho.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    S.moji = moji;
    okiru();
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); S.neta = true; }); cv.addEventListener('webglcontextrestored', function () { S.neta = false; tex = {}; okiru(); if (S.modotta) S.modotta(); });

    var b1 = new Float32Array(MAX * 4), b2 = new Float32Array(MAX * 4), b3 = new Float32Array(MAX * 4);
    /* z: { W,H 画面の大きさ, X,Y 画面の左上の文書座標, me 見る人, L 紙の並び, hikari 光の場所, kage [芯のぼけ,外のぼけ,芯の濃さ,外の濃さ], kukan 空間の色, moji {mx,my,mw,mh} }
       紙1枚: men() の値＋ { a:[x,y,w,h] 刷られている字の範囲, ox,oy,kb 字の置き方, sumi 字の濃さ, kiri 霧, yuka 空間へ落ちる影, taka その高さ, ori 角の折れ } */
    S.kaku = function (z) {
      if (S.neta) return; var me = z.me, L = z.L, T = mawari(me), li = z.hikari, h4 = z.kage || [150, 560, .40, .26], near = me.f * .04, far = me.f * 14;
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(U.uM, (far + near) / (far - near), 2 * far * near / (far - near), 0, 0); gl.uniform4f(U.uW, z.X, z.Y, z.W, z.H);
      gl.uniform3f(U.uC, me.cx, me.cy, me.cz); gl.uniform3f(U.uG, me.x, me.y, me.f); gl.uniformMatrix3fv(U.uT, true, T); gl.uniform3fv(U.uL, li); gl.uniform3fv(U.uKu, z.kukan); gl.uniform2f(U.uZ, z.moji.mw, z.moji.mh);
      var i, k, V = []; for (i = 0; i < L.length; i++) { k = L[i]; if (k.kie) continue; men(k); var q = mawasu(T, me, k.C); k.D = me.f - q[2]; if (k.D + k.r < near) continue; var l = me.f / Math.max(near, k.D - k.r * .5), sx = me.x + (q[0] - me.x) * l, sy = me.y + (q[1] - me.y) * l, rr = k.r * l * 1.1; k.mie = !(sx + rr < z.X || sx - rr > z.X + z.W || sy + rr < z.Y || sy - rr > z.Y + z.H); V.push(k); }
      var one = function (k, soto) {
        gl.uniform4f(U.uR, k.x, k.y, k.w, k.h); gl.uniform3f(U.uE, k.ex, k.ey, k.f); gl.uniform3fv(U.uN, k.n); gl.uniform1f(U.uK, k.K); gl.uniform1f(U.uDz, k.dz || 0); gl.uniform1f(U.uSoto, soto);
      };
      // 空間へ落ちる影を、いちばん奥に
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); V.forEach(function (k) { if (!(k.yuka > .004) || !k.mie) return; one(k, 130); gl.uniform4f(U.uA, 0, 0, k.yuka, k.taka === undefined ? 1 : k.taka); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.uniform1f(U.uKage, 1); gl.uniform4f(U.uHk, h4[0], h4[1], h4[2], h4[3]);
      V.sort(function (a, b) { return a.D - b.D; }).forEach(function (k) {
        if (!k.mie) return; one(k, 0); var n = 0, C = [];
        if (!k.hitori) for (i = 0; i < V.length; i++) { var o = V[i]; if (o === k || o.hitori) continue; var vx = li[0] - k.C[0], vy = li[1] - k.C[1], vz = li[2] - k.C[2], le = Math.hypot(vx, vy, vz), dx = o.C[0] - k.C[0], dy = o.C[1] - k.C[1], dz = o.C[2] - k.C[2], t = (dx * vx + dy * vy + dz * vz) / le; if (t < -.35 * (k.r + o.r) || t > le + o.r) continue;
          var u = clamp01(t / le), s = Math.hypot(dx - u * vx, dy - u * vy, dz - u * vz) - k.r * (1 - u) - o.r - 20 - h4[1] * u * .8; if (s < 0) C.push([Math.max(t, 0) + s * .4, o]); }
        if (C.length > MAX) C.sort(function (a, b) { return a[0] - b[0]; });
        for (; n < C.length && n < MAX; n++) { var p = C[n][1], j = n * 4; b1[j] = p.n[0]; b1[j + 1] = p.n[1]; b1[j + 2] = p.n[2]; b1[j + 3] = p.c; b2[j] = p.x; b2[j + 1] = p.y; b2[j + 2] = p.w; b2[j + 3] = p.h; b3[j] = p.ex; b3[j + 1] = p.ey; b3[j + 2] = p.f; b3[j + 3] = p.dz || 0; }
        gl.uniform1i(U.uX, n); if (n) { gl.uniform4fv(U.uO1, b1); gl.uniform4fv(U.uO2, b2); gl.uniform4fv(U.uO3, b3); }
        gl.uniform4f(U.uJ, k.a[0], k.a[1], k.a[2], k.a[3]); gl.uniform4f(U.uH, z.moji.mx, z.moji.my, k.sumi === undefined ? 1 : k.sumi, k.kb); gl.uniform4f(U.uA, k.ox || 0, k.oy || 0, k.kiri || 0, 1); gl.uniform1f(U.uOri, k.ori || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    };
    return S;
  }
  // 字の輪郭（svg）を、描画に使う1枚の絵にする。墨の所が白
  function ji(d, w, h, haba) { var c = document.createElement('canvas'); c.width = haba; c.height = Math.round(haba * h / w); var g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(haba / w, c.height / h); g.fillStyle = '#fff'; g.fill(new Path2D(d)); return c; }
  window.MEN = { tsukuru: tsukuru, ji: ji, te: { men: men, ten: ten, mawari: mawari, utsusu: utsusu, ataru: ataru } };
})();
