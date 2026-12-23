/* その場で使う道具（決算・J-SOX・IPO・連結・リース・社外CFO）。gyoumu.js のあとに読む */
(function () {
  'use strict';
  var G = window.GYOUMU; if (!G) return;
  var d = document, KS = window.KS, $ = G.$, $$ = G.$$, iu = G.iu, fushi = G.fushi;
  // 日付：日本の日付を、1970年からの日数で持つ
  var hi = function (y, m, x) { return Math.round(Date.UTC(y, m - 1, x) / 864e5); }, bun = function (n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  function kyou() { var s = window.__kyou; if (!s) { try { s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { s = new Date().toISOString().slice(0, 10); } } var a = s.split('-'); return hi(+a[0], +a[1], +a[2]); }
  var hizuke = function (n) { var t = bun(n); return t.y + '年' + t.m + '月' + t.d + '日'; };
  var narabe = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join('、') + 'と' + a[a.length - 1]; };


  G.tsukau({
    // 決算：直した仕訳
    shusei: function (e) {
      var B = $$('[data-kz-b]', e), E = $('[data-kz-e]', e), nao = $('[data-kz-naosu]', e), na = B.map(function (b) { return $('span', b).textContent; }), kin = [1180, 1200, 1200, 1200, 1200], era = [0, 1], mae = null;
      var fu = function (n) { return n.toLocaleString('en-US'); }, tsugi = function () { for (var i = 1; i < 5; i++) if (kin[i] !== 1180) return i; return 0; };
      function suuji(el, a, b) { var s = fu(a), t = fu(b); el.textContent = ''; for (var i = 0; i < s.length; i++) { var k = d.createElement('i'); k.textContent = s[i]; k.className = s[i] === ',' ? 'ten' : s[i] !== t[i] ? 'chigau' : ''; el.append(k); } }
      function kaku() {
        var a = era[0], b = era[1] === undefined ? era[0] : era[1], ji = kin[a] === kin[b], n = tsugi(), w, m;
        B.forEach(function (x, i) { x.setAttribute('aria-pressed', String(era.indexOf(i) >= 0)); iu($('b', x), fu(kin[i])); x.classList.toggle('sorotta', kin[i] === 1180); });
        iu($('[data-kz-g]', e), na[a]); iu($('[data-kz-m]', e), era.length > 1 ? na[b] : ''); suuji($('.kz-suu .g', e), kin[a], kin[b]); suuji($('.kz-suu .m', e), kin[b], kin[a]);
        E.toggleAttribute('data-chigau', !ji);
        if (!n) { w = '5つとも、直したあとの元帳の数字になった。'; m = 'ほかの科目と注記にも、直した仕訳の影響があるか。'; }
        else if (era.length < 2) { w = 'もう1つ選ぶと、重なります。'; m = '2つの数字が合うか。'; }
        else if (ji && kin[a] === 1200) { w = na[a] + 'と' + na[b] + 'は、合っている。'; m = 'どちらも、直す前の数字かもしれない。元帳とは20ちがう。'; }
        else if (ji) { w = na[b] + 'は、直したあとの元帳と合っている。'; m = 'まだ照らしていない書類の数字。'; }
        else { var f = kin[a] === 1200 ? a : b; w = na[f] + 'は、' + (kin[a] === 1180 ? na[a] : na[b]) + 'と20ちがう。直した数字が、まだ入っていない。'; m = f === 1 ? '書類の案に、どちらの数字が入っているか。' : '同じ金額を載せる、ほかの書類の案。'; }
        iu($('[data-kz-wakaru]', e), w); iu($('[data-kz-mada]', e), m);
        nao.hidden = !n; if (n) iu(nao, n === 1 ? '集計表を、元帳に合わせて直す' : na[n] + 'を、集計表に合わせて直す');
        iu($('#shusei-bun'), n ? '締めたあとに仕訳を直したとき、集計表と、決算短信・計算書類・有価証券報告書の案を、どの順で確かめるかを決めたいです。' : '締めたあとに仕訳を直したときの確かめ方を決めたいです。まず元帳と集計表、次に同じ金額を載せる書類の案を一つずつ、という順で考えています。');
      }
      B.forEach(function (b, i) { b.addEventListener('click', function () { var x = era.indexOf(i); if (x >= 0) { if (era.length > 1) era.splice(x, 1); } else { if (era.length > 1) era.shift(); era.push(i); } era.sort(); kaku(); }); });
      nao.addEventListener('click', function () { var n = tsugi(); if (!n) return; kin[n] = 1180; era = n === 1 ? [0, 1] : [1, n]; kaku(); if (nao.hidden) B[n].focus(); });
      kaku();
    },

    // J-SOX：6つの窓
    mado6: function (e) {
      var L = $$('li', e), shi = $('[data-m6-shiteki]', e);
      function kaku() {
        var aru = L.filter(function (x) { return x.classList.contains('aru'); }), n = L.filter(function (x) { return !x.classList.contains('aru'); })[0], t = shi.checked && L[4] !== n && !L[4].classList.contains('aru') ? L[4] : n || L[0], D = t.dataset;
        L.forEach(function (x) { x.classList.toggle('tsugi', x === t); });
        fushi($('[data-m6-toi]', e), n ? D.toi : '翌期に、どの記録を更新するか。'); var s = $('[data-m6-saki]', e); s.setAttribute('href', D.saki); iu(s, D.dai); iu($('[data-m6-kimeru]', e), D.kimeru);
        var mono = narabe(aru.map(function (x) { return x.dataset.mono; }));
        iu($('#m6-bun'), shi.checked ? '監査法人から、内部統制の不備の指摘を受けています。いま手元にあるのは、' + (mono || '前期までの記録') + 'です。原因を確かめ、是正の担当と期限を決めるところから、相談したいです。' : !aru.length ? 'J-SOXの資料は、これから作るところです。評価範囲を決めるところから、相談したいです。' : !n ? '内部統制の評価の資料は、ひととおりそろっています。翌期に見直す所を一覧にするところから、相談したいです。' : '内部統制の評価について、いま手元にあるのは、' + mono + 'です。次の「' + D.dai + '」から、相談したいです。');
      }
      L.forEach(function (x) { var b = $('button', x); b.addEventListener('click', function () { var on = x.classList.toggle('aru'); b.setAttribute('aria-pressed', String(on)); iu($('[data-m6-j]', x), on ? 'ある' : 'まだ'); kaku(); }); });
      shi.addEventListener('change', kaku); kaku();
    },

    // IPO：期の暦。12か月の決算を前提に、4つの期の始まりを出す
    koyomi: function (e) {
      var T = $('[data-ky-tsuki]', e), K = $('[data-ky-ki]', e), E = $('.ky-e', e), L = $$('.ky-e li', e), K0 = kyou(), k = bun(K0), atta = KS.dasu('koyomi');
      $('.ky-erabu', e).hidden = false; $('[data-ky-ato]', e).hidden = false; $('[data-ky-kyou]', e).hidden = false;
      // N期の末の月から逆算して、n期（0＝N-3、3＝N）の始まり
      function hajime(y, m, n) { return hi(y - 4 + n, m + 1, 1); }
      function nen(m) { var y = k.y; while (hajime(y, m, 1) <= K0) y++; return y; }
      function erabi() { var m = +T.value, moto = +K.value, y0 = nen(m) - 1; K.textContent = ''; for (var i = 0; i < 6; i++) { var o = d.createElement('option'); o.value = y0 + i; o.textContent = (y0 + i) + '年' + m + '月期'; K.append(o); } K.value = moto >= y0 && moto < y0 + 6 ? moto : y0 + 1; }
      function kaku() {
        var m = +T.value, y = +K.value, H = [0, 1, 2, 3, 4].map(function (n) { return hajime(y, m, n); }), nokori = H[1] - K0, tsuki = (k.y - bun(H[0]).y) * 12 + k.m - bun(H[0]).m + (k.d - 1) / 31;
        E.style.setProperty('--kyou', Math.max(0, Math.min(48, tsuki)).toFixed(2)); $('[data-ky-kyou]', e).hidden = tsuki < 0; E.toggleAttribute('data-naka', tsuki > 18 && tsuki < 27);
        L.forEach(function (x, n) { var t = hizuke(H[n]).split('年'), c = $('[data-ky-hi]', x), s = d.createElement('span'); s.className = 'nb'; s.textContent = t[1] + 'から'; c.textContent = t[0] + '年'; c.append(s); });
        // きょうの線より左は壁（監査証明が必要な2期は、片方の光だけが残る）。字は、線の左に収まるなら左、収まらないなら線の右へ
        L.forEach(function (x, n) { var s = tsuki - n * 12; var hashi = n % 3 === 0; x.classList.toggle('sugita', s >= 6.5 && hashi); x.style.setProperty('--zu', s > 0 && s < 6.5 ? s.toFixed(2) : 0);
          // スマホでは線が横に走る。題と日付が、線の下に収まる・線をはさむ・線の上に収まる、の3通り
          x.style.setProperty('--ima', Math.max(0, Math.min(12, s)).toFixed(2)); x.classList.toggle('shita', hashi && s > 0 && s <= 4.3); x.classList.toggle('hasamu', hashi && s > 4.3 && s < 8.4); });
        var ato = $('[data-ky-ato]', e); ato.textContent = ''; var b = d.createElement('b');
        if (nokori > 0) { b.textContent = nokori.toLocaleString('en-US'); ato.append('N-2期が始まるまで', b, '日'); } else { b.textContent = Math.abs(nokori).toLocaleString('en-US'); ato.append('N-2期が始まって', b, '日'); }
        fushi($('[data-ky-bun]', e), nokori > 0 ? '申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。' : '途中の期からでも、一部だけでも承ります。');
        iu($('#ky-bun2'), y + '年' + m + '月期に上場を申請する予定です。' + (nokori > 0 ? '申請の2期前（' + hizuke(H[1]) + 'から）が始まる前に、何をどの順で進めるかを相談したいです。' : '申請の2期前は、' + hizuke(H[1]) + 'に始まっています。いまから、何をどの順で進めるかを相談したいです。'));
        KS.shimau('koyomi', { m: m, y: y });
      }
      if (atta && atta.m >= 1 && atta.m <= 12) { T.value = atta.m; erabi(); if ($$('option', K).some(function (o) { return +o.value === atta.y; })) K.value = atta.y; } else erabi();
      T.addEventListener('change', function () { erabi(); kaku(); }); K.addEventListener('change', kaku); kaku();
    },

    // 連結：提出日にできる幅
    teishutsu: function (e) {
      var A = $('[data-tj-ra]', e), B = $('[data-tj-rb]', e), E = $('.tj-e', e), na = function (i) { return i < 1 ? '3月31日' : '4月' + i + '日'; };
      function kaku() {
        var a = +A.value, b = +B.value, n = b - a + 1; E.style.setProperty('--a', a); E.style.setProperty('--b', b); E.toggleAttribute('data-aida', n < 1);
        iu($('[data-tj-a]', e), na(a)); iu($('[data-tj-b]', e), na(b)); A.setAttribute('aria-valuetext', na(a)); B.setAttribute('aria-valuetext', na(b));
        iu($('[data-tj-haba]', e), n > 1 ? na(a) + 'から' + (a > 0 ? b + '日' : na(b)) + 'まで' : n === 1 ? na(a) + 'の1日だけ' : (1 - n) + '日、足りない'); iu($('[data-tj-bun]', e), n > 1 ? '提出日にできるのは、' + n + '日間。' : n === 1 ? '提出日にできる日。' : '内訳がそろうのは、照合を始める日のあと。');
        $('[data-tj-toi]', e).hidden = n >= 1;
        iu($('#tj-bun'), n >= 1 ? '子会社の内訳がそろうのは' + na(a) + '、親会社が照合を始めるのは' + na(b) + 'です。連結パッケージの提出日をいつにするか、相談したいです。' : '子会社の内訳がそろうのは' + na(a) + 'ですが、親会社は' + na(b) + 'に照合を始めます。先に合計額だけで足りるかを含めて、出し方を相談したいです。');
      }
      A.addEventListener('input', kaku); B.addEventListener('input', kaku); kaku();
    },

    // リース：いつの期首から
    itsukara: function (e) {
      var T = $('[data-it-tsuki]', e), K0 = kyou();
      function kaku() {
        var m = +T.value, h = m === 3 ? hi(2027, 4, 1) : m < 3 ? hi(2028, m + 1, 1) : hi(2027, m + 1, 1), t = bun(h), n = h - K0, owari = bun(hi(t.y + 1, t.m, 1) - 1), a = $('[data-it-ato]', e);
        iu($('[data-it-kara]', e), hizuke(h) + 'から'); iu($('[data-it-ki]', e), owari.y + '年' + owari.m + '月期の期首'); a.hidden = false; iu(a, n > 0 ? 'あと' + n + '日' : 'もう始まっている');
      }
      T.addEventListener('change', kaku); kaku();
    },

    // リース：契約を1件、確かめて残す
    keiyaku: function (e) {
      var L = $$('.ke-toi li', e), NA = ['使う資産が特定されているか', '使うことで得る利益のほとんどすべてが自社のものか', 'どう使うかを自社が決められるか'];
      function kaku() {
        var V = L.map(function (x) { var r = $('input:checked', x); x.dataset.v = r.value; return +r.value; }), mada = V.indexOf(2), chigau = V.indexOf(1);
        L.forEach(function (x, i) { iu($('[data-ke-r="' + i + '"]', e), $('input:checked', x).parentNode.textContent.trim()); });
        iu($('[data-ke-tsugi]', e), chigau >= 0 ? 'リースを含まないと考えた理由を、契約の条文とあわせて残す。' : mada >= 0 ? '契約書と、実際の使い方を確かめる。' : 'リースを含む契約の候補として、期間と支払額を調べる。');
        iu($('#ke-bun'), '倉庫の保管料の契約に、リースが含まれるかを確かめています。' + (chigau >= 0 ? 'リースを含まないと考えていますが、理由の残し方がこれでよいかを相談したいです。' : mada >= 0 ? NA[mada] + 'が、まだ分かりません。契約書のどこを見ればよいでしょうか。' : '3つとも当てはまりそうです。期間と支払額を、どの資料から確かめればよいでしょうか。'));
      }
      e.addEventListener('change', kaku); kaku();
    },

    // 社外CFO：決めることを選ぶと、見る行だけが白くなる
    kazuhyou: function (e) {
      var B = $$('[data-hy]', e), R = $$('tr[data-na]', e), W = $$('.hy-e > .hk.m', e), na = R.map(function (r) { return r.dataset.na; });
      B.forEach(function (b) { b.addEventListener('click', function () {
        var N = b.dataset.hy.split(','); B.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        N.map(function (x) { return na.indexOf(x); }).sort(function (a, c) { return a - c; }).forEach(function (n, i) { if (W[i]) W[i].style.setProperty('--n', n); });
        R.forEach(function (r) { r.classList.toggle('yomu', N.indexOf(r.dataset.na) >= 0); }); iu($('[data-hy-k]', e), N.join('、'));
      }); });
    },

    // 社外CFO：会議の資料を減らす
    herasu: function (e) {
      var L = $$('.hr li', e);
      function kaku() {
        var nokosu = [], hazusu = [];
        L.forEach(function (x) { var on = $$('input[type="checkbox"]', x).some(function (c) { return c.checked; }), v = $('[data-hr-na]', x).value.trim(); x.classList.toggle('nokosu', on); iu($('[data-hr-j]', x), on ? '残す' : '外せるか'); if (v) (on ? nokosu : hazusu).push(v); });
        iu($('[data-hr-n]', e), String(nokosu.length)); $$('.hr-kekka span', e).forEach(function (s) { iu(s, 'つ残る。'); });
        iu($('#hr-bun'), hazusu.length ? '経営会議の資料に載せる数字を見直しています。' + narabe(hazusu) + 'は、会議で決めることにも、手を打つきっかけにも使っていません。外してよいか、相談したいです。' : '経営会議の資料に載せる数字を見直しています。' + narabe(nokosu) + 'を残すつもりです。見せ方と、差の理由の確かめ方を相談したいです。');
      }
      e.addEventListener('input', kaku); e.addEventListener('change', kaku); kaku();
    }
  });
  G.kabe();
})();
