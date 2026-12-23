/* 案03 一覧・見本・お知らせ・地図・404 の仕掛け */
window.Y && Y(function (d, K, $, $$, ow, kae, ten, soe, iku, b, fuda, ima, kiku, jin, hi, ka, nen, kyou) {
  'use strict';
  return {
  journal: function () {
    var H = $('.y-hon', K);
    fuda($('.f-rei', K), function (v) {
      var a = $('.r-index a[data-p="' + v + '"]'), j = A3.jiP(v), l = $('.y-kotae a', K); if (!a || !j) return;
      H.replaceChildren(j); if (KS.ugoki()) { j.classList.add('matsu'); j.getBoundingClientRect(); requestAnimationFrame(function () { j.classList.remove('matsu'); }); }
      $('.y-ten', K).innerHTML = $('.s-dai', a).innerHTML; $('.y-ten+p', K).innerHTML = $('.s-soe', a).innerHTML; l.href = a.getAttribute('href'); l.setAttribute('data-p', v);
    });
  },

  'sample-closing': function () {
    var Y = $$('#s3 tbody tr'), M = {}, F = $('.y-furui'), U = $('select', F), C = $$('[type=checkbox]', F), toi = $('#s3 .b-toi'), ate, moto = Y.map(function (r) { return r.parentNode; });
    function c(r, k) { return $('[data-k="' + k + '"]', r); }
    Y.forEach(function (r) { M[+r.id.slice(5)] = { r: r, s: $$('a', c(r, '次に使う作業')).map(function (a) { return +a.hash.slice(6); }) }; });
    /* 絞り込みと、担当ごとの並べ替え */
    function furui() {
      var n = 0; if (C[1].checked && !ate) { ate = d.createElement('div'); ate.className = 'b-hyou y-atsume'; ate.innerHTML = '<table><thead></thead><tbody></tbody></table>'; $('thead', ate).append($('#s3 thead tr').cloneNode(true)); toi.after(ate); }
      if (ate) { ate.hidden = !C[1].checked; toi.hidden = C[1].checked; }
      Y.forEach(function (r, i) { r.classList.remove('sakai'); (C[1].checked ? $('tbody', ate) : moto[i]).append(r); var on = (!U.value || c(r, '担当').textContent.indexOf(U.value) >= 0) && (!C[0].checked || c(r, '前期からの変更').textContent !== '変更なし'); r.hidden = !on; n += on; });
      if (C[1].checked) { var mae = '', T = $('tbody', ate); Y.map(function (r, i) { return [c(r, '担当').textContent.split('、')[0], i, r]; }).sort(function (p, q) { return p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1]; }).forEach(function (x) { T.append(x[2]); if (!x[2].hidden) { x[2].classList.toggle('sakai', !!mae && mae !== x[0]); mae = x[0]; } }); }
      $$('details', toi).forEach(function (t, i) { var ari = $$('tr[id]:not([hidden])', t).length; t.hidden = !ari; if (U.value || C[0].checked) t.open = !!ari; else t.open = !i; });
      $('p', F).textContent = n + 'の作業';
    }
    F.addEventListener('change', furui);
    d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#task-"]'); if (a) { U.value = ''; C[0].checked = C[1].checked = false; furui(); KS.hiraku(d.getElementById(a.hash.slice(1))); } });
    $('#s3 details').open = true;
    /* 次に使う作業を、順にたどる */
    var T = $$('.y-tadoru button', K), ban = 0;
    function tadoru(v, hayaku) {
      var me = ++ban, mi = {}, nami = [v], k = 0, zen = 0; mi[v] = 1; T.forEach(function (x) { x.setAttribute('aria-pressed', String(+x.value === v)); x.classList.remove('todoku'); });
      while (nami.length) { var tsugi = []; nami.forEach(function (i) { M[i].s.forEach(function (j) { if (!mi[j]) { mi[j] = 1; tsugi.push(j); } }); }); k++; zen += tsugi.length; tsugi.forEach(function (j) { setTimeout(function () { if (me === ban) T[j - 1].classList.add('todoku'); }, hayaku ? 0 : k * 170); }); nami = tsugi; }
      var r = M[v].r, na = c(r, '作業').textContent, S = M[v].s;
      ten(zen ? 'No.' + v + 'が遅れると、' + b(zen + 'つ') + 'の作業に届きます。' : 'No.' + v + 'の次に使う作業は、この表にはありません。');
      soe(na + '（' + c(r, '予定日').textContent + '）。' + (zen ? '次に使うのは、' + S.map(function (j) { return 'No.' + j; }).join('、') + 'です。' : ''));
      iku('決算の日程表で、「' + na + '」が遅れそうです。');
    }
    K.addEventListener('click', function (e) { var x = e.target.closest('.y-tadoru button'); if (x) tadoru(+x.value, !KS.ugoki()); });
    A3.mieta($('.y-tadoru', K), function () { tadoru(6, !KS.ugoki()); });
  },

  'sample-jsox': function () {
    var L = $$('.r-issue>.t'), F = $('.y-furui'), I = $$('.y-shirushi input', K), W = $$('.y-tsuki3 [data-no]', K);
    fuda($('.f-rei', F), function (v) { var n = 0; L.forEach(function (t) { var on = !v || t.getAttribute('data-level') === v; t.hidden = !on; n += on; }); $('p', F).textContent = n + 'つの課題'; });
    d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#issue-"]'); if (a) $('.f-rei button', F).click(); });
    K.addEventListener('change', function () {
      var A = I.filter(function (i) { return i.checked; }); W.forEach(function (g) { g.hidden = !I[g.getAttribute('data-no') - 1].checked; });
      ten(A.length ? '当てはまる課題は、' + b(A.length + 'つ') + 'です。' : '当てはまる課題に、印を付けてください。');
      iku(A.length ? '内部統制の課題のうち、' + A.map(function (i) { return i.parentNode.textContent.trim(); }).join('、') + 'が、自社にも当てはまります。' : '');
    });
  },

  /* 屋根が、いま読んでいる日付の上へ移る */
  news: function () {
    var y = $('.y-yane'), L = $$('.b-dl dt'), h = $('.d-hon'), ji = A3.ji('今'); if (!y || !L.length || !ji) return; y.hidden = false; y.append(ji);
    KS.yomi(function () { var m = innerHeight * .42, a = L.reduce(function (p, q) { return Math.abs(q.getBoundingClientRect().top - m) < Math.abs(p.getBoundingClientRect().top - m) ? q : p; }); y.style.setProperty('--wy', a.getBoundingClientRect().top - h.getBoundingClientRect().top - y.offsetHeight + 'px'); });
  },

  sitemap: function () {
    var i = $('.y-sagasu input'), p = $('.y-sagasu p'), L = $$('.r-map>li'), S = $$('.d-hon .s2'), J = $$('.y-mado a');
    i.addEventListener('input', function () {
      var v = i.value.trim(), q = KS.narasu(v), n = 0; L.forEach(function (g) { var on = !q || KS.narasu(g.textContent).indexOf(q) >= 0; g.hidden = !on; n += on; }); S.forEach(function (s) { s.hidden = !$('.r-map>li:not([hidden])', s); });
      var nokori = {}; L.forEach(function (g) { var a = $('a[data-p]', g); if (a && !g.hidden) nokori[a.getAttribute('data-p')] = 1; }); J.forEach(function (a) { a.classList.toggle('nai', !nokori[a.getAttribute('data-p')]); }); d.documentElement.classList.toggle('shibori', !!q);
        p.textContent = q ? n + 'ページ' : '';
      if (q && !n) KS.sagasu(v, 3).then(function (R) { if (i.value.trim() !== v) return; p.textContent = R.length ? 'この言葉が本文にあるページ：' : 'この言葉のあるページは、見つかりませんでした。'; R.forEach(function (x) { var a = d.createElement('a'); a.href = x.n + '.html' + (x.i ? '#' + x.i : ''); a.textContent = x.t; p.append(a); }); }, function () {});
    });
  },

  /* 打ちまちがえた住所から、いちばん近いページを1つ */
  404: function () {
    var u = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.\w+$/, '').toLowerCase(); if (!u || u === '404') return;
    function saga(p, q) { var r = []; for (var j = 0; j <= q.length; j++) r[j] = j; for (var i = 1; i <= p.length; i++) { var m = r[0]; r[0] = i; for (j = 1; j <= q.length; j++) { var t = r[j]; r[j] = Math.min(r[j] + 1, r[j - 1] + 1, m + (p[i - 1] === q[j - 1] ? 0 : 1)); m = t; } } return r[q.length]; }
    KS.data('sagasu').then(function (P) { var o = P.map(function (p) { return [saga(u, p.n), p]; }).sort(function (p, q) { return p[0] - q[0]; })[0], e = $('.y-moshi'); if (!o || o[0] > Math.max(2, u.length * .4)) return; var a = d.createElement('a'); a.href = o[1].n + '.html'; a.textContent = o[1].t; e.append('近い名前のページ：', a); }, function () {});
  }
  };
});
