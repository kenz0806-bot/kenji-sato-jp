/* kabe.js — 主役の部品。漢字の「間」が平面図から起き上がり、同じ壁のまま、次の棟へ組み替わる。
 *
 * 使い方
 *   import { kabe } from './kabe.js';
 *   const k = kabe(canvas, {
 *     tate: false,          // 縦長の画面なら true（棟ごとの向きと大きさが変わる）
 *     baisuu: 1.5,          // 画素の倍率
 *     iro: { kabe:'#842e28', tobira:'#0a4ea0', yuka:'#e7e4dc', sumi:'#17181b', hito:'#d8c4a2' } });
 *   k.kumu('ma', { hajime:true, waku:() => ({ x, y, w }) });   // 組む。waku=置く場所（canvas の中の画素。x,y=中心、w=基準の幅）
 *   k.kumu('kessan', { waku });                                 // 組み替える。'ma' 'mon' 'kessan' 'jsox' 'ipo' 'hanare'、または同じ形の棟
 *   k.susumu(0〜1);         // その棟の出来事を進める（前の面が開く・壁が起きる・階段が架かる）
 *   k.katamuki(x, y);       // -1〜1。指やカーソルで模型を傾ける
 *   k.fureru(px, py);       // 触れた所の扉を開け閉めする。触れたら true
 *   k.sugu(0〜1);           // 動きなしで、いまの行き先の形にする
 *   k.tick(dt); k.resize(); k.dispose();
 *
 * 壁の枚数と、壁の体積の合計は、どの棟でも同じ。足さず、捨てず、置き直す。
 */
import { tatemono } from './tatemono.js';
import { MUNE, MAI } from './mune.js';

const PI = Math.PI, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
/** 重さのあるばね。x=いま、m=行き先 */
export class Bane {
  constructor(x = 0, k = 120, c = 16) { this.x = this.m = x; this.v = 0; this.k = k; this.c = c; }
  to(m) { this.m = m; return this; }
  oku(x) { this.x = this.m = x; this.v = 0; return this; }
  tick(dt) {
    if (Math.abs(this.m - this.x) < 1e-4 && Math.abs(this.v) < 1e-3) { const u = this.x !== this.m; this.x = this.m; this.v = 0; return u; }
    for (let n = Math.ceil(dt / .009), h = dt / n; n--;) { this.v += ((this.m - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; }
    return true;
  }
}
/** 出だしは速く、止まり際は長く静かに */
export const shizuka = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3.6;
const KOMA = .028, HITO = 2.4;                                                   // 壁1枚ずつの間（秒）／人形の背たけ（目盛りに合わせた実寸）
const JIKU = ['x', 'y', 'z', 'w', 'd', 'h', 'r', 'q'];

export function kabe(canvas, opt = {}) {
  const iro = Object.assign({ kabe: '#842e28', tobira: '#0a4ea0', hito: '#d8c4a2' }, opt.iro);
  const hako = Array.from({ length: MAI }, () => ({ x: 0, y: 0, z: 0, w: 1, d: 1, h: .002, r: 0, q: 0, iro: iro.kabe }));
  const T = tatemono(canvas, { hako: [], sen: [], hito: [], iro: { yuka: '#e7e4dc', sumi: '#17181b', ...iro }, bai: opt.baisuu, kamera: { a: 0, e: 90 } });
  const kara = hako.map(b => ({ ...b, okure: 0, hiku: 0 })), ki = {}, u = new Bane(0, 46, 13.5), cam = new Bane(1, 15, 7.7), ka = new Bane(0, 48, 12), ke = new Bane(0, 48, 12);
  const A = { a: 0, e: 90, b: 1, x: 0, y: 0 }, B = { ...A }, C = { ...A }, hito = [];
  let M = null, toki = 9, nagare = false, nagasa = 1, zenbu = 0, tobira = [], kodomo = [], sen = [], wakuA = null, wakuB = null, ban = 0, ma = 0, katazuke = 1;

  function tobiraOku(d) {
    const b = d.b, v = d.s.x;
    if (d.taore) {                                                               // 下の縁を軸に、手前へ倒れる扉
      const q = v * PI / 2, s = Math.sin(q); b.r = d.r; b.w = d.w - .05; b.d = d.t; b.h = Math.max(.002, d.takasa * d.h.x); b.q = -q; b.x = d.x; b.y = d.y + d.t * (1 - Math.cos(q)) / 2; b.z = s * d.t / 2 + .002;
    } else {
      const r = d.r + d.k * v * PI / 2; b.r = r; b.q = 0; b.w = d.w - .04; b.d = d.t || .15; b.x = d.x + Math.cos(r) * b.w / 2; b.y = d.y + Math.sin(r) * b.w / 2; b.z = d.z || 0; b.h = Math.max(.002, d.h.x * d.takasa);
    }
  }
  const narabu = () => { T.hako = [...hako, ...tobira.map(d => d.b), ...kodomo]; };
  const kokoni = (na, L) => na && L.find(d => d.key === na);
  function okikae(m) {                                                           // 棟ごとの扉・小物・線・人。同じ名のものは、そのまま引き継ぐ
    const t0 = tobira, k0 = kodomo;
    const nokori = (L, atarashii) => L.filter(b => !(b.key && atarashii.some(a => a.key === b.key))).map(b => ({ ...b, kieru: 1, key: null }));   // 前の棟のものは、沈んで消える
    const tM = m.tobira || [], kM = m.komono || [];
    tobira = tM.map(d => { const o = kokoni(d.key, t0), n = { takasa: m.h * .955, ...d, s: o ? o.s : new Bane(d.i ?? 0, d.taore ? 24 : 62, d.taore ? 9.4 : 13), h: o ? o.h : new Bane(0, 190, 25), te: 0 }; n.b = { iro: iro.tobira, kiri: iro.tobira, zai: 1 }; return n; }).concat(nokori(t0, tM));
    kodomo = kM.map(b => { const o = kokoni(b.key, k0); return { ...b, x: o ? o.x : b.x, y: o ? o.y : b.y, xm: b.x, ym: b.y, hz: b.h, wz: b.w, dz: b.d, h: o ? o.h : .002, s: o ? o.s : new Bane(0, 150, 21) }; }).concat(nokori(k0, kM));
    sen = m.sen ? m.sen(tobira.filter(d => !d.kieru)) : []; for (const s of sen) { s.a0 = s.a ?? 1; if (toki === 0 && m.senOkure !== 0) s.a = 0; }
    narabu(); T.sen = sen; T.hito = hito; tobira.forEach(tobiraOku);
    const H = m.hito || [];
    for (let i = 0; i < Math.max(4, H.length); i++) {
      const q = H[i], c = m.iroHito?.[i] || iro.hito; let p = hito[i];
      if (!p) { p = hito[i] = { x: 0, y: 0, z: 0, kx: 0, ky: 0, ookisa: 0, aru: new Bane(0, 80, 16.5), f: i * 2, iro: c }; }
      p.saki = q || null; p.iroSaki = c; p.michi = null; p.oru = !!q; p.kae = !q || p.iro !== c || Math.hypot(p.x - q[0], p.y - q[1]) > 1.2; p.mot = Math.random; p.eki = m.itsu ? m.itsu[i] : i; p.yasumi = 1 + i * .7; p.tsukue = m.tsukue?.[i] || null; p.nowT = 0; p.nobotta = false; p.yz = p.yz || 0;
    }
  }
  /** 道に沿って歩く。着いたら true */
  function aruku(p, dt) {
    const g = p.michi[0], dx = g[0] - p.x, dy = g[1] - p.y, l = Math.hypot(dx, dy), v = 1.75;
    if (l < v * dt + .01) { p.x = g[0]; p.y = g[1]; p.michi.shift(); if (!p.michi.length) { p.michi = null; p.kx = p.ky = 0; p.haneru = 0; return true; } return false; }
    const kx = dx / l, ky = dy / l; p.x += kx * v * dt; p.y += ky * v * dt; p.f += dt * 9; const w = Math.sin(p.f) * .09; p.kx = -ky * w + kx * .05; p.ky = kx * w + ky * .05; p.haneru = Math.abs(Math.cos(p.f)) * .07; return false;
  }
  function hitobito(dt, tatta) {
    const tatsu = tatta > zenbu + .35; let ugokiteiru = false;
    hito.forEach((p, i) => {
      p.aru.to(p.oru && !p.kae && tatsu && tatta > zenbu + .35 + (p.shita ? 0 : i * .16) ? 1 : p.kae ? 0 : p.oru && p.aru.x > .5 ? 1 : 0);
      if (p.kae && p.aru.x < .06) { p.kae = false; p.shita = false; if (p.saki) { p.x = p.saki[0]; p.y = p.saki[1]; } p.iro = p.iroSaki; p.kx = p.ky = 0; p.haneru = 0; }
      p.aru.tick(dt); if (p.aru.x > .9) p.shita = true; p.ookisa = p.aru.x > .004 && (p.saki || p.aru.x > .02) ? HITO : 0; p.yz += ((M.yuka ? M.yuka(p.x, p.y) : 0) - p.yz) * (1 - Math.exp(-dt * 22)); p.z = (1 - clamp(p.aru.x, 0, 1.02)) ** 1.4 * 9 + (p.haneru || 0) + p.yz;
      if (p.michi && p.shita) { ugokiteiru = true; aruku(p, dt); }
    });
    if (!tatsu || api.tomaru) return;
    if (M.nobori) {                                                              // 階段が架かり、門がひらいたら、一人が上っていく
      const p = hito[0]; if (!p.nobotta && p.shita && !p.kae && u.x > M.nobori.u) { p.nobotta = true; p.michi = M.nobori.michi.map(a => [...a]); } else if (p.nobotta && u.x < M.nobori.u - .03) { p.nobotta = false; p.michi = null; p.kae = true; }
    }
    if (M.eki && !ugokiteiru && (ma -= dt) < 0) {                                  // 一人ずつ、空いた次の場所へ
      const n = M.itsu.length, E = M.eki.length;
      for (let j = 0; j < n; j++) { const p = hito[(ban + j) % n], s = (p.eki + 1) % E; if (!p.shita || p.kae || hito.slice(0, n).some(q => q.eki === s)) continue; p.michi = [...M.michi[p.eki].map(a => [...a]), [...M.eki[s]]]; p.eki = s; ban = (ban + j + 1) % n; ma = .9; break; }
    }
    if (M.tsukue && !ugokiteiru && (ma -= dt) < 0) {                               // 掛け持ちの人は、机のあいだを行き来する
      for (let j = 0; j < M.tsukue.length; j++) { const p = hito[(ban + j) % M.tsukue.length], t = p && p.tsukue; if (!t || t.length < 2 || !p.shita || p.kae) continue; p.nowT = (p.nowT + 1) % t.length; p.michi = (Array.isArray(t[p.nowT][0]) ? t[p.nowT] : [t[p.nowT]]).map(a => [a[0], a[1]]); ban = (ban + j + 1) % M.tsukue.length; ma = 1.1; break; }
    }
  }

  const api = {
    t: T, u, hako, cam, tomaru: false, get tobira() { return tobira; }, get hito() { return hito; }, get toki() { return toki; }, get mune() { return M; }, get na() { return M ? M.na : ''; },
    /** 棟を組む。hajime=true なら、平面図の位置からその場で起き上がる */
    kumu(m, o = {}) {
      const mune = typeof m === 'string' ? MUNE[m] : m; if (mune === M) return api;
      const saisho = !M; M = mune; toki = 0; nagare = true; nagasa = o.nagasa ?? (o.hajime ? .95 : 1.05); const takaku = M.motiage ?? 1.7;
      u.oku(o.u ?? 0); let n = 0, koma = o.koma ?? KOMA;
      if (saisho) for (let i = 0; i < MAI; i++) { M.oku(i, u.x, ki); for (const j of JIKU) hako[i][j] = ki[j]; if (o.hajime) hako[i].h = .002; }
      const ugokuKa = i => { const b = hako[i]; M.oku(i, u.x, ki); return Math.hypot(b.x - ki.x, b.y - ki.y, (b.z - ki.z) * .6) > .9 || Math.abs(b.h - ki.h) > .25; };
      if (o.koma) { let c = 0; for (let i = 0; i < MAI; i++) c += ugokuKa(i); koma = Math.min(koma, .9 / Math.max(1, c)); }                             // 動く枚数が多い時は、間を詰める
      for (let i = 0; i < MAI; i++) {
        const ugoku = ugokuKa(i), a = kara[i], b = hako[i]; for (const j of JIKU) a[j] = b[j];
        const l = Math.hypot(a.x - ki.x, a.y - ki.y, (a.z - ki.z) * .6); a.okure = ugoku ? (o.mae || 0) + n++ * koma : (o.mae || 0); a.hiku = o.hajime ? 0 : clamp((l - .9) / 3) * takaku;
        a.r = ki.r + Math.atan2(Math.sin(a.r - ki.r), Math.cos(a.r - ki.r)); if (Math.abs(a.r - ki.r) > 1.6 && Math.abs(a.q) < .01) a.r += a.r > ki.r ? -PI : PI;   // 近い向きへ回す
      }
      zenbu = (o.mae || 0) + n * koma * .72 + .25;
      Object.assign(A, C); const k = (opt.tate && M.kameraT) || M.kamera; Object.assign(B, { a: 0, e: 60, b: 1, x: 0, y: 0 }, k); if (saisho) Object.assign(A, o.hajime ? { ...B, a: 0, e: 90, b: k.bz ?? B.b } : B);
      A.a = B.a + ((A.a - B.a + 540) % 360 - 180); wakuA = saisho ? o.waku : wakuB; wakuB = o.waku || wakuB; cam.oku(0).to(1); katazuke = o.hajime ? .3 : 0;
      T.yane = null; okikae(M); return api;
    },
    /** 画面の縦と横が入れ替わったとき。いまの棟のまま、見る向きだけを替える */
    kamae(v) {
      opt.tate = v; if (!M) return; Object.assign(A, C); Object.assign(B, { a: 0, e: 60, b: 1, x: 0, y: 0 }, (v && M.kameraT) || M.kamera);
      A.a = B.a + ((A.a - B.a + 540) % 360 - 180); wakuA = wakuB; cam.oku(0).to(1);
    },
    waku(f) { wakuB = f; if (cam.x > .98) wakuA = f; },
    susumu(p) { u.to(clamp(p)); return api; },
    katamuki(x, y) { ka.to(x); ke.to(y); },
    /** 動きなしで、行き先の形へ。kara=true なら、壁だけを置き、小物と人はこれから現れる */
    sugu(p, kara0) {
      if (p != null) u.to(p); u.oku(u.m); toki = 99; cam.oku(1); Object.assign(C, B); ka.oku(0); ke.oku(0);
      for (let i = 0; i < MAI; i++) { M.oku(i, u.x, ki); for (const j of JIKU) hako[i][j] = kara[i][j] = ki[j]; hako[i].yane = ki.yane; }
      tobira = tobira.filter(d => !d.kieru); kodomo = kodomo.filter(b => !b.kieru); narabu();
      for (const d of tobira) { d.h.oku(d.tatsu == null || u.x > d.tatsu ? 1 : 0); d.s.oku(d.hiraki ? d.hiraki(u.x) : d.i ?? 0); tobiraOku(d); } for (const b of kodomo) { b.s.oku(1); b.h = b.hz; b.w = b.wz; b.d = b.dz; b.x = b.xm; b.y = b.ym; } for (const s of sen) s.a = s.a0;
      for (const p of hito) { p.kae = false; p.shita = p.oru; p.iro = p.iroSaki; p.aru.oku(p.oru ? 1 : 0); p.ookisa = p.oru ? HITO : 0; if (p.saki) { p.x = p.saki[0]; p.y = p.saki[1]; } p.kx = p.ky = 0; }
      if (M.nobori && u.x > M.nobori.u) { const p = hito[0]; p.nobotta = true; [p.x, p.y] = M.nobori.michi.at(-1); } for (const p of hito) p.z = p.yz = M.yuka ? M.yuka(p.x, p.y) : 0;
      if (kara0) { toki = 0; zenbu = .1; ma = .8; for (const b of kodomo) { b.s.oku(0); b.h = .002; if (b.maru) b.w = b.d = .002; } for (const p of hito) { p.aru.oku(0); p.ookisa = 0; p.shita = false; } }
      nagare = false; T.yane = M.yane || null; T.katachi(); return api;
    },
    sagasu(px, py) { const [x, y] = T.yuka(px, py + T.kamera.s * .35); let n = null, m = .8; for (const d of tobira) { if (d.taore || d.w > 2 || d.z) continue; const l = Math.hypot(d.b.x - x, d.b.y - y) - d.w * .3; if (l < m) { m = l; n = d; } } return n; },
    fureru(px, py) { const d = api.sagasu(px, py); if (!d) return false; d.te = 3.4; d.s.to(d.s.m > .5 ? 0 : 1); return true; },
    /** 小物（机など）の、いまの場所 */
    basho(key) { return kodomo.find(b => b.key === key); },
    resize() { T.resize(); },
    tick(dt) {
      if (!M) return false; toki += dt; let ugoki = false; const uu = u.tick(dt);
      if (nagare || uu) {
        let mada = false;
        for (let i = 0; i < MAI; i++) {
          const a = kara[i], e = shizuka((toki - a.okure) / nagasa), b = hako[i]; if (e < 1) mada = true; M.oku(i, u.x, ki);
          for (const j of JIKU) b[j] = e >= 1 ? ki[j] : mix(a[j], ki[j], e); b.yane = e > .5 ? ki.yane : 0;
          if (a.hiku && e > 0 && e < 1) b.z += a.hiku * 6.4 * e * (1 - e) ** 1.7 * (.75 + (i * 7 % 10) * .05);   // 持ち上げて、静かに置く
        }
        if (nagare && !mada) { T.yane = M.yane || null; ugoki = true; } nagare = mada; ugoki = true;
      }
      const tatsu = toki > zenbu;                                                // 壁が立ったら、扉・小物・人
      if (tobira.some(d => d.kieru && d.h.x < .02) || kodomo.some(b => b.kieru && b.s.x < .02)) { tobira = tobira.filter(d => !d.kieru || d.h.x >= .02); kodomo = kodomo.filter(b => !b.kieru || b.s.x >= .02); narabu(); ugoki = true; }
      tobira.forEach((d, i) => {
        if (d.kieru) { d.h.to(0); d.h.tick(dt); tobiraOku(d); ugoki = true; return; }
        d.h.to(tatsu && toki > zenbu + i * .05 && (d.tatsu == null || u.x > d.tatsu) ? 1 : 0); let v = d.hiraki ? d.hiraki(u.x) : d.i ?? 0;
        if (d.te > 0) { d.te -= dt; v = d.s.m; } else if (!d.hiraki) for (const p of hito) if (p.michi && Math.hypot(p.x - d.mx, p.y - d.my) < 1.15) v = 1;
        d.s.to(v); const a = d.h.tick(dt), b = d.s.tick(dt); if (a || b) { tobiraOku(d); ugoki = true; }
      });
      kodomo.forEach(b => { b.s.to(!b.kieru && tatsu && toki > zenbu + (b.okure || 0) ? 1 : 0); const e = 1 - Math.exp(-dt * 6), dx = (b.xm - b.x) * e; if (Math.abs(dx) > 1e-4) { b.x += dx; ugoki = true; } if (b.s.tick(dt)) { const v = Math.max(.002, b.s.x); b.h = b.hz * v; if (b.maru || b.kieru) { b.w = b.wz * v; b.d = b.dz * v; } ugoki = true; } });
      if (ugoki) T.katachi();
      const sa = M.senOkure === 0 ? 1 : clamp((toki - .55) / .6); for (const s of sen) s.a = s.a0 * sa;
      hitobito(dt, toki); cam.tick(dt); ka.tick(dt); ke.tick(dt);
      const e = cam.x, c = T.kamera, Bn = M.kameraU ? { ...B, ...M.kameraU(u.x, B) } : B; for (const j in C) C[j] = mix(A[j], Bn[j], e);
      const wa = wakuA(), wb = wakuB(), kiki = clamp((90 - C.e) / 20);
      c.a = C.a + ka.x * 4 * kiki; c.e = clamp(C.e - ke.x * 3 * kiki, 6, 90); c.s = mix(wa.w, wb.w, e) / 12 * C.b; c.px = mix(wa.x, wb.x, e); c.py = mix(wa.y, wb.y, e); c.ox = C.x; c.oy = C.y;
      return T.tick(dt);
    },
    dispose() { T.dispose(); },
  };
  return api;
}
