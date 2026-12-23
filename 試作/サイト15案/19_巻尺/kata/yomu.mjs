// 読む側：journal・記事10本・見本2つ・news・sitemap・404
// 頭の絵は、そのページの中身（金額・率・日付・順番・数）から長さを決める。鋼の1目は、どのページでも同じ幅
import { dougu, HG } from './hagane.mjs';
import * as MI from './yomu-mihon.mjs';
import * as DG from './yomu-dougu.mjs';
import { ob, fu, su, hako, x, T, U, no, tsuke } from './yomu-e.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
const L = v => v || [], B = (f, r) => L(f.blocks).find(b => b.role === r), li = b => L(b && b.items).map(i => i.html);
const kaku = (f, naka, o = {}) => hako(f, naka, o);          // 頭の図を、緑の面の絵にする

/* ── 1. 頭の絵 ─────────────────────────────── */
const E = {
  // 期末の線をはさんで、判断にかかる時間がどちら側に残るか
  'close-faster': (p, H) => { const f = p.hero.figure, [a, b] = li(B(f, 'bars')); return { e: kaku(f, `${fu(48, 0, `<b>${x(B(f, 'axis').html)}</b>`, { cls: 'y-kimatsu', sa: 18, sy: 7 })}
${ob({ a: 48, y: 8.5, n: 42, h: 5.5, kazoe: 1e5, tane: 'ato', sp: { a: 18, y: 14, n: 19, h: 5 } }, `<span class="y-ji">${a}</span>`)}
${ob({ a: 10, y: 16, n: 46, h: 5.5, kazoe: 1e5, hagane: 1, tane: 'mae', cls: 'y-suberu', tsume: 1, sp: { a: -2, y: 23, n: 24, h: 5 } }, `<span class="y-ji">${b}</span>`)}`, { eh: 25, es: 33, dai: 1 }), cls: ' y-ichi' }; },
  // 会社の鋼は途切れない。委託先の鋼は、始まりと終わりがある
  'closing-outsourcing': (p, H) => { const f = p.hero.figure, [k, i] = f.blocks[0].items, kb = k.blocks.map(b => b.html), v = kb[1].split(/<br\s*\/?>/); return { e: kaku(f, `${ob({ hidari: 1, migi: 1, y: 5, h: 7, hagane: 1, kazoe: 1e5, tane: 'kaisha', tsume: 0, sp: { y: 7, h: 6 } }, `<strong class="y-na">${k.title}</strong>`)}
${ob({ a: 20, y: 15.5, n: 40, h: 5.5, kazoe: 1e5, tane: 'itaku', cls: 'y-ato', tsume: 1, sp: { a: 5, y: 20, n: 22, h: 5 } }, `<strong class="y-na">${i.title}</strong><span class="y-ji">${x(i.blocks[0].html)}</span>`)}
${fu(20, 1, x(kb[0]), { cls: 'y-hiku', d: 19, sa: 5, sy: 1.5, sd: 21 })}${fu(60, 1, x(v[0]), { cls: 'y-hiku', d: 19, sa: 27, sy: 4, sd: 18, migi: 1 })}${fu(84, 1, x(v[1]), { cls: 'y-hiku', d: 3.4, sa: 33, sy: 27, sd: -13, migi: 1, ue: 1 })}`, { eh: 21, es: 30 }) }; },
  // 率なら80対3、金額なら0.2対75。大小が入れ替わる
  'consolidation-package': (p, H) => { const f = p.hero.figure; return { e: kaku(f, `${fu(0, 0, '<b>率</b>', { cls: 'y-kumi', sy: 0 })}
${ob({ a: 0, y: 2.5, n: 80, h: 4, kazoe: 10, tane: 'ritsu', hagane: 1, tsume: 1, fuda: '80%', sp: { a: 0, y: 3, n: 28, h: 4, kazoe: 3.5, bai: .35 } }, `<span class="y-ji">残高　<span class="nb">100万円 → 20万円</span></span>`)}
${ob({ a: 0, y: 7.5, n: 3, h: 4, kazoe: 1e5, tane: 'ritsu3', tsume: 1, sp: { a: 0, y: 8, n: 1.05, h: 4 } }, `<span class="y-soto"><b>3%</b>売上　<span class="nb">100億円 → 103億円</span></span>`)}
${fu(0, 13, '<b>金額</b>', { cls: 'y-kumi', sy: 14 })}
${ob({ a: 0, y: 15.5, n: .2, h: 4, kazoe: 1e5, tane: 'kin', cls: 'y-ke', sp: { a: 0, y: 17, n: .1, h: 4 } }, `<span class="y-soto"><b>80万円</b>残高</span>`)}
${ob({ a: 0, y: 20.5, n: 75, h: 4, kazoe: 25, bai: 25, tane: 'kin3', cls: 'y-ato', tsume: 1, fuda: '3億円', sp: { a: 0, y: 22, n: 28, h: 4, kazoe: 9.3333, bai: 9.3333 } }, `<span class="y-ji">売上</span>`)}`, { eh: 25, es: 27, shita: 1 }), ueni: `<p class="y-shu"><a href="#s2">${H.dai(p.sections[1].title, p.sections[1].kire)}</a></p>` }; },
  // 128万円と110万円。先に出た18万円が、12と6に分かれる
  'intercompany-balances': (p, H) => { const f = p.hero.figure, d = f.blocks[0].items; const v = i => `<dt>${d[i].dt}</dt><dd>${d[i].dd}</dd>`; return { e: kaku(f, `<dl>
<div class="y-gy">${ob({ hidari: 1, a: 0, y: 0, n: 68, h: 5, kara: 60, kazoe: 10, tane: 'kaikake', hagane: 1, tsume: 1, sp: { n: 33, y: 0, h: 5, kara: 95 } })}${fu(30, 0, v(0), { cls: 'y-ne', tag: 'div', sa: 2, sy: 0 })}</div>
<div class="y-gy">${ob({ hidari: 1, a: 0, y: 6, n: 50, h: 5, kara: 60, kazoe: 10, tane: 'urikake', tsume: 1, sp: { n: 15, y: 6, h: 5, kara: 95 } })}${fu(30, 6, v(1), { cls: 'y-ne', tag: 'div', sa: 0, sy: 6 })}</div>
<div class="y-gy">${su('18', { id: 'sa', a: 50, y: 7, w: 18, h: 13, sa: 15, sy: 12.5, sw: 18, sh: 12 })}${fu(70, 7, v(2), { cls: 'y-ne y-sa', tag: 'div', sa: 0, sy: 14 })}</div>
<div class="y-gy">${ob({ a: 50, y: 21.5, n: 12, h: 3, kazoe: 1e5, tane: 'more', cls: 'y-ato', tsume: 0, sp: { a: 15, y: 26, n: 12, h: 3 } })}${fu(49, 21.5, v(3), { cls: 'y-ne y-hi', tag: 'div', sa: 14, sy: 26 })}</div>
<div class="y-gy">${ob({ a: 62.25, y: 21.5, n: 5.75, h: 3, kazoe: 1e5, tane: 'jiki', cls: 'y-ato', tsume: 0, sp: { a: 27.25, y: 26, n: 5.75, h: 3 } })}${fu(70, 21.5, v(4), { cls: 'y-ne', tag: 'div', sa: 15, sy: 30 })}</div></dl>`, { eh: 25, es: 34, shita: 1 }) }; },
  // 会社の大きさの穴を抜いた鋼。いちばん小さい穴が、下の鋼では2番目に来る
  'subsidiary-closing': (p, H) => { const f = p.hero.figure, [a, b] = li(B(f, 'labels')), r = [4, 3.5, 3, 2.55, 2.2, 1.9, 1.6, 1.3], ue = [], sh = []; let k = 3; r.forEach((v, i) => { ue.push([k + v, v, i]); k += v * 2 + 2; }); k = 3; [0, 7, 1, 2, 3, 4, 5, 6].forEach(i => { sh.push([k + r[i], r[i], i]); k += r[i] * 2 + 2; });
    const ana = (z, s) => z.map(([c, v, i]) => `<i class="y-ana${i === 7 ? ' y-chii' : ''}" style="--c:${no(c)};--r:${v};--i:${i}"></i>`).join('');
    return { e: kaku(f, `<ul>${`<li>${ob({ hidari: 1, y: 0, n: 72, h: 9.5, kiri: -1, tane: 'kibo', hagane: 1, tsume: 0, cls: 'y-anaita', sp: { n: 35, y: 3, h: 6 } }, ana(ue))}${fu(61, 3.7, a, { cls: 'y-kokuin', sa: 0, sy: 0 })}</li>`}
<li>${ob({ hidari: 1, y: 14.5, n: 72, h: 9.5, kiri: -1, tane: 'junban', tsume: 0, cls: 'y-anaita y-ato', sp: { n: 35, y: 15.5, h: 6 } }, ana(sh))}${fu(61, 18.2, b, { cls: 'y-kokuin', sa: 0, sy: 12.3 })}</li></ul>
<svg class="y-ito" aria-hidden="true" style="--x1:${no(ue[7][0])};--x2:${no(sh[1][0])}"><path pathLength="1"/></svg>
${fu(sh[1][0], 26.5, x(B(f, 'reason').html), { cls: 'y-wake', sa: 0, sy: 23.5 })}`, { eh: 29, es: 28, shita: 1 }) }; },
  // 範囲を決めた所で、目盛りが終わる。その先の鋼には、何も刷られていない
  'jsox-guide': (p, H) => { const f = p.hero.figure, [s1, so, s2] = f.blocks, i1 = s1.items[0]; return { e: kaku(f, `${ob({ hidari: 1, migi: 1, y: 7, h: 8, kiri: 60, kazoe: 12, bai: 12, tane: 'han', hagane: 1, tsume: 0, cls: 'y-han', sp: { tate: 1, y: 0, a: 0, h: 6, n: 58, kiri: 45, kazoe: 9, bai: 9 } })}
<ol class="y-dan1"><li><i class="y-tsume"></i><span class="k-no">${i1.no}</span><strong class="k-dai">${i1.title}</strong></li></ol>
<p class="y-soto1">${so.html}</p>
<ol class="y-dan2" start="2">${s2.items.map((i, k) => `<li style="--k:${k}"><span class="k-no">${i.no}</span><strong class="k-dai">${H.dai(i.title)}</strong>${i.sub ? `<span class="k-soe">${i.sub}</span>` : ''}</li>`).join('')}</ol>`, { eh: 25, es: 62 }), cls: ' y-ichi' }; },
  // 経営者の線は、頭から紙の上まで途切れずに下りる。専門家の線は、その途中だけ
  'jsox-outsourcing': (p, H) => { const f = p.hero.figure, [k, s] = f.blocks[0].items, o = li(k.blocks[0]), w = li(k.blocks[1]); return { e: kaku(f, `<div class="y-kei"><strong class="y-na">${k.title}</strong>${ob({ tate: 1, a: 0, y: 0, n: 62, h: 5, kazoe: 1e5, hagane: 1, tane: 'keiei', tsume: 0, cls: 'y-nagai', sp: { tate: 1, a: 0, y: 0, n: 58, h: 5 } })}
<ol>${o.map((t, i) => `<li style="--t:${[8, 41, 52][i]};--st:${[6, 38, 49][i]}">${t}</li>`).join('')}</ol><ul>${w.map((t, i) => `<li style="--t:${[17, 31][i]};--st:${[14, 28][i]}">${t}</li>`).join('')}</ul></div>
<div class="y-sen"><strong class="y-na">${s.title}</strong>${ob({ tate: 1, a: 10, y: 17, n: 14, h: 4, kazoe: 1e5, tane: 'senmon', tsume: 1, cls: 'y-ato', sp: { tate: 1, a: 14, y: 10, n: 14, h: 4 } })}<p>${H.dai(s.html || '')}</p></div>`, { eh: 62, es: 58, yoko: 1 }), cls: ' y-tatee' }; },
  // 2027年4月1日に爪を掛け、期首までの月日を、本物の暦で左へ
  'accounting-changes-2027': (p, H) => { const S = p.sections.find(s => s.id === 's6').blocks.find(b => b.type === 'steps').items, n = ['2026-12-01', '2027-01-01', '2027-02-01', '2027-03-01', '2027-04-01'].map(d => HG.hi(d) - HG.hi('2027-04-01'));
    return { e: `<nav class="y-e y-koyomi" aria-label="${x(p.sections.find(s => s.id === 's6').title)}" style="--eh:25;--es:42">${su('4.1', { id: 'hi', a: 0, y: 0, w: 22, h: 12, sa: 0, sy: 0, sw: 19, sh: 11 })}
${ob({ hidari: 1, migi: 1, y: 15, h: 9, koyomi: '2027-04-01', kazoe: 1e5, tane: 'koyomi', hagane: 1, tsume: 0, migikara: 1, cls: 'y-hikoyomi', sp: { tate: 1, a: 0, y: 0, h: 6, n: 40 } })}<i class="y-tsume y-kisyu"></i>
<ol>${S.map((i, k) => `<li style="--d:${n[k]};--k:${k}"><a href="#${i.id}"><span>${i.time}</span><strong>${H.dai(i.title)}</strong></a></li>`).join('')}</ol></nav>`, zu: H.atamazu(p) }; },
  // N-2期とN-1期の24か月だけ、目盛りが刷られている
  'ipo-audit-prep': (p, H) => { const f = p.hero.figure, k = li(B(f, 'periods')), [a, b, c] = li(B(f, 'labels')); return { e: kaku(f, `${su('2', { id: 'ki', a: 0, y: 0, w: 24, h: 17, sa: 0, sy: 0, sw: 24, sh: 15 })}
${ob({ hidari: 1, migi: 1, y: 19, h: 8, kiri: 24, kazoe: 12, bai: 12, futoi: [0, 24], tane: 'niki', hagane: 1, tsume: 0, sp: { y: 17, h: 7 } })}<ol>${k.map((t, i) => `<li style="--a:${i * 12 - 12}">${H.esc(t)}</li>`).join('')}</ol>
<ul>${fu(0, 28, a, { tag: 'li', cls: 'y-hiku y-shi', d: -9, sa: 0, sy: 28.5 })}${fu(24, 28, b, { tag: 'li', cls: 'y-hiku y-shi', d: -9, sa: 24, sy: 25 })}${fu(12, 24.2, c, { tag: 'li', cls: 'y-naka', sa: 12, sy: 14.6 })}</ul>`, { eh: 27, es: 32 }), cls: ' y-kazu', st: '--tx:29' }; },
  // 鋼に吊した紙。いまある4枚から始めて、規程はいちばん先
  'ipo-internal-control': (p, H) => { const f = p.hero.figure, t = li(B(f, 'flow')); return { e: kaku(f, `${ob({ hidari: 1, migi: 1, y: 2.5, h: 3, kazoe: 1e5, tane: 'tsuri', hagane: 1, tsume: 0, sp: { y: 2.5, h: 3 } })}<p class="y-ima">${x(B(f, 'label').html)}</p>
<ol class="y-kami">${t.map((s, i) => `<li class="y-k${i}" style="--i:${i}"><span class="y-shi1"><b>${H.dai(s)}</b>${E.shimen[i]}</span></li>`).join('')}</ol>`, { eh: 23, es: 46 }) }; },
  shimen: [   // 1枚ずつちがう紙面：条文と2つの印／品名と数／明細と合計／入金の行／論点の番号／規程と3点セットの束
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H80M0 10H74M0 16H78M0 22H40M0 34H80M0 40H70M0 46H52"/><path class="u" d="M44 62h12v12h-12zM62 62h12v12h-12z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H34M0 16H80M0 26H80M0 36H80M0 46H80M0 56H80M50 16V56M64 16V56"/><path class="u" d="M54 64h20v14h-20z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H28M46 4H80M0 24H80M0 32H50M66 32H80M0 40H44M62 40H80M0 48H54M70 48H80M0 56H80"/><path class="f" d="M46 64H80V72H46z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 4H80M0 14H18M24 14H50M60 14H80M0 24H18M24 24H46M64 24H80M0 34H18M24 34H54M62 34H80M0 44H18M24 44H44M66 44H80M0 54H18M24 54H52M58 54H80"/><path class="f" d="M0 30H80V38H0z"/></svg>',
    '<svg viewBox="0 0 80 84" aria-hidden="true"><path d="M0 6h5v5h-5zM12 8H80M0 22h5v5h-5zM12 24H70M0 38h5v5h-5zM12 40H76M0 54h5v5h-5zM12 56H60"/></svg>',
    ''],
  // 8つの課題を、3か月の上に。長さは、手をつける月から終える月まで
  'sample-jsox': (p, H) => ({ e: MI.kouteiE(p, H), cls: ' y-ichi' }),
  // 期末日を 0 に掛けて、22の作業
  'sample-closing': (p, H) => ({ e: MI.nitteiE(p, H), cls: ' y-kazu', st: '--tx:46' }),
  // 10本の記事。鋼の長さは、読む時間
  journal: (p, H) => ({ e: MI.noteE(p, H), cls: ' y-ichi' }),
  // 日付の所まで、鋼が送られる
  news: (p, H) => ({ e: MI.shiraseE(p, H), cls: ' y-ichi' }),
};

/* ── 2. 図（本文の中） ─────────────────────────── */
const ZU = {
  // 決定は塗った鋼、案は、まだ何も塗っていない枠
  jiku: (b, H) => { const [d, t] = b.blocks, w = i => i.blocks[0].items.map(k => k.html); const S = [[0, 0, 60], [0, 1, 60], [0, 2, 60], [48, 3, 12]]; let n = 0;
    return `<dl class="z-jiku1">${d.items.map((i, k) => `<div style="--a:${k * 48}"><dt>${i.dt}</dt><dd>${i.dd}</dd></div>`).join('')}</dl><ul class="z-jiku2">${t.items.map((i, k) => `<li class="z-${k ? 'an' : 'kettei'}"><strong>${i.title}</strong><ul>${w(i).map(s => { const z = S[n++]; return `<li class="${z[0] ? 'z-owari' : ''}"><span>${s}</span></li>`; }).join('')}</ul></li>`).join('')}</ul>`; },
  f3: (b, H) => { const s = li(b.blocks[0]); return `<ul class="z-f3">${s.map((t, i) => `<li>${H.dai(t)}</li>`).join('')}</ul><p class="z-kei"><span>${x(b.blocks[1].html)}</span></p>`; },
  f2: (b, H) => `<ul class="z-f2">${b.blocks[0].items.map((i, k) => `<li><strong>${i.title}</strong><ol>${li(i.blocks[0]).map(t => `<li>${t}</li>`).join('')}</ol></li>`).join('')}</ul>`,
  fm: (b, H) => { const r = [3.6, 3.3, 3, 2.7, 2.4, 2.1, 1.85, 1.6, 1.35, 1.1], t = [i => i < 9 ? 1 : 0, i => i < 3 ? 1 : i === 6 ? 2 : 0]; return `<ul class="z-fm">${b.blocks[0].items.map((i, k) => `<li><p><strong>${i.title}</strong>${i.sub ? `<small>${i.sub}</small>` : ''}</p><span class="z-anaita" aria-hidden="true">${r.map((v, n) => `<i class="z-a${t[k](n)}" style="--r:${v}"></i>`).join('')}</span></li>`).join('')}</ul><ul class="z-hanrei">${li(b.blocks[1]).map((s, i) => `<li><i class="z-a${[1, 2, 0][i]}" aria-hidden="true"></i>${s}</li>`).join('')}</ul>`; },
};
export const buhin = {
  figure: (b, H, moto) => { const f = ZU[b.moto]; if (!f) return moto(b); return moto({ ...b, svg: '', svgSp: '', html: f(b, H) }); },
  table: (b, H, moto) => MI.hyou(b, H, moto),
  dl: (b, H, moto) => b.role === 'matches' ? moto(b).replace('class="r-matches b-dl"', 'class="r-matches b-dl y-terasu"') : moto(b),
};

/* ── 3. 節。道具は、その話をしている節の終わりに置く ─────────────── */
export const setsu = (p, s, H) => { const h = H.setsu0(p, s), f = DG.OKU[p.name + '/' + s.id]; let r = MI.setsu(p, s, H, h);
  if (p.name === 'close-faster' && s.id === 's1') return tsuke(r, dougu({}, `<h3 class="hr-midashi">4つの日付を動かして、自社の遅れを測る</h3>`));
  return f ? tsuke(r, f(p, s, H)) : r; };

/* ── 4. ページ ──────────────────────────────── */
const totonoeru = h => h.replace(/<(p|dd)( id="[^"]*")?( class="[^"]*")?>(<a [^>]*>[^<]*<\/a>。?)<\/\1>/g, (m, t, i = '', c = '', a) => `<${t}${i} class="${c ? c.slice(8, -1) + ' ' : ''}p-saki">${a}</${t}>`).replace(/(<figure [^>]*?) role="group"/g, '$1');
export const page = (p, H) => {
  if (p.name === '404') return totonoeru(MI.nashi(p, H)); if (p.name === 'sitemap') return totonoeru(MI.chizu(p, H));
  const k = E[p.name](p, H), fuzoku = DG.FUZOKU[p.name] || MI.FUZOKU[p.name] || ['', ''];
  return totonoeru(`${fuzoku[0]}<header class="d-atama y-atama y-${p.name}${k.cls || ''}"${k.st ? ` style="${k.st}"` : ''}>
<div class="d-men midori">${H.michi(p)}<div class="d-na">${H.dai1(p)}${k.na || ''}</div>
${k.e}</div>
<div class="d-ue">${k.ueni || ''}<div class="d-lead">${H.lead(p)}</div>${H.chosha(p) || ''}${k.zu || ''}</div>
</header>
<div class="d-nakami">${H.mokujiNav(p)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${H.kanren(p)}</div>
${H.cta(p)}
${H.tsugi(p)}${fuzoku[1]}`); };
