/* 作業を選ぶと、その結果を使う作業が先まで灯る。絞り込みと、担当ごとの並べ替え */
(function () {
  'use strict';
  var Y = window.YOMU, A = JSON.parse(Y.q('#hy-atai').textContent), D = A.D, T = Y.q('.hy-closing'), R = Y.qq('tbody tr[data-no]', T), B = Y.qq('tbody', T), W = Y.q('.wa'), P = Y.qq('.wa-no'), ima = 6, tan = Y.q('#sb-tan'), kae = Y.q('#sb-kae'), sk = Y.q('#sb-saki');
  function saki(n, o) { (D[n] || []).forEach(function (k) { if (o.indexOf(k) < 0) { o.push(k); saki(k, o); } }); return o; }
  function shibori() {
    var on = saki(ima, []), k = 0; R.forEach(function (r) { var n = +r.dataset.no, m = (!tan.value || r.dataset.tan.split('、').indexOf(tan.value) > -1) && (!kae.checked || 'kae' in r.dataset) && (!sk.checked || n === ima || on.indexOf(n) > -1); r.hidden = !m; if (m) k++; });
    B.forEach(function (b) { var g = Y.q('.kumi', b); g.hidden = !Y.qq('tr[data-no]:not([hidden])', b).length || T.dataset.jun === '3'; }); Y.kaku(Y.q('#sb-kazu'), k + 'の作業');
  }
  function erabu(n) {
    ima = n; var o = saki(n, []).sort(function (a, b) { return a - b; }), lit = function (k) { return k === n || o.indexOf(k) > -1; };
    P.forEach(function (p) { var k = +p.dataset.no; p.className = 'wa-no' + (k === n ? ' ima' : lit(k) ? ' on' : ''); p.setAttribute('aria-pressed', k === n); });
    W.classList.remove('ugoku'); void W.offsetWidth; W.classList.add('ugoku');
    Y.qq('.wa .p').forEach(function (p) { p.setAttribute('class', 'p' + (lit(+p.dataset.no) ? ' on' : '')); });
    Y.qq('.wa .w').forEach(function (w) { var a = +w.dataset.a, on = lit(a); w.setAttribute('class', 'w' + (on ? ' on' : '')); w.setAttribute('pathLength', 1); w.style.setProperty('--d', Math.min(1.2, (a - n) * .09) + 's'); });
    R.forEach(function (r) { var k = +r.dataset.no; r.classList.toggle('ima', k === n); r.classList.toggle('on', k !== n && lit(k)); });
    var S = o.concat(n).filter(function (k) { return A.S[k]; }).map(function (k) { return A.S[k]; }).sort(function (a, b) { return a[2] - b[2]; }).slice(0, 3);
    Y.bun([o.length ? n + '番の作業の先に、' + o.length + (o.length < 10 ? 'つ' : '') + 'の作業が続きます（' + o.join('、') + '番）。' : n + '番の作業の結果を使う作業は、この表にはありません。', S.length ? S.map(function (s) { return s[0] + 'は' + s[1] + 'まで' + s[2] + '日'; }).join('、') + 'です。' : '', n === 6 ? '届かない会社があるときは、届いた3社で、連結精算表と連結の消去を先に進めます。' : '']); shibori();
  }
  P.forEach(function (p, i) { p.addEventListener('click', function () { erabu(+p.dataset.no); }); p.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k && P[i + k]) { P[i + k].focus(); e.preventDefault(); } }); });
  [tan, kae, sk].forEach(function (x) { x.addEventListener('change', shibori); });
  Y.qq('.narabi').forEach(function (b) { b.addEventListener('click', function () {
    var c = b.dataset.retsu, H = Y.qq('thead th', T); T.dataset.jun = c; H.forEach(function (h, i) { if (i === 2 || i === 3) h.setAttribute('aria-sort', String(i) === c ? 'ascending' : 'none'); });
    if (c === '3') { var L = Y.qq('option', tan).map(function (o) { return o.textContent; }); R.slice().sort(function (a, b) { return L.indexOf(a.dataset.tan.split('、')[0]) - L.indexOf(b.dataset.tan.split('、')[0]) || a.dataset.no - b.dataset.no; }).forEach(function (r) { B[0].appendChild(r); }); }
    else { var g = [3, 9, 15, 22]; R.forEach(function (r) { var n = +r.dataset.no; B[g.findIndex(function (k) { return n <= k; })].appendChild(r); }); } shibori();
  }); });
  if (W.scrollWidth > W.clientWidth) W.scrollLeft = Y.q('.wa-no.ima').offsetLeft - 60;
})();
