/* 記事の中の小さな道具。計算も中身の HTML もここ1か所。書き出しのときは見本の答えを刷り、画面では選ぶたびに刷り直す
   YD.<名> = { dai 題, html() 見本の姿, tsukau(箱) 画面で動かす } */
(function () {
  'use strict';
  var G = globalThis, YD = G.YD = {}, D = G.document, W = ['日', '月', '火', '水', '木', '金', '土'];
  var P2 = function (n) { return (n < 10 ? '0' : '') + n; }, hi = function (s) { var a = String(s).split('-'); return new Date(Date.UTC(+a[0], a[1] - 1, +a[2])); }, tuki = function (d) { return (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日'; }, nen = function (d) { return d.getUTCFullYear() + '年' + tuki(d); }, iso = function (d) { return d.getUTCFullYear() + '-' + P2(d.getUTCMonth() + 1) + '-' + P2(d.getUTCDate()); }, nichi = function (a, b) { return Math.round((b - a) / 864e5); }, T = function (d, f) { return '<time datetime="' + iso(d) + '">' + (f || nen)(d) + '</time>'; };
  var $ = function (s, r) { return r.querySelector(s); }, $$ = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };
  // 結果の下：写す・相談の一文にする
  var ato = function (na, bun, saki, link) { return '<div class="y-dg-ato"><p class="y-dg-bun" id="bun-' + na + '">' + bun + '</p><p class="y-dg-te2"><button type="button" class="y-dg-utsu" data-utsu><span>コピー</span></button><a href="contact.html#' + saki + '" data-okuru-kara="#bun-' + na + '">' + link + '</a></p></div>'; };
  function tsukuru(na, z) {      // z: dai, hajime 見本, te(状態) 触る所, kekka(状態) 答え, bun(状態), saki, link, yomu(箱, 状態), ato(箱)
    YD[na] = {
      dai: z.dai, z: z, html: function () { var s = z.hajime(); return '<div class="y-dg-te">' + z.te(s) + '</div><div class="y-dg-kekka" aria-live="polite">' + z.kekka(s) + '</div>' + ato(na, z.bun(s), z.saki, z.link); },
      tsukau: function (e) {
        var s = z.hajime(), ke = $('.y-dg-kekka', e), bu = $('.y-dg-bun', e), te = $('.y-dg-te', e);
        var suru = function () { z.yomu(e, s); var h = z.kekka(s), mae = z.mae && z.mae(ke); ke.innerHTML = h; bu.textContent = z.bun(s); if (z.nochi) z.nochi(ke, mae, s, e); };
        te.addEventListener('input', suru); te.addEventListener('change', suru); if (z.osu) te.addEventListener('click', function (x) { var b = x.target.closest('button'); if (b) { z.osu(b, s, e); suru(); } });
        if (z.saisho) { te.innerHTML = z.te(s); } suru();
      }
    };
  }

  /* 1 決算早期化：5つの日付から、4つの区間。面の幅が、日数 */
  var KU = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], SU = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'], NA5 = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'];
  var ku4 = function (d) { return [0, 1, 2, 3].map(function (i) { return d[i] && d[i + 1] ? Math.max(0, nichi(d[i], d[i + 1])) : 0; }); };
  var nagai = function (n) { var j = [3, 0, 1, 2], m = Math.max.apply(0, n); return m ? j.filter(function (i) { return n[i] === m; })[0] : -1; };
  tsukuru('hizuke', {
    dai: '5つの日付から、最初に変えることを決める', saki: 'ask-close-schedule', link: '決算の日程を相談する',
    hajime: function () { return { d: ['2027-04-13', '2027-04-13', '2027-04-15', '2027-04-16', '2027-04-16'].map(hi) }; },
    te: function (s) { return '<ol class="y-dg-hi">' + s.d.map(function (d, i) { return '<li><label for="hi' + i + '">' + NA5[i] + '</label><input type="date" id="hi' + i + '" value="' + iso(d) + '"></li>'; }).join('') + '</ol>'; },
    yomu: function (e, s) { s.d = $$('input', e).map(function (x) { return x.value ? hi(x.value) : null; }); },
    kekka: function (s) { var n = ku4(s.d), k = nagai(n), gyaku = [1, 2, 3].filter(function (i) { return s.d[i] && s.d[i + 1] && s.d[i + 1] < s.d[i]; })[0], kara = s.d.some(function (x) { return !x; }); return '<ol class="y-dg-obi">' + n.map(function (x, i) { return '<li style="--n:' + x + '"' + (i === k ? ' class="omo"' : '') + '><b>' + x + '<small>日</small></b><span>' + KU[i] + '</span></li>'; }).join('') + '</ol><p class="y-dg-ketsu">' + (kara ? '日付が空いている所は、0日として数えています。' : gyaku ? '<strong>' + NA5[gyaku + 1] + 'が、' + NA5[gyaku] + 'より前です。</strong>日付の順番を確かめてください。' : k < 0 ? '<strong>4つの区間は、どれも0日です。</strong>' : '<strong>いちばん長いのは、' + KU[k] + 'の' + n[k] + '日。</strong>' + SU[k]) + '</p><p class="y-dg-chu">はじめの日付は、説明用の例です。予定より早く届いたときは、0日と数えます。</p>'; },
    bun: function (s) { var n = ku4(s.d), k = nagai(n); return s.d.map(function (d, i) { return NA5[i] + ' ' + (d ? tuki(d) : '―'); }).join('、') + '。' + KU.map(function (u, i) { return u + ' ' + n[i] + '日'; }).join('、') + '。' + (k < 0 ? '' : 'いちばん長い「' + KU[k] + '」から見直したいと考えています。'); },
    mae: function (ke) { return $$('li', ke).map(function (l) { return l.offsetWidth; }); }, nochi: function (ke, m) { if (!m || !G.KS || !KS.ugoki()) return; $$('li', ke).forEach(function (l, i) { if (m[i] && l.animate && Math.abs(m[i] - l.offsetWidth) > 2) l.animate([{ flexGrow: 0, flexBasis: m[i] + 'px' }, { flexGrow: 0, flexBasis: l.offsetWidth + 'px' }], { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' }); }); }
  });

  /* 2 連結パッケージ：閾値のつまみ。つまみの線が、そのまま金額の目盛り */
  var BA = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8], man = function (i) { return Math.round(BA[i % 10] * Math.pow(10, Math.floor(i / 10) + 1)); }, en = function (v) { return v >= 10000 ? (v / 10000) + '億円' : v.toLocaleString('ja-JP') + '万円'; };
  tsukuru('shikii', {
    dai: '閾値を動かして、理由を書いてもらう増減を見る', saki: 'ask-group-1', link: '連結パッケージの様式を相談する',
    hajime: function () { return { i: 30 }; },
    te: function (s) { return '<div class="y-dg-shikii"><label for="shiki">閾値</label><output for="shiki">' + en(man(s.i)) + '</output><div class="y-dg-memori"><i style="--x:' + 9 / 40 + '"><span>残高 80万円</span></i><i style="--x:' + 35 / 40 + '"><span>売上 3億円</span></i><input type="range" id="shiki" min="0" max="40" step="1" value="' + s.i + '" aria-valuetext="' + en(man(s.i)) + '"></div></div>'; },
    yomu: function (e, s) { var r = $('#shiki', e); s.i = +r.value; $('output', e).textContent = en(man(s.i)); r.setAttribute('aria-valuetext', en(man(s.i))); r.style.setProperty('--i', s.i / 40); },
    kekka: function (s) { var v = man(s.i), g = function (na, moto, ritsu, kin, a) { var y = a === null ? null : a >= v; return '<li class="' + (y === null ? 'betsu' : y ? 'kaku' : 'nai') + '"><span class="na">' + na + '</span><span class="moto">' + moto + '</span><span class="su">' + ritsu + '</span><span class="su">' + kin + '</span><b>' + (y === null ? '計上や区分に誤りがないかを確かめる' : y ? '理由を書いてもらう' : '詳しい説明までは求めない') + '</b></li>'; }; return '<ol class="y-dg-men3">' + g('残高', '100万円 → 20万円', '80%', '80万円', 80) + g('売上', '100億円 → 103億円', '3%', '3億円', 30000) + g('人件費', '人員も給与も減っているのに増加', '20%', '閾値に届かなくても', null) + '</ol><p class="y-dg-chu">説明のための数値です。閾値は、監査上の重要性の基準値とは別に、会社が決めます。</p>'; },
    bun: function (s) { var v = man(s.i); return '増減の理由を書いてもらう閾値を' + en(v) + 'とした場合、80万円の残高の減少は' + (80 >= v ? '記載の対象' : '詳しい説明までは求めない') + '、3億円の売上の増加は' + (30000 >= v ? '記載の対象' : '詳しい説明までは求めない') + 'となります。子会社ごとの金額の決め方を相談したいと考えています。'; },
    nochi: function (ke, m, s) { if (s.mae !== undefined) { var a = man(s.mae), b = man(s.i); [80, 30000].forEach(function (x, n) { if ((x >= a) !== (x >= b)) $$('li', ke)[n].classList.add('kawatta'); }); } s.mae = s.i; }
  });

  /* 3 残高照合：請求書を1件ずつ仕分ける。1つのます＝1万円 */
  var rui = function (r) { return !r.m || !r.g ? 'mada' : r.g === 'chigau' ? 'jiki' : r.m === 'aru' ? 'more' : 'fumei'; }, RU = { more: '集計漏れ', jiki: '計上時期の違い', fumei: 'まだ理由が分からない差額', mada: 'まだ' };
  tsukuru('shiwake', {
    dai: '片方にだけある請求書を、1件ずつ仕分ける', saki: 'ask-group-balance', link: '親子会社の残高照合を相談する',
    hajime: function () { return { sa: 18, r: [{ k: 12, m: 'aru', g: 'onaji' }, { k: 6, m: 'aru', g: 'chigau' }] }; },
    te: function (s) { var ra = function (i, n, v, t, q) { return '<label><input type="radio" name="' + n + i + '" value="' + v + '"' + (q ? ' checked' : '') + '><span>' + t + '</span></label>'; }; return '<p class="y-dg-sa"><label for="sagaku">差額</label><input type="number" id="sagaku" inputmode="numeric" min="0" max="9999" value="' + s.sa + '"><span>万円</span></p><ol class="y-dg-seikyu">' + s.r.map(function (r, i) { return '<li><p><label for="kin' + i + '">請求書 ' + 'ABCDEF'[i] + '</label><input type="number" id="kin' + i + '" inputmode="numeric" min="0" max="9999" value="' + r.k + '"><span>万円</span></p><fieldset><legend>子会社の元帳に、期末の残高は</legend>' + ra(i, 'm', 'aru', 'ある', r.m === 'aru') + ra(i, 'm', 'nai', '見当たらない', r.m === 'nai') + '</fieldset><fieldset><legend>両社が計上した月は</legend>' + ra(i, 'g', 'onaji', '同じ', r.g === 'onaji') + ra(i, 'g', 'chigau', '違う', r.g === 'chigau') + '</fieldset></li>'; }).join('') + '</ol>' + (s.r.length < 6 ? '<button type="button" class="y-dg-tasu" data-tasu><span>請求書を足す</span></button>' : ''); },
    yomu: function (e, s) { s.sa = Math.max(0, +$('#sagaku', e).value || 0); s.r.forEach(function (r, i) { r.k = Math.max(0, +$('#kin' + i, e).value || 0); ['m', 'g'].forEach(function (n) { var c = $('[name=' + n + i + ']:checked', e); r[n] = c ? c.value : ''; }); }); },
    osu: function (b, s, e) { if (!b.hasAttribute('data-tasu')) return; YD.shiwake.z.yomu(e, s); s.r.push({ k: 0, m: '', g: '' }); $('.y-dg-te', e).innerHTML = YD.shiwake.z.te(s); var k = $('#kin' + (s.r.length - 1), e); k.focus(); k.select(); },
    kekka: function (s) {
      var g = { more: 0, jiki: 0, fumei: 0, mada: 0 }; s.r.forEach(function (r) { g[rui(r)] += r.k; }); var ato = Math.max(0, s.sa - g.more - g.jiki), n = Math.min(120, s.sa), t = s.sa > 120 ? s.sa / 120 : 1, a = Math.round(g.more / t), b = Math.round(g.jiki / t), m = ''; for (var i = 0; i < n; i++) m += '<i' + (i < a ? ' class="m"' : i < a + b ? ' class="t"' : '') + '></i>';
      return '<div class="y-dg-masu"><p><span>説明できない差</span><b>' + ato + '<small>万円</small></b></p><div aria-hidden="true">' + m + '</div></div><dl class="y-dg-wake">' +
        (g.more ? '<div class="m"><dt>集計漏れ ' + g.more + '万円</dt><dd>直すのは、連結パッケージの集計範囲です。</dd></div>' : '') +
        (g.jiki ? '<div class="t"><dt>計上時期の違い ' + g.jiki + '万円</dt><dd>子会社の営業へ<q>この注文の商品を、いつ、どの工場に納めましたか。</q>親会社の購買へ<q>この注文の商品を、いつ受け取り、いつ検収しましたか。</q></dd></div>' : '') +
        (g.fumei ? '<div><dt>まだ理由が分からない差額 ' + g.fumei + '万円</dt><dd>入金によって残高が消えていないか、翌期に計上されていないかを確かめます。</dd></div>' : '') + '</dl><p class="y-dg-chu">請求書と金額は、説明用の例です。' + (s.sa > 120 ? '' : '1つのますが、1万円です。') + '</p>';
    },
    bun: function (s) { var g = { more: 0, jiki: 0, fumei: 0, mada: 0 }; s.r.forEach(function (r) { g[rui(r)] += r.k; }); return '親会社の買掛金と子会社の売掛金の差額' + s.sa + '万円のうち、集計漏れが' + g.more + '万円、計上時期の違いが' + g.jiki + '万円、説明できない差が' + Math.max(0, s.sa - g.more - g.jiki) + '万円です。照合の進め方を相談したいと考えています。'; }
  });

  /* 4 子会社：3つの事情の印を付けると、確かめる順が変わる */
  var JI = ['人やシステムが変わった', '起票と承認が同じ人で、ほかの人の確認がない', '長期間、評価範囲外'], KO = ['1. 決算体制', '2. 職務分掌', '3. 残高の裏付け', '4. アクセス権限', '5. 連結パッケージ'];
  var jun = function (s) { var a = [0, 1, 2, 3, 4, 5, 6, 7], y = function (i) { return s.j[i].some(Boolean); }; return a.slice(0, 1).concat(a.slice(1).filter(y), a.slice(1).filter(function (i) { return !y(i); })); };
  tsukuru('junban', {
    dai: '子会社8社の、確かめる順を並べ替える', saki: 'ask-jsox-subsidiary', link: '子会社の確かめ方を相談する',
    hajime: function () { var j = []; for (var i = 0; i < 8; i++) j.push([false, i === 7, false]); return { j: j }; },
    te: function (s) { return '<div class="y-dg-yokowaku" tabindex="0" role="region" aria-label="8社と3つの事情"><table><caption class="vh">規模の順に並べた8社と、3つの事情</caption><thead><tr><th scope="col">規模の順</th>' + JI.map(function (t) { return '<th scope="col">' + t + '</th>'; }).join('') + '</tr></thead><tbody>' + s.j.map(function (r, i) { return '<tr><th scope="row"><i style="--d:' + (1 - i * .1).toFixed(1) + '" aria-hidden="true"></i>' + 'ABCDEFGH'[i] + '社</th>' + r.map(function (y, n) { return '<td><label><input type="checkbox" data-i="' + i + '" data-n="' + n + '"' + (y ? ' checked' : '') + '><span class="vh">' + 'ABCDEFGH'[i] + '社：' + JI[n] + '</span></label></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; },
    yomu: function (e, s) { $$('input', $('.y-dg-te', e)).forEach(function (x) { s.j[+x.getAttribute('data-i')][+x.getAttribute('data-n')] = x.checked; }); },
    kekka: function (s) { return '<p class="y-dg-na">確かめる順</p><ol class="y-dg-jun">' + jun(s).map(function (i, k) { var w = JI.filter(function (x, n) { return s.j[i][n]; }); return '<li data-k="' + i + '"' + (w.length ? ' class="omo"' : '') + '><i style="--d:' + (1 - i * .1).toFixed(1) + '" aria-hidden="true"></i><b>' + 'ABCDEFGH'[i] + '社</b><span>' + (w.join('、') || (i ? '' : '連結への影響の大きさ')) + '</span></li>'; }).join('') + '</ol><p class="y-dg-chu">会社と並びは、説明のための例です。先に確かめる会社では、' + KO.map(function (x) { return x.slice(3); }).join('、') + 'の5項目を、子会社と一緒に見ます。</p>'; },
    bun: function (s) { var a = jun(s), y = a.filter(function (i) { return s.j[i].some(Boolean); }); return '子会社8社の確かめる順は、' + a.map(function (i) { return 'ABCDEFGH'[i] + '社'; }).join('、') + '。' + (y.length ? y.map(function (i) { return 'ABCDEFGH'[i] + '社は、' + JI.filter(function (x, n) { return s.j[i][n]; }).join('、'); }).join('。') + '。' : ''); },
    mae: function (ke) { var o = {}; $$('[data-k]', ke).forEach(function (l) { o[l.getAttribute('data-k')] = l.getBoundingClientRect(); }); return o; },
    nochi: function (ke, m) { if (!m || !G.KS || !KS.ugoki()) return; $$('[data-k]', ke).forEach(function (l) { var a = m[l.getAttribute('data-k')], b = l.getBoundingClientRect(); if (a && l.animate && (Math.abs(a.top - b.top) > 1 || Math.abs(a.left - b.left) > 1)) l.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' }); }); }
  });

  /* 5 2027年4月から：決算月を選ぶと、最初に適用される期首と年度末 */
  var hajimari = function (m) { var y = 2027, d = new Date(Date.UTC(y, m % 12, 1)); if (m === 12) d = new Date(Date.UTC(2028, 0, 1)); if (d < hi('2027-04-01')) d = new Date(Date.UTC(d.getUTCFullYear() + 1, d.getUTCMonth(), 1)); return [d, new Date(Date.UTC(d.getUTCFullYear() + 1, d.getUTCMonth(), 0))]; };
  tsukuru('kessan', {
    dai: '決算月から、最初に適用される年度を出す', saki: 'ask-lease', link: '新リース会計基準への対応を相談する',
    hajime: function () { return { m: 3 }; },
    te: function (s) { var o = ''; for (var m = 1; m < 13; m++) o += '<label><input type="radio" name="kesm" value="' + m + '"' + (m === s.m ? ' checked' : '') + '><span>' + m + '<small>月</small></span></label>'; return '<fieldset class="y-dg-tsuki"><legend>決算月</legend>' + o + '</fieldset>'; },
    yomu: function (e, s) { var c = $('[name=kesm]:checked', e); if (c) s.m = +c.value; },
    kekka: function (s) { var a = hajimari(s.m), n = nichi(hi('2027-04-01'), a[0]) / 30.4, o = ''; for (var i = 0; i < 24; i++) { var q = new Date(Date.UTC(2027, 3 + i, 1)), y = q >= a[0] && q <= a[1]; o += '<i class="' + (y ? 'y' : '') + '">' + (q.getUTCMonth() === 0 || !i ? '<span>' + q.getUTCFullYear() + '</span>' : '') + (q.getUTCMonth() + 1) + '</i>'; } return '<div class="y-dg-24" aria-hidden="true">' + o + '</div><dl class="y-dg-2"><div><dt>新リースと後発事象の会計基準が、最初に適用される期首</dt><dd>' + T(a[0]) + '</dd></div><div><dt>その年度末。継続企業の会計基準（案）も、この年度末から</dt><dd>' + T(a[1]) + '</dd></div></dl><p class="y-dg-chu">早期適用した会社は、別です。決定と案の区別は、2026年12月16日の時点です。</p>'; },
    bun: function (s) { var a = hajimari(s.m); return s.m + '月決算の会社です。新リース会計基準と後発事象の会計基準が最初に適用される年度は、' + nen(a[0]) + 'から' + nen(a[1]) + 'までです。期首までの準備を相談したいと考えています。'; }
  });

  /* 6 J-SOX：是正が終わる日。境は、期末日 */
  var KM = hi('2027-03-31'), zd = function (n) { return new Date(+KM + n * 864e5); };
  tsukuru('zesei', {
    dai: '是正が終わる予定の日を、期末日と比べる', saki: 'ask-jsox', link: 'J-SOXの進め方を相談する',
    hajime: function () { return { n: -31 }; },
    te: function (s) { return '<div class="y-dg-shikii"><label for="zes">是正が終わる予定の日</label><output for="zes">' + tuki(zd(s.n)) + '</output><div class="y-dg-memori y-dg-sakai"><i style="--x:' + 89 / 167 + '"><span>期末日 3月31日</span></i><i style="--x:1"><span>提出日 6月17日</span></i><input type="range" id="zes" min="-89" max="78" step="1" value="' + s.n + '" aria-valuetext="' + tuki(zd(s.n)) + '"></div></div>'; },
    yomu: function (e, s) { var r = $('#zes', e); s.n = +r.value; $('output', e).textContent = tuki(zd(s.n)); r.setAttribute('aria-valuetext', tuki(zd(s.n))); r.style.setProperty('--i', (s.n + 89) / 167); },
    kekka: function (s) { var a = s.n <= 0; return '<ol class="y-dg-2men"><li class="' + (a ? 'omo' : '') + '"><b>期末日まで</b><span>期末日までに是正されていれば、内部統制は有効と認めることができます。</span></li><li class="' + (a ? '' : 'omo') + '"><b>期末日のあと、提出日まで</b><span>その期末日の評価には影響しません。提出日までに実施した是正は、報告書に付記事項として記載できます。</span></li></ol><p class="y-dg-chu">日付は、3月決算の会社の例です。是正のあとには、運用の確認も要ります。</p>'; },
    bun: function (s) { return '不備の是正が終わる予定の日は' + tuki(zd(s.n)) + 'で、期末日（3月31日）' + (s.n <= 0 ? 'までに終わる予定' : 'のあとになる見込み') + 'です。評価と報告書の進め方を相談したいと考えています。'; }
  });

  /* 7 上場準備：決算月と申請期から、4つの期の日付 */
  var kyou = function () { return hi(G.__kyou || (D ? iso(new Date(Date.now() - new Date().getTimezoneOffset() * 6e4)) : '2026-12-23')); }, matsu = function (y, m) { return new Date(Date.UTC(y, m, 0)); }, ki = function (y, m, k) { return [new Date(+matsu(y - k - 1, m) + 864e5), matsu(y - k, m)]; };
  var hayai = function (m) { var t = kyou(), y = t.getUTCFullYear() + 2; while (ki(y, m, 2)[0] < t) y++; return y; };
  var ME = ['監査を受けるための体制づくりを始める', '内部管理の体制を整え、運用に備える。期首からは、J-SOXに沿って、文書化・運用・評価を計画的に進める', '上場会社と同様の体制で運用する', '上場を申請する期'], ML = ['N-3期以前', 'N-2期の期首まで', 'N-1期の期首から', ''];
  tsukuru('kinohi', {
    dai: '申請する期から、4つの期の日付を出す', saki: 'ask-ipo-audit', link: '上場準備の監査対応を相談する', saisho: true,
    hajime: function () { return { m: 3, y: hayai(3) }; },
    te: function (s) { var o = '', q = '', h = hayai(s.m); for (var m = 1; m < 13; m++) o += '<option value="' + m + '"' + (m === s.m ? ' selected' : '') + '>' + m + '月</option>'; for (var y = h - 2; y < h + 4; y++) q += '<option value="' + y + '"' + (y === s.y ? ' selected' : '') + '>' + y + '年' + s.m + '月期</option>'; return '<p class="y-dg-erabu"><label for="kim">決算月</label><select id="kim">' + o + '</select><label for="kiy">上場を申請する期</label><select id="kiy">' + q + '</select></p>'; },
    yomu: function (e, s) { var m = +$('#kim', e).value; if (m !== s.m) { s.m = m; s.y = hayai(m); $('.y-dg-te', e).innerHTML = YD.kinohi.z.te(s); $('#kim', e).focus(); } else s.y = +$('#kiy', e).value; },
    kekka: function (s) { var osoi = ki(s.y, s.m, 2)[0] < kyou(); return '<ol class="y-dg-4ki">' + [3, 2, 1, 0].map(function (k, i) { var a = ki(s.y, s.m, k); return '<li' + (k === 1 || k === 2 ? ' class="omo"' : '') + '><b>' + (k ? 'N-' + k : 'N') + '<small>期</small></b><span class="hi">' + T(a[0]) + '<br>' + T(a[1]) + '</span><span>' + (k === 1 || k === 2 ? '<em>監査証明が必要</em>' : '') + ME[i] + '</span></li>'; }).join('') + '</ol><p class="y-dg-ketsu"><strong>N-2期の開始日は、' + nen(ki(s.y, s.m, 2)[0]) + '。</strong>' + (osoi ? 'N-2期に入ってから、期首にさかのぼって監査を依頼することは、難しい場合が多いとされています。' : '') + '</p><p class="y-dg-chu">準備の目安は、規則上の期限ではありません。決算期を変えた会社や、1年に満たない期がある会社では、この日付はそのまま当てはまりません。</p>'; },
    bun: function (s) { var a = ki(s.y, s.m, 2)[0], b = ki(s.y, s.m, 1)[1]; return '上場を申請する期を' + s.y + '年' + s.m + '月期とすると、監査証明が必要な2期は' + nen(a) + 'から' + nen(b) + 'まで、N-2期の開始日は' + nen(a) + 'です。監査を受ける前の準備を相談したいと考えています。'; }
  });

  if (!D) return;
  $$('[data-dougu]', D).forEach(function (e) { var y = YD[e.getAttribute('data-dougu')]; if (y) y.tsukau(e); });
  D.addEventListener('click', function (x) { var b = x.target.closest('[data-utsu]'); if (!b) return; var t = b.closest('.y-dg-ato').querySelector('.y-dg-bun'), s = b.firstElementChild; KS.utsusu(t.textContent, t).then(function (y) { if (y === false) return; s.textContent = 'コピーしました'; setTimeout(function () { s.textContent = 'コピー'; }, 1800); }); });
})();
