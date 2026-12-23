// 36の形。1ページに1つ。単位は u（手元の矢印の高さが 19.1u）、原点は「指す点」、y は下向き。
// 線の太さは 3u、角度は 45度と90度だけ（osaka だけ、本当の方角）。塗りは全部、画面の時計回り。穴だけ逆回り。
const N = x => +x.toFixed(3) || 0;
const mens = p => p.reduce((a, [x, y], i) => { const [X, Y] = p[(i + 1) % p.length]; return a + x * Y - X * y; }, 0);
const rad = d => d * Math.PI / 180;
// ── 部品 ── t（多角形）・en（輪・円）・ko（弧の帯）
const t = (...p) => ({ p });
const ana = (...p) => ({ p, ana: 1 });
const hako = (x, y, w, h) => t([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
const nuki = (x, y, w, h) => ({ ...hako(x, y, w, h), ana: 1 });
const en = (cx, cy, R, r = 0) => ({ c: [cx, cy], R, r });
const ko = (cx, cy, R, r, a, b) => ({ c: [cx, cy], R, r, a, b });
const sen = (x0, y0, x1, y1, w = 3) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w / 2, ny = (x1 - x0) / l * w / 2; return t([x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]); };
// 上を向いた矢（先端が原点。長さ l、矢尻の幅 w、軸の太さ j）
const ya = (l = 16, w = 13, j = 3) => t([0, 0], [w / 2, w / 2], [j / 2, w / 2], [j / 2, l], [-j / 2, l], [-j / 2, w / 2], [-w / 2, w / 2]);
const ryou = (l = 24, w = 13, j = 3) => t([0, 0], [w / 2, w / 2], [j / 2, w / 2], [j / 2, l - w / 2], [w / 2, l - w / 2], [0, l], [-w / 2, l - w / 2], [-j / 2, l - w / 2], [-j / 2, w / 2], [-w / 2, w / 2]);
const yajiri = (h = 5.5) => t([0, 0], [h, h], [-h, h]);
const kagi = (x, y, a, b, l = 9, w = 3) => t([x, y], [x + a * l, y], [x + a * l, y + b * w], [x + a * w, y + b * w], [x + a * w, y + b * l], [x, y + b * l]);
// ── 動かす ──
const ugoku = (b, dx, dy, k = 1, kaku = 0) => { const s = Math.sin(rad(kaku)), c = Math.cos(rad(kaku)), f = ([x, y]) => [(x * c - y * s) * k + dx, (x * s + y * c) * k + dy]; return b.map(q => q.p ? { ...q, p: q.p.map(f) } : { ...q, c: f(q.c), R: q.R * k, r: q.r * k, a: q.a === undefined ? undefined : q.a + kaku, b: q.b === undefined ? undefined : q.b + kaku }); };
const muki = (b, kaku) => ugoku(b, 0, 0, 1, kaku);
export const d = b => b.map(q => {
  if (q.p) { let p = q.p; if ((mens(p) > 0) === !!q.ana) p = [...p].reverse(); return 'M' + p.map(([x, y]) => N(x) + ' ' + N(y)).join('L') + 'Z'; }
  const [x, y] = q.c, { R, r } = q, e = (r, a) => N(x + r * Math.cos(rad(a))) + ' ' + N(y + r * Math.sin(rad(a)));
  if (q.a === undefined) return `M${N(x - R)} ${N(y)}A${N(R)} ${N(R)} 0 1 1 ${N(x + R)} ${N(y)}A${N(R)} ${N(R)} 0 1 1 ${N(x - R)} ${N(y)}Z` + (r ? `M${N(x - r)} ${N(y)}A${N(r)} ${N(r)} 0 1 0 ${N(x + r)} ${N(y)}A${N(r)} ${N(r)} 0 1 0 ${N(x - r)} ${N(y)}Z` : '');
  const oo = q.b - q.a > 180 ? 1 : 0; return `M${e(R, q.a)}A${N(R)} ${N(R)} 0 ${oo} 1 ${e(R, q.b)}L${e(r, q.b)}A${N(r)} ${N(r)} 0 ${oo} 0 ${e(r, q.a)}Z`;
}).join('');

// ふだんの矢印（左上を向く）。となりに立つ緑は、これの左右の裏返し
export const YA = [[0, 0], [0, 17], [3.9, 13.3], [6.3, 19.1], [9, 18], [6.6, 12.2], [12, 12]];
const YAJ = t(...YA);
const yubi = (x, y, s, w = 3.4) => t([x, y + .9], [x + .9, y], [x + w - .9, y], [x + w, y + .9], [x + w, s], [x, s]);
const sasu = [yubi(-1.7, 0, 14), yubi(2.3, 7.4, 14), yubi(6.3, 8, 14), yubi(10.3, 9.2, 14), t([-1.7, 13], [13.7, 13], [13.7, 18], [10.9, 20.8], [10.9, 24.5], [.5, 24.5], [.5, 21.5], [-1.7, 19.3]), t([-1.7, 19.3], [-8, 13], [-5.6, 10.6], [-1.7, 14.5])];
const waku = (w, h, s = 1.6) => [hako(0, 0, w, h), nuki(s, s, w - 2 * s, h - 2 * s)];
const NAGA = 400;

export const KATACHI = {
  default: [YAJ],
  'context-menu': [YAJ, hako(11, 15.5, 17, 17), nuki(13.5, 19, 12, 2), nuki(13.5, 23, 12, 2), nuki(13.5, 27, 12, 2)],
  progress: [YAJ, ko(18.5, 19.5, 8, 5, -30, 270)],
  'all-scroll': [hako(-1.5, -1.5, 3, 3), ...[0, 90, 180, 270].flatMap(a => muki(ugoku([yajiri(5.5)], 0, -10.5), a))],
  crosshair: [hako(-NAGA, -.35, 2 * NAGA, .7), hako(-.35, -NAGA, .7, 2 * NAGA), hako(0, 0, 14, 9.6)],
  'zoom-out': [kagi(0, 0, 1, 1), kagi(32, 0, -1, 1), kagi(0, 19, 1, -1), kagi(32, 19, -1, -1), ...[0, 1, 2, 3].map(i => hako(7 + i * 5, 7, 3, 5))],
  help: [YAJ, ko(18, 4.6, 4.6, 1.6, 180, 450), hako(16.5, 7.6, 3, 4.2), hako(16.5, 13.4, 3, 3)],
  'zoom-in': [kagi(0, 0, 1, 1, 6), kagi(24, 0, -1, 1, 6), kagi(0, 16, 1, -1, 6), kagi(24, 16, -1, -1, 6), hako(5, 5, 14, 6)],
  alias: [...muki([yajiri(6.5)], 90), hako(-14, -1.5, 8.5, 3), ko(-14, 7, 8.5, 5.5, 180, 270), hako(-22.5, 6.9, 3, 9)],
  cell: [...waku(30, 13, 1.1), nuki(27.6, 10.6, 3.4, 3.4), hako(28.3, 11.3, 2.7, 2.7)],
  auto: [...ugoku([hako(-1.5, 0, 3, 24), hako(-5, 0, 10, 2.6), hako(-5, 21.4, 10, 2.6)], 5, 0), ...ugoku(sasu, 21, 0), ...ugoku([...waku(16, 11, 1.6)], 40, 6)],
  'col-resize': [hako(-.75, -NAGA, 1.5, 2 * NAGA), ...ugoku(muki([yajiri(5)], 90), 9, 0), ...ugoku(muki([yajiri(5)], 270), -9, 0)],
  'nesw-resize': ugoku([ryou(34)], 0, 0, 1, 45),
  'sw-resize': muki([ya(34, 15, 3.4)], 214.5),
  copy: [YAJ, hako(16, 14, 3, 11), hako(12, 18, 11, 3)],
  'ne-resize': [kagi(0, 0, -1, 1, 15), ...ugoku([ya(20)], -5, 5, 1, 45)],
  'se-resize': [kagi(0, 0, -1, -1, 15), ...ugoku([ya(20)], -5, -5, 1, 135)],
  'row-resize': [hako(-NAGA, -.75, 2 * NAGA, 1.5), ...ugoku([yajiri(5)], 0, -9), ...ugoku(muki([yajiri(5)], 180), 0, 9)],
  'ew-resize': [hako(0, -7, 3, 14), hako(33, -7, 3, 14), ...ugoku([ryou(27)], 31.5, 0, 1, 90)],
  text: [hako(-1.5, 0, 3, 19.1), hako(-5, 0, 10, 2.4), hako(-5, 16.7, 10, 2.4)],
  'vertical-text': [hako(0, -1.5, 24, 3), hako(0, -5, 2.4, 10), hako(21.6, -5, 2.4, 10)],
  wait: [t([-6, -9.5], [6, -9.5], [0, 0]), t([0, 0], [6, 9.5], [-6, 9.5])],
  'no-drop': [YAJ, en(18, 18, 7, 4.6), sen(14, 14, 22, 22, 2.4)],
  'ns-resize': [ryou(26)],
  move: [...ugoku([ryou(23, 11)], 0, -11.5), ...muki(ugoku([ryou(23, 11)], 0, -11.5), 90)],
  'n-resize': [hako(-9, 0, 18, 3), ...ugoku([ya(18)], 0, 4.4)],
  'e-resize': muki([hako(-9, 0, 18, 3), ...ugoku([ya(18)], 0, 4.4)], 90),
  'nwse-resize': muki([ryou(34)], -45),
  'not-allowed': [en(0, 0, 9.55, 6.55), sen(-5.6, -5.6, 5.6, 5.6, 3)],
  'w-resize': muki([hako(-9, 0, 18, 3), ...ugoku([ya(18)], 0, 4.4)], -90),
  's-resize': muki([hako(-9, 0, 18, 3), ...ugoku([ya(18)], 0, 4.4)], 180),
  grab: ugoku([yubi(0, 1.6, 13), yubi(4, 0, 13), yubi(8, .8, 13), yubi(12, 3.6, 13), t([0, 12], [15.4, 12], [15.4, 17], [12.6, 19.8], [12.6, 24], [2.2, 24], [2.2, 20.6], [0, 18.4]), t([0, 18.4], [-7.4, 11], [-5, 8.6], [0, 13.6])], 0, 0),
  grabbing: ugoku([yubi(0, 6.6, 13), yubi(4, 5.8, 13), yubi(8, 6.2, 13), yubi(12, 7.4, 13), t([0, 12], [15.4, 12], [15.4, 17], [12.6, 19.8], [12.6, 24], [2.2, 24], [2.2, 20.6], [0, 18.4]), t([0, 18.4], [-3.4, 15], [-3.4, 11.6], [0, 11.6])], 0, 0),
  'nw-resize': [kagi(0, 0, 1, 1, 15), ...ugoku([ya(20)], 5, 5, 1, -45)],
  pointer: sasu,
  none: [],
};
// ページと形。並びはメニューの順。x・y は置き場所の手直し（列・頭の高さの割合）、k は大きさの倍率、sx sy sk はスマホ
export const PAGE = {
  services: ['context-menu'], 'closing-improvement': ['progress'], 'jsox-ipo': ['crosshair'], 'ipo-preparation': ['zoom-out'], 'consolidated-closing': ['all-scroll'], 'internal-audit': ['help'], 'lease-accounting': ['alias'], 'outside-cfo': ['zoom-in'], 'fraud-investigation': ['col-resize'], aup: ['cell'], ai: ['auto'], online: ['nesw-resize'], osaka: ['sw-resize'],
  journal: ['vertical-text'], 'close-faster': ['wait'], 'closing-outsourcing': ['no-drop'], 'consolidation-package': ['ns-resize'], 'intercompany-balances': ['move'], 'subsidiary-closing': ['n-resize'], 'accounting-changes-2027': ['e-resize'], 'jsox-guide': ['nwse-resize'], 'jsox-outsourcing': ['not-allowed'], 'ipo-audit-prep': ['w-resize'], 'ipo-internal-control': ['s-resize'], 'sample-closing': ['grab'], 'sample-jsox': ['grabbing'],
  about: ['default'], profile: ['ne-resize'], office: ['copy'], news: ['nw-resize'],
  auditor: ['row-resize'], 'outside-auditor': ['ew-resize'], candidate: ['se-resize'],
  contact: ['text'], sitemap: ['pointer'], 404: ['none'],
};
// 1つの形を、小さな絵にする（一覧・印・メニュー用）。まわりの空きもそろえる
const HANI = {};
export function hani(na) { if (HANI[na]) return HANI[na]; let a = [1e9, 1e9, -1e9, -1e9]; const nobi = p => p.some(([x, y]) => Math.abs(x) > 100 || Math.abs(y) > 100); for (const q of KATACHI[na] || []) { const P = q.p ? (nobi(q.p) ? q.p.map(([x, y]) => [Math.max(-13, Math.min(13, x)), Math.max(-13, Math.min(13, y))]) : q.p) : [[q.c[0] - q.R, q.c[1] - q.R], [q.c[0] + q.R, q.c[1] + q.R]]; for (const [x, y] of P) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; } return HANI[na] = a[0] > a[2] ? [0, 0, 19, 19] : a; }
export function chiisai(na, cls = 'ko', o = {}) { const [x, y, X, Y] = hani(na), L = Math.max(X - x, Y - y) * (o.yoyuu || 1.04), cx = (x + X) / 2, cy = (y + Y) / 2; return `<svg class="${cls}" viewBox="${N(cx - L / 2)} ${N(cy - L / 2)} ${N(L)} ${N(L)}" aria-hidden="true" focusable="false"><path d="${d(KATACHI[na])}"/></svg>`; }
