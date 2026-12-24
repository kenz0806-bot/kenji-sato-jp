/* 読む側の、頭の模型。図の数から部屋・壁・扉を立てる。描き手はトップと同じ tatemono.js（箱と光）
 *   数 A = { h:[[x,y,w,d,明るさ,…]], k:[[x,y,w,d]], t:[[x,y,w,向き,回る向き,部屋]], m:[[x,y,w,d]], n:[破線の折れ線], W, D }
 *   S = [A, …] は、壁がすべった前と後の姿（部屋と壁の数は同じ）。kaeru(番号) で、壁がすべる
 *   単位は間。描き手の1目盛り＝半間なので、ぜんぶ2倍して渡す */
import { tatemono } from '../tatemono.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, shizuka = t => 1 - (1 - clamp(t)) ** 3.6;
const V = (n, k) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(), m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(v); return m ? '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3] : /^#[0-9a-f]{6}$/i.test(v) ? v : k; };
const sen = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); };
const RAD = Math.PI / 180, H = 1.24, IRO = { yuka: V('--ji', '#f4f5f3'), sumi: V('--iro-kiri', '#1b2f55'), kabe: V('--iro-kabe', '#ffffff'), tobira: V('--ao', '#0a4ea0') };
const YUKA = sen(V('--iro-hikage', '#e3e6e7')), AKARI = sen(V('--iro-hikari', '#fffdf4')), KABE = sen(IRO.kabe);

export function mokei(cv, S, o) {
  const A = S[0], muki = o.muki, heya = A.h.map(() => ({ h: .012, iro: [...YUKA], a: 0, am: 0, te: 0 })); for (const b of heya) b.kiri = b.iro;
  const kabe = A.k.map(() => ({ h: .002 })), koshi = A.m.map(() => ({ h: .002, iro: KABE, kiri: KABE }));
  const to = A.t.map((t, i) => ({ i, r0: t[3] * Math.PI / 2, kr: t[4], heya: t[5], s: 0, v: 0, te: 0, b: { iro: IRO.tobira, kiri: IRO.tobira, zai: 1, h: .002 } }));
  const ko = to.map(() => ({ p: Array.from({ length: 15 }, () => [0, 0]), futo: 1.1, iro: IRO.tobira, t: 0, a: .9 })), hasen = [];
  const box = (b, p, q, u, c) => { const w = mix(p[2], q[2], u) * 2, d = mix(p[3], q[3], u) * 2; b.x = mix(p[0], q[0], u) * 2 + w / 2; b.y = mix(p[1], q[1], u) * 2 + d / 2; b.w = w - c; b.d = d - c; };
  const kumu = (P, Q, u) => {
    A.h.forEach((_, i) => { box(heya[i], P.h[i], Q.h[i], u, .1); heya[i].moto = mix(P.h[i][4] || 0, Q.h[i][4] || 0, u); }); A.k.forEach((_, i) => box(kabe[i], P.k[i], Q.k[i], u, 0)); A.m.forEach((_, i) => box(koshi[i], P.m[i], Q.m[i], u, 0));
    A.t.forEach((_, i) => { const t = to[i]; t.x = mix(P.t[i][0], Q.t[i][0], u) * 2; t.y = mix(P.t[i][1], Q.t[i][1], u) * 2; t.w = A.t[i][2] * 2; ko[i].p.forEach((p, n) => { const r = t.r0 + t.kr * Math.PI / 2 * n / 14; p[0] = t.x + Math.cos(r) * t.w; p[1] = t.y + Math.sin(r) * t.w; }); });
  };
  // 破線の部屋（まだ建っていない所）は、床に引いた線だけ
  for (const p of A.n || []) for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / .36)); for (let j = 0; j < n; j++) { const f = t => [mix(a[0], b[0], t) * 2, mix(a[1], b[1], t) * 2]; hasen.push({ p: [f((j + .18) / n), f((j + .82) / n)], futo: o.futo || 1.8, iro: IRO.sumi, a: 0 }); } }
  let mae = S[o.ima || 0], ato = mae, u = 1; const [CX, CY, W, D] = A.c || [A.W / 2, A.D / 2, A.W, A.D]; kumu(mae, ato, 1);
  const T = tatemono(cv, { hako: [...heya, ...kabe, ...koshi, ...to.map(t => t.b)], sen: [...hasen, ...ko], hito: [], iro: IRO, hi: { hougaku: o.hi[0], takasa: o.hi[1] }, bai: o.bai, kamera: { a: 0, e: 90, s: 10, ox: CX * 2, oy: CY * 2 } });
  if (T.ng) return null;
  let toki = 0, tatta = -1, mx = 0, my = 0, sx = 0, sy = 0, ugoita = true, sasu = [];
  const to1 = t => { const r = t.r0 + t.kr * t.s * Math.PI / 2, b = t.b, w = t.w - .06; b.r = r; b.w = w; b.d = .13; b.x = t.x + Math.cos(r) * w / 2; b.y = t.y + Math.sin(r) * w / 2; };
  const api = {
    T, waku: { x: 0, y: 0, w: 600, h: 500 }, okure: .25, toki: () => toki,
    miru(x, y) { mx = x; my = y; }, ima(L) { sasu = L; }, tataku(L) { for (const t of to) if (L.includes(t.heya)) t.te = .9; },
    kaeru(j, sugu) { if (S[j] === ato) return; mae = u < 1 ? mae : ato; ato = S[j]; u = sugu ? 1 : 0; kumu(mae, ato, u); ugoita = true; },
    heya(px, py) { const [x, y] = T.yuka(px, py); for (let i = heya.length; i--;) { const b = heya[i]; if (Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.d / 2) return i; } return -1; },
    matrix(i) { const e = shizuka(u), p = mae.h[i], q = ato.h[i]; return T.matrix('yuka', mix(p[7], q[7], e) * 2, mix(p[8], q[8], e) * 2, .02, .5 / T.kamera.s); },
    naka: () => u < 1, ji(i) { return mix(mae.h[i][6], ato.h[i][6], shizuka(u)); }, haba: i => heya[i].w / 2,
    ken: () => T.kamera.s * 2, resize(bai) { if (bai) T.bai = bai; T.resize(); ugoita = true; }, sugu() { toki = 99; u = 1; kumu(mae, ato, 1); for (const t of to) { t.s = 1; t.v = 0; } ugoita = true; },
    kamera() {
      const g = shizuka((toki - api.okure) / 1.35), c = T.kamera, w = api.waku; c.e = mix(90, muki.e - sy * 4, g); c.a = (muki.a + sx * 5) * g;
      const ca = Math.abs(Math.cos(muki.a * RAD)), sa = Math.abs(Math.sin(muki.a * RAD)), se = Math.sin(muki.e * RAD), ce = Math.cos(muki.e * RAD), X = W * 2, Y = D * 2;
      c.s = Math.max(2, Math.floor(Math.min(w.w / (X * ca + Y * sa), w.h / ((X * sa + Y * ca) * se + H * ce)) * 4) / 4); c.px = w.x + w.w / 2; c.py = w.y + w.h / 2 + H * ce * c.s * .4 * g; return g;
    },
    tick(dt, kaku = true) {
      toki += dt; const e = 1 - Math.exp(-dt * 7); sx += (mx - sx) * e; sy += (my - sy) * e; let ugoku = Math.abs(mx - sx) + Math.abs(my - sy) > .002;
      const g = api.kamera(), h = Math.max(.002, H * shizuka((toki - api.okure - .1) / 1.2)); if (toki < api.okure + 2.6) ugoku = true;
      if (u < 1) { u = Math.min(1, u + dt / 1.1); kumu(mae, ato, shizuka(u)); ugoita = ugoku = true; }
      if (h !== tatta) { tatta = h; for (const b of kabe) b.h = h; for (const b of koshi) b.h = h * .34; for (const t of to) t.b.h = h * .955; ugoita = true; }
      for (const t of to) {
        const sm = toki > api.okure + .75 + Math.min(t.i, 20) * .06 ? 1 : 0; if (t.te > 0) { t.te -= dt; ugoku = true; } const m = t.te > 0 ? 1 - sm : sm;
        if (Math.abs(m - t.s) > 5e-4 || Math.abs(t.v) > .002) { for (let n = Math.ceil(dt / .009), d = dt / n; n--;) { t.v += ((m - t.s) * 74 - t.v * 13.4) * d; t.s += t.v * d; } ugoita = ugoku = true; } else if (t.s !== m) { t.s = m; t.v = 0; ugoita = true; }
        to1(t); ko[t.i].t = clamp(t.s);
      }
      heya.forEach((b, i) => { b.am = Math.max(sasu.includes(i) ? 1 : 0, b.moto * clamp(g * 1.2)); if (Math.abs(b.am - b.a) > .004) { b.a += (b.am - b.a) * (toki > 90 && dt === 0 ? 1 : 1 - Math.exp(-dt * 6)); for (let j = 0; j < 3; j++) b.iro[j] = mix(YUKA[j], AKARI[j], b.a) * (1 + b.a * .08); ugoita = ugoku = true; } });
      for (const s of hasen) s.a = .85 * g;
      if (kaku) { if (ugoita) { T.katachi(); ugoita = false; } T.tick(dt); } return ugoku;
    },
  };
  T.resize(); return api;
}
