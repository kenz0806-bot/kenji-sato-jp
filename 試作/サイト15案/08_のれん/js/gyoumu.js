// 業務の側：頭の幕を、1枚の面に描く。形は data-maku の数だけで決まり、止まっている間は描かない。道具は、あるページだけで読む
(function () {
  'use strict';
  var D = document, H = D.documentElement, KS = window.KS, MO = D.currentScript ? D.currentScript.src : new URL('js/gyoumu.js', location.href).href;
  var q = function (s, e) { return (e || D).querySelector(s); }, ugoki = function () { return KS ? KS.ugoki() : false; };
  var FS = `#version 300 es
precision highp float;
#define T 6.28318
#define PI 3.14159
uniform vec2 R;uniform float P,F,t,Y,G;uniform vec4 M;uniform int N;uniform vec4 A[6],B[6],C[6],E[6];uniform vec3 K;
out vec4 o;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec2 fuchi(int i,float y){vec4 a=A[i],b=B[i];vec2 e;y=max(y,0.);
 if(b.w<.5)e=mix(a.xy,a.zw,min(1.,y/F));
 else if(y<b.x)e=mix(a.xy,b.yz,pow(y/b.x,2.5));
 else e=mix(b.yz,a.zw,1.-pow(1.-clamp((y-b.x)/(F-b.x),0.,1.),2.4));
 return e+vec2(sin(y*.011+C[i].y),sin(y*.013+C[i].y*2.))*2.4*E[i].z*min(1.,y/F);}
vec3 hida(int i,vec2 p){vec2 e=fuchi(i,p.y);float w=max(e.y-e.x,1.),u=(p.x-e.x)/w,v=p.y/F,n=C[i].x,s=C[i].y,z=w/n,r=E[i].z;
 float yo=Y*v*(.5*sin(t*1.9+u*4.+s)+.3*sin(t*3.1-u*7.))+M.z*exp(-pow((p.x-M.x)/170.,2.)-pow((p.y-M.y)/300.,2.))*sin((p.x-M.x)/62.)*.42;
 float q=u*n+(n2(vec2(u*n*.6+s*7.,v*1.3+s))-.5)*.62*r*min(1.,u*n)*min(1.,(1.-u)*n)+yo;
 float c=.5-.5*cos(T*q),k=floor(q);
 float h=pow(c,.62)*mix(1.,.72+.42*h2(vec2(k,s*13.)),r);
 h+=((n2(vec2(q*2.7+s,v*1.7+s*3.))-.4)*.34*(.25+c)+(n2(vec2(q*7.3,v*2.6+s))-.5)*.09)*(.25+.75*r);
 if(E[i].x>.5){float a=abs(sin(PI*E[i].x*u)),l=smoothstep(.06,.7,v),y=p.y-E[i].y*1.7*pow(a,.8)*mix(.2,1.,v);      // たくし上げの、弧のしわ
  float j=y/mix(64.,34.,v)+.9*n2(vec2(u*E[i].x*1.6+s,v*2.4));h=mix(h,h*.24+.78*pow(.5-.5*cos(T*j),.8)*(.3+.7*a),l);}
 return vec3(h,u,z);}
float suso(int i,float u,float h){float y=F-C[i].z-C[i].w*u-5.+h*9.;if(E[i].x>.5)y-=E[i].y*(1.-pow(abs(sin(PI*E[i].x*u)),.55));return y;}
vec4 nuno(int i,vec2 p){vec2 e=fuchi(i,p.y);if(p.x<e.x-1.||p.x>e.y+1.)return vec4(0);
 vec3 a=hida(i,p);float u=a.y,z=clamp(a.z,8.,150.),W=z*.62,s=suso(i,u,a.x);
 float al=clamp(p.x-e.x+.5,0.,1.)*clamp(e.y-p.x+.5,0.,1.)*clamp(s-p.y+.5,0.,1.);if(al<=0.)return vec4(0);
 float d=1.2,hx=(hida(i,p+vec2(d,0)).x-hida(i,p-vec2(d,0)).x)*W/(2.*d),hy=(hida(i,p+vec2(0,d)).x-a.x)*W/d;
 vec3 n=normalize(vec3(-hx,-hy,1.)),J=normalize(vec3(-.62,-.42,.72)),V=vec3(0,0,1),Q=normalize(J+V);
 float v=p.y/F,b=smoothstep(0.,.78,a.x),kage=smoothstep(.02,.5,hida(i,p-vec2(z*.3,0)).x-a.x);
 float df=pow(max(dot(n,J)*.62+.38,0.),1.7),ao=mix(.16,1.,b)*(1.-.5*kage);
 float an=sqrt(max(0.,1.-pow(dot(normalize(vec3(0,1,hy)),Q),2.)));
 float sp=pow(max(dot(n,Q),0.),9.)*.16+pow(max(dot(n,normalize(vec3(-.3,-.18,1.))),0.),46.)*.30*an,ve=pow(1.-n.z,2.4)*.16;
 float ue=mix(.38,1.,smoothstep(-.05,.62,v)),shita=exp(-(s-p.y)/64.)*.42+exp(-(s-p.y)/9.)*.10,fu=exp(-min(p.x-e.x,e.y-p.x)/7.)*.12;
 float me=(h2(floor(p*P*.9))-.5)*.05+(sin(p.x*2.1)*sin(p.y*2.1))*.012;
 vec3 c=K*(.05+1.55*df*ao*ue)+K*shita*(.35+.9*b)+vec3(.50,.86,.78)*(sp*ao*ue*.62+ve*ue*K.g*2.)*(1.-.7*step(.4,K.r))+K*fu;
 c*=1.+me;c*=1.-.26*smoothstep(1.6,0.,abs(s-p.y-22.))*b;
 if(B[i].w>.5){float y=abs(p.y-B[i].x);c=mix(c,K*(.35+1.3*df)*1.25+.02,smoothstep(8.,7.,y));c*=1.-.45*smoothstep(3.,0.,abs(y-9.));}      // 束ねる帯
 return vec4(c,al);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/P;vec4 g=vec4(0);float yu=p.y-F;vec2 q=p;bool ref=yu>0.;if(ref)q.y=F-yu*1.7;
 for(int i=0;i<6;i++){if(i>=N)break;vec2 e=fuchi(i,q.y);
  if(!ref){float dx=max(e.x-q.x,q.x-e.y),u=clamp((q.x-e.x)/(e.y-e.x),0.,1.),s=suso(i,u,.4),ka=.26*exp(-max(dx,0.)/(q.x>e.y?34.:15.))*smoothstep(s+30.,s-60.,q.y);
   if(dx<=0.)ka=.24*exp(-max(q.y-s,0.)/26.)*step(s,q.y);ka*=G;g=vec4(mix(g.rgb,vec3(.004,.03,.028),ka),g.a+(1.-g.a)*ka);}
  vec4 c=nuno(i,q);if(ref)c.a*=.26*exp(-yu/36.);g=vec4(mix(g.rgb,c.rgb,c.a),g.a+(1.-g.a)*c.a);
  if(ref){vec2 z=fuchi(i,F);if(p.x>z.x-3.&&p.x<z.y+3.){float u=(p.x-z.x)/(z.y-z.x),s=C[i].z+C[i].w*u,ka=.42*exp(-yu/3.4)*exp(-s/14.);g=vec4(g.rgb*(1.-ka*.8),g.a+(1.-g.a)*ka);}}
 }
 o=vec4(pow(max(g.rgb,0.),vec3(1./2.2))*g.a,g.a);}`;

  function tateru(ma) {
    var S = JSON.parse(ma.getAttribute('data-maku')), cv = D.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
    var tsukuru = function (k, s) { var x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, g = gl.createProgram();
    gl.attachShader(g, tsukuru(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(g, tsukuru(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) return null; gl.useProgram(g);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(g, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 'P', 'F', 't', 'Y', 'G', 'M', 'N', 'A', 'B', 'C', 'E', 'K'].forEach(function (n) { U[n] = gl.getUniformLocation(g, n); });
    var ref = 88, w = 0, h = 0, F = 0, Z = [], C = [], T0 = performance.now(), ima = { y: 0, m: 0, x: 0, yy: 0, s: 0, a: [] }, saki = { m: 0, x: 0, yy: 0, s: 0, a: [] }, hashiru = 0, mae = 0, mieru = true;
    function iro() { var c = ma.dataset.iro === 'shiro' ? [224, 231, 228] : (getComputedStyle(ma).getPropertyValue('--g-nuno').match(/\d+/g) || [11, 79, 74]); return c.slice(0, 3).map(function (v) { return Math.pow(v / 255, 2.2); }); }
    function hakaru() {
      w = ma.clientWidth; h = ma.clientHeight; if (!w || !h) return; F = h - ref; Z = matchMedia('(max-width: 767px)').matches ? S.sp : S.pc; var P = Math.min(window.devicePixelRatio || 1, w < 768 ? 2 : 1.5), A = [], B = [], E = []; C = [];
      cv.width = Math.round(w * P); cv.height = Math.round(h * P); gl.viewport(0, 0, cv.width, cv.height);
      Z.forEach(function (s, i) { var x = s.x, y = s.b || x, k = s.t, r = s.r; A.push(x[0] * w, x[1] * w, y[0] * w, y[1] * w); B.push(k ? k[0] * F : 0, k ? k[1] * w : 0, k ? k[2] * w : 0, k ? 1 : 0); C.push(s.n, s.s || 1, 0, (s.k || 0) * F); E.push(s.c ? s.c[0] : 0, s.c ? s.c[1] * F : 0, r === undefined ? 1 : r, 0); if (saki.a[i] === undefined) ima.a[i] = saki.a[i] = s.l || 0; });
      while (A.length < 24) { A.push(0, 0, 0, 0); B.push(0, 0, 0, 0); C.push(1, 0, 0, 0); E.push(0, 0, 0, 0); }
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.P, P); gl.uniform1f(U.F, F); gl.uniform1i(U.N, Z.length); gl.uniform4fv(U.A, A); gl.uniform4fv(U.B, B); gl.uniform4fv(U.E, E); gl.uniform3fv(U.K, iro()); gl.uniform1f(U.G, ma.dataset.iro === 'shiro' ? 1.7 : 1); egaku();
    }
    function egaku() {
      Z.forEach(function (s, i) { C[i * 4 + 2] = (ima.a[i] + ima.s * .42 * (1 - Math.min(1, ima.a[i]))) * F; });
      gl.uniform4fv(U.C, C); gl.uniform1f(U.t, (performance.now() - T0) / 1000); gl.uniform1f(U.Y, ima.y); gl.uniform4f(U.M, ima.x, ima.yy, ima.m, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function koma(n) {      // 1秒に30コマまで。全部が落ち着いたら止まる
      if (!mieru || D.hidden) { hashiru = 0; return; } if (n - mae < 30) { hashiru = requestAnimationFrame(koma); return; } var d = Math.min(.05, (n - mae) / 1000 || .016), k = 1 - Math.exp(-d * 7), nokori = 0; mae = n;
      ima.y *= Math.exp(-d * 1.5); if (ima.y < .012) ima.y = 0; nokori += ima.y; ['m', 'x', 'yy', 's'].forEach(function (c) { ima[c] += (saki[c] - ima[c]) * k; }); nokori += Math.abs(saki.m - ima.m) + Math.abs(saki.s - ima.s) + ima.m * (Math.abs(saki.x - ima.x) + Math.abs(saki.yy - ima.yy)) / 60;
      ima.a.forEach(function (v, i) { var s = saki.a[i] - v; ima.a[i] += s * (1 - Math.exp(-d * 3.2)); nokori += Math.abs(s); }); egaku(); hashiru = nokori > .006 ? requestAnimationFrame(koma) : 0;
    }
    function ugokasu() { if (!ugoki()) { ima.y = 0; ima.m = 0; ima.s = saki.s = 0; ima.a = saki.a.slice(); if (F) egaku(); return; } if (!hashiru) { mae = performance.now(); hashiru = requestAnimationFrame(koma); } }
    cv.addEventListener('webglcontextlost', function () { mieru = false; cv.remove(); ma.classList.remove('deta'); });
    ma.append(cv); hakaru(); requestAnimationFrame(function () { ma.classList.add('deta'); });
    if (window.ResizeObserver) new ResizeObserver(function () { if (ma.clientWidth !== w || ma.clientHeight !== h) hakaru(); }).observe(ma);
    if (window.IntersectionObserver) new IntersectionObserver(function (L) { mieru = L[L.length - 1].isIntersecting; }).observe(ma);
    if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', function (e) {      // 触れた所のひだが、ふくらむ
      if (!mieru) return; var b = ma.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, on = y < F && y > 0 && Z.some(function (s, i) { return x > s.x[0] * w - 30 && x < s.x[1] * w + 30 && y < F * (1 - (saki.a[i] || 0)) + 40; });
      if (!on && !saki.m) return; if (on && !ima.m) { ima.x = x; ima.yy = y; } saki.m = on ? 1 : 0; saki.x = x; saki.yy = y; ugokasu();
    }, { passive: true });
    if (!ma.closest('.g-contact')) addEventListener('scroll', function () { if (!mieru) return; saki.s = Math.max(0, Math.min(1, scrollY / F)); ugokasu(); }, { passive: true });      // 進むと、幕がもう少し上がる
    D.addEventListener('ks:ugoki', ugokasu);
    return { agari: function (i, v) { if (saki.a[i] === v) return; saki.a[i] = v; ima.y = Math.max(ima.y, .5); ugokasu(); }, yurasu: function (v) { ima.y = v; ugokasu(); } };
  }
  var ma = q('.g-maku'), GM = null; try { if (ma && !matchMedia('(forced-colors: active)').matches) GM = tateru(ma); } catch (e) { GM = null; } window.GM = GM;
  if (GM && ugoki()) GM.yurasu(.5);

  // お問い合わせ：欄が1つ埋まるごとに、幕が上がる。届いたら、上がりきる
  var fo = q('#askForm'); if (fo && KS && KS.fomu) { var o = (fo.__ks || {}).o || {}, k0 = o.kawatta, t0 = o.okutta, hitsu = ['message', 'name', 'email']; KS.fomu(fo, {
    kawatta: function (s) { if (k0) k0(s); var n = hitsu.filter(function (k) { return (s.atai[k] || '').trim().length > (k === 'message' ? 4 : 0); }).length; H.setAttribute('data-kakeru', n); if (GM) GM.agari(0, [.03, .13, .24, .36][n]); },
    okutta: function (v) { H.setAttribute('data-kakeru', 'zen'); if (GM) GM.agari(0, .94); if (t0) return t0(v); }
  }); }

  // 写す・道具
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-utsusu]'); if (!b || !KS) return; var x = q(b.getAttribute('data-utsusu')), m = b.dataset.moto || (b.dataset.moto = b.textContent); if (!x) return;
    var bun = x.matches('ol, ul') ? [].map.call(x.children, function (l, i) { return (i + 1) + '. ' + l.textContent.trim(); }).join('\n') : x.textContent.trim(); KS.utsusu(bun, x).then(function () { b.textContent = 'コピーしました'; }, function () { b.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { b.textContent = m; }, 2200); }); });
  var dg = [].slice.call(D.querySelectorAll('[data-dougu]')); if (dg.length) import(new URL('gyoumu-dougu.js', MO).href).then(function (m) { dg.forEach(function (e) { m.default(e, GM); }); }).catch(function () { /* 見本の結果は、そのまま読める */ });
})();
