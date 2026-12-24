// 夜のビルを1枚の面に描くシェーダー。madoakari.js が使う
// 考え方：外壁の面は画面とぴったり重ね、窓の奥だけを「目の位置」からのぞいた立体として計算する。
// だから文字（HTML）と窓の位置は決してずれず、目が動くと部屋の中だけが動く。

export const TATE = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

export const YOKO = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uMen;       // 描く面の大きさ（画素）
uniform float uBai;      // 画素 ÷ CSSのpx
uniform vec4 uKu;        // この棟の、面の中での左・上・幅・高さ（px）
uniform vec4 uCam;       // 見ている点x,y（棟の中のpx）・倍率・目までの距離（px）
uniform vec2 uMe;        // 目の位置（見ている点からのずれ。px）
uniform vec4 uMasu;      // 格子の左・上・マスの幅・マスの高さ（px）
uniform ivec2 uKazu;     // 列・段
uniform vec4 uAna;       // 窓の穴：左右の余り・下の高さ・上の高さ・奥まり（m）
uniform vec4 uKabeP;     // 階の高さ（m）・床下の厚み（m）・縦桟の数（-1＝窓のない外の景色）・天井の高さ（m）
uniform vec3 uIshi;      // 外壁の色
uniform vec4 uSora;      // 屋上の高さ・山の高さ・地平の高さ・建物の横の厚み（px）
uniform vec2 uHaji;      // 建物の左右の端（px）。壁だけの場面では、もれ光を消す端
uniform vec4 uHikari;    // 部屋の明るさ・にじみ・映りこみ・夜の明るさ
uniform vec4 uKurai;     // 光を落とす帯：上・下（px）・ぼかし・強さ
uniform vec4 uKukaku;    // 長い部屋の明かり（左から4つの区切りごと）
uniform float uKugiri;   // 1＝区切りごとの明かりを使う
uniform float uYoko;     // 部屋の幅の半分（m）
uniform float uYami;     // 消えた部屋の中の見え方（1＝うっすら見える 0＝まっ暗）
uniform vec2 uDake;      // この番号の窓だけ残し、ほかを壁に溶かす割合
uniform int uSs;         // 1画素を何回に分けて描くか（1〜3）
uniform float uKomaka;   // 1＝家具の影や細かい模様まで描く
uniform sampler2D uMado; // 窓ごとの状態（2段）
uniform sampler2D uNiji; // 明かりのにじみ
uniform sampler2D uHeya; // 部屋の作り付け（1行＝1部屋）
uniform sampler2D uKage; // 人・椅子・植木の絵
out vec4 deru;

const float PI = 3.14159265;

// ---- でたらめな数とむら ----
uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float ha(ivec2 p, int k){ return float(hu(uint(p.x + 4096) * 0x9E3779B1u ^ hu(uint(p.y + 4096) * 0x85EBCA77u ^ uint(k) * 0xC2B2AE3Du)) >> 8) / 16777216.; }
float mura(vec2 p){ ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(ha(i, 0), ha(i + ivec2(1, 0), 0), f.x), mix(ha(i + ivec2(0, 1), 0), ha(i + ivec2(1, 1), 0), f.x), f.y); }
float mura3(vec2 p){ return mura(p) * .55 + mura(p * 2.07 + 7.3) * .3 + mura(p * 4.3 + 1.7) * .15; }

// ---- 形（中が負） ----
float sHako(vec2 p, vec2 h, float r){ vec2 d = abs(p) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float sBou(vec2 p, vec2 a, vec2 b, float r){ vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / dot(l, l), 0., 1.)) - r; }
float ou(float d, float pm){ return clamp(.5 - d / pm, 0., 1.); } // 縁をなめらかにおおう割合

// ---- 人・椅子・植木の絵を1つ取り出す（kagee.js の並び。k＝番号×2、上半分の絵は＋1） ----
vec4 kage(vec2 u, int k, float pm){
  int n = k / 2, ue = k - n * 2; float px = float(textureSize(uKage, 0).x), S = px * .245098; bool hanbun = n == 7 || n == 8;
  if (abs(u.x) > .401 || u.y < -.014 || u.y > (hanbun ? .995 : 2.005)) return vec4(0.);
  vec2 p = vec2((float(n % 5) + .5) * px * .2 + u.x * S, (float(n / 5) + 1.) * px * .5 - .02 * S - float(ue) * px * .25 - u.y * S);
  return textureLod(uKage, p / vec2(textureSize(uKage, 0)), max(0., log2(S * pm) - .3));
}

// ---- 白い板の絵（1＝流れ図 2＝工程表 3＝表 4＝折れ線） ----
float zu(vec2 u, vec2 h, int e, float pm, float sumi, out float ao){
  float l = 0.; ao = 0.; vec2 p = u + h;
  if (e == 1) { vec2 n = vec2(6., 4.), s = h * 2. / n, g = p / s; ivec2 i = ivec2(floor(g)); vec2 f = (fract(g) - .5) * s, b = s * vec2(.32, .23); float r = ha(i, 11); if (i.x < 0 || i.y < 0 || i.x > 5 || i.y > 3) return 0.;
    float d = r < .66 ? sHako(f, b, .008) : r < .84 ? (abs(f.x) / b.x + abs(f.y) / (b.y * 1.25) - 1.) * b.y : sHako(f, b * vec2(.95, .85), b.y * .84);
    l = ou(abs(d) - .005, pm); if (d < 0. && (sumi > 0. ? float(i.x * 4 + i.y) < sumi * 24.5 : r > .28 && r < .40)) ao = .85;
    if (d > 0.) { if (i.x < 5) l = max(l, ou(abs(f.y) - .0035, pm) * step(0., f.x)); if (i.x > 0) l = max(l, ou(abs(f.y) - .0035, pm) * step(f.x, 0.)); if (r > .66 && r < .84 && i.y > 0) l = max(l, ou(abs(f.x) - .0035, pm) * step(f.y, 0.)); if (i.y < 3) { float r2 = ha(i + ivec2(0, 1), 11); if (r2 > .66 && r2 < .84) l = max(l, ou(abs(f.x) - .0035, pm) * step(0., f.y)); } }
    if (d < -.012 && ao < .1) l = max(l, .5 * ou(abs(mod(f.y + .02, .04) - .02) - .005, pm) * step(abs(f.x), b.x * .66 * (.5 + .5 * fract(r * 53.))));
    return l; }
  if (e == 2) { float ny = 9., y = p.y / (h.y * 2.) * ny; int j = int(floor(y)); float f = fract(y), x = p.x / (h.x * 2.);
    l = .35 * ou(abs(fract(x * 12.) - .5) / 12. * h.x * 2. - .0025, pm) * step(.2, x); l = max(l, .35 * ou(f / ny * h.y * 2. - .004, pm));
    if (j < 8 && x > .02 && x < .02 + .14 * (.55 + .45 * ha(ivec2(j, 5), 1)) && abs(f - .5) < .14) l = .7;
    float a = .22 + float(7 - j) * .075 + ha(ivec2(j, 1), 1) * .05, b = a + .1 + ha(ivec2(j, 2), 1) * .2; if (j < 8 && x > a && x < min(b, .97) && abs(f - .5) < .25) { if (ha(ivec2(j, 3), 1) < .4) ao = 1.; else l = .62; } return l; }
  if (e == 3) { vec2 n = vec2(6., 8.), g = p / (h * 2.) * n; vec2 f = fract(g); ivec2 i = ivec2(floor(g)); vec2 z = min(f, 1. - f) / n * h * 2.;
    l = .6 * ou(min(z.x, z.y) - .003, pm); vec2 c = (f - .5) / n * h * 2.; float r = ha(i, 21);
    if (i.x > 0 && i.y < 7) { if (r < .5) l = max(l, .8 * ou(abs(length(c) - .028) - .005, pm)); else if (r < .6) ao = ou(sHako(c, vec2(.05, .03), .004), pm); } else l = max(l, .75 * ou(sHako(c, vec2(.07 * (.5 + .5 * r), .012), .004), pm)); return l; }
  vec2 v = p / (h * 2.); l = .5 * max(ou(abs(v.x - .08) * h.x * 2. - .004, pm) * step(.1, v.y), ou(abs(v.y - .1) * h.y * 2. - .004, pm) * step(.08, v.x));
  float gx = (v.x - .08) / .88 * 6., yy = mix(ha(ivec2(floor(gx), 7), 2), ha(ivec2(floor(gx) + 1., 7), 2), fract(gx)) * .28 + .18 + gx * .07; if (v.x > .1 && v.x < .95) ao = ou(abs(v.y - yy) * h.y * 2. - .011, pm); return l;
}

// ---- 箱の面の色（光る分は hikaru に返す） ----
vec3 omote(int k, vec3 lp, vec3 hh, vec3 n, vec3 c, float p, float pm, ivec2 id, out vec3 hikaru){
  hikaru = vec3(0.); bool ue = abs(n.y) > .5; vec2 h = abs(n.x) > .5 ? vec2(hh.z, hh.y) : ue ? hh.xz : hh.xy; vec2 u = abs(n.x) > .5 ? vec2(lp.z, lp.y) : ue ? lp.xz : lp.xy; vec2 q = u + h;
  if (k == 2 && !ue) { // 書類の棚（p：埋まっている割合。0なら既定）
    float dh = .355, dan = floor(q.y / dh), v = q.y - dan * dh, tsume = p > 0. ? p : .84; vec3 heikin = c * vec3(.36, .4, .47); int kk = int(dan) * 7 + id.x * 31 + id.y * 17 + int(lp.x > 0.);
    if (q.x < .02 || q.x > h.x * 2. - .02 || v < .02 || q.y > h.y * 2. - .02) return c * .92;
    float bw = .058, b = floor(q.x / bw), f = fract(q.x / bw), r = ha(ivec2(int(b), kk), 5), th = .265 + .045 * ha(ivec2(int(b) / 5, kk), 6); vec3 s;
    if (ha(ivec2(int(b) / 7, kk), 8) > tsume || v - .02 > th) s = c * .1;
    else { float g = ha(ivec2(int(b) / 4, kk), 9); s = g < .34 ? vec3(.030, .068, .16) : g < .55 ? vec3(.5, .53, .56) : g < .75 ? vec3(.2, .24, .29) : g < .9 ? vec3(.7, .71, .7) : vec3(.045, .11, .115); s *= .82 + .36 * r; s *= .5 + .5 * sin(PI * clamp(f * 1.02, 0., 1.));
      if (v > .13 && v < .235 && f > .2 && f < .8) s = mix(s, vec3(.75), .8); }
    s *= mix(.55, 1., smoothstep(.335, .2, v)); return mix(s, heikin, smoothstep(.012, .05, pm)); }
  if (k == 3) { // 画面（p：1＝こちらを向く -1＝背中 2＝会議室の大画面 0＝消えている）
    bool mae = p >= 0. ? n.z < -.5 : n.z > .5; vec2 e = h - vec2(.012, .012 + (p > 1.5 ? .0 : .006)); if (!mae || abs(u.x) > e.x || abs(u.y) > e.y || p == 0.) return vec3(.014, .016, .02);
    vec2 v = (u / e) * .5 + .5; vec2 g = v * vec2(8., p > 1.5 ? 11. : 15.); ivec2 i = ivec2(floor(g)); vec2 f = fract(g); float r = ha(i, 31 + id.x); vec3 s = vec3(.55, .72, .95);
    if (v.y > .9) s = vec3(.05, .16, .42); else if (p > 2.5) { float a, l = zu(u, e * vec2(1., .9), 4, pm, 0., a); s = mix(mix(vec3(.62, .75, .92), vec3(.10, .17, .3), l), vec3(.012, .1, .4), a); }
    else { s *= 1. - .14 * step(.5, fract(g.y * .5)); if (i.x > 0 && r > .22 && f.y > .3 && f.y < .66 && f.x > .9 - .62 * fract(r * 17.) && f.x < .9) s *= .38; if (i.x == 0 && f.y > .3 && f.y < .66 && f.x > .1 && f.x < .3 + .5 * r) s *= .4; }
    s = mix(s, vec3(.42, .56, .76), smoothstep(.006, .03, pm)); hikaru = s * (p > 1.5 ? 1.15 : 1.4); return vec3(.01); }
  if (k == 4) { // 紙の山（p：1＝付せんが見える）
    if (ue) { float g = .9 - .5 * ou(abs(mod(q.y, .012) - .006) - .0022, pm) * step(.025, q.x) * step(q.x, h.x * 2. * (.55 + .4 * ha(ivec2(int(q.y / .012), 3), 1))) * step(.03, q.y) * step(q.y, h.y * 2. - .03); return c * g; }
    float t = q.y / .0052, z = ha(ivec2(int(t), id.x), 41), z2 = ha(ivec2(int(t / 9.), id.x), 43); if (p > .5 && z2 > .55 && abs(q.x - h.x * 2. * (.2 + .6 * z2)) < .012 && fract(t / 9.) < .34) return vec3(.02, .16, .46); return c * (.60 + .34 * mix(z, .5, smoothstep(.002, .01, pm))) * (.82 + .3 * fract(z2 * 7.)); }
  if (k == 6) { // 白い板・貼り紙
    if (n.z > -.5) return c * .8; float a, l = zu(u, h - .05, int(p + .01), pm, fract(p + .01) - .01, a); vec2 w = h - abs(u); if (min(w.x, w.y) < .016) return vec3(.42, .45, .48); vec3 s = mix(c, vec3(.07, .1, .16), l * .85); return mix(s, vec3(.012, .12, .42), a * .92); }
  if (k == 7) { // 掛け時計（pは時刻。8.33＝8時20分）
    if (n.z > -.5) return vec3(.1); float r = length(u), R = h.x, an = atan(u.x, u.y), hd = p / 12. * 2. * PI, md = fract(p) * 2. * PI;
    vec3 s = vec3(.9, .92, .93); if (r > R * .92) s = vec3(.1, .12, .15); float tk = abs(fract(an / (2. * PI) * 12. + .5) - .5) * R * .5; if (r > R * .72 && r < R * .84) s = mix(s, vec3(.05), ou(tk - .006, pm));
    s = mix(s, vec3(.03), ou(sBou(u, vec2(0.), vec2(sin(hd), cos(hd)) * R * .48, .009), pm)); return mix(s, vec3(.03), ou(sBou(u, vec2(0.), vec2(sin(md), cos(md)) * R * .7, .006), pm)); }
  if (k == 10) { float t = ue ? abs(u.x) : 1.; vec3 s = c * (.9 + .12 * mura(q * 40.)); if (t < .03) s *= 1.18; if (!ue && q.y > h.y * 2. - .07 && abs(u.x) < .03) s *= 1.15; if (!ue && sHako(u - vec2(.0, -.02), vec2(.09, .055), .004) < 0.) s = mix(s, vec3(.75), .75); return s; } // 段ボール
  if (k == 11) { // 扉（細いガラスの向こうに廊下の灯り）
    if (min(h.x - abs(u.x), h.y * 2. - q.y) < .035) return c * 1.22; if (sHako(u - vec2(h.x * .42, .32), vec2(.05, .42), .01) < 0.) { hikaru = vec3(.32, .4, .5); return vec3(.1); }
    if (sHako(u - vec2(-h.x * .7, -.08), vec2(.012, .11), .01) < 0.) return vec3(.65); return c; }
  if (k == 12) { hikaru = vec3(1.15, 1.02, .82) * 2.4; return vec3(.9); } // 手元の灯り
  if (k == 13) { float g = mura(vec2(u.x * 3. + 3., u.y * 46.)) * .5 + mura(vec2(u.x * 9., u.y * 130.)) * .5; return c * (.78 + .34 * g); } // 木
  if (k == 14) { // 引き出しの並ぶ棚
    if (ue) return c * .9; float dh = .335; vec2 g = vec2(q.x / .47, q.y / dh), f = fract(g) * vec2(.47, dh); vec3 s = c * (.94 + .1 * ha(ivec2(g), 51)); float w = min(min(f.x, .47 - f.x), min(f.y, dh - f.y)); s *= mix(.3, 1., smoothstep(.0, .008 + pm, w));
    if (sHako(f - vec2(.235, dh * .72), vec2(.055, .012), .006) < 0.) s *= .32; if (sHako(f - vec2(.235, dh * .45), vec2(.06, .022), .003) < 0.) s = vec3(.78); return s; }
  if (k == 17) { // 格子の窓（p：奥の明かり）
    if (n.z > -.5) return c; float t = .5 + .5 * smoothstep(.0, .3, p), g = ou(abs(mod(u.x + .1, .2) - .1) - .026, pm), y = ou(abs(abs(u.y) - h.y + .03) - .03, pm); g = max(max(g, y), ou(h.x - abs(u.x) - .05, pm)); hikaru = vec3(1.25, .86, .46) * p * (1. - g) * (.7 + .3 * smoothstep(-h.y, h.y, u.y)); return mix(vec3(.012, .016, .026), c, g * t); }
  if (k == 18) { float r = fract(u.x / .27), t = q.y / (h.y * 2.); return c * (.5 + .5 * sin(PI * r)) * (1.25 - .6 * t) * (q.y < .09 ? 1.7 : 1.); } // 瓦の屋根
  if (k == 16) { // 複合機
    if (!ue && n.z < -.5) { if (u.y > h.y - .1) return c * .35; if (abs(u.y + h.y * .1) < .006 || abs(u.y + h.y * .5) < .006) return c * .4; } if (ue && u.x > h.x * .3 && u.y < -h.y * .3) { hikaru = vec3(.12, .3, .6); return vec3(.05); } return c; }
  return c;
}

// ---- 天井の灯り（1＝横長 2＝奥へ続く線 3＝奥へ並ぶ 4＝四角）。boke＝縁のぼかし ----
float tomoshibi(vec2 p, int tomo, float retsu, float W, float boke, out float d){
  float dz = tomo == 4 ? 1.9 : tomo == 3 ? 1.5 : 1.35, cw = W * 2. / retsu; vec2 w = tomo == 2 ? vec2(.075, dz * .5) : tomo == 3 ? vec2(.075, dz * .5 - .22) : tomo == 4 ? vec2(.3) : vec2(min(.58, cw * .36), .13);
  vec2 l = vec2((fract((p.x + W) / cw) - .5) * cw, (fract(p.y / dz + .12) - .5) * dz); d = sHako(l, w, .004); return clamp(.5 - d / boke, 0., 1.);
}
// 長い部屋では、区切りごとに明かりが違う
float gOx = 1.; // 窓の幅の半分（m）
float akaru(float x, float L){ if (uKugiri < .5) return L; float u = (x + gOx) / (2. * gOx) * 4., s = uKukaku[0]; for (int i = 1; i < 4; i++) s += (uKukaku[i] - uKukaku[i - 1]) * smoothstep(float(i) - .22, float(i) + .22, u); return s * L; }

// 階段の側板と手すり（1枚の板から、すき間を抜く）。d＝下りる向き
bool tesuri(vec2 u, vec3 h, float d, float pm){ float k = h.y * 2. - 1.3, y = u.y - (-u.x * d * k / (h.x * 2.) - .35), b = abs(fract(u.x / .28 + .5) - .5) * .28; // y＝踏み面からの高さ
  return !(abs(y + .16) < .17 || abs(y - .92) < max(.024, pm * .8) || y > 0. && y < .92 && b < max(.0075, pm * .45)); }
vec2 gPx; vec3 sora(vec2 px);

// ---- 部屋の中 ----
// q＝ガラスの上の位置（m。xは部屋の中央が0、yは床が0） s＝奥へ1m進むごとのずれ kyo＝目からガラスまで（m）
vec3 heya(vec2 q, vec2 s, vec4 a, vec4 b, float W, float pm, float kyo, ivec2 id){
  int gyo = int(a.z); bool ura = fract(a.z) > .25; if (ura) { q.x = -q.x; s.x = -s.x; }
  float L = a.x, E = a.y, H = uKabeP.w, T = fract(b.z) * 1.25; // T＝手元の灯り
  vec4 b0 = texelFetch(uHeya, ivec2(0, gyo), 0), b1 = texelFetch(uHeya, ivec2(1, gyo), 0), b2 = texelFetch(uHeya, ivec2(2, gyo), 0), b3 = texelFetch(uHeya, ivec2(3, gyo), 0);
  float D = b0.x; int nb = int(b0.y), ni = int(b0.z), tomo = int(b0.w);
  vec3 iro = mix(vec3(1.10, .98, .78), vec3(1.23, .99, .61), b.x);
  vec3 ro = vec3(q, 0.), rd = vec3(s, 1.); rd.x += abs(rd.x) < 1e-4 ? 1e-4 : 0.; rd.y += abs(rd.y) < 1e-4 ? 1e-4 : 0.;
  // 壁・天井・床・突き当たり
  float t = D; vec3 n = vec3(0., 0., -1.); float tx = ((rd.x > 0. ? W : -W) - ro.x) / rd.x, ty = ((rd.y > 0. ? H : 0.) - ro.y) / rd.y;
  if (tx < t) { t = tx; n = vec3(-sign(rd.x), 0., 0.); } if (ty < t) { t = ty; n = vec3(0., -sign(rd.y), 0.); }
  // 家具（箱）
  int atari = -1; vec3 lp = vec3(0.), hh = vec3(0.); int kind = 0;
  for (int i = 0; i < nb; i++) {
    vec4 A = texelFetch(uHeya, ivec2(4 + i * 3, gyo), 0), B = texelFetch(uHeya, ivec2(5 + i * 3, gyo), 0); vec3 o1 = ro - A.xyz, d1 = rd;
    if (B.w != 0.) { float cs = cos(B.w), sn = sin(B.w); mat2 m = mat2(cs, sn, -sn, cs); o1.xz = m * o1.xz; d1.xz = m * d1.xz; }
    vec3 iv = 1. / d1, k = abs(iv) * B.xyz, m0 = -iv * o1, t1 = m0 - k, t2 = m0 + k; float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
    if (tn < tf && tn > 0. && tn < t) { int kk = int(A.w); vec3 nn = -sign(d1) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz), l0 = o1 + d1 * tn; if (kk == 7 && length(l0.xy) > B.x) continue; if (kk == 19 && tesuri(l0.xy, B.xyz, texelFetch(uHeya, ivec2(6 + i * 3, gyo), 0).w, pm * (1. + tn / kyo))) continue; t = tn; atari = i; n = nn; lp = l0; hh = B.xyz; kind = kk; }
  }
  vec3 p = ro + rd * t, c, hk = vec3(0.); float pz = pm * (1. + t / kyo), La = akaru(p.x, L), dd; bool tenjo = false, no = uKabeP.z < -.5; // no＝外の景色
  if (atari >= 0) { vec4 C = texelFetch(uHeya, ivec2(6 + atari * 3, gyo), 0); c = omote(kind, lp, hh, n, C.rgb, C.w, pz, id, hk); if (kind != 17 && (kind != 3 || C.w >= 0.)) hk *= max(La, T); }
  else if (no && n.y < .5) { c = vec3(0.); hk = sora(gPx) / uHikari.x; }
  else if (n.y < -.5) { // 天井：目地と、埋め込みの灯り
    tenjo = true; c = vec3(.62, .65, .68); vec2 g = abs(fract(vec2(p.x + .3, p.z) / .6) - .5) * .6; if (uKomaka > .5) c *= 1. - .20 * ou(.3 - max(g.x, g.y) - .005, pz);
    float hi = tomoshibi(p.xz, tomo, b1.w, W, pz * 1.4, dd); c *= 1. + .55 * exp(-max(dd, 0.) * 5.); if (uKomaka > .5 && tomo != 2) hi *= .84 + .16 * smoothstep(0., .012, abs(mod(p.z, .062) - .031) - .004);
    float Lk = uKugiri < .5 ? L : uKukaku[clamp(int((p.x + gOx) / (2. * gOx) * 4.), 0, 3)] * L; hk = (vec3(3.2) * Lk + vec3(.16, .3, .62) * E * 1.5) * hi * iro; c = mix(c, vec3(.3), hi); }
  else if (no) c = b3.rgb * (p.z > 3.1 ? 1. - .25 * step(abs(fract(p.x / .9) - .5), .012) : .55) * (abs(p.z - 3.1) < .09 ? 1.9 : 1.) * (.8 + .4 * mura(p.xz * 9.)) * (p.z > 7. ? .12 : 1.); // 車道と歩道
  else if (n.y > .5) c = b3.rgb * (.86 + .28 * mura(p.xz * 60.) * step(.5, uKomaka));
  else { c = abs(n.x) > .5 ? b1.rgb : b2.rgb; if (p.y < .075) c *= .55; }
  // 天井の灯りに照らされた明るさ
  float ue = max(n.y, 0.), sita = max(-n.y, 0.), tt = 1. - abs(n.y), e = ue * .90 + tt * (.31 + .46 * smoothstep(0., H, p.y)) + sita * .30;
  e *= 1. - .34 * tt * exp(-p.y * 4.5) * step(float(atari), -.5); e *= 1. - .30 * exp(-(W - abs(p.x)) * 3.4) * (1. - abs(n.x)); e *= 1. - .30 * exp(-(D - p.z) * 2.6) * (1. - abs(n.z)); e *= 1. - .22 * tt * exp(-(H - p.y) * 7.);
  if (atari < 0 && tt > .5) e *= 1. + .22 * smoothstep(1.1, H, p.y) * (abs(n.x) > .5 ? cos(p.z * PI * 2. / 1.35 + 2.4) : tomo == 2 ? 0. : -cos((p.x + W) / (W * 2. / b1.w) * PI * 2.)); // 灯りの下の壁だけ少し明るい
  if (uKomaka > .5 && n.y > .5) { // 物の落とす影
    for (int i = 0; i < nb; i++) { if (i == atari) continue; vec4 A = texelFetch(uHeya, ivec2(4 + i * 3, gyo), 0), B = texelFetch(uHeya, ivec2(5 + i * 3, gyo), 0); if (A.y + B.y < p.y + .012) continue; float up = max(A.y - B.y - p.y, 0.); vec2 d2 = p.xz - A.xz; if (B.w != 0.) { float cs = cos(B.w), sn = sin(B.w); d2 = mat2(cs, sn, -sn, cs) * d2; } vec2 d = abs(d2) - B.xz; float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.), r = .05 + up * .5; e *= 1. - .78 / (1. + up * 1.1) * smoothstep(r, -r * .7, sd); }
    if (atari < 0) for (int i = nb; i < nb + ni; i++) { vec4 A = texelFetch(uHeya, ivec2(4 + i * 3, gyo), 0); if (A.y > .1) continue; vec2 d = (p.xz - A.xz) * vec2(1., 1.5); e *= 1. - .62 * exp(-dot(d, d) * 8.); } }
  if (!no && n.y > .5 && (atari < 0 || kind == 13)) { // 床と木の天板に、天井の灯りがうすく映る
    float up = (H - p.y) / max(-rd.y, .02); vec2 r = p.xz + rd.xz * up; if (abs(r.x) < W && r.y < D) { float f = tomoshibi(r, tomo, b1.w, W, .10 + up * .10, dd), fr = .035 + .5 * pow(1. - clamp(-rd.y / length(rd), 0., 1.), 4.); hk += iro * f * fr * (atari < 0 ? .85 : .5) * akaru(r.x, L); } }
  vec3 machi = no ? vec3(.074, .120, .208) * uHikari.w * (.3 + .7 * max(dot(n, vec3(-.45, .62, -.64)), 0.)) : vec3(.013, .027, .058) * uHikari.w * uYami * exp(-p.z * .5) * (.35 + .65 * tt); // 消えた部屋にも、窓からの街の光がうすく入る
  vec3 te = vec3(0.); if (T > .001) { vec3 l = vec3(b2.w, 1.06, b3.w) - p; float r2 = dot(l, l); te = vec3(1.18, 1.0, .74) * T * (.25 + .75 * max(dot(n, l) / sqrt(r2), 0.)) * 1.15 / (.5 + r2 * 1.5); }
  vec3 moya = iro * vec3(.40, .46, .52) * La; vec3 col = mix(c * (iro * La * e * b.w + te + machi) + hk, moya, no ? 0. : 1. - exp(-t * .018)); // 奥ほど空気の厚みで白む
  // 人・椅子・植木（奥から順に重ねる）
  for (int i = nb; i < nb + ni; i++) {
    vec4 A = texelFetch(uHeya, ivec2(4 + i * 3, gyo), 0); if (A.z > t) continue; vec4 B = texelFetch(uHeya, ivec2(5 + i * 3, gyo), 0); vec2 u = (ro.xy + rd.xy * A.z - A.xy) / B.x; u.x *= B.y; vec4 o = kage(u, int(A.w), pm * (1. + A.z / kyo) / B.x); if (o.a < .004) continue;
    vec4 C = texelFetch(uHeya, ivec2(6 + i * 3, gyo), 0); vec3 kc = pow(o.rgb / o.a, vec3(2.2)) * C.rgb; float La2 = akaru(A.x, L); vec3 l = vec3(b2.w, 1.06, b3.w) - vec3(A.x, A.y + u.y * B.x, A.z);
    col = mix(col, mix(kc * (iro * La2 * b.w * 1.06 + vec3(1.18, 1., .74) * T * .8 / (.4 + dot(l, l) * 1.6) + vec3(.016, .036, .08) * uHikari.w * uYami * (no ? .9 : exp(-A.z * .5))), moya, 1. - exp(-A.z * .018)), o.a * C.w); }
  return col * uHikari.x;
}

// ---- 夜空と山 ----
vec3 sora(vec2 px){
  float h = uKu.w * .5 + (uSora.z - uCam.y) * uCam.z - px.y, zz = pow(uCam.z, .16), K = uKu.w; // h＝地平からの高さ
  vec3 ue = vec3(.0036, .0072, .0156), st = vec3(.0090, .0202, .0476); vec3 c = mix(ue, st, exp(-max(h, 0.) / (K * .23)));
  c *= 1. + .22 * (mura3(vec2(px.x * .0016 + 3., px.y * .0052)) - .5) * smoothstep(0., 90., h);
  float x = ((px.x - uKu.z * .5) / zz + uKu.z * .5) * .0021 * (uKu.z < 700. ? 1.9 : 1.), Y = uSora.y * zz;
  float y1 = Y * (.55 + .5 * mura(vec2(x + 11., 1.)) + .16 * mura(vec2(x * 3.7, 5.)) + .03 * mura(vec2(x * 21., 9.))), y2 = Y * (.22 + .5 * mura(vec2(x * 1.4 + 31., 2.)) + .13 * mura(vec2(x * 4.9, 6.)) + .03 * mura(vec2(x * 27., 3.)));
  c = mix(c, vec3(.0058, .0132, .0325), ou(h - y1, 1.6)); c = mix(c, vec3(.0040, .0086, .0205), ou(h - y2, 1.3)); return c * uHikari.w;
}

// ---- 窓ガラスの映りこみ（背中側の空と街） ----
vec3 utsuri(vec2 s, ivec2 id){
  vec2 v = s + (vec2(ha(id, 61), ha(id, 62)) - .5) * vec2(.12, .10); vec3 c = mix(vec3(.0050, .0106, .0238), vec3(.0024, .0054, .0128), smoothstep(-.10, .50, v.y));
  return c * (.80 + .40 * mura(v * vec2(2.7, 4.3) + 9.)) * uHikari.w;
}

// ---- 1点の色（光の強さのまま） ----
vec3 ten(vec2 px){
  vec2 w = uCam.xy + (px - uKu.zw * .5) / uCam.z, s = (w - uCam.xy - uMe) / uCam.w * vec2(1., -1.); // s：奥へ進むごとのずれ（yは上向き）
  float kai = uKabeP.x, mp = uMasu.w / kai, pm = 1. / (mp * uCam.z * uBai * float(uSs)); // mp：1mが何pxか
  vec3 ishi = uIshi * uHikari.w;
  if (uSora.x > -1e4 && (w.y < uSora.x || w.x < uHaji.x || w.x > uHaji.y)) { if (w.y > uSora.x && w.x > uHaji.y && w.x < uHaji.y + uSora.w) return ishi * (.42 + .1 * step(.86, fract((w.y - uMasu.y) / uMasu.w))); return sora(px); }
  gPx = px; vec2 g = (w - uMasu.xy) / uMasu.zw; ivec2 id = ivec2(floor(g)), ic = clamp(id, ivec2(0), uKazu - 1); vec2 f = g - vec2(ic), m = vec2((f.x - .5) * uMasu.z / mp, (1. - f.y) * kai - uKabeP.y);
  float ox = uMasu.z / mp * .5 - uAna.x; gOx = ox; bool naka = id.x >= 0 && id.y >= 0 && id.x < uKazu.x && id.y < uKazu.y;
  vec4 a = texelFetch(uMado, ic, 0), b = texelFetch(uMado, ic + ivec2(0, uKazu.y), 0);
  if (uKabeP.z < -.5) return heya(m, s, a, b, uYoko, pm, uCam.w / mp, id);
  // 外壁：石の肌、階ごとの目地、窓からもれる光
  vec2 nu = g / vec2(uKazu); float hk0 = uSora.x > -1e4 ? 1. : smoothstep(0., 110., px.y) * smoothstep(0., 110., uKu.w - px.y) * smoothstep(0., 190., w.x - uHaji.x) * smoothstep(0., 190., uHaji.y - w.x), ni = texture(uNiji, nu).r * hk0, nt = texture(uNiji, nu + vec2(0., .5) / vec2(uKazu)).r * hk0; // 場面の上下の端では、もれ光を消して隣とつなぐ
  bool soto = uSora.x > -1e4; // 空の見える棟と、壁だけの場面
  float hada = soto ? .88 + .24 * mura(w * mp * .02 + 40.) : .93 + .14 * mura3(w / mp * 2.3 + 9.); hada *= .93 + .14 * mura(w * uCam.z * uBai * .7); vec3 kb = ishi * hada;
  if (soto) { kb *= 1. - .30 * ou(abs(m.y - (uAna.z + .30)) - .012, pm * 1.5); kb *= 1. + .55 * ou(abs(m.y - uAna.z - .035) - .03, pm); } // 横の帯の上端に細い光
  if (soto) kb *= 1. + 1.1 * ou(abs(w.y - uSora.x - .8) - .8, 1. / (uCam.z * uBai)); // 屋上の縁
  kb += vec3(1., .82, .58) * (ni * .030 + nt * .012) * uHikari.y * hada;
  vec2 dd = vec2(abs(m.x) - ox, max(uAna.y - m.y, m.y - uAna.z)); float fuchi = length(max(dd, 0.)), nokoru = float(ic.y * uKazu.x + ic.x) == uDake.x ? 1. : 1. - uDake.y; if (naka || !soto) kb += vec3(1., .84, .61) * nokoru * akaru(m.x, a.x) * uHikari.y * (soto ? .15 * exp(-fuchi * 8.) : .10 * exp(-fuchi * 13.) + .026 * exp(-fuchi * 2.2) * smoothstep(-uKabeP.y, uAna.y, m.y) * smoothstep(kai - uKabeP.y, uAna.z, m.y));
  if (!naka) return kb;
  float ana = ou(dd.x, pm) * ou(dd.y, pm) * nokoru; if (ana < .002) return kb;
  // 窓の奥まり（抱き）：部屋の光を受ける
  float r = uAna.w, L = akaru(m.x, a.x), T = fract(b.z) * 1.25; vec2 m2 = m + s * r; vec3 c, hi = mix(vec3(1.10, .98, .78), vec3(1.23, .99, .61), b.x);
  float tx = s.x > 0. ? (ox - m.x) / s.x : s.x < 0. ? (-ox - m.x) / s.x : 1e3, ty = s.y > 0. ? (uAna.z - m.y) / s.y : s.y < 0. ? (uAna.y - m.y) / s.y : 1e3, td = max(min(tx, ty), 0.);
  if (td < r) { float k = td / r; bool yo = tx < ty; c = ishi * .62 + (vec3(.34, .40, .47) * hi * L + vec3(.20, .15, .09) * T * .5) * uHikari.x * (yo ? .30 : s.y > 0. ? .20 : .46) * (.25 + .75 * k * k); }
  else {
    // 窓枠と縦桟
    vec2 wk = vec2(ox - abs(m2.x), min(m2.y - uAna.y, uAna.z - m2.y)); float w0 = min(wk.x, wk.y) - .045; if (uKabeP.z > .5) { float n1 = uKabeP.z + 1., cw = ox * 2. / n1, mx = abs(fract((m2.x + ox) / cw + .5) - .5) * cw; w0 = min(w0, max(mx - .028, -(ox - abs(m2.x) - cw * .5))); }
    c = heya(m2, s, a, b, uYoko, pm, uCam.w / mp, id);
    // すだれ（1＝横の羽根 2＝幕）
    if (b.y > 0.) { vec2 z = m2 + s * .07; float shita = uAna.z - b.y * (uAna.z - uAna.y); if (z.y > shita) { vec3 bc = vec3(.0050, .0104, .0232) * uHikari.w; float su; if (b.z < 1.95) { float v = fract(z.y / .05); su = mix(smoothstep(0., .12, v) * smoothstep(.74, .62, v), .53, smoothstep(.010, .03, pm)); bc += vec3(.50, .56, .62) * hi * L * (.20 + .16 * v) * uHikari.x; } else { su = .9; bc += vec3(.52, .58, .62) * hi * L * uHikari.x * (.40 + .10 * smoothstep(uAna.y, uAna.z, z.y)); } c = mix(c, bc, su); } if (abs(z.y - shita) < .014) c = mix(c, vec3(.25, .28, .31) * (L * .5 + .02), .8); }
    c += utsuri(s, id) * (.85 + .7 * dot(s, s)) * uHikari.z;
    vec3 wc = vec3(.0070, .0125, .0240) * uHikari.w + vec3(.05, .06, .07) * L * hi * smoothstep(-.03, .0, w0); c = mix(wc, c, ou(-w0, pm));
  }
  return mix(kb, c, ana);
}
// 夜気ににじむ光（窓のまわりがうすく明るむ）
vec3 niji(vec2 px){ vec2 w = uCam.xy + (px - uKu.zw * .5) / uCam.z, u = (w - uMasu.xy) / uMasu.zw / vec2(uKazu); float so = max(max(-u.x, u.x - 1.), max(-u.y, u.y - 1.)); return vec3(.98, .74, .46) * texture(uNiji, clamp(u, vec2(0.), vec2(1.))).g * .5 * exp(-max(so, 0.) * 14.) * uHikari.y; }

vec3 iroai(vec3 c){ c *= 1.18; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }

// 明るい所ほど、電球の色に寄せる
vec3 denkyu(vec3 c){ return c * mix(vec3(1.), vec3(1.035, .985, .87), smoothstep(.20, .60, dot(c, vec3(.3, .59, .11)))); }

void main(){
  vec2 px = vec2(gl_FragCoord.x, uMen.y - gl_FragCoord.y) / uBai - uKu.xy; vec3 c = vec3(0.);
  for (int k = 0; k < uSs * uSs; k++) { vec2 j = (vec2(k % uSs, k / uSs) + .5) / float(uSs) - .5; vec2 q = px + j / uBai; vec3 v = ten(q) + (uSora.x > -1e4 ? niji(q) * .042 : vec3(0.)); v *= mix(1., 1. - uKurai.w, smoothstep(uKurai.x - uKurai.z, uKurai.x, q.y) * smoothstep(uKurai.y + uKurai.z, uKurai.y, q.y)); c += denkyu(iroai(v)); }
  c /= float(uSs * uSs); c += (ha(ivec2(gl_FragCoord.xy), 99) - .5) / 255. * 1.6; deru = vec4(c, 1.);
}`;
