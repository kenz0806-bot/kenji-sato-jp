/* ori.js の形を、紙として描く（WebGL2。外の部品は使わない）
   使い方：
     var g = ORI.gaka(canvas, {omote:'#6b2038', ura:'#f1e4e8', kage:'#1c040c'});   使えない環境では null
     g.kami(k);                         k = ORI.kami({...})
     g.suru(刷りの canvas);             紙いっぱいに刷る（k.haba × k.take の比の絵）。無しなら無地
     g.okisa(幅, 高さ, 画素の倍率);
     g.kaku({o:k.oku(p), cx, cy, shaku, katamuki, kyori, tsumami, koi, saigo});
        cx〜kyori は ORI.kamera と同じ
        tsumami 角の折り返しの浮き（0〜1）／koi 刷りの濃さ／saigo 止まった絵（影を細かく）
        はじめの色の並びに suke を足すと、紙が光を通す（裏から照らされた面が、暗く沈まずに内側から明るむ）。無ければ0
     g.gamen(o, x)                      机の上の点 [X,Y,Z] が、画面のどこか */
(function () {
  'use strict';
  var ORI = window.ORI, RAD = Math.PI / 180, HI = ORI.HI;

  var KYOTSU = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform mat4 u_L; uniform vec3 u_Lx, u_Ly, u_Lz; uniform vec2 u_Lh; uniform float u_hani; uniform ivec3 u_tap; uniform vec3 u_hi;
uniform sampler2D u_fuka; uniform sampler2DShadow u_kage;
const float HIROSA = .085;                         // 光の大きさ。遠くに落ちる影ほど、ふちがやわらかい
float midare(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec2 uzu(int i, int n, float f){ float r = sqrt((float(i) + .5) / float(n)), t = float(i) * 2.39996323 + f; return r * vec2(cos(t), sin(t)); }
// 影：さえぎる物までの距離を探し、その距離に合わせて、ふちをぼかす
float hikari(vec3 p, vec3 n){
  float nl = dot(n, u_hi); if (nl <= 0.) return 0.;
  vec3 q = (u_L * vec4(p + n * .010, 1.)).xyz; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. || q.z > 1.) return 1.;
  vec2 k = vec2(dot(n, u_Lx), dot(n, u_Ly)) / max(-dot(n, u_Lz), .08);   // 面の傾き（光から見た奥行きの増え方）
  k = clamp(k, -6., 6.);
  float f = midare(gl_FragCoord.xy) * 6.2831853, s = 0., c = 0., hani = u_hani;
  for (int i = 0; i < u_tap.x; i++) { vec2 e = uzu(i, u_tap.x, f) * hani; float d = textureLod(u_fuka, q.xy + e * u_Lh.x, 0.).r, z = q.z + dot(e, k) * u_Lh.y - .0016 - hani * .003; if (d < z) { s += z - d; c += 1.; } }
  if (c < .5) return 1.;
  float r = clamp(s / c / u_Lh.y * HIROSA * 1.7, .006, .6), o = 0.;
  for (int i = 0; i < u_tap.y; i++) { vec2 e = uzu(i, u_tap.y, f + 1.7) * r; o += texture(u_kage, vec3(q.xy + e * u_Lh.x, q.z + dot(e, k) * u_Lh.y - .0016 - r * .004)); }
  return o / float(u_tap.y);
}`;

  var TEN = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec4 a_uv; layout(location=3) in vec4 a_men; layout(location=4) in float a_shu;
uniform mat4 u_P; out vec3 v_p; out vec4 v_uv; flat out vec4 v_men; flat out float v_shu; out vec3 v_n;
void main(){ v_p = a_p; v_n = a_n; v_uv = a_uv; v_men = a_men; v_shu = a_shu; gl_Position = u_P * vec4(a_p, 1.); }`;

  // v_uv = 紙の上の位置（xy：刷りの座標 0〜1、z：折りの i の向きの長さ、w：j の向きの長さ）  v_men = i, j, sv, sh
  var KAMI = KYOTSU + `
in vec3 v_p; in vec4 v_uv; flat in vec4 v_men; flat in float v_shu; in vec3 v_n; out vec4 o_iro;
uniform vec4 u_n, u_k; uniform vec2 u_kazu; uniform mat3 u_M; uniform vec3 u_cam, u_omote, u_ura, u_ji; uniform float u_koi, u_fukai, u_px, u_sure, u_tsubu, u_suke;
uniform sampler2D u_suri, u_hada;
vec3 muki(float sv, float sh){ return normalize(u_M * vec3(sv * sh * u_n.y * u_n.w, -sh * u_n.x * u_n.w, u_n.x * u_n.z)); }
// 折り目からの距離 d の所で、となりの面（幅 w、開き ang）が、空をどれだけふさぐか
float fusagu(float d, float w, float ang){ float c = cos(ang), e = d - w * c; return .5 * (1. - e / sqrt(max(d * d + w * w - 2. * d * w * c, 1e-6))); }
void main(){
  float i = v_men.x, j = v_men.y, sv = v_men.z, sh = v_men.w, bf = u_k.x, a = u_k.y, v0 = u_k.z;
  vec3 V = normalize(u_cam - v_p), N0 = v_shu > .5 ? normalize(v_n) : muki(sv, sh);
  bool ura = dot(N0, V) < 0.; if (v_shu > 1.5) ura = dot(N0, V) > 0.;         // 角の折り返しは、裏がこちらを向く
  float muke = dot(N0, V) < 0. ? -1. : 1.;
  vec4 hada = texture(u_hada, v_uv.zw * .95), hada2 = texture(u_hada, v_uv.wz * .171 + .37);
  // 繊維の細かさは、画面のどの大きさでも同じに見える倍率を選ぶ。倍率の段は溶かしてつなぐので、紙が大きくなっても肌はすべらない
  float dan = log2(1. / (u_px * 256. * u_tsubu)), dk = floor(dan); vec4 sen = mix(texture(u_hada, v_uv.zw * exp2(dk)), texture(u_hada, v_uv.zw * exp2(dk + 1.) + .31), smoothstep(0., 1., dan - dk));
  vec3 N = N0; float sora = 1., sure = 0., suji = 0.; vec3 teri = vec3(0.);
  vec3 iro = ura ? u_ura : u_omote;
  if (v_shu < .5) {
    float s = v_uv.z / bf - i, q = sv * (s - .5) * v0;
    float dl = s * bf, dr = (1. - s) * bf, du = (v_uv.w - j * a - q) * .978, dd = ((j + 1.) * a + q - v_uv.w) * .978;
    bool el = i > .5, er = i < u_kazu.x - 1.5, eu = j > .5, ed = j < u_kazu.y - 1.5;
    vec3 Ni = muki(-sv, sh), Nj = muki(sv, -sh);
    float ai = 3.14159265 - acos(clamp(dot(N0, Ni), -1., 1.)), aj = 3.14159265 - acos(clamp(dot(N0, Nj), -1., 1.));
    // 表から見て、この面の左の折り目が山か谷か（右は必ず逆）。上下も同じ
    float yl = sv * sh > 0. ? 1. : -1., yu = sh > 0. ? -1. : 1.;
    float ml = yl * muke, mu = yu * muke;                                       // こちらから見て：正なら山、負なら谷
    // 折り目の丸み：となりの面の向きへ、少しずつ寄る
    float maru = mix(.030, .016, u_fukai), wl = el ? 1. - dl / maru : 0., wr = er ? 1. - dr / maru : 0., wu = eu ? 1. - du / maru : 0., wd = ed ? 1. - dd / maru : 0.;
    float wi = .46 * clamp(max(wl, wr), 0., 1.), wj = .46 * clamp(max(wu, wd), 0., 1.);
    N = normalize(N0 + (Ni - N0) * wi + (Nj - N0) * wj);
    // 空のふさがり。谷の側のとなりだけが、ふさぐ。ふさいだ分は、となりの紙の色で照り返す
    float f1 = (el && ml < 0. ? fusagu(dl, bf, ai) : 0.) + (er && ml > 0. ? fusagu(dr, bf, ai) : 0.), f2 = (eu && mu < 0. ? fusagu(du, a, aj) : 0.) + (ed && mu > 0. ? fusagu(dd, a, aj) : 0.);
    sora = (1. - min(f1, .97)) * (1. - min(f2, .97));
    teri = iro * (f1 * (.34 + .95 * max(dot(Ni * muke, u_hi), 0.)) + f2 * (.34 + .95 * max(dot(Nj * muke, u_hi), 0.)));
    // 擦れ：山になった折り目は、角が立って紙の地が出る。谷は、細い筋になる
    float haba = mix(.0052, .0088, smoothstep(.05, .6, u_fukai)), nn = hada2.a * 1.25 + (hada.b - .5) * 1.1, aa = max(u_px, .0012), mura2 = smoothstep(.30, .72, texture(u_hada, v_uv.wz * .093 + .11).a);
    float yama = 1e3, tani = 1e3;
    if (el) { if (yl > 0.) yama = min(yama, dl); else tani = min(tani, dl); } if (er) { if (yl < 0.) yama = min(yama, dr); else tani = min(tani, dr); }
    if (eu) { if (yu > 0.) yama = min(yama, du); else tani = min(tani, du); } if (ed) { if (yu < 0.) yama = min(yama, dd); else tani = min(tani, dd); }
    float kadoD = length(vec2(min(el ? dl : 9., er ? dr : 9.), min(eu ? du : 9., ed ? dd : 9.)));   // 折り目が集まる点は、いちばん擦れる
    float ko = 1. - smoothstep(0., .085, kadoD);
    float hy = haba * (.12 + 1.35 * nn * (.35 + .9 * mura2)) * (1. + 1.1 * ko), ht = haba * .8;
    sure = (ura ? .2 : 1.) * smoothstep(hy + aa, hy * .35 - aa * .2, yama) * min(1., hy / aa * .9) * (.26 + .42 * mura2 + .30 * ko) * mix(.62, 1., smoothstep(.05, .7, u_fukai));
    suji = smoothstep(ht + aa, 0., tani) * min(1., ht / aa) * mix(.55, .4, u_fukai) - .10 * (1. - u_fukai) * smoothstep(.022, .008, tani) * step(ht + aa * .5, tani);
    float fuchi = min(min(el ? 9. : dl, er ? 9. : dr), min(v_uv.w, u_kazu.y * a - v_uv.w));                 // 紙の縁も、ほんの少し擦れる
    sure = max(sure, .34 * smoothstep(.006 * (.2 + nn) + aa, 0., fuchi) * min(1., .006 / aa) * mura2);
  }
  // 手で折った紙の、面ごとのわずかな傾きと反り。紙の肌の凹凸
  float r1 = fract(sin(dot(v_men.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5, r2 = fract(sin(dot(v_men.yx, vec2(39.346, 11.135))) * 24634.6345) - .5;
  vec3 ei = normalize(u_M * vec3(u_n.x, sv * u_n.y, 0.)), ej = normalize(u_M * vec3(0., u_n.z, sh * u_n.w));
  float sori = (v_uv.z / bf - i - .5);
  N = normalize(N + ei * (r1 * .030 + sori * .045 * (.4 + u_fukai) + (hada.r - .5) * .16 + (sen.r - .5) * .34 + (hada2.r - .5) * .10) + ej * (r2 * .030 + (hada.g - .5) * .16 + (sen.g - .5) * .34 + (hada2.g - .5) * .10));
  N *= muke; vec3 NN = N0 * muke;
  // 紙の色：地 → 刷り → 擦れ
  float mura = 1. + (sen.b - .5) * .26 + (hada.b - .5) * .08 + (hada2.a - .5) * .10; vec3 al = iro * mura;
  if (!ura && v_shu < .5) { vec4 t = texture(u_suri, v_uv.xy); al = mix(al, t.rgb / max(t.a, .001) * (1. + (sen.b - .5) * .16), t.a * u_koi); }
  if (v_shu > 1.5) sora = 1.;
  if (v_shu > .5 && v_shu < 1.5) al = mix(u_ji, u_omote, mix(.86, .42, u_sure));                 // 小口：紙の芯の色
  al = mix(al, u_ji * (1. + (sen.b - .5) * .3), sure * u_sure); al *= 1. - suji;
  // 光：左の奥の窓と、部屋ぜんたいの明かり。平らな面を正面から見ると、ちょうど紙の色になる
  float nl = max(dot(N, u_hi), 0.) / u_hi.z, nt = u_suke * max(-dot(NN, u_hi), 0.) / u_hi.z, sha = v_shu > .5 && v_shu < 1.5 ? 1. : hikari(v_p, nt > 0. ? -NN : NN);
  const float KD = .60, KA = .40; vec3 hiE = vec3(1.018, 1., .974), soE = (vec3(1.) - KD * hiE) / KA;
  float ue = .5 + .5 * N.z; vec3 kan = mix(u_omote * 1.25 + .05 + .16 * u_suke, soE, ue) * mix(sora, 1., .22 * u_suke);
  vec3 E = KD * (nl + nt * vec3(1., .84, .92)) * sha * hiE + KA * kan + teri; if (v_shu > 1.5) E = mix(E, vec3(1.), .55);       // 折り返した角は薄く、裏からも光を通す
  vec3 h = normalize(u_hi + V); float nh = max(dot(N, h), 0.), F = .035 + .5 * pow(1. - max(dot(N, V), 0.), 5.);
  float tsuya = F * pow(nh, 22.) * .85 * sha * step(0., nl) + F * .022 * ue * sora;
  vec3 c = al * E + tsuya;
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); o_iro = vec4(c, 1.);
}`;

  // 机：落ちる影だけを、透けた暗さで描く（机の色は、ページの地の色のまま）
  var TSUKUE = KYOTSU + `
in vec3 v_p; in vec4 v_uv; flat in vec4 v_men; flat in float v_shu; in vec3 v_n; out vec4 o_iro;
uniform sampler2D u_shita; uniform vec4 u_U; uniform float u_Uh, u_koiK; uniform vec3 u_kageiro;
void main(){
  float sha = hikari(v_p, vec3(0., 0., 1.)), f = midare(gl_FragCoord.xy) * 6.2831853, o = 0., R = u_U.w; int n = u_tap.z;
  for (int i = 0; i < n; i++) { float t = (float(i) + .5) / float(n), r = R * t * t, a = float(i) * 2.39996323 + f; vec2 q = (v_p.xy + r * vec2(cos(a), sin(a)) - u_U.xy) * u_U.z + .5; float d = textureLod(u_shita, q, 0.).r; if (d < .9995) { float h = max(d * u_Uh, .035), m = h * h + r * r; o += 2. * r * h * h / (m * m) * 2. * R * t / float(n); } }
  float E = .74 * sha + .26 * (1. - min(o, 1.)) ; float al = (1. - pow(clamp(E, 0., 1.), 1. / 2.2)) * u_koiK;
  vec2 fu = abs(v_uv.xy - .5) * 2.; al *= smoothstep(1., .86, max(fu.x, fu.y));
  o_iro = vec4(u_kageiro * al, al);
}`;
  var FUKASA = `#version 300 es
precision mediump float; void main(){}`;
  var FUKASA_TEN = `#version 300 es
precision highp float; layout(location=0) in vec3 a_p; uniform mat4 u_P; void main(){ gl_Position = u_P * vec4(a_p, 1.); }`;

  var iro = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); };
  // 紙の肌：短い繊維をたくさん散らした絵から、凹凸を起こす。つなぎ目は出ない
  function hadaE(n) {
    var c = document.createElement('canvas'), h = 2166136261, i, x, y; c.width = c.height = n; var g = c.getContext('2d', { willReadFrequently: true });
    var ran = function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
    for (i = 0; i < n * 5; i++) {
      var px = ran() * n, py = ran() * n, a = ran() * 6.283, l = 5 + ran() * 17, m = (ran() - .5) * 1.4, w = ran() < .5;
      g.strokeStyle = w ? 'rgba(255,255,255,' + (.05 + ran() * .16) + ')' : 'rgba(0,0,0,' + (.05 + ran() * .15) + ')'; g.lineWidth = .5 + ran() * .9;
      for (x = -n; x <= n; x += n) for (y = -n; y <= n; y += n) { var sx = px + x, sy = py + y; if (sx < -30 || sy < -30 || sx > n + 30 || sy > n + 30) continue; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + Math.cos(a) * l * .5, sy + Math.sin(a) * l * .5, sx + Math.cos(a + m) * l, sy + Math.sin(a + m) * l); g.stroke(); }
    }
    var d = g.getImageData(0, 0, n, n).data, H = new Float32Array(n * n), O = new Uint8Array(n * n * 4), T = new Float32Array(n * n);
    for (i = 0; i < n * n; i++) H[i] = d[i * 4] / 255 + (ran() - .5) * .10;
    var ko = [4, 9, 19].map(function (k) { var a = []; for (var q = 0; q < k * k; q++) a.push(ran()); return [k, a]; });    // ゆるいむら
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var s = 0, z = .55; ko.forEach(function (K) { var k = K[0], u = x / n * k, v = y / n * k, iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv); var at = function (p, q) { return K[1][((q + k) % k) * k + (p + k) % k]; }; s += z * ((at(iu, iv) * (1 - fu) + at(iu + 1, iv) * fu) * (1 - fv) + (at(iu, iv + 1) * (1 - fu) + at(iu + 1, iv + 1) * fu) * fv); z *= .6; }); T[y * n + x] = s / 1.078; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { i = y * n + x; var e = i * 4, gx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], gy = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]; O[e] = 127.5 - gx * 240; O[e + 1] = 127.5 - gy * 240; O[e + 2] = H[i] * 255; O[e + 3] = T[i] * 255; }
    return O;
  }

  ORI.gaka = function (canvas, o) {
    o = o || {}; var o0 = o, gl = null; try { gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); } catch (e) { gl = null; }
    if (!gl) return null;
    var G = {}, W = 1, H = 1, dpr = 1, K = null, prog = {}, buf = {}, tex = {}, fb = {}, vao = {}, kazu = 0, shizuka, ugoku, kowareta = false, KN = o.kageE || 1024, UN = 256;
    var omote = iro(o.omote || '#6b2038'), ura = iro(o.ura || '#e9d6dc'), ji = iro(o.ji || '#ead5db'), kageiro = iro(o.kage || '#14020a').map(function (x) { return Math.pow(x, 1 / 2.2); });

    function tsukuru(v, f) {
      var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('ori ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('ori ' + gl.getProgramInfoLog(p));
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } return { p: p, u: u };
    }
    function fukaE(n) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return [t, f]; }
    function junbi() {
      prog.kami = tsukuru(TEN, KAMI); prog.tsukue = tsukuru(TEN, TSUKUE); prog.fuka = tsukuru(FUKASA_TEN, FUKASA);
      var a = fukaE(KN), b = fukaE(UN); tex.fuka = a[0]; fb.fuka = a[1]; tex.shita = b[0]; fb.shita = b[1];
      var sm = function (m) { var s = gl.createSampler(); m.forEach(function (x) { gl.samplerParameteri(s, x[0], x[1]); }); gl.samplerParameteri(s, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(s, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return s; };
      tex.sN = sm([[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]);
      tex.sC = sm([[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]);
      tex.hada = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.hada); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, hadaE(256)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); koku(tex.hada);
      tex.suri = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.suri); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      buf.p = gl.createBuffer(); buf.s = gl.createBuffer(); vao.kami = gl.createVertexArray(); vao.fuka = gl.createVertexArray(); vao.tsukue = gl.createVertexArray(); buf.t = gl.createBuffer();
      if (K) G.kami(K); if (G._suri) G.suru(G._suri);
    }
    function koku(t) { var e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }

    /* 頂点：面ごとに2枚の三角。右下の面だけは、角を落として、折り返した三角を足す。外側の縁には、紙の厚みの帯 */
    G.kami = function (k) {
      K = k; var S = [], ni = k.ni, nj = k.nj, e = G.e = ORI.tsuno(k);
      var mise = function (i, j, u, v) { return k.yoko ? [v / k.haba, u / k.take, u, v] : [u / k.haba, v / k.take, u, v]; };
      // 面の中の点は「角からの重み」で持つ：[i,j の4つの角の重み, 種類]
      var T = [], tasu = function (i, j, w, shu) { var u = 0, v = 0, C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; C.forEach(function (c, n) { u += w[n] * c[0] * k.bf; v += w[n] * k.q(c[0], c[1]); }); T.push([i, j, w, shu]); S.push.apply(S, mise(i, j, u, v).concat([i, j, k.sv(i), k.sh(j)], [shu])); };
      var A = [1, 0, 0, 0], B = [0, 1, 0, 0], C = [0, 0, 1, 0], D = [0, 0, 0, 1], mz = function (p, q, t) { return p.map(function (x, n) { return x * (1 - t) + q[n] * t; }); };
      for (var i = 0; i < ni; i++) for (var j = 0; j < nj; j++) {
        if (i === ni - 1 && j === nj - 1) { var la = nj * k.a - k.q(ni, nj - 1), ta = mz(C, D, e / k.bf), tb = mz(C, B, e / la); [A, B, tb, A, tb, ta, A, ta, D].forEach(function (w) { tasu(i, j, w, 0); }); }
        else[A, B, C, A, C, D].forEach(function (w) { tasu(i, j, w, 0); });
      }
      G.menTen = T.length;
      // 小口：縁の線に沿って、表と裏へ半分ずつ
      var koguchi = function (i, j, p, q) { [[p, 1], [q, 1], [q, -1], [p, 1], [q, -1], [p, -1]].forEach(function (x) { tasu(i, j, x[0], 1); T[T.length - 1].push(x[1]); }); };
      for (j = 0; j < nj; j++) { koguchi(0, j, A, D); if (j < nj - 1) koguchi(ni - 1, j, B, C); else koguchi(ni - 1, j, B, mz(C, B, e / (nj * k.a - k.q(ni, nj - 1)))); }
      for (i = 0; i < ni; i++) { koguchi(i, 0, A, B); if (i < ni - 1) koguchi(i, nj - 1, D, C); else koguchi(i, nj - 1, D, mz(C, D, e / k.bf)); }
      G.fuchiTen = T.length;
      // 角の折り返し：三角1枚と、その縁
      for (i = 0; i < 3; i++) { T.push(['t', i]); S.push(0, 0, i * .3, i * .2, ni - 1, nj - 1, 1, 1, 2); }
      for (i = 0; i < 12; i++) { T.push(['f', i]); S.push(0, 0, 0, 0, ni - 1, nj - 1, 1, 1, 1); }
      kazu = T.length; G.T = T; ugoku = new Float32Array(kazu * 6); shizuka = new Float32Array(S);
      gl.bindVertexArray(vao.kami);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.bufferData(gl.ARRAY_BUFFER, ugoku.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.s); gl.bufferData(gl.ARRAY_BUFFER, shizuka, gl.STATIC_DRAW);[[2, 4, 0], [3, 4, 16], [4, 1, 32]].forEach(function (x) { gl.enableVertexAttribArray(x[0]); gl.vertexAttribPointer(x[0], x[1], gl.FLOAT, false, 36, x[2]); });
      gl.bindVertexArray(vao.fuka); gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.bindVertexArray(vao.tsukue); gl.bindBuffer(gl.ARRAY_BUFFER, buf.t); gl.bufferData(gl.ARRAY_BUFFER, 6 * 20, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 20, 12); gl.bindVertexArray(null);
      return G;
    };
    G.suru = function (e) {
      G._suri = e || null; gl.bindTexture(gl.TEXTURE_2D, tex.suri); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (e) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, e); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); koku(); }
      else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); return G;
    };
    G.okisa = function (w, h, d) { W = w; H = h; dpr = d || 1; var x = Math.max(1, Math.round(w * dpr)), y = Math.max(1, Math.round(h * dpr)); if (canvas.width !== x || canvas.height !== y) { canvas.width = x; canvas.height = y; } return G; };

    // 頂点を、いまの折り具合に合わせて並べる
    var X = [0, 0, 0];
    function narabe(o, uki, atsu) {
      var T = G.T, P = o.ten, nj1 = K.nj + 1, M = o.M, n = o.n, e = 0, N = {}, f = G.e;
      var hosen = function (i, j) { var k = (i & 1) * 2 + (j & 1); if (!N[k]) { var m = K.muki(n, K.sv(i), K.sh(j)); N[k] = [0, 1, 2].map(function (c) { return M[0][c] * m[0] + M[1][c] * m[1] + M[2][c] * m[2]; }); } return N[k]; };
      var ten = function (i, j, w) { for (var c = 0; c < 3; c++) X[c] = w[0] * P[(i * nj1 + j) * 3 + c] + w[1] * P[((i + 1) * nj1 + j) * 3 + c] + w[2] * P[((i + 1) * nj1 + j + 1) * 3 + c] + w[3] * P[(i * nj1 + j + 1) * 3 + c]; return X; };
      for (var t = 0; t < G.fuchiTen; t++) { var q = T[t], h = hosen(q[0], q[1]), x = ten(q[0], q[1], q[2]), z = q[3] ? q[4] * atsu / 2 : 0; ugoku[e++] = x[0] + h[0] * z; ugoku[e++] = x[1] + h[1] * z; ugoku[e++] = x[2] + h[2] * z; ugoku[e++] = h[0]; ugoku[e++] = h[1]; ugoku[e++] = h[2]; }
      // 折り返し
      var i = K.ni - 1, j = K.nj - 1, la = K.nj * K.a - K.q(K.ni, j), hh = hosen(i, j), C = ten(i, j, [0, 0, 1, 0]).slice(), A = ten(i, j, [0, 0, 1 - f / K.bf, f / K.bf]).slice(), B = ten(i, j, [0, f / la, 1 - f / la, 0]).slice();
      var m = [0, 1, 2].map(function (c) { return (A[c] + B[c]) / 2; }), r = m.map(function (v, c) { return v - C[c]; }), rl = Math.hypot(r[0], r[1], r[2]), cz = Math.cos(uki), sz = Math.sin(uki), Q = m.map(function (v, c) { return v + r[c] * cz + hh[c] * rl * sz + hh[c] * .004; });
      var u = B.map(function (v, c) { return v - A[c]; }), v = Q.map(function (y, c) { return y - A[c]; }), tn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], tl = Math.hypot(tn[0], tn[1], tn[2]) || 1; tn = tn.map(function (y) { return y / tl; });
      if (tn[0] * hh[0] + tn[1] * hh[1] + tn[2] * hh[2] < 0 && uki < 1.5) tn = tn.map(function (y) { return -y; });
      G.saki = Q; G.kadoTen = C;
      [A, B, Q].forEach(function (p) { ugoku[e++] = p[0]; ugoku[e++] = p[1]; ugoku[e++] = p[2]; ugoku[e++] = tn[0]; ugoku[e++] = tn[1]; ugoku[e++] = tn[2]; });
      [[A, Q], [B, Q]].forEach(function (s) { [[s[0], 1], [s[1], 1], [s[1], -1], [s[0], 1], [s[1], -1], [s[0], -1]].forEach(function (y) { for (var c = 0; c < 3; c++) ugoku[e++] = y[0][c] + tn[c] * y[1] * atsu / 2; for (c = 0; c < 3; c++) ugoku[e++] = tn[c]; }); });
    }
    // まっすぐ見る絵の行列（光から・真下から）
    function mattou(x, y, z, r) {   // x,y,z：向きの3本。r：[x0,x1,y0,y1,z0,z1]
      var s = [2 / (r[1] - r[0]), 2 / (r[3] - r[2]), 2 / (r[5] - r[4])], t = [-(r[1] + r[0]) / (r[1] - r[0]), -(r[3] + r[2]) / (r[3] - r[2]), -(r[5] + r[4]) / (r[5] - r[4])];
      return new Float32Array([x[0] * s[0], y[0] * s[1], z[0] * s[2], 0, x[1] * s[0], y[1] * s[1], z[1] * s[2], 0, x[2] * s[0], y[2] * s[1], z[2] * s[2], 0, t[0], t[1], t[2], 1]);
    }
    var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
    var kamera = null;
    G.gamen = function (p) { return ORI.gamen(kamera, p); };

    G.kaku = function (z) {
      if (kowareta || !K) return; var o = z.o, k = kamera = ORI.kamera(z), L = HI, i;
      narabe(o, z.tsumami === undefined ? .42 : z.tsumami, Math.min((K.atsu || ORI.ATSU) * K.nj * .55, .013 * Math.max(1, (K.atsu || ORI.ATSU) / ORI.ATSU))); gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ugoku);
      // 光から見た範囲
      var lz = [-L[0], -L[1], -L[2]], lx = [L[1], -L[0], 0], ll = Math.hypot(lx[0], lx[1]); lx = [lx[0] / ll, lx[1] / ll, 0]; var ly = [lz[1] * lx[2] - lz[2] * lx[1], lz[2] * lx[0] - lz[0] * lx[2], lz[0] * lx[1] - lz[1] * lx[0]];
      var r = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], P = ugoku, b = [1e9, -1e9, 1e9, -1e9, 0];
      for (i = 0; i < P.length; i += 6) { var p = [P[i], P[i + 1], P[i + 2]], q = [dot(p, lx), dot(p, ly), dot(p, lz)]; for (var c = 0; c < 3; c++) { if (q[c] < r[c * 2]) r[c * 2] = q[c]; if (q[c] > r[c * 2 + 1]) r[c * 2 + 1] = q[c]; } if (p[0] < b[0]) b[0] = p[0]; if (p[0] > b[1]) b[1] = p[0]; if (p[1] < b[2]) b[2] = p[1]; if (p[1] > b[3]) b[3] = p[1]; if (p[2] > b[4]) b[4] = p[2]; }
      var yo = .5, hw = Math.max(r[1] - r[0], r[3] - r[2]) / 2 + yo, mx = (r[0] + r[1]) / 2, my = (r[2] + r[3]) / 2; r = [mx - hw, mx + hw, my - hw, my + hw, r[4] - .3, r[5] + b[4] / L[2] + 1.2];
      var Pl = mattou(lx, ly, lz, r), Lz = r[5] - r[4];
      var ry = 1.1 + b[4] * 1.1, uw = Math.max(b[1] - b[0], b[3] - b[2]) / 2 + .1, ux = (b[0] + b[1]) / 2, uy = (b[2] + b[3]) / 2, uh = Math.max(b[4] + .05, .2), Pu = mattou([1, 0, 0], [0, 1, 0], [0, 0, 1], [ux - uw, ux + uw, uy - uw, uy + uw, 0, uh]);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(prog.fuka.p); gl.bindVertexArray(vao.fuka); gl.colorMask(false, false, false, false);
      [[fb.fuka, KN, Pl], [fb.shita, UN, Pu]].forEach(function (x) { gl.bindFramebuffer(gl.FRAMEBUFFER, x[0]); gl.viewport(0, 0, x[1], x[1]); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(prog.fuka.u.u_P, false, x[2]); gl.drawArrays(gl.TRIANGLES, 0, kazu); });
      gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // 見る人の行列
      var A = 2 * k.cx / W - 1, B = 1 - 2 * k.cy / H, fx = 2 * k.f / W, fy = 2 * k.f / H, n0 = k.D * .25, n1 = k.D * 3, za = (n1 + n0) / (n1 - n0), zb = -2 * n1 * n0 / (n1 - n0);
      var PV = new Float32Array([fx, 0, 0, 0, A * k.s, fy * k.c + B * k.s, za * k.s, k.s, -A * k.c, fy * k.s - B * k.c, -za * k.c, -k.c, A * k.D, B * k.D, za * k.D + zb, k.D]);
      var bias = new Float32Array(16); for (i = 0; i < 4; i++) { bias[i * 4] = Pl[i * 4] * .5 + (i === 3 ? .5 : 0); bias[i * 4 + 1] = Pl[i * 4 + 1] * .5 + (i === 3 ? .5 : 0); bias[i * 4 + 2] = Pl[i * 4 + 2] * .5 + (i === 3 ? .5 : 0); bias[i * 4 + 3] = i === 3 ? 1 : 0; }
      var tap = z.saigo ? [16, 40, 40] : [8, 14, 14];
      var kyo = function (g) {
        gl.useProgram(g.p); var u = g.u; gl.uniformMatrix4fv(u.u_P, false, PV); gl.uniformMatrix4fv(u.u_L, false, bias); gl.uniform3fv(u.u_Lx, lx); gl.uniform3fv(u.u_Ly, ly); gl.uniform3fv(u.u_Lz, lz); gl.uniform2f(u.u_Lh, 1 / (2 * hw), 1 / Lz); gl.uniform1f(u.u_hani, Math.min(.55, .05 + b[4] / L[2] * .085 * 1.7)); gl.uniform3i(u.u_tap, tap[0], tap[1], tap[2]); gl.uniform3fv(u.u_hi, L);
        [[0, tex.fuka, tex.sN, 'u_fuka'], [1, tex.fuka, tex.sC, 'u_kage'], [2, tex.shita, tex.sN, 'u_shita'], [3, tex.hada, null, 'u_hada'], [4, tex.suri, null, 'u_suri']].forEach(function (x) { gl.activeTexture(gl.TEXTURE0 + x[0]); gl.bindTexture(gl.TEXTURE_2D, x[1]); gl.bindSampler(x[0], x[2]); if (u[x[3]]) gl.uniform1i(u[x[3]], x[0]); }); return u;
      };
      // 机の影
      var koiK = z.kage === undefined ? 1 : z.kage;
      if (koiK > 0) {
        var tz = -.03 * ORI.nameraka(.7, 1, o.p), ex = b[4] / L[2] + .1, x0 = b[0] - ry + Math.min(0, -L[0] * ex), x1 = b[1] + ry + Math.max(0, -L[0] * ex), y0 = b[2] - ry + Math.min(0, -L[1] * ex), y1 = b[3] + ry + Math.max(0, -L[1] * ex);
        var u = kyo(prog.tsukue); gl.uniform4f(u.u_U, ux, uy, 1 / (2 * uw), 1.0 + b[4] * 1.4); gl.uniform1f(u.u_Uh, uh); gl.uniform1f(u.u_koiK, koiK); gl.uniform3fv(u.u_kageiro, kageiro);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf.t); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([x0, y0, tz, 0, 0, x1, y0, tz, 1, 0, x1, y1, tz, 1, 1, x0, y0, tz, 0, 0, x1, y1, tz, 1, 1, x0, y1, tz, 0, 1])); gl.bindVertexArray(vao.tsukue); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true);
      }
      // 紙。明るさは、いちばん平らでも、折った跡がかすかに残る角度で計算する
      u = kyo(prog.kami); var th = Math.max(o.theta, (z.ato === undefined ? 9 : z.ato) * RAD), n = K.nagasa(th);
      gl.uniform4f(u.u_n, n.S, n.V, n.L, n.H); gl.uniform4f(u.u_k, K.bf, K.a, K.v0, K.b); gl.uniform2f(u.u_kazu, K.ni, K.nj); gl.uniformMatrix3fv(u.u_M, false, new Float32Array([].concat(o.M[0], o.M[1], o.M[2]))); gl.uniform3fv(u.u_cam, k.cam);
      gl.uniform3fv(u.u_omote, omote); gl.uniform3fv(u.u_ura, ura); gl.uniform3fv(u.u_ji, ji); gl.uniform1f(u.u_koi, z.koi === undefined ? 1 : z.koi); gl.uniform1f(u.u_fukai, Math.sin(o.theta)); gl.uniform1f(u.u_px, 1 / (z.shaku * dpr)); gl.uniform1f(u.u_sure, z.sure === undefined ? 1 : z.sure); gl.uniform1f(u.u_tsubu, 1.2 * Math.sqrt(dpr)); gl.uniform1f(u.u_suke, o0.suke || 0);
      gl.bindVertexArray(vao.kami); gl.drawArrays(gl.TRIANGLES, 0, kazu); gl.bindVertexArray(null); for (i = 0; i < 5; i++) gl.bindSampler(i, null);
      return G;
    };
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); kowareta = true; });
    canvas.addEventListener('webglcontextrestored', function () { kowareta = false; junbi(); if (G.modotta) G.modotta(); });
    try { junbi(); } catch (e) { if (window.console) console.warn(String(e)); return null; }
    return G;
  };
})();
