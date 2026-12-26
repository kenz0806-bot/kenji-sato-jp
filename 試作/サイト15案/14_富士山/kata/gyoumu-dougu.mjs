// 道具。どれも、見本が入った状態を HTML で書き出しておく（JSなしでも、見本の答えまで読める）。
// 動かすのは js/gyoumu-dougu.js。計算と結果の文は、あちらと同じ
import { L, dankai, sagasu, moji, e } from './gyoumu-bubun.mjs';
const json = o => `<script type="application/json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

// 道具の枠。bun は、相談へそのまま渡す一文
const waku = (id, dai, soe, naka, kekka, bun, o = {}) => `<section class="dg dg-${id}" data-dougu="${id}" aria-labelledby="dg-${id}-dai">
<div class="dg-ue"><h2 class="dg-dai" id="dg-${id}-dai">${dai}</h2>${soe ? `<p class="dg-soe">${soe}</p>` : ''}</div>
<div class="dg-naka">${naka}</div>
<div class="dg-kekka" aria-live="polite" data-kekka-ran>${kekka}</div>
${watasu(bun, o)}</section>`;
// 結果を、相談の一文にして渡す・写す
const watasu = (bun, o = {}) => `<div class="dg-soko"><p class="dg-bun"><small>相談の一文</small><span data-bun>${bun}</span></p><p class="dg-osu"><a class="oshi" href="contact.html#form" data-okuru="${bun}" data-watasu>この文で相談する</a>${o.utsusu === false ? '' : `<button type="button" class="oshi js-dake" data-utsusu>${o.utsusu || '結果を写す'}</button>`}</p></div>`;
const erabu = (na, v, ima, id) => `<span class="dg-erabu" role="radiogroup" aria-label="${na}">${v.map(([k, t]) => `<label><input type="radio" name="${id}" value="${k}"${k === ima ? ' checked' : ''}><span>${t}</span></label>`).join('')}</span>`;
const tsuki = ima => `<select data-tsuki>${Array.from({ length: 12 }, (_, i) => i + 1).map(m => `<option value="${m}"${m === ima ? ' selected' : ''}>${m}月</option>`).join('')}</select>`;

export const DOUGU = {
  // ── J-SOX：いま、どこまでありますか。6つの小さな窓。資料があれば布が上がる
  dokomade6: (p, H) => {
    const I = dankai(p).items, SHIRYOU = ['評価範囲の検討資料', '3点セット', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'];
    const D = I.map((i, n) => ({ id: i.id, no: i.no, dai: moji(i.title), toi: moji(i.sub), nokoru: i.io[0].v, ninau: i.io[1].v, s: SHIRYOU[n] || '' })), k = D[2];
    const bun = '評価範囲の検討資料と、3点セットまであります。次の「整備状況の評価」から、どの作業をお願いできますか。';
    return `<section class="dg dg-dokomade6" data-dougu="dokomade6" aria-labelledby="dg-dokomade6-dai">${json(D)}
<div class="dg-ue"><h2 class="dg-dai" id="dg-dokomade6-dai">いま、どこまでありますか</h2><p class="dg-soe">手元にある資料を押すと、次の段が分かります。</p></div>
<ol class="mado6" style="--e:${e(p.name)}">${D.map((x, n) => `<li${n === 2 ? ' data-tsugi' : ''}>${n < 5 ? `<label><input type="checkbox" data-dan="${n}"${n < 2 ? ' checked' : ''}>` : '<span class="m6-owari">'}<span class="m6-e" aria-hidden="true" style="--n:${n}"><i></i></span><small>${x.no}</small><span class="m6-na">${H.nb(n < 5 ? x.s : x.dai)}</span>${n < 5 ? '</label>' : '</span>'}</li>`).join('')}</ol>
<p class="dg-hitotsu"><label><input type="checkbox" data-shiteki><span>監査法人から、指摘を受けている</span></label></p>
<div class="dg-kekka" aria-live="polite" data-kekka-ran><p class="kk-tsugi"><small>次の段は、${k.no}　${k.dai}</small><strong>${H.nb(k.toi)}</strong></p><dl class="kk-dl"><div><dt>お手元に残るもの</dt><dd>${k.nokoru}</dd></div><div><dt>経営者がすること</dt><dd>${k.ninau}</dd></div></dl></div>
${watasu(bun, { utsusu: false })}</section>`;
  },

  // ── IPO：期の暦。4つの期を、窓の幅に合わせて棚に刻む
  koyomi: (p, H) => {
    const K = [['N-3期', '申請の3期前', '2026年4月1日', ['課題と工程表']], ['N-2期', '申請の2期前', '2027年4月1日', ['会計処理の判断と根拠', '決算・開示の様式', 'J-SOXの準備']], ['N-1期', '申請の1期前', '2028年4月1日', ['決めた手順で運用', '決算日程の短縮']], ['N期', '申請する期', '2029年4月1日', ['審査への回答案']]];
    const bun = '3月決算で、2030年3月期の申請を考えています。N-2期が始まる2027年4月1日までに、何を整えればよいでしょうか。';
    return `<section class="dg dg-koyomi" data-dougu="koyomi" aria-labelledby="dg-koyomi-dai">
<h2 class="vh" id="dg-koyomi-dai">申請する期から逆算する</h2>
<ol class="ky-l">${K.map(([a, b, c, d], n) => `<li data-ki="${n}"><p class="ky-na"><strong>${a}</strong><small>${b}</small></p><p class="ky-hi"><span data-hi>${c}</span>から</p><ul>${d.map(x => `<li>${H.nb(x)}</li>`).join('')}</ul></li>`).join('')}</ol>
<p class="ky-kukuri"><span>${H.nb('監査証明が必要な2期')}</span></p>
<div class="ky-shita"><p class="ky-ireru"><label>決算月 ${tsuki(3)}</label><label>申請する期 <select data-nen>${[2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年</option>`).join('')}</select></label><small>12か月決算の場合</small></p>
<div class="dg-kekka" aria-live="polite" data-kekka-ran><p class="ky-ato"><strong>N-2期は、2027年4月1日に始まります。</strong></p><p class="ky-soe">${H.nb('申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。')}</p></div>
<p class="dg-osu"><a class="oshi" href="contact.html#form" data-okuru="${bun}" data-watasu>この日程で相談する</a></p></div></section>`;
  },

  // ── リース：いつから。決算月を選ぶだけ
  itsukara: (p, H) => `<section class="dg dg-itsukara" data-dougu="itsukara" aria-labelledby="dg-itsukara-dai"><h2 class="vh" id="dg-itsukara-dai">自社は、いつからか</h2><p class="it-ireru"><label>決算月 ${tsuki(3)}</label></p><p class="it-kekka" aria-live="polite" data-kekka-ran><strong>2027年4月1日から</strong><span>2028年3月期の期首</span></p></section>`,

  // ── 決算：締めたあとに、仕訳を一つ直した。1つの集計表から、3つの書類へ
  terasu: (p, H) => {
    const K = [['moto', '元帳', '1,180', '修正後'], ['shuukei', '集計表', '1,200', ''], ['tanshin', '決算短信の案', '1,200', ''], ['keisan', '計算書類の案', '1,200', ''], ['yuuhou', '有価証券報告書の案', '1,200', '']];
    return waku('terasu', H.nb('締めたあとに、仕訳を一つ直した'), H.nb('直したのは元帳だけ。') + H.nb('2つ選ぶと、照らし合わせます。') + H.nb('会社も金額も、架空です。'),
      `<div class="ts-zu"><svg class="ts-sen" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true"><path data-s="shuukei" d="M170 210H420"/><path data-s="tanshin" d="M420 210C600 210 600 70 790 70"/><path data-s="keisan" d="M420 210H790"/><path data-s="yuuhou" d="M420 210C600 210 600 350 790 350"/></svg>${K.map(([k, t, n, f]) => `<button type="button" class="ts-kami" data-k="${k}" aria-pressed="${k === 'tanshin' || k === 'yuuhou'}"><small>${t}</small><b>${n}</b><span class="ts-shirushi">${f}</span></button>`).join('')}</div>`,
      `<p class="kk-tsugi"><small>決算短信の案と、有価証券報告書の案</small><strong>${H.nb('一致しています。ただし、どちらも修正前の数字かもしれません。')}</strong></p><p class="kk-mada">${H.nb('まだ分からないこと：集計表に、修正後の数字が入っているか。')}</p><ol class="ts-jun"><li data-j="shuukei"><span>元帳と、集計表</span><em>まだ</em></li><li data-j="tanshin"><span>集計表と、決算短信の案</span><em>まだ</em></li><li data-j="keisan"><span>集計表と、計算書類の案</span><em>まだ</em></li><li data-j="yuuhou"><span>集計表と、有価証券報告書の案</span><em>まだ</em></li></ol>`,
      '締めたあとに直した仕訳が、集計表と開示書類の案のすべてに入っているかを確かめる順番を、一緒に見直していただけますか。', { utsusu: '照らす順番を写す' });
  },

  // ── 連結：連結パッケージの提出日を決める。3つの日を、1本の線の上で動かす
  teishutsu: (p, H) => waku('teishutsu', H.nb('連結パッケージの提出日を決める'), H.nb('3月決算の、架空のB社の日程です。') + H.nb('3つの日を動かすと、幅が変わります。'),
    `<div class="te-zu" style="--a:13;--b:13;--c:15"><div class="te-obi" aria-hidden="true"><i class="te-haba"></i><i class="te-machi"></i>${[1, 5, 10, 15, 20, 23].map(d => `<span style="--d:${d}">${d}</span>`).join('')}</div>${[['a', '子会社で、内訳がそろう日', 13], ['b', '提出日', 13], ['c', '親会社が、照合を始める日', 15]].map(([k, t, v]) => `<label class="te-1 te-${k}"><span class="te-na">${H.nb(t)}</span><input type="range" min="1" max="23" value="${v}" data-hi="${k}" aria-valuetext="4月${v}日"><output>4月${v}日</output></label>`).join('')}</div>`,
    `<p class="kk-tsugi"><small>提出日にできる幅</small><strong>4月13日から4月15日</strong></p><p class="kk-mada">${H.nb('資料が親会社で待つのは、2日。提出だけを早めると、待つ日が延びます。')}</p><p class="kk-irai"><small>子会社へ送る1行</small><span data-irai>売掛金の取引先ごとの内訳を、4月13日までにご提出ください。照合は、4月15日に始めます。</span></p>`,
    '子会社で売掛金の内訳がそろうのは4月13日、親会社が照合を始めるのは4月15日です。連結パッケージの提出日の決め方を相談できますか。', { utsusu: '子会社への1行を写す' }),

  // ── 内部監査：同じ一覧、3つの見方
  mikata: (p, H) => {
    const R = [['A', '経理部', '仕訳の登録', '—', '9月30日', 'あり'], ['B', '営業部', '仕訳の登録', '4月1日 経理部から', '9月30日', 'あり'], ['C', '経理部', '仕訳の承認', '—', '記録なし', 'あり'], ['D', '—', '単価の変更', '—', '9月30日', 'なし']], K = ['利用者', '所属', '権限', '異動', '見直しの記録', '在籍者名簿'];
    return waku('mikata', H.nb('同じ一覧、3つの見方'), H.nb('会計システムの利用者一覧。') + H.nb('会社も利用者も、架空です。'),
      `${erabu('何のために見るか', [['naibu', '内部監査'], ['jsox', 'J-SOX'], ['aup', '合意された手続']], 'naibu', 'mikata')}<table class="mk-hyou" data-mikata="naibu"><thead><tr>${K.map((k, n) => `<th scope="col" data-r="${n}">${k}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr data-g="${r[0]}">${r.map((c, n) => n ? `<td data-k="${K[n]}" data-r="${n}">${c}</td>` : `<th scope="row" data-r="0">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`,
      `<p class="kk-tsugi"><small>見る行は、B</small><strong>${H.nb('異動した人に、今の業務に不要な権限が残っていないか。')}</strong></p><p class="kk-mada">${H.nb('残っていても、それだけで不正に使われたとはいえません。')}</p><dl class="kk-dl"><div><dt>そのあと決める人</dt><dd>改善の方法を決め、実行するのは貴社です。</dd></div></dl>`,
      '内部監査とJ-SOXの評価で、同じ利用者一覧を使っています。共通で済む作業と、別々に確かめる点を、どう分ければよいでしょうか。', { utsusu: false });
  },

  // ── リース：契約を1件、確かめて残す
  keiyaku: (p, H) => {
    const T = ['契約で使う資産が、特定されているか。', 'その資産の使用による経済的利益のほとんどすべてを得る権利が、自社にあるか。', 'その使用を指図する権利が、自社にあるか。'], V = [['hai', 'はい'], ['iie', 'いいえ'], ['mada', '分からない']], S = ['hai', 'mada', 'hai'];
    return waku('keiyaku', H.nb('契約を1件、確かめて残す'), H.nb('見本は、保管料の契約です。') + H.nb('会社も契約も、架空です。'),
      `<ol class="kei-l">${T.map((t, n) => `<li><p>${H.nb(t)}</p>${erabu(t, V, S[n], 'kei' + n)}</li>`).join('')}</ol>`,
      `<div class="kami kei-kami"><p class="kk-tsugi"><small>判断の記録（下書き）　保管料の契約</small><strong data-kei-dai>${H.nb('分からない問いを、先に確かめます。')}</strong></p><ol data-kei-l><li><b>はい</b><span>資産の特定</span><em>根拠にした条項：</em></li><li><b>分からない</b><span>経済的利益を得る権利</span><em>使っている部門に尋ねる：その場所や物を、当社だけで使っていますか。</em></li><li><b>はい</b><span>使用を指図する権利</span><em>根拠にした条項：</em></li></ol><p class="kei-ashi">会計処理を決めるのは、貴社です。</p></div>`,
      '保管料の契約がリースに当たるかを確かめています。「経済的利益を得る権利」が分からないとき、契約書のどこを見ればよいでしょうか。', { utsusu: '記録の下書きを写す' });
  },

  // ── 社外CFO：会議の資料を減らす。外した行の分だけ、窓が開く
  herasu: (p, H) => {
    const R = [['売上高', [1, 0, 0]], ['現金預金', [0, 1, 0]], ['売掛金', [0, 0, 1]], ['旅費交通費', [0, 0, 0]], ['通信費', [0, 0, 0]], ['消耗品費', [0, 0, 0]]], T = ['見た人が、何かを決められる', '「ここまで動いたら手を打つ」と決めて見ている', '過去に、その数字をきっかけに手を打った'];
    return waku('herasu', H.nb('会議の資料を減らす'), H.nb('1つでも当てはまれば、残します。') + H.nb('会社は架空です。') + H.nb('名前は書きかえられます。'),
      `<div class="he-kumi"><table class="he-hyou"><thead><tr><th scope="col">数字</th>${T.map(t => `<th scope="col"><span>${H.nb(t)}</span></th>`).join('')}</tr></thead><tbody>${R.map(([n, v], i) => `<tr data-g="${i}"${v.some(Boolean) ? '' : ' class="hazusu"'}><th scope="row"><input type="text" value="${n}" maxlength="16" aria-label="${i + 1}行目の数字の名前"></th>${v.map((x, m) => `<td data-k="${T[m]}"><label><input type="checkbox"${x ? ' checked' : ''} aria-label="${T[m]}"><i aria-hidden="true"></i></label></td>`).join('')}</tr>`).join('')}</tbody></table><ol class="he-mado" aria-hidden="true" style="--e:${e(p.name)}">${R.map(([n, v]) => `<li class="ita${v.some(Boolean) ? '' : ' agaru'}">${n}</li>`).join('')}</ol></div>`,
      `<p class="kk-tsugi"><small>6行のうち、次の会議に載せるのは</small><strong data-nokosu>売上高、現金預金、売掛金の3行</strong></p><p class="kk-mada">${H.nb('外すのは、会議の資料からだけです。帳簿と試算表には、そのまま残ります。')}</p>`,
      '経営会議の資料を、売上高、現金預金、売掛金に絞ろうと考えています。会議で決めたいことから、必要な数字を一緒に見直せますか。', { utsusu: '載せる一覧と理由を写す' });
  },

  // ── 不正調査：分かったことと、まだのことを分ける
  wakeru: (p, H) => {
    const B = [['a', '販売単価の変更履歴がある', 'jijitsu'], ['b', '承認の記録が見つからない', ''], ['c', '承認を受けずに変更した', ''], ['d', 'どの取引に、その単価が使われたか', '']], V = [['jijitsu', '確認できた事実'], ['mada', 'まだ確かめていないこと']];
    return waku('wakeru', H.nb('分かったことと、まだのことを分ける'), H.nb('本文の例の4つを、どちらかに置きます。') + H.nb('書き込む欄はなく、何も保存しません。'),
      `<ul class="wa-l">${B.map(([k, t, v]) => `<li data-w="${k}"><p>${H.nb(t)}</p>${erabu(t, V, v, 'wa-' + k)}</li>`).join('')}</ul>`,
      `<p class="kk-tsugi"><small>置いたのは、4つのうち1つ</small><strong>${H.nb('残りの3つは、どちらでしょうか。')}</strong></p><p class="kk-mada" data-wa-iu></p>`,
      '会計上、事実関係を確かめたいことがあります。調査の範囲と進め方について相談したいです。', { utsusu: '調べる範囲を決める2つの問いを写す' });
  },

  // ── AUP：どの資料で、どこまで分かるか
  dokomade: (p, H) => {
    const S = [['利用者一覧', 1], ['在籍者名簿', 1], ['アクセス権限の設定', 0], ['単価の変更履歴', 0]], W = [['利用者一覧にだけ載っている名前', 1], ['そのIDに、単価の変更が許可されているか', 0], ['対象期間中に、そのIDが記録されているか', 0]];
    return waku('dokomade', H.nb('どの資料で、どこまで分かるか'), H.nb('手元の資料を選ぶと、確かめられることが増えます。'),
      `<div class="do-kumi"><ul class="do-l">${S.map(([t, v], n) => `<li style="--n:${n}"><label class="kami"><input type="checkbox" data-shi="${n}"${v ? ' checked' : ''}><span>${H.nb(t)}</span></label></li>`).join('')}</ul><ol class="do-w">${W.map(([t, v], n) => `<li data-w="${n}"${v ? ' class="wakaru"' : ''}><span>${H.nb(t)}</span><em>${v ? '確かめられる' : 'まだ分からない'}</em></li>`).join('')}</ol></div>`,
      `<p class="kk-tsugi"><small>それだけでは分からないこと</small><strong>${H.nb('その人のIDで、今も単価を変更できるか。')}</strong></p><p class="kk-mada">${H.nb('名簿の照合だけでは分かりません。')}</p>`,
      '手元に、利用者一覧と在籍者名簿があります。内部統制の一部を確かめ、結果を報告書に残すには、どんな手続をお願いできますか。', { utsusu: false });
  },

  // ── AI：入力する欄を決める
  nyuuryoku: (p, H) => {
    const R = [['請求書番号', 'ireru'], ['金額', 'ireru'], ['取引先名', 'uchi'], ['担当者名', 'inai'], ['摘要', 'uchi']], V = [['ireru', '入力する'], ['inai', '入力しない'], ['uchi', '社内で確かめる']];
    return waku('nyuuryoku', H.nb('入力する欄を決める'), H.nb('親会社と子会社の明細を照合する例。') + H.nb('どの欄なら入力してよいかは、貴社と決めます。'),
      `<ul class="ny-l">${R.map(([t, v], n) => `<li data-ran="${t}"><p>${t}</p>${erabu(t, V, v, 'ny' + n)}</li>`).join('')}</ul>`,
      `<div class="kami ny-kami"><p class="kk-na">手順書に残す3行</p><ol data-ny><li><b>任せる作業</b><span>両社の明細を照合し、片方にだけ載っている取引を抜き出す。</span></li><li><b>入力する欄</b><span>請求書番号、金額</span></li><li><b>人が確かめること</b><span>抜き出した取引を、元帳と照らし合わせる。</span></li></ol><p class="kei-ashi" data-ny-iu>${H.nb('社内で確かめる欄：取引先名、摘要')}</p></div>`,
      '親会社と子会社の明細の照合を、AIに任せたいと考えています。入力するのは、請求書番号と金額です。どんな情報なら入力してもよいかを相談できますか。', { utsusu: '3行を写す' });
  },

  // ── 社外監査役：就任前に確かめること
  shuunin: (p, H, x) => {
    const na = x.na, bun = x.bun;
    return waku('shuunin', H.nb('就任前に確かめること'), H.nb('押すと「確かめた」に変わります。'),
      `<ol class="sh-l">${na.map((t, n) => `<li><label><input type="checkbox" data-sh="${n}"${n < 2 ? ' checked' : ''}><span class="sh-na">${H.nb(t)}</span><em>${n < 2 ? '確かめた' : 'まだ'}</em></label></li>`).join('')}</ol>`,
      `<div class="kami sh-kami"><p class="kk-tsugi"><small>7つのうち、残りは</small><strong><span data-nokori>5</span>つ</strong></p><ol data-sh-l>${na.map((t, n) => `<li data-m="${n}"${n < 2 ? ' hidden' : ''}><b>${t}</b><span>${bun[n]}</span></li>`).join('')}</ol></div>`,
      '社外監査役の就任について、選任議案への同意、独立役員の基準、既存の取引や顧問関係、期待される稼働と報酬、契約や保険の有無を、一緒に確かめていただけますか。', { utsusu: '残りの一覧を写す' });
  },
};
