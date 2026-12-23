/* 読む側の道具。答えはその場で文になり、そのままお問い合わせへ渡せる */
(function () {
  'use strict';
  var Y = window.YO, d = document, KS = window.KS; if (!Y) return;
  var $ = Y.$, $$ = Y.$$, ugoki = Y.ugoki;
  var D = function (na, f) { $$('[data-dg="' + na + '"]').forEach(f); };
  var kaeru = function (el, s) { if (el && el.textContent !== s) el.textContent = s; };
  // 平たい字を書き換える。行を1度つぶしてから、新しい字で開く
  var ji = function (el, s, sugu) {
    if (!el) return; var g = $('.g', el), t = $('text', g), v = $('.vh', el); if (t.textContent === s) return; if (v) v.textContent = s;
    if (sugu || !ugoki()) { t.textContent = s; return; }
    g.style.transition = 'transform .14s cubic-bezier(.5,0,.1,1)'; g.style.transformOrigin = '0 50%'; g.style.transform = 'scaleY(.04)';
    clearTimeout(g._m); g._m = setTimeout(function () { t.textContent = s; g.style.transition = 'transform .5s var(--bane)'; g.style.transform = ''; }, 150);
  };
  var okuru = function (id, s) { var t = d.getElementById('okuru-' + id); if (t && !t._te) { t.value = s; if (!FS) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 14 + 'px'; } } }, FS = window.CSS && CSS.supports('field-sizing', 'content');
  $$('.dg-bun').forEach(function (t) { t.addEventListener('input', function () { t._te = t.value.trim() !== ''; }); });
  var kyou = function () { if (window.__kyou) return new Date(window.__kyou + 'T00:00:00Z'); var s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); return new Date(s + 'T00:00:00Z'); };
  var U = function (y, m, n) { return new Date(Date.UTC(y, m - 1, n)); }, nichi = 864e5;
  var hi = function (x) { return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; }, md = function (x) { return (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; };
  var tasu = function (x, n) { return new Date(x.getTime() + n * nichi); };

  // ── 前に読んだ所。途中で閉じた記事を開き直すと、題の上に、その節への道が1本だけ出る ──
  (function () {
    var at = $('.y-atama'), na = location.pathname.split('/').pop().replace(/\.html$/, ''); if (!at || !$('.e', at) || !KS.yomi) return;
    var S = KS.dasu('shiori') || {}, x = S[na] && d.getElementById(S[na]), t = x && x.closest('.tsu') && $('.gyo-moto,.vh', x.closest('.tsu'));
    if (t && !location.hash) { var p = d.createElement('p'), a = d.createElement('a'); p.className = 'yo-shiori'; a.href = '#' + S[na]; a.textContent = '前に読んだ所：' + t.textContent.trim(); p.append(a); $('.d-michi', at).after(p); }
    var ima; KS.yomi(function (y) { if (!y || !y.id || scrollY < innerHeight) return; var id = y.wariai > .92 ? '' : y.id; if (id === ima) return; ima = id; S = KS.dasu('shiori') || {}; if (id) S[na] = id; else delete S[na]; KS.shimau('shiori', S); });
  })();

  // ── 決算早期化：5つの日付から、いちばん長い所を1つ返す ──
  D('hi', function (e) {
    var iri = $$('input[type=date]', e), aida = $$('.hi-a', e), NA = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], TE = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'], HN = ['受領予定日', '受領日', '着手日', '完成日', '確定日'], rei = true;
    function naosu() {
      var v = iri.map(function (i) { return i.valueAsDate; }), ok = v.every(Boolean); if (!ok) { kaeru($('.js-naga', e), '5つの日付を入れてください。'); kaeru($('.js-kae', e), ''); return; }
      var n = [0, 1, 2, 3].map(function (i) { return Math.max(0, Math.round((v[i + 1] - v[i]) / nichi)); }), mx = Math.max.apply(0, n), k = mx ? [3, 0, 1, 2].filter(function (i) { return n[i] === mx; })[0] : -1;
      aida.forEach(function (a, i) { a.style.setProperty('--d', Math.min(n[i], 45)); a.classList.toggle('ki', i === k); kaeru($('.hi-d', a), n[i] + '日'); });
      kaeru($('.js-naga', e), k < 0 ? '5つの日付が、同じ日です。' : 'いちばん長いのは、「' + NA[k] + '」の' + mx + '日です。'); kaeru($('.js-kae', e), k < 0 ? '' : '最初に変えること：' + TE[k]);
      okuru('hi', '決算早期化について相談したいです。\n前回の決算の1つの資料では、' + HN.map(function (h, i) { return h + 'が' + md(v[i]); }).join('、') + 'でした。' + (k < 0 ? '' : '\nいちばん長いのは「' + NA[k] + '」の' + mx + '日です。'));
      if (!rei) kaeru($('.js-rei', e), '');
    }
    iri.forEach(function (i) { i.addEventListener('input', function () { rei = false; naosu(); }); });
    // 行をつまんで上下に動かしても、日付が変わる
    $$('.hi-ji', e).forEach(function (h, i) { var y0, v0; h.addEventListener('pointerdown', function (p) { if (p.pointerType !== 'mouse' || !iri[i].valueAsDate) return; y0 = p.clientY; v0 = iri[i].valueAsDate; h.setPointerCapture(p.pointerId); p.preventDefault(); }); h.addEventListener('pointermove', function (p) { if (y0 == null) return; var x = tasu(v0, Math.round((p.clientY - y0) / 24)); if (+x !== +iri[i].valueAsDate) { iri[i].valueAsDate = x; rei = false; naosu(); } }); ['pointerup', 'pointercancel'].forEach(function (n) { h.addEventListener(n, function () { y0 = null; }); }); });
    naosu();
  });

  // ── 2027年の改正：決算月を選ぶと、期首と年度末の行が書き換わる ──
  D('tsuki', function (e) {
    $('#tsuki', e).addEventListener('change', function () { var m = +this.value, s = m % 12 + 1, a = U(s >= 4 ? 2027 : 2028, s, 1), b = tasu(U(a.getUTCFullYear() + 1, s, 1), -1); ji($('.js-ki', e), hi(a)); ji($('.js-mt', e), hi(b)); kaeru($('.js-chu', e), m + '月決算の会社の、' + b.getUTCFullYear() + '年' + m + '月期の場合。早期適用を除きます。2026年12月16日の時点。'); });
  });

  // ── 上場準備：申請する期から、2期前の開始日を出す ──
  D('ki', function (e) {
    var M = $('#ki-m', e), N = $('#ki-y', e), K = kyou(), soe = $('.ia-soe', e);
    var matsu = function (y, m) { return tasu(U(m === 12 ? y + 1 : y, m % 12 + 1, 1), -1); };
    function erabu() { var m = +M.value, y = K.getUTCFullYear(), o = [], sel; for (var i = 0; i < 9; i++) { var x = matsu(y + i, m); if (x < K) continue; o.push(y + i); if (!sel && tasu(matsu(y + i - 3, m), 1) > K) sel = y + i; } N.textContent = ''; o.slice(0, 7).forEach(function (v) { var p = d.createElement('option'); p.value = v; p.textContent = v + '年' + m + '月期'; if (v === sel) p.selected = true; N.appendChild(p); }); }
    function naosu() { var m = +M.value, y = +N.value, a = function (k) { return tasu(matsu(y - k - 1, m), 1); }, r = function (k) { return hi(a(k)) + '〜' + hi(matsu(y - k, m)); }; kaeru($('.js-kaishi', e), hi(a(2))); kaeru($('.js-n2', e), r(2)); kaeru($('.js-n1', e), r(1)); kaeru($('.js-n0', e), r(0)); var hajimatta = a(2) <= K; e.classList.toggle('hajimatta', hajimatta); kaeru(soe, hajimatta ? 'すでに始まっています。さかのぼる監査は、難しい場合が多いとされています。' : 'あと' + Math.round((a(2) - K) / nichi) + '日'); }
    M.addEventListener('change', function () { erabu(); naosu(); }); N.addEventListener('change', naosu); erabu(); naosu();
  });

  // ── 閾値：越えた増減の、下の行間だけが開く ──
  D('iki', function (e) {
    var r = $('input', e), V = [100, 300, 1000, 3000, 10000, 20000, 40000, 50000], T = ['100万円', '300万円', '1,000万円', '3,000万円', '1億円', '2億円', '4億円', '5億円'];
    function naosu() { var v = V[+r.value], t = T[+r.value], n = 0; $$('.ik-g', e).forEach(function (g) { var a = g.nextElementSibling, on = +g.getAttribute('data-v') >= v; if (on) n++; a.classList.toggle('ki', on); a.classList.toggle('toji', !on); }); kaeru($('output', e), t); r.setAttribute('aria-valuetext', t); kaeru($('.js-bun', e), '閾値が' + t + 'なら、' + (n ? '理由を書いてもらうのは売上の3億円だけです。' : '理由を書いてもらう増減はありません。')); okuru('iki', '連結パッケージの増減分析について相談したいです。\n子会社に増減の理由を書いてもらう閾値を、' + t + 'で考えています。'); }
    r.addEventListener('input', naosu); naosu();
  });

  // ── 残高差：請求書を1件ずつ確かめると、説明できない差が閉じていく ──
  D('sagaku', function (e) {
    var t = $$('.sg-t', e), A = $('.sg-a', e), NA = { shu: '集計漏れ', jiki: '計上時期の違い' };
    function naosu() {
      var nokori = 0, mina = [], toi = false; t.forEach(function (x) { var v = +x.getAttribute('data-v'), a = $$('input:checked', x).map(function (i) { return i.value; }), k = a.indexOf('aru') >= 0 ? 'shu' : a.indexOf('nai') >= 0 && a.indexOf('chigau') >= 0 ? 'jiki' : ''; kaeru($('.js-na', x), k ? NA[k] : 'まだ分からない'); if (!k) { nokori += v; if (a.indexOf('nai') >= 0) toi = true; } else mina.push(v + '万円は' + NA[k]); });
      A.style.setProperty('--h', nokori); A.classList.toggle('toji', !nokori); kaeru($('.js-sa', e), nokori + '万円'); kaeru($('.js-bun', e), nokori ? '説明できない差は、残り' + nokori + '万円です。' : '差額の18万円を、すべて説明できました。');
      kaeru($('.js-toi', e), nokori ? '元帳にも残高が見当たらない請求書は、計上した月を両社で比べます。' : '集計漏れは、連結パッケージの集計範囲を直します。計上時期の違いは、集計漏れを直しても残ります。');
      okuru('sagaku', '親会社と子会社の残高差について相談したいです。\n差額18万円のうち、' + (mina.length ? mina.join('、') + (nokori ? '、残り' + nokori + '万円はまだ分かりません。' : 'です。') : 'どれもまだ分かりません。') + (toi || nokori ? '\n子会社の営業へ：この注文の商品を、いつ、どの工場に納めましたか。納品記録の番号を教えてください。\n親会社の購買へ：この注文の商品を、いつ受け取り、いつ検収しましたか。受入れと検収の記録はどこにありますか。' : ''));
    }
    e.addEventListener('change', naosu); naosu();
  });

  // ── 子会社の順：印を付けた会社が、2番目へ割り込む ──
  D('jun', function (e) {
    var ol = $('.j8', e), li = $$('li', ol).sort(function (a, b) { return a.getAttribute('data-n') - b.getAttribute('data-n'); });
    function naosu() {
      var mae = li.filter(function (x, i) { return i && $('input:checked', x); }), ato = li.filter(function (x, i) { return i && !$('input:checked', x); }), J = [li[0]].concat(mae, ato), y0 = li.map(function (x) { return x.getBoundingClientRect().top; }), ima = d.activeElement;
      J.forEach(function (x) { x.classList.toggle('mae', mae.indexOf(x) >= 0); ol.appendChild(x); }); if (ima && ima !== d.activeElement && ol.contains(ima)) ima.focus({ preventScroll: true });
      if (ugoki()) li.forEach(function (x, i) { var g = y0[i] - x.getBoundingClientRect().top; if (!g) return; x.style.transition = 'none'; x.style.transform = 'translateY(' + g + 'px)'; x.offsetHeight; x.style.transition = 'transform .6s var(--bane)'; x.style.transform = ''; });
      var na = mae.map(function (x) { return '規模が' + x.getAttribute('data-n') + '番目の会社'; }), wake = mae.map(function (x) { return '規模が' + x.getAttribute('data-n') + '番目の会社（' + $$('input:checked', x).map(function (i) { return i.nextElementSibling.textContent; }).join('、') + '）'; });
      kaeru($('.js-bun', e), na.length === 1 ? na[0] + 'を、2番目に確かめます。' : na.length ? 'いちばん大きい会社の次に、印のある' + na.length + '社を確かめます。' : '印がなければ、規模の順に確かめます。');
      okuru('jun', '子会社の決算と内部統制の確認について相談したいです。\n確かめる順は、いちばん大きい会社、' + (wake.length ? wake.join('、') + '、そのあとは規模の順' : 'そのあとも規模の順') + 'で考えています。\n確かめる項目：決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージ');
    }
    e.addEventListener('change', naosu); naosu();
  });

  // ── 是正が終わる日：期末日の前か、後か ──
  D('zesei', function (e) {
    var r = $('input', e), A = $$('.zs-a', e);
    function naosu() { var v = +r.value, x = tasu(U(2027, 1, 1), v), mae = v <= 89, z = mae ? v / 89 : (v - 90) / 77; A.forEach(function (a, i) { a.classList.toggle('ki', mae ? i === 0 : i === 1); a.style.setProperty('--z', z.toFixed(3)); }); $$('.js-hi,output', e).forEach(function (o) { kaeru(o, md(x)); }); r.setAttribute('aria-valuetext', md(x));
      kaeru($('.js-bun', e), mae ? '期末日までに是正されていれば、内部統制は有効と認めることができます。' : '期末日のあとに是正しても、その期末日の評価には影響しません。'); kaeru($('.js-soe', e), mae ? '不備が見つかることも考えて、是正の期間を計画に入れておきます。' : 'ただし、内部統制報告書の提出日までに実施した是正は、報告書に付記事項として記載できます。');
      okuru('zesei', 'J-SOXの不備の是正について相談したいです。\n3月決算で、是正は' + md(x) + 'に終わる見込みです。'); }
    r.addEventListener('input', naosu); naosu();
  });

  // ── 取り決め：書いた言葉が、そのまま黒い行になる ──
  D('kaku', function (e) {
    var id = e.getAttribute('data-id'), mae = e.getAttribute('data-mae'), ato = e.getAttribute('data-ato'), i = $$('.kk-in input', e), kan = $('.js-bun', e).textContent, rei = i.map(function (x) { return x.value; });
    function naosu(sugu) { var nai = []; i.forEach(function (x) { var t = x.closest('.w-t'), k = x.getAttribute('data-ko'), v = x.value.trim(); t.classList.toggle('kara', !v); if (!v) nai.push(k); $$('.w-g .g', t).forEach(function (g) { if (!$('text+text', g)) $('text', g).textContent = v || k; }); var h = $('.w-s>.vh', t); if (h) h.textContent = v || k; });
      kaeru($('.js-bun', e), nai.length ? mae + nai.join('、') + '。' + ato : id === 'itaku' ? '4つとも書けました。作業ごとに、この1行を書きます。' : '4つとも書けました。');
      if (i.every(function (x, n) { return x.value === rei[n]; })) ; else kaeru($('.js-rei', e), '');
      okuru(id, (id === 'itaku' ? '決算作業の委託について相談したいです。\n' : 'J-SOXの評価の委託について相談したいです。\n') + i.map(function (x) { return x.getAttribute('data-ko') + '：' + (x.value.trim() || 'まだ決まっていません'); }).join('\n')); }
    i.forEach(function (x) { x.addEventListener('input', function () { naosu(true); }); }); naosu(true);
  });

  // ── 4つの記録：確かめた分だけ、行が黒くなる ──
  D('kiroku', function (e) {
    var t = $$('.kr-t', e), NA = t.map(function (x) { return $('.vh', x).textContent; }); t.forEach(function (x) { var g = $('.g', x), c = g.cloneNode(true); g.after(c); });
    function naosu() { var nokori = [], n = 0; t.forEach(function (x, i) { var c = $$('input', x), k = c.filter(function (y) { return y.checked; }).length; n += k; x.style.setProperty('--k', k); c.forEach(function (y) { if (!y.checked) nokori.push(NA[i] + '：' + ['記録があるか', '承認した記録があるか', '行った人と承認した人が別か'][+y.value]); }); });
      kaeru($('.js-bun', e), !n ? '4つの記録は、そろっていますか。' : nokori.length ? '残りは' + nokori.length + 'か所です。' : '4つの記録を、すべてたどれました。'); kaeru($('.js-soe', e), nokori.length ? '残った所が、論点の一覧のたたき台になります。' : '別の取引でも、同じようにたどれるかを確かめます。');
      okuru('kiroku', '上場準備の内部統制について相談したいです。\n' + (nokori.length ? '1つの取引をたどって、まだ確かめていない所です。\n' + nokori.join('\n') : '1つの取引で、契約書から入金の記録まで確かめました。')); }
    e.addEventListener('change', naosu); naosu();
  });

  // ── 決算日程表：押した作業と、その結果を使う作業だけが残る ──
  D('nittei', function (e) {
    var r = $$('tbody tr', e), B = $$('tbody', e), K = $$('.nt-k', e), moto = r.map(function (x) { return x.parentNode; }), ima = null, T = $('#nt-t', e), J = $('#nt-j', e), NO = {}; r.forEach(function (x) { NO[x.getAttribute('data-no')] = x; });
    var na = function (x) { return $('.nt-s', x).firstChild && x.querySelector('text').textContent; };
    function saki(n, s) { NO[n].getAttribute('data-tugi').split(',').filter(Boolean).forEach(function (m) { if (!s[m]) { s[m] = 1; saki(m, s); } }); return s; }
    function takasa(x, on) { var h0 = x.offsetHeight, h1; x.style.transition = 'none'; x.style.height = ''; x.classList.toggle('tsubu', !on); h1 = on ? x.offsetHeight : 15; x.style.height = h0 + 'px'; x.offsetHeight; x.style.transition = ''; x.style.height = h1 + 'px'; clearTimeout(x._m); if (on) x._m = setTimeout(function () { x.style.height = ''; }, 560); }
    function naosu() {
      var s = ima && saki(ima, {}), t = T.value, nokoru = r.filter(function (x) { var n = x.getAttribute('data-no'), tan = x.getAttribute('data-tan'); return s ? n === ima || s[n] : !t || tan.indexOf(t) >= 0; });
      r.forEach(function (x) { var on = nokoru.indexOf(x) >= 0; x.classList.toggle('eranda', x.getAttribute('data-no') === ima); x.classList.toggle('tugi', !!(s && s[x.getAttribute('data-no')])); $('button', x).setAttribute('aria-expanded', String(x.getAttribute('data-no') === ima)); if (on === x.classList.contains('tsubu')) takasa(x, on); });
      var n = nokoru.length; kaeru($('.nt-kazu', e), n + 'の作業'); var k = s ? Object.keys(s).length : 0, x = ima && NO[ima];
      kaeru($('.js-bun', e), x ? (k ? '「' + na(x) + '」が遅れると、あとの' + k + 'つの作業に届きます。' : '「' + na(x) + '」の次に使う作業は、表に番号がありません。') : t ? t + 'の作業は、' + n + 'つです。' : 'どの作業が遅れると、どこに届くか。');
      okuru('nittei', '決算日程の見直しについて相談したいです。\n' + (x ? '「' + na(x) + '」が遅れて、あとの作業' + (k ? '（No.' + Object.keys(s).join('、') + '）' : '') + 'に影響しています。' : t ? t + 'の作業（' + n + 'つ）の分担を見直したいです。' : '見本の日程表をもとに、当社の日程を整理したいです。'));
    }
    function narabe() {
      var v = J.value, o = r.slice(); if (v === 'no') { r.forEach(function (x, i) { moto[i].appendChild(x); }); K.forEach(function (k) { k.hidden = false; }); }
      else { o.sort(function (a, b) { if (v === 'kae') { var p = a.getAttribute('data-kae') ? 0 : 1, q = b.getAttribute('data-kae') ? 0 : 1; if (p !== q) return p - q; } else { var c = a.getAttribute('data-tan').localeCompare(b.getAttribute('data-tan'), 'ja'); if (c) return c; } return a.getAttribute('data-no') - b.getAttribute('data-no'); }); o.forEach(function (x) { B[0].appendChild(x); }); K.forEach(function (k, i) { k.hidden = i > 0; }); }
      e.classList.toggle('narabikae', v !== 'no');
    }
    r.forEach(function (x) { x.addEventListener('click', function (p) { if (p.target.closest('a')) return; var n = x.getAttribute('data-no'); if (x.classList.contains('tsubu')) { ima = null; T.value = ''; } else { ima = ima === n ? null : n; if (ima) T.value = ''; } naosu(); }); });
    T.addEventListener('change', function () { ima = null; naosu(); }); J.addEventListener('change', function () { narabe(); }); naosu();
  });

  // ── 工程表：自社に当てはまる課題だけを残す ──
  D('koutei', function (e) {
    function naosu() { var li = $$('li[data-no]', e), n = {}; li.forEach(function (x) { var c = $('input', x), on = c.checked; x.classList.toggle('toji', !on); if (on) n[x.getAttribute('data-no')] = 1; }); var k = Object.keys(n).length;
      kaeru($('.js-bun', e), k ? k + 'つの課題を、3か月で進めます。' : '当てはまる課題に、印を付けてください。');
      okuru('koutei', '現状診断について相談したいです。\n見本の課題のうち、当社にも当てはまるもの：' + (k ? 'No.' + Object.keys(n).join('、') : 'まだ分かりません')); }
    e.addEventListener('change', function (p) { var n = p.target.value; $$('input[value="' + n + '"]', e).forEach(function (c) { c.checked = p.target.checked; }); naosu(); }); naosu();
  });

  // ── 代表ノートの一覧：場面を選ぶ・行に触れると、その1本の行間が開く ──
  D('journal', function (e) {
    var t = $$('.jn-t', e), s = $('#bamen'), ima; e.style.setProperty('--n', getComputedStyle($('.tsumi')).getPropertyValue('--n'));
    var hakaru = function () { t.forEach(function (x) { $('.jn-a', x).style.setProperty('--ah', $('.jn-n', x).offsetHeight + 'px'); }); };
    function hiraku(x) { if (ima === x) return; ima = x; t.forEach(function (y) { y.classList.toggle('aki', y === x); }); }
    t.forEach(function (x) { var m; x.addEventListener('pointerenter', function (p) { if (p.pointerType === 'mouse') m = setTimeout(function () { hiraku(x); }, 110); }); x.addEventListener('pointerleave', function () { clearTimeout(m); }); $('.jn-g', x).addEventListener('focus', function () { hiraku(x); }); });
    if (s) s.addEventListener('change', function () { var x = t.filter(function (y) { return y.getAttribute('data-p') === s.value; })[0]; hiraku(x); var r = x.getBoundingClientRect(); if (r.top < 120 || r.bottom + 120 > innerHeight) scrollTo({ top: scrollY + r.top - innerHeight * .3, behavior: ugoki() ? 'smooth' : 'instant' }); });
    var yonda = function () { var n = KS.yonda ? KS.yonda() : []; t.forEach(function (x) { x.classList.toggle('yonda', n.indexOf(x.getAttribute('data-p')) >= 0); }); }; d.addEventListener('ks:yonda', yonda); yonda();
    hakaru(); addEventListener('resize', hakaru); if (d.fonts) d.fonts.ready.then(hakaru); hiraku(t.filter(function (y) { return y.getAttribute('data-p') === (s ? s.value : ''); })[0] || t[0]);
  });

  // ── サイトマップ：なぞった所だけがふくらむ。全体の高さは変わらない ──
  D('chizu', function (e) {
    var w = $('.sm-n', e), q = $('#sm-q', e), kk = $('.sm-kekka', e), LB = 28, aku = false;
    // 1本の壁。焦点は動かず、そのまわりだけが広がる
    var R = $$('.sm-r', w).map(function (r) {
      var li = $$('li', r), h2 = $$('h2', r), n = li.length, o = { r: r, li: li, f: .4, fm: .4, k: 0, mk: 0, ah: 0, ima: -1, omo: li.map(function () { return 1; }), m: li.map(function () { return 1; }) };
      var mae = li.map(function (x) { return x.previousElementSibling ? 0 : 1; });
      o.egaku = function () {
        var t = o.T - o.ah - h2.length * LB, su = 0, y = 0, c = o.f * t, b = [0], kon = -1, zu = 0, h = 0; o.omo.forEach(function (v) { su += v; }); o.omo.forEach(function (v) { y += v; b.push(y / su * t); });
        b = b.map(function (v) { var D = v < c ? c : t - c, p = Math.abs(v - c) / (D || 1); p = (1 + o.k) * p / (o.k * p + 1); return v < c ? c - D * p : c + D * p; }); for (var i = 0; i < n; i++) if (b[i] <= c && c <= b[i + 1] + .01) { kon = i; break; }
        li.forEach(function (x, i) { if (mae[i]) { h2[h++].style.transform = 'translateY(' + (b[i] + zu).toFixed(2) + 'px)'; zu += LB; } var g = b[i + 1] - b[i], on = i === kon && o.k > .35; x.style.transform = 'translateY(' + (b[i] + zu).toFixed(2) + 'px)'; x.style.setProperty('--gh', Math.max(1, g - 2).toFixed(2) + 'px'); x.classList.toggle('ima', on); x.style.setProperty('--ah', on ? o.ah.toFixed(1) + 'px' : '0px'); x.style.zIndex = on ? 2 : ''; if (on) zu += o.ah; }); o.ima = kon;
      };
      o.koma = function () { if (!aku) return false; var u = Math.abs(o.k - o.mk) > .004 || Math.abs(o.f - o.fm) > .0004; o.k += (o.mk - o.k) * .17; o.f += (o.fm - o.f) * .34; var am = o.mk > 1 ? 34 : 0; if (Math.abs(o.ah - am) > .3) { o.ah += (am - o.ah) * .2; u = true; } else o.ah = am; o.omo.forEach(function (v, i) { if (Math.abs(v - o.m[i]) > .004) { o.omo[i] += (o.m[i] - v) * .18; u = true; } }); if (u) o.egaku(); return u; };
      if (window.MA && MA.koma) MA.koma(o.koma);
      o.ugokasu = function () { if (!aku) return; if (!ugoki()) { o.k = o.mk; o.f = o.fm; o.omo = o.m.slice(); o.ah = o.mk > 1 ? 34 : 0; o.egaku(); } else MA.okosu(); };
      // 指した高さが、つぶれた壁のどの行かを求める
      r.addEventListener('pointermove', function (p) { if (!aku) return; var y = p.clientY - r.getBoundingClientRect().top, zu = 0; h2.forEach(function (x) { if (x.getBoundingClientRect().top - r.getBoundingClientRect().top < y - 4) zu += LB; }); var x = o.ima >= 0 && li[o.ima].classList.contains('ima') ? li[o.ima].getBoundingClientRect() : null; if (x && p.clientY > x.bottom) zu += o.ah; else if (x && p.clientY > x.bottom - o.ah) return; o.fm = Math.min(.998, Math.max(.002, (y - zu) / (o.T - o.ah - h2.length * LB))); o.mk = 2.2; R.forEach(function (z) { if (z !== o) { z.mk = 0; z.ugokasu(); } }); o.ugokasu(); });
      r.addEventListener('pointerleave', function () { o.mk = 0; o.ugokasu(); });
      li.forEach(function (x, i) { $('a', x).addEventListener('focus', function () { if (!aku || !x.querySelector('a:focus-visible')) return; var s = 0, su = 0; o.m.forEach(function (v, j) { if (j < i) s += v; su += v; }); o.fm = (s + o.m[i] / 2) / su; o.mk = 2.2; R.forEach(function (z) { if (z !== o) { z.mk = 0; z.ugokasu(); } }); o.ugokasu(); }); $('a', x).addEventListener('blur', function () { o.mk = 0; o.ugokasu(); }); });
      return o;
    });
    function kumu() { aku = innerWidth > 820 && matchMedia('(hover:hover)').matches; w.classList.toggle('kabe2', aku); R.forEach(function (o) { if (!aku) { o.r.style.height = ''; $$('li,h2', o.r).forEach(function (x) { x.style.cssText = ''; }); return; } o.T = Math.max(560, innerHeight - w.getBoundingClientRect().top - scrollY - 46); o.r.style.height = o.T + 'px'; o.egaku(); }); w.classList.add('mae'); }
    var zenbu = R.reduce(function (a, o) { return a.concat(o.li.map(function (x, i) { return { x: x, o: o, i: i }; })); }, []);
    function sagasu() {
      var v = q.value.trim(); if (!v) { zenbu.forEach(function (z) { z.o.m[z.i] = 1; z.x.classList.remove('hazure'); z.x.hidden = false; }); kaeru(kk, ''); R.forEach(function (o) { o.ugokasu(); }); return; }
      KS.sagasu(v, 60).then(function (K) {
        if (q.value.trim() !== v) return; var a = {}, c = 0; K.forEach(function (x) { a[String(x.href).split('#')[0].replace(/\.html$/, '') || 'index'] = 1; });
        zenbu.forEach(function (z) { var on = !!(a[z.x.getAttribute('data-p') || ''] || $('.vh', z.x).textContent.indexOf(v) >= 0); z.on = on; if (on) c++; }); zenbu.forEach(function (z) { z.o.m[z.i] = z.on || !c ? 1 : .2; z.x.classList.toggle('hazure', !z.on && c > 0); if (!aku) z.x.hidden = !z.on && c > 0; });
        kaeru(kk, c ? c + 'ページ' : '見つかりませんでした。別の言葉で探してください。'); R.forEach(function (o) { o.ugokasu(); });
      });
    }
    q.addEventListener('input', sagasu); $('.sm-s', e).addEventListener('submit', function (p) { p.preventDefault(); var x = zenbu.filter(function (z) { return z.on; })[0]; if (x && q.value.trim()) $('a', x.x).focus(); });
    kumu(); addEventListener('resize', kumu); addEventListener('load', kumu); if (d.fonts) d.fonts.ready.then(kumu);
  });

  // ── 404：開いた住所を、そのまま黒い行にする。近い名前のページがあれば、そっと出す ──
  D('nashi', function (e) {
    var b = $('.n4-g', e), a = $('.n4-a', e), n = $('.n4-n', e), m = $('.n4-m', e), na = decodeURIComponent((window.__michi || location.pathname).split('/').filter(Boolean).pop() || '404').replace(/\.html$/, ''), aki = true;
    b.innerHTML = '<svg class="g" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><text x="-4" y="87" textLength="1008" lengthAdjust="spacingAndGlyphs"></text></svg>'; $('text', b).textContent = na;
    var kyori = function (x, y) { var p = [], i, j; for (i = 0; i <= x.length; i++) { p[i] = [i]; for (j = 1; j <= y.length; j++) p[i][j] = i ? Math.min(p[i - 1][j] + 1, p[i][j - 1] + 1, p[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)) : j; } return p[x.length][y.length]; };
    if (na !== '404') { var k = $$('.me-gyo a[href]').map(function (x) { var h = x.getAttribute('href').split('#')[0].replace(/\.html$/, ''); return { x: x, d: kyori(na.toLowerCase(), h) / Math.max(na.length, h.length) }; }).sort(function (p, q) { return p.d - q.d; })[0]; if (k && k.d < .45) { var l = d.createElement('a'); l.href = k.x.getAttribute('href'); l.textContent = ($('.vh,span:not(.hira)', k.x) || k.x).textContent.trim(); m.append('近い名前のページ：', l); m.hidden = false; } }
    function hiraku(on, sugu) { aki = on; b.setAttribute('aria-expanded', String(on)); b.setAttribute('aria-label', na + '　' + (on ? '行間を閉じる' : '行間を開く')); a.style.transition = sugu ? 'none' : ''; a.style.height = on ? n.offsetHeight + 'px' : '0px'; n.inert = !on; }
    b.addEventListener('click', function () { hiraku(!aki); }); hiraku(true, true);
    window.YO.hajimeru(function () { if (ugoki()) window.YO.hiraki($$(':scope>*', e).map(function (x) { return [x, x === a ? 1 : 0]; }), function () { a.style.height = '0px'; }, function () { hiraku(true, true); }).forEach(function (m) { m.effect.updateTiming({ delay: 420 }); m.play(); }); e.classList.add('mae'); }); addEventListener('resize', function () { if (aki) hiraku(true, true); });
  });
})();
