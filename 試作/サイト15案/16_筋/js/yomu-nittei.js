// 作業を選ぶと、その資料を次に使う作業を最後までたどって、青い線が1本で結ぶ。担当でしぼる、担当の順に並べる
(function () {
  var T = Y.q('.y-hyou table'), B = Y.qa('tbody', T), R = Y.qa('tr[data-no]', T), K = Y.q('.ht-kotae'), moto = K.textContent, S = Y.q('.ht-sousa'), J = Y.q('.ht-jun'), hako = Y.q('.y-hyou'), sen = null, tane = null, na = {}; S.hidden = false;
  R.forEach(function (r) { na[r.dataset.no] = r; r.moto = r.parentNode; r.children[0].innerHTML = '<button type="button" class="ht-no" aria-pressed="false">' + r.dataset.no + '</button>'; });
  function saki(r) { return r.dataset.saki ? r.dataset.saki.split(' ') : []; }
  function kesu() { if (sen) { sen.toru(); sen = null; } }
  function musubu(L, sugu) {
    kesu(); if (!Y.pc.matches) return; var o = hako.getBoundingClientRect(), m = EN.m, P = [], Q = L.filter(function (r) { return !r.hidden; }).map(function (r) { var q = r.getBoundingClientRect(); return q.top - o.top + m * 1.5; }).sort(function (a, b) { return a - b; }); if (Q.length < 2) return;
    Q.forEach(function (y, i) { if (!i) P.push([-m * .3, y], [-m * 1.5, y + m * .5]); else P.push([-m * 1.7, y - m * .7], [-m * 1.1, y - m * .1], [-m * .35, y], [-m * 1.15, y + m * .14], [-m * 1.75, y + m * .7]); });
    P.length -= 2; sen = EN.hiku(hako, Y.nameraka(P), { futosa: m * .22, toki: sugu ? 0 : Math.min(1.6, .5 + Q.length * .12), me: 1 });
  }
  function erabu(r, sugu) {
    R.forEach(function (x) { x.classList.remove('tane', 'tuku'); Y.q('button', x).setAttribute('aria-pressed', 'false'); }); if (!r || r === tane && !sugu) { tane = null; T.classList.remove('tado'); kesu(); Y.kumi(K, moto); return; }
    tane = r; var m = {}, q = [r.dataset.no], i; for (i = 0; i < q.length; i++) if (!m[q[i]]) { m[q[i]] = 1; q = q.concat(saki(na[q[i]])); }
    var L = Object.keys(m).map(function (n) { return na[n]; }), n = L.length - 1, s = saki(r); T.classList.add('tado'); L.forEach(function (x) { x.classList.add('tuku'); }); r.classList.add('tane'); Y.q('button', r).setAttribute('aria-pressed', 'true');
    Y.kumi(K, 'No.' + r.dataset.no + (s.length ? 'の資料は、' + s.map(function (x) { return 'No.' + x; }).join('と') + 'が次に使う。たどると、' + n + 'つの作業につながる。' : 'の資料を、次に使う作業は書かれていない。')); musubu(L, sugu);
  }
  T.addEventListener('click', function (v) { if (v.target.closest('a')) return; var r = v.target.closest('tr[data-no]'); if (r && !String(getSelection())) erabu(r); });
  function shibori() { var c = Y.q('[name="tan"]:checked').value; R.forEach(function (r) { r.hidden = c && r.dataset.tan.split('、').indexOf(c) < 0; }); B.forEach(function (b) { b.hidden = !Y.qa('tr[data-no]:not([hidden])', b).length; }); erabu(tane, 1); if (!tane) { var n = R.filter(function (r) { return !r.hidden; }).length; Y.kumi(K, c ? c + 'の作業は、' + n + 'つ。' : moto); } }
  Y.qa('[name="tan"]').forEach(function (r) { r.addEventListener('change', shibori); });
  // 担当の順。同じ担当の作業が隣に並び、同じ人の名前が続く所が見える
  J.addEventListener('click', function () {
    var on = J.getAttribute('aria-pressed') !== 'true', y = R.map(function (r) { return r.getBoundingClientRect().top; }); J.setAttribute('aria-pressed', on); T.classList.toggle('narabi', on);
    if (on) { var kazu = {}; R.forEach(function (r) { var t = r.dataset.tan.split('、')[0]; kazu[t] = (kazu[t] || 0) + 1; }); R.slice().sort(function (a, b) { var p = a.dataset.tan.split('、')[0], q = b.dataset.tan.split('、')[0]; return kazu[q] - kazu[p] || (p < q ? -1 : p > q ? 1 : a.dataset.no - b.dataset.no); }).forEach(function (r) { B[0].appendChild(r); }); }
    else R.forEach(function (r) { r.moto.appendChild(r); });
    if (EN.ugoki() && T.animate) R.forEach(function (r, i) { var d = y[i] - r.getBoundingClientRect().top; if (d) r.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.16,1,.3,1)' }); }); shibori(); kesu(); if (tane) setTimeout(function () { erabu(tane, 1); }, 660);
  });
  Y.nao.push(function () { if (tane) erabu(tane, 1); });
})();
