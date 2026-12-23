// 自分の矢印の絵（黒・白い縁1px、1倍と2倍）と css/ya.css を、katachi.mjs の形から作り直す。
//   node kata/yajirushi.mjs | python3 kata/yajirushi.py
import { KATACHI, PAGE } from './katachi.mjs';
const en = (cx, cy, r, a = 0, b = 360) => Array.from({ length: 73 }, (_, i) => { const t = (a + (b - a) * i / 72) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const o = {}; for (const [n, q] of Object.entries(KATACHI)) o[n] = q.flatMap(s => s.p ? [{ p: s.p, ana: s.ana }] : s.a === undefined ? [{ p: en(...s.c, s.R) }, ...(s.r ? [{ p: en(...s.c, s.r), ana: 1 }] : [])] : [{ p: [...en(...s.c, s.R, s.a, s.b), ...en(...s.c, s.r, s.a, s.b).reverse()] }]);
process.stdout.write(JSON.stringify({ k: o, p: Object.fromEntries(Object.entries(PAGE).map(([k, v]) => [k, v[0]])) }));
