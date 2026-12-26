// 本文の流れ。ページごとに、節の見せ方と、すきま・道具を置く所を決める
import { L, setsu, suki, omo, nuno, mokuji, kugiru, hiraki, toi, gen, tana, matome } from './yomu-bubun.mjs';
import { ZU } from './yomu-zu.mjs';
import { DOUGU } from './yomu-dougu.mjs';
import { MIHON } from './yomu-mihon.mjs';
const S = (p, id) => p.sections.find(s => s.id === id);
const tenken = (p, H) => { const s = S(p, 'self-check'); return s ? setsu(p, s, H, { kata: 'yoko', c: 'y-tenken' }) : ''; };
const kaku = (bl, t, n = 0) => bl.filter(b => b.type === t)[n];
const tsuzuki = (H, X, kata = 'tate') => nuno(`<div class="ys ys-${kata} y-tsuzuki">${matome(X.map(b => b.html0 !== undefined ? b.html0 : /figure|steps|table|compare/.test(b.type) ? `<div class="hiroi">${H.block(b)}</div>` : H.block(b)))}</div>`);
// 節の途中に、すきまを開ける。i 番目の段落の、n 文目から先を窓に出す
const akeru = (p, s, H, k, i, n, o = {}) => {
  const bl = H.naka1(p, s), b = bl[i], B = kugiru(b.html), mae = B.slice(0, n).join(''), ato = B.slice(n).join(''), nokori = bl.slice(i + 1), M = nokori.length && nokori.every(x => x.type === 'links') ? nokori : [];
  const at = b.id ? { id: b.id } : {}, A = [nuno(setsu(p, s, H, { ...k, bl: [...bl.slice(0, i), ...(mae ? [{ ...b, html: mae }] : []), ...M] })), suki(`<p${H.at(mae ? {} : at)}>${omo(ato, H, o.dai || 0)}</p>`, o)];
  return M.length || !nokori.length ? A : [...A, tsuzuki(H, nokori.map(x => x.type === 'faq' ? gen(toi(x, H, o.toi || {})) : x), o.kata)];
};

export const HON = {
  // 決算早期化：4つの原因を、頭の4枚の田と同じ並びで
  'close-faster': (p, H) => {
    const s1 = S(p, 's1'), b1 = H.naka1(p, s1).filter(b => b.moto !== 'f4'), i = b1.findIndex(b => b.type === 'faq'); b1.splice(3, 0, p.hero.figure);
    return [
      nuno(mokuji(p, H) + setsu(p, s1, H, { bl: b1, hira: [0], hiraC: 'yottsu hiroi' })), DOUGU.hi(p, H),
      nuno(setsu(p, S(p, 's2'), H, { kata: 'yoko', c: 'jun' }) + setsu(p, S(p, 's3'), H, { c: 'tou', hosoi: [0] }) + setsu(p, S(p, 's4'), H, { kata: 'futatsu' }) + setsu(p, S(p, 's5'), H, { kata: 'yoko', toi: 'tsukue' })),
      ...akeru(p, S(p, 's6'), H, { kata: 'yoko' }, 0, 0, { chihei: .66 }), nuno(tenken(p, H)),
    ];
  },
  // 外部委託：会社の岸は続く線、委託先は切れた線
  'closing-outsourcing': (p, H) => {
    const s2 = S(p, 's2'), b2 = H.naka1(p, s2), s4 = S(p, 's4'), b4 = H.naka1(p, s4), q = b4[0], i0 = q.items[0];
    b2.splice(1, 2, gen(`<div class="hiroi futamichi"><div class="makase">${H.block(b2[1])}</div><div class="nokosu">${H.block(b2[2])}</div></div>`));
    return [
      nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { hira: [4], hiraC: 'mittsu hiroi', toi: 'futatsu' }) + setsu(p, s2, H, { kata: 'yoko', bl: b2 })), DOUGU.kime(p, H),
      nuno(setsu(p, S(p, 's3'), H, { kata: 'yoko', hira: [4], hiraC: 'mittsu watasu hiroi' }) + setsu(p, s4, H, { bl: [gen(`<div class="y-hira y-tochu">${H.mado(i0.ids)}<h3 class="y-toi">${H.kashira(i0, H.dai(i0.q, i0.kire))}</h3></div>`, { hiroi: false })] })),
      suki(H.blocks(i0.a).replace(/<p>([\s\S]*?)<\/p>/, (m, t) => `<p>${omo(t, H)}</p>`), { chihei: .7 }),
      tsuzuki(H, [gen(toi({ ...q, items: q.items.slice(1) }, H, { hira: [0, 1] }).replace(/^/, '<div class="hiroi futari">').replace(/$/, '</div>')), ...b4.slice(1)]),
      nuno(setsu(p, S(p, 's5'), H, { kata: 'futatsu' }) + tenken(p, H)),
    ];
  },
  // 増減分析：見出しそのものを、すきまに
  'consolidation-package': (p, H) => {
    const s2 = S(p, 's2'), b2 = H.naka1(p, s2);
    return [
      nuno(setsu(p, S(p, 's1'), H, { hira: [0], hiraC: 'kotoba hiroi' })),
      suki(`<div${H.at({ id: s2.id, 'data-setsu': true })}>${H.mado(s2.ids)}${H.midashi(s2).replace('class="s-midashi', 'class="y-omo s-midashi')}</div>`, { chihei: .72 }),
      nuno(`<div class="ys ys-futatsu y-tsuzuki"><div class="ys-h">${H.blocks(b2.slice(0, 2))}</div><div class="ys-m">${H.blocks(b2.slice(2))}</div></div>`), DOUGU.iki(p, H),
      nuno(setsu(p, S(p, 's3'), H, { kata: 'yoko', c: 'futoi' })),
    ];
  },
  'intercompany-balances': (p, H) => [
    nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { hira: [2], hiraC: 'uchiwake hiroi' }) + setsu(p, S(p, 's2'), H, { kata: 'yoko' })), DOUGU.zan(p, H),
    ...akeru(p, S(p, 's3'), H, { hira: [0], hiraC: 'tazune hiroi' }, 2, 0),
    nuno(setsu(p, S(p, 's4'), H, { kata: 'futatsu' }) + setsu(p, S(p, 's5'), H, { toi: 'futatsu' }) + tenken(p, H)),
  ],
  // 子会社：3つの事情を並べて見せ、そのまま道具へ
  'subsidiary-closing': (p, H) => {
    const s2 = S(p, 's2'), b2 = H.naka1(p, s2); b2.splice(1, 3, gen(`<ol class="hiroi yomu-jun">${b2.slice(1, 4).map(b => `<li>${H.block(b)}</li>`).join('')}</ol>`));
    return [
      nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { kata: 'yoko', hira: [0, 1, 2], hiraC: 'jijou', tsutsu: { 2: 'mitsu' } })), DOUGU.narabe(p, H),
      nuno(setsu(p, s2, H, { bl: b2, toi: 'tsukue' })), ...akeru(p, S(p, 's3'), H, { kata: 'yoko' }, 1, 0, { chihei: .7, kata: 'yoko' }),
      nuno(setsu(p, S(p, 's4'), H, { toi: 'futatsu' }) + setsu(p, S(p, 's5'), H, { kata: 'yoko' }) + setsu(p, S(p, 's6'), H, { kata: 'futatsu' }) + tenken(p, H)),
    ];
  },
  'accounting-changes-2027': (p, H) => [
    nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { kata: 'yoko', c: 'futoi' })), DOUGU.tsuki(p, H),
    nuno(setsu(p, S(p, 's2'), H, { toi: 'futatsu' }) + setsu(p, S(p, 's3'), H, { kata: 'yoko', toi: 'tsukue' }) + setsu(p, S(p, 's4'), H, { kata: 'futatsu' }) + setsu(p, S(p, 's5'), H, { kata: 'yoko' }) + setsu(p, S(p, 's6'), H, { c: 'koyomi', narabi: 1 })),
    ...akeru(p, S(p, 's7'), H, { kata: 'yoko' }, 0, 0, { kata: 'yoko', chihei: .7 }), nuno(tenken(p, H)),
  ],
  'jsox-guide': (p, H) => [
    nuno(mokuji(p, H)), ...akeru(p, S(p, 's1'), H, {}, 5, 0),
    nuno(setsu(p, S(p, 's2'), H, { kata: 'yoko', c: 'nagare3' }) + setsu(p, S(p, 's3'), H, { c: 'rokudan' })), DOUGU.zesei(p, H),
    nuno(setsu(p, S(p, 's4'), H, { kata: 'yoko' }) + setsu(p, S(p, 's5'), H, { hira: [0, 1], tsutsu: { 2: 'futari' } }) + setsu(p, S(p, 's6'), H, { kata: 'futatsu', m: 2 }) + setsu(p, S(p, 's7'), H) + tenken(p, H)),
  ],
  'jsox-outsourcing': (p, H) => {
    const s3 = S(p, 's3'), b3 = H.naka1(p, s3), t = b3[0].html, k = t.indexOf('理解しておけば、') + 8;
    return [
      nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { kata: 'yoko', tsutsu: { 0: 'kishi2' } }) + setsu(p, S(p, 's2'), H, { c: 'maeato', tsutsu: { 2: 'sandan' } })), DOUGU.kimeru(p, H),
      nuno(setsu(p, s3, H, { kata: 'yoko', bl: b3.slice(1) })), suki(`<p><span class="y-mae">${t.slice(0, k)}</span><span class="y-omo">${H.nb(t.slice(k).trim())}</span></p>`, { chihei: .62 }),
      nuno(setsu(p, S(p, 's4'), H, { tsutsu: { 0: 'kishi2' } }) + setsu(p, S(p, 's5'), H, { kata: 'futatsu' }) + tenken(p, H)),
    ];
  },
  'ipo-audit-prep': (p, H) => {
    const s2 = S(p, 's2'), b2 = H.naka1(p, s2), x = b2[0];
    return [
      nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { tsutsu: { 0: 'kishi2' } }) + `<section${H.at({ id: s2.id, class: 'ys ys-yoko', 'data-setsu': true })}>${H.mado(s2.ids)}${H.midashi(s2)}</section>`),
      suki(`<p>${omo(x.html, H, 1)}</p>`, { chihei: .74 }), nuno(`<div class="ys ys-tate y-tsuzuki">${matome([H.block(b2[1]), H.block(b2[2]), toi(b2[3], H, { toi: 'tsukue', na: 's2' }), ...b2.slice(4).map(b => H.block(b))])}</div>`),
      nuno(setsu(p, S(p, 's3'), H, { kata: 'yoko', hira: [0], hiraC: 'meyasu hiroi', c: 'futoi' }) + setsu(p, S(p, 's4'), H, { kata: 'futatsu' }) + setsu(p, S(p, 's5'), H) + tenken(p, H)),
    ];
  },
  'ipo-internal-control': (p, H) => [
    nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { kata: 'yoko', tsutsu: { 0: 'mitsudan' } })), DOUGU.tadoru(p, H),
    nuno(setsu(p, S(p, 's2'), H) + setsu(p, S(p, 's3'), H, { kata: 'yoko', c: 'sanbon', narabi: 1 }) + setsu(p, S(p, 's4'), H, { c: 'futoi' }) + setsu(p, S(p, 's5'), H, { kata: 'yoko' })),
    ...akeru(p, S(p, 's6'), H, { kata: 'yoko' }, 0, 0, { chihei: .7 }), nuno(tenken(p, H)),
  ],
  ...MIHON,
};
