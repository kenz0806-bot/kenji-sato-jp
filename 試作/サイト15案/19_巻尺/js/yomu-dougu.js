/* 記事の中の小さな道具。計算はその場だけ。どこにも送らず、残さない */
(function () {
  'use strict';
  var d = document, Y = window.YM, KS = window.KS, HG = window.HG, KH = window.KH, q = Y.q, qa = Y.qa;
  function kyou() { return HG.hi(window.__kyou || new Date(Date.now() + 324e5).toISOString().slice(0, 10)); }      // 日本時間のきょう
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dasu(m, dai, bun, okuru) { var k = q('.dg-kekka', m); k.innerHTML = '<strong>' + dai + '</strong>' + (bun || []).map(function (b) { return '<p>' + b + '</p>'; }).join(''); var a = q('.dg-okuru', m); if (a) a.setAttribute('data-okuru', okuru); }
  function utsusu(t, b) { if (b.kari) return; var mae = b.textContent; function deru(x) { b.kari = 1; b.style.minWidth = b.offsetWidth + 'px'; b.textContent = x; setTimeout(function () { b.textContent = mae; b.kari = 0; }, 1800); } KS.utsusu(t).then(function () { deru('コピーしました'); }, function () { deru('コピーできませんでした'); }); }
  function ymd(y, m, x) { return HG.hi(y + '-' + m + '-' + x); } function matsujitsu(y, m) { return HG.hi((m === 12 ? y + 1 : y) + '-' + (m === 12 ? 1 : m + 1) + '-1') - 1; } function nen(n) { return HG.hizuke(n, { nen: 1, youbi: false }); }
  function ato(n) { var k = n - kyou(); return k > 0 ? 'きょうから、あと' + k.toLocaleString() + '日です。' : k === 0 ? 'きょうです。' : ''; }
  var iso = function (n) { return new Date(n * 864e5).toISOString().slice(0, 10); };
  // 送られる鋼。爪の下に、日 n が来る
  function okuri(el, ugoita) {
    var o = JSON.parse(el.getAttribute('data-ok')), ita = q('.y-ita', el), g = HG.haru(ita, { zero: 0, koyomi: o.koyomi, kazoe: 1e5, futoi: o.futoi, tane: o.tane, saki: false }), v0 = HG.hi(o.koyomi), b, ima = o.n;
    function hari(v, h) { var hi = Y.hi(), naka = ita.offsetWidth / 2 / hi; g.o.kara = Math.floor(v - naka) - 4; g.o.made = Math.ceil(v + naka) + 4; g.o.kazoe = 10; g.okuri = (naka - v) * hi; g.hayasa = -(h || 0) * hi / 60; var m = HG.me; HG.me = function (z) { var r = m(z); r.ji = r.ji.filter(function (e) { return e[2]; }); return r; }; try { g.suru(); } finally { HG.me = m; } g.kaku(); el.style.setProperty('--n', v.toFixed(3)); }
    b = Y.bane(o.n, hari, 150); g.resize(); hari(o.n); KH.hakari.push({ resize: function () { g.resize(); hari(b.ima); }, naosu: function () { g.resize(); hari(b.ima); }, shimau: function () { }, hirake: function () { }, matsu: function () { } });
    function kimeru(n) { n = Math.max(o.min, Math.min(o.max, Math.round(n))); if (n !== ima) { ima = n; el.setAttribute('aria-valuenow', n); el.setAttribute('aria-valuetext', HG.hizuke(v0 + n, { nen: 1 })); if (ugoita) ugoita(n); } return n; }
    if (o.tsumamu) {
      var te = null; el.addEventListener('pointerdown', function (e) { te = { x: e.clientX, n: b.ima }; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', function (e) { if (!te) return; var v = Math.max(o.min - 1, Math.min(o.max + 1, te.n - (e.clientX - te.x) / Y.hi())); b.ima = b.me = v; b.v = 0; hari(v); kimeru(v); });
      function hanasu() { if (te) { te = null; b.he(kimeru(b.ima)); } } el.addEventListener('pointerup', hanasu); el.addEventListener('pointercancel', hanasu);
      el.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]; if (e.key === 'Home') k = -999; if (e.key === 'End') k = 999; if (k) { e.preventDefault(); b.he(kimeru(ima + k)); } });
    }
    return { he: function (n) { if (o.tsumamu) n = kimeru(n); ima = n; b.he(n); }, n: function () { return ima; } };
  }
  var D = {
    // 残高：説明できない差が、鋼の長さ
    zandaka: function (m) {
      var F = JSON.parse(m.getAttribute('data-d')), h = q('.dg-sa', m), f = q('.dg-fuda', m), b = Y.bane(18, function (v) { h.style.setProperty('--v', v.toFixed(3)); }, 170);
      var bun = [function (k) { return k + 'は、集計漏れです。直すのは、連結パッケージの集計範囲です。'; }, function (k) { return k + 'は、計上時期の違いです。営業と購買に、納品と検収の記録を尋ねます。'; }, function (k) { return k + 'は、まだ説明できません。入金によって残高が消えていないか、翌期に計上されていないかを確かめます。'; }];
      function suru() {
        var a = q('[name=mai1]:checked', m), c = q('[name=mai2]:checked', m), n = 18 - (a && a.value < 2 ? 12 : 0) - (c && c.value < 2 ? 6 : 0), B = []; if (a) B.push(bun[a.value]('12万円')); if (c) B.push(bun[c.value]('6万円')); f.innerHTML = n + '万円<small>説明できない差</small>'; b.he(n);
        dasu(m, n ? '説明できない差は、' + n + '万円です。' : '差額の18万円を、すべて説明できます。', B, n ? '親子会社の残高照合で、理由の分からない差額が残っています。確かめ方を相談したいです。' : '親子会社の残高照合の進め方を相談したいです。集計漏れと計上時期の違いを、次の決算までに減らしたいと考えています。');
      }
      m.addEventListener('change', suru); suru(); q('.dg-utsusu', m).addEventListener('click', function (e) { utsusu(F.map(function (x) { return x[0] + '：' + x[1]; }).join('\n'), e.currentTarget); });
    },
    // 閾値：10万円から10億円。1目盛りで、10倍の10分の1
    ikichi: function (m) {
      var r = q('input[type=range]', m), o = q('output', m), w = q('.dg-me', m), L = qa('.ik-rei li[data-man]', m);
      function en(v) { var x = 10 * Math.pow(10, v / 100), k = Math.pow(10, Math.floor(Math.log10(x) + 1e-9) - 1); x = Math.round(x / k) * k; return x; } function bun(x) { return x >= 10000 ? (Math.round(x / 100) / 100).toLocaleString() + '億円' : Math.round(x).toLocaleString() + '万円'; }
      var b = Y.bane(+r.value, function (v) { w.style.setProperty('--v', v.toFixed(2)); }, 320);
      function suru() { var x = en(+r.value), t = bun(x), S = []; o.textContent = t; r.setAttribute('aria-valuetext', t); b.he(+r.value); L.forEach(function (l) { var ok = +l.getAttribute('data-man') >= x; l.toggleAttribute('data-todoku', ok); q('em', l).textContent = ok ? '理由を書いてもらう' : '詳しい説明までは求めない'; if (ok) S.push(q('strong', l).textContent); });
        dasu(m, S.length === 2 ? t + 'なら、残高にも売上にも理由を求めます。' : S.length ? t + 'なら、理由を求めるのは' + S[0] + 'です。' : t + 'なら、どちらにも理由を求めません。', [], '連結パッケージの増減分析で、子会社に説明を求める閾値を' + t + 'で考えています。決め方を相談したいです。'); }
      r.addEventListener('input', suru); suru();
    },
    // 上場を申請する期から、さかのぼる
    kisuu: function (m) {
      var t = q('#dg-tsuki', m), k = q('#dg-ki', m), L = qa('.ki-4 li', m);
      function n2(y, tsuki) { return matsujitsu(y - 3, tsuki) + 1; }
      function narabe() { var tsuki = +t.value, ima = k.value ? +k.value : 0, y0 = HG.ymd(kyou()).y, h = ''; for (var y = y0 + 1; y <= y0 + 8; y++) h += '<option value="' + y + '">' + y + '年' + tsuki + '月期</option>'; k.innerHTML = h; if (!ima) { for (y = y0 + 1; n2(y, tsuki) <= kyou(); ) y++; ima = y; } k.value = Math.min(y0 + 8, Math.max(y0 + 1, ima)); }
      function suru() {
        var tsuki = +t.value, y = +k.value, s = n2(y, tsuki), aru = s > kyou(); L.forEach(function (l, i) { var a = matsujitsu(y - 4 + i, tsuki) + 1, b = matsujitsu(y - 3 + i, tsuki); q('.ki-hi', l).innerHTML = nen(a) + '<br>〜' + nen(b); });
        dasu(m, aru ? 'まず確かめたい日は、' + nen(s) + 'です。' : 'N-2期は、' + nen(s) + 'に始まっています。', [aru ? 'N-2期の開始日です。' + ato(s) : '期首にさかのぼって監査を依頼すること（遡及監査）は、難しい場合が多いとされています。'], y + '年' + tsuki + '月期に上場を申請する前提で、準備を相談したいです。N-2期の開始日は' + nen(s) + 'です。');
      }
      narabe(); t.addEventListener('change', function () { narabe(); suru(); }); k.addEventListener('change', suru); suru();
    },
    // 自社の決算月で、始まる日
    tekiyou: function (m) {
      var g = okuri(q('.ok', m)), v0 = HG.hi('2027-04-01'), A = q('.te-a', m), B = q('.te-b', m);
      function suru() { var t = +q('[name=kessan]:checked', m).value, s = ymd(2027, t % 12 + 1, 1); if (t === 12) s = ymd(2028, 1, 1); if (s < v0) s = ymd(2028, t % 12 + 1, 1); var e = matsujitsu(2028, t); if (e < HG.hi('2028-03-31')) e = matsujitsu(2029, t); A.textContent = nen(s); A.dateTime = iso(s); B.textContent = nen(e); B.dateTime = iso(e); g.he(s - v0);
        dasu(m, t + '月決算の会社は、' + nen(s) + 'の期首からです。', [ato(s)], t + '月決算の会社です。' + nen(s) + 'の期首に向けて、新リース会計基準などの準備を相談したいです。'); }
      m.addEventListener('change', suru); suru();
    },
    // 是正が終わる日は、期末日までか、提出日までか
    zesei: function (m) {
      var o = q('output', m), v0 = HG.hi('2027-03-31'), g = okuri(q('.ok', m), suru);
      function suru(n) { o.textContent = HG.hizuke(v0 + n, { nen: 1 }); var k = n <= 0 ? 0 : n <= 78 ? 1 : 2;
        dasu(m, ['期末日までに、是正が終わります。', '期末日のあと、提出日までに終わります。', '提出日のあとになります。'][k], [['開示すべき重要な不備であっても、期末日までに是正されていれば、内部統制は有効と認めることができます。', '不備が見つかることも考えて、是正の期間を計画に入れておきます。'], ['その期末日の評価には影響しません。ただし、提出日までに実施した是正は、報告書に付記事項として記載できます。'], ['開示すべき重要な不備が期末日に残る場合は、内部統制が有効でない旨と、不備の内容、是正されない理由を記載します。']][k], '内部統制の不備の是正を、' + HG.hizuke(v0 + n, { nen: 1, youbi: false }) + 'までに終える前提で、進め方を相談したいです。'); }
      suru(g.n()); qa('[data-okuru-hi]', m).forEach(function (b) { b.addEventListener('click', function () { g.he(g.n() + +b.getAttribute('data-okuru-hi')); }); });
    },
    // 委託の前に決めること
    kimeru: function (m) {
      var h = q('.ki-bo', m), C = qa('.ki-l input', m), b = Y.bane(0, function (v) { h.style.setProperty('--v', v.toFixed(3)); }, 170), U = q('.dg-utsusu', m);
      function mada() { return C.filter(function (c) { return !c.checked; }).map(function (c) { return c.nextElementSibling.textContent; }); }
      function suru() { var M = mada(); b.he(6 - M.length); U.hidden = !M.length; dasu(m, M.length ? 'まだ決めていないことが、' + M.length + 'つあります。' : '委託の前に決めることが、そろいました。', [M.length ? esc(M.join('、')) + '。依頼する前に、明確にしておきます。' : '委託中は進捗を、委託後は結果を確かめます。'], M.length ? 'J-SOXの評価を外部に委託する前に、' + M.join('、') + 'の決め方を相談したいです。' : 'J-SOXの評価の一部を、外部に委託したいと考えています。範囲と進め方を相談したいです。'); }
      m.addEventListener('change', suru); suru(); U.addEventListener('click', function (e) { utsusu('J-SOXの評価を委託する前に決めること\n' + mada().map(function (t) { return '・' + t; }).join('\n'), e.currentTarget); });
    }
  };
  Y.go(function () { qa('[data-dg]').forEach(function (m) { D[m.getAttribute('data-dg')](m); }); });
})();
