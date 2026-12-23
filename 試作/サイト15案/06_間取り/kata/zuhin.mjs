// 図を「図面」で描く道具。書き出しのときに SVG の文字列を返すので、JavaScript なしでも出る。使い方の例は kata/kimari.md
//   zumen({ heya, to, mado, ana, sunpou, sen })   平面図。部屋を座標で置くと、壁・影・窓・扉・弧・部屋の名を、いつもの描き方で描く
//   zuPcSp(PC の図, スマホの図)                     2枚を、画面の幅で出し分ける（.z-pc／.z-sp）
//   kara({ … })                                  何もない部屋。窓から入る光の形は、3月31日10時の京都の太陽で計算する
// 単位は「間」（1間＝96px＝本文6字）。本文の幅は PC 7間、スマホ 3.5間。寸法は 0.25 の倍数。北が上
import { KAGE } from './madori.mjs';
const MUKI = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }, F = n => String(Math.round(n * 10) / 10), esc = s => String(s).replace(/&(?![a-z#])/g, '&amp;').replace(/</g, '&lt;'), L = x => x === undefined || x === null ? [] : Array.isArray(x) ? x : [x];
const SOTO = 8 / 96, NAKA = 4 / 96, TAKASA = .2;   // 壁の厚み（外 8px・中 4px）と、影を落とす高さ

/** 平面図
 *  heya:   [{ x, y, w, d, na:'承認する人'|['会計処理を','決める'], soe:'…'|[…], akari:1（明るい部屋）, kasane:'名'（同じ名どうしは、あいだに壁を立てない） }]
 *  to:     [{ x, y, e:'E', o:'S', w:.5, aku:1 }]   蝶番が (x,y)。閉じると e の向きにのび、o の向きへ90度ひらく（aku:0 で閉じたまま）。渡す・進むの向きは、これで示す（矢印は使わない）
 *  mado:   [{ x, y, e:'E', w:1 }]   窓　／　ana: [{ x, y, e, w }]   扉の無い、あいた所
 *  sunpou: [{ x, y, e:'E', w:3, na:'12日' }]   寸法線。長さが本当の量を表すときだけ使う
 *  sen:    [[[x,y],[x,y],…]]   人や書類が通る道（墨の細い破線） */
export function zumen({ heya = [], to = [], mado = [], ana = [], sunpou = [], sen = [], W, D, yohaku = [.25, .25, .25, .25] }, { U = 96, cls = '', kage = true } = {}) {
  W ??= Math.max(0, ...heya.map(h => h.x + h.w)); D ??= Math.max(0, ...heya.map(h => h.y + h.d));
  const K = 4, nx = Math.round(W * K), ny = Math.round(D * K), na = new Map(), own = new Int16Array(nx * ny).fill(-1), at = (i, j) => i < 0 || j < 0 || i >= nx || j >= ny ? -1 : own[j * nx + i];
  heya.forEach((h, n) => { const k = h.kasane ? 'k' + h.kasane : n; if (!na.has(k)) na.set(k, na.size); for (let j = Math.round(h.y * K); j < Math.round((h.y + h.d) * K); j++) for (let i = Math.round(h.x * K); i < Math.round((h.x + h.w) * K); i++) own[j * nx + i] = na.get(k); });
  const S = [], hiroi = (tate, n, m) => { for (let c = 0; c <= n; c++) for (let j = 0, s = null; j <= m; j++) { const a = tate ? at(c - 1, j) : at(j, c - 1), b = tate ? at(c, j) : at(j, c), k = j < m && a !== b ? (a < 0 || b < 0 ? SOTO : NAKA) : 0; if (s && s.k !== k) { s.t = j / K; S.push(s); s = null; } if (k && !s) s = { tate, c: c / K, f: j / K, k }; } }; hiroi(1, nx, ny); hiroi(0, ny, nx);
  const kuchi = [...to, ...mado, ...ana].map(o => { const [ex, ey] = MUKI[o.e || 'E'], w = o.w ?? .5, tate = ey ? 1 : 0, p = tate ? o.y : o.x, q = p + (ex + ey) * w; return { tate, c: tate ? o.x : o.y, f: Math.min(p, q), t: Math.max(p, q) }; });
  const box = []; for (const s of S) { let f = s.f; const oku = (a, b, x, y) => { a -= x ? SOTO / 2 : 0; b += y ? SOTO / 2 : 0; if (b - a > .01) box.push(s.tate ? [s.c - s.k / 2, a, s.k, b - a] : [a, s.c - s.k / 2, b - a, s.k]); }; let h = s.k === SOTO; for (const a of kuchi.filter(a => a.tate === s.tate && Math.abs(a.c - s.c) < .01 && a.t > s.f + .001 && a.f < s.t - .001).sort((a, b) => a.f - b.f)) { oku(f, Math.max(f, a.f), h, 0); f = Math.min(s.t, a.t); h = 0; } oku(f, s.t, h, s.k === SOTO); }
  const P = (x, y) => `${F(x * U)} ${F(y * U)}`, [kx, ky] = [KAGE[0] * TAKASA, KAGE[1] * TAKASA];
  const ka = ([x, y, w, d]) => `M${P(x, y + d)}L${P(x + w, y + d)}L${P(x + w, y)}L${P(x + w + kx, y + ky)}L${P(x + kx, y + ky)}L${P(x + kx, y + d + ky)}z`;
  const fude = heya.map(h => { const N = L(h.na), T = L(h.soe), s = h.ookisa || 16, t = 14, taka = N.length * s * 1.5 + T.length * t * 1.6 + (N.length && T.length ? 4 : 0), x = F((h.x + h.w / 2) * U); let y = (h.y + h.d / 2) * U - taka / 2;
    return `<g class="zh"><rect class="${h.akari ? 'za' : 'zy'}" x="${F(h.x * U)}" y="${F(h.y * U)}" width="${F(h.w * U)}" height="${F(h.d * U)}"/>${N.map(l => { y += s * 1.5; return `<text class="zn" x="${x}" y="${F(y - s * .42)}" font-size="${s}">${esc(l)}</text>`; }).join('')}${T.map((l, i) => { y += t * 1.6 + (i ? 0 : 4); return `<text class="zs" x="${x}" y="${F(y - t * .5)}" font-size="${t}">${esc(l)}</text>`; }).join('')}</g>`; }).join('');
  const hira = to.map(o => { const e = MUKI[o.e || 'E'], q = MUKI[o.o || 'S'], w = o.w ?? .5, aku = o.aku ?? 1, u = aku ? q : e; return `<g class="z-tobira"${aku ? ` data-tobira style="--m:${e[0] * q[1] - e[1] * q[0] > 0 ? -90 : 90}deg;--c:${F(o.x * U)}px ${F(o.y * U)}px"` : ''}>${aku ? `<path class="zo" d="M${P(o.x + e[0] * w, o.y + e[1] * w)}A${F(w * U)} ${F(w * U)} 0 0 ${e[0] * q[1] - e[1] * q[0] > 0 ? 1 : 0} ${P(o.x + q[0] * w, o.y + q[1] * w)}"/>` : ''}<path class="zt" d="M${P(o.x, o.y)}L${P(o.x + u[0] * w, o.y + u[1] * w)}"/></g>`; }).join('');
  const mad = mado.map(o => { const [ex, ey] = MUKI[o.e || 'E'], w = o.w ?? 1; return [-1, 0, 1].map(k => `M${P(o.x + (ey ? k * SOTO / 2 : 0), o.y + (ex ? k * SOTO / 2 : 0))}L${P(o.x + ex * w + (ey ? k * SOTO / 2 : 0), o.y + ey * w + (ex ? k * SOTO / 2 : 0))}`).join(''); }).join('');
  const sun = sunpou.map(o => { const [ex, ey] = MUKI[o.e || 'E'], w = o.w, x = o.x + ex * w / 2, y = o.y + ey * w / 2, n = esc(o.na || ''), b = [...String(o.na || '')].reduce((s, c) => s + (/[\x20-\x7e]/.test(c) ? .62 : 1), 0) * 14 + 12, ki = (a, c) => `M${F(a * U - 5)} ${F(c * U + 5)}L${F(a * U + 5)} ${F(c * U - 5)}`; const len = w * U, mi = (len - b) / 2; return `<g class="zd"><path d="${ex ? `M${P(o.x, o.y)}h${F(ex * mi)}m${F(ex * b)} 0h${F(ex * mi)}` : `M${P(o.x, o.y)}v${F(ey * mi)}m0 ${F(ey * b)}v${F(ey * mi)}`}"/><path class="zc" d="${ki(o.x, o.y)}${ki(o.x + ex * w, o.y + ey * w)}"/>${n ? `<text class="zs" font-size="14" x="${F(x * U)}" y="${F(y * U + 5)}"${ey ? ` transform="rotate(-90 ${F(x * U)} ${F(y * U)})"` : ''}>${n}</text>` : ''}</g>`; }).join('');
  const [a, b, c, d] = yohaku;
  return `<svg class="mz zumen${cls ? ' ' + cls : ''}" viewBox="${F(-d * U)} ${F(-a * U)} ${F((W + b + d) * U)} ${F((D + a + c) * U)}" aria-hidden="true" focusable="false">${fude}${kage ? `<path class="zg" d="${box.map(ka).join('')}"/>` : ''}<path class="z-mado" d="${mad}"/><path class="zk" d="${box.map(([x, y, w, h]) => `M${P(x, y)}h${F(w * U)}v${F(h * U)}h${F(-w * U)}z`).join('')}"/>${sen.map(p => `<path class="ze" d="M${p.map(q => P(...q)).join('L')}"/>`).join('')}${hira}${sun}</svg>`;
}
export const zuPcSp = (pc, sp) => `<div class="z-pc">${pc}</div><div class="z-sp">${sp}</div>`;

/** 何もない部屋。真正面（北）を向いた一点透視。w,d,h＝部屋の幅・奥行き・天井の高さ（間）、mado＝右（東）の壁の窓 { y0 手前から, w 幅, z0, z1, san 桟の数 }
 *  me＝目の位置 { x, z, d 手前の壁からの離れ }。B,T＝絵の幅と高さ（画素）。光は、窓の形を 10時の太陽の向き（左へ .680・奥へ .591）で、床と奥の壁へ落とす */
export function kara({ w = 3.4, d = 3.1, h = 1.5, mado = { y0: .15, w: 2.1, z0: 0, z1: 1.34, san: 1 }, me = { x: 1.25, z: .62, d: 1.55 }, B = 1440, T = 900, id = 'kara', cls = '' } = {}) {
  const k = Math.max(B / w, T / h) * me.d / me.d, P = ([x, y, z]) => { const s = k * me.d / (me.d + y); return [B * (me.x / w) + (x - me.x) * s, T * (1 - me.z / h) - (z - me.z) * s]; }, G = q => 'M' + q.map(p => P(p).map(F).join(' ')).join('L') + 'z', R = (a, b, c, e) => G([a, b, c, e]);
  const men = (z, y) => ({ yuka: [w + KAGE[0] * z, y - KAGE[1] * z, 0] });                      // 窓の1点を通った光が、床に届く所
  const hako = [];                                                                               // 窓を桟で割った、1枚ずつの光
  const n = (mado.san ?? 1) + 1, b = (mado.w - (n - 1) * .035) / n; for (let i = 0; i < n; i++) { const y0 = mado.y0 + i * (b + .035); hako.push([y0, y0 + b]); }
  const yuka = hako.map(([a, c]) => { const q = [[a, mado.z0], [c, mado.z0], [c, mado.z1], [a, mado.z1]].map(([y, z]) => men(z, y).yuka); return q; });
  // 奥の壁をこえた分は、壁へ立ち上がる。床の y が d をこえるところで折る
  const kiru = q => { const o = []; q.forEach((p, i) => { const r = q[(i + 1) % 4]; if (p[1] <= d) o.push(p); if ((p[1] <= d) !== (r[1] <= d)) { const t = (d - p[1]) / (r[1] - p[1]); o.push([p[0] + (r[0] - p[0]) * t, d, 0]); } }); return o; };
  const oku = (a, c) => { const q = [[a, mado.z0], [c, mado.z0], [c, mado.z1], [a, mado.z1]].map(([y, z]) => { const u = (d - y) / -KAGE[1]; return [w + KAGE[0] * u, d, z - u]; }); return q; };
  const kabe = hako.map(([a, c]) => { const q = oku(a, c), o = []; q.forEach((p, i) => { const r = q[(i + 1) % 4]; if (p[2] >= 0) o.push(p); if ((p[2] >= 0) !== (r[2] >= 0)) { const t = (0 - p[2]) / (r[2] - p[2]); o.push([p[0] + (r[0] - p[0]) * t, d, 0]); } }); return o; }).filter(q => q.length > 2);
  const f = -me.d * .6, c = q => P(q).map(F).join(' '), sen = `M${c([0, f, 0])}L${c([0, d, 0])}L${c([w, d, 0])}L${c([w, f, 0])}M${c([0, f, h])}L${c([0, d, h])}L${c([w, d, h])}L${c([w, f, h])}M${c([0, d, 0])}L${c([0, d, h])}M${c([w, d, 0])}L${c([w, d, h])}`;
  const g = (na, a, b, y) => `<linearGradient id="${id}-${na}" ${y ? 'x1="0" x2="0" y1="0" y2="1"' : 'x1="0" x2="1"'}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, bl = (na, v) => `<filter id="${id}-${na}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${F(v)}"/></filter>`;
  const hi = yuka.map(q => G(kiru(q))).join(''), kb = kabe.map(G).join(''), md = hako.map(([a, e]) => R([w, a, mado.z0], [w, e, mado.z0], [w, e, mado.z1], [w, a, mado.z1])).join('');
  return `<svg class="kara${cls ? ' ' + cls : ''}" viewBox="0 0 ${B} ${T}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>${g('y', '#d3cfc4', '#dedacf')}${g('h', '#f3f0e7', '#e3dfd5')}${g('m', '#c9c5ba', '#c2beb3')}${g('o', '#ebe8de', '#d6d2c8')}${g('t', '#dcd8ce', '#e6e2d9', 1)}${bl('b', B / 1100)}${bl('n', B / 22)}${bl('k', B / 60)}</defs>
<path fill="url(#${id}-t)" d="${R([0, f, h], [w, f, h], [w, d, h], [0, d, h])}"/><path fill="url(#${id}-y)" d="${R([0, f, 0], [w, f, 0], [w, d, 0], [0, d, 0])}"/><path fill="url(#${id}-h)" d="${R([0, f, 0], [0, d, 0], [0, d, h], [0, f, h])}"/><path fill="url(#${id}-m)" d="${R([w, f, 0], [w, d, 0], [w, d, h], [w, f, h])}"/><path fill="url(#${id}-o)" d="${R([0, d, 0], [w, d, 0], [w, d, h], [0, d, h])}"/>
<path fill="none" stroke="#17181b" stroke-opacity=".13" stroke-width="${F(B / 48)}" filter="url(#${id}-k)" d="${sen}"/>
<g filter="url(#${id}-n)" fill="#fffdf4"><path opacity=".7" d="${hi}"/><path opacity=".5" d="${md}"/></g><g class="kara-hikari" filter="url(#${id}-b)" fill="#fffdf4"><path d="${hi}"/>${kb ? `<path d="${kb}"/>` : ''}</g>
<path class="kara-mado" fill="#fffef9" d="${md}"/></svg>`;
}
