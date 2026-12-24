/* 角の場面：線を引く → 走る → くらべる */
(() => {
  'use strict';
  /* 道と速さの計算。長さはメートル、時間は秒 */
  const K = (() => {
    const HI = Math.PI / 2, MG = 1.5 * 9.81;
    // 道：まっすぐ90m → 直角 → まっすぐ90m。幅12m、内側の丸み6m。車の幅2mを引いて、まん中から左右5mが使える
    const M = { chokusen: 90, maru: 12, haba: 6, tsukaeru: 5, mg: MG, kasoku: 9, chikara: 600, iriguchi: 50, jougen: 60 };
    const A1 = M.chokusen, A2 = A1 + M.maru * HI, L = A2 + M.chokusen;
    // s＝道のまん中に沿った長さ、n＝右（内側）への横の位置
    const ten = (s, n) => {
      if (s <= A1) return [-M.maru + n, s - A1];
      if (s >= A2) return [s - A2, M.maru - n];
      const f = (s - A1) / M.maru, r = M.maru - n; return [-Math.cos(f) * r, Math.sin(f) * r];
    };
    const gyaku = (x, y) => {
      if (y <= 0 && x <= 0) return [y + A1, x + M.maru];
      if (x >= 0 && y >= 0) return [A2 + x, M.maru - y];
      if (x < 0) return [A1 + M.maru * Math.atan2(y, -x), M.maru - Math.hypot(x, y)];
      return x < -y ? [y + A1, x + M.maru] : [A2 + x, M.maru - y];
    };
    const nagasa = P => { const u = [0]; for (let i = 1; i < P.length; i++) u.push(u[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return u; };
    // 点の列を、約 h おきに取り直す（長さを割り切る）
    const torinaosu = (P, h = 1) => {
      const u = nagasa(P), T = u[u.length - 1], n = Math.max(2, Math.round(T / h)), R = [P[0].slice()]; let k = 1;
      for (let i = 1; i < n; i++) { const t = T * i / n; while (k < u.length - 1 && u[k] < t) k++; const w = (t - u[k - 1]) / (u[k] - u[k - 1] || 1); R.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * w, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * w]); }
      R.push(P[P.length - 1].slice()); return R;
    };
    // となり合う3点を通る円から、曲がり具合（1/半径）
    const magari = P => {
      const n = P.length, k = new Array(n).fill(0);
      for (let i = 1; i < n - 1; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], [cx, cy] = P[i + 1], a = Math.hypot(bx - ax, by - ay), b = Math.hypot(cx - bx, cy - by), c = Math.hypot(cx - ax, cy - ay); k[i] = a * b * c ? 2 * ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / (a * b * c) : 0; }
      k[0] = k[1]; k[n - 1] = k[n - 2]; return k;
    };
    // 線（1mおきの点）から、速さと時間。横の力と、加速・減速の力は、合わせて μg まで
    const hashiru = P => {
      const u = nagasa(P), k = magari(P), n = P.length, v = k.map(q => Math.min(M.jougen, Math.sqrt(M.mg / Math.max(Math.abs(q), 1e-9))));
      v[0] = Math.min(v[0], M.iriguchi); const nokori = (w, q) => Math.sqrt(Math.max(0, M.mg * M.mg - (w * w * q) ** 2));
      for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * nokori(v[i + 1], k[i + 1]) * (u[i + 1] - u[i])));
      for (let i = 1; i < n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * Math.min(M.kasoku, M.chikara / v[i - 1], nokori(v[i - 1], k[i - 1])) * (u[i] - u[i - 1])));
      const t = [0]; for (let i = 1; i < n; i++) t.push(t[i - 1] + (u[i] - u[i - 1]) / ((v[i] + v[i - 1]) / 2));
      return { P, u, k, v, t, nagasa: u[n - 1], jikan: t[n - 1] };
    };
    // 節の点を、折れずになめらかに通す（3次のスプライン。両端はまっすぐ）
    const tsunagu = (Q, h = .05) => {
      const u = nagasa(Q), n = Q.length, m2 = [0, 1].map(d => {
        const a = new Array(n).fill(0), b = new Array(n).fill(1), c = new Array(n).fill(0), r = new Array(n).fill(0);
        for (let i = 1; i < n - 1; i++) { const p = u[i] - u[i - 1], q = u[i + 1] - u[i]; a[i] = p / 6; b[i] = (p + q) / 3; c[i] = q / 6; r[i] = (Q[i + 1][d] - Q[i][d]) / q - (Q[i][d] - Q[i - 1][d]) / p; }
        for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; r[i] -= w * r[i - 1]; }
        const z = new Array(n).fill(0); z[n - 1] = r[n - 1] / b[n - 1]; for (let i = n - 2; i >= 0; i--) z[i] = (r[i] - c[i] * z[i + 1]) / b[i]; return z;
      }), R = [];
      for (let i = 1; i < n; i++) { const g = u[i] - u[i - 1], w = Math.max(1, Math.round(g / h)); for (let j = i > 1 ? 1 : 0; j <= w; j++) { const B = j / w, A = 1 - B; R.push([0, 1].map(d => A * Q[i - 1][d] + B * Q[i][d] + ((A ** 3 - A) * m2[d][i - 1] + (B ** 3 - B) * m2[d][i]) * g * g / 6)); } }
      return R;
    };
    // 手のふるえだけをならす：引いた線から e メートル以内で、曲がり方がいちばんゆるやかに変わる線を選ぶ（3mおきの点で解いて、なめらかにつなぐ）
    const waru = (n, om) => { // (I + om・D'D) の式を、先に分けておく。D は3つめの差。帯の幅は3
      const B = Array.from({ length: n }, () => [1, 0, 0, 0]), d = [-1, 3, -3, 1], D = [], W = Array.from({ length: n }, () => [0, 0, 0, 0]);
      for (let i = 0; i + 3 < n; i++) for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) B[i + a][b - a] += om * d[a] * d[b];
      for (let i = 0; i < n; i++) { let q = B[i][0]; for (let k = 1; k <= 3 && i >= k; k++) q -= W[i - k][k] ** 2 * D[i - k]; D[i] = q; for (let j = 1; j <= 3 && i + j < n; j++) { let e = B[i][j]; for (let k = 1; k + j <= 3 && i >= k; k++) e -= W[i - k][k] * W[i - k][k + j] * D[i - k]; W[i][j] = e / q; } }
      return y => { for (let i = 0; i < n; i++) for (let k = 1; k <= 3 && i >= k; k++) y[i] -= W[i - k][k] * y[i - k]; for (let i = 0; i < n; i++) y[i] /= D[i]; for (let i = n - 1; i >= 0; i--) for (let k = 1; k <= 3 && i + k < n; k++) y[i] -= W[i][k] * y[i + k]; return y; };
    };
    const uchi = (x, y, w) => { const [s, n] = gyaku(x, y); return Math.abs(n) <= w ? [x, y] : ten(s, n > 0 ? w : -w); };
    const narasu = (P, e = .7, OM = 3000, KAI = 300) => {
      const w = M.tsukaeru - .02, Q = torinaosu(P, 3).map(p => uchi(...p, w)), n = Q.length, toku = waru(n, OM), Z = Q.map(p => p.slice()), U = Q.map(() => [0, 0]); let R = Q;
      for (let k = 0; k < KAI; k++) {
        const x = toku(Z.map((z, i) => z[0] - U[i][0])), y = toku(Z.map((z, i) => z[1] - U[i][1])); let zure = 0; R = x.map((a, i) => [a, y[i]]);
        R.forEach((p, i) => {
          let a = p[0] + U[i][0], b = p[1] + U[i][1]; for (let j = 0; j < 2; j++) { const d = Math.hypot(a - Q[i][0], b - Q[i][1]); if (d > e) { a = Q[i][0] + (a - Q[i][0]) * e / d; b = Q[i][1] + (b - Q[i][1]) * e / d; } [a, b] = uchi(a, b, w); }
          U[i][0] += p[0] - a; U[i][1] += p[1] - b; zure = Math.max(zure, Math.hypot(p[0] - a, p[1] - b)); Z[i] = [a, b];
        });
      }
      return torinaosu(tsunagu(R).map(p => uchi(...p, M.tsukaeru)), 1);
    };
    return { M, A1, A2, L, ten, gyaku, nagasa, torinaosu, magari, hashiru, tsunagu, narasu };
  })();
  // いちばん速い線：[道に沿った長さ, 横の位置]
  const HAYAI = [[0,-4.97804],[10,-4.98264],[20,-4.9865],[30,-4.99122],[40,-4.99646],[50,-5],[60,-4.90087],[66,-4.5934],[72,-3.91406],[78,-2.67293],[84,-0.60074],[88,1.44702],[90.8562,3.17232],[93.7124,4.20811],[96.5686,4.77942],[99.4248,4.99712],[102.281,4.89978],[105.1372,4.46684],[107.9934,3.60815],[110.8496,2.05933],[116.8496,-0.6925],[122.8496,-2.60128],[128.8496,-3.88329],[134.8496,-4.65235],[140.8496,-4.98071],[146.8496,-4.96944],[148.8496,-4.9398],[158.8496,-4.91345],[168.8496,-4.91476],[178.8496,-4.90991],[188.8496,-4.91196],[198.8496,-4.90953]];
  window.KADO = { K };

  const D = document, ba = D.getElementById('kado'); if (!ba) return;
  const $ = s => ba.querySelector(s), KS = window.KS, ugoku = () => !KS || KS.ugoki(), RT = Math.SQRT1_2;
  const cY = $('.kd-yoru'), cS = $('.kd-sen'), cK = $('.kd-kuruma'), xS = cS.getContext('2d'), xK = cK.getContext('2d'), zu = $('.kd-zu'), koko = $('.kd-koko'), iu = $('.kd-iu'), toki = $('.kd-toki b'), su = (el, v) => { const [a, b] = v.split('.'); if (!el.firstElementChild) el.innerHTML = '<span></span><i>.</i><span></span>'; el.children[0].textContent = a; el.children[2].textContent = b; }, yomu = $('.kd-yomu'), graf = $('.kd-hayasa'), dai = $('.kd-dai');
  const hiraku = Q => K.torinaosu(K.tsunagu(Q), 1), masugu = n => K.torinaosu(Array.from({ length: 1200 }, (_, i) => K.ten(K.L * i / 1199, n)), 1);
  // 大きな円を1つ：外の縁に沿って入り、内の縁に触れ、外の縁に沿って出る
  const maru = () => { const a = K.M.maru + K.M.tsukaeru, b = K.M.maru - K.M.tsukaeru, R = (a - b * RT) / (1 - RT), c = R - a, P = []; for (let y = -90; y < -c; y += .5) P.push([-a, y]); for (let i = 0; i <= 400; i++) { const f = i / 800 * Math.PI; P.push([c - R * Math.cos(f), R * Math.sin(f) - c]); } for (let x = c + .5; x < 90; x += .5) P.push([x, a]); P.push([90, a]); return K.torinaosu(P, 1); };
  const hayai = K.hashiru(hiraku(HAYAI.map(([s, n]) => K.ten(s, n)))), mijikai = K.hashiru(masugu(K.M.tsukaeru));
  const SEN = { uchi: () => mijikai.P, naka: () => masugu(0), soto: maru };

  /* 図の向きと大きさ。PCは山の形、スマホは縦 */
  let k = 1, O = [0, 0], G = [[1, 0], [0, 1]], W = 0, H = 0, bai = 1;
  const hakaru = () => {
    const tate = matchMedia('(max-width:1000px)').matches, r = zu.getBoundingClientRect(), b = ba.getBoundingClientRect(); W = b.width; H = b.height; bai = Math.min(2, devicePixelRatio || 1);
    k = r.width / (tate ? 100 : 153); O = [r.left - b.left + (tate ? 20 : 76.5) * k, r.top - b.top + (tate ? 76.5 : 20) * k]; G = tate ? [[RT, -RT], [-RT, -RT]] : [[RT, RT], [RT, -RT]];
    for (const c of [cS, cK]) { const w = Math.round(W * bai), h = Math.round(H * bai); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
  };
  const utsusu = (O, k, G) => p => [O[0] + k * (G[0][0] * p[0] + G[0][1] * p[1]), O[1] + k * (G[1][0] * p[0] + G[1][1] * p[1])];
  const gamen = p => utsusu(O, k, G)(p), sekai = (X, Y) => { const a = (X - O[0]) / k, b = (Y - O[1]) / k; return [G[0][0] * a + G[1][0] * b, G[0][1] * a + G[1][1] * b]; };

  /* 夜の道 */
  const AKARI = Array.from({ length: 17 }, (_, i) => K.ten(K.L * (i - 3) / 10, -6.1));
  const FS = `#version 300 es
precision highp float;uniform vec2 uO,uT[17];uniform float uK,uH;uniform mat2 uG;uniform vec4 uM[2];out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float z(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float obi(float x,float a,float b,float p){return smoothstep(a-p,a+p,x)*(1.-smoothstep(b-p,b+p,x));}
void main(){
  vec2 q=vec2(gl_FragCoord.x,uH-gl_FragCoord.y),w=uG*((q-uO)/uK);float p=.7/uK,n,s;
  if(w.x<=0.&&w.y<=0.){n=w.x+12.;s=w.y;}else if(w.x>=0.&&w.y>=0.){n=12.-w.y;s=w.x+18.85;}
  else if(w.x<0.){n=12.-length(w);s=12.*atan(w.y,-w.x);}else{float a=w.x+12.,b=12.-w.y;n=min(a,b);s=a<b?w.y:w.x+18.85;}
  float d=abs(n),E=0.,mono=0.,niji=0.;
  for(int i=0;i<17;i++){float r=length(w-uT[i]);E+=274.6/pow(42.25+r*r,1.5);mono+=exp(-r*r*14.);niji+=exp(-r*1.15);}
  // 舗装
  float a=.082*(.80+.34*z(w*.13+3.)+.16*z(w*1.9)+.34*(h(q)-.5));
  a*=1.-.10*obi(abs(fract((s+90.)/19.885)-.5)*19.885,9.88,9.94,p);
  vec3 al=vec3(a*.96,a,a*1.06);
  // 縁の白い線・縁石・低い壁
  float shiro=obi(d,5.60,5.80,p)*(.82+.18*z(w*5.));al=mix(al,vec3(.86),shiro);
  float ku=obi(s,-90.15,-89.85,p)+obi(s,108.70,109.0,p);al=mix(al,vec3(.42),ku*step(d,5.6));
  al=mix(al,vec3(.115,.12,.13),smoothstep(6.0-p,6.0+p,d));
  al=mix(al,vec3(.30,.31,.33),obi(d,6.35,6.72,p));
  float hoka=smoothstep(6.72-p,6.72+p,d);
  // 歩く道
  vec2 t=abs(fract(w/.9)-.5);float me=1.-.22*smoothstep(.5-1.2*p,.5,max(t.x,t.y))*step(p,.2);
  al=mix(al,vec3(.052,.054,.060)*me*(.85+.3*z(w*2.3)),hoka);
  float kage=mix(1.,.34+.66*smoothstep(6.8,9.4,d),hoka);
  vec3 c=al*(E*1.5*kage*vec3(.93,.965,1.)+vec3(.022,.025,.032));
  // 建物
  float bo=max(-21.5-w.x,w.y-21.5),bi=min(w.x+2.5,2.5-w.y),b=max(bo,bi),toi=exp(-max(0.,d-9.)/24.);
  vec2 m=vec2(step(uM[0].x,q.x)*step(q.x,uM[0].z)*step(uM[0].y,q.y)*step(q.y,uM[0].w),step(uM[1].x,q.x)*step(q.x,uM[1].z)*step(uM[1].y,q.y)*step(q.y,uM[1].w));float kesu=1.-clamp(m.x+m.y,0.,1.);
  vec2 ma=vec2(length(max(max(uM[0].xy-q,q-uM[0].zw),0.)),length(max(max(uM[1].xy-q,q-uM[1].zw),0.)))/uK;float usu=mix(1.,.38,step(uM[0].x,uM[0].z-1.)*exp(-min(ma.x,ma.y)*.16));
  if(b>0.){
    // 通りに面して、間口のせまい敷地が、奥へ細長く並ぶ
    float D=21.,u,v,j,x=1.,wd;
    if(bo>0.){if(w.x<-21.5){u=w.y+260.;v=-21.5-w.x;}else{u=w.x+21.5;v=w.y-21.5;x=2.;}j=floor(v/D);v-=j*D;}
    else{float A=w.x+2.5,B=2.5-w.y,ja=floor(A/D),jb=floor(B/D);if(ja<=jb){u=B;v=A-ja*D;j=ja;x=3.;}else{u=A;v=B-jb*D;j=jb;x=4.;}if(ja==jb)x=5.;}
    if(mod(j,2.)>.5)v=D-v;
    float r0=h(vec2(floor(u/13.)+x*31.,j*7.+x));wd=x>4.5?21.:r0>.52?13.:6.5;float i=floor(u/wd);vec2 id=vec2(i+x*57.+wd,j*3.+x);float r=h(id),dp=mix(14.,20.7,h(id+3.));
    float fu=(u/wd-i)*wd,em=min(min(fu,wd-fu),min(v,dp-v)),yane=smoothstep(.30,.30+2.*p,em);
    float y=.0030+.0085*r*r+.0025*z(w*.9);y+=(.0045+.006*r)*obi(em,.32,.62,p);
    vec2 tc=vec2(wd*(.36+.28*h(id+5.)),dp*(.60+.18*h(id+6.))),tr=vec2(1.1+.9*h(id+7.),1.5+1.3*h(id+8.));float to=max(abs(fu-tc.x)-tr.x,abs(v-tc.y)-tr.y),tk=max(abs(fu-tc.x-.8)-tr.x,abs(v-tc.y-.8)-tr.y),aru=step(.38,h(id+11.));
    y*=1.-.6*aru*(1.-smoothstep(0.,2.*p,tk));y=mix(y,.0085+.008*r,aru*(1.-smoothstep(-p,p,to)));
    float ki=step(.45,h(id+12.))*step(abs(fu-wd*(.3+.4*h(id+13.))),.42)*step(abs(v-dp*.27),dp*.16)*step(abs(fract(v/1.55)-.5),.29);y+=.0065*ki;
    c=vec3(y*.95,y*.99,y*1.10)*yane*(.35+.65*toi);
    c+=vec3(.90,.95,1.)*E*yane*(.016*exp(-b*.9)+.045*exp(-b*b*5.));
    c+=vec3(1.,.97,.92)*.12*step(.955,h(id+31.))*step(abs(fu-wd*.5),.8)*step(abs(v-dp*.45),.55)*kesu*toi;
  }else if(hoka>.5){
    float y=bo>-6.?(w.x<-14.?w.y:w.x):(w.y<-3.?w.y:w.x),j=floor(y/1.9),ten=step(.72,h(vec2(j,bo>bi?3.:8.)))*step(abs(fract(y/1.9)-.5),.34);
    c+=vec3(1.,.965,.90)*.050*ten*exp(b*.95)*(1.-exp(b*9.));
  }
  if(hoka>.5)c*=usu;c+=vec3(.95,.975,1.)*(mono*2.2+niji*.13);
  c=c/(1.+c*.55);c=pow(max(c,0.),vec3(1./2.2));c+=(h(q+7.)-.5)/200.;o=vec4(max(c,vec3(.036,.040,.047)),1.);}`;
  const yoru = (cv, w, h, O, k, G, keshi) => {
    const c = D.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!g) return false;
    const pr = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [g.FRAGMENT_SHADER, FS]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(x)); return false; } g.attachShader(pr, x); }
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return false; g.useProgram(pr); const U = n => g.getUniformLocation(pr, n);
    g.uniform2f(U('uO'), ...O); g.uniform1f(U('uK'), k); g.uniform1f(U('uH'), h); g.uniformMatrix2fv(U('uG'), false, [G[0][0], G[0][1], G[1][0], G[1][1]]); g.uniform2fv(U('uT[0]'), AKARI.flat()); g.uniform4fv(U('uM[0]'), keshi || [0, 0, 0, 0, 0, 0, 0, 0]);
    g.viewport(0, 0, w, h); g.drawArrays(g.TRIANGLES, 0, 3); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(c, 0, 0); const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext();
    // 舗装に残る、うすい跡
    const f = utsusu(O, k, G); x.save(); x.lineJoin = 'round'; x.strokeStyle = '#05060a'; for (const [y, a, b] of [[-.86, .5, .07], [.86, .5, .07], [-.86, 1.1, .05], [.86, 1.1, .05], [0, 3.6, .04]]) { x.globalAlpha = b; x.lineWidth = a * k; x.beginPath(); hayai.P.forEach((p, i, A) => { const q = A[Math.min(i + 1, A.length - 1)], r = A[Math.max(i - 1, 0)], l = Math.hypot(q[0] - r[0], q[1] - r[1]); const z = f([p[0] - (q[1] - r[1]) / l * y, p[1] + (q[0] - r[0]) / l * y]); i ? x.lineTo(...z) : x.moveTo(...z); }); x.stroke(); } x.restore();
    return true;
  };

  /* 光の跡：ゆっくり通った所ほど、明るく残る */
  const SHIRO = [[244, 247, 250], [205, 222, 245]], MURA = [[206, 152, 238], [150, 70, 205]];
  const ato = (x, R, a, b, f, w, [shin, niji]) => {
    x.save(); for (let i = a; i < b; i++) {
      const p = f(R.P[i]), q = f(R.P[i + 1]), hi = Math.min(1, 12 / R.v[i]), dan = (c, W, A, cap) => { x.strokeStyle = `rgba(${c},${A})`; x.lineWidth = W; x.lineCap = cap; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); };
      x.globalCompositeOperation = 'lighter'; dan(niji, w * 9, .035 + .06 * hi, 'butt'); dan(niji, w * 4.2, .06 + .13 * hi, 'butt');
      x.globalCompositeOperation = 'source-over'; dan(shin, w * (.75 + .95 * hi), 1, 'round');
    } x.restore();
  };
  const michi = (x, P, f) => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...f(p)) : x.moveTo(...f(p))); };

  /* 真上から見た車。k は1メートルの画素 */
  const kuruma = (x, X, Y, kaku, k, kaji, kage) => {
    x.save(); x.translate(X, Y); x.rotate(kaku);
    x.globalCompositeOperation = 'lighter'; x.save(); x.translate(8.5 * k, 0); x.scale(1, .46); let g = x.createRadialGradient(-5 * k, 0, 0, 0, 0, 9 * k); const c = kage ? '170,90,220' : '225,236,255'; g.addColorStop(0, `rgba(${c},${kage ? .20 : .30})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(-10 * k, -10 * k, 20 * k, 20 * k); x.restore();
    g = x.createRadialGradient(0, 0, 0, 0, 0, 5 * k); g.addColorStop(0, `rgba(${c},${kage ? .34 : .16})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(-5 * k, -5 * k, 10 * k, 10 * k);
    x.globalCompositeOperation = 'source-over'; x.scale(k, k); x.globalAlpha = kage ? .9 : 1;
    const hako = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a - w / 2, b - h / 2, w, h, r); x.fill(); };
    x.fillStyle = kage ? '#A268CC' : '#D5DAE2'; for (const [a, b, l, w, m] of [[1.55, .79, .78, .40, 1], [1.55, -.79, .78, .40, 1], [-1.55, .77, .86, .46, 0], [-1.55, -.77, .86, .46, 0]]) { x.save(); x.translate(a, b); if (m) x.rotate(kaji); hako(0, 0, l, w, .1); x.restore(); }
    x.fillStyle = kage ? '#C58BE6' : '#FFFFFF'; hako(2.42, 0, .30, 1.86, .06); hako(-2.42, 0, .34, 1.12, .06);
    x.beginPath(); x.moveTo(2.62, 0); x.bezierCurveTo(2.55, .20, 1.5, .26, .95, .34); x.bezierCurveTo(.70, .80, -.2, .92, -.85, .80); x.bezierCurveTo(-1.35, .62, -2.0, .32, -2.5, .24); x.lineTo(-2.5, -.24); x.bezierCurveTo(-2.0, -.32, -1.35, -.62, -.85, -.80); x.bezierCurveTo(-.2, -.92, .70, -.80, .95, -.34); x.bezierCurveTo(1.5, -.26, 2.55, -.20, 2.62, 0); x.fill();
    x.fillStyle = kage ? '#3A1552' : '#23272E'; x.beginPath(); x.ellipse(.16, 0, .40, .24, 0, 0, 7); x.fill(); x.restore();
  };
  const itiji = (R, t) => { // 時刻 t の場所・向き・速さ
    const n = R.t.length - 1; if (t >= R.jikan) { const [a, b] = [R.P[n - 1], R.P[n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), z = R.v[n] * (t - R.jikan) / l; return { i: n, p: [b[0] + (b[0] - a[0]) * z, b[1] + (b[1] - a[1]) * z], m: [b[0] - a[0], b[1] - a[1]], kk: 0, v: R.v[n] }; }
    let a = 0, b = n; while (b - a > 1) { const c = a + b >> 1; R.t[c] <= t ? a = c : b = c; } const f = Math.max(0, (t - R.t[a]) / (R.t[b] - R.t[a])), A = R.P[Math.max(0, a - 1)], C = R.P[Math.min(n, b + 1)], P = R.P[a], Q = R.P[b];
    return { i: a, p: [P[0] + (Q[0] - P[0]) * f, P[1] + (Q[1] - P[1]) * f], m: [(Q[0] - A[0]) * (1 - f) + (C[0] - P[0]) * f, (Q[1] - A[1]) * (1 - f) + (C[1] - P[1]) * f], kk: R.k[a] + (R.k[b] - R.k[a]) * f, v: R.v[a] + (R.v[b] - R.v[a]) * f };
  };
  let kita = [];
  const okuKuruma = (L, hika) => { // 車を置き直す（前に描いた所だけ消す）
    for (const r of kita) xK.clearRect(...r); kita = []; xK.setTransform(bai, 0, 0, bai, 0, 0); const kk = Math.max(k, 5.4);
    for (const [q, kage] of L) { const [X, Y] = gamen(q.p), [a, b] = gamen([q.p[0] + q.m[0], q.p[1] + q.m[1]]); if (X < -200 || X > W + 200 || Y < -200 || Y > H + 200) continue; kuruma(xK, X, Y, Math.atan2(b - Y, a - X), kk, Math.atan(-3.2 * q.kk), kage); const z = 20 * kk; kita.push([(X - z), (Y - z), z * 2, z * 2]); }
    for (const [iro, A] of hika || []) if (A > .01) { const p = gamen([90, 18]), q = gamen([90, 6]); xK.save(); xK.globalCompositeOperation = 'lighter'; for (const [w, a] of [[14, .16], [5, .4], [2, 1]]) { xK.strokeStyle = `rgba(${iro},${A * a})`; xK.lineWidth = w; xK.beginPath(); xK.moveTo(...p); xK.lineTo(...q); xK.stroke(); } xK.restore(); kita.push([Math.min(p[0], q[0]) - 20, Math.min(p[1], q[1]) - 20, Math.abs(p[0] - q[0]) + 40, Math.abs(p[1] - q[1]) + 40]); }
  };

  /* いまの段：machi → hiku → totonoe → hashiru → owari */
  let dan = '', R = null, Q = [], P0 = null, saka = false, soto = false, T0 = 0, T1 = 0, ia = 0, ih = 0, ra = 0, botan = false, mieru = false, mae = null;
  const futosa = () => Math.max(1.5, Math.min(2.4, k * .24)), kae = d => { dan = d; ba.dataset.dan = d; };
  const hosoi = (P, a, w = 2, ten = null) => { xS.save(); xS.strokeStyle = `rgba(244,247,250,${a})`; xS.lineWidth = w; xS.lineJoin = xS.lineCap = 'round'; if (ten) xS.setLineDash(ten); michi(xS, P, gamen); xS.stroke(); xS.restore(); };
  const kesu = () => { xS.setTransform(1, 0, 0, 1, 0, 0); xS.clearRect(0, 0, cS.width, cS.height); xS.setTransform(bai, 0, 0, bai, 0, 0); };
  const zenbu = () => { kesu(); hosoi(mijikai.P, .5, 1.1, [2, 5]); ato(xS, hayai, 0, hayai.P.length - 1, gamen, futosa(), MURA); if (R) ato(xS, R, 0, R.P.length - 1, gamen, futosa(), SHIRO); };
  const machikuruma = n => ({ p: K.ten(-4.2, n || 0), m: [0, 1], kk: 0 });
  const okiKoko = p => { const [X, Y] = gamen(p), r = zu.getBoundingClientRect(), b = ba.getBoundingClientRect(); koko.style.transform = `translate(${X + b.left - r.left}px,${Y + b.top - r.top}px)`; };
  const egaku = () => { // いまの段の姿を、はじめから描き直す
    hakaru(); kita = []; xK.setTransform(1, 0, 0, 1, 0, 0); xK.clearRect(0, 0, cK.width, cK.height); kesu();
    if (dan === 'owari' || dan === 'shizuka') { zenbu(); nazotta === null ? 0 : nazoru(nazotta); return; }
    if (dan === 'machi' || dan === 'soto' || dan === 'tochuu' || dan === 'hiku') { if (Q.length) hosoi(Q.map(q => K.ten(saka ? K.L - q[0] : q[0], q[1])), dan === 'soto' ? .35 : .95); okuKuruma([[machikuruma(Q.length && !saka ? Math.max(-5, Math.min(5, Q[0][1])) : 0), false]]); okiKoko(Q.length ? K.ten(saka ? K.L - Q.at(-1)[0] : Q.at(-1)[0], Q.at(-1)[1]) : K.ten(4, 0)); }
    if (dan === 'hashiru' && R) { hosoi(R.P, .42, 1.4); ih = ia = 0; }
  };
  const machi = () => { cancelAnimationFrame(ra); ra = 0; R = null; Q = []; soto = false; iu.textContent = ''; $('.kd-anata').hidden = true; nazotta = null; kae('machi'); egaku(); };

  /* 線を引く */
  const doko = e => { const b = ba.getBoundingClientRect(); return K.gyaku(...sekai(e.clientX - b.left, e.clientY - b.top)); };
  const tasu = (s, n) => { const t = saka ? K.L - s : s; if (t < 0) return; const l = Q.at(-1); if (l && t < l[0] + .3) return; if (t > K.L) return; if (Math.abs(n) > K.M.haba + .35) { soto = true; iu.textContent = '線が、道の外に出ています。'; } Q.push([t, n]); };
  const nobasu = (te, k, he) => { // 端の向きを残したまま、まっすぐへ戻していく
    const [t0, n0] = te, o = [], T = 14; for (let i = 1; ; i++) { const t = t0 + i * he; if (t < 0 || t > K.L) break; const x = i; o.push([t, Math.max(-5, Math.min(5, n0 + k * he * T * (1 - Math.exp(-x / T))))]); } const h = he > 0 ? K.L : 0; if (Math.abs((o.at(-1) || te)[0] - h) > .05) o.push([h, (o.at(-1) || te)[1]]); return o;
  };
  const katamuki = (A, he) => { const a = he > 0 ? A.at(-1) : A[0]; let b = null; for (const q of he > 0 ? A.slice().reverse() : A) if (Math.abs(q[0] - a[0]) > 7) { b = q; break; } return b ? Math.max(-.6, Math.min(.6, (a[1] - b[1]) / (a[0] - b[0]))) : 0; };
  const hikiowari = () => {
    if (soto) { kae('soto'); egaku(); return; }
    if (Q.length < 8 || Q.at(-1)[0] < K.A2 + 12) { if (Q.length < 4) return machi(); kae('tochuu'); egaku(); return; }
    let A = [...nobasu(Q[0], katamuki(Q, -1), -1).reverse(), ...Q, ...nobasu(Q.at(-1), katamuki(Q, 1), 1)]; if (saka) A = A.map(([t, n]) => [K.L - t, n]).reverse();
    const P = A.map(([s, n]) => K.ten(s, n)); hashiraseru(K.narasu(P), P);
  };
  const tsukamu = ba.querySelectorAll('.kd-tsukamu'); let yubi = null;
  const hajime = e => {
    if (e.button > 0 || yubi !== null) return; const [s, n] = doko(e); if (Math.abs(n) > 11) return; e.preventDefault(); botan = false;
    const l = Q.at(-1), tuzuku = dan === 'tochuu' && l && Math.hypot((saka ? K.L - s : s) - l[0], n - l[1]) < 16;
    if (!tuzuku) { if (s > K.A1 && s < K.A2) return; machi(); saka = s > K.L / 2; }
    yubi = e.pointerId; try { e.target.setPointerCapture(yubi); } catch (_) {} kae('hiku'); tasu(Math.max(0, Math.min(K.L, s)), n); egaku();
  };
  const ugokasu = e => { if (e.pointerId !== yubi) return; for (const c of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) tasu(...doko(c)); yotei(); if (!soto && Q.length > 20 && Q.at(-1)[0] > K.L - 1.2) hanasu(e); };
  const hanasu = e => { if (e.pointerId !== yubi) return; yubi = null; hikiowari(); };
  for (const t of tsukamu) { t.addEventListener('pointerdown', hajime); t.addEventListener('pointermove', ugokasu); t.addEventListener('pointerup', hanasu); t.addEventListener('pointercancel', hanasu); t.addEventListener('touchstart', e => { if (e.touches.length < 2) e.preventDefault(); }, { passive: false }); }

  /* 走る */
  const hashiraseru = (P, moto) => {
    cancelAnimationFrame(ra); ra = 0; R = K.hashiru(P); Q = []; iu.textContent = ''; nazotta = null; hakaru();
    if (!ugoku()) { su(toki, R.jikan.toFixed(2)); kae('owari'); return kekka(); }
    const M = K.torinaosu(moto || P, 1), n = R.P.length; P0 = R.P.map((p, i) => M[Math.round(i * (M.length - 1) / (n - 1))]); T1 = performance.now(); su(toki, '0.00'); kae('totonoe'); yotei();
  };
  const koma = now => {
    ra = 0; if (dan === 'hiku') { kesu(); hosoi(Q.map(q => K.ten(saka ? K.L - q[0] : q[0], q[1])), soto ? .4 : .95, 2.2); if (!saka && Q.length) okuKuruma([[machikuruma(Math.max(-5, Math.min(5, Q[0][1]))), false]]); return; }
    if (dan === 'totonoe') { // 引いた線が、すっと整ってから走る
      const u = (now - T1) / (botan ? 700 : 460), f = Math.min(1, u), e = 1 - (1 - f) ** 3; kesu(); if (botan) hosoi(R.P.slice(0, Math.max(2, Math.ceil(e * R.P.length))), .9); else hosoi(R.P.map((p, i) => [P0[i][0] + (p[0] - P0[i][0]) * e, P0[i][1] + (p[1] - P0[i][1]) * e]), .95 - .1 * e);
      okuKuruma([[machikuruma(K.gyaku(...hayai.P[0])[1]), true], [machikuruma(K.gyaku(...R.P[0])[1]), false]]);
      if (u > 1.45) { kesu(); hosoi(R.P, .42, 1.4); ia = ih = 0; T0 = now; kae('hashiru'); } return yotei();
    }
    if (dan === 'hashiru') {
      const t = (now - T0) / 1000; if (!mieru && t < Math.max(R.jikan, hayai.jikan)) return yotei(); const a = itiji(R, t), h = itiji(hayai, t); if (h.i > ih) { ato(xS, hayai, ih, h.i, gamen, futosa(), MURA); ih = h.i; } if (a.i > ia) { ato(xS, R, ia, a.i, gamen, futosa(), SHIRO); ia = a.i; }
      okuKuruma([[h, true], [a, false]], [['206,152,238', t > hayai.jikan ? Math.exp(-(t - hayai.jikan) * 3.2) : 0], ['235,242,255', t > R.jikan ? Math.exp(-(t - R.jikan) * 3.2) : 0]]);
      su(toki, Math.min(t, R.jikan).toFixed(2)); if (t > Math.max(R.jikan, hayai.jikan) + .75) { kae('owari'); return kekka(); } return yotei();
    }
  };
  const yotei = () => { if (!ra) ra = requestAnimationFrame(koma); };
  D.addEventListener('visibilitychange', () => { if (D.hidden) mae = performance.now(); else if (mae && dan === 'hashiru') { T0 += performance.now() - mae; mae = null; } });

  /* 走り終わったあと */
  let nazotta = null; const kaku = (tr, r) => { tr.querySelector('.kd-n').textContent = Math.round(r.nagasa) + 'm'; su(tr.querySelector('.kd-j b'), r.jikan.toFixed(2)); };
  const hayasa = (R, cls) => { const S = R.P.map(p => Math.max(0, Math.min(K.L, K.gyaku(...p)[0]))); graf.querySelector(cls).setAttribute('d', R ? S.map((s, i) => (i ? 'L' : 'M') + s.toFixed(1) + ' ' + (60 - R.v[i]).toFixed(2)).join('') : ''); let j = 0; R.v.forEach((v, i) => { if (v < R.v[j]) j = i; }); return { x: S[j] / K.L * 100, y: (1 - R.v[j] / 60) * 100, v: R.v[j] }; };
  const fuda = (el, q, ue) => { el.textContent = '時速' + Math.round(q.v * 3.6) + 'km'; el.style.left = q.x + '%'; el.style.top = q.y + '%'; el.classList.toggle('kd-ue', ue); };
  const kekka = () => {
    egaku(); okuKuruma([]); kaku($('.kd-hyou .kd-mijikai'), mijikai); kaku($('.kd-hyou .kd-hayai'), hayai); const h = hayasa(hayai, '.kd-g2');
    if (R) { $('.kd-anata').hidden = false; kaku($('.kd-anata'), R); const a = hayasa(R, '.kd-g1'); fuda($('.kd-s1'), a, a.v > h.v); fuda($('.kd-s2'), h, a.v <= h.v); yomu.textContent = `あなたの線、${Math.round(R.nagasa)}メートル、${R.jikan.toFixed(2)}秒。いちばん速い線、${Math.round(hayai.nagasa)}メートル、${hayai.jikan.toFixed(2)}秒。`; } else { graf.querySelector('.kd-g1').removeAttribute('d'); $('.kd-s1').textContent = ''; fuda($('.kd-s2'), h, true); }
    const m = KS && +KS.toki('hannou'), st = $('.kd-start'); if (m > 40 && m < 5000) { st.textContent = `さっきのスタートは、${(m / 1000).toFixed(3)}秒。`; st.hidden = false; }
    if (botan) $('[data-mou]').focus({ preventScroll: true });
  };
  const nazoru = s => { nazotta = s; const f = R => { const S = R.P; let a = 0, b = S.length - 1; while (b - a > 1) { const c = a + b >> 1; K.gyaku(...S[c])[0] <= s ? a = c : b = c; } return itiji(R, R.t[a]); }, h = f(hayai), a = R && f(R); okuKuruma(a ? [[h, true], [a, false]] : [[h, true]]); graf.style.setProperty('--s', s / K.L); graf.setAttribute('aria-valuenow', Math.round(s)); graf.setAttribute('aria-valuetext', `入口から${Math.round(s)}メートル。` + (a ? `あなたの線、時速${Math.round(a.v * 3.6)}キロ。` : '') + `いちばん速い線、時速${Math.round(h.v * 3.6)}キロ。`); };
  graf.addEventListener('pointermove', e => { const r = graf.getBoundingClientRect(); graf.classList.add('kd-n1'); nazoru(Math.max(0, Math.min(K.L, (e.clientX - r.left) / r.width * K.L))); });
  graf.addEventListener('pointerleave', () => { graf.classList.remove('kd-n1'); nazotta = null; okuKuruma([]); });
  graf.addEventListener('keydown', e => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (!d) return; e.preventDefault(); graf.classList.add('kd-n1'); nazoru(Math.max(0, Math.min(K.L, (nazotta === null ? (d > 0 ? 0 : K.L) : nazotta) + d))); });
  graf.addEventListener('blur', () => graf.classList.remove('kd-n1'));
  for (const b of ba.querySelectorAll('[data-sen]')) b.addEventListener('click', () => { if (dan === 'hashiru' || dan === 'totonoe') return; botan = true; soto = false; saka = false; hashiraseru(SEN[b.dataset.sen]()); });
  $('[data-mou]').addEventListener('click', () => { machi(); const tate = matchMedia('(max-width:1000px)').matches, r = (tate ? zu : ba).getBoundingClientRect(), ue = tate ? 66 : 0; if (r.top < ue - 8 || r.top > innerHeight * .4) scrollTo({ top: scrollY + r.top - ue, behavior: ugoku() ? 'smooth' : 'auto' }); if (botan) $('[data-sen]').focus({ preventScroll: true }); });

  /* 1枚の絵 */
  const hiduke = () => new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
  $('[data-e]').addEventListener('click', async () => {
    const r = R || hayai, c = D.createElement('canvas'), w = 1200, h = 1500, k = 9.6, O = [282, 556], G = [[1, 0], [0, -1]], f = utsusu(O, k, G), ji = '"M PLUS 1","Hiragino Sans","Noto Sans CJK JP",sans-serif', suji = '"B612 Mono","M PLUS 1",monospace';
    try { await Promise.all([D.fonts.load(`800 86px "M PLUS 1"`, '佐藤健司がいれば前だけ見ていられる、。秒年月日'), D.fonts.load('400 200px "B612 Mono"', '0123456789.')]); } catch (_) {}
    if (!yoru(c, w, h, O, k, G, [450, 700, 1130, 960, 450, 1150, 1130, 1450])) { c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#0B0C0E'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2A2D33'; x.lineWidth = 12 * k; michi(x, Array.from({ length: 300 }, (_, i) => K.ten(-20 + (K.L + 40) * i / 299, 0)), f); x.stroke(); }
    const x = c.getContext('2d'); ato(x, hayai, 0, hayai.P.length - 1, f, 3.2, MURA); if (R) ato(x, R, 0, R.P.length - 1, f, 3.2, SHIRO);
    const q = itiji(r, r.t[Math.round(r.t.length * .56)]), [X, Y] = f(q.p), z = f([q.p[0] + q.m[0], q.p[1] + q.m[1]]), y = itiji(hayai, r.t[Math.round(r.t.length * .56)]), [X2, Y2] = f(y.p), z2 = f([y.p[0] + y.m[0], y.p[1] + y.m[1]]); kuruma(x, X2, Y2, Math.atan2(z2[1] - Y2, z2[0] - X2), k * 1.25, Math.atan(-3.2 * y.kk), true); if (R) kuruma(x, X, Y, Math.atan2(z[1] - Y, z[0] - X), k * 1.25, Math.atan(-3.2 * q.kk), false);
    const kaku = (t, X, Y, F, iro) => { x.font = F; x.fillStyle = iro; x.fillText(t, X, Y); return x.measureText(t).width; };
    const [ia1, ib1] = r.jikan.toFixed(2).split('.'), iro = R ? '#F4F5F6' : '#C58BE6', F1 = `400 200px ${suji}`; x.letterSpacing = '-8px'; let l = kaku(ia1, 424, 900, F1, iro) - 14; l += kaku('.', 424 + l, 900, F1, iro) - 66; l += kaku(ib1, 424 + l, 900, F1, iro); x.letterSpacing = '0px'; kaku('秒', 424 + l + 16, 900, `700 56px ${ji}`, R ? '#F4F5F6' : '#C58BE6'); if (R) kaku(`いちばん速い線　${hayai.jikan.toFixed(2)}秒`, 434, 966, `500 32px ${ji}`, '#C58BE6');
    kaku('佐藤健司がいれば、', 434, 1194, `700 40px ${ji}`, '#F4F5F6'); x.letterSpacing = '-3px'; kaku('前だけ、', 430, 1296, `800 88px ${ji}`, '#FFFFFF'); kaku('見ていられる。', 430, 1400, `800 88px ${ji}`, '#FFFFFF'); x.letterSpacing = '0px'; x.textAlign = 'right'; kaku(hiduke(), 1140, 1452, `500 26px ${ji}`, '#C9CDD4');
    const im = dai.querySelector('img'); im.alt = `夜の直角の角を、真上から見た絵。${R ? `あなたの線、${Math.round(R.nagasa)}メートル、${R.jikan.toFixed(2)}秒。` : ''}いちばん速い線、${hayai.jikan.toFixed(2)}秒。佐藤健司がいれば、前だけ、見ていられる。${hiduke()}`; im.src = c.toDataURL('image/jpeg', .92); dai.showModal();
  });
  dai.addEventListener('click', e => { if (e.target === dai) dai.close(); });

  /* 近づいたら、夜を描く */
  let nuri = ''; const nuru = () => {
    hakaru(); const b = Math.min(1.5, devicePixelRatio || 1), na = [Math.round(W), Math.round(H), k.toFixed(3), O.map(Math.round)].join(); if (na === nuri) return; nuri = na; const m = ba.getBoundingClientRect(), r = [...ba.querySelectorAll('.kd-moji,.kd-hyou')].flatMap(e => { const q = e.getBoundingClientRect(); return [q.left - m.left - 24, q.top - m.top - 24, q.right - m.left + 24, q.bottom - m.top + 24].map(v => v * b); });
    ba.classList.toggle('kd-nutta', yoru(cY, Math.round(W * b), Math.round(H * b), O.map(v => v * b), k * b, G, r));
  };
  const yaru = () => { if (mieru) { nuru(); egaku(); } };
  new IntersectionObserver(([e]) => { mieru = e.isIntersecting; if (mieru) { if (nuri) yaru(); else setTimeout(() => (window.requestIdleCallback || setTimeout)(yaru), 2600); } }, { rootMargin: '500px' }).observe(ba);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !nuri) { mieru = true; yaru(); } }, { rootMargin: '-1px' }).observe(ba);
  let mt = 0; new ResizeObserver(() => { clearTimeout(mt); mt = setTimeout(() => { if (mieru) { nuru(); egaku(); if (dan === 'hashiru') yotei(); } }, 160); }).observe(ba);
  const hajimeru = () => { if (ugoku()) machi(); else { R = null; kae('shizuka'); hakaru(); kekka(); } }; hajimeru(); D.addEventListener('ks:ugoki', () => { cancelAnimationFrame(ra); ra = 0; hajimeru(); });
  window.KADO.miru = () => ({ dan, k, O, G, R, hayai, mijikai, gamen, hashiraseru, SEN });
})();
