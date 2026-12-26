// 業務の側の道具。初めから見本が入っていて、結果は相談の一文になる。JS が無いときは、見本の結果がそのまま読める
const waku = (id, dai, mae, naka, o = {}) => `<section class="s s2 k-dougu" id="${id}" aria-labelledby="${id}-dai" data-setsu>
<h2 class="s-midashi" id="${id}-dai">${dai}</h2>
<div class="s-naka dougu" data-dougu="${o.na}">
<p class="dg-mae">${mae}</p>
${naka}
</div></section>`;
const okuru = (na, bun, t = 'この一文で相談する') => `<div class="dg-okuru"><p class="dg-fuda" id="${na}-f">相談の一文</p><p class="dg-bun" id="${na}-bun" aria-live="polite">${bun}</p><p class="dg-bo"><a class="bo" href="contact.html" data-p="contact" data-okuru-kara="#${na}-bun">${t}</a></p></div>`;
const erabu = (id, l, L, ima) => `<label class="dg-sen" for="${id}"><span>${l}</span><select id="${id}">${L.map(([v, t]) => `<option value="${v}"${String(v) === String(ima) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
const hi = d => `<time datetime="${d}">${+d.slice(0, 4)}年${+d.slice(5, 7)}月${+d.slice(8)}日</time>`;
const TSUKI = Array.from({ length: 12 }, (_, i) => [i + 1, `${i + 1}月`]);
// 段の中身を、正本から取る
const dan = p => { let L = []; JSON.stringify(p.sections, (k, v) => { if (v && v.type === 'steps' && v.role === 'dankai') L = v.items; return v; }); return L; };

export const DOUGU = {
  // 締めたあとに、仕訳を一つ直した：2つずつ照らす
  'closing-improvement': { ato: 's3', dai: '締めたあとに、仕訳を一つ直した', html(H, p) {
    const K = [['moto', '元帳', '修正後', 1180], ['hyou', '集計表', '転記元', 1200], ['tan', '決算短信の案', '', 1200], ['kei', '計算書類の案', '', 1200], ['yuu', '有価証券報告書の案', '', 1200]];
    return waku('dougu', this.dai, '架空の数字です。直したのは元帳だけ。2つ選ぶと、その2つを照らし合わせます。', `<div class="shime">
<div class="sh-ban"><svg class="sh-sen" aria-hidden="true" focusable="false"><path class="sh-eda" d=""/><path class="sh-ima" d=""/></svg>
${K.map(([k, n, s, v], i) => `<button type="button" class="sh-kami sh-${k}" data-k="${k}" data-v="${v}" aria-pressed="${i < 2}"><span class="sh-na">${n}</span><span class="sh-su">${v.toLocaleString()}</span><span class="sh-soe">${s}</span></button>`).join('\n')}</div>
<div class="sh-kotae" aria-live="polite"><p class="sh-sa"><b>元帳</b><i>1,180</i><b>集計表</b><i>1,200</i><em>20ちがう</em></p>
<dl><div><dt>分かること</dt><dd class="sh-wakaru">集計表に、修正後の数字がまだ入っていません。</dd></div><div><dt>まだ分からないこと</dt><dd class="sh-mada">3つの書類の案に、どちらの数字が入っているか。</dd></div></dl>
<p class="sh-naosu" hidden><button type="button" class="dg-bo2"></button></p></div>
<div class="sh-ato"><p class="dg-fuda">確かめた跡</p><ol><li>元帳 1,180 と 集計表 1,200</li></ol></div></div>
${okuru('sh', '締めたあとに仕訳を直すことがあります。修正後の数字が、集計表と、決算短信・計算書類・有価証券報告書の案のどこまで入ったかを、確かめる手順を整えたいです。')}`, { na: 'shime' }); } },

  // いま、どこまでありますか：灯りが、次に見る段の上へ動く
  'jsox-ipo': { ato: 's3', dai: 'いま、どこまでありますか', html(H, p, suji) {
    const D = dan(p), S = ['評価範囲の検討資料', '業務記述書、フローチャート、RCM', '整備状況の評価の記録', '評価の手順書、運用状況の評価の記録', '', '翌期への引き継ぎの一覧'];
    const io = (i, r) => { const x = (D[i].io || []).find(o => r.test(H.text(o.k))); return x ? H.text(x.v) : ''; };
    return waku('dougu', this.dai, 'お手元にある記録に印を付けると、次に見る段階に灯りが移ります。有効かどうかの判定はしません。', `<div class="tomoshi" style="--i:2">
<fieldset class="dg-ire"><legend>お手元にある記録</legend>${S.map((s, i) => s ? `<label class="dg-in"><input type="checkbox" value="${i}"${i < 2 ? ' checked' : ''}><span>${s}</span></label>` : '').join('')}
<label class="dg-in"><input type="checkbox" value="ng" data-ng><span>監査法人から、不備の指摘を受けている</span></label></fieldset>
<div class="to-ban">${suji(H, 'tomoshi', { w: 1200, h: 330, cx: 600, cy: -300, n: 120, koi: .80 })}<span class="to-hikari" aria-hidden="true"></span><span class="to-akari" aria-hidden="true"></span>
<ol>${D.map((d, i) => `<li data-i="${i}" data-toi="${H.attr(H.text(d.sub))}" data-nokoru="${H.attr(io(i, /残る/))}" data-keiei="${H.attr(io(i, /経営者/))}" data-saki="#${d.id}"${i < 2 ? ' data-aru' : ''}${i === 2 ? ' data-ima' : ''}><span class="k-no">0${i + 1}</span><span class="to-na">${d.title}</span><span class="to-aru">記録あり</span></li>`).join('')}</ol></div>
<div class="to-kotae" aria-live="polite"><p class="to-toi">${D[2].sub}</p><dl><div><dt>お手元に残るもの</dt><dd class="to-nokoru">${io(2, /残る/)}</dd></div><div><dt>経営者が担うこと</dt><dd class="to-keiei">${io(2, /経営者/)}</dd></div></dl><p class="to-saki"><a href="#${D[2].id}">03 ${D[2].title}</a></p></div></div>
${okuru('to', `J-SOXの対応について相談したいです。評価範囲の検討資料と、業務記述書、フローチャート、RCMは手元にあります。次の「${D[2].title}」から、作業の一部をお願いできるか伺いたいです。`)}`, { na: 'tomoshi' }); } },

  // 期の暦：決算月と申請期から、4つの期の始まりを出す
  'ipo-preparation': { ato: 's4', dai: '申請する期から、逆に数える', html(H, p) {
    const D = dan(p), T = i => D[i].title, KI = [['N-3', '2026-04-01', '2027年3月期', [T(0)]], ['N-2', '2027-04-01', '2028年3月期', [T(1), T(2)]], ['N-1', '2028-04-01', '2029年3月期', []], ['N', '2029-04-01', '2030年3月期', [T(3)]]];
    return waku('dougu', this.dai, '決算月と、上場を申請する期を選ぶと、それぞれの期の始まりが出ます。12か月決算の会社が前提です。', `<div class="koyomi">
<div class="dg-ire ko-ire">${erabu('ko-tsuki', '決算月', TSUKI, 3)}${erabu('ko-nen', '申請する期', Array.from({ length: 8 }, (_, i) => [2027 + i, `${2027 + i}年3月期`]), 2030)}</div>
<div class="ko-ban"><p class="ko-kyou" aria-hidden="true"><span>きょう</span></p><ol>${KI.map(([k, d, ki, L], i) => `<li data-ki="${k}"${i === 1 || i === 2 ? ' data-kansa' : ''}><p class="ko-na"><span lang="en">${k}</span>期<small>${ki}</small></p><p class="ko-hi">${hi(d)}</p><p class="ko-ato">${i === 0 ? '始まっています' : ''}</p>${L.length ? `<ul>${L.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol>
<p class="ko-kakko"><span>監査証明が必要な2期</span></p></div>
<p class="ko-kotae" aria-live="polite">N-2期の始まり（2027年4月1日）まで、あと99日です。</p></div>
${okuru('ko', '3月決算で、2030年3月期の上場申請を考えています。N-2期は2027年4月1日に始まります。それまでに、どの課題から手をつけるかを相談したいです。')}`, { na: 'koyomi' }); } },

  // いつから：決算月から、適用の始まる日を出す。もう1つは、契約を1件確かめて残す
  'lease-accounting': { ato: 's2', dai: 'いつから、どの契約に', html(H, p) {
    const Q = [['物が決まっているか', '使う物や場所が、契約で決まっている'], ['使い方を決めるのは貴社か', '使う目的や使い方を、貴社が決められる'], ['ほとんどを使うのは貴社か', '使って得られるもののほとんどを、貴社が得る']], A = ['はい', '分からない', 'いいえ'], S = [0, 1, 0];
    return waku('dougu', this.dai, '適用の始まる日と、契約を1件確かめた記録を作ります。リースに当たるかどうかの判定はしません。', `<div class="itsukara">
<div class="it-hi"><div class="dg-ire">${erabu('it-tsuki', '決算月', TSUKI, 3)}</div><p class="it-kotae" aria-live="polite"><b>${hi('2027-04-01')}</b><span>から。2028年3月期の期首です。</span><em>あと99日</em></p></div>
<div class="it-kei"><label class="dg-sen" for="it-na"><span>確かめる支払</span><input id="it-na" type="text" value="倉庫の保管料" maxlength="40" autocomplete="off"></label>
${Q.map(([a, b], i) => `<fieldset class="it-toi"><legend>${b}</legend><div>${A.map((x, j) => `<label class="dg-in"><input type="radio" name="it-${i}" value="${j}"${S[i] === j ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}</div>
<div class="it-kagi" aria-live="polite"><p class="dg-fuda">残す記録</p><p class="it-ki"><b>倉庫の保管料</b></p><ol>${Q.map(([a], i) => `<li data-a="${S[i]}"><span>${a}</span><b>${A[S[i]]}</b></li>`).join('')}</ol><p class="it-tsugi">次に見るもの：契約書の、使い方を決める条項</p></div></div>
${okuru('it', '3月決算です。2027年4月1日から始まる年度までに、契約の洗い出しを終えたいです。「倉庫の保管料」にリースが含まれるかは、「使い方を決めるのは貴社か」がまだ分かりません。契約書のどこを確かめればよいか、相談したいです。')}`, { na: 'itsukara' }); } },

  // 会議の資料を減らす：1つも「はい」の無い行は、落ちて消える
  'outside-cfo': { ato: 'support', dai: '会議の資料を、1枚にする', html(H, p) {
    const G = [['売上高', 1, 1, 1], ['売上総利益率', 1, 1, 0], ['人件費', 1, 0, 0], ['広告宣伝費', 0, 0, 1], ['旅費交通費', 0, 0, 0], ['通信費', 0, 0, 0], ['水道光熱費', 0, 0, 0], ['消耗品費', 0, 0, 0], ['現預金の残高', 1, 1, 0], ['在庫の金額', 0, 0, 0]], Q = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めて見ている', '過去に、その数字をきっかけに手を打った'];
    return waku('dougu', this.dai, '架空の月次報告の10行です。当てはまるものに印を付けると、どれにも当てはまらない行が、右の1枚から落ちます。', `<div class="herasu">
<div class="he-moto"><table><thead><tr><th scope="col">いまの行</th>${Q.map((q, i) => `<th scope="col"><span>${q}</span></th>`).join('')}</tr></thead><tbody>${G.map((g, n) => `<tr><th scope="row">${g[0]}</th>${[1, 2, 3].map(i => `<td><label><input type="checkbox" data-n="${n}"${g[i] ? ' checked' : ''}><span class="vh">${g[0]}：${Q[i - 1]}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="he-ato"><p class="he-dai">会議の1枚</p><ol>${G.map((g, n) => `<li data-n="${n}"${g[1] || g[2] || g[3] ? '' : ' data-ochita'}>${g[0]}</li>`).join('')}</ol><p class="he-su" aria-live="polite"><b>10</b>行が、<b>5</b>行に</p></div></div>
${okuru('he', '経営会議の月次の資料を減らしたいです。残したい数字は、売上高、売上総利益率、人件費、広告宣伝費、現預金の残高です。会議で決めることと結びつくように、資料の形を相談したいです。')}`, { na: 'herasu' }); } },

  // 連結パッケージの提出日を決める：3つの日を動かす
  'consolidated-closing': { ato: 's2', dai: '連結パッケージの提出日を決める', html(H, p) {
    const G = [['提出', '子会社が、連結パッケージを出す', 13], ['照合', '親会社が、残高の差を確かめ終える', 15], ['確定', '連結精算表の数値を確定する', 23]];
    return waku('dougu', this.dai, 'B社（架空、3月決算）の4月です。3つの日を動かすと、照らし合わせに使える日数が変わります。', `<div class="teishutsu">
<div class="te-ban"><ol class="te-hi" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<li>${i + 1}</li>`).join('')}</ol>${G.map(([a, b, d], i) => `<label class="te-ito" style="--d:${d}" data-i="${i}"><span class="te-na"><b>${a}</b>${b}</span><input type="range" min="1" max="30" value="${d}" aria-label="${a}（${b}）"><output>4月${d}日</output></label>`).join('')}</div>
<dl class="te-kotae" aria-live="polite"><div><dt>提出から照合まで</dt><dd><b>2</b>日</dd></div><div><dt>照合から確定まで</dt><dd><b>8</b>日</dd></div></dl></div>
${okuru('te', '子会社の連結パッケージの提出日を見直したいです。いまは、期末から13日目に提出、15日目に照合、23日目に連結精算表の確定を考えています。提出から照合までの2日で足りるか、相談したいです。')}`, { na: 'teishutsu' }); } },
};
