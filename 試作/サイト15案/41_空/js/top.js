/* 最初の画面：いまの空を描く。触れると応える */
(() => {
  'use strict';
  const S = window.SORA, KS = window.KS, D = document, R = D.documentElement, $ = s => D.querySelector(s), { sin, cos, exp, log, max, min, abs, PI, hypot, round, floor, ceil, sign, pow } = Math;
  const hasamu = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, yaw01 = (a, b, x) => { x = hasamu((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, mod = (x, n) => ((x % n) + n) % n;
  const waku = $('.sora'), cv = $('.sora canvas'), hero = $('#top'), te = $('.t-e'), ugoku = () => !KS || KS.ugoki();
  const tsukuru = (na, ku, oya, mae) => { const e = D.createElement(na); e.className = ku; oya.insertBefore(e, mae || null); return e; };

  // ── 描く道具 ──
  const KYOU = `precision highp float;precision highp sampler3D;
const float PI=3.14159265,Rg=6360.,Rt=6460.,Hh=1132.2544,VH=2.6,bM=3.996e-3,bE=4.44e-3,A0=6.,P0=.7,C0=18.802,AP=3.5052;
const vec3 bR=vec3(5.802e-3,13.558e-3,33.1e-3),bO=vec3(1.85e-3,1.86e-3,.12e-3);
float yaw(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
vec3 mitsu(float h){return vec3(exp(-h/8.),exp(-h/1.2),max(0.,1.-abs(h-25.)/15.));}
float owari(float r,float m,float q){return -r*m+sqrt(max(0.,r*r*(m*m-1.)+q*q));}
bool jimen(float r,float m){return m<0.&&r*r*(m*m-1.)+Rg*Rg>=0.;}
float takasa(float v){return radians(v>0.?pow(v*C0+AP,1./P0)-A0:v*45.977);}
vec3 muki(float a,float z){return vec3(cos(a)*sin(z),sin(a),cos(a)*cos(z));}
float hako(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`, HINATA = `uniform sampler2D uT;
vec3 hinata(float r,float m){float s=-sqrt(max(0.,1.-Rg*Rg/(r*r))),k=clamp((m-s+.0046)/.0092,0.,1.);m=max(m,s);float q=sqrt(max(0.,r*r-Rg*Rg)),a=Rt-r,b=q+Hh,d=owari(r,m,Rt);return texture(uT,(clamp(vec2((d-a)/(b-a),q/Hh),0.,1.)*vec2(255.,63.)+.5)/vec2(256.,64.)).rgb*k;}`, MOYOU = 'precision highp float;' + `uniform float uZ,uN;out vec4 o;
vec3 ran(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float tsubu(vec3 p,float n){p*=n;vec3 i=floor(p),f=fract(p);float d=1.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),r=g+ran(mod(i+g,n)+n)-f;d=min(d,dot(r,r));}return 1.-min(1.,d*1.25);}
float nami(vec3 p,float n){p*=n;vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,k>>1&1,k>>2),r=ran(mod(i+g,n)+n*3.)*2.-1.,w=mix(1.-u,u,g);s+=dot(r,f-g)*w.x*w.y*w.z;}return s;}
void main(){vec3 p=vec3(gl_FragCoord.xy/uN,uZ);float a=nami(p,4.)*.62+nami(p,8.)*.3+nami(p,16.)*.15,w1=tsubu(p,4.),w2=tsubu(p,8.),w3=tsubu(p,16.);
o=vec4(clamp(a*.75+.5,0.,1.),clamp(w1*.62+w2*.28+w3*.1,0.,1.),clamp(w2*.65+w3*.35,0.,1.),clamp((nami(p,8.)*.6+nami(p,16.)*.32+nami(p,32.)*.16)*.85+.5,0.,1.));}`;
  const dougu = (cv, suke, F) => {
    const gl = cv.getContext('webgl2', { alpha: suke, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: /apple/i.test(navigator.vendor) }); if (!gl || gl.isContextLost()) return null;
    const para = gl.getExtension('KHR_parallel_shader_compile'), P = {}, V = '#version 300 es\n', ZEN = 'void main(){vec2 p=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
    F.moyou = [MOYOU]; for (const na in F) { const p = gl.createProgram(); [[gl.FRAGMENT_SHADER, F[na][0]], [gl.VERTEX_SHADER, F[na][1] || ZEN]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, V + s); gl.compileShader(h); gl.attachShader(p, h); }); gl.linkProgram(p); P[na] = { p, u: {} }; }
    const dekita = () => !para || Object.values(P).every(q => gl.getProgramParameter(q.p, para.COMPLETION_STATUS_KHR));
    const tadashii = () => Object.entries(P).every(([k, q]) => gl.getProgramParameter(q.p, gl.LINK_STATUS) || (console.error(k, gl.getProgramInfoLog(q.p), gl.getAttachedShaders(q.p).map(s => gl.getShaderInfoLog(s)).join('')), false));
    const men = (w, h) => { const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { tex, fb, w, h, kesu() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); } }; };
    const tsukau = (na, U) => { const q = P[na]; gl.useProgram(q.p); let n = 0; for (const k in U) { const l = k in q.u ? q.u[k] : q.u[k] = gl.getUniformLocation(q.p, k), v = U[k]; if (l === null) continue; if (v.tex) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(v.san ? gl.TEXTURE_3D : gl.TEXTURE_2D, v.tex); gl.uniform1i(l, n++); } else if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length > 4) gl.uniform4fv(l, v); else gl['uniform' + v.length + 'fv'](l, v); } };
    const nuru = (na, saki, U) => { tsukau(na, U); gl.bindFramebuffer(gl.FRAMEBUFFER, saki ? saki.fb : null); gl.viewport(0, 0, saki ? saki.w : cv.width, saki ? saki.h : cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    // くり返せる、雲の粒の立体
    const tsubu = n => { const t = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_3D, t); gl.texStorage3D(gl.TEXTURE_3D, Math.log2(n) + 1, gl.RGBA8, n, n, n); tsukau('moyou', {}); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, n, n); for (let z = 0; z < n; z++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, z); tsukau('moyou', { uZ: (z + .5) / n, uN: n }); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.bindTexture(gl.TEXTURE_3D, t); gl.generateMipmap(gl.TEXTURE_3D); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.REPEAT); return { tex: t, san: 1 }; };
    return { gl, men, tsukau, nuru, tsubu, dekita, tadashii };
  };

  // ── 向きと場所 ──
  const A0 = 6, P0 = .7, AP = pow(A0, P0), C0 = pow(78.4 + A0, P0) - AP, KATA = P0 * pow(A0, P0 - 1) / C0;
  const tate = a => a > 0 ? (pow(a + A0, P0) - AP) / C0 : a * KATA;
  const M = { w: 1, h: 1, bai: 1, ara: 1, ko: 2, mk: 0, osoi: false, yh: 0, yt: 84, ppd: 10, tr: 13, sp: false, dai: [0, 0], hiroi: .34, obi: [] };
  const J = { ue: 0, ms: S.ima(), yaw: 180, soto: 0, saki: 0, tw: 1, c: -1, cv: 0, ct: 0, osu: false, k: 0, kz: 0, te: [], maru: null, tsu: null, okuri: 0, awase: null };
  const basho = (az, alt, yaw = J.yaw) => [M.w / 2 + (mod(az - yaw + 180, 360) - 180) * M.ppd, M.yh + J.ue - tate(alt) * (M.yh - M.yt)];
  // いつもの向き。太陽（夜は月）が画面に入るところまでだけ、顔を向ける
  const yose = az => { const s = mod(az, 360) - 180, g = M.w / M.ppd * M.hiroi; return abs(s) > g ? s - sign(s) * g : 0; };
  // 月が題の字に重なる高さのときは、題の右の空いた所へ
  const yoseT = t => { const y = M.yh - tate(t.alt) * (M.yh - M.yt), s = mod(t.az, 360) - 180, kasa = yaw01(M.dai[0] - 40, M.dai[0], y) * yaw01(M.dai[1] + 40, M.dai[1], y); return mix(yose(t.az), s - (M.sp ? .33 : .395) * M.w / M.ppd, kasa); };
  const shoumen = (ms, tw = J.tw) => { const h = S.hi(ms), t = S.tsuki(ms); const go = h.az > 180, x = go ? min(h.az, 262) : max(h.az, 98); const ue = M.sp ? yaw01(M.dai[0] + 4, M.dai[0] - 20, M.yh - tate(h.alt) * (M.yh - M.yt)) : 0; return 180 + mix(mix(yose(x), h.az - 180 - .32 * M.w / M.ppd, ue), yoseT(t), yaw01(0, 9, t.alt) * yaw01(.04, .16, t.michi) * yaw01(-7, -17, h.h) * tw); };
  const hakaru = () => {
    M.w = R.clientWidth; M.h = innerHeight; M.sp = M.w < 821; M.hiroi = M.sp ? .3 : .34; M.bai = min(devicePixelRatio || 1, 1.5) * M.ara; const Y = scrollY, sh = $('.t-shita').getBoundingClientRect(), dai = $('.t-dai').getBoundingClientRect(), W = round(M.w * M.bai), H = round(waku.clientHeight * M.bai);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } M.H = waku.clientHeight; M.yh = sh.top + Y - (M.sp ? 26 : 46); M.yt = min(84, M.yh * .2); M.ppd = (M.yh - M.yt) * KATA; M.tr = M.sp ? 10 : 13; { const c = $('.t-copy').getBoundingClientRect(); M.dai = [c.top + Y, c.bottom + Y]; }
    // 字のうしろだけ、空の明るさをそろえる（上から、下まで、上のぼかし、下のぼかし）
    M.obi = [[-2000, dai.bottom + Y + 58, 1, 44], [M.yh + (M.sp ? 14 : 24), hero.offsetHeight + 60, M.sp ? 12 : 24, 40], ...[...D.querySelectorAll('[data-obi]')].map(e => { const r = e.getBoundingClientRect(); const o = e.matches('.t-yoin') ? 130 : 26; return [r.top + Y - o, r.bottom + Y + o, o + 4, o + 4]; })].slice(0, 4); M.lo = [0, .09, .09, 0]; { const z = $('.t-copy'), g = D.createRange(); g.selectNodeContents(z); const r = [...g.getClientRects()].pop(); M.suki = hasamu(M.yh - Y - (r.top + r.bottom + parseFloat(getComputedStyle(z).fontSize)) / 2 - 12, 6, 130); } R.style.setProperty('--suki', M.suki.toFixed(0) + 'px'); R.style.setProperty('--chi', M.yh.toFixed(0) + 'px');
  };

  // ── 1枚を描く ──
  let G = null, F = null; const E = {}, maeCv = tsukuru('canvas', 't-mae', te), okoshi = () => { maeCv.hidden = true; G = dougu(cv, false, { tooru: [KYOU + `out vec4 o;
void main(){vec2 u=(gl_FragCoord.xy-.5)/vec2(255.,63.);float q=Hh*u.y,r=sqrt(q*q+Rg*Rg),a=Rt-r,b=q+Hh,d=a+u.x*(b-a),m=d==0.?1.:clamp((Hh*Hh-q*q-d*d)/(2.*r*d),-1.,1.);vec3 s=vec3(0);
for(int i=0;i<40;i++){float t=(float(i)+.5)*d/40.;s+=mitsu(sqrt(r*r+t*t+2.*r*m*t)-Rg);}
s*=d/40.;o=vec4(exp(-(bR*s.x+bE*s.y+bO*s.z)),1);}`], kasane: [KYOU + HINATA + `out vec4 o;
void main(){vec2 u=(gl_FragCoord.xy-.5)/31.;float ms=u.x*2.-1.,r=Rg+.001+(Rt-Rg-.002)*u.y;vec3 s=vec3(sqrt(max(0.,1.-ms*ms)),ms,0),S=vec3(0),F=vec3(0);
for(int a=0;a<8;a++)for(int b=0;b<8;b++){float p=PI*(float(a)+.5)/4.,c=1.-(float(b)+.5)/4.,n=sqrt(1.-c*c);vec3 d=vec3(n*cos(p),c,n*sin(p)),T=vec3(1);bool g=jimen(r,c);float L=g?-r*c-sqrt(max(0.,r*r*(c*c-1.)+Rg*Rg)):owari(r,c,Rt),dt=L/20.;
for(int i=0;i<20;i++){vec3 x=d*dt*(float(i)+.5);x.y+=r;float q=length(x);vec3 m=mitsu(q-Rg),sc=bR*m.x+bM*m.y,ex=bR*m.x+bE*m.y+bO*m.z,st=exp(-ex*dt),f=(1.-st)/max(ex,1e-9);S+=T*sc*hinata(q,dot(x,s)/q)/(4.*PI)*f;F+=T*sc*f;T*=st;}
if(g){vec3 x=d*L;x.y+=r;float m=dot(x,s)/Rg;if(m>0.)S+=T*hinata(Rg,m)*m*.62/PI;}}
o=vec4(S/64./(1.-F/64.),1);}`], sora: [KYOU + HINATA + `uniform sampler2D uM;uniform float uH;out vec4 o;
void main(){vec2 u=(gl_FragCoord.xy-.5)/vec2(159.,95.);float a=u.y*u.y*PI*.5,z=u.x*u.x*PI,r=Rg+VH,L=owari(r,sin(a),Rt),t0=0.;vec3 d=vec3(cos(a)*cos(z),sin(a),cos(a)*sin(z)),s=vec3(cos(uH),sin(uH),0),T=vec3(1),S=vec3(0);float c=dot(d,s),pr=.0596831*(1.+c*c),pm=.1193662*.36*(1.+c*c)/(2.64*pow(max(1e-4,1.64-1.6*c),1.5));
for(int i=0;i<30;i++){float t1=L*float((i+1)*(i+1))/900.,dt=t1-t0;vec3 x=d*(t0+dt*.5);t0=t1;x.y+=r;float q=length(x),ms=dot(x,s)/q;vec3 m=mitsu(q-Rg),R=bR*m.x,ex=R+bE*m.y+bO*m.z,st=exp(-ex*dt),f=(1.-st)/max(ex,1e-9);
S+=T*(hinata(q,ms)*(R*pr+bM*m.y*pm)+texture(uM,(clamp(vec2(ms*.5+.5,(q-Rg)/(Rt-Rg)),0.,1.)*31.+.5)/32.).rgb*(R+bM*m.y))*f;T*=st;}
o=vec4(S*1024.,1);}`], kumo: [KYOU + `uniform sampler3D uN;uniform sampler2D uKas;uniform vec3 uL,uHikari,uKan,uMachi;uniform vec2 uR,uY,uNag;uniform float uYaw,uPpd,uJi,uCam,uKo;out vec4 o;
const float UE=1.05,SITA=-.95,RE=6371.;
float taka(vec2 p,float l){float a=textureLod(uN,vec3(p/96.,uJi*.0016),l-.58).r,b=textureLod(uN,vec3(p/31.+a*.2,uJi*.0034),l+1.05).g,c=textureLod(uN,vec3(p/11.3+b*.12,uJi*.0066),l+2.5).b,e=textureLod(uN,vec3(p/3.7+c*.1,uJi*.011),l+4.1).b;return (a-.5)*1.9+(b-.55)*1.7+(c-.55)*.78+(e-.55)*.2;}
void main(){vec2 f=gl_FragCoord.xy*uKo;vec4 kz=texture(uKas,f/uR);f+=kz.ba*uR.y*vec2(.55,.2)*smoothstep(uY.x,uY.x-uR.y*.05,f.y);
float al=takasa((f.y-uY.x)/(uY.y-uY.x)),az=uYaw+radians((f.x-uR.x*.5)/uPpd);vec3 d=muki(al,az);float s=-d.y,h1=uCam-UE,q=s*s-2.*h1/RE;
if(h1>0.&&(s<=0.||q<0.)){o=vec4(0);return;}
float t0=h1>0.?RE*(s-sqrt(q)):.02,q2=s*s-2.*(uCam-SITA)/RE,t1=q2>0.?RE*(s-sqrt(q2)):RE*max(s,0.)+90.;
float kao=radians(uKo/uPpd),t=t0,te=t0,y,H,ata=0.,lh=0.,ha=.72+.28*hako(gl_FragCoord.xy);vec2 g=d.xz;
for(int i=0;i<40;i++){float k=(float(i)+ha)/39.7,tn=mix(t0,t1,k*k*.35+k*.65);y=uCam-s*tn+tn*tn/(2.*RE);lh=log2(max(tn*kao,(t1-t0)*.013));H=taka(g*tn+uNag,lh);if(H>y){ata=1.;te=t;t=tn;break;}te=t;t=tn;}
if(ata>0.){for(int i=0;i<5;i++){float m=(te+t)*.5;y=uCam-s*m+m*m/(2.*RE);if(taka(g*m+uNag,lh)>y)t=m;else te=m;}t=(t+te)*.5;}
vec2 p=g*t+uNag;float l=log2(max(t*kao,.006*t)),e=max(.11,t*kao*1.5);
float h0=taka(p,l+.4),hx=taka(p+vec2(e,0),l+.4),hz=taka(p+vec2(0,e),l+.4),hh=taka(p,l+4.2);
vec3 n=normalize(vec3(h0-hx,e*.72,h0-hz));vec2 lx=normalize(uL.xz+1e-5);float lt=uL.y/max(length(uL.xz),1e-3),sh=0.;
for(int i=0;i<4;i++){float r=.45*exp2(float(i)*1.2);sh+=max(0.,taka(p+lx*r,l+1.+float(i)*.8)-(h0+lt*r))/(.3+r*.2);}
sh=exp(-sh*1.35);float nl=clamp((dot(n,uL)+.4)/1.4,0.,1.),tani=yaw((h0+.7)/1.35),kubo=clamp(.52+(h0-hh)*1.25,0.,1.),gyaku=pow(max(0.,dot(d,uL)),5.);
vec3 c=uHikari*(nl*sh*(.5+.62*kubo)+gyaku*sh*kubo*.45)+uKan*(.42+.58*tani)*(.58+.42*n.y)*(.5+.55*kubo)+uMachi*(1.-tani)*(1.-tani);
o=vec4(c,1.)*exp(-t/52.);}`], awase: [KYOU + `uniform sampler3D uN;uniform sampler2D uSora,uKumo,uKas;uniform vec4 uObi[4],uLo;uniform vec3 uGl,uTd,uTi,uUsu,uTa;uniform vec2 uAw,uR,uY,uHp,uTp;uniform float uYaw,uPpd,uHz,uYo,uTr,uTk,uKu,uB,uJi;out vec4 o;
const vec3 AKA=vec3(.2126,.7152,.0722);
const vec4 UMI[10]=vec4[10](vec4(-16,33,18,.9),vec4(18,28,11,.9),vec4(31,8,13,.95),vec4(51,-8,11,.8),vec4(59,17,8,.9),vec4(-52,20,22,.75),vec4(-39,-24,7,.8),vec4(-17,-19,12,.7),vec4(35,-15,6,.8),vec4(-5,57,11,.5));
void main(){vec2 f=gl_FragCoord.xy;float v=(f.y-uY.x)/(uY.y-uY.x),al=takasa(v),az=uYaw+radians((f.x-uR.x*.5)/uPpd),A=clamp(al,0.,PI*.5),da=abs(mod(az-uHz+PI,2.*PI)-PI);
vec3 L=texture(uSora,(vec2(sqrt(da/PI),sqrt(A/(PI*.5)))*vec2(159.,95.)+.5)/vec2(160.,96.)).rgb/1024.;
vec2 tq=(f-uTp)/uTr;float tr=length(tq);
vec3 c=1.-exp(-(L*exp(mix(uAw.y,uAw.x,yaw(v/.62)))+mix(vec3(.0062,.0132,.027),vec3(.0022,.0066,.0175),yaw(A/.5236))*uYo*(1.+uTk*(1.1+2.2*exp(-tr*.09)))));
c=mix(vec3(dot(c,AKA)),c,mix(mix(.86,1.08,uKu),mix(1.3,1.5,uKu),yaw(v/.4)))*vec3(1.+uTa.z*.35,1.-uTa.z,1.+uTa.z*.35);
vec4 kz=texture(uKas,f/uR);vec2 w=vec2((f.x-uR.x*.5)/uR.y+uYaw*57.29578*uPpd/uR.y,(f.y-uY.x)/uR.y)+kz.ba;float dg=degrees(al);
float n1=textureLod(uN,vec3(w*vec2(.52,3.1)+vec2(uJi*.0011,0),.13+uJi*.0006),0.).a,n2=textureLod(uN,vec3(w*vec2(2.1,10.5)+n1*.3,.61),0.).b,n3=textureLod(uN,vec3(w*vec2(.23,1.05),.4),0.).r;
float su=n1*.62+n2*.38,us=smoothstep(.0,1.15,kz.r)*smoothstep(.4,.74,su+kz.r*.14)*.86+smoothstep(.44,.8,su*.75+n3*.32)*exp(-pow((dg-6.5)/5.2,2.))*mix(.34,.16,uYo);
vec4 k=texture(uKumo,f/uR);c=mix(c,max(uUsu,c*1.04),clamp(us,0.,.92));c=c*(1.-k.a)+k.rgb;
float ma=0.,lo=0.;for(int i=0;i<4;i++){float q=yaw((f.y-uObi[i].x)/uObi[i].z)*yaw((uObi[i].y-f.y)/uObi[i].w);if(q>ma){ma=q;lo=uLo[i];}}
float y=dot(c,AKA),y2=uKu>.5?(y<.11?y:.11+.05*(1.-exp(-(y-.11)/.05))):(y>.33+lo?y:.262+lo+.068*exp((y-.33-lo)/.068));
c=mix(c,uKu>.5?c*y2/max(y,1e-4):mix(c*y2/max(y,1e-4),c+(y2-y),.5),ma);
float r=length(f-uHp)/uPpd,to=1.-k.a*.8;c+=uGl*to*(1.15*exp(-r*r/.3)+.42*exp(-r/1.4)+.15*exp(-r/6.))*(1.-us*.5)*(1.-.85*ma*uKu);
if(tr<1.12){float zz=sqrt(max(0.,1.-tr*tr));vec3 n=vec3(tq,zz);vec2 m=vec2(tq.x*uTa.y-tq.y*uTa.x,tq.x*uTa.x+tq.y*uTa.y);vec3 q=vec3(m,zz);float u=0.;for(int i=0;i<10;i++){float lo=radians(UMI[i].x),la=radians(UMI[i].y),x=acos(clamp(dot(q,vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la))),-1.,1.));u=max(u,UMI[i].w*(1.-smoothstep(radians(UMI[i].z)*.55,radians(UMI[i].z)*1.3,x)));}
float aa=1.5/uTr,hi=smoothstep(-.05,.16,dot(n,uTd)),en=1.-smoothstep(1.-aa,1.+aa*.4,tr);c=mix(c,c*uTi.z,en*uYo)+en*to*(vec3(1.,.97,.9)*hi*(1.-.42*u)*uTi.x+vec3(.55,.7,1.)*uTi.y*(1.-.4*u));}
c+=vec3(.8,.88,1.)*uTk*to*(.10*exp(-max(tr-1.,0.)*1.1)+.035*exp(-max(tr-1.,0.)*.2))*uYo;
c=mix(c,1.-exp(-(c-.75)*4.)*.25,step(.75,c));c=max(c,0.);
c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float g=hako(f)+hako(f+5.3)-1.;o=vec4(c+g/255.,1);}`], hoshi: [`precision highp float;in vec4 vC;out vec4 o;
void main(){float r=length(gl_PointCoord-.5)*2.,a=exp(-r*r*13.)*1.3+exp(-r*4.2)*.22;o=vec4(vC.rgb*vC.a*a*(1.-r*r),0.)*step(r,1.);}`, `precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec2 aM;uniform mat3 uX;uniform sampler2D uKumo;uniform vec2 uR,uY;uniform float uYaw,uPpd,uGen,uK,uDp;out vec4 vC;
const float PI=3.14159265;
void main(){vec3 d=aP;float al=degrees(asin(clamp(d.y,-1.,1.)));float uk=al<-1.?0.:.017/tan(radians(al+10.3/(al+5.11)));al+=uk;float v=al>0.?(pow(al+6.,.7)-3.5052)/18.802:al*.02175,az=degrees(atan(d.x,d.z)),x=mod(az-degrees(uYaw)+180.,360.)-180.;
vec2 p=vec2(uR.x*.5+x*uPpd,mix(uY.x,uY.y,v)),n=p/uR;float k=max(0.,uGen-aM.x),a=1.-textureLod(uKumo,n,0.).a;a*=smoothstep(-.6,5.,al);
float m=1./sin(radians(max(al,.5)+3.)),ch=1.+.16*min(m,6.)*sin(uK*(7.+aM.x*3.1)+az*17.)*sin(uK*(4.3+aM.y)+al*31.);
gl_Position=vec4(n*2.-1.,0,1);gl_PointSize=(4.2+min(k,5.)*1.75)*uDp;vec3 c=aM.y<.4?mix(vec3(.72,.84,1.),vec3(1.),aM.y/.4+.3):mix(vec3(1.),vec3(1.,.74,.5),(aM.y-.4)/1.4);vC=vec4(c*ch,min(1.3,k*.3+.16)*step(.001,k)*a);}`], kaze: ['precision highp float;' + `uniform sampler2D uV;uniform vec4 uTe;uniform vec3 uMaru;uniform vec2 uTv,uZu;uniform float uAs,uDt,uGe,uHa;out vec4 o;
void main(){vec2 k=vec2(uAs,1.),u=gl_FragCoord.xy/vec2(textureSize(uV,0));vec2 v=texture(uV,u).xy,b=u-v*uDt/k+uZu;v=texture(uV,b).xy*uGe*step(0.,b.x)*step(b.x,1.);
vec2 p=(u-uTe.xy)*k,q=(uTe.zw-uTe.xy)*k;float s=clamp(dot(p,q)/max(dot(q,q),1e-7),0.,1.),d=length(p-q*s);v=mix(v,uTv,exp(-d*d/(uHa*uHa))*.3);
vec2 m=(u-uMaru.xy)*k;float r=length(m)+1e-4;v+=m/r*uMaru.z*exp(-pow((r-.09)/.06,2.));o=vec4(v,0,1);}`], waru: ['precision highp float;' + `uniform sampler2D uV;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy),n=textureSize(uV,0)-1;
#define V(a,b) texelFetch(uV,clamp(i+ivec2(a,b),ivec2(0),n),0).xy
o=vec4(0,.5*(V(1,0).x-V(-1,0).x+V(0,1).y-V(0,-1).y),0,1);}`], naosu: ['precision highp float;' + `uniform sampler2D uP;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy),n=textureSize(uP,0)-1;
#define V(a,b) texelFetch(uP,clamp(i+ivec2(a,b),ivec2(0),n),0).x
float d=texelFetch(uP,i,0).y;o=vec4((V(1,0)+V(-1,0)+V(0,1)+V(0,-1)-d)*.25,d,0,1);}`], hiku: ['precision highp float;' + `uniform sampler2D uV,uP;out vec4 o;
void main(){ivec2 i=ivec2(gl_FragCoord.xy),n=textureSize(uP,0)-1;
#define V(a,b) texelFetch(uP,clamp(i+ivec2(a,b),ivec2(0),n),0).x
o=vec4(texelFetch(uV,i,0).xy-.5*vec2(V(1,0)-V(-1,0),V(0,1)-V(0,-1)),0,1);}`], kasumi: ['precision highp float;' + `uniform sampler2D uD,uV;uniform vec4 uTe;uniform vec2 uZu;uniform float uAs,uDt,uKoi,uHa;out vec4 o;
void main(){vec2 k=vec2(uAs,1.),u=gl_FragCoord.xy/vec2(textureSize(uD,0)),v=texture(uV,u).xy,b=u-v*uDt/k+uZu;vec4 s=texture(uD,b)*step(0.,b.x)*step(b.x,1.);
s.r*=exp(-uDt/7.);s.ba=(s.ba-v*uDt)*exp(-uDt/4.2);vec2 p=(u-uTe.xy)*k,q=(uTe.zw-uTe.xy)*k;float m=clamp(dot(p,q)/max(dot(q,q),1e-7),0.,1.),d=length(p-q*m);
s.r=max(s.r,uKoi*exp(-d*d/(uHa*uHa)));o=s;}`] });
    F = G && dougu(maeCv, true, { mae: [KYOU + `uniform sampler3D uN;uniform vec3 uNaka,uTeri,uKage,uL;uniform vec2 uR,uY,uNag;uniform float uYaw,uPpd,uKo,uCam,uJi,uNaru,uHaya,uMabu,uUsu,uMoya,uJou;out vec4 o;
float koi(vec3 p,float l){vec3 q=p.xzy;q.z*=1.-uHaya*.22;float a=textureLod(uN,q/vec3(3.3,3.3,2.6)+vec3(.1,.7,.37),l).r,b=textureLod(uN,q/vec3(1.21,1.21,1.05)+a*.24,l+.5).g,c=textureLod(uN,q/vec3(.39,.39,.33)+b*.13,l+1.2).b;
float n=(a-.5)*1.5+(b-.6)*1.15+(c-.6)*.55+.5,t=mix(-.5,.4,yaw((p.y+.75)/1.05))+.52*yaw((p.y-.45)/1.35);return clamp((n-t)*4.6,0.,1.);}
void main(){vec2 f=gl_FragCoord.xy*uKo;float v=(f.y-uY.x)/(uY.y-uY.x),al=takasa(v),az=uYaw+radians((f.x-uR.x*.5)/uPpd);vec3 d=muki(al,az),p0=vec3(uNag.x,uCam,uNag.y);
float T=1.,h=.02,t=.012+h*hako(gl_FragCoord.xy)*.3,mu=max(0.,dot(d,uL));vec3 S=vec3(0);
for(int i=0;i<30;i++){vec3 p=p0+d*t;if(p.y<1.95||d.y<0.){float k=koi(p,t*.5)*(1.-smoothstep(1.9,3.6,t));if(k>.004){float s=koi(p+uL*.11,1.+t*.5)*.6+koi(p+vec3(0,.16,0),1.+t*.5)*.4,li=.16+.84*exp(-s*1.7);vec3 c=mix(uKage,uTeri,li)*(1.+pow(mu,9.)*li*uMabu);float x=exp(-k*h*10.5);S+=T*(1.-x)*c;T*=x;}}
if(T<.012)break;t+=h;h*=1.118;}
float A=1.-T;vec3 c=A>0.?S/A:uNaka;A=smoothstep(.0,.98,A);
vec3 naka=mix(uNaka,uTeri,uMabu*(.2+.9*yaw(v*.7+.25)));naka*=1.+(textureLod(uN,vec3(f/uR.y*vec2(.34,.5)+vec2(uJi*.013,uCam*.3+uJi*.02),uJi*.012),0.).r-.5)*uMoya;c=mix(c,naka,uNaru);float yy=dot(c,vec3(.2126,.7152,.0722));c*=min(1.,uJou/max(yy,1e-4));A=mix(A,1.,yaw(uNaru*1.6));
c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(hako(gl_FragCoord.xy+7.)-.5)/160.;o=vec4(c*A,A)*uUsu;}`] }); E.nashi = !G; };
  const junbi = () => { const { gl, men, nuru } = G; if (!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) || !G.tadashii()) return false; gl.getExtension('OES_texture_float_linear');
    E.vao = gl.createVertexArray(); gl.bindVertexArray(E.vao); E.T = men(256, 64); nuru('tooru', E.T, {}); E.M = men(32, 32); nuru('kasane', E.M, { uT: E.T }); E.S = men(160, 96); E.N = G.tsubu(64); E.maeH = 99;
    E.hv = gl.createVertexArray(); gl.bindVertexArray(E.hv); E.hb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, E.hb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.bindVertexArray(E.vao); return true;
  };
  const kuro = { tex: null }, takaku = c => mix(-.62, 2.35, (c + 1) / 2), nagare = () => [J.k * .011 + 3, J.k * .006 + 8];
  // 風の場を進める。空にはりついたまま、向きを変えればいっしょに動く
  const fuku = dt => { const { gl, men, nuru } = G, as = M.w / M.H, h = 128, w = round(h * as), kh = min(400, round(M.H / 2.4)), kw = round(kh * as);
    if (!E.V || E.V[0].w !== w || E.Kz[0].h !== kh) { for (const t of [...(E.V || []), ...(E.Kz || []), ...(E.Pr || [])]) t.kesu(); E.V = [men(w, h), men(w, h)]; E.Pr = [men(w, h), men(w, h)]; E.Kz = [men(kw, kh), men(kw, kh)]; J.zu = J.yaw; }
    const zu = [(J.yaw - J.zu) * M.ppd / M.w, 0], L = J.te.length ? J.te : [null], m = J.maru; J.zu = J.yaw; J.te = []; J.maru = null; if (abs(zu[0]) > .5) zu[0] = 1;
    const te = t => t ? [t[0] / M.w, 1 - t[1] / M.H, t[2] / M.w, 1 - t[3] / M.H] : [-9, -9, -9, -9];
    L.forEach((t, i) => { nuru('kaze', E.V[1], { uV: E.V[0], uTe: te(t), uTv: t ? [t[4], t[5]] : [0, 0], uMaru: m && !i ? [m[0] / M.w, 1 - m[1] / M.H, m[2]] : [0, 0, 0], uZu: i ? [0, 0] : zu, uAs: as, uDt: i ? 0 : dt, uGe: i ? 1 : exp(-dt / 1.9), uHa: .07 }); E.V.reverse(); }); E.V.reverse();
    nuru('waru', E.Pr[0], { uV: E.V[1] }); for (let i = 0; i < 10; i++) nuru('naosu', E.Pr[1 - i % 2], { uP: E.Pr[i % 2] }); nuru('hiku', E.V[0], { uV: E.V[1], uP: E.Pr[0] });
    L.forEach((t, i) => { nuru('kasumi', E.Kz[1], { uD: E.Kz[0], uV: E.V[0], uTe: te(t), uZu: i ? [0, 0] : zu, uAs: as, uDt: i ? 0 : dt, uKoi: t ? t[6] : 0, uHa: t ? t[7] : .02 }); E.Kz.reverse(); });
  };
  const kaku = () => { const { gl, men, nuru, tsukau } = G, b = M.bai, h = J.hikari = S.hikari(J.ms), W = cv.width, H = cv.height, ko = M.ko, cam = takaku(J.c);
    if (abs(h.h - E.maeH) > .004) { nuru('sora', E.S, { uT: E.T, uM: E.M, uH: h.h * PI / 180 }); E.maeH = h.h; gl.bindBuffer(gl.ARRAY_BUFFER, E.hb); const L = S.hoshi(J.ms); E.hn = L.length; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.flat()), gl.DYNAMIC_DRAW); }
    // 字の色が替わるところも、空はなめらかに
    J.aw = J.aw && J.dt ? J.aw.map((x, i) => mix(h.aw[i], x, exp(-J.dt / .16))) : h.aw;
    const kw = ceil(W / ko), kh = ceil(H / ko); if (!E.K || E.K.w !== kw || E.K.h !== kh) { if (E.K) E.K.kesu(); E.K = men(kw, kh); }
    const Y = [H - (M.yh + J.ue) * b, H - (M.yt + J.ue) * b], ppd = M.ppd * b, ki = { uR: [W, H], uY: Y, uYaw: J.yaw * PI / 180, uPpd: ppd, uKas: E.Kz ? E.Kz[0] : E.kara || (E.kara = men(1, 1)), uJi: J.k }, y = scrollY;
    gl.bindFramebuffer(gl.FRAMEBUFFER, E.K.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (cam > .35) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, kw, max(0, ceil(Y[0] / ko) + 2)); nuru('kumo', E.K, { ...ki, uN: E.N, uL: h.L, uHikari: h.hikari, uKan: h.kan, uMachi: h.machi, uNag: nagare(), uCam: cam, uKo: ko }); gl.disable(gl.SCISSOR_TEST); }
    const p = basho(h.hi.az, h.hi.alt), t = basho(h.ts.az, h.ts.alt), O = new Float32Array(16); M.obi.forEach(([a, z, u, s], i) => O.set([H - (z - y) * b, H - (a - y) * b, s * b, u * b], i * 4));
    nuru('awase', null, { ...ki, uN: E.N, uSora: E.S, uKumo: E.K, uAw: J.aw, uGl: h.gl, uHp: [p[0] * b, H - p[1] * b], uHz: h.hi.az * PI / 180, uYo: h.yoru, uTp: [t[0] * b, H - t[1] * b], uTr: M.tr * b, uTd: h.td, uTa: h.ta, uTi: h.ti, uTk: h.tk, uKu: h.kurai ? 1 : 0, uB: b, uObi: O, uLo: M.lo, uUsu: h.usu });
    if (h.gen > -4.5) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(E.hv); tsukau('hoshi', { ...ki, uKumo: E.K, uGen: h.gen, uK: ugoku() ? J.k : 0, uDp: b }); gl.drawArrays(gl.POINTS, 0, E.hn); gl.bindVertexArray(E.vao); gl.disable(gl.BLEND); }
  };
  // 目の前の雲。雲の中にいるあいだだけ描く
  const kakuMae = () => { const hu = !E.mae || J.c > .93; maeCv.hidden = hu; if (hu) return; const h = J.hikari || S.hikari(J.ms), k = M.mk || (M.sp ? 2.6 : 4), w = ceil(M.w / k), H = ceil(hero.clientHeight / k); if (J.c < .93 && maeCv.width !== w || maeCv.height !== H) { maeCv.width = w; maeCv.height = H; }
    F.gl.clearColor(0, 0, 0, 0); F.gl.bindFramebuffer(F.gl.FRAMEBUFFER, null); F.gl.clear(F.gl.COLOR_BUFFER_BIT); const T = hero.clientHeight;
    const q = yaw01(-.05, .7, J.c); F.nuru('mae', null, { uN: E.mae, uNaka: h.naka, uTeri: h.teri.map((x, i) => mix(x, h.hikari[i] * .9 + h.kan[i], q)), uKage: h.naka.map((x, i) => mix(x * (h.kurai ? [.62, .62, .8][i] : [.74, .79, .86][i]), h.kan[i] * .9, q)), uUsu: 1 - yaw01(.55, .93, J.c), uMabu: h.kurai ? .16 : .3, uL: h.L, uR: [M.w, T], uY: [T - M.yh, T - M.yt], uNag: nagare().map((x, i) => x + J.yure * [.6, .3][i]), uYaw: J.yaw * PI / 180, uPpd: M.ppd, uKo: k, uCam: takaku(J.c), uJi: J.k, uMoya: (h.kurai ? .42 : .2) * yaw01(-.25, .5, J.ct), uJou: h.kurai ? .172 : 9, uNaru: 1 - yaw01(-.99, -.62, J.c), uHaya: min(1, abs(J.cv) * .4) }); };

  // ── 触る：なぞると見渡せて、風が立つ。押していると雲へ沈み、離すと抜ける ──
  const yubi = {}; let osuT = 0;
  const kazeru = (x, y, t, tsuyoi) => { const o = yubi.x === undefined ? null : yubi, dt = o ? max(8, t - yubi.t) / 1000 : 0; if (o && dt < .25) { const vx = (x - o.x) / M.H / dt, vy = -(y - o.y) / M.H / dt, v = hypot(vx, vy), k = min(1, 2.4 / (v || 1)); if (J.te.length > 7) J.te.splice(3, 1); J.te.push([o.x, o.y, x, y, vx * k * .17, vy * k * .17, yaw01(-.12, .7, v) * yaw01(.01, .1, v) * tsuyoi, .013 + .017 * min(1, v / 1.6)]); J.kz = 14; } Object.assign(yubi, { x, y, t }); okosu(); };
  const sora_ = e => !e.target.closest('a,button,input,[role=slider],.t-soba,.t-nani p,.t-ko path');
  const shizumu = on => { if (J.osu === on) return; J.osu = on; J.ct = 0; hero.toggleAttribute('data-shizumu', on); okosu(); };
  let te1 = null; addEventListener('pointermove', e => { if (mieru && ugoku() && !D.hidden) kazeru(e.clientX, e.clientY, e.timeStamp, te1 ? 1 : .75); }, { passive: true });
  hero.addEventListener('pointerdown', e => { yubi.x = undefined; if (e.button || !sora_(e)) return; te1 = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, v: 0, hiku: false }; if (ugoku() && E.mae) osuT = setTimeout(() => te1 && !te1.hiku && shizumu(true), 340); });
  hero.addEventListener('pointermove', e => { const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [e], p = L[L.length - 1] || e; if (!te1 || te1.id !== e.pointerId) return;
    const dx = e.clientX - te1.x, dt = max(4, e.timeStamp - (te1.t || te1.t0)) / 1000; if (!te1.hiku && hypot(e.clientX - te1.x0, e.clientY - te1.y0) > 7) { te1.hiku = true; clearTimeout(osuT); shizumu(false); try { hero.setPointerCapture(e.pointerId); } catch (_) {} hero.toggleAttribute('data-miru', true); }
    if (te1.hiku) { J.saki -= dx / M.ppd; te1.v = mix(te1.v, dx / dt / M.ppd, .35); hou(); okosu(); } te1.x = e.clientX; te1.t = e.timeStamp; });
  const hanasu = e => { if (!te1 || te1.id !== e.pointerId) return; clearTimeout(osuT); const oshi = J.osu; if (te1.hiku) { if (e.timeStamp - (te1.t || 0) < 90 && ugoku()) J.saki -= hasamu(te1.v * .42, -70, 70); } else if (!oshi && e.type === 'pointerup' && ugoku()) { J.maru = [e.clientX, e.clientY, .75]; J.kz = 12; } shizumu(false); hero.removeAttribute('data-miru'); te1 = null; if (e.pointerType !== 'mouse') yubi.x = undefined; okosu(); };
  for (const k of ['pointerup', 'pointercancel']) hero.addEventListener(k, hanasu); D.addEventListener('pointerleave', () => { yubi.x = undefined; });
  hero.addEventListener('contextmenu', e => { if (e.pointerType === 'touch' && sora_(e)) e.preventDefault(); });
  hero.addEventListener('wheel', e => { if (abs(e.deltaX) > abs(e.deltaY) * 1.4) { e.preventDefault(); J.saki += e.deltaX / M.ppd * .8; hou(); okosu(); } }, { passive: false });
  // 傾けると、少し見渡せる（許しを求めずに使える機械だけ）
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia('(pointer:coarse)').matches) { let g0 = null; addEventListener('deviceorientation', e => { if (e.gamma === null || !ugoku()) return; if (g0 === null) g0 = e.gamma; g0 += (e.gamma - g0) * .004; J.katamuki = hasamu((e.gamma - g0) * .75, -26, 26); if (abs(J.katamuki - (J.kata || 0)) > .15) okosu(); }); }

  // ── 時刻と、きょうの太陽の道 ──
  const toki = $('.t-toki'), hito = $('.t-hitokoto'), HOU = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
  toki.innerHTML = '<span></span>　京都<b></b>'; const [ji, hoku] = toki.children; let houT = 0;
  const hou = () => { hoku.textContent = '　' + HOU[round(mod(J.yaw, 360) / 45) % 8]; hoku.className = 'on'; clearTimeout(houT); houT = setTimeout(() => { hoku.className = ''; }, 2600); };
  const ko = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); ko.setAttribute('class', 't-ko'); ko.setAttribute('aria-hidden', 'true'); ko.innerHTML = '<g><path class="ko-ate"/><path class="ko-sen"/><path class="ko-ten"/></g>'; hero.insertBefore(ko, $('.t-dai'));
  const tsu = tsukuru('div', 't-hi', hero, $('.t-shita')); tsu.innerHTML = '<i></i><span></span>'; for (const [k, v] of Object.entries({ role: 'slider', tabindex: 0, 'aria-label': '空の時刻', 'aria-valuemin': 0, 'aria-valuemax': 1439 })) tsu.setAttribute(k, v);
  const P = { asa: 0, michi: [] }, fun = ms => (ms - S.asa(ms)) / 6e4;
  // つまみの居場所。日が沈んだら、地平の端で待つ
  const iru = (ms, yaw) => { const h = S.hi(ms), [x, y] = basho(h.az, h.alt, yaw), q = yaw01(-1.8, .1, h.alt), [de, iri] = P.deiri, go = ms > (de + iri) / 2, t = go ? (ms - iri) / 6e4 : (de - ms) / 6e4, u = .5 - M.hiroi, k = mix(u, M.sp ? .075 : .04, 1 - exp(-max(0, t) / 170)); return [mix((go ? 1 - k : k) * M.w, x, q), mix(M.yh - 1, y, q)]; };
  const michi = () => { const a = S.asa(J.ms), key = a + '/' + M.w + '/' + M.yh; if (P.key === key) return; P.key = key; P.asa = a; P.deiri = S.deiri(a + 432e5); const [de, iri] = P.deiri, L = []; for (let t = de; t < iri; t += 6e5) L.push(t); L.push(iri);
    const X = L.map(t => { const h = S.hi(t); return basho(h.az, max(0, h.alt), 180).map(x => x.toFixed(1)); }), d = 'M' + X.join('L'); ko.querySelector('.ko-sen').setAttribute('d', d); ko.querySelector('.ko-ate').setAttribute('d', d); let s = ''; for (let k = 0; k < 24; k++) { const t = a + k * 36e5; if (t > de && t < iri) { const h = S.hi(t), [x, y] = basho(h.az, h.alt, 180); s += `M${x.toFixed(1)} ${y.toFixed(1)}h0`; } } ko.querySelector('.ko-ten').setAttribute('d', s);
    P.michi = []; for (let i = 0; i <= 287; i++) { const t = a + i * 3e5; P.michi.push([...iru(t, shoumen(t, 0)), t]); } };
  // 指にいちばん近い時刻
  const chikai = (x, y) => { let b = 1e9, r = J.ms; const L = P.michi; for (let i = 0; i < L.length - 1; i++) { const [a, c, t] = L[i], [d, e, u] = L[i + 1], p = d - a, q = e - c, k = hasamu(((x - a) * p + (y - c) * q) / (p * p + q * q || 1), 0, 1), g = hypot(a + p * k - x, c + q * k - y) + abs(mix(t, u, k) - (J.tsu || J.ms)) / 36e5 * 3; if (g < b) { b = g; r = mix(t, u, k); } } return r; };
  const tsukamu = ms => { J.tsu = hasamu(ms, P.asa, P.asa + 1439 * 6e4); J.modoru = null; hero.toggleAttribute('data-tsukamu', true); J.saki *= .0; okosu(); };
  const modosu = () => { if (J.tsu === null) return; const a = J.ms, n = S.ima(); J.modoru = { a, t: performance.now(), d: 900 + min(1500, abs(n - a) / 36e5 * 190) }; J.tsu = null; hero.removeAttribute('data-tsukamu'); okosu(); };
  let mot = null, keyT = 0; const hazure = [0, 0];
  const motsu = e => { if (e.button) return; e.preventDefault(); e.stopPropagation(); clearTimeout(osuT); const [x, y] = iru(J.ms, J.yaw), k = e.currentTarget === tsu; mot = e.pointerId; hazure[0] = k ? x - e.clientX : 0; hazure[1] = k ? y - e.clientY - scrollY : -scrollY; tsu.setPointerCapture(e.pointerId); tsukamu(k ? J.ms : chikai(e.clientX, e.clientY + scrollY)); };
  tsu.addEventListener('pointerdown', motsu); ko.querySelector('.ko-ate').addEventListener('pointerdown', motsu);
  tsu.addEventListener('pointermove', e => { if (mot !== e.pointerId) return; e.stopPropagation(); tsukamu(chikai(e.clientX + hazure[0], e.clientY + scrollY + (tsu === e.currentTarget && hazure[1] !== -scrollY ? hazure[1] + scrollY : 0))); });
  for (const k of ['pointerup', 'pointercancel']) tsu.addEventListener(k, e => { if (mot !== e.pointerId) return; e.stopPropagation(); mot = null; modosu(); });
  tsu.addEventListener('keydown', e => { const d = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 60, PageDown: -60 }[e.key], t = J.tsu === null ? J.ms : J.tsu; if (e.key === 'Escape') return modosu(); if (e.key === 'Home') tsukamu(P.asa); else if (e.key === 'End') tsukamu(P.asa + 864e5); else if (d) tsukamu(t + d * 6e4); else return; e.preventDefault(); clearTimeout(keyT); keyT = setTimeout(modosu, 7000); });
  tsu.addEventListener('blur', () => { clearTimeout(keyT); if (mot === null) modosu(); });
  let maeji = ''; const shimesu = () => { michi(); const ug = J.tsu !== null || J.modoru, t = S.fuda(J.ms, !ug); if (t !== maeji) { maeji = t; ji.textContent = t; const b = S.bubun(J.ms), m = `${b.h}時${b.n}分`; tsu.setAttribute('aria-valuenow', b.h * 60 + b.n); tsu.setAttribute('aria-valuetext', m); tsu.lastChild.textContent = m; }
    const k = ug ? '' : S.hitokoto(J.ms); if (hito.textContent !== k) hito.textContent = k; R.toggleAttribute('data-yoru', J.hikari ? J.hikari.kurai : S.hi(J.ms).h < S.KIRE);
    const [x, y] = iru(J.ms, J.yaw); tsu.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; tsu.toggleAttribute('data-soto', x < 12 || x > M.w - 12); ko.firstChild.setAttribute('transform', `translate(${(-(J.yaw - 180) * M.ppd).toFixed(1)} 0)`); };

  // ── 回す：見えているあいだだけ。静かなときは、ゆっくり ──
  let raf = 0, mae = 0, mieru = true, okita = 0, osoi = 0, hayai = 0, maeN = 0;
  const okosu = () => { okita = performance.now(); if (!raf && mieru && !D.hidden) { mae = 0; raf = requestAnimationFrame(koma); } };
  const susumu = dt => { let n = max(1, ceil(dt * 240)); const h = dt / n; while (n--) { J.ct += h; if (J.ct < 0) continue; const w = J.osu ? mix(.6, 1.5, yaw01(0, .8, J.ct)) : mix(1.7, 3.5, yaw01(0, .7, J.ct)), z = J.osu ? 1 : .8, m = J.osu ? -1 : 1; J.cv += (w * w * (m - J.c) - 2 * z * w * J.cv) * h; J.c += J.cv * h; } };
  const jikan = now => { // 時刻
    const n = S.ima(); if (J.tsu !== null) J.ms = J.dt ? mix(J.tsu, J.ms, exp(-J.dt / .07)) : J.tsu; else if (J.modoru) { const { a, t, d } = J.modoru, u = hasamu((now - t) / d, 0, 1), e = u < .5 ? 4 * u * u * u : 1 - pow(2 - 2 * u, 3) / 2; J.ms = mix(a, n, ugoku() ? e : 1); if (u >= 1 || !ugoku()) { J.modoru = null; J.ms = n; } } else J.ms = n; };
  const muku = () => { J.tw = J.dt ? mix(J.tsu !== null || J.modoru ? 0 : 1, J.tw, exp(-J.dt / .5)) : J.tsu !== null || J.modoru ? 0 : 1; const m = shoumen(J.ms) + (J.katamuki || 0), a = J.dt ? exp(-J.dt / .15) : 0; J.kata = J.katamuki || 0; if (J.tsu !== null) J.saki *= a; J.soto = mix(J.saki, J.soto, a); J.men = J.men === undefined || !J.dt ? m : mix(m, J.men, exp(-J.dt / .22)); J.yaw = J.men + J.soto; };
  const koma = now => { raf = 0; const ug = ugoku(); if (ug && J.machi) return; const hajime = ug && J.hajime && J.ct < 1.7 && !J.osu, dt = min(mae ? (now - mae) / 1000 : 1 / 60, !hajime ? 1.2 : (J.n = (J.n || 0) + 1) < 4 ? .05 : now - T0 < 2000 ? (M.osoi ? .2 : .1) : 1.2); if (hajime && mae && now - mae > 350 && now - T0 < 8000 && !M.osoi && (J.omoi = (J.omoi || 0) + 1) > 1) { karuku(); return; } const isogu = J.c < .985 || J.osu || J.kz > 0 || J.tsu !== null || J.modoru || abs(J.saki - J.soto) > .02 || now - okita < 900;
    if (ug && !isogu && M.osoi && J.hajime) { if (!J.shiage) { J.shiage = true; M.ara = 1; M.ko = 2; hakaru(); J.dt = 0; jikan(now); muku(); miageru(); if (E.dekita) kaku(); shimesu(); hero.toggleAttribute('data-hareta', true); maeCv.hidden = true; } return; }
    if (ug && !isogu && mae && now - mae < (E.dekita ? 30 : 400)) { raf = requestAnimationFrame(koma); return; }
    if (J.shiage) { J.shiage = false; M.ara = .5; M.ko = 3; hakaru(); }
    mae = now; J.dt = ug ? dt : 0; if (ug) { J.k += dt; if (J.hajime) susumu(dt); J.yure = (J.yure || 0) + dt * .1; } jikan(now); muku(); miageru();
    if (E.dekita) { if (ug && J.kz > 0) { fuku(min(dt, 1 / 20)); J.kz -= dt; if (J.kz <= 0 && E.Kz) for (const t of [...E.V, ...E.Kz]) { G.gl.bindFramebuffer(G.gl.FRAMEBUFFER, t.fb); G.gl.clearColor(0, 0, 0, 0); G.gl.clear(G.gl.COLOR_BUFFER_BIT); } } kaku(); if (!waku.hasAttribute('data-e')) waku.toggleAttribute('data-e', true); E.egaita = true; } else if (E.nashi) kawari();
    if (ug && E.mae && J.hajime) kakuMae(); shimesu(); hero.toggleAttribute('data-hareta', te.classList.contains('gl') && J.c > .6 || !ug);
    // 重い機械では、粗く描いて間に合わせる
    if (ug && isogu && !M.osoi && dt > .034 && ++osoi > 24 && M.ara > .5 && J.c > .9) { M.ara -= .25; osoi = 0; hakaru(); } else if (dt < .022) osoi = max(0, osoi - 2);
    if (ug) raf = requestAnimationFrame(koma); };
  const owari = $('.t-owari'), miageru = () => { const r = owari ? owari.getBoundingClientRect() : { top: 9e9 }, p = yaw01(M.h * .9, M.h * .06, r.top); J.ue = mix(yaw01(M.h * .2, M.h * .95, scrollY) * max(0, M.h * .79 - M.yh), max(0, M.h * .87 - M.yh), p); };
  // 描けない機械では、CSSの空に、同じ計算の1枚を重ねる
  let kaeE; const kawari = () => { const k = [round(J.ms / 6e4), round(J.yaw * 3), M.w, M.H, round(J.ue / 4)] + ''; if (k === kawari.k) return; kawari.k = k; if (!kaeE) { kaeE = D.createElement('canvas'); kaeE.className = 'kae'; waku.append(kaeE); } const h = S.hi(J.ms), o = J.hikari = S.irodoru(J.ms, abs(mod(h.az - J.yaw + 180, 360) - 180)); R.style.setProperty('--chi', (M.yh + J.ue).toFixed(0) + 'px'); S.egaku(kaeE, o, M.w, M.H, M.yh + J.ue, basho, J.yaw, { jou: o.kurai ? .16 : 9, usui: !o.kurai, hira: M.suki }); };
  const tomaru = () => { cancelAnimationFrame(raf); raf = 0; };

  // ── 暦 ──
  const koyomi = [], HI = 864e5, B = ms => S.bubun(ms), n2 = x => x.toFixed(1), kaku4 = (x, y, w, h) => `M${n2(x)} ${n2(y)}h${n2(w)}v${n2(h)}h${n2(-w)}z`;
  const nemuru = ms => { const b = B(ms); return S.akiru(ms) || (b.m === 12 && b.d === 31) || (b.m === 1 && b.d < 4); };
  const kami = (f, w, h, ana, sumi, hoka, i) => { f.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><mask id="k-m${i}" maskUnits="userSpaceOnUse" x="-1" y="-1" width="${w + 2}" height="${h + 2}"><path fill="#fff" d="M-1 -1H${w + 1}V${h + 1}H-1z"/><path d="${ana.map(a => kaku4(...a)).join('')}"/></mask><path class="k-kami" mask="url(#k-m${i})" d="M-1 -1H${w + 1}V${h + 1}H-1z"/><path class="k-kage" d="${i !== 1 ? ana.map(([x, y, w]) => `M${n2(x)} ${n2(y + .75)}h${n2(w)}`).join('') : ''}"/><path class="k-sumi" d="${sumi.map(a => kaku4(...a)).join('')}"/>${hoka}</svg>`; };
  const moji = (x, y, s, k = '') => `<text x="${n2(x)}" y="${n2(y)}" class="${k}">${s}</text>`;
  const waza = [...D.querySelectorAll('.t-waza')].map((a, i) => { const f = D.createElement('figure'), u = a.querySelector('.t-uebun'); f.className = 'koyomi'; const e = D.createElement('div'), c = D.createElement('figcaption'); c.innerHTML = [['待つだけの日', '発表の日'], ['直す時間', '期末'], ['空けてある月', '上場審査']][i].map((s, k) => `<span class="k${k}">${s}</span>`).join('') + '<small>架空の予定です</small>'; const k = D.createElement('i'); k.className = 'mado'; k.setAttribute('aria-hidden', 'true'); f.append(k, e, c); u.after(f); a.setAttribute('data-kami', ''); return [f, e]; });
  const tsukuruKoyomi = () => { const ima = S.asa(S.ima()), t0 = B(ima), sp = M.sp; waza.forEach(([f, e], i) => { const w = floor(f.clientWidth), ana = [], sumi = []; let h, s = '';
    if (i === 0) { // 今週の月曜から、1か月先の発表の日まで
      const hajime = ima - mod(t0.w - 1, 7) * HI; let hap = S.toki(t0.m === 12 ? t0.y + 1 : t0.y, t0.m % 12 + 1, min(t0.d, 28)); while (nemuru(hap)) hap += HI; const n = ceil((hap - hajime + HI) / HI / 7), g = sp ? 4 : 8, cw = (w - g * 6) / 7, ch = sp ? 50 : 82; h = n * (ch + g) - g; let shigoto = 0;
      for (let k = 0; k < n * 7; k++) { const t = hajime + k * HI, x = k % 7 * (cw + g), y = floor(k / 7) * (ch + g), b = B(t), aku = nemuru(t), sugi = t < ima || t > hap; if (!aku && !sugi) shigoto++; const matsu = !aku && !sugi && t !== hap && t !== ima && [4, 5, 11, 16].includes(shigoto);
        if (t === hap) { sumi.push([x, y, cw, ch]); s += moji(x + (sp ? 6 : 12), y + (sp ? 18 : 26), (b.d === 1 ? b.m + '/' : '') + b.d, 'k-shiro'); continue; } if ((aku || matsu) && !sugi) { ana.push([x, y, cw, ch]); continue; }
        s += `<path class="k-sen${sugi ? ' k-usu' : ''}" d="M${n2(x)} ${n2(y + .5)}h${n2(cw)}"/>` + moji(x + (sp ? 1 : 2), y + (sp ? 18 : 26), (b.d === 1 || k === 0 ? b.m + '/' : '') + b.d, (sugi ? 'k-usu' : '') + (t === ima ? ' k-ima' : '')); }
    } else if (i === 1) { // 今月から12か月
      const ko = sp ? 3 : 6, g = sp ? 16 : 26, mw = (w - g * (ko - 1)) / ko, c = mw / 7, atama = sp ? 20 : 28, mh = atama + c * 6 + (sp ? 14 : 26), z = max(1, c * .1); h = mh * ceil(12 / ko) - (sp ? 14 : 26);
      const kimatsu = S.toki(t0.m > 3 ? t0.y + 1 : t0.y, 4, 1) - HI, a0 = kimatsu - 77 * HI, a1 = kimatsu - 42 * HI; let us = '';
      for (let m = 0; m < 12; m++) { const y = t0.y + floor((t0.m - 1 + m) / 12), mo = (t0.m - 1 + m) % 12 + 1, x0 = m % ko * (mw + g), y0 = floor(m / ko) * mh, n = (S.toki(mo === 12 ? y + 1 : y, mo % 12 + 1, 1) - S.toki(y, mo, 1)) / HI, o = mod(B(S.toki(y, mo, 1)).w - 1, 7); s += moji(x0, y0 + (sp ? 12 : 16), mo, 'k-tsuki'); let gyo = {};
        for (let d = 0; d < n; d++) { const t = S.toki(y, mo, d + 1), q = o + d, x = x0 + q % 7 * c, yy = y0 + atama + floor(q / 7) * c; if (t >= a0 && t < a1) { const r = gyo[floor(q / 7)] = gyo[floor(q / 7)] || [x, yy, 0, c + .4]; r[2] += c; } else if (t === kimatsu) sumi.push([x - z, yy - z, c + z, c + z]); else if (!nemuru(t)) us += kaku4(x + z, yy + z, c - z * 2.4, c - z * 2.4); } ana.push(...Object.values(gyo)); }
      s = `<path class="k-hi" d="${us}"/>` + s;
    } else { // 36か月
      const ko = sp ? 6 : 12, g = sp ? 5 : 8, cw = (w - g * (ko - 1)) / ko, ch = sp ? 46 : 74, nen = sp ? 26 : 30, dan = 12 / ko; h = 3 * (nen + dan * (ch + g)) - g; const aki = [[7], [2, 3, 7, 11], [1, 2, 4, 5, 6, 9, 11]], shinsa = 9;
      for (let k = 0; k < 36; k++) { const y3 = floor(k / 12), m = k % 12, x = m % ko * (cw + g), yy = y3 * (nen + dan * (ch + g)) + nen + floor(m / ko) * (ch + g), mo = (t0.m - 1 + k) % 12 + 1, y = t0.y + floor((t0.m - 1 + k) / 12); if (!m) s += moji(0, yy - (sp ? 9 : 11), `${y}年${mo}月から`, 'k-nen'); if (y3 === 2 && m === shinsa) { sumi.push([x, yy, cw, ch]); s += moji(x + (sp ? 6 : 10), yy + (sp ? 18 : 24), mo, 'k-shiro'); } else if (aki[y3].includes(m)) ana.push([x, yy, cw, ch]); else s += `<path class="k-sen" d="M${n2(x)} ${n2(yy + .5)}h${n2(cw)}"/>` + moji(x + 1, yy + (sp ? 18 : 24), mo); }
    }
    kami(e, w, round(h), ana, sumi, s, i); }); };
  // 予定表の時刻
  { const u = $('.y-hyou'); if (u) { const b = B(S.ima()); let k = b.h * 2 + (b.n < 30 ? 1 : 2); if (k < 20 || k > 33) k = 20; for (const [i, e] of [...u.querySelectorAll('b')].entries()) { const j = k - 1 + i; e.textContent = `${floor(j / 2)}:${j % 2 ? '30' : '00'}`; } } }

  // ── はじめる ──
  const yarinaosu = () => { hakaru(); if (M.kw !== M.w) { M.kw = M.w; tsukuruKoyomi(); hakaru(); } P.key = ''; okosu(); if (!ugoku()) { tomaru(); koma(performance.now()); tomaru(); } };
  const T0 = performance.now(), keika = () => performance.now() - T0; let deta = false;
  const nukeru = () => { deta = true; J.hajime = true; J.ct = -max(.04, .3 - keika() / 1000); kakuMae(); te.classList.add('gl'); okosu(); };
  const hodoku = (s = 1.35) => { deta = true; te.style.animation = `hareru ${s}s cubic-bezier(.5,0,.15,1) both`; J.c = 1; J.ct = 9; J.hajime = true; J.machi = !!M.osoi; okosu(); const sumu = () => { if (te.classList.contains('gl')) return; J.machi = false; te.classList.add('gl'); te.style.animation = ''; okosu(); }; te.addEventListener('animationend', sumu, { once: true }); setTimeout(sumu, s * 1000 + 500); };
  // 重い機械では、軽いほうの上がり方にする
  const karuku = () => { M.osoi = true; M.mk = 10; M.ara = .5; M.ko = 3; hakaru(); if (deta && J.machi !== undefined) return; te.classList.remove('gl'); J.c = 1; maeCv.hidden = true; miageru(); if (!E.egaita) kawari(); hodoku(.9); };
  // 小さく1枚描いて、機械の速さを知る
  const tamesu = () => { const { gl } = F; let ms = 99; maeCv.width = 90; maeCv.height = 56; for (let i = 0; i < 2 && ms > 24; i++) { const t = performance.now(); F.nuru('mae', null, { uN: E.mae, uNaka: [1, 1, 1], uTeri: [1, 1, 1], uKage: [1, 1, 1], uL: [0, 1, 0], uR: [90, 56], uY: [14, 52], uNag: [3, 8], uYaw: 0, uPpd: .8, uKo: 1, uCam: .4, uJi: 0, uNaru: 0, uHaya: 0, uMabu: 0, uUsu: 1, uMoya: 0, uJou: 9 }); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); ms = performance.now() - t; } if (ms > 24) karuku(); };
  const matsu = () => { // 用意ができたものから使う。うしろの空が1枚描けたら、抜けはじめる
    if (F && !E.mae && !E.maeNashi && F.dekita()) { if (F.tadashii()) { F.gl.bindVertexArray(F.gl.createVertexArray()); E.mae = F.tsubu(32); tamesu(); } else E.maeNashi = true; }
    if (G && !E.dekita && !E.nashi && !J.machi && G.dekita()) { if (junbi()) { E.dekita = true; yarinaosu(); } else E.nashi = true; }
    if (!deta) { if (E.mae && (E.nashi || E.egaita || keika() > 1100)) nukeru(); else if (!F || E.maeNashi || keika() > 1500) hodoku(); }
    if (!deta || (F && !E.mae && !E.maeNashi) || (G && !E.dekita && !E.nashi)) setTimeout(matsu, 16); };
  if (!ugoku()) { J.c = 1; J.hajime = deta = true; } else te.style.animation = 'none';
  hakaru(); tsukuruKoyomi(); M.kw = M.w; hakaru(); jikan(0); muku(); shimesu(); requestAnimationFrame(() => setTimeout(() => { okoshi(); if (G) cv.addEventListener('webglcontextlost', () => { E.dekita = false; E.nashi = true; waku.removeAttribute('data-e'); okosu(); }); yarinaosu(); matsu(); })); if (D.fonts) D.fonts.ready.then(yarinaosu);
  addEventListener('resize', yarinaosu); for (const x of [window, D]) x.addEventListener('ks:ugoki', () => { if (!ugoku()) { J.c = 1; J.cv = 0; J.ct = 9; J.osu = false; J.hajime = deta = true; J.machi = false; te.style.animation = ''; te.classList.add('gl'); maeCv.hidden = true; } yarinaosu(); });
  D.addEventListener('visibilitychange', () => D.hidden ? tomaru() : okosu());
  const mi = new Set(), io = new IntersectionObserver(L => { for (const e of L) e.isIntersecting ? mi.add(e.target) : mi.delete(e.target); mieru = mi.size > 0; mieru ? okosu() : tomaru(); }); for (const e of D.querySelectorAll('#top,.mado,.t-owari')) io.observe(e);
  let okuT = 0; addEventListener('scroll', () => { if (ugoku() && !M.osoi) return; clearTimeout(okuT); okuT = setTimeout(() => { if (!mieru) return; if (ugoku()) { J.shiage = false; mae = 0; okita = -1e9; if (!raf) raf = requestAnimationFrame(koma); } else koma(performance.now()); }, 90); }, { passive: true });
  setInterval(() => { if (!mieru || D.hidden) return; if (!ugoku()) koma(performance.now()); else if (M.osoi && !raf) { J.shiage = false; mae = 0; okita = -1e9; raf = requestAnimationFrame(koma); } }, 20000);
  window.__ready = true;
})();
/* 文節で折れないブラウザでは、題を読点の後で折る */
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
