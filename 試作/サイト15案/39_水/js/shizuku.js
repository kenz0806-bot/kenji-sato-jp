/* 紙の上のしずく
   Shizuku.utsusu(ch, canvas, kazari, te)
     ch      字（js/ji.js にある字）
     canvas  写す先（2D）。1000の升目で x -200〜1200、y -1040〜360 の正方形
     te      粒ごとの { ochi: 落ちてくる 1→0, kata: 着いた形になる 0→1, yure: ゆれ, wa: 着いてからの秒（まだなら -1） }
     kazari  { kei: 罫の間（升目）, kage: 影の濃さ, kosa: 全体の濃さ, koi: 水の色の濃さ } */
(() => {
  'use strict';
  const HI = [-200, -1040, 1400], GW = 216, GH = 528, G0 = [-70, -930], GD = 2;   // 升目の範囲。2 ごと
  let gl, p, u, cv; const tex = new Map();
  const V = '#version 300 es\nin vec2 a;out vec2 q;uniform vec3 hi;void main(){q=hi.xy+vec2(a.x,1.-a.y)*hi.z;gl_Position=vec4(a*2.-1.,0.,1.);}';
  const F = `#version 300 es
precision highp float;in vec2 q;out vec4 o;
uniform sampler2D T;uniform vec4 C[3],S[3];uniform vec3 kz,kami;uniform vec2 g0,gs;uniform float px,koi;
vec3 U(vec2 p){vec2 v=(p-g0)/gs;return any(lessThan(v,vec2(0)))||any(greaterThan(v,vec2(1)))?vec3(0):texture(T,v).rgb;}
float katachi(vec2 p,int i){   // 粒 i の、水のふくらみ（ふち 0、まん中 1 くらい）
  vec2 c=C[i].xy,d=p-c;float R=C[i].z,k=S[i].y,y=S[i].z;d/=vec2(1.+y*.10,1.-y*.10);
  float s=mix(1.,1./(.55+.45*k),step(.001,k));vec3 a=U(c+d*s);float m=1.-dot(d,d)/(R*R);
  return k<=0.?0.:mix(max(m,0.),i==0?a.r:i==1?a.g:a.b,smoothstep(.0,.9,k));}
vec3 KAMI(vec2 p){float e=abs(fract((p.y+880.)/kz.x+.5)-.5)*kz.x;return mix(kami,vec3(.545,.70,.725),kz.x>0.?.62*(1.-smoothstep(px*.45,px*1.35,e)):0.);}
void main(){
  vec3 c=vec3(0);float a=0.;vec2 l=vec2(.60,.80);
  for(int i=0;i<3;i++){
    // 紙に落ちる影と、影の中に集まる光
    float k=S[i].y,f=S[i].x,R=C[i].z;
    if(k>0.){float h=0.;for(int j=0;j<6;j++){float t=float(j)/5.;h+=katachi(q-l*R*(.05+t*.42),i)*(1.-t*.55);}
      float s=smoothstep(0.,1.6,h)*kz.y;s*=1.-.75*smoothstep(.55,.0,length(q-C[i].xy-l*R*.62)/R);a=max(a,s);}
    if(f>0.){vec2 d=q-C[i].xy-l*f*220.;float w=R*(1.+f*3.2);a=max(a,kz.y*(1.-f)*(1.-f)*exp(-dot(d,d)/(w*w)*1.6));}
    // 紙に広がる、薄い輪
    if(S[i].w>=0.){float t=S[i].w,r=length(q-C[i].xy),w=R*.7+560.*(1.-exp(-t*1.15));a=max(a,(exp(-pow((r-w)/(px*1.2+9.*t),2.))*.30+exp(-pow((r-w*.72)/(px*1.2+7.*t),2.))*.16)*exp(-t*1.75)*smoothstep(0.,.08,t));}
  }
  c=vec3(.06,.24,.28)*a;
  for(int i=0;i<3;i++){
    if(S[i].y>0.){
      float e=px*1.1,v=katachi(q,i);vec2 g=vec2(katachi(q+vec2(e,0),i)-katachi(q-vec2(e,0),i),katachi(q+vec2(0,e),i)-katachi(q-vec2(0,e),i))/(2.*e);
      float al=smoothstep(0.,1.,v/max(length(g)*px*1.3,.015));
      if(al>0.){
        float R=C[i].z,h=sqrt(max(v,.0))*.62*R;vec2 dh=g*.31*R/sqrt(max(v,.02));vec3 n=normalize(vec3(-dh,1.));
        vec2 b=q+dh*h*.42;vec3 t=KAMI(b);
        float s=dot(n.xy,l);
        t*=mix(vec3(.93,.985,.985),vec3(.34,.70,.75),koi*(.45+.55*v));
        t*=1.-.50*smoothstep(.30,1.,-s)*(1.-.55*v)-.16*smoothstep(.45,.0,v)*(1.-smoothstep(-.2,.5,s));       // 光の来る側は暗く
        t+=vec3(.30,.36,.36)*smoothstep(.22,.82,s)*smoothstep(1.,.30,v)*(.85+koi*.9);                                  // 向こう側のふちに光が集まる
        vec2 r=(n.xy-vec2(-.40,-.50))/vec2(.20,.24);r=vec2(r.x*.88+r.y*.47,-r.x*.47+r.y*.88);
        float w=smoothstep(1.,.72,max(abs(r.x),abs(r.y)))*smoothstep(.06,.16,abs(r.x+.05));                  // 窓の光
        t=mix(t,vec3(1.),w*.96);
        t+=pow(max(0.,1.-n.z),3.)*.20;
        c=mix(c,clamp(t,0.,1.),al);a=mix(a,1.,al);
      }
    }
    float f=S[i].x;if(f>0.){vec2 d=q-C[i].xy-(q*0.+vec2(-90.,-520.))*f*f;float R=C[i].z*.62*(1.+f*2.4),r=length(d)/R,w=.06+f*.55,al=(1.-smoothstep(1.-w,1.+w,r))*(1.-f*.72)*smoothstep(1.,.8,f);
      vec2 n=d/R;vec3 t=kami*vec3(.86,.95,.95)*(1.-.28*smoothstep(.2,1.,-dot(n,l)))+.25*smoothstep(.3,.9,dot(n,l));t=mix(t,vec3(1),smoothstep(.34,.1,length(n+vec2(.36,.42))));c=mix(c,clamp(t,0.,1.),al);a=mix(a,1.,al);}
  }
  o=vec4(c,a)*kz.z;
}`;
  const hajime = () => {
    if (gl !== undefined) return gl; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true }) || null; if (!gl) return null;
    p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p), gl.getAttachedShaders(p).map(x => gl.getShaderInfoLog(x)).join('')); return gl = null; }
    u = {}; for (const k of ['hi', 'T', 'C', 'S', 'kz', 'kami', 'g0', 'gs', 'px', 'koi']) u[k] = gl.getUniformLocation(p, k);
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(u.hi, HI); gl.uniform2f(u.g0, ...G0); gl.uniform2f(u.gs, GW * GD, GH * GD); return gl;
  };
  const narasu = (m, w, W, H) => { for (const [d, D, n, N] of [[1, W, W, H], [W, 1, H, W]]) { const o = new Float32Array(m.length); for (let j = 0; j < N; j++) { let s = 0; for (let i = -w; i < n + w; i++) { if (i + w < n) s += m[j * D + (i + w) * d]; if (i >= 0 && i < n) o[j * D + i * d] = s / (2 * w + 1); if (i - w >= 0) s -= m[j * D + (i - w) * d]; } } m = o; } return m; };
  // 形の中に水を張ったときの、面のふくらみ（ふちで 0 になる膜）を解く
  const fukurami = ch => {
    if (tex.has(ch)) return tex.get(ch);
    const j = window.JI && JI[ch]; if (!j || !j.s) return null;
    const c = document.createElement('canvas'); c.width = GW; c.height = GH; const x = c.getContext('2d', { willReadFrequently: true }), d = new Float32Array(GW * GH * 4), C = [];
    j.s.forEach((s, k) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, GW, GH); x.setTransform(1 / GD, 0, 0, 1 / GD, -G0[0] / GD, -G0[1] / GD); const P = new Path2D(s); x.fill(P);
      // 粒のまわりだけを切り出して計算する
      const g = x.getImageData(0, 0, GW, GH).data; let l = GW, r = 0, u = GH, o = 0, n = 0; for (let i = 0; i < GW * GH; i++) if (g[i * 4 + 3]) { const a = i % GW, b = i / GW | 0; if (a < l) l = a; if (a > r) r = a; if (b < u) u = b; if (b > o) o = b; }
      l = Math.max(0, l - 12); u = Math.max(0, u - 12); const W = Math.min(GW, r + 13) - l, H = Math.min(GH, o + 13) - u; let m = new Float32Array(W * H); for (let i = 0; i < m.length; i++) { m[i] = g[((u + (i / W | 0)) * GW + l + i % W) * 4 + 3] / 255; n += m[i]; }
      // 水は角をもたないので、ならしては切る、をくり返して角をとる
      const w = Math.round(Math.min(10, Math.sqrt(n) * .145)); for (let k = 0; k < 4; k++) { m = narasu(narasu(m, w, W, H), w, W, H); const e = k < 3 ? .22 : .05; for (let i = 0; i < m.length; i++) { const q = Math.min(1, Math.max(0, (m[i] - .43 + e) / (2 * e))); m[i] = q * q * (3 - 2 * q); } }
      let v = new Float32Array(W * H), mx = 0, sx = 0, sy = 0; n = 0; const uchi = []; for (let b = 1; b < H - 1; b++) for (let a = 1; a < W - 1; a++) { const i = b * W + a; if (m[i] > .5) { uchi.push(i); n++; sx += a; sy += b; } }
      for (let t = 0; t < 150; t++) for (const i of uchi) v[i] += 1.88 * ((v[i - 1] + v[i + 1] + v[i - W] + v[i + W] + 1) / 4 - v[i]);
      v = narasu(v, 1, W, H); for (const q of v) if (q > mx) mx = q; for (let i = 0; i < v.length; i++) d[((u + (i / W | 0)) * GW + l + i % W) * 4 + k] = v[i] / mx; sx += l * n; sy += u * n;
      C.push((sx / n + .5) * GD + G0[0], (sy / n + .5) * GD + G0[1], Math.sqrt(n / Math.PI) * GD, 0);
    });
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GW, GH, 0, gl.RGBA, gl.FLOAT, d); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q);
    const r = { t, C: new Float32Array(C) }; tex.set(ch, r); return r;
  };
  window.Shizuku = {
    ari: () => !!hajime(),
    junbi: j => { if (hajime()) for (const ch of j) fukurami(ch); },
    utsusu(ch, c, k, te) {
      if (!hajime()) return false; const j = fukurami(ch); if (!j) return false; const n = c.width; if (cv.width !== n) cv.width = cv.height = n;
      gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, j.t);
      const S = new Float32Array(12); te.forEach((t, i) => S.set([t.ochi || 0, t.kata || 0, t.yure || 0, t.wa === undefined ? -1 : t.wa], i * 4));
      gl.uniform4fv(u.C, j.C); gl.uniform4fv(u.S, S); gl.uniform3f(u.kz, k.kei || 0, k.kage === undefined ? .34 : k.kage, k.kosa === undefined ? 1 : k.kosa); gl.uniform3fv(u.kami, k.kami || [.965, .984, .984]); gl.uniform1f(u.px, HI[2] / n); gl.uniform1f(u.koi, k.koi || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); const x = c.getContext('2d'); x.clearRect(0, 0, n, n); x.drawImage(cv, 0, 0); return true;
    }
  };
})();
