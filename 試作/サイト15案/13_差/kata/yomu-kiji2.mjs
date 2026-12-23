// 読む側：記事の本文の並び（つづき。2027年4月・J-SOXの2本・上場準備の2本）
import { hk, st, S, L, T, br, bun, miru, nuki, hajimeni, men, midashi, koto, n2 } from './yomu-dougu.mjs';
import { nakami, hon, setsu, zz, toi2, futa, tenken, dogu, js, yoko, hiki, hikiDl, mittsu, retsu, hp } from './yomu-hon.mjs';

const ymd = s => { const [y, m, d] = s.split('-').map(Number); return `${y}年${m}月${d}日`; };
const toki = s => `<time datetime="${s}">${ymd(s)}</time>`;
const tasu = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
const nichi = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

export const moto = (p, H, id) => { const L = (p.after.sources || []).filter(x => x.at === id); return L.length ? `<div class="y-moto">${H.blocks(L)}</div>` : ''; };      // その節の出典と、確認した日

export const honbun2 = {
  // ───────── 2027年4月から、決算と開示で変わること ─────────
  'accounting-changes-2027': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), tk = miru(s1.blocks, 'faq').items[0], D = tk.a[0].items, s2 = s('s2'), f3 = miru(s2.blocks, 'figure'), [sp, tt] = f3.blocks, s3 = s('s3'), f2 = miru(s3.blocks, 'figure'), [ka, yu] = f2.blocks[0].items, [cap1, cap2] = br(f2.caption), s4 = s('s4'), s5 = s('s5'), s6 = s('s6'), mp = miru(s6.blocks, 'steps');
    const shin = miru(s3.blocks, 'faq').items.find(i => H.text(i.q) === '新しい注記');
    return [hajimeni(p, H), men(p, H, s1, H.block(s1.blocks[0])),
      setsu(H, null, 'y-kian', `<div class="re-atama"><h3 class="re-dai">${H.dai(tk.q)}</h3></div><dl class="ki">${D.map((d, i) => { const [k, n] = d.dt.split('：'); return `<div class="${i < 2 ? 'ketsu' : 'an'} sumi"><dt><span>${k}</span><span class="vh">：</span><b>${H.nb(n)}</b></dt><dd>${H.blocks(d.blocks)}</dd></div>`; }).join('')}</dl>`, { tag: 'div' }),
      dogu(H, { id: 'kessanki', cls: 'y-kk', dai: '決算月から、最初の年度を調べる', soe: '<p>新リースと後発事象の会計基準を、最初に適用する年度です。</p>',
        naka: `<fieldset class="kk-tsuki"><legend>決算月</legend>${Array.from({ length: 12 }, (_, i) => `<label><input type="radio" name="kk" value="${i + 1}"${i === 2 ? ' checked' : ''}><span>${i + 1}月</span></label>`).join('')}</fieldset>
<div class="zz kk-zu" style="--F:300px;--sF:404px" data-an="${H.attr(H.text(s1.blocks[0].html))}"><i class="hk m" data-n="0"></i><i class="hk m" data-n="1"></i><i class="hk m" data-n="2"></i><i class="hk g kk-g"></i><p class="kk-sen"><time datetime="2027-04-01">2027年4月1日</time></p><p class="kk-na sumi"><b>最初に適用する年度</b><span class="kk-a">${toki('2027-04-01')}から</span><span class="kk-b">${toki('2028-03-31')}まで</span></p></div>`,
        kekka: `<p class="dg-dai2">最初に適用するのは、<b>${toki('2027-04-01')}</b>に始まる年度です。</p><p>その年度末は、${ymd('2028-03-31')}です。公表の承認日を最初に注記するのは、この年度末の財務諸表です。</p><p>継続企業の会計基準（2026年12月16日の時点では案）も、この年度末からです。</p>`, utsusu: 'この日付を写す', chu: '早期適用した会社は、別に確かめます。このページの準備の日程は、3月決算の会社の例です。' }) + js('kessanki'),
      men(p, H, s2, H.block(s2.blocks[0])),
      setsu(H, null, 'y-f3', zz(H, `${L('g', [-4, 20, 15.5, 46], [0, 12, 88, 56])}${L('m', [0, 34, 11.5, 46], [8.7, 16, 91.3, 56])}<ul class="f3-l">${sp.items.map((i, n) => `<li class="${i.on ? 'sumi' : 'nai'}" data-n="${n}">${H.nb(i.html)}</li>`).join('')}</ul><p class="f3-t">${tt.html}</p><figcaption>${H.nb(f3.caption)}</figcaption>`, { id: f3.id, ids: f3.ids, alt: f3.alt, F: 300, sF: 400 }), { tag: 'div', awaseru: true }),
      toi2(p, H, { id: 's2b' }, { B: nuki(s2.blocks, s2.blocks[0], f3) }).replace(' id="s2b" data-setsu', ''),
      men(p, H, s3, H.block(s3.blocks[0])),
      setsu(H, null, 'y-f2', zz(H, `${L('g', [3, 18, 7.4, 46], [22, 6, 60, 40])}${L('m', [3, 34, 19, 46], [30, 6, 70, 76])}<ul class="f2-l"><li class="f2-a"><strong>${H.nb(ka.title)}</strong><ol><li>${ka.blocks[0].items[0].html}</li><li>${ka.blocks[0].items[1].html}</li></ol></li><li class="f2-b"><strong>${H.nb(yu.title)}</strong><ol><li>${yu.blocks[0].items[0].html}</li><li>${yu.blocks[0].items[1].html}</li></ol></li></ul><figcaption><span class="f2-c sumi">${H.nb(cap1)}</span><span class="f2-d">${cap2}</span></figcaption>`, { id: f2.id, ids: f2.ids, alt: f2.alt, F: 400, sF: 440 }), { tag: 'div', awaseru: true }),
      men(p, H, {}, H.blocks(nuki(s3.blocks, s3.blocks[0], f2)), { cls: 'tsuzuki' }),
      yoko(p, H, s4, miru(s4.blocks, 'faq').items, { mae: [s4.blocks[0]], cls: 'an' }),
      setsu(H, s5, 'y-retsu', `<div class="tq-atama">${midashi(H, s5)}</div><div class="re-l" style="--n:2">${miru(s5.blocks, 'faq').items.map(i => `<div><h3>${H.dai(i.q, i.kire)}</h3><p class="wk-soe">${H.nb(i.sub)}</p>${H.blocks(i.a)}</div>`).join('')}</div><div class="re-ato">${H.block(miru(s5.blocks, 'links'))}</div>`),
      setsu(H, s6, 'y-tsuki', `<div class="tq-atama">${midashi(H, s6)}<div class="tq-lead">${H.block(s6.blocks[0])}</div></div><figure class="ts sumi" role="group" aria-label="${H.attr(mp.alt)}">${hk('g') + hk('m')}<ol>${mp.items.map(i => `<li id="${i.id}">${H.mado(i.ids)}<p class="ts-t">${i.time}</p><h3>${H.dai(i.title, i.kire)}</h3><div class="ts-n">${i.html || ''}${H.blocks(i.blocks)}</div></li>`).join('')}</ol></figure><div class="re-ato">${H.block(miru(s6.blocks, 'links'))}</div>`, { awaseru: true }),
      nakami(p, H, s('s7')), tenken(p, H, s('self-check'))];
  },
  // ───────── J-SOX対応の進め方 ─────────
  'jsox-guide': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), P = s1.blocks, s2 = s('s2'), fl = miru(s2.blocks, 'steps'), s3 = s('s3'), mp = miru(s3.blocks, 'steps'), s5 = s('s5'), f5 = miru(s5.blocks, 'faq'), s7 = s('s7'), d7 = miru(s7.blocks, 'dl');
    const zb = mp.items.find(i => i.id === 'remediation').blocks, zt = zb.filter(b => b.type === 'p').map(b => H.text(b.html)), Z = { mae: bun(zt[0])[1].replace(/^.*?であっても、/, ''), ato: bun(zt[2]).slice(0, 2).join(''), keikaku: bun(zt[3])[1] };
    const e5 = [hp('g', 6, 16, 70, 46) + hp('m', 18, 40, 70, 46), Array.from({ length: 12 }, (_, i) => hp('g', i * 8.333, 14, 6.4, 58) + ([1, 6, 9].includes(i) ? hp('m', i * 8.333 + 1.2, 28, 6.4, 58) : '')).join('')];
    let gm = null;
    return [hajimeni(p, H, { tsuzuki: 1 }), men(p, H, s1, H.blocks(P.slice(0, 4))),
      setsu(H, null, 'y-gyaku', zz(H, `${L('g', [-4, 10, 15, 60], [0, 6, 74, 66])}${L('m', [7, 28, 15, 60], [30, 22, 70, 66])}<p class="gy-a j2 sumi">仕訳</p><p class="gy-b j2 sumi">試算表</p><p class="gy-c j2 sumi">決算書と開示</p>`, { tag: 'div', F: 210, sF: 210 }).replace('class="zz ', 'aria-hidden="true" class="zz ') + `<div class="gy-ji">${H.block(P[4])}<p class="yk-bun">${H.nb(P[5].html)}</p></div>`, { tag: 'div', awaseru: true }),
      setsu(H, s2, 'y-flow', `<div class="tq-atama">${midashi(H, s2)}</div><figure class="fl" aria-label="${H.attr(fl.alt)}">${mittsu(H, fl.items, { tag: 'ol' })}<figcaption>${H.block(fl.source)}</figcaption></figure>`, { awaseru: true }),
      men(p, H, {}, H.blocks(nuki(s2.blocks, fl)), { cls: 'tsuzuki' }),
      setsu(H, s3, 'y-dan6', `<div class="tq-atama">${midashi(H, s3)}<div class="tq-lead">${H.blocks(s3.blocks.slice(0, 2))}</div></div><ol class="d6" aria-label="${H.attr(mp.alt)}">${mp.items.map((i, n) => { const g = i.group !== gm ? `<p class="d6-g">${H.nb(gm = i.group)}</p>` : ''; return `<li style="--n:${n}">${g}<details class="men" id="${i.id}">${`<summary><span class="jn4-no su">${i.no}</span> <strong>${H.dai(i.title, i.kire)}</strong></summary>`}<div class="t-naka">${H.mado(i.ids)}${H.blocks(i.blocks)}</div></details></li>`; }).join('')}</ol>`),
      dogu(H, { id: 'zesei', cls: 'y-zs', dai: '是正の期限を日付で確かめる', soe: '<p>左の光が期末日まで、右の光が是正の期間です。右の光のふちは、つまんで動かせます。</p>',
        naka: `<div class="zz zs-zu" style="--F:230px;--sF:244px" data-zs="${H.attr(JSON.stringify(Z))}"><i class="hk g"></i><i class="hk m"></i><p class="zs-ki"><b>期末日</b><span>3月31日</span></p><p class="zs-te"><b>提出日</b><span>6月17日</span></p><button type="button" class="zs-n" tabindex="-1" aria-hidden="true" data-nigiru></button></div><div class="dz-ran zs-ran">${[['是正が終わる予定の日', '2027-02-28'], ['期末日', '2027-03-31'], ['内部統制報告書の提出日', '2027-06-17']].map(([t, v], i) => `<p><label for="zs-${i}">${H.nb(t)}</label><input type="date" id="zs-${i}" value="${v}"></p>`).join('')}</div>`,
        kekka: `<p class="dg-dai2"><b>期末日の31日前</b>に終わります。</p><p>${Z.mae}</p><p>${Z.keikaku}</p>`, utsusu: 'この結果を写す', chu: 'はじめに入っているのは、3月決算の会社の例です。' }) + js('zesei'),
      nakami(p, H, s('s4')),
      setsu(H, s5, 'y-wake', `<div class="tq-atama">${midashi(H, s5)}<div class="tq-lead">${H.blocks(nuki(s5.blocks, f5))}</div></div>${f5.items.map((i, n) => `<div class="wk"><div class="wk-ji"><h3>${H.dai(i.q, i.kire)}</h3>${H.blocks(i.a)}</div><div class="wk-e" aria-hidden="true">${e5[n]}</div></div>`).join('')}`, { awaseru: true }),
      nakami(p, H, s('s6')), futa(H, d7.items, { s: s7, lead: H.block(s7.blocks[0]), ato: H.blocks(nuki(s7.blocks, s7.blocks[0], d7)) }), tenken(p, H, s('self-check'))];
  },
  // ───────── J-SOXの評価を、外部に委託するとき ─────────
  'jsox-outsourcing': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), d1 = miru(s1.blocks, 'dl'), s2 = s('s2'), d2 = miru(s2.blocks, 'dl'), f2 = miru(s2.blocks, 'faq'), ry = f2.items[0].a[0].items, niten = f2.items[1].a.find(b => b.type === 'ul').items.map(i => H.text(i.html)), s3 = s('s3'), f3 = miru(s3.blocks, 'faq'), s4 = s('s4'), d4 = miru(s4.blocks, 'dl');
    const KM = [H.text(ry[0].dt), ...H.text(ry[1].dd).replace(/を明確にすること。$/, '').split('、'), H.text(ry[2].dt), H.text(ry[3].dt), H.text(ry[4].dt)], MADA = [2, 4];
    return [hajimeni(p, H),
      setsu(H, s1, 'y-hiki', `<div class="tq-atama">${midashi(H, s1)}</div>${hikiDl(H, d1.items)}`, { awaseru: true }), men(p, H, {}, H.blocks(nuki(s1.blocks, d1)), { cls: 'tsuzuki' }),
      setsu(H, s2, 'y-flow', `<div class="tq-atama">${midashi(H, s2)}<div class="tq-lead">${H.blocks(s2.blocks.slice(0, 2))}</div></div>${mittsu(H, d2.items)}`, { awaseru: true }),
      dogu(H, { id: 'kimeru', cls: 'y-km', dai: '委託の前に決めることを書き出す', soe: '<p>決めたものは、2つの光が重なります。まだのものに、色が残ります。</p>',
        naka: `<ul class="km" data-km="${H.attr(JSON.stringify(niten))}">${KM.map((k, i) => `<li><button type="button" aria-pressed="${!MADA.includes(i)}" data-na="${H.attr(k)}">${hk('g') + hk('m')}<span>${H.nb(k)}</span><b>${MADA.includes(i) ? 'まだ' : '決めた'}</b></button></li>`).join('')}</ul>`,
        kekka: `<p class="dg-dai2">まだ決めていないのは、<b>${MADA.map(i => KM[i]).join('、')}</b>です。</p><p class="km-1">${bun(H.text(f2.items[1].a.find(b => /次の二点/.test(b.html || '')).html))[0]}</p><ul class="km-2">${niten.map(t => `<li>${t}</li>`).join('')}</ul>`, utsusu: 'まだのものを写す', chu: '項目は、実施基準が挙げる留意事項から並べました。' }) + js('kimeru'),
      men(p, H, {}, H.blocks(nuki(s2.blocks, d2, s2.blocks[0], s2.blocks[1])) + moto(p, H, 's2'), { cls: 'tsuzuki' }),
      men(p, H, s3, H.block(s3.blocks[0])), retsu(H, H.dai(f3.items[0].q, f3.items[0].kire), f3.items[0].a[0].items, { ato: H.blocks(f3.items[0].a.slice(1)) }),
      futa(H, d4.items, { s: s4, ato: H.blocks(nuki(s4.blocks, d4)) }), nakami(p, H, s('s5')), tenken(p, H, s('self-check'))];
  },
  // ───────── 上場準備で、監査を受ける前に ─────────
  'ipo-audit-prep': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), d1 = miru(s1.blocks, 'dl'), s2 = s('s2'), f2 = miru(s2.blocks, 'faq'), s3 = s('s3'), d3 = miru(s3.blocks, 'dl'), my = miru(s3.blocks, 'faq').items[0].a.find(b => b.type === 'dl').items, sok = H.text(s1.blocks.find(b => b.type === 'p').html), SO = bun(sok).find(x => /遡及監査/.test(x));
    const KI = [['N-3期以前', 0], ['N-2期', 1], ['N-1期', 2], ['N期', 3]], HI = [['2026-04-01', '2027-03-31'], ['2027-04-01', '2028-03-31'], ['2028-04-01', '2029-03-31'], ['2029-04-01', '2030-03-31']];
    const me = [[my[0]], [my[1], my[2]], [my[3]], []];
    return [hajimeni(p, H), futa(H, d1.items, { s: s1 }),
      men(p, H, {}, H.blocks(nuki(s1.blocks, d1)), { cls: 'tsuzuki' }),
      dogu(H, { id: 'hajimari', cls: 'y-hj', dai: 'N-2期の始まりを調べる', soe: '<p>決算月と、上場を申請する期を選びます。白い2つの期に、監査証明が必要です。</p>',
        naka: `<div class="hj-ran" data-so="${H.attr(SO)}"><p><label for="hj-m">決算月</label><select id="hj-m">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></p><p><label for="hj-y">申請する期</label><select id="hj-y">${[2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年3月期</option>`).join('')}</select></p></div>
<div class="hj-zu sumi">${hk('g') + hk('m')}<ol>${KI.map(([k], i) => `<li data-i="${i}"><b>${k}</b><span class="hj-hi">${i ? `${toki(HI[i][0])}から` : ''}<br>${toki(HI[i][1])}まで</span>${me[i].length ? `<span class="hj-me">${me[i].map(m => `<i>${H.text(m.dt)}</i>${m.dd}`).join('<br>')}</span>` : '<span class="hj-me">上場を申請する期</span>'}</li>`).join('')}</ol></div>`,
        kekka: `<p class="dg-dai2">N-2期は、<b>${toki('2027-04-01')}</b>に始まります。</p><p>監査証明が必要なのは、${ymd('2027-04-01')}から${ymd('2029-03-31')}までの2期分の財務諸表です。</p>`, utsusu: 'この日程を写す', chu: '準備の目安は、日本公認会計士協会が示す標準的な日程で、規則上の期限ではありません。決算期を変えた会社や、1年に満たない期がある会社には、そのまま当てはまりません。' }) + js('hajimari'),
      toi2(p, H, s2), men(p, H, s3, H.blocks(s3.blocks.filter(b => b.type === 'p'))), retsu(H, '', d3.items), men(p, H, {}, H.block(miru(s3.blocks, 'faq')), { cls: 'tsuzuki' }),
      nakami(p, H, s('s4')), nakami(p, H, s('s5')), tenken(p, H, s('self-check'))];
  },
  // ───────── 上場準備で、内部統制を整える順番 ─────────
  'ipo-internal-control': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), d1 = miru(s1.blocks, 'dl'), tk = miru(s1.blocks, 'faq').items[0], s2 = s('s2'), f2 = miru(s2.blocks, 'faq').items[0], d2 = miru(f2.a, 'dl'), s3 = s('s3'), mp = miru(s3.blocks, 'steps'), s6 = s('s6'), P6 = s6.blocks.filter(b => b.type === 'p');
    const BA = H.text(tk.a[0].items[0].dd).replace(/^.*?選び、|を順にたどります。$/g, '').split('、'), TOI = ['記録はあるか', '承認した記録はあるか', '行った人と承認した人は別か'], MI = [[1, 1, 1], [1, 0, 1], [1, 1, 1], [1, 1, 0]];
    const nai = [1], kane = [3];
    return [hajimeni(p, H),
      setsu(H, s1, 'y-flow', `<div class="tq-atama">${midashi(H, s1)}</div>${mittsu(H, d1.items)}`, { awaseru: true }),
      retsu(H, H.dai(tk.q), tk.a[0].items, { ato: H.blocks(nuki(s1.blocks, d1, miru(s1.blocks, 'faq'))), cls: 'tate' }),
      dogu(H, { id: 'tadoru', cls: 'y-td', dai: '取引を1つ選んで、たどる', soe: '<p>代表的な取引を1つ思い浮かべ、4か所で3つを確かめます。「いいえ」の所で、光のつながりが切れます。</p>',
        naka: `<ol class="td">${BA.map((b, i) => `<li class="${MI[i].every(Boolean) ? '' : 'kire'}">${hk('g') + hk('m')}<h3>${b}</h3>${TOI.map((t, j) => `<fieldset><legend><span>${H.nb(t)}</span></legend><label><input type="radio" name="td-${i}-${j}" value="1"${MI[i][j] ? ' checked' : ''}><span>はい</span></label><label><input type="radio" name="td-${i}-${j}" value="0"${MI[i][j] ? '' : ' checked'}><span>いいえ</span></label></fieldset>`).join('')}</li>`).join('')}</ol>`,
        kekka: `<p class="dg-dai2">確かめる所が、<b class="su">2つ</b>あります。</p><table class="td-h" aria-label="論点の一覧"><thead><tr><th scope="col">論点</th><th scope="col">担当者</th><th scope="col">期限</th></tr></thead><tbody><tr><td>${BA[1]}：承認した記録がない</td><td></td><td></td></tr><tr><td>${BA[3]}：行った人と承認した人が同じ</td><td></td><td></td></tr></tbody></table>`, utsusu: '論点の一覧を写す', chu: 'はじめに入っているのは、架空の例です。人の名前は入れず、役割で書けます。' }) + js('tadoru'),
      yoko(p, H, s2, d2.items, { mae: [s2.blocks[0]], tag: 'dl', ato: H.blocks(nuki(f2.a, f2.a[0], d2)) }).replace('<div class="yo-hako', `<div class="re-atama yo-naka"><h3 class="re-dai">${H.dai(f2.q, f2.kire)}</h3>${H.block(f2.a[0])}</div><div class="yo-hako`),
      setsu(H, s3, 'y-san', `<div class="tq-atama">${midashi(H, s3)}<div class="tq-lead">${H.blocks(s3.blocks.slice(0, 2))}</div></div><ul class="sn" aria-label="${H.attr(mp.alt)}">${mp.items.map((i, n) => `<li class="sn-${n}"><details id="${i.id}"><summary><b>${i.kind}</b><strong>${H.dai(i.title, i.kire)}</strong></summary><div class="t-naka men">${H.mado(i.ids)}${H.blocks(i.blocks)}</div></details></li>`).join('')}</ul><div class="re-ato">${H.blocks(s3.blocks.slice(3))}</div>`),
      nakami(p, H, s('s4')), nakami(p, H, s('s5')),
      setsu(H, s6, 'y-kikk', `<div class="tq-atama">${midashi(H, s6)}</div><p class="yk-bun">${H.nb(P6[0].html)}</p><div class="kk-ato">${H.blocks(nuki(s6.blocks, P6[0]))}</div>`), tenken(p, H, s('self-check'))];
  },
};
