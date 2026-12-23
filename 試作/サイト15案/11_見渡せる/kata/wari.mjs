// 全ページの紙の割り付けを計算して kata/kami.json に書く。
//   node kata/wari.mjs <本文の.txtがあるフォルダ> <サイトのHTMLがあるフォルダ> [種]
// 面積＝ページの文字数に比例。奥行き＝ほかのページから来るリンクの数の順。向き＝いちばん行き来の多いページのほう。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [BUN, SITE, TANE] = process.argv.slice(2);
const M = JSON.parse(fs.readFileSync(HERE + '/moji.json', 'utf8'));

// 組は、メニューの組と同じ（見本2つは代表ノートの組）
export const SHURUI = {
  gyoumu: ['services', 'closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'internal-audit', 'lease-accounting', 'outside-cfo', 'fraud-investigation', 'aup', 'ai', 'online', 'osaka'],
  note: ['journal', 'close-faster', 'closing-outsourcing', 'consolidation-package', 'intercompany-balances', 'subsidiary-closing', 'accounting-changes-2027', 'jsox-guide', 'jsox-outsourcing', 'ipo-audit-prep', 'ipo-internal-control', 'sample-closing', 'sample-jsox'],
  jimusho: ['about', 'profile', 'office', 'news'],
  kansayaku: ['auditor', 'outside-auditor', 'candidate'],
  iriguchi: ['index', 'sitemap', 'contact'],
};
const NA = Object.values(SHURUI).flat();
// 文字数（空白を除く）
const moji = Object.fromEntries(NA.map(n => [n, fs.readFileSync(`${BUN}/${n}.txt`, 'utf8').replace(/\s+/g, '').length]));
const zen = NA.reduce((s, n) => s + moji[n], 0);
// 本文のリンク
const C = Object.fromEntries(NA.map(n => [n, {}]));
for (const n of NA) {
  let s = fs.readFileSync(`${SITE}/${n}.html`, 'utf8').replace(/<!--[\s\S]*?-->/g, ''); s = (s.match(/<main[\s\S]*?<\/main>/) || [s])[0];
  for (const m of s.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
    let h = m[1].replace(/^https:\/\/www\.kenji-sato\.jp\//, ''); if (/^(https?:|mailto:|tel:|#)/.test(h)) continue;
    let q = h.split('#')[0]; if (q === '' || q === './') q = 'index.html'; q = q.replace(/\.html$/, '');
    if (C[q] && q !== n) C[n][q] = (C[n][q] || 0) + 1;
  }
}
const kuru = Object.fromEntries(NA.map(n => [n, NA.reduce((s, q) => s + (C[q][n] || 0), 0)]));
const naka = (a, b) => (C[a][b] || 0) + (C[b][a] || 0);
const jun = [...NA].sort((a, b) => kuru[b] - kuru[a] || moji[b] - moji[a]);

// 文字の輪郭を 20 刻みの升に落とす（どの紙に、どれだけ字が載るかを見るため）
function masu(k, W, H, mx, my, q = 20) {
  const w = Math.ceil(W / q), h = Math.ceil(H / q), I = new Float32Array((w + 1) * (h + 1)), seg = [];
  for (const j of M[k].ji) {
    const t = j.d.match(/[MLQCZHV]|-?\d+/g); let i = 0, x = 0, y = 0, sx = 0, sy = 0, c = '';
    const N = () => +t[i++], L = (a, b) => { seg.push([x + mx, y + my, a + mx, b + my]); x = a; y = b; };
    while (i < t.length) {
      if (/[A-Z]/.test(t[i])) c = t[i++];
      if (c === 'M') { x = sx = N(); y = sy = N(); c = 'L'; } else if (c === 'L') { const a = N(), b = N(); L(a, b); } else if (c === 'H') L(N(), y); else if (c === 'V') L(x, N());
      else if (c === 'Q') { const a = N(), b = N(), e = N(), f = N(), x0 = x, y0 = y; for (let s = 1; s <= 4; s++) { const u = s / 4, v = 1 - u; L(v * v * x0 + 2 * v * u * a + u * u * e, v * v * y0 + 2 * v * u * b + u * u * f); } }
      else if (c === 'C') { const a = N(), b = N(), e = N(), f = N(), g = N(), l = N(), x0 = x, y0 = y; for (let s = 1; s <= 5; s++) { const u = s / 5, v = 1 - u; L(v ** 3 * x0 + 3 * v * v * u * a + 3 * v * u * u * e + u ** 3 * g, v ** 3 * y0 + 3 * v * v * u * b + 3 * v * u * u * f + u ** 3 * l); } }
      else if (c === 'Z') { L(sx, sy); }
    }
  }
  const P = new Uint8Array(w * h);
  for (let r = 0; r < h; r++) {
    const y = (r + .5) * q, X = [];
    for (const [a, b, c, d] of seg) if ((b <= y) !== (d <= y)) X.push([a + (y - b) / (d - b) * (c - a), d > b ? 1 : -1]);
    X.sort((a, b) => a[0] - b[0]); let n = 0;
    for (let i = 0; i < X.length - 1; i++) { n += X[i][1]; if (n) for (let c = Math.max(0, Math.ceil(X[i][0] / q - .5)); c < w && (c + .5) * q < X[i + 1][0]; c++) P[r * w + c] = 1; }
  }
  for (let r = 0; r < h; r++) for (let c = 0, s = 0; c < w; c++) { s += P[r * w + c]; I[(r + 1) * (w + 1) + c + 1] = I[r * (w + 1) + c + 1] + s; }
  const at = (x, y) => I[Math.max(0, Math.min(h, Math.round(y / q))) * (w + 1) + Math.max(0, Math.min(w, Math.round(x / q)))];
  return (x, y, W, H) => (at(x + W, y + H) - at(x, y + H) - at(x + W, y) + at(x, y)) / Math.max(1, (W * H) / q / q);
}

let seed = +(TANE || 11);
const R = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const maze = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

function wakeru(L, x, y, w, h, out) {            // L：[名前か群, 重さ] の並び
  if (L.length === 1) { const [n, m] = L[0]; if (typeof n === 'string') out[n] = [x, y, w, h]; else wakeru(maze(n), x, y, w, h, out); return; }
  const s = L.reduce((a, b) => a + b[1], 0), mato = s * (.3 + .4 * R()); let i = 0, a = 0;
  while (i < L.length - 1 && (i === 0 || a + L[i][1] / 2 < mato)) a += L[i++][1];
  const t = a / s, tate = w / h > (.75 + R() * .8);
  if (tate) { wakeru(L.slice(0, i), x, y, w * t, h, out); wakeru(L.slice(i), x + w * t, y, w * (1 - t), h, out); }
  else { wakeru(L.slice(0, i), x, y, w, h * t, out); wakeru(L.slice(i), x, y + h * t, w, h * (1 - t), out); }
}
const KATACHI = 1.7;                             // 黒い紙の縦横比。どこに出しても同じ形
function sagasu(k, W, H, mx, my, kai) {
  const ink = masu(k, W, H, mx, my), best = [];
  for (let n = 0; n < kai; n++) {
    const G = maze(Object.values(SHURUI).map(g => [g.map(p => [p, moji[p]]), g.reduce((s, p) => s + moji[p], 0)])), out = {};
    wakeru(G, 0, 0, W, H, out);
    const c = out.contact, r = c[2] / c[3]; if (r < 1.6 || r > 1.8) continue;
    if (c[0] < 60 || c[1] < 60 || c[0] + c[2] > W - 60 || c[1] + c[3] > H - 60) continue;
    if (ink(c[0] - 40, c[1] - 40, c[2] + 80, c[3] + 80) > .002) continue;
    let t = -Math.abs(r - KATACHI) * 8, shiro = 0;
    for (const p of NA) {
      if (p === 'contact') continue; const [x, y, w, h] = out[p], q = Math.max(w / h, h / w), v = ink(x, y, w, h);
      t -= Math.max(0, q - 1.7) ** 2 * 2.2; if (v < .02) { t -= .8 + w * h / (W * H) * 26; shiro++; } if (v > .72) t -= 2;
      if (/^(closing-improvement|jsox-ipo|ipo-preparation)$/.test(p)) t -= Math.max(0, q - 1.5) * 5 + (v < .12 ? 3 : 0);
    }
    best.push([t, out, shiro, r]); if (best.length > 400) { best.sort((a, b) => b[0] - a[0]); best.length = 60; }
  }
  best.sort((a, b) => b[0] - a[0]); return best;
}
// 黒い紙の比がちょうど KATACHI になるように、面の幅だけを直す
function totonoeru(o, W, H) { const c = o.contact, s = KATACHI / (c[2] / c[3]); return { W: W * s, out: Object.fromEntries(Object.entries(o).map(([n, [x, y, w, h]]) => [n, [x * s, y, w * s, h]])), s }; }

const KUMI = { yoko: { W: 4450, H: 2190, mx: 190, my: 132 }, tate: { W: 2330, H: 4210, mx: 190, my: 205 } };
const kai = +(process.argv[5] || 60000), kaku = process.argv[6] ? process.argv[6].split(',').map(Number) : [0, 0];
const res = { kumi: {}, kami: {} }; const kouho = {};
for (const [i, k] of ['yoko', 'tate'].entries()) {
  const Q = KUMI[k], b = sagasu(k, Q.W, Q.H, Q.mx, Q.my, kai); kouho[k] = b.slice(0, 12).map(x => x[1]);
  console.log(k, b.length, b.slice(0, 5).map(x => [x[0].toFixed(1), '白い紙' + x[2], x[3].toFixed(3)].join(' ')).join(' ｜ '));
  const { W, out, s } = totonoeru(b[kaku[i]][1], Q.W, Q.H);
  const sa = W - Q.W;                            // 増えた幅は、字の無い側へ回す
  res.kumi[k] = { w: +W.toFixed(2), h: Q.H, mx: Math.round(Q.mx + sa * .5), my: Q.my, mw: M[k].w, mh: M[k].h };
  for (const n of NA) (res.kami[n] ||= {})[k] = out[n].map(v => +v.toFixed(3));
}
const SH = Object.fromEntries(Object.entries(SHURUI).flatMap(([s, L]) => L.map(n => [n, s])));
for (const n of NA) {
  const j = jun.indexOf(n), o = res.kami[n], aite = NA.filter(q => q !== n && q !== 'contact' && q !== 'index' && naka(n, q)).sort((a, b) => naka(n, b) - naka(n, a) || moji[b] - moji[a])[0];
  Object.assign(o, { shurui: SH[n], moji: moji[n], kuru: kuru[n], jun: j, d: +(.6 * (3 / .6) ** (Math.max(0, j - 1) / (NA.length - 2))).toFixed(4), aite });
  if (n === 'contact') o.d = .55;
  o.kankei = NA.filter(q => q !== n && naka(n, q)).sort((a, b) => naka(n, b) - naka(n, a) || moji[b] - moji[a]).slice(0, 6);
}
for (const n of NA) for (const k of ['yoko', 'tate']) {   // 向き：いちばん行き来の多い紙のほうへ
  const o = res.kami[n], a = o[k], b = o.aite ? res.kami[o.aite][k] : a, Q = res.kumi[k], S = Math.max(Q.w, Q.h) * .42;
  const dx = (b[0] + b[2] / 2 - a[0] - a[2] / 2) / S, dy = (b[1] + b[3] / 2 - a[1] - a[3] / 2) / S, l = v => Math.max(-28, Math.min(28, v * 28));
  o[k + 'Muki'] = n === 'contact' ? [0, 0] : [+l(dx).toFixed(2), +l(dy).toFixed(2)];
}
res.zen = zen; res.katachi = KATACHI;
fs.writeFileSync(HERE + '/kami.json', JSON.stringify(res).replace(/("(?:services|closing|jsox|ipo|consolid|lease|internal|outside|aup|fraud|ai|online|osaka|journal|close|interc|subsid|account|sample|about|profile|office|news|auditor|candidate|index|sitemap|contact)[^"]*":\{)/g, '\n$1') + '\n');
fs.writeFileSync(process.argv[7] || '/dev/null', JSON.stringify(kouho));
// 画面で使う分だけを js/kami.js に。[x,y,幅,高さ,横の向き,縦の向き]×2（横長の画面・縦長の画面）と、目からの遠さ
const S = p => path.join(HERE, '..', p), r2 = v => +v.toFixed(2);
fs.writeFileSync(S('js/kami.js'), '/* 全ページの紙の置き場所。kata/wari.mjs が書き出す。手で直さない */\nwindow.KAMI = {\n  katachi: ' + KATACHI + ',\n' +
  ['yoko', 'tate'].map(k => `  ${k}: ${JSON.stringify(res.kumi[k])},`).join('\n') + '\n  k: {\n' +
  NA.map(n => `    '${n}': [${['yoko', 'tate'].map(k => JSON.stringify([...res.kami[n][k].map(r2), ...res.kami[n][k + 'Muki']])).join(', ')}, ${res.kami[n].d}],`).join('\n') + '\n  }\n};\n');
for (const k of ['yoko', 'tate']) fs.writeFileSync(S(`img/moji-${k}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${M[k].w}" height="${M[k].h}" viewBox="0 0 ${M[k].w} ${M[k].h}"><path fill="#15161d" d="${M[k].ji.map(j => j.d).join('')}"/></svg>`);

// 下層の紙の隅に置く切れ端の場所（css/kire.css）と、題のアイコン（img/shirushi.svg）
{
  const K = JSON.parse(fs.readFileSync(new URL('./kami.json', import.meta.url), 'utf8')), Q = K.kumi.yoko, r = v => +v.toFixed(1);
  const css = `/* それぞれのページの紙が、大きな字のどこを持っているか */\n:root{--kmx:${r(Q.mx)}px;--kmy:${r(Q.my)}px;--kmw:${r(Q.mw)}px;--kmh:${r(Q.mh)}px;--kx:0px;--ky:0px;--kw:0px;--kh:0px}\n` +
    Object.entries(K.kami).map(([n, o]) => `[data-p="${n}"],[data-waku="${n}"]{--kx:${r(o.yoko[0])}px;--ky:${r(o.yoko[1])}px;--kw:${r(o.yoko[2])}px;--kh:${r(o.yoko[3])}px}`).join('\n') + '\n';
  fs.writeFileSync(new URL('../css/kire.css', import.meta.url), css);
}
