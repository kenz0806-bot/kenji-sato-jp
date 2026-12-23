/* 案03 記事10本の道具。1ページに1つ。ここでは数えるだけで、見た目は css が受け持つ */
window.Y && Y(function (d, K, $, $$, ow, kae, ten, soe, iku, b, fuda, ima, kiku, jin, hi, ka, nen, kyou) {
  'use strict';
  return {
  'close-faster': function () {
    var I = $$('input', K), H = $$('.y-hizuke label', K).map(function (l) { return l.firstChild.textContent; }), ol = $('.y-michi', K), G = $$('li', ol), n, x = -40, ban = 0;
    function nagai() { return G.filter(function (g) { return g.classList.contains('nagai'); })[0] || G[2]; }
    function man(g) { return g.offsetLeft + g.offsetWidth / 2 - 13; }
    /* P＝[行き先, そこで待つ時間]の並び。待つ区間では止まり、作業の区間は通り抜け、戻りの区間では後ろ向き */
    function hashiru(P) {
      var k = 0, matsu = 0, t0 = performance.now(), me = ++ban;
      (function koma(t) {
        if (me !== ban) return; var dt = Math.min(48, Math.max(0, t - t0)); t0 = t;
        if (matsu > 0) { matsu -= dt; n.tatsu(); } else {
          var s = P[k][0] - x, v = Math.max(-dt * .95, Math.min(dt * .95, s)); x += v; n.aruku(v * .024); n.el.style.translate = x.toFixed(1) + 'px 0';
          if (Math.abs(P[k][0] - x) < 1) { matsu = P[k][1]; if (++k >= P.length) return n.tatsu(); }
        }
        requestAnimationFrame(koma);
      })(t0);
    }
    function tatsu(P) { if (innerWidth < 760) return; if (!n) { n = A3.nin(); ol.appendChild(n.el); } if (KS.ugoki()) return hashiru(P); x = man(nagai()); n.el.style.translate = x + 'px 0'; }
    function kaku() {
      var T = I.map(function (i) { return Date.parse(i.value); }), D = G.map(function (g, i) { return Math.round((T[i + 1] - T[i]) / 864e5); }), W = '';
      if (D.some(isNaN)) { ten('5つの日付を、全部入れてください。'); return soe(''); }
      D.forEach(function (v, i) { if (i && v < 0 && !W) W = H[i + 1] + 'が、' + H[i] + 'より前になっています。'; });
      D = D.map(function (v) { return Math.max(0, v); });
      var na = [3, 0, 1, 2].reduce(function (a, i) { return D[i] > D[a] ? i : a; }, 3), zero = !D[na];
      G.forEach(function (g, i) { g.style.setProperty('--n', D[i]); g.classList.toggle('nagai', !zero && i === na); kae($('b', g).firstChild.nodeType === 3 ? shiro($('b', g)) : $('b span', g), D[i]); });
      var t = $('span', G[na]).textContent;
      if (W) { ten(ow(W)); soe('日付を確かめてください。'); } else if (zero) { ten('止まった日も、戻りもありません。'); soe(''); } else { ten('いちばん長いのは、' + b(t) + 'です。'); soe('最初に変えること：' + G[na].getAttribute('data-kaeru')); }
      iku('決算の資料1つについて、' + H.map(function (h, i) { return h + ka(new Date(T[i])); }).join('、') + 'でした。' + (zero ? '' : 'いちばん長いのは、' + t + '（' + D[na] + '日）です。'));
    }
    function shiro(e) { var s = d.createElement('span'); s.textContent = e.firstChild.data; e.replaceChild(s, e.firstChild); return s; }
    K.addEventListener('change', function () { kaku(); setTimeout(function () { tatsu([[man(nagai()), 0]]); }, KS.ugoki() ? 460 : 0); });
    A3.mieta(ol, function () { var modoru = G[3].style.getPropertyValue('--n') > 0; tatsu([[man(G[0]), 260], [man(G[1]), 700], [G[2].offsetLeft + G[2].offsetWidth - 40, 0]].concat(modoru ? [[G[3].offsetLeft + G[3].offsetWidth - 34, 120], [G[3].offsetLeft + 8, 120]] : [], [[man(nagai()), 0]])); });
  },

  'closing-outsourcing': function () {
    var I = $$('.y-ire input', K), ul = $('.f-rei', K), N = ['元資料', '成果物', '社内で確認する人'], s = jin($('.y-soroi', K), 3), O = {}, k = '0', tari = $('.y-tari', K);
    function kaku() {
      var V = I.map(function (x) { return x.value.trim(); }), A = N.filter(function (x, i) { return !V[i]; }), W = N.map(function (x, i) { return V[i] || '（' + x + '）'; }), t = ima(ul).textContent + '：' + W[0] + 'を渡し、' + W[1] + 'を受け取る。確認は、' + W[2] + '。';
      $('#y-gyo').textContent = t; tari.hidden = !A.length; s.ikutsu(3 - A.length, 3); iku('委託を考えている作業です。' + t);
    }
    fuda(ul, function (v) { O[k] = I.map(function (x) { return x.value; }); k = v; I.forEach(function (x, i) { x.value = (O[v] || [])[i] || ''; }); kaku(); });
    kiku(kaku);
  },

  'consolidation-package': function () {
    var r = $('[type=range]', K), L = $$('[data-ryo]', K), S = [50, 100, 1000, 5000, 10000, 20000, 40000, 50000];
    kiku(function () {
      var s = S[r.value], e = s < 10000 ? s.toLocaleString('ja-JP') + '万円' : s / 10000 + '億円', A = L.filter(function (g) { var on = +g.getAttribute('data-ryo') > s; g.classList.toggle('kuro', on); $('strong', g).textContent = on ? '理由を書いてもらう' : '詳しい説明までは求めない'; return on; }).map(function (g) { return $('b', g).textContent; });
      kae($('output', K), e); r.setAttribute('aria-valuetext', e);
      ten('閾値が' + b(e) + 'なら、' + (A.length ? '理由を書いてもらうのは' + b(A.join('と')) + 'です。' : '理由を書いてもらう増減はありません。'));
      iku('連結パッケージの増減分析で、子会社に説明を求める閾値を' + e + 'で考えています。様式について相談したいです。');
    });
  },

  'intercompany-balances': function () {
    var L = $$('.y-sei>li', K), sa = $('.y-sa', K), tari = $('.y-tari', K), moto = $('.y-ten', K).textContent;
    function kaku() {
      var n = 0, W = L.map(function (g) {
        var U = $$('.f-rei', g), m = ima(U[0]).value, t = ima(U[1]).value, v = +g.getAttribute('data-v'), r = m !== t ? 2 : m === '1' ? 0 : 1, na = ['集計漏れ', '計上時期の違い', '理由が、まだ分からない'][r];
        if (r === 2) n += v; $('strong', g).textContent = na; return na + v + '万円';
      });
      kae($('b span', sa), n); sa.classList.toggle('sorotta', !n);
      ten(n ? '説明できない差が、' + b(n + '万円') + '残っています。' : ow(moto)); tari.hidden = !n; tari.textContent = n ? tari.getAttribute('data-nashi') : '';
      iku('親会社と子会社の残高の差額は18万円です。内訳は、' + W.join('、') + 'で、説明できない差は' + n + '万円です。');
    }
    $$('.f-rei', K).forEach(function (u) { fuda(u, kaku); }); A3.mieta(sa, kaku); if (KS.ugoki()) sa.classList.remove('sorotta');
  },

  'subsidiary-closing': function () {
    var ol = $('.y-narabu', K), L = $$('li', ol);
    function kaku() {
      var X = L.map(function (g) { return g.getBoundingClientRect(); }), A = L.map(function (g) { return { g: g, i: +g.getAttribute('data-i'), w: $$('label', g).filter(function (l) { return $('input', l).checked; }).map(function (l) { return l.textContent.trim(); }) }; });
      A.sort(function (p, q) { return !p.i ? -1 : !q.i ? 1 : q.w.length - p.w.length || p.i - q.i; });
      var f = d.activeElement; A.forEach(function (a) { ol.appendChild(a.g); }); if (f && f !== d.activeElement) f.focus({ preventScroll: true });
      if (KS.ugoki()) L.forEach(function (g, k) { var y = g.getBoundingClientRect(), p = X[k].left - y.left, q = X[k].top - y.top; if (p || q) g.animate({ translate: [p + 'px ' + q + 'px', '0 0'] }, { duration: 450, easing: 'cubic-bezier(.16,.9,.25,1)' }); });
      var S = A.filter(function (a) { return a.w.length; }), M = S.filter(function (a) { return a.i; });
      ten(S.length ? '先に確かめるのは、' + [A[0]].concat(M).map(function (a) { return b(a.i + 1 + '社目'); }).join('と') + 'です。' : '印が無ければ、規模の順に確かめます。');
      soe(S.map(function (a) { return a.i + 1 + '社目：' + a.w.join('、'); }).join('／'));
      iku('子会社を確かめる順番を考えています。' + S.map(function (a) { return '規模の順で' + (a.i + 1) + '社目の会社が、「' + a.w.join('」「') + '」に当てはまります。'; }).join(''));
    }
    K.addEventListener('change', kaku);
  },

  'accounting-changes-2027': function () {
    fuda($('.f-rei', K), function (v) {
      var m = +v, k = m % 12 + 1, s = hi(k > 3 ? 2027 : 2028, k, 1), e = new Date(Date.UTC(s.getUTCFullYear() + 1, k - 1, 0)), D = $$('.y-hibi dd', K);
      [s, e].forEach(function (t, i) { D[i].firstChild.textContent = t.getUTCFullYear() + '年'; kae($('b', D[i]), ka(t)); });
      ten(b(m + '月決算') + $('.y-ten', K).innerHTML.replace(/^<b>[\s\S]*?<\/b>/, ''));
      iku(m + '月決算の会社です。新リース会計基準と後発事象の会計基準は、' + nen(s) + 'の期首から適用する予定です。準備の進め方を相談したいです。');
    });
  },

  'jsox-guide': function () {
    var r = $('[type=range]', K), z = $('.y-kigen', K), T = $('.y-ten', K), MATSU = 89, n = A3.nin(), mae = 0;
    $('.y-obi>i', z).replaceWith(n.el);
    kiku(function () {
      var v = +r.value, t = ka(new Date(Date.UTC(2027, 0, 1 + v))), h = Math.min(v, MATSU) / 167;
      kae($('output', K), t); r.setAttribute('aria-valuetext', t); z.style.setProperty('--h', h); z.classList.toggle('koeta', v > MATSU);
      if (KS.ugoki()) { n.aruku((h - mae) * 40); clearTimeout(z.__t); z.__t = setTimeout(n.tatsu, 160); } mae = h;
      ten(ow(T.getAttribute(v > MATSU ? 'data-ato' : 'data-mae')));
      iku('内部統制の不備の是正が、' + t + 'に終わる予定です。期末日は3月31日です。');
    });
  },

  'jsox-outsourcing': function () {
    var I = $$('textarea', K), N = $$('.y-ire label', K).map(function (l) { return l.firstChild.textContent; }), s = jin($('.y-soroi', K), 4), ko = $('[data-kopi]', K), toi = ko.getAttribute('data-toi');
    kiku(function () {
      var A = N.filter(function (x, i) { return !I[i].value.trim(); }), t = N.map(function (x, i) { return x + '：' + I[i].value.trim(); }).join('\n');
      s.ikutsu(4 - A.length, 4); ko.setAttribute('data-kopi-bun', t + '\n' + toi);
      ten(A.length > 3 ? '決めることは、' + b('4つ') + 'です。' : A.length ? 'あと' + b(A.length + 'つ') + 'です。' : '4つとも決まりました。');
      iku('J-SOXの評価の一部を、外部に委託することを考えています。' + (A.length < 4 ? '\n' + t : '決めること：' + N.join('、') + '。'));
    });
  },

  'ipo-audit-prep': function () {
    var U = $$('select', K), T = $('.y-ten', K), B = $('.y-hibi b', K), E = $$('.y-ki4 li>span', K);
    function kishu(y, m, i) { return hi(y - 1 - i, m + 1, 1); }                              // i期前の期首
    function erabi(saki) { var m = +U[0].value, y = 2026, k = kyou(); while (kishu(y, m, 2) < k) y++; U[1].innerHTML = ''; for (var i = -1; i < 5; i++) U[1].add(new Option(y + i + '年' + m + '月期', y + i)); U[1].value = saki && saki >= y - 1 && saki < y + 5 ? saki : y; }
    function kaku() {
      var m = +U[0].value, y = +U[1].value, s = kishu(y, m, 2), sugi = +s < kyou();
      B.previousSibling.textContent = s.getUTCFullYear() + '年'; kae(B, ka(s));
      E.forEach(function (e, i) { e.innerHTML = ow(nen(kishu(y, m, 3 - i))) + '<br>' + ow(nen(new Date(+kishu(y, m, 2 - i) - 864e5))) + 'まで'; });
      ten(ow(T.getAttribute(sugi ? 'data-ato' : 'data-mae')));
      iku(m + '月決算の会社です。' + y + '年' + m + '月期に、上場を申請したいと考えています。N-2期は、' + nen(s) + 'に始まりま' + (sugi ? 'した。' : 'す。'));
    }
    erabi(); U[0].addEventListener('change', function () { erabi(+U[1].value); kaku(); }); U[1].addEventListener('change', kaku); kaku();
  },

  'ipo-internal-control': function () {
    var L = $$('.y-kiroku li', K), R = $('.y-ronten', K), NAI = R.getAttribute('data-nai').split('|'), s = jin($('.y-soroi', K), 4);
    kiku(function () {
      var A = [], ok = 0;
      L.forEach(function (g) { var I = $$('input', g), t = $('b', g).textContent, w = !I[0].checked ? [0] : [1, 2].filter(function (i) { return !I[i].checked; }); I[1].disabled = I[2].disabled = !I[0].checked; if (!w.length) ok++; w.forEach(function (i) { A.push(t + '：' + NAI[i]); }); });
      s.ikutsu(ok, 4); R.innerHTML = A.map(function (t) { return '<li>' + ow(t) + '</li>'; }).join(''); $('[data-kopi]', K).hidden = !A.length;
      ten(A.length ? '論点は、' + b(A.length + 'つ') + 'です。' : 'この取引では、記録と承認がそろっています。');
      iku('上場準備で、取引を1つたどりました。' + (A.length ? '論点は' + A.length + 'つです。' + A.join('。') + '。' : '記録と承認はそろっていました。'));
    });
  }
  };
});
