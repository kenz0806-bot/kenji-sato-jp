// 読む側の道具：黒い標の上に、欄（左）と答え（右）。はじめに入っているのは、どれも架空の例。動きは js/yomu-<名前>.js
// はじめの答えは、ここに文字で書いてある（js が届かなくても読める）。js は、同じ答えを計算し直すだけ
const TSUKI = (id, v) => `<select id="${id}">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>${i + 1}月決算</option>`).join('')}</select>`;
const ran = (id, na, naka, c = '') => `<p class="yd-r${c ? ' ' + c : ''}"><label for="${id}">${na}</label>${naka}</p>`;
const ita = ({ dai, soe, ran = '', kotae, bun, saki, na = 'この内容で相談する', c = '' }) => `<div class="yd zen${c ? ' ' + c : ''}" data-yd role="group" aria-labelledby="yd-d">
<div class="yd-h"><h3 class="yd-d" id="yd-d">${dai}</h3><p class="yd-s">${soe}</p>${ran}</div>
<div class="yd-k"><div class="yd-a" role="status">${kotae}</div>
<p class="yd-b" id="yd-bun">${bun}</p>
<p class="yd-o"><button class="bt shiro nashi" type="button" data-utsusu="#yd-bun">この文をコピー</button><a class="bt ao" href="contact.html#form" data-p="contact" data-okuru-kara="#yd-bun">${na}</a></p></div>
</div>`;
const fuda = (na, id, L, v) => `<span class="yd-e">${L.map((t, i) => `<label><input type="radio" name="${id}" value="${i}"${i === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</span>`;

export const DOUGU = {
  'close-faster': () => ita({
    dai: '<span class="nb">どこで、</span><span class="nb">止まっているか</span>', soe: 'はじめの日付は、架空の例です。気になった資料を1つ選び、日付を替えてください。',
    ran: `<div class="yd-n5">${[['予定日', '13'], ['受領日', '13'], ['着手日', '15'], ['完成日', '16'], ['確定', '16']].map(([t, d], i) => ran('cf-' + i, t, `<input type="date" id="cf-${i}" value="2027-04-${d}">`)).join('')}</div>`,
    kotae: `<ol class="cf-r">${[['資料の受領待ち', 0], ['業務の集中', 2], ['作業時間', 1], ['完成後の修正', 0]].map(([t, n]) => `<li${n === 2 ? ' class="ao"' : ''} style="--n:${n}"><span class="cf-n">${t}</span><i aria-hidden="true"></i><b>${n}</b>日</li>`).join('')}</ol><p class="yd-t">いちばん長いのは、業務の集中。</p>`,
    bun: '決算の日程を相談したいです。いちばん長いのは「業務の集中」の2日でした。',
  }),
  'closing-outsourcing': () => ita({
    dai: '<span class="nb">1つの作業を、</span><span class="nb">1行で書く</span>', soe: 'はじめは、親子間の残高照合の例です。書き替えて使えます。',
    ran: [['作業', '親子間の残高照合'], ['元資料', '売掛金と買掛金の明細'], ['成果物', '差のある取引の一覧'], ['社内で確認する人', '連結担当者']].map(([t, v], i) => ran('co-' + i, t, `<input type="text" id="co-${i}" value="${v}" maxlength="40" autocomplete="off">`)).join(''),
    kotae: `<ol class="co-r"><li><small>会社が渡す</small><b>売掛金と買掛金の明細</b></li><li class="co-s"><small>委託先がつくる</small><b>差のある取引の一覧</b></li><li><small>会社で確かめる</small><b>連結担当者</b></li></ol><p class="yd-t">4つとも書けました。</p>`,
    bun: '親子間の残高照合を相談したいです。会社が「売掛金と買掛金の明細」を渡し、委託先が「差のある取引の一覧」をつくり、連結担当者が確かめる形を考えています。',
  }),
  'consolidation-package': () => ita({
    dai: '<span class="nb">閾値を、</span><span class="nb">動かしてみる</span>', soe: '3つとも、説明のための数値です。',
    ran: `<p class="yd-r cp-r"><label for="cp-0">閾値</label><output id="cp-o" for="cp-0"><b>1</b>億円</output><input type="range" id="cp-0" min="0" max="10" step="1" value="6"></p>`,
    kotae: `<ul class="cp-k"><li><span><strong>残高</strong> 80万円の減少</span><small>率では 80%</small><b class="fd">詳しい説明までは求めない</b></li><li><span><strong>売上</strong> 3億円の増加</span><small>率では 3%</small><b class="fd ao">理由を書いてもらう</b></li><li><span><strong>人件費</strong> 20%の増加</span><small>人員も給与も減っている</small><b class="fd shiro">金額によらず確かめる</b></li></ul>`,
    bun: '連結パッケージの増減分析を相談したいです。1億円を超える増減に、理由を書いてもらう形を考えています。',
  }),
  'intercompany-balances': () => ita({
    dai: '<span class="nb">18万円の差を、</span><span class="nb">請求書2件でたどる</span>', soe: '親会社の明細にだけ載っていた、2件の請求書。架空の例です。',
    ran: [['12', 0], ['6', 1]].map(([k, n]) => `<fieldset class="ib-f"><legend><b>${k}</b>万円の請求書</legend><p class="yd-r"><span>子会社の元帳に、期末の残高は</span>${fuda('', 'ib-a' + n, ['ある', 'ない'], -1)}</p><p class="yd-r ib-2"><span>両社で、計上した月は</span>${fuda('', 'ib-b' + n, ['同じ', '違う'], -1)}</p></fieldset>`).join(''),
    kotae: `<p class="ib-n"><span>まだ説明できない差</span><b class="ib-x">18</b>万円</p><p class="yd-t">12万円の請求書から、元帳をたどります。</p>`,
    bun: '親子会社の残高照合を相談したいです。説明できない差が、18万円残っています。',
  }),
  'subsidiary-closing': () => ita({
    dai: '<span class="nb">確かめる順を、</span><span class="nb">並べ替える</span>', soe: '8つの会社は、規模の順に1から8まで。数と大きさは、説明のための例です。当てはまる事情を押してください。',
    ran: `<table class="sb-t"><caption class="vh">会社ごとの、当てはまる事情</caption><thead><tr><td></td>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${['人やシステムが変わった', '経理担当者が一人', '長期間、評価範囲外'].map((t, r) => `<tr><th scope="row">${t}</th>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<td><button type="button" aria-pressed="${r === 1 && n === 8}" data-r="${r}" data-n="${n}" aria-label="${n}の会社：${t}"></button></td>`).join('')}</tr>`).join('')}</tbody></table>`,
    kotae: `<ol class="sb-r">${[1, 8, 2, 3, 4, 5, 6, 7].map(n => `<li data-n="${n}"${n === 8 ? ' class="ao"' : ''} style="--s:${9 - n}"><span>${n}</span></li>`).join('')}</ol><p class="yd-t">いちばん大きい会社の次に、8の会社を確かめます。</p>`,
    bun: '子会社の決算の確かめ方を相談したいです。規模の順で8番目の会社（経理担当者が一人）を、先に確かめたいと考えています。',
  }),
  'accounting-changes-2027': () => ita({
    dai: '<span class="nb">貴社の期首は、</span><span class="nb">いつか</span>', soe: '新リース会計基準を、早期適用しない場合です。',
    ran: ran('ac-0', '決算月', TSUKI('ac-0', 3)),
    kotae: `<dl class="ac-r"><div><dt>最初に適用する期首</dt><dd class="ac-a"><time datetime="2027-04-01">2027年4月1日</time></dd></div><div><dt>その年度の末日</dt><dd class="ac-z"><time datetime="2028-03-31">2028年3月31日</time></dd></div></dl><p class="yd-t"></p>`,
    bun: '新リース会計基準の準備を相談したいです。3月決算で、最初に適用する期首は2027年4月1日です。',
  }),
  'jsox-guide': () => ita({
    dai: '<span class="nb">是正は、</span><span class="nb">期末日に間に合うか</span>', soe: '不備が見つかった統制を、いつまでに直すか。はじめの日付は例です。',
    ran: ran('jg-0', '決算月', TSUKI('jg-0', 3)) + ran('jg-1', '是正が終わる予定の日', '<input type="date" id="jg-1" value="2027-02-28">'),
    kotae: `<p class="jg-n"><span>期末日の</span><b class="jg-x">31</b>日<span class="jg-m">前</span></p><p class="yd-t">運用を確かめる日を、期末日までに取れます。</p>`,
    bun: '不備の是正の日程を相談したいです。3月決算で、是正が終わる予定は2027年2月28日です。',
  }),
  'jsox-outsourcing': () => ita({
    dai: '<span class="nb">委託の前に、</span><span class="nb">決まっているか</span>', soe: '決まっているものを押してください。はじめの印は、架空の例です。', c: 'jo',
    ran: `<ul class="yd-c">${[['専門家の知識と経験', 1], ['評価手続の内容', 1], ['評価の対象期間', 0], ['評価範囲', 1], ['サンプル件数', 0], ['報告に含める事項', 1], ['進捗を確かめる日', 1], ['結果を確かめる人', 1]].map(([t, v], i) => `<li><label><input type="checkbox" data-t="${t}"${v ? ' checked' : ''}><span>${t}</span></label></li>`).join('')}</ul>`,
    kotae: `<p class="ib-n"><span>まだ決まっていないこと</span><b class="jo-x">2</b>つ</p><p class="yd-t">評価の対象期間、サンプル件数</p>`,
    bun: 'J-SOXの評価の委託を相談したいです。まだ決まっていないのは、評価の対象期間、サンプル件数です。',
  }),
  'ipo-audit-prep': () => ita({
    dai: '<span class="nb">N-2期は、</span><span class="nb">いつ始まるか</span>', soe: '決算月と、上場を申請する期を選んでください。はじめに入っているのは例です。',
    ran: ran('ia-0', '決算月', TSUKI('ia-0', 3)) + ran('ia-1', '申請する期', '<select id="ia-1"><option value="2030">2030年3月期</option></select>'),
    kotae: `<ol class="ia-r">${[['N-3', '2026年4月1日'], ['N-2', '2027年4月1日'], ['N-1', '2028年4月1日'], ['N', '2029年4月1日']].map(([n, t], i) => `<li${i === 1 || i === 2 ? ' class="on"' : ''}><b>${n}</b>期<span>${t}から</span></li>`).join('')}</ol><p class="yd-t">N-2期は、2027年4月1日に始まります。</p>`,
    bun: '上場準備を相談したいです。3月決算で、2030年3月期の申請を考えています。N-2期は2027年4月1日に始まります。',
  }),
  'ipo-internal-control': () => ita({
    dai: '<span class="nb">取引を1つ選んで、</span><span class="nb">たどる</span>', soe: '確かめられたものを押してください。はじめの印は、架空の例です。',
    ran: `<table class="sb-t ii-t"><caption class="vh">4つの記録で確かめること</caption><thead><tr><td></td>${['記録がある', '承認の記録がある', '承認した人が別'].map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${['契約書', '納品の記録', '請求書', '入金の記録'].map((t, r) => `<tr><th scope="row">${t}</th>${[0, 1, 2].map(n => `<td><button type="button" aria-pressed="${!(r === 1 && n === 1) && !(r === 3 && n === 2)}" data-r="${r}" data-n="${n}" aria-label="${t}：${['記録がある', '承認の記録がある', '承認した人が別'][n]}"></button></td>`).join('')}</tr>`).join('')}</tbody></table>`,
    kotae: `<table class="ii-r"><caption>論点の一覧（たたき台）</caption><thead><tr><th scope="col">確かめること</th><th scope="col">担当者</th><th scope="col">期限</th></tr></thead><tbody><tr><td>納品の記録に、承認の記録がない</td><td></td><td></td></tr><tr><td>入金の記録で、行った人と承認した人が同じ</td><td></td><td></td></tr></tbody></table>`,
    bun: '上場準備の内部統制を相談したいです。取引を1つたどって確かめたいのは、納品の記録に、承認の記録がない。入金の記録で、行った人と承認した人が同じ。',
  }),
  'sample-closing': {
    ue: () => `<div class="sc-d hiroi" role="group" aria-label="日程表の見方" hidden><p class="sc-t"><span>担当で絞る</span><select id="sc-tan" aria-label="担当で絞る"><option value="">22の作業すべて</option></select></p><p class="sc-j"><button type="button" aria-pressed="false" id="sc-gyaku">期限の側から並べる</button><button type="button" aria-pressed="false" id="sc-ake">4つとも開く</button></p><p class="sc-u" role="status">行を押すと、次に使う作業が順に灯ります。</p></div>`,
    shita: () => `<div class="yd zen sc-ki" data-yd role="group" aria-labelledby="yd-d"><div class="yd-h"><h3 class="yd-d" id="yd-d"><span class="nb">決算月を、</span><span class="nb">替えてみる</span></h3><p class="yd-s">上の表は、架空のB社の例のまま変わりません。主な10の作業だけを、選んだ決算月の期末に当てはめます。</p>${ran('sc-0', '決算月', TSUKI('sc-0', 3))}</div><div class="yd-k"><ol class="sc-e" aria-live="off"><li><span class="yd-s">決算月を選ぶと、ここに10の日付が並びます。</span></li></ol><p class="yd-s">土日と祝日に当たる作業は、前の営業日に置いています。決まりではなく、見本の日数を当てはめたものです。</p><p class="yd-o"><a class="bt ao" href="contact.html#form" data-p="contact" data-okuru="決算の日程を相談したいです。" id="sc-so">この日程で相談する</a></p></div></div>`,
  },
  'sample-jsox': {
    ue: () => `<div class="kd-f" role="group" aria-label="課題の一覧の見方" hidden><p class="kd-p">${['すべて', '高', '中', '低'].map((t, i) => `<button type="button" aria-pressed="${i === 0}" data-y="${i ? t : ''}">${i ? '優先度 ' + t : t}</button>`).join('')}</p><p class="kd-u" role="status">8つの課題</p></div>`,
    shita: () => `<div class="yd zen sj" data-yd role="group" aria-labelledby="yd-d"><div class="yd-h"><h3 class="yd-d" id="yd-d"><span class="nb">自社の分だけの、</span><span class="nb">工程表にする</span></h3><p class="yd-s">自社にも当てはまる課題を押してください。月は、架空のA社の目安のままです。</p><ul class="yd-c">${[['会計上の見積り', 1], ['評価範囲', 1], ['IT全般統制', 1], ['決算・財務報告', 1], ['ITを利用した統制', 1], ['運用状況の評価', 1], ['全社的な内部統制', 1], ['文書の管理', 1]].map(([t], i) => `<li><label><input type="checkbox" data-no="${i + 1}" checked><span><small>${i + 1}</small> ${t}</span></label></li>`).join('')}</ul></div>
<div class="yd-k"><div class="yd-a" role="status"><ol class="sj-r">${[1, 2, 3].map(m => `<li><b>${m}</b>か月目<ul></ul></li>`).join('')}</ol></div><p class="yd-b" id="yd-bun">内部統制の現状診断を相談したいです。見本の8つの課題が、自社にも当てはまりそうです。</p><p class="yd-o"><button class="bt shiro nashi" type="button" id="sj-ko">工程表をコピー</button><a class="bt ao" href="contact.html#form" data-p="contact" data-okuru-kara="#yd-bun">この内容で相談する</a></p></div></div>`,
  },
  journal: (H, K) => `<div class="jn-b"><div class="jn-h" aria-hidden="true"><svg viewBox="0 0 36 20" focusable="false">${K['intercompany-balances']}</svg></div>
<div class="jn-q"><h2 class="jn-t">こんなとき、どれから読むか</h2><ul>${[['残高が合わない', 'intercompany-balances', 's2'], ['資料が届かない', 'close-faster', 's1'], ['人手が足りない', 'closing-outsourcing', 's4'], ['新しい基準に備えたい', 'accounting-changes-2027', 's6'], ['J-SOXの担当になった', 'jsox-guide', 's1'], ['上場を考え始めた', 'ipo-audit-prep', 's1']].map(([t, n, s], i) => `<li><a href="${n}.html#${s}" data-n1="${n}" data-s="${H.text(H.P[n].sections.find(x => x.id === s).title)}">${t}</a></li>`).join('')}</ul></div></div>`,
  sitemap: () => `<p class="st-s" role="search" hidden><label for="st-q">ことばで絞る</label><input type="search" id="st-q" autocomplete="off" enterkeyhint="search"><span class="st-c" role="status"><b>42</b>の行き先</span></p>`,
};
