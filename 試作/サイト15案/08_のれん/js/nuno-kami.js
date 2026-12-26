// 頭ののれんを、その場で揺れる布に掛けかえる。形と題は css の布から測り、同じ所へ、同じ大きさで描く。
// 支度ができるまでと、動きを止めたとき、描けない環境では、css の布のまま（見え方は変わらない）。
// 使い方：kakeru(題の要素) → { tick(秒, 回), yurasu(強さ), tomeru() } または null
const KOTEI = 1 / 60, OMOSA = 2300, OKU = 1500, SITA = 124, YOKO = 72;      // 1こまの秒、重さ、目の遠さ、下と左右の余り（px）
const hasami = (v, a, b) => v < a ? a : v > b ? b : v, nameru = t => (t = hasami(t, 0, 1), t * t * (3 - 2 * t));
const iro = s => [1, 3, 5].map(i => parseInt(s.trim().slice(i, i + 2), 16) / 255);

const V = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec2 aU; uniform sampler2D uTen; uniform ivec2 uKazu; uniform vec4 uMai, uMe; uniform vec4 uE; uniform vec3 uKage, uKoi[13], uKoj[13];
out vec3 vN; out vec2 vS; out float vX, vO; flat out vec3 vI, vJ;
void bs(float t, out vec4 w, out vec4 d){ float s=t*t,c=s*t; w=vec4(1.-3.*t+3.*s-c,4.-6.*s+3.*c,1.+3.*t+3.*s-3.*c,c)/6.; d=vec4(-1.+2.*t-s,-4.*t+3.*s,1.+2.*t-3.*s,s)*.5; }
void main(){
  vec2 k=vec2(uKazu-3), g=aU*k, c=min(floor(g),k-1.), f=g-c; vec4 wx,dx,wy,dy; bs(f.x,wx,dx); bs(f.y,wy,dy);
  vec4 P=vec4(0.); vec3 U=vec3(0.), W=vec3(0.);
  for(int j=0;j<4;j++){ vec4 r=vec4(0.); vec3 q=vec3(0.); for(int i=0;i<4;i++){ vec4 t=texelFetch(uTen, ivec2(int(c.x)+i+gl_InstanceID*uKazu.x, int(c.y)+j), 0); r+=t*wx[i]; q+=t.xyz*dx[i]; } P+=r*wy[j]; U+=q*wy[j]; W+=r.xyz*dy[j]; }
  vN=cross(U,W); vO=P.w; vS=vec2(float(gl_InstanceID)*uMai.x+aU.x*uMai.y, uMai.z+aU.y*uMai.w); vX=aU.x*uMai.y; vI=uKoi[gl_InstanceID]; vJ=uKoj[gl_InstanceID];
  P.xy+=uKage.xy*(P.z+70.)/70.; float s=uMe.z/(uMe.z-P.z); vec2 e=uMe.xy+(P.xy-uMe.xy)*s;
  gl_Position=vec4((e.x+uE.x)*uE.z-1., 1.-(e.y+uE.y)*uE.w, -P.z/2400., 1.);
}`;
const F = `#version 300 es
precision highp float;
in vec3 vN; in vec2 vS; in float vX, vO; flat in vec3 vI, vJ; out vec4 c;
uniform sampler2D uOri, uDai; uniform vec3 uYami; uniform vec4 uMai, uOok;
#define uIro vI
#define uJi vJ
#define uUsui step(.55, dot(vI, vec3(.2126,.7152,.0722)))
vec3 hl(vec3 b, vec3 s){ return mix(2.*b*s, 1.-2.*(1.-b)*(1.-s), step(.5,s)); }
vec3 sl(vec3 b, vec3 s){ vec3 d=mix(((16.*b-12.)*b+4.)*b, sqrt(b), step(.25,b)); return mix(b-(1.-2.*s)*b*(1.-b), b+(2.*s-1.)*(d-b), step(.5,s)); }
vec3 ito(vec3 b, vec3 s){ return uUsui>.5?sl(b,s):hl(b,s); }
void main(){
  vec3 N=normalize(vN); if(N.z<0.) N=-N;
  vec3 a=texture(uOri,vS/191.).rgb, b=texture(uOri,(vS-vec2(61.,43.))/227.).rgb;
  vec3 col=ito(ito(uIro,b),a); float ha=.5+.5*(a.r+b.r);                       // 織り目
  vec3 ji=uJi*(.90+.10*ha); col=mix(col,ji,texture(uDai,vS/uOok.xy).a);         // 染め抜いた字も、布といっしょに揺れる
  float hi=dot(N,vec3(-.30,-.42,.857))/.857-1., tani=clamp(vO*.055,-.5,.9);     // ひだに当たる光
  float kage=clamp(-hi*1.35+tani,0.,1.), teri=clamp(hi*.62-tani*.3,0.,.5);
  float y=vS.y, shita=uOok.y-y, h=0.;
  h+=.42*(1.-smoothstep(0.,uOok.z,y));                                           // 竿のすぐ下は暗い
  h+=.22*(1.-smoothstep(18.5,19.5,shita))+.55*smoothstep(18.5,19.,shita)*(1.-smoothstep(20.,20.5,shita));   // 裾の折り返しと、縫い目
  float m=min(vX,uMai.y-vX); h+=.20*(1.-smoothstep(8.,9.,m))+.45*(1.-smoothstep(.6,1.6,m));
  vec3 yami=mix(uIro,uYami,.6); col=mix(col,yami*mix(vec3(1.),col/max(uIro,.02),.25),1.-(1.-clamp(kage,0.,.86))*(1.-min(h,.8)));
  col+=(uUsui>.5?.24:.30)*teri*mix(vec3(1.),uIro+.25,.5)+.055*(1.-smoothstep(20.,uOok.y*.46,shita))*step(20.,shita);
  c=vec4(col,1.);
}`;
const FK = `#version 300 es
precision highp float; out vec4 c; void main(){ c=vec4(1.); }`;
const VM = `#version 300 es
out vec2 u; void main(){ u=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(u*2.-1.,0.,1.); }`;
const FB = `#version 300 es
precision highp float; in vec2 u; out vec4 c; uniform sampler2D uE; uniform vec2 uH; void main(){ float s=0., w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.); s+=texture(uE,u+uH*float(i)).r*g; w+=g; } c=vec4(s/w); }`;
const FU = `#version 300 es
precision highp float; in vec2 u; out vec4 c; uniform sampler2D uE; uniform float uK; void main(){ float a=texture(uE,u).r*uK*smoothstep(0.,.05,u.y); c=vec4(vec3(.05,.10,.22)*a,a); }`;

export default function kakeru(dai) {
  const atama = dai.closest('.d-atama'), cv = document.createElement('canvas'), H = document.documentElement; cv.className = 'nuno-e'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' }); if (!gl) return null;
  const hon = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  let P; try { P = { nuno: hon(V, F), kage: hon(V, FK), boke: hon(VM, FB), utsusu: hon(VM, FU) }; } catch (e) { return null; }
  const e2 = (f, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; };
  const oke = (w, h) => { const t = e2(gl.LINEAR, w, h), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, b, w, h }; };

  // ── 測る：css の布の場所・大きさ・枚数・題の1字ずつの場所
  const G = {}; let ten, mae, yasumi, data, ito = [], ori = null, daiE = null, ke1, ke2, ami, kazuSaku = 0;
  const bai = () => Math.min(devicePixelRatio || 1, innerWidth < 768 ? 2 : 1.25) * G.otosu;
  G.otosu = 1;
  function hakaru() {
    const a = atama.getBoundingClientRect(), b = dai.getBoundingClientRect(), c = getComputedStyle(dai), r = parseFloat(getComputedStyle(H).getPropertyValue('--r')) || 32;
    G.mai = Math.round(+c.getPropertyValue('--mai')) || 3; G.w = b.width; G.h = b.height; G.pw = b.width / G.mai; G.top = 22; G.nui = r * 2.5; G.r = r; G.kw = c.getPropertyValue('--koi') || '#0a4ea0'; G.kj = c.getPropertyValue('--koi-ji') || '#f6f1e7';
    // 濃さは枚ごとに持つ（ふだんは全部同じ）。字は、淡い布に紺、濃い布に生成り
    const M = c.getPropertyValue('--koi-mai').trim().split(/\s+/).filter(Boolean); G.I = new Float32Array(39); G.J = new Float32Array(39); for (let p = 0; p < 13; p++) { const v = iro(M.length ? M[p % M.length] : G.kw), l = v[0] * .2126 + v[1] * .7152 + v[2] * .0722; G.I.set(v, p * 3); G.J.set(iro(M.length ? (l > .55 ? '#0c2f6e' : '#f6f1e7') : G.kj), p * 3); }
    G.x = b.left - a.left; G.y = b.top - a.top; const hidari = Math.min(YOKO, G.x), migi = Math.min(YOKO, Math.max(0, a.width - G.x - G.w)); G.ox = hidari; G.oy = 0; G.W = Math.round(hidari + G.w + migi); G.H = Math.round(G.h + SITA); G.miru = 0;
    const m = bai(); cv.width = Math.round(G.W * m); cv.height = Math.round(G.H * m); cv.style.cssText = `left:${G.x - hidari}px;top:${G.y}px;width:${G.W}px;height:${G.H}px`; G.m = m;
    // 題：字の1つずつを、画面と同じ場所に染め抜く
    const e = document.createElement('canvas'), s = Math.min(m, 2048 / G.w, 2); e.width = Math.round(G.w * s); e.height = Math.round(G.h * s); const x = e.getContext('2d'); x.scale(s, s); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
    const tate = c.writingMode.startsWith('vertical'), w = document.createTreeWalker(dai, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const f = parseFloat(getComputedStyle(n.parentElement).fontSize); x.font = `900 ${f}px ${c.fontFamily}`; const asc = x.measureText('永').fontBoundingBoxAscent; let i = 0; for (const ch of n.data) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i += ch.length); if (!ch.trim()) continue; const L = g.getClientRects(), q = L[L.length - 1]; if (!q) continue; const cx = (tate ? q.left + q.width / 2 : q.left + x.measureText(ch).width / 2) - b.left, ty = q.top - b.top;
      if (!tate) x.fillText(ch, cx, ty + asc);
      else if ('ー（）「」〜～—'.includes(ch)) { x.save(); x.translate(cx, ty + f / 2); x.rotate(Math.PI / 2); if (ch === 'ー') x.scale(1, -1); x.fillText(ch, 0, f * .38); x.restore(); }
      else if ('、。'.includes(ch)) x.fillText(ch, cx + f * .62, ty + f * .26);
      else x.fillText(ch, cx, ty + (q.height - f) / 2 + f * .88); } }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); daiE = daiE || e2(gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, daiE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const kw = Math.max(8, Math.round(G.W / 6)), kh = Math.max(8, Math.round(G.H / 6)); ke1 = oke(kw, kh); ke2 = oke(kw, kh); orikata();
  }
  // ── 布：枚ごとの格子。ひだは、はじめの形として覚えさせる
  function orikata() {
    G.nx = hasami(Math.round(G.pw / 26), 7, 13); G.ny = hasami(Math.round((G.h - G.top) / 34), 9, 21); const { nx, ny, mai } = G, n = nx * ny * mai; G.n = n; G.haba = G.pw - 4;
    ten = new Float32Array(n * 3); yasumi = new Float32Array(n * 3); data = new Float32Array((nx + 2) * mai * (ny + 2) * 4);
    for (let p = 0; p < mai; p++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (p * nx * ny + j * nx + i) * 3, u = i / (nx - 1), v = j / (ny - 1), X = p * G.pw + u * G.haba, s = p * 2.4 + 1.1;
      yasumi[k] = X; yasumi[k + 1] = G.top + v * (G.h - G.top - (p % 2 ? 7 : 2)); yasumi[k + 2] = (3 + 13 * v) * (Math.sin(X * .0262 + s) * .62 + Math.sin(X * .0611 + s * 1.7 + v * .8) * .38); }
    ten.set(yasumi); mae = new Float32Array(ten); ito = [];
    const kake = (a, b, k) => { a *= 3; b *= 3; ito.push([a, b, Math.hypot(yasumi[a] - yasumi[b], yasumi[a + 1] - yasumi[b + 1], yasumi[a + 2] - yasumi[b + 2]), k]); };
    for (let p = 0; p < mai; p++) { const o = p * nx * ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * nx + i; if (j) kake(a - nx, a, 1); if (i) kake(a - 1, a, .9); if (i && j) { kake(a - nx - 1, a, .25); kake(a - nx, a - 1, .25); } if (j > 1) kake(a - nx * 2, a, .12); if (i > 1) kake(a - 2, a, .10); } }
    G.nuiJ = Math.max(1, Math.round((G.nui - G.top) / (G.h - G.top) * (ny - 1)));
    // 布の面。1枚ぶんの細かい三角を、枚数だけ使い回す
    const sx = Math.max(16, nx * 3), sy = Math.max(24, ny * 3), U = [], I = []; for (let j = 0; j <= sy; j++) for (let i = 0; i <= sx; i++) U.push(i / sx, j / sy); for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) { const a = j * (sx + 1) + i; I.push(a, a + 1, a + sx + 1, a + 1, a + sx + 2, a + sx + 1); }
    ami = ami || { v: gl.createVertexArray(), a: gl.createBuffer(), b: gl.createBuffer(), t: e2(gl.NEAREST) }; gl.bindVertexArray(ami.v); gl.bindBuffer(gl.ARRAY_BUFFER, ami.a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(U), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ami.b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); ami.n = I.length; gl.bindVertexArray(null);
    // 割れて開く所：まん中にいちばん近い割れ目
    G.ware = Math.max(1, Math.round(mai / 2 - .01)); G.wareX = G.ware * G.pw - 2;
  }
  // ── 動かす
  const te = { x: 0, y: 0, vx: 0, vy: 0, on: 0, t: 0 }; let toki = 0, kaze = 0, kuguri = 0, saki = 0, iki = 1, neteiru = 0;      // iki：風の強さ（0なら、布は止まる）
  function susumu() {
    const { nx, ny, mai } = G, dt = KOTEI, g = .986 - .045 * (1 - iki); toki += dt; kuguri += (saki - kuguri) * .16; kaze *= .965;
    const ikioi = Math.pow(Math.max(0, Math.sin(toki * .31 + 1.2) * .6 + Math.sin(toki * .173 + 4) * .5), 2), L = G.h - G.top, q = nameru(kuguri), nob = 1 - .55 * q;
    for (let p = 0, k = 0; p < mai; p++) { const s = p < G.ware ? -1 : 1, chikai = Math.max(0, 1 - (Math.abs(p + .5 - G.ware) - .5) / Math.max(1.2, mai * .62));
      for (let j = 0; j < ny; j++) { const v = j / (ny - 1); for (let i = 0; i < nx; i++, k += 3) {
        if (!j) { ten[k] = yasumi[k]; ten[k + 1] = yasumi[k + 1]; ten[k + 2] = yasumi[k + 2]; mae[k] = ten[k]; mae[k + 1] = ten[k + 1]; mae[k + 2] = ten[k + 2]; continue; }
        const x = ten[k], y = ten[k + 1], z = ten[k + 2]; let ax = (yasumi[k] - x) * 1.6 * (1 - q), ay = OMOSA, az = (yasumi[k + 2] - z) * 3.4;
        az += v * ((Math.sin(toki * 1.32 + yasumi[k] * .0046) * .6 + Math.sin(toki * 2.21 + yasumi[k] * .0093 + 2) * .4) * (34 + 260 * ikioi) * iki + kaze * 900);
        // くぐる：割れ目の左右を、手で払って持ち上げる
        if (q > .001) { const yoko = p < G.ware ? i / (nx - 1) : 1 - i / (nx - 1), w = v * v * q * (chikai * .75 + .25 * chikai * yoko) * 46, tx = yasumi[k] + s * (.62 + .5 * yoko) * Math.min(G.pw * .9, 260) * v * q * chikai, ty = yasumi[k + 1] - L * .74 * v * q * (chikai * .7 + .3 * chikai * yoko), tz = 150 * Math.sin(v * 3.1416 * .86) * q; ax += (tx - x) * w; ay += (ty - y) * w * 1.6 - OMOSA * .5 * Math.min(1, w / 30); az += (tz - z) * w * .5; }
        const dx = (x - mae[k]) * g, dy = (y - mae[k + 1]) * g, dz = (z - mae[k + 2]) * g; mae[k] = x; mae[k + 1] = y; mae[k + 2] = z;
        ten[k] = x + dx + ax * dt * dt; ten[k + 1] = y + dy + ay * dt * dt; ten[k + 2] = z + dz + az * dt * dt; } } }
    // 指：布の向こうへ、丸く押す。横へ払えば、割れ目が開く
    if (te.on > .01) { te.on *= te.t > 0 ? 1 : .9; te.t -= dt; const R = Math.min(170, G.pw * .85), cz = R * (1.0 - .62 * te.on); for (let k = 0; k < ten.length; k += 3) { const dx = ten[k] - te.x, dy = ten[k + 1] - te.y, dz = ten[k + 2] - cz, d = Math.hypot(dx, dy, dz); if (d < R && d > 1) { const f = (R - d) / d * .42; ten[k] += dx * f * .8; ten[k + 1] += dy * f * .15; ten[k + 2] += (dz < 0 ? dz : -dz) * f; ten[k] += te.vx * .05 * (1 - d / R); } } te.vx *= .8; }
    for (let kai = 0; kai < 5; kai++) {
      for (let c = 0; c < ito.length; c++) { const e = ito[c], a = e[0], b = e[1], dx = ten[b] - ten[a], dy = ten[b + 1] - ten[a + 1], dz = ten[b + 2] - ten[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-3, f = (l - e[2]) / l * .5 * e[3]; if (e[3] < .2 && l > e[2]) continue; ten[a] += dx * f; ten[a + 1] += dy * f; ten[a + 2] += dz * f; ten[b] -= dx * f; ten[b + 1] -= dy * f; ten[b + 2] -= dz * f; }
      for (let p = 1; p < mai; p++) for (let j = 1; j < G.nuiJ; j++) { const a = ((p - 1) * nx * ny + j * nx + nx - 1) * 3, b = (p * nx * ny + j * nx) * 3, mx = (ten[a] + ten[b]) / 2, my = (ten[a + 1] + ten[b + 1]) / 2, mz = (ten[a + 2] + ten[b + 2]) / 2; ten[a] += (mx - 2 - ten[a]) * .6; ten[b] += (mx + 2 - ten[b]) * .6; ten[a + 1] += (my - ten[a + 1]) * .6; ten[b + 1] += (my - ten[b + 1]) * .6; ten[a + 2] += (mz - ten[a + 2]) * .6; ten[b + 2] += (mz - ten[b + 2]) * .6; }
    }
    // 縦には伸びない：上から順に、長さを守らせる
    const ly = (G.h - G.top) / (ny - 1) * 1.012; for (let p = 0; p < mai; p++) { const o = p * nx * ny; for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const a = (o + (j - 1) * nx + i) * 3, b = a + nx * 3, dx = ten[b] - ten[a], dy = ten[b + 1] - ten[a + 1], dz = ten[b + 2] - ten[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > ly) { const f = ly / l; ten[b] = ten[a] + dx * f; ten[b + 1] = ten[a + 1] + dy * f; ten[b + 2] = ten[a + 2] + dz * f; } } for (let i = 0; i < nx; i++) { const k = (o + i) * 3; ten[k] = yasumi[k]; ten[k + 1] = yasumi[k + 1]; ten[k + 2] = yasumi[k + 2]; } }
  }
  function okuru() { // 格子を、まわりに1列ずつ足して渡す（端までなめらかに）
    const { nx, ny, mai } = G, W = (nx + 2) * mai; for (let p = 0; p < mai; p++) { const o = p * nx * ny, at = (i, j, c) => ten[(o + j * nx + i) * 3 + c];
      const yomu = (i, j, c) => { if (i < 0) return 2 * yomu(0, j, c) - yomu(1, j, c); if (i >= nx) return 2 * yomu(nx - 1, j, c) - yomu(nx - 2, j, c); if (j < 0) return 2 * at(i, 0, c) - at(i, 1, c); if (j >= ny) return 2 * at(i, ny - 1, c) - at(i, ny - 2, c); return at(i, j, c); };
      for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) { const d = ((j + 1) * W + p * (nx + 2) + i + 1) * 4; data[d] = yomu(i, j, 0); data[d + 1] = yomu(i, j, 1); const z = data[d + 2] = yomu(i, j, 2); data[d + 3] = (yomu(i - 1 < -1 ? -1 : i - 1, j, 2) + yomu(i + 1 > nx ? nx : i + 1, j, 2)) / 2 - z; } }
    gl.bindTexture(gl.TEXTURE_2D, ami.t); if (G.dataW !== W || G.dataH !== ny + 2) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, W, ny + 2, 0, gl.RGBA, gl.FLOAT, data); G.dataW = W; G.dataH = ny + 2; } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, ny + 2, gl.RGBA, gl.FLOAT, data);
  }
  const hameru = (p, dx, dy) => { const u = p.u; gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ami.t); gl.uniform1i(u.uTen, 0); gl.uniform2i(u.uKazu, G.nx + 2, G.ny + 2); gl.uniform4f(u.uMai, G.pw, G.haba, G.top, G.h - G.top); gl.uniform4f(u.uMe, G.w / 2, G.h * .42, OKU, 0); gl.uniform4f(u.uE, G.ox, G.oy, 2 / G.W, 2 / G.H); gl.uniform3f(u.uKage, dx, dy, 0); gl.bindVertexArray(ami.v); };
  function kaku() {
    okuru(); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ke1.b); gl.viewport(0, 0, ke1.w, ke1.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); hameru(P.kage, 5, 26); gl.drawElementsInstanced(gl.TRIANGLES, ami.n, gl.UNSIGNED_SHORT, 0, G.mai);
    for (const [a, b, x, y] of [[ke1, ke2, 1 / ke1.w, 0], [ke2, ke1, 0, 1 / ke1.h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.b); gl.useProgram(P.boke.p); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform1i(P.boke.u.uE, 0); gl.uniform2f(P.boke.u.uH, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(P.utsusu.p); gl.bindTexture(gl.TEXTURE_2D, ke1.t); gl.uniform1i(P.utsusu.u.uE, 0); gl.uniform1f(P.utsusu.u.uK, .30); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); hameru(P.nuno, 0, 0); const u = P.nuno.u; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ori); gl.uniform1i(u.uOri, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, daiE); gl.uniform1i(u.uDai, 2);
    gl.uniform3fv(u['uKoi[0]'], G.I); gl.uniform3fv(u['uKoj[0]'], G.J); gl.uniform3f(u.uYami, .016, .07, .18); gl.uniform4f(u.uOok, G.w, G.h, G.r * 3, 0); gl.drawElementsInstanced(gl.TRIANGLES, ami.n, gl.UNSIGNED_SHORT, 0, G.mai); gl.bindVertexArray(null);
  }

  // ── 回す：見えている間だけ。何も起きなければ、風が弱まり、布が止まったところで描くのもやめる。しばらくすると、また風がひと吹きする
  const shizuka = () => { let v = 0, k = 0; for (let p = 0; p < G.mai; p++) for (let i = 0; i < G.nx; i++) { const a = ((p + 1) * G.nx * G.ny - G.nx + i) * 3; v += Math.abs(ten[a] - mae[a]) + Math.abs(ten[a + 2] - mae[a + 2]); k++; } return v / k; };
  const yasumu = () => { clearTimeout(neteiru); neteiru = setTimeout(() => { if (ikiteru()) { kaze += .05; okosu(); } }, 6000 + 2400 * (1 + Math.sin(toki * 7))); };
  let mawaru = 0, mae0 = 0, nokori = 0, mieru = true, katsu = 0, owari = false, koma = 0, osoi = 0, kaiY = scrollY;
  const ikiteru = () => !owari && mieru && !document.hidden && !window.__manual;
  function maru(t) {
    mawaru = 0; if (!ikiteru()) return; const d = Math.min(.1, (t - mae0) / 1000 || KOTEI); mae0 = t; nokori = Math.min(nokori + d, KOTEI * 4); let n = 0; const hima = t - katsu; while (nokori >= KOTEI) { iki += ((hima < 800 ? 1 : 0) - iki) * .075; susumu(); nokori -= KOTEI; n++; }
    koma++; if (n && (hima < 800 || koma % 2)) kaku();
    if (hima > 1300 && iki < .05 && (hima > 2100 || shizuka() < .06)) { iki = 0; kaku(); return yasumu(); }
    if (koma > 20 && koma < 90) { osoi += d; if (koma === 89) { const m = osoi / 68; if (m > .034 && G.otosu > .7) { G.otosu *= .75; koma = 0; osoi = 0; hakaru(); for (let i = 0; i < 30; i++) susumu(); kaku(); } else if (m > .05) return tomeru(); } }
    mawaru = requestAnimationFrame(maru);
  }
  const mawase = () => { if (!mawaru && ikiteru()) { mae0 = performance.now(); mawaru = requestAnimationFrame(maru); } };
  const okosu = () => { katsu = performance.now(); mawase(); };
  const oku = () => { const y = scrollY, soko = G.y + G.h - 40, v = y - kaiY; kaiY = y; saki = hasami((y - 24) / Math.max(200, soko * .78), 0, 1); kaze = hasami(kaze + v * .0016, -.5, .5); okosu(); };
  const ugoku = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left - G.ox, y = e.clientY - b.top; if (y < -40 || y > G.h + 60 || x < -90 || x > G.w + 90) { te.t = 0; return; } te.vx = hasami(te.vx + (te.on > .02 ? x - te.x : 0), -60, 60); te.x = x; te.y = y; te.on = 1; te.t = e.pointerType === 'mouse' ? .7 : .35; okosu(); };
  let hen = 0, habaMae = innerWidth; const haba = () => { clearTimeout(hen); hen = setTimeout(() => { const b = dai.getBoundingClientRect(); if (owari || (Math.abs(b.width - G.w) < 1 && Math.abs(b.height - G.h) < 1 && habaMae === innerWidth)) return; habaMae = innerWidth; hakaru(); for (let i = 0; i < 30; i++) susumu(); kaku(); okosu(); }, 160); };
  const io = new IntersectionObserver(e => { mieru = e[0].isIntersecting; mawase(); }, { rootMargin: '40px' }), kiku = [['scroll', oku], ['pointermove', ugoku], ['pointerdown', ugoku], ['resize', haba]], mado = () => mawase();
  function tomeru() { if (owari) return; owari = true; cancelAnimationFrame(mawaru); io.disconnect(); for (const [n, f] of kiku) removeEventListener(n, f); clearTimeout(neteiru); document.removeEventListener('visibilitychange', mado); H.classList.remove('fuku'); cv.style.opacity = 0; setTimeout(() => cv.remove(), 300); }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); tomeru(); });

  return new Promise(ok => { const e = new Image(); e.onload = () => {
    try { ori = e2(gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      hakaru(); saki = 0; for (let i = 0; i < 90; i++) susumu(); kaiY = scrollY; oku(); if (saki > 0) for (let i = 0; i < 90; i++) susumu(); kaku();
    } catch (x) { ok(null); return; }
    atama.append(cv); cv.style.opacity = 0; void cv.offsetWidth; cv.style.opacity = 1; setTimeout(() => { if (!owari) H.classList.add('fuku'); }, 240); kaze = .16; io.observe(cv); for (const [n, f] of kiku) addEventListener(n, f, { passive: true }); document.addEventListener('visibilitychange', mado); okosu();
    ok({ tick(dt, n = 1) { for (let k = 0; k < n; k++) for (let s = Math.max(1, Math.round(dt / KOTEI)); s > 0; s--) susumu(); kaku(); }, yurasu(k = .4) { kaze += k; okosu(); }, tomeru, G, te }); };
    e.onerror = () => ok(null); e.src = 'img/ori.webp'; });
}
