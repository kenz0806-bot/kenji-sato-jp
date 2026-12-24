/* 手と袖。骨の位置と太さから面を作る。長さは cm。指先が +x、手の甲が +y、親指が -z（右手） */
(() => {
  'use strict';
  const { V, M, kawa } = window.PEN, { sin, cos, sqrt, abs, min, max, PI } = Math, DO = PI / 180;
  // 太さのちがう棒（両端は丸い）までの距離
  const bou = (a, b, r1, r2) => { const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il = 1 / l2, sg = Math.sign(rr) * rr * rr;
    return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, h = px * bx + py * by + pz * bz, q = h - l2, ex = px * l2 - bx * h, ey = py * l2 - by * h, ez = pz * l2 - bz * h, x2 = ex * ex + ey * ey + ez * ez, y2 = h * h * l2, z2 = q * q * l2, k = sg * x2; if (Math.sign(q) * a2 * z2 > k) return sqrt(x2 + z2) * il - r2; if (Math.sign(h) * a2 * y2 < k) return sqrt(x2 + y2) * il - r1; return (sqrt(x2 * a2 * il) + h * rr) * il - r1; }; };
  const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const MCP = [[8.9, .3, -2.55], [9.35, .55, -.4], [8.8, .42, 1.62], [7.8, .05, 3.35]], NAGA = [[4.7, 2.75, 1.8], [5.25, 3.2, 1.9], [4.85, 3, 1.9], [3.75, 2.15, 1.6]], FUTO = [[.97, .84, .73, .56], [1, .86, .75, .57], [.94, .81, .71, .54], [.8, .69, .6, .46]];
  // po: yubi [[付け根, 横, 中, 先] x4]（度）、oya {d:[向き x3], up}
  const te = (po, h = .34) => {
    const S = [], T = [], hone = [], tsume = [], shiwa = [], ur = (d, u) => V.tani(V.hiku(u, V.bai(d, V.nai(d, u))));
    const yubi = (q, ds, up, L, R, no) => { const P = [q]; ds.forEach((d, i) => P.push(V.tasu(P[i], V.bai(d, L[i])))); const f = [0, 1, 2].map(i => bou(P[i], P[i + 1], R[i], R[i + 1])); T.push(f); hone.push({ P, R, ds, up }); return P; };
    po.yubi.forEach((a, i) => { const y = a[1] * DO, d0 = [cos(y), 0, sin(y)]; let t = 0; const ds = [], us = []; for (const k of [0, 2, 3]) { t += a[k] * DO; ds.push(V.tani([d0[0] * cos(t), -sin(t), d0[2] * cos(t)])); us.push(V.tani([d0[0] * sin(t), cos(t), d0[2] * sin(t)])); } yubi(MCP[i], ds, us, NAGA[i], FUTO[i], i); });
    const o = po.oya, oq = o.q || [2.1, -.55, -2.1]; yubi(oq, o.d.map(V.tani), o.up.map((u, i) => ur(V.tani(o.d[i]), u)), [4.5, 3.3, 2], [1.35, 1.08, .98, .66], 4);
    // 手のひらと手首
    const W = [[.6, .1, -1.5], [.4, .2, -.4], [.4, .15, .8], [.7, 0, 1.7]]; MCP.forEach((m, i) => S.push(bou(W[i], [m[0] - .3, m[1] - .25, m[2]], 1.35, [1.12, 1.16, 1.1, .98][i]))); S.push(bou([-9, .1, -1.05], [1, .1, -1.05], 1.75, 1.62), bou([-9, .05, 1.05], [1, .05, 1.05], 1.65, 1.55), bou([1.6, -.75, 1.7], [6.2, -.7, 3], 1.25, 1.05), bou([1.8, -.8, -1.4], V.maze(oq, V.tasu(oq, V.bai(V.tani(o.d[0]), 4.5)), .72), 1.45, 1.15));
    const nS = S.length, shiki = (S, T) => (x, y, z) => { let p = 9; for (const g of S) p = smin(p, g(x, y, z), 1.25); let r = p; for (const [k, g] of T) { let a = 9; for (const q of g) a = smin(a, q(x, y, z), .3); r = min(r, smin(p, a, k)); } return r; };
    const zen = T.map((g, i) => [i === 4 ? 1.1 : .75, g]), f = shiki(S, zen); f.chikaku = (x, y, z, h) => { let m = 99; const ds = S.map(g => g(x, y, z)), dt = T.map(g => g.map(q => q(x, y, z))); for (const d of ds) m = min(m, d); for (const l of dt) for (const d of l) m = min(m, d); m += h * 2 + 1.4; const a = S.filter((_, i) => ds[i] < m), b = []; T.forEach((g, i) => { const q = g.filter((_, j) => dt[i][j] < m); if (q.length) b.push([zen[i][0], q]); }); return shiki(a, b); };
    const lo = [-8.6, 9, 9], hi = [0, -9, -9]; for (const b of hone) b.P.forEach((p, i) => { for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], p[k] - b.R[i] - .5); hi[k] = max(hi[k], p[k] + b.R[i] + .5); } }); lo[1] = min(lo[1], -2.6); hi[1] = max(hi[1], 2.6); lo[2] = min(lo[2], -3.6); hi[2] = max(hi[2], 4.8);
    const g = kawa(f, lo, hi, h);
    // 面に落とす：q から -u の向きへ
    const otosu = (q, u) => { let p = q, d = 0; for (let i = 0; i < 40; i++) { d = f(p[0], p[1], p[2]); if (d < .004) break; p = V.hiku(p, V.bai(u, max(d * .9, .004))); } return d < .05 ? V.tasu(p, V.bai(u, .012)) : null; };
    hone.forEach((b, i) => {
      const u = b.up[2], d = b.ds[2], s = V.gai(d, u), r = b.R[3], hb = r * (i === 4 ? .86 : .84), L = [], c = V.tasu(b.P[2], V.bai(d, V.naga(V.hiku(b.P[3], b.P[2])) * (i === 4 ? .52 : .56)));
      const na = r * 1.25; for (let k = 0; k <= 5; k++) { const t = k / 5; L.push([na * (1.02 - t * 1.0), hb * (.97 - .02 * t)]); } for (let k = 1; k < 9; k++) { const t = PI * k / 9; L.push([-na * .72 * sin(t) * .78, hb * .95 * cos(t)]); } for (let k = 5; k >= 0; k--) { const t = k / 5; L.push([na * (1.02 - t * 1.0), -hb * (.97 - .02 * t)]); }
      const q = L.map(([x, y]) => otosu(V.tasu(V.tasu(V.tasu(c, V.bai(d, x)), V.bai(s, y)), V.bai(u, 1.3)), u)).filter(Boolean); if (q.length > 8) tsume.push(q);
      const fuchi = []; for (let k = 0; k <= 8; k++) { const t = k / 8 * 2 - 1; const w = otosu(V.tasu(V.tasu(V.tasu(c, V.bai(d, na * (1.02 + .16 * (1 - t * t)))), V.bai(s, hb * .97 * t)), V.bai(u, 1.3)), u); if (w) fuchi.push(w); } if (fuchi.length > 5) tsume.push(fuchi);
      if (i < 4) { for (const [j, k, w] of [[1, -.16, .62], [1, .16, .5], [2, 0, .45]]) { const m = V.tani(V.tasu(b.up[j - 1], b.up[j])), e = b.ds[j], x = V.gai(e, m), y = []; for (let t = -6; t <= 6; t++) { const v = t / 6 * b.R[j] * w, z = otosu(V.tasu(V.tasu(V.tasu(b.P[j], V.bai(e, k + .1 * (1 - (t / 6) ** 2) * Math.sign(k || 1))), V.bai(x, v)), V.bai(m, 1.4)), m); if (z) y.push(z); } if (y.length > 8) shiwa.push(y); } }
    });
    return { g, hone, tsume, shiwa, W };
  };
  // 手を、形に足す。下描きの線（骨・関節の丸・手のひらの板）も一緒に
  const teTasu = (k, q, iro = [0, .3, 0, 0]) => {
    k.ami(q.g, iro); q.tsume.forEach(p => k.sen(p, { k: 4, w: .5 })); q.shiwa.forEach(p => k.sen(p, { k: 4, w: .42 }));
    for (const b of q.hone) { for (let i = 0; i < 3; i++) { const a = b.P[i], c = b.P[i + 1], d = b.ds[i], u = b.up[Array.isArray(b.up[0]) ? i : 0], s = V.gai(d, u); k.sen([V.tasu(a, V.bai(d, -.5)), V.tasu(c, V.bai(d, .5))], { k: 3, w: .7, u: .6 }); for (const e of [s, V.bai(s, -1)]) k.sen([V.tasu(a, V.bai(e, b.R[i])), V.tasu(c, V.bai(e, b.R[i + 1]))], { k: 3, w: .9, u: .85 }); for (const [x, y] of [[u, s], [d, s]]) { const r = b.R[i] * 1.04, w = []; for (let t = 0; t <= 26; t++) { const z = t / 24 * PI * 2; w.push(V.tasu(a, V.tasu(V.bai(x, cos(z) * r), V.bai(y, sin(z) * r)))); } k.sen(w, { k: 3, w: .8, u: .7 }); } } }
    const h = q.hone.slice(0, 4).map(b => b.P[0]); for (const y of [1.2, -1.2]) { const L = [...h.map(p => [p[0], p[1] + y * .8, p[2]]), [.4, y, 2.6], [.4, y, -2.6]]; k.sen([...L, L[0]], { k: 3, w: .9, u: .8 }); } k.sen([[-7, 0, 0], [11, .5, -.4]], { k: 3, w: .7, u: .5 }); return k;
  };
  // 袖。軸の点の列にそって、布のたるみを付けた筒。口には厚みとカフス
  const sodeTasu = (k, P, o = {}) => {
    const kuro = o.kuro || [1, 1, 0, 0], r0 = o.r0 || [3.5, 4.35], r1 = o.r1 || [5.6, 6.8], N = 56, jiku = t => { const x = t * (P.length - 1), i = min(P.length - 2, x | 0), f = x - i, p = P[max(0, i - 1)], a = P[i], b = P[i + 1], c = P[min(P.length - 1, i + 2)]; return [0, 1, 2].map(j => .5 * (2 * a[j] + (b[j] - p[j]) * f + (2 * p[j] - 5 * a[j] + 4 * b[j] - c[j]) * f * f + (3 * a[j] - p[j] - 3 * b[j] + c[j]) * f * f * f)); };
    const L = []; for (let i = 0; i <= 44; i++) L.push(jiku(i / 44)); const hiza = (t, a) => 1 + .045 * sin(t * 23 + 2.2 * cos(a + .6)) * min(1, t * 5) + .03 * sin(t * 41 + 3 * sin(a * 2 + 1)) * min(1, t * 6) * (1 - t * .4), wa = (i, a, e = 0) => { const p = L[i], d = V.tani(V.hiku(L[min(44, i + 1)], L[max(0, i - 1)])), s = V.tani(V.gai(d, [0, 1, 0])), u = V.gai(s, d), t = i / 44, q = hiza(t, a), ry = (r0[0] + (r1[0] - r0[0]) * t ** .8 + e) * q, rz = (r0[1] + (r1[1] - r0[1]) * t ** .8 + e) * q; return V.tasu(p, V.tasu(V.bai(u, cos(a) * ry), V.bai(s, sin(a) * rz))); };
    const I = []; for (let i = 0; i <= 44; i++) { const l = []; for (let j = 0; j <= N; j++) { const a = j / N * 2 * PI, p = wa(i, a), A = V.hiku(wa(min(44, i + 1), a), wa(max(0, i - 1), a)), B = V.hiku(wa(i, a + .05), wa(i, a - .05)); l.push(k.ten(p, V.tani(V.gai(B, A)), null, kuro)); } I.push(l); }
    for (let i = 0; i < 44; i++) for (let j = 0; j < N; j++) { const a = I[i][j], b = I[i][j + 1], c = I[i + 1][j], d = I[i + 1][j + 1]; k.i.push(a, b, c, b, d, c); k.nm.push(a, b, c, b, d, c); }
    const kuchi = (i, e) => { const r = []; for (let j = 0; j <= N; j++) r.push(wa(i, j / N * 2 * PI, e)); return r; }, soto = kuchi(0, .02), uchi = kuchi(0, -.28), d0 = V.tani(V.hiku(L[0], L[1])), ma = soto.map(p => k.ten(p, d0, null, kuro)), mb = uchi.map(p => k.ten(p, d0, null, kuro)); for (let j = 0; j < N; j++) k.i.push(ma[j], mb[j], ma[j + 1], ma[j + 1], mb[j], mb[j + 1]);
    k.sen(soto, { k: 1, c: 0, w: 1.2, to: true }); if (kuro[0] > .9) k.sen(soto.map(p => V.hiku(p, V.bai(d0, .5))), { k: 1, c: 1, w: .55, to: true });
    // しわの白い線
    for (const [t, a, n, w] of o.shiwa || []) { const q = []; for (let i = 0; i <= 16; i++) { const f = i / 16, tt = t + (f - .5) * n * .2, aa = a + (f - .5) * n, x = max(0, min(43.99, tt * 44)), i0 = x | 0; q.push(V.maze(wa(i0, aa, .03), wa(i0 + 1, aa, .03), x - i0)); } k.sen(q, { k: 1, c: kuro[0] > .9 ? 1 : 0, w }); }
    // カフス
    const c = o.kafu ?? 1.5, dc = V.bai(d0, c); if (c > 0) { const f = t => { const r = []; for (let j = 0; j <= N; j++) { const p = wa(0, j / N * 2 * PI, -.42); r.push(V.tasu(p, V.bai(dc, t))); } return r; }, A = f(1), B = f(-.6), ki = L[0], n = (p, m) => V.tani(V.hiku(p, V.tasu(ki, V.bai(dc, m)))), x = A.map(p => k.ten(p, n(p, 1), null, [0, .3, 0, 0])), y = B.map(p => k.ten(p, n(p, -.6), null, [0, .3, 0, 0])); for (let j = 0; j < N; j++) { k.i.push(x[j], x[j + 1], y[j], x[j + 1], y[j + 1], y[j]); k.nm.push(x[j], x[j + 1], y[j], x[j + 1], y[j + 1], y[j]); } k.sen(A, { k: 1, w: 1, to: true }); const A2 = f(.97).map((p, j) => { const q = V.tasu(L[0], dc); return V.maze(p, q, .06); }), z = A.map(p => k.ten(p, d0, null, [0, .3, 0, 0])), zz = A2.map(p => k.ten(p, d0, null, [0, .3, 0, 0])); for (let j = 0; j < N; j++) k.i.push(z[j], zz[j], z[j + 1], z[j + 1], zz[j], zz[j + 1]); k.sen(A2, { k: 1, w: .5, to: true }); k.sen(f(.72), { k: 4, w: .34, to: true }); }
    for (const t of [0, .25, .5, .75]) k.sen(kuchi(t * 44 | 0, 0), { k: 3, w: .8, u: .6, to: true }); k.sen(L.filter((_, i) => i % 4 === 0), { k: 3, w: .8, u: .6 }); return k;
  };
  Object.assign(window.PEN, { te, teTasu, sodeTasu });
})();
/* 指先が、決めた高さの面にちょうど触れるように、付け根の角度を決める */
(() => {
  'use strict';
  const { V, M } = window.PEN, { sin, cos, PI } = Math, DO = PI / 180;
  const MCP = [[8.9, .3, -2.55], [9.35, .55, -.4], [8.8, .42, 1.62], [7.8, .05, 3.35]], NAGA = [[4.7, 2.75, 1.8], [5.25, 3.2, 1.9], [4.85, 3, 1.9], [3.75, 2.15, 1.6]], SAKI = [.56, .57, .54, .46];
  window.PEN.fureru = (po, m, y, yubi = [0, 1, 2, 3]) => { for (const i of yubi) { const a = po.yubi[i], saki = k => { const h = a[1] * DO, d = [cos(h), 0, sin(h)]; let p = MCP[i], t = 0; [k, a[2], a[3]].forEach((q, j) => { t += q * DO; p = V.tasu(p, V.bai([d[0] * cos(t), -sin(t), d[2] * cos(t)], NAGA[i][j])); }); return M.p(m, p)[1] - SAKI[i] * .96; }; let lo = -25, hi = 85; for (let k = 0; k < 24; k++) { const c = (lo + hi) / 2; if (saki(c) > y) lo = c; else hi = c; } a[0] = (lo + hi) / 2; } return po; };
})();
