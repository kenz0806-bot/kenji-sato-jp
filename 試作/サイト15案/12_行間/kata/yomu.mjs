// 下層の型（読む側の16ページ）。骨は tsumi.mjs。行（黒い平たい字）と行間だけで、ページごとに組む
import * as T from './tsumi.mjs';
export const css = ['css/yomu.css'], js = ['js/yomu.js'];
const L = x => x || [];

// ── 太い字の行。SVG の中で組み、縦横の比を保ったまま、行の高さと幅に入る大きさになる ──
const haba = s => [...s].reduce((a, c) => a + (/[A-Z&%]/.test(c) ? 78 : /[0-9a-z]/.test(c) ? 64 : /[ -~]/.test(c) ? 40 : 100), 0);
const ji = (H, dan, c = '') => `<svg class="g${c && ' ' + c}" viewBox="0 0 ${Math.max(...dan.map(haba))} ${dan.length * 142}" preserveAspectRatio="xMinYMid" aria-hidden="true" focusable="false">${dan.map((t, i) => `<text y="${i * 142 + 108}">${H.esc(t)}</text>`).join('')}</svg>`;
// pc / sp は1段の字数。広い画面と狭い画面で段の割り方を変える
const futa = (H, s, pc = 99, sp = 99, kire) => {
  const w = n => n > 90 ? [H.text(s)] : T.dan(H, s, n, kire), a = w(pc), b = w(sp);
  return a.join('|') === b.join('|') ? ji(H, a) : ji(H, a, 'pc') + ji(H, b, 'sp');
};
// 行。h は高さの割合。行き先があればリンクになる
const gyo = (H, s, h, o = {}) => `<${o.href ? 'a' : 'div'}${H.at({ class: ['gy', o.c].filter(Boolean).join(' '), href: o.href, style: `--h:${h}`, 'data-k': o.k, 'data-au': o.au, id: o.id })}>${futa(H, s, o.pc, o.sp, o.kire)}<span class="vh">${o.yomi || H.esc(H.text(s))}</span></${o.href ? 'a' : 'div'}>`;
const ki = (h, html, c = '') => `<div class="ki${c && ' ' + c}" style="--h:${h}"><div class="ki-n">${html}</div></div>`;
const fu = (s, c = '') => `<p class="fu${c && ' ' + c}">${s}</p>`;
const dai = (H, s) => `<p class="dai">${H.dai(s)}</p>`;
const zu = p => p.hero.figure, zuAt = (p, H, c) => H.at({ class: c, id: zu(p).id, 'aria-label': zu(p).alt });
const hon = n => `<script>document.documentElement.style.setProperty('--n',${n})</script>`;
const h1 = (p, H) => `<div class="y-dai">${H.dai1(p)}</div>`;
const chu = b => b.caption ? `<figcaption>${b.caption}</figcaption>` : '';

// ── 最初の画面。ページの中身の数と題から、1枚ずつ組む ──
const TEN = [9.6, 8.2, 6.9, 5.8, 4.9, 4, 3.2, 2.3];                    // 8つの会社の規模（丸の直径）
const narabe = (s, aki) => { const o = []; let x = 0; for (const d of s) { o.push(+(x + d / 2).toFixed(2)); x += d + aki; } return o; };
const E = {
  'close-faster': (p, H) => `<div class="e e-cf">${h1(p, H)}
<div class="co e-ue">${fu('期末前に整理する')}${[['期末前の検討', 'policy', 'a'], ['日程と分担', 'timing', 'b'], ['様式の統一', 'format', 'c'], ['自動化', 'automation', 'd']].map(([t, i, k]) => gyo(H, t, 1, { href: '#closing-' + i, k })).join('')}</div>
<p class="e-jiku"><b>期末</b></p>
<div class="co e-sita">${[['完成後の修正', 'a'], ['資料の受領待ち', 'b'], ['業務の集中', 'b'], ['作業時間', 'c']].map(([t, k]) => gyo(H, t, 1, { href: '#outline-figure', k })).join('')}${fu('期末のあとに残る')}</div>
${ki(1, `<p>期末のあとの決算作業は、テスト問題を解くようなものです。</p>${dai(H, 'そこまでの準備で、勝負はついています。')}`)}</div>`,

  'closing-outsourcing': (p, H) => `<div class="e e-co">${h1(p, H)}
<figure${zuAt(p, H, 'co')}>${fu('会社')}${gyo(H, '元資料を渡す', 74, { href: '#s1' })}
<div class="ire" style="--h:112">${fu('委託先')}${gyo(H, '検討と案づくり', 1, { href: '#s3' })}</div>
${fu('会社')}${gyo(H, '確かめて、会計処理を決める', 94, { href: '#s2', sp: 8 })}
${ki(104, dai(H, p.hensyu.shuyaku))}
${gyo(H, '監査法人へ説明する', 56)}</figure></div>`,

  'consolidation-package': (p, H) => `<div class="e e-cp">${h1(p, H)}
<div class="co e-hi">${fu('<b>率</b><span class="nb">残高　</span><span class="nb">100万円 → 20万円</span>')}${gyo(H, '80%', 80)}${fu('<span class="nb">売上　</span><span class="nb">100億円 → 103億円</span>')}${gyo(H, '3%', 3)}</div>
<div class="co e-mi">${fu('<b>金額</b>残高　80万円')}${gyo(H, '80万円', .8, { c: 'sen1' })}${ki(118, dai(H, p.hensyu.shuyaku) + '<p>増減の理由を書いてもらう基準です。</p>')}${gyo(H, '3億円', 300)}${fu('売上　<span class="nb">理由を書いてもらう</span>')}</div></div>`,

  'intercompany-balances': (p, H) => `<div class="e e-ib">${h1(p, H)}
<figure${zuAt(p, H, 'e-f')}><div class="co e-hi">${fu('親会社の買掛金')}${gyo(H, '128万円', 128)}</div>
<div class="co e-mi">${fu('子会社が報告した売掛金')}${gyo(H, '110万円', 110)}<div class="ki" style="--h:18"></div></div>
<p class="e-bun"><span class="ki-n">${H.dai(p.hensyu.shuyaku)}</span></p>
<p class="e-uchi"><span>差額　<b>18万円</b></span><span>集計漏れ　<b>12万円</b></span><span>計上時期の違い　<b>6万円</b></span></p>${chu(zu(p))}</figure></div>`,

  'subsidiary-closing': (p, H) => {
    const jun = [0, 7, 1, 2, 3, 4, 5, 6], a = narabe(TEN, 6), b0 = narabe(jun.map(i => TEN[i]), 6), b = TEN.map((_, i) => b0[jun.indexOf(i)]);
    const S = TEN.map(d => +(d * 1.42).toFixed(2)), as = narabe(S, 3.8), bs0 = narabe(jun.map(i => S[i]), 3.8), bs = TEN.map((_, i) => bs0[jun.indexOf(i)]);   // 狭い画面では丸を大きく、あいだを詰める
    const ten = (x, y, xs, ys) => TEN.map((d, i) => `<i class="ten${i === 7 ? ' ten-mae' : ''}" style="--d:${d};--x:${x[i]};--x0:${y[i]};--xs:${xs[i]};--ys:${ys[i]}"></i>`).join('');
    return `<div class="e e-sc">${h1(p, H)}<figure${zuAt(p, H, 'co')}>${fu('規模の順')}<div class="tn" style="--h:100">${ten(a, a, as, as)}</div>
${ki(104, dai(H, p.hensyu.shuyaku))}
<div class="tn tn-b" style="--h:100">${ten(b, a, bs, as)}</div>${fu('確かめる順')}<p class="fu e-wake">起票と承認が同じ人で、<span class="nb">ほかの人の確認なし</span></p>${chu(zu(p))}</figure></div>`;
  },

  'accounting-changes-2027': (p, H) => `<div class="e e-ac">${h1(p, H)}
<figure${zuAt(p, H, 'e-f')} data-dg="tsuki"><p class="e-tsuki" data-js><label for="tsuki">決算月</label><select id="tsuki">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></p>
<div class="ac-hi">${fu('期首')}${gyo(H, '2027年4月1日', 1, { c: 'js-ki' })}</div>
<div class="ac-n"><div class="co">${fu('<b>決定</b>')}${gyo(H, '新リース会計基準', 1, { href: '#s2' })}${gyo(H, '後発事象の会計基準', 1, { href: '#s3' })}</div>
<div class="co ac-an">${fu('<b>案</b><span class="nb">2027年4月1日に</span><span class="nb">施行の予定</span>')}${gyo(H, '確認書への「開示統制・手続」の追加', 1, { href: '#s4', c: 'uro', pc: 9, sp: 9 })}</div></div>
<div class="ki"><div class="ki-n">${dai(H, zu(p).title)}</div></div>
<div class="ac-hi">${fu('年度末')}${gyo(H, '2028年3月31日', 1, { c: 'js-mt' })}</div>
<div class="ac-n ac-n2"><div class="co ac-an">${fu('<b>案</b>')}${gyo(H, '継続企業の会計基準', 1, { href: '#s4', c: 'uro' })}</div></div>
<figcaption><span class="js-chu">3月決算の会社の、2028年3月期の場合。早期適用を除きます。2026年12月16日の時点。</span></figcaption></figure></div>`,

  'jsox-guide': (p, H) => `<div class="e e-jg">${h1(p, H)}
<figure${zuAt(p, H, 'co')}>${gyo(H, '評価範囲の決定', 84, { href: '#scope' })}
${ki(120, dai(H, p.hensyu.shuyaku) + '<p>まず、経営者が財務報告への影響を考え、評価範囲を決めます。</p>')}
<div class="jg-n" style="--h:250"><div class="co">${[['文書化', 'documentation'], ['整備状況の評価', 'design'], ['運用状況の評価', 'operation'], ['不備の是正', 'remediation'], ['内部統制報告書', 'report']].map(([t, i]) => gyo(H, t, 1, { href: '#' + i })).join('')}</div>
<div class="jg-soto"><p>いまある資料を利用し、補う</p><p>評価の対象にならない業務</p></div></div></figure></div>`,

  'jsox-outsourcing': (p, H) => `<div class="e e-jo">${h1(p, H)}
<figure${zuAt(p, H, 'co')}>${fu('経営者')}${gyo(H, '評価範囲を決める', 54, { href: '#s4' })}
<div class="jo-n" style="--h:88"><p class="fu">資料と記録を渡す</p><div class="co">${fu('外部の専門家')}${gyo(H, '文書化と、評価作業の一部', 1, { href: '#s1', sp: 8 })}</div><p class="fu">報告を受ける</p></div>
${gyo(H, '証拠として使えるかを判断', 60, { href: '#s2' })}
${ki(104, '<p>J-SOXの評価作業の一部は外部に委託できます。</p>' + dai(H, p.hensyu.shuyaku))}
${gyo(H, '最終的な責任', 150, { href: '#s1' })}</figure></div>`,

  'ipo-audit-prep': (p, H) => `<div class="e e-ia">${h1(p, H)}
<figure${zuAt(p, H, 'co')} data-dg="ki">
${ki(118, dai(H, p.hensyu.shuyaku), 'ia-ki')}<span class="fu ia-k0">N-3期</span>
<div class="ia-hi"><p class="ia-kai"><span>N-2期の開始日</span><b class="js-kaishi">2027年4月1日</b><span class="ia-soe" role="status"></span></p><p class="ia-in" data-js><span><label for="ki-m">決算月</label><select id="ki-m">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></span><span><label for="ki-y">上場を申請する期</label><select id="ki-y"><option value="2030">2030年3月期</option></select></span></p></div>
<div class="ia-n" style="--h:88">${gyo(H, 'N-2期', 1)}<p class="ia-hi2 js-n2">2027年4月1日〜2028年3月31日</p></div>
<div class="ia-n" style="--h:88">${gyo(H, 'N-1期', 1)}<p class="ia-hi2 js-n1">2028年4月1日〜2029年3月31日</p></div>
<p class="fu ia-futa">監査証明が必要な2期</p>
<div class="ia-n" style="--h:52">${gyo(H, 'N期', 1, { c: 'uro' })}<p class="ia-hi2"><span class="nb">上場を申請する期</span> <span class="js-n0">2029年4月1日〜2030年3月31日</span></p></div></figure></div>`,

  'ipo-internal-control': (p, H) => `<div class="e e-ii">${h1(p, H)}
<figure${zuAt(p, H, 'co')}><p class="fu ii-ima">いまの流れ</p>${['契約書', '納品の記録', '請求書', '入金の記録'].map((t, i) => gyo(H, t, 62, { href: '#s1', c: 'dan' + i })).join('')}
${ki(118, dai(H, p.hensyu.shuyaku) + '<p>いまの流れを確かめることから始まります。</p>')}
${gyo(H, '論点の一覧', 46, { href: '#s4' })}${gyo(H, '規程・3点セット', 9)}${fu('規程・3点セット', 'ii-ato')}</figure></div>`,

  'sample-closing': (p, H) => {
    const d = p.sections[0].blocks[0].items;
    return `<div class="e e-sk">${h1(p, H)}<div class="sk-lead">${H.lead(p)}</div>
<ol class="sk-n" aria-label="主な日と担当">${d.map((x, i) => { const n = d[i + 1], a = n ? n.day - x.day : 0; return `<li class="sk-g${x.main ? ' sk-main' : ''}" style="--a:${a}"><div class="gy">${futa(H, x.title)}<span class="vh">${x.title}</span></div><p class="sk-hi"><b>${x.time}</b><span>${x.sub}</span>${x.tag ? `<span>${x.tag}</span>` : ''}</p>${n ? `<div class="sk-a${n.main ? ' ki' : ''}">${n.main ? `<div class="ki-n">${dai(H, p.hensyu.shuyaku)}</div>` : ''}<span class="sk-d">${a}日</span></div>` : ''}</li>`; }).join('')}</ol></div>`;
  },

  'sample-jsox': (p, H) => {
    const f = p.sections[2].blocks.find(b => b.role === 'issue').items, W = { high: 74, mid: 46, low: 26 };
    return `<div class="e e-sj"><div class="sj-ue">${h1(p, H)}<div class="sj-lead">${H.lead(p)}</div></div><div class="co">${f.map((x, i) => gyo(H, x.q, W[x.level], { href: W[x.level] > 70 ? '#' + x.id : undefined, au: x.no, c: 'lv-' + x.level }) + (i === 3 ? ki(136, `<p>決算整理仕訳の確認と棚卸資産の評価減の承認は、行っていると担当者から伺いました。</p>${dai(H, p.hensyu.shuyaku)}`) : '')).join('')}</div></div>`;
  },
};

// 最初の画面のあとの、導入。左の余白に書いた人、右に「この記事で分かること」
const hajime = (p, H, zuAto = '') => {
  const l = L(p.hero.lead), t = l.filter(b => b.role === 'take'), h = l.filter(b => b.role !== 'take');
  return `<div class="hj"><div class="hj-hito">${H.chosha(p)}</div>${t.length ? `<div class="hj-take">${H.blocks(t)}</div>` : ''}${h.length ? `<div class="hj-lead">${H.blocks(h)}</div>` : ''}${zuAto}</div>`;
};

// ── 開け閉めの壁。閉じていると大きな黒い行、1つ開くとほかがつぶれる。全体の高さは変わらない ──
let naka = 0;   // いま、開いた中を書いているか
const uchi = f => { naka++; try { return f(); } finally { naka--; } };
const kabe = (H, it, o = {}) => `<div${H.at({ class: ['w zen', o.c].filter(Boolean).join(' '), id: o.id, 'data-w': true, role: o.alt ? 'group' : undefined, 'aria-label': o.alt })}>${it.map(i => `<details${H.at({ class: 'w-t' + (i.c ? ' ' + i.c : ''), id: i.id, style: `--j:${i.ryou || 1}` })}>${`<summary class="w-s">${i.ko ? `<span class="w-ko">${i.ko}</span>` : ''}<span class="w-g">${futa(H, i.dai, i.pc || 26, i.sp || 11, i.kire)}</span><span class="vh">${H.esc(H.text(i.dai))}</span>${i.sub ? `<span class="w-sub">${i.sub}</span>` : ''}</summary>`}<div class="w-a"><div class="w-oku">${H.mado(i.ids)}${i.naka}</div></div></details>`).join('\n')}</div>`;

// 行間の注。左の余白に黒い線、その太さは、畳んである字の数
const sen = (H, it, o = {}) => `<div${H.at({ class: ['ch zen', o.c].filter(Boolean).join(' '), id: o.id })}>${it.map(i => `<details${H.at({ class: 't chu', id: i.id, style: `--j:${Math.min(17, 3 + i.ryou / 46).toFixed(1)}` })}><summary><i class="ch-b" aria-hidden="true"></i><span class="ch-t"><span class="t-toi">${H.dai(i.dai, i.kire)}</span>${i.sub ? `<span class="t-soe">${i.sub}</span>` : ''}</span></summary>\n<div class="t-naka chu-naka">${H.mado(i.ids)}${i.naka}</div></details>`).join('\n')}</div>`;

// 行と、その下の言葉（開けたままの行間）
const narabi = (H, it, o = {}) => `<div class="nr zen${o.c ? ' ' + o.c : ''}">${it.map(i => `<div${H.at({ class: 'nr-t', id: i.id })}><div class="nr-g">${futa(H, i.dai, 99, i.sp || 99)}<strong class="vh">${i.dai}</strong></div><div class="nr-a">${i.naka}</div></div>`).join('')}</div>`;

// ── 図 ──
const F = {
  kimatsu: (b, H) => `<figure class="b-zu zen f-km" aria-label="${H.attr(b.alt)}"><p class="z-dai">${H.dai(b.title, b.kire)}</p>
<div class="km"><div class="km-ue"><div class="gy" style="--h:1">${ji(H, ['期末前に整理する'])}</div><span class="vh">期末前に整理する</span></div><p class="e-jiku"><b>期末</b></p><div class="km-a"><div class="gy" style="--h:1">${futa(H, '期末のあとに残る', 99, 99)}</div><span class="vh">期末のあとに残る</span></div><div class="km-b"></div></div>${chu(b)}</figure>`,

  f4: (b, H) => {
    const D = b.blocks[0].items.map(i => i.html), S = b.blocks[1].items, HI = ['2027-04-13', '2027-04-13', '2027-04-15', '2027-04-16', '2027-04-16'], N = [0, 2, 1, 0];
    return `<figure class="b-zu zen f-f4" id="${b.id}" aria-label="${H.attr(b.alt)}" data-dg="hi"><div class="vh">${b.html}</div><p class="dg-fu"><b>前回の決算の、1つの資料の日付</b><span class="js-rei">架空の例</span></p>
<div class="hi">${D.map((t, i) => `<div class="hi-g">${`<span class="hi-ji" data-i="${i}">${ji(H, [t])}</span><label class="hi-in"><span class="vh">${t}</span><input type="date" value="${HI[i]}" data-i="${i}" required></label>`}</div>${S[i] ? `<div class="hi-a hi-${S[i].state}${N[i] === 2 ? ' ki' : ''}" style="--d:${N[i]}"><span class="hi-na">${S[i].html}</span><b class="hi-d">${N[i]}日</b></div>` : ''}`).join('')}</div>
<div class="dg-kekka" role="status"><p class="dai js-naga">いちばん長いのは、「業務の集中」の2日です。</p><p class="js-kae">最初に変えること：期末の前に行える作業を前倒しし、残りの日程と分担を見直します。</p></div>${ashi('hi')}
<figcaption>${b.caption}</figcaption></figure>`;
  },

  variance: (b, H) => { const en = (r, t, k) => `<div class="va-e"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="${r.toFixed(1)}"/></svg><p><b>${t}</b><span>${k}</span></p></div>`;
    return `<figure class="b-zu hiro f-va" aria-label="率と金額の大きさ"><div class="va"><p class="va-na">率</p>${en(106, '80%', '残高')}${en(106 * Math.sqrt(3 / 80), '3%', '売上')}<p class="va-na">金額</p>${en(106 * Math.sqrt(.8 / 300), '80万円', '残高')}${en(106, '3億円', '売上')}</div>${chu(b)}</figure>`; },

  fm: (b, H) => { const S = [10, 8.8, 7.7, 6.8, 6, 5.3, 4.6, 4, 3.4, 2.8], c = b.blocks[0].items;
    return `<figure class="b-zu zen f-fm" aria-label="${H.attr(b.alt)}">${c.map(x => `<div class="fm-g"><p class="fm-na"><strong>${H.dai(x.title)}</strong>${x.sub ? `<span>${x.sub}</span>` : ''}</p><div class="fm-n">${x.marks.map((m, i) => `<i class="ten3 m-${m}" style="--d:${S[i]}"></i>`).join('')}</div></div>`).join('')}<ul class="fm-r">${b.blocks[1].items.map(i => `<li><i class="ten3 m-${i.mark}" style="--d:2"></i>${i.html}</li>`).join('')}</ul>${chu(b)}</figure>`; },

  f3: (b, H) => { const s = b.blocks[0].items.map(i => i.html); return `<figure class="b-zu zen f-f3" aria-label="${H.attr(b.alt)}"><div class="vh">${b.html}</div><div class="f3" aria-hidden="true"><div class="gy">${futa(H, s[0], 99, 4)}<span class="vh">${s[0]}</span></div><div class="gy">${futa(H, s[1], 7, 7)}<span class="vh">${s[1]}</span></div><div class="gy uro">${futa(H, s[2], 6, 99)}<span class="vh">${s[2]}</span></div><p class="ki"><span class="ki-n">${b.blocks[1].html}</span></p></div>${chu(b)}</figure>`; },

  f2: (b, H) => { const c = b.blocks[0].items, t = c.map(x => x.title); return `<figure class="b-zu zen f-f2" aria-label="${H.attr(b.alt)}"><div class="vh">${b.html}</div><div class="f2" aria-hidden="true"><p class="f2-hi f2-0">決算日</p><p class="f2-hi f2-1">確認日</p><p class="f2-hi f2-2">公表の承認日</p><div class="gy f2-a">${futa(H, t[0], 99, 5)}<span class="vh">${t[0]}</span></div><div class="ki f2-k"><span class="ki-n">確認日の後、<span class="nb">公表の承認日まで</span></span></div><div class="gy f2-b">${futa(H, t[1], 99, 8)}<span class="vh">${t[1]}</span></div></div>${chu(b)}</figure>`; },
};
// 道具の足。結果の文を、お問い合わせへ渡す・写す
const ashi = (id, t = 'この内容で相談する') => `<div class="dg-ashi" data-js><a class="oshi" href="contact.html#form" data-okuru-kara="#okuru-${id}">${t}</a><button type="button" class="dg-utsu" data-utsu="#okuru-${id}">文をコピー</button><p class="dg-shi" role="status"></p><textarea class="dg-bun" id="okuru-${id}" rows="3" aria-label="お問い合わせに入る文"></textarea></div>`;

// ── 部品の置きかえ ──
const ryou = (H, x) => H.text(JSON.stringify(x)).replace(/[a-z":{}\[\],#=\/.\\_<>-]/gi, '').length;
export const buhin = {
  ...T.buhin,
  // 行き先だけの段落は、押す所の高さを取る。長い片仮名は途中で折らない
  p: (b, H, moto) => { const t = moto(b).replace(/キャッシュ・フロー/g, '<span class="nb">$&</span>'); return /^<a [^>]*>(?:(?!<\/a>)[\s\S])*<\/a>$/.test(String(b.html).trim()) ? t.replace(/^<p(?: class="([^"]*)")?/, (_, c) => `<p class="${c ? c + ' ' : ''}p-a"`) : t; },
  figure: (b, H, moto) => F[b.moto] ? F[b.moto](b, H) : moto(b),
  faq: (b, H, moto) => {
    const it = b.items.map(i => ({ id: i.id, ids: i.ids, dai: i.q, kire: i.kire, sub: i.sub, ryou: ryou(H, i.a), naka: uchi(() => H.blocks(i.a)) }));
    if (b.role === 'issue') return kabe(H, b.items.map((i, n) => ({ ...it[n], ko: L(i.io).map(o => `${o.k}　<b>${o.v}</b>`).join('') + `　No.${i.no}`, c: 'lv-' + i.level })), { c: 'w-kadai' });
    return (it.length > 3 ? kabe : sen)(H, it, { id: b.id });
  },
  steps: (b, H, moto) => {
    if (b.role === 'map') {
      const it = b.items.map(i => ({ id: i.id, ids: i.ids, dai: i.title, ko: [i.time, i.from && i.from.map(f => `<span>${f}</span>`).join(''), i.group].filter(Boolean).join('　'), ryou: ryou(H, i.blocks), naka: uchi(() => H.blocks(i.blocks)) }));
      return `${b.head ? `<p class="vh">${b.head.map(h => h.t).join(' ')}</p>` : ''}${kabe(H, it, { c: 'w-dan' + (b.items[0].from ? ' w-kara' : ''), alt: b.alt })}${b.caption ? `<p class="b-chu w-chu">${b.caption}</p>` : ''}`;
    }
    if (b.role === 'flow') return `<figure class="zen f-fl" aria-label="${H.attr(b.alt)}">${narabi(H, b.items.map(i => ({ dai: i.title, naka: i.html ? `<p>${i.html}</p>` : '' })), { c: 'nr-fl' })}</figure>`;
    return moto(b);
  },
  compare: (b, H, moto) => b.role === 'pair' ? `<div class="zen" id="${b.id || ''}">${narabi(H, b.items.map(i => ({ dai: i.title, naka: `<p>${i.html}</p>` })), { c: 'nr-pair' })}${b.caption ? `<p class="b-chu w-chu">${b.caption}</p>` : ''}</div>` : moto(b),
  dl: (b, H, moto) => {
    if (b.role === 'matches') {
      const nashi = b.items.some(i => /記載なし/.test(i.dd));
      return `<div class="mt zen${nashi ? ' mt-nashi' : ''}" role="group" aria-label="${H.attr(b.alt || '')}">${b.items.map(i => `<div class="mt-g${/なし/.test(i.dd) ? ' ki' : ''}"><div class="mt-a">${futa(H, i.dt, 99, 99)}<span class="vh">${i.dt}</span></div><div class="mt-b">${futa(H, i.dd, 99, 9)}<span class="vh">${i.dd}</span></div></div>`).join('')}</div>`;
    }
    return moto(b).replace('class="b-dl', `class="${naka ? '' : 'hj-dl '}b-dl`);
  },
  source: (b, H, moto) => naka ? moto(b) : sen(H, [{ id: b.id, ids: b.ids, dai: b.label || '出典', ryou: ryou(H, b.html), naka: `<p class="b-shutten">${b.html}</p>` }], { c: 'ch-st' }),
  download: (b, H) => `<div${H.at({ class: 'b-kubari hiro', id: b.id })}>${H.mado(b.ids)}<p class="kb-sub">${b.sub || ''}</p><p class="kb-html">${b.html || ''}</p><p>${H.a(b, b.t)}</p>${b.note ? `<p class="b-chu">${b.note}</p>` : ''}</div>`,
};
// つづく出典は1つにまとめる
const matomeru = bl => { const o = []; for (const b of bl) { const m = o[o.length - 1]; if (b.type === 'source' && m && m.type === 'source' && !b.id && !m.id) o[o.length - 1] = { ...m, html: m.html + '<br>' + b.html }; else o.push(b); } return o; };

// ── 節 ──
const html = s => ({ type: 'html', html: s });
const ireru = (bl, i, ...x) => [...bl.slice(0, i), ...x, ...bl.slice(i)];
// 書くと、その言葉が黒い行になる欄。空の欄は、白い字のまま
const kaku = (H, id, it, o) => `<div class="kk zen" data-dg="kaku" data-id="${id}" data-mae="${H.attr(o.mae)}" data-ato="${H.attr(o.ato)}"><p class="dg-fu"><b>${o.dai}</b>${o.rei ? `<span class="js-rei">${o.rei}</span>` : ''}</p>
${kabe(H, it.map(([ko, v, soe], i) => ({ ko, dai: v || ko, sp: 12, naka: `<label class="kk-in"><span>${ko}</span><input type="text" value="${H.attr(v || '')}" data-ko="${H.attr(ko)}" maxlength="40" autocomplete="off"></label>${soe ? `<p>${soe}</p>` : ''}` })), { c: 'kk-w' })}
<div class="dg-kekka" role="status"><p class="dai js-bun">${o.bun}</p></div>${ashi(id)}</div>`;
const erabu = (na, it, v, o = '') => `<fieldset class="er${o}"><legend>${na}</legend>${it.map(([k, t]) => `<label><input type="radio" name="${na.replace(/\s/g, '')}-${v[0]}" value="${k}"${k === v[1] ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
const X = {   // ページ名 → { 節の id → 部品の並びを直す関数 }
  'closing-outsourcing': { s3: (bl, H) => ireru(bl, 1, html(kaku(H, 'itaku', [['作業', '親子間の残高照合'], ['元資料', '両社の売掛金と買掛金の明細'], ['成果物', '差のある取引の一覧'], ['社内で確認する人', '連結担当者']], { dai: '委託する作業を、1行で書く', rei: '親子間の残高照合の例', mae: 'まだ決まっていないこと：', ato: '書けない作業は、範囲がまだ決まっていません。', bun: '4つとも書けました。作業ごとに、この1行を書きます。' }))) },
  'jsox-outsourcing': { s2: (bl, H) => [...bl, html(kaku(H, 'torikime', [['対象期間', ''], ['どの仕訳から、何件をどう選ぶか', '', '統制の頻度とリスクを踏まえ、抽出件数と選び方の根拠を残す。'], ['報告に書く内容', ''], ['進み具合を確かめる日', '']], { dai: '委託する前の、取り決めを書く', mae: 'まだ決まっていないこと：', ato: '', bun: 'まだ決まっていないこと：対象期間、どの仕訳から何件をどう選ぶか、報告に書く内容、進み具合を確かめる日。' }))] },
  'consolidation-package': { s2: (bl, H, p) => [...bl.slice(0, 6), html(F.variance(p.hero.figure, H)), html(`<div class="ik zen" data-dg="iki"><p class="dg-fu"><b>閾値と、理由を書いてもらう増減</b><span class="js-rei">説明のための数値</span></p>
<div class="ik-n"><div class="ik-g" data-v="30000"><div class="gy">${ji(H, ['売上'])}</div><p><span class="nb">100億円 → </span><span class="nb">103億円</span><b><span class="nb">3億円・</span><span class="nb">3%の増加</span></b></p></div><div class="ik-a ki"><span class="ki-n">増減の理由を書いてもらう</span></div>
<div class="ik-g" data-v="80"><div class="gy">${ji(H, ['残高'])}</div><p><span class="nb">100万円 → </span><span class="nb">20万円</span><b><span class="nb">80万円・</span><span class="nb">80%の減少</span></b></p></div><div class="ik-a toji"><span class="ki-n">増減の理由を書いてもらう</span></div></div>
<p class="ik-in" data-js><label for="ik-r">閾値</label><input id="ik-r" type="range" min="0" max="7" step="1" value="4"><output for="ik-r">1億円</output></p>
<div class="dg-kekka" role="status"><p class="dai js-bun">閾値が1億円なら、理由を書いてもらうのは売上の3億円だけです。</p><p>子会社に説明を求める閾値を決めるのは、貴社です。</p></div>${ashi('iki')}</div>`), ...bl.slice(6)] },
  'intercompany-balances': { s2: (bl, H) => ireru(bl, 3, html(`<div class="sg zen" data-dg="sagaku"><p class="dg-fu"><b>片方だけの請求書を、1件ずつ確かめる</b><span class="js-rei">冒頭の図の18万円</span></p>
<div class="sg-n"><div class="gy sg-ue" style="--h:128">${ji(H, ['親会社の買掛金 128万円'])}<span class="vh">親会社の買掛金 128万円</span></div>
<div class="ki sg-a" style="--h:6"><p class="ki-n"><b>説明できない差</b><span class="js-sa">6万円</span></p></div>
<div class="gy sg-sita" style="--h:110">${ji(H, ['子会社の売掛金 110万円'])}<span class="vh">子会社の売掛金 110万円</span></div></div>
<div class="sg-k">${[['12万円', 12, 'aru'], ['6万円', 6, '']].map(([t, v, a], i) => `<div class="sg-t" data-v="${v}"><p class="sg-na"><b>${t}</b>の請求書<span class="js-na">${a ? '集計漏れ' : 'まだ分からない'}</span></p>${erabu('子会社の元帳に、期末の残高は', [['aru', 'ある'], ['nai', '見当たらない']], [i, a])}${erabu('両社で、計上した月は', [['onaji', '同じ'], ['chigau', '違う']], [i, ''])}</div>`).join('')}</div>
<div class="dg-kekka" role="status"><p class="dai js-bun">説明できない差は、残り6万円です。</p><p class="js-toi">元帳にも残高が見当たらない請求書は、計上した月を両社で比べます。</p><p>会計処理を決めるのは、貴社です。</p></div>${ashi('sagaku')}</div>`)) },
  'subsidiary-closing': { s1: (bl, H) => ireru(bl, 3, html(`<div class="jn8 zen" data-dg="jun"><p class="dg-fu"><b>貴社の子会社で、確かめる順を並べる</b><span class="js-rei">8社の例</span></p>
<ol class="j8">${[1, 8, 2, 3, 4, 5, 6, 7].map(n => `<li data-n="${n}"${n === 8 ? ' class="mae"' : ''}><i class="ten3" style="--d:${(TEN[n - 1] * .62).toFixed(2)}" aria-hidden="true"></i><b>規模が${n}番目の会社</b><span class="j8-q">${['人やシステムが変わった', '起票と承認が同じ人', '長期間、評価範囲外'].map((t, k) => `<label><input type="checkbox" value="${k}"${n === 8 && k === 1 ? ' checked' : ''}><span>${t}</span></label>`).join('')}</span></li>`).join('')}</ol>
<div class="dg-kekka" role="status"><p class="dai js-bun">規模が8番目の会社を、2番目に確かめます。</p><p>並びは、説明のための例です。どの会社から確かめるかを決めるのは、貴社です。</p></div>${ashi('jun')}</div>`)) },
  'jsox-guide': { s3: (bl, H) => [...bl, html(`<div class="zs zen" data-dg="zesei"><p class="dg-fu"><b>不備の是正は、いつ終わるか</b><span class="js-rei">3月決算、報告書の提出が6月17日の例</span></p>
<div class="zs-n"><div class="ki zs-a zs-a0"><span class="ki-n"><b class="js-hi">2月28日</b>に、是正が終わる</span></div><div class="gy zs-1"><span class="zs-hi">3月31日</span>${ji(H, ['期末日'])}<span class="vh">期末日</span></div><div class="zs-a zs-a1"><span class="ki-n"><b class="js-hi">2月28日</b>に、是正が終わる</span></div><div class="gy zs-2"><span class="zs-hi">6月17日</span>${ji(H, ['内部統制報告書の提出日'])}<span class="vh">内部統制報告書の提出日</span></div></div>
<p class="ik-in" data-js><label for="zs-r">是正が終わる日</label><input id="zs-r" type="range" min="0" max="167" step="1" value="58"><output for="zs-r">2月28日</output></p>
<div class="dg-kekka" role="status"><p class="dai js-bun">期末日までに是正されていれば、内部統制は有効と認めることができます。</p><p class="js-soe">不備が見つかることも考えて、是正の期間を計画に入れておきます。</p></div>${ashi('zesei')}</div>`)] },
  'ipo-internal-control': { s1: (bl, H) => ireru(bl, 2, html(`<div class="kr zen" data-dg="kiroku"><p class="dg-fu"><b>1つの取引を選び、4つの記録をたどる</b></p>
<div class="kr-n">${['契約書', '納品の記録', '請求書', '入金の記録'].map((t, i) => `<div class="kr-t"><div class="gy uro">${ji(H, [t])}<span class="vh">${t}</span></div><p class="kr-q">${['記録がある', '承認した記録がある', '行った人と承認した人が別'].map((q, k) => `<label><input type="checkbox" value="${k}" aria-label="${t}：${q}"><span>${q}</span></label>`).join('')}</p></div>`).join('')}</div>
<div class="dg-kekka" role="status"><p class="dai js-bun">4つの記録は、そろっていますか。</p><p class="js-soe">残った所が、論点の一覧のたたき台になります。</p></div>${ashi('kiroku')}</div>`)) },
  'sample-closing': { s3: (bl, H, p) => [html(nittei(H, p, bl[0], bl[1]))], s5: (bl, H) => [bl[0], html(shougou(H, bl[1].items[0]))] },
  'sample-jsox': { s4: (bl, H) => [html(koutei(H, bl[0]))] },
};

// ── 見本の表 ──
// 短い行き先は押す所の高さを取る。（No.3）のかっこは、番号と離さない
const cel = (H, c) => H.mado(c.ids) + c.html.replace(/（(<a [^>]*>[^<]*<\/a>)）/g, '<span class="nb">（$1）</span>').replace(/<a (href="[^"]*"[^>]*)>([^<]{1,8})<\/a>/g, '<a class="nt-m" $1>$2</a>');
// 決算日程表。22の作業を1枚にし、行を押すと、つながる作業の行だけが残って、ほかはつぶれる
const nittei = (H, p, dt, fq) => {
  const TS = { 1: [2], 2: [5], 3: [14, 15], 4: [5], 5: [8], 6: [7, 9], 7: [9], 8: [9, 10], 9: [11, 12], 10: [14, 15], 11: [14, 15], 12: [13], 14: [15], 15: [16], 16: [19], 17: [21], 18: [21] };
  const tb = i => i.a.find(b => b.type === 'table'), tan = ['経理部長', '経理課長', '連結担当', '単体担当', '子会社', '総務部', '監査法人', '監査役会', '取締役会', '製造部', '内部監査室'];
  const hiD = s => { const m = /(\d+)月(\d+)日/.exec(s); return m ? +m[1] * 100 + +m[2] : 0; };
  return `<div class="nt zen" id="hyou" data-dg="nittei"><div class="nt-ue" data-js><p class="nt-e"><label for="nt-t">担当</label><select id="nt-t"><option value="">すべての担当</option>${tan.map(t => `<option>${t}</option>`).join('')}</select></p><p class="nt-e"><label for="nt-j">並べ方</label><select id="nt-j"><option value="no">日程の順</option><option value="tan">担当ごと</option><option value="kae">前期から変えた作業を先に</option></select></p><p class="nt-kazu" role="status">22の作業</p></div>
${fq.items.map((i, k) => { const t = tb(i), hoka = i.a.filter(b => b !== t); return `<section class="nt-k" id="kikan-${k + 1}"><h3 class="nt-h"><span class="nt-dai">${H.dai(i.q, i.kire)}</span><span class="nt-soe">${i.sub}　${i.tag}</span></h3>${hoka.length ? `<div class="nt-bun">${H.blocks(hoka)}</div>` : ''}
<table role="table" aria-label="${H.attr(H.text(t.caption) || t.label || i.q)}">${t.caption ? `<caption class="vh">${t.caption}</caption>` : ''}<thead role="rowgroup"><tr role="row">${t.head.map(h => `<th scope="col" role="columnheader">${h.html}</th>`).join('')}</tr></thead><tbody role="rowgroup">${t.rows.map((r, n) => { const id = L(t.rowIds)[n], no = +H.text(r[0].html), x = r.map(c => cel(H, c)); return `<tr role="row" id="${id}" data-no="${no}" data-tugi="${(TS[no] || []).join(',')}" data-tan="${H.attr(H.text(r[3].html))}" data-kae="${/変更なし/.test(H.text(r[5].html)) ? '' : 1}" data-hi="${hiD(H.text(r[2].html))}"><th scope="row" role="rowheader"><button type="button" aria-expanded="false" aria-label="No.${no}のつながりを見る">${x[0]}</button></th><td class="nt-s" role="cell"><span>${x[1]}</span>${ji(H, [H.text(r[1].html)])}</td><td class="nt-hi" role="cell">${x[2]}</td><td class="nt-tan" role="cell">${x[3]}</td><td class="nt-tsu" role="cell"><small>次に使う作業</small>${x[4]}</td><td class="nt-kae" role="cell"><small>前期からの変更</small><span>${x[5]}</span></td></tr>`; }).join('')}</tbody></table></section>`; }).join('\n')}
<div class="dg-kekka" role="status"><p class="dai js-bun">どの作業が遅れると、どこに届くか。</p><p class="js-soe">つながりは、表の「次に使う作業」のとおりです。日付は動かしません。</p></div>${ashi('nittei', 'この日程について相談する')}</div>`;
};
// 予定日と期限・目安。差の日数を、行間の高さにする
const shougou = (H, i) => {
  const t = i.a.find(b => b.type === 'table'), hoka = i.a.filter(b => b !== t);
  return `<div class="sh zen"><h3 class="nt-h"><span class="nt-dai">${H.dai(i.q, i.kire)}</span></h3><div class="nt-bun">${H.blocks(hoka)}</div><table aria-label="${H.attr(H.text(t.caption) || i.q)}">${t.caption ? `<caption class="vh">${t.caption}</caption>` : ''}<thead><tr>${t.head.map(h => `<th scope="col">${h.html}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r, n) => { const x = r.map(c => cel(H, c)), sa = parseInt(H.text(r[3].html)) || 0, mok = /目安/.test(H.text(r[0].html)); return `<tr${H.at({ id: L(t.rowIds)[n] || undefined, class: mok ? 'sh-me' : undefined, style: `--sa:${sa}` })}><th scope="row">${x[0]}</th><td class="sh-y">${x[1]}</td><td class="sh-k">${x[2]}</td><td class="sh-s"><i aria-hidden="true"></i><b>${x[3]}</b></td><td class="sh-m">${x[4]}</td></tr>`; }).join('')}</tbody></table></div>`;
};
// 3か月の工程表。印を外した課題は、どの月の行からもつぶれる
const koutei = (H, b) => `<div class="ko zen" data-dg="koutei" role="group" aria-label="${H.attr(b.alt)}">${b.items.map(i => `<div class="ko-t"><div class="gy">${ji(H, [i.title])}<strong class="vh">${i.title}</strong></div><ul>${i.blocks[0].items.map(x => { const n = (/issue-(\d)/.exec(x.html) || [])[1]; return `<li${n ? ` data-no="${n}"` : ''}><p>${x.html}</p>${n ? `<label data-js><input type="checkbox" value="${n}" checked aria-label="No.${n} 自社にも当てはまる"><span>自社にも当てはまる</span></label>` : ''}</li>`; }).join('')}</ul></div>`).join('')}
<div class="dg-kekka" role="status"><p class="dai js-bun">8つの課題を、3か月で進めます。</p><p>優先度は、改善に着手する順番の目安です。</p></div>${ashi('koutei')}</div>`;

export const setsu = (p, s, H) => {
  if (!s.title) return T.setsu(p, s, H);
  const id = s.id || s.titleId || 'setsu-' + p.sections.indexOf(s), hoka = L(X[p.name])[s.id], bl = matomeru(H.naka1(p, s)), b2 = hoka ? hoka(bl, H, p) : bl;
  const g = T.gyo(H, { dai: s.title, kire: s.kire, id: s.titleId, saki: '#' + id, i: p.sections.filter(x => x.title).indexOf(s), tsuzuki: T.tsuzuki(H, [...L(s.children).map(c => ({ type: 'h', html: c.title || '' })), ...L(s.blocks)]) });
  return `<section${H.at({ class: 'tsu', lang: s.lang, style: g.style, 'aria-labelledby': s.titleId })}>${g.html}\n<div class="aida" id="${H.attr(id)}" data-setsu>${H.mado(s.ids)}<div class="s-naka">${H.blocks(b2)}</div>\n${L(s.children).map(c => H.setsu0(p, c, 3)).join('\n')}</div></section>`;
};

// 行の一覧。触れた行だけふくらみ、下の行間に1行の説明が出る
const ichiran = (H, it, o = {}) => `<ul class="lw zen${o.c ? ' ' + o.c : ''}" style="--m:${Math.max(1, it.length - 1)}">${it.map(i => `<li${H.at({ 'data-p': i.p, style: i.s })}><a${H.at({ href: i.href, type: i.mime, 'aria-label': i.label, 'data-p': undefined })}><span class="w-g">${futa(H, i.t, 34, 13, i.kire)}</span><span class="vh">${i.kind ? i.kind + ' ' : ''}${i.t}${/\.pdf/.test(i.href) ? '（PDF）' : ''}</span></a>${i.soe ? `<p class="lw-a"><span>${i.soe}</span></p>` : ''}</li>`).join('')}</ul>`;
const na = h => (/^([a-z0-9-]+)\.html/.exec(h) || [])[1];

function kanren(p, H) {
  const r = p.after.relatedHead || {}; if (!L(p.after.related).length) return '';
  const i = p.sections.filter(s => s.title).length, id = r.id || 'kanren', g = T.gyo(H, { dai: r.title || '関連する支援とノート', kire: r.kire, saki: '#' + id, i, tsuzuki: p.after.related.map(x => H.text(x.t)).filter(t => t.length < 22).slice(0, 5) });
  return `<section class="tsu tsu-kanren" style="${g.style}">${g.html}\n<div class="aida d-kanren" id="${id}" data-setsu>${H.mado(r.ids)}<div class="s-naka">${ichiran(H, p.after.related.map(x => { const n = na(x.href), q = n && H.P[n]; return { ...x, p: n, soe: [x.kind && `<b>${x.kind}</b>`, q && q.hito !== H.text(x.t) ? H.esc(q.hito) : '', q && q.shurui === 'note' ? `${q.fun}分` : ''].filter(Boolean).join('　') }; }))}</div></div></section>`;
}

const kiji = (p, H) => `${hon(T.honsuu(p))}<div class="tsumi y-${p.shurui}" data-tsumi data-yomu data-hajime="0" style="--n:${T.honsuu(p)}">
<header class="d-atama y-atama">${H.michi(p)}${E[p.name](p, H)}</header>
${H.mokujiNav(p)}
${p.shurui === 'note' ? hajime(p, H, p.name === 'close-faster' ? H.atamazu(p) : '') : ''}
${p.sections.map(x => H.setsu(p, x)).join('\n')}
${kanren(p, H)}
${T.cta(p, H)}
</div>
${H.tsugi(p)}`;

// 最後の1本。行そのものが、お問い合わせへのリンク。i は何本目か
const soudan = (p, H, i) => { const x = L(p.after.cta).flatMap(b => L(b.items))[0]; if (!x) return ''; const g = T.gyo(H, { dai: x.t, kire: x.kire, saki: x.href, i, tsuzuki: ['初回 30〜60分', 'オンライン'] });
  return `<section class="tsu tsu-soudan" style="${g.style}">${g.html}\n<div class="aida d-cta" id="soudan" data-setsu><div class="s-naka"><p>資料がそろう前でもご相談いただけます。一文でも構いません。</p><p>${H.a({ ...x, label: undefined }, 'お問い合わせ', { class: 'oshi' })}</p><p class="d-soe">初回 30〜60分・オンライン</p></div></div></section>`; };

// ── 代表ノートの一覧。10本の題が、10本の行。場面を選ぶと、読む1本の行間が開く ──
const BAMEN = [['close-faster', 's1', '資料が届いてから、手をつけるまでが長い'], ['closing-outsourcing', 's4', '決算期だけ、手が足りない'], ['consolidation-package', 's2', '子会社に、増減の理由を書いてもらいたい'], ['intercompany-balances', 's2', '親子会社の残高が合わない'], ['subsidiary-closing', 's1', 'どの子会社から確かめるかを決めたい'], ['accounting-changes-2027', 's1', '2027年4月からの新基準に備えたい'], ['jsox-guide', 's3', 'J-SOXを、何から始めるかを知りたい'], ['jsox-outsourcing', 's2', 'J-SOXの評価を、外部に委託したい'], ['ipo-audit-prep', 's3', '監査を受ける前に、することを知りたい'], ['ipo-internal-control', 's1', '上場準備の内部統制を始めたい']];
const ichiranPage = (p, H) => {
  const kumi = p.sections.slice(0, 3), hoka = p.sections.slice(3);
  const gyou = i => { const n = na(i.href), q = H.P[n], b = BAMEN.find(x => x[0] === n), t = q.setsu.find(s => s.id === b[1]); return `<li class="jn-t${n === 'intercompany-balances' ? ' aki' : ''}" data-p="${n}" data-ma style="--ds:${T.dan(H, i.t, 14).length}"><a class="jn-g" href="${i.href}"><span class="w-g">${futa(H, i.t, 40, 14)}</span><span class="vh">${i.t}</span></a><div class="jn-a ki"><div class="jn-n"><p class="dai">${H.dai(q.hensyu.shuyaku)}</p><p class="jn-s"><span>${i.sub}</span><span class="nb">約${q.fun}分</span><a href="${n}.html#${b[1]}">「${H.text(t.title)}」から読む</a></p></div></div></li>`; };
  return `${hon(hoka.length + 1)}<div class="tsumi y-ichiran" data-tsumi data-yomu data-hajime="0" style="--n:${hoka.length + 1}">
<header class="d-atama y-atama">${H.michi(p)}<div class="jn-ue">${h1(p, H)}<p class="jn-b" data-js><label for="bamen">いまの場面</label><select id="bamen">${BAMEN.map(b => `<option value="${b[0]}"${b[0] === 'intercompany-balances' ? ' selected' : ''}>${b[2]}</option>`).join('')}</select></p><div class="jn-lead">${H.lead(p)}</div></div></header>
<div class="jn" id="contents" data-dg="journal" aria-label="${H.attr(p.tocLabel)}" role="region">${kumi.map(s => `<section id="${s.id}" data-setsu>${H.mado(s.ids)}<div class="jn-h"><h2>${s.title}</h2>${s.blocks.filter(b => b.role !== 'index').flatMap(b => b.items).map(i => H.a(i)).join('')}</div><ul>${s.blocks.filter(b => b.role === 'index').flatMap(b => b.items).map(gyou).join('')}</ul></section>`).join('')}</div>
${hoka.map((s, i) => { const g = T.gyo(H, { dai: s.title, kire: s.kire, saki: '#' + s.id, i, tsuzuki: s.blocks.flatMap(b => b.items).map(x => H.text(x.t)).slice(0, 4) }); return `<section class="tsu" style="${g.style}">${g.html}\n<div class="aida" id="${s.id}" data-setsu>${H.mado(s.ids)}<div class="s-naka">${i ? s.blocks.map(b => ichiran(H, b.items.map(x => ({ ...x, p: na(x.href), soe: x.kind })))).join('\n') : ichiran(H, s.blocks.flatMap(b => b.items).map(x => ({ ...x, p: na(x.href), soe: x.sub })))}</div></div></section>`; }).join('\n')}
${soudan(p, H, hoka.length)}
</div>`;
};

// ── お知らせ。日付と日付のあいだの日数が、そのまま行間になる ──
const shirasePage = (p, H) => {
  const s = p.sections[0], it = s.blocks[0].items, md = i => H.text(i.dt), hi = i => { const [y, m, n] = md(i).split('.').map(Number); return Date.UTC(y, m - 1, n) / 864e5; };
  return `${hon(1)}<div class="tsumi y-shirase" data-tsumi data-yomu data-hajime="0" style="--n:1">
<header class="ns-ue">${H.michi(p)}${h1(p, H)}</header>
<section class="ns" id="${s.id || 's1'}" data-setsu data-dg="shirase" aria-label="${s.title}">${H.mado(s.ids)}<h2 class="vh">${s.title}</h2><dl>${it.map((i, k) => { const n = it[k + 1], a = n ? hi(i) - hi(n) : 0; return `<div class="ns-t${k ? '' : ' ns-ima'}" style="--a:${a}"><dt>${ji(H, [md(i)])}<span class="vh">${i.dt}</span></dt><dd><div class="ns-n">${i.dd || ''}${i.blocks ? H.blocks(i.blocks) : ''}</div>${n ? `<span class="ns-d">${a}日</span>` : ''}</dd></div>`; }).join('')}</dl></section>
${soudan(p, H, 0)}
</div>
${H.tsugi(p)}`;
};

// ── サイトマップ。全部のページを積んだ1枚の壁。探した言葉のある行だけふくらむ ──
const SOUDAN = { after: { cta: [{ items: [{ href: 'contact.html#form', t: 'まずは、お話を聞かせてください。', kire: ['まずは、', 'お話を', '聞かせて', 'ください。'] }] }] } };
// 同じページの節を指す行には、その節の題を出す。題が行の言葉と同じなら、いちばん上の問い
const fushi = (H, q, h, t) => { const s = L(q.sections).find(s => s.id && s.id === h.split('#')[1]), x = s ? H.text(s.title || '') : '', f = s && s.blocks.find(b => b.type === 'faq'); return x && x !== t ? x : f ? H.text(f.items[0].q) : ''; };
const chizuPage = (p, H) => `${hon(1)}<div class="tsumi y-chizu" data-tsumi data-yomu data-hajime="0" style="--n:1"><div class="sm" data-dg="chizu"><header class="sm-ue">${H.michi(p)}${h1(p, H)}<div class="sm-lead">${H.lead(p)}</div>
<form class="sm-s" role="search" data-js><label for="sm-q">言葉で探す</label><input id="sm-q" type="search" autocomplete="off" enterkeyhint="search"><p class="sm-kekka" role="status" aria-live="polite"></p></form></header>
<div class="sm-n">${[p.sections.slice(0, 3), p.sections.slice(3)].map(r => `<div class="sm-r">${r.map(s => `<section${H.at({ id: s.id, class: 'sm-k', 'data-setsu': true })}>${H.mado(s.ids)}<h2>${s.title || s.label}</h2><ul>${s.blocks.flatMap(b => b.items).map(i => { const h = H.saki(i.href), n = na(h), q = H.P[n], pdf = /\.pdf/.test(h); return `<li${H.at({ 'data-p': pdf ? undefined : n })}><a${H.at({ href: i.href, type: i.mime, 'aria-label': i.label })}><span class="w-g">${futa(H, i.t, 24, 16)}</span><span class="vh">${i.t}${pdf ? '（PDF）' : ''}</span></a><p class="sm-a"><span>${pdf ? 'PDF' : q ? H.esc(fushi(H, q, h, H.text(i.t)) || (q.hito === H.text(i.t) ? H.text(L(q.hensyu).shuyaku || '') : q.hito)) : ''}</span></p></li>`; }).join('')}</ul></section>`).join('\n')}</div>`).join('\n')}</div>
</div>
${soudan(L(p.after.cta).length ? p : SOUDAN, H, 0)}
</div>${H.tsugi(p)}`;

// ── 404。閉じた黒い線が1本。開くと、行き先 ──
const nashiPage = (p, H) => { const l = p.hero.lead, sk = l.find(b => b.type === 'links'); return `<div class="n4" data-dg="nashi"><button class="n4-g" type="button" aria-expanded="true" aria-controls="n4-a" aria-label="404　行間を閉じる" data-js></button>
<div class="n4-a ki" id="n4-a"><div class="n4-n">${H.dai1(p)}${H.blocks(l.filter(b => b !== sk))}<p class="n4-m" hidden></p></div></div><i class="n4-g2" aria-hidden="true"></i>
<ul class="n4-s">${sk.items.map(i => `<li><a${H.at({ href: i.href })}><span class="w-g">${ji(H, [H.text(i.t)])}</span><span class="vh">${i.t}</span></a></li>`).join('')}</ul></div>`; };

const TYPE = { note: kiji, mihon: kiji, 'note-ichiran': ichiranPage, shirase: shirasePage, chizu: chizuPage, nashi: nashiPage };
// 専門の語・日付・号数は、途中で折らない。言葉に PDF があるリンクには、（PDF）を重ねない。文字は変えない
const KATAI = /[「『（]*(?:J-SOX|企業会計基準|内部統制報告書|内部統制|内部監査部|内部監査|内部管理|連結精算表|連結決算日|連結担当者|連結修正|会計方針|税効果会計|一時差異|企業結合|関係会社|全般統制|外部確認|毎期|架空|方法|\d{4}年\d{1,2}月(?:\d{1,2}日|期)?|\d{1,2}月\d{1,2}日(?:（[月火水木金土日]）)?|第\d+(?:条|項|号)(?:の\d+)?|\d+(?:,\d{3})*(?:万円|億円|か月|か所|営業日|時間|週間|ページ|項目))[、。，．）」』]*/g;
const katameru = h => h.split(/(<(?:option|textarea|title|svg|script|style)\b[\s\S]*?<\/(?:option|textarea|title|svg|script|style)>|<[^>]*>)/).map((x, n) => n % 2 ? x : x.replace(KATAI, '<span class="tg">$&</span>')).join('')
  .replace(/(資料がそろう前でもご相談いただけます。)(一文でも構いません。)/g, '<span class="nb">$1</span><span class="nb">$2</span>')
  .replace(/<a ([^>]*\bhref="[^"]*\.pdf(?:[?#][^"]*)?"[^>]*)>((?:(?!<\/a>)[\s\S])*)<\/a>/g, (m, a, t) => { const x = t.replace(/<[^>]*>/g, ''), k = /PDF/.test(x) ? 'pdf-ari' : x.length < 13 ? 'tg' : ''; return k ? `<a ${/\bclass="/.test(a) ? a.replace(/\bclass="/, `class="${k} `) : `${a} class="${k}"`}>${t}</a>` : m; });
// 道具は、そのページで使う分だけを読み込む
const DOUGU = { note: 'dougu', mihon: 'dougu', 'note-ichiran': 'ichiran', chizu: 'ichiran', nashi: 'ichiran' };
export const page = (p, H) => katameru((TYPE[p.shurui] || T.page)(p, H)) + (DOUGU[p.shurui] ? `\n<script src="js/yomu-${DOUGU[p.shurui]}.js" defer></script>` : '');
