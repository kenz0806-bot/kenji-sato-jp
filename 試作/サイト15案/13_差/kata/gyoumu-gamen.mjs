// 業務の側：ページごとの最初の画面と、節の並び
import { GM, naga, n2, st, hasamu, S, miru, nuki, br, ba, midashi, shiro, nagare, awase, bamen, toi, shitsumon, hito, kangae, owari, mokuji, tewatashi } from './gyoumu-bamen.mjs';
import * as D from './gyoumu-dougu.mjs';
import { soeru } from './kotoba.mjs';

const ga = (p, H, naka, cls = '') => `<div class="ga ga-${p.name} ${cls}">${H.michi(p)}${naka}</div>`;
const dai = (p, H) => soeru(p, `<h1 class="d-dai">${H.dai(p.hero.h1, p.hero.kire)}</h1>`);
const daiEi = (p, H) => `<h1 class="d-dai d-gyaku"><span class="d-ei" lang="en">${p.hero.en}</span><span><span class="vh">（</span>${p.hero.h1}<span class="vh">）</span></span></h1>`;
const taishou = (p, H) => { const b = miru(p.hero.lead, 'dl', 'audience'); return b ? b.items.map(i => `<p class="ga-tai"><b>${i.dt}</b><span>${i.dd}</span></p>`).join('') : ''; };
const leadP = p => p.hero.lead.filter(b => b.type === 'p').flatMap(b => br(b.html));
const lead = (p, H, omo, ...hoka) => `<div class="ga-lead"><p class="ga-shu">${H.nb(omo)}</p>${hoka.filter(Boolean).map(x => `<p>${H.nb(x)}</p>`).join('')}${taishou(p, H)}</div>`;
const hon = (...x) => `<div class="hon" data-yomu>${x.join('\n')}</div>`;
const men = (p, H, s, o) => shiro(H, s, H.blocks(H.naka1(p, s)), o);
const flowSum = p => miru(S(p, 'nagare').blocks, 'p', 'sum');
const dankai = (p, id) => miru(S(p, id).blocks, 'steps', 'dankai');
const dan = (p, H, s) => { const bl = H.naka1(p, s), d = miru(bl, 'steps', 'dankai'), i = bl.indexOf(d), mae = bl.slice(0, i), ato = bl.slice(i + 1); return ba(H, s, 'dankai', `${mae.length ? `<div class="dk-mae">${H.blocks(mae)}</div>` : ''}${H.block(d)}${ato.length ? `<div class="men dk-ato s-naka" data-maku>${H.blocks(ato)}</div>` : ''}`); };
const kanrenP = (p, H, s) => ba(H, s, 'kanren', `<ul class="kr">${s.blocks.map(b => `<li${H.at({ id: b.id })}>${H.mado(b.ids)}<p>${b.html}</p></li>`).join('')}</ul>`);
const suu = n => n.toLocaleString('en-US');

export const gamen = {
  // ── 業務内容：いま（緑だけ）に、右から光が入って白くなる4本の帯。帯の長さは文の長さ ──
  services: (p, H) => {
    const L = p.hero.lead, q = miru(L, 'p', 'quote'), h = miru(L, 'person'), l = miru(L, 'p', 'lead'), c = S(p, 'core'), j = miru(c.blocks, 'compare', 'join'), cl = miru(c.blocks, 'p', 'lead'), ot = S(p, 'other'), dv = S(p, 'deliverables'), ro = S(p, 'role'), fe = S(p, 'fees');
    const N = j.items.map(i => i.cols.map(x => naga(H, x.v))), sai = Math.max(...N.map(x => x[0] + x[1] + x[2]));
    const sv = miru(ot.blocks, 'links', 'services'), sheets = miru(dv.blocks, 'compare', 'sheets'), hand = miru(ro.blocks, 'compare', 'handover');
    return ga(p, H, `${daiEi(p, H)}<div class="ga-lead"><p class="ga-shu">${H.nb(q.html)}</p>${hito(H, h, { hajime: true })}<p class="sv-taishou">${l.html}</p></div>
<section class="sv" id="core" data-setsu aria-labelledby="sv-dai" data-tomosu>${H.mado(c.ids)}<div class="sv-ue"><h2 id="sv-dai">${H.dai(c.title)}</h2><p>${H.nb(cl.html)}</p></div>
<ul>${j.items.map((i, n) => `<li><a href="${H.attr(i.href)}" style="${st({ a: N[n][0] / sai, b: N[n][1] / sai, c: N[n][2] / sai })}">${GM}<strong>${H.dai(i.title)}</strong>${i.cols.map((x, k) => `<span class="sv-${k}"><small>${x.k}</small><span>${H.nb(x.v)}</span></span>`).join('')}</a></li>`).join('')}</ul></section>`)
      + mokuji({ ...p, toc: p.sections.map(s => ({ href: '#' + s.id, t: s.title })) }, H)
      + hon(
        ba(H, ot, 'hoka', `<ul class="hk-gyo">${sv.items.map(i => `<li><a class="gyo" href="${H.attr(i.href)}"><span class="ai" aria-hidden="true"></span><span>${H.dai(i.t)}</span></a></li>`).join('')}</ul><div class="hoka-soe s-naka">${H.blocks(nuki(ot.blocks, sv))}</div>`),
        ba(H, dv, 'mihon', `<div class="mh-futa">${sheets.items.map((i, n) => `<article class="men awase-men"><h3><a href="${H.attr(i.href)}">${H.dai(i.title)}</a></h3><p class="mh-soe">${i.sub}</p>${i.blocks.map(b => b.role === 'dates' ? D.hinichi(b, H) : b.role === 'schedule' ? D.koutei(b, H) : H.block(b)).join('')}<p class="mh-ashi"><a href="${H.attr(i.href)}">${i.foot}</a></p></article>`).join('')}</div><div class="men dk-ato s-naka" data-maku>${H.blocks(nuki(dv.blocks, sheets))}</div>`),
        ba(H, ro, 'yakuwari', `<figure${H.at({ class: 'yk', role: 'group', id: hand.id, 'aria-label': hand.alt, 'data-tomosu': '' })}>${H.mado(hand.ids)}<div class="yk-g"><i class="hk g"></i><h3>${hand.items[0].title}</h3>${H.blocks(hand.items[0].blocks)}</div><div class="yk-m"><i class="hk m"></i><h3>${hand.items[1].title}</h3>${H.blocks(hand.items[1].blocks)}<p class="yk-tsugi">${hand.items[1].sub}</p></div></figure><div class="men dk-ato s-naka" data-maku>${H.blocks(nuki(ro.blocks, hand))}</div>`),
        shiro(H, fe, H.blocks(H.naka1(p, fe)), { cls: 'fees' })) + owari(p, H);
  },

  // ── 決算・開示支援：開示へ近づくほど、2つの光のずれが小さくなる階段 ──
  'closing-improvement': (p, H) => {
    const [a, b] = leadP(p), d = dankai(p, 's3'), n = d.items.length;
    return ga(p, H, `${dai(p, H)}${lead(p, H, b, a)}
<ol class="kaidan" data-tomosu>${d.items.map((i, k) => `<li style="${st({ k, d: (n - 1 - k) / (n - 1) })}">${GM}<a href="#${i.id}"><strong>${H.dai(i.title)}</strong><span>${H.nb(i.io[1].v)}</span></a></li>`).join('')}</ol>`)
      + mokuji(p, H) + hon(D.shusei(p, H), nagare(p, H, S(p, 'nagare'), 'obi'), dan(p, H, S(p, 's3')), bamen(p, H, S(p, 's2')), kangae(p, H, S(p, 's1')), shitsumon(p, H, S(p, 's5'))) + owari(p, H);
  },

  // ── 内部統制・J-SOX：6つの窓。ある資料の窓だけ白くなり、次に決める段階が分かる ──
  'jsox-ipo': (p, H) => {
    const [a, b] = leadP(p), z = p.sections[0], say = miru(z.blocks, 'p', 'say'), bf = miru(z.blocks, 'dl', 'before-after');
    return ga(p, H, `${dai(p, H)}${lead(p, H, say.html, a, b)}${D.mado6(p, H, dankai(p, 's3'))}`)
      + mokuji(p, H) + hon(
        `<section class="ba shibori" data-setsu aria-label="${H.attr(z.label)}" data-tomosu><ol>${bf.items.map((i, n) => `<li style="${st({ n })}">${GM}<strong>${i.dt}</strong><span>${H.nb(i.dd)}</span></li>`).join('')}</ol></section>`,
        dan(p, H, S(p, 's3')), bamen(p, H, S(p, 's2'), { cls: 'hiro' }), kangae(p, H, S(p, 's1')), men(p, H, S(p, 's5')), shindan(p, H, S(p, 's7')), shitsumon(p, H, S(p, 's9'))) + owari(p, H);
  },

  // ── IPO準備支援：時間の軸。きょうから先だけに光が当たっている ──
  'ipo-preparation': (p, H) => {
    const s = p.hero.lead[0].html.split('。'), a = s[0] + '。', b = s[1] + '。';
    return ga(p, H, `${dai(p, H)}${lead(p, H, a, b)}${D.koyomi(p, H, dankai(p, 's4'))}`)
      + mokuji(p, H) + hon(nagare(p, H, S(p, 'nagare'), 'mado'), dan(p, H, S(p, 's4')), bamen(p, H, S(p, 's2')), kangae(p, H, S(p, 's1'), { cls: 'gyaku' }), men(p, H, S(p, 's6')), shitsumon(p, H, S(p, 's7'))) + owari(p, H);
  },

  // ── 連結決算の支援：左右から来て交わる、2本の光の道 ──
  'consolidated-closing': (p, H) => {
    const d = dankai(p, 's2'), sum = flowSum(p), KAERI = ['連結精算表の仕訳', '両社が同じ基準日で照合した明細', '照合に使った版', '得意先別の残高表'];
    return ga(p, H, `${dai(p, H)}<div class="ga-lead"><p>${H.nb(leadP(p)[0])}</p>${taishou(p, H)}</div>
<figure class="michi2" role="group" aria-label="子会社の報告から連結財務諸表まで数字をまとめる道と、仕訳から根拠をたどる道" data-tomosu>${GM}<ol class="mc-iki">${d.items.map(i => `<li><a href="#${i.id}">${H.dai(i.title)}</a></li>`).join('')}</ol><p class="mc-shu">${H.nb(sum.html)}</p><ol class="mc-kaeri">${KAERI.map(x => `<li>${H.nb(x)}</li>`).join('')}</ol></figure>`)
      + mokuji(p, H) + hon(D.teishutsu(p, H), nagare(p, H, S(p, 'nagare'), 'dan', { sumNashi: true }), dan(p, H, S(p, 's2')), bamen(p, H, S(p, 's1')), kangae(p, H, S(p, 's3')), shitsumon(p, H, S(p, 's4'))) + owari(p, H);
  },

  // ── 内部監査の外部委託：貴社の面と当事務所の面が、段ごとに斜めに重なる ──
  'internal-audit': (p, H) => {
    const s = S(p, 'audit-scope'); let t = null; JSON.stringify(s, (k, v) => { if (v && v.type === 'table' && !t) t = v; return v; });
    const [x, y] = br(flowSum(p).html).flatMap(v => v.split('。')).map(v => v.trim()).filter(Boolean).map(v => v + '。'), R = t.rows.map(r => r.map(c => c.html)), kisoku = v => 54 + naga(H, v) * .95;
    return ga(p, H, `${dai(p, H)}${lead(p, H, x, leadP(p)[0], y)}
<ol class="naname" data-tomosu>${R.map(r => `<li style="${st({ g: kisoku(r[2]) + '%', m: kisoku(r[1]) + '%' })}"><div class="nn-g"><i class="hk g"></i><small>貴社</small><span>${H.nb(r[2])}</span></div><strong>${r[0]}</strong><div class="nn-m"><i class="hk m"></i><small>当事務所</small><span>${H.nb(r[1])}</span></div></li>`).join('')}</ol>`)
      + mokuji(p, H) + hon(nagare(p, H, S(p, 'nagare'), 'yane', { sumNashi: true }), dan(p, H, s), bamen(p, H, S(p, 's1')), kangae(p, H, S(p, 's2'), { cls: 'gyaku' }), men(p, H, S(p, 's3')), shitsumon(p, H, S(p, 's4')), kanrenP(p, H, S(p, 'related-services'))) + owari(p, H);
  },

  // ── 新リース会計基準：支払の記録と契約書、2枚の縦長の紙が重なる所が、調べる契約の一覧 ──
  'lease-accounting': (p, H) => {
    const f = miru(p.hero.lead, 'faq'), KAMOKU = ['賃借料', '地代家賃', 'リース料', '業務委託費', '保管料', '運賃'];
    let omo = ''; JSON.stringify(S(p, 's3'), (k, v) => { if (typeof v === 'string' && /名前に「賃貸」/.test(v) && !omo) omo = H.text(v).match(/名前に「賃貸」[^。]*。/)[0]; return v; });
    return ga(p, H, `${dai(p, H)}${lead(p, H, omo, leadP(p)[0])}<div class="ls-itsu">${D.itsukara(p, H)}${H.block(f)}</div>
<div class="nimai" role="img" aria-label="支払の記録と契約書を照らし合わせ、両方にある契約を、調べる契約の一覧にする" data-tomosu><div class="nm-g"><i class="hk g"></i><p>支払の記録</p><ul>${KAMOKU.map(k => `<li>${k}</li>`).join('')}</ul></div><div class="nm-m"><i class="hk m"></i><p>契約書</p><ul><li>使う資産</li><li>使う期間</li><li>使い方を決める人</li></ul></div><p class="nm-k">調べる<br>契約の<br>一覧</p></div>`)
      + mokuji(p, H) + hon(D.keiyaku(p, H), nagare(p, H, S(p, 'nagare'), 'mado'), dan(p, H, S(p, 's2')), bamen(p, H, S(p, 's1')), kangae(p, H, S(p, 's3'), { cls: 'gyaku' }), shitsumon(p, H, S(p, 's4'))) + owari(p, H);
  },

  // ── 社外CFO：壁いっぱいの月次の表。小さな光を重ねた所の数字だけが読める ──
  'outside-cfo': (p, H) => {
    let omo = ''; JSON.stringify(S(p, 's2'), (k, v) => { if (typeof v === 'string' && /残すのは、/.test(v) && !omo) omo = H.text(v).match(/残すのは、[^。]*。/)[0]; return v; });
    return ga(p, H, `${dai(p, H)}${lead(p, H, omo, leadP(p)[0])}${D.kazuhyou(p, H)}`)
      + mokuji(p, H) + hon(nagare(p, H, S(p, 'nagare'), 'obi'), D.herasu(p, H), dan(p, H, S(p, 'support')), bamen(p, H, S(p, 's1'), { cls: 'hiro' }), kangae(p, H, S(p, 's2')), men(p, H, S(p, 's3')), shitsumon(p, H, S(p, 's4'))) + owari(p, H);
  },

  // ── 不正調査・不正対応：桟のある窓。左の列は光が合い、右の列は片方だけ ──
  'fraud-investigation': (p, H) => {
    const s = S(p, 'first-response'), t = miru(s.blocks, 'table'), hoka = nuki(H.naka1(p, s), t);
    return ga(p, H, `${dai(p, H)}<div class="ga-lead">${br(p.hero.lead[0].html).map((x, i) => `<p${i ? '' : ' class="ga-shu"'}>${H.nb(x)}</p>`).join('')}${taishou(p, H)}</div>
<section class="sashi" id="first-response" data-setsu aria-labelledby="response-heading" data-tomosu>${H.mado((s.ids || []).filter(i => i !== s.titleId && i !== 'response-heading'))}<h2 id="response-heading">${H.dai(s.title, s.kire)}</h2>
<table><thead><tr><th scope="col"><span class="vh">${t.head[0].html}</span></th><th scope="col">${t.head[1].html}</th><th scope="col">${t.head[2].html}</th></tr></thead><tbody>${t.rows.map(r => `<tr><th scope="row">${H.dai(r[0].html)}</th><td data-k="${H.attr(H.text(t.head[1].html))}">${GM}<p>${r[1].html}</p></td><td data-k="${H.attr(H.text(t.head[2].html))}"><i class="hk m"></i><p>${r[2].html}</p></td></tr>`).join('')}</tbody></table><div class="sashi-soe">${H.blocks(hoka)}</div></section>`)
      + mokuji(p, H) + hon(nagare(p, H, S(p, 'nagare'), 'dan'), dan(p, H, S(p, 's3')), bamen(p, H, S(p, 's2')), kangae(p, H, S(p, 's1'), { cls: 'gyaku' }), shitsumon(p, H, S(p, 's5')), kanrenP(p, H, S(p, 'related-services'))) + owari(p, H);
  },

  // ── 合意された手続：細い光の並び。両方の名簿にある行は白く、片方だけの1行に色が残る ──
  aup: (p, H) => {
    const r = H.tane('aup-id'), n = 13, na = 8; let id = 1000; const ID = Array.from({ length: n }, () => (id += 1 + Math.floor(r() * 9)));
    return ga(p, H, `${dai(p, H)}${lead(p, H, flowSum(p).html, ...leadP(p))}
<div class="sudare" role="img" aria-label="利用者一覧と在籍者名簿の照合。利用者一覧にだけ載っている名前が1つある" data-tomosu><p class="su-atama"><span>利用者一覧</span><span>在籍者名簿</span></p><ol>${ID.map((x, i) => `<li${i === na ? ' class="hitotsu"' : ''} style="${st({ i })}"><i class="hk g"></i>${i === na ? '' : '<i class="hk m"></i>'}<span>${x}</span>${i === na ? `<b>${H.nb('利用者一覧にだけ載っている名前')}</b>` : `<span>${x}</span>`}</li>`).join('')}</ol></div>
<div class="su-migi"><p class="su-1">${GM}<b>${H.nb('実施した手続と、その結果')}</b><span>当事務所</span></p><p class="su-2"><i class="hk g"></i><b>結論</b><span>${H.nb('報告書を利用する方')}</span></p></div>`)
      + mokuji(p, H) + hon(nagare(p, H, S(p, 'nagare'), 'yane', { sumNashi: true }), dan(p, H, S(p, 'matching-records')), hyou(p, H, S(p, 'assurance')), bamen(p, H, S(p, 's-scenes')), kangae(p, H, S(p, 's1')), shitsumon(p, H, S(p, 's-faq')), men(p, H, S(p, 's2'))) + owari(p, H);
  },

  // ── AI・ITの活用：小さな窓の並び。明細が合う窓は白く、合わない1つを人が確かめる ──
  ai: (p, H) => {
    const r = H.tane('ai-seikyu'), n = 48, na = 30, s = S(p, 's1'), f = miru(s.blocks, 'dl'); let no = 400; const NO = Array.from({ length: n }, () => (no += 1 + Math.floor(r() * 3)));
    return ga(p, H, `${dai(p, H)}${lead(p, H, s.title, leadP(p)[0])}
<div class="mado48" role="img" aria-label="親会社と子会社の明細を請求書番号で照合する例。片方の明細にだけ載っている取引が1つある" data-tomosu><ol>${NO.map((x, i) => `<li${i === na ? ' class="hitotsu"' : ''} style="${st({ i })}"><i class="hk g"></i>${i === na ? '' : '<i class="hk m"></i>'}<span>${String(x).padStart(4, '0')}</span></li>`).join('')}</ol></div>
<dl class="m48-bun">${f.items.map(i => `<div><dt>${i.dt}</dt><dd>${H.nb(i.dd)}</dd></div>`).join('')}</dl>`)
      + mokuji(p, H) + hon(nagare(p, H, S(p, 'nagare'), 'mado'), shiro(H, s, H.blocks(nuki(H.naka1(p, s), miru(s.blocks, 'person'), f)), { waki: hito(H, miru(s.blocks, 'person')), cls: 'kangae' }), bamen(p, H, S(p, 's-scenes'))) + owari(p, H);
  },

  // ── 全国の会社へのご支援：離れた2つの光の円。資料は光が届き、出張は円ごと動く ──
  online: (p, H) => {
    const s1 = S(p, 's1'), f = miru(s1.blocks, 'figure'), s3 = S(p, 's3');
    let omo = ''; JSON.stringify(S(p, 's5'), (k, v) => { if (typeof v === 'string' && /東京を含む全国の会社に、京都市の事務所から/.test(v) && !omo) omo = H.text(v).match(/東京を含む全国の会社に、[^。]*。/)[0]; return v; });
    return ga(p, H, `${dai(p, H)}${lead(p, H, omo, leadP(p)[0])}${D.enkei(p, H, f)}`)
      + mokuji(p, H) + hon(shiro(H, s1, H.blocks(nuki(H.naka1(p, s1), f))), kangae(p, H, S(p, 's2')), ba(H, s3, 'sagyou', `<div class="sg-naka">${H.blocks(H.naka1(p, s3))}</div>`), men(p, H, S(p, 's4')), shitsumon(p, H, S(p, 's5'))) + owari(p, H);
  },
  // ── 大阪の会社へのご支援：同じ縮尺で置くと、2つの円はほとんど重なる ──
  osaka: (p, H) => {
    const s0 = S(p, 'houmon'), f = miru(s0.blocks, 'figure'), s1 = S(p, 's1'), s2 = S(p, 's2'), ix = miru(s2.blocks, 'links', 'index');
    return ga(p, H, `${dai(p, H)}${lead(p, H, ...leadP(p)[0].split('。').filter(Boolean).map(x => x + '。'))}${D.enkei(p, H, f)}`)
      + mokuji(p, H) + hon(
        shiro(H, s0, H.blocks(nuki(H.naka1(p, s0), f)), { waki: `<p class="s-midashi">${H.dai(f.blocks[0].items[1].title + 'と' + f.blocks[0].items[0].title)}</p>` }), kangae(p, H, s1),
        ba(H, s2, 'kanren', `<div class="kr">${`<ul>${ix.items.map(i => `<li${H.at({ id: i.id })}>${H.mado(i.ids)}<a class="gyo" href="${H.attr(i.href)}"><span class="ai" aria-hidden="true"></span><span>${H.dai(i.t)}${i.sub ? `<small>${i.sub}</small>` : ''}</span></a></li>`).join('')}</ul>`}<div class="s-naka">${H.blocks(nuki(s2.blocks, ix))}</div></div>`), shitsumon(p, H, S(p, 's4'))) + owari(p, H);
  },

  // ── 事務所について：2つの光が消えて、昼の明かり。窓の形の日なたに、写真 ──
  about: (p, H) => {
    const m = S(p, 'message'), sta = miru(m.blocks, 'p', 'state'), pe = miru(m.blocks, 'person'), sg = miru(m.blocks, 'p', 'sign'), [x, y] = H.text(sta.html).split('。').filter(Boolean).map(v => v + '。'), kodomo = m.children[0], pr = S(p, 'principles'), pf = S(p, 'profile'), of = S(p, 'office'), te = S(p, 'terms');
    const poem = pr.blocks.filter(b => b.role === 'poem'), say = miru(pr.blocks, 'p', 'say'), ce = miru(pr.blocks, 'p', 'copy-en'), cp = miru(pr.blocks, 'p', 'copy'), vn = miru(pr.blocks, 'figure'), cr = miru(pr.blocks, 'compare', 'creed'), pp = miru(pf.blocks, 'person');
    return `<div class="ga ga-about"><div class="hinata" aria-hidden="true"></div>${H.michi(p)}${soeru(p, `<h1 class="ab-dai">${H.dai(br(p.hero.h1).join(''))}<span class="d-ei" lang="en">${p.hero.en}</span></h1>`)}
<p class="ab-shu"><span>${H.nb(x)}</span><span>${H.nb(y)}</span></p>
<figure class="ab-e"><img src="img/profile.jpg" alt="${H.attr(pe.img.alt)}" width="480" height="640" fetchpriority="high"><figcaption><strong>${pe.name}</strong><span>${pe.title}</span></figcaption></figure></div>`
      + mokuji(p, H) + `<div class="hon hiru" data-yomu>
<section class="ba aisatsu" id="message" data-setsu>${H.mado(m.ids)}${midashi(H, m)}<div class="as-naka"><p class="as-hajime">${pe.greet}</p>${H.blocks(nuki(m.blocks, sta, pe, sg))}<p class="r-sign">${sg.html}</p></div>
<section class="as-suki"${H.at({ id: kodomo.id })}>${H.mado(kodomo.ids)}${midashi(H, kodomo, { h: 'h3' })}<div class="s-naka">${H.blocks(kodomo.blocks)}</div></section></section>
<section class="ba gensoku yuu" id="principles" data-setsu>${H.mado(pr.ids)}${midashi(H, pr)}<div class="gs-copy"><p lang="en">${ce.html}</p><p>${H.nb(cp.html)}</p></div>${D.gensoku(p, H, cr, say)}<div class="gs-shi">${poem.map(b => `<p>${b.html}</p>`).join('')}</div></section>
<section class="ba keireki" id="profile" data-setsu>${H.mado(pf.ids)}${midashi(H, pf)}<div class="kr-hito">${H.block(pp)}</div><div class="kr-naka">${H.blocks(nuki(pf.blocks, pp))}${pf.children.map(c => `<section class="kr-jidai"${H.at({ id: c.id })}>${H.mado(c.ids)}${midashi(H, c, { h: 'h3' })}<div class="s-naka">${H.blocks(c.blocks)}</div></section>`).join('')}</div></section>
${[of, te].map(s => `<section class="ba gaiyou" id="${s.id}" data-setsu>${H.mado(s.ids)}${midashi(H, s)}<div class="gy-naka s-naka">${H.blocks(H.naka1(p, s))}</div></section>`).join('\n')}</div>` + owari(p, H);
  },

  // ── プロフィール：写真と名前。日本語と英語が、段落ごとに同じ高さで向き合う ──
  profile: (p, H) => {
    const [ja, en] = p.sections, L = s => s.blocks.filter(b => b.type === 'p'), R = s => s.blocks.filter(b => b.type !== 'p'), e = p.hero.lead;
    return `<div class="ga ga-profile"><div class="hinata" aria-hidden="true"></div>${H.michi(p)}<figure class="pf-e"><img src="img/profile.jpg" alt="${H.attr('佐藤 健司（さとう けんじ）公認会計士・税理士')}" width="480" height="640" fetchpriority="high"></figure>
<div class="pf-na"><h1>${p.hero.h1}</h1><p class="pf-en" lang="en">${H.text(e[0].html)}</p>${H.blocks(e.slice(1))}</div></div>
<div class="hon hiru" data-yomu><div class="ba taiyaku"><section${H.at({ id: ja.id, 'data-setsu': true, class: 'ty-j' })}>${H.mado(ja.ids)}${midashi(H, ja)}${L(ja).map((b, i) => `<p style="--g:${i + 2}">${b.html}</p>`).join('')}<div class="ty-saki" style="--g:9">${H.blocks(R(ja))}</div></section><section${H.at({ id: en.id, 'data-setsu': true, class: 'ty-e', lang: 'en' })}>${H.mado(en.ids)}<h2${H.at({ class: 's-midashi', id: en.titleId })}>${en.title}</h2>${L(en).map((b, i) => `<p style="--g:${i + 2}">${b.html}</p>`).join('')}<div class="ty-saki" style="--g:9">${H.blocks(R(en))}</div></section></div></div>` + owari(p, H);
  },

  // ── 事務所案内：1枚の書類。左に見出し、右に項目 ──
  office: (p, H) => {
    const l = miru(p.hero.lead, 'links', 'acts');
    return `<div class="ga ga-office"><div class="hinata" aria-hidden="true"></div>${H.michi(p)}<h1 class="d-dai">${H.dai(p.hero.h1)}<span class="d-ei" lang="en">${p.hero.en}</span></h1><div class="of-lead"><p>${H.nb(leadP(p)[0])}</p>${H.block(l)}</div></div>`
      + mokuji(p, H) + `<div class="hon hiru shorui" data-yomu>${p.sections.map(s => `<section class="sr" id="${s.id}" data-setsu>${H.mado(s.ids)}${midashi(H, s)}<div class="sr-naka s-naka">${H.blocks(H.naka1(p, s))}</div></section>`).join('\n')}</div>` + owari(p, H);
  },

  // ── 候補者のプロフィール：左に写真と名前と資料、右に4つの事実から始まる書類 ──
  candidate: (p, H) => {
    const s8 = S(p, 's8'), [na, sub] = [p.hero.h1.slice(0, 5), p.hero.h1.slice(5).trim()];
    const JIJITSU = [['40449', '公認会計士 登録番号'], ['約9年', '監査法人での監査'], ['統括主査', '上場企業の監査の現場責任者'], ['2026年4月', '税理士登録']];
    return `<div class="ga ga-candidate">${H.michi(p)}<div class="cd-hito"><img src="img/profile.jpg" alt="${H.attr('佐藤 健司（さとう けんじ）公認会計士・税理士')}" width="480" height="640" fetchpriority="high"></div>
<div class="cd-dai"><h1 class="d-dai"><span>${na}</span> <span class="cd-sub">${H.dai(sub)}</span></h1><p class="cd-lead">${H.nb(leadP(p)[0])}</p><div class="cd-osu">${H.blocks(miru(s8.blocks, 'links', 'acts') ? [{ type: 'links', role: 'acts', items: miru(s8.blocks, 'links', 'acts').items.filter(i => i.href) }] : [])}</div></div>
<dl class="cd-ji men awase">${JIJITSU.map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('')}</dl></div>`
      + mokuji(p, H) + `<div class="hon shorui cd-shorui" data-yomu><div class="men">${p.sections.map(s => `<section class="sr" id="${s.id}" data-setsu>${H.mado(s.ids)}${midashi(H, s)}<div class="sr-naka s-naka">${H.blocks(H.naka1(p, s))}</div></section>`).join('\n')}</div></div>` + owari(p, H);
  },

  // ── 社外監査役：離して並べた2つの面。近づけても重ならない ──
  auditor: (p, H) => {
    const [a, b, c] = p.sections, sta = miru(p.hero.lead, 'p', 'state'), l = miru(p.hero.lead, 'p', 'lead'), bl = H.naka1(p, a), rows = miru(bl, 'dl', 'rows'), P = bl.filter(x => x.type === 'p'), th = miru(b.blocks, 'compare', 'three');
    const [beta, ato] = [P[0].html.split('。')[0] + '。', P[0].html.split('。').slice(1).join('。')];
    return ga(p, H, `<div class="au-g"><i class="hk g"></i><i class="hk m"></i>${daiEi(p, H)}<p class="ga-shu">${H.nb(sta.html)}</p><p class="au-lead">${l.html}</p></div>
<aside class="au-m" data-dougu="hanasu"><i class="hk m"></i><p>${H.nb(beta)}</p><p class="au-soe">${H.nb(ato)}</p></aside><p class="au-saki"><a class="shizuka" href="candidate.html#s2">佐藤健司の略歴</a><a class="shizuka" href="outside-auditor.html#s3">就任前の確認事項</a></p>`)
      + hon(
        shiro(H, a, H.blocks([rows, ...P.slice(1)]), { cls: 'au-1' }),
        ba(H, b, 'kakawari', `<ol>${th.items.map((i, n) => `<li><h3>${H.dai(i.title)}</h3><p>${i.html}</p></li>`).join('')}</ol>`),
        kangae(p, H, c)) + owari(p, H);
  },

  // ── 就任のご相談：1本の帯。前半は一緒に確かめ、後半は貴社が進める ──
  'outside-auditor': (p, H) => {
    const [l1, l2, l3] = p.hero.lead, s = S(p, 's3'), u = miru(s.blocks, 'ul'), q = S(p, 's5');
    const MAE = [['ご相談', ''], ['就任前に確認する事項', '貴社と確かめる'], ['お引き受けできるか', 'お答えする']], ATO = [['選任議案への同意', '監査役または監査役会'], ['株主総会の決議', ''], ['就任の承諾', ''], ['変更の登記', '2週間以内']];
    return ga(p, H, `${dai(p, H)}<div class="ga-lead"><p class="ga-shu">${H.nb(l2.html)}</p><p>${H.nb(l1.html)}</p><p class="oa-saki">${l3.html}</p></div>
<figure class="ippon" role="group" aria-label="ご相談から就任までの順番。前半は貴社と当事務所で確かめ、後半は貴社が進める" data-tomosu><i class="hk g"></i><i class="hk m"></i><p class="ip-atama"><span>${H.nb('一緒に確かめる')}</span><span>${H.nb('貴社が進める')}</span></p><ol>${[...MAE, ...ATO].map(([a, b], i) => `<li${i === 3 ? ' class="kawari"' : ''}><strong>${H.nb(a)}</strong>${b ? `<span>${b}</span>` : ''}</li>`).join('')}</ol></figure>`)
      + mokuji(p, H) + hon(
        ba(H, s, 'nanatsu', `<ol>${u.items.map(i => `<li>${H.dai(i.html)}</li>`).join('')}</ol><div class="men dk-ato s-naka" data-maku>${H.blocks(nuki(H.naka1(p, s), u))}</div>`),
        shitsumon(p, H, q), kangae(p, H, S(p, 's6'))) + owari(p, H);
  },

  contact: (p, H) => D.soudanGamen(p, H, { ga, shiro, hito, toi, midashi, shitsumon, owari }),
};

// 現状診断：3つの段が、1つの短い帯に
const shindan = (p, H, s) => { const bl = H.naka1(p, s), o = miru(bl, 'ol', 'flow'); return ba(H, s, 'shindan', `<ol class="sn" data-tomosu>${o.items.map((i, n) => `<li style="${st({ n })}">${GM}<span>${i.html}</span></li>`).join('')}</ol><div class="sn-soe s-naka">${H.blocks(nuki(bl, o))}</div>`); };
// 表が主役の節：白い面の幅いっぱい
const hyou = (p, H, s) => `<section class="ba hyoumen men" id="${s.id}" data-setsu data-maku>${H.mado(s.ids)}${midashi(H, s)}<div class="s-naka">${H.blocks(H.naka1(p, s))}</div></section>`;
