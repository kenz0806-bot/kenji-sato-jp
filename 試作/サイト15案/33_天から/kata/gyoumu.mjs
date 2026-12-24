// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { saimon } from './saimon.mjs';
import { DOUGU } from './gyoumu-dougu.mjs';
import { ZU } from './gyoumu-zu.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
const L = x => x || [], R = x => Math.round(x * 10) / 10;
let P = null;                                                                                      // いま書いているページ

// ── 線の帯：1つの点から出る線だけで、面を刷る ─────────────────────
export const suji = (H, na, { w = 1440, h = 400, cx = 720, cy = -420, n = 132, koi = .60, ana = [] } = {}) => {
  const r = H.tane('suji-' + na), a = r() * 9, b = r() * 9, k = -cy / (h - cy), m = (w + 240) / n, d = [];
  for (let i = 0; i <= n; i++) {
    const x = -120 + m * i; let f = Math.min(.95, Math.max(.05, koi + .22 * Math.sin(i * .31 + a) * Math.sin(i * .083 + b) + .13 * Math.sin(i * 1.7 + b) + .10 * (r() - .5)));
    for (const [p, q, t = .06] of ana) if (x > p && x < q) f = t;
    const u = m * f / 2, y = cx + (x - cx) * k, v = u * k; d.push(`M${R(y - v)} 0L${R(x - u)} ${h}H${R(x + u)}L${R(y + v)} 0Z`);
  }
  return `<svg class="g-suji" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><path d="${d.join('')}" fill="currentColor"/></svg>`;
};

// ── 部品 ──────────────────────────────────────────
const APEX = { 'closing-improvement': 1010, 'jsox-ipo': 420, 'ipo-preparation': 180, 'consolidated-closing': 1180, 'internal-audit': 720, 'lease-accounting': 1060, 'outside-cfo': 980, 'fraud-investigation': 1300, aup: 560, ai: 1120 };
export const buhin = {
  // ご相談の場面：線の帯の前に、何も刷らない札が、相談の数だけ下がる
  links: (b, H, moto) => {
    if (b.role !== 'scenes') return moto(b);
    const N = b.items.map(i => H.text(i.t).length), x = Math.min(...N), y = Math.max(...N); let i = -1;
    const u = moto(b).replace(/<li(?=[ >])/g, () => { i++; return `<li style="--o:${R((N[i] - x) / Math.max(1, y - x))};--i:${i}"`; }).replace('class="b-saki r-scenes"', `class="b-saki r-scenes g-fuda" style="--n:${N.length}"`);
    return `<div class="g-obi">${suji(H, P.name, { cx: APEX[P.name] || 720, cy: -360 - 60 * N.length, koi: .66 })}${u}</div>`;
  },
  figure: (b, H, moto) => { if (b.moto === 'ito') return ''; const z = b.moto && ZU[b.moto + (b.moto === 'basho' ? '-' + P.name : '')]; return z ? z(b, H, moto, P) : moto(b); },
};

// ── 節の見分け ───────────────────────────────────────
const shurui = s => { const B = L(s.blocks), a = t => B.some(t); return a(b => b.role === 'flow' && b.type === 'steps') ? 'nagare' : a(b => b.role === 'dankai') ? 'dankai' : a(b => b.role === 'scenes') ? 'bamen' : a(b => b.role === 'qa') ? 'toi' : a(b => b.type === 'person') && P.kumi && P.kumi.oya === 'services' ? 'mikata' : ''; };
const NAGARE = { 'closing-improvement': 'a', 'ipo-preparation': 'b', 'consolidated-closing': 'c', 'internal-audit': 'd', 'lease-accounting': 'b', 'outside-cfo': 'c', 'fraud-investigation': 'd', aup: 'a', ai: 'c' };
export const setsu = (p, s, H) => {
  P = p; const k = shurui(s), z = ZU[p.name + '#' + (s.id || p.sections.indexOf(s))]; let h = H.setsu0(p, s);
  h = h.replace('class="s s2"', `class="s s2${k ? ' k-' + k : ''}${k === 'nagare' ? ' n-' + (NAGARE[p.name] || 'a') : ''}"`);
  if (z) h = z(h, H, p, s);                                                                         // 図を足す（文は、その節の言葉から）
  const d = DOUGU[p.name]; if (d && d.ato === s.id) h += '\n' + d.html(H, p, suji);                 // 道具を、その節のあとに置く
  return h;
};

// ── 頭 ───────────────────────────────────────────
const haba = t => [...t].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? .60 : /[・（）「」、。]/.test(c) ? .62 : 1), 0);
const KATA = { services: 'mitsu', 'jsox-ipo': 'akari', 'ipo-preparation': 'migi', 'internal-audit': 'tate', 'outside-cfo': 'ue', about: 'hito', profile: 'migi', office: 'shita', candidate: 'shita', auditor: 'shita', 'outside-auditor': 'shita' };
const YUKI = { services: ['core', 'fees'], 'closing-improvement': ['dougu', 's2'], 'jsox-ipo': ['dougu', 's2'], 'ipo-preparation': ['dougu', 's2'], 'consolidated-closing': ['dougu', 's1'], 'internal-audit': ['audit-scope', 's1'], 'lease-accounting': ['dougu', 's1'], 'outside-cfo': ['dougu', 's1'], 'fraud-investigation': ['first-response', 's2'], aup: ['matching-records', 's-scenes'], ai: ['s1', 's-scenes'], online: ['s1', 's3'], osaka: ['s1', 's2'], about: ['message', 'profile'], candidate: ['s2', 's6'], 'outside-auditor': ['s3', 's5'] };
const yuki = (p, H) => {
  const A = L(YUKI[p.name]).map(i => i === 'dougu' ? DOUGU[p.name] && { href: '#dougu', t: DOUGU[p.name].dai } : H.mokuji(p).find(m => m.href === '#' + i)).filter(Boolean);
  return A.length ? `<nav class="g-yuki" aria-label="このページの行き先"><ul>${A.map(m => `<li><a href="${m.href}">${m.t}</a></li>`).join('')}</ul></nav>` : '';
};
// 題のすぐ下に置く1行
const SOE = { 'closing-improvement': '見上げる前に、元帳を見る。', 'jsox-ipo': '偶然には、たよりません。', 'ipo-preparation': '上場は、願うより、逆算する。', contact: 'ここからは、人が答えます。', about: 'ふだんは、京都の地上にいます。' };
const TASU = {
  services: (p, H) => `<ul class="g-tsutsumi" aria-label="主な支援">${['closing-improvement', 'jsox-ipo', 'ipo-preparation'].map((n, i) => `<li style="--i:${i}">${H.link(n, `<span class="k-no">0${i + 1}</span> ${H.P[n].mijikai}`, { at: { 'data-tsutsumi': i } })}</li>`).join('')}</ul>`,
  'ipo-preparation': () => `<ol class="g-hashigo" aria-hidden="true">${['N', 'N-1', 'N-2', 'N-3'].map((t, i) => `<li style="--i:${i}"><span lang="en">${t}</span>期</li>`).join('')}</ol>`,
};

export const page = (p, H) => {
  P = p; const h = p.hero, t = H.text(h.enMain ? h.en : h.h1), ya = haba(t), gyou = ya > 9.2 ? 2 : 1, dai = Math.min(8.2, 41 / (gyou > 1 ? Math.max(ya * .56, 7.4) : ya)), k = KATA[p.name] || 'hidari';
  let s = H.main(p);
  s = s.replace('<header class="d-atama">', `<header class="d-atama h-${k}" style="--dai:${R(dai * 10) / 10}vw">`);
  s = s.replace(/<\/header>/, `${p.shurui === 'soudan' ? '' : yuki(p, H)}${TASU[p.name] ? TASU[p.name](p, H) : ''}</header>`);
  if (SOE[p.name]) s = s.replace(/<h1 class="d-dai"[^>]*>.*?<\/h1>(?:<p class="d-dai2">.*?<\/p>)?/s, m => `${m}<p class="d-soe">${SOE[p.name]}</p>`);
  if (ZU[p.name]) s = ZU[p.name](s, H, p, suji);
  if (DOUGU[p.name]) s += '\n<script src="js/gyoumu-dougu.js" defer></script>';
  return s;
};
