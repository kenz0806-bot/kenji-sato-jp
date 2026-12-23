// 升の計算。1字＝1升。漢字は淡い升、そのほか（かな・英数字・記号）は濃い升。
// 書き出しのときに、正本の文から毎回作る。文を直せば、絵も変わる。js/zara.js と同じ決まり
import zlib from 'node:zlib'; import fs from 'node:fs'; import path from 'node:path';
import { IRO, rgb } from './iro.mjs';

export const kanji = c => /\p{Script=Han}/u.test(c);
export const nuku = h => String(h ?? '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/g, '').replace(/<span class="vh"[^>]*>[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '\u0001')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
export const tsume = s => nuku(s).replace(/[\s\u0001\u3000\u00a0]+/g, '');              // 文字だけ（空白なし）
export const bit = s => Uint8Array.from([...s], c => kanji(c) ? 1 : 0);
export const kosa = s => { const t = [...s]; return t.length ? t.filter(kanji).length / t.length : 0; };   // 漢字の割合

// ── PNG（色数の少ない絵。色は表で持つ） ─────────────────
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xFFFFFFFF; for (const x of b) c = t[(c ^ x) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; }; })();
const kan = (na, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(na, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(CRC(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
// px は色の番号（0〜3）の並び。iro は ['#RRGGBB' か null（すけて見える）]
export function png(w, h, px, iro) {
  const f = iro.length > 2 ? 2 : 1, retsu = Math.ceil(w * f / 8), d = Buffer.alloc((retsu + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = px[y * w + x]; if (v) d[y * (retsu + 1) + 1 + (x * f >> 3)] |= v << (8 - f - (x * f & 7)); }
  const I = Buffer.alloc(13); I.writeUInt32BE(w, 0); I.writeUInt32BE(h, 4); I[8] = f; I[9] = 3;
  const P = Buffer.from(iro.flatMap(c => c ? rgb(c) : [0, 0, 0])), T = Buffer.from(iro.map(c => c ? 255 : 0));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), kan('IHDR', I), kan('PLTE', P), kan('tRNS', T), kan('IDAT', zlib.deflateSync(d, { level: 9 })), kan('IEND', Buffer.alloc(0))]);
}
export const url = b => `url("data:image/png;base64,${b.toString('base64')}")`;

// ── 柱：1節＝1本。節の全文を、上から1字1升で組む ───────────────
// 幅 W を節の数で割り、いちばん長い節が高さ T に収まる、いちばん大きな升を選ぶ
export const okuri = m => m + Math.max(1, Math.round(m / 3));   // 行送り（升3：行間1）
export function hashira(bun, W, T, o = {}) {
  const n = bun.length; if (!n) return null; const haba = Math.floor(W / n), nagai = Math.max(...bun.map(b => b.length)); let m = o.saidai || 22, k = 1;
  for (; m > 1; m--) { k = Math.max(1, Math.floor(haba / m) - 2); if (Math.ceil(nagai / k) * okuri(m) <= T) break; }
  k = Math.max(1, Math.floor(haba / m) - 2); const g = okuri(m), gyou = bun.map(b => Math.ceil(b.length / k)), w = haba * n, h = Math.max(...gyou) * g - (g - m), px = new Uint8Array(w * h);
  bun.forEach((b, i) => { for (let j = 0; j < b.length; j++) { const x0 = i * haba + (j % k) * m, y0 = Math.floor(j / k) * g, v = b[j] ? 2 : 1; for (let y = 0; y < m; y++) px.fill(v, (y0 + y) * w + x0, (y0 + y) * w + x0 + m); } });
  return { m, g, k, haba, w, h, gyou, px };
}
// 節ごとの文字（題と本文。画面に出る順）
export const setsuBun = (p, H) => p.sections.map((s, i) => ({ id: s.id || '', t: tsume(s.title || s.label || ''), moji: tsume(H.setsu0(p, s)) })).filter(x => x.moji.length);
// ページの頭に立つ柱（PC と スマホ）。kurai＝暗い面
export function atamaE(p, H, kurai = true, o = {}) {
  let s = setsuBun(p, H); if (!s.length) s = [{ id: '', t: '', moji: tsume(H.main(p)) }];
  const b = s.map(x => bit(x.moji)), iro = kurai ? [null, IRO.koi, IRO.awai] : [null, IRO.sunaKoi, IRO.sunaAwai];
  const pc = hashira(b, o.W || 720, o.T || 420, o), sp = hashira(b, o.w || 390, o.t || 184, { saidai: o.spSaidai || 14 });
  return { s, pc: { ...pc, png: png(pc.w, pc.h, pc.px, iro) }, sp: { ...sp, png: png(sp.w, sp.h, sp.px, iro) } };
}

// 面：文を1枚の面に並べ、z 行ずれた逆の1枚と重ねて止めた絵（3色。合っている所は、すけて地の色）
export function menE(b, W, m, z = 1, iro = [null, IRO.koi, IRO.awai]) {
  const n = Math.floor(W / m), R = Math.ceil(b.length / n), g = okuri(m), w = n * m, h = R * g, px = new Uint8Array(w * h), A = (r, c) => b[(r * n + c) % b.length];
  for (let r = 0; r < R; r++) for (let c = 0; c < n; c++) { const v = A(r, c) - A(r + z, c); if (v) for (let y = 0; y < m; y++) px.fill(v > 0 ? 2 : 1, (r * g + y) * w + c * m, (r * g + y) * w + c * m + m); }
  return { m, g, n, R, w, h, png: png(w, h, px, iro) };
}

// ── 文の影：1文＝1行 ──────────────────────────
// トップの画面に出ている文（「。」で終わるもの）を、出てくる順に。data-nashi を付けた行は数えない
export function toppuBun(html) {
  const m = String(html).replace(/<!--[\s\S]*?-->/g, ''), a = m.slice(m.indexOf('<main'), m.indexOf('</main>')).replace(/<(details|h1|script|style|template)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*\bdata-nashi\b[^>]*>[\s\S]*?<\/[a-z0-9]+>/g, ''), G = [];
  for (const x of a.matchAll(/<(p|dd|h2|h3|li)\b[^>]*>([\s\S]*?)<\/\1>/g)) if (!/<(p|dd|h2|h3|li|ul|ol|dl|div)\b/.test(x[2])) for (const u of tsume(x[2]).match(/[^。]*。/g) || []) G.push(u);
  return G;
}
// 文の影の絵。1升 mw×mh、行送り g。かなの升は薄く、漢字の升は明るく
export function kageE(G, mw, mh, g, iro) { const w = Math.max(...G.map(x => [...x].length)) * mw, h = G.length * g, px = new Uint8Array(w * h); G.forEach((t, r) => [...t].forEach((c, i) => { const v = kanji(c) ? 2 : 1; for (let y = 0; y < mh; y++) px.fill(v, (r * g + y) * w + i * mw, (r * g + y) * w + i * mw + mw); })); return { w, h, url: url(png(w, h, px, iro)) }; }

// ── 全文：トップ＋下層36ページを、メニューの順に ──────────────────
let zen = null;
export function zenbun(H) {
  if (zen) return zen; const J = ['index', ...H.KUMI.flatMap(k => k.p.map(x => x[0])), '404'], o = [];
  for (const n of J) {
    let t = ''; if (n === 'index') { const f = path.join(H.an.dir, 'index.html'); if (fs.existsSync(f)) { const s = fs.readFileSync(f, 'utf8'); t = tsume(s.slice(s.indexOf('<main'), s.indexOf('</main>'))); } } else t = tsume(H.main(H.P[n]));
    o.push({ n, moji: t });
  }
  return zen = { moji: o.map(x => x.moji).join(''), page: o.map(x => [x.n, x.moji.length]) };
}
// 全文を1字1ビットにして、js から読める形で書く
export function kakuZen(H) {
  const z = zenbun(H), b = bit(z.moji), d = Buffer.alloc(Math.ceil(b.length / 8)); b.forEach((v, i) => { if (v) d[i >> 3] |= 128 >> (i & 7); });
  fs.mkdirSync(path.join(H.an.dir, 'data'), { recursive: true });
  fs.writeFileSync(path.join(H.an.dir, 'data/zen.js'), `/* 書き出しの道具が、正本の全文から作る。手で直さない。${b.length}字 */\nwindow.ZEN={n:${b.length},p:${JSON.stringify(z.page)},b:"${d.toString('base64')}"};\n`);
  return { n: b.length, kanji: b.reduce((a, v) => a + v, 0), page: z.page };
}
