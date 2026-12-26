// 最初の画面。16ページに、別々の組み方を1つずつ。絵の下の縁に刻む字は、絵の物の真下に来る
import { L, atama, mado, tane, fu, tate, moji, kugiru } from './yomu-bubun.mjs';
import { ICHI, TORI } from './yomu-e.mjs';
const fig = (b, H, c, naka, o = {}) => `<figure${H.at({ class: `b-zu z-${c}`, id: b.id, role: 'group', 'aria-label': b.alt })}>${H.mado(b.ids)}${naka}${b.caption && !o.nashi ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
const ten = (x, xs, c = '', y = 0, tag = 'li', naka = '') => [`<${tag} class="fu${c ? ' ' + c : ''}" style="--x:${x / 10}%;--xs:${xs / 10}%${y ? `;top:${y}px` : ''}">`, `</${tag}>`].join(naka);
const sn = (a, b, as, bs, naka, c = '', t = 0, tag = 'div') => `<${tag} class="sn${c ? ' ' + c : ''}" style="--a:${a}%;--b:${b}%;--as:${as}%;--bs:${bs}%${t ? `;--t:${t}px` : ''}">${naka}</${tag}>`;
const gun = (c, ...x) => `<div class="y-gun ${c}">${x.filter(Boolean).join('\n')}</div>`;
const chika = na => [ICHI[na](false), ICHI[na](true)];
const naka2 = (A, i) => (A[i] + A[i + 1]) / 2;
const futae = (b, c = 'y-om') => { const B = kugiru(b.html); return `<p class="${c}">${B.map((x, i) => `<span${i === B.length - 1 ? ' class="y-om2"' : ''}>${x}</span>`).join('')}</p>`; };   // 最後の文だけ大きく

export const ATAMA = {
  // 4枚の田。畦が日付、田が日数
  'close-faster': (p, H) => {
    const T = tane(p, H), b = p.sections[0].blocks.find(b => b.moto === 'f4'), li = [...b.html.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), [A, Q] = chika('close-faster'), cap = b.caption.split('<br>');
    const zu = fig(b, H, 'nittei', `<ol>${li.slice(0, 5).map((t, i) => ten(A[i], Q[i], 'hi', 0, 'li', t)).join('')}</ol><ol>${li.slice(5).map((t, i) => ten(naka2(A, i), naka2(Q, i), 'aida', 32, 'li', `<b>${t}</b>`)).join('')}</ol><figcaption>${sn(6, 50, 4, 50, cap[0], 'c0', 72, 'span')}${sn(72, 94, 73, 96, cap[1], 'c1', 72, 'span')}</figcaption>`, { nashi: 1 });
    return atama(p, H, gun('a', T.michi, T.h1, T.chosha) + gun('b', futae(T.P[1]), T.yuku(['#dougu', '5つの日付から、止まった所を見つける', 'oshi'])) + gun('c', T.takeH, T.take(0), T.take(1)) + gun('d', T.p(0), T.p(2)), { fuchi: zu });
  },
  // 途切れない道（会社）と、分かれて戻る道（委託先）
  'closing-outsourcing': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, P = [...b.html.matchAll(/<p>(?!<strong>)([\s\S]*?)<\/p>/g)].map(m => m[1]), k = P[1].split(/<br\s*\/?>/);
    const zu = fig(b, H, 'michi', `<ul><li class="kaisha"><p class="na"><strong>会社</strong></p><p class="fu" style="--x:27%;--xs:20%">${P[0]}</p><p class="fu" style="--x:74%;--xs:77%">${k.map(x => `<span>${x.trim()}</span>`).join('')}</p></li><li class="itaku"><p class="fu" style="--x:50%;--xs:50%"><strong>委託先</strong> <span>${P[2]}</span></p></li></ul>`);
    return atama(p, H, gun('a', T.michi, T.h1) + gun('b', T.takeH, T.take(0, 'y-om2'), T.take(1), T.yuku(['#dougu', '任せる作業を、1行の取り決めにする', 'oshi'])) + gun('c', T.p(0), T.chosha), { fuchi: zu });
  },
  // 2つの池。率と金額を切り替えると、大小が入れ替わる
  'consolidation-package': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, svg = b.svg, s = [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]), [A, Q] = chika('consolidation-package');   // 図の数は、正本の図から取り出す
    const [zan, z1, uri, u1, ritsu, gaku, r1, r2, g1, g2, riyu] = s, B = kugiru(T.P[0].html);
    const zu = `<figure class="b-zu z-ike" role="group" aria-label="${H.attr(moji((svg.match(/<desc[^>]*>([^<]+)/) || [])[1]))}"><dl>${ten(A[0], Q[0], 'i0', 0, 'div', `<dt><b>${zan}</b> ${z1}</dt><dd class="r"><small>${ritsu}</small>${r1}</dd><dd class="g"><small>${gaku}</small>${g1}</dd>`)}${ten(A[1], Q[1], 'i1', 0, 'div', `<dt><b>${uri}</b> ${u1}</dt><dd class="r"><small>${ritsu}</small>${r2}</dd><dd class="g"><small>${gaku}</small>${g2}</dd>`)}</dl></figure>`;
    return atama(p, H, `<fieldset class="er kiri y-js"><legend class="vh">大きさの見方</legend><div class="er-n"><label><input type="radio" name="mikata" value="r"><span>${ritsu}で見る</span></label><label><input type="radio" name="mikata" value="g" checked><span>${gaku}で見る</span></label></div></fieldset>` + gun('a', T.michi, T.h1) + `<p class="b y-soe">${B.map((x, i) => i ? x : `<span class="y-om">${x}</span>`).join('')}</p>` + gun('c', T.yuku(['#dougu', '閾値を動かして、理由を書いてもらう増減を見る', 'oshi']), `<p class="b-chu">${b.caption}</p>`, T.chosha), { fuchi: zu });
  },
  // 並木の幅を、そのまま縁に刻む。128 = 110 + 12 + 6
  'intercompany-balances': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, I = b.blocks[0].items, d = i => `<dt>${I[i].dt}</dt><dd>${I[i].dd}</dd>`;
    const zu = fig(b, H, 'zan', `<dl>${sn(7, 93, 3.4, 96.6, d(0), 'z0')}${sn(7, 81, 3.4, 83.6, d(1), 'z1', 36)}<div class="sa"><dt>${I[2].dt}</dt><dd>${I[2].dd.replace(/^(\d+)/, '<b>$1</b>')}</dd></div>${sn(81.4, 89, 84.2, 92.2, d(3), 'z2', 36)}${sn(89.4, 93, 92.8, 96.6, d(4), 'z3', 36)}</dl>`);
    return atama(p, H, gun('a', T.michi, T.h1) + gun('b', T.takeH, T.take(0, 'y-om'), T.take(1), T.yuku(['#dougu', '片方だけの請求書を、たどってみる', 'oshi'])) + `<div class="c">${zu}</div>` + `<div class="d">${T.chosha}</div>`);
  },
  // 大きさの順の8軒。いちばん小さい1軒が、2番目へ
  'subsidiary-closing': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, li = [...b.html.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), riyu = (b.html.match(/<p>([^<]+)<\/p>/) || [])[1], [A] = chika('subsidiary-closing'), J = [0, 1, 2, 3, 4, 5, 6, 7], K = ICHI['subsidiary-closing'](false, J), kan = n => 6.5 + n * 12.4, JQ = [0, 2, 3, 4, 5, 6, 7, 1];   // スマホの丸は、8つを同じ間で並べる
    const zu = fig(b, H, 'hachi', `<ul>${li.map((t, i) => `<li>${`<label><input type="radio" name="jun" value="${i ? 'tashikame' : 'kibo'}"${i ? ' checked' : ''}><span>${t}</span></label>`}</li>`).join('')}</ul><div class="maru" aria-hidden="true">${[15, 13, 11, 9.5, 8.5, 7.5, 6.5, 5.5].map((r, i) => `<i${i === 7 ? ' class="ko"' : ''} style="--x:${(A[i] / 10).toFixed(2)}%;--xs:${kan(JQ[i]).toFixed(1)}%;--kx:${(K[i] / 10).toFixed(2)}%;--kxs:${kan(i).toFixed(1)}%;--r:${r}"></i>`).join('')}</div>${ten(A[7], kan(1) * 10, 'riyu', 0, 'p', riyu)}`);
    return atama(p, H, gun('a', T.michi, T.h1, T.p(0)) + gun('b', T.takeH, T.take(0, 'y-om'), T.take(1), T.p(1), T.yuku(['#dougu', '自社グループの順番を、並べてみる', 'oshi']), T.chosha), { fuchi: zu });
  },
  // 2本の畦に日付。畝は、続くものが決定、切れたものが案
  'accounting-changes-2027': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, D = b.blocks.find(x => x.type === 'dl').items, [A, Q] = chika('accounting-changes-2027'), ul = b.html.slice(b.html.indexOf('<ul>'));
    const G = [...ul.matchAll(/<li><p><strong>([^<]+)<\/strong><\/p>\s*<ul>([\s\S]*?)<\/ul><\/li>/g)].map(m => [m[1], [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1].replace(/<br\s*\/?>/g, ''))]);
    const zu = fig(b, H, 'jiku', `<dl>${D.map((d, i) => ten(A[i], Q[i], 'hi', 0, 'div', `<dt>${d.dt}</dt><dd>${d.dd}</dd>`)).join('')}</dl><p class="z-dai y-om">${H.dai(b.title, b.kire)}</p><ul class="kimari">${G.map(([k, x], i) => `<li class="${i ? 'an' : 'ketsu'}"><p><strong>${k}</strong></p><ul>${x.map(t => `<li>${t}</li>`).join('')}</ul></li>`).join('')}</ul>`);
    return atama(p, H, gun('a', T.michi, T.h1, T.yuku(['#dougu', '自社の決算月で、日付を確かめる', 'oshi'])) + gun('b', T.takeH, T.take(0), T.take(1)) + `<div class="c">${zu}</div>` + gun('d', T.p(0), T.p(1), T.chosha));
  },
  // 6つの段階の名。大きさは、96 を 1・2・3・4・5・6 で割る
  'jsox-guide': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, B = b.blocks, li = (i, n) => `<li style="--n:${n}"><p><small>${i.no}</small> <strong>${H.nb(i.title)}</strong>${i.sub ? ` <span>${i.sub}</span>` : ''}</p></li>`;
    const zu = fig(b, H, 'enkin', `<ol>${B[0].items.map(i => li(i, 1)).join('')}</ol><p class="soto-gawa">${B[1].html}</p><ol start="2">${B[2].items.map((i, n) => li(i, n + 2)).join('')}</ol>`);
    return atama(p, H, gun('a', T.michi, T.h1) + gun('b', T.takeH, T.take(0, 'y-om'), T.yuku(['#dougu', '是正の期限を、日付で確かめる', 'oshi'])) + `<div class="c">${zu}</div>` + gun('d', T.take(1), T.p(0), T.chosha));
  },
  // 切れない岸と、短い葦の帯
  'jsox-outsourcing': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, li = [...b.html.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), P = [...b.html.matchAll(/<p>(?!<strong>)([^<]+)<\/p>/g)].map(m => m[1]), X = [[10, 13], [69, 62], [91, 88]], Y = [[34, 30], [66, 72]];
    const zu = fig(b, H, 'kishi', `<ul><li class="keiei"><p class="na"><strong>経営者</strong></p><ol>${li.slice(0, 3).map((t, i) => `<li class="fu f${i}" style="--x:${X[i][0]}%;--xs:${X[i][1]}%">${t}</li>`).join('')}</ol><ul>${li.slice(3).map((t, i) => `<li class="yari w${i}" style="--x:${Y[i][0]}%;--xs:${Y[i][1]}%">${t}</li>`).join('')}</ul></li><li class="senmon"><p><strong>外部の専門家</strong></p> <p>${P[0]}</p></li></ul>`), k = T.P[0], t1 = p.hero.lead.filter(b => b.role === 'take')[1], B = kugiru(t1.html);
    return atama(p, H, gun('a', T.michi, T.h1, T.p(0)) + gun('d', T.chosha) + gun('b', T.takeH, `<p class="y-omo2"><span class="y-soe">${B[0]}</span><span class="y-om2">${B[1]}</span></p>`, T.take(1), T.yuku(['#dougu', '委託の前に決めることを、印を付けて確かめる', 'oshi'])), { fuchi: zu });
  },
  // 4つの山が、4つの期。監査証明が要る2つだけ、藍が深い
  'ipo-audit-prep': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, li = [...b.html.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), [A, Q] = chika('ipo-audit-prep');
    const zu = fig(b, H, 'ki', `<ol>${li.slice(0, 4).map((t, i) => ten(A[i], Q[i], 'ki k' + i, 0, 'li', `<b>${t}</b>`)).join('')}</ol><ul><li class="kaishi" style="--x:28%;--xs:25%">${li[4]}</li>${ten(A[3], Q[3], 'shinsei', 46, 'li', li[5])}${sn(28, 72, 25, 75, li[6], 'niki', 46, 'li')}</ul>`);
    const tsuki = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('');
    return atama(p, H, gun('a', T.michi, T.h1, T.p(1, 'y-om')) + `<section class="b kami dg-ki" id="dougu" aria-labelledby="dg-dai"><h2 class="min" id="dg-dai">N-2期は、いつ始まるか</h2><div class="erabi y-js"><label>決算月<select id="ki-tsuki">${tsuki}</select></label><label>上場を申請する期<select id="ki-n"><option value="2030" selected>2030年3月期</option></select></label></div><p class="kotae" role="status" aria-live="polite" id="dg-bun"><span>N-2期の開始日<span class="vh">は、</span></span><strong>2027年4月1日</strong><span class="vh">です。</span><small>3月決算で、2030年3月期に申請する場合です。</small></p><p class="dg-okuru y-js"><button type="button" class="oshi" data-utsusu="#dg-bun">写す</button><a class="oshi" href="contact.html#form" data-okuru-kara="#dg-bun">相談の文にする</a></p></section>` + gun('c', T.takeH, T.take(0), T.take(1)) + gun('d', T.p(0), T.chosha), { fuchi: zu });
  },
  // 6段の棚田。水が流れるのは、いまの流れの4段
  'ipo-internal-control': (p, H) => {
    const T = tane(p, H), b = p.hero.figure, li = [...b.html.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]), X = [11, 27, 43, 59, 75, 91], Q = [13, 38, 63, 88, 30, 72];
    const zu = fig(b, H, 'nagare', `${sn(5, 65, 4, 96, '<span class="na">いまの流れ</span>', 'ima', 0, 'p')}<ol>${li.map((t, i) => `<li class="fu n${i + 1}" style="--x:${X[i]}%;--xs:${Q[i]}%"><b>${t}</b></li>`).join('')}</ol>`);
    return atama(p, H, gun('a', T.michi, T.h1) + gun('b', futae(T.P[0]), T.yuku(['#dougu', '1つの取引を、4つの記録でたどる', 'oshi'])) + gun('d', T.chosha) + gun('c', T.takeH, T.take(0), T.take(1)), { fuchi: zu });
  },
};

// ── 見本 ──
const iro = { high: '高', mid: '中', low: '低' };
Object.assign(ATAMA, {
  // 85日の目盛りの上に、主な7つの日
  'sample-closing': (p, H) => {
    const T = tane(p, H), b = p.sections[0].blocks[0], hi = i => { const [, m, d] = moji(i.time).match(/(\d+)月(\d+)日/); return (Date.UTC(2027, m - 1, d) - Date.UTC(2027, 2, 31)) / 864e5; }, X = d => 60 + 800 * d / 85;
    const zu = `<figure${H.at({ class: 'b-zu z-hizuke', role: 'group', 'aria-label': b.alt, id: b.id })}><ol>${b.items.map((i, n) => `<li class="fu${i.main ? ' omo' : ''} n${n}" style="--x:${(X(hi(i)) / 10).toFixed(2)}%;--xs:${(X(hi(i)) / 10).toFixed(2)}%"><small>${i.time}</small><b>${H.nb(i.title)}</b><span>${i.sub}</span>${i.tag ? `<em>${i.tag}</em>` : ''}</li>`).join('')}</ol></figure>`;
    return atama(p, H, gun('a', T.michi, T.h1) + gun('b', T.p(0, 'y-om'), T.p(1), T.yuku(['#s3', '22の作業を見る', 'oshi'], ['contact.html#ask-close-schedule', '決算の日程を相談する', 'sen', ' data-toi'])), { fuchi: zu });
  },
  // 8本の杭。高い4本が、手前
  'sample-jsox': (p, H) => {
    const T = tane(p, H), I = p.sections[2].blocks.find(b => b.role === 'issue').items, [A, Q] = chika('sample-jsox'), g = {}; I.forEach((i, n) => (g[i.level] = g[i.level] || []).push(n));
    const zu = `<div class="z-kui" aria-hidden="true">${Object.entries(g).map(([k, n]) => sn((A[n[0]] - 45) / 10, (A[n[n.length - 1]] + 45) / 10, (Q[n[0]] - 50) / 10, (Q[n[n.length - 1]] + 50) / 10, `<span>優先度　<b>${iro[k]}</b></span>`, k)).join('')}${I.map((i, n) => `<span class="fu" style="--x:${A[n] / 10}%;--xs:${Q[n] / 10}%;top:44px">${H.nb(i.q)}</span>`).join('')}</div>`;
    return atama(p, H, gun('a', T.michi, T.h1) + gun('b', T.p(0, 'y-om'), T.p(1), T.yuku(['#s3', '8つの課題を見る', 'oshi'], ['contact.html#ask-jsox-review', '内部統制の現状診断を相談する', 'sen', ' data-toi'])), { fuchi: zu });
  },
  // 知らせの日付の間が、そのまま鳥の間
  news: (p, H) => {
    const T = tane(p, H), D = p.sections[0].blocks[0].items.map(i => (i.dt.match(/\d{4}\.\d\d\.\d\d/) || [''])[0]), h = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5, a = h(D[D.length - 1]), z = h(D[0]);
    const X = s => 9 + (h(s) - a) / (z - a) * 80, Q = s => 10 + (h(s) - a) / (z - a) * 74;
    return atama(p, H, gun('a', T.michi, T.h1), { fuchi: `<div class="z-tori" aria-hidden="true">${D.map((s, i) => `<span class="fu${i > 0 && i < 4 ? ' dake' : ''}" style="--x:${i < 4 ? TORI(false)[i] / 10 : X(s).toFixed(2)}%;--xs:${i < 4 ? TORI(true)[i] / 10 : Q(s).toFixed(2)}%">${i > 0 && i < 4 ? '' : s}</span>`).join('')}</div>` });
  },
  sitemap: (p, H) => { const T = tane(p, H), n = p.sections.reduce((s, x) => s + x.blocks[0].items.length, 0); return atama(p, H, gun('a', T.michi, T.h1) + `<form class="b y-js shiboru" id="dougu" role="search" onsubmit="return false"><div class="ran"><label for="shiboru">ページの名前で絞り込む</label><input id="shiboru" type="search" autocomplete="off" placeholder="連結、J-SOX、社外監査役"></div><p class="kekka" role="status" aria-live="polite" id="dg-bun">${n}の行き先</p></form>` + `<p class="c y-om">${T.P[0].html}</p>`); },
  // いまの場面を選ぶと、読む1本が決まる
  journal: (p, H) => {
    const T = tane(p, H), A = p.sections.slice(0, 4).flatMap(s => s.blocks[0].items).filter(x => !/pdf/.test(x.href)), O = {
      'close-faster': ['そこまでの準備で、勝負はついています。', '#s1'], 'closing-outsourcing': ['会計処理の決定と、書類を作成して提出する責任は、委託しても会社に残ります。', '#balance-roles'], 'consolidation-package': ['閾値は、金額で決める', '#s2'],
      'intercompany-balances': ['12万円と6万円で、差額の18万円をすべて説明できます。', '#s2'], 'subsidiary-closing': ['伝票を起こした人が自分で承認し、ほかの人の確認もなければ、小規模な子会社でも優先して確かめます。', '#s2'], 'accounting-changes-2027': ['2027年4月から変わることと、まだ案のこと。', '#s6'],
      'jsox-guide': ['まず、経営者が財務報告への影響を考え、評価範囲を決めます。', '#s3'], 'jsox-outsourcing': ['評価の結論に責任を負うのは経営者です。', '#journal-review'], 'ipo-audit-prep': ['監査を受ける期に入る前に、会計処理の根拠を後からたどれるようにしておきます。', '#s2'], 'ipo-internal-control': ['いまの流れを確かめることから始まります。', '#s1'],
      'sample-closing': ['子会社の提出日は、親会社がその資料を使う日から逆算します。', '#s3'], 'sample-jsox': ['内部統制の現状診断で見つけた課題を、優先度に沿って工程表にまとめた例です。', '#s3'] };
    const na = x => x.href.replace('.html', ''), ima = A.find(x => na(x) === 'intercompany-balances');
    return atama(p, H, gun('a', T.michi, T.h1, T.p(0)) + `<section class="b kami erabu1" id="dougu" aria-labelledby="dg-dai"><h2 class="min" id="dg-dai">いまの場面から選ぶ</h2><label class="dn y-js"><span>いま、気になっていること</span><select id="bamen">${A.map(x => `<option value="${na(x)}"${x === ima ? ' selected' : ''}>${x.sub}</option>`).join('')}</select></label><div id="dg-bun" role="status" aria-live="polite"><p class="er1-dai">${ima.t}</p><p class="er1-omo min">${O[na(ima)][0]}</p></div><p><a class="oshi koi" id="er1-saki" href="${ima.href}${O[na(ima)][1]}">この記事を読む</a></p></section><script type="application/json" id="bamen-atai">${JSON.stringify(Object.fromEntries(A.map(x => [na(x), [x.t, ...O[na(x)]]])))}</script>`);
  },
  // 暗がりの中の、3つの行き先。触れると、壁がずれて外が開く
  404: (p, H) => {
    const T = tane(p, H), l = p.hero.lead.find(b => b.type === 'links').items, B = p.hero;
    return `<header class="y-atama ya-404">${mado(p, { naka: `<div class="kurai"><p class="d-label" lang="en">${B.label}</p><h1 class="min">${H.dai(p.hero.h1Lines[0])}<br>${H.dai(p.hero.h1Lines[1])}</h1><p class="en" lang="en">${B.en}</p>${T.p(0)}<ul>${l.map(x => `<li><a${H.at({ href: x.href, class: x.main ? 'omo' : undefined, 'data-toi': /contact\.html/.test(x.href) || undefined })}>${x.t}</a></li>`).join('')}</ul></div>` })}</header>`;
  },
});
