// 読む側：代表ノートの一覧・見本2つ・お知らせ・見取り図・404
import { hk, GM, st, S, L, T, br, bun, naga, hasamu, miru, nuki, atama, zu, iku, soudan, hajimeni, men, midashi, ba, koto, h1, n2, eSvg, owari } from './yomu-dougu.mjs';
import { js } from './yomu-hon.mjs';
import { sampleClosing, sampleJsox, journalShita } from './yomu-hoka2.mjs';

const na = i => (/^([a-z0-9-]+)\.(?:html|pdf)/.exec(i.href) || [])[1];
const dai2 = (p, H) => { const [a, b] = p.hero.h1Lines; return `<h1 class="d-dai"><span class="dg">${H.dai(a)}<small>${b}</small></span></h1>`; };

export const hoka = {
  // ───────── 代表ノート：左の光に場面、右の光に記事の名前。1組だけ重なって白い ─────────
  journal: (p, H, E) => {
    const G = ['closing', 'controls', 'ipo'].map(id => S(p, id)); let n = 0;
    const gyo = i => `<li><a class="jn-a" href="${i.href}" data-jn="${n++}"${na(i) === 'intercompany-balances' ? ' data-hajime' : ''}><span class="jn-s">${H.nb(i.sub)}</span><span class="jn-t">${H.dai(i.t, i.kire)}</span>${eSvg(E[na(i)], H)}</a></li>`;
    return atama(p, H, `<div class="jn-lead">${H.blocks(p.hero.lead)}</div>
<div class="ya-zu jn" id="contents" role="group" aria-label="${p.sections[0].group}" style="--jy:176px"><i class="hk g jn-men"></i><i class="hk m jn-men"></i><i class="hk g jn-shita"></i><i class="hk m jn-shita"></i>
${G.map(s => `<section class="jn-gun sumi" id="${s.id}" data-setsu><div class="jn-na"><h2>${s.title}</h2>${H.a(miru(s.blocks, 'links', s.id === 'closing' ? 'acts' : 'end').items[0], undefined)}</div><ul>${s.blocks.find(b => b.role === 'index').items.map(gyo).join('\n')}</ul></section>`).join('\n')}</div>`, { st: '--sH:0px' })
      + `<div class="y-hon jn-hon" data-yomu>${journalShita(p, H, E)}</div>` + owari(p, H);
  },

  // ───────── 決算スケジュール表の見本：1日が1本の光。前期44本、今期41本 ─────────
  'sample-closing': (p, H, E) => {
    const s3 = S(p, 's3'), D = s3.blocks.find(b => b.type === 'steps').items, zen = 44, kon = D.find(d => d.main).day, saigo = D[D.length - 1].day, c = 18 / saigo, faq = s3.blocks.find(b => b.type === 'faq').items, shu = bun(faq[1].a.find(b => b.type === 'p').html)[0];
    const yasumi = new Set(['4-29', '5-3', '5-4', '5-5']), hi = n => new Date(Date.UTC(2027, 2, 31 + n)), kyu = n => { const d = hi(n); return d.getUTCDay() % 6 === 0 || yasumi.has(`${d.getUTCMonth() + 1}-${d.getUTCDate()}`); };
    const g = Array.from({ length: zen }, (_, i) => L('g', [i * c, 4, c * .64, 52], [i / zen * 100, 16, 1.45, 56])), m = Array.from({ length: kon }, (_, i) => { const w = kyu(i + 1) ? .26 : .64; return L('m', [(i + (.64 - w) / 2) * c, 12, c * w, 52], [(i + (.64 - w) / 2) / zen * 100, 27, w / .64 * 1.45, 56]); });
    const dan = [0, 1, 0, 0, 1, 0, 1];
    return atama(p, H, `<div class="ya-zu sk" role="group" aria-label="${H.esc('期末から決算短信の発表まで、前期は44日、今期は41日。1本の光が1日です。')}">${g.join('')}${m.join('')}
${T('sk-zen shita', `前期<b class="n2">${zen}<small>日</small></b>`, [zen * c + .25, 22, 3], [4, 0, 50])}${T('sk-kon', `今期<b class="n2">${kon}<small>日</small></b>`, [zen * c + .25, 26, 3], [4, 87, 50])}
${T('sk-shu j1', H.nb(shu), [zen * c + 2.4, 3, 18 - zen * c - 2.4], [5.7, 100, 90, 16])}${T('j4 sk-chu', p.hero.lead.map(b => b.html).join('<br>'), [zen * c + 2.4, 40, 18 - zen * c - 2.4], 'ato')}
<ol class="sk-jiku" aria-label="主な日と担当">${D.map((d, i) => `<li style="--cx:${n2(d.day * c)};--dan:${dan[i]};--sy:${n2(d.day / saigo * 100)}"${i > 4 ? ' class="migi"' : ''}${d.main ? ' data-shu' : ''}><b class="su">${H.nb(d.time)}</b><span>${H.nb(d.title)}</span><small>${H.nb(d.sub)}</small>${d.tag ? `<small class="sk-tag">${H.nb(d.tag)}</small>` : ''}</li>`).join('')}</ol></div>`
      + iku(['#s3', '22の作業の日程表を見る'], soudan(p)), { n: 1, sl: 1.65 }).replace(/<h1[\s\S]*?<\/h1>/, dai2(p, H))
      + sampleClosing(p, H) + owari(p, H);
  },

  // ───────── J-SOXの現状診断の見本：8つの課題。優先度が高いほど、2つの光がずれている ─────────
  'sample-jsox': (p, H, E) => {
    const s3 = S(p, 's3'), K = s3.blocks.find(b => b.role === 'issue').items, z = { high: 2.3, mid: 1.25, low: .45 }, zs = { high: 17, mid: 10, low: 4 }, h = 100 / K.length;
    return atama(p, H, `<div class="ya-zu jk">${K.map((k, i) => { const q = z[k.level], w = zs[k.level]; return L('g', [6.6 - q, i * h, 20, h - 1.5], [0, i * h, 100 - w, h - 1.5]) + L('m', [6.6, i * h + .6, 20, h - 1.5], [w, i * h + .6, 100, h - 1.5]).replace('</i>', '</i>'); }).join('')}
<ol class="jk-l">${K.map((k, i) => `<li class="sumi" style="--cy:${n2(i * h)};--q:${z[k.level]};--sq:${zs[k.level]}"><a href="#${k.id}"><b class="jk-yu"><span class="vh">優先度</span>${k.io[0].v}</b><span class="jk-q"><i class="su">${k.no}</i>${H.dai(k.q)}</span><span class="jk-s">${H.nb(k.sub)}</span></a></li>`).join('')}</ol>
${T('j2 jk-shu', H.nb(p.hero.lead[0].html), [0, 2, 3.9], [5.7, 100, 90, 14])}${T('j4', H.nb(p.hero.lead[1].html), [0, 58, 3.7], 'ato')}</div>`
      + iku(['#s4', '3か月の工程表を見る'], soudan(p)), { n: 1, sl: 1.65 }).replace(/<h1[\s\S]*?<\/h1>/, dai2(p, H))
      + sampleJsox(p, H) + owari(p, H);
  },

  // ───────── お知らせ：たての光が日の流れ、よこの光がお知らせ。間は本当の日数 ─────────
  news: (p, H, E) => {
    const D = p.sections[0].blocks[0].items, t = s => Date.parse(H.text(s).replace(/\./g, '-')) / 864e5, K = 2, nen = H.text(D[0].dt).slice(0, 4), me = (a, b) => { const O = []; for (let m = 12; m > 0; m--) { const q = Date.parse(`${nen}-${String(m).padStart(2, '0')}-01`) / 864e5; if (q < a - 8 && q > b + 8) O.push(`<i style="--k:${(a - q) * K}px">${m}月</i>`); } return O.join(''); };
    return atama(p, H, `<div class="ya-zu nw" id="s1" data-setsu><i class="hk m nw-hi"></i><dl>${D.map((d, i) => `<div class="nw-g sumi" style="--ma:${i ? (t(D[i - 1].dt) - t(d.dt)) * K : 0}px">${i ? `<span class="nw-me" aria-hidden="true">${me(t(D[i - 1].dt), t(d.dt))}</span>` : ''}<i class="hk g"></i><i class="hk m nw-yonda"></i><dt class="su">${/<time/.test(d.dt) ? d.dt : `<time datetime="${H.text(d.dt).trim().replace(/\./g, '-')}">${d.dt}</time>`}</dt><dd>${typeof d.dd === 'string' ? d.dd : ''}${d.blocks ? H.blocks(d.blocks) : ''}</dd></div>`).join('')}</dl></div>`, { st: '--sH:0px' }) + js('hoka') + owari(p, H);
  },

  // ───────── サイトマップ：左の光が業務、右の光がノート。重なった所に、事務所とお問い合わせ ─────────
  sitemap: (p, H, E) => {
    const [ho, gy, sh, ji, no, to] = p.sections, gun = (s, c) => `<section class="sm-gun ${c}"><h2>${s.title}</h2><ul>${s.blocks[0].items.map(i => `<li>${H.a(i, `${i.kind ? `<span class="s-fuda">${i.kind}</span>` : ''}<span class="sm-t">${H.dai(i.t, i.kire)}</span>`)}</li>`).join('')}</ul></section>`;
    return atama(p, H, `<div class="sm-lead">${H.blocks(p.hero.lead)}<p class="sm-sagasu js-dake"><label for="sm-q">ページの名前で絞る</label><input type="search" id="sm-q" autocomplete="off" enterkeyhint="done"></p></div><div class="ya-zu sm" data-sm><i class="hk g"></i><i class="hk m"></i><i class="hk m sm-obi"></i><div class="sm-hi sumi">${gun(gy, 'gy')}${gun(sh, 'sh')}</div><div class="sm-naka sumi">${gun(ho, 'ho')}${gun(ji, 'ji')}${gun(to, 'to')}</div><div class="sm-migi sumi">${gun(no, 'no')}</div></div><p class="sm-nashi" aria-live="polite"></p>`, { st: '--sH:0px' }) + js('hoka') + owari(p, H);
  },

  // ───────── 404：1字おきに分けた2枚の光。引き寄せると、読める ─────────
  404: (p, H, E) => {
    const G = p.hero.h1Lines, [b, l] = p.hero.lead, ori = [4, 4], ji = (g, k, n) => { const c = [...g].map((c, i) => `<b${i % 2 === k ? '' : ' class="n"'}>${c}</b>`); return `<i>${c.slice(0, ori[n]).join('')}</i><i>${c.slice(ori[n]).join('')}</i>`; };
    return atama(p, H, `<div class="ya-zu y4" data-y4><div class="y4-g g"><i class="hk g"></i><p aria-hidden="true">${G.map((g, n) => `<span>${ji(g, 0, n)}</span>`).join('')}</p></div><div class="y4-g m"><i class="hk m"></i><p aria-hidden="true">${G.map((g, n) => `<span>${ji(g, 1, n)}</span>`).join('')}</p></div></div>
<div class="y4-soko">${H.blocks([b, l]).replace('<a href="/contact.html#form"', '$& data-soudan')}<p class="y4-chikai" aria-live="polite"></p></div>`, { st: '--sH:0px' }) + js('hoka') + owari(p, H);
  },
};
