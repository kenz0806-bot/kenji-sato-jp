// その場で用が足りる小さな道具。はじめの状態（見本の結果）までを HTML で書き出し、動きは js/gyoumu.js が付ける
const L = x => x || [];
const bun = (H, k) => (H.BUNREI.find(x => x.k === k) || {}).b || '';
const waku = (na, dai, soe, naka, ato = '') => `
<section class="g-dg g-dg-${na}" data-dg="${na}" aria-labelledby="dg-${na}"><div class="g-dg-in"><div class="g-dg-a"><h2 class="g-dg-dai" id="dg-${na}">${dai}</h2>${soe ? `<p class="g-dg-soe">${soe}</p>` : ''}</div>${naka}${ato}</div></section>`;
// 結果を持っていく2つ：写す・相談の文にする
const mochidasu = (na, b, utsusu) => `<div class="g-mochi">${utsusu ? `<button type="button" class="f-utsusu" data-utsusu="${na}">${utsusu}</button>` : ''}<a class="g-iku" href="contact.html" data-okuru-kara="#bun-${na}">この内容で相談する</a></div><p class="g-watasu" id="bun-${na}" hidden>${b}</p>`;
const ita = (l, cl = '') => `<ol class="g-ita ${cl}" style="--n:${l.length}">${l.map(x => `<li style="--s:${x.s || 0}"${x.cl ? ` class="${x.cl}"` : ''}>${x.h}</li>`).join('')}</ol>`;
const futari = (a, b) => `<dl class="g-futari"><div><dt>${a[0]}</dt><dd>${a[1]}</dd></div><div><dt>${b[0]}</dt><dd>${b[1]}</dd></div></dl>`;
const erabi = (na, l, ima) => `<select name="${na}" aria-label="${na}">${l.map(x => `<option${x === ima ? ' selected' : ''}>${x}</option>`).join('')}</select>`;

const D = {
  // 締めたあとに、仕訳を一つ直した：2つずつ照らす
  'closing-improvement': { ato: 'shien', f(p, H) {
    const l = [['元帳', '1,180', '仕訳を直したあと'], ['集計表', '1,200', ''], ['決算短信の案', '1,200', ''], ['計算書類の案', '1,200', ''], ['有価証券報告書の案', '1,200', '']];
    const jun = ['元帳と、集計表', '集計表と、書類の案を一つずつ', '最後に、書類の案どうし'];
    return waku('closing', '締めたあとに、仕訳を一つ直した', '会社も金額も、説明のための架空のものです。どの数字とどの数字を照らすかで、分かることが変わります。',
      ita(l.map((x, i) => ({ s: i ? 0 : 1, h: `<button type="button" aria-pressed="${i === 1 || i === 2}"><span>${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small></button>` }))),
      `<div class="g-ke" role="status">${futari(['分かること', '集計表と決算短信の案は、同じ数字です。'], ['まだ分からないこと', 'どちらも、修正前の数字かもしれません。'])}</div>
      <div class="g-soko"><div><h3 class="b-h">照らす順番</h3><ol class="g-jun">${jun.map(x => `<li>${x}</li>`).join('')}</ol></div>${mochidasu('closing', bun(H, 'ask-close-2') + '\n\n照らす順番\n' + jun.map((x, i) => i + 1 + ' ' + x).join('\n'), '順番をコピー')}</div>`);
  } },
  // いま、どこまでありますか：上から見て、最初に欠けている段階が返る
  'jsox-ipo': { ato: 'shien', f(p, H, b) {
    const na = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'], k = ['ask-jsox-3', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-1', 'ask-jsox-4', 'ask-audit'];
    return waku('jsox', 'いま、どこまでありますか', '有効か無効かの判定はしません。次に取りかかる段階が分かります。',
      ita([...na.map((x, i) => ({ s: i === 2 ? 2 : 0, h: `<button type="button" aria-pressed="${i < 2}"><i class="g-shi" aria-hidden="true"></i><span>${x}</span><small>${i < 2 ? 'ある' : 'まだ'}</small></button>` })), { cl: 'g-saigo', s: 0, h: `<div><span>${b.items[5].title}</span></div>` }]),
      `<div class="g-shiteki"><button type="button" aria-pressed="false"><i class="g-shi" aria-hidden="true"></i>監査法人から指摘を受けている</button></div>
      <div class="g-ke" role="status">${b.items.map((i, n) => `<div class="g-pan"${n === 2 ? '' : ' hidden'}><p class="g-pan-no"><b>${i.no}</b> ${i.title}</p><p class="g-toi">${i.sub}</p>${futari([L(i.io)[0].k.replace('：', ''), L(i.io)[0].v], [L(i.io)[1].k.replace('：', ''), L(i.io)[1].v])}<p class="g-pan-saki"><a href="#${i.id}">${i.title}の内容</a></p><p class="g-bun" hidden>${bun(H, k[n])}</p></div>`).join('')}</div>
      <div class="g-soko"><div></div>${mochidasu('jsox', bun(H, k[2]))}</div>`);
  } },
  // 期の暦：文の中の2か所を選ぶと、4つの期の始まりと、残りの日数が返る
  'ipo-preparation': { ato: 'shien', f(p, H, b) {
    const s = [['N-3期', '2026年4月1日', '課題と工程表'], ['N-2期', '2027年4月1日', '会計処理の判断と根拠、決算・開示の様式'], ['N-1期', '2028年4月1日', '決めた様式と手順の運用'], ['N期', '2029年4月1日', '審査への回答案']];
    return waku('koyomi', '期の暦', '12か月決算が前提です。N期は、上場を申請する期です。',
      `<p class="g-bunshou"><span>${erabi('決算月', [...Array(12)].map((x, i) => i + 1 + '月'), '3月')}決算の会社が、</span><span>${erabi('申請期', ['2028年3月期', '2029年3月期', '2030年3月期', '2031年3月期', '2032年3月期'], '2030年3月期')}に申請する。</span></p>`,
      `<div class="g-ke" role="status"><p class="g-ato"><span>N-2期の始まりまで</span><b><span class="g-nichi">99</span>日</b></p><p class="g-ichi">申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。</p></div>
      <ol class="g-ki">${s.map((x, i) => `<li${i === 1 || i === 2 ? ' class="g-kansa2"' : ''}><b>${x[0]}</b><span class="g-hi1">${x[1]}</span><span class="g-suru">${x[2]}</span></li>`).join('')}<li class="g-kyou" aria-hidden="true"><span>きょう</span></li></ol>
      <div class="g-soko"><p class="g-dg-soe">N-2期とN-1期の2期分に、監査法人の監査証明が必要です。</p>${mochidasu('koyomi', bun(H, 'ask-ipo-2') + '\n\n3月決算、申請期は2030年3月期の予定です。')}</div><p hidden data-bun="${['ask-ipo-2', 'ask-ipo-controls', 'ask-ipo-1'].map(k => H.attr(bun(H, k))).join('|')}"></p>`);
  } },
  // 連結パッケージの提出日を決める：3つの日
  'consolidated-closing': { ato: 'shien', f(p, H) {
    const l = [['内訳がそろう日', '子会社', 13], ['提出する日', '子会社から親会社へ', 13], ['照合を始める日', '親会社', 15]];
    return waku('teishutsu', '連結パッケージの提出日を決める', '架空のB社の日程です。期末は3月31日です。',
      `<div class="g-mijun">${l.map((x, i) => `<label><span class="g-mj-na"><strong>${x[0]}</strong><small>${x[1]}</small></span><output>4月${x[2]}日</output><input type="range" aria-label="${x[0]}" min="1" max="30" value="${x[2]}" style="--v:${x[2]}" aria-valuetext="4月${x[2]}日"></label>`).join('')}<span class="g-haba" aria-hidden="true"></span></div>`,
      `<div class="g-ke" role="status">${futari(['提出日にできる幅', '4月13日から15日まで'], ['親会社で待つ日数', '2日'])}<p class="g-ichi">取引先ごとの内訳をそえて、4月13日までにご提出ください。</p></div>
      <div class="g-soko"><div></div>${mochidasu('teishutsu', bun(H, 'ask-close-4'), '依頼の1行をコピー')}</div>`);
  } },
  // いつから・契約を1件、確かめて残す
  'lease-accounting': { ato: 'shien', f(p, H) {
    const q = ['使う資産が、特定されているか', '経済的利益のほとんどすべてを得る権利が、自社にあるか', '使用を指図する権利が、自社にあるか'], a = [0, 2, 0], na = ['はい', 'いいえ', '分からない'];
    return waku('lease', '契約を1件、確かめて残す', '',
      `<p class="g-bunshou g-itsu"><span>${erabi('決算月', [...Array(12)].map((x, i) => i + 1 + '月'), '3月')}決算なら、</span><span><b class="g-kishu">2027年4月1日</b>から。</span><small><span class="g-nendo">2028年3月期</span>の期首まで、<span class="g-ato1">あと99日</span>（12か月決算の場合）</small></p>`,
      `<div class="g-kiroku"><label class="g-kei">契約の名前<input type="text" value="保管料の契約" maxlength="40" autocomplete="off"></label>
      <ol class="g-toi3">${q.map((x, i) => `<li><fieldset><legend>${x}</legend><div class="g-san">${na.map((n, k) => `<label><input type="radio" name="toi${i}" value="${k}"${k === a[i] ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset></li>`).join('')}</ol></div>
      <div class="g-ke" role="status"><h3 class="b-h">判断の記録の下書き</h3><div class="g-shita" id="shita">保管料の契約
1 使う資産が、特定されているか：はい　根拠：
2 経済的利益のほとんどすべてを得る権利が、自社にあるか：分からない　根拠：
3 使用を指図する権利が、自社にあるか：はい　根拠：
使っている部門へ：この契約で使う場所や設備から得られる利益は、ほとんどすべて当社のものですか。</div><p class="g-ichi">会計処理を決めるのは、貴社です。</p></div>
      <div class="g-soko"><div></div>${mochidasu('lease', bun(H, 'ask-lease-1'), '下書きをコピー')}</div>`);
  } },
  // 会議の資料を減らす：3つの問いに1つでも「はい」なら残す
  'outside-cfo': { ato: 'shien', f(p, H) {
    const q = ['見た人が、何かを決められるか', '「ここまで動いたら手を打つ」と、決めて見ているか', '過去に、その数字をきっかけに手を打ったことがあるか'];
    const l = [['売上高', 1, 1, 0], ['現金及び預金', 1, 1, 1], ['売掛金', 0, 0, 1], ['旅費交通費', 0, 0, 0], ['雑収入', 0, 0, 0], ['消耗品費', 0, 0, 0]];
    return waku('kaigi', '会議の資料を減らす', '架空の会社の会議資料です。入れた内容は、保存も送信もしません。',
      `<div class="g-heru" role="group" aria-label="会議の資料に並ぶ数字"><p class="g-heru-q" aria-hidden="true"><span></span>${q.map(x => `<span>${x}</span>`).join('')}</p><ul>${l.map(r => `<li${r[1] + r[2] + r[3] ? '' : ' class="g-hazusu"'}><input type="text" value="${r[0]}" maxlength="24" aria-label="数字の名前" autocomplete="off">${q.map((x, i) => `<button type="button" aria-pressed="${!!r[i + 1]}"><i class="g-shi" aria-hidden="true"></i><span class="g-q1">${x}</span><small>${r[i + 1] ? 'はい' : 'いいえ'}</small></button>`).join('')}</li>`).join('')}</ul></div>`,
      `<div class="g-ke" role="status"><p class="g-ato"><span>次の会議に載せる数字</span><b><span class="g-nichi">3</span>つ</b></p><div class="g-shita" id="shita">売上高　見た人が決められる／動いたら手を打つと決めている
現金及び預金　見た人が決められる／動いたら手を打つと決めている／手を打ったことがある
売掛金　手を打ったことがある</div></div>
      <div class="g-soko"><p class="g-dg-soe">外すのは、会議の資料からです。帳簿や試算表には残ります。</p>${mochidasu('kaigi', bun(H, 'ask-cfo-2'), '一覧をコピー')}</div>`);
  } },
};
export const dougu = (p, s, kind, H) => { const x = D[p.name]; if (!x || x.ato !== kind) return ''; const b = L(s.blocks).concat(...L(s.children).map(c => L(c.blocks))).find(o => o.type === 'steps' && o.role === 'dankai'); return x.f(p, H, b); };

// 就任前に確かめること（社外監査役）：7つの事項
export const shuunin = (l, H) => waku('shuunin', '就任前に確かめること', '就任できるかどうかの判定はしません。まだの事項の説明を、1枚にまとめます。',
  `<ol class="g-nana">${l.map((x, i) => `<li><button type="button" aria-pressed="${i < 2}"><i class="g-shi" aria-hidden="true"></i><span>${x[0]}</span><small>${i < 2 ? '確かめた' : 'まだ'}</small></button><p class="g-bun" hidden>${x[1]}</p></li>`).join('')}</ol>`,
  `<div class="g-ke" role="status"><p class="g-ato"><span>これから確かめる事項</span><b><span class="g-nichi">5</span>つ</b></p><div class="g-shita" id="shita">${l.slice(2).map(x => x[0] + '\n' + x[1]).join('\n\n')}</div></div>
  <div class="g-soko"><div></div>${mochidasu('shuunin', bun(H, 'ask-auditor'), '1枚をコピー')}</div>`);
