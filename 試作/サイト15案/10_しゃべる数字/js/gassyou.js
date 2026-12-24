// 12台の集合写真。奥行きのある書き割りとして canvas に描き、1台ずつ、数字を言葉に変える。
//
//   import { gassyou, DAI, NARABI } from './gassyou.js';
//   const g = gassyou(canvas, { basho: () => ({ W, H, x, y, k, ue }), narabi: () => NARABI.pc, yuka: ctx => {} });
//     basho … 描く面の大きさ W×H、並びの左上 x,y と倍率 k（すべて画面の px）、ue は上の余白。
//             yoru は、はじめに寄ったときの数字の [中心x, 中心y, 高さ, 幅の上限]
//     yuka  … 電卓のあとに描く床（省ける）
//   g.resize()       … 大きさが変わったとき
//   g.tick(dt)       … dt 秒ぶん進めて描く。まだ動くなら true
//   g.hajime()       … 45 に寄った所から始めて、引いて、まわりが笑って、12台が順にしゃべる
//   g.hikuMade()     … 引きはじめるまでの秒。引きはじめたあとは、負の数
//   g.mae(i)         … i 番を前へ出して、しゃべらせる（-1 で全員もどる）。言い終わると、まわりが小さく笑う
//   g.warau(o)       … 笑う。o.nozoku 笑わない1台、o.n 拍の数、o.tsuyo 強さ
//   g.osu(i, on)     … 押している
//   g.ataru(x, y)    … その点にいる電卓の番号。輪郭の外なら -1
//   g.waku(i)        … i 番がいま占めている四角 {x,y,w,h}
//   g.dispose()
import { dentaku, gaso, kumi, MADO, SUMI } from './dentaku.js';
import { MOJI } from './moji.js';

// しゃべる順。先頭が、はじめに寄っている1台
export const DAI = [
  { suji: '45', kata: 'takujou', iro: 'momo', kotoba: '決算短信は、|期末から|45日以内が|目安。' },
  { suji: '41', kata: 'tape', iro: 'sora', kotoba: '見本のB社は、|期末から41日で|決算短信。|前期は44日。' },
  { suji: '5%', kata: 'futaori', iro: 'sumi', kotoba: '増減の理由を|書く基準は、|税引前利益の|5%などを|出発点に。' },
  { suji: '8', kata: 'ookagi', iro: 'fuji', kotoba: '見本のA社で|見つけた|課題は、|8件。' },
  { suji: '20', kata: 'nefuda', iro: 'mint', kotoba: '期末や監査の前に|確かめる、|20項目。' },
  { suji: '27', kata: 'reji', iro: 'mint', kotoba: '公認会計士法|第27条。|守秘義務を|負っています。' },
  { suji: '3', kata: 'kaisatsu', iro: 'fuji', kotoba: '上場準備は、|N-3期から。' },
  { suji: '9', kata: 'sumaho', iro: 'momo', kotoba: 'PwC Japan|有限責任|監査法人に、|約9年。' },
  { suji: '40449', kata: 'meishi', iro: 'kami', kotoba: '公認会計士の|登録番号。' },
  { suji: '10', kata: 'pen', iro: 'sumi', kotoba: '代表ノートは、|10本。' },
  { suji: '60', kata: 'tokei', iro: 'sora', kotoba: '初回の|ご相談は、|30〜60分。' },
  { suji: '1', kata: 'maru', iro: 'kami', kotoba: '一文でも|構いません。' },
];

// 並び。x,y は足もとのまん中、s は大きさ、r は傾き（度）、oku は奥行き（1 がいちばん手前）
export const NARABI = {
  pc: { w: 1300, h: 470, o: [
    { x: 470, y: 468, s: .80, r: 0, oku: 1 },
    { x: 150, y: 430, s: .62, r: 0, oku: 1.34 },
    { x: 868, y: 466, s: .62, r: 0, oku: 1.1 },
    { x: 24, y: 238, s: .34, r: 0, oku: 2.9 },
    { x: 884, y: 196, s: .42, r: 0, oku: 2.6 },
    { x: 1110, y: 430, s: .60, r: 0, oku: 1.36 },
    { x: 1150, y: 474, s: .50, r: 0, oku: 1.04 },
    { x: 706, y: 420, s: .50, r: 0, oku: 1.6 },
    { x: 92, y: 474, s: .54, r: 0, oku: 1.06 },
    { x: 270, y: 384, s: .46, r: 3, oku: 1.9 },
    { x: 800, y: 330, s: .38, r: 0, oku: 2.1 },
    { x: 1268, y: 300, s: .2, r: 0, oku: 4 },
  ] },
  sp: { w: 350, h: 404, o: [
    { x: 178, y: 396, s: .47, r: 0, oku: 1 },
    { x: 50, y: 210, s: .28, r: 0, oku: 2.2 },
    { x: 288, y: 160, s: .255, r: 0, oku: 1.9 },
    { x: 27, y: 312, s: .205, r: 0, oku: 1.7 },
    { x: 302, y: 76, s: .175, r: 0, oku: 3.2 },
    { x: 316, y: 334, s: .27, r: 0, oku: 1.4 },
    { x: 288, y: 404, s: .21, r: 0, oku: .97 },
    { x: 176, y: 198, s: .25, r: 0, oku: 2.4 },
    { x: 43, y: 403, s: .24, r: 0, oku: 1.04 },
    { x: 124, y: 190, s: .175, r: 4, oku: 2.6 },
    { x: 230, y: 116, s: .165, r: 0, oku: 2.9 },
    { x: 8, y: 104, s: .115, r: 0, oku: 4 },
  ] },
};

const PAD = 14, HAKU = .19, KABE = '#DDBB1E', MA = [.46, .4, .35, .3, .26, .22, .2, .18, .16, .62];   // MA … 次の1台がしゃべりだすまでの秒

// ── 窓の言葉：16×16 の点の字を、横につないで1つの形にする
const hankaku = c => /[ -~]/.test(c);
function ten(p, c, ox, oy, kaiten) {
  const h = MOJI[c]; if (!h) return;
  const at = (x, y) => parseInt(h.substr(y * 4, 4), 16) >> (15 - x) & 1, g = kaiten ? (x, y) => at(y, 15 - x) : at;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { if (!g(x, y)) continue; let n = 1; while (x + n < 16 && g(x + n, y)) n++; p.rect(ox + x - .03, oy + y - .03, n + .06, 1.06); x += n; }
}
function gyouYoko(s) { const p = new Path2D(); let x = 0; for (const c of s) { ten(p, c, x, 0); x += hankaku(c) ? 8 : 16; } return { p, naga: x }; }
function gyouTate(s) {
  const p = new Path2D(), a = [...s]; let y = 0;
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    if (hankaku(c) && a[i + 1] && hankaku(a[i + 1])) { ten(p, c, 0, y); ten(p, a[++i], 8, y); y += 16; }          // 2けたの数字は、横に並べて1字ぶん
    else if (/[、。]/.test(c)) { ten(p, c, 10, y - 10); y += 16; }
    else { ten(p, c, hankaku(c) ? 4 : 0, y, c === 'ー'); y += 16; }
  }
  return { p, naga: y };
}
function kotobaKumu(d, kotoba) {
  const m = d.mado, q = kumi(kotoba, m, { tate: m.tate }), f = q.f, n = q.gyou.length, haba = (n * 1.16 - .16) * f;
  const G = q.gyou.map((s, i) => {
    const g = m.tate ? gyouTate(s) : gyouYoko(s), u = f / 16, w = g.naga * u - (/[、。]$/.test(s) ? f * .5 : 0);
    return m.tate ? { ...g, x: m.x + (m.w + haba) / 2 - f - i * f * 1.16, y: m.y + Math.max(f * .3, (m.h - Math.max(...q.gyou.map(z => [...z].length)) * f) / 2) } : { ...g, x: m.x + (m.w - w) / 2, y: m.y + (m.h - haba) / 2 + i * f * 1.16 };
  });
  return { f, G, zen: G.reduce((a, g) => a + g.naga, 0), tate: !!m.tate };
}

export function gassyou(canvas, { basho, narabi, yuka }) {
  const ctx = canvas.getContext('2d'); let B, N, dpr = 1, O = [], V = [0, 0], toki = 0, yotei = [], maeNo = -1, ugoku = true;
  const cam = { d: 0, v: 0, d0: 0, yuku: false }, me = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };

  // 桁ごとに、画素を全部つないだ形。横の窓は右の桁から、縦の窓は上の桁から
  const ketaGoto = (G, tate) => { const M = new Map(); for (const g of G) if (/^[a-g]$/.test(g.na)) M.set(g.keta, (M.get(g.keta) || '') + g.d); return [...M].sort((a, b) => tate ? a[0] - b[0] : b[0] - a[0]).map(q => new Path2D(q[1])); };
  // 1台ぶんの形を用意する（大きさに関係しない）
  const mk = (def, i) => {
    const d = dentaku(def), mai = [];
    for (const s of d.sou) {
      const L = { soto: s.soto.length ? new Path2D(s.soto.join('')) : null, op: s.op.map(o => ({ ...o, p: new Path2D(o.d) })) }, ug = /^(ikm|kami|fuda|kado|nokku|tobira[hm])$/.test(s.na) ? s.na : '';
      const e = mai[mai.length - 1]; if (!ug && e && !e.ug) e.L.push(L); else mai.push({ ug, a: s.a || 0, L: [L] });
    }
    const G = gaso(def.suji, d.mado, { tate: d.mado.tate }), on = G.filter(g => g.on).sort((a, b) => a.keta - b.keta), kie = new Path2D(G.filter(g => !g.on).map(g => g.d).join('')), kage = new Path2D(on.map(g => g.d).join(''));
    const rin = new Path2D(d.sou.map(s => s.soto.join('')).join(''));
    return { i, def, d, mai, G: { w: G.w, h: G.h, cx: G.x + G.w / 2 - (G.okuri || 0) * (def.suji.length - 1) / 2, on: on.map(g => new Path2D(g.d)), kie, kage }, koto: kotobaKumu(d, def.kotoba), rin, iro: MADO[d.mado.shu], keta: ketaGoto(G, d.mado.tate), bu: (mai.find(m => m.ug && m.ug !== 'ikm') || { ug: '' }).ug,
      w: -1, wn: 0, wt: 0, m: 0, mv: 0, mt: 0, n: 0, nv: 0, nt: 0, h: 0, hv: 0, o: 0, ov: 0, ot: 0, b: 0, bv: 0, bt: 0, mode: 'kazu', t: 0 };
  };
  O = DAI.map(mk);

  // ── 場所
  function resize() {
    B = basho(); N = narabi(); dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(B.W * dpr); canvas.height = Math.round(B.H * dpr);
    O.forEach((o, i) => {
      const p = N.o[i]; o.p = p; o.X = B.x + p.x * B.k; o.Y = B.y + p.y * B.k; o.S = p.s * B.k; o.R = p.r * Math.PI / 180;
      o.M = new DOMMatrix().translate(o.X, o.Y).rotate(p.r).scale(o.S).translate(-o.d.w / 2, -o.d.h); o.Mi = o.M.inverse();
      const yomeru = Math.max(1.16, (B.W < 700 ? 15 : 16) / (o.koto.f * o.S)), shita = B.y + N.h * B.k + 10, takaMax = (shita - B.ue - 8) / (o.d.h * o.S), habaMax = (B.W - 24) / (o.d.w * o.S);
      o.z = Math.max(1.06, Math.min(yomeru, takaMax, habaMax));
      const w = o.d.w * o.S * o.z / 2, h = o.d.h * o.S * o.z; o.ox = Math.max(12 + w, Math.min(B.W - 12 - w, o.X)) - o.X; o.oy = Math.max(B.ue + 8 + h, Math.min(shita, o.Y + (o.z - 1) * 10)) - o.Y;
      o.mai.forEach(m => { m.bmp = null; }); o.hami = 90; o.q = null;
    }); kaita = false;
    // はじめに寄る倍率と、消える点
    const a = O[0], g = a.G, m = a.d.mado, T = B.yoru, Z = Math.min(T[2] / g.h, T[3] / (g.w * 2.34)) / a.S, c = a.M.transformPoint(new DOMPoint(g.cx, m.y + m.h / 2));
    cam.d0 = 1 - 1 / Z; V = [(c.x * Z - T[0]) / (Z - 1), (c.y * Z - T[1]) / (Z - 1)]; ugoku = true;
  }

  // 書き割りの奥行きと、前へ出る動きを合わせた、いまの置き方
  function okikata(o) {
    const f = o.p.oku / Math.max(.02, o.p.oku - cam.d), z = 1 + (o.z - 1) * o.m + .1 * o.n, hz = 1 + o.h * .1, S = o.S * z * f * hz;
    const px = me.x * 15 / o.p.oku * (1 - Math.min(1, Math.max(0, o.m))), py = me.y * 7 / o.p.oku * (1 - Math.min(1, Math.max(0, o.m)));
    const q = o.w < 0 ? 0 : o.w / HAKU, w = o.w < 0 ? 0 : o.wt * Math.max(0, 1 - q / (o.wn + .8)) ** .7, yure = Math.sin(Math.PI * q) * w, hane = Math.abs(yure);
    const X = V[0] + (o.X + o.ox * o.m + px - V[0]) * f, Y = V[1] + (o.Y + o.oy * o.m - o.d.h * o.S * (.045 * o.n + .034 * hane) + py - V[1]) * f;
    return new DOMMatrix().translate(X, Y).rotate(o.p.r * (1 - .7 * Math.max(0, Math.min(1, o.m))) + o.h * (o.i % 2 ? 1.6 : -1.6) + yure * (o.i % 2 ? 1.7 : -1.7)).scale(S * (1 + .014 * o.o - .012 * (hane - w * .5)), S * (1 - .028 * o.o + .03 * (hane - w * .5))).translate(-o.d.w / 2, -o.d.h);
  }

  // ── 描く
  function souKaku(c, L) {
    c.lineJoin = c.lineCap = 'round';
    for (const s of L) {
      if (s.soto) { c.fillStyle = c.strokeStyle = SUMI; c.lineWidth = 12; c.setLineDash([]); c.stroke(s.soto); c.fill(s.soto); }
      for (const o of s.op) { if (o.c) { c.fillStyle = o.c; c.fill(o.p); } if (o.s) { c.strokeStyle = o.s; c.lineWidth = o.w; c.setLineDash(o.dash || []); c.stroke(o.p); } }
    }
    c.setLineDash([]);
  }
  // 止まった姿を、画面の点にぴったり合わせて焼いておく
  function yaku(o, m) {
    const w = o.d.w, h = o.d.h, Q = [[-PAD, -PAD], [w + PAD, -PAD], [w + PAD, h + PAD], [-PAD, h + PAD]].map(([x, y]) => o.M.transformPoint(new DOMPoint(x, y)));
    const x0 = Math.floor(Math.min(...Q.map(q => q.x)) * dpr), y0 = Math.floor(Math.min(...Q.map(q => q.y)) * dpr), x1 = Math.ceil(Math.max(...Q.map(q => q.x)) * dpr), y1 = Math.ceil(Math.max(...Q.map(q => q.y)) * dpr);
    const e = document.createElement('canvas'); e.width = x1 - x0; e.height = y1 - y0; const c = e.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, -x0, -y0); const t = o.M; c.transform(t.a, t.b, t.c, t.d, t.e, t.f); souKaku(c, m.L); m.bmp = { e, x: x0 / dpr, y: y0 / dpr, w: e.width / dpr, h: e.height / dpr };
  }
  const oku = t => ctx.setTransform(dpr * t.a, dpr * t.b, dpr * t.c, dpr * t.d, dpr * t.e, dpr * t.f);
  // 動く部品が、いまどれだけずれているか。b は 0（だまっている）〜 1（しゃべっている）
  const ZURE = { kami: b => [0, 34 * (1 - b)], fuda: b => [0, 44 * (1 - b)], kado: b => [0, -40 * (1 - b)], nokku: b => [0, 22 * b], tobirah: b => [-54 * b, 0], tobiram: b => [54 * b, 0] };
  const buhin = (o, m) => new DOMMatrix().translate(...(m.ug === 'ikm' ? [0, m.a * .72 * o.o] : ZURE[m.ug](o.b)));
  function mado(o, T, tsubu) {
    const m = o.d.mado, c = o.iro, G = o.G, K = o.koto; oku(T);
    let n = G.on.length, koto = 0;
    if (o.mode === 'kieru') n = Math.min(G.on.length, Math.max(0, G.on.length - Math.floor(o.t / o.te))); else if (o.mode === 'ten') n = Math.min(G.on.length, Math.floor(o.t / .022)); else if (o.mode !== 'kazu') { n = 0; koto = o.mode === 'tsuku' ? Math.min(1, o.t / o.ts) : o.mode === 'modoru' ? 1 - Math.min(1, o.t / .16) : 1; }
    if (o.mode === 'kazu' || o.mode === 'kieru' || o.mode === 'ten') {
      ctx.fillStyle = c.kie; ctx.fill(G.kie); for (let i = 0; i < G.on.length - n; i++) ctx.fill(G.on[i]);
      if (c.kage && n) { ctx.save(); ctx.translate(G.w * .05, G.w * .06); ctx.fillStyle = c.kage; for (let i = G.on.length - n; i < G.on.length; i++) ctx.fill(G.on[i]); ctx.restore(); }
      ctx.fillStyle = c.ten; for (let i = G.on.length - n; i < G.on.length; i++) ctx.fill(G.on[i]);
      if (o.w >= 0 && o.w < o.wn * HAKU) for (let i = 0, k = Math.min(o.keta.length, 1 + Math.floor(o.w / HAKU)); i < k; i++) { if (c.kage) { ctx.save(); ctx.translate(G.w * .05, G.w * .06); ctx.fillStyle = c.kage; ctx.fill(o.keta[i]); ctx.restore(); ctx.fillStyle = c.ten; } ctx.fill(o.keta[i]); }
      return;
    }
    const u = K.f / 16; let aru = Math.round(koto * K.zen / 2) * 2;
    if (tsubu * u > 2.6) masume(m, u, K, c.kie, 0);
    ctx.fillStyle = c.ten;
    for (const g of K.G) {
      if (aru <= 0) break; ctx.save(); ctx.translate(g.x, g.y); ctx.scale(u, u);
      if (aru < g.naga) { ctx.beginPath(); K.tate ? ctx.rect(-2, -12, 30, aru + 12) : ctx.rect(-1, -1, aru + 1, 18); ctx.clip(); }
      if (c.kage && tsubu * u > 2.6) { ctx.fillStyle = c.kage; ctx.translate(.4, .5); ctx.fill(g.p); ctx.translate(-.4, -.5); ctx.fillStyle = c.ten; }
      ctx.fill(g.p); ctx.restore(); aru -= g.naga;
    }
    if (tsubu * u > 2.6) masume(m, u, K, c.ji, 1);
  }
  // 近くで見たときの、点のます目。0＝消えた点、1＝点と点のあいだ
  let masu = null;
  function masume(m, u, K, iro, dore) {
    if (!masu) masu = {};
    const k = iro + dore; if (!masu[k]) { const e = document.createElement('canvas'); e.width = e.height = 16; const c = e.getContext('2d'); c.fillStyle = iro; if (dore) { c.fillRect(0, 0, 16, 1); c.fillRect(0, 0, 1, 16); c.fillRect(0, 15, 16, 1); c.fillRect(15, 0, 1, 16); } else c.fillRect(1, 1, 14, 14); masu[k] = ctx.createPattern(e, 'repeat'); }
    ctx.save(); ctx.fillStyle = masu[k]; masu[k].setTransform(new DOMMatrix().scale(1 / 16));
    for (const g of K.G) { ctx.save(); const x = Math.ceil((g.x - m.x - 3) / u), w = Math.floor((m.w - 6) / u); ctx.translate(g.x, g.y); ctx.scale(u, u); ctx.fillRect(-x, 0, w, 16); ctx.restore(); }
    ctx.restore();
  }
  function ichidai(o, K) {
    const T = o.T, a = Math.hypot(T.a, T.b), chikai = a / o.S, H = hiroi(o, T); if (H[0] > K[2] || H[1] > K[3] || H[2] < K[0] || H[3] < K[1]) return;
    const kan = Math.abs(chikai - 1) < .004 && Math.abs(T.e - o.M.e) < .3 && Math.abs(T.f - o.M.f) < .3 && Math.abs(o.o) < .02 && Math.abs(o.h) < .02;
    for (const m of o.mai) {
      let t = T; if (m.ug) t = T.multiply(buhin(o, m));
      const kiru = m.ug === 'kami'; if (kiru) { ctx.save(); oku(T); ctx.beginPath(); ctx.rect(-20, -60, o.d.w + 40, 60 + 287); ctx.clip(); }
      if (chikai > 1.3) { oku(t); souKaku(ctx, m.L); }
      else { if (!m.bmp) yaku(o, m); const r = kan && !m.ug ? new DOMMatrix() : t.multiply(o.Mi), b = m.bmp; oku(r); ctx.drawImage(b.e, b.x, b.y, b.w, b.h); }
      if (kiru) ctx.restore();
    }
    if (cam.d && !o.i) hirogaru(o, T); mado(o, T, a);
  }
  // 寄っているあいだは、窓が画面の外まで続いている。引くと、枠が外から入ってきて、もとの窓に重なる
  function hirogaru(o, T) {
    let e = Math.max(0, Math.min(1, ((1 - cam.d0) / (1 - cam.d) - .62) / .38)); if (!e) return; e = e * e * (3 - 2 * e);
    const m = o.d.mado, k = T.a, w = 13 * k, soto = w * 2 + 4, x0 = k * m.x + T.e, y0 = k * m.y + T.f, x1 = x0 + k * m.w, y1 = y0 + k * m.h, L = (a, b) => a + (b - a) * e;
    const X0 = L(x0, Math.min(x0, -soto)), Y0 = L(y0, Math.min(y0, -soto)), X1 = L(x1, Math.max(x1, B.W + soto)), Y1 = L(y1, Math.max(y1, B.H + soto));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = SUMI; ctx.beginPath(); ctx.roundRect(X0 - w, Y0 - w, X1 - X0 + w * 2, Y1 - Y0 + w * 2, 23 * k); ctx.fill(); ctx.fillStyle = o.iro.ji; ctx.beginPath(); ctx.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 7 * k); ctx.fill();
  }
  function kakomi(o, T) { const w = o.d.w, h = o.d.h, Q = [[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f]), X = Q.map(q => q[0]), Y = Q.map(q => q[1]), x = Math.min(...X), y = Math.min(...Y); return { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y }; }
  function kage(o) {                                          // 床に落ちる影。左上の光で、右の奥へ
    if (o.p.kage === 0) return; const T = o.T, w = o.d.w, h = o.d.h, L = h * .16 + 40, q = (x, y) => { ctx.lineTo(T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f); }, k = o.p.ashi || [.04, .96];
    oku({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }); ctx.beginPath(); q(w * k[0], h - 2); q(w * k[1], h - 2); q(w * k[1] + L, h - 2 - L * .42); q(w * k[0] + L, h - 2 - L * .42); ctx.closePath(); ctx.fill();
  }
  const junban = () => O.slice().sort((a, b) => (a.m > .06 || a.mt) - (b.m > .06 || b.mt) || (a.i === maeNo) - (b.i === maeNo) || b.p.oku - a.p.oku);
  // 1台が占める四角 [左, 上, 右, 下]。影と、外へ出る部品の分も入れる。mado なら、窓だけ
  function hiroi(o, T, mado) {
    const m = o.d.mado, A = mado ? [m.x - 16, m.y - 16, m.x + m.w + 16, m.y + m.h + 16] : [-o.hami, -o.hami - 20, o.d.w + Math.max(o.hami, o.d.h * .16 + 60), o.d.h + 26];
    const X = [], Y = []; for (const x of [A[0], A[2]]) for (const y of [A[1], A[3]]) { X.push(T.a * x + T.c * y + T.e); Y.push(T.b * x + T.d * y + T.f); } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
  }
  // 前のコマから変わった所だけを囲む
  function kawatta() {
    const R = [1e9, 1e9, -1e9, -1e9], tasu = A => { R[0] = Math.min(R[0], A[0]); R[1] = Math.min(R[1], A[1]); R[2] = Math.max(R[2], A[2]); R[3] = Math.max(R[3], A[3]); };
    for (const o of O) {
      const T = o.T, q = o.q; if (!q) return null;
      if (T.a !== q.T.a || T.b !== q.T.b || T.e !== q.T.e || T.f !== q.T.f || o.b !== q.b || o.o !== q.o) { tasu(hiroi(o, q.T)); tasu(hiroi(o, T)); } else if (o.mode !== q.mode || o.w !== q.w || (o.t !== q.t && o.mode !== 'kazu' && o.mode !== 'koto')) tasu(hiroi(o, T, true));
    }
    return R;
  }
  let kaita = false, dMae = 0, hikuT = 0;
  function kaku() {
    if (!(B.k > 0 && canvas.width && canvas.height)) return;
    O.forEach(o => { o.T = okikata(o); }); const yoru = cam.d > .72;
    let K = kaita && !cam.d && !dMae ? kawatta() : null; if (K && K[2] < K[0]) return; dMae = cam.d;
    K = K ? [Math.max(0, Math.floor(K[0])), Math.max(0, Math.floor(K[1])), Math.min(B.W, Math.ceil(K[2])), Math.min(B.H, Math.ceil(K[3]))] : [0, 0, B.W, B.H]; O.forEach(o => { o.q = { T: o.T, b: o.b, o: o.o, w: o.w, mode: o.mode, t: o.t }; }); kaita = true; if (K[2] <= K[0] || K[3] <= K[1]) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); const x = Math.floor(K[0] * dpr), y = Math.floor(K[1] * dpr), w = Math.ceil(K[2] * dpr) - x, h = Math.ceil(K[3] * dpr) - y; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.clearRect(x, y, w, h);
    if (!yoru) { ctx.fillStyle = KABE; O.forEach(kage); }
    if (yoru) ichidai(O[0], K); else junban().forEach(o => ichidai(o, K));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (yuka) yuka(ctx); ctx.restore();
  }

  // ── 動き
  function bane(o, k, vk, to, tsuyoi, g, dt) { const a = (to - o[k]) * tsuyoi - o[vk] * g; o[vk] += a * dt; o[k] += o[vk] * dt; if (Math.abs(to - o[k]) < .0012 && Math.abs(o[vk]) < .012) { o[k] = to; o[vk] = 0; return false; } return true; }
  function iu(o, { te = .017, ts = .26 } = {}) {              // 数字を言葉に変える
    o.ot = 1; ato(.1, () => { if (!o.osu) o.ot = 0; }); o.hv += 5.2; o.w = -1;
    if (/^(fuda|kado|nokku)$/.test(o.bu)) { o.b = 0; o.bv = 0; } o.bt = 1; if (o.bu === 'nokku') ato(.14, () => { o.bt = 0; });
    if (o.mode === 'koto' || o.mode === 'tsuku' || o.mode === 'kieru') return; o.te = te; o.ts = ts; o.mode = 'kieru'; o.t = -.1; ugoku = true;
  }
  function modosu(o) { if (o.mode === 'koto' || o.mode === 'tsuku') { o.mode = 'modoru'; o.t = 0; ugoku = true; } else if (o.mode === 'kieru') { o.mode = 'ten'; o.t = 9; } o.bt = 0; }
  // 笑う。近い台から遠い台へ、波のように
  let waratta = -9;
  function warau({ nozoku = -1, n = 4, tsuyo = 1 } = {}) {
    const a = O[Math.max(0, nozoku)]; waratta = toki;
    O.forEach(o => { if (o.i !== nozoku) ato(.02 + Math.hypot(o.X - a.X, o.Y - a.Y) / (N.w * B.k) * .36, () => { if (o.i === maeNo || o.w >= 0) return; o.w = 0; o.wn = n; o.wt = tsuyo; }); });
  }
  const ato = (s, f) => { yotei.push({ t: toki + s, f }); ugoku = true; };
  function susumu(dt) {
    toki += dt; let on = false;
    for (let i = 0; i < yotei.length; i++) if (yotei[i].t <= toki) { const f = yotei.splice(i--, 1)[0].f; f(); }
    if (yotei.length) on = true;
    if (cam.yuku) { if (bane(cam, 'd', 'v', 0, 34, 8.3, dt)) on = true; else cam.yuku = false; }
    if (bane(me, 'x', 'vx', me.tx, 40, 10, dt)) on = true; if (bane(me, 'y', 'vy', me.ty, 40, 10, dt)) on = true;
    for (const o of O) {
      if (bane(o, 'm', 'mv', o.mt, 150, 17, dt)) on = true; if (bane(o, 'n', 'nv', o.nt, 190, 15, dt)) on = true; if (bane(o, 'h', 'hv', 0, 260, 15, dt)) on = true; if (bane(o, 'o', 'ov', o.ot, 900, 38, dt)) on = true;
      if (bane(o, 'b', 'bv', o.bt, o.bu === 'nokku' ? 420 : 120, o.bu === 'nokku' ? 26 : 15, dt)) on = true;
      if (o.w >= 0) { on = true; o.w += dt; if (o.w > (o.wn + .8) * HAKU) o.w = -1; }
      if (o.mode !== 'kazu' && o.mode !== 'koto') {
        on = true; o.t += dt;
        if (o.mode === 'kieru' && o.t > o.G.on.length * o.te + .05) { o.mode = 'tsuku'; o.t = 0; } else if (o.mode === 'tsuku' && o.t > o.ts) o.mode = 'koto';
        else if (o.mode === 'modoru' && o.t > .18) { o.mode = 'ten'; o.t = 0; } else if (o.mode === 'ten' && o.t > o.G.on.length * .022) o.mode = 'kazu';
      }
    }
    return on;
  }
  function tick(dt) {
    let nokori = Math.min(dt, .5), on = false; while (nokori > 1e-6) { const s = Math.min(1 / 120, nokori); on = susumu(s); nokori -= s; }
    if (on || ugoku) { ugoku = false; kaku(); } return on;
  }

  // 寄る → 引く → まわりが笑う → 12台が順にしゃべる → 静かに数字へもどる
  function hajime({ yoru = true } = {}) {
    yotei = []; toki = 0; O.forEach(o => { o.mode = 'kazu'; o.t = o.m = o.mv = o.mt = o.n = o.nv = o.nt = o.h = o.hv = o.b = o.bt = o.bv = 0; o.w = -1; }); maeNo = -1; waratta = -9;
    cam.d = yoru ? cam.d0 : 0; cam.v = 0; cam.yuku = false; const a = yoru ? .5 : .3; let t = a + (yoru ? 1.42 : .7);
    ato(a, () => { iu(O[0], { te: .034, ts: .3 }); if (yoru) O[0].hv = 0; }); hikuT = yoru ? B.W < 700 ? .8 : .86 : 0; if (yoru) ato(hikuT, () => { cam.yuku = true; });
    ato(t, () => { if (maeNo < 0) warau({ nozoku: 0 }); }); t += 1.34;
    const semai = B.W < 700;                                  // せまい画面では、まわりの台の字が小さすぎて読めない。数字のまま、まん中の1台だけがしゃべる
    for (let i = 1; i < O.length; i++) { const o = O[i]; if (!semai) ato(t, () => { iu(o); if (maeNo < 0) { o.nt = 1; ato(.42, () => { o.nt = 0; }); } }); t += MA[i - 1] || 0; }
    t += 3; O.slice().sort((x, y) => y.p.oku - x.p.oku).forEach((o, i) => ato(t + i * .09, () => { if (maeNo !== o.i) modosu(o); })); ugoku = true;
  }
  function mae(i) {
    if (i === maeNo) return; const m = O[maeNo]; maeNo = i;
    if (m) { m.mt = 0; ato(.9, () => { if (maeNo !== m.i) modosu(m); }); }
    if (i >= 0) { O[i].mt = 1; iu(O[i]); ato(.95, () => { if (maeNo === i && toki - waratta > 2.6) warau({ nozoku: i, n: 2, tsuyo: .6 }); }); } ugoku = true;
  }
  return {
    resize, tick, hajime, mae, warau, ima: () => maeNo, hikikitta: () => !cam.yuku && cam.d === 0, yoru: () => cam.d / (cam.d0 || 1), hikuMade: () => hikuT - toki,
    osu(i, on) { O.forEach(o => { o.osu = on && o.i === i; if (o.osu) o.ot = 1; else o.ot = 0; }); ugoku = true; },
    miru(x, y) { me.tx = x; me.ty = y; ugoku = true; },
    ataru(x, y) { const L = O.slice().sort((a, b) => (a.i === maeNo) - (b.i === maeNo) || b.p.oku - a.p.oku); for (let k = L.length - 1; k >= 0; k--) { const o = L[k], T = cam.d || o.i === maeNo ? o.T : o.M; if (!T) continue; const q = T.inverse().transformPoint(new DOMPoint(x, y)); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineWidth = 12 + (B.W < 700 ? 16 : 0); if (ctx.isPointInPath(o.rin, q.x, q.y) || ctx.isPointInStroke(o.rin, q.x, q.y)) return o.i; } return -1; },
    waku: i => kakomi(O[i], O[i].T || O[i].M), seishi() { yotei = []; cam.d = 0; cam.yuku = false; O.forEach(o => { o.mode = o.i ? 'kazu' : 'koto'; o.m = o.mt = o.n = o.nt = o.h = 0; o.w = -1; o.b = o.bt = /^(kami|fuda|kado)$/.test(o.bu) ? 1 : 0; }); ugoku = true; },
    iu: i => iu(O[i]), modosu: i => modosu(O[i]), sugu(i) { O.forEach(o => { const on = o.i === i; o.mode = on ? 'koto' : 'kazu'; o.m = o.mt = on ? 1 : 0; o.mv = 0; }); maeNo = i; ugoku = true; }, dispose() { O = []; canvas.width = canvas.height = 1; },
  };
}
