/* 下層の頭の模型。平面図（真上）が起き上がり、白い建築模型になる。描き手はトップと同じ tatemono.js（平行投影なので、斜めから見ても床の広さの比は変わらない）
 *   const m = mokei(canvas, 数, { hajime:true });   数＝bubun.mjs の atai(M)
 *   m.waku = { x, y, w, h };        模型を置く四角（canvas の中の画素）
 *   m.tobu = 0〜1; m.saki = { x, y, w };   右上の小さな平面図へ移る度合いと、行き先（左上と幅）
 *   m.miru(-1〜1, -1〜1);  m.ima(部屋の番号|-1);  m.heya(px, py) → 部屋の番号;  m.tick(dt[, false＝描かない]);  m.sugu();
 * 単位：描き手の1目盛り＝半間 */
import { tatemono } from '../tatemono.js';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, shizuka = t => 1 - (1 - clamp(t)) ** 3.6, yawara = t => (t = clamp(t), t * t * (3 - 2 * t));
// 色は kihon.css の変数から読む（変数を替えれば、模型も替わる）。変数は #rrggbb か #rgb で書いておく
const V = (n, k) => { const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(), m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(v); return m ? '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3] : /^#[0-9a-f]{6}$/i.test(v) ? v : k; };
const RAD = Math.PI / 180, H = 1.24, HI = { hougaku: 26.06, takasa: 37.72 }, IRO = { yuka: V('--ji', '#f4f5f3'), sumi: V('--iro-kiri', '#1b2f55'), kabe: V('--iro-kabe', '#ffffff'), tobira: V('--ao', '#0a4ea0') };
const sen = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); };
const YUKA = sen(V('--iro-yuka', '#fbfcfb')), AKARI = sen(V('--iro-hikari', '#ffffff')), KABE = sen(IRO.kabe);

export function mokei(cv, A, o = {}) {
  const muki = o.muki || { a: -21, e: 54 };
  const kabe = A.k.map(([x, y, w, d]) => ({ x: (x + w / 2) * 2, y: (y + d / 2) * 2, w: w * 2, d: d * 2, h: .002 }));
  const koshi = A.m.map(([t, c, f, u]) => t ? { x: c * 2, y: (f + u), w: .3, d: (u - f) * 2, h: .002, mado: 1 } : { x: (f + u), y: c * 2, w: (u - f) * 2, d: .3, h: .002, mado: 1 }); for (const b of koshi) b.iro = b.kiri = KABE;
  const heya = A.h.map(([x, y, w, d]) => ({ x: (x + w / 2) * 2, y: (y + d / 2) * 2, w: w * 2 - .1, d: d * 2 - .1, h: .012, iro: [...YUKA], kiri: null, a: 0, am: 0 })); for (const b of heya) b.kiri = b.iro;
  const to = A.t.map(([x, y, w, m, k, t, h], i) => ({ x: x * 2, y: y * 2, w: w * 2, m, k, t, heya: h, s: 0, v: 0, sm: 0, i, b: { iro: IRO.tobira, kiri: IRO.tobira, zai: 1, h: .002 }, r0: t ? Math.PI / 2 : m > 0 ? 0 : Math.PI, kr: t ? 1 : k }));
  const ko = to.map(t => ({ p: Array.from({ length: 15 }, (_, i) => { const r = t.r0 + t.kr * Math.PI / 2 * i / 14; return [t.x + Math.cos(r) * t.w, t.y + Math.sin(r) * t.w]; }), futo: 1.1, iro: IRO.tobira, t: 0, a: .9 }));
  // 通り芯：廊下の両側と、いちばん外の壁。建物の外へ、半間だけ出す
  const W = A.W * 2, D = A.D * 2, ys = [...new Set(A.h.map(h => h[8] ? h[1] : h[1] + h[3]))].slice(0, 2), shin = [...ys.map(y => [[-2.2, y * 2], [W + 2.2, y * 2]]), ...[0, W].map(x => [[x, -2.2], [x, D + 2.2]])].map(p => ({ p, futo: 1, iro: IRO.sumi, a: 0, kusari: 5 }));
  const T = tatemono(cv, { hako: [...heya, ...kabe, ...koshi, ...to.map(t => t.b)], sen: [...shin, ...ko], hito: [], iro: IRO, hi: HI, bai: o.bai, kamera: { a: 0, e: 90, s: 10, ox: W / 2, oy: D / 2 } });
  if (T.ng) return null;
  let toki = 0, tatta = -1, mx = 0, my = 0, sx = 0, sy = 0, ugoita = true, imaNo = -1;
  const to1 = t => { const r = t.r0 + t.kr * t.s * Math.PI / 2, b = t.b, w = t.w - .06; b.r = r; b.w = w; b.d = .13; b.x = t.x + Math.cos(r) * w / 2; b.y = t.y + Math.sin(r) * w / 2; };
  const api = {
    T, waku: { x: 0, y: 0, w: 600, h: 500 }, tobu: 0, saki: null, toki: () => toki, okure: o.okure ?? .25,
    miru(x, y) { mx = x; my = y; }, ima(i) { imaNo = i; heya.forEach((b, j) => { b.am = j === i ? 1 : 0; }); },
    heya(px, py) { const [x, y] = T.yuka(px, py); return A.h.findIndex(([a, b, w, d]) => x > a * 2 && x < (a + w) * 2 && y > b * 2 && y < (b + d) * 2); },
    matrix(i) { const h = A.h[i]; return T.matrix('yuka', h[11] * 2, h[12] * 2, .02, .5 / T.kamera.s); },   // 題は倍の大きさで置き、半分に縮める（斜めにしても字の縁がなめらか）
    ken: () => T.kamera.s * 2, resize(bai) { if (bai) T.bai = bai; T.resize(); ugoita = true; }, sugu() { toki = 99; for (const t of to) { t.s = t.sm = 1; t.v = 0; } for (const b of heya) b.a = b.am; },
    kamera() {
      const u = shizuka((toki - api.okure) / 1.35), q = yawara(api.tobu), g = u * (1 - q), c = T.kamera; c.e = mix(90, muki.e - sy * 5, g); c.a = (muki.a + sx * 6) * g;
      const ca = Math.abs(Math.cos(muki.a * RAD)), sa = Math.abs(Math.sin(muki.a * RAD)), se = Math.sin(muki.e * RAD), ce = Math.cos(muki.e * RAD), w = api.waku;
      const s0 = Math.min((w.w) / W, (w.h) / D) * .82, s1 = Math.min(w.w / (W * ca + D * sa), w.h / ((W * sa + D * ca) * se + H * ce)), k = s => Math.max(2, Math.floor(s * 4) / 4), sh = mix(k(Math.min(s0, s1)), k(s1), u);
      if (api.saki && q > 0) { const m = api.saki; c.s = mix(sh, m.w / (W + 2.8), q); c.px = mix(w.x + w.w / 2, m.x + m.w / 2, q); c.py = mix(w.y + w.h / 2, m.y + m.w * (D + 2.8) / (W + 2.8) / 2, q); } else { c.s = sh; c.px = w.x + w.w / 2; c.py = w.y + w.h / 2 + H * ce * sh * .4 * u; }
      return u;
    },
    /** 1コマ。何か動いているあいだ true。kaku=false なら、時間だけ進めて描かない */
    tick(dt, kaku = true) {
      toki += dt; const e = 1 - Math.exp(-dt * 7); sx += (mx - sx) * e; sy += (my - sy) * e; let ugoku = Math.abs(mx - sx) + Math.abs(my - sy) > .002;
      const u = api.kamera(), h = Math.max(.002, H * shizuka((toki - api.okure - .1) / 1.2)); if (toki < api.okure + 3) ugoku = true;
      if (h !== tatta) { tatta = h; for (const b of kabe) b.h = h; for (const b of koshi) b.h = h * .34; for (const t of to) t.b.h = h * .955; ugoita = true; }
      for (const t of to) {
        const sm = toki > api.okure + .75 + t.i * .06 ? 1 : 0; if (t.te > 0) { t.te -= dt; ugoku = true; } const m = t.te > 0 ? 1 - sm : sm;
        if (Math.abs(m - t.s) > 5e-4 || Math.abs(t.v) > .002) { for (let n = Math.ceil(dt / .009), d = dt / n; n--;) { t.v += ((m - t.s) * 74 - t.v * 13.4) * d; t.s += t.v * d; } ugoita = ugoku = true; } else if (t.s !== m) { t.s = m; t.v = 0; ugoita = true; }
        to1(t); ko[t.i].t = clamp(t.s);
      }
      for (const b of heya) if (Math.abs(b.am - b.a) > .004) { b.a += (b.am - b.a) * (1 - Math.exp(-dt * 6)); for (let i = 0; i < 3; i++) b.iro[i] = mix(YUKA[i], AKARI[i], b.a) * (1 + b.a * .06); ugoita = ugoku = true; }
      for (const s of shin) s.a = .42 * u * (1 - yawara(api.tobu * 2));
      if (kaku) { if (ugoita) { T.katachi(); ugoita = false; } T.tick(dt); } return ugoku;
    },
    tataku(i) { for (const t of to) if (t.heya === i) t.te = .9; }, dispose() { T.dispose(); },
  };
  T.resize(); return api;
}
