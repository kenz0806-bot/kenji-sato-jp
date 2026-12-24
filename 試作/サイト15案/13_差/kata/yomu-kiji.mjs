// 読む側：記事10本の本文の並び。頭の絵は yomu-kao.mjs、くり返し使う形は yomu-hon.mjs
import { kao } from './yomu-kao.mjs';
import { hk, st, S, L, T, br, bun, naga, miru, nuki, hajimeni, men, midashi, koto, n2 } from './yomu-dougu.mjs';
import { nakami, hon, setsu, zz, toi2, futa, tenken, dogu, js, yoko, hiki, retsu, hp } from './yomu-hon.mjs';
import { SEIKYU } from './yomu-kao.mjs';
import { honbun2, moto } from './yomu-kiji2.mjs';

const honbun = {
  // ───────── 決算早期化の進め方 ─────────
  'close-faster': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), B = s1.blocks, f4 = miru(B, 'figure'), fq = miru(B, 'faq'), dl = fq.items[0].a[0].items, [hi, ku] = f4.blocks, X = [0, 4.5, 9, 13.5, 18];
    const zu4 = setsu(H, null, 'y-yo4', `${zz(H, `${L('g', [4.5, 14, 9, 62], [0, 25, 68, 50])}${L('m', [9, 30, 9, 62], [32, 50, 68, 50])}
<ol class="y4-hi">${hi.items.map((d, i) => `<li style="--cx:${X[i]};--sy:${i * 25}"${i === 4 ? ' class="migi"' : ''}>${d.html}</li>`).join('')}</ol>
<ol class="y4-na">${ku.items.map((k, i) => `<li class="pt j2${i ? ' sumi' : ''}" style="--cx:${X[i] + .3};--cy:${[46, 40, 46, 54][i]};--cw:4;--sx:${[5, 5, 36, 36][i]};--sy:${i * 25 + 9};--sw:60">${H.nb(k.html)}</li>`).join('')}</ol>`, { id: f4.id, alt: f4.alt, F: 330, sF: 500 })}
<div class="y4-shita"><h3 class="b-h">${H.dai(fq.items[0].q, fq.items[0].kire)}</h3><dl>${dl.map((i, n) => `<div data-k="${n}"><dt>${H.nb(i.dt)}</dt><dd>${H.blocks(i.blocks)}</dd></div>`).join('')}</dl><p class="b-chu">${H.nb(f4.caption)}</p></div>`, { tag: 'div', awaseru: true });
    // 道具：5つの日付。見本は、本文の架空のB社の日付（完成日だけ仮の日）
    const HI = ['2027-04-13', '2027-04-13', '2027-04-15', '2027-04-16', '2027-04-16'], NA = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'], KU = ku.items.map(k => k.html), D0 = '2027-04-10', DN = 9, x = d => (Date.parse(d) - Date.parse(D0)) / 864e5 / DN, NN = [0, 2, 1, 0];
    const mi = dl.map(i => { const [a, b] = i.blocks[0].items.map(z => H.text(z.html)); return [bun(a)[0], b.replace(/^最初に変えること：/, '')]; });
    const oki = (a, b, y, h) => `--cx:${n2(a * 18)};--cy:${y};--cw:${n2((b - a) * 18)};--ch:${h};--sx:${n2(a * 100)};--sy:${y};--sw:${n2((b - a) * 100)};--sh:${h}`;
    const dz = dogu(H, { id: 'hizuke', cls: 'y-dz', dai: '資料が止まった所を調べる', soe: '<p>1つの資料の5つの日付を入れます。光のふちは、つまんで動かせます。</p>',
      naka: `<div class="zz dz-zu" style="--F:260px;--sF:270px" data-dz="${H.attr(JSON.stringify({ hi: HI, ku: KU, mi, d0: D0, n: DN }))}"><i class="hk g dz-g" style="${oki(x(HI[1]), x(HI[3]), 22, 46)}"></i><i class="hk m dz-m" style="${oki(x(HI[2]), x(HI[4]), 40, 46)}"></i><i class="dz-yo" style="${oki(x(HI[0]), x(HI[1]), 30, 0)}"></i><div class="dz-me" aria-hidden="true">${Array.from({ length: DN + 1 }, (_, i) => `<span style="--i:${i / DN}"${i === DN ? ' class="owari"' : ''}>${i ? 10 + i : '4/10'}</span>`).join('')}</div><div class="dz-te"></div><p class="dz-na" aria-hidden="true"></p></div>
<div class="dz-ran">${HI.map((d, i) => `<p><label for="dz-${i}">${NA[i]}</label><input type="date" id="dz-${i}" value="${d}"></p>`).join('')}</div>
<ol class="dz-ku sumi" aria-label="4つの区間の日数">${KU.map((k, i) => `<li${i === 1 ? ' data-nagai' : ''}><span>${H.nb(k)}</span><b class="su">${NN[i]}日</b></li>`).join('')}</ol>`,
      kekka: `<p class="dg-dai2"><b>${KU[1]}</b>が、いちばん長い所です。<b class="su">2日</b></p><p>${mi[1][0]}</p><p>最初に変えること：${mi[1][1]}</p>`, chu: 'はじめに入っているのは、架空の例です。日数は、休日も数えた暦日です。' }) + js('hizuke');
    const s2 = s('s2'), map = miru(s2.blocks, 'steps');
    const jun = setsu(H, s2, 'y-jun', `<div class="tq-atama">${midashi(H, s2)}<div class="tq-lead">${H.block(s2.blocks[0])}</div></div>
<figure class="jn4" aria-label="${H.attr(map.alt)}"><p class="jn4-atama">${map.head.map(h => `<span>${h.t}</span>`).join('')}</p><ol>${map.items.map(i => `<li${i.last ? ' data-saigo' : ''}><p class="jn4-kara">${i.from.map(f => `<span>${H.nb(f)}</span>`).join('')}</p>${i.from.length > 1 ? '<svg viewBox="0 0 100 108" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 31.5C44 31.5 46 54 80 54H100M0 76.5C44 76.5 46 54 80 54" vector-effect="non-scaling-stroke"/></svg>' : i.deco}<details class="men" id="${i.id}"><summary><span class="jn4-no su">${i.no * 1}</span> <strong>${H.dai(i.title)}</strong></summary><div class="t-naka">${H.blocks(i.blocks)}</div></details></li>`).join('')}</ol><figcaption>${H.nb(map.caption)}</figcaption></figure>`);
    const s3 = s('s3'), cmp = miru(s3.blocks, 'compare');
    const s4 = s('s4'), f2 = miru(s4.blocks, 'faq'), naze = f2.items[1], [n1, n4, nl] = naze.a;
    const s5 = s('s5'), nissuu = zz(H, `<ol class="mn-l">${[['決算短信', 45, 'g', H.text(miru(s5.blocks, 'faq').items[0].sub), 30], ['半期報告書', 45, 'm', '45日以内'], ['有価証券報告書', 91.3, 'm', '3か月以内']].map(([t, d, c, z, w], i) => `<li style="--d:${d};--i:${i}">${L(c, [0, i * 33.3 + 2, d / 91.3 * 18, 27], [0, i * 33.3 + 2, d / 91.3 * 100, 27])}${w ? L('m', [0, i * 33.3 + 5, w / 91.3 * 18, 27], [0, i * 33.3 + 5, w / 91.3 * 100, 27]).replace('hk m', 'hk m mn-w') : ''}<b class="sumi">${H.nb(t)}</b><span class="${d > 60 ? 'sumi' : ''}">${H.nb(z)}</span></li>`).join('')}</ol>`, { cls: 'mn', F: 210, sF: 270, tag: 'div', alt: '期末からの日数。決算短信の45日は取引所の目安、半期報告書と有価証券報告書は法律の期限' });
    return [hajimeni(p, H), nakami(p, H, s1, B.filter(b => b.type === 'p')), zu4, dz, men(p, H, {}, H.blocks([{ ...fq, items: [fq.items[1]] }, miru(B, 'links', 'end')]), { cls: 'tsuzuki' }),
      jun,
      men(p, H, s3, `<p>${cmp.caption}</p>${H.blocks(nuki(s3.blocks, cmp).slice(0, 1))}`), futa(H, cmp.items.map(i => ({ dt: i.title, dd: i.html })), { id: cmp.id }), men(p, H, {}, H.block(miru(s3.blocks, 'faq')), { cls: 'tsuzuki' }),
      nakami(p, H, s4, [s4.blocks[0], { ...f2, items: [f2.items[0]] }]),
      setsu(H, null, 'y-naze', `<div class="re-atama"><h3 class="re-dai">${H.dai(naze.q, naze.kire)}</h3>${H.block(n1)}</div><div class="nz sumi">${hk('g') + hk('m')}<p>${bun(n4.html).map(x => { const [q, r] = x.replace(/^\s*<br\s*\/?>\s*/, '').split(/(?<=、)/); return `<span class="nz-g"><span>${q}</span><span>${H.nb(r)}</span></span>`; }).join('')}</p></div><div class="re-ato">${H.block(nl)}</div>`, { tag: 'div', awaseru: true }),
      toi2(p, H, s5, { zu: nissuu }), nakami(p, H, s('s6')), tenken(p, H, s('self-check'))];
  },

  // ───────── 決算期だけ、経理業務を外部に委託するとき ─────────
  'closing-outsourcing': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), f1 = miru(s1.blocks, 'faq'), mit = f1.items[4], s2 = s('s2'), P2 = s2.blocks.filter(b => b.type === 'p'), f2 = miru(s2.blocks, 'faq'), s3 = s('s3'), f3 = miru(s3.blocks, 'faq'), rei = f3.items.find(i => i.id === 'balance-roles'), s4 = s('s4'), f4 = miru(s4.blocks, 'faq');
    const D = rei.a.find(b => b.type === 'dl').items;
    // 3つの分かれ道：1年の帯の上で、人が要る所だけに紅紫の光が当たる
    const e4 = [
      hp('m', 0, 26, 100, 22) + hp('m', 0, 56, 100, 22) + hp('g', 62, 10, 38, 84),
      hp('g', 0, 26, 100, 44) + [0, 1, 2, 3].map(i => hp('m', 17 + i * 25, 8, i === 3 ? 8 : 5.4, 84)).join(''),
      hp('g', 0, 26, 100, 44) + Array.from({ length: 12 }, (_, i) => hp('m', i * 8.333 + 4.6, 8, 3.6, 84)).join('')];
    return [hajimeni(p, H),
      yoko(p, H, s1, f1.items.slice(0, 4), { mae: s1.blocks.filter(b => b.type === 'p') }),
      retsu(H, H.dai(mit.q, mit.kire), mit.a.find(b => b.type === 'dl').items, { mae: `<p class="wk-soe">${H.nb(mit.sub)}</p>` + H.block(mit.a[0]), ato: H.block(mit.a[2]) + H.block(miru(s1.blocks, 'links', 'end')) }),
      nakami(p, H, s2, [P2[0]]), hiki(H, [P2[1].html], [P2[2].html, P2[3].html]),
      men(p, H, {}, H.blocks([f2, P2[4], miru(s2.blocks, 'links', 'end')]), { cls: 'tsuzuki' }),
      toi2(p, H, s3, { B: [{ ...f3, items: f3.items.filter(i => i !== rei) }] }),
      setsu(H, null, 'y-wata', `<div class="re-atama"><h3 class="re-dai" id="balance-roles">${H.mado(rei.ids)}${H.dai(rei.q, rei.kire)}</h3>${H.block(rei.a[0])}</div><div class="wa-hako sumi">${hk('g') + hk('m')}<dl>${D.map(i => `<div><dt>${H.nb(i.dt)}</dt><dd>${i.dd}</dd></div>`).join('')}</dl></div><div class="re-ato">${H.block(miru(s3.blocks, 'links', 'end'))}</div>`, { tag: 'div', awaseru: true }),
      dogu(H, { id: 'torikime', cls: 'y-tk', dai: '作業ごとの取り決めを1行で書く', soe: '<p>元資料、成果物、社内で確認する人の3つを書きます。どれも埋まると、3つの光が合います。</p>',
        naka: `<p class="tk-na"><label for="tk-na">作業の名前</label><input id="tk-na" value="親子間の残高照合" autocomplete="off"></p><div class="tk-san">${[['元資料', '同じ基準日の、売掛金と買掛金の明細'], ['成果物', '片方の明細にだけ載っている取引の一覧'], ['社内で確認する人', '連結担当者']].map(([t, v], i) => `<div class="tk-ran sumi" data-tk="${i}">${hk('g') + hk('m')}<label for="tk-${i}">${H.nb(t)}</label><textarea id="tk-${i}" rows="3">${v}</textarea></div>`).join('')}</div>`,
        kekka: '<p class="dg-dai2">「親子間の残高照合」の取り決め</p><p>元資料は「同じ基準日の、売掛金と買掛金の明細」、成果物は「片方の明細にだけ載っている取引の一覧」、社内で確認する人は「連結担当者」。</p>', utsusu: 'この1行をコピー', chu: `はじめに入っているのは、親子間の残高照合の例です。公表前の情報、顧客・取引先の名称、関係者の氏名は書かずにお送りください。` }) + js('torikime'),
      setsu(H, s4, 'y-wake', `<div class="tq-atama">${midashi(H, s4)}</div>${f4.items.map((i, n) => `<div class="wk"><div class="wk-ji"><h3>${H.dai(i.q, i.kire)}</h3><p class="wk-soe">${H.nb(i.sub)}</p>${H.blocks(i.a)}</div><div class="wk-e" aria-hidden="true">${e4[n]}</div></div>`).join('')}<div class="re-ato">${H.blocks(nuki(s4.blocks, f4))}</div>`, { awaseru: true }),
      nakami(p, H, s('s5')), tenken(p, H, s('self-check'))];
  },
  // ───────── 連結パッケージは、増減分析まで見る ─────────
  'consolidation-package': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), rei = miru(s1.blocks, 'faq').items[0], [ok, ng] = rei.a.find(b => b.type === 'dl').items, s2 = s('s2'), s3 = s('s3'), kagi = /「(.+?)」/;
    const [t1, t2] = kagi.exec(ok.dd)[1].split(/(?<=、)/), [, ngb, nga] = /^「(.+?)」(.*)$/.exec(ng.dd), [mae, ato] = [/どの取引で/.exec(nga)[0], /いくら増えたか/.exec(nga)[0]];
    return [hajimeni(p, H), nakami(p, H, s1, [s1.blocks[0]]),
      setsu(H, null, 'y-rei', `<div class="re-atama"><h3 class="re-dai" id="${rei.id}">${H.mado(rei.ids)}${H.dai(rei.q, rei.kire)}</h3>${H.block(rei.a[0])}</div>
<dl class="rk"><div class="rk-ok sumi">${hk('g') + hk('m')}<dt>${ok.dt}</dt><dd><span class="rk-bun">「<span class="rk-t">${H.nb(t1)}</span><span class="rk-k">${H.nb(t2)}</span>」</span></dd><i class="rk-na g" aria-hidden="true">${mae}</i><i class="rk-na m" aria-hidden="true">${ato}</i></div>
<div class="rk-ng"><dt>${ng.dt}</dt><dd><span class="rk-bun">「${H.nb(ngb)}」</span><span class="rk-soe">${H.nb(nga)}</span></dd></div></dl>`, { tag: 'div', awaseru: true }),
      nakami(p, H, s2),
      dogu(H, { id: 'shikii', cls: 'y-sk', dai: '閾値を動かして、3つの例を見る', soe: '<p>右の光が、理由を書いてもらう範囲です。左の光は、増減した金額です。</p>',
        naka: `<div class="sk-zu" data-sk='{"a":5,"b":9}'><i class="hk m sk-m"></i><div class="sk-me" aria-hidden="true">${[['10万円', 5], ['100万円', 6], ['1,000万円', 7], ['1億円', 8], ['10億円', 9]].map(([t, v]) => `<span style="--i:${(v - 5) / 4}">${t}</span>`).join('')}</div>
<ol class="sk-l">${[['残高　80%の減少', '100万円から20万円へ、80万円', 8e5, '詳しい説明までは求めない'], ['売上　3%の増加', '100億円から103億円へ、3億円', 3e8, '理由を書いてもらう']].map(([t, u, v, ko], i) => `<li data-kin="${v}"${i ? ' data-koeta' : ''} style="--k:${n2((Math.log10(v) - 5) / 4)}"><i class="hk g"></i><i class="hk m sk-mi"></i><p><b>${t}</b><span>${u}</span><span class="sk-ko" aria-live="polite">${ko}</span></p></li>`).join('')}<li class="sk-hi"><p><b>人件費　20%の増加</b><span>人員も給与も減っている</span><span>計上や区分に誤りがないかを確かめる</span></p></li></ol><input type="range" class="sk-tsumami" id="sk-t" min="5" max="9" step="0.01" value="8" aria-label="閾値（金額）" aria-valuetext="1億円"></div>
<p class="sk-ima"><label for="sk-t">閾値</label><output id="sk-kin" for="sk-t">1億円</output></p>`,
        kekka: `<p class="dg-dai2">理由を書いてもらうのは、<b>売上　3%の増加</b>です。</p><p>率では残高のほうが大きく動いていますが、閾値は金額で決めます。</p><p class="sk-jin"><b>人件費　20%の増加</b>は、${bun(H.text(s3.blocks.find(b => /閾値に届かなくても/.test(b.html || '')).html)).slice(-1)[0]}</p>`, chu: '閾値と3つの例は、説明のための数値です。' }) + js('shikii'),
      nakami(p, H, s3)];
  },

  // ───────── 親会社と子会社の残高が合わないとき ─────────
  'intercompany-balances': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), f1 = miru(s1.blocks, 'faq'), uchi = f1.items[2], [nm, nj, nz] = uchi.a[1].items, s2 = s('s2'), P2 = s2.blocks.filter(b => b.type === 'p'), mt = miru(s2.blocks, 'dl', 'matches'), s3 = s('s3'), f3 = miru(s3.blocks, 'faq'), tz = f3.items[0], s4 = s('s4'), s5 = s('s5');
    const G = SEIKYU.map(([n, k]) => [n, k]), M = SEIKYU.filter(x => x[2]).map(([n, k]) => [n, k]), kei = L => L.reduce((a, x) => a + x[1], 0), en = n => n.toLocaleString('ja-JP'), hari = L => L.map(([n, k]) => `${n}　${en(k)}`).join('\n'), nokori = SEIKYU.filter(x => !x[2]);
    const pt = i => H.text(i); const Han = { more: H.text(P2[1].html), tsuki: H.text(s3.blocks.filter(b => b.type === 'p')[1].html), nai: bun(pt(f3.items[1].a[0].html))[1], mada: pt(P2[0].html) };
    const [k1, k2] = [nm, nj].map(i => H.text(i.dt).split(/\s+/)[0]);
    const nk = ([n, k], i) => `<li data-shu="g" data-no="${n}" data-kin="${k}"><p class="sg-no"><b class="su">${n}</b><span class="su">${en(k)}円</span><small>親会社の明細にだけある</small></p><div class="sg-toi"><fieldset><legend>子会社の元帳に、期末の残高は</legend>${[['aru', 'ある'], ['nai', 'ない'], ['', 'まだ']].map(([v, t]) => `<label><input type="radio" name="sg-m${i}" value="${v}"${(i ? 'nai' : 'aru') === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><fieldset><legend>計上した月は、両社で</legend>${[['onaji', '同じ'], ['chigau', 'ちがう'], ['', 'まだ']].map(([v, t]) => `<label><input type="radio" name="sg-t${i}" value="${v}"${(i ? 'chigau' : 'onaji') === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset></div><p class="sg-han" aria-live="polite"><b>${i ? k2 : k1}</b>${i ? Han.tsuki : Han.more}</p></li>`;
    return [hajimeni(p, H, { tsuzuki: 1 }),
      yoko(p, H, s1, f1.items.slice(0, 2), { mae: [s1.blocks[0]] }),
      setsu(H, null, 'y-uchi', `<div class="re-atama"><h3 class="re-dai">${H.dai(uchi.q, uchi.kire)}</h3>${H.block(uchi.a[0])}</div><dl class="uc sumi">${[nm, nj, nz].map((i, n) => { const [a, b] = H.text(i.dt).split(/\s+/); return `<div class="uc-${n}"${n < 2 ? ` style="--f:${[12, 6][n]}"` : ''}>${n < 2 ? hk('g') : ''}<dt>${a}<span class="vh">　</span><b class="n2 su">${b.replace('万円', '<small>万円</small>')}</b></dt><dd>${i.dd}</dd></div>`; }).join('')}</dl><div class="re-ato">${H.block(miru(s1.blocks, 'links', 'end'))}</div>`, { tag: 'div', awaseru: true }),
      dogu(H, { id: 'dougu', cls: 'y-sg', dai: '2枚の明細を照らし合わせる', soe: '<p>請求書番号と金額が同じ行は消え、合わない行だけが残ります。入力した明細は、この画面の中だけで計算します。</p>',
        naka: `<div class="sg-ran" data-han='${H.attr(JSON.stringify({ ...Han, k1, k2 }))}'><div class="sg-r g sumi">${hk('g')}<p class="sg-rh"><label for="sg-g">親会社の買掛金</label><output for="sg-g" class="su">${en(kei(G))}円</output></p><textarea id="sg-g" rows="11" spellcheck="false">${hari(G)}</textarea></div><div class="sg-r m sumi">${hk('m')}<p class="sg-rh"><label for="sg-m">子会社の売掛金</label><output for="sg-m" class="su">${en(kei(M))}円</output></p><textarea id="sg-m" rows="11" spellcheck="false">${hari(M)}</textarea></div></div>
<p class="sg-osu"><button type="button" class="shizuka" data-sg-kara hidden>見本を消して、明細を貼る</button><button type="button" class="shizuka" data-sg-mihon hidden>見本に戻す</button></p>
<div class="sg-kekka"><p class="sg-dai" aria-live="polite"><b class="su">${M.length}件</b>が合い、<b class="su">${nokori.length}件</b>が残りました。差額は<b class="su">${en(kei(G) - kei(M))}円</b>です。</p><div class="sg-obi sumi" aria-hidden="true">${nokori.map(([n, k], i) => `<span style="--f:${k}" data-wake>${hk('g') + hk('m')}<b>${n}</b><small>${i ? k2 : k1}</small></span>`).join('')}</div><ol class="sg-n">${nokori.map(nk).join('')}</ol></div>`,
        kekka: `<p class="dg-dai2">説明できない差は、<b class="su">0円</b>です。</p><p>${k1}　120,000円、${k2}　60,000円。</p>`, utsusu: '残った行と、尋ねることをコピー', chu: 'はじめに入っているのは、架空の例です。金額が同じでも、ほかの条件が合っているとは限りません。' }) + '<script defer src="js/shogo.js"></script>' + js('shogo'),
      men(p, H, s2, H.block(P2[0])),
      setsu(H, null, 'y-mt', `<dl class="mt" role="group" aria-label="${H.attr(mt.alt)}">${mt.items.map((i, n) => `<div class="mt-${n}${n === 1 ? '' : ' sumi'}">${n === 1 ? '' : hk(n ? 'm' : 'g')}<dt>${H.nb(i.dt)}</dt><dd class="j1">${H.nb(i.dd)}</dd></div>`).join('')}</dl><div class="re-ato">${H.block(P2[1])}</div>`, { tag: 'div', awaseru: true }),
      men(p, H, {}, H.blocks(nuki(s2.blocks, P2[0], P2[1], mt)), { cls: 'tsuzuki' }),
      men(p, H, s3, H.block(s3.blocks[0])),
      setsu(H, null, 'y-tazu', `<div class="re-atama"><h3 class="re-dai">${H.dai(tz.q, tz.kire)}</h3>${H.block(tz.a[0])}</div>`, { tag: 'div' }),
      `<div class="y-ba y-hiki tz" data-awaseru><div class="hi-a sumi">${hk('m')}<h4 class="tz-h">${tz.a[1].items[0].dt}</h4><p class="tz-p">${H.nb(tz.a[1].items[0].dd)}</p></div><div class="hi-b sumi">${hk('g')}<h4 class="tz-h">${tz.a[1].items[1].dt}</h4><p class="tz-p">${H.nb(tz.a[1].items[1].dd)}</p></div></div>`,
      men(p, H, {}, H.blocks([{ ...f3, items: [f3.items[1]] }, ...s3.blocks.slice(2)]), { cls: 'tsuzuki' }),
      nakami(p, H, s4), nakami(p, H, s5), tenken(p, H, s('self-check'))];
  },
  // ───────── 子会社の決算と内部統制は、どこから確かめるか ─────────
  'subsidiary-closing': (p, H) => {
    const s = id => S(p, id), s1 = s('s1'), f1 = miru(s1.blocks, 'faq'), s2 = s('s2'), P2 = s2.blocks.filter(b => b.type === 'p'), f2 = miru(s2.blocks, 'faq'), s3 = s('s3'), s4 = s('s4'), fm = miru(s4.blocks, 'figure'), [cz, cg] = fm.blocks[0].items, le = fm.blocks[1].items, s5 = s('s5'), f5 = miru(s5.blocks, 'faq');
    const R = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5], NA = [...'ABCDEFGH'].map(x => x + '社'), JI = ['人やシステムが変わった', H.text(p.hero.figure.blocks[1].html), '長期間、評価範囲外'], jun = [0, 7, 1, 2, 3, 4, 5, 6], KM = f2.items.map(i => H.text(i.q).replace(/^\d+\.\s*/, ''));
    // 評価範囲：上の列＝全社的、下の列＝業務プロセス。両方に入る会社だけが白い
    const r10 = [15, 13.5, 12, 10.5, 9.5, 8.6, 7.8, 7, 6.2, 5.2], c10 = i => (i + .5) * 1.8, w10 = i => r10[i] / 10, wS = i => r10[i] * 1.06;
    const en = (c, i, y, sy) => hk(c, `--cx:${n2(c10(i) - w10(i) / 2)};--cw:${n2(w10(i))};--cy:${y};--sx:${n2((i % 5) * 19.4 + 11 - wS(i) / 2)};--sw:${n2(wS(i))};--sy:${sy + (i > 4 ? 36 : 0)}`, 'maru ma');
    const ten = zz(H, `<ul class="ma-l">${[cz, cg].map((c, n) => `<li class="ma-${n}">${c.marks.map((m, i) => m === 'off' ? (n ? '' : `<i class="ma-nai" style="--cx:${n2(c10(i))};--cw:${n2(w10(i))};--sx:${(i % 5) * 19.4 + 11};--sw:${n2(wS(i))};--sy:${n * 10 + 30 + (i > 4 ? 36 : 0)}"></i>`) : en(n ? 'm' : 'g', i, n ? 51 : 36, n ? 40 : 30)).join('')}<p class="ma-na"><strong>${H.nb(c.title)}</strong>${c.sub ? `<span>${H.nb(c.sub)}</span>` : ''}</p></li>`).join('')}</ul>
<p class="ma-su" aria-hidden="true"><span>${cz.marks.filter(m => m !== 'off').length}社</span><span>${cg.marks.filter(m => m !== 'off').length}社</span></p>
<ul class="ma-le">${le.map((l, i) => `<li data-i="${i}">${l.html}</li>`).join('')}</ul><figcaption>${H.nb(fm.caption)}</figcaption>`, { id: fm.id, ids: fm.ids, alt: fm.alt, F: 340, sF: 330, cls: 'y-ma' });
    return [hajimeni(p, H, { tsuzuki: 1 }),
      yoko(p, H, s1, f1.items, { mae: s1.blocks.slice(0, 2), ato: [miru(s1.blocks, 'links', 'end')] }),
      dogu(H, { id: 'jun', cls: 'y-jn8', dai: '事情の印を付けて、順番を見る', soe: '<p>見本の8社に、3つの事情の印を付け外しします。上の光が規模の順、下の光が確かめる順です。</p>',
        naka: `<div class="j8" data-j8="${H.attr(JSON.stringify({ r: R, na: NA, ji: JI, km: KM }))}"><div class="j8-e" aria-hidden="true">${R.map((r, i) => hk('g', `--i:${i};--q:${n2(r / 15)}`, 'maru')).join('')}${jun.map((k, i) => hk('m', `--i:${i};--q:${n2(R[k] / 15)}`, 'maru')).join('')}<svg viewBox="0 0 800 100" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="${jun.map((k, i) => `M${k * 100 + 50} 0L${i * 100 + 50} 100`).join('')}"/></svg>${jun.map((k, i) => `<b style="--i:${i}" data-k="${k}">${NA[k]}</b>`).join('')}</div>
<table class="j8-h"><caption class="vh">8社に付ける、3つの事情の印</caption><thead><tr><th scope="col">規模の順</th>${NA.map(n => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${JI.map((j, y) => `<tr><th scope="row">${H.nb(j)}</th>${NA.map((n, x) => `<td><label><input type="checkbox" data-x="${x}" data-y="${y}" aria-label="${n}　${j}"${x === 7 && y === 1 ? ' checked' : ''}><i></i></label></td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
        kekka: `<p class="dg-dai2">確かめる順は、<b>${jun.map(k => NA[k]).join('、')}</b>です。</p><p>H社　${JI[1]}</p><p>子会社と一緒に確かめるのは、${KM.join('、')}の5項目です。</p>`, utsusu: 'この順番をコピー', chu: '並びは、説明のための例です。いちばん大きい会社は先頭のままにして、印の付いた会社を規模の順で次に置きます。' }) + js('jun'),
      setsu(H, s2, 'y-dan3', `<div class="tq-atama">${midashi(H, s2)}<div class="tq-lead">${H.block(P2[0])}</div></div><div class="d3 sumi">${hk('g') + hk('m')}<ol>${P2.slice(1, 4).map(b => { const t = /^(.{2,4}?、)/.exec(b.html)[1]; return `<li><p><span class="d3-m">${t}</span>${b.html.slice(t.length)}</p></li>`; }).join('')}</ol></div>`, { awaseru: true }),
      toi2(p, H, { id: 's2b' }, { B: [P2[4], ...nuki(s2.blocks, ...P2)] }).replace(' id="s2b" data-setsu', '').replace(/<dl class="b-dl r-matches">[\s\S]*?<\/dl>/, x => `<div role="group" aria-label="${f2.items[2].a[1].alt}">${x}</div>`),
      nakami(p, H, s3),
      men(p, H, s4, H.block(s4.blocks[0])), setsu(H, null, 'y-maba', ten, { tag: 'div', awaseru: true }), men(p, H, {}, H.blocks(nuki(s4.blocks, s4.blocks[0], fm)), { cls: 'tsuzuki' }),
      setsu(H, s5, 'y-yaku', `<div class="tq-atama">${midashi(H, s5)}</div><div class="yk2">${f5.items.slice(0, 2).map((i, n) => `<div class="sumi">${hk(n ? 'm' : 'g')}<h3>${H.dai(i.q, i.kire)}</h3><p class="yk2-s">${H.nb(i.sub)}</p>${H.blocks(i.a)}</div>`).join('')}</div><div class="yk2-c"><h3 class="re-dai">${H.dai(f5.items[2].q)}</h3><p class="yk2-s">${H.nb(f5.items[2].sub)}</p>${H.blocks(f5.items[2].a)}${moto(p, H, 's5')}</div>`, { awaseru: true }),
      nakami(p, H, s('s6')), tenken(p, H, s('self-check'))];
  },
};

const hon2 = { ...honbun, ...honbun2 };
export const kiji = Object.fromEntries(Object.keys(kao).map(n => [n, (p, H, E) => kao[n](p, H) + hon(p, H, ...(hon2[n] ? hon2[n](p, H, E) : [hajimeni(p, H), ...p.sections.map(x => nakami(p, H, x))]))]));
