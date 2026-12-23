/* 「目」の板を描く部品。window.ME に入る（自作の WebGL。よその部品なし）。

  const me = ME.tsukuru(canvas);                     // 使えない環境では null（下に敷いた SVG が、そのまま見える）
  me.ookisa(幅, 高さ, 画素の倍率);                     // CSS の px。大きさが変わったら呼び直す
  me.kaku([{ x, y, h, kaku, atsumi, mado, … }]);      // 渡した分だけ描く。止まっている間は呼ばない（呼ばなければ、何も計算しない）
  me.owaru();

  x, y   板のまん中（canvas の左上から）      h  板の高さ（字の高さ860にあたる px）
  kaku   角度（度）。0＝正面、90＝真横の1本の線、180＝裏（同じ形）。CSS の rotateY と同じ向き
  atsumi 厚み（px）    mado  3つの窓の高さ [上,中,下]（合わせて456）
  iro    'shiro' 黒い舞台の白 ／ 'sumi' 白い面の墨
  suke   窓の透け方 0（暗いガラス）〜1（向こうが見える）   akari  窓の切り口の明るさ [上,中,下] 0〜1
  nama   0＝字の色のまま ／ 1＝光の当たった板           neru  寝かせる角度（度。見本のページ）
  hikari 光の置き場所を決める基準 {x,y,h}（省くと、その板）  D  見る距離（px）
*/
(function () {
  'use strict';
  var XO = 375, XI = 268, UE = 90, SAN = 88, ASHI = 50, TAKASA = 860;
  // 輪郭の20の点を、辺の順に。[横の番号, 縦の番号, 内へ寄せる向き x, y]
  var KEI = [[[0, 8, 1, 1], [0, 0, 1, -1], [3, 0, -1, -1], [3, 8, -1, 1], [2, 8, 1, 1], [2, 7, 1, 1], [1, 7, -1, 1], [1, 8, -1, 1]]];
  [1, 3, 5].forEach(function (i) { KEI.push([[1, i, -1, 1], [1, i + 1, -1, -1], [2, i + 1, 1, -1], [2, i, 1, 1]]); });

  function katachi() {   // 頂点：a0 = 横・縦の番号と寄せる向き、a1 = 前後・奥行きの段・種類・内側か、an = 向き
    var o = [];
    function ten(p, naka, zs, zo, shu, uchi, n) { o.push(p[0], p[1], naka ? p[2] : 0, naka ? p[3] : 0, zs, zo, shu, uchi, n[0], n[1], n[2]); }
    function men(a, b, c, d) { [a, b, c, a, c, d].forEach(function (f) { f(); }); }
    [1, -1].forEach(function (zs) {
      // 平らな面：縦の画2つと、桟4つ
      [[[0, 8, 1, 1], [1, 0, -1, -1]], [[2, 8, 1, 1], [3, 0, -1, -1]], [[1, 1, -1, 1], [2, 0, 1, -1]], [[1, 3, -1, 1], [2, 2, 1, -1]], [[1, 5, -1, 1], [2, 4, 1, -1]], [[1, 7, -1, 1], [2, 6, 1, -1]]].forEach(function (r) {
        var p = r[0], q = r[1], n = [0, 0, zs];
        men(function () { ten(p, 1, zs, 0, 0, 0, n); }, function () { ten([q[0], p[1], q[2], p[3]], 1, zs, 0, 0, 0, n); }, function () { ten(q, 1, zs, 0, 0, 0, n); }, function () { ten([p[0], q[1], p[2], q[3]], 1, zs, 0, 0, 0, n); });
      });
      // 窓のガラス
      [1, 3, 5].forEach(function (i, k) { var n = [0, 0, zs]; men(function () { ten([1, i + 1, 0, 0], 0, zs, 2, 2, k, n); }, function () { ten([2, i + 1, 0, 0], 0, zs, 2, 2, k, n); }, function () { ten([2, i, 0, 0], 0, zs, 2, 2, k, n); }, function () { ten([1, i, 0, 0], 0, zs, 2, 2, k, n); }); });
    });
    KEI.forEach(function (w, wi) {
      w.forEach(function (p, i) {
        var q = w[(i + 1) % w.length], uchi = wi ? 1 : 0, n;
        if (p[0] === q[0]) n = [p[0] === 0 ? -1 : p[0] === 3 ? 1 : wi ? (p[0] === 1 ? 1 : -1) : (p[0] === 1 ? 1 : -1), 0, 0];
        else n = [0, wi ? (p[1] % 2 ? -1 : 1) : (p[1] === 0 ? 1 : -1), 0];
        // 側面
        men(function () { ten(p, 0, 1, 1, 1, uchi, n); }, function () { ten(q, 0, 1, 1, 1, uchi, n); }, function () { ten(q, 0, -1, 1, 1, uchi, n); }, function () { ten(p, 0, -1, 1, 1, uchi, n); });
        // 面取り（45度。両端で、ほんの少しなじむ）
        [1, -1].forEach(function (zs) {
          var a = [n[0] * .86, n[1] * .86, zs * .51], b = [n[0] * .51, n[1] * .51, zs * .86];
          men(function () { ten(p, 0, zs, 1, 1, 0, a); }, function () { ten(q, 0, zs, 1, 1, 0, a); }, function () { ten(q, 1, zs, 0, 1, 0, b); }, function () { ten(p, 1, zs, 0, 1, 0, b); });
        });
      });
    });
    return new Float32Array(o);
  }

  var VS = 'attribute vec4 a0,a1;attribute vec3 an;uniform float uX[4],uY[9];uniform vec4 uM;uniform vec3 uC;uniform vec4 uR;uniform vec3 uS;varying vec3 vP,vL,vN;varying vec3 vK;' +
    'vec3 mawasu(vec3 p){p=vec3(p.x*uR.x+p.z*uR.y,p.y,-p.x*uR.y+p.z*uR.x);return vec3(p.x,p.y*uR.z-p.z*uR.w,p.y*uR.w+p.z*uR.z);}' +
    'void main(){float z=a1.y<.5?uM.x:a1.y<1.5?uM.x-uM.z:uM.y;vec3 l=vec3(uX[int(a0.x+.5)]+a0.z*uM.z,uY[int(a0.y+.5)]+a0.w*uM.z,z*a1.x);' +
    'vL=l;vK=vec3(a1.z,a1.w,z*a1.x);vN=mawasu(an);vP=mawasu(l)+uC;float w=uS.z-vP.z,n=uS.z*.1,f=uS.z*4.;gl_Position=vec4(vP.x*uS.z/uS.x,vP.y*uS.z/uS.y,((f+n)*w-2.*f*n)/(f-n),w);}';

  var FS = 'precision highp float;varying vec3 vP,vL,vN;varying vec3 vK;uniform vec4 uM;uniform vec3 uS,uAk;uniform vec3 uL1[4],uL2[4];uniform float uX[4],uY[9];uniform vec4 uP;uniform vec3 uIro,uMoji,uAo;uniform float uGw,uKan;' +
    // 四角い灯りが、点から見える割合（向き n に。m は面の荒さ）
    'vec3 hen(vec3 a,vec3 b){float x=dot(a,b),y=abs(x),v=(.8543985+(.4965155+.0145206*y)*y)/(3.417594+(4.1616724+y)*y),t=x>0.?v:.5*inversesqrt(max(1.-x*x,1e-7))-v;return cross(a,b)*t;}' +
    'float ake(vec3 n,float m,vec3 q0,vec3 q1,vec3 q2,vec3 q3){vec3 t=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),b=cross(n,t);mat3 M=mat3(t.x,b.x,n.x,t.y,b.y,n.y,t.z,b.z,n.z);vec3 k=vec3(1./m,1./m,1.);' +
    'vec3 a=normalize(M*(q0-vP)*k),c=normalize(M*(q1-vP)*k),d=normalize(M*(q2-vP)*k),e=normalize(M*(q3-vP)*k);vec3 f=hen(a,c)+hen(c,d)+hen(d,e)+hen(e,a);float l=length(f);return max((l*l+f.z)/(l+1.),0.);}' +
    'float sai(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}' +
    'void main(){vec3 N=normalize(vN),V=normalize(vec3(0.,0.,uS.z)-vP);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),g=1.-nv,g5=g*g*g*g*g;vec3 c;float al=1.;' +
    'if(vK.x>1.5){' +                                                     // ガラス
    'float s=ake(R,.03,uL1[0],uL1[1],uL1[2],uL1[3])*3.6+ake(R,.03,uL2[0],uL2[1],uL2[2],uL2[3])*7.,f=(.045+.8*g5)*s;' +
    'int i=int(vK.y+.5);float yu=i==0?uY[1]:i==1?uY[3]:uY[5],ys=i==0?uY[2]:i==1?uY[4]:uY[6],a=i==0?uAk.x:i==1?uAk.y:uAk.z;' +
    'float d=min(min(vL.x-uX[1],uX[2]-vL.x),min(yu-vL.y,vL.y-ys)),e=clamp((uGw-d)/max(uGw*.45,fwidth(d))+.5,0.,1.);' +
    'float hi=.34+.86*clamp((.5-vL.x/(uX[2]-uX[1]))*.5+(vL.y/(uY[0]-uY[8])+.5)*.5,0.,1.)+.9*g;hi*=.55+.45*a+.5*a*(1.-a);' +
    'c=vec3(.0044,.0048,.0056)*(1.-uP.y)+vec3(f);al=mix(1.,clamp(f*1.2+.03,0.,1.),uP.y);c=mix(c,uAo*hi,e);al=max(al,e);' +
    '}else{' +
    'float d1=ake(N,1.,uL1[0],uL1[1],uL1[2],uL1[3]),d2=ake(N,1.,uL2[0],uL2[1],uL2[2],uL2[3]),s1=ake(R,.2,uL1[0],uL1[1],uL1[2],uL1[3]),s2=ake(R,.16,uL2[0],uL2[1],uL2[2],uL2[3]);' +
    'float ao=1.;if(vK.x>.5&&vK.y>.5)ao=1.-.6*pow(clamp((uM.x-abs(vK.z))/max(uM.x-uM.y,.01),0.,1.),.8);' +
    'float f=.045+.5*g5;c=uIro*((d1*3.6+d2*3.5)*ao+uKan)+vec3(1.,.996,.988)*((s1*3.6+s2*7.)*f*ao+uKan*f*1.4);' +
    '}' +
    'c=mix(c,vec3(.8)+(1.-exp(-(c-.8)/.2))*.2,step(.8,c));vec3 o=mix(c*12.92,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));' +
    'if(vK.x<1.5)o=mix(uMoji,o,uP.x);else o=mix(vec3(0.),o,uP.x),al*=uP.x;o+=(sai(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(clamp(o,0.,1.)*al,al);}';

  function sen(h) { return [1, 3, 5].map(function (i) { var v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); }
  function sono(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  var IRO = { shiro: { iro: sen('#F6F4F0'), moji: sono('#F3F2EF'), ao: sen('#9ADBCB'), kan: .035 }, sumi: { iro: sen('#1D1D1F'), moji: sono('#141415'), ao: sen('#0E6A5B'), kan: .55 } };

  // 光の置き場所：基準の板の、左上の手前に大きな四角、右に細い帯
  function v3(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function tan(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function gai(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function akari(c, saki, w, h, ro) {
    var n = tan([saki[0] - c[0], saki[1] - c[1], saki[2] - c[2]]), r = tan(gai([0, 1, 0], n)), u = gai(n, r), a = ro * Math.PI / 180, r2 = v3([r[0] * Math.cos(a), r[1] * Math.cos(a), r[2] * Math.cos(a)], u, Math.sin(a)), u2 = v3([u[0] * Math.cos(a), u[1] * Math.cos(a), u[2] * Math.cos(a)], r, -Math.sin(a)), o = [];
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(function (k) { var p = v3(v3(c, r2, k[0] * w / 2), u2, k[1] * h / 2); o.push(p[0], p[1], p[2]); }); return new Float32Array(o);
  }

  function tsukuru(cv, o) {
    o = o || {}; var gl; try { gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
    var P, U = {}, kazu, W = 0, H = 0, ushinatta = false;
    function junbi() {
      function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
      P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, '#extension GL_OES_standard_derivatives:enable\n' + FS));
      ['a0', 'a1', 'an'].forEach(function (n, i) { gl.bindAttribLocation(P, i, n); }); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
      var n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var na = gl.getActiveUniform(P, i).name; U[na.replace('[0]', '')] = gl.getUniformLocation(P, na); }
      var T = katachi(); kazu = T.length / 11; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, T, gl.STATIC_DRAW);
      [[4, 0], [4, 16], [3, 32]].forEach(function (a, k) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, a[0], gl.FLOAT, false, 44, a[1]); });
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    }
    try { junbi(); } catch (e) { if (window.console) console.warn('me', e.message); return null; }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ushinatta = true; if (o.kieta) o.kieta(true); });
    cv.addEventListener('webglcontextrestored', function () { try { junbi(); ushinatta = false; me.ookisa(W, H, me.bai); if (o.kieta) o.kieta(false); } catch (e) { /* 絵は SVG のまま */ } });
    var me = {
      bai: 1,
      ookisa: function (w, h, bai) { W = w; H = h; me.bai = bai = Math.min(2, bai || 1); var x = Math.max(1, Math.round(w * bai)), y = Math.max(1, Math.round(h * bai)); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; } },
      kesu: function () { if (!ushinatta) { gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } },
      kaku: function (L) {
        if (ushinatta || !W) return; me.kesu();
        L.forEach(function (m) {
          var s = m.h / TAKASA, t = m.atsumi, hz = Math.max(t / 2, .02), D = m.D || H * 1.556, mado = m.mado || [152, 152, 152], I = IRO[m.iro || 'shiro'], b = Math.min(m.h * .0042, hz * .42), a = m.kaku * Math.PI / 180, ne = (m.neru || 0) * Math.PI / 180;
          var Y = [430], k = 430; [UE, mado[0], SAN, mado[1], SAN, mado[2], SAN, ASHI].forEach(function (v) { k -= v; Y.push(k); });
          gl.uniform1fv(U.uX, [-XO * s, -XI * s, XI * s, XO * s]); gl.uniform1fv(U.uY, Y.map(function (v) { return v * s; }));
          gl.uniform4f(U.uM, hz, hz * .3, b, 0); gl.uniform3f(U.uC, m.x - W / 2, H / 2 - m.y, -hz); gl.uniform4f(U.uR, Math.cos(a), Math.sin(a), Math.cos(ne), Math.sin(ne)); gl.uniform3f(U.uS, W / 2, H / 2, D);
          var q = m.hikari || m, u = q.h / 536, c = [q.x - W / 2, H / 2 - q.y, 0];
          gl.uniform3fv(U.uL1, akari([c[0] - 420 * u, c[1] + 1190 * u, 1500 * u], c, 2600 * u, 1500 * u, -14)); gl.uniform3fv(U.uL2, akari([c[0] + 760 * u, c[1] + 60 * u, 260 * u], [c[0] + 200 * u, c[1], 0], 70 * u, 1500 * u, 0));
          gl.uniform4f(U.uP, m.nama === undefined ? 1 : m.nama, m.suke || 0, 0, 0); gl.uniform3fv(U.uIro, I.iro); gl.uniform3fv(U.uMoji, I.moji); gl.uniform3fv(U.uAo, I.ao); gl.uniform1f(U.uKan, I.kan);
          gl.uniform3fv(U.uAk, m.akari || [1, 1, 1]); gl.uniform1f(U.uGw, Math.max(1 / me.bai, m.h * .0024)); gl.drawArrays(gl.TRIANGLES, 0, kazu);
        });
      },
      owaru: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    };
    return me;
  }

  // 字の「目」の、まん中と高さ（文の中の字を測る。el はその1字だけを包む要素）
  function hakaru(el, moto) { var r = el.getBoundingClientRect(), f = parseFloat(getComputedStyle(el).fontSize), z = moto ? moto.getBoundingClientRect() : { left: 0, top: 0 }; return { x: r.left - z.left + r.width / 2, y: r.top - z.top + r.height / 2 + .086 * f, h: f * .86, f: f }; }

  window.ME = { tsukuru: tsukuru, hakaru: hakaru, XO: XO, XI: XI, UE: UE, SAN: SAN, ASHI: ASHI, TAKASA: TAKASA };
})();
