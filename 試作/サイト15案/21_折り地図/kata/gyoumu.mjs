// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
// どのページも、最初の画面は、そのページの中身を刷った1枚の紙。折りの数・開き具合・向き・置き場所は、中身の数から決めて、ページごとに違う
await import('../js/ori.js'); await import('../js/gyoumu.js');
const ORI = globalThis.ORI, GY = ORI.gyoumu, L = x => x || [], N = n => Array(n);
let ima = null;                                            // いま書き出しているページ
const DOUGU = ['closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'lease-accounting', 'outside-cfo'];
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];

/* ---- 紙の姿。pc は幅1200の台（1列＝100）、sp は幅340の台 ---- */
const SHI = {
  services: { iro: ['#7d2b46', '#fbf6f7'], nuri: n => n < 3 ? 1 : 0, pc: { k: 'm', r: 4, d: 3, h: .66, W: 1200, H: 800, q: { p: .90, x: 800, y: 450, s: 236, t: 12, m: 10, D: 8 } }, sp: { k: 'm', r: 2, d: 6, h: .5, W: 340, H: 520, q: { p: .84, x: 170, y: 250, s: 150, t: 20, m: 8, D: 18 } } },
  'closing-improvement': { iro: ['#fbf6f7'], pc: { k: 'n', w: N(10).fill(1), h: 1.55, a: 76, W: 1200, H: 800, q: { p: .76, x: 470, y: 570, s: 206, t: 44, m: 6, D: 16 } }, sp: { k: 'v', w: 1.9, h: N(10).fill(.42), a: 76, W: 340, H: 590, q: { p: .74, x: 170, y: 290, s: 150, t: 16, m: -4, D: 18 } } },
  'jsox-ipo': { iro: ['#fbf6f7', '#8a3450'], nuri: n => n % 3 ? 1 : 0, pc: { k: 'm', r: 6, d: 3, h: .78, jun: 'c', W: 1200, H: 900, q: { p: .90, x: 620, y: 600, s: 206, t: 14, m: 6, D: 9 } }, sp: { k: 'm', r: 3, d: 6, h: .84, W: 340, H: 620, q: { p: .88, x: 170, y: 305, s: 111, t: 16, m: 5, D: 24 } } },
  'ipo-preparation': { iro: ['#7d2b46', '#fffdfd'], nuri: n => n >= 9 ? 1 : 0, pc: { k: 'm', r: 4, d: 3, h: .92, jun: 'c', W: 1200, H: 820, q: { p: .90, x: 800, y: 440, s: 212, t: 12, m: 9, D: 8 } }, sp: { k: 'm', r: 3, d: 4, h: 1.0, W: 340, H: 500, q: { p: .88, x: 170, y: 245, s: 111, t: 16, m: 5, D: 24 } } },
  'consolidated-closing': { iro: ['#fbf6f7'], pc: { k: 'm', r: 4, d: 2, h: 1.2, W: 1200, H: 800, q: { p: .84, x: 800, y: 440, s: 232, t: 14, m: 14, D: 8 } }, sp: { k: 'm', r: 2, d: 4, h: .72, jun: 'g', W: 340, H: 520, q: { p: .84, x: 170, y: 255, s: 155, t: 18, m: 6, D: 18 } } },
  'internal-audit': { iro: ['#fbf6f7', '#8a3450'], nuri: n => n >= 3 ? 1 : 0, pc: { k: 'm', r: 3, d: 2, h: 1.0, W: 1200, H: 780, q: { p: .88, x: 350, y: 440, s: 250, t: 12, m: 11, D: 8 } }, sp: { k: 'm', r: 2, d: 3, h: .8, jun: 'c', W: 340, H: 440, q: { p: .86, x: 170, y: 215, s: 156, t: 16, m: 4, D: 20 } } },
  'lease-accounting': { iro: ['#fbf6f7'], pc: { k: 'v', w: 2.05, h: N(8).fill(.62), a: 74, W: 1200, H: 820, q: { p: .80, x: 930, y: 450, s: 188, t: 30, m: -9, D: 14 } }, sp: { k: 'v', w: 1.9, h: N(8).fill(.42), a: 74, W: 340, H: 520, q: { p: .78, x: 170, y: 250, s: 150, t: 18, m: -5, D: 18 } } },
  'outside-cfo': { iro: ['#fbf6f7'], pc: { k: 'n', w: [1.9, .36, .36, .36, .36, .36, .36, 1.9], g: [.12, 1, 1, 1, 1, 1, 1, .12], h: 2.1, a: 86, W: 1200, H: 780, q: { p: .36, x: 830, y: 470, s: 176, t: 36, m: -8, D: 14 } }, sp: { k: 'v', w: 1.9, h: [.86, .2, .2, .2, .2, .2, .2, .86], g: [.1, 1, 1, 1, 1, 1, 1, .1], a: 86, W: 340, H: 380, q: { p: .34, x: 170, y: 185, s: 152, t: 24, m: -4, D: 14 } } },
  aup: { iro: ['#fbf6f7', '#8a3450'], nuri: n => n > 1 ? 1 : 0, pc: { k: 'n', w: [1.5, 1.5, 1.7], h: 1.5, a: 70, W: 1200, H: 800, q: { p: .8, x: 640, y: 560, s: 240, t: 46, m: 5, D: 9 } }, sp: { k: 'v', w: 1.9, h: [.8, .8, .8], a: 70, W: 340, H: 420, q: { p: .82, x: 170, y: 205, s: 155, t: 22, m: -4, D: 14 } } },
  ai: { iro: ['#94405c', '#fbf6f7'], nuri: n => n === 14 || n === 10 ? 1 : 0, spn: 15, pc: { k: 'n', w: N(14).fill(.3).concat([4.4]), g: N(14).fill(1).concat([.03]), h: 2.6, a: 86, W: 1200, H: 800, q: { p: .56, x: 600, y: 500, s: 190, t: 34, m: 0, D: 12 } }, sp: { k: 'v', w: 1.9, h: N(14).fill(.14).concat([1.4]), g: N(14).fill(1).concat([.04]), a: 80, W: 340, H: 440, q: { p: .66, x: 170, y: 215, s: 160, t: 20, m: 0, D: 16 } } },
  online: { iro: ['#fbf6f7', '#8a3450'], nuri: (n, m) => n === m - 1 ? 1 : 0, pc: { k: 'n', w: [2.2].concat(N(14).fill(.42), [2.2]), g: [.05].concat(N(14).fill(1), [.05]), h: 1.7, a: 87, W: 1200, H: 800, q: { p: .16, x: 600, y: 560, s: 208, t: 46, m: 0, D: 9 } }, sp: { k: 'v', w: 1.9, h: [.9].concat(N(14).fill(.16), [.9]), g: [.05].concat(N(14).fill(1), [.05]), a: 86, W: 340, H: 430, q: { p: .2, x: 170, y: 205, s: 155, t: 22, m: 0, D: 14 } } },
  osaka: { iro: ['#fbf6f7', '#8a3450'], nuri: n => n === 3 ? 1 : 0, pc: { k: 'n', w: [1.9, .6, .6, 1.9], g: [.06, 1, 1, .06], h: 1.9, a: 80, W: 1200, H: 760, q: { p: .4, x: 800, y: 440, s: 206, t: 32, m: -14, D: 10 } }, sp: { k: 'v', w: 1.9, h: [.9, .3, .3, .9], g: [.06, 1, 1, .06], a: 80, W: 340, H: 400, q: { p: .4, x: 170, y: 190, s: 155, t: 22, m: -4, D: 14 } } },
  'fraud-investigation': { iro: ['#6d2039', '#efe0e5'], nuri: n => n, pc: { k: 'n', w: [1.55, 1.55], h: 1.75, a: 60, W: 1200, H: 760, q: { p: .92, x: 840, y: 430, s: 224, t: 20, m: -5, D: 12 } }, sp: { k: 'v', w: 1.9, h: [.8, .8], a: 60, W: 340, H: 320, q: { p: .9, x: 170, y: 155, s: 155, t: 18, m: -3, D: 14 } } },
  'outside-auditor': { iro: ['#fffdfd', '#e6d3da'], nuri: n => n > 2 ? 1 : 0, pc: { k: 'n', w: N(7).fill(1), h: 1.35, a: 74, W: 1200, H: 800, q: { p: .8, x: 600, y: 580, s: 200, t: 46, m: -6, D: 13 } }, sp: { k: 'v', w: 1.9, h: N(7).fill(.5), a: 74, W: 340, H: 540, q: { p: .8, x: 170, y: 260, s: 150, t: 16, m: -4, D: 18 } } },
};
// 頭の組み方：ue 題は左上・導入は右上・紙は下いっぱい／migi 紙は右／hidari 紙は左、題は右
const KUMI = { 'closing-improvement': 'ue', 'jsox-ipo': 'ue', aup: 'ue', ai: 'ue', online: 'ue', 'outside-auditor': 'ue', 'internal-audit': 'hidari' };

// 紙1枚を HTML にする。men：面ごとの中身（文字列か、{h 中身, c class}）
function kami(p, H, men, o = {}) {
  const z = SHI[p.name], ura = '#c99aa9', kp = GY.kumu(z.pc), ks = GY.kumu(z.sp), nu = kp.men > 1 ? N(kp.men).fill(0).map((_, n) => z.nuri ? z.nuri(n, kp.men) : 0) : [0];
  const iro = (n, u) => u ? ura : z.iro[nu[n]], gp = GY.egaku(kp, z.pc.q, iro), gs = GY.egaku(ks, z.sp.q, iro), px = v => Math.round(v * 10) / 10 + 'px';
  const li = kp.hira.map((h, n) => {
    const m = men[n] || '', c = typeof m === 'string' ? { h: m } : m, a = gp.men[n], b = gs.men[n], t = ks.hira[n];
    const st = `--a1:${a.a};--i1:${a.i};--c1:${h.kiru};--mw1:${px(h.w)};--mh1:${px(h.h)};--ue1:${px(h.ue)};--si1:${px(h.shita)};--z1:${a.z};--a2:${b.a};--i2:${b.i};--c2:${t.kiru};--mw2:${px(t.w)};--mh2:${px(t.h)};--ue2:${px(t.ue)};--si2:${px(t.shita)};--z2:${b.z}`;
    const cls = ['g-m', nu[n] ? 'g-i1' : 'g-i0', c.c, !c.h && 'kara'].filter(Boolean).join(' ');
    return c.h ? `<li class="${cls}" style="${st}">${c.h}</li>` : `<li class="${cls}" style="${st}" role="presentation" aria-hidden="true"></li>`;
  }).join('\n');
  const S = { iro: z.iro, nuri: nu, ura, pc: z.pc, sp: z.sp };
  return `<div class="g-ba" data-g="${H.attr(JSON.stringify(S))}"><div class="g-dai"><div class="g-kage" aria-hidden="true"><i style="--k1:${gp.kage};--k2:${gs.kage}"></i></div><ol class="g-kami"${H.at({ 'aria-label': o.na })}>${li}</ol><button class="g-tsumami" type="button" aria-expanded="false" style="--x1:${px(gp.kado[0])};--y1:${px(gp.kado[1])};--x2:${px(gs.kado[0])};--y2:${px(gs.kado[1])}"><span>${o.fuda || 'まっすぐ開く'}</span></button></div></div>`;
}

/* ---- 紙に刷る中身。言葉は、どれも本文から ---- */
const sagasu = (p, f) => { let r = null; JSON.stringify([p.hero, p.sections, p.after], (k, v) => { if (!r && v && v.type && f(v)) r = v; return v; }); return r; };
const dankai = p => sagasu(p, b => b.type === 'steps' && b.role === 'dankai').items;
const g = (b, s = '', a = '', o = {}) => ({ c: o.c, h: `<${o.href ? `a href="${o.href}"${o.p ? ` data-p="${o.p}"` : ''}` : 'div'} class="g-ji">${s ? `<small>${s}</small>` : ''}<b>${b}</b>${a ? `<span>${a}</span>` : ''}</${o.href ? 'a' : 'div'}>` });
const io = (i, n) => L(i.io)[n] ? L(i.io)[n].v : '';
const MEN = {
  services: (p, H) => ({ na: '業務の一覧', fuda: '1枚で見る', men: ['closing-improvement', 'jsox-ipo', 'ipo-preparation', 'consolidated-closing', 'lease-accounting', 'internal-audit', 'outside-cfo', 'aup', 'ai', 'fraud-investigation', 'online', 'osaka'].map((n, i) => g(H.dai(H.P[n].hero.h1.replace(/<br>/g, ''), H.P[n].hero.h1Kire), '', '', { href: n + '.html', p: n, c: i < 3 ? 'omo' : '' })) }),
  'closing-improvement': (p, H) => { const s = L(sagasu(H.P['sample-closing'], b => b.type === 'steps' && L(b.items).some(i => i.day === 0 || i.day)).items); return { na: '3月決算の会社の、決算から株主総会までの日程の例', fuda: '最後まで開く', men: ['', '', g('決算スケジュール表', 'B社（架空）の見本', '3月決算', { href: 'sample-closing.html', p: 'sample-closing', c: 'fuda' }), ...s.slice(0, 7).map(i => g(H.nb(i.title), i.time.replace('（期末）', '')))] }; },
  'jsox-ipo': (p, H) => ({ na: '6つの段階と、確かめること、お手元に残るもの', fuda: '6段階を見る', men: dankai(p).flatMap(i => [g(H.nb(i.title), i.no, '', { href: '#' + i.id, c: 'omo' }), g(H.nb(i.sub.replace(/。$/, '')), '', '', { c: 'toi' }), g(H.nb(io(i, 0)), '', '', { c: 'nokoru' })]) }),
  'ipo-preparation': (p, H) => { const d = dankai(p), f = id => d.find(i => i.id === id); return { na: '上場を申請する期（N期）から逆算した4つの期', fuda: '4つの期を見る', men: [['N-3期', 'ipo-plan'], ['N-2期', 'ipo-position'], ['N-1期', 'ipo-disclosure'], ['N期', 'ipo-review']].flatMap(([k, id], n) => { const i = f(id); return [g(k, n === 3 ? '上場を申請する期' : `申請の${3 - n}期前`, '', { c: 'ki' }), g(H.nb(i.title), '', '', { href: '#' + id }), g(H.nb(io(i, 1).replace(/（.*?）/g, '')), '', '', { c: 'nokoru' })]; }) }; },
  'consolidated-closing': (p, H) => { const d = dankai(p); return { na: '4つの作業と、お手元に残るもの', fuda: 'つなげて見る', men: [...d.map(i => g(H.nb(i.title), i.no, '', { href: '#' + i.id, c: 'omo' })), ...d.map(i => g(H.nb(io(i, 1)), '', '', { c: 'nokoru' }))] }; },
  'internal-audit': (p, H) => { const t = sagasu(p, b => b.type === 'table' && /分担例/.test(b.label || '')); return { na: '内部監査の3つの段階と分担', fuda: '分担を見る', men: [...t.rows.map(r => g(H.nb(r[1].html), r[0].html + '／当事務所')), ...t.rows.map(r => g(H.nb(r[2].html), r[0].html + '／貴社'))] }; },
  'lease-accounting': (p, H) => ({ na: '調べる契約の探し方', fuda: '一覧を開く', men: [g('支払の記録', '', '', { href: '#s3', c: 'fuda' }), ...['賃借料', '地代家賃', 'リース料', '業務委託費', '保管料', '運賃'].map(s => g(s)), g(H.nb('調べる契約の一覧'), '', '', { href: '#contracts', c: 'fuda' })] }),
  'outside-cfo': (p, H) => ({ na: '経営会議の資料に載せるもの', fuda: '間を開いて見る', men: [g(H.nb('会議で決めること'), '', '', { href: '#meeting-paper' }), ...N(6).fill({ c: 'kezuru', h: '' }), g(H.nb('判断に使う数字'), '', '', { href: '#monthly-report' })] }),
  aup: (p, H) => ({ na: '手続、結果、結論の順', fuda: '1枚に開く', men: [g('手続', '公認会計士と依頼者が合意します'), g('結果', '実施した手続と、その結果'), g('結論', '報告書を利用する方が出します', '', { href: '#assurance' })] }),
  ai: (p, H) => ({ na: '任せる作業と、人が担うこと', fuda: '開いて見る', men: [...N(10).fill(''), g('繰り返し行う定型作業', '', '', { c: 'tate' }), '', '', '', g(H.nb('資料にないことの確認や判断'), '人が担う', '', { href: '#s1' })] }),
  online: (p, H) => ({ na: '京都市の事務所と、貴社', fuda: '道のりを開く', men: [g(H.nb('京都市の事務所'), '', '', { c: 'ten' }), ...N(14).fill({ c: 'michi', h: '' }), g('貴社', '', '', { c: 'ten' })] }),
  osaka: (p, H) => ({ na: '京都市の事務所と、大阪府の会社', fuda: '道のりを開く', men: [g(H.nb('京都市の事務所'), '', '', { c: 'ten' }), { c: 'michi', h: '' }, { c: 'michi', h: '' }, g(H.nb('大阪府の会社'), '', '', { c: 'ten' })] }),
  'fraud-investigation': (p, H) => ({ na: '疑いと、確認できた事実', fuda: '開いて見る', men: [g('疑い'), g(H.nb('確認できた事実'), '', '', { href: '#s1' })] }),
  'outside-auditor': (p, H) => ({ na: 'ご相談から就任までの順', fuda: '最後まで開く', men: [g('ご相談'), g(H.nb('就任前に確認する事項'), '貴社と確かめる', '', { href: '#s3' }), g(H.nb('お引き受けできるかをお答え')), g(H.nb('選任議案への同意'), '貴社で進める'), g(H.nb('株主総会の決議')), g(H.nb('就任の承諾')), g(H.nb('変更の登記'))] }),
};

/* ---- 部品 ---- */
export const buhin = {
  links: (b, H, moto) => {
    if (b.role === 'cta') { const i = b.items[0]; return `<p class="g-cta"><a${H.at({ href: i.href })}><span class="g-cta-ji">${H.dai(i.t, i.kire)}</span><span class="g-cta-ura">お問い合わせ</span></a></p>`; }
    if (b.role === 'scenes') return `<ul class="b-saki r-scenes g-bamen" style="--n:${b.items.length}">${b.items.map(i => `<li><a${H.at({ href: i.href })}><span class="s-dai">${H.nb(i.t)}</span></a></li>`).join('\n')}</ul>`;
    return moto(b);
  },
  steps: (b, H, moto) => {
    if (b.role === 'dankai' && b.figure) return moto(b).replace('class="b-zu b-danzu', 'class="b-zu b-danzu g-dan');
    if (b.role === 'flow' && b.figure) return moto(b).replace('class="b-zu b-danzu', 'class="b-zu b-danzu g-nagare');
    return moto(b);
  },
  compare: (b, H, moto) => {
    if (b.role === 'sheets') return moto({ ...b, items: b.items.map(i => ({ ...i, label: undefined })) });      // 読み上げの名前を、見える字と同じにする
    if (b.role === 'places') return basho(b, H);
    return moto(b);
  },
  figure: (b, H, moto) => {
    if (b.moto === 'venn') return venn(b, H);
    if (b.moto === 'ito') return '';                         // 飾りの線。「複雑にしすぎない」の前後の2段が、同じことを言っている
    if (b.moto === 'basho') return `<figure class="b-zu g-basho-zu" role="group" aria-label="${H.attr(b.alt)}">${H.blocks(b.blocks)}</figure>`;
    return moto(b);
  },
};
// 京都市の事務所と、相手先。上の段は行き来が2本（オンライン）、下の段は片道が1本（出張・訪問）
function basho(b, H) {
  const [a, c] = b.head; return `<div class="g-basho"><p class="g-basho-hashi"><span>${a.t}</span><span>${c.t}</span></p><ul>${b.items.map((i, n) => `<li class="${n ? 'iku' : 'yuki'}"><p class="g-basho-na"><strong>${i.title}</strong><span>${i.sub}</span></p><svg viewBox="0 0 800 46" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${n ? 'M0 23H792' : 'M8 14H800M0 32H792'}" vector-effect="non-scaling-stroke"/></svg></li>`).join('')}</ul></div>`;
}
// 2枚の紙が重なった所だけ、色が濃くなる
function venn(b, H) {
  return `<figure class="b-zu g-venn"><svg viewBox="0 0 620 300" role="img" aria-label="${H.attr(b.alt.replace('、金の点', '、濃い面'))}" focusable="false"><path class="k1" d="M20 62 340 20v222L20 284z"/><path class="k2" d="M250 20 600 62v222L250 242z"/><path class="k3" d="M250 31.800 340 30.800v211.200L250 254z"/></svg><p class="g-venn-na"><span lang="en">Key Structure</span><span lang="en">Keep it Simple</span></p></figure>`;
}

/* ---- 道具 ---- */
const waku = (id, dai, ue, naka, kotae, o = {}) => `<div class="g-dougu" id="${id}" role="group" aria-labelledby="${id}-dai"><h3 class="g-dougu-dai" id="${id}-dai">${dai}</h3><p class="g-dougu-ue">${ue}</p><div class="g-dougu-naka">${naka}</div><div class="g-kotae" role="status">${kotae}</div><p class="g-tsugi"><a class="osu g-okuru" href="contact.html#form">この内容で相談する</a><button type="button" class="g-utsusu">${o.utsusu || '文をコピー'}</button></p></div>`;
const i_ = (n, t = '') => `<span data-i="${n}">${t}</span>`;
const bunrei = (H, k) => (H.BUNREI.find(x => x.k === k) || {}).b || '';
const TOOL = {
  'closing-improvement': ['s3', (p, H) => waku('g-terasu', '締めたあとに、仕訳を一つ直した', '元帳だけが、修正後の金額です（説明用の数字）。照らし合わせる2つを選んでください。',
    `<div class="g-kin" role="group" aria-label="照らし合わせるもの">${[['元帳', '1,180'], ['集計表', '1,200'], ['決算短信の案', '1,200'], ['計算書類の案', '1,200'], ['有価証券報告書の案', '1,200']].map(([n, k], i) => `<button type="button" aria-pressed="${i === 2 || i === 4}" data-n="${i}"><span>${H.nb(n)}</span><b>${k}</b></button>`).join('')}</div>`,
    `<p class="g-dai1">${i_('hikaku')}</p><dl class="g-futatsu"><div><dt>分かること</dt><dd>${i_('wakaru')}</dd></div><div><dt>まだ分からないこと</dt><dd>${i_('mada')}</dd></div></dl><p class="g-jun">照らす順番：修正後の元帳と集計表、次に、集計表と書類の案を一つずつ。</p>`, { utsusu: '順番をコピー' })],
  'jsox-ipo': ['s3', (p, H) => { const d = dankai(p), D = d.map(i => ({ n: i.no, t: i.title, id: i.id, q: i.sub, o: io(i, 0), k: io(i, 1) })), b = ['ask-jsox-3', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-4', 'ask-audit'].map(k => bunrei(H, k)); return waku('g-doko', 'いま、どこまでありますか', '手元にある資料に印を付けると、次に決めることが分かります。',
    `<ul class="g-shirushi" data-d="${H.attr(JSON.stringify(D))}" data-b="${H.attr(JSON.stringify(b))}">${['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'].map((s, i) => `<li><label><input type="checkbox" value="${i}"${i < 2 ? ' checked' : ''}><span>${H.nb(s)}</span></label></li>`).join('')}<li class="betsu"><label><input type="checkbox" value="s"><span>${H.nb('監査法人から、不備を指摘されている')}</span></label></li></ul>`,
    `<p class="g-dai1"><small>次の段階</small>${i_('na')}</p><p class="g-toi">${i_('toi')}</p><dl class="g-futatsu"><div><dt>お手元に残るもの</dt><dd>${i_('nokoru')}</dd></div><div><dt>経営者</dt><dd>${i_('keiei')}</dd></div></dl><p class="g-jun">${i_('soe')}</p>`); }],
  'ipo-preparation': ['s4', (p, H) => waku('g-koyomi', '申請期から、逆算する', '決算月と、上場を申請する期を選んでください。',
    `<div class="g-eran"><label><span>決算月</span><select data-k="tsuki">${N(12).fill(0).map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label><span>申請期（N期）</span><select data-k="nen">${[2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年</option>`).join('')}</select></label></div>`,
    `<ol class="g-ki">${['N-3期', 'N-2期', 'N-1期', 'N期'].map((k, n) => `<li${n === 3 ? ' class="n"' : ''}><small>${k}</small><b>${i_('h' + n)}</b><span>${i_('j' + n)}</span></li>`).join('')}</ol><p class="g-dai1">${i_('ato')}</p><p class="g-jun">申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。12か月決算を前提にしています。</p>`)],
  'consolidated-closing': ['s2', (p, H) => waku('g-teishutsu', '連結パッケージの提出日を決める', '期末の翌月の、何日か。3つの日を動かしてください。',
    `<div class="g-hi">${[['sorou', '子会社の内訳がそろう日', 13], ['dasu', '提出日', 13], ['terasu', '親会社が照合を始める日', 15]].map(([k, n, v]) => `<label><span>${H.nb(n)}</span><output data-o="${k}">${v}日</output><input type="range" min="1" max="25" step="1" value="${v}" data-k="${k}"></label>`).join('')}</div><div class="g-hinarabi" aria-hidden="true">${N(25).fill('<i></i>').join('')}</div>`,
    `<p class="g-dai1">${i_('haba')}</p><dl class="g-futatsu"><div><dt>${i_('t1')}</dt><dd>${i_('d1')}</dd></div><div><dt>子会社への依頼文</dt><dd>${i_('irai')}</dd></div></dl>`, { utsusu: '依頼文をコピー' })],
  'lease-accounting': ['s3', (p, H) => waku('g-keiyaku', '契約を1件、確かめて残す', '3つの問いに答えると、判断の記録の下書きができます。',
    `<label class="g-na1"><span>契約の名前</span><input type="text" data-k="na" value="保管料の契約" maxlength="40" autocomplete="off"></label><div class="g-san">${['契約で使う資産が、特定されているか', '使用による経済的利益のほとんどすべてを、自社が得るか', '資産の使用を、自社が指図できるか'].map((q, i) => `<fieldset><legend>${H.nb(q)}</legend>${[['y', 'はい'], ['n', 'いいえ'], ['w', '分からない']].map(([v, t]) => `<label><input type="radio" name="g-q${i}" value="${v}"${v === (i === 1 ? 'w' : 'y') ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`).join('')}</div>`,
    `<p class="g-dai1">${i_('mikata')}</p><div class="g-kiroku">${i_('kiroku')}</div><p class="g-jun">会計処理を決めるのは、貴社です。</p>`, { utsusu: '記録をコピー' })],
  'outside-cfo': ['s2', (p, H) => waku('g-herasu', '会議の資料を減らす', '行ごとに、当てはまるものを押してください。1つでもあれば残します（説明用の例。名前は書きかえられます）。',
    `<div class="g-gyou">${[['売上高', 1, 1, 0], ['旅費交通費', 0, 0, 0], ['現金と預金の残高', 1, 0, 1], ['通信費', 0, 0, 0]].map(([n, ...v], i) => `<div class="g-g" role="group" aria-label="${i + 1}行目"><input type="text" value="${n}" maxlength="24" aria-label="${i + 1}行目の科目" autocomplete="off">${['見て、何かを決める', '手を打つ目安がある', '前に手を打った'].map((t, k) => `<button type="button" aria-pressed="${!!v[k]}">${H.nb(t)}</button>`).join('')}</div>`).join('')}</div>`,
    `<p class="g-dai1">${i_('kazu')}</p><dl class="g-futatsu"><div><dt>次の会議に載せる</dt><dd>${i_('nokosu')}</dd></div><div><dt>会議の資料から外す</dt><dd>${i_('hazusu')}</dd></div></dl><p class="g-jun">外すのは会議の資料からです。帳簿からは消しません。</p>`, { utsusu: '一覧をコピー' })],
};

/* ---- 節 ---- */
const tsukau = (s, t) => JSON.stringify(s.blocks).includes(`"role":"${t}"`);
export const setsu = (p, s, H) => {
  let h = H.setsu0(p, s); const c = [tsukau(s, 'scenes') && 'g-s-bamen', s.blocks.some(b => b.type === 'person') && 'g-s-hito', tsukau(s, 'flow') && 'g-s-nagare', tsukau(s, 'dankai') && 'g-s-dan', s.blocks.some(b => b.type === 'faq' && b.role === 'qa') && 'g-s-toi', s.blocks.length && s.blocks.every(b => b.type === 'dl' || b.type === 'faq' || b.type === 'p' || b.type === 'links') && s.blocks.some(b => b.type === 'dl') && 'g-s-dl'].filter(Boolean).join(' ');
  if (c) h = h.replace('class="s s2"', `class="s s2 ${c}"`);
  const t = TOOL[p.name]; if (t && t[0] === s.id) { const i = h.lastIndexOf('</section>'); h = h.slice(0, i) + t[1](p, H) + h.slice(i); }
  return h;
};

/* ---- ページ ---- */
const HITO = p => `<img src="img/profile.jpg" alt="佐藤 健司（さとう けんじ）公認会計士・税理士" width="480" height="640" decoding="async" fetchpriority="high">`;
export const page = (p, H) => {
  ima = p; const m = MEN[p.name] && MEN[p.name](p, H), k = m ? kami(p, H, m.men, m) : '', n = p.name;
  const soe = n === 'lease-accounting' ? `<p class="g-itsu" data-itsu hidden></p>` : '';
  const z = SHI[n], atama = `<header class="d-atama g-atama g-a-${k ? KUMI[n] || 'migi' : 'nashi'}"${z ? ` style="--gh:${z.pc.H};--gs:${z.sp.H}"` : ''}>${H.michi(p)}${H.dai1(p)}<div class="d-lead">${H.lead(p)}${soe}</div>${H.chosha(p)}${H.atamazu(p)}${n === 'profile' ? `<p class="g-kao">${HITO(p)}</p>` : ''}${k}</header>`;
  const y = !['closing-improvement', 'jsox-ipo', 'ipo-preparation', 'services', 'about', 'office', 'profile', 'contact'].includes(n), hon = `<div class="d-hon${y ? ' g-y' : ''}" data-yomu>${H.setsuZenbu(p)}</div>`, js = DOUGU.includes(n) || n === 'contact' ? `\n<script defer src="js/gyoumu-${n === 'contact' ? 'contact' : 'dougu'}.js"></script>` : '';
  return `${atama}\n${H.mokujiNav(p)}\n${hon}\n${H.kanren(p)}\n${H.tsugi(p)}\n${H.cta(p)}${js}`;
};
