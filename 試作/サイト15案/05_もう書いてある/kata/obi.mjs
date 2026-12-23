// この案の部品（書き出すときに使う）。gyoumu.mjs・yomu.mjs・bubun.mjs から  import * as O from './obi.mjs'  で使う。
//   O.main(p, H)            既定の並び（頭だけ、幅いっぱいの題と相談文の帯に置きかえたもの）
//   O.atama(p, H)           頭：いまの位置・幅いっぱいの題・導入・書いた人・相談文の帯・頭の図
//   O.daiji(p, H)           題（h1）だけ
//   O.ooji(H, 文, 切れ目, o) 好きな文を、置いた場所の幅いっぱいに組む
//   O.futoi(H, 文, o)       太った帯（藍の面に、白い大きな字）
//   O.soudan(p, H, o)       そのページに近い相談文の帯（1〜3本）。o.k で文を選ぶ
//   O.totonoe(H, html)     文の終わりに1文字だけ残らないようにする（page の最後に通す。O.main には入っている）
//   O.nagasa(H, [{n, t, soe, men}], o)  長さの帯の図。n が長さ、men は shiro・usui・ao・sumi
//   O.taba(中身の並び, o)   帯の束。触れた1本が太り、ほかが同じだけ細る
import fs from 'node:fs';
const HABA = JSON.parse(fs.readFileSync(new URL('./jihaba.json', import.meta.url), 'utf8'));

// ── 幅いっぱいの字 ─────────────────────────────
const MA = .055, YOSE = .7, HAN = /[!-~]/, AKI = /[\s　]/;
const ji1 = c => { const j = HABA[c]; return j ? { o: j[0] / 1000, l: j[1] / 1000, r: j[2] / 1000 } : { o: HAN.test(c) ? .6 : 1, l: .05, r: .05 }; };
const tsume = (a, b) => { if (!a || !b || AKI.test(a) || AKI.test(b) || HAN.test(a) && HAN.test(b)) return 0; const aki = ji1(a).r + ji1(b).l; return aki > MA ? Math.round((MA - aki) * YOSE * 50) / 50 : 0; };
const m2 = n => +n.toFixed(3);
const haba = s => { const c = [...s]; let w = 0; c.forEach((x, i) => { w += ji1(x).o + (i ? tsume(c[i - 1], x) : 0); }); return w - ji1(c[0]).l - ji1(c[c.length - 1]).r; };   // 墨の左端から右端まで
// 折り方：高さの合計が mato に近く、行ごとの大きさの差が小さいものを選ぶ。大きさは幅を1とした割合
function oru(k, { mato, saitei, saidai = 9, gyou = 4 }) {
  let yoi = null; const n = k.length;
  for (let bit = 0; bit < 1 << (n - 1); bit++) {
    const g = [[0]]; for (let i = 1; i < n; i++) if (bit >> (i - 1) & 1) g.push([i]); else g[g.length - 1].push(i);
    if (g.length > gyou) continue;
    const f = g.map(x => Math.min(saidai, 1 / haba(x.map(i => k[i]).join('')))), H = f.reduce((a, b) => a + b * 1.12, 0), lo = Math.min(...f), hi = Math.max(...f);
    const ten = Math.abs(H - mato) / mato + (lo < saitei ? 6 * (saitei / lo - 1) : 0) + .3 * (hi / lo - 1) + (hi / lo > 1.8 ? 2 * (hi / lo - 1.8) + .5 : 0);
    if (!yoi || ten < yoi.ten) yoi = { ten, g, f, H };
  }
  return yoi;
}
const tsumeji = (H, s, tsugi) => { const c = [...s]; let o = ''; c.forEach((x, i) => { const t = tsume(x, c[i + 1] ?? tsugi); o += t ? `<span style="letter-spacing:${m2(t)}em">${H.esc(x)}</span>` : H.esc(x); }); return o; };
// 文節分けが「連結決／算」で割る所をつなぐ（文節の並びと、包んだ html の両方）
const kiru = (H, s) => H.kiru(s).reduce((a, x) => { const z = a[a.length - 1]; if (z && /連結[決精計]$/.test(z) && x[0] === '算') a[a.length - 1] = z + x; else a.push(x); return a; }, []);
const tsunagu = s => s.replace(/(連結[決精計])<\/span><span class="(?:nb|o-owari)">算/g, '$1算');
// 切れ目：手で決めた切れ目（kire）を使い、長い所だけ文節でさらに切る
export const kirime = (H, s, kire) => { if (kire && kire.te) return kire.te; const t = H.text(s), k = Array.isArray(kire) && kire.map(H.text).join('') === t ? kire.map(H.text) : [t]; return k.flatMap(x => [...x].length > 7 ? kiru(H, x) : [x]).filter(Boolean); };
// 組んだ字と、最初と最後の行の大きさ（まわりの空きに使う）
export function kumu(H, s, kire, o = {}) {
  const k = kirime(H, s, kire), p = oru(k, { mato: .24, saitei: .05, gyou: 3, ...o.pc }), q = oru(k, { mato: .56, saitei: .082, gyou: 5, ...o.sp }), iti = {};
  const okuru = (r, a, b) => r.g.forEach((g, n) => g.forEach((i, j) => {
    const v = iti[i] = iti[i] || {}, c = [...k[i]]; v[a] = m2(r.f[n] * 99.7);
    if (!j) v[a + 'l'] = m2(-ji1(c[0]).l); if (j === g.length - 1 && n < r.g.length - 1) v[b] = 1;
  }));
  okuru(p, 'p', 'bp'); okuru(q, 's', 'bs');
  const html = k.map((x, i) => { const v = iti[i]; return `<span class="nb" style="--p:${v.p};--s:${v.s}${v.pl !== undefined ? `;--pl:${v.pl}` : ''}${v.sl !== undefined ? `;--sl:${v.sl}` : ''}">${tsumeji(H, x, k[i + 1] && k[i + 1][0])}</span>${v.bp ? '<br class="o-bp">' : ''}${v.bs ? '<br class="o-bs">' : ''}`; }).join(''), z = a => m2(a * 99.7);
  return { html, st: `--p1:${z(p.f[0])};--p9:${z(p.f[p.f.length - 1])};--s1:${z(q.f[0])};--s9:${z(q.f[q.f.length - 1])}` };
}
export const ooji = (H, s, kire, o) => kumu(H, s, kire, o).html;

// ── 題と頭 ──────────────────────────────────
const TE = { about: ['佐藤健司', '（さとうけんじ）と', '事務所について'], candidate: ['佐藤 健司 ', '社外監査役候補者', 'プロフィール'], 'closing-improvement': ['決算・', '開示支援'], 'jsox-ipo': ['内部統制・', 'J-SOX'], 'ipo-preparation': ['IPO', '準備支援'], ai: ['AI・ITの', '活用'], aup: ['AUP業務', '（合意された', '手続）'], 'sample-closing': ['決算', 'スケジュール表', '説明用サンプル'] };   // 折ってよい所を、手で決めた題
// 英語が h1 のページ（about・services・auditor）は、日本語の題のほうを大きく組む
export function daiji(p, H, o = {}) {
  const h = p.hero, vh = h.vh ? `<span class="vh">${h.vh}</span>` : '', g = kumu(H, h.h1, TE[p.name] ? { te: TE[p.name] } : h.kire || h.h1Kire, o), x = o.nashi || '';
  const label = h.label ? `<p class="d-label" lang="en">${h.label}</p>` : '';
  if (h.enMain) return `${label}<h1 class="d-dai o-chiisai" lang="en">${h.en}${vh}</h1><p class="d-dai2 o-ooji" style="${g.st}">${g.html}</p>`;
  return `${label}<h1 class="d-dai o-ooji" style="${g.st}">${g.html}${vh}</h1>${h.k2 ? `<p class="d-dai2">${H.dai(h.k2)}</p>` : ''}${h.en ? `<p class="d-en" lang="en">${h.en}</p>` : ''}${x}`;
}
export const atama = (p, H, o = {}) => tsunagu(`<header class="d-atama o-atama">${H.michi(p)}${daiji(p, H, o)}<div class="d-lead">${totonoe(H, H.lead(p))}</div>${H.chosha(p)}${soudan(p, H)}${totonoe(H, H.atamazu(p))}</header>`);
export const main = (p, H, o) => totonoe(H, H.main(p)).replace(/<header class="d-atama">[\s\S]*?<\/header>\n?(?=<nav class="d-mokuji"|\n|<div class="d-hon")/, () => atama(p, H, o) + '\n');

// 文の終わりが1文字だけ残らないように、最後の2文節を割れなくする。page の最後に通す： O.totonoe(H, html)
const wari = s => `<span class="o-owari">${s}</span>`, jisuu = s => [...s].length;
// 読み上げの名前（aria-label）に、見えている字が入っていないリンク：短い字は名前の頭に足し、長い字（見本の表など）は名前を外して、そのまま読ませる
const nuki = s => s.replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, ''), moji = s => nuki(s).replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const namae = s => s.replace(/<a\b([^>]*?) aria-label="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (m, a, l, b, t) => {
  if (!moji(t) || moji(l).includes(moji(t))) return m; const j = nuki(t).trim().replace(/"/g, '&quot;');
  return [...j].length > 40 ? `<a${a}${b}>${t}</a>` : `<a${a} aria-label="${j}：${l}"${b}>${t}</a>`;
});
export const totonoe = (H, html) => tsunagu(namae(String(html)).replace(/(<figure\b[^>]*?) role="group"/g, '$1')
  .replace(/キャッシュ・フロー(?![^<>]*>)/g, wari)                                      // ブラウザの文節分けが「キ／ャ」で割ることがある
  .replace(/(（?)(<a [^>]*>)[^<]{1,14}<\/a>[、。）」』]+/g, (m, k, a) => k || /href="https?:/.test(a) ? wari(m) : m)      // （No.1）、77〜78ページ） など
  .replace(/([^<>&]{3,})((?:<\/(?:a|span|strong|em|b)>)*<\/(?:p|dd|li|td|figcaption)>)/g, (m, s, e) => {
    const c = [...s.replace(/\s+$/, '')], z = c.slice(-26).join(''), k = c.length <= 6 ? [c.join('')] : kiru(H, z); let o = k.pop() || ''; while (k.length && jisuu(o) < 4) o = k.pop() + o;
    if (/\s/.test(o)) { o = o.split(/\s/).pop(); k.length = 0; } const n = jisuu(o); if (n < 2 || n > 12) return m;
    const q = k.length > 1 ? k.pop() : '', w = jisuu(q) > 1 && jisuu(q) < 11 && !/\s/.test(q) ? q : '';
    return c.slice(0, c.length - n - jisuu(w)).join('') + (w && wari(w)) + wari(o) + e;
  }));

// ── 太った帯 ─────────────────────────────────
export const futoi = (H, s, o = {}) => `<${o.tag || 'p'} class="o-futoi${o.class ? ' ' + o.class : ''}"><span class="o-ooji">${ooji(H, s, o.kire, { pc: { mato: .2, saidai: .12, ...o.pc }, sp: { mato: .6, ...o.sp } })}</span></${o.tag || 'p'}>`;

// ── 相談文の帯 ────────────────────────────────
// ページに近い文（文例68本から）。1本めは、そのページのお問い合わせの行き先と同じ文
export const CHIKAI = {
  'closing-improvement': 'close close-2 close-stock', 'jsox-ipo': 'jsox jsox-1 jsox-4', 'ipo-preparation': 'ipo ipo-1 ipo-3', 'consolidated-closing': 'group group-2 group-3', 'internal-audit': 'iaudit iaudit-3 iaudit-1', 'lease-accounting': 'lease-standard lease-1 lease-2',
  'outside-cfo': 'cfo cfo-2 cfo-3', 'fraud-investigation': 'fraud fraud-2 fraud-3', aup: 'aup aup-1 aup-2', ai: 'ai ai-1 m365', online: 'online scope', osaka: 'osaka', services: 'scope combined',
  'close-faster': 'close-schedule close-4 close', 'closing-outsourcing': 'close-1 close-2', 'consolidation-package': 'group-1 group-package', 'intercompany-balances': 'group-balance group-3', 'subsidiary-closing': 'jsox-subsidiary jsox-5 group-1', 'accounting-changes-2027': 'lease lease-2 lease-1',
  'jsox-guide': 'jsox jsox-6 jsox-3', 'jsox-outsourcing': 'jsox-1 jsox-2', 'ipo-audit-prep': 'ipo-audit ipo-2', 'ipo-internal-control': 'ipo-controls iaudit-2 ipo-1', 'sample-closing': 'close-schedule close', 'sample-jsox': 'jsox-review jsox-2', auditor: 'auditor', 'outside-auditor': 'auditor', candidate: 'auditor',
};
export const chikai = (p, H) => (CHIKAI[p.name] || '').split(' ').filter(Boolean).map(k => H.BUNREI.find(b => b.k === 'ask-' + k)).filter(Boolean);
export const soudan = (p, H, o = {}) => { const b = o.k ? o.k.map(k => H.BUNREI.find(x => x.k === 'ask-' + k)).filter(Boolean) : chikai(p, H); return b.length ? `<ul class="o-soudan o-taba" aria-label="文例">${b.map(x => `<li><a href="contact.html#${x.k}"><span class="o-fuda">${H.esc(x.l)}</span><span class="o-bun">${H.dai(H.esc(x.b))}</span></a></li>`).join('')}</ul>` : ''; };

// ── 帯の束 ──────────────────────────────────
export const taba = (naka, o = {}) => `<${o.tag || 'ul'} class="o-taba${o.class ? ' ' + o.class : ''}"${o.label ? ` aria-label="${o.label}"` : ''}>${naka.map(x => `<li>${x}</li>`).join('')}</${o.tag || 'ul'}>`;

// ── 長さの帯（図）─────────────────────────────
// [{n: 長さ, t: 名, soe: 添える文, men: 'shiro'|'usui'|'ao'|'sumi'}]。o.takasa 太さ、o.label 読み上げの名、o.class
export const nagasa = (H, L, o = {}) => `<div class="o-nagasa${o.class ? ' ' + o.class : ''}" role="group"${o.label ? ` aria-label="${H.attr(o.label)}"` : ''}${o.takasa ? ` style="--h:${o.takasa}"` : ''}>${L.map(x => `<div style="--n:${x.n}"${x.men ? ` data-men="${x.men}"` : ''}>${H.dai(x.t)}${x.soe ? `<small>${x.soe}</small>` : ''}</div>`).join('')}</div>`;
