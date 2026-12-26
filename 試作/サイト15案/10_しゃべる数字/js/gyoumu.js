/* 業務の側のページの動き。前半は計算（書き出しのときも、同じ計算で最初の結果を作る）、後半は画面の動き */
(function (moto) {
  'use strict';
  var GY = {};
  GY.NANA = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', '': '' };
  var hyaku = function (y, m, d) { return Date.UTC(y, m - 1, d) / 864e5; };
  var hi = function (x) { return x.y + '年' + x.m + '月' + x.d + '日'; };
  // 今日（日本時間）
  GY.kyou = function () { var s = (typeof window !== 'undefined' && window.__kyou) || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date()), q = s.split('-').map(Number); return { y: q[0], m: q[1], d: q[2] }; };
  GY.sa = function (a, b) { return hyaku(b.y, b.m, b.d) - hyaku(a.y, a.m, a.d); };

  // ── 上場準備：期の始まり。決算月 m、申請する期が終わる年 y（12か月決算） ──
  GY.ki = function (m, y) { return [3, 2, 1, 0].map(function (n) { var s = m % 12 + 1; return { y: (m === 12 ? y : y - 1) - n, m: s, d: 1 }; }); };
  GY.kiBun = function (m, y, kyou) {
    var n2 = GY.ki(m, y)[1], a = kyou ? GY.sa(kyou, n2) : 1;
    if (a > 0) return 'N-2期は、' + hi(n2) + 'に始まります。' + (kyou ? 'あと\u2060' + a.toLocaleString() + '\u2060日です。' : '') + 'その前に、監査法人への依頼時期を検討します。';
    return 'N-2期は、' + hi(n2) + 'に始まっています。途中の期からでも、一部だけでも承ります。';
  };
  GY.kiSoudan = function (m, y) { return y + '年' + m + '月期の上場申請を検討しています。N-2期が始まるのは、' + hi(GY.ki(m, y)[1]) + 'です。監査法人への依頼時期と、課題に取り組む順番を相談したいです。'; };

  // ── 新リース：いつから ──
  GY.lease = function (m) { var s = m % 12 + 1, y = s >= 4 ? 2027 : 2028, o = m === 12 ? y : y + 1; return { y: y, m: s, d: 1, ki: o + '年' + m + '月期の期首から' }; };
  GY.leaseBun = function (m) { var r = GY.lease(m); return m + '月決算の会社は、' + hi(r) + 'から。' + r.ki.replace('から', '') + 'に当たります。'; };

  // ── 決算：2つを照らす ──
  GY.TERASU = {
    mono: [{ na: '元帳', su: '1,180百万円' }, { na: '集計表', su: '1,200百万円' }, { na: '決算短信の案', su: '1,200百万円' }, { na: '計算書類の案', su: '1,200百万円' }, { na: '有価証券報告書の案', su: '1,200百万円' }],
    soudan: '締めたあとに仕訳を直したとき、集計表と開示書類の案のどこまで反映されているかを、確かめる順番と様式にしたいです。'
  };
  GY.terasu = function (a, b) {
    var M = GY.TERASU.mono, x = Math.min(a, b), y = Math.max(a, b), jun = '順番は、修正後の元帳と転記元の集計表が先。次に、同じ金額を載せる書類の案を、一つずつ。';
    if (x === 0 && y === 1) return { wakaru: '20百万円違います。集計表は、修正前の数字のままです。', mada: '書類の案に、どちらの数字が載っているか。', jun: jun };
    if (x === 0) return { wakaru: '20百万円違います。' + M[y].na + 'は、修正前の数字のままです。', mada: '転記元の集計表が、直っているか。', jun: jun };
    if (x === 1) return { wakaru: '金額は一致しています。', mada: 'どちらも修正前の数字かもしれません。元帳とは、まだ照らしていません。', jun: jun };
    return { wakaru: '金額は一致しています。', mada: 'どちらも修正前の数字かもしれません。', jun: jun };
  };

  // ── 連結：提出日 ──
  GY.hizuke = function (s, d, t) {
    var aru = s <= t, p = function (v) { return ((v - 1) / 21 * 100).toFixed(2) + '%'; }, h = s === t ? s + '日だけ' : s + '日から' + t + '日', k;
    if (!aru) k = '内訳がそろうのは' + s + '日、照合を始めるのは' + t + '日です。このままでは、内訳がそろう前に照合が始まります。';
    else if (d < s) k = '提出できるのは、' + h + 'です。' + d + '日には、内訳がまだそろっていません。';
    else if (d > t) k = '提出できるのは、' + h + 'です。' + d + '日では、照合を始める' + t + '日に間に合いません。';
    else k = '提出できるのは、' + h + 'です。' + (t === d ? d + '日に出すと、その日に照合を始められます。' : d + '日に出すと、親会社で' + (t - d) + '日待ちます。');
    return { aru: aru, haba: aru ? 'left:' + p(s) + ';width:' + ((t - s) / 21 * 100).toFixed(2) + '%' : 'display:none', kotae: k, soudan: '子会社の連結パッケージの提出日を決めたいです。親会社向けの内訳がそろうのは' + s + '日、親会社が照合を始めるのは' + t + '日です。' };
  };

  // ── 新リース：判断の記録 ──
  GY.LEASE = {
    rei: '保管料の契約', kotae: [['yes', 'はい'], ['no', 'いいえ'], ['wakaranai', '分からない']],
    toi: [{ t: '使う資産が、特定されているか。', s: '資産の特定' }, { t: '使用による経済的利益のほとんどすべてを得る権利があるか。', s: '経済的利益を得る権利' }, { t: 'その使用を指図する権利があるか。', s: '使用を指図する権利' }]
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  GY.kiroku = function (na, h) {
    var T = GY.LEASE, k = { yes: 'はい', no: 'いいえ', wakaranai: '分からない' }, mada = T.toi.filter(function (t, n) { return h[n] === 'wakaranai'; }).map(function (t) { return t.s; }), iie = T.toi.filter(function (t, n) { return h[n] === 'no'; }).map(function (t) { return t.s; });
    var tsugi = mada.length ? '契約書で「' + mada.join('」「') + '」を確かめる。' : iie.length ? '「' + iie.join('」「') + '」を「いいえ」とした根拠の条項を書き添える。' : '3つの根拠の条項を書き添えて、リースを含むかを決める。';
    na = na.trim() || '（契約の名前）';
    return { html: '<dl><div><dt>契約</dt><dd>' + esc(na) + '</dd></div>' + T.toi.map(function (t, n) { return '<div><dt>' + t.s + '</dt><dd>' + k[h[n]] + '</dd></div>'; }).join('') + '<div class="is-tsugi"><dt>次に</dt><dd>' + tsugi + '</dd></div></dl><p class="kr2-chu">会計処理を決めるのは、貴社です。</p>',
      soudan: na + 'に、リースが含まれるかを確かめたいです。' + (mada.length ? 'まだ分からないのは、' + mada.join('と') + 'です。' : '判断の根拠を記録に残す方法も相談したいです。') };
  };

  // ── 社外CFO：会議の資料を減らす ──
  GY.CFO = {
    toi: ['この数字で、何かを決められる', '「ここまで動いたら手を打つ」と決めて見ている', 'この数字をきっかけに、手を打ったことがある'],
    hajime: [{ na: '売上高', k: [1, 0, 0] }, { na: '売上総利益', k: [0, 1, 0] }, { na: '通信費', k: [0, 0, 0] }, { na: '現金及び預金', k: [0, 1, 1] }, { na: '消耗品費', k: [0, 0, 0] }]
  };
  GY.herasu = function (h) { var n = h.filter(function (x) { return x.k.some(Boolean); }).map(function (x) { return esc(x.na.trim() || '（科目の名前）'); }); return { nokosu: n, soudan: '経営会議の資料に載せる数字を減らしたいです。' + (n.length ? 'いま残そうと考えているのは、' + n.join('、') + 'です。' : 'どの数字を残すかから相談したいです。') }; };

  // ── AI：入力する欄 ──
  GY.AI = { ran: [['請求書番号', 1, ['A-1021', 'A-1022', 'A-1035']], ['金額', 1, ['120,000', '48,000', '60,000']], ['取引先の名前', 0, ['甲社', '乙社', '丙社']], ['担当者の名前', 0, ['山田', '鈴木', '山田']], ['摘要', 0, ['部品代', '運送', '試作']]] };
  GY.ireru = function (v) {
    var R = GY.AI.ran, a = R.filter(function (x, n) { return v[n]; }).map(function (x) { return x[0]; }), b = R.filter(function (x, n) { return !v[n]; }).map(function (x) { return x[0]; });
    return { kotae: (a.length ? '入力するのは、' + a.join('と') + '。' : '入力する欄は、まだありません。') + (v[0] && v[1] ? '両社の明細を照合し、片方の明細にだけ載っている取引を抜き出せます。' : '照合に使う請求書番号と金額が、そろっていません。') + '入力してよい項目は、貴社と一緒に決めます。',
      soudan: '親会社と子会社の明細の照合を、生成AIに任せたいです。' + (a.length ? '入力する欄は' + a.join('と') : '入力する欄はまだ決めていません') + (b.length && a.length ? '、入力しない欄は' + b.join('と') + 'で考えています。' : a.length ? 'で考えています。' : '。') };
  };

  // ── 対応地域：どちらで進めるか ──
  var genba = '現場で確かめることがあるときは、伺うかどうかをご相談のうえで決めます。';
  GY.WAKE = [{ na: '決算・開示', a: '四半期・年度決算と開示の作業の一部', b: 'どこまで伺うかを、一緒に決めます。' }, { na: '内部統制・J-SOX', a: '評価範囲の案づくり、3点セットの作成支援、記録に基づく評価の支援', b: '業務の実施状況を、現場で確かめます。' }, { na: 'IPO準備', a: '論点整理、工程表、申請書類の作成支援', b: genba }, { na: '不正調査・不正対応', a: '調査や自主点検の計画、資料やデータの確認', b: genba }];
  GY.wake = function (n) { var x = GY.WAKE[n]; return { a: x.a, b: x.b, soudan: x.na + 'について、オンラインで進める作業と、来ていただく作業の分け方を相談したいです。' }; };

  // ── 就任のご相談：7つの事項 ──
  GY.shuninBun = function (na, v) {
    var mada = na.filter(function (x, n) { return !v[n]; }), s = na.length - mada.length;
    return { kotae: mada.length ? na.length + 'つのうち' + (s ? s + 'つを確かめました。' : '、まだ1つも確かめていません。') + '次は「' + mada[0] + '」です。' : na.length + 'つとも確かめました。就任の可否は、会社との関係や期待される役割を確認したうえで判断します。',
      soudan: '社外監査役の就任について相談したいです。' + (mada.length ? 'まだ確かめていないのは、' + mada.join('、') + 'です。' : '就任前に確かめる' + na.length + 'つの事項は、社内で確かめました。'),
      kagi: mada.length ? 'まだの事項から相談する' : '就任について相談する' };
  };

  if (typeof module === 'object' && module.exports) { module.exports = GY; return; }
  moto.GY = GY;

  // ══ ここから画面の動き ══
  var d = document, root = d.documentElement, KS = moto.KS, KH = moto.KH || {};
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var on = function (e, t, f, o) { if (e) e.addEventListener(t, f, o); };
  var ugoku = function () { return KS.ugoki() && !d.hidden; };
  // 文を入れかえて、左から印字する
  function utsu(el, t, html) { if (!el) return; if ((html ? el._t : el.textContent) === t) return; if (html) { el._t = t; el.innerHTML = t; } else el.textContent = t; if (!ugoku()) return; el.classList.remove('is-utsu2'); void el.offsetWidth; el.classList.add('is-utsu2'); }
  // 数字の列に、値を入れる（右づめ）
  function suji(el, v) { if (!el) return; var k = $$('.k7', el), s = String(v); k.forEach(function (x, n) { var c = s[n - (k.length - s.length)]; x.dataset.v = c === undefined ? '' : c; }); }
  function oku(e, bun) { var a = $('[data-okuru]', e); if (a) a.setAttribute('data-okuru', bun); }
  function osu(b, v) { b.setAttribute('aria-pressed', String(!!v)); }
  function erabu(L, n) { L.forEach(function (b) { osu(b, +b.dataset[b.dataset.ichi !== undefined ? 'ichi' : 'n'] === n); }); }
  var p = root.dataset.p;

  // 場面の鍵：触れた鍵の相談文の書き出しを、窓に出す
  $$('[data-ba]').forEach(function (b) {
    var m = $('.ba-mado span', b); function miru(e) { var a = e.target.closest && e.target.closest('a[data-bun]'); if (a && b.contains(a)) { utsu(m, a.dataset.bun); $$('a[data-bun]', b).forEach(function (x) { x.toggleAttribute('data-hajime', x === a); }); } }
    on(b, 'pointerover', miru); on(b, 'focusin', miru);
    KH.kasaneru($('.ba-mado', b), $$('a[data-bun]', b).map(function (a) { var s = d.createElement('span'); s.textContent = a.dataset.bun; return s; }));
  });
  // 図と段の対：片方に触れると、もう片方が応える
  $$('.ct-obi a, .rn a, .ip-k a').forEach(function (a) { var s = d.getElementById(a.hash.slice(1)), li = s && s.closest('.dk-i'); if (!li) return; ['pointerenter', 'focus'].forEach(function (t) { on(a, t, function () { li.classList.add('is-ima'); }); }); ['pointerleave', 'blur'].forEach(function (t) { on(a, t, function () { li.classList.remove('is-ima'); }); }); });
  // 紙や折り目の図から飛んだら、その段を開く（開くのは共通の部品がする）

  // このページのURLをコピー
  $$('#copyOffice').forEach(function (b) {
    b.hidden = false; var moji = b.textContent, st = d.getElementById('officeStatus'), saki = ($('link[rel="canonical"]') || {}).href || location.href; if (st) { st.setAttribute('role', 'status'); st.classList.add('vh'); }
    on(b, 'click', function () { KS.utsusu(saki, b).then(function () { return 'コピーしました'; }, function () { return 'コピーできませんでした'; }).then(function (t) { b.textContent = t; if (st) st.textContent = t; setTimeout(function () { b.textContent = moji; }, 2200); }); });
  });

  // 題のアイコン：このページの主役の数字
  (function () {
    var e = $('.gk [data-suji]') || $('a[data-p="' + p + '"][data-suji]'), v = e && e.dataset.suji, k = $('#k7-a'); if (!v || !k) return; v = v.replace(/[^0-9]/g, '').slice(0, 2); if (!v) return;
    var g = { gyoumu: '#FFE04A', soudan: '#FFE04A' }[root.dataset.shurui] || getComputedStyle(root).getPropertyValue('--ji').trim() || '#FFE04A';
    var h = v.split('').map(function (c, n) { return '<g transform="translate(' + (v.length === 1 ? 17 : 3 + n * 29) + ' 8) scale(.6)"><g transform="translate(-23 -9)">' + GY.NANA[c].split('').map(function (q) { return '<path d="' + $('#k7-' + q).getAttribute('d') + '"/>'; }).join('') + '</g></g>'; }).join('');
    var l = $('link[rel~="icon"]'); if (!l) { l = d.createElement('link'); l.rel = 'icon'; d.head.appendChild(l); } l.type = 'image/svg+xml'; l.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="' + g + '"/><g fill="#14142B">' + h + '</g></svg>');
  })();

  // 内部統制：手元にある分だけ鍵を沈めると、次に確かめることが出る
  $$('[data-jx]').forEach(function (e) {
    var D = JSON.parse(e.dataset.dan), K = $$('.jx-k', e), c = $('[data-shiteki]', e), M = {}; $$('[data-m]', e).forEach(function (x) { M[x.dataset.m] = x; });
    function miru() {
      var v = K.map(function (b) { return b.getAttribute('aria-pressed') === 'true'; }), n = v.indexOf(false), zen = n < 0; if (zen) n = 5; var i = D[n], aru = D.filter(function (x, q) { return v[q]; });
      utsu(M.no, i.no); utsu(M.na, i.na); utsu(M.toi, zen ? '記録はそろっています。' + i.toi : i.toi); utsu(M.z, i.z); utsu(M.k, i.k);
      var s = $('[data-saki]', e); s.href = '#' + i.id; e.dataset.shi = c.checked ? '1' : '';
      oku(e, (aru.length ? '手元にあるのは、' + aru.map(function (x) { return x.na; }).join('、') + 'の記録です。' : 'J-SOXの記録は、まだありません。') + (zen ? '翌期への引き継ぎを相談したいです。' : '次に、' + i.na + 'を相談したいです。') + (c.checked ? '監査法人から指摘を受けています。' : ''));
    }
    K.forEach(function (b) { on(b, 'click', function () { osu(b, b.getAttribute('aria-pressed') !== 'true'); miru(); }); }); on(c, 'change', miru); miru();
  });

  // 上場準備：改札の読み取り面と2つの欄で、4つの窓が変わる
  $$('[data-ip]').forEach(function (e) {
    var t = $('[data-tsuki]', e), y = $('[data-nen]', e), k = $$('.ip-k', e), q = $('[data-tooru]', e), toki;
    function miru() {
      var m = +t.value, n = +y.value, K = GY.ki(m, n), kyou = GY.kyou();
      K.forEach(function (x, i) { var a = GY.sa(kyou, x); utsu($('[data-v=nen]', k[i]), String(x.y)); utsu($('[data-v=gp]', k[i]), x.m + '月' + x.d + '日'); $('[data-v=ato]', k[i]).textContent = a > 0 ? 'あと' + a.toLocaleString() + '日' : '始まっています'; k[i].toggleAttribute('data-sumi', a <= 0); });
      q.setAttribute('aria-disabled', String(y.selectedIndex >= y.options.length - 1)); $('[data-v=ki]', e).textContent = m + '月期'; utsu($('[data-v=kotae]', e), GY.kiBun(m, n, kyou)); oku(e, GY.kiSoudan(m, n));
    }
    on(t, 'change', miru); on(y, 'change', miru);
    on(q, 'click', function () { if (y.selectedIndex >= y.options.length - 1) return; y.selectedIndex++; miru(); if (!ugoku()) return; q.classList.add('is-tooru'); clearTimeout(toki); toki = setTimeout(function () { q.classList.remove('is-tooru'); }, 900); });
    miru();
  });

  // 新リース：決算月の鍵
  $$('[data-ls]').forEach(function (e) {
    var K = $$('.ls-kagi button', e);
    function miru(m) { var r = GY.lease(m), a = GY.sa(GY.kyou(), r), n = $('.nokori', e); suji($('[data-v=y]', e), r.y); suji($('[data-v=m]', e), r.m); utsu($('[data-v=ki]', e), r.ki); $('[data-v=yomi]', e).textContent = GY.leaseBun(m) + (a > 0 ? 'あと' + a + '日です。' : '始まっています。'); n.innerHTML = a > 0 ? '<small>あと</small><b data-v="ato">' + a.toLocaleString() + '</b><small>日</small>' : '始まっています'; K.forEach(function (b) { osu(b, +b.dataset.tsuki === m); }); }
    K.forEach(function (b) { on(b, 'click', function () { miru(+b.dataset.tsuki); }); }); miru(3);
  });

  // AUP：＝の鍵を押すと、窓が答える
  $$('[data-sr]').forEach(function (e) {
    var b = $('.sr-ik', e), A = $('.sr-m0', e), K = $('.sr-m1', e);
    on(b, 'click', function () { var v = b.getAttribute('aria-pressed') !== 'true', x = v ? K : A; osu(b, v); A.hidden = v; K.hidden = !v; if (!ugoku()) return; x.classList.remove('is-utsu2'); void x.offsetWidth; x.classList.add('is-utsu2'); });
  });

  // 対応地域：文字盤・つまみが動く
  $$('[data-tk],[data-os]').forEach(function (e) {
    var B = $$('button[data-ichi]', e), yoko = e.hasAttribute('data-tk'), z = $(yoko ? '.tk-ban' : '.os-mizo', e), t = $('.os-te', e) || z, moto = null, hiita = false;
    function ido(n) { e.dataset.ichi = n; erabu(B, n); } function doko(v) { return yoko ? v.clientX : v.clientY; }
    B.forEach(function (b) { on(b, 'click', function () { ido(+b.dataset.ichi); }); });
    on(z, 'pointerdown', function (v) { moto = doko(v); hiita = false; });
    on(window, 'pointermove', function (v) { if (moto === null) return; var s = doko(v) - moto; if (Math.abs(s) < 24) return; ido(s > 0 ? 1 : 0); moto = null; hiita = true; });
    ['pointerup', 'pointercancel'].forEach(function (k) { on(window, k, function () { moto = null; }); });
    on(z, 'click', function (v) { if (hiita) { hiita = false; return; } var r = t.getBoundingClientRect(), a = doko(v); ido(a < (yoko ? r.left : r.top) ? 0 : a > (yoko ? r.right : r.bottom) ? 1 : 1 - e.dataset.ichi); });
  });

  // 就任のご相談：確かめた分だけ、画素が点く
  $$('[data-hc]').forEach(function (e) {
    var B = $$('.hc-ji button', e), na = B.map(function (b) { return b.textContent.trim(); }), k = $('[data-v=kotae]', e);
    B.forEach(function (b) { on(b, 'click', function () { osu(b, b.getAttribute('aria-pressed') !== 'true'); var r = GY.shuninBun(na, B.map(function (x) { return x.getAttribute('aria-pressed') === 'true'; })); utsu(k, r.kotae); oku(e, r.soudan); utsu($('.soudan span', e), r.kagi); }); });
  });

  // ── 道具 ──
  var DG = {
    terasu: function (e) {
      var B = $$('.ts-m', e), E = [0, 1];
      B.forEach(function (b, n) { on(b, 'click', function () { if (E.indexOf(n) >= 0) return; E = [E[1], n]; B.forEach(function (x, q) { osu(x, E.indexOf(q) >= 0); }); var r = GY.terasu(E[0], E[1]); utsu($('[data-v=wakaru]', e), r.wakaru); utsu($('[data-v=mada]', e), r.mada); }); });
    },
    hizuke: function (e) {
      var I = {}; $$('input', e).forEach(function (i) { I[i.dataset.k] = i; on(i, 'input', miru); });
      function miru() { var r = GY.hizuke(+I.sorou.value, +I.dasu.value, +I.terasu.value); Object.keys(I).forEach(function (k) { $('output[data-v=' + k + ']', e).textContent = I[k].value + '日'; I[k].setAttribute('aria-valuetext', '4月' + I[k].value + '日'); }); $('[data-v=haba]', e).style.cssText = r.haba; var x = $('[data-v=kotae]', e); if (x.textContent !== r.kotae) x.textContent = r.kotae; e.toggleAttribute('data-nai', !r.aru); oku(e, r.soudan); }
      miru();
    },
    kiroku: function (e) {
      var na = $('[data-na]', e); function miru() { var h = [0, 1, 2].map(function (n) { return $('input[name=kr' + n + ']:checked', e).value; }), r = GY.kiroku(na.value, h); utsu($('[data-v=kiroku]', e), r.html, true); oku(e, r.soudan); }
      $$('input', e).forEach(function (i) { on(i, i.type === 'text' ? 'input' : 'change', miru); });
    },
    herasu: function (e) {
      var F = $$('fieldset', e); function miru() { var h = F.map(function (f) { return { na: $('input[type=text]', f).value, k: $$('input[type=checkbox]', f).map(function (c) { return c.checked; }) }; }), r = GY.herasu(h); F.forEach(function (f, n) { f.toggleAttribute('data-nokosu', h[n].k.some(Boolean)); }); suji($('[data-v=nokoru]', e), r.nokosu.length); $('[data-v=retsu]', e).innerHTML = r.nokosu.map(function (x) { return '<li>' + x + '</li>'; }).join(''); oku(e, r.soudan); }
      $$('input', e).forEach(function (i) { on(i, i.type === 'text' ? 'input' : 'change', miru); });
    },
    ireru: function (e) { var B = $$('.ir-hyou button', e); B.forEach(function (b) { on(b, 'click', function () { osu(b, b.getAttribute('aria-pressed') !== 'true'); var r = GY.ireru(B.map(function (x) { return x.getAttribute('aria-pressed') === 'true'; })); utsu($('[data-v=kotae]', e), r.kotae); oku(e, r.soudan); }); }); },
    wake: function (e) { var B = $$('.wk-l button', e); B.forEach(function (b) { on(b, 'click', function () { var n = +b.dataset.n, r = GY.wake(n); erabu(B, n); utsu($('[data-v=a]', e), r.a); utsu($('[data-v=b]', e), r.b); oku(e, r.soudan); }); }); }
  };
  $$('[data-dg]').forEach(function (e) { var f = DG[e.dataset.dg]; if (f) f(e); });

  // お問い合わせ：書いた欄の窓が点き、そろうと下の鍵が起きる
  if (p === 'contact') (function () {
    var f = $('#askForm'); if (!f || !KS.fomu) return; var b = $('.f-okuru', f), moji = b.innerHTML, ta = $('#f-message', f), hako = {};
    $$('.f-ran', f).forEach(function (r) { hako[r.dataset.ran] = r; });
    function nobiru() { var y = scrollY; ta.style.height = ta.style.minHeight = '0'; var n = ta.scrollHeight; ta.style.minHeight = ''; ta.style.height = Math.min(Math.max(n + 4, ta.dataset.min || 0), 460) + 'px'; if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' }); }
    KS.fomu(f, {
      kawatta: function (s) { Object.keys(hako).forEach(function (k) { hako[k].toggleAttribute('data-aru', !!s.atai[k].trim()); }); f.toggleAttribute('data-yoi', s.sorotta); if (s.nagasa) nobiru(); },
      machigai: function (el) { var r = el.closest('.f-ran'); r.setAttribute('data-machigai', ''); }, naotta: function (el) { el.closest('.f-ran').removeAttribute('data-machigai'); },
      haitta: function () { var r = hako.message; nobiru(); if (!ugoku()) return; r.classList.remove('is-haitta'); void r.offsetWidth; r.classList.add('is-haitta'); },
      okurichuu: function (x) { b.innerHTML = x ? '<span class="f-machi">送信しています</span>' : moji; }
    });
    ta.dataset.min = ta.offsetHeight; if (ta.value) nobiru();
    // 「文例を選ぶ」：開いても閉じても、押した鍵は同じ所にある
    var br = $('.fb-aida > .f-bunrei', f), bs = br && $('summary', br);
    if (bs) bs.addEventListener('click', function () { var y = bs.offsetTop; requestAnimationFrame(function () { br.style.marginTop = ''; var z = y - bs.offsetTop; if (br.open && z > 0) br.style.marginTop = z + 'px'; }); });
    // 文例を選んだら、欄が頭の帯に隠れている時だけ、欄の頭まで送る
    on(f, 'click', function (e) {
      if (!e.target.closest('[data-ask]')) return;
      KS.bunrei().then(function () { setTimeout(function () { if (hako.message.getBoundingClientRect().top < $('.atama').getBoundingClientRect().bottom + 14) hako.message.scrollIntoView({ behavior: ugoku() ? 'smooth' : 'auto', block: 'start' }); }, 60); }, function () {});
    });
  })();
  void KH;
})(typeof window !== 'undefined' ? window : globalThis);
