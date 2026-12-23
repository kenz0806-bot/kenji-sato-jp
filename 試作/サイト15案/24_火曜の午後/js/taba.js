/* 角材。平らな四角が、奥へ続く1本の長い物になって、右手前へ抜ける。window.TABA に入る。
   使い方（トップの見せ場も、下層で1本を抜くときも、同じ）
     var t = TABA.nuki(canvas, {
       w, h                canvas の大きさ（CSS の px）
       men: [x0,y0,x1,y1]  正面の四角（canvas の左上から）
       me: [vx,vy], D      奥の1点と、目までの距離（TABA.me(コマ, 左の縁, 上の縁) で求める）
       L, N                1枚の奥行き（2コマ）と、枚数（1年は52）
       iro: 'ki'           色の名前（ki so ao kk gu ba ha）
       sakai: [y,…]        会議と会議の境（4本まで）
       ji: function (g) {} 正面の字を描く。g は 2D の絵筆で、左上が正面の角、単位は CSS の px
       hizuke: ['12/29',…] 左の側面に出る札（空の文字は、何も出さない）
       hy, ht              札のまん中の高さ（正面の上の縁から）と、字の大きさ
       hyou: [[秒,枚],…]   動きの表。省くと TABA.HYOU
     });                   作れない環境では null
     t.susumu(秒)          表の時刻の姿を描く。終わったら true
     t.egaku(枚, 前の枚)   抜けた枚数を、じかに渡して描く（つまんで引くとき）
     t.dispose()           GPU の置き場を返す
   止まった姿の側面（白の縁に見える、となりの色）は TABA.kabe(…) が SVG の点を返す。 */
(function () {
  'use strict';
  var T = window.TABA = {};
  // 色：正面・上の面・左の側面・字
  T.IRO = {
    ki: ['#B01E63', '#BC6584', '#921751', '#FFFFFF'], so: ['#93BFD6', '#A5C8DB', '#799EB2', '#14171A'],
    ao: ['#0E5F63', '#638184', '#0A4E51', '#FFFFFF'], kk: ['#F0D750', '#F2DC79', '#C8B341', '#14171A'],
    gu: ['#34489A', '#6C75AA', '#2A3A7F', '#FFFFFF'], ba: ['#D8A9AE', '#DDB6BA', '#B38C90', '#14171A'],
    ha: ['#D5D8D7', '#DBDDDC', '#B1B3B3', '#14171A']
  };
  // 奥の1点：左の縁から左へ22コマ、上の縁から上へ1コマ。目の距離は25コマ
  T.me = function (koma, x0, y0, hidari) { return { me: [x0 - (hidari || 22) * koma, y0 - koma], D: 25 * koma, L: 2 * koma }; };
  T.bai = function (z, D) { return 1 / (1 - z / D); };                       // 手前へ z 出た所の、見える大きさ
  T.HYOU = [[.12, 0], [.24, 2.1], [.40, 4.05], [.59, 4.42], [.72, 12.5], [.94, 35], [1.15, 50.6], [1.23, 52.7], [1.50, 59.6]];
  T.HYOU_SP = [[.12, 0], [.24, 1.2], [.40, 2.2], [.59, 2.45], [.72, 11], [.94, 34], [1.15, 50.6], [1.23, 52.6], [1.50, 58.6]];
  // 行き過ぎの出ない、なめらかな補間
  T.utsuri = function (P) {
    var n = P.length, d = [], m = [], i; for (i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
    m[0] = 0; m[n - 1] = d[n - 2]; for (i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { var a = P[i][0] - P[i - 1][0], b = P[i + 1][0] - P[i][0], w = 2 * b + a, v = b + 2 * a; m[i] = (w + v) / (w / d[i - 1] + v / d[i]); } }
    return function (t) {
      if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; var i = 0; while (t > P[i + 1][0]) i++;
      var h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * P[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * P[i + 1][1] + (u3 - u2) * h * m[i + 1];
    };
  };

  var VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    '#version 300 es',
    'precision highp float;precision highp int;',
    'uniform float uBai,uTate,uD,uL,uN,uP0,uP1,uHy,uHh,uJiK,uHiK;uniform vec2 uV;uniform vec4 uH,uS;uniform vec3 uMen,uUe,uYoko;uniform int uHyohon;',
    'uniform sampler2D uJi,uHi;out vec4 o;',
    // 塗装の肌
    'float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float mura(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}',
    'float hada(vec2 q){return (mura(q*.62)-.5)*.022+(mura(q*.19+7.)-.5)*.014+(mura(q*.021+3.)-.5)*.02;}',
    // 溝：d は溝のまん中からの距離。暗い線と、そのとなりの明るいふち
    'float mizo(float d,float w){return 1.-smoothstep(w*.35,w,abs(d));}',
    // z=0 の面に落ちる影（光は左の上、手前から）
    'float kage(vec2 P,float zf,float zt){if(P.x<=uH.z||P.y<uH.y)return 0.;const vec2 a=vec2(.92,.40);',
    ' float lo=max(max(zt,0.),(P.x-uH.z)/a.x),hi=min(zf,(P.x-uH.x)/a.x);lo=max(lo,(P.y-uH.w)/a.y);hi=min(hi,(P.y-uH.y)/a.y);',
    ' float w=5.+lo*.42;return smoothstep(-w*.45,w,hi-lo)*exp(-lo/520.);}',
    'vec4 iro(vec2 p,float n){',
    ' float zf=n*uL,zt=(n-uN)*uL,oku=max(zt,0.),mae=min(zf,uD*.985),hanare=smoothstep(0.,uL*.6,zt);vec2 r=p-uV;',
    // 正面
    ' if(zf<uD*.985){float k=1.-zf/uD;vec2 q=uV+r*k;if(q.x>=uH.x&&q.x<=uH.z&&q.y>=uH.y&&q.y<=uH.w){',
    '  vec2 s=uH.zw-uH.xy,e=q-uH.xy,u=e/s;vec3 c=uMen;',
    '  float akari=1.+.045*(.5-u.x)+.035*(.5-u.y)+hada(e);c*=akari;',
    '  for(int i=0;i<4;i++){float d=q.y-uS[i];if(uS[i]>uH.y){c=mix(c,uYoko*.72,mizo(d,1.15)*.85);c=mix(c,vec3(1),mizo(d-1.6,1.)*.20);}}',
    '  c=mix(c,vec3(1),(1.-smoothstep(.5,1.7,e.x))*.42);c=mix(c,vec3(1),(1.-smoothstep(.5,1.7,e.y))*.34);c=mix(c,uYoko*.8,(1.-smoothstep(.4,1.6,s.x-e.x))*.5);',
    '  float a=textureLod(uJi,u,max(0.,log2(uJiK*k/uBai))).a;c=mix(c,vec3(1),a);return vec4(c,1.);}}',
    // 左の側面
    ' float k=(uH.x-uV.x)/max(r.x,1e-3),z=uD*(1.-k),Y=uV.y+r.y*k;',
    ' if(r.x>0.&&z>=oku&&z<=mae&&Y>=uH.y&&Y<=uH.w){',
    '  float e=Y-uH.y,s=uH.w-uH.y,w=(zf-z)/uL,i=floor(w),f=w-i;vec3 c=uYoko;',
    '  c*=1.+.10*(.42-e/s)+hada(vec2(z,Y))*1.25;',
    '  c*=1.-.40*exp(-z/(uL*.42))*(1.-hanare);',                                                        // 面から出た根もとの暗がり
    '  c=mix(c,vec3(1),.13*exp(-z/(uL*2.4)));',                                                          // 奥は、光にかすむ
    '  c=mix(c,vec3(1),.055*smoothstep(1.2,0.,w));',
    '  for(int j=0;j<4;j++){float d=Y-uS[j];if(uS[j]>uH.y){c=mix(c,uYoko*.42,mizo(d,1.3)*.9);c=mix(c,vec3(1),mizo(d-1.9,1.1)*.22);}}',
    '  float m=min(f,1.-f)*uL,mm=(f<.5?f:f-1.)*uL;c=mix(c,uYoko*.38,mizo(m,1.35)*.92);c=mix(c,vec3(1),mizo(mm-1.9,1.1)*.26);',   // 1枚ごとの目地
    '  if(w<1.6/uL)c=mix(c,vec3(1),.34);',
    '  float v=(e-uHy)/uHh+.5;if(v>0.&&v<1.&&i<uN){float n=i+.5;vec2 q=vec2((mod(i,8.)+clamp(1.-f,.01,.99))/8.,(floor(i/8.)+v)/7.);',
    '   float l=log2(max(uD*k*k/(uH.x-uV.x),k)*uHiK/uBai);c=mix(c,vec3(1),textureLod(uHi,q,clamp(l,0.,3.)).a);}',
    '  c=mix(c,vec3(1),(1.-smoothstep(.6,2.1,e))*.30);return vec4(c,1.);}',
    // 上の面
    ' k=(uH.y-uV.y)/max(r.y,1e-3);z=uD*(1.-k);float X=uV.x+r.x*k;',
    ' if(r.y>0.&&z>=oku&&z<=mae&&X>=uH.x&&X<=uH.z){float w=(zf-z)/uL,f=fract(w);vec3 c=uUe*(1.+hada(vec2(X,z)));c*=1.-.25*exp(-z/(uL*.4))*(1.-hanare);',
    '  c=mix(c,uYoko,mizo(min(f,1.-f)*uL,1.4)*.6);c=mix(c,vec3(1),.12*exp(-z/(uL*2.))+(1.-smoothstep(.6,2.,X-uH.x))*.35);return vec4(c,1.);}',
    // 角材に当たらない所：となりの面への影と、照り返し
    ' if(p.x<uH.x&&p.y>uH.y){float d=uH.x-p.x;return vec4(uMen,.24*exp(-d/(uL*.26))*smoothstep(0.,uL*.8,zf)*(1.-smoothstep(0.,uL*2.,zt)));}',
    ' return vec4(.055,.03,.05,.50*kage(p,zf,zt));}',
    'const vec2 Z[8]=vec2[8](vec2(-.4375,.0625),vec2(-.3125,-.3125),vec2(-.1875,.3125),vec2(-.0625,-.0625),vec2(.0625,.4375),vec2(.1875,-.4375),vec2(.3125,.1875),vec2(.4375,-.1875));',
    'void main(){vec2 g=vec2(gl_FragCoord.x,uTate-gl_FragCoord.y);float s=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715))));vec3 c=vec3(0);float a=0.;',
    ' for(int i=0;i<uHyohon;i++){float n=mix(uP0,uP1,(float(i)+s)/float(uHyohon));vec4 q=iro((g+Z[i%8])/uBai,n);c+=q.rgb*q.rgb*q.a;a+=q.a;}',
    ' if(a<=0.){o=vec4(0);return;}c=sqrt(c/a);a/=float(uHyohon);c+=(s-.5)/255.;o=vec4(c*a,a);}'
  ].join('\n');

  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function e2(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  T.nuki = function (cv, o) {
    var gl = null; try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__manual }); } catch (e) { gl = null; }
    if (!gl) return null;
    var bai = o.bai || Math.min(1.5, window.devicePixelRatio || 1); while (o.w * o.h * bai * bai > 1.9e6 && bai > .75) bai *= .9;
    cv.width = Math.round(o.w * bai); cv.height = Math.round(o.h * bai);
    function tsukuru(s, m) { var x = gl.createShader(s); gl.shaderSource(x, m); gl.compileShader(x); return x; }
    var p = gl.createProgram(); gl.attachShader(p, tsukuru(gl.VERTEX_SHADER, VS)); gl.attachShader(p, tsukuru(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (window.console) console.warn('taba', gl.getProgramInfoLog(p), gl.getShaderInfoLog(gl.getAttachedShaders(p)[1])); return null; }
    gl.useProgram(p); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var U = {}; function u(n) { return U[n] || (U[n] = gl.getUniformLocation(p, n)); }
    var C = T.IRO[o.iro] || T.IRO.ki, H = o.men, mw = H[2] - H[0], mh = H[3] - H[1], hajime = null;
    // 正面の字
    var jk = Math.min(2 * bai, 4096 / mw), c1 = e2(mw * jk, mh * jk), g1 = c1.getContext('2d'); g1.scale(jk, jk); g1.fillStyle = C[3]; if (o.ji) o.ji(g1);
    // 側面の札
    var hk = 2, L = o.L, hh = (o.ht || 30) * 1.6, c2 = e2(L * hk * 8, hh * hk * 7), g2 = c2.getContext('2d'); g2.scale(hk, hk); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'alphabetic'; g2.font = '600 ' + (o.ht || 30) + 'px Figtree, sans-serif';
    (o.hizuke || []).slice(0, 56).forEach(function (s, i) { if (s) g2.fillText(s, (i % 8 + .5) * L, (Math.floor(i / 8) + .5) * hh + (o.ht || 30) * .355); });
    function haru(n, c) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    var t1 = haru(0, c1), t2 = haru(1, c2);
    gl.uniform1i(u('uJi'), 0); gl.uniform1i(u('uHi'), 1); gl.uniform1f(u('uBai'), bai); gl.uniform1f(u('uTate'), cv.height); gl.uniform1f(u('uD'), o.D); gl.uniform1f(u('uL'), L); gl.uniform1f(u('uN'), o.N || 52);
    gl.uniform1f(u('uHy'), o.hy || 40); gl.uniform1f(u('uHh'), hh); gl.uniform1f(u('uJiK'), jk); gl.uniform1f(u('uHiK'), hk); gl.uniform2f(u('uV'), o.me[0], o.me[1]); gl.uniform4f(u('uH'), H[0], H[1], H[2], H[3]);
    var S = (o.sakai || []).slice(0, 4); while (S.length < 4) S.push(-9999); gl.uniform4f(u('uS'), S[0], S[1], S[2], S[3]);
    gl.uniform3fv(u('uMen'), hex(C[0])); gl.uniform3fv(u('uUe'), hex(C[1])); gl.uniform3fv(u('uYoko'), hex(C[2])); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0);
    var P = o.hyou || T.HYOU, f = T.utsuri(P), owari = P[P.length - 1][0], ima = 0, ikiteru = true, z = {
      cv: cv, ji: 0, owari: owari, mai: function (s) { return f(s); },
      egaku: function (n, m) { if (!ikiteru) return; m = m === undefined ? n : m; gl.uniform1f(u('uP0'), m); gl.uniform1f(u('uP1'), n); gl.uniform1i(u('uHyohon'), Math.abs(n - m) > .25 ? 12 : 8); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      susumu: function (s, haba) { var n = f(s), m = f(Math.max(0, s - (haba || Math.min(.017, Math.max(0, s - ima)) * .62))); ima = s; z.egaku(n, m); return s >= owari; },
      dispose: function () { if (!ikiteru) return; ikiteru = false; gl.deleteTexture(t1); gl.deleteTexture(t2); gl.deleteBuffer(b); gl.deleteProgram(p); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); cv.width = cv.height = 1; }
    };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (ikiteru) { ikiteru = false; if (o.kieta) o.kieta(); } });
    return z;
  };

  // 止まった姿の側面。会議 {x,y0,y1} の左の側面が、奥へ n 枚続く形。k は1コマ、me は奥の1点。[[x,y]…] を返す
  T.kabe = function (me, k, x, y0, y1, a, b) {
    var D = 25 * k, L = 2 * k, s = 1 / (1 + a * L / D), t = 1 / (1 + b * L / D), X = function (s) { return me[0] + (x - me[0]) * s; }, Y = function (y, s) { return me[1] + (y - me[1]) * s; };
    return [[X(s), Y(y0, s)], [X(t), Y(y0, t)], [X(t), Y(y1, t)], [X(s), Y(y1, s)]];
  };
})();
