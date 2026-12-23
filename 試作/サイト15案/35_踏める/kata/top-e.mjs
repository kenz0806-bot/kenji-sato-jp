// トップの場面の、止まった絵。1m＝k px の真上からの図。寸法は全部メートル
import { M, ehtml } from './michi.mjs';
const { ue, yumi, kyori } = M;
const men = (w, h, k) => { const o = []; for (let x = 0; x < w / k + 4; x += 4) o.push({ k: 's', p: [[x, -1], [x, h / k + 1]], w: 1.2 / k, c: 'koi' }); return o; };   // 舗装の継ぎ目
const sen = (p, w, f) => [{ k: 's', p, w, c: 'michi2' }, ...[0, 1].map(i => { const H = M.haba(p, w), n = p.length; return { k: 's', p: i ? H.slice(n).reverse() : H.slice(0, n), w: f || .16 }; })];

// 場面2：真上から見た、止まった車と、寝た字。車の先から白い線まで 2.25m あまっている
const sora = (w, h, k, cx, y0) => {
  const me = ue(w, h, { x0: -cx / k, x1: (w - cx) / k, y0: -y0 / k }), X = -.371, H = [];
  for (let y = Math.ceil(-y0 / k / 4) * 4; y < (h - y0) / k; y += 4) H.push({ k: 's', p: [[-cx / k, y], [(w - cx) / k, y]], w: 1.2 / k, c: 'koi' });
  H.push({ k: 'm', p: [[X - 1.98, -99], [X - 1.98, 99], [X + 1.98, 99], [X + 1.98, -99]], c: 'michi2' }); for (const s of [-1, 1]) H.push({ k: 's', p: [[X + s * 2.05, -99], [X + s * 2.05, 99]], w: .15 });
  H.push({ k: 'j', t: '踏める。', x: X - 1.85, y: .42, w: 3.7, tate: 6 }, { k: 's', p: [[X - 1.98, .15], [X + 1.98, .15]], w: .3 });
  for (const x of [-.62, .62]) H.push({ k: 'f', p: [[X + x, -99], [X + x, -6.4]], c: 'sakura', w: 2.4 });
  H.push({ k: 'k', x: X, y: -2.25, r: 0, c: 1 }); return { me, hyou: H };
};
// 場面3：周回路。速さも順番もちがう4台が、同じ所を通る
const kessan = (w, h, k, o) => {
  const me = ue(w, h, { x0: 0, x1: w / k, y0: 0 }), W = w / k, Y = o.y, R = o.r, x0 = o.x, L = o.l;
  const p = [...yumi(x0 + L, Y, R, -90, 90, 40), ...yumi(x0, Y, R, 90, 270, 40), [x0 + L, Y - R]], mawari = [...p, ...p.slice(1, 60)];
  const H = [...men(w, h, k), ...sen(p, 5.4, .2)];
  for (const s of [-.62, .62]) H.push({ k: 'f', p: M.haba(p, Math.abs(s) * 2).slice(s < 0 ? 0 : p.length, s < 0 ? p.length : undefined), c: 'sakura', w: 2.2 });
  const z = M.nagasa(p), oku = (m, v, c) => { const a = M.soko(mawari, M.nagasa(mawari) - m), r = kyori(v); return { k: 'h', p: M.owari(mawari, M.nagasa(mawari) - m - r, M.nagasa(mawari) - m), nokori: r, v, w: 1.75, saki: 0, c, _: a }; };
  o.kuruma.forEach(([i, v, c]) => H.push(oku(z * i, v, c))); return { me, hyou: H };
};
// 場面5：合流の前の車線。区間ごとに帯が長くなり、N-1期の終わりで、本線の車と同じ長さになる
const ipo = (w, h, k, o) => {
  const me = ue(w, h, { x0: 0, x1: w / k, y0: 0 }), W = w / k, y1 = o.y1, y2 = o.y2, ki = W * o.owari / 4, H = [...men(w, h, k)], v = [12, 22, 40, 40];
  H.push(...sen([[-2, y1], [W + 2, y1]], 4.4, .2)); const p = [[-2, y2], [ki * 3, y2], ...yumi(0, 0, 1, 0, 0, 1).slice(0, 0)]; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push([ki * 3 + (W + 2 - ki * 3) * t, y2 + (y1 - 4.4 - y2) * (t * t * (3 - 2 * t))]); }
  H.push(...sen(p, 4.4, .2));
  for (let i = 1; i < 4; i++) H.push({ k: 's', p: [[ki * i, y2 - 2.2], [ki * i, y2 + 2.2]], w: .34 });
  for (let i = 0; i < 3; i++) { const e = ki * (i + 1) - .5, r = kyori(v[i]); H.push({ k: 'h', p: [[e - r - 6, y2], [e, y2]], nokori: r, w: 1.75, saki: 0, c: 1 }); H.push({ k: 't', t: ['N-3期', 'N-2期', 'N-1期'][i], x: ki * i + .9, y: y2 - 2.2, dy: o.ji + 10, s: o.ji, b: 700 }); }
  H.push({ k: 't', t: 'N期', x: ki * 3 + .9, y: y2 - 2.2, dy: o.ji + 10, s: o.ji, b: 700 });
  for (let i = 0; i < o.hon; i++) { const e = o.h0 + i * o.hk, r = kyori(40); H.push({ k: 'h', p: [[e - r - 6, y1], [e, y1]], nokori: r, w: 1.75, saki: 0, c: 0 }); } return { me, hyou: H };
};
// 社外監査役：コースの外に立つ塔から、全体を見る。だれも乗らない
import { tou, unten } from './michi.mjs';
export const E = {
  yoin: () => ehtml(unten({ m: 16.56, sen: [], bon: false }), { ugokanai: true, id: 'yoin' }),
  sora: () => ehtml({ nagame: 'sora', m: 16.56, pc: sora(1440, 860, 27, 1010, 330), sp: sora(390, 560, 18, 262, 210) }, { ugokanai: true, class: 'e-sora', id: 'e-sora' }),
  kessan: () => ehtml({ nagame: 'kessan', m: 20, pc: kessan(1440, 620, 17, { x: 24, y: 18.2, r: 13, l: 40, kuruma: [[.06, 24, 0], [.31, 52, 1], [.58, 34, 0], [.83, 44, 0]] }), sp: kessan(390, 420, 11, { x: 12, y: 19, r: 9.4, l: 12, kuruma: [[.04, 20, 0], [.3, 40, 1], [.62, 28, 0]] }) }, { ugokanai: true, class: 'e-kessan', id: 'e-kessan' }),
  ipo: () => ehtml({ nagame: 'ipo', m: 20, pc: ipo(1440, 480, 16.4, { y1: 21.5, y2: 9.5, owari: .92, ji: 20, hon: 3, h0: 21, hk: 31 }), sp: ipo(390, 420, 6.6, { y1: 42, y2: 22, owari: .96, ji: 14, hon: 2, h0: 22, hk: 30 }) }, { ugokanai: true, class: 'e-ipo', id: 'e-ipo' }),
  tou: () => ehtml(tou({ m: 16.56, ji: '独立' }), { ugokanai: true, id: 'e-tou' }),
};
