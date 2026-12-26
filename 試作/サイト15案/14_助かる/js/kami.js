/* 面と灯り。.ka の中の SVG に data-h（px。＋は浮き、−はくぼみ）を付けた形が、低い灯りで立つ。
   使い方は kata/kimari.md の「絵の核」。JavaScript が無いときは、同じ SVG が止まった絵になる（css/kihon.css）。 */
(() => {
  'use strict';
  const W = window, D = document, KOKO = D.documentElement;
  const OBI = 15, HIRO = .68, COT = 7;                                // 距離を正確に出す帯（px）、肩の幅÷浮き、影の長さ÷浮き
  const HI = { hidari: [COT * Math.SQRT1_2, COT * Math.SQRT1_2], migi: [-COT * Math.SQRT1_2, COT * Math.SQRT1_2], ue: [0, COT] };
  const MEN = [];
  const kagiru = (v, a, b) => v < a ? a : v > b ? b : v;
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const ugoki = () => W.KS && KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 形 → 線分 ---- */
  const senbun = (d, M) => {
    const S = [], K = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [];
    let i = 0, c = '', x = 0, y = 0, x0 = 0, y0 = 0, px, py;
    const n = () => +K[i++], X = (a, b) => M.a * a + M.c * b + M.e, Y = (a, b) => M.b * a + M.d * b + M.f;
    const he = (a, b) => { const u = X(a, b), v = Y(a, b); if (u !== px || v !== py) S.push(px, py, u, v); px = u; py = v; x = a; y = b; };
    const maga = (P) => {                                                // 2次・3次の曲線を、0.1px より外れない細かさで折れ線にする
      const Q = P.map(([a, b]) => [X(a, b), Y(a, b)]), k = Q.length;
      const f = k === 3 ? Math.hypot(Q[0][0] - 2 * Q[1][0] + Q[2][0], Q[0][1] - 2 * Q[1][1] + Q[2][1]) / 4
        : Math.max(Math.hypot(Q[0][0] - 2 * Q[1][0] + Q[2][0], Q[0][1] - 2 * Q[1][1] + Q[2][1]), Math.hypot(Q[1][0] - 2 * Q[2][0] + Q[3][0], Q[1][1] - 2 * Q[2][1] + Q[3][1])) * .75;
      const m = kagiru(Math.ceil(Math.sqrt(f / .1)), 1, 40);
      for (let j = 1; j <= m; j++) {
        const t = j / m, s = 1 - t;
        he(...(k === 3 ? [0, 1].map(q => s * s * P[0][q] + 2 * s * t * P[1][q] + t * t * P[2][q]) : [0, 1].map(q => s * s * s * P[0][q] + 3 * s * s * t * P[1][q] + 3 * s * t * t * P[2][q] + t * t * t * P[3][q])));
      }
    };
    while (i < K.length) {
      if (/[a-zA-Z]/.test(K[i])) c = K[i++];
      const r = c === c.toLowerCase(), ox = r ? x : 0, oy = r ? y : 0;
      switch (c.toUpperCase()) {
        case 'M': x = ox + n(); y = oy + n(); x0 = x; y0 = y; px = X(x, y); py = Y(x, y); c = r ? 'l' : 'L'; break;
        case 'L': he(ox + n(), oy + n()); break;
        case 'H': he(ox + n(), y); break;
        case 'V': he(x, oy + n()); break;
        case 'Q': maga([[x, y], [ox + n(), oy + n()], [ox + n(), oy + n()]]); break;
        case 'C': maga([[x, y], [ox + n(), oy + n()], [ox + n(), oy + n()], [ox + n(), oy + n()]]); break;
        case 'Z': he(x0, y0); break;
        default: return null;
      }
    }
    return S;
  };
  const A = (e, k) => parseFloat(e.getAttribute(k)) || 0;
  const katachi = (e, M) => {                                            // SVG の部品1つ → 線分（面の中の px）
    const t = e.tagName;
    if (t === 'path') { const s = senbun(e.getAttribute('d') || '', M); if (s) return s; }
    if (t === 'rect') {
      const x = A(e, 'x'), y = A(e, 'y'), w = A(e, 'width'), h = A(e, 'height'), r = Math.min(A(e, 'rx') || A(e, 'ry'), w / 2, h / 2), k = r * .4477;
      return senbun(r ? `M${x + r} ${y}H${x + w - r}C${x + w - k} ${y} ${x + w} ${y + k} ${x + w} ${y + r}V${y + h - r}C${x + w} ${y + h - k} ${x + w - k} ${y + h} ${x + w - r} ${y + h}H${x + r}C${x + k} ${y + h} ${x} ${y + h - k} ${x} ${y + h - r}V${y + r}C${x} ${y + k} ${x + k} ${y} ${x + r} ${y}Z` : `M${x} ${y}h${w}v${h}h${-w}z`, M);
    }
    if (t === 'line') return senbun(`M${A(e, 'x1')} ${A(e, 'y1')}L${A(e, 'x2')} ${A(e, 'y2')}`, M);
    if (t === 'polygon' || t === 'polyline') return senbun('M' + e.getAttribute('points') + (t === 'polygon' ? 'z' : ''), M);
    const L = e.getTotalLength(), n = kagiru(Math.ceil(L * Math.hypot(M.a, M.b) / 3), 24, 400), S = [];   // 円・だ円・弧のある線は、測りながら拾う
    let p = e.getPointAtLength(0), ax = M.a * p.x + M.c * p.y + M.e, ay = M.b * p.x + M.d * p.y + M.f;
    for (let i = 1; i <= n; i++) { p = e.getPointAtLength(L * i / n); const bx = M.a * p.x + M.c * p.y + M.e, by = M.b * p.x + M.d * p.y + M.f; S.push(ax, ay, bx, by); ax = bx; ay = by; }
    return S;
  };

  /* ---- 線分 → ふちまでの距離（中は−） ---- */
  const kyori = (S, w, h, sen, B) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < S.length; i += 2) { if (S[i] < x0) x0 = S[i]; if (S[i] > x1) x1 = S[i]; if (S[i + 1] < y0) y0 = S[i + 1]; if (S[i + 1] > y1) y1 = S[i + 1]; }
    const o = OBI + (sen || 0), a0 = Math.max(0, Math.floor((x0 - o) * B)), b0 = Math.max(0, Math.floor((y0 - o) * B)), a1 = Math.min(w, Math.ceil((x1 + o) * B)), b1 = Math.min(h, Math.ceil((y1 + o) * B));
    const n = a1 - a0, m = b1 - b0; if (n <= 0 || m <= 0) return null;
    const d = new Float32Array(n * m).fill(o * o), gyo = sen ? null : Array.from({ length: m }, () => []);
    for (let i = 0; i < S.length; i += 4) {
      const ax = S[i], ay = S[i + 1], bx = S[i + 2], by = S[i + 3], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9;
      const c0 = Math.max(0, Math.floor((Math.min(ax, bx) - o) * B) - a0), c1 = Math.min(n, Math.ceil((Math.max(ax, bx) + o) * B) - a0), r0 = Math.max(0, Math.floor((Math.min(ay, by) - o) * B) - b0), r1 = Math.min(m, Math.ceil((Math.max(ay, by) + o) * B) - b0);
      for (let r = r0; r < r1; r++) {
        const qy = (r + b0 + .5) / B - ay;
        for (let c = c0, j = r * n + c0; c < c1; c++, j++) {
          const qx = (c + a0 + .5) / B - ax; let t = (qx * dx + qy * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const u = qx - t * dx, v = qy - t * dy, e = u * u + v * v; if (e < d[j]) d[j] = e;
        }
      }
      if (gyo && ay !== by) {
        const up = ay < by, ya = up ? ay : by, yb = up ? by : ay;
        for (let r = Math.max(0, Math.ceil(ya * B - .5) - b0); r < m; r++) { const y = (r + b0 + .5) / B; if (y >= yb) break; if (y >= ya) gyo[r].push([ax + dx * (y - ay) / dy, up ? 1 : -1]); }
      }
    }
    for (let j = 0; j < d.length; j++) d[j] = Math.sqrt(d[j]) - (sen ? sen / 2 : 0);
    if (gyo) for (let r = 0; r < m; r++) {
      const g = gyo[r].sort((p, q) => p[0] - q[0]); let k = 0;
      for (let i = 0; i < g.length - 1; i++) { k += g[i][1]; if (k) for (let c = Math.max(0, Math.ceil(g[i][0] * B - .5) - a0), e = Math.min(n, Math.ceil(g[i + 1][0] * B - .5) - a0); c < e; c++) d[r * n + c] *= -1; }
    }
    return { a0, b0, n, m, d };
  };

  /* ---- 書いた言葉 → 線分（書体が届いているときだけ） ---- */
  const TE = D.createElement('canvas'), T2 = TE.getContext('2d', { willReadFrequently: true });
  const moji = (c, em) => {
    const f = Math.min(1.5, 420 / em), E = em * f, sh = '800 ' + E + 'px Murecho'; T2.font = sh; const s = T2.measureText(c), l = Math.ceil(s.actualBoundingBoxLeft) + 2, u = Math.ceil(s.actualBoundingBoxAscent) + 2;
    const w = Math.max(1, l + Math.ceil(s.actualBoundingBoxRight) + 3), h = Math.max(1, u + Math.ceil(s.actualBoundingBoxDescent) + 3); TE.width = w; TE.height = h; T2.font = sh; T2.fillText(c, l, u);
    const P = T2.getImageData(0, 0, w, h).data, v = (x, y) => P[(y * w + x) * 4 + 3] / 255 - .5, S = [], q = (a, b) => a / (a - b);
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const a = v(x, y), b = v(x + 1, y), e = v(x + 1, y + 1), g = v(x, y + 1), k = (a > 0) | (b > 0) << 1 | (e > 0) << 2 | (g > 0) << 3; if (!k || k === 15) continue;
      const N = [x + q(a, b), y], E_ = [x + 1, y + q(b, e)], Z = [x + q(g, e), y + 1], O = [x, y + q(a, g)], p = (s, t) => S.push((s[0] + .5) / f, (s[1] + .5) / f, (t[0] + .5) / f, (t[1] + .5) / f);
      ({ 1: () => p(O, N), 2: () => p(N, E_), 3: () => p(O, E_), 4: () => p(E_, Z), 5: () => { p(O, N); p(E_, Z); }, 6: () => p(N, Z), 7: () => p(O, Z), 8: () => p(Z, O), 9: () => p(Z, N), 10: () => { p(N, E_); p(Z, O); }, 11: () => p(Z, E_), 12: () => p(E_, O), 13: () => p(E_, N), 14: () => p(N, O) })[k]();
    }
    return { S, l: -s.actualBoundingBoxLeft / f, r: s.actualBoundingBoxRight / f, u: u / f, x: l / f };
  };

  /* ---- 高さの地図 ---- */
  const kata = u => u >= 1 ? 1 : u <= 0 ? 0 : u * (u * (3 - 2 * u) * .6 + .4);
  const chizu = (m, G) => {
    const { w, h, B } = m, n = w * h, P = new Float32Array(n), Q = new Float32Array(n), K = new Float32Array(n).fill(1e3), N = new Float32Array(n); let U = null, saidai = 0, hx0 = 1e9, hx1 = 0, hy0 = 1e9, hy1 = 0;
    for (const g of G) {
      const q = kyori(g.S, w, h, g.sen, B); if (!q) continue;
      if (g.une) {
        U = U || new Uint8Array(n * 2);
        for (let r = 0, j = 0; r < q.m; r++) for (let c = 0, i = (r + q.b0) * w + q.a0; c < q.n; c++, i++, j++) { const v = kagiru(.5 - q.d[j] * B, 0, 1) * 255; if (v > U[i * 2 + g.une - 1]) U[i * 2 + g.une - 1] = v; }
        continue;
      }
      if (!g.h) continue; hx0 = Math.min(hx0, q.a0); hx1 = Math.max(hx1, q.a0 + q.n); hy0 = Math.min(hy0, q.b0); hy1 = Math.max(hy1, q.b0 + q.m);
      const H = g.h, k = g.kata || Math.abs(H) * HIRO, X = H > 0 ? P : Q; saidai = Math.max(saidai, H);
      for (let r = 0, j = 0; r < q.m; r++) for (let c = 0, i = (r + q.b0) * w + q.a0; c < q.n; c++, i++, j++) {
        const d = q.d[j], a = d < 0 ? -d : d; if (d < 0) { const v = H * kata(a / k); if (H > 0 ? v > X[i] : v < X[i]) X[i] = v; }
        if (a < K[i]) { K[i] = a; N[i] = H > 0 ? H : 0; }
      }
    }
    for (let i = 0; i < n; i++) P[i] += Q[i];
    const e1 = .94 / B, e2 = 1.31 / B, t = (i, j, s) => { if (K[j] + s < K[i]) { K[i] = K[j] + s; N[i] = N[j]; } };                  // 帯の外の距離は、となりから伝える（少し短めに）
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (K[i] >= OBI - 1) { if (x) t(i, i - 1, e1); if (y) { t(i, i - w, e1); if (x) t(i, i - w - 1, e2); if (x < w - 1) t(i, i - w + 1, e2); } }
    for (let y = h - 1, i = n - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) if (K[i] >= OBI - 1) { if (x < w - 1) t(i, i + 1, e1); if (y < h - 1) { t(i, i + w, e1); if (x < w - 1) t(i, i + w + 1, e2); if (x) t(i, i + w - 1, e2); } }
    const X0 = Math.max(1, hx0 - 5), X1 = Math.min(w - 1, hx1 + 5), Y0 = Math.max(1, hy0 - 5), Y1 = Math.min(h - 1, hy1 + 5);                       // しなり：形のまわりだけ、なだらかにする
    for (let k = Math.max(1, Math.round(3 * B * B)); k--;) {
      for (let y = Y0; y < Y1; y++) for (let x = X0, i = y * w + X0; x < X1; x++, i++) Q[i] = (P[i - 1] + P[i] + P[i + 1]) / 3;
      for (let y = Y0; y < Y1; y++) for (let x = X0, i = y * w + X0; x < X1; x++, i++) P[i] = (Q[y > Y0 ? i - w : i] + Q[i] + Q[y < Y1 - 1 ? i + w : i]) / 3;
    }
    return { H: P, K, N, U, saidai };
  };

  /* ---- 描く所（1つを全部の面で使い回す） ---- */
  const KYOTSU = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D u_t, u_m, u_u; uniform vec2 u_ok, u_tb, u_v, u_l, u_okure, u_gyou; uniform vec4 u_ten, u_ut, u_yubi; uniform float u_b, u_me, u_sori, u_B, u_meko;
vec2 koko(){ return vec2(gl_FragCoord.x, u_ok.y*u_b - gl_FragCoord.y)/u_b; }
vec2 kage(vec2 p){ vec2 q=p-u_ten.xy; float r=length(q)+1e-3; return mix(u_v, q/r*clamp(r/8.,20.,84.)/8., u_ten.z); }`;
  const YAKU = KYOTSU + `
layout(location=0) out vec4 o1; layout(location=1) out vec4 o2;
float soto(vec2 p){ float h=0.; if(u_yubi.z>0.){ vec2 q=(p-u_yubi.xy)/u_yubi.w; float r=dot(q,q); h-=u_yubi.z*(1.-r)*exp(-r); }
  if(u_sori>0.){ float a=(p.x-u_ok.x*.70)*.94-(p.y-u_ok.y*.5)*.34; h+=u_sori*(a<0.?exp(-a*a/(u_ok.x*u_ok.x*.10)):exp(-a*a/3800.)); } return h; }
float ima(vec4 t, vec2 p){ float v=clamp((u_ut.x-dot(p,u_okure))/u_ut.y,0.,1.); v=1.-(1.-v)*(1.-v)*(1.-v); return mix(t.r,t.g,v); }
float ara(vec2 p){ return ima(texture(u_t,p*u_tb),p)+soto(p); }
float taka(vec2 p){ vec2 q=p*u_B-.5, f=fract(q), i=q-f+.5, f2=f*f, f3=f2*f, w0=(1.-3.*f+3.*f2-f3)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, g0=w0+w1, g1=w2+w3, a=(i-1.+w1/g0)/u_B, b=(i+1.+w3/g1)/u_B;
  return ((ima(texture(u_t,a*u_tb),p)*g0.x+ima(texture(u_t,vec2(b.x,a.y)*u_tb),p)*g1.x)*g0.y+(ima(texture(u_t,vec2(a.x,b.y)*u_tb),p)*g0.x+ima(texture(u_t,b*u_tb),p)*g1.x)*g1.y)+soto(p); }
float gyou(vec2 q, float t){ return q.y<u_gyou.x?mix(1.,u_gyou.y,smoothstep(.7,2.,t/u_ut.z)):1.; }
float M(vec2 p){ return texture(u_m,p/(512.*u_me)).r*u_me; }
void main(){
  vec2 p=koko(), v=kage(p); float c=length(v); vec2 l=c>1e-3?-v/c:u_l; vec4 t0=texture(u_t,p*u_tb); float h0=taka(p), T=u_ut.z, se=clamp(h0/max(T,.01),-1.,1.), ue=max(se,0.), mk=(1.-.72*ue*ue)*u_meko;
  float t=1.4, hz=0., tm=0., pk=1e4, dt=1., te=u_sori>0.?20.:400., saki=min(300.,(T+u_sori)/.04);
  for(int i=0;i<96;i++){ vec2 q=p+l*t; vec4 s=texture(u_t,q*u_tb); float h=ima(s,q)+soto(q), yk=0.;
    if(h<s.a*.3&&s.b<12.){ float y=clamp((s.b*s.b+dt*dt-pk*pk)/(2.*dt),0.,s.b), tt=max(t-y,1.); yk=s.a*clamp(1.-sqrt(max(s.b*s.b-y*y,0.))/(tt*.055),0.,1.)*smoothstep(8.,30.,tt); } pk=s.b;
    float n=(max(h,yk)*gyou(q,t)-h0)/t; if(n>hz){ hz=n; tm=h>yk?t:0.; } if(t>saki||(T+u_sori-h0)/t<hz*.999) break; dt=min(max(s.b*.8-.5,.7),te); t+=dt; }
  if(tm>0.) for(int i=0;i<5;i++){ float e=max(tm+(float(i)-2.)*.4,.6); vec2 q=p+l*e; hz=max(hz,(ara(q)*gyou(q,e)-h0)/e); }
  float mz=0., m0=M(p); const float Q[10]=float[10](1.2,2.2,3.7,5.8,8.8,13.,20.,31.,50.,82.); for(int i=0;i<10;i++) mz=max(mz,(M(p+l*Q[i]*u_me)-m0)*mk/(Q[i]*u_me));
  const float e=1.; vec2 g=vec2(taka(p+vec2(e,0.))-taka(p-vec2(e,0.)), taka(p+vec2(0.,e))-taka(p-vec2(0.,e)))/(2.*e);
  const float d=.8; vec2 m=vec2(M(p+vec2(d,0.))-M(p-vec2(d,0.)), M(p+vec2(0.,d))-M(p-vec2(0.,d)))/(2.*d)*mk;
  vec2 u=texture(u_u,p*u_tb).rg; m+=.16*(u.r*cos((p.x+p.y)*.7071*1.2566)*vec2(.7071)+u.g*cos((p.x-p.y)*.7071*1.2566)*vec2(.7071,-.7071));
  float N=1./sqrt(1.+dot(g,g)); o1=vec4(hz,mz,dot(g+m,l)*N,N);
  o2=vec4(se,t0.b*(1.-smoothstep(.0,.3,ue)*2.),clamp((texture(u_t,(p+l*2.5)*u_tb).b-texture(u_t,(p-l*2.5)*u_tb).b)/5.,0.,1.)*step(ue,.3),clamp(1.-N*N,0.,1.));
}`;
  const NURU = KYOTSU + `
uniform sampler2D u_1, u_2; uniform vec3 u_F, u_A, u_kurai; uniform vec4 u_ko, u_fuchi; uniform float u_na; out vec4 o; const vec2 NA[16]=vec2[16](NARASU);
void main(){
  ivec2 z=ivec2(gl_FragCoord.xy), z1=ivec2(u_ok*u_b)-1; vec4 a=texelFetch(u_1,z,0), b=texelFetch(u_2,z,0); float men=1.-smoothstep(.08,.3,abs(b.r)); b.r=max(b.r,0.); vec2 p=koko(), v=kage(p); float cot=max(length(v),.02), al=atan(1./cot), ta=1./cot, kd=degrees(al);
  float k=clamp((1.5708-al)/.6109,0.,1.); k=.02+.98*k*k*(3.-2.*k);
  float nl=a.a-cot*a.b, rm=u_ko.y; nl=cot>.05?(a.a-cot*a.b):a.a; if(nl>1.) nl=1.+(rm-1.)*(1.-exp(-(nl-1.)/(rm-1.))); float r=1.+(max(nl,0.)-1.)*k;
  float dl=radians(min(6.,kd*.7))*.5, t1=tan(max(al-dl,.001)), t2=tan(min(al+dl,1.553)), lit=1.-smoothstep(t1,t2,a.r), tb=max(ta,.143-.023*u_ten.z), lm=1.-smoothstep(tb*.5,tb*1.5,a.g);
  if(men>0.){ float n=1., s=lit, g=a.r; for(int i=0;i<16;i++){ ivec2 q=clamp(z+ivec2(floor(NA[i]*u_na*u_b+.5)),ivec2(0),z1); float h=texelFetch(u_1,q,0).r, w=1.-smoothstep(.08,.3,abs(texelFetch(u_2,q,0).r)); s+=w*(1.-smoothstep(t1,t2,h)); g+=w*h; n+=w; } lit=mix(lit,s/n,men); a.r=mix(a.r,g/n,men); }
  lit=1.-(1.-lit*(.25+.75*lm))*k;
  float q2=clamp((8.13-kd)/6.33,0.,1.)*u_ten.z*.5; vec3 F=mix(u_F,u_kurai,q2), A=u_A*(1.-.38*q2);
  float soto=step(0.,b.g), chika=exp(-abs(b.g)/7.)*soto, oo=a.r*smoothstep(.04,.13,a.r), ao=(1.-u_ko.z*clamp((1.-1./(1.+oo*1.15))*1.6,0.,1.)*k)*(1.-.12*chika*k)+.10*chika*b.b*k;
  vec3 c=A*ao+(F-A)*r*lit; c*=1.+(u_ko.x-1.)*b.r*b.r; c+=max(r-1.,0.)*lit*b.a*u_ko.w;
  c=mix(c,.94+.06*(1.-exp(-(c-.94)/.06)),step(.94,c));
  vec2 f0=smoothstep(vec2(0.),max(u_fuchi.wx,vec2(.01)),p), f1=smoothstep(vec2(0.),max(u_fuchi.yz,vec2(.01)),u_ok-p); c=mix(u_F,c,f0.x*f0.y*f1.x*f1.y);
  c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
  o=vec4(c+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.);
}`;
  const ME = `#version 300 es
precision highp float; out vec4 o;
vec2 ran(vec2 i,float n,float s){ i=mod(i,n); vec3 q=fract(vec3(i.xyx)*vec3(.1031,.1030,.0973)+s*.137); q+=dot(q,q.yzx+33.33); float a=6.28318*fract((q.x+q.y)*q.z); return vec2(cos(a),sin(a)); }
float ha(vec2 u,float n,float s){ vec2 p=u*n, i=floor(p), f=p-i, w=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(ran(i,n,s),f),dot(ran(i+vec2(1,0),n,s),f-vec2(1,0)),w.x),mix(dot(ran(i+vec2(0,1),n,s),f-vec2(0,1)),dot(ran(i+vec2(1,1),n,s),f-vec2(1,1)),w.x),w.y); }
void main(){ vec2 u=gl_FragCoord.xy/512.; float z=0.; const float N[8]=float[8](170.,107.,61.,31.,15.,8.,4.,2.), S[8]=float[8](SS);
  for(int i=0;i<8;i++) z+=ha(u,N[i],float(i)+1.)*S[i]*512./N[i]; o=vec4(z,0.,0.,1.); }`;
  let GL, cv, prg = {}, fbo, t1, t2, tM, tU0, ow = 0, oh = 0, dame = false;
  const tsuku = (vs, fs) => {
    const p = GL.createProgram(); for (const [t, s] of [[GL.VERTEX_SHADER, vs], [GL.FRAGMENT_SHADER, fs]]) { const x = GL.createShader(t); GL.shaderSource(x, s); GL.compileShader(x); GL.attachShader(p, x); if (!GL.getShaderParameter(x, GL.COMPILE_STATUS) && !GL.isContextLost()) throw Error(GL.getShaderInfoLog(x)); }
    GL.linkProgram(p); if (!GL.getProgramParameter(p, GL.LINK_STATUS)) throw Error(GL.getProgramInfoLog(p));
    const u = {}, n = GL.getProgramParameter(p, GL.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = GL.getActiveUniform(p, i).name; u[a] = GL.getUniformLocation(p, a); } return { p, u };
  };
  const men0 = (tate, i, w, h, data, kata, haba) => { const t = GL.createTexture(); GL.bindTexture(GL.TEXTURE_2D, t); GL.texImage2D(GL.TEXTURE_2D, 0, i, w, h, 0, haba || GL.RGBA, kata, data); for (const [a, b] of [[GL.TEXTURE_MIN_FILTER, tate], [GL.TEXTURE_MAG_FILTER, tate], [GL.TEXTURE_WRAP_S, GL.CLAMP_TO_EDGE], [GL.TEXTURE_WRAP_T, GL.CLAMP_TO_EDGE]]) GL.texParameteri(GL.TEXTURE_2D, a, b); return t; };
  const junbi = () => {
    if (GL || dame) return !dame;
    try {
      cv = D.createElement('canvas'); GL = cv.getContext('webgl2', { antialias: false, depth: false, stencil: false, alpha: false, powerPreference: 'default', preserveDrawingBuffer: /apple/i.test(navigator.vendor) });
      if (!GL || !(GL.getExtension('EXT_color_buffer_float') || GL.getExtension('EXT_color_buffer_half_float'))) throw Error('nashi');
      const vs = '#version 300 es\nvoid main(){ gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.); }';
      prg.yaku = tsuku(vs, YAKU); prg.nuru = tsuku(vs, NURU.replace('NARASU', Array.from({ length: 16 }, (_, i) => `vec2(${(Math.sqrt((i + .5) / 16) * Math.cos(i * 2.39996)).toFixed(4)},${(Math.sqrt((i + .5) / 16) * Math.sin(i * 2.39996)).toFixed(4)})`).join())); const me = tsuku(vs, ME.replace('SS', '.0046,.0044,.0042,.0044,.0056,.0066,.0060,.0040'));
      tM = men0(GL.LINEAR, GL.RGBA16F, 512, 512, null, GL.HALF_FLOAT); GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_WRAP_S, GL.REPEAT); GL.texParameteri(GL.TEXTURE_2D, GL.TEXTURE_WRAP_T, GL.REPEAT);
      fbo = GL.createFramebuffer(); GL.bindFramebuffer(GL.FRAMEBUFFER, fbo); GL.framebufferTexture2D(GL.FRAMEBUFFER, GL.COLOR_ATTACHMENT0, GL.TEXTURE_2D, tM, 0); if (GL.checkFramebufferStatus(GL.FRAMEBUFFER) !== GL.FRAMEBUFFER_COMPLETE) throw Error('nashi');
      GL.viewport(0, 0, 512, 512); GL.useProgram(me.p); GL.drawArrays(GL.TRIANGLES, 0, 3);
      tU0 = men0(GL.NEAREST, GL.RG8, 1, 1, new Uint8Array([0, 0, 0, 0]), GL.UNSIGNED_BYTE, GL.RG);
      cv.addEventListener('webglcontextlost', () => { dame = true; MEN.forEach(tomeru); });
      return true;
    } catch (e) { dame = true; GL = null; if (e.message !== 'nashi') console.warn('kami', e.message); return false; }
  };
  const oku = (w, h) => {                                                // 描く面の大きさ（広がるだけ）
    if (w <= ow && h <= oh) return; ow = Math.max(ow, w); oh = Math.max(oh, h); cv.width = ow; cv.height = oh; if (t1) { GL.deleteTexture(t1); GL.deleteTexture(t2); }
    t1 = men0(GL.NEAREST, GL.RGBA16F, ow, oh, null, GL.HALF_FLOAT); t2 = men0(GL.NEAREST, GL.RGBA16F, ow, oh, null, GL.HALF_FLOAT); GL.bindFramebuffer(GL.FRAMEBUFFER, fbo);
    GL.framebufferTexture2D(GL.FRAMEBUFFER, GL.COLOR_ATTACHMENT0, GL.TEXTURE_2D, t1, 0); GL.framebufferTexture2D(GL.FRAMEBUFFER, GL.COLOR_ATTACHMENT1, GL.TEXTURE_2D, t2, 0); GL.drawBuffers([GL.COLOR_ATTACHMENT0, GL.COLOR_ATTACHMENT1]); yaki = null;
  };
  let yaki = null;                                                       // いま焼いてある面と灯りの向き
  const hame = (u, i, t, n) => { if (u[n] == null) return; GL.activeTexture(GL.TEXTURE0 + i); GL.bindTexture(GL.TEXTURE_2D, t); GL.uniform1i(u[n], i); };
  const kuroi = m => { if (m.iro.F[0] + m.iro.F[1] + m.iro.F[2] < .03) return false; const B = new Uint8Array(4); GL.readPixels(9, 9, 1, 1, GL.RGBA, GL.UNSIGNED_BYTE, B); return B[0] + B[1] + B[2] < 6; };   // まだ描けていない（真っ黒の）絵か
  const egaku = (m, bai, sue) => {
    const w = Math.round(m.W * bai), h = Math.round(m.H * bai); if (!w || !h || !m.tex || GL.isContextLost()) return; oku(w, h);
    const V = m.V, c = Math.hypot(V[0], V[1]), meko = Math.round((.5 + .5 * kagiru((c / COT - 1) / 2.2, 0, 1)) * 20) / 20, l = c > .02 ? (m.l = [-V[0] / c, -V[1] / c]) : m.l, kagi = [m.no, m.han, bai, m.maze > .001 ? NaN : (l[0].toFixed(4) + l[1].toFixed(4)), m.ut < m.un ? NaN : 0, meko, m.yubi[2], m.sori.toFixed(2)].join();
    const kyotsu = (g) => { const u = g.u, f = (n, k, ...a) => u[n] != null && GL['uniform' + k + 'f'](u[n], ...a); GL.useProgram(g.p); GL.viewport(0, 0, w, h); f('u_ok', 2, m.W, m.H); f('u_tb', 2, m.B / m.w, m.B / m.h); f('u_B', 1, m.B); f('u_v', 2, V[0], V[1]); f('u_l', 2, l[0], l[1]); f('u_ten', 4, m.L[0], m.L[1], m.maze, 0); f('u_ut', 4, m.ut, m.un, Math.max(m.saidai, .01), 0); f('u_okure', 2, m.okure[0], m.okure[1]); f('u_gyou', 2, ...m.gyou); f('u_yubi', 4, ...m.yubi); f('u_b', 1, bai); f('u_me', 1, m.me); f('u_meko', 1, meko); f('u_sori', 1, m.sori); return f; };
    if (kagi !== yaki || kagi.includes('NaN')) { GL.bindFramebuffer(GL.FRAMEBUFFER, fbo); kyotsu(prg.yaku); const u = prg.yaku.u; hame(u, 0, m.tex, 'u_t'); hame(u, 1, tM, 'u_m'); hame(u, 2, m.texU || tU0, 'u_u'); GL.drawArrays(GL.TRIANGLES, 0, 3); yaki = kagi; }
    GL.bindFramebuffer(GL.FRAMEBUFFER, null); const f = kyotsu(prg.nuru), u = prg.nuru.u, i = m.iro; hame(u, 3, t1, 'u_1'); hame(u, 4, t2, 'u_2'); f('u_F', 3, ...i.F); f('u_na', 1, kagiru(m.saidai * .6, 2.2, 5)); f('u_A', 3, ...i.A); f('u_kurai', 3, ...i.K); f('u_ko', 4, i.ue, i.rm, i.ne, i.ts); f('u_fuchi', 4, ...m.fuchi); GL.drawArrays(GL.TRIANGLES, 0, 3);
    if ((sue || !m.tatta) && kuroi(m)) { yaki = null; m.dame = (m.dame || 0) + 1; if (m.dame > 40) tomeru(m); return false; }
    if (m.cv.width !== w || m.cv.height !== h) { m.cv.width = w; m.cv.height = h; } m.c2.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
    if (!m.tatta) { m.tatta = true; m.ba.classList.add('tatta'); }
    if (!m.tachi && (m.owari || m.al < 28)) { m.tachi = true; m.ba.classList.add('tachi'); }
    if (m.shita && m.owari) { const s = m.shita; m.shita = null; void m.cv.offsetWidth; m.cv.classList.remove('matsu'); setTimeout(() => s.remove(), 800); } return true;
  };

  /* ---- 面の色 → 影・上面・ふち ---- */
  const irodori = el => {
    const s = getComputedStyle(el), c = (s.backgroundColor.match(/[\d.]+/g) || [238, 241, 245]).slice(0, 3).map(v => lin(+v)), Y = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], koi = kagiru((.45 - Y) / .35, 0, 1), kuro = kagiru((.03 - Y) / .02, 0, 1);
    const hi = [.528, .6, .706], ku = [.527, .583, .656], mz = (a, b, t) => a + (b - a) * t;
    return { F: c, A: c.map((v, i) => v * mz(hi[i], [.3, .33, .37][i], koi)), K: c.map((v, i) => v * ku[i]), ue: 1.1 + .16 * koi + .55 * kuro, rm: mz(9, 4.2 + 9 * kuro, koi), ne: .62, ts: .012 * koi + .022 * kuro };
  };

  /* ---- 面 ---- */
  let ban = 0;
  const yomitoru = m => {                                                // 面の中の [data-h] を、いまの場所と大きさで拾う
    const o = m.el.getBoundingClientRect(), G = [], bai = parseFloat(getComputedStyle(m.el).getPropertyValue('--ka-bai')) || 1; m.bai = bai;
    for (const e of m.ba.querySelectorAll('[data-h],[data-une]')) {
      if (e.closest('[hidden]')) continue; const s = e.getScreenCTM && e.getScreenCTM(); if (!s || e.ownerSVGElement.getClientRects().length === 0) continue;
      const S = katachi(e, { a: s.a, b: s.b, c: s.c, d: s.d, e: s.e - o.left, f: s.f - o.top }); if (S && S.length) G.push({ S, h: (+e.dataset.h || 0) * bai, une: +e.dataset.une || 0, sen: +e.dataset.sen || 0, kata: +e.dataset.kata || 0 });
    }
    for (const k in m.kaita) G.push(...m.kaita[k]); return G;
  };
  const okuru = m => {                                                   // 地図を画面の部品へ渡す
    const n = m.w * m.h, T = new Float32Array(n * 4), { H, K, N, U } = m.b, a = m.a; for (let i = 0, j = 0; i < n; i++, j += 4) { T[j] = a[i]; T[j + 1] = H[i]; T[j + 2] = K[i]; T[j + 3] = N[i]; }
    if (m.tex) GL.deleteTexture(m.tex); m.tex = men0(GL.LINEAR, GL.RGBA16F, m.w, m.h, T, GL.FLOAT); if (m.texU) { GL.deleteTexture(m.texU); m.texU = null; }
    if (U) { GL.pixelStorei(GL.UNPACK_ALIGNMENT, 1); m.texU = men0(GL.LINEAR, GL.RG8, m.w, m.h, U, GL.UNSIGNED_BYTE, GL.RG); GL.pixelStorei(GL.UNPACK_ALIGNMENT, 4); } m.han++;
  };
  const kumu = (m, utsuru, nagasa, okure) => {                           // utsuru＝いまの高さから、次の高さへ移る
    const r = m.el.getBoundingClientRect(), Wn = Math.round(r.width), Hn = Math.round(r.height); if (!Wn || !Hn) return false;
    const onaji = Wn === m.W && Hn === m.H && m.b; if (!onaji) { m.W = Wn; m.H = Hn; m.B = Math.min(1, Math.sqrt(1.7e6 / (Wn * Hn))); m.w = Math.ceil(Wn * m.B); m.h = Math.ceil(Hn * m.B); }
    const mae = m.b, s0 = m.saidai || 0, gy = m.el.dataset.gyou && m.ba.querySelector(m.el.dataset.gyou); let a = null;
    m.gyou = gy ? [gy.getBoundingClientRect().bottom - r.top + 4, parseFloat(getComputedStyle(m.el).getPropertyValue('--ka-gyou')) || 1] : [-1e4, 1];   // data-gyou の行までは、影の長さが --ka-gyou 倍
    if (onaji && utsuru) { a = new Float32Array(m.w * m.h); for (let y = 0, i = 0; y < m.h; y++) for (let x = 0; x < m.w; x++, i++) { let v = kagiru((m.ut - (x * m.okure[0] + y * m.okure[1]) / m.B) / m.un, 0, 1); v = 1 - (1 - v) ** 3; a[i] = m.a[i] + (mae.H[i] - m.a[i]) * v; } }
    m.b = chizu(m, yomitoru(m)); m.a = a || m.b.H; m.saidai = Math.max(m.b.saidai, a ? s0 : 0, .01); m.okure = okure || [0, 0]; m.un = nagasa || .6; m.ut = a ? 0 : 1e3; m.iro = irodori(m.el); okuru(m); return true;
  };
  const tomeru = m => { m.ba.classList.remove('tatta'); m.ba.classList.add('seishi'); m.tatta = false; m.shinda = true; };
  const tsukuru = el => {
    if (el._ka) return el._ka; const d = el.dataset, m = el._ka = { no: ++ban, han: 0, el, ba: d.ka === 'ba' && el.closest('.men') || el, W: 0, H: 0, maze: 0, mazeT: 0, L: [0, 0], LT: [0, 0], hayasa: 7.5, V: [0, 0], l: [-Math.SQRT1_2, -Math.SQRT1_2], muki: HI[d.muki] || HI.hidari, un: .6, ut: 1e3, okure: [0, 0], yubi: [0, 0, 0, 36], sori: +d.sori || 0, soriT: +d.sori || 0, me: (+d.me || 2) / 2, fuchi: (d.fuchi || '0 0 0 0').split(' ').map(Number), kaita: {}, t: 0, owari: false, mieru: false, shizuka: 0, okori: d.okori || 'hito', okuri: 0, saidai: 0 };
    if (!junbi()) { tomeru(m); return m; }
    m.cv = D.createElement('canvas'); m.cv.setAttribute('aria-hidden', 'true'); m.cv.className = 'ka-e'; m.c2 = m.cv.getContext('2d'); el.append(m.cv);
    if (m.muki === HI.migi) m.l = [Math.SQRT1_2, -Math.SQRT1_2]; MEN.push(m); if (!kumu(m)) return m;
    if (m.okori === 'nashi' || !ugoki()) m.owari = true; if (m.okori === 'san' && !W.__manual) try { if (sessionStorage.getItem('ka-mita')) m.okori = 'hito'; sessionStorage.setItem('ka-mita', '1'); } catch (e) { /* しまえない設定でも動く */ }
    new IntersectionObserver(es => { m.mieru = es[es.length - 1].isIntersecting; m.ba.classList.toggle('soto', !m.mieru && !m.tatta); if (m.mieru) hashiru(); }, { rootMargin: '60px' }).observe(el);
    let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { const r = el.getBoundingClientRect(); if (!m.shinda && (Math.round(r.width) !== m.W || Math.round(r.height) !== m.H)) { kumu(m); m.shizuka = 0; hashiru(); } }, 90); }).observe(el);
    return m;
  };

  /* ---- 灯りの動き ---- */
  const takasa = { san: t => t < .15 ? 90 : t < .95 ? 6.2 + 83.8 * (1 - (t - .15) / .8) ** 3 : t < 2.4 ? 6.2 + 1.93 * (1 - Math.cos((t - .95) / 1.45 * Math.PI)) / 2 : 8.13, hito: t => t >= .6 ? 8.13 : 8.13 + 81.87 * (1 - t / .6) ** 3, nashi: () => 8.13 };
  const nagai = { san: 2.4, hito: .6, nashi: 0 };
  let osoi = 0, nibui = 0, hakari = [];                                            // 0〜2＝動いている間の細かさを落とす段、3＝灯りを追わせない
  const BAI = [1, .75, .55, .55], tomari = m => Math.min(nibui > 2 ? 1 : Math.max(devicePixelRatio || 1, 1.5), 2, Math.sqrt(4e6 / (m.W * m.H)));
  const susumu = (m, dt, kaku = true) => {                               // 1コマ。まだ動いていれば true
    if (m.shinda || !m.b) return false; let ugoku = false; const ok = ugoki(), k = (r, s) => 1 - Math.exp(-dt * r * (s || 1));
    if (!m.owari) { m.t += dt * (m.isogu ? 9 : 1); if (m.t >= nagai[m.okori] || !ok) { m.owari = true; m.t = 99; } ugoku = true; }
    if (m.kieru != null) { m.kieru += dt; ugoku = m.kieru < .3; }
    let al = m.owari ? 8.13 : takasa[m.okori](m.t); if (m.kieru != null) al = 8.13 + 81.87 * kagiru(m.kieru / .25, 0, 1) ** 2; if (m.okuri) al = Math.max(3.4, al - m.okuri * 4.4);
    if (m.mv) { m.mv.t += dt / m.mv.n; const u = ok ? kagiru(m.mv.t, 0, 1) : 1, e = 1 - (1 - u) ** 3; m.muki = m.mv.a.map((a, i) => a + (m.mv.b[i] - a) * e); if (u >= 1) m.mv = null; else ugoku = true; }
    m.al = al; const c = 1 / Math.tan(al * Math.PI / 180) / COT; m.V = [m.muki[0] * c, m.muki[1] * c];
    if (m.modoru > 0 && (m.modoru -= dt) <= 0) m.mazeT = 0; if (m.modoru > 0) ugoku = true;
    const mz = m.owari && ok && nibui < 3 ? m.mazeT : 0; if (Math.abs(mz - m.maze) > .002) { m.maze += (mz - m.maze) * k(mz ? m.hayasa : 3); ugoku = true; } else m.maze = mz;
    if (m.maze > 0) { const x = m.LT[0] - m.L[0], y = m.LT[1] - m.L[1]; if (x * x + y * y > .16) { const e = k(m.hayasa); m.L[0] += x * e; m.L[1] += y * e; ugoku = true; } }
    if (m.ut < m.un + nobi(m)) { m.ut = ok ? m.ut + dt : 1e3; ugoku = true; }
    if (m.yt > 0) { m.yt = Math.max(0, m.yt - dt / .9); m.yubi[2] = 2 * m.yt * m.yt; ugoku = true; }
    if (Math.abs(m.soriT - m.sori) > .02) { m.sori = ok ? m.sori + (m.soriT - m.sori) * k(8) : m.soriT; ugoku = true; } else m.sori = m.soriT;
    if (ugoku) { m.shizuka = 0; if (kaku) egaku(m, m.owari && (m.maze > 0 || m.mazeT > 0) ? BAI[nibui] : m.owari ? Math.min(1.5, tomari(m)) : tomari(m)); return true; }
    if (m.shizuka < 0) return false; m.shizuka += dt; if (m.shizuka < .12 && ok && m.tatta) return true; if (kaku) { if (egaku(m, tomari(m), true) === false && !m.shinda) { m.shizuka = 0; return true; } m.shizuka = -1; } return false;
  };
  let raf = 0, mae = 0, noro = 0, matsu = 0;
  const koma = now => {
    raf = 0; const rk = now - mae; osoi = rk > 90 ? osoi + 1 : 0; const dt = Math.min(Math.max(rk / 1000, 0), osoi > 1 ? .3 : .05); mae = now; let mada = false, ou = false; if (D.hidden || W.__manual) return;
    noro = rk > 110 && rk < 4000 ? noro + 1 : 0; if (noro === 2) { nibui = 3; MEN.forEach(m => { if (!m.owari && m.tatta && m.mieru) { const s = m.shita = m.cv.cloneNode(); s.getContext('2d').drawImage(m.cv, 0, 0); m.cv.before(s); m.cv.classList.add('matsu'); } m.owari = true; }); }                              // 遅い機械では、止まった絵だけにする。いまの絵を下に残し、最後の姿をその上へゆっくり重ねる
    for (const m of MEN) if (m.mieru || m.kieru != null) { if (susumu(m, dt)) mada = true; if (m.maze > .01) ou = true; }
    if (ou && rk < 400) { hakari.push(rk); if (hakari.length === 9) { hakari.shift(); if (hakari.reduce((a, b) => a + b) / 8 > 24 && nibui < 3) nibui++; hakari = []; } }
    if (mada) raf = requestAnimationFrame(koma);
  };
  const hashiru = m => { if (m) m.shizuka = 0; if (!raf && !W.__manual) { mae = performance.now(); raf = requestAnimationFrame(koma); } };
  D.addEventListener('visibilitychange', () => { if (!D.hidden) hashiru(); });

  /* ---- 触れる ---- */
  const nobi = m => Math.max(0, m.W * Math.max(0, m.okure[0]) + m.H * Math.max(0, m.okure[1]));
  const ate = (m, x, y, h) => { m.LT = [x, Math.min(y - 72, m.H * (m.H > 700 ? .667 : .4))]; m.hayasa = h; m.modoru = 0; if (m.maze < .02) m.L = m.LT.slice(); m.mazeT = 1; hashiru(m); };
  const hanasu = m => { if (m.mazeT && !(m.modoru > 0)) { m.modoru = 1.2; hashiru(m); } };
  const doko = (m, X, Y) => { const r = m.el.getBoundingClientRect(), x = X - r.left, y = Y - r.top; return x >= 0 && y >= 0 && x < r.width && y < r.height ? [x, y] : null; };
  const ugokasu = m => m.mieru && m.owari && !m.shinda && m.el.dataset.oou !== 'nashi' && ugoki();
  let oshi = false;
  addEventListener('pointermove', e => { const yubi = e.pointerType === 'touch'; if (yubi && !oshi) return; for (const m of MEN) if (ugokasu(m)) { const z = doko(m, e.clientX, e.clientY); if (z) ate(m, z[0], z[1], yubi ? 13 : 7.5); else hanasu(m); } }, { passive: true });
  addEventListener('pointerdown', e => { oshi = true; const yubi = e.pointerType === 'touch'; for (const m of MEN) if (ugokasu(m)) { const z = doko(m, e.clientX, e.clientY); if (z) { m.yubi = [z[0], z[1], 2, yubi ? 34 : 26]; m.yt = 1; ate(m, z[0], z[1], yubi ? 13 : 7.5); } } }, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { oshi = false; if (e.pointerType === 'touch') MEN.forEach(hanasu); }, { passive: true });
  KOKO.addEventListener('pointerleave', () => { oshi = false; MEN.forEach(hanasu); });
  D.addEventListener('focusin', e => { if (oshi || !e.target.matches(':focus-visible')) return; const r = e.target.getBoundingClientRect(); for (const m of MEN) if (ugokasu(m)) { const z = doko(m, r.left + r.width / 2, r.top + r.height / 2); if (z) ate(m, z[0], z[1], 7.5); else hanasu(m); } });
  const isogu = () => MEN.forEach(m => { if (!m.owari) { m.isogu = true; hashiru(); } });
  for (const n of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(n, isogu, { passive: true });
  addEventListener('scroll', () => { for (const m of MEN) if (m.el.dataset.okuri && m.owari && ugoki()) { const v = kagiru(scrollY / m.H, 0, 1), q = Math.round(v * 60) / 60; if (q !== m.okuri) { m.okuri = q; m.shizuka = 0; hashiru(); } } }, { passive: true });
  D.addEventListener('ks:ugoki', () => MEN.forEach(m => { m.shizuka = 0; hashiru(); }));

  const el_ = e => typeof e === 'string' ? D.querySelector(e) : e, men_ = e => { e = el_(e); return e && (e._ka || tsukuru(e)); };
  W.KAMI = {
    MEN, tsukuru: e => tsukuru(el_(e)),
    /* data-h や形を変えたあとに呼ぶ。いまの高さから、次の高さへ移る。o={nagasa:秒, okure:[横1pxの遅れ, 縦1pxの遅れ]} */
    yomu(e, o = {}) { const m = men_(e); if (!m || m.shinda) return; kumu(m, ugoki() && m.tatta, o.nagasa, o.okure); hashiru(m); },
    /* 灯りを移す。muki='hidari'|'migi'|'ue' か [影の横, 影の縦]（浮き1pxあたり） */
    hikari(e, muki, nagasa = .6) { const m = men_(e); if (!m || m.shinda) return; m.mv = { a: m.muki.slice(), b: HI[muki] || muki, t: 0, n: nagasa }; m.mazeT = 0; hashiru(m); },
    sori(e, px) { const m = men_(e); if (m && !m.shinda) { m.soriT = px; hashiru(m); } },
    /* 書いた言葉を立てる。gyou=[{t:文, x, y:字の下の線, em:大きさ, h:浮き}]。名前 na ごとに入れ替わる。書体（Murecho 800）が届いてから呼ぶ */
    moji(e, na, gyou, o = {}) {
      const m = men_(e); if (!m || m.shinda) return null; const out = [], G = [];
      for (const g of gyou) { let x = g.x, saki = null; for (const c of g.t) { if (!c.trim()) { x += g.em * .3; saki = null; continue; } const s = moji(c, g.em), ma = saki == null ? 0 : g.em * .05, ox = x + ma - s.l; if (s.S.length) G.push({ S: s.S.map((v, i) => i & 1 ? v - s.u + g.y : v - s.x + ox), h: g.h }); x = ox + s.r; saki = 1; } out.push(x); }
      m.kaita[na] = G; kumu(m, ugoki() && m.tatta, o.nagasa, o.okure); hashiru(m); return out;
    },
    hajimeru() {
      const L = [...D.querySelectorAll('.ka[data-ka]')]; if (matsu++ < 90 && L.some(e => /, 0\)$/.test(getComputedStyle(e).backgroundColor))) { requestAnimationFrame(W.KAMI.hajimeru); return; }   // 見た目の指定が効くまで待つ（地の色がまだ透明なら、位置も決まっていない）
      L.forEach(tsukuru); if (MEN.length) hashiru(); W.__ready = true;
    },
    /* ページを離れる時：灯りが真上へ上がって、字が消える */
    kesu() { MEN.forEach(m => { if (m.mieru && m.owari) { m.kieru = 0; m.mazeT = 0; } }); hashiru(); }
  };
  addEventListener('pageshow', e => { if (e.persisted) MEN.forEach(m => { m.kieru = null; m.shizuka = 0; hashiru(); }); });
  W.__tick = (dt, n = 1) => { for (let i = 1; i <= n; i++) for (const m of MEN) { if (m.shizuka < 0) m.shizuka = 0; susumu(m, dt, i === n); } };
  W.__sa = () => MEN.map(m => ({ na: m.el.id || m.no, tai: m.b ? m.b.H.reduce((a, v) => a + v, 0) / m.B / m.B : 0, sori: m.sori, al: m.t }));
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', W.KAMI.hajimeru); else W.KAMI.hajimeru();
})();
