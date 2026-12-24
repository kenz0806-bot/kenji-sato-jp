// 読む側：見本2つの本文と、一覧の下半分
import { hk, n2, S, br, bun, miru, nuki, men, midashi, eSvg } from './yomu-dougu.mjs';
import { nakami, hon, setsu, toi2, futa, dogu, js, yoko, hikiDl, retsu } from './yomu-hon.mjs';

const KIMATSU = Date.UTC(2027, 2, 31), hiKa = t => { const m = /^(\d+)月(\d+)日/.exec(t); return m ? Math.round((Date.UTC(2027, m[1] - 1, +m[2]) - KIMATSU) / 864e5) : null; };
const JS = n => js(n), honYk = (p, H, ...x) => hon(p, H, ...x).replace('class="y-hon"', 'class="y-hon y-yk"');

// ───────── 決算スケジュール表 ─────────
// 22の作業を1枚の表に。日付の下の線は、期末からの日数の長さ
const nittei = (p, H, s) => {
  const F = miru(s.blocks, 'faq').items, tb = f => f.a.find(b => b.type === 'table'), HD = tb(F[0]).head.map(h => h.html), ta = [];
  F.forEach(f => tb(f).rows.forEach(r => { const t = H.text(r[3].html); if (!ta.includes(t)) ta.push(t); }));
  const kazu = F.reduce((n, f) => n + tb(f).rows.length, 0), kae = F.reduce((n, f) => n + tb(f).rows.filter(r => !r[5].same).length, 0);
  const gyo = (r, id) => { const no = H.text(r[0].html), d = hiKa(H.text(r[2].html)), tsu = [...String(r[4].html).matchAll(/#task-(\d+)/g)].map(m => m[1]), mae = /前期は期末から(\d+)日/.exec(H.text(r[5].html));
    return `<tr id="${id}" data-no="${no}" data-tsugi="${tsu.join(' ')}" data-ta="${H.attr(H.text(r[3].html))}"${r[5].same ? '' : ' data-kae'}><th scope="row" class="nt-no su">${r[0].html}</th><td class="nt-sa">${r[1].html}</td><td class="nt-hi" data-l="${HD[2]}">${r[2].html}${d >= 0 && d !== null ? `<i style="--d:${n2(d / 85 * 100)}${mae ? `;--z:${n2((mae[1] - d) / 85 * 100)}` : ''}"></i>` : ''}</td><td class="nt-ta" data-l="${HD[3]}">${r[3].html}</td><td class="nt-tu${r[4].same ? ' onaji' : ''}" data-l="${HD[4]}">${r[4].html}</td><td class="nt-ka${r[5].same ? ' onaji' : ''}" data-l="${HD[5]}">${r[5].html}</td></tr>`; };
  // 行き着く書類と、期限・目安までの日数（5章の表から）
  const t5 = miru(S(p, 's5').blocks, 'faq').items[0].a.find(b => b.type === 'table').rows, TASK = [13, 14, 14, 15, 15, 19, 20, 21], KG = {};
  t5.forEach((r, i) => { const n = parseInt(r[3].html, 10), na = H.text(r[0].html).split('（')[0], k = TASK[i]; if (!KG[k] || n < KG[k][1]) KG[k] = [na, n, /目安/.test(H.text(r[0].html)) ? '目安' : '期限']; });
  return setsu(H, s, 'y-nt', `<div class="tq-atama">${midashi(H, s)}<div class="tq-lead js-dake"><p>作業を選ぶと、その資料を使う作業に、右の光が当たります。</p></div></div>
<div class="nt-te js-dake"><fieldset><legend>見る作業</legend><label><input type="radio" name="nt" value="" checked><span>${kazu}の作業すべて</span></label><label><input type="radio" name="nt" value="kae"><span>前期から変えた${kae}つ</span></label></fieldset><p><label for="nt-ta">担当</label><select id="nt-ta"><option value="">すべて</option>${ta.map(t => `<option>${t}</option>`).join('')}</select></p><p class="nt-kazu" aria-live="polite"></p></div>
<div class="men nt-men" data-maku><table class="nt" aria-label="${H.attr(H.text(s.title))}" data-kigen="${H.attr(JSON.stringify(KG))}"><thead><tr>${HD.map((h, i) => `<th scope="col"${[2, 3, 5].includes(i) ? ' data-narabi' : ''}>${h}</th>`).join('')}</tr></thead>
${F.map((f, i) => { const t = tb(f), l = f.a.find(b => b.type === 'p'); return `<tbody data-gun="${i}"><tr class="nt-g"><td colspan="6"><div class="nt-gn"><span class="su">${f.tag}</span><h3>${H.nb(f.q)}</h3><span class="su">${H.nb(f.sub)}</span></div><span class="vh">${t.caption}</span></td></tr>${l ? `<tr class="nt-mae"><td colspan="6"><p>${l.html}</p></td></tr>` : ''}${t.rows.map((r, k) => gyo(r, t.rowIds[k])).join('\n')}</tbody>`; }).join('\n')}</table>
<div class="nt-ke js-dake" aria-live="polite"><p class="nt-ke-g"></p><p class="nt-ke-m"></p><p class="nt-ke-te"><button type="button" class="shizuka" data-nt-utsusu>この流れをコピー</button></p></div></div>`) + JS('nittei');
};
// 8つの書類：予定日までは2つの光が重なって白く、期限・目安までの日数だけ色が残る
const kigen = (p, H, s) => {
  const f = miru(s.blocks, 'faq').items[0], t = f.a.find(b => b.type === 'table'), N = f.a.filter(b => b.type === 'p'), A = 30, Z = 94, x = d => n2((d - A) / (Z - A) * 100);
  return setsu(H, s, 'y-kg', `<div class="tq-atama">${midashi(H, s)}<div class="tq-lead">${H.blocks(nuki(s.blocks, miru(s.blocks, 'faq')))}</div></div><h3 class="re-dai kg-dai">${H.dai(f.q, f.kire)}</h3>
<table class="kg"><caption class="vh">${t.caption}</caption><thead><tr>${t.head.map(h => `<th scope="col">${h.html}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r, i) => { const a = hiKa(H.text(r[1].html)), b = hiKa(H.text(r[2].html)), me = r[2].label && /目安/.test(r[2].label); return `<tr${t.rowIds[i] ? ` id="${t.rowIds[i]}"` : ''}${me ? ' class="me"' : ''}><th scope="row">${H.nb(r[0].html)}</th><td class="kg-y" data-l="${t.head[1].html}">${r[1].html}</td><td class="kg-k" data-l="${t.head[2].html}">${r[2].html}${r[2].label ? `<small>${r[2].label}</small>` : ''}</td><td class="kg-s" style="--a:${x(a)};--b:${x(b)}"><i class="hk g"></i><i class="hk m"></i><b class="su">${r[3].html}</b></td><td class="kg-d">${r[4].html}</td></tr>`; }).join('')}</tbody></table>
<div class="kg-chu">${H.blocks(N)}</div>`, { awaseru: true });
};
// 監査法人との協議：左に会社、右に監査法人、重なった所に論点
const kyougi = (p, H, s) => { const f = miru(s.blocks, 'faq');
  return setsu(H, s, 'y-ky', `<div class="tq-atama">${midashi(H, s)}<div class="tq-lead">${H.blocks(nuki(s.blocks, f))}</div></div><div class="ky">${f.items.map((i, n) => `<details name="kyougi"${n ? '' : ' open'}${i.id ? ` id="${i.id}"` : ''}><summary><strong>${H.dai(i.q, i.kire)}</strong></summary><div class="ky-3 sumi">${hk('g') + hk('m')}<dl>${i.a[0].items.map(d => `<div><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl></div></details>`).join('')}</div>`, { awaseru: true });
};
export const sampleClosing = (p, H) => {
  const s = id => S(p, id), s3 = s('s3'), s1 = s('s1'), s2 = s('s2'), s6 = s('s6'), s8 = s('s8'), d2 = miru(s2.blocks, 'dl');
  return honYk(p, H, nittei(p, H, s3),
    setsu(H, s1, 'y-retsu', `<div class="tq-atama">${midashi(H, s1)}</div><dl style="--n:2">${miru(s1.blocks, 'dl').items.map(i => `<div><dt>${H.dai(i.dt)}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>`),
    futa(H, d2.items, { s: s2, lead: H.block(s2.blocks[0]) }), men(p, H, {}, H.blocks(nuki(s2.blocks, s2.blocks[0], d2)), { cls: 'tsuzuki' }),
    kyougi(p, H, s('s4')), kigen(p, H, s('s5')),
    yoko(p, H, s6, miru(s6.blocks, 'faq').items, { mae: [s6.blocks[0]] }), toi2(p, H, s('s7')),
    setsu(H, s8, 'y-hiki', `<div class="tq-atama">${midashi(H, s8)}</div>${hikiDl(H, miru(s8.blocks, 'dl').items)}`, { awaseru: true }));
};

// ───────── J-SOXの現状診断 ─────────
// 右の光はA社、左の光は貴社。両方に当てはまる課題だけが白くなる
const kadai = (p, H, s) => {
  const f = s.blocks.find(b => b.role === 'issue'), hoka = nuki(s.blocks, s.blocks[0], f), YU = [['high', '高'], ['mid', '中'], ['low', '低']], M = H.text(s.blocks[0].html);
  return setsu(H, s, 'y-kd', `<div class="tq-atama">${midashi(H, s, {})}<div class="tq-lead">${H.block(s.blocks[0])}<p class="js-dake">右の光はA社、左の光は貴社です。自社に当てはまらない課題は、印を外します。</p></div></div>
<div class="nt-te js-dake"><fieldset><legend>優先度</legend><label><input type="radio" name="kd" value="" checked><span>8つすべて</span></label>${YU.map(([k, t]) => `<label><input type="radio" name="kd" value="${k}"><span>${t} ${f.items.filter(i => i.level === k).length}つ</span></label>`).join('')}</fieldset><p class="kd-mina"><button type="button" class="shizuka" data-kd-mina>印をすべて外す</button></p><p class="nt-kazu" aria-live="polite">8つに印が付いています。</p></div>
<ol class="kd">${f.items.map((i, n) => { const D = i.a[0].items; return `<li class="kd-g in sumi" id="${i.id}" data-no="${i.no}" data-level="${i.level}">${H.mado(i.ids)}${hk('m') + hk('g')}<details${n === 2 ? ' open' : ''}><summary><span class="kd-no su">${i.no}</span> <span class="kd-q"><strong>${H.dai(i.q, i.kire)}</strong><span>${H.nb(i.sub)}</span></span><span class="kd-yu">${i.io[0].k}<b>${i.io[0].v}</b></span></summary><dl>${D.map(d => `<div><dt>${H.nb(d.dt)}</dt><dd>${d.dd}</dd></div>`).join('')}</dl></details><button type="button" class="kd-in js-dake" aria-pressed="true"><span>自社にも当てはまる</span></button></li>`; }).join('\n')}</ol>`)
    + (hoka.length ? men(p, H, {}, H.blocks(hoka), { cls: 'tsuzuki' }) : '');
};
const kouteihyou = (p, H, s) => { const t = miru(s.blocks, 'steps'), ban = h => (/#issue-(\d+)/.exec(h) || [])[1];
  return setsu(H, s, 'y-kt', `<div class="tq-atama">${midashi(H, s)}</div><ol class="kt" aria-label="${H.attr(t.alt)}">${t.items.map(m => `<li><h3>${H.nb(m.title)}</h3><ul>${m.blocks[0].items.map(i => { const b = ban(i.html); return `<li class="kt-i in sumi${i.carry ? ' ' + i.carry : ''}"${b ? ` data-no="${b}"` : ''}>${hk('m') + hk('g')}<p>${i.html.replace(/(<a [^>]*>No\.\d+<\/a>)/, '<span class="kt-no">$1</span>')}</p></li>`; }).join('')}</ul></li>`).join('')}</ol>
<div class="dg-kekka sumi js-dake" id="jisha"><div class="dg-bun" id="jisha-bun" aria-live="polite"></div><p class="dg-te"><button type="button" class="shizuka" data-utsusu>この工程表をコピー</button><a class="shizuka" href="contact.html" data-okuru="" data-soudan-dogu>この結果を添えて相談する</a></p></div><p class="dg-chu js-dake">順番は、架空のA社の工程表のままです。</p>`) + JS('jisha');
};
export const sampleJsox = (p, H) => {
  const s = id => S(p, id), s1 = s('s1'), s2 = s('s2'), s5 = s('s5'), U = miru(s2.blocks, 'ul').items, f2 = miru(s2.blocks, 'faq').items[0], K = f2.a[0].items, [k1, k2, k3] = K, [mae, shu] = bun(k2.html);
  return honYk(p, H,
    setsu(H, s1, 'y-retsu', `<div class="tq-atama">${midashi(H, s1)}</div><dl style="--n:2">${miru(s1.blocks, 'dl').items.map(i => `<div><dt>${H.dai(i.dt)}</dt><dd>${i.dd}</dd></div>`).join('')}</dl>`), men(p, H, {}, H.blocks(nuki(s1.blocks, miru(s1.blocks, 'dl'))), { cls: 'tsuzuki' }),
    setsu(H, s2, 'y-so', `<div class="tq-atama">${midashi(H, s2)}</div><ul class="so"><li class="hl g sumi"><p>${U[0].html}</p></li><li class="hl m sumi"><p>${U[1].html}</p></li></ul><h3 class="re-dai so-dai">${H.dai(f2.q)}</h3><ul class="so-3"><li>${k1.html}</li><li class="shu"><span>${mae}</span><b>${H.nb(shu)}</b></li><li>${k3.html}</li></ul>`, { awaseru: true }),
    kadai(p, H, s('s3')), kouteihyou(p, H, s('s4')),
    futa(H, miru(s5.blocks, 'dl').items, { s: s5 }));
};

// ───────── 代表ノートの下半分：見本と点検表、回覧用の資料 ─────────
export const journalShita = (p, H, E) => {
  const re = S(p, 'resources'), ha = S(p, 'handouts'), R = miru(re.blocks, 'links').items, na = i => (/^([a-z0-9-]+)\./.exec(i.href) || [])[1];
  return `<div class="y-ba jr" id="${re.id}" data-setsu>${H.mado(re.ids)}<h2 class="s-midashi">${H.dai(re.title)}</h2><ul class="jr-l">${R.map(i => `<li>${H.a(i, `${eSvg(E[na(i)], H)}<span class="jr-t">${H.dai(i.t, i.kire)}</span>`)}<p>${H.nb(i.sub)}</p></li>`).join('')}</ul></div>
<section class="men y-men jh" id="${ha.id}" data-setsu data-maku>${H.mado(ha.ids)}<h2 class="s-midashi">${H.dai(ha.title)}</h2><ul>${ha.blocks.filter(b => b.type === 'links').map(b => { const [w, q] = b.items; return `<li>${H.a(w, `<span class="s-fuda">${w.kind}</span><strong>${H.dai(w.t)}</strong>`)}${H.a(q, `<span class="s-fuda">${q.kind}</span><span>${H.nb(q.t)}</span>`)}</li>`; }).join('')}</ul></section>`;
};
