/* 彫り字。字の輪郭を、黒い厚みのある立体として canvas 2D に描く。
   光は左上から。左上の稜線は白く、右下の縁は青みの灰。穴の奥だけが明るい。
   HORU.yomu(道, 穴) で形を作り、HORU.kaku(ctx, 形, 視点) で1枚描く。
   HORU.butai(要素) は頭の舞台（くぐる）、HORU.hori(要素) は止まった小さな彫り字 */
(() => {
'use strict';
const TAU = Math.PI * 2, BIN = 48;
const D = 200, W = 190, B = 25;                       // 字の厚み、壁の厚み、面取り（字の高さ 1000 に対して）
const TAKA = 44, HABA = .046;                         // 穴の段の1段の高さと、踏む面の幅（穴の大きさに対して）。どのページでも同じ
const LX = -.707, LY = -.707, RX = .8, RY = .6;       // 主の光と、縁の弱い光（y は下向き）
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const nameraka = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;

/* 1. 道（M L Q C Z の絶対座標）を、点と向きの列に */
function tenretsu(d) {
  const t = d.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g) || [], cs = []; let i = 0, c = null, k = '', x = 0, y = 0;
  const n = () => +t[i++], oku = (a, b) => { if (!c.length || Math.hypot(a - x, b - y) > .6) { c.push([a, b]); x = a; y = b; } };
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) k = t[i++];
    if (k === 'M') { c = []; cs.push(c); x = n(); y = n(); c.push([x, y]); k = 'L'; }
    else if (k === 'L') { const ax = x, ay = y, ex = n(), ey = n(), m = Math.max(1, Math.ceil(Math.hypot(ex - ax, ey - ay) / 70)); for (let j = 1; j <= m; j++) oku(mix(ax, ex, j / m), mix(ay, ey, j / m)); }
    else if (k === 'Q') { const ax = x, ay = y, bx = n(), by = n(), ex = n(), ey = n(), m = clamp(Math.ceil((Math.hypot(bx - ax, by - ay) + Math.hypot(ex - bx, ey - by)) / 13), 2, 22); for (let j = 1; j <= m; j++) { const s = j / m, u = 1 - s; oku(u * u * ax + 2 * u * s * bx + s * s * ex, u * u * ay + 2 * u * s * by + s * s * ey); } }
    else if (k === 'C') { const ax = x, ay = y, bx = n(), by = n(), gx = n(), gy = n(), ex = n(), ey = n(), m = clamp(Math.ceil((Math.hypot(bx - ax, by - ay) + Math.hypot(gx - bx, gy - by) + Math.hypot(ex - gx, ey - gy)) / 13), 2, 26); for (let j = 1; j <= m; j++) { const s = j / m, u = 1 - s; oku(u ** 3 * ax + 3 * u * u * s * bx + 3 * u * s * s * gx + s ** 3 * ex, u ** 3 * ay + 3 * u * u * s * by + 3 * u * s * s * gy + s ** 3 * ey); } }
    else if (k !== 'Z') i++;
  }
  for (const p of cs) while (p.length > 2 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < .8) p.pop();
  return cs.filter(p => p.length > 2);
}
const men = c => { let s = 0; for (let i = 0, n = c.length; i < n; i++) { const a = c[i], b = c[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const naka = (x, y, c) => { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const a = c[i], b = c[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };

/* 2. 形。辺ごとに外向きの向きと、その場の太さ（細い所は面取りをせまくする） */
function yomu(d, ana) {
  const cs = tenretsu(d); let big = 0, sg = 1, x1 = 0, y1 = 0;
  for (const c of cs) { const a = men(c); if (Math.abs(a) > big) { big = Math.abs(a); sg = a > 0 ? 1 : -1; } for (const p of c) { x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } }
  const seg = [];
  const wa = cs.map(c => {
    const n = c.length, r = { c, n, ana: men(c) * sg < 0, sx: new Float32Array(n), sy: new Float32Array(n), b: new Float32Array(n), bin: new Uint8Array(n), mx: new Float32Array(n), my: new Float32Array(n) };
    for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; r.sx[i] = sg * dy / l; r.sy[i] = -sg * dx / l; r.bin[i] = Math.round((Math.atan2(r.sy[i], r.sx[i]) + TAU) / TAU * BIN) % BIN; seg.push([a[0], a[1], b[0], b[1]]); }
    return r;
  });
  for (const r of wa) {                                 // 太さ：辺の中ほどから内へ線を出し、向かいの辺までの長さ
    const t = new Float32Array(r.n);
    for (let i = 0; i < r.n; i++) {
      const a = r.c[i], b = r.c[(i + 1) % r.n], ux = -r.sx[i], uy = -r.sy[i], px = (a[0] + b[0]) / 2 + ux * .5, py = (a[1] + b[1]) / 2 + uy * .5; let m = 400;
      for (const s of seg) { const ex = s[2] - s[0], ey = s[3] - s[1], q = ux * ey - uy * ex; if (Math.abs(q) < 1e-6) continue; const wx = s[0] - px, wy = s[1] - py, u = (wx * ey - wy * ex) / q, v = (wx * uy - wy * ux) / q; if (u > .2 && u < m && v >= 0 && v <= 1) m = u; }
      t[i] = m;
    }
    for (let i = 0; i < r.n; i++) {                      // 頂点ごとの面取りの幅と、角の向き
      const j = (i + r.n - 1) % r.n, w = Math.min(t[i], t[j]); r.b[i] = Math.min(B, w * .44);
      let mx = r.sx[i] + r.sx[j], my = r.sy[i] + r.sy[j]; const l = mx * mx + my * my; if (l < .12) { mx = r.sx[i]; my = r.sy[i]; } else { const k = Math.min(2 / l, 2.2 / Math.sqrt(l)); mx *= k; my *= k; } r.mx[i] = mx; r.my[i] = my;
    }
  }
  const f = { wa, w: x1, h: y1, kuguru: null, hx: x1 / 2, hy: y1 / 2, oku: W, kai: 0, kr: 0 };
  if (ana) { f.hx = ana[0]; f.hy = ana[1]; let bm = 1e12; for (const r of wa) if (r.ana && naka(ana[0], ana[1], r.c)) { const a = Math.abs(men(r.c)); if (a < bm) { bm = a; f.kuguru = r; } } if (f.kuguru) for (const p of f.kuguru.c) f.kr = Math.max(f.kr, Math.hypot(p[0] - f.hx, p[1] - f.hy)); }
  return f;
}

/* 3. 明るさの表（向きごと） */
const IRO = (() => {
  const yoko = [], kage = [], men5 = [], tate = [];
  for (let k = 0; k < BIN; k++) {
    const a = k / BIN * TAU, nx = Math.cos(a), ny = Math.sin(a), key = Math.max(0, nx * LX + ny * LY), rim = Math.max(0, nx * RX + ny * RY);
    const s = Math.pow(key, 1.3); yoko.push([[1, .62], [.55, .3], [.22, .12]].map(([p, q]) => rgb(4 + 62 * s * p, 4.5 + 65 * s * p, 5.5 + 73 * s * p)));
    const kk = Math.pow(key, 1.25), rr = Math.pow(rim, 1.7), iro = (m, o) => rgb(clamp(3 + (292 * kk + 136 * rr) * m + o, 0, 255), clamp(3.4 + (296 * kk + 148 * rr) * m + o, 0, 255), clamp(4 + (304 * kk + 180 * rr) * m + o, 0, 255));
    men5.push([iro(.05, 0), iro(.42, 1), iro(1, 3), iro(.36, 3), iro(.1, 4)]);
  }
  return { yoko, men5 };
})();
const MU = [0, .16, .28, .5, .68, 1];                  // 面取りを5つの帯に分ける所

/* 同じ向きの辺 L を、となり合うものはつないで、1枚の帯の形にする。(x0,y0) 手前の縁、(x1,y1) 奥の縁 */
function tai(g, L, n, x0, y0, x1, y1) {
  for (let u = 0; u < L.length; u++) {
    let e = u; while (e + 1 < L.length && L[e + 1] === L[e] + 1) e++;
    g.moveTo(x0[L[u]], y0[L[u]]); for (let w = u; w <= e; w++) { const j = (L[w] + 1) % n; g.lineTo(x0[j], y0[j]); }
    for (let w = e; w >= u; w--) { const j = (L[w] + 1) % n; g.lineTo(x1[j], y1[j]); } g.lineTo(x1[L[u]], y1[L[u]]); g.closePath(); u = e;
  }
}
/* 4. 1枚描く。me = {cx, cy, z（前の面までの隔たり）, f（引きのばし）, ox, oy（画面の中心）} */
function kaku(g, F, me, o = {}) {
  const { cx, cy, z, f, ox, oy } = me, S = d => f / Math.max(.001, z + d);     // d = 前の面からの深さ
  const X = (x, s) => ox + (x - cx) * s, Y = (y, s) => oy + (y - cy) * s;
  const sF = S(0), sB = S(B * .5), sW = S(D), chikai = z < 6;
  const michi = (r, s, m = 0) => { for (let i = 0; i < r.n; i++) { const p = r.c[i], x = X(p[0] - r.mx[i] * r.b[i] * m, s), y = Y(p[1] - r.my[i] * r.b[i] * m, s); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  /* 側面（奥ゆきを3つに分けて、壁の際ほど暗く） */
  const kabe = (r, d0, d1, dan, iro, v = 1) => {
    const n = r.n, t = [], bins = new Array(BIN), [gx, gy, ...te] = r.te ||= [0, 1, 2, 3, 4, 5].map(() => new Float32Array(n)); let [x0, y0, x1, y1] = te;
    for (let k = 0; k <= dan; k++) t.push(S(mix(d0, d1, k / dan)));
    for (let i = 0; i < n; i++) { const a = r.c[i]; gx[i] = F.hx + (a[0] - F.hx) * v - cx; gy[i] = F.hy + (a[1] - F.hy) * v - cy; if (r.sx[i] * gx[i] + r.sy[i] * gy[i] < 0) (bins[r.bin[i]] ||= []).push(i); }      // 目のほうを向いた辺だけ
    const oku = (s, x, y) => { for (let i = 0; i < n; i++) { x[i] = ox + gx[i] * s; y[i] = oy + gy[i] * s; } };
    oku(t[dan], x1, y1);
    for (let k = dan - 1; k >= 0; k--) {
      oku(t[k], x0, y0);
      for (let q = 0; q < BIN; q++) if (bins[q]) { g.beginPath(); tai(g, bins[q], n, x0, y0, x1, y1); const c = iro(q, k, dan); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = .8; g.stroke(); }
      [x0, y0, x1, y1] = [x1, y1, x0, y0];
    }
  };
  const K = F.kuguru, kai = F.kai, OK = D + F.oku;
  /* 壁を抜ける穴。内側は kai 段の階段で、奥ほど、下の階の光が返る。段が無いとき（小さな彫り字・何もない底）は、まっすぐな壁 */
  if (K) {
    const ma = 6 - z, n = kai || 1, sc = k => kai ? 1 - HABA * k : 1, dp = k => mix(D, OK, k / n), all = c => { g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); };
    const kuchi = (s, v) => { g.beginPath(); for (let i = 0; i < K.n; i++) { const p = K.c[i], x = X(F.hx + (p[0] - F.hx) * v, s), y = Y(F.hy + (p[1] - F.hy) * v, s); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
    g.save(); if (z + D > 8) { kuchi(sW, 1); g.clip(); } all('#23262d');
    for (let e = 0; e < n; e++) {
      const d1 = dp(e + 1), d0 = Math.max(dp(e), ma); if (d1 <= ma + 1) continue; const nd = kai ? clamp(Math.round(F.kr * sc(e) * (S(d0) - S(d1)) / 14), 1, 1 + Math.round((o.dan || 0) * 3)) : 6 + Math.round((o.dan || 0) * 12);      // 段の壁は、画面で太く見えるときだけ細かく割る
      if (e && dp(e) > ma + 2) { kuchi(S(dp(e)), sc(e)); g.clip(); }
      kabe(K, d0, d1, nd, (q, k) => { const a = q / BIN * TAU, t = (mix(d0, d1, (k + .5) / nd) - D) / F.oku, m = .5 + .5 * Math.max(0, Math.cos(a) * LX + Math.sin(a) * LY), v = o.yami ? mix(26, 0, Math.pow(t, .6)) * mix(.4, 1, m) : mix(kai ? 34 : 56, kai ? 205 : 250, Math.pow(t, .9)) * mix(.5, 1, m); return rgb(v * .97, v * .985, v); }, sc(e));
      if (kai) {                                        // 踏む面。左上は、上の段の影
        const s = S(d1), v = mix(104, 250, Math.pow((e + 1) / n, .8)), x = X(F.hx, s), y = Y(F.hy, s), k = F.kr * sc(e) * s * .7, lg = g.createLinearGradient(x - k, y - k, x + k, y + k); kuchi(s, sc(e)); g.clip();
        lg.addColorStop(0, rgb(v * .5, v * .51, v * .54)); lg.addColorStop(.55, rgb(v * .88, v * .89, v * .91)); lg.addColorStop(1, rgb(v, v, v)); all(lg);
      }
    }
    if (z + OK > 0) {
      const s = S(OK), v = sc(n); kuchi(s, v); g.save(); g.clip();
      if (o.soko) all(o.soko); else { g.globalCompositeOperation = 'destination-out'; all('#000'); g.globalCompositeOperation = 'source-over'; }
      /* 床に落ちる影（左上の縁から） */
      const e = o.kage ?? 1; if (e > .01) { const w = Math.min(130, 74 * s); for (let k = 0; k < 9; k++) { const u = (k + 1) / 9, dx = w * .34 * u, dy = w * .34 * u; kuchi(s, v); g.strokeStyle = `rgba(16,20,32,${.085 * e})`; g.lineWidth = w * u * 1.5; g.save(); g.translate(dx * .3, dy * .3); g.stroke(); g.restore(); } }
      g.restore();
    }
    g.restore();
  }
  if (chikai) return;                                   // 目が前の面を越えたら、あとは穴の中だけ
  /* 字の側面。くぐる穴の壁には、奥の光がすこし返る */
  for (const r of F.wa) if (r !== K) kabe(r, B * .5, D, 3, (q, k) => IRO.yoko[q][k]);
  const ne = 4 + Math.round((o.dan || 0) * 9); if (K) kabe(K, B * .5, D, ne, (q, k) => { const a = q / BIN * TAU, key = Math.max(0, Math.cos(a) * LX + Math.sin(a) * LY), t = (k + .5) / ne, v = 5 + 78 * Math.pow(key, 1.2) * (1 - t * (o.yami ? .7 : .3)) + (o.yami ? 0 : 62) * t * t * (.35 + key); return rgb(v, v * 1.02, v * 1.08); });
  /* 前の面。つやを抑えた灰青に、斜めの光がうすくうつる */
  g.beginPath(); for (const r of F.wa) michi(r, sB); const gx0 = X(-F.w * .1, sF), gx1 = X(F.w * 1.05, sF), gy0 = Y(F.h, sF), gy1 = Y(0, sF), ut = clamp((me.obi ?? .74), .12, .96);
  const lg = g.createLinearGradient(gx0, gy0, gx1, gy1); lg.addColorStop(0, '#565d71'); lg.addColorStop(clamp(ut - .34, .01, .9), '#5d6579'); lg.addColorStop(clamp(ut - .07, .02, .95), '#6b7389'); lg.addColorStop(ut, '#798198'); lg.addColorStop(clamp(ut + .12, .05, .98), '#727a90'); lg.addColorStop(1, '#626a7f');
  g.fillStyle = lg; g.fill('evenodd');
  /* 面取り。5つの帯で、稜線の光を細く立てる */
  for (const r of F.wa) {
    const n = r.n; r.men ||= MU.map(() => [new Float32Array(n), new Float32Array(n)]); if (!r.muki) { r.muki = new Array(BIN); for (let i = 0; i < n; i++) (r.muki[r.bin[i]] ||= []).push(i); }
    MU.forEach((m, k) => { const s = mix(sB, sF, m), [x, y] = r.men[k]; for (let i = 0; i < n; i++) { const p = r.c[i], b = r.b[i] * m; x[i] = ox + (p[0] - r.mx[i] * b - cx) * s; y[i] = oy + (p[1] - r.my[i] * b - cy) * s; } });
  }
  for (const k of [0, 4, 1, 3, 2]) for (let q = 0; q < BIN; q++) {
    let aru = false; for (const r of F.wa) if (r.muki[q]) { if (!aru) { g.beginPath(); aru = true; } tai(g, r.muki[q], r.n, r.men[k][0], r.men[k][1], r.men[k + 1][0], r.men[k + 1][1]); }
    if (aru) { const c = IRO.men5[q][k]; g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = .6; g.stroke(); }
  }
}

/* 5. 壁。光だまりと、字の落とす影と、縞を消すこまかい粒。1回だけ作る */
function kabee(F, w, h, z, f, cx, cy, ox, oy, o = {}) {
  const M = .22, q = Math.min(1, 720 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.ceil(w * q * (1 + M * 2)); c.height = Math.ceil(h * q * (1 + M * 2)); ox += w * M; oy += h * M; const g = c.getContext('2d'), s = f / (z + D) * q;
  const px = ((o.px ?? .5) + M) * w * q, py = ((o.py ?? .42) + M) * h * q, rr = Math.max(w, h) * q * .86, rg = g.createRadialGradient(px, py, 0, px, py, rr);
  rg.addColorStop(0, '#2b303d'); rg.addColorStop(.3, '#232835'); rg.addColorStop(.62, '#181b25'); rg.addColorStop(1, '#11131a'); g.fillStyle = rg; g.fillRect(0, 0, c.width, c.height);
  const kage = (dx, dy, bl, al) => { g.save(); g.shadowColor = `rgba(0,0,0,${al})`; g.shadowBlur = bl * s; g.shadowOffsetX = 9000 + dx * s; g.shadowOffsetY = dy * s; g.fillStyle = '#000'; g.beginPath(); for (const r of F.wa) for (let i = 0; i < r.n; i++) { const p = r.c[i], x = (ox * q + (p[0] - cx) * s) - 9000, y = oy * q + (p[1] - cy) * s; i ? g.lineTo(x, y) : g.moveTo(x, y); if (i === r.n - 1) g.closePath(); } g.fill('evenodd'); g.restore(); };
  kage(120, 130, 190, .62); kage(46, 52, 70, .66); kage(12, 14, 22, .7);
  return { c, q, s0: f / (z + D), cx, cy, ox, oy };
}
let TSUBU = null;
function tsubu() { if (TSUBU) return TSUBU; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * (v ? 5 : 9); } g.putImageData(d, 0, 0); return TSUBU = c; }

/* 6. 頭の舞台。送ると穴に近づき、くぐると本文の床に着く */
const ugoku = () => !(window.KS && KS.ugoki && !KS.ugoki()) && !matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.ugoki !== 'tomeru';
const OKI = {                                           // 置き方：高さ（画面の高さに対して）、横の上限（幅に対して）、中心の位置。後ろはスマホ
  migi: { h: .74, w: .5, x: .72, y: .5, sh: .47, sw: .9, sx: .56, sy: .34 },
  yoko: { h: .46, w: .84, x: .52, y: .36, sh: .36, sw: .9, sx: .5, sy: .32 },
  hami: { h: 1.22, w: .82, x: .8, y: .52, sh: .5, sw: 1.32, sx: .7, sy: .335 }
};
function butai(el) {
  const p = el.querySelector('path'); if (!p) return null;
  const ana = (el.dataset.ana || '').split(',').map(Number), F = yomu(p.getAttribute('d'), ana.length > 1 ? ana : null), ato = el.closest('.d-atama') || document.querySelector('.d-atama') || el.parentElement;
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { alpha: true }); cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv); el.classList.add('is-e');
  F.kai = +(el.dataset.kai || 0); if (F.kai) F.oku = TAKA * F.kai; const hikari = +(el.dataset.hikari || .74);
  const yami = el.hasAttribute('data-yami'), oki = { ...(OKI[el.dataset.oki] || OKI.migi), ...(el.dataset.okikata ? JSON.parse(el.dataset.okikata) : {}) };
  let w = 0, h = 0, dpr = 1, z0 = 0, f = 0, scx = 0, scy = 0, ka = null, zEnd = 0, raf = 0, t = -1, hi = 0, mx = 0, my = 0, tx = 0, ty = 0, akari = 0, a0 = 0, shimatta = false, s0 = 0, s1 = 1, tK = .32, ba = null, kagi = '', chi = 0, chiT = 0, tsubuP = null;
  /* 字の入る所。頭・いる場所の列・題には決して重ねない。場所が足りなければ、字のほうが縮む */
  const daiE = [...ato.querySelectorAll('.d-dai,.d-dai2')].find(e => e.offsetWidth > 2), soeE = ato.querySelector('.d-soe');
  function moji() { if (!daiE) return null; const a = document.createRange(); a.selectNodeContents(daiE); const q = a.getBoundingClientRect(), o = ato.getBoundingClientRect(), l = ato.querySelector('.d-lead'); let right = q.right, ue = q.top; if (soeE) { a.selectNodeContents(soeE); const s = a.getBoundingClientRect(); ue = Math.min(ue, s.top); right = Math.max(right, s.right); } if (l) { a.selectNodeContents(l); right = Math.max(right, a.getBoundingClientRect().right); } return { top: ue - o.top, right }; }
  function waku(tate) {
    let k = Math.min((tate ? oki.sh : oki.h) * h / F.h, (tate ? oki.sw : oki.w) * w / F.w), x = (tate ? oki.sx : oki.x) * w, y = (tate ? oki.sy : oki.y) * h;
    const q = moji(), tateni = tate || el.dataset.oki === 'yoko', ue = Math.max(y - F.h * k / 2, (innerWidth < 1180 ? 64 : 88) + 46); let so = y + F.h * k / 2; kagi = q ? Math.round(q.top / 3) + ',' + Math.round(q.right / 3) : '';
    if (q && tateni) so = Math.min(so, q.top - (tate ? 20 : 32));
    if (el.dataset.oki !== 'hami') { const he = tate ? 20 : w * .05; k = Math.min(k, (w - he * 2) / F.w); }      // 切らない置き方では、左右を本文の縁にそろえる
    const g = Math.max(so - ue, 72) / F.h; if (g < k) k = g; y = Math.max(y, ue + F.h * k / 2); if (y + F.h * k / 2 > so) y = ue + F.h * k / 2;
    if (q && !tateni) { const hi = q.right + 40, l = x - F.w * k / 2; if (l < hi) { if (el.dataset.oki === 'hami') x += hi - l; else { const mi = Math.min(w * .97, Math.max(x + F.w * k / 2, hi + w * .3)); k = Math.min(k, (mi - hi) / F.w); x = mi - F.w * k / 2; } } }
    if (el.dataset.oki !== 'hami') { const he = (tate ? 20 : w * .05) + F.w * k / 2; x = Math.max(he, Math.min(w - he, x)); }
    return { k, x, y, w: F.w * k, h: F.h * k };
  }
  function hakaru() {
    const r = el.getBoundingClientRect(); w = r.width; h = r.height; if (!w || !h) return; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.8e6 / (w * h))); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ba = waku(w < h * .82); const px = ba.k * dpr;      // px = 前の面で、字の1単位が何画素か
    z0 = 2500; f = px * z0; const gx = ba.x * dpr, gy = ba.y * dpr;
    scx = F.w / 2 - (gx - cv.width / 2) / px; scy = F.h / 2 - (gy - cv.height / 2) / px;      // 目の真ん前にある、字の上の点
    ka = kabee(F, cv.width, cv.height, z0, f, scx, scy, cv.width / 2, cv.height / 2, { px: clamp(gx / cv.width - .12, .1, .9), py: clamp(gy / cv.height - .06, .1, .9) });
    /* 穴の奥の口が、画面をおおう所まで下りる */
    if (F.kuguru) { const v = 1 - HABA * F.kai; let lo = 1e-3, hi2 = z0; const ooi = d => { const s = f / d * v, X = cv.width / 2 / s, Y = cv.height / 2 / s; for (let i = 0; i < 12; i++) { const u = i / 12 * 2 - 1; if (!naka(F.hx + u * X, F.hy - Y, F.kuguru.c) || !naka(F.hx + u * X, F.hy + Y, F.kuguru.c) || !naka(F.hx - X, F.hy + u * Y, F.kuguru.c) || !naka(F.hx + X, F.hy + u * Y, F.kuguru.c)) return false; } return true; }; for (let i = 0; i < 40; i++) { const m = (lo + hi2) / 2; ooi(m) ? lo = m : hi2 = m; } zEnd = lo * .96; }
    basho(); todoku(); t = -1; tanomu();
  }
  /* 題が消え終わる時：近づいた字の縁が、題と1文に届くとき（ページごと・画面ごとに計算する） */
  function todoku() {
    tK = .32; const q = moji(); if (!q || !F.kuguru || yami) return; const top = ato.getBoundingClientRect().top + scrollY, soko = top + ato.offsetHeight - 24;
    for (let i = 2; i < 32; i++) {
      t = i / 100; const m = me(), s = f / Math.max(1, m.z) / dpr, X = x => m.ox / dpr + (x - m.cx) * s, Y = y => m.oy / dpr + (y - m.cy) * s, sc = s0 + t * (s1 - s0);
      if (X(0) < q.right + 8 && X(F.w) > 0 && Y(F.h) > top + q.top - sc - 8 && Y(0) < soko - sc) { tK = clamp(t, .07, .32); return; }
    }
  }
  function basho() { const top = ato.getBoundingClientRect().top + scrollY; s0 = Math.max(0, top + ato.offsetHeight - innerHeight); s1 = s0 + innerHeight * .66; }
  function me() {
    const e = F.kuguru ? nameraka(0, 1, t) * .35 + t * .65 + chi * .022 * (1 - t) : 0, d0 = z0 + D + F.oku, d = d0 * Math.pow(zEnd / d0, e), z = d - D - F.oku, k = 1 - Math.pow(1 - clamp(t * 1.18, 0, 1), 2.2);
    const sOku = f / d, hxs = (F.hx - scx) * f / d0, hys = (F.hy - scy) * f / d0;           // 穴の奥の口の、いまの画面の上での位置を、真ん中へ寄せる
    const nige = 1 - k; return { cx: F.hx - hxs * nige / sOku + mx * nige, cy: F.hy - hys * nige / sOku + my * nige, z, f, ox: cv.width / 2, oy: cv.height / 2, obi: hikari + mx / 900 - t * .5, k };
  }
  function egaku() {
    const m = me(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
    if (m.z + D > 8) { const s = f / (m.z + D), r = s / ka.s0; g.drawImage(ka.c, m.ox + (ka.cx - m.cx) * s - ka.ox * r, m.oy + (ka.cy - m.cy) * s - ka.oy * r, ka.c.width / ka.q * r, ka.c.height / ka.q * r); }
    if (m.z + D > 8) { const s = f / (m.z + D), r = s / ka.s0, x0 = m.ox + (ka.cx - m.cx) * s - ka.ox * r, y0 = m.oy + (ka.cy - m.cy) * s - ka.oy * r, x1 = x0 + ka.c.width / ka.q * r, y1 = y0 + ka.c.height / ka.q * r; g.fillStyle = '#11131a'; if (x0 > 0) g.fillRect(0, 0, x0 + 1, cv.height); if (y0 > 0) g.fillRect(0, 0, cv.width, y0 + 1); if (x1 < cv.width) g.fillRect(x1 - 1, 0, cv.width, cv.height); if (y1 < cv.height) g.fillRect(0, y1 - 1, cv.width, cv.height); }
    kaku(g, F, m, { kage: yami ? 0 : 1 - nameraka(.45, .95, t), dan: nameraka(.08, .4, t), soko: yami ? '#000' : ugoku() ? '' : '#fff', yami });      // 動きを止めているときは、下の床が後ろに来ないので、底の白をここで塗る
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = tsubuP ||= g.createPattern(tsubu(), 'repeat'); g.fillRect(0, 0, cv.width, cv.height);
    if (akari < 1) { const e = 1 - Math.pow(1 - akari, 3), a = mix(-.5, 1.1, e) * cv.width, lg = g.createLinearGradient(a, 0, a + cv.width * .55, cv.height * .2); lg.addColorStop(0, 'rgba(17,19,26,0)'); lg.addColorStop(1, 'rgba(17,19,26,.94)'); g.fillStyle = lg; g.fillRect(0, 0, cv.width, cv.height); }
    g.globalCompositeOperation = 'source-over';
  }
  function koma(now) {
    raf = 0; if (document.hidden || !w) return; const u = ugoku(); let mada = false;
    if (!u) akari = 1; else if (akari < 1) { a0 ||= now; akari = clamp((now - a0) / 1024, 0, 1); mada = akari < 1; }
    const nx = u && innerWidth > 1024 ? tx : 0, ny = u && innerWidth > 1024 ? ty : 0; if (Math.abs(nx - mx) + Math.abs(ny - my) > .4) { mx += (nx - mx) * .09; my += (ny - my) * .09; mada = true; }
    if (Math.abs(chiT - chi) > .004) { chi += (chiT - chi) * .14; mada = true; }
    const nt = u && F.kuguru && !yami ? clamp((scrollY - s0) / (s1 - s0), 0, 1) : 0, owari = nt >= 1;
    if (owari !== shimatta) { shimatta = owari; el.classList.toggle('is-sumi', owari); document.documentElement.classList.toggle('is-soko', owari); if (owari) { t = 1; ato.style.setProperty('--kieru', 0); ato.classList.add('is-kieta'); } document.dispatchEvent(new CustomEvent('horu:soko', { detail: owari })); }
    if (!owari && (nt !== t || mada || hi)) { t = nt; hi = 0; egaku(); ato.style.setProperty('--kieru', u ? clamp((tK - t) / Math.min(tK, .14), 0, 1).toFixed(3) : 1); ato.classList.toggle('is-kieta', u && t >= tK); }
    if (mada && !owari) tanomu();
  }
  function tanomu() { if (!raf) raf = requestAnimationFrame(koma); }
  addEventListener('scroll', tanomu, { passive: true }); document.addEventListener('visibilitychange', tanomu); addEventListener('ks:ugoki', () => { hi = 1; t = -1; tanomu(); }); document.addEventListener('ks:ugoki', () => { hi = 1; t = -1; tanomu(); });
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || shimatta) return; tx = (e.clientX / innerWidth - .5) * 110; ty = (e.clientY / innerHeight - .5) * 64; tanomu(); }, { passive: true });
  let ow = 0, oh = 0; new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (Math.abs(r.width - ow) > 1 || Math.abs(r.height - oh) > 90) { ow = r.width; oh = r.height; hakaru(); } else basho(); }).observe(el); new ResizeObserver(() => { basho(); tanomu(); }).observe(ato);
  const mini = () => { const q = moji(); if (q && w && !shimatta && kagi !== Math.round(q.top / 3) + ',' + Math.round(q.right / 3)) hakaru(); }; if (daiE) new ResizeObserver(mini).observe(daiE); if (document.fonts) document.fonts.ready.then(mini);
  return { hakaru, F, yami, iku() { scrollTo({ top: s1 + 2, behavior: ugoku() ? 'smooth' : 'auto' }); }, get t() { return t; }, get tK() { return tK; }, get ba() { return ba; },
    /* 画面の上の点が、くぐる穴の中か */
    atari(x, y) { if (shimatta || !F.kuguru || yami || !w) return false; const m = me(), s = f / Math.max(1, m.z); return naka((x * dpr - m.ox) / s + m.cx, (y * dpr - m.oy) / s + m.cy, F.kuguru.c); },
    /* 穴に触れているあいだ、すこし近づく */
    yoru(on) { const n = on && ugoku() ? 1 : 0; if (n !== chiT) { chiT = n; tanomu(); } } };
}

/* 7. 止まった小さな彫り字。<span class="hori" data-ana="x,y"><svg><path d></svg></span> */
function hori(el) {
  const p = el.querySelector('path'); if (!p) return; const ana = (el.dataset.ana || '').split(',').map(Number), F = yomu(p.getAttribute('d'), ana.length > 1 ? ana : null), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv); el.classList.add('is-e');
  const e = () => { const r = el.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); const px = Math.min(cv.width / (F.w + 150), cv.height / (F.h + 150)), z = 2500, f = px * z, k = +(el.dataset.kata || 0); g.clearRect(0, 0, cv.width, cv.height); kaku(g, F, { cx: F.w / 2 + k * 900, cy: F.h / 2, z, f, ox: cv.width / 2 + k * 900 * px, oy: cv.height / 2, obi: .74 }, { soko: el.dataset.soko || '#fff' }); };
  new ResizeObserver(e).observe(el); return e;
}
window.HORU = { yomu, kaku, butai, hori, OKI };
})();
