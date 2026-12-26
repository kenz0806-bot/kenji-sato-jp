// 業務の側：その場で使える道具。どれも見本が入った状態で始まり、JS が無いときは、そのままの見本として読める
import { GM, st, S, miru, nuki, n2 } from './gyoumu-bamen.mjs';
import { soeru } from './kotoba.mjs';

// 結果を相談の一文にして渡す所。どの道具も同じ形
export const okuri = (H, id, bun, o = {}) => `<div class="okuri" data-soudan><p class="ok-bun" id="${id}" aria-live="polite">${bun}</p><p class="ok-osu"><a class="tobira" href="contact.html" data-okuru-kara="#${id}">この文で相談する</a><button class="shizuka" type="button" data-utsusu="#${id}" hidden>文をコピー</button></p></div>`;
const dg = (H, na, id, title, naka, o = {}) => `<section class="ba dougu dg-${na} ${o.cls || ''}" id="${id}" aria-labelledby="${id}-dai" data-dougu="${na}"><div class="dg-ue"><h2 class="s-midashi" id="${id}-dai">${H.dai(title)}</h2>${o.soe ? `<p class="dg-soe">${o.soe}</p>` : ''}</div>${naka}</section>`;

// ── 決算：締めたあとに、仕訳を一つ直した。2つの書類を重ねると、ちがう桁だけに色が残る ──
const SHO = [['元帳', '1,180'], ['集計表', '1,200'], ['決算短信の案', '1,200'], ['計算書類の案', '1,200'], ['有価証券報告書の案', '1,200']];
const keta = s => [...s].map(c => c === ',' ? '<i class="ten">,</i>' : `<i>${c}</i>`).join('');
export const shusei = (p, H) => dg(H, 'shusei', 'shusei', '締めたあとに、仕訳を一つ直した。', `<div class="kz">
<div class="kz-e" data-kz-e data-tomosu data-chigau>${GM}<p class="kz-na" aria-hidden="true"><span data-kz-g>元帳</span><span data-kz-m>集計表</span></p><p class="kz-suu" aria-hidden="true"><b class="g">${keta('1,180')}</b><b class="m">${keta('1,200')}</b></p></div>
<div class="kz-migi"><p class="kz-shiji" id="kz-shiji"><span>2つ選んで、重ねる</span><small>架空の売掛金（百万円）</small></p><div role="group" aria-labelledby="kz-shiji"><ul class="kz-erabu">${SHO.map((x, i) => `<li><button type="button" data-kz-b aria-pressed="${i < 2}"><span>${x[0]}</span><b>${x[1]}</b></button></li>`).join('')}</ul></div></div>
<dl class="kz-kekka" aria-live="polite"><div><dt>分かること</dt><dd data-kz-wakaru>集計表は、元帳と20ちがう。直した数字が、まだ入っていない。</dd></div><div><dt>まだ分からないこと</dt><dd data-kz-mada>書類の案に、どちらの数字が入っているか。</dd></div></dl>
<p class="kz-naosu"><button type="button" data-kz-naosu hidden>集計表を、元帳に合わせて直す</button></p></div>
${okuri(H, 'shusei-bun', '締めたあとに仕訳を直したとき、集計表と、決算短信・計算書類・有価証券報告書の案を、どの順で確かめるかを決めたいです。')}`, { soe: '直した数字は、元帳にだけ入っている。' });

// ── J-SOX：6つの窓。ある資料の窓は、2つの光が重なって白い ──
const TANAMAE = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画', '監査法人への説明資料'];
export const mado6 = (p, H, d) => {
  let mae = null; const tsugi = d.items[2];
  return `<section class="m6" data-dougu="mado6" aria-labelledby="m6-dai"><h2 id="m6-dai">いま、どこまでありますか。</h2>
<ol>${d.items.map((i, n) => { const k = i.group && i.group !== mae ? i.group : ''; mae = i.group; return `<li${n < 2 ? ' class="aru"' : ''} style="${st({ n })}" data-dai="${H.attr(H.text(i.title))}" data-toi="${H.attr(H.text(i.sub))}" data-kimeru="${H.attr(i.io[1].v)}" data-saki="#${i.id}" data-mono="${TANAMAE[n]}">${k ? `<p class="m6-kumi">${k}</p>` : ''}${GM}<button type="button" aria-pressed="${n < 2}"><span>${H.nb(TANAMAE[n])}</span><small data-m6-j>${n < 2 ? 'ある' : 'まだ'}</small></button></li>`; }).join('')}</ol>
<div class="m6-kekka" aria-live="polite"><p class="m6-toi"><small>次に確かめること</small><span data-m6-toi>${H.nb(tsugi.sub)}</span></p><p class="m6-saki"><a href="#${tsugi.id}" data-m6-saki>${tsugi.title}</a><span>貴社が担うこと：<b data-m6-kimeru>${tsugi.io[1].v}</b></span></p></div>
<label class="m6-shiteki"><input type="checkbox" data-m6-shiteki><span>監査法人から、不備の指摘を受けている</span></label>
${okuri(H, 'm6-bun', '内部統制の評価について、いま手元にあるのは、評価範囲の検討資料と3点セットです。次の「整備状況の評価」から、相談したいです。')}</section>`;
};

// ── IPO：期の暦。48か月の軸に、残っている時間だけ光が当たる ──
export const koyomi = (p, H, d) => {
  const KI = [['N-3', '申請の3期前', [0]], ['N-2', '申請の2期前', [1, 2]], ['N-1', '申請の1期前', []], ['N', '申請期', [3]]];
  return `<section class="ky" data-dougu="koyomi" aria-labelledby="ky-dai"><div class="ky-ue"><h2 class="vh" id="ky-dai">期の暦</h2><p class="ky-erabu" hidden><label><span>決算月</span><select data-ky-tsuki>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label><span>申請する期</span><select data-ky-ki></select></label></p><p class="ky-ato" data-ky-ato aria-live="polite" hidden></p></div>
<div class="ky-e" data-tomosu data-tashika="0"><i class="hk g"></i><i class="hk m"></i><p class="ky-kyou" data-ky-kyou hidden><span>きょう</span></p><ol>${KI.map(([a, b, x], n) => `<li style="${st({ n })}"><strong>${a}期</strong><small data-ky-hi="${n}">${b}</small>${x.map(k => `<a href="#${d.items[k].id}">${H.nb(d.items[k].title)}</a>`).join('')}</li>`).join('')}</ol><p class="ky-taishou"><span>${H.nb('監査証明が必要な2期')}</span></p></div>
<div class="ky-shita"><p class="ky-bun" data-ky-bun>${H.nb('申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。')}</p>${okuri(H, 'ky-bun2', '上場準備で、申請の2期前（N-2期）が始まる前に、何をどの順で進めるかを相談したいです。')}</div></section>`;
};

// ── 連結：提出日を決める。内訳がそろう日と、照合を始める日のあいだだけが白い ──
export const teishutsu = (p, H) => dg(H, 'teishutsu', 'teishutsu', '連結パッケージの提出日を決める。', `<div class="tj"><p class="tj-shiro" aria-live="polite"><b data-tj-haba>4月13日から15日まで</b><span data-tj-bun>提出日にできるのは、3日間。</span></p><div class="tj-e" data-tomosu style="--a:13;--b:15"><i class="hk g"></i><i class="hk m"></i><p class="tj-o" aria-hidden="true">照合の前</p><p class="tj-k" aria-hidden="true">内訳がそろったあと</p><ol class="tj-jiku" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<li${i % 7 === 0 ? ' class="s"' : ''}>${i === 0 ? '3/31' : '4/' + i}</li>`).join('')}</ol></div>
<div class="tj-ran"><label class="g"><span>取引先ごとの内訳がそろう日</span><b data-tj-a>4月13日</b><input type="range" min="0" max="23" value="13" data-tj-ra></label><label class="m"><span>親会社が照合を始める日</span><b data-tj-b>4月15日</b><input type="range" min="0" max="23" value="15" data-tj-rb></label></div>
<div class="tj-toi" data-tj-toi hidden><p>${H.nb('合計額で足りるか。取引先ごとの内訳も要るか。')}</p><p>${H.nb('合計額と内訳は、それぞれいつそろうか。')}</p></div></div>
${okuri(H, 'tj-bun', '子会社の内訳がそろうのは4月13日、親会社が照合を始めるのは4月15日です。連結パッケージの提出日をいつにするか、相談したいです。')}`, { soe: '架空の会社。決算日は3月31日。' });

// ── リース：いつから適用か ──
export const itsukara = (p, H) => `<div class="itsu" data-dougu="itsukara"><p><label>決算月 <select data-it-tsuki>${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><strong data-it-kara>2027年4月1日から</strong><span data-it-ki>2028年3月期の期首</span><span data-it-ato hidden></span></p></div>`;
// ── リース：契約を1件、確かめて残す ──
const KEI = [
  ['使う資産が、特定されているか。', '特定されている', '特定されていない', 'まだ分からない', '倉庫のB区画。契約書の別紙に、場所が書いてある。'],
  ['使うことで得る利益の、ほとんどすべてが自社のものか。', '自社のもの', 'ほかの会社も使う', 'まだ分からない', '空いているときに、倉庫会社がほかの荷物を置けるか。'],
  ['どう使うかを、自社が決められるか。', '自社が決める', '倉庫会社が決める', 'まだ分からない', '何を、いつ、どこに置くか。']];
export const keiyaku = (p, H) => dg(H, 'keiyaku', 'keiyaku', '保管料の契約に、リースは含まれるか。', `<div class="ke"><ol class="ke-toi">${KEI.map((k, n) => { const v = [0, 2, 0][n]; return `<li data-v="${v}"><fieldset>${GM}<legend>${H.nb(k[0])}</legend><p>${H.nb(k[4])}</p><div>${[1, 2, 3].map((x, j) => `<label><input type="radio" name="ke${n}" value="${j}"${j === v ? ' checked' : ''}><span>${k[x]}</span></label>`).join('')}</div></fieldset></li>`; }).join('')}</ol>
<div class="ke-kiroku men awase"><h3>残す記録</h3><dl aria-live="polite">${['資産', '利益', '指図'].map((x, n) => `<div><dt>${x}</dt><dd data-ke-r="${n}">${[KEI[0][1], KEI[1][3], KEI[2][1]][n]}</dd></div>`).join('')}<div class="ke-tsugi"><dt>次にすること</dt><dd data-ke-tsugi>契約書と、実際の使い方を確かめる。</dd></div></dl></div></div>
${okuri(H, 'ke-bun', '倉庫の保管料の契約に、リースが含まれるかを確かめています。使うことで得る利益のほとんどすべてが自社のものかが、まだ分かりません。契約書のどこを見ればよいでしょうか。')}`, { soe: '架空の契約。3つを確かめて、理由を残す。' });

// ── 社外CFO：壁いっぱいの月次の表 ──
const KESSAI = [['投資を決める', ['営業利益', '現金及び預金', '借入金']], ['採用を決める', ['売上高', '人件費', '営業利益']]];
export const kazuhyou = (p, H) => {
  const r = H.tane('cfo-hyou'), M = 12, z = (a, b) => Array.from({ length: M }, () => Math.round(a + (r() - .5) * b)), U = z(4200, 700), G = U.map(x => Math.round(x * (.62 + (r() - .5) * .04))), A = U.map((x, i) => x - G[i]), J = z(610, 40), K = z(120, 60), T = Array(M).fill(150), D = Array(M).fill(84), Q = z(46, 18), E = z(58, 30), O = z(190, 60), I = A.map((x, i) => x - J[i] - K[i] - T[i] - D[i] - Q[i] - E[i] - O[i]);
  let gen = 3150; const kari = Array.from({ length: M }, (_, i) => 2400 - i * 35), C = I.map(x => (gen += Math.round(x * .7 - 35))), L = [['売上高', U], ['売上原価', G], ['売上総利益', A], ['人件費', J], ['広告宣伝費', K], ['地代家賃', T], ['減価償却費', D], ['水道光熱費', Q], ['旅費交通費', E], ['その他の経費', O], ['営業利益', I], ['現金及び預金', C], ['借入金', kari]];
  const fu = x => (x < 0 ? '△' : '') + Math.abs(x).toLocaleString('en-US'), k = KESSAI[1];
  return `<div class="hy" data-dougu="kazuhyou"><div class="hy-osu" role="group" aria-label="会議で決めること">${KESSAI.map((x, i) => `<button type="button" aria-pressed="${i === 1}" data-hy="${x[1].join(',')}">${x[0]}</button>`).join('')}</div><p class="hy-kotae" aria-live="polite"><span data-hy-k>${k[1].join('、')}</span></p><p class="hy-kakuu">架空の会社の月次の数字（百万円）</p>
<div class="hy-e" aria-hidden="true"><i class="hk g"></i><table><tbody>${L.map(([na, V]) => `<tr data-na="${na}"${k[1].includes(na) ? ' class="yomu"' : ''}><th>${na}</th>${V.map(x => `<td>${fu(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>${L.map(([na], i) => k[1].includes(na) ? `<i class="hk m" style="--n:${i}"></i>` : '').join('')}</div></div>`;
};
// ── 社外CFO：会議の資料を減らす ──
const HERA = [['売上高', 1, 0, 0], ['売上総利益率', 0, 1, 0], ['人件費', 1, 0, 0], ['現金及び預金', 0, 1, 1], ['水道光熱費', 0, 0, 0], ['旅費交通費', 0, 0, 0]], HTOI = ['会議で決めることに使う', 'ここまで動いたら手を打つ、と決めている', '過去に、手を打つきっかけになった'];
export const herasu = (p, H) => dg(H, 'herasu', 'herasu', '会議の資料を、減らす。', `<div class="hr"><div class="hr-atama" aria-hidden="true"><span>数字</span>${HTOI.map(x => `<span>${H.nb(x)}</span>`).join('')}</div><ul>${HERA.map((x, n) => `<li${x[1] || x[2] || x[3] ? ' class="nokosu"' : ''}>${GM}<input type="text" value="${x[0]}" aria-label="数字の名前" maxlength="16" data-hr-na>${HTOI.map((t, j) => `<label><input type="checkbox"${x[j + 1] ? ' checked' : ''}><span>${t}</span></label>`).join('')}<b data-hr-j>${x[1] || x[2] || x[3] ? '残す' : '外せるか'}</b></li>`).join('')}</ul><p class="hr-kekka" aria-live="polite"><b data-hr-n>4</b><span>つ残る。</span></p></div>
${okuri(H, 'hr-bun', '経営会議の資料に載せる数字を見直しています。水道光熱費と旅費交通費は、会議で決めることにも、手を打つきっかけにも使っていません。外してよいか、相談したいです。')}`, { soe: '一つも当てはまらない数字に、色が残る。名前は書き換えられる。' });

// ── 全国・大阪：2つの光の円。中心の間は、実際の距離から ──
export const enkei = (p, H, f) => {
  const c = f.blocks.find(x => x.type === 'compare'), [jimu, kisha] = c.head, o = p.name === 'osaka';
  return `<figure class="ek ek-${p.name}" id="${f.id || 'basho'}" role="group" aria-label="${H.attr(f.alt)}" data-dougu="enkei" data-ima="${o ? 1 : 0}">${H.mado(f.ids)}<div class="ek-e" data-tomosu><i class="hk g maru"></i>${o ? '' : '<i class="hk m obi"></i><i class="hk g obi"></i>'}<i class="hk m maru"></i><p class="ek-s" data-ek-s>${H.nb(c.items[o ? 1 : 0].sub)}</p><p class="ek-j">${H.nb(jimu.t)}</p><p class="ek-k">${H.nb(kisha.t)}</p></div>
<ul class="ek-osu">${c.items.map((i, n) => `<li><button type="button" aria-pressed="${n === (o ? 1 : 0)}" data-ek="${n}"><b>${i.title}</b><span>${H.nb(i.sub)}</span><small>${i.tag}</small></button></li>`).join('')}</ul></figure>`;
};

// ── 業務内容：見本2枚。日程は、1日を同じ高さにして日付の所に置く。工程は、進める月に色を置く（緑＝いま、紅紫＝これから） ──
export const hinichi = (b, H) => `<div class="mh-hi"><dl>${b.items.map(i => `<div style="${st({ n: i.day })}"${i.main ? ' class="omo"' : ''}><dt>${i.dt}</dt><dd>${i.dd.split('<br>').map(x => `<span>${H.nb(x)}</span>`).join('')}</dd></div>`).join('')}</dl></div>`;
export const koutei = (b, H) => { const T = 3, masu = n => '<td></td>'.repeat(n);
  return `<table class="mh-ko"><thead><tr>${b.head.map(h => `<th scope="col">${h.t}</th>`).join('')}</tr></thead><tbody>${b.items.map(i => `<tr${i.main ? ' class="ima"' : ''}><td>${i.no || ''}</td><th scope="row">${H.nb(i.title)}</th><td>${i.tag || ''}</td>${i.etc ? masu(T) : masu(i.from1 - 1) + `<td class="mh-su" colspan="${i.to1 - i.from1 + 1}"><span class="vh">進める月</span></td>` + masu(T - i.to1)}</tr>`).join('')}</tbody></table>`; };

// ── 事務所について：2つの原則が重なる ──
export const gensoku = (p, H, cr, say) => `<figure class="gs" id="gs" role="group" aria-label="Key Structure（構造を見つける）と Keep it Simple（足さない）が重なっている" data-tomosu><i class="hk g maru"></i><i class="hk m maru"></i>${cr.items.map((i, n) => `<div class="gs-${n ? 'm' : 'g'}"><h3>${i.title}<span lang="en">${n ? 'Keep it Simple' : 'Key Structure'}</span></h3><p>${i.html}</p></div>`).join('')}<p class="gs-say">${H.nb(say.html)}</p></figure>`;

// ── お問い合わせ：いまと、これから。書くほど2つが寄って、1つの文になる ──
export const soudanGamen = (p, H, T) => {
  const f = p.sections[0], s1 = p.sections[1], s2 = p.sections[2], b = miru(f.blocks, 'form'), [l, n] = p.hero.lead, pe = miru(s1.blocks, 'person');
  const futatsu = `<div class="ft" data-ft><div class="ft-e"><i class="hk g"></i><i class="hk m"></i><label for="ft-ima"><span>いま、困っていること</span><textarea id="ft-ima" rows="3" placeholder=""></textarea></label><label for="ft-kore"><span>こうしたい、ということ</span><textarea id="ft-kore" rows="3"></textarea></label></div><p class="f-soe"><span class="nb">上の2つに書くと、</span><span class="nb">下の欄が文になります。</span><span class="nb">下の欄だけでも送れます。</span></p></div>`;
  const html = H.block(b).replace('id="askForm"', 'id="askForm" data-tsunaida').replace('<div class="f-ran" data-ran="message">', futatsu + '<div class="f-ran" data-ran="message">');
  return T.ga(p, H, `<div class="ct-hi">${soeru(p, `<h1 class="d-dai">${H.dai(p.hero.h1)}</h1>`)}<p class="ga-shu">${H.nb(l.html)}</p><p class="ct-hiyou">${H.nb(n.html)}</p></div><section class="ct-form men" id="form" data-setsu aria-label="${H.attr(f.label)}">${H.mado((f.ids || []).filter(i => i !== 'form'))}${html}</section>`)
    + `<div class="hon" data-yomu>${T.shiro(H, s1, H.blocks(nuki(s1.blocks, pe)), { waki: T.hito(H, pe), cls: 'ct-hajime' })}${T.shitsumon(p, H, s2)}</div>` + T.owari(p, H);
};
