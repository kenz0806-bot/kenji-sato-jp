/* 業務の側の道具。どれも、見本の入った姿から始まる。結果は相談の一文（data-okuru-kara）になる */
(function () {
  'use strict';
  var D = document, KS = window.KS || {}, q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var ugoki = function () { return !KS.ugoki || KS.ugoki(); }, kanma = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  // きょう（日本の日付）
  var kyou = (function () { var t = window.__kyou || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date()), a = t.split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); })();
  function hi(y, m) { while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return { y: y, m: m, t: Date.UTC(y, m - 1, 1), iso: y + '-' + ('0' + m).slice(-2) + '-01', ji: y + '年' + m + '月1日' }; }
  function ato(t) { return Math.round((t - kyou) / 864e5); }
  function kaku(el, s) { if (el && el.textContent !== s) el.textContent = s; }

  var DG = {
    // 2つずつ照らす
    shime: function (e) {
      var K = Q('.sh-kami', e), ban = q('.sh-ban', e), eda = q('.sh-eda', e), ima = q('.sh-ima', e), sa = q('.sh-sa', e), wa = q('.sh-wakaru', e), ma = q('.sh-mada', e), nao = q('.sh-naosu', e), bo = q('button', nao), atoL = q('.sh-ato ol', e), era = ['moto', 'hyou'], S = { moto: '元帳', hyou: '集計表', tan: '決算短信の案', kei: '計算書類の案', yuu: '有価証券報告書の案' }, v = {}, el = {}, mi = { 'moto hyou': 1 };
      K.forEach(function (k) { v[k.dataset.k] = +k.dataset.v; el[k.dataset.k] = k; }); var bun = q('#sh-bun');
      function ten(k, x) { var r = el[k].getBoundingClientRect(), b = ban.getBoundingClientRect(); return [r.left - b.left + r.width * x, r.top - b.top + r.height / 2]; }
      function sen() {
        var tate = ban.clientWidth < 620, A = tate ? function (k) { var r = el[k].getBoundingClientRect(), b = ban.getBoundingClientRect(); return [r.left - b.left + 14, r.top - b.top + r.height / 2]; } : null, p = function (a, b) { var s = A ? A(a) : ten(a, 1), t = A ? A(b) : ten(b, 0); if (!A && s[0] > t[0]) { s = ten(a, .5); t = ten(b, .5); } return 'M' + s.map(Math.round) + 'L' + t.map(Math.round); };
        eda.setAttribute('d', [['moto', 'hyou'], ['hyou', 'tan'], ['hyou', 'kei'], ['hyou', 'yuu']].map(function (x) { return p(x[0], x[1]); }).join('')); ima.setAttribute('d', era.length === 2 ? p(era[0], era[1]) : '');
      }
      function miru() {
        K.forEach(function (k) { var n = k.dataset.k; k.setAttribute('aria-pressed', String(era.indexOf(n) >= 0)); k.toggleAttribute('data-naotta', v[n] === 1180); }); sen(); nao.hidden = true;
        if (era.length < 2) { sa.innerHTML = ''; sa.textContent = era.length ? S[era[0]] + 'と照らすものを、もう1つ選んでください。' : '2つ選んでください。'; wa.textContent = '—'; ma.textContent = '—'; return; }
        var a = era[0], b = era[1], d = Math.abs(v[a] - v[b]); sa.innerHTML = '<b>' + S[a] + '</b><i>' + kanma(v[a]) + '</i><b>' + S[b] + '</b><i>' + kanma(v[b]) + '</i><em>' + (d ? d + 'ちがう' : '同じ金額') + '</em>';
        var an = ['tan', 'kei', 'yuu'], moto = a === 'moto' || b === 'moto', hyou = a === 'hyou' || b === 'hyou', aite = moto ? (a === 'moto' ? b : a) : hyou ? (a === 'hyou' ? b : a) : null, noko = an.filter(function (k) { return !mi['moto ' + k] && !(mi['hyou ' + k] && mi['moto hyou'] && v.hyou === 1180 && v[k] === 1180); }).map(function (k) { return S[k]; });
        if (aite) {
          if (d) { wa.textContent = moto ? S[aite] + 'に、修正後の数字がまだ入っていません。' : '集計表と' + S[aite] + 'の金額がちがいます。'; bo.textContent = S[aite] + (moto ? 'を、元帳に合わせて直す' : v.hyou === 1180 ? 'を、集計表に合わせて直す' : 'を照らす前に、集計表を元帳と照らす'); bo.dataset.k = v.hyou === 1180 || moto ? aite : ''; nao.hidden = false; }
          else wa.textContent = moto ? S[aite] + 'に、修正後の数字が入っています。' : v.hyou === 1180 ? S[aite] + 'にも、修正後の数字が入っています。' : '集計表と' + S[aite] + 'が、同じ金額であること。';
          ma.textContent = !moto && !d && v.hyou === 1200 ? 'どちらも修正前の数字かもしれないこと。元帳とは、まだ照らしていません。' : noko.length ? noko.join('、') + 'に、どちらの数字が入っているか。' : '同じ金額を載せるほかの書類が、残っていないか。';
        } else { wa.textContent = d ? '2つの案の金額がちがうこと。' : '2つの案の金額が同じこと。'; ma.textContent = d ? 'どちらが修正後の数字か。元帳か集計表と照らすと分かります。' : 'どちらも修正前の数字かもしれないこと。元帳か集計表と照らすと分かります。'; }
      }
      function nokosu() { if (era.length < 2) return; var J = ['moto', 'hyou', 'tan', 'kei', 'yuu'], x = era.slice().sort(function (a, b) { return J.indexOf(a) - J.indexOf(b); }); mi[x.join(' ')] = 1; var t = S[x[0]] + ' ' + kanma(v[x[0]]) + ' と ' + S[x[1]] + ' ' + kanma(v[x[1]]); var l = atoL.lastElementChild; if (l && l.textContent === t) return; var li = D.createElement('li'); li.textContent = t; atoL.appendChild(li); while (atoL.children.length > 6) atoL.removeChild(atoL.firstChild); atoL.setAttribute('data-n', atoL.children.length); }
      e.addEventListener('click', function (ev) {
        var k = ev.target.closest('.sh-kami'); if (k) { var n = k.dataset.k, i = era.indexOf(n); if (i >= 0) era.splice(i, 1); else { era.push(n); if (era.length > 2) era.shift(); } nokosu(); miru(); return; }
        if (ev.target.closest('.dg-bo2')) { var t = bo.dataset.k; if (!t) { era = ['moto', 'hyou']; nokosu(); miru(); return; } var su = q('.sh-su', el[t]), h = v[t], n0 = performance.now(); v[t] = 1180; el[t].dataset.v = 1180; if (ugoki()) (function f(now) { var x = Math.min(1, (now - n0) / 480); su.textContent = kanma(Math.round(h + (1180 - h) * (1 - Math.pow(1 - x, 3)))); if (x < 1) requestAnimationFrame(f); })(n0); else su.textContent = '1,180'; q('.sh-soe', el[t]).textContent = '修正後'; nokosu(); miru(); el[t].focus({ preventScroll: true }); bunKaku(); }
      });
      function bunKaku() { var L = ['hyou', 'tan', 'kei', 'yuu'].filter(function (k) { return v[k] === 1200; }).map(function (k) { return S[k].replace(/の案$/, ''); }); bun.textContent = '締めたあとに仕訳を直すことがあります。修正後の数字が、' + (L.length === 4 || !L.length ? '集計表と、決算短信・計算書類・有価証券報告書の案のどこまで' : L.join('・') + 'まで') + '入ったかを、確かめる手順を整えたいです。'; }
      if (window.ResizeObserver) new ResizeObserver(sen).observe(ban); miru();
    },

    // 灯りが、次に見る段の上へ動く
    tomoshi: function (e) {
      var I = Q('input', e), L = Q('.to-ban li', e), toi = q('.to-toi', e), no = q('.to-nokoru', e), ke = q('.to-keiei', e), sa = q('.to-saki', e), bun = q('#to-bun'), hako = e;
      function miru() {
        var A = {}, ng = false; I.forEach(function (i) { if (i.hasAttribute('data-ng')) ng = i.checked; else A[i.value] = i.checked; });
        var x = [0, 1, 2, 3, 5].filter(function (i) { return !A[i]; })[0], owari = x === undefined; if (owari) x = ng ? 4 : 5; if (ng && x === 5) x = 4;
        hako.style.setProperty('--i', x); L.forEach(function (l, i) { l.toggleAttribute('data-aru', !!A[i]); l.toggleAttribute('data-ima', i === x); });
        var l = L[x], na = q('.to-na', l).textContent; toi.textContent = l.dataset.toi; no.textContent = l.dataset.nokoru; ke.textContent = l.dataset.keiei; sa.innerHTML = '<a href="' + l.dataset.saki + '">0' + (x + 1) + ' ' + na + '</a>' + (ng && x !== 4 ? '<a href="' + L[4].dataset.saki + '">05 ' + q('.to-na', L[4]).textContent + '</a>' : '');
        var S = I.filter(function (i) { return i.checked && !i.hasAttribute('data-ng'); }).map(function (i) { return i.nextElementSibling.textContent; });
        bun.textContent = 'J-SOXの対応について相談したいです。' + (S.length ? S.join('、').replace(/、([^、]+)$/, '、$1') + (S.length > 1 ? 'は手元にあります。' : 'は手元にあります。') : '記録は、まだ手元にありません。') + (ng ? '監査法人から、不備の指摘を受けています。' : '') + (owari && !ng ? '翌期に、どの記録を更新するかを伺いたいです。' : '次の「' + na + '」から、作業の一部をお願いできるか伺いたいです。');
      }
      e.addEventListener('change', miru); miru();
    },

    // 期の暦
    koyomi: function (e) {
      var t = q('#ko-tsuki'), n = q('#ko-nen'), L = Q('.ko-ban li[data-ki]', e), kotae = q('.ko-kotae', e), bun = q('#ko-bun'), kyo = q('.ko-kyou', e);
      function ki(y, m) { return y + '年' + m + '月期'; }
      function miru() {
        var m = +t.value, y = +n.value; Q('option', n).forEach(function (o) { o.textContent = ki(+o.value, m); });
        var H = [3, 2, 1, 0].map(function (k) { return hi(y - k - 1, m + 1); }), sue = hi(y, m + 1);        // 期の始まりは、前の決算月の翌月1日
        L.forEach(function (l, i) { var a = ato(H[i].t); q('small', l).textContent = ki(y - 3 + i, m); q('.ko-hi', l).innerHTML = '<time datetime="' + H[i].iso + '">' + H[i].ji + '</time>'; q('.ko-ato', l).textContent = a > 0 ? 'あと' + kanma(a) + '日' : ato((H[i + 1] || sue).t) > 0 ? '始まっています' : '終わっています'; l.toggleAttribute('data-sunda', a <= 0); });
        var a2 = ato(H[1].t), zen = (kyou - H[0].t) / (sue.t - H[0].t); kyo.style.setProperty('--k', Math.max(-.02, Math.min(1.02, zen)).toFixed(4)); kyo.hidden = zen < 0 || zen > 1;
        kotae.textContent = a2 > 0 ? 'N-2期の始まり（' + H[1].ji + '）まで、あと' + kanma(a2) + '日です。' : ato(H[2].t) > 0 ? 'N-2期（' + H[1].ji + 'から）は、もう始まっています。' : '監査証明が必要な2期のうち、N-2期はもう終わっています。申請する期から見直します。';
        bun.textContent = m + '月決算で、' + ki(y, m) + 'の上場申請を考えています。N-2期は' + H[1].ji + (a2 > 0 ? 'に始まります。それまでに、どの課題から手をつけるかを相談したいです。' : 'に始まっています。いまからどの課題に手をつけるかを相談したいです。');
      }
      e.addEventListener('change', miru); miru();
    },

    // いつから、どの契約に
    itsukara: function (e) {
      var t = q('#it-tsuki'), na = q('#it-na'), K = q('.it-kotae', e), L = Q('.it-kagi li', e), ki = q('.it-ki b', e), tsu = q('.it-tsugi', e), bun = q('#it-bun'), A = ['はい', '分からない', 'いいえ'], T = ['使う物や場所を決めている条項', '使い方を決める条項', '使う量や割合が分かる条項と、支払の内訳'];
      function miru() {
        var m = +t.value, h = hi(2027, m + 1); if (h.t < Date.UTC(2027, 3, 1)) h = hi(2028, m + 1); var s = hi(h.y, h.m + 11), a = ato(h.t), kn = s.y + '年' + s.m + '月期';
        K.innerHTML = '<b><time datetime="' + h.iso + '">' + h.ji + '</time></b><span>から。' + kn + 'の期首です。</span><em>' + (a > 0 ? 'あと' + kanma(a) + '日' : '始まっています') + '</em>';
        var S = [0, 1, 2].map(function (i) { var r = q('input[name="it-' + i + '"]:checked', e); return r ? +r.value : 1; }), n = (na.value.trim() || 'この支払'), wa = S.indexOf(1), iie = S.indexOf(2); ki.textContent = n;
        L.forEach(function (l, i) { l.setAttribute('data-a', S[i]); q('b', l).textContent = A[S[i]]; });
        tsu.textContent = wa >= 0 ? '次に見るもの：契約書の、' + T[wa] : iie >= 0 ? '残すもの：「' + q('span', L[iie]).textContent + '」を、いいえと判断した根拠' : '残すもの：3つとも「はい」とした根拠と、契約の期間';
        bun.textContent = m + '月決算です。' + h.ji + (a > 0 ? 'から始まる年度までに、契約の洗い出しを終えたいです。' : 'から始まった年度の、契約の洗い出しを進めています。') + '「' + n + '」にリースが含まれるかは、' + (wa >= 0 ? S.map(function (x, i) { return x === 1 ? '「' + q('span', L[i]).textContent + '」' : ''; }).filter(Boolean).join('と') + 'がまだ分かりません。契約書のどこを確かめればよいか、相談したいです。' : '3つの問いを確かめました。判断の根拠の残し方を、相談したいです。');
      }
      e.addEventListener('change', miru); na.addEventListener('input', miru); miru();
    },

    // 当てはまらない行は、右の1枚から落ちる
    herasu: function (e) {
      var L = Q('.he-ato li', e), I = Q('input', e), su = q('.he-su', e), bun = q('#he-bun');
      function miru() {
        var N = L.map(function (_, n) { return I.some(function (i) { return +i.dataset.n === n && i.checked; }); }), k = []; L.forEach(function (l, n) { l.toggleAttribute('data-ochita', !N[n]); if (N[n]) k.push(l.textContent); });
        Q('tbody tr', e).forEach(function (r, n) { r.toggleAttribute('data-nokoru', N[n]); });
        su.innerHTML = k.length === L.length ? '<b>10</b>行のまま' : '<b>10</b>行が、<b>' + k.length + '</b>行に';
        bun.textContent = '経営会議の月次の資料を減らしたいです。' + (k.length ? '残したい数字は、' + k.join('、') + 'です。' : 'どの数字を残すかも、まだ決まっていません。') + '会議で決めることと結びつくように、資料の形を相談したいです。';
      }
      e.addEventListener('change', miru); miru();
    },

    // 3つの日を動かす。前の日を追い越さない
    teishutsu: function (e) {
      var L = Q('.te-ito', e), I = L.map(function (l) { return q('input', l); }), K = Q('.te-kotae dd', e), bun = q('#te-bun');
      function miru(ev) {
        var i = ev && ev.target ? I.indexOf(ev.target) : -1, V = I.map(function (x) { return +x.value; });
        if (i >= 0) { for (var j = i + 1; j < 3; j++) V[j] = Math.max(V[j], V[j - 1]); for (j = i - 1; j >= 0; j--) V[j] = Math.min(V[j], V[j + 1]); }
        L.forEach(function (l, k) { if (+I[k].value !== V[k]) I[k].value = V[k]; l.style.setProperty('--d', V[k]); q('output', l).textContent = '4月' + V[k] + '日'; });
        K[0].innerHTML = '<b>' + (V[1] - V[0]) + '</b>日'; K[1].innerHTML = '<b>' + (V[2] - V[1]) + '</b>日';
        bun.textContent = '子会社の連結パッケージの提出日を見直したいです。いまは、期末から' + V[0] + '日目に提出、' + V[1] + '日目に照合、' + V[2] + '日目に連結精算表の確定を考えています。提出から照合までの' + (V[1] - V[0]) + '日で足りるか、相談したいです。';
      }
      e.addEventListener('input', miru); miru();
    }
  };
  function hajime() { Q('[data-dougu]').forEach(function (e) { var f = DG[e.getAttribute('data-dougu')]; if (f && !e.__dg) { e.__dg = 1; f(e); } }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
