// 読む側：代表ノート・見本・お知らせ・サイトマップ・404。頭は1ページに1つの絵（どれも「。」の行き先がちがう）。決まりは kimari.md
import { buhinKyotsu, narabi, setsu as setsu0, dai1, toi, kotae, seki as seki0, urushi, mokuji, owari, maegaki, shimekukuri, toikake, iki, wa, tsubu, tsubuHira, e, maruE } from './bubun.mjs';

export const css = ['css/yomu.css'], js = ['js/yomu.js'];
const L = x => x || [], moji = s => String(s ?? '').replace(/<[^>]+>/g, ''), totonoe = h => iki(shimekukuri(toikake(h)));

// ── 図と道具の部品 ─────────────────────────────
const tenn = (x, n = 1) => +x.toFixed(n);
const SAGYO = [[0, 4], [6, 5], [13, 6], [15, 7], [16, 8], [23, 9, 10], [30, 11, 12], [41, 13], [44, 14], [50, 15], [51, 16], [58, 17], [61, 18], [62, 19], [64, 20], [78, 21], [85, 22]];      // 期末からの日数と、その日の作業
const hizuke = n => { const d = new Date(Date.UTC(2027, 2, 31 + n)); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`; };
const Z = {
  // 円の弧（度。右が0、時計回り）
  ko: (cx, cy, r, a, b) => { const t = g => [tenn(cx + r * Math.cos(g * Math.PI / 180)), tenn(cy + r * Math.sin(g * Math.PI / 180))]; return `M${t(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${t(b)}`; },
  // 期末からの85日を、週ごとに13列。丸のある日に、作業がある
  koyomi: (p, H, s) => {
    const T = {}; const f = b => { if (b.type === 'table') b.rows.forEach((r, i) => { T[+moji(r[0].html)] = { na: moji(r[1].html), hi: moji(r[2].html), hito: moji(r[3].html) }; }); L(b.items).forEach(i => L(i.a).forEach(f)); }; p.sections[0].blocks.forEach(f);
    const mei = L(p.sections[0].blocks[0].items), oku = d => `grid-area:${(d + 2) % 7 + 2}/${Math.floor((d + 2) / 7) + 1}`, tsuki = [[1, '4月'], [31, '5月'], [62, '6月']];
    return `<section class="z-koyo" aria-label="期末から定時株主総会までの85日" data-dougu="koyomi"><div class="ko-b">${tsuki.map(([d, t]) => `<span class="ko-t" style="grid-area:1/${Math.floor((d + 2) / 7) + 1}">${t}</span>`).join('')}${[...'月火水木金土日'].map((t, i) => `<span class="ko-y" style="--i:${i}" aria-hidden="true">${t}</span>`).join('')}${SAGYO.map(([d, ...n]) => { const m = mei.find(x => x.day === d); return `<a class="ko-k${d === 41 ? ' ko-41' : ''}${m ? ' ko-m' : ''}" href="#task-${n[0]}" style="${oku(d)};--n:${tenn(Math.sqrt(n.length), 4)}" aria-label="${hizuke(d)}　${'作業' + n.join('、')}" data-bun="${H.attr(`${T[n[0]].hi}　${m ? m.title : T[n[0]].na}　${T[n[0]].hito}`)}">${d === 41 ? s : '<i class="wm" aria-hidden="true"></i>'}</a>`; }).join('')}</div><p class="ko-bun" aria-live="polite">5月11日（火）　決算短信を発表　経理部長</p></section>`;
  },
  buhin: (p, { seki, koma }) => ({
    figure: (b, H, moto) => {
      const X = b.blocks, cap = b.caption ? `<figcaption>${b.caption}</figcaption>` : '', hako = (cls, s) => `<figure class="b-zu y-${b.moto} ${cls}"${b.id ? ` id="${b.id}"` : ''}${b.alt ? ` aria-label="${H.attr(b.alt)}"` : ''}>${b.title ? `<p class="z-dai">${H.dai(b.title, b.kire)}</p>` : ''}${s}${cap}</figure>`;
      if (b.moto === 'kimatsu') return hako('', `<div class="km"><p class="km-j">${X[0].html}</p><ul>${X[1].items.map((i, n) => `<li style="--mae:${i.before};--ato:${i.after}"${n ? ' data-yoi' : ''}><i class="km-1" aria-hidden="true"></i><i class="km-2" aria-hidden="true"></i><span>${i.html}</span></li>`).join('')}</ul></div>`);
      if (b.moto === 'f4') return hako('', `<ol class="f4-h">${X[0].items.map(i => `<li>${i.html}</li>`).join('')}</ol><ol class="f4-m">${X[1].items.map(i => `<li data-j="${i.state}"><i aria-hidden="true">${i.state === 'redo' ? '<svg viewBox="0 0 100 60" preserveAspectRatio="none" focusable="false"><path d="M100 4C100 52 60 56 34 56S2 44 2 12" vector-effect="non-scaling-stroke"/></svg>' : ''}</i><span>${i.html}</span></li>`).join('')}</ol>`);
      if (b.moto === 'fm') return hako('', `<ul class="fm">${X[0].items.map(i => `<li><p><strong>${i.title}</strong>${i.sub ? `<small>${i.sub}</small>` : ''}</p><span class="fm-r" aria-hidden="true">${i.marks.map((m, n) => `<i data-m="${m}" style="--r:${tenn(1 - n * .066, 3)}"></i>`).join('')}</span></li>`).join('')}</ul><ul class="fm-h">${X[1].items.map(i => `<li><i data-m="${i.mark}" aria-hidden="true"></i>${i.html}</li>`).join('')}</ul>`);
      if (b.moto === 'f3') return hako('', `<div class="f3"><p class="f3-z">${X[1].html}</p><ul>${X[0].items.map(i => `<li${i.on ? ' data-on' : ''}>${i.html}</li>`).join('')}</ul></div>`);
      if (b.moto === 'f2') return hako('', `<ul class="f2">${X[0].items.map((i, n) => `<li data-n="${n}"><strong>${i.title}</strong><ol>${i.blocks[0].items.map(d => `<li>${d.html}</li>`).join('')}</ol></li>`).join('')}</ul>`);
      return moto(b);
    },
    steps: (b, H, moto) => {
      if (b.role === 'dates') { const s = i => tenn(i.day / 85 * 100, 3); return `<figure class="b-zu y-nichi" aria-label="${H.attr(b.alt || '')}"><ol>${b.items.map((i, n) => `<li style="--x:${s(i)}" data-dan="${n % 2}"${i.main ? ' data-omo' : ''}><i aria-hidden="true"></i><span class="k-toki">${i.time}</span><strong class="k-dai">${i.title}</strong><span class="k-soe">${i.sub}</span>${i.tag ? `<span class="k-fuda">${i.tag}</span>` : ''}</li>`).join('')}</ol></figure>`; }
      if (b.role === 'months') return `<figure class="b-zu y-tsukizuki" aria-label="${H.attr(b.alt || '')}"><ol>${b.items.map((i, n) => `<li><p class="tz-m"><b>${n + 1}</b>${i.title.replace(/^\d/, '')}</p><ul>${i.blocks[0].items.map(x => `<li${x.carry ? ` data-carry="${x.carry}"` : ''} data-no="${(/No\.(\d)/.exec(moji(x.html)) || [])[1] || ''}">${x.html}</li>`).join('')}</ul></li>`).join('')}</ol></figure>`;
      const s = buhinKyotsu.steps(b, H, moto); return b.items.some(i => i.from) ? s.replace('r-map', 'r-map y-kara') : b.items.some(i => i.time) ? s.replace('r-map', 'r-map y-toki') : b.items.some(i => i.tag) ? s.replace('r-map', 'r-map y-tag') : s;
    },
    dl: (b, H, moto) => moto(b).replace('class="b-dl', `class="b-dl y-n${Math.min(b.items.length, 5)}`),
  }),
  DOUGU: {
    'closing-outsourcing': { s3: { html: (p, H, K) => `<section class="dg" data-dougu="itaku" aria-labelledby="dg-it"><h3 class="dg-na" id="dg-it">1つの作業を、1行で取り決める</h3><div class="dg-3">${[['元資料', '子会社の売掛金と親会社の買掛金の明細'], ['成果物', '片方の明細にだけ載っている取引の一覧'], ['社内で確認する人', '連結担当者']].map(([k, v], i) => `<label>${k}<input type="text" value="${v}" maxlength="60" id="it-${i}"></label>`).join('')}</div>${K('it-kekka', '<p class="dg-dai">この作業は、範囲が決まっています。</p><p>子会社の売掛金と親会社の買掛金の明細から、片方の明細にだけ載っている取引の一覧を作り、連結担当者が確かめる。</p>', '')}<p class="dg-chu">公表前の情報、顧客・取引先の名称、関係者の氏名は書かずにお送りください。</p></section>` } },
    'consolidation-package': { s2: { html: (p, H, K) => `<section class="dg" data-dougu="iki" aria-labelledby="dg-iki"><h3 class="dg-na" id="dg-iki">閾値を動かすと、説明を求める項目が変わる</h3><label class="dg-ran">閾値（金額）<output id="iki-o">1億円</output><input type="range" min="0" max="6" step="1" value="4" id="iki-r" aria-label="閾値（金額）" aria-valuetext="1億円"></label><div class="iki-zu" aria-hidden="true"><i class="wm iki-b"></i><i class="iki-s"></i><i class="iki-a"></i></div>${K('iki-kekka', '<ul class="iki-l"><li><strong>残高</strong><span>80万円減った</span><b>詳しい説明までは求めない</b></li><li data-on><strong>売上</strong><span>3億円増えた</span><b>理由を書いてもらう</b></li><li><strong>人件費</strong><span>人員も給与も減っているのに、20%増えた</span><b>計上や区分に誤りがないかを確かめる</b></li></ul>', '')}<p class="dg-chu">説明のための数値です。閾値は、会社が決めます。</p></section>` } },
    'intercompany-balances': { s2: { html: (p, H, K) => `<section class="dg" data-dougu="sagaku" aria-labelledby="dg-sa"><h3 class="dg-na" id="dg-sa">2件の請求書を、2つの問いで分ける</h3><div class="sa-m">${[[12, 1, 1], [6, 0, 0]].map(([k, a, t], i) => `<fieldset data-gaku="${k}"><legend>請求書 ${k}万円</legend><label><input type="checkbox"${a ? ' checked' : ''} data-q="moto"><span>子会社の元帳に、期末の残高がある</span></label><label><input type="checkbox"${t ? ' checked' : ''} data-q="tsuki"><span>両社が計上した月は、同じ</span></label><p class="sa-k"></p></fieldset>`).join('')}</div><p class="sa-n" aria-hidden="true"><i class="wm"></i></p>${K('sa-kekka', '<p class="dg-dai">説明できない差　<b>0</b>万円</p>', '')}<p class="dg-chu">説明のための数値です。会計処理を決めるのは、貴社です。</p></section>` } },
    'subsidiary-closing': { s1: { html: (p, H, K) => `<section class="dg" data-dougu="junban" aria-labelledby="dg-ju"><h3 class="dg-na" id="dg-ju">3つの事情に印を付けると、確かめる順が変わる</h3><p class="ju-h" aria-hidden="true"><span>人やシステムが変わった</span><span>起票と承認が同じ人で、ほかの人の確認なし</span><span>長期間、評価範囲外</span></p><ol class="ju">${[...'ABCDEFGH'].map((c, i) => `<li data-c="${c}" data-r="${[15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5][i]}"><i class="wm" style="--r:${[15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5][i]}" aria-hidden="true"></i><strong>${c}社</strong>${['人やシステムが変わった', '起票と承認が同じ人で、ほかの人の確認なし', '長期間、評価範囲外'].map((t, k) => `<label><input type="checkbox"${c === 'H' && k === 1 ? ' checked' : ''} data-w="${k}" aria-label="${c}社　${t}"></label>`).join('')}</li>`).join('')}</ol>${K('ju-kekka', '<p class="dg-dai">確かめる順　A社、H社、B社、C社、D社、E社、F社、G社</p>', '')}<p class="dg-chu">8社は架空の例で、上ほど規模が大きい会社です。印の付いた会社を、いちばん大きい会社の次に並べます。</p></section>` } },
    'jsox-guide': { s3: { html: (p, H, K) => `<section class="dg" data-dougu="zesei" aria-labelledby="dg-ze"><h3 class="dg-na" id="dg-ze">是正が終わる予定の日を、動かしてみる</h3><label class="dg-ran">是正の予定日<output id="ze-o">2月28日</output><input type="range" min="0" max="136" step="1" value="27" id="ze-r" aria-label="是正の予定日" aria-valuetext="2月28日"></label><p class="ze-j" aria-hidden="true"><span style="--x:42.647">期末日<br>3月31日</span><span style="--x:100">報告書の提出日<br>6月17日</span></p>${K('ze-kekka', '<p class="dg-dai">期末日までに終わる。</p><p>期末日までに是正されていれば、内部統制は有効と認めることができます。</p>', '')}<p class="dg-chu">3月決算で、6月17日に内部統制報告書を提出する、架空の会社の例です。</p></section>` } },
    'ipo-internal-control': { s1: { html: (p, H, K) => `<section class="dg" data-dougu="ronten" aria-labelledby="dg-ro"><h3 class="dg-na" id="dg-ro">1つの取引から、論点の一覧のたたき台を作る</h3><div class="ro">${['契約書', '納品の記録', '請求書', '入金の記録'].map((t, i) => `<fieldset data-t="${t}"><legend>${t}</legend>${['記録がある', '承認した記録がある', '行った人と、承認した人は別'].map((q, k) => `<label><input type="checkbox"${(i === 0 || (i === 1 && k === 0) || (i === 2 && k < 2) || (i === 3 && k === 0)) ? ' checked' : ''} data-w="${k}"><span>${q}</span></label>`).join('')}</fieldset>`).join('')}</div>${K('ro-kekka', '', '')}</section>` } },
    'sample-closing': { s3: { mae: true, html: () => `<div class="hy-dg" data-dougu="hyo" hidden><label>担当でしぼる <select id="hy-t"><option value="">すべての担当</option></select></label><p class="hy-b" id="hy-b" aria-live="polite">番号を押すと、その作業の遅れがどこへ届くかを灯します。</p><p class="dg-te"><button type="button" id="hy-m" hidden>灯りを消す</button><button type="button" data-utsusu="hy-bun">結果をコピー</button><a href="contact.html" data-okuru-kara="#hy-bun">この結果を添えて相談する</a><span id="hy-bun" hidden></span></p></div>` } },
    'sample-jsox': { s4: { html: (p, H, K) => `<section class="dg" data-dougu="kadai" aria-labelledby="dg-ka"><h3 class="dg-na" id="dg-ka">手をつける課題を選んで、工程表をコピーする</h3><div class="ka">${p.sections.find(s => s.id === 's3').blocks.find(b => b.type === 'faq').items.map(i => `<label><input type="checkbox" checked value="${i.no}"><span>課題${i.no}　${i.q}</span></label>`).join('')}</div>${K('ka-kekka', '<p class="dg-dai">8つの課題に、3か月で手をつけます。</p>', '')}</section>` } },
  },
};

// ── 図の中の席。中心を left / top に、直径を --dia で置く ──────────────
export const seki = (p, st = '', cls = '') => seki0(p, true).replace('class="a-seki"', `class="a-seki z-seki ${cls}" style="${st}"`);
// 閉じていく途中の1コマ（0＝「？」、31＝「。」）
export const koma = (p, i, cls = '') => `<i class="koma ${cls}" style="background-image:url(img/ren-${e(p)}.avif);background-position:${+(i % 8 / 7 * 100).toFixed(3)}% ${+(Math.floor(i / 8) / 3 * 100).toFixed(3)}%" aria-hidden="true"></i>`;

// ── 頭の骨。o：mae 答えの上の小さな文／ato 答えの下／seki 答えの終わりに席を置くとき／zu 図／shita ────
const kami = (p, H, o = {}) => `<header class="d-atama h1gamen y y-${p.name}" data-toi="${e(p)}"${o.at || ''}>
<div class="h-ue">${H.michi(p)}${dai1(p, H)}</div>
<div class="qa"><p class="q">${toi(p, H, o.nokosu)}</p><div class="y-a">${o.mae ? `<p class="a-mae">${H.nb(o.mae)}</p>` : ''}<p class="a"${o.kakusu ? ' aria-hidden="true"' : ''}>${(o.kotae || (x => x))(kotae(p, H, o.seki || ''))}</p>${o.ato ? `<p class="a-ato">${H.nb(o.ato)}</p>` : ''}</div></div>
${(o.zu || '').replace(/<\/(?:figure|section|div|nav|p)>\s*$/, m => urushi(p) + m)}
${o.shita ? `<div class="h-shita">${o.shita}</div>` : ''}</header>`;
const zu0 = p => p.hero.figure;
const fig = (b, cls, naka) => `<figure class="b-zu y-zu ${cls} m-${b.moto}"${b.id ? ` id="${b.id}"` : ''}${b.alt ? ` aria-label="${b.alt.replace(/"/g, '&quot;')}"` : ''}>${naka}${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
// 道具の結果。写す・相談へ渡す
const kekka = (id, ue, bun) => `<div class="dg-kekka" id="${id}" aria-live="polite">${ue}</div><p class="dg-te"><button type="button" data-utsusu="${id}-bun">結果をコピー</button><a href="contact.html" data-okuru-kara="#${id}-bun">この結果を添えて相談する</a><span id="${id}-bun" hidden>${bun}</span></p>`;

// ── 1枚ずつの頭 ───────────────────────────────
const HI = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'], MA = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'];
const ATAMA = {
  // 5つの日の線。「。」は、いちばん長く止まっている所に座る（面積＝日数）
  'close-faster': (p, H) => {
    const d = [13, 13, 15, 16, 16], x = v => +((v - 8) / 12 * 100).toFixed(3), n = d.slice(1).map((v, i) => Math.max(0, v - d[i])), dan = [0, 1, 0, 0, 1];
    return kami(p, H, { mae: '期末のあとの決算作業は、テスト問題を解くようなものです。', zu: `<section class="z-hi" id="hi5" data-dougu="hi5" aria-label="1つの資料の、5つの日">
<div class="hi-dai" aria-hidden="true">${[...Array(13)].map((_, i) => `<span class="hi-me" style="--x:${x(8 + i)}">${8 + i}</span>`).join('')}${n.map((v, i) => `<i class="hi-wa" data-i="${i}" style="--x:${(x(d[i]) + x(d[i + 1])) / 2};--n:${v}"></i>`).join('')}${seki(p, `--x:${(x(13) + x(15)) / 2};--n:2`, 'hi-seki')}</div>
<ol class="hi-fuda">${HI.map((t, i) => `<li style="--x:${x(d[i])};--dan:${dan[i]};--ds:${[0, 1, 0, 1, 2][i]}" data-muki="${i < 2 ? 'l' : 'r'}"><button type="button" role="slider" aria-label="${t}" aria-valuemin="8" aria-valuemax="20" aria-valuenow="${d[i]}" aria-valuetext="4月${d[i]}日">${t}<b>4月${d[i]}日</b></button></li>`).join('')}</ol>
<div class="hi-shita"><ol class="hi-ma">${MA.map((t, i) => `<li${i === 1 ? ' data-ima' : ''}>${t}<b>${n[i]}日</b></li>`).join('')}</ol>
<div class="hi-ato">${kekka('hi-kekka', '<p class="dg-dai">いちばん長いのは、業務の集中。</p><p>期末の前に行える作業を前倒しし、残りの日程と分担を見直します。</p>', '')}<p class="dg-chu">架空の例です。5つの日を横に動かすと、止まっている所が変わります。</p></div></div>
</section>` });
  },
  // 会社の線は、途切れない。委託先の輪が離れて、戻る
  'closing-outsourcing': (p, H) => { const b = zu0(p), [k, i] = b.blocks[0].items; return kami(p, H, { zu: fig(b, 'z-sen', `<i class="sen-futo" aria-hidden="true"></i><i class="sen-wa" aria-hidden="true"></i><ul><li class="sen-k"><strong>${k.title}</strong><p class="sen-1">${k.blocks[0].html}</p><p class="sen-3">${k.blocks[1].html}</p></li><li class="sen-i"><strong>${i.title}</strong><p class="sen-2">${i.blocks[0].html}</p></li></ul>${seki(p)}`) }); },
  // 3億円の「。」と、80万円の点。率で見ると、大小が入れかわる
  'consolidation-package': (p, H) => { const b = zu0(p); return kami(p, H, { zu: fig(b, 'z-en', `<fieldset class="en-kiri"><legend class="vh">円の大きさ</legend><label><input type="radio" name="en" id="en-r"><span>率で見る</span></label><label><input type="radio" name="en" id="en-g" checked><span>金額で見る</span></label></fieldset><div class="en-a"><i aria-hidden="true"></i><p>残高<b>100万円 → 20万円</b><span class="en-r">率 80%</span><span class="en-g">金額 80万円</span></p></div><div class="en-b">${seki(p)}<p>売上<b>100億円 → 103億円</b><span class="en-r">率 3%</span><span class="en-g">金額 3億円</span><em>理由を書いてもらう</em></p></div>`) }); },
  // 128 ？ 110。閉じた「。」の面積が、差額の18
  'intercompany-balances': (p, H) => { const b = zu0(p), I = b.blocks[0].items, c = ['a', 'b', 'd', '1', '2']; return kami(p, H, { zu: fig(b, 'z-sa', `<dl>${I.map((x, i) => `<div class="sa-${c[i]}">${i > 2 ? '<i aria-hidden="true"></i>' : ''}<dt>${x.dt}</dt><dd><b>${x.value}</b>万円</dd></div>`).join('')}</dl>${seki(p)}`) }); },
  // 8つの会社。いちばん小さい「。」が、2番目へ
  'subsidiary-closing': (p, H) => { const b = zu0(p), r = [15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5], j = [0, 7, 1, 2, 3, 4, 5, 6], [a, c] = b.blocks[0].items; return kami(p, H, { zu: fig(b, 'z-jun', `<div class="jun-ue"><p>${a.html}</p><span aria-hidden="true">${r.map(v => `<i style="--r:${v}"></i>`).join('')}</span></div><div class="jun-shita"><p>${c.html}</p><span aria-hidden="true">${j.map(k => k === 7 ? `<i class="jun-s" style="--r:5.5">${seki(p)}</i>` : `<i class="wm" style="--r:${r[k]}"></i>`).join('')}</span></div><p class="jun-wake">${b.blocks[1].html}</p>`) }); },
  // 決まったことは閉じた「。」、まだ案のことは開いた輪。2つの日付は、決算月で変わる
  'accounting-changes-2027': (p, H) => {
    const b = zu0(p), [k, a] = b.blocks[1].items, hi = b.blocks[0].items;
    return kami(p, H, { ato: '新リースと後発事象の会計基準は決定、確認書への追加と継続企業の会計基準は、2026年12月16日の時点では案です。', zu: fig(b, 'z-jiku', `<div class="ji-1"><p class="ji-hi"><b data-ji="0">${hi[0].dt}</b><span>${hi[0].dd}</span></p><p class="ji-na">${k.title}</p><ul>${k.blocks[0].items.map((x, i) => `<li class="ji-k">${i ? '<i class="wm" aria-hidden="true"></i>' : `<i class="ji-s">${seki(p)}</i>`}<strong>${x.html}</strong></li>`).join('')}</ul><p class="ji-na">${a.title}</p><ul><li class="ji-a">${koma(p, 17)}<strong>${a.blocks[0].items[0].html}</strong><small>${a.blocks[0].items[0].note}</small></li></ul></div><div class="ji-2"><p class="ji-hi"><b data-ji="1">${hi[1].dt}</b><span>${hi[1].dd}</span></p><p class="ji-na">${a.title}</p><ul><li class="ji-a">${koma(p, 17)}<strong>${a.blocks[0].items[1].html}</strong></li></ul></div><div class="ji-dg" data-dougu="jiku"><label>自社の決算月 <select id="ji-tsuki">${[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2].map(m => `<option value="${m}">${m}月</option>`).join('')}</select></label><p class="dg-chu" id="ji-chu" aria-live="polite">3月決算なら、2027年4月1日に始まる年度からです。</p></div>`) });
  },
  // 「？」が「。」になる6コマが、そのまま6つの段階
  'jsox-guide': (p, H) => { const b = zu0(p), I = [...b.blocks[0].items, ...b.blocks[2].items], k = [0, 8, 14, 20, 26, 31]; return kami(p, H, { ato: 'まず、経営者が財務報告への影響を考え、評価範囲を決めます。', zu: fig(b, 'z-han', `<ol>${I.map((x, i) => `<li>${i === 5 ? `<i class="koma koma-s">${seki(p)}</i>` : koma(p, k[i], i ? '' : 'koma-0')}<a href="#${['scope', 'documentation', 'design', 'operation', 'remediation', 'report'][i]}">${x.title}</a>${x.sub ? `<small>${H.nb(x.sub)}</small>` : ''}</li>`).join('')}</ol><p class="han-soto">${b.blocks[1].html}</p>`) }); },
  // 1周する線。専門家が受け持つのは、途中の細い所。閉じるのは経営者
  'jsox-outsourcing': (p, H) => { const b = zu0(p), [k, s] = b.blocks[0].items, o = k.blocks[0].items, y = k.blocks[1].items; return kami(p, H, { mae: 'J-SOXの評価作業の一部は外部に委託できます。', zu: fig(b, 'z-ita', `<svg viewBox="0 0 600 600" aria-hidden="true" focusable="false"><path class="ita-f" d="${Z.ko(300, 300, 262, -66, 22)}"/><path class="ita-h" d="${Z.ko(300, 300, 262, 28, 122)}"/><path class="ita-f" d="${Z.ko(300, 300, 262, 128, 254)}"/></svg><ul><li><strong class="ita-na">${k.title}</strong><ol>${o.map((x, i) => `<li class="ita-${i + 1}">${x.html}</li>`).join('')}</ol><ul>${y.map((x, i) => `<li class="ita-y${i + 1}">${x.html}</li>`).join('')}</ul></li><li class="ita-s"><strong>${s.title}</strong><p>${s.html}</p></li></ul>${seki(p)}`) }); },
  // 右の端から出る4つの半円＝4つの期。塗ってあるのが、監査証明の要る2期
  'ipo-audit-prep': (p, H) => { const b = zu0(p), K = b.blocks[0].items, l = b.blocks[1].items; return kami(p, H, { ato: '上場を申請する期の直前2期分（N-2期とN-1期）の財務諸表に、監査証明が必要です。', zu: fig(b, 'z-ki', `<ol>${K.map((x, i) => `<li${x.on ? ' data-on' : ''}><strong>${x.html}</strong><span data-ki="${i}">${['2026年4月〜2027年3月', '2027年4月〜2028年3月', '2028年4月〜2029年3月', '2029年4月〜2030年3月'][i]}</span>${i === 3 ? `<em>${l[1].html}</em>` : ''}</li>`).join('')}</ol><p class="ki-2">${H.nb(l[2].html)}</p>${seki(p)}<p class="ki-hi"><span>${l[0].html}</span><b id="ki-hi">2027年4月1日</b></p><div class="ki-dg" data-dougu="ki"><label>決算月 <select id="ki-tsuki">${[...Array(12)].map((_, i) => `<option value="${(i + 2) % 12 + 1}">${(i + 2) % 12 + 1}月</option>`).join('')}</select></label><label>上場を申請する期 <select id="ki-ki"><option>2030年3月期</option></select></label><p class="dg-chu" id="ki-chu" aria-live="polite">N-3期以前に、監査を受けるための体制づくりを始めます。日本公認会計士協会が示す標準的な日程で、規則上の期限ではありません。</p></div>`) }); },
  // 4つの記録を確かめるごとに、「？」が4分の1ずつ閉じる
  'ipo-internal-control': (p, H) => { const b = zu0(p), I = b.blocks[1].items; return kami(p, H, { at: ' data-matsu="90000"', ato: 'いまの流れを確かめることから始まります。', zu: fig(b, 'z-haji', `<p class="ha-na">${b.blocks[0].html}</p><ol data-dougu="haji">${I.map((x, i) => `<li>${i < 4 ? `<button type="button" aria-pressed="false">${x.html}<small>まだ</small></button>` : `<strong>${x.html}</strong>`}</li>`).join('')}</ol>${seki(p)}<p class="dg-chu">1つの取引で、4つの記録がそろうかを確かめます。押すと、1つずつ閉じます。</p>`) }); },
  // 期末からの85日。丸のある日に、作業がある。「。」は41日目
  'sample-closing': (p, H) => kami(p, H, { zu: Z.koyomi(p, H, seki(p)) }),
  // 3か月に、8つの課題を置く。大きさは優先度
  'sample-jsox': (p, H) => { const I = p.sections.find(s => s.id === 's3').blocks.find(b => b.type === 'faq').items, T = [[3, 1, 2], [4, 5, 7], [6, 8]], M = p.sections.find(s => s.id === 's4').blocks[0].items; return kami(p, H, { mae: '決算整理仕訳の確認と棚卸資産の評価減の承認は、行っていると担当者から伺いました。', zu: `<section class="z-tsuki" aria-label="3か月に置いた8つの課題">${T.map((t, m) => `<div><p class="ts-m"><b>${m + 1}</b>${M[m].title.replace(/^\d/, '')}</p><ul>${t.map(n => { const x = I[n - 1]; return `<li data-y="${x.level}"><a href="#issue-${n}">${n === 3 ? `<i class="ts-s">${seki(p)}</i>` : '<i class="wm" aria-hidden="true"></i>'}<span>${x.q}<small>優先度 ${x.io[0].v}</small></span></a></li>`; }).join('')}</ul></div>`).join('')}</section>` }); },
};

// ── 節の組み方。n ふつう／m 面に載せる／o 見出しを大きく上に／y 問いを横に並べる ────────
const KUMIKATA = {
  'close-faster': { s2: 'm', s3: 'o', s4: 'y', s5: 'y', s6: 'o' },
  'closing-outsourcing': { s1: 'y', s2: 'n', s3: 'm', s4: 'y', s5: 'o' },
  'consolidation-package': { s1: 'n', s2: 'm', s3: 'o' },
  'intercompany-balances': { s1: 'y', s2: 'm', s3: 'n', s4: 'o', s5: 'n' },
  'subsidiary-closing': { s1: 'm', s2: 'n', s3: 'y', s4: 'o', s5: 'y', s6: 'o' },
  'accounting-changes-2027': { s1: 'n', s2: 'o', s3: 'm', s4: 'y', s5: 'y', s6: 'm', s7: 'n' },
  'jsox-guide': { s1: 'n', s2: 'o', s3: 'm', s4: 'n', s5: 'y', s6: 'o', s7: 'n' },
  'jsox-outsourcing': { s1: 'o', s2: 'n', s3: 'm', s4: 'o', s5: 'n' },
  'ipo-audit-prep': { s1: 'o', s2: 'm', s3: 'n', s4: 'y', s5: 'o' },
  'ipo-internal-control': { s1: 'm', s2: 'n', s3: 'o', s4: 'n', s5: 'y', s6: 'o' },
  'sample-closing': { s3: 'o', s1: 'n', s2: 'n', s4: 'y', s5: 'o', s6: 'y', s7: 'n', s8: 'n' },
  'sample-jsox': { s1: 'n', s2: 'n', s3: 'o', s4: 'm', s5: 'n' },
};
// はじめから開いておく問い（題の頭の文字）
const AKERU = { 'close-faster': ['見分け方と'], 'intercompany-balances': ['差額18万円', '営業と購買'], 'closing-outsourcing': ['始める前に'], 'consolidation-package': ['増減の理由'], 'jsox-outsourcing': ['留意事項の内容'], 'ipo-audit-prep': ['社内の準備'], 'ipo-internal-control': ['確かめ方'], 'sample-closing': ['期末から、'], 'sample-jsox': ['IT全般統制'], 'accounting-changes-2027': ['適用時期'] };
// 大きく見せる1文（本文のまま。1ページに1つか2つ）
const OOKII = {
  'close-faster': ['どちらに時間がかかったでしょうか。', '期末のあとに残る判断を減らしておきます。'], 'closing-outsourcing': ['書けない作業は、範囲がまだ決まっていません。'],
  'consolidation-package': ['率は、すべての科目に一律の基準を置くより、動き方を予測できる科目に絞る方が役立ちます。'], 'intercompany-balances': ['納品日や検収日だけで計上する期は決まりません。'],
  'subsidiary-closing': ['問題がないのではなく、まだ確かめていない状態と考えます。'], 'accounting-changes-2027': ['金額の大きい不動産の賃貸借契約から着手します。'],
  'jsox-guide': ['不備が見つかることも考えて、是正の期間を計画に入れておきます。'], 'jsox-outsourcing': ['委託の期間中に、社内の担当者が3点セットの内容と更新の手順を理解しておけば、終了した後も社内で続けられます。'],
  'ipo-audit-prep': ['最初に課題を率直に洗い出し、節目ごとにすることを整理します。'], 'ipo-internal-control': ['会計処理の方針が決まらなければ、業務の手順も、統制の文書も決まりません。'],
};
// 入口（kata.mjs）はページを渡さずに受け取るので、いま書いているページを page() で覚えておく
let ima = null;
const zubuhin = Z.buhin({ sections: [] }, { seki, koma });
export const buhin = { ...buhinKyotsu, ...Object.fromEntries(Object.keys(zubuhin).map(k => [k, (...a) => Z.buhin(ima, { seki, koma })[k](...a)])) };
// 本文の1文を、途中の包み（折り返しの span、リンク）ごと見つけて、大きくする
const ookiku = (h, t, H) => {
  const m = new RegExp([...t].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(?:<[^>]+>)*')).exec(h); if (!m) return h;
  let a = m.index, b = a + m[0].length; const kazu = x => (h.slice(a, b).match(x) || []).length;
  if (kazu(/<\/a>/g) > kazu(/<a\b/g)) a = h.lastIndexOf('<a', a);
  for (let n = kazu(/<span/g) - kazu(/<\/span>/g); n > 0; n--) { const o = /^\s*<\/span>/.exec(h.slice(b)); if (!o) break; b += o[0].length; }
  const naka = h.slice(a, b).replace(/<\/?span[^>]*>/g, '');
  return `${h.slice(0, a)}<span class="y-oo">${/<a/.test(naka) ? naka : H.nb(naka)}</span>${h.slice(b)}`;
};
export const setsu = (p, s, H) => {
  let h = setsu0(p, s, H); const k = (KUMIKATA[p.name] || {})[s.id] || 'n';
  h = h.replace(/class="s s2"/, `class="s s2 k-${k}"`);
  for (const t of AKERU[p.name] || []) h = h.replace(new RegExp(`<details class="t"((?:(?!<details)[^>])*)>(<summary>(?:(?!</summary>)[\\s\\S])*?</summary>)`, 'g'), (m, z, q) => moji(q).trim().startsWith(t) ? `<details class="t"${z} open>${q}` : m);
  for (const t of OOKII[p.name] || []) h = ookiku(h, t, H);
  const d = (Z.DOUGU[p.name] || {})[s.id]; if (d) h = h.replace('<div class="b-toi', m => d.mae ? d.html(p, H, kekka) + m : m).replace(/<\/(?:div|section)>\s*(?=(?:<i class="maru"|<\/section>))/, m => d.mae ? m : d.html(p, H, kekka) + m);
  return h;
};

// ── 記事の並び：頭 → 分かること と 書いた人 → 本文 ───────────────────
const sou = s => moji(s).replace(/&[a-z]+;|\s/g, '');
const kiji = (p, H) => {
  const at = ATAMA[p.name](p, H), aru = sou(at);
  const lead = L(p.hero.lead).filter(b => !(b.type === 'p' && !b.role && sou(b.html).split(/(?<=。)/).every(t => aru.includes(t.replace(/。$/, '')))));
  const take = lead.filter(b => b.role === 'take'), hoka = lead.filter(b => b.role !== 'take'), hito = H.chosha(p);
  return `${at}
<div class="d-lead y-mae">${hito ? `<div class="y-hito">${hito.replace(/<img (?![^>]*loading)/, '<img loading="lazy" ')}</div>` : ''}<div class="y-moji">${take.length ? `<div class="y-take">${totonoe(H.blocks(take))}</div>` : ''}${totonoe(H.blocks(hoka))}</div></div>
${p.name === 'close-faster' ? H.atamazu(p) : ''}
${mokuji(p, H)}
<div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div>
${iki(H.kanren(p))}
${iki(H.cta(p))}
${owari(p, H)}`;
};

// ── 一覧・お知らせ・サイトマップ・404 ──────────────────────
const NOTE = ['close-faster', 'closing-outsourcing', 'consolidation-package', 'intercompany-balances', 'subsidiary-closing', 'accounting-changes-2027', 'jsox-guide', 'jsox-outsourcing', 'ipo-audit-prep', 'ipo-internal-control'];
const PAGE = {
  // 10の問いが主役。触れると、大きな「？」がその記事の形に替わる
  journal: (p, H) => {
    const ichi = i => { const n = H.saki(i.href).replace(/\.html.*/, ''), x = NOTE.includes(n) && H.P[n]; return `<li>${H.a({ ...i, sub: undefined, t: undefined }, `${x ? `<span class="jo-q">${H.nb(x.hensyu.saisho_no_toi)}</span>` : ''}<span class="s-dai">${H.nb(i.t)}</span>${i.sub ? `<span class="s-soe">${H.nb(i.sub)}</span>` : ''}`, { class: 'jo-a', at: x ? { 'data-katachi': n } : {} })}</li>`; };
    const g = p.sections.map(s => { const m = s.blocks[0], ato = s.blocks.slice(1); return `<section class="jo-g jo-${s.id}" id="${s.id}" data-setsu><h2 class="s-midashi">${H.dai(s.title, s.kire)}</h2>${m.role === 'pair' ? `<div class="jo-haifu">${H.blocks(s.blocks)}</div>` : `<ul class="jo">${m.items.map(ichi).join('')}</ul>${iki(H.blocks(ato))}`}</section>`; });
    const [mae, ...ato] = p.hero.lead[0].html.split('</a>'), kasa = ato.join('</a>').replace(/^。[^。]*。/, ''), link = mae.match(/href="([^"]+)"/)[1];
    return `${kami(p, H, { kotae: k => k.replace(/<span class="bun">([\s\S]*?)<\/span><span class="bun">/, (_, x) => `<span class="bun">${H.a({ href: link }, x)}</span><span class="bun">`), zu: `<div class="z-jo" aria-hidden="true">${seki(p)}</div>`, shita: `<div class="d-lead">${H.block({ type: 'p', html: kasa })}</div>` })}
<div class="jo-zen" id="${p.tocId || 'contents'}" data-yomu><div class="jo-mado" aria-hidden="true"><img src="img/toi-${e(p)}.avif" alt="" width="720" height="1000" decoding="async"></div><div class="jo-narabi">${g.join('\n')}</div></div>
${iki(H.cta(p))}
${owari(p, H)}`;
  },
  // 日付のあいだを、ほんとうの日数だけあける
  news: (p, H) => {
    const I = p.sections[0].blocks[0].items, hizu = i => i.dt.match(/(\d{4})[-.](\d\d)[-.](\d\d)/).slice(1), hi = I.map(i => new Date(hizu(i).join('-') + 'T00:00:00Z') / 864e5), sa = hi.map((h, i) => i ? hi[i - 1] - h : 0);
    const dt = i => { const [y, m, d] = hizu(i); return `<time datetime="${y}-${m}-${d}"><span class="ne-y">${y}.</span>${m}.${d}</time>`; };
    return `${kami(p, H, { zu: `<div class="z-ne" aria-hidden="true"><b>${hizu(I[0])[1]}.</b><b>${hizu(I[0])[2]}</b>${seki(p)}</div>` })}
<section class="ne" id="${p.sections[0].id}" data-setsu data-yomu><h2 class="vh">${p.sections[0].title}</h2><dl class="ne-l">${I.map((i, n) => `<div style="--sa:${sa[n]}"${sa[n] > 60 ? ' data-toi-hi' : ''}><dt>${dt(i)}</dt><dd>${i.dd || ''}${i.blocks ? H.blocks(i.blocks) : ''}</dd>${sa[n] ? `<i class="ne-ma" aria-hidden="true"><span>${sa[n]}日</span></i>` : ''}</div>`).join('')}</dl></section>
${iki(H.cta(p))}
${owari(p, H)}`;
  },
  // 全部のページが、1粒ずつ。名前に触れると、粒が閉じる
  sitemap: (p, H) => {
    const G = p.sections, na = h => H.saki(h).replace(/\.html.*/, '');
    return `${kami(p, H, { zu: `<nav class="z-chi" aria-label="群で探す">${G.map((g, i) => `<div class="chi-g"><a href="#${g.id || `gun-${i + 1}`}">${g.title}</a><span aria-hidden="true">${g.blocks[0].items.map((x, k) => `<i class="tsubu${H.P[na(x.href)] ? '' : ' tsubu-hira'}" data-k="${i}-${k}"></i>`).join('')}</span></div>`).join('')}${seki(p)}</nav>` })}
<div class="chi" data-yomu>${G.map((g, i) => `<section class="chi-s" id="${g.id || `gun-${i + 1}`}"><h2 class="s-midashi">${H.dai(g.title, g.kire)}</h2><ul class="b-saki">${g.blocks[0].items.map((x, k) => `<li>${H.a(x, undefined, { at: { 'data-k': `${i}-${k}` } })}</li>`).join('')}</ul></section>`).join('\n')}</div>
${owari(p, H)}`;
  },
  // 「？」だけ。触れた行き先の横へ、「。」が動く
  404: (p, H) => { const [a, l] = p.hero.lead; return `${kami(p, H, { nokosu: false, kakusu: true, zu: `<nav class="z-iki" aria-label="行き先">${seki(p)}<ul>${l.items.map(i => `<li>${H.a(i, H.nb(i.t))}</li>`).join('')}</ul></nav>`, shita: H.block(a) })}` ; },
};
// 道具の台本は、使うページだけが読む（js/yomu-○○.js）
const DAIHON = { 'close-faster': 'hi', 'closing-outsourcing': 'itaku', 'consolidation-package': 'iki', 'intercompany-balances': 'sagaku', 'subsidiary-closing': 'junban', 'accounting-changes-2027': 'jiku', 'jsox-guide': 'zesei', 'ipo-audit-prep': 'ki', 'ipo-internal-control': 'kiroku', 'sample-closing': 'hyo', 'sample-jsox': 'kadai', journal: 'hoka', news: 'hoka', sitemap: 'hoka', 404: 'hoka' };
export const page = (p, H) => { ima = p; const h = (PAGE[p.name] ? PAGE[p.name](p, H) : ATAMA[p.name] ? kiji(p, H) : narabi(p, H)).replace('紙をホチキスで', '紙を<span class="nb">ホチキスで</span>'), n = DAIHON[p.name]; return n ? `${h}\n<script src="js/yomu-${n}.js" defer></script>` : h; };
