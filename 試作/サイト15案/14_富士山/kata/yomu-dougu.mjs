// その場で用が足りる、小さな道具。見本の答えを、はじめから入れておく（JS が動かなくても、答えの1例として読める）
import { dougu, erabu } from './yomu-bubun.mjs';
const hi = (id, t, v) => `<label class="dn"><span>${t}</span><input type="date" id="${id}" value="${v}"></label>`;
const ran = (id, t, v) => `<label class="dn"><span>${t}</span><input type="text" id="${id}" value="${v}" autocomplete="off"></label>`;
const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
export const DOUGU = {
  // 5つの日付から、どこで止まっているか
  hi: (p, H) => dougu(H, {
    na: 'hi', dai: '5つの日付から、止まった所を見つける。',
    soe: '資料を1つ選び、日付を入れます。はじめに入っているのは、説明のための例です。',
    ire: hi('hi0', '受領予定日', '2027-04-13') + hi('hi1', '受領日', '2027-04-13') + hi('hi2', '着手日', '2027-04-15') + hi('hi3', '完成日', '2027-04-16') + hi('hi4', '確定した日', '2027-04-16'),
    kami: `<ol class="hi-ta">${['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'].map((t, i) => `<li class="h${i}${i === 1 ? ' ima' : ''}" style="--n:${[0, 2, 1, 0][i]}"><i aria-hidden="true"></i><span>${t}</span><b><span>${[0, 2, 1, 0][i]}</span>日</b></li>`).join('')}</ol>`,
    bun: '<span>いちばん長いのは、業務の集中（2日）です。</span><span>最初に変えること：期末の前に行える作業を前倒しし、残りの日程と分担を見直します。</span>',
    chu: '日数は、休日を含む暦の日数です。',
  }),
  // 任せる作業を、1行で書く
  kime: (p, H) => dougu(H, {
    na: 'kime', dai: '任せる作業を、1行の取り決めにする。',
    ire: erabu('kime-a', '誰がやっても、同じ結論になりますか', [['1', 'なる'], ['0', 'ならない']], '1') + erabu('kime-b', 'やり方は、マニュアルで決まっていますか', [['1', '決まっている'], ['0', 'これから作る']], '1')
      + `<div class="kime-ran">${ran('km0', '任せる作業', '親子間の残高照合')}${ran('km1', '元資料', '子会社の売掛金と、親会社の買掛金の明細')}${ran('km2', '成果物', '片方の明細にだけ載っている取引の一覧')}${ran('km3', '社内で確認する人', '連結担当者')}</div>`,
    kami: '<div class="km" data-ma="1"><p class="km-dai"><span>外部に任せてよい作業</span></p><ol><li><small>会社が渡す</small><b data-k="1">子会社の売掛金と、親会社の買掛金の明細</b></li><li><small>委託先がつくる</small><b data-k="2">片方の明細にだけ載っている取引の一覧</b></li><li><small>会社が確かめる</small><b data-k="3">連結担当者</b></li></ol></div>',
    bun: '<span>任せる作業は、親子間の残高照合。</span><span>元資料は「子会社の売掛金と、親会社の買掛金の明細」、成果物は「片方の明細にだけ載っている取引の一覧」、社内で確認するのは「連結担当者」です。</span>',
  }),
  // 閾値を動かす
  iki: (p, H) => dougu(H, {
    na: 'iki', dai: '閾値を動かして、理由を書いてもらう増減を見る。',
    ire: '<label class="ik" for="iki"><span>閾値</span><output id="iki-t" for="iki">1億円</output></label><div class="ik-ji"><input type="range" id="iki" min="0" max="12" step="1" value="9" aria-describedby="dg-bun"><div class="ik-kui" aria-hidden="true"><span class="q0" style="--x:15.9%"><b>80万円</b>残高</span><span class="q1 ue" style="--x:74.1%"><b>3億円</b>売上</span></div></div>',
    kami: '<ul class="ik-nara"><li data-i="0"><p><b>残高</b> 100万円 → 20万円</p><p>率 80%・金額 80万円</p><strong>詳しい説明までは求めない</strong></li><li data-i="1" class="ue"><p><b>売上</b> 100億円 → 103億円</p><p>率 3%・金額 3億円</p><strong>理由を書いてもらう</strong></li><li data-i="2" class="ritsu"><p><b>人件費</b> 人員も給与も減っているのに、20%の増加</p><p>率で気づく</p><strong>計上や区分に誤りがないかを確かめる</strong></li></ul>',
    bun: '<span>閾値を1億円にすると、売上の3億円の増減に、理由を書いてもらいます。</span><span>残高の80万円の減少には、詳しい説明までは求めません。</span>',
    chu: '金額は、説明のための数値です。閾値は、貴社の利益や子会社の数を踏まえて決めます。',
  }),
  // 片方だけの請求書が、どちらの差かを分ける
  zan: (p, H) => dougu(H, {
    na: 'zan', dai: '片方だけの請求書を、たどってみる。',
    soe: '親会社の明細にはあり、子会社の明細にはない請求書です。元帳を見て、選びます。',
    ire: `${erabu('zan-moto', '子会社の元帳に、期末の残高はありますか', [['aru', 'ある'], ['nai', 'ない']], 'aru')}${erabu('zan-tsuki', '計上した月は、両社で同じですか', [['onaji', '同じ'], ['chigau', '違う']], 'onaji')}`,
    kami: `<div class="zn"><div class="zn-ki" aria-hidden="true">${n(9, i => `<i class="${i < 6 ? 'm hi' : 't'}"></i>`)}</div><dl class="zn-su"><div class="m hi"><dt>集計漏れ</dt><dd><b>12</b>万円</dd></div><div class="t"><dt>計上時期の違い</dt><dd><b>6</b>万円</dd></div><div class="nokori"><dt>説明できない差</dt><dd><b data-n>6</b>万円</dd></div></dl></div>`,
    bun: '<span>集計漏れです。直すのは、連結パッケージの集計範囲です。</span><span>子会社の決算書の売掛金総額は、変わりません。</span>',
    chu: '金額は、冒頭の図と同じ、説明のための数値です。',
  }),
  // 8つの会社に、事情の印を付ける
  narabe: (p, H) => {
    const J = [['s', '人やシステムが変わった'], ['h', '経理担当者が一人'], ['g', '長期間、評価範囲外']], G = [100, 88, 76, 66, 59, 53, 47, 42];
    return dougu(H, {
      na: 'narabe', dai: '自社グループの順番を、並べてみる。',
      soe: '当てはまる事情に、印を付けます。印の付いた会社が、先へ進みます。',
      ire: `<div class="nb-atama" aria-hidden="true"><span></span>${J.map(j => `<span>${j[1]}</span>`).join('')}</div><ol class="nb-nara">${[0, 7, 1, 2, 3, 4, 5, 6].map(i => `<li data-i="${i}"><b class="nb-na"><i style="--g:${G[i]}"></i>${'ABCDEFGH'[i]}社</b>${J.map(j => `<label class="nb-in"><input type="checkbox" data-j="${j[0]}"${i === 7 && j[0] === 'h' ? ' checked' : ''}><span><span class="vh">${'ABCDEFGH'[i]}社：</span>${j[1]}</span></label>`).join('')}</li>`).join('')}</ol>`,
      kami: '<h3 class="min">先に確かめる会社</h3><ol class="nb-saki"><li><b>A社</b><span>連結に占める割合が、いちばん大きい</span></li><li><b>H社</b><span>経理担当者が一人</span></li></ol>',
      bun: '<span>規模の順では8番目のH社を、2番目に確かめます。</span><span>確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目です。</span>',
      chu: 'A社からH社は、規模の順に並べた例です。印の数で、重さは付けていません。',
    });
  },
  // 決算月から、最初の期首と年度末
  tsuki: (p, H) => dougu(H, {
    na: 'tsuki', dai: '自社の決算月で、日付を確かめる。',
    ire: erabu('kessan', '決算月', Array.from({ length: 12 }, (_, i) => [String((i + 3) % 12 + 1), `${(i + 3) % 12 + 1}月`]), '3', { c: 'tsuki12' }),
    kami: `<div class="tk"><dl><div><dt>最初に適用する期首</dt><dd id="tk-a">2027年4月1日</dd></div><div><dt>その年度末</dt><dd id="tk-b">2028年3月31日</dd></div></dl><div class="tk-obi" aria-hidden="true"><div class="tk-me">${n(24, i => { const m = (i + 3) % 12 + 1; return `<i${m === 1 || !i ? ' class="toshi"' : ''}>${m === 1 || !i ? `<b>${2027 + Math.floor((i + 3) / 12)}</b>` : ''}</i>`; })}</div><span class="tk-nen" style="--m:0"><b>適用する最初の年度</b></span></div></div>`,
    bun: '<span>3月決算の会社は、2027年4月1日に始まる年度の期首から適用します。</span><span>新しい注記を最初に書くのは、2028年3月31日の年度末の財務諸表です。</span>',
    chu: '新リース会計基準と、後発事象の会計基準の日付です。新リース会計基準を早期適用した会社は、当てはまりません。',
  }),
  // 是正が終わる日と、期末日・提出日
  zesei: (p, H) => dougu(H, {
    na: 'zesei', dai: '是正の期限を、日付で確かめる。',
    ire: hi('zs-z', '是正が終わる予定の日', '2027-02-28') + hi('zs-k', '期末日', '2027-03-31') + hi('zs-t', '内部統制報告書の提出日', '2027-06-17'),
    kami: '<div class="zs" data-t="0" style="--z:17.7%;--k:35.8%;--e:81.3%"><p class="zs-z" aria-hidden="true"><b>2月28日</b>是正</p><i class="zs-sen" aria-hidden="true"></i><p class="zs-k" aria-hidden="true"><b>3月31日</b>期末日</p><p class="zs-t" aria-hidden="true"><b>6月17日</b>提出日</p></div>',
    bun: '<span>期末日の31日前に終わる予定です。</span><span>期末日までに是正されていれば、内部統制は有効と認めることができます。</span><span>不備が見つかることも考えて、是正の期間を計画に入れておきます。</span>',
    chu: '日付は、3月決算の会社を想定した例です。',
  }),
  // 委託の前に決める、8つのこと
  kimeru: (p, H) => {
    const X = ['専門家の知識と経験', '評価手続の内容', '評価の対象期間', '評価範囲', 'サンプル件数', '報告に書く内容', '進捗を確かめる時期', '結果の確かめ方'];
    return dougu(H, {
      na: 'kimeru', dai: '委託の前に決めることを、印を付けて確かめる。',
      ire: `<fieldset class="er kr"><legend>決めてあるものに、印を付けます</legend><div class="er-n">${X.map((t, i) => `<label><input type="checkbox" value="${i}"${i === 2 || i === 4 ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>`,
      kami: `<div class="kr-e" aria-hidden="true">${n(8, i => `<i class="${i === 2 || i === 4 ? 'mada' : ''}"></i>`)}</div><p class="kr-kazu"><b id="kr-n">2</b>つ、まだ決まっていません</p>`,
      bun: '<span>まだのもの：評価の対象期間、サンプル件数。</span><span>依頼する前に、対象期間と、どの仕訳から何件をどう選ぶかを決めます。</span>',
      chu: '項目は、実施基準が挙げる留意事項を、分けて並べたものです。',
    });
  },
  // 1つの取引を、4つの記録でたどる
  tadoru: (p, H) => {
    const K = ['契約書', '納品の記録', '請求書', '入金の記録'], Q = ['記録はあるか', '承認した記録はあるか', '行った人と、承認した人は別か'], NO = [[1, 1], [2, 2]];
    return dougu(H, {
      na: 'tadoru', dai: '1つの取引を、4つの記録でたどる。',
      soe: '最近の売上を1件選び、確かめられたものに印を付けます。',
      ire: K.map((k, i) => `<fieldset class="er td-dan" style="--i:${i}"><legend>${k}</legend><div class="er-n">${Q.map((q, j) => `<label><input type="checkbox" data-k="${i}" data-q="${j}"${NO.some(x => x[0] === i && x[1] === j) ? '' : ' checked'}><span><span class="vh">${k}：</span>${q}</span></label>`).join('')}</div></fieldset>`).join(''),
      kami: '<h3 class="min">論点の一覧（たたき台）</h3><table class="td-hyou"><thead><tr><th scope="col">確かめること</th><th scope="col">担当者</th><th scope="col">期限</th></tr></thead><tbody><tr><td>納品の記録に、承認した記録がない</td><td></td><td></td></tr><tr><td>請求書は、行った人と承認した人が同じ</td><td></td><td></td></tr></tbody></table>',
      bun: '<span>論点は2つです。納品の記録に、承認した記録がない。請求書は、行った人と承認した人が同じ。</span><span>担当者と期限を決めて、一覧にします。</span>',
    });
  },
};
