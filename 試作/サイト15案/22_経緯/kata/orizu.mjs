// 全ページの織り図。たて糸は12本。綜絖への通し方（hiki）・踏木との結び（tai）・踏む順（fumi）から、上下の組み合わせを計算する。
// どの織り図も、実際の織機でそのまま織れることを確かめてから使う（shiraberu）。同じ柄は1つも無い。
export const HON = 12;
const L = x => x || [];

// 上下の表。D[段][本] = 1 なら、たて糸が上
export const kumi = (z, n) => Array.from({ length: n }, (_, j) => z.hiki.map(s => z.tai[z.fumi[j % z.fumi.length]][s]));

// 織れるか：浮きの長さ・上下の偏り・同じ段の続き・布が1枚につながっているか
export function shiraberu(z) {
  const S = Math.max(...z.hiki) + 1, T = z.tai.length, K = z.fumi.length, D = kumi(z, K), dame = [];
  if (new Set(z.hiki).size !== S) dame.push('使わない綜絖');
  if (new Set(z.fumi).size !== T) dame.push('使わない踏木');
  for (let j = 0; j < K; j++) { const s = D[j].reduce((a, b) => a + b, 0); if (!s || s === HON) dame.push('はじかれる段'); if (z.fumi[j] === z.fumi[(j + 1) % K] || D[j].join('') === D[(j + 1) % K].join('')) dame.push('同じ段の続き'); }
  let uki = 0; const hashiru = a => { let m = 0; for (const v of [0, 1]) { const b = [...a, ...a]; let c = 0; for (const x of b) { c = x === v ? c + 1 : 0; if (c > m) m = c; } } return m; };
  for (let k = 0; k < HON; k++) { const r = D.map(d => d[k]); if (!r.includes(0) || !r.includes(1)) dame.push('留まらないたて糸'); uki = Math.max(uki, hashiru(r)); }
  for (const d of D) { let m = 0, c = 0, v = -1; for (const x of d) { c = x === v ? c + 1 : 1; v = x; if (c > m) m = c; } uki = Math.max(uki, m); }
  if (uki > 4) dame.push('浮きが長い');
  // 糸 a が糸 b の上にある所を a→b と結び、どの糸からどの糸へもたどれれば、布は2枚に分かれない
  const N = HON + K, to = Array.from({ length: N }, () => new Set()), fr = Array.from({ length: N }, () => new Set());
  D.forEach((d, j) => d.forEach((u, k) => { const a = u ? k : HON + j, b = u ? HON + j : k; to[a].add(b); fr[b].add(a); }));
  const aruku = g => { const m = new Set([0]), q = [0]; while (q.length) for (const n of g[q.pop()]) if (!m.has(n)) { m.add(n); q.push(n); } return m.size; };
  if (aruku(to) !== N || aruku(fr) !== N) dame.push('布が2枚に分かれる');
  const kuro = D.flat().reduce((a, b) => a + b, 0) / D.flat().length;
  return { yoi: !dame.length, dame: [...new Set(dame)], uki, soukou: S, fumiki: T, kuro };
}

// ── 通し方・結び・踏む順の型 ─────────────────────────
const toosu = { jun3: '012012012012', jun4: '012301230123', jun5: '012340123401', jun6: '012345012345', yama4: '012321012321', yama4b: '010123232101', yama5: '012343210123', yama6: '012345543210', yama6b: '001234554321', yabure4: '012310320123', yabure4b: '012321030123', tobi4: '021302130213', futatsu4: '001122330011', han4: '010123230101', han6: '010123234545', kumi4: '010101232323', kumi4b: '010232010232', kumi6: '012012345345', narabi4: '010232320101', sorou6: '012543012543', yama7: '012345654321' };
const musubi = {};                                             // 名 → 踏木ごとの、上がる綜絖
const aya = (na, S, kata, tobu = 1) => { const p = []; let v = 1; for (const n of kata.split('/').map(Number)) { for (let i = 0; i < n; i++) p.push(v); v ^= 1; } musubi[na] = Array.from({ length: S }, (_, i) => Array.from({ length: S }, (_, s) => p[((s - i * tobu) % S + S) % S])); };
aya('hira', 2, '1/1'); aya('aya21', 3, '2/1'); aya('aya12', 3, '1/2'); aya('aya22', 4, '2/2'); aya('aya13', 4, '1/3'); aya('aya31', 4, '3/1'); aya('aya32', 5, '3/2'); aya('aya23', 5, '2/3'); aya('aya1112', 5, '1/1/1/2'); aya('aya2111', 5, '2/1/1/1'); aya('aya33', 6, '3/3'); aya('aya2211', 6, '2/2/1/1'); aya('aya1122', 6, '1/1/2/2'); aya('aya3111', 6, '3/1/1/1'); aya('aya2112', 6, '2/1/1/2'); aya('aya1212', 6, '1/2/1/2'); aya('aya7a', 7, '2/2/1/2'); aya('aya7b', 7, '3/1/1/2');
aya('shusu5', 5, '1/4', 2); aya('shusu5u', 5, '4/1', 2); aya('shusu23', 5, '2/3', 2); aya('shusu32', 5, '3/2', 2);
musubi.nanako = [[1, 1, 0, 0], [1, 0, 1, 0], [0, 0, 1, 1], [0, 1, 0, 1]]; musubi.une = [[1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]]; musubi.hakku = [[1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 0, 0], [0, 1, 1, 1]]; musubi.hakku2 = [[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 1, 1], [1, 0, 0, 0]]; musubi.chuuya = [[1, 0, 1, 1], [0, 1, 0, 0], [1, 1, 1, 0], [0, 0, 0, 1]]; musubi.ami = [[1, 0, 1, 0], [0, 1, 0, 0], [1, 0, 1, 1], [0, 1, 0, 1]];
const jun = T => Array.from({ length: T }, (_, i) => i), yama = T => [...jun(T), ...jun(T - 1).slice(1).reverse()], fumu = { jun: jun, gyaku: T => jun(T).reverse(), yama, yama2: T => [...jun(T), ...jun(T), ...jun(T - 1).reverse(), ...jun(T).slice(1).reverse()], modori: T => T < 4 ? jun(T) : [...jun(T), 1, 0, T - 1, T - 2].filter((v, i, a) => v !== a[i - 1]), tobi: T => T < 4 ? jun(T) : [0, 2, 1, 3, ...jun(T).slice(4)], kaeshi: T => T < 4 ? jun(T) : [0, 1, 0, 1, 2, 3, 2, 3, ...jun(T).slice(4)], kaeshi2: T => T < 4 ? jun(T) : [0, 1, 2, 1, 0, 3, 2, 3] };

// 種類ごとの織り。どの種類も、同じ系統の中で1枚ずつ違う
const KEI = {
  top: [['jun4'], ['aya22'], ['jun']],
  'gyoumu-ichiran': [['yama4', 'yama6'], ['aya33', 'aya22'], ['yama']],
  gyoumu: [['jun4', 'jun5', 'jun6', 'yabure4', 'yabure4b', 'jun3', 'sorou6', 'tobi4', 'kumi6'], ['aya22', 'aya13', 'aya31', 'aya21', 'aya12', 'aya32', 'aya23', 'aya2211', 'aya1122', 'aya3111', 'aya33', 'aya1112'], ['jun', 'gyaku', 'yama', 'modori', 'tobi']],
  'note-ichiran': [['futatsu4', 'kumi4'], ['nanako', 'une'], ['jun', 'kaeshi']],
  note: [['kumi4', 'kumi4b', 'han4', 'narabi4', 'futatsu4', 'yama4b', 'han6', 'jun4'], ['nanako', 'une', 'hakku', 'hakku2', 'ami', 'chuuya', 'aya2112', 'aya1212'], ['jun', 'kaeshi', 'kaeshi2', 'tobi', 'yama']],
  mihon: [['jun5', 'yama5'], ['shusu23', 'shusu32', 'shusu5'], ['jun', 'gyaku']],
  jimusho: [['yama4', 'yama5', 'yama4b', 'yama6b'], ['aya22', 'aya32', 'aya33', 'aya2111'], ['yama', 'yama2']],
  hito: [['yama6', 'yama7', 'yama4', 'yama5'], ['aya2211', 'aya7a', 'aya7b', 'aya31', 'aya23'], ['yama', 'yama2']],
  kansayaku: [['yama4b', 'narabi4', 'han4', 'kumi4b'], ['chuuya', 'aya31', 'aya13', 'nanako'], ['yama', 'kaeshi', 'jun', 'kaeshi2']],
  soudan: [['jun4', 'yama4'], ['ami', 'aya13', 'une'], ['kaeshi', 'yama']], shirase: [['jun6', 'jun3'], ['aya1212', 'aya21'], ['jun', 'yama']], chizu: [['kumi6', 'yama6'], ['aya1122', 'aya3111'], ['yama', 'tobi']], nashi: [['jun4'], ['aya22'], ['jun']],
};

// 柄の同じさを見る：段と本のずらし・裏返し・左右と上下の返しを、全部ためして同じものを落とす
const MOJI = (D, K) => { const o = []; for (const f of [0, 1, 2, 3]) for (const ura of [0, 1]) for (let y = 0; y < K; y++) for (let x = 0; x < HON; x++) { if (x && f !== 0 && 0) continue; let s = ''; for (let j = 0; j < 12; j++) for (let k = 0; k < HON; k++) { const jj = (f & 2 ? 1200 - j : j) + y, kk = (f & 1 ? 1200 - k : k) + x; s += D[jj % K][kk % HON] ^ ura; } o.push(s); } return o; };

export function zenbu(P, KANKEI) {
  const Z = {}, tsukatta = new Set(), narabi = Object.values(P).sort((a, b) => (a.name === 'index' ? -1 : a.jun < 0 ? 99 : a.jun) - (b.name === 'index' ? -1 : b.jun < 0 ? 99 : b.jun));
  for (const p of narabi) {
    const [H, M, F] = KEI[p.shurui] || KEI.gyoumu, kouho = [];
    for (const h of H) for (const m of M) for (const f of F) { const tai = musubi[m], hiki = [...toosu[h]].map(Number); if (Math.max(...hiki) + 1 !== tai[0].length) continue; const z = { hiki, tai, fumi: fumu[f](tai.length), na: [h, m, f] }; if (shiraberu(z).yoi) kouho.push(z); }
    // どれを選ぶかは、そのページの節の数・字数・関係するページの数で決まる。使った柄に当たったら、次へ進む
    const setsu = p.sections.length, kan = L(KANKEI[p.name]).length, hajime = (setsu * 7 + Math.round(p.jisuu / 100) + kan * 5) % Math.max(1, kouho.length); let z = null;
    for (let i = 0; i < kouho.length && !z; i++) { const c = kouho[(hajime + i) % kouho.length], K = c.fumi.length, m = MOJI(kumi(c, K), K); if (p.shurui === 'nashi' || !m.some(s => tsukatta.has(s))) { z = c; if (p.shurui !== 'nashi') tsukatta.add(m[0]); } }
    if (!z) throw new Error('織り図が足りない：' + p.name);
    // 帯の段の数＝字数。48字で1段、12段きざみ。節の切れ目に差し糸、質問・表・図・手順の所に墨の糸
    const nagasa = s => s.blocks ? kazoeru(s.blocks) + L(s.children).reduce((a, c) => a + nagasa(c), 0) : 0, S = p.sections.map(s => ({ id: s.id || '', t: String(s.title || s.label || '').replace(/<[^>]+>/g, ''), j: Math.max(1, nagasa(s)), k: kinds(s) })), zen = S.reduce((a, s) => a + s.j, 0) || 1;
    const N = p.shurui === 'nashi' ? 0 : Math.max(24, Math.min(180, Math.round(p.jisuu / 48 / 12) * 12)); const iro = Array(N).fill('k'), basho = []; let r = 0;
    for (const s of S) { const a = Math.round(r / zen * N), b = Math.round((r + s.j) / zen * N); basho.push(Math.min(a, N - 1)); s.k.forEach((kk, i) => { const y = Math.round(a + (b - a) * (i + 1) / (s.k.length + 1)); if (y > a && y < N) iro[y] = 's'; }); r += s.j; }
    basho.forEach(y => { if (N) iro[y] = 'm'; });
    Z[p.name] = { ...z, n: N, iro: iro.join(''), setsu: S.map((s, i) => ({ id: s.id, t: s.t, y: basho[i], j: s.j, sumi: s.k.length })), kazu: { setsu, jisuu: p.jisuu, kan }, moji: z.hiki.join('') + '-' + z.tai.map(t => t.join('')).join('.') + '-' + z.fumi.join('') };
  }
  return Z;
}
const kazoeru = x => { let n = 0; JSON.stringify(x, (k, v) => { if (typeof v === 'string' && !/^(type|id|href|src|role|label|desc|lang|moto|alt)$/.test(k)) n += v.replace(/<[^>]+>/g, '').length; return v; }); return n; };
const kinds = s => { const o = []; JSON.stringify([s.blocks, s.children], (k, v) => { if (v && v.type && /^(faq|table|figure|steps|compare|download|form)$/.test(v.type)) o.push(v.type); return v; }); return o; };

// 頭の布：1段が1つの節。上から順に、読む順。厚みは節の長さ、図・表・質問・手順のある節は墨の糸、はじめの節に差し糸
function kasaneru(z, shurui) {
  if (/^(jimusho|hito|kansayaku|nashi|soudan)$/.test(shurui)) return [];
  const m = Math.max(...z.setsu.map(s => s.j)), S = z.setsu.slice(0, 8).map((s, i) => ({ h: .34 + .30 * Math.sqrt(s.j / m), i: i === 0 ? 'm' : s.sumi ? 's' : 'k' })), zen = S.reduce((a, s) => a + s.h, 0), b = Math.min(1, ({ note: 1.55, mihon: 1.3, 'note-ichiran': 1.8 }[shurui] || 2.45) / zen);
  return S.map(s => ({ ...s, h: +(s.h * b).toFixed(3) }));
}
let matome; const HAIRU = {};
export const zu = (H, na) => { if (!matome) { matome = zenbu(H.P, H.KANKEI); for (const n in matome) matome[n].d = kasaneru(matome[n], H.P[n].shurui); } return matome[na]; };
export const takasaNuno = z => +z.d.reduce((a, s) => a + s.h, 0).toFixed(3);   // 頭の布の高さ（糸の間隔いくつ分か）

// ── 織り図の絵（白黒の方眼）。たて糸が上の目を塗る。線の長さだけで描くので軽い ──────────
export const me = D => D.map((d, j) => { let s = '', k = 0, x = 0; while (k < d.length) { if (!d[k]) { k++; continue; } let e = k; while (d[e + 1]) e++; s += (s ? `m${k - x} 0` : `M${k} ${j}.5`) + `h${e - k + 1}`; x = e + 1; k = e + 1; } return s; }).join('');
export const chiisai = (z, cls = 'o-zu') => `<svg class="${cls}" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="${z.n ? me(kumi(z, 12)) : ''}"/></svg>`;
// 紙に刷る織り図：左上に通し方、右上に結び、右下に踏む順、左下に組織。1目は1、枠は細い線
export function zenzu(z) {
  const S = z.tai[0].length, T = z.tai.length, K = z.fumi.length, D = kumi(z, K), a = S + 1, w = HON + 1 + T, h = a + K;
  const waku = (x, y, n, m) => `<path class="k" d="${Array.from({ length: n + 1 }, (_, i) => `M${x + i} ${y}v${m}`).join('')}${Array.from({ length: m + 1 }, (_, i) => `M${x} ${y + i}h${n}`).join('')}"/>`, ten = L => L.map(([x, y]) => `M${x} ${y}.5h1`).join('');
  return `<svg class="o-zenzu" viewBox="-.1 -.1 ${w + .2} ${h + .2}" style="aspect-ratio:${w}/${h}" role="img" aria-label="このページの織り図"><path d="${ten(z.hiki.map((v, k) => [k, S - 1 - v]))}${ten(z.tai.flatMap((t, i) => t.flatMap((v, j) => v ? [[HON + 1 + i, S - 1 - j]] : [])))}${ten(z.fumi.map((v, j) => [HON + 1 + v, a + j]))}"/><path transform="translate(0 ${a})" d="${me(D)}"/>${waku(0, 0, HON, S)}${waku(HON + 1, 0, T, S)}${waku(HON + 1, a, T, K)}${waku(0, a, HON, K)}</svg>`;
}
// 段の色の並びを、短い文字に（例 m1k12s1k8）
export const chijimu = s => s.replace(/(.)\1*/g, m => m[0] + m.length);
// 画面で使う分。h 通し方、t 結び、f 踏む順、n 帯の段の数、i 帯の色、s 節 [id, 題, 帯で始まる段], d 頭の布 [高さ, 色]
export const watasu = z => JSON.stringify({ h: z.hiki.join(''), t: z.tai.map(t => t.join('')), f: z.fumi.join(''), n: z.n, i: chijimu(z.iro), s: z.setsu.map(s => [s.id, s.t, s.y]), d: z.d.map(d => [d.h, d.i]) }).replace(/</g, '\\u003c');
