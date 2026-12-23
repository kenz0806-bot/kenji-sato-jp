/* 押す物を、低い1つの光で描く部品。window.BAN（WebGL2。使えないときは null を返すので、置いてある絵のままにする）

   var b = BAN.tateru(canvas, { men:'#D0E2AB', tsubu:'img/tsubu.webp', ushinatta: fn });   canvas は、置き場所と大きさを CSS で決めておく
   b.awaseru(BAN.bai(true)); b.dekitara(fn)                 画素を合わせる／描けるようになったら呼ばれる
   b.kaku([物, 物, …], { ox, oy, k });                      1コマ描く。ox,oy＝canvas の左上に来る世界の座標、k＝寄り（1で等倍）
   b.sute();

   物（長さはすべて CSS px。面の高さが 0）
     k    'h' 四角 ／ 'm' 丸 ／ 'w' 輪 ／ 'l' 逆L字（上の段が左へ dan だけ出る。段の境は、まん中）
     x,y  中心        w,h  幅と高さ（丸と輪は w が直径）        r  角の丸み        kai  回転（度）
     z    出っぱる高さ（27 で出きった高さ。0 で面と同じ）     men  縁の面取り
     ku   くぼみの強さ（.08 くらい。負でふくらみ）             kk   0 縦の筒 ／ 1 皿 ／ 2 横の筒
     ka   [右の端が上がる量, 手前の端が上がる量]              uchi 輪の内側の直径        dan  逆L字の段の幅
     c    色（無ければ、面と同じ塗り）    c2  側面の色    sk  側面の色が、上から何 px まで続くか（その下は面の色）
     horu 1 細い溝 ／ 2 広いへこみ（z を負に）              kage 0 なら影を落とさない        suri 磨けた跡の強さ（0〜1）
   並べた順に重なる。溝やへこみは、先に置く。
   物の並びを変えて kaku を呼び直すと、変わった所のまわりだけを描き直す。 */
(function () {
  'use strict';
  var NAN = 16 / 27, TAN = 27 / 256, KAKU = 27 * Math.PI / 180, HX = Math.sin(KAKU), HY = -Math.cos(KAKU), M = 24, KOMA = 176;
  var KAGE = [.352, .543, .530], HI = '#DAF154';                        // 影の中に残る光の割合（空の明かり）と、押せる面の色
  var BAN = window.BAN = { NAN: NAN, TAN: TAN, HX: HX, HY: HY, HI: HI, TAKASA: 27 };
  var senkei = function (v) { return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  var iro = BAN.iro = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); };
  var iroL = {}; function lin(h) { return iroL[h] || (iroL[h] = iro(h).map(senkei)); }

  var VS = '#version 300 es\nin vec2 a;uniform vec4 uW;void main(){gl_Position=vec4(mix(uW.xy,uW.zw,a)*2.-1.,0.,1.);}';
  var FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform int uN;uniform vec4 A[${M}],B[${M}],C[${M}],D[${M}],E[${M}],F[${M}],G[${M}];
uniform vec2 uO;uniform float uK,uBai,uTaka;uniform vec3 uMen,uSky;uniform sampler2D uT;
out vec4 o;
const float NAN_=${NAN.toFixed(5)},TAN_=${TAN.toFixed(5)},SI=${Math.sin(Math.atan(TAN)).toFixed(5)},CO=${Math.cos(Math.atan(TAN)).toFixed(5)};
const vec2 H=vec2(${HX.toFixed(5)},${HY.toFixed(5)});
vec2 maw(int i,vec2 p){vec2 c=G[i].xy;return vec2(p.x*c.x+p.y*c.y,p.y*c.x-p.x*c.y);}
vec3 hako(vec2 p,vec2 b,float r){vec2 s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.),q=abs(p)-b+r,m=max(q,0.);float g=max(q.x,q.y),l=max(length(m),1e-5);return g>0.?vec3(l-r,s*m/l):vec3(g-r,q.x>q.y?vec2(s.x,0.):vec2(0.,s.y));}
// 形の縁までの距離（中が負）と、その向き
vec3 sd(int i,vec2 w){
  vec2 p=maw(i,w-A[i].xy),b=A[i].zw,c=G[i].xy;float k=B[i].y,r=B[i].x,l=max(length(p),1e-5);vec3 v;
  if(k<.5)v=hako(p,b,r);
  else if(k<1.5)v=vec3(l-b.x,p/l);
  else if(k<2.5){float u=B[i].z,m=(b.x+u)*.5;v=vec3(abs(l-m)-(b.x-u)*.5,(l<m?-p:p)/l);}
  else{float dn=B[i].z,R=r*.7;vec3 a=hako(p+vec2(0.,b.y*.5),vec2(b.x,b.y*.5),r),e=hako(p-vec2(dn*.5,0.),vec2(b.x-dn*.5,b.y),r);v=a.x<e.x?a:e;
    vec2 q=p-vec2(dn-b.x,0.);if(q.x<r&&q.y>-r&&q.x>-dn){vec2 u=max(vec2(R)-vec2(a.x,e.x),0.);float n=length(u);if(n>1e-4)v=vec3(max(R,v.x)-n,(u.x*a.yz+u.y*e.yz)/n);}}
  return vec3(v.x,v.y*c.x-v.z*c.y,v.y*c.y+v.z*c.x);}
float s3(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
// 物が、光をどれだけさえぎるか。p は物から見た受ける点、h は光の来る方、T は影の届く長さ
float saegiru(vec2 p,vec2 h,vec2 b,float r,float maru,float T,float px){
  float u=abs(p.x*-h.y+p.y*h.x),g,tn,tf;
  if(maru>.5){float bb=-dot(p,h),q=sqrt(max(b.x*b.x-u*u,0.));g=b.x-u;tn=bb-q;tf=bb+q;}
  else{vec2 v=vec2(abs(h.x)<1e-4?1e-4:h.x,abs(h.y)<1e-4?1e-4:h.y),s=sign(v)*b,t1=(-s-p)/v,t2=(s-p)/v;tn=max(t1.x,t1.y);tf=min(t2.x,t2.y);g=abs(h.y)*(b.x-r)+abs(h.x)*(b.y-r)+r-u;}
  float t0=max(tn,0.),w1=t0*.012+.55*px,w2=t0*.075+.55*px;
  return s3(-w1,w1,g)*s3(-w2,w2,T-t0)*s3(-.5*px,px,tf);}
float kageru(int i,vec2 u,float T,float px){
  vec2 p=maw(i,u-A[i].xy),h=maw(i,H),b=A[i].zw;float k=B[i].y,r=B[i].x,dn=B[i].z,ma=(k>.5&&k<2.5)?1.:0.,s;
  if(k>2.5){s=saegiru(p-vec2(dn*.5,0.),h,vec2(b.x-dn*.5,b.y),r,0.,T,px);p+=vec2(0.,b.y*.5);b.y*=.5;}else s=0.;
  s=max(s,saegiru(p,h,b,r,ma,T,px));
  if(k>1.5&&k<2.5&&length(p)<dn){float c=abs(p.x*-h.y+p.y*h.x),q=sqrt(max(dn*dn-c*c,0.))-dot(p,h),w=q*.075+px;s=s3(-w,w,T-q);}
  return s;}
float tsubu(vec2 p){float a=texture(uT,p/256.).r/.95-1.;if(uK<1.01)return a;
  float l=log2(uK),i=floor(l),f=l-i,w=s3(0.,1.6,l),n=mix(texture(uT,p*exp2(i)/256.+.37).r,texture(uT,p*exp2(i+1.)/256.+.37).r,f)/.95-1.;return mix(a,a*.75+n*.8,w);}
vec3 toL(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 toS(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec4 mieru(vec2 p,float px,out float edge){
  float z=0.,soku=0.,mt=0.,ana=0.,suri=0.,kabe=0.;vec2 n=vec2(0.);vec3 al=vec3(1.),v;int hit=-1,heko=-1;edge=9e3;
  for(int i=0;i<uN;i++){float w=D[i].w;if(w<.5)continue;                                    // 溝と、へこみ
    float zb=C[i].x;v=sd(i,p);edge=min(edge,abs(v.x));if(v.x<0.&&zb<z){
      if(w<1.5){z=zb;ana=1.;}
      else{v=sd(i,p+vec2(0.,zb*NAN_));edge=min(edge,abs(v.x));heko=i;ana=0.;kabe=0.;
        if(v.x>0.){float a=zb;for(int j=0;j<3;j++){a=clamp(a-v.x/(min(v.z,-.05)*NAN_),zb,0.);v=sd(i,p+vec2(0.,a*NAN_));}z=a;n=-v.yz;kabe=1.;}
        else z=zb;}}}
  for(int i=0;i<uN;i++){if(D[i].w>.5)continue;                                              // 出っぱる物
    vec2 ka=D[i].xy,q;float zt=C[i].x;q=p+vec2(0.,zt*NAN_);
    if(dot(ka,ka)>0.){vec2 l=maw(i,q-A[i].xy)/A[i].zw;zt=C[i].x+dot(ka,clamp(l,-1.,1.));q=p+vec2(0.,zt*NAN_);}
    if(zt<z-.002)continue;
    v=sd(i,q);edge=min(edge,abs(v.x));
    if(v.x<0.){
      float t=clamp(1.+v.x/B[i].w,0.,1.);n=v.yz*t*.93;vec2 l=maw(i,q-A[i].xy)/A[i].zw;float ku=C[i].y,kk=C[i].z;
      if(ku!=0.){vec2 s=kk<.5?vec2(l.x,0.):kk<1.5?l:vec2(0.,l.y),c=G[i].xy;s*=ku;n-=vec2(s.x*c.x-s.y*c.y,s.x*c.y+s.y*c.x)*(1.-t);}
      n-=ka/A[i].zw;z=zt;soku=0.;kabe=0.;ana=0.;hit=i;mt=E[i].w;al=E[i].rgb;suri=G[i].z*exp(-dot(l,l)*2.4);
    }else{
      float d0=sd(i,p+vec2(0.,z*NAN_)).x;edge=min(edge,abs(d0));
      if(d0<0.){float a=zt;for(int j=0;j<4;j++){a=clamp(a-v.x/(max(v.z,.05)*NAN_),z,zt);v=sd(i,p+vec2(0.,a*NAN_));}
        z=a;n=v.yz;soku=1.;kabe=0.;ana=0.;hit=i;suri=0.;
        float kn=clamp((a-(zt-D[i].z))/(.5*px)+.5,0.,1.);mt=E[i].w*kn;al=mix(vec3(1.),F[i].rgb,kn);edge=min(edge,abs(a-(zt-D[i].z))*NAN_);}
    }}
  vec2 u=p+vec2(0.,z*NAN_);
  // 影・すき間の暗さ・照り返し
  float hi=1.,ao=1.;vec3 te=vec3(0.);
  for(int i=0;i<uN;i++){float dh=C[i].x-z;if(D[i].w>.5||dh<.05)continue;
    float ks=G[i].w>.5?kageru(i,u,dh/TAN_,px):0.;hi=min(hi,1.-ks);v=sd(i,u);
    float d=max(v.x,0.);ao*=1.-.42*exp(-d/(3.+dh*.55))*min(dh/8.,1.);
    if(E[i].w>.5)te+=E[i].rgb*(exp(-d/16.)*min(dh/10.,1.)*.17+clamp(dot(v.yz,H),0.,1.)*exp(-d/(dh*.7+1.))*.34*(1.-ks));}
  if(heko>=0&&z<-.05){vec2 q=maw(heko,u-A[heko].xy),h=maw(heko,H),b=A[heko].zw;float tf;
    if(B[heko].y>.5){float c=abs(q.x*-h.y+q.y*h.x);tf=sqrt(max(b.x*b.x-c*c,0.))-dot(q,h);}else{vec2 w=vec2(abs(h.x)<1e-4?1e-4:h.x,abs(h.y)<1e-4?1e-4:h.y),t=(sign(w)*b-q)/w;tf=min(t.x,t.y);}
    float T=-z/TAN_,w=max(tf,0.)*.075+.55*px;hi=min(hi,1.-s3(-w,w,T-tf));ao*=1.-.34*exp(-max(-sd(heko,u).x,0.)/(2.-z*.5));}
  // 光
  float L=length(n),up=soku>.5||kabe>.5?0.:sqrt(max(1.-L*L,.02)),e=max(dot(n,H)*CO+up*SI,0.)/SI;if(e>1.)e=1.+(1.-exp(-(e-1.)*.5))*.95;
  float s=tsubu(u),zr=s*(1.-suri)*(1.-soku*.6);vec3 ks=mt>.5||(hit>=0&&E[hit].w>.5&&soku>.5)?mix(toL(uMen),al,1.):toL(uMen);
  ks*=pow(1.+zr*mix(.35,1.,hi),2.2)*(1.+suri*.10);
  vec3 sk=uSky*ao*(.55+.45*up)*(ana>.5?.62:1.),sn=(1.-uSky)*e*hi*(ana>.5?0.:1.);
  vec3 c=ks*(sk+sn)+te*ks*.9;float ov=max(max(c.r,c.g),c.b)-1.;if(ov>0.)c+=ov*.7;
  vec3 T=toS(c),bg=min(uMen*(1.+tsubu(p)),1.);
  vec3 q=mix((T-bg)/max(1.-bg,vec3(.02)),1.-T/bg,step(T,bg));float a=mt>.5||z>.05?1.:clamp(max(max(q.r,q.g),q.b),0.,1.);
  return vec4(clamp(T-(1.-a)*bg,vec3(0.),vec3(a)),a);}
void main(){
  float px=1./(uBai*uK),ed;vec2 p=vec2(gl_FragCoord.x,uTaka-gl_FragCoord.y)*px+uO;vec4 c=vec4(0.);int n=1;
  for(int i=0;i<5;i++){if(i>=n)break;                                                     // 縁だけ、4点で描いてなめらかに
    vec2 f=i==0?vec2(0.):i==1?vec2(.125,.375):i==2?vec2(-.375,.125):i==3?vec2(.375,-.125):vec2(-.125,-.375);vec4 v=mieru(p+f*px,px,ed);
    if(i==0){c=v;if(ed<px*1.1)n=5;}else c=i==1?v*.25:c+v*.25;}
  o=c;}`;

  // 描く機械の速さ。画面の部品が無く、計算だけで描いている機械では、動かさずに1枚だけ描く
  BAN.osoi = function () { return !!BAN._osoi; };
  // 組み立ては裏で進めてもらい、できたら知らせる
  function program(gl, dekita) {
    var x = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram(), f; [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (y) { var s = gl.createShader(y[0]); gl.shaderSource(s, y[1]); gl.compileShader(s); gl.attachShader(p, s); f = s; });
    gl.linkProgram(p); var matsu = function (n) { if (x && !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR) && n < 900) return setTimeout(function () { matsu(n + 1); }, 16);
      if (gl.isContextLost() || !gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('ban', gl.getShaderInfoLog(f) || gl.getProgramInfoLog(p)); return dekita(null); } dekita(p); }; setTimeout(function () { matsu(0); }, 0);
  }
  var SHURUI = { h: 0, m: 1, w: 2, l: 3 };
  // 影・側面・照り返しが届く範囲（世界の座標）
  function hanni(m) {
    var hw = (m.w || 0) / 2, hh = m.k === 'm' || m.k === 'w' ? hw : (m.h || 0) / 2, z = m.z || 0, t = m.ka ? Math.abs(m.ka[0]) + Math.abs(m.ka[1]) : 0, d = m.horu ? 2 : z > .05 ? 34 : 2, L = m.horu ? 0 : (Math.max(z + t, 0) + (z > .05 ? 7 : 0)) / TAN;
    if (m.kai) { hw = hh = Math.hypot(hw, hh); } if (m.kage === 0) L = 0;
    return [m.x - hw - L * HX - d, m.y - hh - (z + t) * NAN - d, m.x + hw + d, m.y + hh - L * HY + d + 5];
  }
  BAN.tateru = function (cv, o) {
    o = o || {}; var gl = null; try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); } catch (e) { gl = null; } if (!gl) return null;
    var inf = gl.getExtension('WEBGL_debug_renderer_info'), na = inf ? String(gl.getParameter(inf.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|software|basic render/i.test(na)) BAN._osoi = true;
    if (BAN._osoi && !window.__egaku) return null;                       // 画面の部品が無い機械では、置いてある絵のまま（試すときだけ window.__egaku = true）
    var P = null, U = {}, machi = [];
    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([242, 242, 242, 255])); 
    program(gl, function (p) { if (!p) { S.dame = true; if (o.ushinatta) o.ushinatta(); return; } P = p; gl.useProgram(P); var b = gl.createBuffer(), la = gl.getAttribLocation(P, 'a'); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      'uN uO uK uBai uTaka uMen uSky uT uW A B C D E F G'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(P, n); }); gl.uniform1i(U.uT, 0); gl.uniform3fv(U.uSky, KAGE); tsuita(); });
    var nokori = o.tsubu ? 2 : 1; function tsuita() { if (--nokori) return; S.junbi = true; if (saigo) S.kaku(saigo[0], saigo[1]); machi.forEach(function (f) { f(S); }); machi = []; }
    var S = { gl: gl, men: o.men || '#D0E2AB', bai: 1, w: 0, h: 0, junbi: false, dekitara: function (f) { if (S.junbi) f(S); else machi.push(f); } }, mae = {}, saigo = null, B7 = 'ABCDEFG'.split('').map(function () { return new Float32Array(M * 4); });
    // 塗装の粒。面（CSS の背景）と同じ1枚を使うので、平らになった物は、面とつながって見える
    if (o.tsubu) { var im = new Image(); im.onload = function () { if (gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); mae = {}; tsuita(); }; im.onerror = tsuita; im.src = o.tsubu; }
    S.awaseru = function (bai) { // canvas の画素を、いまの大きさに合わせる
      var r = cv.getBoundingClientRect(), w = cv.clientWidth || r.width, h = cv.clientHeight || r.height, W = Math.max(1, Math.round(w * bai)), Hh = Math.max(1, Math.round(h * bai));
      if (cv.width !== W || cv.height !== Hh || S.bai !== bai) { cv.width = W; cv.height = Hh; mae = {}; } S.bai = bai; S.w = w; S.h = h; return S;
    };
    S.kaku = function (mono, c) {
      saigo = [mono, c]; if (!S.junbi || gl.isContextLost()) return; c = c || {}; var k = c.k || 1, ox = c.ox || 0, oy = c.oy || 0, W = cv.width, Hh = cv.height, bai = S.bai, men = iro(c.men || S.men), kagi0 = [k.toFixed(4), ox.toFixed(2), oy.toFixed(2), c.men || S.men].join(), px, i, j, y, x;
      gl.viewport(0, 0, W, Hh); gl.uniform1f(U.uK, k); gl.uniform1f(U.uBai, bai); gl.uniform1f(U.uTaka, Hh); gl.uniform2f(U.uO, ox, oy); gl.uniform3fv(U.uMen, men); gl.enable(gl.SCISSOR_TEST);
      var han = mono.map(hanni), nx = Math.max(1, Math.round(W / bai / KOMA)), ny = Math.max(1, Math.round(Hh / bai / KOMA)), n = 0;
      for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) {
        var x0 = Math.round(W * x / nx), x1 = Math.round(W * (x + 1) / nx), y0 = Math.round(Hh * y / ny), y1 = Math.round(Hh * (y + 1) / ny), a0 = ox + x0 / bai / k, a1 = ox + x1 / bai / k, b0 = oy + y0 / bai / k, b1 = oy + y1 / bai / k, L = [];
        for (i = 0; i < mono.length; i++) { px = han[i]; if (px[0] < a1 && px[2] > a0 && px[1] < b1 && px[3] > b0) L.push(mono[i]); }
        if (L.length > M) L = L.filter(function (m) { return !(m.horu !== 1 && !m.c && !(m.z > .05) && !m.suri); }).slice(-M);
        var kagi = kagi0; for (i = 0; i < L.length; i++) { px = L[i]; kagi += '|' + [px.k, px.x, px.y, px.w, px.h, px.z, px.ku, px.kai, px.ka, px.c, px.dan, px.uchi, px.r].map(function (v) { return typeof v === 'number' ? v.toFixed(2) : v; }).join(); }
        if (mae[x + '_' + y] === kagi) continue; mae[x + '_' + y] = kagi;
        gl.scissor(x0, Hh - y1, x1 - x0, y1 - y0); if (!L.length) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); continue; }
        for (i = 0; i < L.length; i++) {
          var m = L[i], q = i * 4, z = m.z || 0, hw = m.w / 2, hh = m.k === 'm' || m.k === 'w' ? hw : m.h / 2, kd = (m.kai || 0) * Math.PI / 180, c1 = m.c ? lin(m.c) : [1, 1, 1], c2 = m.c2 ? lin(m.c2) : c1;
          B7[0][q] = m.x; B7[0][q + 1] = m.y; B7[0][q + 2] = hw; B7[0][q + 3] = hh;
          B7[1][q] = Math.min(m.r === undefined ? 5 : m.r, hw, hh); B7[1][q + 1] = SHURUI[m.k || 'h']; B7[1][q + 2] = m.k === 'w' ? (m.uchi || 0) / 2 : m.dan || 0; B7[1][q + 3] = Math.max(.01, m.men === undefined ? (z > 1 ? 2.4 : .9) : m.men);
          B7[2][q] = z; B7[2][q + 1] = m.ku || 0; B7[2][q + 2] = m.kk || 0; B7[2][q + 3] = 0;
          B7[3][q] = m.ka ? m.ka[0] : 0; B7[3][q + 1] = m.ka ? m.ka[1] : 0; B7[3][q + 2] = m.sk === undefined ? 999 : m.sk; B7[3][q + 3] = m.horu || 0;
          for (j = 0; j < 3; j++) { B7[4][q + j] = c1[j]; B7[5][q + j] = c2[j]; } B7[4][q + 3] = m.c ? 1 : 0; B7[5][q + 3] = 0;
          B7[6][q] = Math.cos(kd); B7[6][q + 1] = Math.sin(kd); B7[6][q + 2] = m.suri || 0; B7[6][q + 3] = m.kage === 0 ? 0 : 1;
        }
        gl.uniform1i(U.uN, L.length); 'ABCDEFG'.split('').forEach(function (t, e) { gl.uniform4fv(U[t], B7[e].subarray(0, L.length * 4)); }); gl.uniform4f(U.uW, x0 / W, 1 - y1 / Hh, x1 / W, 1 - y0 / Hh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); n++;
      }
      return n;
    };
    S.wasureru = function () { mae = {}; };
    S.sute = function () { var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (o.ushinatta) o.ushinatta(); });
    return S;
  };
  // 画素の倍率。動いている間は軽く、止まったら細かく
  BAN.bai = function (ugoku) { var d = window.devicePixelRatio || 1, sp = innerWidth < 760; if (window.__bai) return window.__bai; return ugoku ? Math.min(d, sp ? 1.5 : 1.25) : Math.min(Math.max(d, 1.5), sp ? 2 : 2); };

  /* ── 押す物1つの重さ ──
     s は沈み（0 出きった、.5 半分、1 底）。はじめは重く、山（.625）を越えると一気に底へ着く。離すと、行き先（待つ深さ）へ戻って静まる */
  BAN.omosa = function (s) { return { s: s === undefined ? .5 : s, v: 0, machi: s === undefined ? .5 : s, oshi: false, soko: false, kasanaru: 0 }; };
  BAN.susumu = function (q, dt) { // 動いている間は true
    var n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, i, saki, w, z;
    for (i = 0; i < n; i++) {
      saki = q.oshi ? 1 : q.machi + (q.kasanaru || 0); if (q.oshi) { w = q.s < .625 ? 24 : 78; z = .9; } else { w = 30; z = .78; }
      q.v += ((saki - q.s) * w * w - 2 * z * w * q.v) * h; q.s += q.v * h; if (q.s > 1) { q.s = 1; if (q.v > 0) q.v = -q.v * .12; } if (q.s < -.06) q.s = -.06;
    }
    if (q.oshi && q.s > .985 && !q.soko) { q.soko = true; if (q.tsuita) q.tsuita(); } if (!q.oshi) q.soko = false;
    saki = q.oshi ? 1 : q.machi + (q.kasanaru || 0); if (Math.abs(saki - q.s) < .0012 && Math.abs(q.v) < .01) { q.s = saki; q.v = 0; return false; } return true;
  };

  /* ── 1本だけのコマ送り ──  BAN.mawasu(fn)：fn(dt) が true を返す間だけ呼ぶ。全部止まったら、送るのもやめる */
  var hito = [], ugoki = 0, toki = 0;
  function okuru(t) { ugoki = 0; var dt = Math.min(.05, toki ? (t - toki) / 1000 : 1 / 60); toki = t; susumeru(dt); if (hito.length && !document.hidden) ugoki = requestAnimationFrame(okuru); else toki = 0; }
  function susumeru(dt) { var L = hito; hito = []; L.forEach(function (f) { if (f(dt) && hito.indexOf(f) < 0) hito.push(f); }); }
  BAN.mawasu = function (f) { if (hito.indexOf(f) < 0) hito.push(f); if (!ugoki && !window.__manual) { toki = 0; ugoki = requestAnimationFrame(okuru); } };
  BAN.tomatta = function () { return !hito.length; };
  window.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumeru(dt); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden && hito.length && !ugoki && !window.__manual) { toki = 0; ugoki = requestAnimationFrame(okuru); } });
})();
