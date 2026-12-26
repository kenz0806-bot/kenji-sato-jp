// 人と事務所のページ：about・office・profile・candidate・auditor・outside-auditor・contact。
// 景色の流れは止める（contact のほか）。社外監査役の3枚は反対側の窓なので、版面も左右を反転する
import { L, mado, wari, tana, hiyoke, lead, label, toru, omo, kobi, tatedai, moji, wakeru } from './gyoumu-bubun.mjs';
import { DOUGU } from './gyoumu-dougu.mjs';

const mokuji = (p, H) => H.mokujiNav(p).replace('class="d-mokuji"', 'class="d-mokuji g-mokuji"');
const shashin = (alt = '佐藤 健司（さとう けんじ）公認会計士・税理士') => `<img src="img/profile.jpg" alt="${alt}" width="480" height="640" decoding="async">`;
// 節1つ。中の部品から、抜き出したいものを抜いて使う
const setsu = (p, s, H, o = {}) => { const bl = H.naka1(p, s), n = o.nuku ? o.nuku(bl) : null; return `<section${H.at({ id: s.id, class: `s s2${s.role ? ' r-' + s.role : ''}${o.c ? ' ' + o.c : ''}`, 'data-setsu': true, lang: s.lang, 'aria-label': s.title ? undefined : s.label })}>${H.mado(s.ids)}${o.midashi === false ? '' : H.midashi(s)}${o.ue || ''}<div class="s-naka">${H.blocks(bl)}</div>${o.ko === false ? '' : L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}${o.shita ? (typeof o.shita === 'function' ? o.shita(n) : o.shita) : ''}</section>`; };
const suki = (p, s, H, naka = '', c = '') => `<div class="sukima g-suki${c ? ' ' + c : ''}" data-chihei=".74"><div class="naka">${naka || H.midashi(s)}</div></div>`;

export const ATAMA3 = {
  // 雪の村の、低い光。写真は、棚に立てかけた1枚。2つの文は、同じ大きさで離さない
  about: (p, H) => {
    const m = p.sections[0].blocks, st = m.find(b => b.role === 'state'), h = m.find(b => b.type === 'person');
    return `<header class="g-atama a-yuki">${mado(`<div class="sora">${H.dai1(p)}</div>`, { h: '56svh', chihei: '.7' })}
${tana(`<div class="ab-koto">${H.michi(p)}<p class="ab-state">${wakeru(st.html).map(x => `<span>${H.nb(x)}</span>`).join('')}</p></div><div class="ab-shashin">${shashin(h.img.alt)}<p><strong>${h.name}</strong><span>${h.title}</span></p></div>`)}</header>`;
  },
  // 瓦屋根の町。棚の上に、書類が1枚
  office: (p, H) => `<header class="g-atama a-kawara">${mado('', { h: '26svh', chihei: '.8' })}${tana(H.michi(p))}</header>`,
  // 一本の木。写真は左、名は空に縦書き
  profile: (p, H) => `<header class="g-atama a-ippongi">${mado(`<div class="sora">${label(p)}${tatedai([p.hero.h1])}</div>`, { h: '66svh', chihei: '.8', at: ' data-oku="900,60"' })}
${tana(`<div class="pf-shashin">${shashin()}</div><div class="pf-koto">${H.michi(p)}<div class="pf-en">${H.blocks(p.hero.lead)}</div></div>`)}</header>`,
  // 日の傾いた海。書き写す人のために、数と肩書きを3つ、右へ寄せて大きく
  candidate: (p, H) => {
    const s8 = p.sections.find(s => s.id === 's8');
    return `<header class="g-atama a-yuuumi gyaku">${mado('', { h: '38svh', chihei: '.72' })}
${tana(`<div class="t-migi">${H.michi(p)}${H.dai1(p)}${lead(p, H)}</div><div class="t-hidari cd-shashin">${shashin()}</div><dl class="cd-3"><div><dt>公認会計士 登録番号</dt><dd>40449</dd></div><div><dt>PwC Japan有限責任監査法人</dt><dd>約9年</dd></div><div><dt>現場責任者</dt><dd>統括主査</dd></div></dl>${setsu(p, s8, H, { c: 'cd-kubaru' })}`)}</header>`;
  },
  // 朝の海。右の空に、縦書きで役の名
  auditor: (p, H) => {
    const st = p.hero.lead.find(b => b.role === 'state'), ld = p.hero.lead.find(b => b.role === 'lead'), h = p.sections[2].blocks.find(b => b.type === 'person');
    return `<header class="g-atama a-asaumi gyaku">${mado(`<div class="sora">${H.dai1(p).replace('class="d-dai2"', 'class="d-dai2 tate g-tate"')}</div>`, { h: '62svh', chihei: '.66' })}
${tana(`<div class="t-migi">${H.michi(p)}<p class="ad-state">${wakeru(st.html).map(x => `<span>${H.nb(x)}</span>`).join('')}</p>${H.block(ld)}</div><div class="t-hidari ad-shashin">${H.block(h)}</div>`)}</header>`;
  },
  // 昼の海。就任までの7つの窓。右の3つは一緒に確かめる、左の4つは貴社が進める
  'outside-auditor': (p, H) => {
    const M = ['ご相談', '就任前に確認する事項を確かめる', 'お引き受けできるかの返事', '選任議案への同意', '株主総会の決議', '就任の承諾', '変更の登記'];
    return `<header class="g-atama a-hiruumi gyaku">${mado(`<ol class="nana" aria-label="就任までの流れ">${M.map((x, n) => `<li${n === 3 ? ' class="sakai-me"' : ''}><span class="tate">${x}</span></li>`).join('')}</ol>`, { h: '50svh', chihei: '.74' })}
${tana(`<p class="nn-soko"><span>${H.nb('一緒に確かめる')}</span><span>${H.nb('貴社が進める')}</span></p><div class="t-migi">${H.michi(p)}${H.dai1(p)}</div><div class="t-hidari">${omo('就任の可否は、会社との関係や期待される役割を確認したうえで判断します。', H)}${H.blocks(p.hero.lead.filter(b => !/^就任の可否/.test(b.html)))}</div>`)}</header>`;
  },
  // 静かな朝の町。棚の上に、便箋が1枚
  contact: (p, H) => {
    const ld = p.hero.lead.find(b => b.role === 'lead'), nt = p.hero.lead.find(b => b.type === 'note'), f = p.sections[0], w = p.sections[1], b = H.BUNREI.find(x => x.k === 'ask-scope');
    const bl = H.naka1(p, w), hito = toru(bl, x => x.type === 'person');
    return `<header class="g-atama a-machi">${mado('', { h: '34svh', chihei: '.78', at: ` data-keshiki='{"fx":.27}'` })}
${tana(`<div class="ct-koto">${H.michi(p)}${H.dai1(p)}<p class="ct-omo">${H.nb(ld.html)}</p>${H.block(nt)}${H.block(hito)}
<figure class="ct-mihon"><figcaption>文例の見本　${b.l}</figcaption><p>${b.b}</p></figure></div>
<section class="ct-binsen" id="${f.id}" aria-label="${f.label}">${H.mado(f.ids)}<div class="bs-e kami"><i class="bs-nuno" aria-hidden="true"></i>${H.blocks(f.blocks)}</div></section>`)}</header>`;
  },
};

export const HONBUN3 = {
  about: (p, H, x) => {
    const [m, g, pr, of, te] = p.sections, bl = m.blocks.filter(b => b.role !== 'state' && b.type !== 'person'), h = m.blocks.find(b => b.type === 'person');
    const gb = H.naka1(p, g), en = toru(gb, b => b.role === 'copy-en'), co = toru(gb, b => b.role === 'copy'), poem = gb.filter(b => b.role === 'poem'), nokori = gb.filter(b => b.role !== 'poem');
    const pb = H.naka1(p, pr), era = pr.children;
    return `<div class="g-hon" data-yomu>${mokuji(p, H)}${hiyoke(`<section id="message" class="s s2 ab-tegami" data-setsu>${H.midashi(m)}<div class="s-naka"><p class="ab-aisatsu">${H.nb(h.greet)}</p>${H.blocks(bl)}</div>${m.children.map(c => H.setsu0(p, c, 3)).join('')}</section>`, 'san-shita')}
<section id="principles" class="s s2 s-suki" data-setsu>${suki(p, g, H, `<p class="cp-en" lang="en">${en.html}</p>`)}
<div class="hiyoke san-ue"><div class="naka">${H.midashi(g)}<p class="cp-ja">${H.nb(co.html)}</p>${H.blocks(nokori)}<div class="uta">${poem.map(b => `<p class="r-poem">${wakeru(b.html).map(y => `<span>${H.nb(y)}</span>`).join('')}</p>`).join('')}</div></div></div></section>
${hiyoke(`<section id="profile" class="s s2 ab-ayumi" data-setsu>${H.midashi(pr)}<div class="s-naka">${H.blocks(pb)}</div><div class="ay-sen">${era.map((c, n) => `<section class="s s3 r-era ay-${n}">${H.midashi(c, 3)}<div class="s-naka">${H.blocks(c.blocks)}</div></section>`).join('')}</div></section>
${setsu(p, of, H, { c: 'hashira' })}${setsu(p, te, H, { c: 'hashira' })}`, 'h-tsuzuki')}</div>`;
  },
  office: (p, H) => `<div class="g-hon h-tsuzuki" data-yomu>${hiyoke(`<article class="kami sho"><header class="sho-atama"><div>${H.dai1(p)}</div><div>${H.blocks(p.hero.lead)}</div></header>${mokuji(p, H)}${p.sections.map(s => setsu(p, s, H, { c: 'sho-s' })).join('\n')}</article>`)}</div>`,
  profile: (p, H) => `<div class="g-hon" data-yomu>${hiyoke(`<div class="pf-2">${p.sections.map(s => setsu(p, s, H)).join('\n')}</div>`)}</div>`,
  candidate: (p, H) => {
    const S = p.sections.filter(s => s.id !== 's8'), i = S.findIndex(s => s.id === 's6');
    const q = { ...p, toc: [p.toc.find(t => t.href === '#s8'), ...p.toc.filter(t => t.href !== '#s8')] };
    return `<div class="g-hon gyaku" data-yomu>${mokuji(q, H)}${hiyoke(S.slice(0, i).map(s => setsu(p, s, H, { c: 'hashira' })).join('\n'), 'san-shita')}
${suki(p, null, H, `<p class="suki-ji">${H.nb('挑戦し続ける会社に、')}${H.nb('伝わる言葉で伝え続ける。')}</p>`)}
${hiyoke(S.slice(i).map(s => setsu(p, s, H, { c: 'hashira' })).join('\n'), 'san-ue')}</div>`;
  },
  auditor: (p, H) => {
    const [a, b, c] = p.sections, cb = { ...c, blocks: c.blocks.filter(x => x.type !== 'person') };
    const sakai = `<p class="sakai" aria-hidden="true"><span>役員への就任</span><i></i><span>実務支援</span></p>`;
    return `<div class="g-hon gyaku" data-yomu>${mokuji(p, H)}${hiyoke(setsu(p, a, H, { c: 'ad-yaku' }).replace(/<p>役員への就任と/, sakai + '<p>役員への就任と'), 'san-shita')}
<section class="s s2 s-suki" data-setsu>${suki(p, b, H)}<div class="hiyoke san-ue"><div class="naka">${H.blocks(b.blocks)}</div></div></section>
${hiyoke(setsu(p, cb, H, { c: 'hashira' }), 'h-tsuzuki')}</div>`;
  },
  'outside-auditor': (p, H) => {
    const [a, q, h] = p.sections, na = a.blocks[0].items.map(i => moji(i.html)), bun = a.blocks[1].items[0].a.map(b => moji(b.html));
    const wa = `<figure class="wa-zu" role="group" aria-label="決算の手順をつくった人が、その手順を自ら監査することになる例"><div class="wz" aria-hidden="true"><span class="wz-hito">手順をつくった人</span><span class="wz-mono">決算の手順</span><i class="wz-a">つくる</i><i class="wz-b">監査する</i></div></figure>`;
    return `<div class="g-hon gyaku" data-yomu>${mokuji(p, H)}${hiyoke(setsu(p, a, H, { c: 'oa-nana' }) + DOUGU.shuunin(p, H, { na, bun }), 'san-shita')}
${suki(p, null, H, `<p class="suki-ji">${H.nb('独立性を')}${H.nb('保てるか、')}${H.nb('個別に')}${H.nb('判断します。')}</p>`)}
${hiyoke(setsu(p, q, H, { ue: wa }) + setsu(p, h, H, { c: 'hashira' }), 'san-ue')}</div>`;
  },
  contact: (p, H) => {
    const [f, w, q] = p.sections, bl = H.naka1(p, w).filter(b => b.type !== 'person');
    const ato = ['送信', 'メールでご返信し、日程を調整します', '初回のご相談（30〜60分・オンライン）', 'お引き受けできるかどうかを、お伝えします'];
    return `<div class="g-hon" data-yomu>${hiyoke(`<section class="s s2 ct-hajime" data-setsu>${H.midashi(w)}<ol class="ct-ato">${ato.map((x, n) => `<li style="--k:${n + 1}">${H.nb(x)}</li>`).join('')}</ol><div class="s-naka">${H.blocks(bl)}</div></section>${setsu(p, q, H, { c: 'hashira' })}`)}</div>`;
  },
};
