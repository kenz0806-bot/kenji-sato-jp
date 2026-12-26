/* 窓の外の景色を描く。写真も外の部品も使わず、形は全部ここと mono*.js で作る。
   使い方
     var k = KESHIKI.hajimeru(要素, 値, {mado: 窓の要素を返す関数});   // WebGL2 が無いときは null
     k.tick(dt, t)     1コマ描く。 k.resize()  k.dispose()  k.kakinaosu() 次のコマを必ず描く
     k.nagare          手前の層が流れた量（px）。増やすと、いま見えている窓の景色が右へ流れる
     k.sueru(窓, px)   決めた構図から px だけずらして置く。 k.soe(窓) いまのずれ。 k.shaku(窓) 手前の層で 1m は何 px か
     k.moya(窓, 0〜1)  靄の濃さ
     k.youi(値)        先に色と形をそろえておく。 k.kaeru(値) 景色を替える
   窓（.mado .sukima）の景色は、その窓が画面の真ん中に来たとき、決めた構図になる。値の意味は kata/kimari.md の9 */
(function () {
  'use strict';
  var TEMAE = 50, YAMA = 5000, FUJI = 30000, ME = 9;   // 層までの距離と、目の高さ（m）
  var M_ = window.MONO, hash = M_.hash, kara = M_.kara;

  function hasamu(x, a, b) { return x < a ? a : x > b ? b : x; }
  function yuru(a, b, x) { x = hasamu((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function maze(a, b, t) { return [kara(a[0], b[0], t), kara(a[1], b[1], t), kara(a[2], b[2], t)]; }

  // 格子の値をなめらかにつなぐ。p と q は、横と縦の周期（つなぎ目を消す）
  function nami(x, y, p, q, s) {
    var X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    var a = ((X % p) + p) % p + s, b = ((X + 1) % p + p) % p + s, e = q ? ((Y % q) + q) % q : Y, f = q ? ((Y + 1) % q + q) % q : Y + 1;
    return kara(kara(hash(a, e), hash(b, e), u), kara(hash(a, f), hash(b, f), u), v);
  }
  function kasane(x, y, p, q, s, n) { var o = 0, a = .5, w = 0; for (var i = 0; i < n; i++) { o += a * nami(x, y, p, q, s + i * 57); w += a; a *= .5; x *= 2; y *= 2; p *= 2; q *= 2; } return o / w; }

  /* ── 時刻と季節の色 ── */
  var SORA = [ // 空の上・中・地平、光、遠くの空気
    ['#7f9ab0', '#b4c6cf', '#f1e7d8', [1.02, 1, .97], '#ccd5d6'],     // 朝
    ['#7397b3', '#afc8d4', '#e8eae4', [1.02, 1.01, .99], '#c6d5da'],  // 昼
    ['#8799ab', '#c2cac9', '#f1e0c8', [1.045, .99, .925], '#d6d3c8']]; // 夕の手前
  var TENKI = { // 天気の決まった日の空（値の sora で選ぶ）
    kumori: ['#9eacb3', '#c6cdcd', '#ebe7db', [.99, .985, .975], '#d0d5d2'], yuki: ['#93a5b2', '#c0ccd1', '#f0f0eb', [1, 1, 1], '#d5dcde'],
    natsu: ['#6592b3', '#a2c4d4', '#e7ede5', [1.03, 1.015, .98], '#c2d4d9'], aki: ['#7499b6', '#b8ccd2', '#f5e9d2', [1.04, 1, .95], '#d3d7d1'], kiri: ['#b6c1c4', '#d0d6d4', '#e7e5dc', [.99, .99, .98], '#d8dbd6'] };
  var CHI = { // 近くの地面：面の色4つ・畦・道・畝の影
    karita: ['#b3b09c', '#a0aa96', '#beb9a6', '#939f8e', '#cecbba', '#d6d4c8', '#748071'],
    sanae: ['#94ac8a', '#a3ba97', '#88a184', '#afc09f', '#bcc6a5', '#d3d2c3', '#61806a'],
    hatake: ['#a49d8f', '#b2a999', '#929f88', '#c0b8a2', '#c4c0ac', '#d5d1c3', '#6f6d63'],
    mizuta: ['#a0ab98', '#acb59d', '#93a28d', '#b6bba7', '#bcc1a9', '#d1cfc0', '#697c68'],
    cha: ['#64836a', '#718f73', '#5b7b62', '#7f9a7b', '#a8ad93', '#ccc8b6', '#3f5c4b'],
    yuki: ['#e3e7e5', '#edefeb', '#d8dfe0', '#e8eae6', '#cfd6d5', '#dbdeda', '#aebcc3'],
    kusa: ['#9da08b', '#aaab94', '#909884', '#b3b19a', '#c3c0a8', '#d2cdbc', '#6e7a66'],
    suna: ['#cfc7b4', '#d8d1bf', '#c5bda9', '#d4ccb9', '#bdba9f', '#dbd4c4', '#a0978a'],
    tanada: ['#b5a880', '#c3b68f', '#a5a17e', '#c9bd97', '#9ea787', '#d3cdba', '#827c5e'],
    machi: ['#999f98', '#a6aba3', '#8d958f', '#b0b1a8', '#b5b6aa', '#c5c4ba', '#717a77'] };
  var UNE = { karita: 1.5, cha: 1.9, hatake: 1.25, sanae: 1.1, tanada: 1.2, yuki: 3, suna: 7, kusa: 5 };   // 畝の間（m）
  var KI = { fuyu: ['#33464f', '#4f6163', '#82938c'], haru: ['#3a5551', '#587a64', '#98b086'], natsu: ['#2c4c46', '#486f57', '#7f9f74'], aki: ['#404b4b', '#6b6852', '#a8966d'] };
  // 中ほどに並ぶ物：[近い側・遠い側（m）, 間, 種, 立つ割合, 群れの幅, 群れの薄さ, 水があれば向こう岸へ]
  var NARABI = { kura: [200, 330, 19, 3, 1, 120, .3], hausu: [130, 330, 27, 10, 1, 130, .3], haza: [80, 260, 16, 11, 1, 90, .26], kaki: [90, 300, 13, 13, 1, 120, .26], kui: [70, 420, 15, 14, 1, 160, .32], ippongi: [105, 125, 190, 15, 1],
    sugi: [300, 520, 15, 6, 1, 260, .22, 1], take: [170, 340, 40, 7, .4], kouba: [430, 760, 84, 8, .34, 0, 0, 1], entotsu: [520, 820, 260, 9, .5, 0, 0, 1], biru: [430, 900, 17, 12, 1, 330, .22, 1], hayashi: [430, 860, 21, 4, 1, 240, .36, 1] };

  /* ── 山を彫る ──
     土地の高さを、窓に近い側から積んでいき、画素ごとに見えている所の値を面積で平均する。
     出力の4つの値：日の当たり・遠さか高さ・雪か高さ・山のある割合 */
  function horu(w, h, n, f) {
    var o = new Uint8Array(w * h * 4), q = new Float32Array(4), m = new Float32Array(4), S = new Float32Array(h * 4), x, y, i, j, k;
    for (x = 0; x < w; x++) {
      S.fill(0); var ue = h, aru = false;
      for (i = 0; i < n; i++) {
        f(x, i, q); var yy = Math.max(0, h - q[0] * h);
        if (yy < ue) {
          var mae = aru ? h - m[0] * h : h, sa = Math.max(.001, mae - yy);
          for (y = Math.floor(yy); y < ue; y++) {
            var a = Math.max(y, yy), b = Math.min(y + 1, ue), c = b - a; if (c <= 0) continue;
            var t = aru ? hasamu((mae - (a + b) / 2) / sa, 0, 1) : 1; k = y * 4;
            for (j = 0; j < 3; j++) S[k + j] += c * kara(m[j + 1], q[j + 1], t); S[k + 3] += c;
          }
          ue = yy;
        }
        m.set(q); aru = true; if (ue <= 0) break;
      }
      var saki = -1;
      for (y = 0; y < h; y++) { k = y * 4; if (S[k + 3] > .002) { if (saki < 0) saki = y; i = (y * w + x) * 4; for (j = 0; j < 3; j++) o[i + j] = hasamu(S[k + j] / S[k + 3], 0, 1) * 255; o[i + 3] = Math.min(1, S[k + 3]) * 255; } }
      // 空との境で色がにごらないように、同じ値を少し上まで広げる
      if (saki > 0) for (y = Math.max(0, saki - 4); y < saki; y++) { i = (y * w + x) * 4; k = (saki * w + x) * 4; o[i] = o[k]; o[i + 1] = o[k + 1]; o[i + 2] = o[k + 2]; }
    }
    return { w: w, h: h, d: o };
  }

  // 遠くの山なみ。尾根がひだになって、手前へ下りてくる。横はつなぎ目なし
  function yamanami(tane) {
    var W = 512, D = 130, H = new Float32Array(W * D), s = tane * 101 + 7, x, z, i, takai = 0;
    for (z = 0; z < D; z++) for (x = 0; x < W; x++) {
      var u = x / W, t = z / D, v = 0, a = 1, w = 0, yure = kasane(u * 4, t * 3, 4, 0, s + 9, 2) - .5, X = u * 8 + yure * .8, Z = t * 4.6, P = 8;
      for (i = 0; i < 5; i++) { var r = 1 - Math.abs(nami(X, Z, P, 0, s + i * 71) * 2 - 1); v += r * r * a; w += a; a *= i < 2 ? .5 : .36; X *= 2; Z *= 1.7; P *= 2; }
      var oo = nami(u * 5, t * 2.4, 5, 0, s + 400), e = yuru(.03, .5, t) * (.35 + .8 * oo);
      H[z * W + x] = v / w * e * 1.1 + e * .2;
    }
    function at(x, z) { x = (x % W + W) % W; var X = x | 0, a = x - X, Z = Math.min(D - 2, z | 0), b = Math.min(1, z - Z), Y = (X + 1) % W; return kara(kara(H[Z * W + X], H[Z * W + Y], a), kara(H[Z * W + W + X], H[Z * W + W + Y], a), b); }
    function mie(k, t) { return k / (.55 + t * .62); }
    for (z = 0; z < D; z++) for (x = 0; x < W; x++) takai = Math.max(takai, mie(H[z * W + x], z / D));
    var N = 170; return horu(2048, 256, N, function (x, i, q) {
      var t = i / (N - 1), X = x / 4, z = t * (D - 2), k = at(X, z), dx = at(X + 1.5, z) - at(X - 1.5, z), dz = at(X, Math.min(D - 2, z + 1.5)) - at(X, Math.max(0, z - 1.5));
      q[0] = mie(k, t) / takai * .97; q[1] = .56 - dx * 3.1 + dz * 1.5; q[2] = t; q[3] = k / .9;
    });
  }

  // 富士。長い裾と、浅い沢と、右の肩
  function fuji() {
    var w = 1536, h = 300, N = 200, o, haba = 26, kyo = 30, G = new Float32Array(w * N), Z = new Float32Array(N), i, x;
    function takasa(x, z) { // km
      var r = Math.hypot(x, z), f = Math.atan2(z, x) / 6.2832 + .5, y = 3.86 * Math.exp(-r / 7.3);
      var n1 = nami(f * 30, r * .16, 30, 0, 3), n2 = nami(f * 60 + n1 * 1.2, r * .4, 60, 0, 9), tn = Math.abs(n1 * 2 - 1) * .62 + Math.abs(n2 * 2 - 1) * .38;
      y -= (1 - tn) * .23 * yuru(.3, 1.5, r) * (1 - yuru(4, 11, r));                                         // 沢
      y = Math.min(y, 3.70 + .08 * nami(f * 9, 1, 9, 0, 21) - yuru(.34, 0, r) * .16);                        // 平らな頂
      var a = Math.hypot(x - 2.75, (z + .9) * .8); y += .17 * Math.exp(-a * a / .30);                        // 右の肩
      return y;
    }
    for (i = 0; i < N; i++) { Z[i] = kara(-15, 1.9, Math.pow(i / (N - 1), .7)); var kz = (kyo + Z[i]) / kyo; for (x = 0; x < w; x++) G[i * w + x] = takasa(((x + .5) / w - .5) * haba * kz, Z[i]); }
    o = horu(w, h, N, function (x, i, q) {
      var kz = (kyo + Z[i]) / kyo, X = ((x + .5) / w - .5) * haba * kz, a = Math.max(0, x - 2), b = Math.min(w - 1, x + 2), i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1), k = G[i * w + x];
      var dx = (G[i * w + b] - G[i * w + a]) / ((b - a) / w * haba * kz), dz = (G[i1 * w + x] - G[i0 * w + x]) / (Z[i1] - Z[i0]), l = 1 / Math.sqrt(1 + dx * dx + dz * dz), r = Math.hypot(X, Z[i]);
      var sakai = 2.36 + (nami((Math.atan2(Z[i], X) / 6.2832 + .5) * 64, r * .7, 64, 0, 31) - .5) * .9 - hasamu(-dx, -.4, .4) * .28 + (hasamu(-dx, -.3, .3) > 0 ? 0 : .04);   // 雪の下の端は、沢にそって下がる
      q[0] = (k - .02) / kz / 3.86; q[1] = (-dx * .80 + dz * .34 + .50) * l * .94 + .05; q[2] = k / 3.8; q[3] = yuru(sakai - .1, sakai + .1, k);
    });
    // 刷毛で一度ならす。沢のふちの、細かい切れ切れを消す
    [4, w * 4].forEach(function (s) { var a = o.d.slice(), j, n = a.length - s; for (j = s; j < n; j++) if (j % 4 !== 3 && a[(j | 3)] > 250 && a[(j | 3) - s] > 250 && a[(j | 3) + s] > 250) o.d[j] = (a[j - s] + a[j] * 2 + a[j + s]) / 4; });
    return o;
  }

  /* ── 紙と版木 ── 赤＝雲や水のむら、緑＝紙の粒、青＝横に走る木目、透明度＝別のむら */
  function kamime() {
    var n = 256, a = new Uint8Array(n * n * 4), x, y;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var k = (y * n + x) * 4, moku = Math.sin(kasane(x / 64, y / 21.34, 4, 12, 301, 4) * 44 + y * .1473) * .5 + .5;
      a[k] = kasane(x / 32, y / 32, 8, 8, 11, 4) * 255; a[k + 1] = (hash(x + 7, y + 3) * .68 + hash(x >> 1, (y >> 1) + 900) * .32) * 255;
      a[k + 2] = (moku * .55 + nami(x / 16, y, 16, 256, 77) * .45) * 255; a[k + 3] = kasane(x / 32, y / 32, 8, 8, 555, 4) * 255;
    }
    return a;
  }

  /* ── 刷る ── */
  var ATAMA = '#version 300 es\nprecision highp float;precision highp int;\n';
  var V_ZEN = ATAMA + 'in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var KYOTSU = ATAMA + `
    uniform vec2 uRes; uniform float uR,uH,uF,uN,uT,uCx,uSh,uMe,uSita; uniform vec3 uS0,uS1,uS2,uKu,uHi; uniform sampler2D uNz; out vec4 o;
    float sat(float x){return clamp(x,0.,1.);}
    vec2 basho(){return vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uR;}
    // 空。上から地平へ、二度ぼかす。境は、版木の目にそってわずかに揺れる
    vec3 sora(vec2 p){
      float v=1.-(uH-p.y)/uSh; v+=(texture(uNz,vec2(p.x/1900.,p.y/330.)).b-.5)*.05;
      vec3 c=mix(uS0,uS1,smoothstep(.0,.64,v)); c=mix(c,uS2,smoothstep(.46,1.02,v)); return c*mix(.93,1.,smoothstep(-.02,.2,v));
    }
  `;
  // 遠く：空・雲・富士・山なみ・谷
  var F_TOKU = KYOTSU + `
    uniform sampler2D uFuji,uYama; uniform vec4 uFj,uYm,uTn; uniform float uKumo,uSumi,uKasumi,uTane,uMoya; uniform vec3 uY0,uY1,uKi;
    float dan(float x,float b){float w=fwidth(x)*.8+.013;return smoothstep(b-w,b+w,x);}
    void main(){
      vec2 p=basho(); vec3 c=mix(sora(p),mix(uKu,uS1,.3),uMoya*.55); float h=uH-p.y;
      // 雲。横にたなびく面。上のふちは切れて、下はぼける
      if(h>0.&&uKumo>0.){
        float y=h/uSh, x=p.x+uN*${(TEMAE / FUJI).toFixed(6)}+uTane*377., yure=texture(uNz,vec2(x/1100.,y*.8+.6)).a-.5;
        float n=texture(uNz,vec2(x/2300.+uT/9000.,y*1.15+yure*.12+.13)).r*.68+texture(uNz,vec2(x/640.+uT/5200.,y*5.+.4)).a*.32;
        float k=n-(.695-.17*uKumo), men=smoothstep(0.,.016,k)*smoothstep(.10,.36,y)*smoothstep(1.02,.7,y);
        c=mix(c,mix(uS2,vec3(.99,.98,.95),.6),men*(.22+.40*smoothstep(0.,.10,k))*(1.-uMoya*.7));
      }
      // 富士
      if(uFj.w>0.){
        vec2 q=vec2((p.x-uFj.x)/uFj.y+.5,h/uFj.z);
        if(q.x>0.&&q.x<1.&&q.y>-.02&&q.y<1.02){
          vec4 t=texture(uFuji,vec2(q.x,1.-clamp(q.y,.002,1.))); float m=(texture(uNz,vec2(p.x/90.,p.y/41.)).r-.5)*.08, hi=t.r+m, a=dan(hi,.40), b=dan(hi,.62);
          vec3 yama=mix(uY0*.95,uY0*1.06,a); yama=mix(yama,mix(uY0,uY1,.40),b);
          vec3 yuki=mix(mix(uS0,uS1,.62),mix(vec3(.985,.978,.955),uS2,.22),a); yuki=mix(yuki,vec3(.995,.988,.965),b*.75);
          vec3 f=mix(yama,yuki,smoothstep(.45,.64,t.b+m)); float T=uSumi*mix(.30,.96,smoothstep(-.02,.62,q.y));
          c=mix(c,mix(mix(c,uKu,.3),f,T),t.a*smoothstep(0.,.08,q.x)*smoothstep(1.,.92,q.x));
        }
      }
      // 山なみ。奥ほど淡く、ふもとは靄に沈む
      if(uYm.z>1.){
        vec2 q=vec2((p.x+uN*${(TEMAE / YAMA).toFixed(5)})/uYm.y+uYm.x,h/uYm.z);
        if(q.y>-.02&&q.y<1.){
          vec4 t=texture(uYama,vec2(q.x,1.-clamp(q.y,.004,1.))); float m=(texture(uNz,vec2((p.x+uN*${(TEMAE / YAMA).toFixed(5)})/70.,p.y/36.)).r-.5)*.07, hi=t.r+m, a=dan(hi,.44), b=dan(hi,.66);
          vec3 f=mix(uY0*.84,mix(uY0,uY1,.24),a); f=mix(f,mix(uY0,uY1,.56),b*.8); f=mix(f,mix(vec3(.80,.85,.88),vec3(.97,.97,.955),a),uYm.w*dan(t.b+(hi-.5)*.5+m,.56));
          float T=mix(.88,.40,smoothstep(.05,.9,t.g))*mix(.6,1.,uSumi)*mix(.34,1.,smoothstep(.02,.42,t.b)); c=mix(c,mix(uKu,f,T),t.a);
        }
      }
      // 谷。両側から、近い尾根が寄ってくる。木の生えた面
      if(uTn.x>1.){
        float x=(p.x-uTn.y)/uTn.z, e=smoothstep(.02,1.,abs(x)); e=(.02+e*(.70+.30*texture(uNz,vec2(p.x/1400.,.41)).r))*(x<0.?1.:.72); vec2 q=vec2((p.x+uN*.0333)/(uTn.z*4.2)+uTn.w,h/(uTn.x*e));
        if(q.y>-.04&&q.y<1.){
          vec4 t=texture(uYama,vec2(q.x,1.-clamp(q.y,.004,1.))); float ki=texture(uNz,vec2((p.x+uN*.0333)/92.,p.y/50.)).r-.5, hi=t.r+ki*.62+.03, a=dan(hi,.43), b=dan(hi,.67);
          vec3 f=mix(uKi*.92,mix(uKi,uY1,.2),a); f=mix(f,mix(uKi,uY1,.42),b*.8); c=mix(c,mix(uKu,f,mix(.42,.9,uSumi)*mix(.45,1.,smoothstep(0.,.4,q.y*e))),smoothstep(.3,.6,t.a+ki*.6));
        }
      }
      c=mix(c,uKu,uKasumi*exp(-max(h,0.)/(uSh*.04))); o=vec4(c,1.);
    }`;
  // 地面と水
  var F_JIMEN = KYOTSU + `
    uniform sampler2D uA; uniform vec3 uC[7],uYi; uniform vec4 uMz,uKw; uniform float uVx,uUne,uShimo,uBu,uKuki,uHaba,uOku,uUmi,uSu;
    // 周期1・幅 w の帯を、画素の幅 f でならす
    float obi(float x,float w,float f){f=max(f,1e-4);float a=x-f*.5,b=x+f*.5;return sat((floor(b)*w+min(fract(b),w)-floor(a)*w-min(fract(a),w))/f);}
    float kuji(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
      vec2 p=basho(), uv=gl_FragCoord.xy/uRes; vec3 c=texture(uA,uv).rgb; float y=p.y-uH;
      if(y>0.){
        float d=uF*uMe/max(y,.35), px=d/uF, py=d*d/(uF*uMe), xr=(p.x-uCx)/uF;                  // 距離、1画素の幅と奥行き
        float X=xr*d-uN*${TEMAE}./uF, s=(uVx-uCx)/uF, cs=inversesqrt(1.+s*s), u=(X-s*d)*cs, v=(X*s+d)*cs;   // 畝の向きにそろえた座標
        float fu=(px*(1.+uBu)+abs(xr-s)*py)*cs, fv=(py+abs(s)*px*(1.+uBu))*cs, T=exp(-d/uKuki);
        float mura=texture(uNz,vec2(u/47.,v/61.)).r, suji=texture(uNz,vec2(u/2.6,v/83.)+.3).a, chika=sat(1.-fu/2.6);
        // 田の区画
        vec2 id=vec2(floor(u/uHaba),floor(v/uOku)); float r=kuji(id+17.);
        vec3 g=r<.36?uC[0]:r<.6?uC[1]:r<.82?uC[2]:uC[3]; g=mix(g,(uC[0]+uC[1]+uC[2]+uC[3])*.25,smoothstep(uHaba*.2,uHaba,fu)*.8); g*=1.+(mura-.5)*.12+(suji-.5)*.12*chika;
        // 畝。影の筋と、その右に日の当たる筋。近くでは扇のように開く
        float hama=1.-uUmi, ko=sat(1.3-fu/uUne*1.35), tsuyo=mix(.26,.86,step(.28,kuji(id+3.)))*(1.-.72*uUmi), une=obi(u/uUne,.34,fu/uUne), hikari=obi(u/uUne-.38,.26,fu/uUne);
        g=mix(g,uC[6],(une*.42*ko+.12*(1.-ko))*tsuyo); g=mix(g,uC[4],hikari*.42*ko*tsuyo);
        // 霜。畝にそって、筋に残る
        g=mix(g,vec3(.90,.913,.90),uShimo*.62*hama*smoothstep(.47,.62,texture(uNz,vec2(u/1.9,v/64.)+.7).r)*step(.3,kuji(id+8.))*sat(1.-fu/3.2));
        // 畦と、その影
        float az=obi(u/uHaba+.6/uHaba,1.2/uHaba,fu/uHaba), ay=obi(v/uOku+.6/uOku,1.2/uOku,fv/uOku), ka=obi(u/uHaba+1.3/uHaba,.7/uHaba,fu/uHaba), kb=obi(v/uOku-.6/uOku,.7/uOku,fv/uOku);
        g=mix(g,uC[6],max(ka,kb)*.62*hama); g=mix(g,uC[4],max(az,ay)*.9*hama);
        // 奥へ続く道と、細い水路
        float w4=uHaba*4., mi=obi(u/w4+.02,3./w4,fu/w4), mk=obi(u/w4+.02+4.4/w4,1.5/w4,fu/w4), ms=obi(u/w4+.02+3.7/w4,.7/w4,fu/w4);
        g=mix(g,uC[6],ms*.7*hama); g=mix(g,uC[5],mi*.92*hama); g=mix(g,mix(uS1,uS2,.35),mk*.9*hama);
        // 水ぎわは、草の土手
        if(uMz.y>0.){float k=smoothstep(uMz.x+2.,uMz.x-6.,d)*(1.-uUmi); vec3 e=mix(uC[1],uC[6],.34)*(1.+(suji-.5)*.3+(mura-.5)*.2); g=mix(g,e,k);}
        g*=uHi; g=mix(uKu,g,T);
        // 水：奥へのびる川（uKw）と、横にひろがる水（uMz）
        float w=0.;
        if(uKw.y>0.){
          float xc=uKw.x+sin(d/uKw.z)*uKw.w*smoothstep(50.,420.,d), e=abs(u-xc)-uKw.y*.5+(texture(uNz,vec2(v/90.,.3)).r-.5)*min(5.,d*.02);
          vec3 kawara=mix(uKu,mix(uC[5],vec3(.86,.855,.83),.5)*uHi,T), kusa=mix(uKu,uC[6]*.92,T);
          g=mix(g,kusa,sat(.5+(9.-e)/(fu+.3))*.55); g=mix(g,kawara,sat(.5+(5.5-e)/fu)); g=mix(g,mix(kawara,kusa,.5),sat(.5+(.5-e)/fu)); w=sat(.5-e/fu);
        }
        if(uMz.y>0.){
          float ku=texture(uNz,vec2(X/260.,.2)).r-.5, k0=uMz.x*(1.+ku*.35), k1=uMz.y*(1.+ku*.18), a=sat(.5+(d-k0)/py), b=sat(.5+(k1-d)/py); w=max(w,a*b);
          if(uSu>0.){float sz=uSu*(1.+ku*.3), q=sat(1.-abs(d-sz)/(sz*.1))*smoothstep(.42,.55,texture(uNz,vec2(X/420.,.71)).r); w*=1.-smoothstep(.2,.5,q);}
          g=mix(g,mix(uKu,vec3(.86,.845,.79)*uHi,T),sat(1.-abs(d-k1*1.02)/(k1*.02+py))*.6); g=mix(g,uC[6]*.7,sat(1.-abs(d-k0)/(1.2+py))*(1.-a)*.8);
        }
        if(w>.001){
          float nd=d/7., n1=texture(uNz,vec2(X/300.+uT*.004,nd/8.+uT*.013)).r, n2=texture(uNz,vec2(X/118.-uT*.006,nd/2.6-uT*.02)).a, f2=sat(1.-py/26.), nn=n1*.6+n2*.4;
          vec2 q=vec2(p.x+(n2-.5)*10.*f2,uH-y*mix(1.,1.16,f2)-(nn-.5)*18.*f2); vec3 e=texture(uA,vec2(q.x*uR/uRes.x,1.-max(q.y,1.)*uR/uRes.y)).rgb;
          vec3 mz=e*vec3(.955,.97,.977); float kage=smoothstep(.555,.575,nn)*f2, hi=smoothstep(.40,.385,nn)*f2, mg=smoothstep(-.1,1.,p.x*uR/uRes.x);
          mz=mix(mz,mix(uYi,uS0,.62),kage*.34); mz=mix(mz,vec3(.985,.975,.94),hi*(.26+.42*mg)); mz=mix(mz,mix(uS1,uS0,.6),.16*sat(y/240.));
          if(uUmi>0.){mz=mix(mz,mix(uS0,vec3(.27,.41,.51),.46),.56*smoothstep(0.,60.,y)+.2); mz=mix(mz,vec3(.96,.955,.925),hi*.34);}
          g=mix(g,mz,w);
        }
        g=mix(g,g*vec3(.86,.89,.90),smoothstep(.45,1.1,y/(uSita-uH)));                          // いちばん手前は、濃くぼかす
        c=mix(uKu,g,smoothstep(-1.,3.,y)*.5+.5);
      }
      o=vec4(c,1.);
    }`;
  // 立っている物と線。速いときは、横の筋になって流れる
  var V_MONO = ATAMA + `in vec2 aP,aU; in vec4 aK,aC; in vec2 aE; uniform vec2 uRes; uniform float uR; out vec2 vU; out vec4 vK,vC; out vec2 vE;
    void main(){vU=aU;vK=aK;vC=aC;vE=aE;vec2 q=aP*uR/uRes*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
  var KUJI = 'float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}';
  var F_MONO = ATAMA + `in vec2 vU; in vec4 vK,vC; in vec2 vE; uniform sampler2D uTx; uniform vec3 uKu,uHi; uniform float uR; out vec4 o; ${KUJI}
    vec4 yomu(vec2 u){return u.x<vK.x||u.x>vK.z?vec4(0.):texture(uTx,u);}
    void main(){
      vec4 t; if(abs(vE.x)<.0004)t=yomu(vU); else{t=vec4(0.);float j=h1(floor(gl_FragCoord.y/uR/1.5));for(int i=0;i<7;i++)t+=yomu(vU+vec2(vE.x*((float(i)+j)/7.-.5),0.));t/=7.;}
      if(t.a<.004)discard; vec3 c=mix(uKu,t.rgb/t.a*vC.rgb*uHi,vC.a); o=vec4(c*t.a,t.a)*vE.y;
    }`;
  // 仕上げ：版のわずかなずれ、面のふちのたまり、木目、紙の粒。紙は動かず、絵だけが動く。uAna はトンネル（暗さと、出口の位置）
  var F_SURU = KYOTSU + `uniform sampler2D uB; uniform float uTsubu; uniform vec2 uAna; float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
    void main(){
      vec2 p=basho(), e=1./uRes, uv=gl_FragCoord.xy*e, q=1.3*uR*e; vec3 c=texture(uB,uv).rgb; c=mix(c,min(c,texture(uB,uv+vec2(1.15,.8)*uR*e).rgb),.42);
      if(uAna.x>0.){
        float x=p.x-uN*10., w=uF*2.2, kabe=texture(uNz,vec2(x/1500.,p.y/90.)).b, f=fract(x/w)-.5, hi=exp(-f*f*90.)*exp(-pow((p.y-uH*.5)/(uSh*.17),2.));
        vec3 k=mix(vec3(.135,.165,.195),vec3(.185,.215,.235),kabe)*mix(1.,.72,smoothstep(.3,1.1,p.y/uSita))+vec3(.42,.40,.34)*hi*.34;
        c=mix(c,k,uAna.x*smoothstep(uAna.y-.10,uAna.y,p.x*uR/uRes.x));
      }
      float l=lu(c), k=(lu(texture(uB,uv+vec2(q.x,0.)).rgb)+lu(texture(uB,uv-vec2(q.x,0.)).rgb)+lu(texture(uB,uv+vec2(0.,q.y)).rgb)+lu(texture(uB,uv-vec2(0.,q.y)).rgb))*.25-l; c*=1.-clamp(k*.95,-.04,.10)*(1.-uAna.x);
      float ko=1.-l, me=texture(uNz,vec2(p.x/1500.,p.y/300.)).b-.5, tb=texture(uNz,p/256.+.37).g-.5; c+=(me*(.012+.032*ko)+tb*(.030+.036*ko))*uTsubu; c+=max(0.,texture(uNz,p/vec2(610.,512.)).g-.93)*vec3(1.,.98,.93)*.5*ko*uTsubu;
      o=vec4(c*vec3(1.,.998,.99),1.);
    }`;

  /* ── 描画器 ── */
  function hajimeru(el, atai, o) {
    o = o || {};
    var can = document.createElement('canvas'), gl = can.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: !!o.nokosu });
    if (!gl) return null;
    var W = 0, H = 0, r = 1, P = {}, T = {}, F = {}, soro = {}, kowareta = false, kami = kamime(), M = [], zen = null, tama = null;
    var k = { nagare: 0, can: can, gl: gl, atai: atai, otoshi: 1, kakari: o.kakari === undefined ? .42 : o.kakari };   // kakari：スクロール 1px で、手前の層が流れる量

    function kumu(v, f, zokusei) {
      var p = gl.createProgram(), u = {}, i;
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); p.s = (p.s || []).concat(s); });
      zokusei.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(p.s.map(function (s) { return gl.getShaderInfoLog(s); }).join(' '));
      for (i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { var q = gl.getActiveUniform(p, i); u[q.name.replace('[0]', '')] = gl.getUniformLocation(p, q.name); }
      return { p: p, u: u };
    }
    function e(d, w, h, x) { // 絵を渡す
      var t = gl.createTexture(), z = gl.TEXTURE_2D; x = x || {}; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(z, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!x.kake);
      if (d && d.tagName) gl.texImage2D(z, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d); else gl.texImage2D(z, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(z, gl.TEXTURE_WRAP_S, x.yoko ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(z, gl.TEXTURE_WRAP_T, x.tate ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(z, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(z, gl.TEXTURE_MIN_FILTER, x.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (x.mip) { gl.texParameteri(z, gl.TEXTURE_MAX_LEVEL, x.mip); gl.generateMipmap(z); } return t;
    }
    function junbi() {
      P.toku = kumu(V_ZEN, F_TOKU, ['a']); P.jimen = kumu(V_ZEN, F_JIMEN, ['a']); P.mono = kumu(V_MONO, F_MONO, ['aP', 'aU', 'aK', 'aC', 'aE']); P.suru = kumu(V_ZEN, F_SURU, ['a']);
      T = { nz: e(kami, 256, 256, { yoko: 1, tate: 1, mip: 6 }), kara: e(new Uint8Array(4), 1, 1) }; F = {}; soro = {}; k.dougu.T = T; M.forEach(function (m) { m.ji = m.jt = null; });
      zen = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, zen); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); tama = gl.createBuffer(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.DITHER);
    }

    /* 景色の値から、色と部品をそろえる。同じ値なら使い回す */
    function soroeru(v) {
      var key = JSON.stringify(v), q = soro[key], K; if (q) { q.itsu = performance.now(); return q; }
      K = Object.keys(soro); if (K.length > 5) { K.sort(function (a, b) { return soro[a].itsu - soro[b].itsu; }); gl.deleteTexture(soro[K[0]].atl); if (soro[K[0]].yama) gl.deleteTexture(soro[K[0]].yama); delete soro[K[0]]; }
      var j = hasamu(v.jikoku, 0, 2), i = Math.min(1, Math.floor(j)), t = j - i, a = TENKI[v.sora] || SORA[i], b = TENKI[v.sora] || SORA[i + 1], fuyu = v.kisetsu === 'fuyu', N = ['kage'], KK = KI[v.kisetsu] || KI.fuyu;
      function iro(n) { return maze(rgb(a[n]), rgb(b[n]), t); }
      q = { itsu: performance.now(), S0: iro(0), S1: iro(1), S2: iro(2), hi: maze(a[3], b[3], t), y0: rgb('#4f6d88'), y1: rgb('#a8bac2'), ki: maze(rgb(KK[1]), rgb('#46637d'), .5), C: (CHI[v.chimen] || CHI.karita).map(rgb) };
      q.ku = maze(iro(4), q.S2, .26); if (v.sumi < .5) { var g = (.5 - v.sumi) * 1.1; q.S0 = maze(q.S0, q.ku, g); q.S1 = maze(q.S1, q.ku, g); }
      q.shimo = fuyu && v.chimen !== 'yuki' ? 1 - .75 * hasamu(v.jikoku, 0, 1) : 0;
      q.S = { tane: v.tane | 0, ki: KK, shimo: v.chimen === 'yuki' ? 1 : fuyu && v.jikoku < 1 ? .3 : 0, yuki: v.chimen === 'yuki', haru: v.kisetsu === 'haru' || v.kisetsu === 'natsu' };
      function tasu(n) { if (M_.aru(n) && N.indexOf(n) < 0) N.push(n); }
      (v.naka || []).forEach(function (n) { tasu(n); if (n === 'kouba') tasu('entotsu'); if (n === 'ie') { tasu('kareki'); tasu('hayashi'); } if (n === 'machi') tasu('tera'); });
      (v.temae || []).forEach(function (n) { if (/^(denchu|narabi|densen)$/.test(n)) { tasu('denchu'); tasu('denchu2'); } else tasu(n === 'ki' ? 'oosugi' : n); });
      (v.oki || []).forEach(function (z) { tasu(z[0]); });
      var Y = M_.yaku(N, q.S, 2048); q.o = Y.o; q.atl = e(Y.can, 0, 0, { kake: 1, mip: 3 });
      if (v.yama > 0 || v.tani || v.mizu) { var m = yamanami(q.S.tane); q.yama = e(m.d, m.w, m.h, { yoko: 1 }); }
      if (v.fuji && !T.fuji) { k.fj = k.fj || fuji(); T.fuji = e(k.fj.d, k.fj.w, k.fj.h); }
      return soro[key] = q;
    }
    function waku(n) { // 描きかけを置く板
      var f = F[n], w = can.width, h = can.height; if (f && f.w === w && f.h === h) return f; if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); }
      f = F[n] = { w: w, h: h, t: e(null, w, h), f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.t, 0); return f;
    }
    function f1(u, n, x) { if (u[n]) gl.uniform1f(u[n], x); }
    function f3(u, n, x) { if (u[n]) gl.uniform3fv(u[n], x); }
    function f4(u, n, a, b, c, d) { if (u[n]) gl.uniform4f(u[n], a, b, c, d); }
    function haru(p, n, t, i) { if (!p.u[n]) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[n], i); }
    function tsukau(p, V, q) {
      var u = p.u; gl.useProgram(p.p); if (u.uRes) gl.uniform2f(u.uRes, can.width, can.height);
      f1(u, 'uR', r); f1(u, 'uH', V.chihei); f1(u, 'uF', V.f); f1(u, 'uN', V.n); f1(u, 'uT', V.t); f1(u, 'uCx', V.cx); f1(u, 'uSh', V.sora); f1(u, 'uMe', V.me); f1(u, 'uSita', V.sita);
      f3(u, 'uS0', q.S0); f3(u, 'uS1', q.S1); f3(u, 'uS2', q.S2); f3(u, 'uKu', q.ku); f3(u, 'uHi', q.hi); haru(p, 'uNz', T.nz, 0); return u;
    }
    function zenmen() { gl.bindBuffer(gl.ARRAY_BUFFER, zen); for (var i = 1; i < 5; i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }

    /* ── 物を置く ── */
    var buf = new Float32Array(14 * 36000), nb = 0, SHIRO = [1, 1, 1], SENIRO = [.24, .31, .37];
    function ten(x, y, u, v, b, c, t, ex, a) { var i = nb * 14; if (i + 14 > buf.length) return; buf[i] = x; buf[i + 1] = y; buf[i + 2] = u; buf[i + 3] = v; buf[i + 4] = b.u0; buf[i + 5] = b.v0; buf[i + 6] = b.u1; buf[i + 7] = b.v1; buf[i + 8] = c[0]; buf[i + 9] = c[1]; buf[i + 10] = c[2]; buf[i + 11] = t; buf[i + 12] = ex; buf[i + 13] = a; nb++; }
    function shikaku(x0, y0, x1, y1, u0, u1, b, c, t, ex, a) { ten(x0, y0, u0, b.v0, b, c, t, ex, a); ten(x1, y0, u1, b.v0, b, c, t, ex, a); ten(x0, y1, u0, b.v1, b, c, t, ex, a); ten(x0, y1, u0, b.v1, b, c, t, ex, a); ten(x1, y0, u1, b.v0, b, c, t, ex, a); ten(x1, y1, u1, b.v1, b, c, t, ex, a); }
    function yoko(V, X, d) { return V.vx + (X + V.n - V.vx) * TEMAE / d; }                              // X：手前の層での横の位置（px）
    function hirosa(V, d, p) { var a = -V.n + V.vx - (V.vx + p) * d / TEMAE; return [a, a + (W + p * 2) * d / TEMAE]; }   // 距離 d で、窓に入る範囲
    function oku(V, b, x, y, d, z) { // b：部品、x y：足もとの画面の位置、d：距離、z：{s 倍率, sy 縦だけの倍率, ura 裏返し, T 空気, c 色, a 濃さ, px 1m の画素}
      if (!b) return; z = z || {}; var s = z.px || V.f / d * (z.s || 1), bl = V.bure * TEMAE / d, x0 = x - (b.m ? 1 : b.l) * s, x1 = x0 + (b.m ? b.l : b.l * 2) * s, y0 = y - b.ue * s * (z.sy || 1), y1 = y + b.sh * s * (z.sy || 1); if (x1 + bl < 0 || x0 - bl > W || y0 > V.y1 || y1 < V.y0) return;
      var u0 = z.ura ? b.u1 : b.u0, u1 = z.ura ? b.u0 : b.u1, ex = 0; if (bl > 1.5) { var p = bl * .5, pu = p / (x1 - x0) * (u1 - u0); ex = bl / (x1 - x0) * (b.u1 - b.u0); x0 -= p; x1 += p; u0 -= pu; u1 += pu; }
      shikaku(x0, y0, x1, y1, u0, u1, b, z.c || SHIRO, z.T === undefined ? Math.exp(-d / V.D) : z.T, ex, z.a === undefined ? 1 : z.a);
    }
    function ashimoto(V, d) { return V.chihei + V.f * V.me / d; }
    function hiku(b, x0, y0, x1, y1, w, c, t, a) { // 線
      var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w, u = (b.u0 + b.u1) / 2;
      ten(x0 + nx, y0 + ny, u, b.v0, b, c, t, 0, a); ten(x1 + nx, y1 + ny, u, b.v0, b, c, t, 0, a); ten(x0 - nx, y0 - ny, u, b.v1, b, c, t, 0, a); ten(x0 - nx, y0 - ny, u, b.v1, b, c, t, 0, a); ten(x1 + nx, y1 + ny, u, b.v0, b, c, t, 0, a); ten(x1 - nx, y1 - ny, u, b.v1, b, c, t, 0, a);
    }
    function yokeru(V, x0) { return V.oki && x0 > -W * .06 && x0 < W * 1.06; }                           // 決めた構図の中には、でたらめな物を入れない
    // 帯：距離 d0〜d1 の間に、間隔 ma（m）で並べる。mura があると、かたまって並ぶ
    function narabe(V, q, L, na, z) {
      var b = q.o[na]; if (!b) return; var sp = V.f / TEMAE, ma = z.ma * sp, h = hirosa(V, z.d[1], 60), s = V.S.tane * 31 + z.s;
      for (var i = Math.floor(h[0] / ma) - 1; i <= Math.ceil(h[1] / ma); i++) {
        var p = hash(i, s), m = z.mura ? nami(i * z.ma / z.mura + 1000, 3, 1e9, 0, s + 5) : 1; if (z.mura ? p > yuru(z.usui, z.usui + .22, m) : p > (z.p === undefined ? 1 : z.p)) continue;
        var d = kara(z.d[0], z.d[1], hash(i, s + 1)), X = (i + hash(i, s + 2) * .8) * ma; if (yokeru(V, V.vx + (X - V.vx) * TEMAE / d) || kawaNaka(V, yoko(V, X, d), d)) continue;
        L.push({ d: d, n: na, b: b[hash(i, s + 3) * b.length | 0], x: yoko(V, X, d), h: hash(i, s + 4) });
      }
    }
    // 集落：家が寄り合い、うしろに屋敷林、あいだに葉の落ちた木
    function shuraku(V, q, L, z) {
      var sp = V.f / TEMAE, ma = z.ma * sp, h = hirosa(V, z.d[1], 160), s = V.S.tane * 17 + z.s, i, j;
      for (i = Math.floor(h[0] / ma) - 1; i <= Math.ceil(h[1] / ma); i++) {
        if (hash(i, s) > z.p) continue; var R = M_.tane(((i * 7919 + s * 101) >>> 0) + 3), d = R(z.d[0], z.d[1]), X = (i + R(.1, .9)) * ma, n = R(z.n[0], z.n[1]) | 0; if (yokeru(V, V.vx + (X - V.vx) * TEMAE / d)) continue;
        function put(na, hx, d0, d1) { var b = q.o[na], dd = d + R(d0, d1), xx = X + hx * sp, x = yoko(V, xx, dd); if (b && !kawaNaka(V, x, dd)) L.push({ d: dd, n: na, b: b[R() * b.length | 0], x: x, h: R() }); }
        for (j = 0; j < n; j++) put('ie', (j - (n - 1) / 2) * R(11, 17) + R(-5, 5), -d * .05, d * .07);
        for (j = 0; j < n * .7; j++) put('hayashi', R(-n * 8, n * 8), d * .05, d * .14); for (j = 0; j < n * .4; j++) put('kareki', R(-n * 9, n * 9), -d * .06, d * .04);
      }
    }
    function kawaNaka(V, x, d) { // 画面の x・距離 d の所は、川の中か
      var v = V.kawa; if (!v) return false; var s = (V.vx - V.cx) / V.f, cs = 1 / Math.sqrt(1 + s * s), u = (((x - V.cx) / V.f - s) * d - V.n * TEMAE / V.f) * cs, xc = v[0] + Math.sin(d / 190) * v[2] * yuru(50, 420, d); return Math.abs(u - xc) < v[1] / 2 + 14;
    }
    function naka(V, q, v, mukou) { // 中ほどの物。mukou：水の向こう岸より遠い物（先に描き、水に映す）
      var L = [], N = v.naka || [], ki = v.mizu && v.mizu.made < 9000 ? v.mizu.made : 0, i;
      function ar(n) { return N.indexOf(n) >= 0; }
      function kishi(d) { return ki ? [d[0] / 330 * ki * .3 + ki * 1.04, d[1] / 640 * ki * .55 + ki * 1.14] : d; }      // 水があれば、向こう岸へ
      if (!(v.mizu && v.mizu.na === 'umi')) {
        if (ar('ie')) { shuraku(V, q, L, { d: kishi([340, 640]), ma: 250, s: 1, p: .8, n: [4, 10] }); if (!ki) shuraku(V, q, L, { d: [200, 280], ma: 330, s: 2, p: .34, n: [2, 4] }); }
        if (ar('hayashi') || ar('ie')) narabe(V, q, L, 'hayashi', { d: kishi([1000, 2300]), ma: 58, s: 5, mura: 620, usui: .36 });       // 遠い木立の帯
        N.forEach(function (n) { var z = NARABI[n], c = v.chika || 1; if (z) narabe(V, q, L, n, { d: z[7] ? kishi([z[0] * c, z[1] * c]) : [z[0] * c, z[1] * c], ma: z[2], s: z[3], p: z[4], mura: z[5], usui: z[6] }); if (n === 'kouba') narabe(V, q, L, 'entotsu', { d: kishi([520, 820]), ma: 260, s: 9, p: .5 }); });
        if (ar('machi')) { for (i = 0; i < 17; i++) { var dz = 64 * Math.pow(1.142, i); narabe(V, q, L, 'machi', { d: [dz, dz * 1.06], ma: 9.2 + i * .15, s: 40 + i, p: .95 }); } narabe(V, q, L, 'tera', { d: [300, 330], ma: 330, s: 16, p: .8 }); }
      }
      if (ar('suimon')) narabe(V, q, L, 'suimon', { d: [ki + 16, ki + 24], ma: 240, s: 17 });
      if (ar('hashi')) narabe(V, q, L, 'hashi', { d: [ki * .8, ki * .84], ma: 80, s: 18 });
      if (ar('teibou') && ki) kiten('teibou', ki + 10, 62);
      if (ar('tettou')) kiten('tettou', 900, 300);
      function kiten(n, d, ma) { var im = ma * V.f / TEMAE, h = hirosa(V, d, 0); for (var i = Math.floor(h[0] / im) - 1; i <= Math.ceil(h[1] / im) + 1; i++) { var b = q.o[n]; if (b) L.push({ d: d, n: n, b: b[(i % b.length + b.length) % b.length], x: yoko(V, i * im, d), h: .1 }); } }
      // 決めた構図：[名前, 何番目, 富士からの横の位置, 距離, 裏返し, 倍率]
      (v.oki || []).forEach(function (z) { var b = q.o[z[0]]; if (b) L.push({ d: z[3], n: z[0], b: b[z[1] % b.length], x: V.fx + z[2] * V.f + V.n * TEMAE / z[3], h: z[4] ? .9 : .1, s: z[5] }); });
      L = L.filter(function (a) { return ki ? (a.d >= ki * .995) === mukou : !mukou; }).sort(function (a, b) { return b.d - a.d; });
      var moya = [1000, 640, 430, 300];
      L.forEach(function (a) {
        while (moya.length && a.d < moya[0]) { var dm = moya.shift(), ym = ashimoto(V, dm), th = V.f / 42, sn = q.o.sen; shikaku(-10, ym - th, W + 10, ym + th * .7, sn.u0, sn.u1, sn, SHIRO, 0, 0, .34 * (1.2 - V.sumi) + .10); }   // 物と物のあいだの靄
        var y = ashimoto(V, a.d), koi = .93 + (a.h * 7 % 1) * .14; if (!/teibou|hashi|tettou|kui|suimon|machi/.test(a.n) && a.d < 760) oku(V, q.o.kage[0], a.x - a.b.l * .7 * V.f / a.d, y, a.d * 1.002, { s: a.b.l / 8, sy: .6, a: .8 });
        oku(V, a.b, a.x, y, a.d, { ura: !/ie|machi|kura|teibou|tera|biru|kouba/.test(a.n) && a.h > .5, s: a.s || 1, c: [koi, koi, koi] });
      });
      if (ar('tettou')) { var g = V.f / 900, w = 300 * g; L.filter(function (a) { return a.n === 'tettou'; }).forEach(function (a) { [28, 34.5, 41].forEach(function (hh) { tarumi(V, q, a.x, a.x + w, ashimoto(V, 900) - hh * g, ashimoto(V, 900) - hh * g, 9 * g, .8, .7, .75, 12); }); }); }
      nagasu(V, q);
    }
    // たるんだ線
    function tarumi(V, q, x0, x1, y0, y1, sag, f, T1, al, n) { if (Math.max(x0, x1) < -10 || Math.min(x0, x1) > W + 10) return; var px = x0, py = y0; for (var i = 1; i <= n; i++) { var t = i / n, x = kara(x0, x1, t), y = kara(y0, y1, t) + 4 * sag * t * (1 - t); if (Math.max(px, x) > -10 && Math.min(px, x) < W + 10) hiku(q.o.sen, px, py, x, y, f, SENIRO, T1, al); px = x; py = y; } }
    var SEN = [[14.78, -.92, .032], [14.78, -.05, .032], [14.78, .82, .032], [13.98, -.85, .032], [13.98, .76, .032], [12.42, -.6, .055], [12.42, .5, .055]];   // 電線の高さ・横・太さ（m）

    function temae(V, q, v) {
      var N = v.temae || [], sp = V.f / TEMAE;
      function ar(n) { return N.indexOf(n) >= 0; }
      // 線路にそう電柱。1本ごとに、線がたるんで渡る。nashi の番号の所には、立てない
      function sou(d, ma, zure) {
        var im = ma * sp, h = hirosa(V, d, 0), z = V.f / d, y = ashimoto(V, d), T1 = Math.exp(-d / V.D), nashi = v.denchuNashi; for (var i = Math.floor((h[0] - zure) / im) - 1; i <= Math.ceil((h[1] - zure) / im) + 1; i++) {
          if (nashi && i >= nashi[0] && i <= nashi[1]) continue; var x = yoko(V, i * im + zure, d), w = ma * z;
          if (!(nashi && i + 1 === nashi[0])) SEN.forEach(function (g, j) { if (j === 1 || j === 4) return; var yy = y - (g[0] - Math.abs(g[1]) * .12) * z, xx = x + g[1] * z * .35; tarumi(V, q, xx, xx + w, yy, yy, (j > 4 ? .75 : 1) * z, Math.max(.6, g[2] * z) * 1.9, T1, hasamu(g[2] * z / .5, .2, .85) * hasamu(1.15 - V.bure / 90, .3, 1), 16); });
          oku(V, q.o[((i % 3) + 3) % 3 === 0 ? 'denchu2' : 'denchu'][0], x, y, d);
        }
      }
      // 奥へ続く電柱。同じ高さの柱が、同じ間隔で並ぶ
      function narabi() {
        var im = 120 * sp, KAZU = 12, z = W * (v.dx || .94); for (var n = KAZU; n >= 1; n--) for (var i = Math.floor((-V.n - W * 2.5) / im); i <= Math.ceil((-V.n + W * 3) / im); i++) {
          var d = TEMAE * n, x = yoko(V, i * im + z, d), g = V.f / d, y = ashimoto(V, d), x2 = yoko(V, i * im + z, d + TEMAE);
          if (n < KAZU && Math.max(x, x2) > -80 && Math.min(x, x2) < W + 80) SEN.forEach(function (s, j) { var px = x + s[1] * g, py = y - s[0] * g, m = 14; for (var h = 1; h <= m; h++) { var t = h / m, dd = d + TEMAE * t, zz = V.f / dd, xx = yoko(V, i * im + z, dd) + s[1] * zz, yy = ashimoto(V, dd) - (s[0] - 4 * (j < 5 ? .85 : .6) * t * (1 - t)) * zz; if (Math.max(px, xx) > -10 && Math.min(px, xx) < W + 10) hiku(q.o.sen, px, py, xx, yy, Math.max(.62, s[2] * zz) * 1.9, SENIRO, Math.exp(-dd / V.D), hasamu(s[2] * zz / .5, .16, .82)); px = xx; py = yy; } });
          oku(V, q.o[(n + i + 99) % 3 === 0 ? 'denchu2' : 'denchu'][0], x, y, d);
        }
      }
      // 窓ぎわの物。足もとは、窓の下の縁より下にある
      function kiwa(na, ma, s, p, sita, bai) {
        if (!ar(na)) return; var im = ma * sp, i, b, X; for (i = Math.floor((-V.n - 14 * sp) / im); i <= Math.ceil((W - V.n + 14 * sp) / im); i++) {
          if (hash(i, s) > p) continue; b = q.o[na === 'ki' ? 'oosugi' : na]; X = (i + (na === 'saku' ? 0 : hash(i, s + 2) * .7)) * im; if (!b || (V.oki || v.kiwa) && X > -b[0].l * sp && X < W + b[0].l * sp && !(v.kiwa && X > W * v.kiwa[0] && X < W * v.kiwa[1])) continue;
          if (na === 'saku') { oku(V, b[0], X + V.n, V.sita + sita * sp, TEMAE, { T: 1 }); continue; }
          oku(V, b[hash(i, s + 1) * b.length | 0], X + V.n, V.sita + (sita + hash(i, s + 3) * .6 * (na === 'ki' ? 5 : 1)) * sp, TEMAE, { ura: hash(i, s + 4) > .5, T: 1, s: (bai || 1) * kara(.85, 1.2, hash(i, s + 5)) });
        }
      }
      if (ar('narabi')) narabi(); if (ar('densen')) sou(260, 46, W * .1); if (ar('denchu')) sou(TEMAE, 44, W * (v.dx || .94));
      kiwa('ki', 5.6, 71, .62, 1.2, 1); kiwa('saku', 12, 81, 1, .14); kiwa('ashi', 5.2, 82, .72, 1.1); kiwa('kusa', 6.2, 83, .6, .5); nagasu(V, q);
    }
    function tori(V, q) { // 渡る鳥。くの字に並ぶ
      for (var i = -4; i < 5; i++) { var x = (V.t * 11 + W * .3) % (W * 1.5) - W * .2 - Math.abs(i) * 25, y = V.chihei - V.sora * .55 + i * 9 + Math.sin(V.t * .6 + i) * 2, a = Math.sin(V.t * 6 + i * 1.4) * .5, s = 7.5; hiku(q.o.sen, x - s, y - a * s - 2, x, y, 1.5, SENIRO, .8, .9); hiku(q.o.sen, x, y, x + s, y - a * s - 2, 1.5, SENIRO, .8, .9); } nagasu(V, q);
    }
    function nagasu(V, q, tx) {
      if (!nb) return; var p = P.mono; tsukau(p, V, q); haru(p, 'uTx', tx || q.atl, 1); gl.bindBuffer(gl.ARRAY_BUFFER, tama); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, nb * 14), gl.DYNAMIC_DRAW);
      [[2, 0], [2, 8], [4, 16], [4, 32], [2, 48]].forEach(function (a, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[0], gl.FLOAT, false, 56, a[1]); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, nb); gl.disable(gl.BLEND); nb = 0;
    }
    /* 窓1つ分を描く */
    function egaku(m, t, dt) {
      var v = m.atai, q = soroeru(v), V = m.V, u, mz = v.mizu, umi = mz && mz.na === 'umi', kw = v.kawa || [0, 0, 0], y0 = o.zenbu ? 0 : Math.max(0, Math.floor(V.y0) - 60), y1 = o.zenbu ? H : Math.min(H, Math.ceil(V.y1) + 60), c = v.chimen, A = waku('a'), B = waku('b'), my = m.moya, dn = m.maeN === undefined ? 0 : Math.abs(V.n - m.maeN), mg = v.muki < 0;
      V.S = q.S; V.t = t; V.oki = !!v.oki; V.kawa = v.kawa; V.sumi = v.sumi * (1 - my * .8); V.D = kara(420, 3000, Math.pow(V.sumi, 1.5)); V.bure = Math.min(90, dn * .62); V.haya = dn / Math.max(dt, .004); m.maeN = V.n;
      function kiru(a, b) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.floor((H - b) * r), can.width, Math.ceil((b - a) * r) + 1); }
      gl.viewport(0, 0, can.width, can.height); gl.disable(gl.BLEND);
      // 1 遠く。水に映す分だけ、上まで描いておく
      gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); kiru(Math.max(0, Math.min(y0, mz || v.kawa ? V.chihei - (y1 - V.chihei) * 1.25 : y0)), Math.max(y0 + 1, Math.min(y1, V.chihei + 3))); u = tsukau(P.toku, V, q);
      haru(P.toku, 'uFuji', v.fuji ? T.fuji : T.kara, 1); haru(P.toku, 'uYama', q.yama || T.kara, 2); f4(u, 'uFj', V.fx + V.n * TEMAE / FUJI, V.f * 26 / 30, V.f * 3.86 / 30, v.fuji ? 1 : 0);
      f4(u, 'uYm', (v.tane * .137) % 1, V.f * 1.75, v.yama * V.f * .152, v.kisetsu === 'fuyu' && v.yama > .4 ? (c === 'yuki' ? .95 : .55) : 0); if (umi) f4(u, 'uTn', V.f * .10, W * .96, W * 1.25, .61); else f4(u, 'uTn', v.tani ? V.f * .27 * v.tani : 0, V.fx - V.f * .02, W < 700 ? W * .8 : W * .62, .12); f3(u, 'uKi', umi ? q.y0 : q.ki);
      f1(u, 'uKumo', v.kumo); f1(u, 'uTane', v.kumoTane !== undefined ? v.kumoTane : v.tane % 23); f1(u, 'uSumi', kara(.35, .95, v.sumi) * (1 - my * .72)); f1(u, 'uKasumi', kara(.95, .55, V.sumi)); f1(u, 'uMoya', my); f3(u, 'uY0', q.y0); f3(u, 'uY1', q.y1); zenmen(); if (k.sashi) k.sashi(m, q, 1); naka(V, q, v, true); if (v.tori) tori(V, q);
      // 2 地面と水
      gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); kiru(y0, y1); u = tsukau(P.jimen, V, q); haru(P.jimen, 'uA', A.t, 1); gl.uniform3fv(u.uC, [].concat.apply([], q.C)); f4(u, 'uMz', mz ? mz.kara : 0, mz ? mz.made : 0, 0, 0); f4(u, 'uKw', kw[0], kw[1], 190, kw[2] || 0);
      f1(u, 'uVx', V.vx); f1(u, 'uUne', UNE[c] || 2.4); f1(u, 'uShimo', q.shimo); f1(u, 'uBu', V.bure); f1(u, 'uKuki', V.D * 1.5); f1(u, 'uHaba', c === 'cha' ? 44 : c === 'hatake' ? 22 : 30); f1(u, 'uOku', c === 'tanada' ? 13 : c === 'hatake' ? 54 : 96); f1(u, 'uUmi', umi ? 1 : 0); f1(u, 'uSu', mz && mz.su || 0); f3(u, 'uYi', q.y0); zenmen();
      // 3 中ほどと手前、橋の鉄骨
      if (mz && mz.made < 2000) naka(V, q, v, true); naka(V, q, v, false); if (k.sashi) k.sashi(m, q, 2); temae(V, q, v); if (k.sashi) k.sashi(m, q, 3);
      // 4 紙に刷る
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); kiru(y0, y1); u = tsukau(P.suru, V, q); haru(P.suru, 'uB', B.t, 1); f1(u, 'uTsubu', o.tsubu === undefined ? 1 : o.tsubu); if (u.uAna) gl.uniform2f(u.uAna, v.ana ? 1 : 0, m.ana || 0); zenmen(); gl.disable(gl.SCISSOR_TEST);
    }

    /* 窓の場所を測る。地平線は画面に固定なので、窓が上下しても、景色は動かない */
    k.madoHakaru = function () {
      var L = o.mado ? o.mado() : [].slice.call(document.querySelectorAll('.mado,.sukima')), atama = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--atama')) || 0, sy = window.scrollY, mae0 = M; M = [];
      (L.length ? L : [null]).forEach(function (x) {
        var b = x ? x.getBoundingClientRect() : { top: -sy, height: H * .42 }, v = k.atai, ds = x ? x.dataset : {}, hoso = x && x.classList.contains('sukima'), pue = b.top + sy, ue = hoso ? (H - b.height) / 2 : pue;
        if (ds.na && k.atai.hoka && k.atai.hoka[ds.na]) v = k.atai.hoka[ds.na];
        if (ds.keshiki) { try { v = Object.assign({}, v, JSON.parse(ds.keshiki)); } catch (err) { /* 読めない値は使わない */ } } if (x && x.__atai) v = x.__atai;
        if (!hoso && ue > H * .5) ue = 0;                                              // 途中の大きな窓は、画面いっぱいに開いたときを基準にする
        var y0 = Math.max(ue, hoso ? 0 : atama), hh = Math.max(120, Math.min(ue + b.height, H) - y0), ci = parseFloat(ds.chihei) || (hoso ? .6 : .68), V = { chihei: y0 + hh * ci, sora: hh * ci, sita: y0 + hh, haba: hh };
        if (ds.onaji !== undefined && M[0]) { V.chihei = M[0].V.chihei; V.sora = M[0].V.sora; V.haba = M[0].V.haba; }                                     // はじめの窓と、同じ高さに地平線を置く
        var m = mae0.filter(function (m) { return m.el === x; })[0] || { el: x, soe: 0, moya: o.hareru === false ? 0 : .85 }; m.naka = pue < H * .5 ? 0 : ds.onaji !== undefined ? pue - atama : pue + (b.height - H) / 2; m.atai = v; m.ue = pue; m.h = b.height; m.yori = parseFloat(ds.yori) || 1; m.V = Object.assign(m.V || {}, V); M.push(m);
      });
      maeY = null;
    };
    function sadameru(m, sy) { // 窓ごとの、見え方の決まり
      var V = m.V, v = m.atai, tate = W < 700, mg = v.muki < 0; V.f = (tate ? Math.min(V.haba * 2.1, W * 2.05) : Math.min(V.haba * 2.3, W * 1.05)) * m.yori; V.me = ME * (v.shiten || 1); V.cx = W / 2;
      V.vx = W * (v.vx !== undefined ? v.vx : tate ? .3 : .21); if (mg) V.vx = W - V.vx; V.fx = W * (tate ? v.fxs || .62 : v.fx || .70); if (v.mukau) V.vx = V.fx; V.y0 = m.el ? m.ue - sy : 0; V.y1 = V.y0 + m.h;
    }
    k.resize = function () { W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; r = o.bai0 || Math.min(o.bai || 1.5, window.devicePixelRatio || 1) * k.otoshi; can.width = Math.round(W * r); can.height = Math.round(H * r); k.madoHakaru(); };
    var ima = 0, osoi = 0, kazu = 0, matsu = 0, ys = null, maeY = null, maeNagare = 0;
    function sagasu(x) { return M.filter(function (m) { return m.el === x; })[0]; }
    k.sueru = function (x, px) { var m = sagasu(x); if (m) { m.soe = px; m.maeN = undefined; maeY = null; } };
    k.moya = function (x, a) { var m = sagasu(x); if (m) { m.moya = a; m.te = true; } };
    k.soe = function (x) { var m = sagasu(x); return m ? m.soe : 0; };
    k.shaku = function (x) { var m = sagasu(x) || M[0]; sadameru(m, window.scrollY); return m.V.f / TEMAE; };
    k.mieru = function (x) { var m = sagasu(x); return m ? m.V : null; };
    k.tick = function (dt, t) {
      if (kowareta) return; ima = t === undefined ? ima + dt : t; var y = window.scrollY, L, dn = k.nagare - maeNagare, hareru = false; maeNagare = k.nagare;
      ys = ys === null || dt === 0 ? y : y + (ys - y) * Math.exp(-dt / .22); if (Math.abs(ys - y) < .2) ys = y;   // 流れは、スクロールに少し遅れて付いてくる
      L = M.filter(function (m) {
        sadameru(m, y); var mieru = m.V.y1 > 1 && m.V.y0 < H - 1;
        if (mieru) { m.soe += dn * (m.atai.muki < 0 ? -1 : 1); if (!m.te && m.moya) { m.moya = m.moya < .02 ? 0 : m.moya * Math.exp(-dt / .5); hareru = true; } if (m.atai.ana) { m.toki = (m.toki || 0) + dt; m.ana = yuru(3.4, 6.4, m.toki) * 1.25; } }
        else if (m.V.y1 < -H * .3 || m.V.y0 > H * 1.3) { m.soe = 0; m.maeN = undefined; if (!m.te && o.hareru !== false) m.moya = .85; }                              // 見えなくなったら、決めた構図へ戻す
        m.V.n = m.soe + (ys - m.naka) * k.kakari * (m.atai.muki < 0 ? -1 : 1); return mieru;
      });
      // 止まっているときは、雲と水だけなので、ゆっくり描く
      if (dn === 0 && ys === y && maeY === y && !hareru && !window.__manual) { matsu += dt; if (matsu < .06) return; } matsu = 0;
      if (dt > 0 && L.length && !window.__manual) { kazu++; osoi = kara(osoi, dt, .05); if (kazu > 90 && osoi > .032 && k.otoshi > .5) { k.otoshi *= .8; kazu = 0; osoi = .016; k.resize(); return; } }   // 重い機械では、画素を減らす
      L.forEach(function (m) { egaku(m, ima, dt); }); maeY = y;
    };
    k.youi = function (v) { if (!kowareta) soroeru(v); };
    k.kaeru = function (v) { k.atai = Object.assign({}, k.atai, v); k.madoHakaru(); };
    k.kakinaosu = function () { maeY = null; };
    k.dispose = function () { kowareta = true; var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); can.remove(); };
    can.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); kowareta = true; el.removeAttribute('data-ugoku'); });
    can.addEventListener('webglcontextrestored', function () { kowareta = false; junbi(); k.resize(); el.setAttribute('data-ugoku', ''); });
    // ほかの台本が、描く物を差し込むための道具（トップの橋と、立つ文が使う）
    k.dougu = { kumu: kumu, e: e, tsukau: tsukau, haru: haru, f1: f1, f4: f4, zenmen: zenmen, oku: oku, hiku: hiku, nagasu: nagasu, ashimoto: ashimoto, sagasu: sagasu, KYOTSU: KYOTSU, V_ZEN: V_ZEN, KUJI: KUJI, W: function () { return W; }, r: function () { return r; } };
    try { junbi(); } catch (err) { if (window.console) console.warn('景色を描けません：' + err.message); return null; }
    el.appendChild(can); k.resize(); return k;
  }
  window.KESHIKI = { hajimeru: hajimeru };
})();
