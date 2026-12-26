// 数字の輪郭から、面取り付きの立体・穴のあいた壁・穴の内壁を組み立てる
import * as THREE from './three.module.min.js';
import { GLYPHS } from './glyphs.js';

export const UNIT = 10 / 1500;          // 数字の高さを 10 とする
export const DEPTH = 1.9, BEVEL = .23;  // 壁からの出っ張りと、稜線の幅（細い線の所は自動で狭くなる）

// 曲線を折れ線にする。step は1区間で曲がってよい角度（度）
function polyline(cmd, step) {
  const out = []; let p = [0, 0];
  const turn = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
    return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180 / Math.PI; };
  for (const m of cmd.matchAll(/([MLQC])([^MLQC]+)/g)) {
    const v = m[2].trim().split(/\s+/).map(n => n * UNIT);
    if (m[1] === 'Q') {
      const a = p, b = [v[0], v[1]], c = [v[2], v[3]], n = Math.max(1, Math.ceil(turn(a, b, c) / step));
      for (let i = 1; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]); }
      p = c;
    } else { p = [v[0], v[1]]; out.push(p); }
  }
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), P = out.filter((q, i) => gap(q, out[(i + 1) % out.length]) > 1e-4);
  return P.flatMap((a, i) => { // 長い直線は刻んでおく（稜線の幅を途中で変えられるように）
    const b = P[(i + 1) % P.length], n = Math.ceil(gap(a, b) / .8);
    return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  });
}
const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

const cache = {};
export function outline(ch, step = 3) { // [外側（左回り）, 穴（右回り）…]
  return cache[ch + step] ||= GLYPHS[ch].c.map(c => polyline(c, step))
    .sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))
    .map((P, i) => (area(P) > 0) === (i === 0) ? P : P.reverse());
}
export const bounds = P => P.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);

// 頂点ごとの外向きの法線。角ばった所は辺ごとに分ける
function edges(P) {
  const n = P.length, E = P.map((a, i) => { const b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; });
  return P.map((_, i) => {
    const p = E[(i - 1 + n) % n], q = E[i], d = p[0] * q[0] + p[1] * q[1], k = 1 / Math.max(.35, 1 + d);
    const m = [(p[0] + q[0]) * k, (p[1] + q[1]) * k], l = Math.hypot(m[0], m[1]) || 1, s = [m[0] / l, m[1] / l], sharp = d < .92;
    return { m, sharp, a: sharp ? p : s, b: sharp ? q : s };
  });
}

// 頂点ごとの稜線の幅。向かい側までの距離をはかり、細い線とその付け根では狭くする
function bevels(contours, normals, most) {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), segs = contours.flatMap(P => P.map((a, i) => [a, P[(i + 1) % P.length]]));
  const inner = contours.map((P, c) => P.map((p, i) => { // へこんだ角（線が太い部分にぶつかる付け根）
    const n = P.length, a = P[(i - 1 + n) % n], b = P[(i + 1) % n]; return normals[c][i].sharp && (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) < 0;
  })), roots = contours.flatMap((P, c) => P.filter((_, i) => inner[c][i]));
  return contours.map((P, c) => {
    const n = P.length, w = P.map((p, i) => {
      const [mx, my] = normals[c][i].m, l = Math.hypot(mx, my) || 1, dx = -mx / l, dy = -my / l; let near = 1e9;
      for (const [a, b] of segs) {
        if (a === p || b === p) continue;
        const ex = b[0] - a[0], ey = b[1] - a[1], det = dx * ey - dy * ex; if (Math.abs(det) < 1e-9) continue;
        const ax = a[0] - p[0], ay = a[1] - p[1], t = (ax * ey - ay * ex) / det, u = (ax * dy - ay * dx) / det;
        if (t > 1e-3 && u >= 0 && u <= 1) near = Math.min(near, t);
      }
      if (inner[c][i]) for (const q of roots) if (q !== p) near = Math.min(near, dist(p, q) * l);
      return Math.min(most, near * .4 / l);
    });
    for (let k = 0; k < 2 * n; k++) { const i = k % n, j = (i + 1) % n; w[j] = Math.min(w[j], w[i] + dist(P[i], P[j]) * .13); }        // 幅は急に変えない
    for (let k = 2 * n; k > 0; k--) { const i = k % n, j = (i - 1 + n) % n; w[j] = Math.min(w[j], w[i] + dist(P[i], P[j]) * .13); }
    return w;
  });
}

// 輪郭 → 面取り付きの立体。kind: 0=正面 1=側面と稜線 2=通り抜ける穴の内側
export function solid(contours, { depth = DEPTH, bevel = BEVEL, base = -.6, seg = 6, open = -1 } = {}) {
  const pos = [], nor = [], kind = [], idx = [], N0 = contours.map(edges), W = bevels(contours, N0, bevel);
  const rings = [[0, -1, 1, 0]]; // [内へ寄せる割合, 高さの割合, 法線の横, 法線の前]
  for (let j = 0; j <= seg; j++) { const f = j / seg * Math.PI / 2; rings.push([1 - Math.cos(f), Math.sin(f), Math.cos(f), Math.sin(f)]); }
  contours.forEach((P, ci) => {
    const V = N0[ci], w = W[ci], n = P.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, s = pos.length / 3;
      for (const [o, h, c, u] of rings) for (const [k, N] of [[i, V[i].b], [j, V[j].a]]) {
        pos.push(P[k][0] - V[k].m[0] * o * w[k], P[k][1] - V[k].m[1] * o * w[k], h < 0 ? base : depth - w[k] + w[k] * h); nor.push(N[0] * c, N[1] * c, u); kind.push(ci === open ? 2 : 1);
      }
      for (let r = 0; r < rings.length - 1; r++) { const a = s + r * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    }
  });
  const s = pos.length / 3, top = contours.map((P, c) => P.map((p, i) => new THREE.Vector2(p[0] - N0[c][i].m[0] * W[c][i], p[1] - N0[c][i].m[1] * W[c][i])));
  for (const p of top.flat()) { pos.push(p.x, p.y, depth); nor.push(0, 0, 1); kind.push(0); }
  for (const f of THREE.ShapeUtils.triangulateShape(top[0], top.slice(1))) idx.push(...f.map(i => i + s));
  return pack(pos, nor, kind, idx);
}

// 壁は大きな三角形1枚（継ぎ目が出ない）。穴の所だけ型抜きして奥を見せる
export const wall = (size = 420) => pack([-3 * size, -size, 0, 3 * size, -size, 0, 0, 3 * size, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, 0], [0, 1, 2]);
export function plug(hole) { // 型抜きの形。穴の縁よりわずかに広く抜き、縁に壁の色の点線が出ないようにする（はみ出した分は数字の足元に隠れる）
  const V = edges(hole), H = hole.map((p, i) => new THREE.Vector2(p[0] - V[i].m[0] * .03, p[1] - V[i].m[1] * .03)).reverse();
  return pack(H.flatMap(p => [p.x, p.y, 0]), H.flatMap(() => [0, 0, 1]), H.map(() => 0), THREE.ShapeUtils.triangulateShape(H, []).flat());
}

// 穴の内壁（壁の厚み）
export function tunnel(hole, len) {
  const V = edges(hole), n = hole.length, pos = [], nor = [], kind = [], idx = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, s = pos.length / 3;
    for (const z of [-len, .02]) for (const [k, N] of [[i, V[i].b], [j, V[j].a]]) { pos.push(hole[k][0] - N[0] * .012, hole[k][1] - N[1] * .012, z); nor.push(N[0], N[1], 0); kind.push(2); }
    idx.push(s, s + 1, s + 3, s, s + 3, s + 2);
  }
  return pack(pos, nor, kind, idx);
}

function pack(pos, nor, kind, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
  g.setIndex(idx);
  return g;
}

// 数字の並び。字間を詰めて置き、各字の位置と全体の幅を返す
const KERN = { '1,': -1.15, ',2': -1.5 };
export function setNumber(text, x = 0, y = 0, scale = 1) {
  const items = []; let cx = 0;
  [...text].forEach((ch, i) => {
    if (i) cx += (KERN[text[i - 1] + ch] ?? -.42);
    const b = bounds(outline(ch)[0]); if (!i) cx = -b[0];
    items.push({ ch, x: x + cx * scale, y, scale }); cx += GLYPHS[ch].w * UNIT;
    if (i === text.length - 1) cx += b[2] - GLYPHS[ch].w * UNIT;
  });
  return { text, items, x, y, scale, w: cx * scale, h: 10 * scale };
}
