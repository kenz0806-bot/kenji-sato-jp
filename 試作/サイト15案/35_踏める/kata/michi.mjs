// ページの値（本文の長さ・節の数・表の行数・語）から、そのページだけの絵を作る。
//   e(p, H)                 頭の絵の HTML（PC と スマホの2枚。止まった姿の SVG と、動かすための表）
//   ehtml(値, {id,class})   自分で組んだ表から、同じ形の HTML を作る（本文の中の図・トップの場面にも使える）
//   unten(o) ue(o) hito(o) tou(o) temoto(o)   眺めごとの組み。どれも {pc:{me,hyou}, sp:{me,hyou}, m, nagame} を返す
//   BASHO[名前] = (p, H, 既定) => 値          ページ専用の絵。下層の担当は、ここでなく kata/basho-gyoumu.mjs・kata/basho-yomu.mjs に書く
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const KOKO = path.dirname(fileURLToPath(import.meta.url)); createRequire(import.meta.url)('../js/michi.js');
export const M = globalThis.MICHI;
export const JI = JSON.parse(fs.readFileSync(path.join(KOKO, 'jikata.json'), 'utf8'));   // 字の形（Noto Sans JP 900）。足りない字は kata/jikata.py で足す
// 路面に寝かせる語。そのページの本文に、本当にある2〜5字だけ
export const GO = { services: '決算', 'closing-improvement': '同じ手順', 'consolidated-closing': 'たどれる', 'jsox-ipo': '統制', 'ipo-preparation': '逆算', 'internal-audit': '計画', 'lease-accounting': '契約', 'outside-cfo': '判断', 'fraud-investigation': '事実', aup: '手続', ai: '確かめる', online: '全国', osaka: '大阪', contact: '一文', about: '助かった', profile: '約9年', office: '京都', candidate: '監査役', auditor: '独立', 'outside-auditor': '就任', journal: '代表', 'close-faster': '受領日', 'closing-outsourcing': '受け渡し', 'consolidation-package': '金額', 'intercompany-balances': '残高差', 'subsidiary-closing': '順番', 'accounting-changes-2027': '4月', 'jsox-guide': '評価範囲', 'jsox-outsourcing': '責任', 'ipo-audit-prep': '監査証明', 'ipo-internal-control': '流れ', 'sample-closing': '期限', 'sample-jsox': '課題', news: '更新', sitemap: '一覧', 404: '' };
const NAGAME = { gyoumu: 'unten', soudan: 'unten', nashi: 'unten', note: 'ue', 'note-ichiran': 'ue', 'gyoumu-ichiran': 'ue', shirase: 'ue', chizu: 'ue', mihon: 'temoto', hito: 'hito', kansayaku: 'tou', jimusho: 'ue' };
const KOBETSU = { about: 'hito', candidate: 'hito', 'jsox-ipo': 'ue' };
export const nagame = p => KOBETSU[p.name] || NAGAME[p.shurui] || 'ue';
export const metoru = p => p.jisuu / 100;
const kazoeru = x => { let n = 0; JSON.stringify(x, (k, v) => { if (typeof v === 'string' && /^(html|title|t|q|dt|dd|sub|tag|v|k|note|caption|label)$/.test(k)) n += v.replace(/<[^>]+>|\s/g, '').length; return v; }); return n; };
// 節の切れ目を、止まる線から逆に測った距離（m）で返す。[0, …, 全長]
export function setsuSen(p) { const L = (p.sections || []).map(s => Math.max(20, kazoeru([s.title, s.blocks, s.children]))), z = L.reduce((a, b) => a + b, 0) || 1, m = metoru(p), o = [0]; let n = 0; for (const x of [...L].reverse()) { n += x; o.push(n / z * m); } return o; }
const r2 = n => Math.round(n * 100) / 100;
const semaku = (x) => JSON.parse(JSON.stringify(x, (k, v) => typeof v === 'number' ? r2(v) : v));

// ── 運転席（目の高さ1.2m）。足もとに白い線、その先に節の数だけ線が続く ──
export function unten(o) {
  const m = o.m, sen = o.sen || [0], tsukuru = (me, haba, naka, ji) => {
    const h = [], y = haba / 2, oku = 420, L0 = o.ji ? .4 + ji / [...o.ji].length * (o.tate || 6) + 1.1 : 3, x1 = sen.find(x => x > 0) || m, tsuzuki = x => !x ? 0 : L0 + (x - x1) * Math.max(.4, (m - L0) / Math.max(1, m - x1)), futo = d => Math.max(.3, 1.5 * (d + 4.15) ** 2 / (me.fy * 1.2));
    h.push({ k: 'm', p: [[-400, -4], [-400, oku], [400, oku], [400, -4]], c: 'url(#g-michi)' });
    for (const x of sen.map(tsuzuki)) h.push({ k: 's', p: [[naka - y, x + futo(x) / 2], [naka + y, x + futo(x) / 2]], w: futo(x) });
    for (const s of [-1, 1]) h.push({ k: 'm', p: [[naka + s * (y + .13), -4], [naka + s * (y + .13), oku], [naka + s * (y + .34), oku], [naka + s * y, 30], [naka + s * y, -4]], c: 'shiro' });
    if (o.hoka) h.push(...o.hoka(me));
    if (o.ji) h.push({ k: 'j', t: o.ji, x: naka - ji / 2, y: .4, w: ji, tate: o.tate || 6 });
    return h;
  };
  const pc = M.unten(1440, 306, { hy: 0, te: 246, cx: 805, fx: 1150 }), sp = M.unten(390, 226, { hy: 0, te: 176, cx: 285, fx: 640 });   // 絵の上の端が、水平線。空と題は、その上のHTML
  if (o.takasa) for (const me of [pc, sp]) { me.y *= o.takasa / me.takasa; me.takasa = o.takasa; }
  return { nagame: o.nagame || 'unten', m, pc: { me: pc, hyou: tsukuru(pc, 3.96, -.371, 3.7) }, sp: { me: sp, hyou: tsukuru(sp, 2.52, -.579, 2.237) }, bon: o.bon !== false };
}
// ── 人の目（1.6m）。車を降りて、同じコースに立つ ──
export const hito = o => unten({ ...o, takasa: 1.6, bon: false, nagame: 'hito' });
// ── 真上から。広い舗装に巨大な白い字、その手前を1本の道 ──
export function ue(o) {
  const m = o.m, sen = o.sen || [0, m], r = o.tane || (() => .5), tsukuru = (w, h, haba, k, y0, ji, jy) => {
    const me = M.ue(w, h, { x0: 0, x1: w / k, y0: 0 }), H = [], Y = (h - y0) / k, X = (w - haba) / k, mw = o.michihaba || 4.6, ma = (o.magari === undefined ? (r() - .5) * 2 : o.magari) * 1.1, hashi = [];
    for (let i = -4; i <= 40; i++) { const x = (w / k + 8) * i / 36 - 4; hashi.push([x, Y + ma * Math.sin((x - X) / (w / k) * 3.1)]); }
    const made = hashi.filter(q => q[0] < X); made.push([X, Y]); const hidari = [[-m, made[0][1]], ...made];
    for (let x = X % 4 - 4; x < w / k + 4; x += 4) H.push({ k: 's', p: [[x, -1], [x, h / k + 1]], w: 1.2 / k, c: 'koi' });      // 舗装の継ぎ目（4mおき）
    if (o.ji) { const n = [...o.ji].length, jw = Math.min(ji, n * Math.min(jy.d, y0 - (mw / 2 + Math.abs(ma)) * k - jy.y - 16)), migi = o.migi === undefined ? r() > .42 : o.migi; H.push({ k: 'j', t: o.ji, x: (migi ? w - haba - jw : haba) / k, y: (h - jy.y - jw / n) / k, w: jw / k, tate: 1, c: 'shiro' }); }
    H.push({ k: 's', p: hashi, w: mw, c: 'michi2' }); for (const s of [-1, 1]) H.push({ k: 's', p: hashi.map(q => [q[0], q[1] + s * mw / 2]), w: Math.max(.13, 2.4 / k) });
    sen.forEach((x, i) => { if (!i || x > (X + 2)) return; const q = M.soko(hidari, x); H.push({ k: 's', p: [[q.x, q.y - mw / 2], [q.x, q.y + mw / 2]], w: Math.max(.18, 3 / k) }); });
    H.push({ k: 'h', p: hidari, m, w: 1.9, c: 1, ato: Math.max(1.5, k * .09), yoko: mw * .62, fuchi: 1.6 });
    H.push({ k: 's', p: [[X + .22, Y - mw / 2], [X + .22, Y + mw / 2]], w: .44 }); if (o.hoka) H.push(...o.hoka(me, { X, Y, k, w, h, hidari }));
    return { me, hyou: H };
  };
  const k = Math.min(34, Math.max(17, 1296 / m)), ks = Math.min(22, Math.max(13, 350 / m));
  return { nagame: 'ue', m, pc: tsukuru(1440, 440, 72, k, 352, 1296, { y: 34, d: 208 }), sp: tsukuru(390, 340, 20, ks, 270, 350, { y: 26, d: 150 }) };
}
// ── コースの全体（m）── 下層の頭の絵は、みんな、この1枚の地図の一部を、ちがう高さから見たもの。sitemap と、塔の眺めで使う
const { yumi, haba: H2 } = M, maru = (x0, y0, x1, y1, r) => [...yumi(x1 - r, y0 + r, r, -90, 0, 9), ...yumi(x1 - r, y1 - r, r, 0, 90, 9), ...yumi(x0 + r, y1 - r, r, 90, 180, 9), ...yumi(x0 + r, y0 + r, r, 180, 270, 9), [x1 - r, y0]];
export function kosu() {
  const o = [], michi = (p, w) => { o.push({ k: 's', p, w, c: 'michi2' }); }, fuchi = (p, w, f) => { const h = H2(p, w), n = p.length; o.push({ k: 's', p: h.slice(0, n), w: f || .5 }, { k: 's', p: h.slice(n), w: f || .5 }); };
  const mawari = maru(-46, 2, 46, 58, 17), naka = [[-46, 30], [46, 30]], tate = [[8, 2], [8, 58]], L = [[mawari, 7], [naka, 5.4], [tate, 5.4]];
  for (const [p, w] of L) fuchi(p, w); for (const [p, w] of L) michi(p, w - .5);
  for (let i = 0; i < 4; i++) { o.push({ k: 's', p: [[-34 + i * 9, 36], [-34 + i * 9, 51]], w: 2.2, c: 'shiro' }); o.push({ k: 's', p: [[-35, 37 + i * 4.4], [-6, 37 + i * 4.4]], w: 1.7, c: 'shiro' }); }   // 碁盤の目（京都）
  for (let i = 0; i <= 9; i++) o.push({ k: 's', p: [[-33 + i * 3.1, 10], [-33 + i * 3.1, 19]], w: .34 }); o.push({ k: 's', p: [[-33.2, 19], [-5, 19]], w: .4 });     // 駐車の区画
  o.push({ k: 's', p: yumi(27, 44, 6.5, 0, 360, 30), w: 3.2, c: 'shiro' }, { k: 's', p: yumi(27, 44, 6.5, 0, 360, 30), w: 2.5, c: 'michi2' });                       // 旋回路
  for (const [x, y, t] of [[-20, 30, 1], [-6, 30, 1], [22, 30, 1], [36, 30, 1], [8, 14, 0], [8, 48, 0], [46, 24, 0], [-46, 40, 0]]) o.push({ k: 's', p: t ? [[x, y - 2.6], [x, y + 2.6]] : [[x - 2.8, y], [x + 2.8, y]], w: .9 });
  for (let i = 0; i < 9; i++) o.push({ k: 's', p: [[16 + i * 2.6, 8.4], [16 + i * 2.6, 9 + (i + 2) * 1.05]], w: 1.2, c: 'shiro' });                                   // 長さのちがう車線
  return o;
}
// ── 塔の上から。車に乗らず、コースの外から、全体を見る。桜色は出さない ──
export function tou(o) {
  const tsukuru = (w, h, f, cx, cy, u, x, y, z) => { const me = M.tou(w, h, { takasa: z, utsu: u, f, cx, cy, x, y }), H = [{ k: 'm', p: [[-300, -60], [-300, 400], [300, 400], [300, -60]], c: 'url(#g-michi)' }, ...kosu()]; if (o.ji) H.push({ k: 'j', t: o.ji, x: 14, y: 36, w: 27, tate: 1, c: 'ji' }); if (o.hoka) H.push(...o.hoka(me)); return { me, hyou: H.filter(e => !o.nozoku || !o.nozoku(e)) }; };
  return { nagame: 'tou', m: o.m, pc: tsukuru(1440, 440, 900, 720, 210, 36, 0, -42, 52), sp: tsukuru(390, 340, 330, 195, 160, 44, 4, -34, 56) };
}
// ── 手もと（3m）。白い線が、そのまま表の罫線になる ──
export function temoto(o) {
  const n = Math.max(3, o.gyou || 8), tsukuru = (w, h, f, retsu, cy) => {
    const me = M.tou(w, h, { takasa: 3, utsu: 52, f, cx: w * .5, cy, y: -2.1 }), H = [{ k: 'm', p: [[-30, -2], [-30, 40], [30, 40], [30, -2]], c: 'url(#g-michi)' }], g = .62, W = retsu * 1.5, x0 = -W / 2;
    for (let i = 0; i <= n; i++) H.push({ k: 's', p: [[x0, i * g], [x0 + W, i * g]], w: i === n ? .09 : .045 }); for (let i = 0; i <= retsu; i++) H.push({ k: 's', p: [[x0 + i * 1.5, 0], [x0 + i * 1.5, n * g]], w: i && i < retsu ? .035 : .07 });
    if (o.ji) H.push({ k: 'j', t: o.ji, x: x0 + .16, y: g * .06, w: 1.18, tate: 1.0 }); if (o.hoka) H.push(...o.hoka(me, { g, x0, W, n })); return { me, hyou: H };
  };
  return { nagame: 'temoto', m: o.m, pc: tsukuru(1440, 440, 760, 5, 210), sp: tsukuru(390, 340, 420, 3, 170) };
}
// ── HTML ──
const katachi = v => { const s = new Set(); for (const x of ['pc', 'sp']) for (const e of v[x].hyou) if (e.k === 'j') for (const c of e.t) s.add(c); return Object.fromEntries([...s].filter(c => JI[c]).map(c => [c, JI[c]])); };
const GRA = '<defs><linearGradient id="g-michi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#B4DCCB"/><stop offset=".5" stop-color="#C3E3D5"/><stop offset="1" stop-color="#DDF0E7"/></linearGradient>' + [[1, 70], [2, 140], [3, 256]].map(([n, w]) => `<pattern id="t${n}" width="${w}" height="${w}" patternUnits="userSpaceOnUse"><image href="img/tsubu.webp" width="${w}" height="${w}"/></pattern>`).join('') + '</defs>';
export function ehtml(v, o = {}) {
  const J = katachi(v), bon = v.bon ? { pc: `<image class="e-bon" href="img/bonnet-yoko.webp" x="0" y="242" width="1440" height="96" preserveAspectRatio="none"/>`, sp: `<image class="e-bon" href="img/bonnet-tate.webp" x="0" y="173" width="390" height="62" preserveAspectRatio="none"/>` } : { pc: '', sp: '' };
  const maru = semaku({ nagame: v.nagame, m: v.m, pc: v.pc, sp: v.sp });
  const na = x => s => x === 'pc' && !o.id ? s : s.replace(/(id="|url\(#)(g-michi|t[123])/g, `$1$2${x}${o.id || ''}`), e1 = x => na(x)(`<svg class="e-${x}" viewBox="0 0 ${v[x].me.w} ${v[x].me.h}" preserveAspectRatio="xMidYMid slice" focusable="false">${GRA}<g>${M.egaku(maru[x].hyou, maru[x].me, undefined, J)}</g>${bon[x]}</svg>`);
  return `<div class="e e-${v.nagame}${o.class ? ' ' + o.class : ''}"${o.id ? ` id="${o.id}"` : ''}${o.setsumei ? ` role="img" aria-label="${o.setsumei}"` : ' aria-hidden="true"'}>${e1('pc')}${e1('sp')}${o.ugokanai ? '' : `<script type="application/json">${JSON.stringify({ ...maru, ji: J, na: o.id || '' }).replace(/</g, '\\u003c')}</script>`}</div>`;
}
const yomikomu = async f => { try { return (await import(f + '?t=' + Date.now())).BASHO || {}; } catch (e) { if (!/Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e))) console.error(f, e); return {}; } };
export const kitei = (p, H) => { const o = { m: metoru(p), sen: setsuSen(p), ji: GO[p.name], tane: H.tane(p.name), gyou: 8 }; return { unten, ue, hito, tou, temoto }[nagame(p)](o); };
let BASHO = null; export async function junbi() { BASHO = { ...await yomikomu('./basho-gyoumu.mjs'), ...await yomikomu('./basho-yomu.mjs') }; }
await junbi();
export function e(p, H, o) { const f = BASHO[p.name]; return ehtml(f ? f(p, H, x => kitei(p, H)) : kitei(p, H), o); }
