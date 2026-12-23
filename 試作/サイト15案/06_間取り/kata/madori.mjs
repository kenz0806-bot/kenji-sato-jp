// 間取りを割り付ける計算。節＝部屋、広さ＝その節の文字数。書き出しのときに計算して、HTML と SVG に埋める（JavaScript なしでも出る）
//   const M = madori(p, H)      そのページの間取り。{S 1坪の字数, W, D, rouka, heya:[{i,id,na,ji,x,y,w,d,gawa,to}], hako 壁, to 扉, mado 窓}
//   const Z = ie(H)             家全体の間取り。1ページ＝1部屋、種類＝棟
//   zu(M, {fuda})               平面図の SVG（影・壁・扉・弧・窓・部屋の題）
// 単位は「間」。寸法はすべて半間（0.5）の倍数。北が上で、光は3月31日9時の京都（影は左上へ、高さの 1.162・0.568 倍）
export const KAGE = [-1.162, -.568], ATSUMI = { soto: .16, naka: .1 }, TAKASA = .5;   // 影の向き／壁の厚み／影を落とす高さ（間）
const L = x => x || [];
const text = h => String(h ?? '').replace(/<br\s*\/?>/g, '').replace(/<[^>]+>/g, '').replace(/&[a-z0-9#]+;/g, 'x').replace(/\s+/g, ' ').trim();
/** 部品の中の文字を集める（書き出しの道具と同じ数え方） */
export function moji(x) {
  if (x === null || x === undefined) return ''; if (typeof x === 'string') return text(x); if (typeof x !== 'object') return '';
  if (Array.isArray(x)) return x.map(moji).filter(Boolean).join(' ');
  if (x.type === 'form' || x.type === 'html') return text(x.html);
  return Object.entries(x).filter(([k, v]) => !/^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|fold|figure|unordered|start|w|h|svgSp|deco|label|desc|groupStart|rowIds|no|figureAt|authorAt|img|kire)$/.test(k) || k === 'figure' && typeof v === 'object').map(([, v]) => moji(v)).filter(Boolean).join(' ');
}
export const jisuu = s => moji([s.title, s.blocks, s.children]).replace(/\s/g, '').length;
const ransuu = na => { let h = 2166136261; for (const c of String(na)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

/** 広さ a 坪の部屋の、幅と奥行きの候補（半間きざみ） */
function kouho(a, saidai = 9) {
  const o = [];
  for (let w = 1; w <= 14; w += .5) for (let d = 1; d <= saidai; d += .5) { const r = w / d, e = Math.abs(w * d / a - 1); if (r < .45 || r > 3.2) continue; o.push({ w, d, e, k: e * 9 + Math.max(0, Math.abs(Math.log(r / 1.25)) - .35) * .5 }); }
  o.sort((p, q) => p.k - q.k); const e0 = Math.min(...o.map(c => c.e)); return o.filter(c => c.e <= Math.max(.07, e0 + .02)).slice(0, 10);
}
/** 廊下を1本通し、読む順に、北と南へ部屋を振り分ける。広さの誤り・両端のそろい・全体の形・段のつき方で選ぶ */
export function waritsuke(A, { na = '', hiritsu = 1.3, saidai = 9, kurikaeshi = 260, rouka = 1 } = {}) {
  const n = A.length, K = A.map(a => kouho(a, saidai)), r = ransuu(na), G = A.map((_, i) => i % 2), C = A.map(() => 0);
  const hyouka = (g, c) => {
    let x = [0, 0], d = [0, 0], mae = [null, null], t = 0, men = 0, px = 0;
    for (let i = 0; i < n; i++) {
      const s = g[i], k = K[i][c[i]], z = mae[s]; t += (k.e * 6) ** 2 + k.k * .25;
      if (z !== null) { const u = Math.abs(z - k.d); t += u === .5 ? .9 : u === 0 ? .3 : u > 3 ? (u - 3) * .5 : 0; }
      if (x[s] < px - .01) t += (px - x[s]) * .35; px = x[s];                       // 読む順に、左から右へ
      x[s] += k.w; d[s] = Math.max(d[s], k.d); mae[s] = k.d; men += k.w * k.d;
    }
    const W = Math.max(...x), D = d[0] + d[1] + rouka; if (n > 1 && (!x[0] || !x[1])) t += 6;
    return t + Math.abs(x[0] - x[1]) * 1.3 + Math.abs(Math.log(W / D / hiritsu)) * 4 + Math.max(0, .82 - (men + W * rouka) / (W * D)) * 7;
  };
  let best = null, bt = 1e9;
  for (let q = 0; q < kurikaeshi; q++) {
    const g = G.map((v, i) => q ? (r() < .75 ? i % 2 : 1 - i % 2) : v), c = C.map((_, i) => q ? Math.floor(r() * K[i].length) : 0); let t = hyouka(g, c);
    for (let j = 0, dame = 0; j < 400 && dame < 90; j++) {
      const i = Math.floor(r() * n), g0 = g[i], c0 = c[i]; if (r() < .3) g[i] = 1 - g0; else c[i] = Math.floor(r() * K[i].length);
      const u = hyouka(g, c); if (u < t) { t = u; dame = 0; } else { g[i] = g0; c[i] = c0; dame++; }
    }
    if (t < bt) { bt = t; best = { g: [...g], c: [...c] }; }
  }
  const R = A.map((a, i) => ({ ...K[i][best.c[i]], a, s: best.g[i] })), dN = Math.max(0, ...R.filter(k => !k.s).map(k => k.d)), dS = Math.max(0, ...R.filter(k => k.s).map(k => k.d)), x = [0, 0];
  const heya = R.map(k => { const o = { x: x[k.s], y: k.s ? dN + rouka : dN - k.d, w: k.w, d: k.d, gawa: k.s ? 'S' : 'N', a: k.a, e: k.w * k.d / k.a - 1 }; x[k.s] += k.w; return o; });
  const W = Math.max(...x); return { W, D: dN + rouka + dS, rouka: { x: 0, y: dN, w: W, d: rouka }, heya };
}
/** 部屋の並びから、壁・扉・窓を起こす。壁は、となりと持ち主が違う所にだけ立つ */
export function tateru(M) {
  const nx = M.W * 2, ny = M.D * 2, own = new Int16Array(nx * ny).fill(-1), at = (i, j) => i < 0 || j < 0 || i >= nx || j >= ny ? -1 : own[j * nx + i];
  const nuru = (q, v) => { for (let j = q.y * 2; j < (q.y + q.d) * 2; j++) for (let i = q.x * 2; i < (q.x + q.w) * 2; i++) own[j * nx + i] = v; };
  for (const q of L(M.rouka.length ? M.rouka : [M.rouka])) nuru(q, 0); M.heya.forEach((q, i) => nuru(q, i + 1));
  const S = [];
  for (let i = 0; i <= nx; i++) for (let j = 0, s = null; j <= ny; j++) { const a = at(i - 1, j), b = at(i, j), k = j < ny && a !== b ? (a < 0 || b < 0 ? 'soto' : 'naka') : null; if (s && s.k !== k) { s.t = j / 2; S.push(s); s = null; } if (k && !s) s = { tate: 1, c: i / 2, f: j / 2, k }; }
  for (let j = 0; j <= ny; j++) for (let i = 0, s = null; i <= nx; i++) { const a = at(i, j - 1), b = at(i, j), k = i < nx && a !== b ? (a < 0 || b < 0 ? 'soto' : 'naka') : null; if (s && s.k !== k) { s.t = i / 2; S.push(s); s = null; } if (k && !s) s = { tate: 0, c: j / 2, f: i / 2, k }; }
  // 開口：扉は廊下の側。蝶番は読み始めの側に付け、部屋の中へ90度ひらく。広い部屋は両開き
  const to = [], mado = [], ana = [], kuru = (tate, c, f, t) => ana.push({ tate, c, f, t });
  M.heya.forEach((q, i) => {
    const N = q.gawa === 'N', c = N ? q.y + q.d : q.y, k = N ? -1 : 1, hiroi = q.w * q.d >= 9 && q.w >= 2.5;
    q.to = []; const oku = (x, m) => { q.to.push(to.length); to.push({ x, y: c, w: .5, m, k: k * m, h: i }); };          // m=1 右へのびる扉／-1 左へのびる扉。k=ひらく向き
    if (hiroi) { const x = q.x + Math.round((q.w / 2 - .5) * 2) / 2; oku(x, 1); oku(x + 1, -1); kuru(0, c, x, x + 1); } else { oku(q.x + .25, 1); kuru(0, c, q.x + .25, q.x + .75); }
    const mw = q.w < 1.5 ? .5 : Math.max(.5, Math.round(q.w * .5 * 2) / 2), mx = q.x + (q.w - mw) / 2, my = N ? q.y : q.y + q.d; mado.push({ tate: 0, c: my, f: mx, t: mx + mw }); kuru(0, my, mx, mx + mw);
  });
  for (const q of [].concat(M.rouka)) {                                          // 廊下の端：g=玄関の側、m=窓の側（左 ひだり・右 みぎ・上 うえ・下 した）
    const y = q.y + q.d / 2, x = q.x + q.w / 2;
    for (const [e, naru] of [[q.g ?? 'hidari', 'g'], [q.m ?? 'migi', 'm']]) {
      if (!e) continue; const tate = e === 'hidari' || e === 'migi' ? 1 : 0, c = e === 'hidari' ? q.x : e === 'migi' ? q.x + q.w : e === 'ue' ? q.y : q.y + q.d, o = tate ? y : x;
      if (naru === 'g') { M.genkan = to.length; to.push(tate ? { x: c, y: o - .25, w: .5, m: 1, k: 1, tate: 1, h: -1 } : { x: o - .25, y: c, w: .5, m: 1, k: e === 'shita' ? 1 : -1, h: -1 }); } else mado.push({ tate, c, f: o - .25, t: o + .25 });
      kuru(tate, c, o - .25, o + .25);
    }
  }
  const hako = [];
  for (const s of S) {
    const A = ana.filter(a => a.tate === s.tate && a.c === s.c && a.f >= s.f - .001 && a.t <= s.t + .001).sort((a, b) => a.f - b.f), t = ATSUMI[s.k]; let f = s.f, hajime = 1;
    const dasu = (f, u, h, o) => { const a = f - (h ? ATSUMI.soto / 2 : 0), b = u + (o ? ATSUMI.soto / 2 : 0); if (b - a > .02) hako.push(s.tate ? { x: s.c - t / 2, y: a, w: t, d: b - a } : { x: a, y: s.c - t / 2, w: b - a, d: t }); };
    for (const a of A) { dasu(f, a.f, hajime, 0); f = a.t; hajime = 0; } dasu(f, s.t, hajime, 1);
  }
  return Object.assign(M, { hako, to, mado });
}
const F = n => String(Math.round(n * 10) / 10);
/** 題を、部屋の中に収まる行に分ける。b=幅、t=高さ（どちらも字の大きさを1とする） */
export function gyou(kire, b, t) {
  const naga = s => [...s].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? .6 : 1), 0), G = ['']; for (const k of kire) { if (G[G.length - 1] && naga(G[G.length - 1] + k) > b) G.push(k); else G[G.length - 1] += k; }
  return G.length * 1.4 <= t && Math.max(...G.map(naga)) <= b ? G : null;
}

const KATTA = new Map();
/** そのページの間取り。広さは 1坪＝S字。S は、家の大きさがほどよくなるように選ぶ */
export function madori(p, H) {
  if (KATTA.has(p.name)) return KATTA.get(p.name);
  const toc = (p.toc || []).filter(t => /^#/.test(t.href)), R = p.sections.map((s, i) => { const t = toc.find(t => t.href === '#' + s.id), f = (s.blocks || s.b || []).find(b => b.type === 'form'), na = text(t ? t.t : s.title || (f && f.title) || '').replace(/^\d+\.\s*/, ''); return { i, id: s.id || '', na, kire: na ? H.kiru(na) : [], ji: jisuu(s) }; });
  const ato = p.after && p.after.relatedHead && p.after.relatedHead.id, t = ato && toc.find(t => t.href === '#' + ato);
  if (t) { const na = text(t.t); R.push({ i: -1, id: ato, na, kire: H.kiru(na), ji: Math.max(20, moji(p.after.related).replace(/\s/g, '').length) }); }
  if (!R.length) { KATTA.set(p.name, null); return null; }
  const zen = R.reduce((s, r) => s + r.ji, 0), S = [5, 10, 20, 25, 50, 100, 200].find(s => zen / s <= (s === 100 ? 72 : 54)) || 200, M = waritsuke(R.map(r => r.ji / S), { na: p.name });
  M.S = S; M.zen = zen; M.heya.forEach((q, i) => Object.assign(q, R[i])); tateru(M); KATTA.set(p.name, M); return M;
}
/** 家全体。1ページ＝1部屋、種類＝棟。3列の棟を、左の渡り廊下がつなぐ。棟のあいだは庭 */
export function ie(H) {
  if (KATTA.has('*ie')) return KATTA.get('*ie');
  const ji = n => H.P[n].jisuu, na = n => H.P[n].mijikai, zen = H.KUMI.flatMap(k => k.p).reduce((s, [n]) => s + ji(n), ji('index')), S = 500, heya = [], rouka = [], mune = [];
  const oku = (k, x, y, o) => {                                                  // 1棟を、左上 (x,y) に置く
    const m = waritsuke(k.p.map(([n]) => ji(n) / S), { na: k.oya, ...o }); k.p.forEach(([n, , t], i) => heya.push({ ...m.heya[i], x: m.heya[i].x + x, y: m.heya[i].y + y, p: n, na: t, ji: ji(n) }));
    return { ...m, x, y, na: k.na, oya: k.oya };
  };
  let y = 0; const [gy, no, ji3, ka, to] = H.KUMI, A = [];
  for (const k of [gy, no]) { const m = oku(k, 2, y, { hiritsu: 2.7, saidai: 3.5, kurikaeshi: 420 }); A.push(m); y += m.D + 1; }
  let x = 2; const B = []; for (const k of [ji3, ka, to]) { const m = oku(k, x, 0, { hiritsu: 1.1, saidai: 3.5 }); B.push(m); x += m.W + 1; }
  const dN = Math.max(...B.map(m => m.rouka.y)); for (const m of B) { const d = dN - m.rouka.y + y; m.y = d; heya.filter(h => H.KUMI.find(k => k.oya === m.oya).p.some(([n]) => n === h.p)).forEach(h => h.y += d); }
  const last = B[B.length - 1], D = Math.max(...heya.map(h => h.y + h.d)), W = Math.max(...heya.map(h => h.x + h.w));
  for (const m of A) rouka.push({ x: 1, y: m.y + m.rouka.y, w: m.W + 1, d: 1, g: '', m: 'migi' });
  rouka.push({ x: 1, y: y + dN, w: last.x + last.W - 1, d: 1, g: '', m: 'migi' });
  const y0 = rouka[0].y, y1 = y + dN + 1; rouka.push({ x: 0, y: y0, w: 1, d: y1 - y0 + 1, g: 'shita', m: 'ue' });
  const M = tateru({ W, D: Math.max(D, y1 + 1), S, zen, rouka, heya, mune: [...A, ...B].map(m => ({ x: m.x, y: m.y, W: m.W, D: m.D, na: m.na, oya: m.oya })) }); KATTA.set('*ie', M); return M;
}
/** 平面図。1間＝U。fuda=true で部屋の題を入れる。hiraki=扉の開き（0〜1） */
export function zu(M, { U = 96, fuda = false, hiraki = 1, kage = true, cls = '', yohaku = .7, id = '' } = {}) {
  const P = (x, y) => `${F(x * U)} ${F(y * U)}`, box = q => `M${P(q.x, q.y)}h${F(q.w * U)}v${F(q.d * U)}h${F(-q.w * U)}z`, h = TAKASA;
  const ka = q => { const [dx, dy] = [KAGE[0] * h, KAGE[1] * h], x0 = q.x, x1 = q.x + q.w, y0 = q.y, y1 = q.y + q.d; return `M${P(x0, y1)}L${P(x1, y1)}L${P(x1, y0)}L${P(x1 + dx, y0 + dy)}L${P(x0 + dx, y0 + dy)}L${P(x0 + dx, y1 + dy)}z`; };
  const to = M.to.map(t => { const a = t.tate ? [t.x, t.y + t.w * (1 - hiraki)] : [t.x + t.m * t.w * (1 - hiraki), t.y]; const [ex, ey] = t.tate ? [t.x - t.w, t.y] : [t.x, t.y + t.k * t.m * t.w], [cx, cy] = t.tate ? [t.x, t.y + t.w] : [t.x + t.m * t.w, t.y]; return { ko: `M${P(cx, cy)}A${F(t.w * U)} ${F(t.w * U)} 0 0 ${(t.tate ? 1 : t.k * t.m * t.m > 0 ? (t.m > 0 ? 1 : 0) : (t.m > 0 ? 0 : 1))} ${P(ex, ey)}`, ha: `M${P(t.x, t.y)}L${P(ex, ey)}`, h: t.h }; });
  const mado = M.mado.map(m => { const t = ATSUMI.soto; return m.tate ? `M${P(m.c - t / 2, m.f)}V${F(m.t * U)}M${P(m.c, m.f)}V${F(m.t * U)}M${P(m.c + t / 2, m.f)}V${F(m.t * U)}` : `M${P(m.f, m.c - t / 2)}H${F(m.t * U)}M${P(m.f, m.c)}H${F(m.t * U)}M${P(m.f, m.c + t / 2)}H${F(m.t * U)}`; }).join('');
  const heya = M.heya.map((q, i) => {
    let t = ''; if (fuda && q.na) for (const s of [22, 20, 18, 16, 15]) { const g = gyou(q.kire, (q.w - .4) * U / s, (q.d - .5) * U / s); if (!g) continue; t = `<text x="${F((q.x + q.w / 2) * U)}" y="${F((q.y + q.d / 2 + (q.gawa === 'N' ? -.06 : .1)) * U - (g.length - 1) * s * .7 + s * .36)}" font-size="${s}">${g.map((l, n) => `<tspan x="${F((q.x + q.w / 2) * U)}"${n ? ` dy="${F(s * 1.4)}"` : ''}>${l.replace(/&/g, '&amp;')}</tspan>`).join('')}</text>`; break; }
    return `<g class="z-heya" data-h="${i}"${q.p ? ` data-p="${q.p}"` : ''}><rect x="${F(q.x * U)}" y="${F(q.y * U)}" width="${F(q.w * U)}" height="${F(q.d * U)}"/>${t}</g>`;
  }).join('');
  const y = yohaku; return `<svg class="mz${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''} viewBox="${F(-y * U)} ${F(-y * U)} ${F((M.W + y * 2) * U)} ${F((M.D + y * 2) * U)}" aria-hidden="true" focusable="false">${heya}${kage ? `<path class="z-kage" d="${M.hako.map(ka).join('')}"/>` : ''}<path class="z-mado" d="${mado}"/><path class="z-kabe6" d="${M.hako.map(box).join('')}"/>${to.map(t => `<g class="z-to6" data-h="${t.h}"><path class="z-ko6" d="${t.ko}"/><path class="z-ha6" d="${t.ha}"/></g>`).join('')}</svg>`;
}
