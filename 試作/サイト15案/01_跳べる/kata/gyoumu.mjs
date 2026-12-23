// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// 頭の絵は、ページの中身（件数・題・残る資料の数）から位置を決める。道具は gyoumu-dougu.mjs、事務所と人は gyoumu-hito.mjs
import { musubi } from './zu.mjs';
import { soba1 } from './kotoba.mjs';
import { dougu } from './gyoumu-dougu.mjs';
import { hito, hitoSetsu, hitoBuhin } from './gyoumu-hito.mjs';

const HITO = ['about', 'office', 'profile', 'candidate', 'auditor', 'outside-auditor', 'contact'], DOUGU = ['closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'lease-accounting', 'outside-cfo', 'outside-auditor'];
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
// 足りない分だけを、そのページで読む（道具・人・一覧・入力）
const tasu = p => [[p.name === 'services', 'ichiran'], [HITO.includes(p.name), 'hito'], [DOUGU.includes(p.name), 'dougu']].filter(x => x[0]).map(x => `<link rel="stylesheet" href="css/gyoumu-${x[1]}.css">`).join('');
const tasuJs = p => (p.name === 'outside-auditor' ? '<script src="js/gyoumu-shuunin.js" defer></script>' : DOUGU.includes(p.name) ? '<script src="js/gyoumu-dougu.js" defer></script>' : '') + (p.name === 'contact' ? '<script src="js/gyoumu-toi.js" defer></script>' : '');
const L = x => x || [], n2 = x => +(+x).toFixed(2);
let P = null;                                             // いま書いているページ

export const sagasu = (o, f) => { if (!o || typeof o !== 'object') return; if (!Array.isArray(o) && f(o)) return o; for (const v of Object.values(o)) { const r = sagasu(v, f); if (r) return r; } };
const no = (p, i) => sagasu(p.sections, o => o.id === i);
const shien = p => sagasu(p.sections, o => o.type === 'steps' && o.role === 'dankai');
const nokoru = i => (L(i.io).find(o => /お手元|確かめる/.test(o.k)) || {}).v || '';
const kazoe = (H, s) => H.text(s).replace(/（[^）]*）/g, '').split('、').filter(x => !/^または/.test(x)).length;

// ── 頭の絵 ── c・w は40マスの列、r・h は行、s は上下のずれ（行数）
const masu = (H, m) => {
  const tag = m.href ? 'a' : 'div';
  return `<li class="g-m${m.cl ? ' ' + m.cl : ''}" style="--c:${m.c};--w:${m.w};--r:${m.r};--h:${m.h};--s:${n2(m.s)}"${m.n ? ` data-n="${H.attr(m.n)}"` : ''}${m.kazari ? ' aria-hidden="true"' : ''}>${m.k ? `<small class="g-k">${m.k}</small>` : ''}<${tag}${m.href ? ` href="${m.href}"` : ''} class="g-b">${m.no ? `<span class="g-no">${m.no}</span>` : ''}${m.d ? `<strong class="g-d">${m.d}</strong>` : ''}${m.t ? `<span class="g-s">${m.t}</span>` : ''}</${tag}></li>`;
};
export const e = (H, na, o, l) => `<div class="g-ami" data-ami="${na}"${o.shiro ? ' data-shiro' : ''}${o.tane ? ` data-tane="${o.tane}"` : ''}></div>
<ol class="g-e g-e-${na}" style="--gy:${o.gy};--up:${o.up || 0}" aria-label="${H.attr(o.dai)}">${l.map(m => masu(H, m)).join('')}${o.sakai ? `<li class="g-sakai" style="--c:${o.sakai}" aria-hidden="true"></li>` : ''}</ol>${o.ato || ''}`;

const EE = {
  services(p, H) {
    const l = sagasu(p.sections, o => o.role === 'join').items.slice(0, 3), na = ['closing-improvement', 'jsox-ipo', 'ipo-preparation'];
    return e(H, 'services', { gy: 9, up: 1, dai: '主な支援の3つ' }, l.map((i, k) => ({ c: 1 + 14 * k, w: 12, r: 1, h: 5, s: shien(H.P[na[k]]).items.length / 2, n: i.no, no: i.no, d: i.title, t: L(i.cols)[2].v, href: na[k] + '.html', cl: k ? '' : 'g-ima' })));
  },
  'closing-improvement'(p, H) {
    const b = shien(p), l = b.items, kei = l.slice(0, -1).reduce((a, i) => [...a, (a[a.length - 1] || 0) + kazoe(H, nokoru(i))], []), zen = kei[kei.length - 1];
    return e(H, 'closing', { gy: 10, up: 2, dai: b.alt }, l.map((i, k) => ({ c: 1 + 8 * k, w: k === 4 ? 8 : 7, r: 4, h: 4, s: k === 4 ? -3 : 3 * kei[k] / zen, n: i.no, no: i.no, d: i.title, t: nokoru(i), k: k && i.group === l[k - 1].group ? '' : i.group, href: '#' + i.id, cl: k === 4 ? 'g-ima' : '' })));
  },
  'jsox-ipo'(p, H) {
    const b = shien(p), c = [1, 7, 15, 21, 29, 35];
    return e(H, 'jsox', { gy: 10, up: 2, dai: b.alt }, b.items.map((i, k) => { const d = (k >> 1) + 1; return { c: c[k], w: 6, r: 4, h: 4, s: k % 2 ? -d : d, n: i.no, no: i.no, d: i.title, t: i.sub, k: k % 2 ? '' : i.group, href: '#' + i.id, cl: k === 5 ? 'g-ima' : '' }; }));
  },
  'ipo-preparation'(p, H) {
    const t = i => no(p, i).title, l = [['N-3期', t('ipo-plan'), 'ipo-plan'], ['N-2期', t('ipo-position') + '、' + t('ipo-disclosure'), 'ipo-position'], ['N-1期', '様式と手順の運用', 'ipo-disclosure'], ['N期', t('ipo-review'), 'ipo-review']], s = [0, 3, 3, -3];
    return e(H, 'ipo', { gy: 10, up: 2, dai: '上場を申請する期から、さかのぼる4つの期' }, l.map((x, k) => ({ c: 1 + 10 * k, w: 10, r: 4, h: 4, s: s[k], n: x[0].replace('期', ''), no: x[0], d: x[1], k: k === 1 ? '監査証明が必要な2期' : k === 3 ? '上場を申請する期' : '', href: '#' + x[2], cl: k === 3 ? 'g-ima' : k === 1 || k === 2 ? 'g-tsuzuki' : '' })));
  },
  'consolidated-closing'(p, H) {
    const b = shien(p), i = b.items, m = (x, o) => ({ n: x.no, no: x.no, d: x.title, href: '#' + x.id, ...o });
    return e(H, 'renketsu', { gy: 10, up: 1, dai: b.alt }, [
      { c: 1, w: 6, r: 4, h: 4, s: 0, d: '子会社', t: i[0].group.replace('子会社が', ''), cl: 'g-hashira', n: '子' }, m(i[0], { c: 14, w: 14, r: 2, h: 3, s: -1, cl: 'g-ima' }),
      m(i[1], { c: 9, w: 7, r: 5, h: 3, s: 1 }), m(i[2], { c: 17, w: 7, r: 5, h: 3, s: 2 }), m(i[3], { c: 25, w: 8, r: 5, h: 3, s: 1 }),
      { c: 35, w: 6, r: 4, h: 4, s: 0, d: '親会社', t: i[1].group.replace('親会社が', ''), cl: 'g-hashira', n: '親' }]);
  },
  'internal-audit'(p, H) {
    const t = no(p, 'company-role').a.find(x => x.type === 'table'), ids = shien(p).items.map(i => i.id);
    return e(H, 'kansa', { gy: 15, dai: t.label }, t.rows.flatMap((r, k) => [{ c: 1, w: 10, r: 2 + k * 5, h: 3, s: .75, no: '0' + (k + 1), d: H.text(r[0].html), t: r[1].html, k: k ? '' : t.head[1].html, n: '0' + (k + 1), href: '#' + ids[k], cl: k ? '' : 'g-ima' }, { c: 12, w: 11, r: 2 + k * 5, h: 3, s: -.75, t: r[2].html, k: k ? '' : t.head[2].html }]));
  },
  'lease-accounting'(p, H) {
    const s = H.text(no(p, 'contracts').blocks[2].html), na = s.replace(/^仕訳では、/, '').replace(/なども見ます[\s\S]*/, '').split(/、|に加えて、/), i = no(p, 'contracts');
    return e(H, 'lease', { gy: 10, dai: '支払の科目から、調べる契約の一覧へ' }, [...na.map((x, k) => { const q = Math.abs(20.5 - (3 + 7 * k)) / 9; return { c: 1 + 7 * k, w: 5, r: 1, h: 2, s: 2.6 * (1 + q) * Math.exp(-q), d: x, cl: 'g-chi' + (/賃|リース/.test(x) ? '' : ' g-nuri'), n: '' }; }), { c: 14, w: 14, r: 6, h: 3, s: 2, no: i.no, d: nokoru(i), t: i.title, href: '#contracts', cl: 'g-ima', n: i.no }]);
  },
  'outside-cfo'(p, H) {
    const b = shien(p), i = b.items, x = nokoru(i[2]).split('、');
    return e(H, 'cfo', { gy: 9, up: 1, tane: 'suji', dai: b.alt, ato: '<p class="g-chu">図の数字は架空です。</p>' }, [
      { c: 1, w: 9, r: 4, h: 3, s: 2.4, d: i[1].io[0].v.split('、')[0], k: i[1].group, n: '表', cl: 'g-oo' },
      { c: 14, w: 9, r: 4, h: 3, s: -2.4, no: i[1].no, d: i[1].title, t: nokoru(i[1]), href: '#' + i[1].id, n: i[1].no },
      { c: 23, w: 9, r: 4, h: 3, s: -2.4, no: i[2].no, d: x[0], t: i[2].title, k: i[2].group, href: '#' + i[2].id, n: i[2].no, cl: 'g-ima' },
      { c: 32, w: 9, r: 4, h: 3, s: -2.4, no: i[3].no, d: i[3].title, t: nokoru(i[3]), k: i[3].group, href: '#' + i[3].id, n: i[3].no }]);
  },
  'fraud-investigation'(p, H) {
    const s = no(p, 'first-response'), t = s.blocks.find(x => x.type === 'table');
    return e(H, 'fraud', { gy: 6, up: 0, dai: t.label }, t.rows.map((r, k) => ({ c: 1 + 14 * k, w: 12, r: 3, h: 3, s: .5, d: H.text(r[0].html), t: H.text(r[1].html).split('、')[0] === '弁護士に調査の進め方を' ? '弁護士と会計監査人に' : '', k: k ? '' : t.label, href: '#first-response', n: String(k + 1), cl: k ? '' : 'g-ima' })));
  },
  aup(p, H) {
    const f = sagasu(p.sections, o => o.role === 'flow' && o.type === 'steps').items[2], d = f.blocks[0].items;
    return e(H, 'aup', { gy: 8, up: 1, sakai: 24, dai: '手続と結果までが当事務所、結論は報告書を利用する方' }, [
      { c: 1, w: 10, r: 3, h: 4, s: 2, d: '手続', t: d[0].dd + 'を行う', k: '当事務所', n: '手続' }, { c: 12, w: 10, r: 3, h: 4, s: 2, d: '結果', t: d[1].dd, n: '結果', cl: 'g-ima' },
      { c: 27, w: 14, r: 3, h: 4, s: -2, d: '結論', k: '報告書を利用する方', n: '結論', cl: 'g-soto' }]);
  },
  ai(p, H) {
    const d = no(p, 's1').blocks.find(x => x.type === 'dl').items, l = [];
    for (let i = 0; i < 9; i++) l.push({ c: 2 + 3 * i, w: 2, r: 3, h: 2, s: i === 5 ? -2 : 0, cl: 'g-tsubu' + (i === 5 ? ' g-nuri' : ''), kazari: 1, k: i ? '' : '親会社の明細' });
    for (let i = 0; i < 9; i++) l.push({ c: 2 + 3 * i, w: 2, r: 6, h: 2, s: i === 5 ? 2 : 0, cl: 'g-tsubu' + (i === 5 ? ' g-nai' : ''), kazari: 1, k: i ? '' : '子会社の明細' });
    return e(H, 'ai', { gy: 10, up: 1, dai: '任せる作業と、人が担うこと' }, [...l, { c: 30, w: 11, r: 2, h: 3, s: -2, d: d[1].dd, k: d[1].dt, n: '人', cl: 'g-ima', href: '#matching-example' }, { c: 30, w: 11, r: 5, h: 3, s: 2, d: d[0].dd, k: d[0].dt, n: '機械', href: '#matching-example' }]);
  },
  online: (p, H) => futatsu(p, H, 1, 34, 7, 3, 8), osaka: (p, H) => futatsu(p, H, 5, 29, 8, 1.5, 8),
};
// 2つの所を結ぶ糸：遠いほど深い
function futatsu(p, H, c1, c2, w, s, gy) {
  const f = sagasu(p.sections, o => o.type === 'figure' && o.moto === 'basho'), b = f.blocks[0], aida = c2 - c1 - w, w2 = Math.floor((aida - 1) / 2) - (aida > 20 ? 2 : 0);
  return e(H, p.name, { gy, up: 2, dai: f.alt }, [
    { c: c1, w, r: 3, h: 3, s: 0, d: b.head[0].t, cl: 'g-hashira', n: '京' },
    ...b.items.map((i, k) => ({ c: k ? c2 - w2 - (aida > 20 ? 1 : 0) : c1 + w + (aida > 20 ? 1 : 0), w: w2, r: 2, h: 4, s, d: i.title, t: i.sub, k: i.tag, n: i.title.slice(0, 1), cl: k ? 'g-ima' : '' })),
    { c: c2, w, r: 3, h: 3, s: 0, d: b.head[1].t, cl: 'g-hashira', n: b.head[1].t.slice(0, 1) }]);
}

// ── ページごとの組み方 ── nagare：進め方の見せ方、bamen：場面、hito：考え方の写真、shu：頭に置く主役の文の出どころ
const G = {
  services: {}, 'closing-improvement': { nagare: 'ito', bamen: 'oo', hito: 'e' }, 'jsox-ipo': { bamen: 'retsu', hito: 'yoko', shu: 'say' },
  'ipo-preparation': { nagare: 'bou', bamen: 'oo', hito: 'e' }, 'consolidated-closing': { nagare: 'ito', bamen: 'retsu', hito: 'yoko', shu: 'sum' },
  'internal-audit': { yoko: 1, nagare: 'bou', bamen: 'oo', hito: 'e', shu: 'sum' }, 'lease-accounting': { nagare: 'ito', bamen: 'oo', hito: 'yoko' }, 'outside-cfo': { nagare: 'bou', bamen: 'retsu', hito: 'e' },
  'fraud-investigation': { nagare: 'gyou', bamen: 'oo', hito: 'yoko' }, aup: { nagare: 'bou', bamen: 'oo', hito: 'yoko', shu: 'sum' }, ai: { nagare: 'ito', bamen: 'oo', hito: 'e' },
  online: { hito: 'e', nuku: 'basho' }, osaka: { hito: 'yoko', nuku: 'basho' },
};

// 頭：いる場所・題・絵・主役の文・導入
function atama(p, H) {
  const g = G[p.name], s = p.hensyu.shuyaku, lead = L(p.hero.lead), ari = lead.some(b => b.type === 'p' && H.text(b.html).includes(s)); let shu = '', soe = '';
  if (g.shu) { const b = sagasu(p.sections, o => o.type === 'p' && o.role === g.shu), [a, ...z] = b.html.split(/<br[^>]*>/); shu = `<p class="g-shu">${a}</p>`; soe = z.length ? `<p>${z.join('')}</p>` : ''; }
  else if (!ari && p.name !== 'services') shu = `<p class="g-shu">${s}</p>`;
  const hon = lead.map(b => {
    if (b.type !== 'p' || !ari || b.role || !b.html.includes(s)) return H.block(b);
    const [a, z] = b.html.split(s); return `${a ? `<p>${a}</p>` : ''}<p class="g-shu">${s}</p>${z ? `<p>${z}</p>` : ''}`;
  });
  const migi = lead.map((b, i) => b.type === 'dl' || b.type === 'faq' ? i : -1).filter(i => i >= 0);
  return `<header class="d-atama g-atama g-gyo${g.yoko ? ' g-yoko' : ''}" data-jibun>${H.michi(p)}${H.dai1(p)}${soba1(p)}<div class="d-lead g-lead"><div class="g-l1">${shu}${soe}${hon.filter((x, i) => !migi.includes(i)).join('\n')}</div>${migi.length ? `<div class="g-l2">${hon.filter((x, i) => migi.includes(i)).join('\n')}</div>` : ''}</div>${EE[p.name](p, H)}${H.chosha(p)}${H.atamazu(p)}</header>`;
}

// 節：役割を読んで、組み方の名を付ける
export const setsu = (p, s, H) => {
  const h = hitoSetsu(p, s, H); if (h) return h;
  const g = G[p.name]; if (!g) return H.setsu0(p, s);
  let b = H.naka1(p, s), mae = '', cl = '';
  const aru = f => b.some(f), kind = s.role === 'flow' ? 'nagare' : aru(x => x.type === 'steps' && x.role === 'dankai') ? 'shien' : aru(x => x.role === 'scenes') ? 'bamen' : aru(x => x.role === 'join') ? 'ima' : aru(x => x.role === 'sheets') ? 'mihon' : aru(x => x.type === 'person') ? 'hito' : aru(x => x.role === 'qa') ? 'toi' : aru(x => x.role === 'say') ? 'mae' : 'hoka';
  if (g.shu && kind === (g.shu === 'say' ? 'mae' : 'nagare')) b = b.filter(x => x.role !== g.shu);
  if (g.nuku) b = b.filter(x => x.moto !== g.nuku);
  if (kind === 'nagare') cl = ' g-nagare-' + (g.nagare || 'gyou'); if (kind === 'bamen') cl = ' g-bamen-' + (g.bamen || 'oo');
  if (kind === 'hito' && g.hito === 'e') { cl = ' g-hito-e'; const k = b.find(x => x.type === 'person'); b = b.filter(x => x !== k); mae = `<div class="g-kao">${H.block(k)}</div>`; }
  return `<section${H.at({ id: s.id, class: `s s2 g-${kind}${cl}`, 'data-setsu': true, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${H.midashi(s)}${mae}\n<div class="s-naka">${H.blocks(b)}</div>\n${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</section>${dougu(p, s, kind, H)}`;
};

// 進め方の3つの列と、画面を貫く糸
const nagareIto = `<svg class="g-ito" viewBox="0 0 1280 96" preserveAspectRatio="none" aria-hidden="true"><path d="M-4000 48H250C340 48 330 80 420 80H680C790 80 780 16 880 16H5280"/></svg>`;
const IMA = {
  'closing-improvement': ['ask-close', '会計処理を決めるのは、貴社です。'], 'jsox-ipo': ['ask-jsox', 'J-SOXの評価範囲を決め、評価の結論を出すのは経営者です。'],
  'ipo-preparation': ['ask-ipo', '経営上の決定に伴う最終的な責任は、貴社にあります。'], 'fraud-investigation': ['ask-fraud', '経営上の決定に伴う最終的な責任は、貴社にあります。'] };
export const buhin = {
  compare(b, H, moto) {
    if (b.role === 'join') {
      const seika = sagasu(P.sections, o => o.role === 'deliverables' && o.type === 'links').items;
      return `<ol class="g-imas">${b.items.map((i, k) => { const na = i.href.replace('.html', ''), s = seika.find(x => x.href.startsWith(i.href)), c = i.cols, n = 'ima-' + (k + 1); return `<li class="g-imi${k ? '' : ' ima'}"><button type="button" class="g-iq" aria-expanded="true" aria-controls="${n}"><small>${c[0].k}</small><strong>${c[0].v}</strong></button><div class="g-ia" id="${n}"><p class="g-ia-na"><span class="g-no">${i.no}</span><a href="${i.href}">${i.title}</a></p><p class="g-ia-h"><small>${c[1].k}</small>${c[1].v}</p><p class="g-ia-m"><small>${c[2].k}</small>${c[2].v}</p><dl class="b-dl"><div><dt>お手元に残るもの</dt><dd>${s.t}</dd></div><div><dt>貴社に残ること</dt><dd>${IMA[na][1]}</dd></div></dl><p class="g-ia-s"><a href="contact.html#${IMA[na][0]}">この状態から相談する</a></p></div></li>`; }).join('')}</ol>`;
    }
    if (b.role === 'sheets') return `<ul class="g-mihons">${b.items.map(i => { const x = i.blocks[0]; return `<li><a href="${i.href}"><strong class="g-mi-dai">${i.title}</strong><span class="g-mi-soe">${i.sub}</span>${x.role === 'dates' ? `<span class="g-hizuke">${x.items.map(d => `<span class="g-hz${d.main ? ' g-omo' : ''}" style="--d:${d.day}"><b>${d.dt}</b><span>${d.dd.replace(/<br[^>]*>/, ' <small>') + (/<br/.test(d.dd) ? '</small>' : '')}</span></span>`).join(' ')}</span>` : `<span class="g-koutei"><span class="g-kt g-kt-k">${x.head.map(h => `<span>${h.t}</span>`).join(' ')}</span>${x.items.map(r => r.etc ? `<span class="g-kt"><span></span><span>${r.title}</span></span>` : `<span class="g-kt${r.main ? ' g-omo' : ''}"><span>${r.no}</span> <span>${r.title}</span> <span>${r.tag}</span><i style="--f:${r.from1 + 3};--t:${r.to1 + 4}"></i></span>`).join(' ')}</span><span class="g-mi-now">${i.blocks[1].html}</span>`}<span class="g-mi-foot">${i.foot}</span></a></li>`; }).join('')}</ul>`;
    return b.captionTop ? moto(b).replace(/(<figure[^>]*>)([\s\S]*?)(<p class="b-chu">[\s\S]*?<\/p>)/, '$1$3$2') : moto(b);   // 問いの文は、くらべる2つの上
  },
  steps(b, H, moto) {
    let h = moto(b);
    if (b.role === 'flow') return h.replace('<ol class="b-dan"', nagareIto + '<ol class="b-dan"');
    if (b.role === 'dankai') {                              // お手元に残るもの：枠を引くと埋まる
      h = h.replace(/<span class="k-io"><small>([^<]*)<\/small>([\s\S]*?)<\/span>(?=<span class="k-io">|<\/summary>)/g, (m, k, v) => { const u = /お手元|確かめる/.test(k); return `<span class="k-io ${u ? 'g-umaru' : 'g-dasu'}"><small>${k}</small><span class="g-u">${v}</span></span>`; });
      return h.replace(/ r-dankai/, ` r-dankai g-hiku${/経営者/.test(JSON.stringify(b.items[0].io)) ? ' g-sakini' : ''}`);
    }
    return h;
  },
  figure(b, H, moto) {
    const h = hitoBuhin.figure(b, H, moto); if (h) return h;
    if (b.moto === 'ito') return ronten(b, H);
    return moto(b);
  },
  form: (b, H, moto) => hitoBuhin.form(b, H, moto),
};
// jsox：たくさんの論点が、重要なものに絞られる
function ronten(b, H) {
  let s = ''; const r = H.tane('ronten'), W = 1280, y = (x) => x < 400 ? 128 - 64 * Math.pow(Math.abs(x - 200) / 200, 2) * 0 : 64;
  const k = (x, yy, q, c) => `<rect x="${n2(x - q / 2)}" y="${n2(yy - q)}" width="${q}" height="${q}" class="${c}"/>`;
  for (let i = 0; i < 36; i++) { const c = i % 12, g = (i / 12) | 0; s += k(20 + c * 32, 128 - g * 24, 16, r() < .34 ? 'z-ten' : 'z-men'); }
  for (let i = 0; i < 12; i++) s += k(470 + (i % 6) * 48, 96 - ((i / 6) | 0) * 40, 24, i % 4 === 1 ? 'z-ten' : 'z-men');
  for (let i = 0; i < 3; i++) s += k(920 + i * 112, 32, 48, 'z-ten');
  return `<figure class="b-zu g-ronten" aria-hidden="true"><svg class="zu" viewBox="0 0 1280 144" preserveAspectRatio="xMinYMid meet"><path class="z-futo" d="M-4000 80H-60C0 80 -20 128 20 128H372C420 128 420 96 458 96H710C800 96 780 32 892 32H5280"/>${s}</svg></figure>`;
}

export const page = (p, H) => {
  P = p; if (!G[p.name]) return tasu(p) + musubi(hito(p, H), H, p) + tasuJs(p);
  return tasu(p) + musubi(`${atama(p, H)}\n${H.mokujiNav(p)}\n<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>\n${H.kanren(p)}\n${H.cta(p)}\n${H.tsugi(p)}`, H, p) + tasuJs(p);
};
