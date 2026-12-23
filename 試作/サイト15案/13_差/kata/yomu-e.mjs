// 映し絵：ページごとの2つの光の形（0〜120 × 0〜80）。頭の絵を小さくしたもの。
// 一覧・関連・見取り図で使う。数は、正本の中の数（行の数・金額・日数・段の数）から出す
const S = (p, id) => p.sections.find(s => s.id === id);
const sagasu = (x, f) => { let o = null; JSON.stringify(x, (k, v) => { if (!o && v && typeof v === 'object' && f(v)) o = v; return v; }); return o; };
const atsume = (x, f) => { const o = []; JSON.stringify(x, (k, v) => { if (v && typeof v === 'object' && f(v)) o.push(v); return v; }); return o; };

export function tsukuru(H) {
  const P = H.P, E = {};
  // 期末をはさむ2本の帯。前へ移った分だけ、後ろが短い
  { const a = 34; E['close-faster'] = { g: [[-2, 18, 122 - a, 36]], m: [[a, 28, 122 - a, 36]] }; }
  // 会社の帯は端から端まで。委託先は途中だけ
  E['closing-outsourcing'] = { g: [[-2, 34, 124, 26]], m: [[46, -2, 30, 74]] };
  // 率と金額：円の面積で比べる
  { const R = 30; E['consolidation-package'] = { G: [[31, 42, R], [90, 42, R * Math.sqrt(3 / 80)]], M: [[31, 42, R * Math.sqrt(1 / 375)], [90, 42, R]] }; }
  // 11枚の請求書。2枚だけ片方にしか無い
  { const K = [206.8, 88, 154, 120, 55, 176, 96.8, 138.6, 74.8, 110, 60], zen = K.reduce((a, b) => a + b, 0), T = 72; let y = 4; const g = [], m = []; K.forEach((k, i) => { const h = k / zen * T; const nokori = i === 3 || i === 10; g.push([nokori ? 14 : 26, y, 60, h - .5]); if (!nokori) m.push([26, y, 72, h - .5]); y += h; }); E['intercompany-balances'] = { g, m }; }
  // 8社：規模の順と、確かめる順
  { const r = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5].map(x => x * .62), X = L => { let x = 6; return L.map(q => { const c = x + q; x = c + q + 2.2; return c; }); }; const kibo = r, jun = [r[0], r[7], ...r.slice(1, 7)], xg = X(kibo), xm = X(jun); E['subsidiary-closing'] = { G: kibo.map((q, i) => [xg[i], 40, q]), M: jun.map((q, i) => [xm[i], 40, q]) }; }
  // 決まった2つは両方の光、案の2つは片方だけ。始まりの日で左の端がそろう
  E['accounting-changes-2027'] = { g: [[24, 8, 100, 14], [24, 25, 100, 14]], m: [[24, 8, 100, 14], [24, 25, 100, 14], [24, 42, 100, 14], [86, 59, 40, 14]] };
  // 段：決めた範囲の中だけを、6段で進む
  { const g = [[-2, 6, 124, 12]], m = []; for (let i = 0; i < 6; i++) m.push([30 + i * 11, 6 + i * 11, 124, 11.2]); for (let i = 1; i < 6; i++) g.push([30 + i * 11, 6 + i * 11, 34, 11.2]); E['jsox-guide'] = { g, m }; }
  // 経営者の柱は上から下まで。専門家は途中だけ
  E['jsox-outsourcing'] = { g: [[44, -2, 24, 84]], m: [[54, 22, 40, 34]] };
  // 4期の柱。監査証明は、直前の2期だけ
  { const w = 21, y = [26, 20, 14, 8], g = y.map((t, i) => [12 + i * 25, t, w, 82 - t]); E['ipo-audit-prep'] = { g, m: [[33, 30, 58, 60]].map(() => [35.5, 34, 49, 60]) }; }
  // 契約書から入金の記録まで、4枚がつながって重なる
  { const g = [], m = []; for (let i = 0; i < 4; i++) (i % 2 ? m : g).push([10 + i * 21, 10 + i * 10, 30, 26]); E['ipo-internal-control'] = { g, m }; }
  // 前期44日・今期41日
  { const g = [], m = [], w = 108 / 44; for (let i = 0; i < 44; i++) { g.push([6 + i * w, 14, w * .62, 44]); if (i < 41) m.push([6 + i * w, 22, w * .62, 44]); } E['sample-closing'] = { g, m }; }
  // 課題8件：優先度が高いほど、ずれが大きい
  { const z = { high: 26, mid: 15, low: 6 }, K = atsume(P['sample-jsox'].sections, v => typeof v.level === 'string' && v.no).map(v => v.level); E['sample-jsox'] = { g: K.map((k, i) => [30 - z[k] * .5, 6 + i * 8.7, 60, 7]), m: K.map((k, i) => [30 + z[k] * .5, 6 + i * 8.7, 60, 7]) }; }
  // 3枚のA4。線は20本
  { const g = [], m = []; [7, 7, 6].forEach((n, i) => { for (let k = 0; k < n; k++) (i % 2 ? m : g).push([15 + i * 27, 8 + i * 5 + k * 7.6, 36, 6.2]); }); E['closing-controls-check'] = { g, m }; }
  return E;
}
