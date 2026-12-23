// 器の形を、節の字数から決める。1節が1段で、半径も高さも 9.1×（字数の立方根）。水の量が、そのまま字の数になる
// jisuu(p) → [字数…]　　rinkaku([字数…], 選) → SVG の線（左右）　　hanbun(…) → 右端で半分切れた輪郭　　chiisai(H, 名) → 一覧の小さな器
const DEC = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const moji = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (m, e) => DEC[e]).replace(/\s+/g, '');
const NOZOKU = /^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|unordered|start|w|h|svg|svgSp|deco|desc|rowIds|figureAt|authorAt|img|kire|at|pos|kind|file|moto|alt|jsonld|tocId|titleId|cls|ask|text|html0)$/;
const kazoeru = x => { if (x === null || x === undefined) return 0; if (typeof x === 'string') return [...moji(x)].length; if (Array.isArray(x)) return x.reduce((s, v) => s + kazoeru(v), 0); if (typeof x !== 'object') return 0; let s = 0; for (const [k, v] of Object.entries(x)) { if (k === 'html' && x.type === 'figure' && x.blocks) continue; if (!NOZOKU.test(k)) s += kazoeru(v); } return s; };
export const KEI = 9.1;
export const jisuu = p => p.name === 'contact' || p.name === '404' || p.name === 'index' ? [] : p.sections.map(kazoeru).filter(n => n > 0);
export const hankei = n => KEI * Math.cbrt(Math.max(1, n));
const f1 = v => String(Math.round(v * 10) / 10);
// 半径の列から、右半分の輪郭（中心が x=0、水面が y=0）
export function migi(kazu, { bai = 1, fuchi = 58 } = {}) {
  const r = kazu.map(n => hankei(n) * bai), P = [`M${f1(r[0])} ${f1(-fuchi * bai)}`]; let y = 0;
  r.forEach((a, i) => {
    y += a; const b = r[i + 1];
    if (b === undefined) { const k = Math.min(16 * bai, a * .34); P.push(`V${f1(y - k)}Q${f1(a)} ${f1(y)} ${f1(a - k)} ${f1(y)}H0`); return; }
    const w = Math.min(a * .47, b * .47, 7 * bai + Math.abs(b - a) * .62); P.push(`V${f1(y - w)}C${f1(a)} ${f1(y - w * .2)} ${f1(b)} ${f1(y + w * .2)} ${f1(b)} ${f1(y + w)}`);
  });
  return { d: P.join(''), H: y, R: Math.max(...r), r };
}
// 一覧・メニューの小さな器。水面はどれも同じ高さ（y=0）
export function chiisai(H, na, { bai = .11, haba = 34, ue = 8, shita = 66 } = {}) {
  const p = H.P[na], k = p ? jisuu(p) : [], v = `<svg class="uc" viewBox="${-haba / 2} ${-ue} ${haba} ${ue + shita}" width="${haba}" height="${ue + shita}" aria-hidden="true" focusable="false">`;
  if (na === 'index') return `${v}<path d="M-8.8 -6.4V18.4Q-8.8 19.6 -7.4 19.6H7.4Q8.8 19.6 8.8 18.4V-6.4"/><path class="uc-m" d="M-8 0H8"/></svg>`;
  if (!k.length) return `${v}<path class="uc-m" d="M-7 0H7"/></svg>`;
  const m = migi(k, { bai }), h = `<path d="${m.d}"/>`; return `${v}${h}<g transform="scale(-1 1)">${h}</g><path class="uc-m" d="M${f1(-m.r[0] + .8)} 0H${f1(m.r[0] - .8)}"/></svg>`;
}
// ページの右（または左）に立つ器。絵は js/kihon.js が js/utsuwa.js で描く。JSなしでは、この輪郭が見える
export function utsuwa(p, H) {
  const k = jisuu(p); if (!k.length || p.shurui === 'chizu') return '';
  const m = migi(k), W = Math.ceil(m.R) + 2, T = 60, S = Math.ceil(m.H) + 2, h = `<path d="${m.d}"/>`;
  return `<div class="u" aria-hidden="true" data-k="${k.join(',')}" data-ko="${p.sections.map(s => s.id || '').join(',')}"><svg class="u-sen" viewBox="${-W} ${-T} ${W * 2} ${T + S}" width="${W * 2}" height="${T + S}" style="--r0:${f1(m.r[0])}px">${h}<g transform="scale(-1 1)">${h}</g></svg><i class="u-men"></i></div>`;
}
// 題のいちばん長い行が何字ぶんか（字の大きさを、行の数を変えずに決めるため）
export function daiji(p) {
  const h = p.hero, L = (h.enMain ? [h.en] : h.h1Lines && h.h1Lines.length ? h.h1Lines : [h.h1]).map(moji), haba = s => [...s].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? .60 : /[、。（）「」・／]/.test(c) ? .62 : .97), 0);
  let G = L.length > 1 || h.enMain ? L : (() => { const s = L[0], n = haba(s); if (n <= 9.6) return [s]; const k = (h.h1Kire && h.h1Kire.length > 1 ? h.h1Kire : [...H_NB(s)]).map(moji); let best = null; for (let i = 1; i < k.length; i++) { const a = k.slice(0, i).join(''), b = k.slice(i).join(''), m = Math.max(haba(a), haba(b)); if (!best || m < best.m) best = { m, g: [a, b] }; } return best ? best.g : [s]; })();
  return { gyou: G, zn: Math.round(Math.max(...G.map(haba)) * 100) / 100 };
}
function H_NB(s) { return s.match(/[^、。・（）]+[、。・）]?|（[^）]*）/g) || [s]; }
