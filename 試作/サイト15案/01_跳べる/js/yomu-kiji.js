/* 記事の中の、小さな道具。data-dougu の名で引く。入れた値は、この画面の中だけで使う */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, KS = window.KS, TOBU = window.TOBU; if (!Y) return; var $ = Y.$, $$ = Y.$$, D = {};
  function bun(e) { return JSON.parse($('template', e).content.textContent); }
  function hi(n, toshi) { var t = Y.hizuke(n); return (toshi ? t.y + '年' : '') + t.m + '月' + t.d + '日'; }

  /* 決算早期化：5つの日付 → 4つの日数 → いちばん長い所 */
  D.itsutsu = function (e) {
    var na = $$('.i-na', e).map(function (x) { return x.textContent; }), aida = $$('.i-aida li', e), saisho = bun(e), K = $('#i-kekka'), moto = Y.nichi(2027, 4, 13), v = [0, 0, 2, 3, 3], mw = [0, 2, 1, 0], JUN = [3, 0, 1, 2];
    function egaku() {
      var w = [Math.max(0, v[1] - v[0]), v[2] - v[1], v[3] - v[2], v[4] - v[3]], m = Math.max.apply(0, w), n = -1; JUN.forEach(function (i) { if (w[i] === m && n < 0 && m) n = i; });
      var u = innerWidth <= 900 ? 44 : (innerHeight < 820 ? 60 : 80), W = innerWidth <= 900 ? 110 : 190; e.style.setProperty('--u', Math.min(u, W / Math.max(1, m)).toFixed(1) + 'px');
      e.classList.toggle('tobu', w.some(function (x, i) { return x < mw[i]; })); mw = w;
      aida.forEach(function (l, i) { l.style.setProperty('--d', w[i]); l.className = i === n ? 'nagai' : w[i] ? '' : 'zero'; $('.i-k b', l).textContent = w[i]; });
      $$('.i-d', e).forEach(function (b, i) { b.textContent = hi(moto + v[i]); });
      Y.kaku(K, n < 0 ? '<strong>止まっている日は、ありません。</strong>' : '<strong>いちばん長いのは、<span class="nb">' + saisho[n][0] + 'の' + m + '日。</span></strong> <span class="i-saisho">' + saisho[n][1] + '</span>');
      if (n >= 0) { var a = $('.i-aina', aida[n]); if (scrollY < innerHeight * .5) TOBU.utsuru(a); }
    }
    $$('.i-hi li', e).forEach(function (l, i) { l.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return; var x = v[i] + +b.getAttribute('data-k'); if (x < -12 || x > 30) return; v[i] = x;
      for (var k = i + 1; k < 5; k++) if (k > 1 && v[k] < v[k - 1]) v[k] = v[k - 1]; for (k = i - 1; k > 0; k--) if (v[k] > v[k + 1]) v[k] = v[k + 1];
      egaku();
    }); });
    addEventListener('resize', egaku);
  };

  /* 委託：作業ごとに、1行の取り決め */
  D.torikime = function (e) {
    var R = { '親子間の残高照合': ['子会社の売掛金と親会社の買掛金の明細', '片方の明細にだけ載っている取引の一覧', '連結担当者'] }, s = $('select', e), i = $$('input', e), K = $('#t-kekka');
    function dasu() { var v = i.map(function (x) { return x.value.trim(); }); K.textContent = v.every(Boolean) ? s.value + '：' + v[0] + 'をもとに、' + v[1] + 'を受け取り、' + v[2] + 'が社内で確かめる。' : e.getAttribute('data-kara'); K.style.color = v.every(Boolean) ? '' : 'var(--ai)'; }
    s.addEventListener('change', function () { var r = R[s.value] || ['', '', '']; i.forEach(function (x, k) { x.value = r[k]; }); dasu(); if (!r[0]) i[0].focus(); });
    i.forEach(function (x) { x.addEventListener('input', dasu); });
  };

  /* 増減分析：閾値を動かす */
  D.ikichi = function (e) {
    var V = [[50, '50万円'], [100, '100万円'], [1000, '1,000万円'], [3000, '3,000万円'], [5000, '5,000万円'], [10000, '1億円'], [20000, '2億円'], [30000, '3億円'], [50000, '5億円']], r = $('#k-v'), s = $('.k-sen', e), t = $('.k-sen b', e), K = $$('#k-kekka span', e);
    function dasu() { var v = V[+r.value]; r.setAttribute('aria-valuetext', v[1]); t.textContent = v[1]; s.style.setProperty('--v', Math.min(1.07, v[0] / 30000).toFixed(4));
      K.forEach(function (x) { var y = +x.getAttribute('data-k') >= v[0]; x.classList.toggle('kaku', y); x.lastChild.textContent = y ? ' 理由を書いてもらう。' : ' 詳しい説明までは求めません。'; }); }
    r.addEventListener('input', dasu);
  };

  /* 残高差：請求書ごとに確かめる */
  D.uchiwake2 = function (e) {
    var K = $('#u-kekka'), N = $('.u-nokori b', e), ko = $$('.u-ko', e);
    function dasu() {
      var noko = 18, bun = []; ko.forEach(function (k) {
        var m = +k.getAttribute('data-m'), g = $$('.y-erabi', k), a = Y.atai(g[0]), b = Y.atai(g[1]), t = '';
        if (b === 'chigau') { t = '計上時期の違い'; bun.push(m + '万円は計上時期の違い。契約条件と取引の実態を確かめます。'); }
        else if (a === 'aru' && b === 'onaji') { t = '集計漏れ'; bun.push(m + '万円は集計漏れ。直すのは、連結パッケージの集計範囲です。'); }
        else if (a === 'nai') bun.push(m + '万円は、入金によって残高が消えていないか、翌期に計上されていないかを確かめます。');
        else bun.push(m + '万円は、まだ分かりません。');
        if (t) noko -= m; $('.u-kotae', k).textContent = t || 'まだ分からない';
      }); if (N.textContent !== noko + '万円') { N.textContent = noko + '万円'; TOBU.hazumu(N, 6); } K.textContent = bun.join('');
    }
    $$('.y-erabi', e).forEach(function (g) { Y.erabi(g, dasu); }); dasu();
  };

  /* 子会社：事情のある会社を前へ */
  D.junban = function (e) {
    var J = ['人やシステムが変わった', '経理担当者が一人', '長期間、評価範囲外'], S = { 7: [1] }, ima = 7, L = $$('.jb-retsu li', e), K = $('#j-kekka'), bt = $$('.j-kaisha button', e), ck = $$('.j-jijou input', e), hako = $('.jb-retsu', e);
    function narabu() { var a = [0, 1, 2, 3, 4, 5, 6, 7], s = function (n) { return n === 0 ? 0 : (S[n] || []).length ? 1 : 2; }; return a.sort(function (x, y) { return s(x) - s(y) || x - y; }); }
    function oku() {
      var j = narabu(), W = hako.clientWidth, w = {}, kei = 0; L.forEach(function (l) { w[l.getAttribute('data-n')] = l.offsetWidth; kei += l.offsetWidth; }); var x = 0, sukima = (W - kei) / 7;
      j.forEach(function (n) { var l = L.filter(function (l) { return +l.getAttribute('data-n') === n; })[0]; l.style.setProperty('--x', x.toFixed(1) + 'px'); l.className = ((S[n] || []).length ? 'jijou' : '') + (n === ima ? ' erabi' : ''); x += w[n] + sukima; });
      K.textContent = '確かめる順の例：' + j.map(function (n) { return '会社' + (n + 1) + ((S[n] || []).length ? '（' + S[n].map(function (i) { return J[i]; }).join('・') + '）' : ''); }).join('、') + '。';
    }
    bt.forEach(function (b, n) { b.addEventListener('click', function () { ima = n; bt.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); ck.forEach(function (c, i) { c.checked = (S[n] || []).indexOf(i) >= 0; }); oku(); }); });
    ck.forEach(function (c, i) { c.addEventListener('change', function () { S[ima] = ck.map(function (x, k) { return x.checked ? k : -1; }).filter(function (k) { return k >= 0; }); oku(); var l = L.filter(function (l) { return +l.getAttribute('data-n') === ima; })[0]; TOBU.hazumu($('i', l), 12); }); });
    oku(); addEventListener('resize', oku); if (d.fonts && d.fonts.ready) d.fonts.ready.then(oku);
  };

  /* 2027年：決算月から、期首と年度末 */
  D.kisyu = function (e) {
    var s = $('#h-tsuki'), a = $('[data-h="shu"]', e), b = $('[data-h="matsu"]', e), K = $('#h-kekka');
    s.addEventListener('change', function () { var m = +s.value, y = m === 3 ? 2027 : m > 3 ? 2027 : 2028, sm = m % 12 + 1, kaishi = Y.nichi(m >= 3 && m < 12 ? 2027 : m === 12 ? 2028 : 2028, sm, 1); if (m < 3) kaishi = Y.nichi(2027, sm, 1) < Y.nichi(2027, 4, 1) ? Y.nichi(2028, sm, 1) : Y.nichi(2027, sm, 1);
      var t = Y.hizuke(kaishi), owari = Y.nichi(t.y + 1, t.m, 1) - 1; a.textContent = hi(kaishi, 1); b.textContent = hi(owari, 1); K.textContent = m + '月決算の会社は、' + hi(kaishi, 1) + 'に始まる期からです。'; TOBU.hazumu(a, 6); TOBU.hazumu(b, 6); });
  };

  /* J-SOX：是正が終わる日 */
  D.zesei = function (e) {
    var r = $('#ze-v'), t = $('.ze-ten', e), K = $('#ze-kekka'), B = bun(e), hj = Y.nichi(2026, 12, 31), ki = Y.nichi(2027, 3, 31), te = Y.nichi(2027, 6, 17), W = 182;
    function x(n) { return ((n - hj) / W).toFixed(4); } $('.ze-ki', e).style.setProperty('--x', x(ki)); $('.ze-tei', e).style.setProperty('--x', x(te));
    function dasu() { var n = hj + Math.min(W, +r.value); t.style.setProperty('--x', x(n)); r.setAttribute('aria-valuetext', hi(n));
      Y.kaku(K, '<b>' + hi(n) + 'に終わる場合　</b>' + (n <= ki ? B[0] : B[1] + (n <= te ? B[2] : '') + B[3])); }
    r.max = W; r.value = Math.min(W, +r.value); r.addEventListener('input', dasu); dasu();
  };

  /* 評価の委託：決めた／まだ */
  D.kimeta = function (e) {
    var g = $$('.ki-gyou li', e), K = $('#ki-kekka'), B = bun(e); function dasu() { var m = g.filter(function (l) { return Y.atai($('.y-erabi', l)) !== 'kimeta'; }).map(function (l) { return $('.ki-na', l).textContent; });
      K.innerText = m.length ? 'まだ決めていないこと：' + m.join('、') + '。' : B.join('\n'); }
    g.forEach(function (l) { Y.erabi($('.y-erabi', l), dasu); });
  };

  /* 監査の前に：決算月と申請期 → N-2期の始まり */
  D.niki = function (e) {
    var m = $('#q-tsuki'), y = $('#q-nen'), H = $$('.q-hi', e), K = $('#q-kekka'), B = bun(e), kyou = Y.kyou();
    function matsu(Y0, M) { return Y.nichi(M === 12 ? Y0 + 1 : Y0, M % 12 + 1, 1) - 1; }
    function kaishi(Y0, M, k) { return matsu(Y0 - k - 1, M) + 1; }                      // k 期前の、始まりの日
    function toshi() { var M = +m.value, t = Y.hizuke(kyou), a = [], s; for (s = t.y; s < t.y + 9; s++) if (matsu(s, M) >= kyou) a.push(s); a = a.slice(0, 7); var h = a.filter(function (z) { return kaishi(z, M, 2) > kyou; })[0]; y.innerHTML = a.map(function (z) { return '<option value="' + z + '"' + (z === h ? ' selected' : '') + '>' + z + '年' + M + '月期</option>'; }).join(''); }
    function dasu() { var M = +m.value, Z = +y.value; H.forEach(function (h, i) { h.innerHTML = hi(kaishi(Z, M, 3 - i), 1) + '<br>から1年'; }); var s = kaishi(Z, M, 2), mada = s > kyou;
      Y.kaku(K, '<strong>N-2期は、' + hi(s, 1) + 'に' + (mada ? '始まります。' : '始まっています。') + '</strong> <span>' + (mada ? '期首より前に、会計処理の根拠を後からたどれるようにしておきます。' : B[0]) + '</span>'); }
    m.addEventListener('change', function () { toshi(); dasu(); TOBU.hazumu($$('.q-ki li', e)[1], 6); }); y.addEventListener('change', function () { dasu(); TOBU.hazumu($$('.q-ki li', e)[1], 6); }); toshi(); dasu();
  };

  /* 上場準備：取引を1つたどる → 論点の一覧のたたき台 */
  D.tadoru = function (e) {
    var g = $$('.td-gyou li', e), K = $('#td-kekka'), N = { ari: '記録', sho: '承認', betsu: '分担' };
    function dasu() { var a = []; g.forEach(function (l) { var m = $$('input', l).filter(function (c) { return !c.checked; }).map(function (c) { return N[c.value]; }); if (m.length) a.push(l.getAttribute('data-na') + '（' + m.join('・') + 'を確かめる）'); }); K.textContent = a.length ? '論点の一覧のたたき台：' + a.join('、') + '。' : '4つとも確かめられました。次は、ほかの種類の取引でたどります。'; }
    e.addEventListener('change', dasu); dasu();
  };

  $$('[data-dougu]').forEach(function (e) { var f = D[e.getAttribute('data-dougu')]; if (f) try { f(e); } catch (x) { if (window.console) console.warn('道具', e.getAttribute('data-dougu'), x); } });
})();
