// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 作り：①図の数（部屋・扉・破線）を1か所に書く → 頭の模型（js/yomu-mokei.js）と、平面図（SVG。JavaScript なし・印刷・本文）の両方が、同じ数から出る
//       ②ページごとに、頭の構え・図・節のいちばん後ろの道具を決める（YOMI）
import { zumen, zuPcSp } from './zuhin.mjs';
import { madori, zu, ie, gyou, KAGE } from './madori.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];

const L = x => x || [], r3 = n => Math.round(n * 1000) / 1000, F = n => String(Math.round(n * 10) / 10), esc = s => String(s).replace(/&(?![a-z#])/g, '&amp;').replace(/</g, '&lt;');
const naga = s => [...String(s)].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? .6 : 1), 0), nm = x => x === undefined || x === null ? [] : Array.isArray(x) ? x : [x];
const HI = [Math.atan2(-KAGE[1], -KAGE[0]) * 180 / Math.PI, Math.atan(1 / Math.hypot(...KAGE)) * 180 / Math.PI].map(r3);
let P0 = null, H0 = null;                                                                                       // いま書き出しているページと、道具

// ── 図の数 → 模型の数 ─────────────────────────────────────
// 部屋 { x,y,w,d, na:題, soe:そえ字, akari:明るい, hasen:まだ建っていない（床の線だけ）, saki:'#s1' 押したときの行き先, kumi:いっしょに光る名, ookisa:字（間） }
// to 扉 { x,y, e:閉じた向き, o:ひらく向き, w }　ana・mado は zuhin と同じ　kabe 長い壁 { x,y,e,w }　fuda 床に置く字 { x,y,na,ookisa }　hasen 床の破線 [[x,y],…]
const MU = { E: [1, 0, 0], S: [0, 1, 1], W: [-1, 0, 2], N: [0, -1, 3] }, SOTO = .16, NAKA = .1;
const fit = (g, w, d, max = .62) => r3(Math.min(max, (w - .34) / Math.max(1, ...g.map(naga)), (d - .8) / (g.length * 1.42)));
export function moA({ heya = [], to = [], mado = [], ana = [], kabe = [], fuda = [], hasen = [], waku, W, D }, K = 8) {
  const T = heya.filter(h => !h.hasen); W ??= Math.max(...heya.map(h => h.x + h.w)); D ??= Math.max(...heya.map(h => h.y + h.d));
  const nx = Math.round(W * K), ny = Math.round(D * K), own = new Int16Array(nx * ny).fill(-1), na = new Map(), at = (i, j) => i < 0 || j < 0 || i >= nx || j >= ny ? -1 : own[j * nx + i];
  T.forEach((h, n) => { const k = h.kasane ? 'k' + h.kasane : n; if (!na.has(k)) na.set(k, na.size); for (let j = Math.round(h.y * K); j < Math.round((h.y + h.d) * K); j++) for (let i = Math.round(h.x * K); i < Math.round((h.x + h.w) * K); i++) own[j * nx + i] = na.get(k); });
  const S = [], hiroi = (tate, n, m) => { for (let c = 0; c <= n; c++) for (let j = 0, s = null; j <= m; j++) { const a = tate ? at(c - 1, j) : at(j, c - 1), b = tate ? at(c, j) : at(j, c), k = j < m && a !== b ? (a < 0 || b < 0 ? SOTO : NAKA) : 0; if (s && s.k !== k) { s.t = j / K; S.push(s); s = null; } if (k && !s) s = { tate, c: c / K, f: j / K, k }; } }; hiroi(1, nx, ny); hiroi(0, ny, nx);
  for (const q of kabe) { const v = MU[q.e][1] ? 1 : 0; S.push({ tate: v, c: v ? q.x : q.y, f: v ? q.y : q.x, t: (v ? q.y : q.x) + q.w, k: q.k || SOTO + .02 }); }
  const kuchi = [...to, ...mado, ...ana].map(o => { const [ex, ey] = MU[o.e || 'E'], w = o.w ?? .75, tate = ey ? 1 : 0, p = tate ? o.y : o.x, q = p + (ex + ey) * w; return { tate, c: tate ? o.x : o.y, f: Math.min(p, q), t: Math.max(p, q) }; });
  const k = []; for (const s of S) { let f = s.f, h = 1; const oku = (a, b, x, y) => { a -= x ? SOTO / 2 : 0; b += y ? SOTO / 2 : 0; if (b - a > .02) k.push((s.tate ? [s.c - s.k / 2, a, s.k, b - a] : [a, s.c - s.k / 2, b - a, s.k]).map(r3)); }; for (const a of kuchi.filter(a => a.tate === s.tate && Math.abs(a.c - s.c) < .01 && a.t > s.f + .001 && a.f < s.t - .001).sort((a, b) => a.f - b.f)) { oku(f, Math.max(f, a.f), h, 0); f = Math.min(s.t, a.t); h = 0; } oku(f, s.t, h, 1); }
  const h = heya.map(q => { const g = [...nm(q.na), ...nm(q.soe)].map(esc), z = q.ookisa || (g.length ? fit(g, q.w, q.d) : 0); return [q.x, q.y, q.hasen ? 0 : q.w, q.hasen ? 0 : q.d, q.akari ? 1 : 0, g.length ? g : 0, z, r3(q.x + q.w / 2 + .05), r3(q.y + (q.d - .42) / 2), q.saki || 0, q.kumi || 0]; });
  for (const f of fuda) h.push([f.x, f.y, 0, 0, 0, nm(f.na).map(esc), f.ookisa || .34, f.x, f.y, 0, 0]);
  const n = [...hasen, ...heya.filter(q => q.hasen).map(q => [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.d], [q.x, q.y + q.d], [q.x, q.y]])];
  const t = to.map(o => { const e = MU[o.e || 'E'], q = MU[o.o || 'S'], w = o.w ?? .75, px = o.x + e[0] * w / 2 + q[0] * .3, py = o.y + e[1] * w / 2 + q[1] * .3; return [o.x, o.y, w, e[2], e[0] * q[1] - e[1] * q[0] > 0 ? 1 : -1, heya.findIndex(r => !r.hasen && px > r.x && px < r.x + r.w && py > r.y && py < r.y + r.d)]; });
  const m = mado.map(o => { const [ex, ey] = MU[o.e || 'E'], w = o.w ?? 1, x = Math.min(o.x, o.x + ex * w), y = Math.min(o.y, o.y + ey * w); return ey ? [o.x - .075, y, .15, w] : [x, o.y - .075, w, .15]; });
  return { W: r3(W), D: r3(D), c: waku ? [waku.x + waku.w / 2, waku.y + waku.d / 2, waku.w, waku.d] : undefined, h, k, t, m, n };
}
// ページの間取り（madori・ie）→ 模型の数。ox,oy は置く所
const maA = (M, { ox = 0, oy = 0, kumi = q => 0, saki = q => q.id ? '#' + q.id : 0, na = q => q.kire, max = .42, ichi = 0 } = {}) => ({
  h: M.heya.map(q => { const N = q.gawa === 'N', b = q.w - .5, y0 = N ? .14 : .6, t = q.d - y0 - .56; let g = null, s = 0; for (s of [.42, .36, .32, .29, .26, .235, .21, .19].filter(s => s <= max)) { g = nm(na(q)).length ? gyou(nm(na(q)), b / s, t / s) : null; if (g) break; } return [q.x + ox, q.y + oy, q.w, q.d, 0, g ? g.map(esc) : 0, g ? s : 0, r3(q.x + ox + q.w / 2 + .07), r3(q.y + oy + y0 + t / 2), saki(q), kumi(q)]; }),
  k: M.hako.map(q => [q.x + ox, q.y + oy, q.w, q.d].map(r3)), m: M.mado.map(m => (m.tate ? [m.c - .075 + ox, m.f + oy, .15, m.t - m.f] : [m.f + ox, m.c - .075 + oy, m.t - m.f, .15]).map(r3)), t: M.to.map(t => [t.x + ox, t.y + oy, t.w, t.tate ? 1 : t.m > 0 ? 0 : 2, t.tate ? 1 : t.k, t.h < 0 ? -1 : t.h + ichi]), n: [],
});
/** 縦の姿（スマホ）：横と縦を入れ替える */
const KAE = { E: 'S', S: 'E', W: 'N', N: 'W' };
const tate = z => { const q = o => ({ ...o, x: o.y, y: o.x, ...(o.e ? { e: KAE[o.e] } : {}), ...(o.o ? { o: KAE[o.o] } : {}) }), b = o => ({ ...q(o), w: o.d, d: o.w }); return { ...z, heya: L(z.heya).map(b), to: L(z.to).map(q), mado: L(z.mado).map(q), ana: L(z.ana).map(q), kabe: L(z.kabe).map(q), fuda: L(z.fuda).map(q), hasen: L(z.hasen).map(p => p.map(([x, y]) => [y, x])), sunpou: L(z.sunpou).map(q), sen: L(z.sen).map(p => p.map(([x, y]) => [y, x])), W: z.D, D: z.W, waku: z.waku && b(z.waku) }; };
/** 同じ数から、平面図（SVG）。U＝1間の画素、ji＝字の大きさ */
const hei = (z, { U = 96, ji = 16, cls = '' } = {}) => {
  const T = L(z.heya).filter(h => !h.hasen).map(h => ({ ...h, ookisa: h.ji || ji })), P = (x, y) => `${F(x * U)} ${F(y * U)}`, svg = zumen({ ...z, heya: T, to: L(z.to).map(t => ({ w: .75, ...t })) }, { U, cls });
  const moji = (x, y, g, s, c = 'zs') => g.map((l, i) => `<text class="${c}" font-size="${s}" x="${F(x * U)}" y="${F(y * U + (i - (g.length - 1) / 2) * s * 1.5 + s * .36)}">${esc(l)}</text>`).join('');
  const kb = L(z.kabe).map(q => { const v = MU[q.e][1], k = SOTO; return `<path class="zk" d="${v ? `M${P(q.x - k / 2, q.y)}h${F(k * U)}v${F(q.w * U)}h${F(-k * U)}z` : `M${P(q.x, q.y - k / 2)}h${F(q.w * U)}v${F(k * U)}h${F(-q.w * U)}z`}"/>`; }).join('');
  const hs = [...L(z.hasen), ...L(z.heya).filter(h => h.hasen).map(q => [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.d], [q.x, q.y + q.d], [q.x, q.y]])].map(p => `<path class="ze" d="M${p.map(q => P(...q)).join('L')}"/>`).join('');
  return svg.replace('</svg>', kb + hs + L(z.heya).filter(h => h.hasen && h.na).map(q => moji(q.x + q.w / 2, q.y + q.d / 2, [...nm(q.na), ...nm(q.soe)], ji, 'zn')).join('') + L(z.fuda).map(f => moji(f.x, f.y, nm(f.na), f.ji || Math.max(13, ji - 2))).join('') + '</svg>');
};

/** 模型の数 → 平面図（SVG）。頭の模型が立つまで・JavaScript なし・印刷で見える姿 */
const heiA = (A, { U = 64, ji = 16 } = {}) => {
  const [cx, cy, w, d] = A.c || [A.W / 2, A.D / 2, A.W, A.D], P = (x, y) => `${F(x * U)} ${F(y * U)}`, box = ([x, y, w, d]) => `M${P(x, y)}h${F(w * U)}v${F(d * U)}h${F(-w * U)}z`, [kx, ky] = KAGE.map(v => v * .3);
  const ka = ([x, y, w, d]) => `M${P(x, y + d)}L${P(x + w, y + d)}L${P(x + w, y)}L${P(x + w + kx, y + ky)}L${P(x + kx, y + ky)}L${P(x + kx, y + d + ky)}z`, R = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const to = A.t.map(([x, y, w, r, k]) => { const e = R[r], q = R[(r + (k > 0 ? 1 : 3)) % 4]; return `<path class="zo" d="M${P(x + e[0] * w, y + e[1] * w)}A${F(w * U)} ${F(w * U)} 0 0 ${k > 0 ? 1 : 0} ${P(x + q[0] * w, y + q[1] * w)}"/><path class="zt" d="M${P(x, y)}L${P(x + q[0] * w, y + q[1] * w)}"/>`; }).join('');
  const m = .35; return `<svg class="mz zumen" viewBox="${F((cx - w / 2 - m) * U)} ${F((cy - d / 2 - m) * U)} ${F((w + m * 2) * U)} ${F((d + m * 2) * U)}" aria-hidden="true" focusable="false">${A.h.filter(h => h[2]).map(h => `<path class="${h[4] ? 'za' : 'zy'}" d="${box(h)}"/>`).join('')}<path class="zg" d="${A.k.map(ka).join('')}"/><path class="zk" d="${A.k.map(box).join('')}"/>${A.n.map(p => `<path class="ze" d="M${p.map(q => P(...q)).join('L')}"/>`).join('')}${to}${A.h.filter(h => h[5] && h[6] * U >= 9).map(h => { const s = Math.max(ji, Math.min(30, h[6] * U)); return h[5].map((l, i) => `<text class="zn" font-size="${F(s)}" x="${F(h[7] * U)}" y="${F(h[8] * U + (i - (h[5].length - 1) / 2) * s * 1.4 + s * .36)}">${l}</text>`).join(''); }).join('')}</svg>`;
};

// ── 頭 ─────────────────────────────────────────────
// 構え：kamae（題と模型の置き方の名。css）。z＝図の数（A＝模型の数。配列なら、壁がすべる前と後）、sp・spA＝スマホの図。a,e／sa,se＝見る向き
const mo = o => { const pc = nm(o.A || nm(o.z).map(z => moA(z))), sp = o.spA ? nm(o.spA) : o.sp ? nm(o.sp).map(z => moA(z)) : null, J = { pc, sp, hi: HI, a: o.a ?? -21, e: o.e ?? 54, sa: o.sa ?? -14, se: o.se ?? 58 };
  return `<div class="y-mo" data-ymo aria-hidden="true"><script>document.querySelector('[data-mokei]')?.removeAttribute('data-mokei')</script><div class="y-waku">${zuPcSp(heiA(pc.at(-1)), heiA((sp || pc).at(-1), { U: 48 }))}</div><script type="application/json">${JSON.stringify(J).replace(/</g, '\\u003c')}</script></div>`; };
const kagi = (p, H) => { const M = madori(p, H); return M ? `<div class="y-kagi" aria-hidden="true">${zu(M, { U: 96, cls: 'y-kagizu', hiraki: 1 })}</div>` : ''; };       // 表題欄の、小さな案内図（このページの間取り）
const kao = (p, H, o) => {
  const l = p.hero.lead, shu = L(o.shu), ue = L(o.ue), b = i => H.block(shu.includes(i) ? { ...l[i], role: 'shu' } : l[i]), nokori = l.map((_, i) => i).filter(i => !shu.includes(i) && !ue.includes(i)), n = nm(o.A || o.z).length - 1;
  const kae = o.kae ? `<p class="y-kae" role="group" aria-label="${o.kaeNa}">${o.kae.map(([j, t]) => `<button type="button" data-kae="${j}" aria-pressed="${j === n}">${t}</button>`).join('')}</p>` : '', hyo = o.hyo === 0 ? '' : o.hyo || H.atamazu(p);
  return `<header class="d-atama y-atama y-${o.kamae}">\n<div class="y-gamen">\n${H.michi(p)}\n${H.dai1(p)}\n${mo(o)}\n${shu.length ? `<div class="d-lead y-shu">${shu.map(b).join('\n')}</div>\n` : ''}${ue.length || o.saki ? `<div class="d-lead y-koto">${ue.map(b).join('\n')}${o.saki || ''}</div>\n` : ''}${kae}${hyo ? `<div class="y-hyo">${o.kagi === 0 ? '' : kagi(p, H)}${hyo}</div>` : ''}\n</div>\n${nokori.length || p.hero.author ? `<div class="y-ato">${H.chosha(p)}${nokori.length ? `<div class="d-lead">${nokori.map(b).join('\n')}</div>` : ''}</div>\n` : ''}</header>`;
};
// 頭のあと。目次・本文・関連・相談の入口・次の部屋
const hon = (p, H) => `\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>`, owari = (p, H) => `\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`;
const dougu = (id, na, H) => `<p class="y-saki"><a class="sen" href="#${id}">${H.nb(na)}</a></p>\n`;

// ── ページごとの図の数 ─────────────────────────────────────
const Z = {
  // 期末日を、画面をつらぬく1枚の壁に。幅は正本の 12 と 50（1間＝8）
  kimatsu: { W: 14, D: 9.5, waku: { x: 1.25, y: 1, w: 12.5, d: 8 }, heya: [{ x: 6, y: 1.75, w: 1.5, d: 2.5 }, { x: 7.5, y: 1.75, w: 6.25, d: 2.5, na: '期末のあとに残る', ookisa: .56 }, { x: 1.25, y: 5.75, w: 6.25, d: 2.5, na: '期末前に整理する', akari: 1, ookisa: .56 }, { x: 7.5, y: 5.75, w: 1.5, d: 2.5, akari: 1 }],
    to: [{ x: 7.5, y: 2.5, e: 'S', o: 'E', w: 1 }, { x: 7.5, y: 6.5, e: 'S', o: 'E', w: 1 }], kabe: [{ x: 7.5, y: -5, e: 'S', w: 20 }], fuda: [{ x: 8.25, y: 5, na: '期末', ookisa: .5 }], mado: [{ x: 13.75, y: 2.5, e: 'S', w: 1 }, { x: 1.25, y: 6.5, e: 'S', w: 1 }] },
  // 会社の廊下は、端から端まで切れない。委託先は、扉2枚でつながる別棟
  itaku: { W: 26, D: 7.75, waku: { x: 5, y: 0, w: 15.5, d: 7.5 }, heya: [{ x: 6, y: 0, w: 3.5, d: 2.5, na: ['元資料を', '渡す'], akari: 1, ookisa: .46 }, { x: 10.5, y: 0, w: 4.5, d: 2.5, na: ['確かめて、', '会計処理を決める'], akari: 1, ookisa: .46 }, { x: 16, y: 0, w: 4, d: 2.5, na: ['監査法人へ', '説明する'], akari: 1, ookisa: .46 }, { x: 0, y: 2.5, w: 26, d: 1.5, akari: 1, kasane: 'r' }, { x: 7.75, y: 4.75, w: 5, d: 2.75, na: '検討と案づくり', ookisa: .5 }, { x: 8.25, y: 4, w: 1, d: .75 }, { x: 11.25, y: 4, w: 1, d: .75 }],
    to: [{ x: 8.25, y: 2.5, e: 'W', o: 'N', w: .75 }, { x: 12.5, y: 2.5, e: 'E', o: 'N', w: .75 }, { x: 17.5, y: 2.5, e: 'E', o: 'N', w: .75 }, { x: 8.25, y: 4.75, e: 'E', o: 'S', w: 1 }, { x: 12.25, y: 4, e: 'W', o: 'N', w: 1 }], ana: [{ x: 8.25, y: 4, e: 'E', w: 1 }, { x: 11.25, y: 4.75, e: 'E', w: 1 }], fuda: [{ x: 6, y: 3.3, na: '会社', ookisa: .5 }, { x: 13.7, y: 6.5, na: '委託先', ookisa: .44 }], mado: [{ x: 7, y: 0, e: 'E', w: 1.5 }, { x: 12, y: 0, e: 'E', w: 1.5 }, { x: 17.25, y: 0, e: 'E', w: 1.5 }, { x: 9.5, y: 7.5, e: 'E', w: 1.5 }] },
  // 128万円と110万円。1万円＝0.125間。差の18万円が、12万円と6万円にぴったり割れる
  zandaka: { W: 16, D: 6.5, waku: { x: 0, y: 0, w: 16, d: 6.6 }, heya: [{ x: 0, y: 0, w: 16, d: 2.5, na: '親会社の買掛金　128万円', ookisa: .62 }, { x: 0, y: 2.5, w: 13.75, d: 2.5, na: '子会社が報告した売掛金　110万円', ookisa: .62 }, { x: 13.75, y: 2.5, w: 1.5, d: 2.5, akari: 1, saki: '#our-part' }, { x: 15.25, y: 2.5, w: .75, d: 2.5, akari: 1, saki: '#our-part' }],
    to: [{ x: 14.875, y: 5, e: 'W', o: 'N', w: .75 }, { x: 15.875, y: 5, e: 'W', o: 'N', w: .5 }], fuda: [{ x: 13.4, y: 5.9, na: ['集計漏れ', '12万円'], ookisa: .44 }, { x: 16.4, y: 5.9, na: ['計上時期の違い', '6万円'], ookisa: .44 }], mado: [{ x: 5, y: 0, e: 'E', w: 6 }, { x: 0, y: 3.25, e: 'S', w: 1 }] },
  // 2027年4月1日が、1枚の壁。決まったことは壁の建った部屋、案は床の線だけ。横は時間（1か月＝0.75間）
  jiku: { W: 14.5, D: 7.75, waku: { x: .25, y: 0, w: 14, d: 7.5 }, heya: [{ x: 3, y: .5, w: 11.5, d: 1.75, na: '新リース会計基準', akari: 1, ookisa: .56, saki: '#s2' }, { x: 3, y: 2.25, w: 11.5, d: 1.75, na: '後発事象の会計基準', akari: 1, ookisa: .56, saki: '#s3' }, { x: 3, y: 4.75, w: 11.5, d: 1, na: '確認書への「開示統制・手続」の追加', hasen: 1, ookisa: .42, saki: '#s4' }, { x: 12, y: 6.25, w: 2.5, d: 1.25, na: ['継続企業の', '会計基準'], hasen: 1, ookisa: .36, saki: '#s4' }],
    to: [{ x: 3, y: .75, e: 'S', o: 'E', w: 1 }, { x: 3, y: 2.5, e: 'S', o: 'E', w: 1 }], kabe: [{ x: 3, y: -5, e: 'S', w: 19 }], fuda: [{ x: 1.7, y: 1.4, na: '決定', ookisa: .56 }, { x: 1.95, y: 5.25, na: '案', ookisa: .56 }, { x: 4.3, y: 6.9, na: ['2027年', '4月1日'], ookisa: .4 }, { x: 10.7, y: 6.9, na: ['2028年', '3月31日'], ookisa: .36 }], hasen: [[[12, 5.75], [12, 7.75]]] },
  // 01の部屋で範囲を決めてから、02〜06の続き間へ。対象にならない業務は、外に残る
  han: { W: 11.5, D: 9, heya: [{ x: 0, y: 2.5, w: 4.5, d: 4, na: ['評価範囲の', '決定'], akari: 1, ookisa: .6, saki: '#scope' }, { x: 4.5, y: 2.5, w: 3.5, d: 2, na: '文書化', saki: '#documentation', ookisa: .5 }, { x: 8, y: 2.5, w: 3.5, d: 2, na: ['整備状況の', '評価'], saki: '#design', ookisa: .42 }, { x: 8, y: 4.5, w: 3.5, d: 2, na: ['運用状況の', '評価'], saki: '#operation', ookisa: .42 }, { x: 4.5, y: 4.5, w: 3.5, d: 2, na: '不備の是正', saki: '#remediation', ookisa: .5 }, { x: 4.5, y: 6.5, w: 7, d: 2, na: '内部統制報告書', akari: 1, saki: '#report', ookisa: .56 }, { x: 0, y: 0, w: 6, d: 1.75, na: '評価の対象にならない業務', hasen: 1, ookisa: .42 }],
    to: [{ x: 0, y: 4, e: 'S', o: 'E', w: 1 }, { x: 4.5, y: 3, e: 'S', o: 'E', w: 1 }, { x: 8, y: 3, e: 'S', o: 'E', w: 1 }, { x: 10.5, y: 4.5, e: 'W', o: 'S', w: 1 }, { x: 8, y: 6, e: 'N', o: 'W', w: 1 }, { x: 5.25, y: 6.5, e: 'E', o: 'S', w: 1 }], mado: [{ x: 11.5, y: 3, e: 'S', w: 1 }, { x: 7, y: 8.5, e: 'E', w: 2 }, { x: 1.25, y: 6.5, e: 'E', w: 2 }] },
  // 経営者の廊下は、上から下まで。専門家の部屋は、途中だけ並ぶ
  ita: { W: 12.5, D: 18, waku: { x: 0, y: 3, w: 12.5, d: 10.5 }, heya: [{ x: 4.25, y: 0, w: 1.5, d: 18, akari: 1 }, { x: 0, y: 3, w: 4.25, d: 2.5, na: ['評価範囲を', '決める'], akari: 1, ookisa: .5 }, { x: 0, y: 7.5, w: 4.25, d: 2.5, na: ['証拠として', '使えるかを判断'], akari: 1, ookisa: .5 }, { x: 0, y: 10, w: 4.25, d: 2.5, na: '最終的な責任', akari: 1, ookisa: .5 }, { x: 6.5, y: 4.25, w: 5.5, d: 4.5, na: ['文書化と、', '評価作業の一部'], ookisa: .56 }, { x: 5.75, y: 4.75, w: .75, d: 1 }, { x: 5.75, y: 7.25, w: .75, d: 1 }],
    to: [{ x: 4.25, y: 3.75, e: 'S', o: 'W', w: 1 }, { x: 4.25, y: 8.25, e: 'S', o: 'W', w: 1 }, { x: 4.25, y: 10.75, e: 'S', o: 'W', w: 1 }, { x: 6.5, y: 4.75, e: 'S', o: 'E', w: 1 }, { x: 5.75, y: 7.25, e: 'S', o: 'W', w: 1 }], ana: [{ x: 5.75, y: 4.75, e: 'S', w: 1 }, { x: 6.5, y: 7.25, e: 'S', w: 1 }], fuda: [{ x: 8.9, y: 3.65, na: '外部の専門家', ookisa: .44 }, { x: 5, y: 13.6, na: ['経', '営', '者'], ookisa: .5 }], mado: [{ x: 0, y: 3.75, e: 'S', w: 1 }, { x: 0, y: 8.25, e: 'S', w: 1 }, { x: 0, y: 10.75, e: 'S', w: 1 }, { x: 12, y: 5.5, e: 'S', w: 2 }] },
  // 1期＝1部屋。監査証明が要る2期だけ、明るい
  niki: { W: 18, D: 6, waku: { x: 1.5, y: 0, w: 15, d: 5.8 }, heya: ['N-3期', 'N-2期', 'N-1期', 'N期'].map((na, i) => ({ x: 1 + i * 4, y: 0, w: 4, d: 4, na, akari: i === 1 || i === 2, ookisa: 1, saki: '#s3' })),
    to: [{ x: 5, y: 1.25, e: 'S', o: 'E', w: 1.5 }, { x: 9, y: 1.5, e: 'S', o: 'E', w: 1 }, { x: 13, y: 1.5, e: 'S', o: 'E', w: 1 }], ana: [{ x: 1, y: 1.5, e: 'S', w: 1 }], fuda: [{ x: 3.4, y: 4.8, na: 'N-2期の開始日', ookisa: .46 }, { x: 9, y: 4.8, na: '監査証明が必要な2期', ookisa: .5 }, { x: 15, y: 4.8, na: '上場を申請する期', ookisa: .46 }], hasen: [[[5, 4.1], [5, 5.6]], [[13, 4.1], [13, 5.6]]], mado: [{ x: 6, y: 0, e: 'E', w: 2 }, { x: 10, y: 0, e: 'E', w: 2 }, { x: 17, y: 1.5, e: 'S', w: 1 }] },
  // 雁が飛ぶ形に、部屋をずらしてつなぐ。いまの流れの4部屋は建っていて、あとの2部屋は、まだ床の線だけ
  haji: { W: 17.5, D: 11.5, waku: { x: 0, y: 0, w: 17.5, d: 11 }, heya: [['契約書'], ['納品の記録'], ['請求書'], ['入金の記録'], ['論点の一覧'], ['規程・', '3点セット']].map((na, i) => ({ x: i * 2.75, y: i * 1.5, w: 3.5, d: 2.5, na, akari: i < 4, hasen: i > 3, ookisa: i === 5 ? .44 : .5, saki: i < 4 ? '#s1' : i === 4 ? '#s4' : 0 })).map((h, i) => i ? { ...h, x: h.x + .75 } : { ...h, w: 3.5 }),
    to: [], fuda: [] },
};
Z.haji.heya = Z.haji.heya.map((h, i) => ({ ...h, x: i * 2.75, w: 2.75 })); Z.haji.W = 16.5; Z.haji.waku = { x: 0, y: 0, w: 16.5, d: 10.2 };
Z.haji.to = [0, 1, 2].map(i => ({ x: (i + 1) * 2.75, y: (i + 1) * 1.5 + .0, e: 'S', o: 'E', w: 1 })).concat([{ x: 0, y: .75, e: 'S', o: 'E', w: 1 }, { x: 11, y: 6, e: 'S', o: 'E', w: 1 }]); Z.haji.fuda = [{ x: 1.5, y: 3.6, na: 'いまの流れ', ookisa: .46 }];
// 率と金額：同じ奥行きの2部屋。80%と3%（率）、80万円と3億円（金額）。あいだの壁がすべる
const variance = (W, D) => [80 / 83, .8 / 300.8].map((u, j) => {
  const x = r3(W * u), t = SOTO / 2, y0 = r3(D / 2 - .5), H1 = (c, s, g) => [c[0], c[1], 0, 0, 0, g, s, c[0], c[1], 0, 0];
  return { W, D: D + 1.2, h: [[0, 0, x, D, 1, 0, 0, 0, 0, '#s3', 0], [x, 0, r3(W - x), D, 1, 0, 0, 0, 0, '#s2', 0], H1([W * .46, D * .46], j ? 0 : 1.1, ['80%']), H1([W * .5, D * .46], j ? 1.1 : 0, ['3億円']), H1([1.6, D + .75], .46, ['残高']), H1([W - 1.6, D + .75], .46, ['売上']), H1([W - .1, -.7], j ? 0 : .5, ['3%']), H1([.5, -.7], j ? .5 : 0, ['80万円'])],
    k: [[-t, -t, W + 2 * t, 2 * t], [-t, D - t, W + 2 * t, 2 * t], [-t, -t, 2 * t, D + 2 * t], [W - t, -t, 2 * t, D + 2 * t], [r3(x - .06), 0, .12, y0], [r3(x - .06), y0 + 1, .12, r3(D - y0 - 1)]], t: [[x, y0, 1, 1, j ? -1 : -1, -1]], m: [], n: [] };
});
// 8つの会社。広さは正本の円の半径の2乗（＝規模）。いちばん小さい会社が、2番目へ
const KIBO = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5];
const junban = (yoko = true) => [0, 1, 2].map(j => {
  const s = KIBO.map(r => r3(r / 15 * 2.7)), jun = j === 0 ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 7, 1, 2, 3, 4, 5, 6], G = .55, h = [], k = [], t = []; let x = 0; const X = {}; for (const i of jun) { X[i] = x; x += s[i] + G; } if (j === 1) { let y = 0; for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) { X[i] = y; y += s[i] + G; } }
  const W = r3(x - G), A = (a, b, w, d) => yoko ? [r3(a), r3(b), w, d] : [r3(b), r3(a), d, w];
  KIBO.forEach((_, i) => { const w = s[i], a = X[i], b = 2.7 - w + (i === 7 && j === 1 ? 2.1 : 0), q = SOTO / 2, m = a + w / 2; h.push([...A(a, b, w, w), i === 7 ? 1 : 0, 0, 0, 0, 0, '#s1', 'k' + i]); k.push(A(a - q, b - q, w + 2 * q, 2 * q), A(a - q, b - q, 2 * q, w + 2 * q), A(a + w - q, b - q, 2 * q, w + 2 * q), A(a - q, b + w - q, r3(w / 2 - .3 + q), 2 * q), A(m + .3, b + w - q, r3(w / 2 - .3 + q), 2 * q)); t.push(yoko ? [r3(m - .3), r3(b + w), .6, 0, -1, i] : [r3(b + w), r3(m - .3), .6, 1, 1, i]); });
  return { W: yoko ? W : 4.2, D: yoko ? 4.2 : W, h, k, t, m: [], n: [] };
});
// 期末から85日。1日＝0.25間。部屋の幅が、そのまま日数
const HIDUKE = [['3月31日', '実地棚卸', 0], ['4月16日', '単体の数値を確定', 16], ['4月23日', '連結精算表の数値を確定', 23], ['5月11日', '決算短信を発表', 41], ['5月21日', '計算書類などを承認', 51], ['6月17日', '有価証券報告書などを提出', 78], ['6月24日', '定時株主総会', 85]];
Z.nittei = { W: 21.25, D: 5, waku: { x: 0, y: -.75, w: 21.25, d: 5 }, heya: HIDUKE.slice(1).map(([, , n], i) => ({ x: HIDUKE[i][2] / 4, y: 0, w: (n - HIDUKE[i][2]) / 4, d: 2.25, akari: i < 3 })), to: HIDUKE.slice(0, 6).map(([, , n]) => ({ x: n / 4, y: .75, e: 'S', o: 'E', w: .75 })), fuda: HIDUKE.map(([t, , n]) => ({ x: n / 4, y: n === 23 || n === 85 ? 3.45 : 2.85, na: t, ookisa: .38 })), hasen: [23, 85].map(n => [[n / 4, 2.3], [n / 4, 3.15]]) };
// 3か月の工程が、3棟の部屋。No.1 は、1か月目から2か月目へ続くので、部屋もつながる
Z.kadai = { W: 13.5, D: 5.5, waku: { x: 0, y: -.9, w: 13.5, d: 6 }, heya: [['No.3', 0, 0, 4.5, 1], ['No.2', 0, 1.5, 4.5, 1], ['No.1', 0, 3, 9, 1], ['No.4', 4.5, 0, 4.5, 1], ['No.5', 4.5, 1.5, 2.25, 0], ['No.7', 6.75, 1.5, 2.25, 0], ['', 9, 0, 4.5, 0], ['No.6', 9, 1.5, 4.5, 0], ['No.8', 9, 3, 4.5, 0]].map(([na, x, y, w, akari]) => ({ x, y, w, d: 1.5, na: na || undefined, akari, ookisa: .56, saki: na ? '#issue-' + na.slice(3) : '#s4', kumi: na })), to: [{ x: 0, y: .25, e: 'S', o: 'E', w: .75 }, { x: 0, y: 1.75, e: 'S', o: 'E', w: .75 }, { x: 0, y: 3.25, e: 'S', o: 'E', w: .75 }, { x: 4.5, y: .25, e: 'S', o: 'E', w: .75 }, { x: 4.5, y: 1.75, e: 'S', o: 'E', w: .75 }, { x: 9, y: .25, e: 'S', o: 'E', w: .75 }, { x: 9, y: 1.75, e: 'S', o: 'E', w: .75 }, { x: 9, y: 3.25, e: 'S', o: 'E', w: .75 }], fuda: [['1か月目', 2.25], ['2か月目', 6.75], ['3か月目', 11.25]].map(([na, x]) => ({ x, y: 5.15, na, ookisa: .5 })), mado: [{ x: 13.5, y: .5, e: 'S', w: .5 }, { x: 13.5, y: 2, e: 'S', w: .5 }, { x: 13.5, y: 3.5, e: 'S', w: .5 }] };
// お知らせ：長い廊下。仕切りの位置が、その日（1日＝0.05間）。4月から12月は、空いたまま
const SHIRASE = ['2026-12-21', '2026-12-19', '2026-12-17', '2026-12-16', '2026-04-01', '2026-01-04'], NICHI = d => Math.round((Date.parse(d) - Date.parse('2026-01-04')) / 864e5);
const rouka = () => { const u = .05, W = 351 * u, D = 2.5, q = SOTO / 2, k = [[-q, -q, W + 2 * q, 2 * q], [-q, D - q, W + 2 * q, 2 * q], [-q, .9, 2 * q, D - .9 + q], [-q, -q, 2 * q, .2]], h = [[0, 0, r3(W), D, 1, 0, 0, 0, 0, '#s1', 0]], t = [[0, .15, .75, 1, -1, 0]]; for (const d of SHIRASE.slice(0, 5)) { const x = r3(NICHI(d) * u); k.push([r3(x - .02), .9, .045, D - .9]); } for (const [x, s] of [[0, '2026.01.04'], [NICHI('2026-04-01') * u, '04.01'], [NICHI('2026-12-19') * u, '12.16―12.21']]) h.push([x, 3.2, 0, 0, 0, [s], .42, r3(x), 3.2, 0, 0]); return { W: r3(W), D: 3.6, h, k, t, m: [], n: [] }; };

// ── ページごとの頭（構え）と、足す所 ───────────────────────────
const YOMI = {
  'close-faster': { kamae: 'kabe', z: Z.kimatsu, sp: tate(Z.kimatsu), a: -9, e: 60, sa: -8, se: 62, shu: [4], ue: [0, 1, 2] },
  'closing-outsourcing': { kamae: 'obi', z: Z.itaku, sp: tate(Z.itaku), a: -9, e: 50, shu: [1], ue: [0, 2] },
  'consolidation-package': { kamae: 'migi', A: variance(9.5, 6), spA: variance(7, 5), a: 18, e: 58, sa: 0, se: 62, ue: [0], kae: [[0, '率'], [1, '金額']], kaeNa: '率と金額' },
  'intercompany-balances': { kamae: 'hashi', z: Z.zandaka, sp: tate(Z.zandaka), a: -26, e: 46, shu: [1], ue: [0, 2] },
  'subsidiary-closing': { kamae: 'shita', A: junban(), spA: junban(false), a: -14, e: 42, shu: [1], ue: [0, 2], kae: [[0, '規模の順'], [2, '確かめる順']], kaeNa: '並べ方' },
  'accounting-changes-2027': { kamae: 'zumen', z: Z.jiku, a: -3, e: 74, shu: [1], ue: [0, 2] },
  'jsox-guide': { kamae: 'hidari', z: Z.han, a: -27, e: 56, shu: [1], ue: [0, 2] },
  'jsox-outsourcing': { kamae: 'tate', z: Z.ita, a: -30, e: 50, shu: [1], ue: [0, 2] },
  'ipo-audit-prep': { kamae: 'obi', z: Z.niki, sp: tate(Z.niki), a: -7, e: 44, shu: [4], ue: [0, 1, 2] },
  'ipo-internal-control': { kamae: 'gan', z: Z.haji, sp: tate(Z.haji), a: -12, e: 58, shu: [3], ue: [0, 1, 2] },
  'sample-closing': { kamae: 'obi', z: Z.nittei, sp: tate(Z.nittei), a: -5, e: 38, shu: [0], ue: [1], hyo: 0 },
  'sample-jsox': { kamae: 'hidari', z: Z.kadai, sp: tate(Z.kadai), a: -22, e: 50, shu: [0], ue: [1], hyo: 0 },
};

// ── 図の描き起こし。頭の図は、図面の右下にある「表題欄」の形（字は正本のまま、HTMLで）。本文の図は、平面図 ─────────
const waku = (b, naka, c = '') => `<figure class="b-zu y-ran m-${b.moto}${c}"${b.id ? ` id="${b.id}"` : ''}${b.alt ? `${b.caption ? '' : ' role="group"'} aria-label="${b.alt.replace(/"/g, '&quot;')}"` : ''}>${b.title ? `<p class="z-dai">${H0.dai(b.title, b.kire)}</p>` : ''}${naka}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
const gyo = (na, naka, c = '') => `<div${c ? ` class="${c}"` : ''}><dt>${na}</dt>${nm(naka).map(x => `<dd>${x}</dd>`).join('')}</div>`, ran = (r, c = '') => `<dl class="y-dl${c ? ' ' + c : ''}">${r.join('')}</dl>`;
const maru = (R, o = {}) => { let x = 0; const m = Math.max(...R.map(r => r[0])), g = o.g ?? 3.2, c = R.map(([r, k]) => { const s = `<circle cx="${F(x + r)}" cy="${F(m)}" r="${F(r)}"${k ? ` class="${k}"` : ''}/>`; x += r * 2 + g; return s; }); return `<svg class="y-maru" viewBox="-1 -1 ${F(x - g + 2)} ${F(m * 2 + 2)}" width="${F(x - g + 2)}" height="${F(m * 2 + 2)}" aria-hidden="true" focusable="false">${c.join('')}</svg>`; };
const T1 = b => b.items.map(i => i.html);
const ZU = {
  kimatsu: b => { const [jiku, obi] = b.blocks; return waku(b, `<div class="y-obizu"><p>${jiku.html}</p><ul>${obi.items.map(i => `<li style="--m:${i.before};--a:${i.after}">${i.html}</li>`).join('')}</ul></div>`); },
  itaku: b => { const [k, i] = b.blocks[0].items; return waku(b, ran([gyo(k.title, [`<span data-n="1">${k.blocks[0].html}</span>`, ...k.blocks[1].html.split('<br>').map((t, j) => j ? t : `<span data-n="3">${t}</span>`)]), gyo(i.title, `<span data-n="2">${i.blocks[0].html}</span>`)])); },
  variance: b => { const t = [...b.svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]), [zan, zv, uri, uv, ritsu, kin, p80, p3, m80, o3, riyu] = t, c = r => maru([[r]]); return waku({ ...b, alt: (/<desc[^>]*>([^<]+)</.exec(b.svg) || [])[1] }, `<table class="y-hikaku"><thead><tr><td></td><th scope="col">${zan}<span>${zv}</span></th><th scope="col">${uri}<span>${uv}</span></th></tr></thead><tbody><tr><th scope="row">${ritsu}</th><td>${c(21)}${p80}</td><td>${c(4.07)}${p3}</td></tr><tr><th scope="row">${kin}</th><td>${c(1.08)}${m80}</td><td>${c(21)}${o3}<span class="y-riyu">${riyu}</span></td></tr></tbody></table>`); },
  zandaka: b => { const i = b.blocks[0].items, f = (x, c) => gyo(x.dt, x.dd, c); return waku(b, ran([f(i[0]), f(i[1]), f(i[2], 'futo'), f(i[3], 'uchi'), f(i[4], 'uchi')], 'suu')); },
  junban: b => { const [k, t] = T1(b.blocks[0]), R = KIBO.map((r, i) => [r * .92, i === 7 ? 'c' : '']); return waku(b, `<ul class="y-narabi"><li>${k}${maru(R)}</li><li>${t}${maru([R[0], R[7], ...R.slice(1, 7)])}</li></ul><p class="y-riyu">${b.blocks[1].html}</p>`); },
  jiku: b => { const [d, c] = b.blocks, [k, a] = c.items, q = x => x.blocks[0].items.map(i => i.html + (i.note ? `<small>${i.note}</small>` : '')); return waku(b, ran([...d.items.map(i => gyo(i.dt, i.dd)), gyo(k.title, q(k), 'futo'), gyo(a.title, q(a), 'an')])); },
  han: b => { const [a, p, c] = b.blocks, li = i => `<li>${i.title}${i.sub ? `<small>${i.sub}</small>` : ''}</li>`; return waku(b, `<ol class="y-ban">${a.items.map(li).join('')}</ol><p class="y-soto">${p.html}</p><ol class="y-ban" start="2" style="--n:1">${c.items.map(li).join('')}</ol>`); },
  ita: b => { const [k, s] = b.blocks[0].items; return waku(b, ran([gyo(k.title, [...T1(k.blocks[0]), ...k.blocks[1].items.map(i => `<small>${i.html}</small>`)]), gyo(s.title, s.html)])); },
  niki: b => { const [p, l] = b.blocks; return waku(b, `<ol class="y-ki">${p.items.map(i => `<li${i.on ? ' class="on"' : ''}>${i.html}</li>`).join('')}</ol><ul class="y-kiso">${T1(l).map(t => `<li>${t}</li>`).join('')}</ul>`); },
  haji: b => { const [l, f] = b.blocks, a = f.items.filter(i => i.group === 'いまの流れ'), c = f.items.filter(i => i.group !== 'いまの流れ'); return waku(b, `<p class="y-soto">${l.html}</p><ol class="y-ban"><li>${a.map(i => i.html).join('</li><li>')}</li></ol><ol class="y-ban an" start="5" style="--n:4"><li>${c.map(i => i.html).join('</li><li>')}</li></ol>`); },
};
export const buhin = {
  person: (b, H, moto) => /<time/.test(b.career || '') ? moto(b) : moto(b).replace('<img ', '<img loading="lazy" '),
  figure: (b, H, moto) => (H0 = H, ZU[b.moto] ? ZU[b.moto](b, H) : moto(b)),
};

export const setsu = (p, s, H) => H.setsu0(p, s);

const PAGE = {
  journal: (p, H) => {
    // 10本の記事＝10軒の家。間取りは、それぞれのページの本物（1坪＝100字、同じ縮尺）
    const K = H.KUMI.find(k => k.oya === 'journal').p.filter(([, s]) => s === 'note').map(([n]) => n), ie10 = K.map(n => [n, madori(H.P[n], H)]), A = { h: [], k: [], t: [], m: [], n: [] }; let x = 0, y = 0, D = 0, W = 0;
    ie10.forEach(([n, M], i) => { if (i === 5) { x = 0; y += D + 3; D = 0; } const a = maA(M, { ox: x, oy: y, kumi: () => n, saki: () => n + '.html', na: () => [], ichi: A.h.length }); for (const k of 'hktm') A[k].push(...a[k]); A.h.push([x, y, 0, 0, 0, [esc(H.P[n].mijikai)], .001, x, y, 0, 0]); x += M.W + 2; D = Math.max(D, M.D); W = Math.max(W, x - 2); });
    A.W = W; A.D = y + D;
    return kao(p, H, { kamae: 'mura', A, a: -27, e: 47, shu: [0], hyo: 0 }) + hon(p, H) + owari(p, H);
  },
  news: (p, H) => kao(p, H, { kamae: 'obi', A: rouka(), a: -6, e: 40, hyo: 0 }) + hon(p, H) + owari(p, H),
  sitemap: (p, H) => { const M = ie(H), A = { ...maA(M, { kumi: q => q.p, saki: q => q.p + '.html', na: q => H.kiru(q.na), max: .32 }), W: M.W, D: M.D }; return kao(p, H, { kamae: 'ie', A, a: -24, e: 56, shu: [0], hyo: 0 }) + hon(p, H) + owari(p, H); },
  404: (p, H) => { const M = ie(H), x = M.W - 5, y = M.D - 3.5, A = { ...maA(M, { kumi: q => q.p, saki: q => q.p + '.html', na: () => [] }), W: M.W, D: M.D, n: [[[x, y], [x + 4.5, y], [x + 4.5, y + 3], [x, y + 3], [x, y]]] }; return kao(p, H, { kamae: 'ie', A, a: -24, e: 56, ue: [0, 1], hyo: 0 }); },
};

export const page = (p, H) => {
  P0 = p; H0 = H; const o = YOMI[p.name];
  return PAGE[p.name] ? PAGE[p.name](p, H) : o ? kao(p, H, o) + hon(p, H) + owari(p, H) : H.main(p);
};
