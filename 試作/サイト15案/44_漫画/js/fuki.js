/* 吹き出しの形。1本の道を作り、外と内へずらして、太さの変わる線にする */
(() => {
  'use strict';
  const { cos, sin, PI, abs, sign, round, max, min, hypot, atan2 } = Math, f = n => (round(n * 10) / 10).toString();
  const tane = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mi = o => o.kaku || 2.6;
  // o {kaku 角ばり, sen 線の太さ, sd, shippo:[x,y] 中心からの先, haba しっぽの幅, denwa とがった声, toge, ma, magari}
  const michi = (w, h, o) => {
    const a = w / 2, b = h / 2, n = mi(o), r = tane(o.sd || 7), ten = (t, d = 0) => { const c = cos(t), s = sin(t), x = a * sign(c) * abs(c) ** (2 / n), y = b * sign(s) * abs(s) ** (2 / n), l = hypot(c / a, s / b) || 1; return [x + c / a / l * d, y + s / b / l * d]; };
    const S = o.shippo, haba = o.haba || 16; let th = 0, hw = 0;
    // しっぽの付け根。先の方を向いた所を、道のりで開ける
    if (S) { let best = 1e9; for (let i = 0; i < 360; i++) { const p = ten(i * PI / 180), d = hypot(S[0] - p[0], S[1] - p[1]) + .35 * hypot(...p); if (d < best) { best = d; th = i * PI / 180; } } const c = ten(th); hw = .01; while (hw < .9 && hypot(ten(th + hw)[0] - ten(th - hw)[0], ten(th + hw)[1] - ten(th - hw)[1]) < haba) hw += .01; }
    let len = 0, q = ten(0); for (let i = 1; i <= 120; i++) { const p = ten(i / 120 * 2 * PI); len += hypot(p[0] - q[0], p[1] - q[1]); q = p; }
    const t0 = th + hw, zen = 2 * PI - 2 * hw, P = [];
    // 道のりで割って、角ばった所でも間をそろえる
    const M = [[0, t0]]; { let l = 0, q = ten(t0); for (let i = 1; i <= 400; i++) { const t = t0 + zen * i / 400, p = ten(t); l += hypot(p[0] - q[0], p[1] - q[1]); q = p; M.push([l, t]); } } const zl = M[400][0], at = u => { const l = u * zl; let i = 0, j = 400; while (j - i > 1) { const m = i + j >> 1; if (M[m][0] < l) i = m; else j = m; } return M[i][1] + (M[j][1] - M[i][1]) * (l - M[i][0]) / (M[j][0] - M[i][0] || 1); };
    if (o.denwa) { const N = max(9, round(zl / (o.ma || 30))); for (let i = 0; i < N; i++) { const hh = (o.toge || 7) * (.6 + r() * .8), g = .5 + (r() - .5) * .24; for (const s of [0, .16, .3, .4, .46, .5, .54, .6, .7, .84]) { const k = max(0, 1 - abs(s - .5) / .34); P.push(ten(at(min(1, (i + s + g - .5) / N)), hh * k ** 1.9 - .8 * sin(s * PI))); } } P.push(ten(at(1))); }
    else { const N = max(48, round(zl / 6)); for (let i = 0; i <= N; i++) P.push(ten(at(i / N), sin(i / N * 2 * PI + (o.sd || 7)) * min(w, h) * .005)); }
    if (S) { const e = P[P.length - 1], s = P[0], m = [(e[0] + s[0]) / 2, (e[1] + s[1]) / 2], L = hypot(S[0] - m[0], S[1] - m[1]) || 1, u = [(S[0] - m[0]) / L, (S[1] - m[1]) / L], v = [-u[1], u[0]], k = (v[0] * (s[0] - e[0]) + v[1] * (s[1] - e[1])) > 0 ? 1 : -1, z = (a, y) => [m[0] + u[0] * L * a + v[0] * y * k, m[1] + u[1] * L * a + v[1] * y * k];
      const saki = [...S, u[0], u[1]]; if (o.denwa) P.push(z(.52, haba * .2), z(.43, -haba * .55), saki, z(.55, -haba * .12), z(.64, haba * .74));
      else { const mg = (o.magari ?? .16) * L * k; for (const [p, q, ue] of [[e, S, -1], [S, s, 1]]) for (let i = ue < 0 ? 1 : 0; i < 10; i++) { const t = i / 10, c = z(.5, mg * k + ue * haba * .2); P.push([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * c[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * c[1] + t * t * q[1]]); if (ue > 0) P[P.length - 10] = saki; } } }
    else P.pop();
    return P;
  };
  const zurasu = (P, o, s) => { const n = P.length, g = o.sen || 2.4, Q = []; for (let i = 0; i < n; i++) { const p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], l = hypot(...u) || 1, m = hypot(...v) || 1, N = [u[1] / l + v[1] / m, -u[0] / l - v[0] / m], k = hypot(...N) || 1, c = max(.42, (N[0] * u[1] / l - N[1] * u[0] / l) / k), t = atan2(N[1], N[0]), d = s * g * .5 * (1 + .42 * cos(t - .9)) / c; if (p.length > 2) { const e = s > 0 ? g * .9 : -g * 3.4; Q.push([p[0] + p[2] * e, p[1] + p[3] * e]); } else Q.push([p[0] + N[0] / k * d, p[1] + N[1] / k * d]); } return 'M' + Q.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z'; };
  const FUKI = (w, h, o = {}) => { const P = michi(w, h, o); return { soto: zurasu(P, o, 1), naka: zurasu(P, o, -1), ten: P }; };
  // そのまま置ける絵にする
  FUKI.e = (w, h, o = {}) => { const k = FUKI(w, h, o), g = (o.sen || 2.4) * 2 + 2, X = k.ten.map(p => p[0]), Y = k.ten.map(p => p[1]), x0 = min(...X) - g, x1 = max(...X) + g, y0 = min(...Y) - g, y1 = max(...Y) + g; return { ...k, x0, y0, x1, y1, vb: [x0, y0, x1 - x0, y1 - y0].map(f).join(' ') }; };
  (typeof window === 'undefined' ? globalThis : window).FUKI = FUKI;
})();
