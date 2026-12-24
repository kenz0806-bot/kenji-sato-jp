// 見本2枚・一覧・お知らせ・サイトマップ。表と一覧が主役のページ
import { L, setsu, suki, omo, nuno, mokuji, moji, kugiru, toi, gen, saki, aru } from './yomu-bubun.mjs';
const S = (p, id) => p.sections.find(s => s.id === id);
const okuru = q => `<p class="dg-okuru y-js"><button type="button" class="oshi" data-utsusu="#dg-bun">写す</button><a class="oshi" href="${q}" data-okuru-kara="#dg-bun">相談の文にする</a></p>`;
const mihon = (H, s, naka, c) => ({ t: 'tana', h: `<section class="tana mihon mh-${c}" id="${s.id}" data-setsu>${H.mado(s.ids)}<div class="naka hiro"><div class="kami mh-kami">${naka}</div></div></section>` });
const futari = { tsutsu: { 0: 'kishi2' } };

// スマホの札で、続きを開く印。名前は、表の見出しの言葉
const hr = (no, t) => `<button type="button" class="hr y-js" aria-expanded="false"><span class="vh">No.${no}　${t}</span></button>`;
// ── 決算スケジュール表 ── 22本の柱と、次の作業へ渡る線
const TSUGI = R => { const D = {}; R.forEach(r => { D[r.no] = [...r.c[4].matchAll(/href="#task-(\d+)"/g)].map(m => +m[1]); }); return D; };
export const saki22 = (D, n, o = new Set()) => { (D[n] || []).forEach(k => { if (!o.has(k)) { o.add(k); saki22(D, k, o); } }); return o; };
const hashira = (R, D, ima) => {
  const W = 1100, X = n => 25 + (n - 1) * 50, on = saki22(D, ima), lit = n => n === ima || on.has(n); let sen = '', bo = '';
  R.forEach(r => D[r.no].forEach(k => { const a = X(r.no), b = X(k), t = 16 + (k - r.no) * 8.4; sen += `<path class="w${lit(r.no) && on.has(k) ? ' on' : ''}" data-a="${r.no}" data-b="${k}" d="M${a} 62Q${(a + b) / 2} ${(62 + t * 2).toFixed(0)} ${b} 62"/>`; }));
  R.forEach(r => { const x = X(r.no); bo += `<path class="p${lit(r.no) ? ' on' : ''}" data-no="${r.no}" d="M${x} 54V186M${x - 9} 62H${x + 9}"/>`; });
  return `<div class="wa" data-hamidashi tabindex="0" role="group" aria-label="作業のつながり"><div class="wa-naka"><svg viewBox="0 0 ${W} 190" aria-hidden="true"><path class="tsuchi" d="M0 186.5H${W}"/>${bo}${sen}</svg>${R.map(r => `<button type="button" class="wa-no${r.no === ima ? ' ima' : lit(r.no) ? ' on' : ''}" data-no="${r.no}" style="--x:${(X(r.no) / 11).toFixed(3)}%" aria-pressed="${r.no === ima}"><span class="vh">No.</span>${r.no}</button>`).join('')}</div></div>`;
};
const closing = (p, H) => {
  const s = S(p, 's3'), f = s.blocks.find(b => b.type === 'faq'), G = f.items.map(i => ({ ...i, t: i.a.find(b => b.type === 'table'), lead: i.a.find(b => b.type === 'p') })), R = G.flatMap((g, k) => g.t.rows.map((r, n) => ({ no: +moji(r[0].html), id: g.t.rowIds[n], g: k, c: r.map(c => c.html), same: r[5].same }))), D = TSUGI(R), ima = 6, on = saki22(D, ima);
  const hd = G[0].t.head.map(h => h.html), lead = G.find(g => g.lead).lead, LB = kugiru(lead.html), tan = [...new Set(R.flatMap(r => moji(r.c[3]).split('、')))];
  const atai = { D, S: { 13: ['決算短信', '目安', 6], 14: ['会計監査報告', '期限', 7], 15: ['監査役会の監査報告', '期限', 1], 19: ['総会資料の掲載', '期限', 1], 20: ['招集の通知', '期限', 6], 21: ['有価証券報告書など', '期限', 13] } };
  return mihon(H, s, `<div class="mh-atama">${H.midashi(s)}<p class="mh-omo"><strong class="min">${LB[0]}</strong>${LB.slice(1).join('')}</p></div>
<div class="y-js" id="dougu"><p class="wa-soe" id="wa-soe">番号を選ぶと、その作業の結果を使う作業が、先まで灯ります。</p>${hashira(R, D, ima)}
<div class="wa-kekka"><p class="dg-bun" id="dg-bun" role="status" aria-live="polite"><span>6番の作業の先に、9つの作業が続きます（7、9、11、12、13、14、15、16、19番）。</span><span>決算短信は目安まで6日、監査役会の監査報告は期限まで1日です。</span></p>${okuru('contact.html#form')}</div>
<div class="shibori"><label class="dn"><span>担当</span><select id="sb-tan"><option value="">すべて</option>${tan.map(t => `<option>${t}</option>`).join('')}</select></label><fieldset class="er"><legend class="vh">絞り込み</legend><div class="er-n"><label><input type="checkbox" id="sb-kae"><span>前期から変えた作業</span></label><label><input type="checkbox" id="sb-saki"><span>灯った作業</span></label></div></fieldset><p class="sb-kazu" id="sb-kazu" role="status" aria-live="polite">22の作業</p></div></div>
<table class="hy hy-closing"><caption class="vh">${moji(p.hero.h1Lines[0])}</caption><thead><tr>${hd.map((h, i) => `<th scope="col"${i === 2 ? ' aria-sort="ascending"' : ''}>${i === 2 || i === 3 ? `<button type="button" class="narabi" data-retsu="${i}">${h}</button>` : h}</th>`).join('')}</tr></thead>
${G.map((g, k) => `<tbody><tr class="kumi"><th colspan="6" scope="rowgroup"><strong class="k-dai">${H.dai(g.q, g.kire)}</strong><small>${g.sub}</small><span class="k-fuda">${g.tag}</span><span class="vh">${g.t.caption}</span></th></tr>${R.filter(r => r.g === k).map(r => `<tr id="${r.id}" data-no="${r.no}" data-tan="${moji(r.c[3])}"${r.same ? '' : ' data-kae'}${r.no === ima ? ' class="ima"' : on.has(r.no) ? ' class="on"' : ''}>${r.c.map((c, i) => i === 1 ? `<th scope="row" data-k="${hd[i]}">${c}${hr(r.no, `${hd[4]}、${hd[5]}`)}</th>` : `<td data-k="${hd[i]}"${i > 3 ? ` class="oku${i === 5 && r.same ? ' same' : ''}"` : ''}>${i === 0 ? `<b>${c}</b>` : c}</td>`).join('')}</tr>`).join('\n')}</tbody>`).join('\n')}</table>
<script type="application/json" id="hy-atai">${JSON.stringify(atai)}</script>`, 'closing');
};
// 差の日数を、線の長さにする
const saBar = h => h.replace(/(<td[^>]*data-k="差（暦日）"[^>]*)>(\d+)日/g, (m, a, d) => `${a} style="--d:${d}"><b>${d}</b>日`);

// ── 現状診断 ── 8つの課題と、3か月の工程表
const jsox = (p, H) => {
  const s = S(p, 's3'), I = s.blocks.find(b => b.role === 'issue').items, K = I[0].a[0].items.map(x => x.dt), lead = s.blocks[0];
  return mihon(H, s, `<div class="mh-atama">${H.midashi(s)}<p class="mh-omo">${lead.html}</p></div>
<div class="shibori y-js" id="dougu"><fieldset class="er"><legend>優先度</legend><div class="er-n">${[['', 'すべて'], ['high', '高'], ['mid', '中'], ['low', '低']].map(([v, t]) => `<label><input type="radio" name="sb-lv" value="${v}"${v ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset><fieldset class="er"><legend>着手の月</legend><div class="er-n">${[['', 'すべて'], ['1', '1か月目'], ['2', '2か月目'], ['3', '3か月目']].map(([v, t]) => `<label><input type="radio" name="sb-ts" value="${v}"${v ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset><p class="sb-kazu" id="sb-kazu" role="status" aria-live="polite">8つの課題</p></div>
<table class="hy hy-jsox"><caption class="vh">${moji(s.title).replace(/^\d+\./, '')}</caption><thead><tr><th scope="col">No.</th><th scope="col">課題</th><th scope="col">${I[0].io[0].k}</th>${K.map(k => `<th scope="col">${k}</th>`).join('')}<th scope="col" class="y-js">自社</th></tr></thead><tbody>
${I.map(i => { const d = i.a[0].items.map(x => x.dd), m = moji(d[3]).match(/\d/g) || [], t = /〜/.test(d[3]) ? [1, 2] : m; return `<tr id="${i.id}" data-no="${i.no}" data-lv="${i.level}" data-ts="${[...t].join(' ')}"><td data-k="No."><b>${i.no}</b></td><th scope="row"><strong>${H.dai(i.q, i.kire)}</strong><span>${i.sub}</span>${hr(i.no, `${K[1]}、${K[2]}`)}</th><td data-k="${i.io[0].k}" class="lv"><b>${i.io[0].v}</b></td>${d.map((x, n) => `<td data-k="${K[n]}"${n === 1 || n === 2 ? ' class="oku"' : ''}>${x}</td>`).join('')}<td class="y-js jisha"><span class="er er1"><label><input type="checkbox" checked data-no="${i.no}"><span><span class="vh">No.${i.no}　</span>当てはまる</span></label></span></td></tr>`; }).join('\n')}</tbody></table>`, 'jsox');
};
const koutei = (p, H) => { const s = S(p, 's4'), b = s.blocks[0]; return `<section${H.at({ id: s.id, class: 'ys ys-futatsu koutei', 'data-setsu': true })}>${H.midashi(s)}<figure class="b-zu hiroi" role="group" aria-label="${H.attr(b.alt)}"><ol class="kt">${b.items.map((x, i) => `<li><h3 class="min">${x.title}</h3><ul>${x.blocks[0].items.map(l => { const n = (l.html.match(/issue-(\d)/) || [])[1]; return `<li${n ? ` data-no="${n}"` : ''}${l.carry ? ` class="${l.carry}"` : ''}>${l.html}</li>`; }).join('')}</ul></li>`).join('')}</ol></figure><div class="kt-kekka hiroi"><p class="dg-bun" id="dg-bun" role="status" aria-live="polite"><span>8つの課題が、すべて自社にも当てはまる場合の工程表です。</span><span>はじめの1か月目は、IT全般統制、会計上の見積り、評価範囲の3つです。</span></p>${okuru('contact.html#form')}</div></section>`; };

// ── 一覧 ── 小さな窓。日よけは、読んだ記事だけ上がったまま
export const ko = na => aru(`img/komado/${na}.webp`) ? `<i class="km-mado" aria-hidden="true"><img class="km-e" src="img/komado/${na}.webp" width="420" height="145" alt="" loading="lazy" decoding="async"><i class="km-nuno"></i></i>` : '<i class="km-mado kami-e" aria-hidden="true"><i class="km-nuno"></i></i>';
const gyou = (x, H, i) => { const pdf = /\.pdf/.test(x.href), a = { href: x.href, type: x.mime, 'data-na': saki(x.href) || undefined, 'aria-label': x.label }; let h = H.block({ type: 'links', role: 'index', items: [x] }); const m = h.match(/<a ([^>]*)>/); return `<li><a ${m ? m[1] : `href="${x.href}"`}>${pdf ? '<i class="km-mado kami-e" aria-hidden="true"><i class="km-e"></i></i>' : ko(saki(x.href))}<span class="gy"><strong>${H.dai(x.t, x.kire)}</strong><small>${x.sub}</small></span></a></li>`; };
const mura = (s, H, i) => `<section class="ku ku${i}" data-g="${i}">${H.mado(s.ids)}${H.midashi(s)}${H.blocks(s.blocks)}</section>`;

export const MIHON = {
  'sample-closing': (p, H) => {
    const s5 = S(p, 's5');
    return [closing(p, H), nuno(mokuji(p, H) + setsu(p, S(p, 's1'), H, { kata: 'yoko', tsutsu: { 0: 'kishi2' } }) + setsu(p, S(p, 's2'), H, { tsutsu: { 1: 'futari' }, hira: [0, 1] })),
      suki(`<p>${omo(S(p, 's4').blocks[1].html, H)}</p>`, { chihei: .7 }),
      nuno(setsu(p, S(p, 's4'), H, { kata: 'yoko', toi: 'tsukue', bl: [S(p, 's4').blocks[0], ...S(p, 's4').blocks.slice(2)] }) + saBar(setsu(p, s5, H, { kata: 'yoko', hira: [0], hiraC: 'sa hiroi' })) + setsu(p, S(p, 's6'), H, { toi: 'futatsu' }) + setsu(p, S(p, 's7'), H, { kata: 'yoko' }) + setsu(p, S(p, 's8'), H, { tsutsu: { 0: 'kishi2' } }))];
  },
  'sample-jsox': (p, H) => {
    const s2 = S(p, 's2'), q = s2.blocks[1].items[0], ul = q.a[0], s3 = S(p, 's3'), rev = s3.blocks.find(b => b.type === 'faq' && b.role !== 'issue');
    return [nuno(`<div class="mihiraki">${setsu(p, S(p, 's1'), H, { kata: 'hitotsu' })}${setsu(p, s2, H, { kata: 'hitotsu', bl: [s2.blocks[0], gen(`<div class="y-hira"><h3 class="y-toi">${H.kashira(q, H.dai(q.q, q.kire))}</h3><div class="y-kotae">${H.block({ ...ul, items: [ul.items[0], ul.items[2]] })}</div></div>`, { hiroi: false })] })}</div>`),
      suki(`<p>${omo(ul.items[1].html, H, 1)}</p>`, { chihei: .7 }), nuno(mokuji(p, H)), jsox(p, H),
      nuno(`<div class="ys ys-yoko y-tsuzuki maeno"><div class="ys-t">${H.block(rev)}</div></div>` + koutei(p, H) + setsu(p, S(p, 's5'), H, { tsutsu: { 0: 'kishi2 ooki' } }))];
  },
  journal: (p, H) => [nuno(mokuji(p, H) + p.sections.map((s, i) => { const bl = H.naka1(p, s); return s.id === 'handouts' ? setsu(p, s, H, { kata: 'yoko', c: 'chiisaku' }) : `<section${H.at({ id: s.id, class: 'ys ys-yoko retsu', 'data-setsu': true })}>${H.mado(s.ids)}${H.midashi(s)}<ul class="gyou">${bl[0].items.map((x, n) => gyou(x, H, n)).join('')}</ul>${H.blocks(bl.slice(1)).replace('b-saki r-acts', 'b-saki r-end')}</section>`; }).join('\n'))],
  news: (p, H) => [nuno(`<section${H.at({ id: 's1', class: 'shirase', 'data-setsu': true })}><h2 class="vh">${p.sections[0].title}</h2>${H.blocks(H.naka1(p, p.sections[0]))}</section>`)],
  sitemap: (p, H) => [nuno(`<div class="chizu">${p.sections.map((s, i) => mura(s, H, i)).join('\n')}</div>`)],
};
