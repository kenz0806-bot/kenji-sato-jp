/* 運転席から見た路面を描く（トップ）。
   var u = Unten.hajime(canvas, { ji:'踏める。', shotai:'900 {px}px "Noto Sans JP"' });
   u.okeru            WebGL が使えたか（だめなら CSS だけの止まった1枚が、そのまま残る）
   u.jotai            いまの値。nokori 白い線までの残り(m)／hayasa 秒速(m)／susumi 進んだ距離(m)／shizumi 車の先の沈み(css px)／yoko 消えていく点の横のずれ(css px)
                      takasa 目の高さ(m)／utsumuki うつむき(度)／obi 帯の長さ(m)／yokosen 横線の本数／kuruma 車を描くか(0〜1)
   u.kaku(kirei)      1枚描く（kirei=true で、止まった姿のための細かい1枚）
   u.resize() u.moji(文) u.dispose() */
(function (W) {
  'use strict';
  var D = document;
  function iro(h) { return 'vec3(' + [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2).toFixed(5); }).join(',') + ')'; }
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uR,uS;uniform vec4 uC,uM,uJ,uD,uB,uV,uW;uniform sampler2D tJ,tT,tK;',
    'const vec3 TE=' + iro('#A9D7C4') + ',NA=' + iro('#BFE2D3') + ',TO=' + iro('#DDF0E7') + ',HZ=' + iro('#E4F4EC') + ',UE=' + iro('#F6FCF9') + ',AO=' + iro('#8CC6B8') + ',SA=' + iro('#F4A9BC') + ',NU=' + iro('#EE8AA5') + ',JI=' + iro('#0E2B26') + ';',
    'float hako(float p,float a,float b,float w){return clamp((p-a)/w+.5,0.,1.)-clamp((p-b)/w+.5,0.,1.);}',
    // 画面の点 → 向き。うつむきの分だけ前へ倒す
    'vec3 muki(vec2 q){vec3 v=vec3((q.x-uC.z)/uC.x,1.,(uC.w-q.y)/uC.x);float c=cos(uM.y),s=sin(uM.y);return vec3(v.x,v.y*c+v.z*s,v.z*c-v.y*s);}',
    // 空。高い所の大きな雲は、画面には入らず、塗装にだけ映る
    'vec3 sora(vec3 r){float e=max(0.,r.z/length(r.xy)),a=r.x/max(.25,r.y);vec3 c=mix(HZ,UE,clamp(e/.19,0.,1.));',
    ' float m=smoothstep(.23,.46,e),k=smoothstep(-.55,.62,sin(e*6.1-a*.75+.35)+.32*sin(a*2.1+e*2.4+1.));return mix(c,mix(AO,vec3(1.05),k),m);}',
    // 路面。p＝(左右, 白い線からの前後) m、w＝1画素の大きさ m、d＝目からの距離 m
    'vec3 romen(vec2 p,vec2 w,float d){',
    ' float k=1.-exp(-max(0.,d-4.)/9.);vec3 c=mix(TE,NA,clamp(k*1.6,0.,1.));c=mix(c,TO,clamp(k*1.7-.7,0.,1.));',
    ' float bl=uV.x,wy=w.y+bl,g=0.,j=0.,n=uV.y;vec2 gp=vec2(p.x,p.y+uW.x);',
    ' for(int i=0;i<8;i++){if(float(i)>=n)break;float o=((float(i)+.5)/n-.5)*bl;g+=texture2D(tT,(gp+vec2(0.,o))*.41).r;vec2 q=vec2((p.x-uJ.x)/uJ.y,(p.y+o-uJ.z)/uJ.w);j+=texture2D(tJ,q).r*step(0.,q.y)*step(q.y,1.)*step(0.,q.x)*step(q.x,1.);}',
    ' g=g/n-.5;j=j/n*uV.z;float mura=texture2D(tT,gp*.031).r-.5,naga=texture2D(tT,vec2(gp.x*.9,gp.y*.012)).r-.5;',
    ' float e=abs(p.x-uD.x),h=uD.y*.5;',
    ' float su=1./(1.+wy*9.);c*=1.+g*mix(.42,.95,su)+mura*.30+naga*.16;c=mix(c,c*1.045+.012,clamp((e-h-.2)/w.x+.5,0.,1.));',
    ' float me=mod(gp.y,4.);c*=1.-.09*hako(me,2.,2.008,wy)*min(1.,.008/wy*40.);',             // 舗装の継ぎ目（4mおき）
    ' float michi=clamp((h-e)/w.x+.5,0.,1.);',
    ' float ob=clamp((uD.z*.5-e)/w.x+.5,0.,1.)*hako(p.y,-uD.w,0.,wy)*step(.001,uD.w);',
    ' c=mix(c,SA*(1.+g*.62+mura*.12),ob*.95);',
    ' float fu=hako(e,uD.z*.5-.005,uD.z*.5+.005,w.x)*hako(p.y,-uD.w,0.,wy)*step(.001,uD.w);c=mix(c,JI,fu*.92);',
    ' float s=max(0.,-p.y)/.1286,kk=floor(sqrt(s)+.5),yo=0.;for(int i=-1;i<2;i++){float q=kk+float(i);if(q>.5&&q<uV.w+.5)yo+=hako(p.y,-.1286*q*q-.05,-.1286*q*q+.05,wy);}',
    ' float si=min(1.,yo)*.96+hako(p.y,0.,.2977,wy)+hako(p.y,17.,17.3,wy)+hako(p.y,38.,38.3,wy)+hako(p.y,74.,74.3,wy);',
    ' si=max(min(1.,si)*michi,hako(e,h,h+.13,w.x));',
    ' vec3 shi=vec3(1.)*(1.+g*.30);c=mix(c,shi,clamp(si,0.,1.)*(1.-.35*smoothstep(.24,.46,g)));',
    ' c=mix(c,JI*(1.+g*1.5)+max(0.,g)*.012,j*(1.-.34*smoothstep(.27,.46,g)));',
    ' return mix(c,TO*.93,smoothstep(40.,300.,d)*.9);}',
    // ボンネットの面の高さ（m）。q＝(車のまん中からの左右, 目からの前後)
    'float men(vec2 q){float u=q.y-.9,s=abs(q.x)/uB.y,s2=s*s;float z=uB.x-.105*u-.074*u*u-2.4*pow(max(0.,u-.80),2.);z-=.024*s2+.115*s2*s2*s2;z+=.0030*exp(-sqrt(q.x*q.x+.00004)/.075);return z-uB.z*q.y;}',
    'void main(){vec2 px=uS/uR,q=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)*px;vec3 d=muki(q),c;float H=uM.x;',
    ' if(d.z<-.0006){float t=H/-d.z;vec2 p=d.xy*t;vec3 e=muki(q+vec2(0.,-px.y));float t2=H/max(.00045,-e.z);vec2 w=vec2(t*px.x/uC.x,min(60.,abs(e.y*t2-p.y)));',
    '  p.x-=uW.y*t*t*.0016;c=romen(vec2(p.x,p.y-uM.z-uM.w),max(w,vec2(1e-4)),t*length(vec3(0.,d.yz)));}else c=sora(d);',
    ' if(uB.w>.5){float A=uC.y/uC.x,dx=d.x,dz=(uC.w-q.y)/uC.y;if(dz<-.24){',
    '  float t=.80,dt=.052,mn=9.,mt=1.9,hit=0.,a=0.;for(int i=0;i<30;i++){float f=1.2+dz*t-men(vec2(dx*t-uW.z,t));if(f<mn){mn=f;mt=t;}if(f<0.){hit=1.;break;}a=t;t+=dt;}',
    '  if(hit>.5){float b=t;for(int i=0;i<9;i++){t=(a+b)*.5;if(1.2+dz*t-men(vec2(dx*t-uW.z,t))<0.)b=t;else a=t;}}else{a=mt-dt;float b=mt+dt;for(int i=0;i<12;i++){float m1=a+(b-a)*.382,m2=a+(b-a)*.618;if(1.2+dz*m1-men(vec2(dx*m1-uW.z,m1))<1.2+dz*m2-men(vec2(dx*m2-uW.z,m2)))b=m2;else a=m1;}t=(a+b)*.5;mn=1.2+dz*t-men(vec2(dx*t-uW.z,t));if(mn<0.){b=t;a=mt-dt;for(int i=0;i<9;i++){t=(a+b)*.5;if(1.2+dz*t-men(vec2(dx*t-uW.z,t))<0.)b=t;else a=t;}}}',
    '  float cov=hit>.5?1.:clamp(.5-mn*uC.y/t/px.y+.5,0.,1.);if(cov>0.){vec2 r=vec2(dx*t-uW.z,t);float E=.0025;vec3 n=normalize(vec3(-A*(men(r+vec2(E,0.))-men(r-vec2(E,0.)))/(2.*E),-A*(men(r+vec2(0.,E))-men(r-vec2(0.,E)))/(2.*E),1.));',
    '   vec3 v=normalize(vec3(dx,1.,dz*A)),f=reflect(v,n);float co=max(0.,-dot(v,n)),F=.05+.95*pow(1.-co,4.);F=min(F,.72);',
    '   vec3 m;if(f.z<-.004){float z=A*men(r),l=z/-f.z;vec2 p=vec2(dx*t,t)+f.xy*l;m=romen(vec2(p.x,p.y-uM.z-uM.w),vec2(.02,.05)*(1.+l*.12),length(p));}else m=sora(f);',
    '   float ao=.90+.10*n.z,fl=texture2D(tT,r*3.1).g-.5;vec3 nu=mix(NU,SA,.55)*ao*(1.+fl*.05);',
    // 塗り分けの見切り（ボンネットとまわりの、細いすき間）
    '   float mi=abs(abs(r.x)-uB.y*.80-.05*r.y);nu=mix(nu,nu*.42,1.-smoothstep(.0022,.0050+.8*px.x*t/uC.x,mi));',
    '   float aka=dot(m,vec3(.25,.62,.13));vec3 utsuri=mix(vec3(aka),m,.22)*mix(vec3(1.),SA,.42)*1.18;vec3 k=nu*(1.-F*.78)+utsuri*F;k+=vec3(1.,.97,.98)*pow(max(0.,dot(f,normalize(vec3(-.42,.62,.66)))),90.)*.10;c=mix(c,k,cov);}}}',
    // 空から見る時の、小さな車（真上から焼いた絵）
    ' if(uW.w>.003&&d.z<-.02){float t=(H-.6*uC.y/uC.x)/-d.z;vec2 p=d.xy*t;vec2 s=vec2((p.y+2.6)/5.,.5-(p.x-uD.x)/2.2);if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){vec4 o=texture2D(tK,s);c=mix(c,pow(o.rgb/max(.001,o.a),vec3(2.2)),o.a*uW.w);}}',
    ' c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(sin(dot(mod(gl_FragCoord.xy,256.),vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  // ── 組み。画面の大きさから、遠近と、字・道・車の置き場所を決める ──
  // 横の組は 1440×900、縦の組は 390×844 を元に、横と縦を別々に伸び縮みさせる（遠近は正しいまま）
  function kumi(w, h) {
    var y = matchMedia('(min-width:760px) and (min-aspect-ratio:1/1)').matches, ux = w / (y ? 1440 : 390), uy = h / (y ? 900 : 844);
    var k = y ? { fx: 1500, fy: 1500, cx: 805, hy: 300, sen: 734, mae: 696, x0: 72, x1: 1293, michi: 3.96, obi: 1.75, han: 1.62 } : { fx: 700, fy: 1100, cx: 285, hy: 324, sen: 642, mae: 614, x0: 24, x1: 367, michi: 2.52, obi: 1.24, han: 1.3 };
    var E = 1.2 * k.fy / (k.sen - k.hy), d = 1.2 * k.fy / (k.mae - k.hy), x = (k.x0 - k.cx) * d / k.fx, hb = (k.x1 - k.x0) * d / k.fx;
    return { yoko: y, ux: ux, uy: uy, fx: k.fx * ux, fy: k.fy * uy, cx: k.cx * ux, hy: k.hy * uy, sen: k.sen * uy, E: E, ji: { x: x, y: d - E, w: hb }, naka: x + hb / 2, michi: k.michi, obi: k.obi, han: k.han };
  }
  var OKURI = { '。': .46, '、': .46 };
  function okuri(s) { return Array.prototype.reduce.call(s, function (n, c) { return n + (OKURI[c] || 1); }, 0); }
  // ボンネットのふちが、白い線のすぐ手前にちょうど来る高さ
  function bonnetTakasa() {
    function kata(z) { var m = 9; for (var y = 1; y < 2.4; y += .004) { var u = y - .9, q = z - .105 * u - .074 * u * u - 2.4 * Math.pow(Math.max(0, u - .8), 2); m = Math.min(m, (1.2 - q - .0029) / y); } return m; }
    var a = .6, b = 1.1; for (var i = 0; i < 40; i++) { var c = (a + b) / 2; if (kata(c) > 434 / 1500) a = c; else b = c; } return (a + b) / 2;
  }

  function hajime(cv, o) {
    var gl = null, ok = false; o = o || {};
    try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: /apple/i.test(navigator.vendor) }); } catch (e) { gl = null; }
    var J = { nokori: 0, hayasa: 0, susumi: 0, shizumi: 0, yoko: 0, magari: 0, takasa: 1.2, utsumuki: 0, obi: 0, yokosen: 11, kuruma: 0, ji: 1, bon: 1 };
    var S = { okeru: false, jotai: J, kumi: null, resize: resize, kaku: kaku, moji: moji, dispose: dispose };
    if (!gl) return S;
    function kon(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
    var P = gl.createProgram(), U = {}, ZT = bonnetTakasa(); gl.attachShader(P, kon(gl.VERTEX_SHADER, VS)); gl.attachShader(P, kon(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { S.ayamari = [].concat(gl.getAttachedShaders(P)).map(function (x) { return gl.getShaderInfoLog(x); }).join('\n'); return S; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0);
    'uR uS uC uM uJ uD uB uV uW tJ tT tK'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
    var ani = gl.getExtension('EXT_texture_filter_anisotropic');
    function e(ban, src, f, kuri) { // 絵を貼る
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + ban); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, f === gl.RGBA && ban === 2);
      gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x, kuri ? gl.REPEAT : gl.CLAMP_TO_EDGE); });
      if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(ani.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t;
    }
    // 路面の粒：大きさの違う砂利を、継ぎ目なく敷く
    (function () {
      var n = 512, c = D.createElement('canvas'), x = c.getContext('2d'), h = 7; c.width = c.height = n; function r() { h = Math.imul(h ^ h >>> 15, 1 | h) + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 7, 61 | h) ^ h; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
      x.fillStyle = 'rgb(118,128,128)'; x.fillRect(0, 0, n, n);
      for (var i = 0; i < 7600; i++) { var X = r() * n, Y = r() * n, R = .8 + Math.pow(r(), 2.6) * 4.2, v = Math.round(44 + r() * 178), g = Math.round(90 + r() * 76); x.fillStyle = 'rgb(' + v + ',' + g + ',' + g + ')'; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { if (X + a * n < -5 || X + a * n > n + 5 || Y + b * n < -5 || Y + b * n > n + 5) continue; x.beginPath(); x.ellipse(X + a * n, Y + b * n, R, R * (.7 + r() * .3), r() * 3, 0, 7); x.fill(); } }
      e(1, c, gl.RGBA, true);
    })();
    var tJ = null, bun = o.ji || '踏める。', em = okuri(bun);
    function moji(s) { // 路面の字の絵。横の線だけ、上下に少し太らせる
      bun = s || bun; em = okuri(bun); var w = matchMedia('(min-width:760px)').matches ? 4096 : 2048, mx = gl.getParameter(gl.MAX_TEXTURE_SIZE); if (w > mx) w = mx; var h = w / 4, c = D.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h;
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = (o.shotai || '900 {px}px "Noto Sans JP",sans-serif').replace('{px}', h); x.scale(w / (em * h), 1);
      var base = h * .88, X = 0; Array.prototype.forEach.call(bun, function (k) { [-1, 0, 1].forEach(function (d) { x.fillText(k, X, base + d * h * .005); }); X += (OKURI[k] || 1) * h; });
      if (tJ) gl.deleteTexture(tJ); tJ = e(0, c, gl.LUMINANCE, false); return S;
    }
    moji(); e(2, new ImageData(1, 1), gl.RGBA, false);
    if (o.kuruma) { var im = new Image(); im.onload = function () { try { e(2, (function () { var c = D.createElement('canvas'); c.width = 1024; c.height = 512; c.getContext('2d').drawImage(im, 0, 0, 1024, 512); return c; })(), gl.RGBA, false); if (o.kitara) o.kitara(); } catch (x) { /* 車が無くても、路面は描ける */ } }; im.src = o.kuruma; }
    gl.uniform1i(U.tJ, 0); gl.uniform1i(U.tT, 1); gl.uniform1i(U.tK, 2);
    var w = 0, h = 0, K = null, bai = 0;
    function resize() { w = cv.clientWidth; h = cv.clientHeight; K = S.kumi = kumi(w, h); bai = 0; return S; }
    function kaku(kirei, b) {
      if (!K) resize(); if (!w || !h || gl.isContextLost()) return S;
      var dp = W.devicePixelRatio || 1, n = b || (kirei ? Math.min(dp, 2) : Math.min(dp, K.yoko ? 1.25 : 1.5)); if (n !== bai) { bai = n; cv.width = Math.round(w * n); cv.height = Math.round(h * n); gl.viewport(0, 0, cv.width, cv.height); }
      var ha = K.ji.w / em, A = K.fy / K.fx, bl = Math.min(.42, Math.abs(J.hayasa) * .0105), ku = J.takasa > 1.21 || J.bon === 0 ? 0 : 1;
      gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform2f(U.uS, w, h); gl.uniform4f(U.uC, K.fx, K.fy, K.cx + J.yoko, K.hy);
      gl.uniform4f(U.uM, J.takasa * A, J.utsumuki * Math.PI / 180, K.E, J.nokori); gl.uniform4f(U.uJ, K.ji.x, K.ji.w, K.ji.y, ha * 6); gl.uniform4f(U.uD, K.naka, K.michi, K.obi, J.obi);
      gl.uniform4f(U.uB, ZT, K.han, J.shizumi / K.fy, ku); gl.uniform4f(U.uV, bl, bl > .004 ? 8 : 1, J.ji, J.yokosen); gl.uniform4f(U.uW, (J.susumi + J.nokori) % 4000, J.magari, K.naka, J.kuruma);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return S;
    }
    function dispose() { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); S.okeru = false; }
    cv.addEventListener('webglcontextlost', function (v) { v.preventDefault(); S.okeru = false; if (o.ushinatta) o.ushinatta(); });
    resize(); S.okeru = true; return S;
  }
  W.Unten = { hajime: hajime, kumi: kumi, okuri: okuri };
})(window);
