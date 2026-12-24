/* 最初の画面：夜の道。灯り・窓・路面の印は、どれも立体の中の場所を持つ。
   露光の始めと終わりの2つの時刻で写し、そのあいだを結んで描くので、光の線の長さは、いつも「速さ×露光の時間」になる */
(() => {
const SOTO = {};
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), KS = window.KS, Q = new URLSearchParams(location.search);
  const hero = $('#top'), oki = $('.t-e'), dai = $('.t-copy');
  if (!hero || !oki || !dai) { window.__ready = true; return; }
  const { sin, cos, exp, abs, min, max, floor, hypot, atan2, PI } = Math;
  const lim = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, yuru = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, chika = (dt, t) => 1 - exp(-dt / t);

  // ── 走る ────────────────────────────────
  const JUNKOU = 50 / 3.6, SAIDAI = 100 / 3.6, ROKOU = 1, G = 9.80665, MYU = 1.5;   // 秒速、露光の秒、重さ、路面のくいつき
  const DS = 8, NC = 80, ATO = 20, SYUU = 540, ME = 1.1;                              // 道の形の表：8mごとに80点（うしろ20点）。町並みは540mで一巡り。目の高さ
  const J = { t: 0, s: 40, v: 0, osu: 0, osuM: 0, kaji: 0, wa: 0, yoko: 0, kata: 0, kataV: 0, hana: 0, hanaV: 0, yukkuri: 1, tomaru: true, tomeru: 17, muki: 0, ic: 5, waku: 44.5, mon: 54, kg: 0, kgM: 0, kf: 0, kfM: 0 };
  const kk = new Float32Array(256), C = new Float32Array(NC * 4), ato = []; let i0 = 0;
  const kAt = s => { const t = s / DS - .5, i = floor(t); return mix(kk[i & 255], kk[(i + 1) & 255], t - i); };
  function susumu(dt) {
    J.t += dt; J.osu += (J.osuM - J.osu) * chika(dt, .16); J.kf += (J.kfM - J.kf) * chika(dt, .14); J.kg += (J.kgM - J.kg) * chika(dt, .28); J.yukkuri = mix(1, .16, J.kf);
    const dm = dt * J.yukkuri, moku = J.tomaru ? 0 : mix(JUNKOU, SAIDAI, J.osu), v0 = J.v, a = J.tomaru ? -J.tomeru : moku > v0 ? 10.5 : -3.2;   // 離すと、ゆっくり元の速さへ
    J.v = a > 0 ? min(moku, v0 + a * dm) : max(moku, v0 + a * dm); J.s += (v0 + J.v) / 2 * dm;
    while (J.s >= (J.ic + 1) * DS) { J.muki += kk[J.ic & 255] * DS; J.ic++; kk[(J.ic + NC) & 255] = 0; }
    // 前輪が先に切れ、道は少し先から曲がりはじめる。速いほど、曲がれる丸みは大きくなる
    J.wa += (J.kaji - J.wa) * chika(dt, .075);
    const kT = J.kaji * min(1 / 38, .8 * MYU * G / max(J.v * J.v, 60)) + .0014 * sin(J.s * .011) + .001 * sin(J.s * .027 + 2), ugoku = lim(J.v / 7, 0, 1);
    for (let i = J.ic + 1; i < J.ic + NC - ATO; i++) { const d = i * DS - J.s, y = yuru(8, 30, d) * ugoku; if (y > 0) kk[i & 255] += (kT * (1 - yuru(64, 124, d)) - kk[i & 255]) * y * chika(dt, .3); }
    // 傾きは、ばねで。行きすぎて、戻る
    const k = kAt(J.s), ay = lim(J.v * J.v * k / G, -1.4, 1.4), ax = dt ? (J.v - v0) / dt / G : 0;
    J.kataV += (34 * (ay * .036 - J.kata) - 6.4 * J.kataV) * dt; J.kata += J.kataV * dt;
    J.hanaV += (70 * (lim(ax, -1.6, 1.1) * .017 - J.hana) - 8.5 * J.hanaV) * dt; J.hana += J.hanaV * dt;
    J.yoko += (lim(k * 60, -1.5, 1.5) - lim(kAt(J.s + 28) * 34, -.9, .9) - J.yoko) * chika(dm, .7);
    ato.push(J.t, J.s); while (ato.length > 4 && ato[2] < J.t - 1.2) ato.splice(0, 2);
  }
  const maeS = d => { const t = J.t - d; for (let i = ato.length - 2; i >= 2; i -= 2) if (ato[i - 2] <= t) { const u = (t - ato[i - 2]) / (ato[i] - ato[i - 2] || 1); return mix(ato[i - 1], ato[i + 1], lim(u, 0, 1)); } return ato.length ? ato[1] : J.s; };
  function omote() {   // 道のまん中の線を、いまの所から前とうしろへ積み上げる
    i0 = J.ic - ATO; const oku = (n, X, Z, h) => { C[n * 4] = X; C[n * 4 + 1] = Z; C[n * 4 + 2] = h; }, su = (k, h, f) => { const a = k * DS / 2, g = abs(a) < 1e-4 ? DS : DS * sin(a) / a; return [f * g * sin(h + f * a), f * g * cos(h + f * a)]; };
    let X = 0, Z = 0, h = J.muki; oku(ATO, 0, 0, h);
    for (let n = ATO; n < NC - 1; n++) { const k = kk[(i0 + n) & 255], q = su(k, h, 1); X += q[0]; Z += q[1]; h += k * DS; oku(n + 1, X, Z, h); }
    X = Z = 0; h = J.muki; for (let n = ATO; n > 0; n--) { const k = kk[(i0 + n - 1) & 255], q = su(k, h, -1); X += q[0]; Z += q[1]; h -= k * DS; oku(n - 1, X, Z, h); }
  }
  function michi(s) {
    const t = s / DS - i0, i = lim(floor(t), 0, NC - 2), u = t - i, a = i * 4, b = a + 4, v = u * u, w = v * u, p = 2 * w - 3 * v + 1, q = w - 2 * v + u, r = 3 * v - 2 * w, z = w - v;
    return [p * C[a] + r * C[b] + DS * (q * sin(C[a + 2]) + z * sin(C[b + 2])), p * C[a + 1] + r * C[b + 1] + DS * (q * cos(C[a + 2]) + z * cos(C[b + 2])), mix(C[a + 2], C[b + 2], u)];
  }
  function meDe(s) {   // 目の場所と向き。向きは、曲がる先へ少し寄せる
    const m = michi(s), n = michi(s + 18 + J.v * .55), h = atan2(n[0] - m[0], n[1] - m[1]); let z = h - m[2]; z -= 2 * PI * Math.round(z / 2 / PI);
    return { X: m[0] + cos(m[2]) * J.yoko, Z: m[1] - sin(m[2]) * J.yoko, h: m[2] + .64 * z, m: m[2], s };
  }

  // ── 町と道の灯り ──────────────────────────────
  const tane = n => () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  function machi() {
    const r = tane(451), L = [], B = [], IRO = [[.84, .92, 1], [1, .97, .93], [1, .86, .68], [1, .74, .48], [.34, .95, .86], [.38, .58, 1]];
    // [道のり, 横, 高さ, 道の向きの長さ] [厚みの半分, 明るさ, 横に広いか, 伸びたときの薄まり] 色
    const o = (s, x, y, w, h, b, c, yoko = 0, u = .42) => L.push(s, x, y, w, h, b, yoko, u, c[0], c[1], c[2]);
    for (let k = 0; k < 36; k++) for (const g of [1, -1]) { const s = k * 15 + (g < 0 ? 7.5 : 0); o(s, g * 9.6, 6.7, .8, .06, 24, [1, .975, .94]); o(s, g * 8.95, 6.72, .6, .032, 13, [.88, .94, 1]); o(s, g * 8.4, 6.74, .5, .018, 5, [1, .93, .84]); }
    for (let k = 0; k < 108; k++) for (const g of [1, -1]) o(k * 5 + (g < 0 ? 2.5 : 0), g * 6.03, .94, .12, .014, 2.2, [.95, .98, 1]);                       // 低い壁の上の反射材
    for (let k = 0; k < 72; k++) for (const g of [1, -1]) { o(k * 7.5, g * 6.25, 2.9, 7.6, .012, .2, [.8, .88, 1], 0, 0); o(k * 7.5 + 3.75, g * 6.25, 1.9, .05, 1, .035, [.8, .88, 1], 0, 1); }   // 柵の横棒と縦棒
    for (let k = 0; k < 54; k++) for (const g of [1, -1]) o(k * 10 + 4, g * 5.6, .012, .14, .04, 1.6, [1, 1, 1], 1, .5);                                      // 白線の上の鋲
    for (let k = 0; k < 150; k++) { const g = r() < .5 ? 1 : -1; o(r() * SYUU, g * mix(6.9, 11.5, r()), mix(1.15, 3.1, r()), mix(.15, .5, r()), mix(.015, .05, r()), mix(1.2, 4.5, r() ** 2), IRO[r() < .16 ? 4 : r() < .22 ? 5 : r() < .5 ? 0 : r() < .5 ? 1 : 2]); }   // 歩道の小さな灯り
    for (let k = 0; k < 9; k++) for (const g of [1, -1]) {
      const S = k * 60; let s = S;
      while (s < S + 51) {   // 1つの町に、3〜5棟
        let w = mix(9, 19, r()); if (S + 52 - s - w < 8) w = S + 52 - s; const x = g * mix(13.2, 15.6, r()), h = r() < .45 ? mix(23, 31, r()) : mix(9, 15, r()), p = r() < .12 ? .08 : mix(.24, .74, r()), iro = IRO[r() < .5 ? 1 : r() < .6 ? 0 : 2], tuyo = mix(.4, 1, r());
        B.push(s, s + w - .6, x, g * 27, h, r(), 0, 0);
        for (let k = w * h * .13; k > 0; k--) { const y = mix(1.6, h - 1, r() ** 1.9); o(s + mix(.8, w - 1.6, r()), x - g * mix(.9, 1.5, r()), y, mix(.2, .9, r()), mix(.016, .06, r()), mix(.7, 5.5, r() ** 3) * mix(1, .6, y / 30), IRO[r() < .07 ? 4 : r() < .1 ? 5 : r() < .42 ? 0 : r() < .5 ? 1 : r() < .8 ? 2 : 3], 0, .34); }   // 町の細かな光
        const n = floor((w - 1.6) / 1.8), f = floor((h - 2.4) / 3.4);
        for (let j = 1; j <= f; j++) { const y = 3.4 * j + 2.3; if (r() < .09) o(s + w / 2, x - g * .9, y, w - 2.4, .07, 1.1 * tuyo, iro); else for (let i = 0; i < n; i++) if (r() < p) o(s + 1.4 + i * 1.8, x - g * .9, y - mix(0, .9, r() ** 2), 1.25, mix(.045, .12, r()), mix(1.3, 5, r() ** 1.5) * tuyo, r() < .84 ? iro : IRO[floor(r() * 3)]); }
        if (r() < .7) { const c = IRO[r() < .1 ? 4 : r() < .55 ? 1 : r() < .6 ? 0 : 2], l = w * mix(.4, .85, r()); o(s + w / 2, x - g * .9, 2.75, l, .06, 3.2, c); o(s + w / 2, x - g * .85, 1.95, l, .55, .24, c, 0, .7); }          // 1階の明かり
        if (r() < .3) o(s + 1, x - g * 1.4, mix(5, 11, r()), .3, mix(.5, 1, r()), 1.1, IRO[r() < .3 ? 4 : r() < .5 ? 5 : r() < .5 ? 1 : 3], 0, .85);        // 縦の看板
        s += w;
      }
      o(S + 56, g * 12, 5.4, .5, .06, 9, [.86, .93, 1]); if (k % 2 === 0) o(S + 53, g * 8.6, 5.1, .28, .085, 4.4, [.2, .95, .78]);                                    // 横道の角
    }
    return { L: new Float32Array(L), n: L.length / 11, B: new Float32Array(B), m: B.length / 8 };
  }

  // ── 車の鼻先と前輪（無地の黒） ─────────────────────────
  function kuruma() {
    const V = [], I = [], S = [];
    const rofuto = (K, zai, fuchi) => {   // 切り口を並べて、皮を張る
      const n = K[0].length, b = V.length / 7, P = K.flat(), N = P.map(() => [0, 0, 0]), at = (i, j) => i * n + (j + n) % n;
      for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < n; j++) for (const t of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) {
        I.push(...t.map(x => x + b)); const [p, q, r] = t.map(x => P[x]), u = q.map((x, k) => x - p[k]), w = r.map((x, k) => x - p[k]), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const x of t) for (let k = 0; k < 3; k++) N[x][k] += c[k];
      }
      K.forEach((r, i) => { const m = r.reduce((a, p) => a.map((x, k) => x + p[k] / n), [0, 0, 0]); r.forEach((p, j) => { const v = N[i * n + j], l = hypot(...v) || 1, d = v.reduce((a, x, k) => a + x * (p[k] - m[k]), 0) < 0 ? -1 : 1; V.push(...p, ...v.map(x => x / l * d), zai); }); });
      if (fuchi) for (const [i, z] of [[0, 1], [K.length - 1, -1]]) { const c = V.length / 7, m = K[i].reduce((a, p) => a.map((x, k) => x + p[k] / n), [0, 0, 0]); V.push(...m, 0, 0, z, zai); K[i].forEach(p => V.push(...p, 0, 0, z, zai)); for (let j = 0; j < n; j++) I.push(c, c + 1 + j, c + 1 + (j + 1) % n); }
    };
    const kiri = (z, ue, hw, hh, p, n = 52, x0 = 0) => Array.from({ length: n }, (_, j) => { const a = j / n * 2 * PI, c = cos(a), s = sin(a); return [x0 + hw * Math.sign(c) * abs(c) ** (2 / p), ue - hh + hh * Math.sign(s) * abs(s) ** (2 / p), z]; });
    const owari = () => S.push(I.length);
    // 鼻先：[前の距離, 上の高さ, 半分の幅, 半分の厚み, 角ばり]
    rofuto([[3.07, .4, .05, .014, 2.4], [3.05, .42, .105, .03, 3], [2.96, .443, .142, .045, 3.6], [2.65, .482, .16, .068, 4], [2.25, .526, .176, .093, 4.2], [1.85, .568, .2, .118, 4.4], [1.45, .61, .238, .145, 4.6], [1.1, .647, .285, .168, 4.8], [.8, .678, .345, .186, 5], [.55, .702, .41, .2, 5], [.3, .718, .49, .21, 5], [.02, .725, .57, .215, 5]].map(a => kiri(...a)), 0);
    // 前の低い羽：2枚と、両端の立ち板
    for (const g of [1, -1]) {
      const hane = (z, d, y, at, x0, x1) => [x0, mix(x0, x1, .35), mix(x0, x1, .8), x1].map((x, i) => Array.from({ length: 14 }, (_, j) => { const a = j / 14 * 2 * PI, u = cos(a), v = sin(a); return [g * x, y + [0, .012, .03, .05][i] + at * v * (.55 + .45 * u) + u * d * .14, z + u * d]; }));
      rofuto(hane(3.12, .17, .1, .014, .1, .93), 2); rofuto(hane(2.86, .09, .165, .01, .16, .92), 2);
      rofuto([[3.3, .1, .06], [3.05, .13, .1], [2.8, .15, .12], [2.72, .15, .1]].map(([z, y, h]) => [[g * .925, y - h, z], [g * .94, y - h, z], [g * .94, y + h, z], [g * .925, y + h, z]]), 2);
      // 腕：車体から前輪へ
      const bou = (p, q, w, h) => { const a = q.map((x, k) => x - p[k]), l = hypot(...a), t = a.map(x => x / l), u = [t[1] * 0 - t[2] * 1, 0, t[0] * 1], ul = hypot(...u) || 1, b = u.map(x => x / ul), c = [t[1] * b[2] - t[2] * b[1], t[2] * b[0] - t[0] * b[2], t[0] * b[1] - t[1] * b[0]]; rofuto([p, q].map(o => Array.from({ length: 10 }, (_, j) => { const A = j / 10 * 2 * PI; return o.map((x, k) => x + b[k] * w * cos(A) + c[k] * h * sin(A)); })), 2); };
      bou([g * .15, .485, 2.26], [g * .66, .51, 1.97], .03, .007); bou([g * .19, .55, 1.6], [g * .66, .51, 1.93], .028, .007);
      bou([g * .13, .31, 2.3], [g * .66, .2, 1.97], .032, .008); bou([g * .17, .34, 1.62], [g * .66, .2, 1.91], .032, .008); bou([g * .15, .43, 2.12], [g * .66, .42, 2.1], .016, .007);
    }
    owari();
    // 前輪：まわして作る。切れ角は描くときに付ける
    const W = [[-.165, .2], [-.168, .26], [-.166, .3], [-.158, .325], [-.142, .339], [-.118, .345], [-.06, .347], [0, .3475], [.06, .347], [.118, .345], [.142, .339], [.158, .325], [.166, .3], [.168, .26], [.165, .2]];
    rofuto(W.map(([x, r]) => Array.from({ length: 56 }, (_, j) => { const a = j / 56 * 2 * PI; return [x, r * cos(a), r * sin(a)]; })), 1);
    for (const g of [1, -1]) rofuto([[.15, .2], [.128, .19], [.12, .12], [.135, .05], [.135, .001]].map(([x, r]) => Array.from({ length: 40 }, (_, j) => { const a = j / 40 * 2 * PI; return [g * x, r * cos(a), r * sin(a)]; })), 3);
    owari();
    return { V: new Float32Array(V), I: new Uint16Array(I), S };
  }

  // ── 過ぎていく案内板 ────────────────────────────
  const KOTO = ['残高の確認', '棚卸の立会い', '引当金の根拠', '税効果の見直し', '注記の下書き', '監査の質問への回答', '開示の様式', '連結の資料', '売上の計上日', '固定資産の台帳'], IW = 1024, IH = 151;
  function itaE() {   // 左の列は印の前、右の列は印のあと
    const c = D.createElement('canvas'), x = c.getContext('2d'); c.width = IW * 2; c.height = IH * KOTO.length; x.fillStyle = '#101216'; x.fillRect(0, 0, c.width, c.height); x.textBaseline = 'middle'; x.lineJoin = 'round';
    KOTO.forEach((t, n) => { for (const z of [0, 1]) { const X = z * IW, Y = n * IH; x.strokeStyle = '#8E939C'; x.lineWidth = 4; x.strokeRect(X + 5, Y + 5, IW - 10, IH - 10); x.font = '700 102px "M PLUS 1","Hiragino Sans","Noto Sans CJK JP",sans-serif'; x.fillStyle = '#F4F5F6'; const w = x.measureText(t).width, s = min(1, (IW - 202) / w); x.save(); x.translate(X + 166, Y + IH / 2 + 5); x.scale(s, 1); x.fillText(t, 0, 0); x.restore();
      if (z) { x.fillStyle = '#F4F5F6'; x.fillRect(X + 24, Y + 20, 118, 111); x.fillStyle = '#101216'; x.font = '800 92px "M PLUS 1","Hiragino Sans","Noto Sans CJK JP",sans-serif'; x.textAlign = 'center'; x.fillText('済', X + 83, Y + IH / 2 + 5); x.textAlign = 'left'; } else { x.strokeStyle = '#6E737C'; x.lineWidth = 4; x.strokeRect(X + 27, Y + 23, 112, 105); } } });
    return c;
  }

  // ── 描く（WebGL2） ────────────────────────────
  const ATAMA = `#version 300 es
precision highp float; precision highp int;
float ha(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y); }
`, TATSU = ATAMA + `
uniform vec4 uC[${NC}]; uniform vec4 uP0,uP1,uQ0,uQ1,uV; uniform vec2 uCd,uR,uY;
vec3 michi(float s,out float h){ float t=(s-uCd.x)/uCd.y; int i=clamp(int(floor(t)),0,${NC - 2}); float u=t-float(i),v=u*u,w=v*u; vec4 a=uC[i],b=uC[i+1];
  vec2 p=(2.*w-3.*v+1.)*a.xy+(3.*v-2.*w)*b.xy+uCd.y*((w-2.*v+u)*vec2(sin(a.z),cos(a.z))+(w-v)*vec2(sin(b.z),cos(b.z))); h=mix(a.z,b.z,u); return vec3(p.x,0.,p.y); }
vec3 basho(vec3 q){ float h; vec3 c=michi(q.x,h); return vec3(c.x+cos(h)*q.y,q.z,c.z-sin(h)*q.y); }
vec3 me(vec3 w,float u){ vec4 p=mix(uP0,uP1,u),q=mix(uQ0,uQ1,u);
  p.y+=uY.x*(sin(p.w*.9)+.6*sin(p.w*2.3+1.)+.4*sin(p.w*5.3+2.)); q.y+=uY.y*(sin(p.w*.7+.5)+.55*sin(p.w*1.9)+.4*sin(p.w*4.1));
  vec3 d=w-p.xyz; float c=cos(q.x),s=sin(q.x); d=vec3(d.x*c-d.z*s,d.y,d.x*s+d.z*c); c=cos(q.y); s=sin(q.y); d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c); c=cos(q.z); s=sin(q.z); return vec3(d.x*c-d.y*s,d.x*s+d.y*c,d.z); }
vec4 utsusu(vec3 m){ return vec4(m.x*uV.w*uV.x*2./uR.x+m.z*(2.*uV.y/uR.x-1.),m.y*uV.x*2./uR.y+m.z*(1.-2.*uV.z/uR.y),m.z*1.0006-.4,m.z); }
`, MURA = `
uniform float uL; uniform vec4 uMe; uniform float uAka[5]; uniform vec4 uMon;
float F(float x,float P,float w){ return floor(x/P)*w+min(mod(x,P),w); }
float nami(float s,float L,float g){ float r=1.; for(int n=1;n<4;n++){ float q=.41888*float(n),x=q*L*.5; r+=2.*exp(-.5*q*q*g*g)*(x<.01?1.:sin(x)/x)*cos(q*(s-L*.5)); } return max(r,0.); }
`;
  const SH = {
    hikari: [TATSU + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec3 c; uniform float uKoko,uL,uUsu,uKiri; out vec3 vC; out vec3 vT;
void main(){ float w=float(gl_VertexID&1)*2.-1.,u=float(gl_VertexID/2)/8.,s=a.x+${SYUU}.*ceil((uKoko-a.x)/${SYUU}.); vec3 q=vec3(s+a.w*(.5-u),a.y,a.z),m=me(basho(q),u);
  float z=max(m.z,.4),p=b.x*2.*uV.x/z,pm=max(p,uUsu),h=b.x*pm/p; if(b.z<.5) q.z+=w*h; else q.y+=w*h; m=me(basho(q),u); gl_Position=utsusu(m);
  vT=vec3(w,u,smoothstep(3.,14.,pm/max(uUsu,1.)*1.5)); vC=c*b.y*pow(p/pm,1.05)*pow((a.w+.3)/(a.w+.3+uL),b.w)*exp(-z/uKiri)*smoothstep(.8,4.,z); }`,
    ATAMA + `in vec3 vC,vT; uniform float uL; out vec4 o; void main(){ float v=vT.x*vT.x,g=mix(exp(-v*3.4)*smoothstep(1.,.8,v),(1.-.5*v)*smoothstep(1.,.84,v),vT.z),h=smoothstep(0.,.10,vT.y)*smoothstep(1.,.955,vT.y); vec3 c=mix(vC,vec3(dot(vC,vec3(.33,.45,.22))),.45*exp(-v*7.)); o=vec4(c*g*mix(1.,h,clamp(uL*.5,0.,1.)),0.); }`],
    men: [TATSU + `uniform vec4 uMen; uniform vec2 uHani; out vec3 vQ;
void main(){ float k=float(gl_VertexID&1),t=float(gl_VertexID/2)/96.; vQ=vec3(uP1.w+mix(uHani.x,uHani.y,pow(t,2.6)),mix(uMen.xy,uMen.zw,k)); gl_Position=utsusu(me(basho(vQ),1.)); }`,
    ATAMA + MURA + `in vec3 vQ; uniform int uKind; uniform float uWaku,uKage; uniform sampler2D uJ; uniform vec4 uD; uniform vec2 uR; out vec4 o;
float hako(float s,float a,float b,float L){ return clamp((min(s,b)-max(s-L,a))/L,0.,1.); }
void main(){ float s=vQ.x,x=vQ.y,y=vQ.z,d=abs(s-uMe.z),fs=fwidth(s),L=max(uL,fs*1.2); vec3 c=vec3(0);
  float mg=nami(s,uL,3.8),hi=nami(s+7.5,uL,3.8);
  if(uKind==0){
    float fx=fwidth(x),tk=1.-smoothstep(.008,.05,fx),kz=exp(-d/70.);
    float n1=mix(.5,no(vec2(x*38.,s/(.028+.5*uL)+9.)),tk),n2=no(vec2(x*5.5,s/(.3+1.6*uL))),n3=no(vec2(x*1.3+20.,s/(3.+2.*uL)));
    float ter=mg/(1.+pow((x-7.)/6.5,2.))+hi/(1.+pow((x+7.)/6.5,2.));
    float k=(.62+.8*(n1-.5)+.42*(n2-.5)+.3*(n3-.5))*(1.-.2*exp(-pow((abs(x)-.95)/.3,2.)));
    c=vec3(.0078,.0086,.0106)*k*(.3+1.1*ter)*(uMe.w>0.?1.:.6);
    // 路面に映る灯り。遠い所ほど、よく映る
    float he=uMe.y,cs=he/sqrt(he*he+d*d),fr=.006+.7*pow(1.-cs,4.6),tz=he/(he+5.8);
    for(int k2=0;k2<2;k2++){ float X=k2==0?9.2:-9.2,xr=mix(uMe.x,X,tz),sg=.045+.021*d,g=exp(-pow((x-xr)/sg,2.))+.22*exp(-pow((x-xr)/(sg*2.6),2.)),D=d/tz; c+=vec3(1.,.98,.95)*g*fr*.78*(.2+1.6*n1*n1+.35*n2)*nami(uMe.z+uMe.w*D+(k2==0?0.:7.5),uL,1.5+.11*D)*(uMe.w>0.?1.:.16); }
    c+=vec3(.82,.9,1.)*exp(-pow(x/(1.6+.16*d),2.))*fr*.03*(.3+1.2*n1);
    if(uD.w>0.&&uMe.w>0.){ float yy=uR.y-gl_FragCoord.y-uD.y,xx=(gl_FragCoord.x-uD.x)/uD.z,w=0.; if(yy>0.&&xx>-.2&&xx<1.2){ for(int i=0;i<6;i++) w+=textureLod(uJ,vec2(xx+(n1-.5)*.006,1.-(yy*(.28+.24*float(i))+2.)/uD.w),1.2+yy/uD.w*1.6).r; c+=vec3(.93,.96,1.)*w/6.*smoothstep(-.2,.02,xx)*smoothstep(1.2,.98,xx)*exp(-yy/uD.w*1.15)*(.12+1.1*fr)*(.2+1.7*n1*n1+.2*n2)*1.35; } }
    // 白い線と、出発の枠
    float sen=1.-smoothstep(.065,.065+fx*1.3,abs(abs(x)-5.6)); c=mix(c,vec3(.21,.22,.235)*(.16+.8*ter)*(.7+.5*n1),sen*.92);
    float yk=hako(s,uWaku,uWaku+.17,L)*(1.-smoothstep(1.3,1.3+fx,abs(x))),tt=hako(s,uWaku-1.35,uWaku+.17,L)*(1.-smoothstep(.085,.085+fx,abs(abs(x)-1.22))); c=mix(c,vec3(.36,.375,.39)*(.35+.65*ter),max(yk,tt)*.95*step(.5,uMe.w));
    // 赤い灯りの照り返し
    float tm=he/(he+uMon.y),dr=uMon.x*tm,su=0.; for(int i=0;i<5;i++){ float X=(float(i)-2.)*uMon.z,xr=mix(uMe.x,X,tm); su+=uAka[i]*exp(-pow((x-xr)/(.05+.035*d),2.))*exp(-pow(log(max(d,.05)/dr)/.95,2.)); float R2=pow(d-uMon.x,2.)+uMon.y*uMon.y+x*x; c+=vec3(1.,.055,.03)*uAka[i]*.075*uMon.y/pow(R2,1.1)*(.3+1.1*n1); }
    c+=vec3(1.,.06,.035)*su*(.045+fr)*1.1*(.15+1.7*n1*n1);
    c*=1.-uKage*.8*smoothstep(1.25,.45,abs(x-uMe.x))*smoothstep(3.6,2.2,d);
  } else {
    float g=x>0.?mg:hi,Y=y/.9,n=.5*no(vec2(y*26.,s/(.05+.8*uL)))+.5*no(vec2(y*6.,s/(.6+uL))),ts=(F(s,3.75,.05)-F(s-L,3.75,.05))/L;
    c=vec3(.0145,.0158,.0192)*(.3+.9*smoothstep(0.,1.,Y))*(.25+.85*g)*(.7+.6*n)*(1.-.8*ts);
    c*=1.-.4*exp(-pow((Y-.36)/.018,2.))-.4*exp(-pow((Y-.70)/.018,2.));
    c+=vec3(.105,.112,.128)*smoothstep(.965,.99,Y)*(.12+.6*g);
    for(int i=0;i<5;i++) c+=vec3(1.,.055,.03)*uAka[i]*.24/(6.+pow(d-uMon.x*.8,2.))*(.35+.9*n)*(.25+.9*Y);
    c*=mix(.55,1.,smoothstep(0.,.12,Y));
  }
  float kz=exp(-d/240.); c=mix(vec3(.0055,.007,.0108),c,kz); o=vec4(c,0.); }`],
    biru: [TATSU + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform float uKoko; out vec4 vQ; out float vZ;
void main(){ int v=gl_VertexID%6,f=gl_VertexID/6; vec2 c=vec2(v==1||v==2||v==4,v==2||v==4||v==5); float g=${SYUU}.*ceil((uKoko-a.y)/${SYUU}.),s=g+(f==0?mix(a.x,a.y,c.x):f==1?a.x:a.y),x=f==0?a.z:mix(a.z,a.w,c.x);
  vec3 m=me(basho(vec3(s,x,c.y*b.x)),1.); vZ=m.z; vQ=vec4(f==0?s:x,c.y*b.x,f==0?1.:.55,b.y); gl_Position=utsusu(m); }`,
    ATAMA + `in vec4 vQ; in float vZ; out vec4 o; void main(){ float y=vQ.y,kai=smoothstep(.0,.12,abs(fract((y-.2)/3.4)-.5)); vec3 c=vec3(.0026,.0032,.0048)*(.7+.6*vQ.w)*(.86+.14*kai)*vQ.z; c+=vec3(.0075,.008,.009)*exp(-y/3.6)*vQ.z; o=vec4(mix(vec3(.0068,.0088,.0135),c,exp(-vZ/210.)),0.); }`],
    sora: [`#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,.9999,1.); }`,
    ATAMA + `uniform vec4 uV,uQ1; uniform vec2 uR; out vec4 o;
void main(){ vec2 p=vec2((gl_FragCoord.x-uV.y)*uV.w,gl_FragCoord.y-uR.y+uV.z)/uV.x; float c=cos(uQ1.z),s=sin(uQ1.z); p=vec2(p.x*c+p.y*s,-p.x*s+p.y*c); float e=atan(p.y)-uQ1.y,a=uQ1.x+atan(p.x);
  vec3 k=mix(vec3(.0125,.0168,.0275),vec3(.0022,.0031,.0062),1.-exp(-max(e,0.)*3.2)); float n=no(vec2(a*2.2,e*7.))*.6+no(vec2(a*5.,e*15.))*.4; k*=.8+.5*n*exp(-max(e,0.)*2.); k+=vec3(.009,.0095,.0105)*exp(-max(e,0.)*22.);
  vec2 g=vec2(a*260.,e*260.),i=floor(g); float h=ha(i+7.); if(uV.w>0.&&e>0.&&h>.965-.02*exp(-e*60.)) k+=mix(vec3(1.,.9,.76),vec3(.8,.9,1.),ha(i+3.))*.13*exp(-e*52.)*smoothstep(.4,.1,length(fract(g)-.5)); o=vec4(k,0.); }`],
    ita: [TATSU + `uniform vec4 uIta,uItaO; uniform float uN; out vec2 vU;
void main(){ int v=gl_VertexID; vec2 c=vec2(v&1,v>>1); float u=uN<1.5?1.:(float(gl_InstanceID)+.5)/uN; vU=vec2(c.x*.5+uItaO.w*.5,(uItaO.z+1.-c.y)/${KOTO.length}.); gl_Position=utsusu(me(basho(vec3(uIta.x,uIta.y+(c.x*2.-1.)*uItaO.x,uIta.z+(c.y*2.-1.)*uItaO.y)),u)); }`,
    ATAMA + `in vec2 vU; uniform sampler2D uE; uniform vec2 uAk; out vec4 o; void main(){ vec3 c=pow(texture(uE,vU).rgb,vec3(2.2))*uAk.x; o=vec4(c*uAk.y,uAk.y); }`],
    kuruma: [TATSU + `layout(location=0) in vec3 a; layout(location=1) in vec4 n; uniform vec4 uWa; uniform vec3 uKr; out vec3 vP,vN; flat out float vM;
void main(){ vec3 p=a,m=n.xyz; if(uWa.w>.5){ float c=cos(uWa.z),s=sin(uWa.z); p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+vec3(uWa.x,.3475,uWa.y); m=vec3(m.x*c+m.z*s,m.y,-m.x*s+m.z*c); } vP=p; vN=m; vM=n.w;
  if(uWa.w<.5) p.y+=(p.z-.2)*uKr.y; float c=cos(uKr.x),s=sin(uKr.x); gl_Position=utsusu(me(vec3(uP1.x+c*p.x+s*p.z,p.y,uP1.z-s*p.x+c*p.z),1.)); }`,
    ATAMA + MURA + `in vec3 vP,vN; flat in float vM; out vec4 o;
vec3 utsuri(vec3 P,vec3 r,float ar){ vec3 c=mix(vec3(.020,.025,.036),vec3(.0035,.0046,.0075),smoothstep(0.,.75,r.y))*smoothstep(-.12,.06,r.y)+vec3(.006,.0065,.0075)*smoothstep(.05,-.2,r.y);
  float l=max(length(r.xy),.001); for(int k=0;k<2;k++){ vec2 d=vec2((k==0?9.2:-9.2)-P.x,6.7-P.y); float a=atan(r.x,r.y)-atan(d.x,d.y),w=ar+.012,sl=uMe.z+P.z+r.z/l*length(d); c+=vec3(1.,.98,.95)*exp(-a*a/(w*w))*(.35+1.5*nami(sl+(k==0?0.:7.5),uL*.35,1.1+ar*14.))*smoothstep(-.05,.1,r.y)*exp(-abs(r.z/l)*.09); }
  float a=atan(abs(r.x),max(r.y,-.2)),q=smoothstep(.85,1.1,a)*smoothstep(1.62,1.35,a),sl=uMe.z+r.z/l*13.; c+=vec3(.95,.93,.9)*q*.10*(.3+1.4*no(vec2(a*22.,sl/(2.+uL)+(r.x>0.?0.:50.))));
  c+=vec3(.95,.97,1.)*smoothstep(.62,.40,abs(r.x/max(r.z,.01)))*step(0.,r.z)*smoothstep(-.02,.02,r.y)*smoothstep(.12,.03,r.y)*.022;
  for(int i=0;i<5;i++){ vec3 g=normalize(vec3((float(i)-2.)*uMon.z,uMon.y+${ME},uMon.x)-P); float t=max(1.-dot(r,g),0.); c+=vec3(1.,.07,.04)*uAka[i]*(7.*exp(-t/(.00022+ar*ar*.5))+.05*exp(-t/.03))*(1.-smoothstep(.1,.2,ar)*.6); } return c; }
void main(){ vec3 n=normalize(vN),e=normalize(vec3(0,${ME},0)-vP),r=reflect(-e,n); float v=max(dot(n,e),0.),f=pow(1.-v,5.); vec3 c;
  float mg=nami(uMe.z+vP.z,uL*.5,3.)*smoothstep(-.4,.9,n.x*.8+n.y*.6),hi=nami(uMe.z+vP.z+7.5,uL*.5,3.)*smoothstep(-.4,.9,-n.x*.8+n.y*.6);
  if(vM<.5) c=utsuri(vP,r,.012)*(.05+.9*f)*1.5*smoothstep(.25,1.1,vP.z)+vec3(.0007,.0008,.001)*(mg+hi);
  else if(vM<1.5) c=vec3(.0030,.0032,.0036)*(.12+mg+hi)*(.9+.2*no(vP.xz*60.))+utsuri(vP,r,.26)*(.022+.5*f);
  else if(vM<2.5) c=utsuri(vP,r,.16)*(.025+.34*f)+vec3(.0012,.0013,.0016)*(mg+hi);
  else c=utsuri(vP,r,.3)*(.012+.05*f)+vec3(.0014)*(mg+hi);
  o=vec4(c,.5); }`],
    chiisaku: [`#version 300 es
out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p*.5+.5; gl_Position=vec4(p,0.,1.); }`,
    ATAMA + `in vec2 vU; uniform sampler2D uA; uniform vec2 uHo; uniform float uS; out vec4 o; void main(){ vec3 c=vec3(0); if(uS>.5){ for(int i=0;i<4;i++){ vec3 t=texture(uA,vU+uHo*(vec2(i&1,i>>1)*2.-1.)).rgb; c+=min(max(t-.9,0.),vec3(5.))*.25; } } else { float w=0.; for(int i=-5;i<6;i++){ float g=exp(-float(i*i)/5.); c+=texture(uA,vU+uHo*float(i)).rgb*g; w+=g; } c/=w; } o=vec4(c,1.); }`],
    awase: [null, ATAMA + `in vec2 vU; uniform sampler2D uA,uB,uK; uniform vec2 uR; uniform vec4 uKg,uKo,uJi[10],uMi; uniform int uJn; uniform vec4 uSh; out vec4 o;
float maru(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
void main(){ vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),d=p-uMi.xy; float px=uMi.w,k=uKo.y*smoothstep(.8,-.8,maru(p-uKg.xy,uKg.zw,uKo.x)),r=length(d),w=smoothstep(uMi.z*.9,uMi.z*1.75,r); vec4 t0=texture(uA,vU); w*=1.-1.7*min(t0.a,.5); vec3 c;
  if(w>.004){ c=vec3(0); float j=ha(p); for(int i=0;i<18;i++){ vec2 q=uMi.xy+d*(1.-.13*w*(float(i)+j)/18.); c+=texture(uA,vec2(q.x,uR.y-q.y)/uR).rgb; } c*=(1.-.5*w)/18.; } else c=t0.rgb;
  if(k>0.){ vec2 q=p-uKg.xy+uKg.zw; q.y=2.*uKg.w-q.y; c=mix(c,texture(uK,q/vec2(textureSize(uK,0))).rgb,k); }
  c+=texture(uB,vU).rgb*.36*(1.-.6*k)*(1.-.5*w);
  vec2 g=(p-uR*vec2(.5,.45))/uR; c*=mix(1.-.45*smoothstep(.25,.75,dot(g,g)*2.2),1.,k); c*=1.-.82*smoothstep(uSh.x,uSh.y,p.y)*(1.-k);
  c=1.-exp(-c*uSh.z*mix(1.,1.25,k)); float m=0.; for(int i=0;i<uJn;i++){ vec2 q=max(max(uJi[i].xy-p,p-uJi[i].zw),0.); m=max(m,1.-smoothstep(0.,uSh.w,length(q))); } m*=1.-k; float y=max(c.r,max(c.g,c.b)); c*=mix(1.,.115*(1.-exp(-y/.115))/max(y,1e-4),m);
  c=pow(max(c*1.03-.0016,0.),vec3(.4545)); c=mix(c,c*c*(3.-2.*c),.22); c+=(ha(p+fract(uKo.z)*61.)-.5)*.02; o=vec4(c,1.); }`]
  };
  SH.awase[0] = SH.chiisaku[0];

  let gl, cv, P = {}, B = {}, F = null, W = 0, H = 0, dpr = 1, kake = 1.5, hdr = false, nuki = false;
  const purogu = ([v, f]) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); return p; };
  const shirabe = (na, p) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const e = gl.getAttachedShaders(p).map(h => gl.getShaderInfoLog(h)).join('\n') + gl.getProgramInfoLog(p); throw new Error(na + ' ' + e.slice(0, 600)); } const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i), k = u.name.replace('[0]', ''); U[k] = [gl.getUniformLocation(p, u.name), u.type, u.size]; } P[na] = { p, U }; };
  const ire = (na, ...oo) => { const q = P[na]; gl.useProgram(q.p); for (const o of oo) for (const k in o) { const u = q.U[k]; if (!u) continue; const v = o[k], [l, t, n] = u; if (t === gl.FLOAT) n > 1 ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else gl.uniform1i(l, v); } };
  const hako = (data, ...at) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const st = at.reduce((x, y) => x + y[0], 0) * 4; let o = 0; at.forEach(([n, d], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); gl.vertexAttribDivisor(i, d); o += n * 4; }); return a; };
  async function jumbi() {
    cv = D.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('koma') || /apple/i.test(navigator.vendor) }); if (!gl) return false;
    hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); const hei = gl.getExtension('KHR_parallel_shader_compile'), pp = Object.entries(SH).map(([k, v]) => [k, purogu(v)]);
    if (hei) while (pp.some(([, p]) => !gl.getProgramParameter(p, hei.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 16));
    for (const [k, p] of pp) shirabe(k, p);
    const m = machi(), k = kuruma(); B.hikari = hako(m.L, [4, 1], [4, 1], [3, 1]); B.nh = m.n; B.biru = hako(m.B, [4, 1], [4, 1]); B.nb = m.m; B.kuruma = hako(k.V, [3, 0], [4, 0]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, k.I, gl.STATIC_DRAW); B.S = k.S; B.kara = gl.createVertexArray(); gl.bindVertexArray(null);
    B.dai = gl.createTexture(); B.ita = gl.createTexture(); const hari = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.ita); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, itaE()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
    hari(); const ji = KOTO.join('') + '済'; if (D.fonts) B.moji = Promise.all(['700 82px "M PLUS 1"', '800 74px "M PLUS 1"'].map(f => D.fonts.load(f, ji))).then(() => { hari(); if (tomari) egaku(); }, () => { });
    return true;
  }
  function daiE() {   // 題の字の形を、いまの場所のまま写しとる
    const c = D.createElement('canvas'), x = c.getContext('2d'), b = dai.getBoundingClientRect(), k = 1024 / max(b.width, 1), cs = getComputedStyle(dai); c.width = 1024; c.height = max(8, Math.round(b.height * k)); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, c.height); x.fillStyle = '#fff'; x.scale(k, k); x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.textBaseline = 'alphabetic'; try { x.letterSpacing = cs.letterSpacing; x.fontKerning = 'normal'; } catch (e) { /* 字間が合わないだけ */ }
    for (const n of dai.children) { const r = n.getBoundingClientRect(), w = x.measureText(n.textContent).width || 1; x.save(); x.translate(r.left - b.left, r.top - b.top + r.height * .5 + parseFloat(cs.fontSize) * .36); x.scale(r.width / w, 1); x.fillText(n.textContent, 0, 0); x.restore(); }
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, B.dai); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
  }
  function men0(w, h) {   // 描く面を作り直す
    if (F) { for (const t of F.t) gl.deleteTexture(t); for (const f of F.f) gl.deleteFramebuffer(f); for (const r of F.r) gl.deleteRenderbuffer(r); }
    const fm = hdr ? gl.RGBA16F : gl.RGBA8, sa = min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, fm, gl.SAMPLES) || [0])[0] || 0); F = { t: [], f: [], r: [] };
    const e = (w, h) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fm, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); F.t.push(t); F.f.push(f); return { t, f, w, h }; };
    F.A = e(w, h); const q = [max(1, w >> 2), max(1, h >> 2)]; F.B = e(...q); F.C = e(...q);
    const ms = (w, h) => { const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), z = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sa, fm, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sa, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); F.f.push(f); F.r.push(c, z); return f; };
    F.M = ms(w, h); const kw = Math.ceil(min(800, Z.w) * dpr), kh = Math.ceil(170 * dpr); F.K = e(kw, kh); F.KM = ms(kw, kh);
  }

  // ── 画面の寸法。題の下のふちが、道の先になる ─────────────────
  const aka = new Float32Array(5), Z = { cx: 720, cy: 420, f: 720, ji: new Float32Array(40), jn: 0, mon: [14, 4, .9, 0] };
  const dan = $('.t-mado'), akari = $('.t-akari'), tama = akari ? [...akari.children] : [], kagami = $('.t-kagami'), shita = $('.t-shita'), koe = $('.t-koe'), kekka = $('.t-kekka');
  function hakaru() {
    const r = hero.getBoundingClientRect(), w = r.width, h = min(r.height, 1180), d = min(devicePixelRatio || 1, kake, Math.sqrt(3.4e6 / (w * h))), cw = max(2, Math.round(w * d)), ch = max(2, Math.round(h * d));
    const t = dai.getBoundingClientRect(), fs = parseFloat(getComputedStyle(dai).fontSize); Z.cx = nuki ? t.left + t.width / 2 - r.left : w / 2; Z.cy = t.bottom - r.top - fs * .04; Z.f = max(w * .5, min(h * .42, w * .62)); Z.w = w; Z.h = h; Z.top = r.top; Z.left = r.left;
    if (tama.length) { const a = tama.map(x => x.offsetLeft + x.offsetWidth / 2 + akari.offsetLeft + dan.offsetLeft), y = dan.offsetTop + akari.offsetTop + tama[2].offsetTop + tama[2].offsetHeight / 2; Z.mon = [14, ME + (Z.cy - y) / Z.f * 14 - ME, (a[4] - a[0]) / 4 / Z.f * 14, 0]; akari.style.transformOrigin = `${Z.cx - dan.offsetLeft - akari.offsetLeft}px ${Z.cy - dan.offsetTop - akari.offsetTop}px`; }
    const kakure = hero.hasAttribute('data-tamesu') || hero.hasAttribute('data-deta') && matchMedia('(max-width:820px),(max-height:880px)').matches;   // 下の段が引いているあいだは、道を手前まで見せる
    let n = 0; const j = Z.ji, tasu = (e, x = 6, y = 4) => { if (!e || n > 9) return; const b = e.getBoundingClientRect(); if (!b.width) return; j[n * 4] = (b.left - r.left - x) * d; j[n * 4 + 1] = (b.top - r.top - y) * d; j[n * 4 + 2] = (b.right - r.left + x) * d; j[n * 4 + 3] = (b.bottom - r.top + y) * d; n++; };
    if (!nuki) { tasu(dai, 10, -fs * .06); tasu($('.t-kaki')); tasu($('.t-mei')); if (!kakure) { tasu($('.t-soba')); tasu($('.t-nani')); tasu($('.t-sumi')); } if (n < 10) { const a = $('.a'); const b = a && a.getBoundingClientRect(); j[n * 4] = -99; j[n * 4 + 1] = -99; j[n * 4 + 2] = w * d + 99; j[n * 4 + 3] = (b ? b.height - 8 : 56) * d; n++; } if (kekka && !kekka.hidden) tasu(kekka); if (koe && koe.textContent) tasu(koe); }
    Z.dai = [(t.left - r.left) * d, Z.cy * d, t.width * d, t.height * d]; const kagi = [t.width, t.height, fs, D.fonts ? D.fonts.status : ''].join(); if (gl && kagi !== Z.kagi) { Z.kagi = kagi; daiE(); }
    Z.jn = n; const sh = shita ? shita.getBoundingClientRect().top - r.top : h; Z.shT = nuki ? [h * 9, h * 10] : kakure ? [h * .8, h * 1.25] : [sh - h * .1, sh + 70]; if (!Z.sh || tomari || nuki || dankai === 'hajime') Z.sh = Z.shT;
    if (gl && (cw !== W || ch !== H || d !== dpr)) { W = cv.width = cw; H = cv.height = ch; dpr = d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; men0(W, H); atarashii = true; }
  }

  // ── 1枚を描く ────────────────────────────────
  const SUMI = 90, itaS = n => n * 60 - 14, itaX = n => (n & 1 ? 1 : -1) * 10.7;
  function sekai(kagami, hiroku, sen) {   // 前、または鏡の中
    const moto = floor(J.s / SYUU) * SYUU, L0 = J.s - maeS(kagami ? .03 : ROKOU), a = meDe(J.s - L0), b = meDe(J.s), pi = kagami ? PI : 0; let h0 = a.h, h1 = b.h; if (kagami) { h0 = a.m; h1 = b.m; }
    const yo = lim(J.v / JUNKOU, 0, 1.5), y = kagami ? 1.12 : ME, K = { uC: C, uCd: [i0 * DS - moto, DS], uP0: [a.X, y, a.Z, a.s - moto], uP1: [b.X, y, b.Z, b.s - moto], uQ0: [h0 + pi, 0, kagami ? 0 : J.kata, 0], uQ1: [h1 + pi, 0, kagami ? 0 : J.kata, 0], uV: kagami ? [kagami.w * (hiroku || 2.5), kagami.w / 2, kagami.h * (sen || .64), -1] : [Z.f * dpr, Z.cx * dpr, Z.cy * dpr, 1], uR: kagami ? [kagami.w, kagami.h] : [W, H], uY: kagami ? [0, 0] : [.0045 * yo, .0011 * yo], uL: L0, uMe: [J.yoko, y, J.s - moto, kagami ? -1 : 1], uAka: aka, uMon: [max(1.2, J.mon - J.s), Z.mon[1], Z.mon[2], 0] };
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.bindVertexArray(B.kara); ire('sora', K); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    const hani = kagami ? [3, -158] : [-3, 430]; ire('men', K, { uHani: hani, uWaku: J.waku - moto, uKage: kagami ? 0 : 1, uKind: 0, uMen: [-6.05, 0, 6.05, 0], uJ: 3, uD: kagami || nuki ? [0, 0, 1, 0] : Z.dai }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194);
    for (const g of [1, -1]) { ire('men', { uKind: 1, uMen: [g * 6, 0, g * 6, .9] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194); }
    const koko = J.s - moto - (kagami ? 158 : 14); gl.bindVertexArray(B.biru); ire('biru', K, { uKoko: koko }); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, B.nb);
    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(B.hikari); ire('hikari', K, { uKoko: koko, uUsu: 1.5 * dpr, uKiri: kagami ? 260 : 240 }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 18, B.nh);
    // 案内板。前から来るときは露光で流れ、鏡の中では読める
    gl.bindVertexArray(B.kara); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, B.ita); ire('ita', K, { uE: 0 });
    const ni = floor((J.s + 14) / 60); if (!hiroku) for (let n = kagami ? ni - 2 : ni + 3; kagami ? n <= ni : n > ni - 1; kagami ? n++ : n--) { const s = itaS(n), d = J.s - s, m = ((n % KOTO.length) + KOTO.length) % KOTO.length; if (kagami ? d < 4 || d > 156 : d > 0) continue; const zumi = kagami && d > SUMI ? 1 : 0;
      ire('ita', { uIta: [s - moto, itaX(n), 2, 0], uItaO: [4.2, .62, m, zumi], uN: kagami ? 1 : 12, uAk: kagami ? [.95 + 1.6 * exp(-max(d - SUMI, 0) / 4) * zumi, 1] : [.5, 1 / 12] }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, kagami ? 1 : 12); }
    gl.depthMask(true); gl.disable(gl.BLEND);
    if (!kagami && !nuki0) { gl.bindVertexArray(B.kuruma); const muki = [b.m, J.hana, 0]; ire('kuruma', K, { uY: [0, 0], uKr: muki, uWa: [0, 0, 0, 0], uMe: K.uMe }); gl.drawElements(gl.TRIANGLES, B.S[0], gl.UNSIGNED_SHORT, 0); for (const g of [1, -1]) { ire('kuruma', { uWa: [g * .8, 1.95, J.wa * .3, 1] }); gl.drawElements(gl.TRIANGLES, B.S[1] - B.S[0], gl.UNSIGNED_SHORT, B.S[0] * 2); } }
  }
  let nuki0 = false, kr = null;
  function egaku() {
    if (!gl || !F) return; omote(); Z.sh = [mix(Z.sh[0], Z.shT[0], .09), mix(Z.sh[1], Z.shT[1], .09)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.M); gl.viewport(0, 0, W, H); gl.disable(gl.SCISSOR_TEST); gl.clearColor(.004, .005, .008, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); sekai(null);
    kr = null; if (kagami && J.kg > .01 && !nuki) { const b = kagami.getBoundingClientRect(), r = oki.getBoundingClientRect(); kr = { x: (b.left - r.left) * dpr, y: (b.top - r.top) * dpr, w: min(b.width * dpr, F.K.w), h: min(b.height * dpr, F.K.h) }; const w = Math.round(kr.w), h = Math.round(kr.h); gl.bindFramebuffer(gl.FRAMEBUFFER, F.KM); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); sekai({ w, h }); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.KM); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.K.f); gl.blitFramebuffer(0, 0, F.K.w, F.K.h, 0, 0, F.K.w, F.K.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.M); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.A.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(B.kara); gl.activeTexture(gl.TEXTURE0);
    const toosu = (a, b, ho, s) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, a.t); ire('chiisaku', { uA: 0, uHo: ho, uS: s }); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    toosu(F.A, F.B, [1 / W, 1 / H], 1); toosu(F.B, F.C, [1 / F.B.w, 0], 0); toosu(F.C, F.B, [0, 1 / F.B.h], 0);
    const km = J.v * 3.6, kaku = km < 40 ? 100 : km < 70 ? mix(100, 65, (km - 40) / 30) : mix(65, 40, (km - 70) / 30);   // 時速と、くっきり見える角度
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, F.K.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, F.B.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.A.t);
    ire('awase', { uA: 0, uB: 1, uK: 2, uR: [W, H], uKg: kr ? [kr.x + kr.w / 2, kr.y + kr.h / 2, kr.w / 2, kr.h / 2] : [-9, -9, 1, 1], uKo: [kr ? min(kr.h * .42, 40 * dpr) : 1, kr ? J.kg : 0, J.t % 1, 0], uJi: Z.ji, uJn: Z.jn, uMi: [Z.cx * dpr, Z.cy * dpr, Z.f * dpr * Math.tan(kaku / 2 * PI / 180), dpr], uSh: [Z.sh[0] * dpr, Z.sh[1] * dpr, 1.6, 30 * dpr] }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  }

  // ── 順番 ─────────────────────────────────
  // hajime 開いたとき → hashiru 走る → modoru 止まる → tomosu 1秒に1つずつ → osu 消えた。押すのを待つ → hashiru
  const BAN = [.2, .45, .7, .95, 1.2], KIE = 1.6; let tomari = false, keika = 0, dankai = 'hajime', tsuita = 0, machiJ = 0, kieta = 0, atarashii = true;
  const tenmetsu = (sel, k, on) => { for (const e of D.querySelectorAll(sel)) e.toggleAttribute(k, on); };
  function kizami(dt) {
    keika += dt;
    if (dankai === 'hajime') { tsuita = keika < KIE ? BAN.filter(b => keika >= b).length : 0; if (keika >= KIE) J.tomaru = false; if (keika >= 2.9) J.kgM = 1; if (keika > 4) dankai = 'hashiru'; }
    else if (dankai === 'modoru') { if (J.v === 0 && keika > 1) { dankai = 'tomosu'; keika = 0; } }
    else if (dankai === 'tomosu') tsuita = min(5, floor(keika));
    else if (dankai === 'hashiru' && !J.tomaru && keika > 1.5) J.kgM = 1;
    for (let i = 0; i < 5; i++) { const on = i < tsuita; aka[i] += ((on ? 1 : 0) - aka[i]) * chika(dt, on ? .035 : .02); if (aka[i] < .004) aka[i] = 0; }
    susumu(dt);
  }
  function hyouji() {
    tama.forEach((x, i) => x.style.setProperty('--a', aka[i].toFixed(3)));
    if (akari) { const z = J.mon - J.s; akari.style.transform = abs(z - 14) > .02 ? `scale(${(14 / max(z, .6)).toFixed(4)})` : ''; akari.style.visibility = z < 2.2 ? 'hidden' : ''; }
    if (dan) dan.style.setProperty('--kg', J.kg.toFixed(3));
  }

  // ── もう一度、スタートから ─────────────────────────
  let kesuT = 0, ittaka = false;
  const dasu = h => { clearTimeout(kesuT); kekka.innerHTML = h; kekka.hidden = !h; hakaru(); };
  const MOU = '<button type="button" class="t-mou">もう一度、スタートから</button>';
  function yarinaosu() {
    if (!gl || tomari) return; if (scrollY > 0) scrollTo({ top: 0, behavior: 'instant' }); const s = J.s + J.v * J.v / 34; J.waku = s + 4.5; J.mon = s + 14; J.tomaru = true; J.kgM = J.kfM = J.osuM = J.kaji = 0; osuTeko = false; dankai = 'modoru'; keika = tsuita = kieta = 0; machiJ = .2 + Math.random() * 2.8; ittaka = false; dasu('<p class="t-moji t-chiisai">灯りが消えたら、押してください。</p>'); hero.setAttribute('data-tamesu', ''); hero.removeAttribute('data-deta'); R.removeAttribute('data-osu'); koe.removeAttribute('data-deru'); shita.inert = true; hakaru(); atarashii = true; mawasu();
  }
  function hashiridasu() { dankai = 'hashiru'; keika = tsuita = 0; J.tomaru = false; J.tomeru = 17; hero.removeAttribute('data-tamesu'); shita.inert = false; hakaru(); }
  function kesu() { clearTimeout(kesuT); hero.removeAttribute('data-deta'); if (!kekka.hidden) dasu(''); }
  function oshita(ts) {   // 押した出来事の時刻と、消えた絵が出たコマの時刻をくらべる
    if (dankai === 'tomosu' || dankai === 'osu' && (!kieta || ts < kieta)) { dankai = 'hayai'; keika = tsuita = 0; hero.setAttribute('data-deta', ''); dasu(`<p class="t-moji">早すぎました。</p><p>${MOU}</p>`); kesuT = setTimeout(() => { kesu(); hashiridasu(); }, 12000); return; }
    if (dankai !== 'osu') return; const ms = ts - kieta; hashiridasu(); if (ms > 3000) { kesu(); return; }
    KS.toki('hannou', String(Math.round(ms))); D.dispatchEvent(new CustomEvent('ks:hannou', { detail: Math.round(ms) })); hero.setAttribute('data-deta', '');
    dasu(`<p class="t-byou">${(ms / 1000).toFixed(3).replace('.', '<i>.</i>')}<small>秒</small></p><p class="t-iu">急いで縮むのは、このくらいです。</p><p class="t-tsugi"><a href="#kado">次は、線で縮める</a>${MOU}</p><p class="t-gosa">画面と機器のぶん、誤差があります。</p>`); kesuT = setTimeout(kesu, 16000);
  }

  // ── 無線の声（触ったときだけ。多くて4回） ─────────────────────
  const KOE = { kiku: '聞こえています。', mae: 'そのまま、前へ。', ushiro: 'うしろは、見ています。', kado: '次の角は、早めに。' }; let koeN = 0, koeMae = '', koeT = -9, koeK = 0;
  function iu(k) { if (!koe || koeN > 3 || koeMae === k || J.t - koeT < 5 || dankai !== 'hashiru' || !kekka.hidden) return; koeN++; koeMae = k; koeT = J.t; koe.textContent = KOE[k]; koe.setAttribute('data-deru', ''); hakaru(); clearTimeout(koeK); koeK = setTimeout(() => koe.removeAttribute('data-deru'), 3200); }

  // ── 触る ─────────────────────────────────
  let osuTeko = false, osuT = 0, yubi = 0; const kii = new Set();
  const JI = 'a,button,input,summary,label,.t-kekka,.t-soba,.t-nani';
  const usuku = on => { if (R.hasAttribute('data-osu') !== on) R.toggleAttribute('data-osu', on); };
  const muke = x => { const w = min(Z.w * .42, 520), u = (x - Z.left - Z.cx) / w; J.kaji = lim(abs(u) < .07 ? 0 : (u - Math.sign(u) * .07) / .93, -1, 1); if (osuTeko && abs(J.kaji) > .72 && J.t - osuT > .7) iu('kado'); };
  const chikai = (x, y) => { const s = shita.getBoundingClientRect(); return y < 84 || y > s.top - 26 && (x < s.left + 440 || x > s.right - 580); };   // 字のそば
  const tamesi = () => dankai === 'tomosu' || dankai === 'osu' || dankai === 'modoru' || dankai === 'hayai';
  hero.addEventListener('pointermove', e => { if (tamesi() || tomari) return; if (e.pointerType === 'mouse' || yubi === e.pointerId) muke(e.clientX); if (osuTeko) usuku(!chikai(e.clientX, e.clientY)); }, { passive: true });
  hero.addEventListener('pointerleave', () => { if (!yubi && !tamesi()) J.kaji = 0; });
  addEventListener('pointerdown', e => {
    if (!gl || tomari || e.button > 0) return; const naka = hero.contains(e.target);
    if (dankai === 'tomosu' || dankai === 'osu') { if (naka && !e.target.closest('.a')) { e.preventDefault(); oshita(e.timeStamp); } return; }
    if (!naka || e.target.closest(JI) || tamesi()) return; if (!kekka.hidden) kesu();
    if (e.pointerType !== 'mouse') { yubi = e.pointerId; muke(e.clientX); } osuTeko = true; osuT = J.t; J.osuM = 1; usuku(!chikai(e.clientX, e.clientY) || e.pointerType !== 'mouse'); iu(koeN ? 'mae' : 'kiku');
  });
  const hanasu = e => { if (e && yubi && e.pointerId === yubi) { yubi = 0; if (!tamesi()) J.kaji = 0; } if (!osuTeko) return; osuTeko = false; J.osuM = 0; usuku(false); if (J.t - osuT > 1.6) iu('mae'); };
  addEventListener('pointerup', hanasu); addEventListener('pointercancel', hanasu); addEventListener('blur', () => { kii.clear(); kaeru(); hanasu(); });
  const kaeru = () => { if (tamesi()) return; const s = (kii.has('ArrowRight') ? 1 : 0) - (kii.has('ArrowLeft') ? 1 : 0); J.kaji = s * .85; const on = kii.has(' ') || kii.has('ArrowUp'); if (on !== osuTeko) { osuTeko = on; J.osuM = on ? 1 : 0; usuku(on); if (on) { osuT = J.t; iu(koeN ? 'mae' : 'kiku'); } } if (s) iu('kado'); };
  addEventListener('keydown', e => {
    if (!gl || tomari || e.ctrlKey || e.metaKey || e.altKey || !mieru || scrollY > innerHeight * .35 || R.hasAttribute('data-menyu') || e.target.closest && e.target.closest('input,textarea,select')) return;
    if (dankai === 'tomosu' || dankai === 'osu' || dankai === 'modoru') { if (e.key === 'Escape') { kesu(); hashiridasu(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat && dankai !== 'modoru') oshita(e.timeStamp); } return; }
    if (e.target.closest && e.target.closest('a,button,summary') || !['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(e.key)) return; e.preventDefault(); if (!e.repeat) { kii.add(e.key); kaeru(); }
  });
  addEventListener('keyup', e => { if (kii.delete(e.key)) kaeru(); });
  D.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.t-mou'); if (b) { e.preventDefault(); yarinaosu(); } });
  if (kagami) {
    const furu = on => { if (tomari || J.kg < .5 && on) return; if (dan.hasAttribute('data-furu') === on) return; dan.toggleAttribute('data-furu', on); J.kfM = on ? 1 : 0; if (!on) iu('ushiro'); };
    kagami.addEventListener('pointerenter', e => e.pointerType === 'mouse' && furu(true)); kagami.addEventListener('pointerleave', e => e.pointerType === 'mouse' && furu(false)); kagami.addEventListener('focus', () => kagami.matches(':focus-visible') && furu(true)); kagami.addEventListener('blur', () => furu(false));
    kagami.addEventListener('click', e => { if (e.pointerType && e.pointerType !== 'mouse') furu(!dan.hasAttribute('data-furu')); });
  }

  // ── まわす・止める ─────────────────────────────
  let raf = 0, mae = 0, mieru = true, osoi = 0, oo = null, kemuri = 0;
  const mawasu = () => { if (!raf && gl && !tomari && !D.hidden && (mieru || oo && oo.mieru)) { mae = 0; raf = requestAnimationFrame(koma); } };
  function koma(n) {
    raf = 0; if (tomari || D.hidden || !mieru && !(oo && oo.mieru)) return; raf = requestAnimationFrame(koma); if (R.hasAttribute('data-menyu')) { mae = 0; return; }
    let dt = mae ? (n - mae) / 1000 : 1 / 60; mae = n; if (dt > 1.2) dt = 1 / 60; else if (dt < 0) dt = 0;
    if (dankai === 'osu') { if (!kieta) kieta = n; if (keika > 3 && !ittaka) { ittaka = true; dasu('<p class="t-moji">いつでも、どうぞ。</p>'); } }
    if (dankai === 'tomosu' && keika + dt >= 5 + machiJ) { dankai = 'osu'; keika = tsuita = kieta = 0; aka.fill(0); hyouji(); atarashii = true; return; }   // 灯りを消す絵を先に出し、照り返しは次のコマで
    const a0 = aka[0] + aka[1] + aka[2] + aka[3] + aka[4]; for (let r = dt; r > 0;) { const d = min(r, 1 / 60); kizami(d); r -= d; }
    if (!mieru) { oo.egaku(); return; } hyouji();
    if (J.v > 0 || !J.tomaru || atarashii || J.kg > .002 || abs(aka[0] + aka[1] + aka[2] + aka[3] + aka[4] - a0) > .0005 || abs(J.hanaV) > 1e-4) { atarashii = false; egaku(); }
    // 重い機械では、絵の細かさを落とす
    osoi = mix(osoi, dt, .08); if (++kemuri > 50 && (kake > 1 ? osoi > .03 : osoi > .06) && kake > .75) { kake = kake > 1.25 ? 1.2 : kake > 1 ? 1 : .75; kemuri = 0; osoi = 0; hakaru(); if (atarashii) { atarashii = false; egaku(); } }
  }
  function tomeru() {   // 光の線が伸びきった、1枚の姿
    tomari = true; hero.setAttribute('data-tomari', ''); cancelAnimationFrame(raf); raf = 0; hanasu(); hero.removeAttribute('data-tamesu'); shita.inert = false; kekka.hidden = true; J.osuM = J.kaji = J.kfM = 0; dan.removeAttribute('data-furu'); tsuita = 0;
    if (dankai !== 'hashiru' || J.v < JUNKOU * .98 || J.kg < .97) { J.tomaru = false; dankai = 'hashiru'; keika = 9; J.kgM = 1; for (let i = 0; i < 380; i++) kizami(1 / 100); } hyouji(); hakaru(); egaku();
  }
  addEventListener('resize', () => { hakaru(); atarashii = true; if (tomari) egaku(); }); D.addEventListener('visibilitychange', mawasu);
  new IntersectionObserver(l => { mieru = l[l.length - 1].isIntersecting; if (mieru && J.tomeru < 17 && !tomari) hashiridasu(); if (!mieru) { hanasu(); if (tamesi()) { kesu(); hashiridasu(); } } atarashii = true; mawasu(); }, { threshold: 0 }).observe(hero);
  D.addEventListener('ks:ugoki', e => { if (!gl) return; if (e.detail) { tomari = false; hero.removeAttribute('data-tomari'); hashiridasu(); mawasu(); } else tomeru(); if (oo) oo.egaku(); });

  // 大きな鏡のために、うしろの道を1枚写す
  SOTO.utsusu = (x, sen) => {
    if (!gl || !F) return false; const a = min(W, x.canvas.width), b = min(H, x.canvas.height); omote();
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.M); gl.viewport(0, 0, a, b); gl.disable(gl.SCISSOR_TEST); gl.clearColor(.004, .005, .008, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); sekai({ w: a, h: b }, a > b * 2 ? .62 : 1.1, sen); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.M); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.A.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.B.f); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(B.kara); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, a, b); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, F.A.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, F.B.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.A.t);
    ire('awase', { uA: 0, uB: 1, uK: 2, uR: [a, b], uKg: [a / 2, b / 2, a / 2, b / 2], uKo: [-9, 1, .3, 0], uJn: 0, uMi: [a / 2, b / 2, 1e5, dpr], uSh: [1e5, 1e6, 1.5, 1] }); gl.drawArrays(gl.TRIANGLES, 0, 3); for (const u of [gl.TEXTURE1, gl.TEXTURE2, gl.TEXTURE0]) { gl.activeTexture(u); gl.bindTexture(gl.TEXTURE_2D, null); }
    x.drawImage(cv, 0, H - b, a, b, 0, 0, x.canvas.width, x.canvas.height); atarashii = true; return true;
  };
  SOTO.J = J;
  SOTO.tsunagu = o => { oo = o; mawasu(); };

  jumbi().then(ok => {
    if (!ok) throw new Error('webgl2');
    if (!Q.has('koma')) cv.className = 't-deru'; cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); gl = null; tomari = true; hero.setAttribute('data-tomari', ''); cv.remove(); R.setAttribute('data-gl', 'nai'); });
    oki.appendChild(cv); nuki = Q.has('nuki'); nuki0 = Q.has('hana0'); hakaru(); if (D.fonts) D.fonts.ready.then(() => { hakaru(); atarashii = true; if (tomari) egaku(); });
    if (Q.has('koma')) { const T = +Q.get('koma'); let u = 0; while (u < T) { const dt = min(1 / 120, T - u); if (u > 3) { J.osuM = +Q.get('osu') || 0; J.kaji = +Q.get('kaji') || 0; } kizami(dt); u += dt; } tomari = true; hyouji(); egaku(); (B.moji || Promise.resolve()).then(() => { hakaru(); hyouji(); egaku(); window.__ready = true; }); return; }
    window.__ready = true; if (KS.ugoki()) mawasu(); else tomeru();
  }).catch(() => { gl = null; R.setAttribute('data-gl', 'nai'); window.__ready = true; });
})();

// ── 下の場面：声の線・大きな鏡・コース図 ──────────────────────────
(() => {
  'use strict';
  const D = document, $ = s => D.querySelector(s), KS = window.KS, { sin, exp, abs, min, max, round, sqrt } = Math, ugoki = () => KS.ugoki() && !new URLSearchParams(location.search).has('koma');
  const tsukuru = (na, o = {}) => Object.assign(D.createElement(na), o);

  // 声の線：文字の形の濃さを、縦の列ごとに測って、ふれの大きさにする
  function koesen(cv, { iro, haba = 1.5, nokori = .14, hidari = 0 }) {
    const x = cv.getContext('2d'); let w = 0, h = 0, d = 1, sumi = new Float32Array(1), ima = new Float32Array(1), raf = 0, t0 = 0, hashiru = null;
    const oki = () => { const r = cv.getBoundingClientRect(); w = max(2, round(r.width)); h = max(2, round(r.height)); d = min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; if (ima.length !== w) { ima = new Float32Array(w); sumi = new Float32Array(w); } };
    const hakaru = (ji, font, x0 = hidari, hiroge = 0) => {   // 字を描いて、列ごとの墨の量を読む
      const c = tsukuru('canvas'), y = c.getContext('2d', { willReadFrequently: true }), s = parseFloat(font.match(/([\d.]+)px/)[1]); c.width = w; c.height = Math.ceil(s * 1.5); y.font = font; y.textBaseline = 'middle'; y.fillStyle = '#000'; const n = y.measureText(ji).width, k = hiroge ? (w - x0) * hiroge / max(n, 1) : 1; y.setTransform(k, 0, 0, 1, x0 - max(0, n * k + x0 - w), 0); y.fillText(ji, 0, c.height / 2);
      const a = y.getImageData(0, 0, c.width, c.height).data, o = new Float32Array(w); for (let i = 0; i < w; i++) { let m = 0; for (let j = 0; j < c.height; j++) m += a[(j * c.width + i) * 4 + 3]; o[i] = min(1, m / 255 / (s * .46)); } for (let k = 0; k < 2; k++) for (let i = 1; i < w - 1; i++) o[i] = (o[i - 1] + o[i] * 2 + o[i + 1]) / 4; return o;
    };
    const kaku = t => { x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.strokeStyle = iro; x.lineWidth = haba; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < w; i++) { const a = sumi[i] * (ima[i] + nokori) * (h / 2 - 2); x.lineTo(i, h / 2 + a * (.72 * sin(i * .93 - t * 31) + .28 * sin(i * .37 + t * 19))); } x.stroke(); };
    const susumu = n => { raf = 0; const dt = min(.05, t0 ? (n - t0) / 1000 : .016); t0 = n; let m = 0; for (let i = 0; i < w; i++) { ima[i] *= exp(-dt / .55); m = max(m, ima[i]); } if (hashiru) { const a = hashiru.p; hashiru.p += dt * hashiru.v; for (let i = max(0, a | 0); i < min(w, hashiru.p); i++) ima[i] = 1; if (hashiru.p > w) hashiru = null; } kaku(n / 1000 % 100); if (m > .012 || hashiru) raf = requestAnimationFrame(susumu); else t0 = 0; };
    const okosu = () => { if (ugoki()) { if (!raf) raf = requestAnimationFrame(susumu); } else { ima.fill(.3); kaku(1); } };
    oki(); kaku(1); return { oki: () => { oki(); kaku(1); }, kaku, okosu, hakaru, get w() { return w; }, ireru: s => { sumi = s; }, sumi: () => sumi, furu: (i, k) => { ima[i] = max(ima[i], k); }, hashiraseru: v => { if (!ugoki()) { okosu(); return; } hashiru = { p: 0, v: v || w / 1.5 }; okosu(); } };
  }

  // 代表：写真のそばの、細い線1本
  const hito = $('#about .t-hito'), midashi = $('#about .t-ue');
  if (hito && midashi && hito.children[1]) {
    const cv = tsukuru('canvas', { className: 'a-koe' }); cv.setAttribute('aria-hidden', 'true'); hito.children[1].prepend(cv); const k = koesen(cv, { iro: getComputedStyle(hito).color, haba: 1.25, nokori: .1 });
    const sumi = () => k.ireru(k.hakaru(midashi.textContent, '800 26px "M PLUS 1", sans-serif', 0, .94)); let mae = -9e9; const iu = () => { if (performance.now() - mae < 2600) return; mae = performance.now(); sumi(); k.hashiraseru(); };
    new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { o.disconnect(); iu(); } }, { threshold: .9 }).observe(cv); hito.addEventListener('pointerenter', iu); addEventListener('resize', () => { k.oki(); sumi(); k.kaku(1); });
  }

  // お問い合わせ：書いた字のとおりに、線がふるえる
  const ran = $('#q');
  if (ran) {
    const cv = tsukuru('canvas', { className: 'a-koe a-koe-q' }); cv.setAttribute('aria-hidden', 'true'); ran.after(cv); ran.classList.add('a-ran'); const s = getComputedStyle(D.documentElement).getPropertyValue('--mura-y').trim() || '#C58BE6', k = koesen(cv, { iro: s, haba: 2, nokori: .2, hidari: 2 });
    const f = () => { const c = getComputedStyle(ran); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; }; let mae = '';
    const kaita = () => { const a = k.sumi(), b = k.hakaru(ran.value, f()); let i0 = -1; for (let i = 0; i < k.w; i++) if (abs((a[i] || 0) - b[i]) > .02) { if (i0 < 0) i0 = i; } k.ireru(b); for (let i = 0; i < k.w; i++) if (b[i] > .01) k.furu(i, i >= i0 && i0 >= 0 ? 1 : i0 < 0 ? 0 : .55 * exp(-(i0 - i) / 90)); k.okosu(); mae = ran.value; };
    ran.addEventListener('input', kaita); addEventListener('resize', () => { k.oki(); if (mae) k.ireru(k.hakaru(mae, f())); k.kaku(1); }); if (ran.value) kaita();
  }

  // いちばん下の、大きな鏡。このページで本当に通ってきた場面が、うしろに並ぶ
  const soudan = $('#contact'), yoin = soudan && soudan.querySelector('.t-yoin');
  if (yoin) {
    const waza = na => [...D.querySelectorAll('#works h3')].find(h => h.textContent.replace(/\s/g, '').includes(na)), BA = [['角', $('#kado'), '#kado'], ...['決算・開示支援', '内部統制・J-SOX', 'IPO準備支援'].map(n => { const h = waza(n), e = h && (h.closest('.t-waza,article,section:not(#works),li') || h.parentElement); return [n, e, e && e.id ? '#' + e.id : '#works']; }), ['代表', $('#about'), '#about'], ['成果物の例', $('#samples'), '#samples'], ['代表ノート', $('#notes'), '#notes'], ['社外監査役', $('#auditor'), '#auditor'], ['進め方', $('#flow'), '#flow']].filter(b => b[1]);
    const mita = new Set(), hako = tsukuru('div', { className: 'a-ookii' }), cv = tsukuru('canvas'), ol = tsukuru('ol'); hako.setAttribute('role', 'group'); hako.setAttribute('aria-label', '鏡'); cv.setAttribute('aria-hidden', 'true'); hako.append(cv, ol); yoin.before(hako);
    const FUDA = BA.map(([na, , saki]) => { const li = tsukuru('li'), a = tsukuru('a', { href: saki, textContent: na }), z = tsukuru('i', { textContent: '済', hidden: true }); a.prepend(z); li.append(a); ol.append(li); return { li, z, k: 0 }; });
    // 画面のまん中に、合わせて0.8秒あった場面だけを、通ったことにする
    const tameta = BA.map(() => 0); let maeT = performance.now();
    const kazoeru = () => { const n = performance.now(), dt = min(n - maeT, 400), y = innerHeight / 2; maeT = n; if (D.hidden) return; BA.forEach((b, i) => { if (mita.has(i)) return; const r = b[1].getBoundingClientRect(); if (r.top < y && r.bottom > y && (tameta[i] += dt) > 800) mita.add(i); }); }; setInterval(kazoeru, 200);
    // [横, 縦, 字の大きさ]。手前（最後に通った場面）から順に。横と縦は鏡のまん中から
    const PC = [[.385, -.2, 36], [-.38, -.2, 32], [.3, .1, 27], [-.3, .1, 25], [.2, -.23, 22], [-.21, -.23, 20], [.14, .05, 17], [-.155, .05, 16.5], [.012, -.13, 15]], SP = [[.28, -.385, 20], [-.26, -.385, 18], [.27, -.215, 16.5], [-.26, -.215, 16], [.2, -.065, 15], [-.24, -.065, 14.5], [.215, .075, 13.5], [-.225, .075, 13.5], [0, .195, 13]];
    const x = cv.getContext('2d'); let w = 0, h = 0, sp = false, tomaru = null, hajimeta = false; const o = { mieru: false };
    const oki = () => { const r = hako.getBoundingClientRect(); w = r.width; h = r.height; sp = w < 700; const d = min(devicePixelRatio || 1, 1.5); cv.width = round(w * d); cv.height = round(h * d); };
    const naraberu = nokori => { const S = sp ? SP : PC, sen = sp ? .3 : .12, kk = sp ? 1 : min(1.12, w / 1240), f = (sp ? .95 : .62) * w * .5; FUDA.forEach((u, i) => { const q = S[FUDA.length - 1 - i] || S[S.length - 1], oku = f / q[2] / kk, d = oku - nokori, k = d > 1.6 ? oku / d : 0; u.k = k; u.li.style.fontSize = q[2] * kk + 'px'; u.li.style.visibility = k && k < 9 ? '' : 'hidden'; u.li.style.transform = `translate(-50%,-50%) translate(${(q[0] * w * k).toFixed(2)}px,${((sen + (q[1] - sen) * k) * h).toFixed(2)}px) scale(${k.toFixed(4)})`; }); };
    const utsusu = () => { const sen = sp ? .8 : .62; if (!(SOTO.utsusu && SOTO.utsusu(x, sen))) hako.setAttribute('data-e', ''); };
    const shirushi = hitotsu => { let n = 0; FUDA.forEach((u, i) => { if (!mita.has(i) || !u.z.hidden) return; const t = () => { u.z.hidden = false; u.li.setAttribute('data-zumi', ''); }; hitotsu ? setTimeout(t, 160 * n++) : t(); }); };
    o.egaku = () => { if (!hajimeta) return; const J = SOTO.J; utsusu(); if (J && tomaru !== null) { const n = max(0, tomaru - J.s); naraberu(n); if (J.v === 0) { tomaru = null; naraberu(0); o.mieru = false; shirushi(true); } } };
    const suru = () => { oki(); kazoeru(); const J = SOTO.J; hajimeta = true; if (!ugoki() || !J || D.documentElement.dataset.gl === 'nai') { naraberu(0); utsusu(); shirushi(false); return; } if (tomaru !== null) return; J.kaji = J.osuM = 0; J.tomaru = true; J.v = 21; J.tomeru = 3.675; tomaru = J.s + 60; naraberu(60); o.mieru = true; SOTO.tsunagu(o); };
    new IntersectionObserver(l => { const e = l[l.length - 1]; if (e.isIntersecting && !hajimeta) suru(); else if (e.isIntersecting) { kazoeru(); shirushi(true); if (tomaru !== null) { o.mieru = true; SOTO.tsunagu(o); } } else o.mieru = false; }, { threshold: .35 }).observe(hako);
    addEventListener('resize', () => { if (hajimeta && tomaru === null) { oki(); naraberu(0); utsusu(); } }); oki(); naraberu(0);
  }

  // すみの小さなコース図。ページの上から下までが、ちょうど1周
  if (matchMedia('(min-width:1280px)').matches) {
    const z = tsukuru('div', { className: 'a-zu' }); z.setAttribute('aria-hidden', 'true'); z.innerHTML = '<svg viewBox="0 0 52 78"><path d="M9 20V62a9 9 0 0 0 10.4 8.9L36.6 68A9 9 0 0 0 44 59.200V22.600A9 9 0 0 0 38.400 14.200L20.400 11.700A9 9 0 0 0 9 20Z"/><path d="M5.500 40h7"/><circle r="3.6"/></svg>'; D.body.append(z); const p = z.querySelector('path'), c = z.querySelector('circle'), L = p.getTotalLength(), l0 = 20; let mae = -1;
    const f = () => { const m = D.documentElement.scrollHeight - innerHeight, u = m > 0 ? min(1, max(0, scrollY / m)) : 0; z.toggleAttribute('data-deru', scrollY > innerHeight * .7); if (abs(u - mae) < 5e-4) return; mae = u; const q = p.getPointAtLength((l0 + u * L) % L); c.setAttribute('cx', q.x.toFixed(2)); c.setAttribute('cy', q.y.toFixed(2)); }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
  }
})();
})();
/* 文節で折れないブラウザでは、題を読点の後で折る */
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
