/* 日付の道具：新リース（いつから）／IPO（期の暦）／連結（提出日を決める）。日付は通し日の整数で扱う */
(function () {
  'use strict';
  var d = document, HG = window.HG, KS = window.KS, KH = window.KH, GY = window.GY, q = GY.q, qa = GY.qa;
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function hi(y, m, dd) { while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return HG.hi(y + '-' + p2(m) + '-' + p2(dd || 1)); }
  var K = new Date(Date.now() + 324e5), KYOU = HG.hi(K.getUTCFullYear() + '-' + p2(K.getUTCMonth() + 1) + '-' + p2(K.getUTCDate()));   // 日本の今日
  function bun(kekka, a) { kekka.innerHTML = a.map(function (x) { return '<p' + (x[1] ? ' class="' + x[1] + '"' : '') + '>' + x[0] + '</p>'; }).join(''); }
  function nb(s) { return s.map(function (x) { return '<span class="nb">' + x + '</span>'; }).join(''); }
  var watasu = GY.watasu;

  /* ── 新リース：決算月を選ぶと、鋼が期首まで伸び縮みする ── */
  var nk = q('[data-nokori]');
  if (nk) (function () {
    var sel = q('#nk-m'), mado = q('.nk-mado', nk), kotae = q('#nk-kotae'), b, okuru = q('[data-nk-okuru]'), su = q('.nk-su', nk), kata = q('path', su);
    function hiraku() {
      var m = +sel.value, s = m === 3 ? hi(2027, 4) : m > 3 ? hi(2027, m + 1) : hi(2028, m + 1), a = HG.ymd(s), nendo = (m === 12 ? a.y : a.y + 1) + '年' + m + '月期', n = s - KYOU, sugi = n <= 0;
      if (b) { var i = KH.hakari.indexOf(b); if (i >= 0) KH.hakari.splice(i, 1); b.hg.dispose(); }
      var N = sugi ? Math.max(1, -n) : n;
      mado.innerHTML = HG.hakariHTML({ id: 'nk', tane: 'lease-accounting', haba: 6, n: N, su: 0, koyomi: sugi ? s : KYOU, futoi: [N], made: N + 170, fuda: sugi ? '今日' : HG.hizuke(s, { nen: 1 }) });
      kotae.innerHTML = sugi ? nb([m + '月決算の会社は、', a.y + '年' + a.m + '月1日から、', '適用が始まっています。']) : nb([m + '月決算の会社は、', a.y + '年' + a.m + '月1日に始まる', nendo + 'から。', 'あと' + n + '日です。']);
      mado.setAttribute('aria-label', sugi ? '期首から今日までの日数' : '今日から期首までの日数'); mado.scrollLeft = 0;
      if (okuru) { okuru.href = 'contact.html#form'; okuru.setAttribute('data-okuru', m + '月決算です。新リース会計基準の適用は、' + nendo + '（' + a.y + '年' + a.m + '月1日に始まる年度）からです。期首までに、契約の洗い出しと影響額の試算をどう進めるか、相談したいです。'); }
      // 数字の幅は、その日数の長さ。画面に入りきらないときは、爪の止まる所までの幅にして、鋼だけを送る
      var el = q('[data-hk]', mado), gk = nk.closest('.gk'), u = parseFloat(getComputedStyle(el).getPropertyValue('--hi')) || 12, zero = (parseFloat(getComputedStyle(el).getPropertyValue('--zero')) || 0) * u, cw = mado.clientWidth, tome = innerWidth < 768 ? .8 : .72, hairu = zero + (N + 6) * u < cw, W = hairu ? N : Math.floor((cw * tome - zero) / u), T = String(N);
      function kaku(n) { var w = Math.max(6, W * Math.min(1.02, n / N)); kata.setAttribute('d', HG.suuji(T, w * 12, 180, 26).d); }
      su.setAttribute('viewBox', '0 0 ' + W * 12 + ' 180'); su.style.setProperty('--w', W); kaku(N);
      b = KH.haru(el, { ugoita: function (b) { kaku(b.n); if (!hairu) mado.scrollLeft = Math.max(0, zero + b.n * u - cw * tome); }, tomatta: function () { gk.setAttribute('data-tomatta', ''); } });
    }
    sel.addEventListener('change', hiraku); hiraku();
  })();

  /* ── IPO：4つの期が、いつ始まるか ── */
  var ky = q('[data-dg=koyomi]');
  if (ky) (function () {
    var M = q('#ky-m'), Y = q('#ky-y'), li = qa('.ky li', ky), k = q('.dg-kekka', ky), ts = q('.ky-tsume', ky), y0 = HG.ymd(KYOU).y;
    Y.innerHTML = [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<option value="' + (y0 + i) + '"' + (i === 4 ? ' selected' : '') + '>' + (y0 + i) + '年</option>'; }).join('');
    function kazoeru() {
      var m = +M.value, y = +Y.value, S = [3, 2, 1, 0].map(function (j) { var a = m === 12 ? hi(y - j, 1) : hi(y - j - 1, m + 1); return { s: a, ki: (y - j) + '年' + m + '月期' }; });
      li.forEach(function (e, i) { var s = S[i], n = s.s - KYOU, a = HG.ymd(s.s); q('.ky-ki', e).textContent = s.ki; q('.ky-hi', e).textContent = a.y + '年' + a.m + '月1日から'; q('.ky-ato', e).textContent = n > 0 ? 'あと' + n + '日' : (i < 3 && S[i + 1].s <= KYOU) ? '終わった期' : '始まっています'; });
      var a0 = HG.ymd(S[0].s), t = HG.ymd(KYOU), g = (t.y - a0.y) * 12 + t.m - a0.m + (t.d - 1) / 31; ts.style.setProperty('--n', Math.max(0, Math.min(48, g)).toFixed(2)); ts.hidden = g < 0 || g > 48;
      var n2 = S[1].s - KYOU, b = HG.ymd(S[1].s), hiduke = b.y + '年' + b.m + '月1日', f = M.options[M.selectedIndex].text + '決算で、' + y + '年' + m + '月期の上場申請を考えています。';
      bun(k, n2 > 0 ? [[nb(['N-2期は、', hiduke + 'に始まります。', 'あと' + n2 + '日です。']), 'dg-omo'], ['申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。']] : [[nb(['N-2期は、', hiduke + 'に', '始まっています。']), 'dg-omo'], ['途中の期からでも、一部だけでも承ります。']]);
      watasu(ky, f + (n2 > 0 ? 'N-2期（' + S[1].ki + '）は' + hiduke + 'に始まります。それまでに何を終えておくか、相談したいです。' : 'N-2期（' + S[1].ki + '）は' + hiduke + 'に始まっています。いまから何を優先するか、相談したいです。'));
    }
    M.addEventListener('change', kazoeru); Y.addEventListener('change', kazoeru); kazoeru();
  })();

  /* ── 連結：提出日にできる幅と、資料が待つ日数 ── */
  var tt = q('[data-dg=teishutsu]');
  if (tt) (function () {
    var I = qa('input[type=range]', tt), O = qa('output', tt), k = q('.dg-kekka', tt), Z = HG.hi('2027-03-31'), g = q('.tt-hg .gi', tt), hg = null;
    function hh(n) { return HG.hizuke(Z + n); }
    function kazoeru() {
      var a = +I[0].value, b = +I[1].value, c = +I[2].value, matsu = c - b, ok = b >= a && b <= c;
      I.forEach(function (e, i) { O[i].textContent = hh(+e.value); e.setAttribute('aria-valuetext', hh(+e.value)); });
      hg = hg || g._hg; if (hg) { hg.o.ji = matsu > 0 ? [[b - 1, c - 1]] : []; hg.tsume = [{ n: a - 1, osu: .3 }, { n: b - 1, osu: .3 }, { n: c - 1, osu: .3 }]; hg.kaku(); }
      var L;
      if (a > c) L = [[nb(['いまの日程では、', '提出日にできる日がありません。']), 'dg-omo'], ['内訳がそろうのが、照合を始める日より後です。親会社では、合計額で足りるか、取引先ごとの内訳も要るかを決めます。子会社には、合計額と内訳が、それぞれいつそろうかを聞きます。']];
      else L = [[nb([a === c ? '提出日にできるのは、' : '提出日にできるのは、', hh(a) + (a === c ? 'だけです。' : 'から'), a === c ? '' : hh(c) + 'までです。']), 'dg-omo'], [b < a ? '選んだ提出日には、内訳がまだそろっていません。' : b > c ? '選んだ提出日は、照合を始める日より後です。' : matsu ? '提出から照合まで、資料が親会社で' + matsu + '日待ちます。提出だけを早めても、待つ日数が延びるだけです。' : '提出した日に、照合を始められます。']];
      if (ok) L.push(['子会社への依頼文の例：「得意先別の内訳を付けて、' + hh(b) + 'までにご提出ください。親会社での照合は、' + hh(c) + 'に始めます。」', 'dg-chu']); bun(k, L);
      watasu(tt, a > c ? '連結パッケージの内訳がそろう日が、親会社の照合の開始より後になっています。合計額と内訳の、どちらをいつまでに出してもらうか、相談したいです。' : '連結パッケージの提出日を決めたいです。内訳がそろうのは' + hh(a) + '、親会社が照合を始めるのは' + hh(c) + 'です。提出日と依頼の内容を相談したいです。');
    }
    I.forEach(function (e) { e.addEventListener('input', kazoeru); }); kazoeru(); d.addEventListener('gy:hajime', kazoeru);
  })();
})();
