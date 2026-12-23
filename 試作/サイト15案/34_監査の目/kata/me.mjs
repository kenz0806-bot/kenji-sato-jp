// 1枚の「目」を、ページの文から数えて作る（kakidashi.mjs が呼ぶ頭・足・型の、どこからでも使える）
//   katachi(p)        … { atsumi 厚み（100字で1px）, mado [上,中,下] 窓の高さ（合わせて456）, kazu [問い, 根拠, 決定] }
//   svg(形, o)        … 動かない「目」の絵（描く機能が無い所・印刷でも出る）。o = { kaku 角度, neru 寝かせる, h 高さ, iro 'shiro'|'sumi', dx,dy 見る軸からのずれ, suke 窓を抜く }
//   me(p, o)          … 下層で使う1組（絵＋刻印）。js/kihon.js が見つけて、つかんで回せる物にする
//   sen(p)            … 真横から見た1本の線（太さ＝厚み）。一覧・メニュー・足に使う
import { text } from '../../共通/buhin.mjs';
import { mado as NA, kokuin } from './kotoba.mjs';
const L = x => Array.isArray(x) ? x : x ? [x] : [], N = x => +x.toFixed(2);
const NOZOKU = /^(type|id|ids|href|src|rel|target|level|lang|mime|role|only|fold|figure|unordered|start|w|h|svgSp|deco|label|desc|groupStart|rowIds|no|figureAt|authorAt|img|kire|moto|alt|titleId|tId|download|nameHref|state|carry|dir|part|marks?|groupLabel)$/;
function moji(x) {
  if (x === null || x === undefined) return ''; if (typeof x === 'string') return text(x); if (typeof x !== 'object') return '';
  if (Array.isArray(x)) return x.map(moji).filter(Boolean).join(' ');
  if (x.type === 'form' || x.type === 'html') return text(x.html);
  if (x.type === 'figure' && x.blocks) x = { ...x, html: undefined };
  return Object.entries(x).filter(([k, v]) => !NOZOKU.test(k) || k === 'figure' && typeof v === 'object').map(([, v]) => moji(v)).filter(Boolean).join(' ');
}
const OBOE = new Map();
export function katachi(p) {
  if (OBOE.has(p.name)) return OBOE.get(p.name);
  const s = moji([p.hero && p.hero.lead, p.sections]), kazu = [/か。|か？/g, /根拠|記録|資料|出典/g, /決め|決定|判断|承認/g].map(r => (s.match(r) || []).length), t = kazu[0] + kazu[1] + kazu[2];
  const o = { atsumi: +(p.jisuu / 100).toFixed(1), mado: p.name === 'index' || !t ? [152, 152, 152] : kazu.map(v => +(456 * .24 + 456 * .28 * v / t).toFixed(1)), kazu };
  OBOE.set(p.name, o); return o;
}

const maze = (a, b, t) => '#' + [1, 3, 5].map(i => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0'); }).join('');
let ban = 0;
export function svg({ atsumi = 16, mado = [152, 152, 152] } = {}, o = {}) {
  const { kaku = 0, neru = 0, h = 440, iro = 'shiro', dx = 0, dy = 0, suke = false, cls = 'me-e' } = o, D = o.D || h * 3.2, s = h / 860, hz = Math.max(atsumi / 2, .02), b = Math.min(h * .0042, hz * .42), sumi = iro === 'sumi', id = 'm' + (++ban);
  const X = [-375, -268, 268, 375].map(v => v * s), Y = [430]; let k = 430; for (const v of [90, mado[0], 88, mado[1], 88, mado[2], 88, 50]) Y.push(k -= v); Y.forEach((v, i) => { Y[i] = v * s; });
  const ca = Math.cos(kaku * Math.PI / 180), sa = Math.sin(kaku * Math.PI / 180), cn = Math.cos(neru * Math.PI / 180), sn = Math.sin(neru * Math.PI / 180);
  const mawasu = ([x, y, z]) => { const a = x * ca + z * sa, c = -x * sa + z * ca; return [a, y * cn - c * sn, y * sn + c * cn]; };
  const ten = p => { const q = mawasu(p), z = q[2] - hz, w = D / (D - z), x = (q[0] + dx) * w - dx, y = (q[1] - dy) * w + dy; return [N(x), N(-y)]; };
  const mieru = (n, p) => { const m = mawasu(n), q = mawasu(p); return -(q[0] + dx) * m[0] - (q[1] - dy) * m[1] + (D - q[2] + hz) * m[2] > 0; };
  const HI = [-.215, .609, .763], tone = n => { const m = mawasu(n), l = Math.hypot(...m), d = Math.max(0, (m[0] * HI[0] + m[1] * HI[1] + m[2] * HI[2]) / l), r = Math.max(0, m[0] / l); return sumi ? maze('#070708', '#4A4A4E', d * .8 + r * .25) : maze('#74726E', '#FDFCFA', .1 + d * 1.0 + r * .5); };
  const men = L => 'M' + L.map(p => ten(p).join(' ')).join('L') + 'Z', IRO = {}, nuru = (c, d) => { (IRO[c] = IRO[c] || []).push(d); }, dasu = () => { const r = Object.entries(IRO).map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join(''); for (const c in IRO) delete IRO[c]; return r; };
  const SOTO = [[0, 8, 1, 1], [0, 0, 1, -1], [3, 0, -1, -1], [3, 8, -1, 1], [2, 8, 1, 1], [2, 7, 1, 1], [1, 7, -1, 1], [1, 8, -1, 1]], MADO = [1, 3, 5].map(i => [[1, i, -1, 1], [1, i + 1, -1, -1], [2, i + 1, 1, -1], [2, i, 1, 1]]);
  const P = (p, z, naka) => [X[p[0]] + (naka ? p[2] * b : 0), Y[p[1]] + (naka ? p[3] * b : 0), z];
  const muki = (p, q, w) => p[0] === q[0] ? [p[0] === 0 ? -1 : p[0] === 3 ? 1 : w ? (p[0] === 1 ? 1 : -1) : (p[0] === 1 ? 1 : -1), 0, 0] : [0, w ? (p[1] % 2 ? -1 : 1) : (p[1] === 0 ? 1 : -1), 0];
  const zm = hz - b, zg = hz * .3; let t = '';
  // 外の側面 → 窓のガラス → 窓の内側 → 正面 → 面取り
  SOTO.forEach((p, i) => { const q = SOTO[(i + 1) % 8], n = muki(p, q, 0); if (mieru(n, P(p, 0))) nuru(tone(n), men([P(p, zm), P(q, zm), P(q, -zm), P(p, -zm)])); }); t += dasu();
  if (!suke) t += MADO.map((w, i) => `<path fill="url(#${id}g)" d="${men(w.map(p => P(p, zg)))}"/>`).join('');
  t += `<path fill="none" stroke="${sumi ? '#2F9C88' : '#9ADBCB'}" stroke-width="${N(Math.max(1, h * .0024))}" stroke-opacity=".85" d="${MADO.map(w => { const g = h * .0014; return men(w.map(p => [X[p[0]] - p[2] * g, Y[p[1]] - p[3] * g, zg])); }).join('')}"/>`;
  MADO.forEach(w => w.forEach((p, i) => { const q = w[(i + 1) % 4], n = muki(p, q, 1); if (mieru(n, P(p, 0))) nuru(maze(tone(n), '#000000', sumi ? .2 : .16), men([P(p, zm), P(q, zm), P(q, zg), P(p, zg)])); })); t += dasu();
  t += `<path fill="url(#${id}m)" fill-rule="evenodd" d="${[SOTO, ...MADO].map(w => men(w.map(p => P(p, hz, 1)))).join('')}"/>`;
  [SOTO, ...MADO].forEach((w, wi) => w.forEach((p, i) => { const q = w[(i + 1) % w.length], n = muki(p, q, wi); nuru(tone([n[0] * .7, n[1] * .7, .7]), men([P(p, zm), P(q, zm), P(q, hz, 1), P(p, hz, 1)])); })); t += dasu();
  const W = 750 * s, c = Math.max(.35, ca * cn), m0 = sumi ? maze('#1A1A1B', '#343437', c) : maze('#A9A7A2', '#F8F7F4', c), m1 = sumi ? '#151516' : maze('#8F8D89', '#D8D6D1', c);
  return `<svg class="${cls}" viewBox="${N(-W / 2)} ${N(-h / 2)} ${N(W)} ${N(h)}" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}m" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${m0}"/><stop offset="1" stop-color="${m1}"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#26282A"/><stop offset=".55" stop-color="#111214"/></linearGradient></defs>${t}</svg>`;
}

const wari = m => m.map((v, i) => `--m${i + 1}:${N(v / 8.6)}%`).join(';');
export function kokuinHtml() { return `<div class="me-ita" aria-hidden="true">${NA.map((t, i) => `<span class="me-k me-k${i + 1}">${t}</span>`).join('')}<span class="me-k me-k4"><span lang="en">${kokuin[0]}</span>　${kokuin[1]}</span></div>`; }
export function me(p, o = {}) {
  const k = { ...katachi(p), ...(o.katachi || {}) }, kaku = o.kaku || 0, h = o.h || 440, iro = o.iro || 'shiro';
  return `<div class="me ${o.cls || ''}" data-me data-iro="${iro}" data-kaku="${kaku}"${o.neru ? ` data-neru="${o.neru}"` : ''} data-atsumi="${k.atsumi}" data-h="${h}" data-mado="${k.mado}" style="${wari(k.mado)};--at:${N(k.atsumi / h)};--ka:${kaku}deg">${svg(k, { ...o, kaku, h, iro })}${o.kokuin === false ? '' : kokuinHtml()}</div>`;
}
export const sen = (p, cls = 'sen') => `<i class="${cls}" style="--at:${katachi(p).atsumi}" aria-hidden="true"></i>`;
export { wari };
