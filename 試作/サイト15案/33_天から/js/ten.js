/* 空を刷る。明るさと面の向きだけを、ある1点から出る線の「太さ」に変える（WebGL2・1枚の板に1回描くだけ・部品なし）
   const s = Ten.hajime(器, 値)      器は <div class="sora">（大きさは CSS）。値の意味は kata/kimari.md の「空の値」
   s.kaeru(値) 値を替える　s.susumu(秒) 手で進める　s.okuru(px) 縦の送り　s.noboru() 昇って、また降りる　s.iro(0〜1) 線がほどけて色になる　s.owari() しまう
   動いている間だけ描き、止まったら描かない。WebGL2 が無いときは false を返す（焼いた1枚が見えたまま） */
(function () {
  'use strict';
  var D = document, KOKO = ((D.currentScript && D.currentScript.src) || '').replace(/[?#].*$/, '').replace(/js\/[^\/]*$/, '');
  // 雲の版木。1枚に6つ（左・上・幅・高さ）
  var KUMO = { W: 1587, H: 1227, e: { umi: [0, 0, 1500, 330], nori: [0, 334, 900, 510], migi: [944, 334, 640, 540], chigire: [1150, 892, 320, 150], hidari: [0, 892, 660, 330], oku: [664, 892, 480, 250] } };
  var HITO = { W: 870, H: 1158 }, NL = 16, NH = 10;
  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 uR,uC,uAk,uAh,uAm;                              // 器・天の1点・版木1枚の大きさ（雲・人・物）
uniform float uS,uT,uMa,uUe,uYk,uFr,uFw,uIro,uAwa;           // 画素比・単位・線の間隔・版の上の端・基準の高さ・刷り進み・その幅・色・空の線の濃さ
uniform vec4 uKa,uPt,uShiro;                                 // 近くと遠くの濃さ・光の大きさ・種／触れている所／文字を置く白
uniform int uNh,uNl;
uniform vec4 uH[${NH}],uP[${NL}],uB[${NL}],uA[${NL}],uO[${NL}],uQ[${NL}];
uniform sampler2D tK,tH,tM,tI;
out vec4 o;
const vec3 KAMI=vec3(250.,250.,247.)/255.,SUMI=vec3(18.,34.,62.)/255.;
float sat(float x){return clamp(x,0.,1.);}
float ran(float a){return fract(abs(sin(a*889.7+11.7))*43758.5453);}
float mura(float b,float t){                                 // 線の束ごとの、濃い薄い
  float s=0.;s+=.50*sin(b*9.7+t*1.7)*sin(b*3.2+t*2.9);s+=.32*sin(b*23.7+t*4.1)*sin(b*8.6+t);s+=.22*sin(b*58.+t*2.3)*sin(b*21.5+t*5.3);s+=.14*sin(b*129.+t)*sin(b*47.+t*3.7);return s;}
vec3 ika(sampler2D t,vec2 at,vec2 q){vec2 z=2.*at;return vec3(texture(t,q/z).r,texture(t,(q+vec2(at.x,0.))/z).r,texture(t,(q+vec2(0.,at.y))/z).r);}
vec2 de(sampler2D t,vec2 at,vec2 q){vec2 z=2.*at,k=floor(at/3.);vec2 c=clamp(q/3.,vec2(.6),k-.6);return vec2(texture(t,(at+c)/z).r,texture(t,(at+vec2(k.x,0.)+c)/z).r);}
float hon(float w,float u,float h,float aa,float wm,float r,float p,float hs){  // 線1本。細くなりきった所は、線→破線→点→紙の白
  w=w*(1.+.16*(h-.5))-.022*h;float s0=sat((w-u)/aa+.5)*sat(w/.012);if(hs<.01)return s0;
  float we=max(w,wm),du=sat(w/wm),a=abs(fract(r/p+h*7.3)-.5)*2.;return mix(s0,sat((we-u)/aa+.5)*sat((du-a)*p*.5*uS+.5)*step(.004,w),hs);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y*uS-gl_FragCoord.y)/uS;
  if(p.y<uUe){o=vec4(0.);return;}
  vec2 d=p-uC;float r=length(d)+1e-3,t=atan(d.x,d.y),rr=r+uC.y+.18*uT;
  float b=uC.x+d.x/max(d.y,1.)*(uYk-uC.y),bt=b/uT,sj=mura(bt,uKa.w);
  float hik=0.;for(int i=0;i<uNh;i++){vec4 h=uH[i];float j=b+sj*h.z*1.1;hik=max(hik,smoothstep(h.x-h.z,h.x+h.z,j)*smoothstep(h.y+h.z,h.y-h.z,j)*h.w);}
  float too=smoothstep(.21,1.,rr/uT),kage=mix(uKa.x,uKa.y,too)*(1.+.30*sj)*(1.-hik),r1=uKa.z*uT*(1.+.42*sj+.22*sin(bt*7.5+1.3+uKa.w));
  float I=1.-kage*smoothstep(r1*.62,r1*1.9,rr),K=0.,A=0.,V=0.,E=0.,M=.5,HS=0.,ia=0.;vec2 iu=vec2(0.);
  for(int i=0;i<uNl;i++){
    vec4 P=uP[i],B=uB[i],O=uO[i],Q=uQ[i];
    if(Q.x>0.){                                              // 綱。天の1点からの、まっすぐな1本
      vec2 v=P.xy-uC;float L=length(v);v/=L;float al=dot(d,v),yo=d.x*v.y-d.y*v.x,hw=Q.x*.5;
      if(al<L+1.&&abs(yo)<hw+1.){float m=sat((hw-abs(yo))*uS+.5),k=max(sat((abs(yo)-hw+1.15)*uS),step(fract((al+yo*1.5)/(Q.x*1.45)),.36));I=mix(I,1.,m);K=mix(K,k,m);V*=1.-m;E*=1.-m;A=max(A,m);HS*=1.-m;}
    }
    vec2 q=p-P.xy;q=vec2(B.z*q.x-B.w*q.y,B.w*q.x+B.z*q.y);vec2 u=q/P.zw+B.xy;
    if(u.x<=.0016||u.y<=.0016||u.x>=.9984||u.y>=.9984)continue;
    if(O.y<0.)u.x=1.-u.x;
    vec2 g=uA[i].xy+u*uA[i].zw;vec3 z;vec2 w;float a,bai=P.z/uA[i].z;
    if(O.x<.5){z=ika(tK,uAk,g);a=smoothstep(.35,.65,z.z);if(a<=0.)continue;w=(de(tK,uAk,g)-.5)*2.*O.w;}
    else if(O.x<1.5){z=ika(tH,uAh,g);vec2 e2=vec2(0.,uAh.y),z2=2.*uAh;float q1=3.2;a=smoothstep(.16,.86,(z.z*2.+texture(tH,(g+vec2(q1,0.)+e2)/z2).r+texture(tH,(g-vec2(q1,0.)+e2)/z2).r+texture(tH,(g+vec2(0.,q1)+e2)/z2).r+texture(tH,(g-vec2(0.,q1)+e2)/z2).r)/6.);if(a<=0.)continue;w=(de(tH,uAh,g)-.5)*vec2(160.,320.)*P.w/1920.;}
    else{z=ika(tM,uAm,g);a=smoothstep(.35,.65,z.z);if(a<=0.)continue;w=(de(tM,uAm,g)-.5)*2.*O.w;}
    if(O.y<0.)w.x=-w.x;
    if(O.x<.5||O.x>1.5){z.y=sat(.5+(z.y-.5)*8.*bai*uS);float ne=1.-.20*smoothstep(.33,1.25,rr/uT);z.x=clamp(1.-(1.-z.x)*(2.-ne),.10,1.);z.x+=O.z*(1.-z.x);z.y*=1.-O.z*.75;}
    else{z.x+=O.z*(1.-z.x)*smoothstep(.2,.55,z.x);ia=mix(ia,1.,a);iu=u;}
    if(O.x<.5||O.x>1.5)ia*=1.-a;
    I=mix(I,z.x,a);K=mix(K,z.y,a);V=mix(V,w.x,a);E=mix(E,w.y,a);A=max(A,a);if(a>.5){M=Q.z;HS=Q.y;}
  }
  if(uPt.z>.004){vec2 e=(p-uPt.xy)/uPt.w;float g=uPt.z*exp(-dot(e,e));I+=(1.-I)*g*.72;V+=e.x*g*16.;E+=e.y*g*10.;K*=1.-g*.35;}
  float ds=smoothstep(uShiro.x,uShiro.y,p.y)*smoothstep(uShiro.z,uShiro.z+40.,p.x)*smoothstep(uShiro.w,uShiro.w-40.,p.x);I=mix(I,1.,ds);K*=1.-ds;
  // 線：離れるほど、1本が2本に分かれる。だから間隔はいつも同じくらい
  float tt=t+V/r,f=log2(max(r,uMa*4.)/uMa),oc=floor(f);f-=oc;
  float n=exp2(oc)*M,mm=uMa/M*exp2(f),ph=tt*n,k=round(ph),u=abs(ph-k)*2.,g=smoothstep(.25,1.,f),ka=round(ph-.5)+.5,h1=ran(k/n),h2=ran(ka/n);
  float dk=sat(1.-I),aa=1./(mm*.5*uS),wm=min(.62/(mm*uS),.5),pp=uMa*2.6/sqrt(M);
  float s1=sat((uFr*(.80+.26*h1)-rr)/uFw),s2=sat((uFr*(.80+.26*h2)-rr)/uFw),w1=dk/(1.+g);
  float s=max(hon(w1*s1,u,h1,aa,wm,r,pp,HS),hon(w1*g*s2,1.-u,h2,aa,wm,r,pp,HS));
  float mc=uMa/sqrt(M)*1.12,v=abs((r+E)/mc-round((r+E)/mc))*2.,d2=smoothstep(.56,1.,dk)*.66*s1;s=max(s,sat((d2-v)*mc*.5*uS+.5)*step(.03,d2));
  float kf=smoothstep(0.,1.,(uFr*.86-rr)/uFw);K*=kf;A*=kf;
  float cf=ia>0.?smoothstep(0.,1.,(uIro*1.5-(1.-iu.y)*.5)/.5)*ia*(1.-ds):0.;
  s*=mix(uAwa,1.,sat(A));s=max(s,K);A=max(A,s);vec3 c=KAMI*(A-s)+SUMI*s;
  if(cf>0.){vec4 f=texture(tI,iu);c=mix(c,mix(KAMI,f.rgb,f.a)*A,cf);}
  o=vec4(c,A);
}`;

  // ── 絵の読み込み（1ページに1回ずつ） ────────────────────
  var EE = {};
  function e(na) { return EE[na] || (EE[na] = new Promise(function (ok, ng) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { ok(i); }, function () { ok(i); }); }; i.onerror = ng; i.src = KOKO + 'img/' + na + '.webp'; })); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function omoi(x) { x = clamp(x, 0, 1); var a = x * x, b = (1 - x); return a / (a + b * b * b * .55); }        // 重いものの動き出しと、長い止まり際
  function hayai(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  var ima = [], HAYA = .045;                                       // 降りる速さ（1秒に、版の高さの何割）
  function manual() { return window.__manual; }

  function Sora(el, v) {
    var cv = D.createElement('canvas'), gl = null, U = {}, tex = {}, self = this, W = 0, H = 0, S = 1, T = 1, sp = false, t = 0, raf = 0, mae = 0, z = v, okuri = 0, yoi = false, mieru = true, kiete = false, hanareta = 0;
    var P = new Float32Array(NL * 4), B = P.slice(), A = P.slice(), O = P.slice(), Q = P.slice(), Hk = new Float32Array(NH * 4), n = 0, nh = 0, pt = { x: 0, y: 0, z: 0, to: 0 }, iro = 0, iroTo = 0, nob = -1;
    cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: !!window.__nokosu });
    if (!gl) { this.dame = true; return; }

    function tsukuru() {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link'); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      'uR uC uAk uAh uAm uS uT uMa uUe uYk uFr uFw uIro uAwa uKa uPt uShiro uNh uNl uH uP uB uA uO uQ tK tH tM tI'.split(' ').forEach(function (k) { U[k] = gl.getUniformLocation(p, k); });
      ['tK', 'tH', 'tM', 'tI'].forEach(function (k, i) { gl.uniform1i(U[k], i); hame(k, i, null); });
    }
    function hame(k, i, im) {
      gl.activeTexture(gl.TEXTURE0 + i); var x = tex[k] || (tex[k] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (im) { if (k === 'tI') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); }
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([255]));
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    }
    var am = [2, 2];
    function yomikomu() {
      var m = z.mono && z.mono.length ? z.mono[0].e : null, L = []; if (z.hito && z.hito.hajime) iro = iroTo = z.hito.iro; if (z.kumo && z.kumo.length) L.push(e('kumo').then(function (i) { hame('tK', 0, i); }));
      if (z.hito) L.push(e(z.hito.e || 'hito').then(function (i) { hame('tH', 1, i); })); if (z.hito && z.hito.iro !== undefined) L.push(e('hito-iro').then(function (i) { hame('tI', 3, i); }));
      if (m) L.push(e('mono/' + m).then(function (i) { hame('tM', 2, i); am = [i.naturalWidth / 2, i.naturalHeight / 2]; }));
      return Promise.all(L);
    }

    // ── 大きさ ──
    function hakaru() {
      var r = el.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h) return false;
      var s = clamp(window.devicePixelRatio || 1, 1, 2); while (s > 1 && w * h * s * s > 5.4e6) s -= .25;
      if (w === W && h === H && s === S) return false; W = w; H = h; S = s; sp = window.innerWidth < 720; z = sp && v.sp ? Object.assign({}, v, v.sp) : v; T = (z.tate ? H : sp ? Math.min(H, W * 2) : Math.min(H, W * .66)) * (z.T || 1);
      cv.width = Math.round(W * S); cv.height = Math.round(H * S); gl.viewport(0, 0, cv.width, cv.height); return true;
    }

    // ── 時刻 t の姿を、層の並びにする ──
    var JI = { suru: [.1, 1.5], wareru: [.2, 2.4] };
    function sou(kind, bx, by, w, h, ax, ay, kaku, a, ura, usu, zure, tsuna, hs, M) {
      if (n >= NL) return; var i = n * 4; P[i] = bx; P[i + 1] = by; P[i + 2] = w; P[i + 3] = h; B[i] = ax; B[i + 1] = ay; B[i + 2] = Math.cos(kaku); B[i + 3] = Math.sin(kaku);
      A[i] = a[0]; A[i + 1] = a[1]; A[i + 2] = a[2]; A[i + 3] = a[3]; O[i] = kind; O[i + 1] = ura ? -1 : 1; O[i + 2] = usu || 0; O[i + 3] = zure; Q[i] = tsuna || 0; Q[i + 1] = hs; Q[i + 2] = M; n++;
    }
    function orite(h) { return (h.okure || 0) + (h.kyori === undefined ? .32 : h.kyori) / HAYA; }
    function nokori() {                       // 着くまでの残り（px）
      var h = z.hito || z.noru; if (!h) return 0; var k = (h.kyori === undefined ? .32 : h.kyori) * T, j = orite(h), haya = HAYA * T;
      if (nob >= 0) { var u = nob * haya, zen = (h.y + h.h) * T + k; if (u < zen) return -u; return -Math.max(0, zen - (u - zen)); }
      if (t < j) return -Math.min(k, (j - t) * haya); var q = t - j; return T * .011 * Math.exp(-2.6 * q) * Math.sin(5.6 * q);
    }
    function kumitate() {
      n = 0; nh = 0; var C = [z.ten[0] * W, z.ten[1] * T], ware = omoi((t - JI.wareru[0]) / (JI.wareru[1] - JI.wareru[0])), no = nokori(), ma = S < 1.5 ? 1.5 : 2, hs = S < 1.5 ? 0 : 1;
      function kumo(k) {
        var r = KUMO.e[k.e]; if (!r) return; var w = Math.max((k.w || 0) * T, (k.W || 0) * W) * (1 + (k.hiro || 0) * (1 - ware)), h = w * r[3] / r[2], y = k.b !== undefined ? k.b - h : k.s !== undefined ? H - k.s * T : k.y * T;
        y += okuri * (1 - (k.oku === undefined ? 1 : k.oku)) + (k.wareY || 0) * T * (1 - ware); if (k.noru) y += no; else if (k.ukeru && no > 0) y += no * 1.7;
        var x = k.x * W + (k.ware || 0) * T * (1 - ware); if (y > H || y + h < 0 || x + w / 2 < 0 || x - w / 2 > W) return;
        sou(0, x, y, w, h, .5, 0, (k.kaku || 0) * (1 - ware), r, k.ura, k.usu, (k.zure || 16) * T / 900, 0, hs, 1);
      }
      (z.kumo || []).forEach(function (k) { if (!k.mae && !k.noru) kumo(k); });
      var h = z.hito; if (h) { var hh = h.h * T, hw = hh * HITO.W / HITO.H; sou(1, h.x * W, h.y * T + no, hw, hh, .5, 0, 0, [0, 0, HITO.W, HITO.H], 0, h.usu, 0, 0, h.hs === undefined ? hs : h.hs, ma); }
      (z.kumo || []).forEach(function (k) { if (k.noru && !k.mae) kumo(k); });
      var noH = no;
      (z.mono || []).forEach(function (m, i) {
        var j = m.jikan || 1.5, t0 = m.okure || 0, q = t - t0, k = (m.kyori === undefined ? .9 : m.kyori) * T, x = m.x * W, y = m.y * T + okuri * (1 - (m.oku === undefined ? 1 : m.oku)) + (m.noru ? noH : 0), dx = x - C[0], dy = y - C[1], L = Math.hypot(dx, dy), fi = Math.atan2(dx, dy);
        var no = m.noru ? 0 : nob >= 0 ? nob * k / j : q < j ? k * (1 - q / j) : -T * .013 * Math.exp(-3.4 * (q - j)) * Math.sin(8.4 * (q - j)); L -= no;
        var yu = m.yure === undefined ? .03 : m.yure, shu = m.shuuki || 2.2; if (yu && nob < 0) fi += yu * Math.exp(-(m.gen || 1.1) * Math.max(0, q)) * Math.cos(q * 6.283 / shu + (m.isou || 0)) ;
        var w = Math.max((m.w || 0) * T, (m.W || 0) * W), a = m.k ? [m.k[0] * am[0], m.k[1] * am[1], m.k[2] * am[0], m.k[3] * am[1]] : [0, 0, am[0], am[1]], hh = w * a[3] / a[2];
        sou(2, C[0] + Math.sin(fi) * L, C[1] + Math.cos(fi) * L, w, hh, m.ax === undefined ? .5 : m.ax, m.ay === undefined ? 0 : m.ay, fi * (m.katamuki === undefined ? 1 : m.katamuki), a, m.ura, m.usu, (m.zure || 13) * T / 900, m.tsuna === undefined ? 5 : m.tsuna, hs, m.M || (S < 1.5 ? 1 : 1.5));
      });
      (z.kumo || []).forEach(function (k) { if (k.mae) kumo(k); });
      var yk = .75 * T; (z.hikari || []).forEach(function (h) { if (nh >= NH) return; var o = h[4] ? 1 : ware, na = (h[0] + h[1]) / 2 * W, hb = (h[1] - h[0]) / 2 * W * o; Hk.set([na - hb, na + hb, h[2] * T, (h[3] === undefined ? .86 : h[3]) * Math.min(1, o * 1.6)], nh * 4); nh++; });
      var rm = Math.hypot(Math.max(C[0], W - C[0]), H - C[1]) + C[1] + .18 * T, su = hayai((t - JI.suru[0]) / (JI.suru[1] - JI.suru[0])), fw = rm * .16;
      gl.uniform2f(U.uR, W, H); gl.uniform2f(U.uC, C[0], C[1]); gl.uniform2f(U.uAk, KUMO.W, KUMO.H); gl.uniform2f(U.uAh, HITO.W, HITO.H); gl.uniform2f(U.uAm, am[0], am[1]);
      gl.uniform1f(U.uS, S); gl.uniform1f(U.uT, T); gl.uniform1f(U.uMa, (z.ma || (sp ? 4.4 : 5)) * Math.max(1, T / 1000)); gl.uniform1f(U.uUe, (z.ue || 0) - (z.kugi ? clamp(okuri, 0, 16) : 0)); gl.uniform1f(U.uYk, yk); gl.uniform1f(U.uFr, su >= 1 ? 1e6 : (rm * 1.9 + fw) * su); gl.uniform1f(U.uFw, fw); gl.uniform1f(U.uIro, iro); gl.uniform1f(U.uAwa, z.awa === undefined ? .58 : z.awa);
      var ku = z.kurasa || [.24, .80, .333], uk = .5; gl.uniform4f(U.uKa, ku[0] * uk, ku[1] * uk, ku[2], z.tane === undefined ? 3 : z.tane); gl.uniform4f(U.uPt, pt.x, pt.y, pt.z, .13 * T + 24);
      var s = z.shiro; gl.uniform4f(U.uShiro, s ? s[0] * H : 1e6, s ? s[1] * H : 1e6 + 1, s && s[2] !== undefined ? s[2] * W : -99, s && s[3] !== undefined ? s[3] * W : 1e6);
      gl.uniform1i(U.uNh, nh); gl.uniform1i(U.uNl, n); if (nh) gl.uniform4fv(U.uH, Hk); if (n) { gl.uniform4fv(U.uP, P); gl.uniform4fv(U.uB, B); gl.uniform4fv(U.uA, A); gl.uniform4fv(U.uO, O); gl.uniform4fv(U.uQ, Q); }
      return uk;
    }
    function egaku() { if (!yoi || !W || gl.isContextLost()) return; kumitate(); gl.drawArrays(gl.TRIANGLES, 0, 3); if (self.koma) self.koma(self.ichi()); if (!kiete) { kiete = true; el.setAttribute('data-sutta', ''); } }
    function owariToki() { var o = JI.wareru[1]; if (z.hito || z.noru) o = Math.max(o, orite(z.hito || z.noru) + 2.4); (z.mono || []).forEach(function (m) { o = Math.max(o, (m.okure || 0) + (m.jikan || 1.5) + (m.owari || 2.6)); }); return o; }
    function shizuka() { return (t >= owariToki() && nob < 0) && Math.abs(iroTo - iro) < .001 && pt.z < .004 && pt.to === 0; }
    function susumu(dt) {
      t += dt; if (nob >= 0) { nob += dt; var h = z.hito || z.noru, m = (z.mono || [])[0], zen = h ? 2 * ((h.y + h.h) + (h.kyori === undefined ? .32 : h.kyori)) / HAYA : m ? (m.jikan || 1.5) * 1.6 : 0; if (nob > zen) { nob = -1; t = h ? orite(h) : 0; } }
      if (z.hito && z.hito.iro && nob < 0 && t > orite(z.hito) + .35) iroTo = z.hito.iro;
      iro += clamp(iroTo - iro, -dt / 1.9, dt / 1.9); pt.z += (pt.to - pt.z) * (1 - Math.exp(-dt * (pt.to ? 11 : 3.4)));
      egaku();
    }
    function koma(now) { raf = 0; if (manual()) return; var dt = Math.min(.25, (now - mae) / 1000); mae = now; if (!mieru || D.hidden) return; susumu(dt); if (!shizuka()) raf = requestAnimationFrame(koma); }
    function ugokasu() { if (!raf && yoi && !manual() && !D.hidden && mieru) { mae = performance.now(); raf = requestAnimationFrame(koma); } }
    function saigo() { t = 1e3; nob = -1; if (z.hito && z.hito.iro) iroTo = z.hito.iro; iro = iroTo; pt.z = 0; egaku(); }                        // 動きを減らす設定：着いた姿の1枚だけ

    this.el = el; this.susumu = susumu; this.egaku = egaku; this.shizuka = shizuka; this.jikan = function (x) { if (x !== undefined) { t = x; nob = -1; egaku(); } return t; };
    this.okuru = function (y) { if (y === okuri || !mieru) return; okuri = y; if (yoi && (shizuka() || manual())) { if (!raf) raf = requestAnimationFrame(function () { raf = 0; egaku(); }); } };
    this.noboru = function () { if (!KSugoki()) return; nob = 0; ugokasu(); }; this.iro = function (x) { iroTo = x; if (KSugoki()) ugokasu(); else { iro = x; egaku(); } };
    this.kaeru = function (n) { v = Object.assign({}, v, n); W = 0; hakaru(); t = 0; nob = -1; return yomikomu().then(function () { KSugoki() ? ugokasu() : saigo(); }); };
    this.ichi = function () { return { W: W, H: H, T: T, S: S, nokori: nokori(), t: t, yoi: yoi }; }; this.atai = function (f) { f(z, T); W = 0; hakaru(); egaku(); };   // 大きさを入れ直した面は空になるので、すぐ描く
    this.owari = function () { ima = ima.filter(function (x) { return x !== self; }); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.remove(); };

    var ro = new ResizeObserver(function () { if (hakaru()) egaku(); }), io = new IntersectionObserver(function (L) { var m = L[L.length - 1].isIntersecting; if (m === mieru) return; mieru = m; if (!m) hanareta = performance.now(); else { if (hanareta && !manual()) t += (performance.now() - hanareta) / 1000; if (!shizuka()) ugokasu(); else if (yoi && !manual()) saigo(); } }, { rootMargin: '80px' });
    try { tsukuru(); } catch (x) { this.dame = true; if (window.console) console.warn('空：' + x.message); return; }
    el.insertBefore(cv, el.firstChild); hakaru(); ro.observe(el); io.observe(el); ima.push(this);
    cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); el.removeAttribute('data-sutta'); kiete = false; }); cv.addEventListener('webglcontextrestored', function () { tex = {}; tsukuru(); yomikomu().then(function () { t = 1e3; egaku(); }); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden && !shizuka()) ugokasu(); });
    D.addEventListener('ks:ugoki', function (ev) { if (ev.detail) ugokasu(); else saigo(); });
    this.deki = yomikomu().then(function () { yoi = true; hakaru(); if (!KSugoki()) saigo(); else { susumu(0); ugokasu(); } return self; });
    // 触れると、線がよけて、少しだけ光がもれる
    if (z.sawaru !== 0) {
      var moto = el.closest('header,section,[data-sora-hani]') || D.querySelector('.d-atama') || el;
      moto.addEventListener('pointermove', function (ev) { if (!KSugoki()) return; var r = cv.getBoundingClientRect(); pt.x = ev.clientX - r.left; pt.y = ev.clientY - r.top; pt.to = 1; ugokasu(); clearTimeout(pt.k); pt.k = setTimeout(function () { pt.to = 0; ugokasu(); }, 260); }, { passive: true });
      moto.addEventListener('pointerleave', function () { pt.to = 0; ugokasu(); }, { passive: true });
    }
  }
  function KSugoki() { return !window.KS || !KS.ugoki || KS.ugoki(); }

  window.Ten = {
    KUMO: KUMO, HAYA: HAYA, ima: function () { return ima; },
    hajime: function (el, v) { var s = new Sora(el, v || JSON.parse(el.getAttribute('data-sora'))); if (s.dame) { el.setAttribute('data-nashi', ''); return false; } el.__sora = s; return s; },
    tick: function (dt, k) { for (var i = 0; i < (k || 1); i++) ima.forEach(function (s) { s.susumu(dt); }); }
  };
})();
