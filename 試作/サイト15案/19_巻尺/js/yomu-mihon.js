/* 見本2枚の動き。日程：作業に触れると、爪がその日まで走り、次に使う作業まで灯る。表は、担当と変わった所で絞れる。
   現状診断：課題に触れると、時期と優先度が読める。並べ替えと、自社に当てはまる課題の印 */
(function () {
  'use strict';
  var d = document, Y = window.YM, KS = window.KS, HG = window.HG, q = Y.q, qa = Y.qa;
  /* ── 日程 ── */
  function nittei(z) {
    var T = {}, L = JSON.parse(z.getAttribute('data-nittei')), oya = z.closest('.d-atama'), F = qa('.h-fuda', oya), SE = qa('.h-senzai i', oya), y = q('.h-yomi', z), ita = q('.h-ita', z), ima = 0, narabi = L.filter(function (t) { return t.d >= 0; }); L.forEach(function (t) { T[t.n] = t; });
    function tate() { return innerWidth < 1100; }
    var b = Y.bane(0, function (v) { ita.style.setProperty('--td', v.toFixed(3)); }, 230);
    function tsunagari(n) { var o = {}, S = [n]; while (S.length) { var k = S.pop(); (T[k] ? T[k].tsugi : []).forEach(function (m) { if (!o[m] && m !== n) { o[m] = 1; S.push(m); } }); } return o; }
    function erabu(n, shizuka) {
      if (n === ima) return; ima = n; var t = T[n], o = tsunagari(n); if (!shizuka) oya.setAttribute('data-eranda', '');
      F.forEach(function (f) { var m = +f.getAttribute('data-n'); f.toggleAttribute('data-ima', m === n); f.toggleAttribute('data-tsugi', !!o[m]); }); SE.forEach(function (i) { var m = +i.getAttribute('data-n'); i.toggleAttribute('data-ima', m === n || !!o[m]); });
      q('.h-no', y).textContent = 'No.' + n; q('.h-dai', y).textContent = t.dai; var hi = q('.h-hi', y); hi.textContent = (t.d > 0 ? '期末から' + t.d + '日　' : '') + t.hi; q('.h-tan', y).textContent = t.tan; q('.h-tsugi', y).textContent = t.tsugi.length ? '次に使う作業　' + t.tsugiBun : ''; b.he(Math.max(tate() ? 0 : -12, t.d === null ? (tate() ? 0 : -12) : t.d));
    }
    F.forEach(function (f) { var n = +f.getAttribute('data-n'); f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') erabu(n); }); f.addEventListener('focus', function () { erabu(n); }); });
    function chikai(v) { var a = narabi[0]; narabi.forEach(function (t) { if (Math.abs(t.d - v) < Math.abs(a.d - v)) a = t; }); return a.n; }
    ita.addEventListener('pointermove', function (e) { if (tate()) return; var r = z.getBoundingClientRect(); erabu(chikai((e.clientX - r.left) / Y.hi())); });
    // 縦の鋼は、読み進めた所の作業が、上の欄に出る
    function okuru() { if (!tate()) { y.removeAttribute('data-tome'); return; } var r = ita.getBoundingClientRect(), a = y.getBoundingClientRect(), tome = r.top < 64 + 150; y.toggleAttribute('data-tome', tome && r.bottom > 180); if (tome && r.bottom > 180) { var v = (Math.max(a.top + 118, innerHeight * .36) - r.top) / Y.hi(), S = F.filter(function (f) { return f.style.getPropertyValue('--sy'); }), c = null; S.forEach(function (f) { var s = +f.style.getPropertyValue('--sy'); if (c === null || Math.abs(s - v) < Math.abs(c.s - v)) c = { s: s, n: +f.getAttribute('data-n') }; }); if (c) erabu(c.n); } }
    erabu(13, true); if (KS.yomi) KS.yomi(okuru); okuru(); var tw = tate(); addEventListener('resize', function () { if (tw !== tate()) { tw = tate(); okuru(); } });
  }
  /* 表：触れた行と、その結果を使う行 */
  function hyou() {
    var R = qa('.h-hyou tr[id^=task-]'); if (!R.length) return; var f = q('.h-shibori'), sel = q('#h-tan'), chk = q('#h-kawari'), ken = q('.h-ken'), moto = null;
    function tsugi(r) { return r ? qa('a[href*="#task-"]', r.cells[4]).map(function (a) { return d.getElementById(a.hash.slice(1)); }).filter(Boolean) : []; }
    R.forEach(function (r) { r.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; keshi(); r.setAttribute('data-ima', ''); tsugi(r).forEach(function (t) { t.setAttribute('data-tsugi', ''); }); }); r.addEventListener('pointerleave', keshi); });
    function keshi() { R.forEach(function (r) { r.removeAttribute('data-ima'); r.removeAttribute('data-tsugi'); }); }
    if (!f) return; f.hidden = false; f.addEventListener('submit', function (e) { e.preventDefault(); });
    function shiboru() {
      var t = sel.value, k = chk.checked, n = 0, D = qa('.h-toi>details'); if (moto === null) moto = D.map(function (x) { return x.open; });
      R.forEach(function (r) { var ok = (!t || r.getAttribute('data-tan').indexOf(t) >= 0) && (!k || r.hasAttribute('data-kawari')); r.hidden = !ok; if (ok) n++; });
      D.forEach(function (x, i) { var a = qa('tr[id^=task-]', x), ok = a.some(function (r) { return !r.hidden; }); x.hidden = !!a.length && !ok; x.open = t || k ? ok : moto[i]; });
      ken.textContent = t || k ? '22の作業のうち、' + n + '件' : ''; if (!t && !k) moto = null;
      qa('.h-fuda').forEach(function (a) { var r = d.getElementById('task-' + a.getAttribute('data-n')); a.style.visibility = r && r.hidden ? 'hidden' : ''; });
    }
    sel.addEventListener('change', shiboru); chk.addEventListener('change', shiboru);
    d.addEventListener('hr:iku', function (e) { if (e.detail.hidden) { sel.value = ''; chk.checked = false; shiboru(); } });
  }
  /* ── 現状診断 ── */
  function koutei(z) {
    var A = qa('.k-bo a', z), y = q('.k-yomi', z), ob = q('.y-ob', z), tsume = q('.y-tsume', ob), me = q('.k-me b', y);
    var b = Y.bane(66, function (v) { tsume.style.left = (v * Y.hi() / (Y.sp() ? 2 : 1)) + 'px'; }, 150);
    function erabu(a) { z.setAttribute('data-eranda', ''); A.forEach(function (x) { x.toggleAttribute('data-ima', x === a); }); q('.h-no', y).textContent = 'No.' + a.getAttribute('data-n'); q('.k-dai1', y).textContent = q('span', a).textContent; q('.k-sub', y).textContent = a.getAttribute('data-sub'); me.textContent = a.getAttribute('data-yu'); qa('.k-me b', y)[1].textContent = a.getAttribute('data-me'); var s = a.parentNode.style; b.he((+s.getPropertyValue('--p') + +s.getPropertyValue('--q')) * 22); }
    A.forEach(function (a) { a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') erabu(a); }); a.addEventListener('focus', function () { erabu(a); }); });
  }
  function kadai() {
    var hako = q('.r-issue'); if (!hako) return; var D = qa('details', hako).filter(function (x) { return /^issue-\d+$/.test(x.id); }), N = q('.k-narabe'), K = q('.k-kekka'), p = q('p', K), a = q('a', K), top = {};
    qa('.k-bo a').forEach(function (x, i) { top[x.hash.slice(1)] = { i: i, yu: { 高: 0, 中: 1, 低: 2 }[x.getAttribute('data-yu')], n: +x.getAttribute('data-n'), na: q('span', x).textContent }; });
    N.hidden = false; N.addEventListener('change', function (e) {   // 並べ替え：動いた分を、鋼が送られるように見せる
      var v = e.target.value, mae = D.map(function (x) { return x.getBoundingClientRect().top; }), J = D.slice().sort(function (s, t) { var A = top[s.id], B = top[t.id]; return v === 'toki' ? A.i - B.i : A.n - B.n; }), ato = D[D.length - 1].nextSibling, oya = D[0].parentNode, mato = d.createComment(''); oya.insertBefore(mato, D[0]); J.forEach(function (x) { oya.insertBefore(x, mato); }); mato.remove(); D.forEach(function (x) { x.hidden = v === 'yu' && top[x.id].yu > 0; });
      if (KS.ugoki() && D[0].animate) D.forEach(function (x, i) { var dy = mae[i] - x.getBoundingClientRect().top; if (dy) x.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); });
    });
    hako.addEventListener('change', function (e) {
      if (!e.target.closest('.k-shirushi')) return; e.target.closest('details').toggleAttribute('data-tsuita', e.target.checked); var S = D.filter(function (x) { return x.hasAttribute('data-tsuita'); }).map(function (x) { return top[x.id]; }).sort(function (s, t) { return s.n - t.n; });
      K.hidden = !S.length; if (!S.length) return; var yu = S.filter(function (s) { return !s.yu; }).length; p.textContent = '印を付けた課題は' + S.length + '件' + (yu ? '。優先度が高いのは、そのうち' + yu + '件です。' : 'です。'); a.setAttribute('data-okuru', '「J-SOXの現状診断」の見本のうち、次の課題が自社にも当てはまりそうです。' + S.map(function (s) { return s.na; }).join('、') + '。');
    });
  }
  /* 図や表の番号を押したら、たたんだ所を開いて、その行の頭まで送る */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#task-"],a[href^="#issue-"]'), r = a && d.getElementById(a.hash.slice(1)); if (!r || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); d.dispatchEvent(new CustomEvent('hr:iku', { detail: r })); KS.hiraku(r);
    if (location.hash !== a.hash) history.pushState(null, '', a.hash); var y0 = scrollY, iku = function (b) { r.scrollIntoView({ behavior: b, block: 'start' }); }; setTimeout(function () { iku(KS.ugoki() ? 'smooth' : 'auto'); setTimeout(function () { if (Math.abs(scrollY - y0) < 2) iku('auto'); }, 320); r.setAttribute('data-kita', ''); setTimeout(function () { r.removeAttribute('data-kita'); }, 2600); var s = q('summary', r) || r; if (!s.hasAttribute('tabindex') && s.tagName !== 'SUMMARY') s.tabIndex = -1; s.focus({ preventScroll: true }); }, 30);
  });
  Y.go(function () { var z = q('.y-nittei'), k = q('.y-koutei'); if (z) nittei(z); if (k) koutei(k); hyou(); kadai(); });
})();
