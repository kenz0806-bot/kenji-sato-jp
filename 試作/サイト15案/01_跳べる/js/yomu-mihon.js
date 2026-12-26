/* 見本2つ：表を手に取る。並べ替え・しぼる・範囲を選んで写す・行き先をたどる・自社の分だけで組み直す */
(function () {
  'use strict';
  var d = document, root = d.documentElement, Y = window.YOMU, KS = window.KS, TOBU = window.TOBU; if (!Y) return; var $ = Y.$, $$ = Y.$$;

  /* ── 表 ── */
  $$('.y-hon').forEach(function (h) {
    var tb = $('table', h), tr = $$('tr[data-n]', tb), moto = $$('tbody', tb), api = TOBU.hyou(h), S = { j: 'n', g: 1, k: {} }, F = [], kazu = $('#' + tb.getAttribute('aria-describedby')), sugi, narabi = d.createElement('tbody'); narabi.className = 'narabi';
    tr.forEach(function (r) { r.moto = r.parentNode; });
    function mieru() { return tr.filter(function (r) { return !r.classList.contains('kakureru'); }).length; }
    function kazoeru(s) { if (kazu) kazu.textContent = s || (h.tadori ? 'No.' + h.tadori + 'の行き先　' + $$('tr.hi', tb).length + '件' : mieru() + '件'); }
    function narabu() {
      var k = S.j, su = k !== 't', a = tr.slice().sort(function (x, y) { var p = x.getAttribute('data-' + k), q = y.getAttribute('data-' + k), z = su ? p - q : p.localeCompare(q, 'ja'); return (z || 0) * S.g || x.getAttribute('data-n') - y.getAttribute('data-n'); });
      if (k === 'n' && S.g > 0) { a.forEach(function (r) { r.moto.appendChild(r); }); narabi.remove(); } else { if (moto.length > 1) tb.appendChild(narabi); a.forEach(function (r) { (moto.length > 1 ? narabi : r.moto).appendChild(r); }); }
      moto.forEach(function (m) { m.classList.toggle('kakureru', !$('tr[data-n]:not(.kakureru)', m)); });
      $$('th[scope="col"]', tb).forEach(function (th) { var b = $('[data-narabe]', th); if (b && b.getAttribute('data-narabe') === k) th.setAttribute('aria-sort', S.g > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
      api.kesu(); fuda();
    }
    function shiboru() { tr.forEach(function (r) { r.classList.toggle('kakureru', !F.every(function (f) { return f(r); })); }); narabu(); kazoeru(); }
    h.shiboru = shiboru; h.F = F; h.kazoeru = kazoeru; h.tr = tr;
    tb.addEventListener('click', function (e) { var b = e.target.closest('[data-narabe]'); if (!b) return; var k = b.getAttribute('data-narabe'); S.g = S.j === k ? -S.g : 1; S.j = k; narabu(); if (erabi) erabi.value = k; tr.forEach(function (r, i) { if (i < 24) TOBU.hazumu(r.cells[0].firstElementChild || r.cells[0], 6); }); });
    var erabi = $('[data-f="j"]', h.parentNode); if (erabi) erabi.addEventListener('change', function () { S.j = erabi.value; S.g = 1; narabu(); });

    /* 選んだ範囲の札：写す */
    var f = d.createElement('button'); f.type = 'button'; f.className = 'h-utsusu'; f.hidden = true; h.appendChild(f);
    function fuda(sumi) {
      var r = api.han(), w = $('.h-waku', h); if (!r.length || root.clientWidth <= 900) { f.hidden = true; return; } f.hidden = false; var n = r.length, m = Math.max.apply(0, r.map(function (x) { return x.length; }));
      f.textContent = sumi ? 'コピーしました' : n * m > 1 ? n + '行×' + m + '列をコピー' : 'コピー'; f.classList.toggle('dekita', !!sumi);
      var t = new DOMMatrixReadOnly(getComputedStyle(w).transform), s = w.style.transform.match(/-?[\d.]+/g) || [t.e, t.f], x = +s[0] + parseFloat(w.style.width), y = +s[1] + parseFloat(w.style.height); f.style.transform = 'translate(' + Math.max(0, x - f.offsetWidth - 14) + 'px,' + (y + 6) + 'px)';
    }
    function utsusu() { api.utsusu().then(function () { fuda(true); clearTimeout(sugi); sugi = setTimeout(fuda, 2000); }, function () {}); }
    f.addEventListener('click', function () { utsusu(); TOBU.hazumu(f, 6); h.focus({ preventScroll: true }); });
    h.addEventListener('click', function (e) { if (e.target === f) return; if (e.target.closest('a,button,label,input')) f.hidden = true; else setTimeout(fuda, 0); });
    h.addEventListener('keydown', function (e) { if (e.target !== h) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') { fuda(true); clearTimeout(sugi); sugi = setTimeout(fuda, 2000); } else setTimeout(fuda, 0); });
    h.addEventListener('focusout', function () { setTimeout(function () { if (!h.contains(d.activeElement)) f.hidden = true; }, 0); });

    /* 押したまま隣の升へ動かすと、範囲が広がる */
    var hajime = null; function basho(c) { var m = $$('tr', tb).filter(function (r) { return r.getClientRects().length; }), i = m.indexOf(c.parentNode); return i < 0 ? null : [i, [].indexOf.call(c.parentNode.cells, c)]; }
    h.addEventListener('pointerdown', function (e) { hajime = null; if (e.pointerType !== 'mouse' || e.button || e.shiftKey || root.clientWidth <= 900 || e.target.closest('a,button,input,label')) return; hajime = e.target.closest('td,th'); });
    h.addEventListener('pointermove', function (e) { if (!hajime || !(e.buttons & 1)) return; var c = e.target.closest('td,th'); if (!c || (c === hajime && !h.hiku) || !tb.contains(c)) return; if (!h.hiku) { h.hiku = true; h.classList.add('hiku'); var a = basho(hajime); if (a) api.erabu(a[0], a[1]); } getSelection().removeAllRanges(); var b = basho(c); if (b) api.erabu(b[0], b[1], true); });
    addEventListener('pointerup', function () { if (h.hiku) { h.hiku = false; h.classList.remove('hiku'); h.focus({ preventScroll: true }); setTimeout(fuda, 0); d.addEventListener('click', tome, { capture: true, once: true }); setTimeout(function () { d.removeEventListener('click', tome, true); }, 60); } hajime = null; });
    function tome(e) { if (h.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }

    /* ほかから来た行が、しぼって隠れていたら出す */
    function kita() { var r = location.hash && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (r && r.classList.contains('kakureru')) { h.modosu(); r.scrollIntoView({ block: 'center' }); } }
    addEventListener('hashchange', kita);
  });

  /* ── 決算スケジュール表 ── */
  var hy = $('[data-hyou="nittei"]'); if (hy) {
    var D = $('.h-dougu', hy.parentNode), ft = $('[data-f="t"]', D), fk = $('[data-f="k"]', D), tabu = $('.h-tabu'), jiki = '';
    hy.F.push(function (r) { return !ft.value || r.getAttribute('data-t').indexOf(ft.value) >= 0; }, function (r) { return !fk.checked || r.hasAttribute('data-kawatta'); }, function (r) { return jiki === '' || r.moto.getAttribute('data-g') === jiki; });
    function osu(b) { jiki = b.getAttribute('data-g'); $$('button', tabu).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    hy.modosu = function () { ft.value = ''; fk.checked = false; osu($('button', tabu)); hy.shiboru(); };
    ft.addEventListener('change', hy.shiboru); fk.addEventListener('change', hy.shiboru);
    tabu.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; osu(b); hy.shiboru(); TOBU.hazumu(b, 6); if (b.scrollIntoView && root.clientWidth <= 900) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); var t = hy.getBoundingClientRect().top; if (t < 0) scrollBy(0, t - 72); });

    /* 行き先をたどる：図と表の両方を灯す */
    var z = $('.c-zu'), P = $$('.c-sen path', z), R = $$('.c-ten rect', z), sel = $('#c-n'), K = $('#c-kekka'), wa = $('.c-ima', z), SAKI = { 13: '決算短信の発表', 19: '総会資料の掲載', 21: '有価証券報告書の提出' }, T = {};
    P.forEach(function (p) { (T[p.getAttribute('data-a')] = T[p.getAttribute('data-a')] || []).push(+p.getAttribute('data-b')); });
    function hiduke(n) { var r = $('tr[data-n="' + n + '"]', hy); return r ? r.cells[2].textContent.replace(/（[^）]*）.*/, '').trim() : ''; }
    function tadoru(n) { var o = {}, q = [n]; while (q.length) { var x = q.shift(); (T[x] || []).forEach(function (y) { if (!o[y]) { o[y] = 1; q.push(y); } }); } return Object.keys(o).map(Number).sort(function (a, b) { return a - b; }); }
    function shimesu(n) {
      var s = tadoru(n), tsugi = T[n] || [], owari = s.filter(function (x) { return SAKI[x]; });
      P.forEach(function (p) { var a = +p.getAttribute('data-a'), y = a === n || s.indexOf(a) >= 0; p.classList.toggle('hi', y); if (y) p.parentNode.appendChild(p); });
      R.forEach(function (r) { var m = +r.getAttribute('data-n'); r.classList.toggle('hi', s.indexOf(m) >= 0); r.classList.toggle('ima', m === n); if (m === n) wa.style.setProperty('--x', ((+r.getAttribute('x') + 6) / 12.8).toFixed(2) + '%'); });
      Y.kaku(K, '<strong>No.' + n + '　' + hiduke(n) + '</strong> <span>' + (tsugi.length ? '結果を次に使う作業は、' + tsugi.map(function (x) { return 'No.' + x; }).join('、') + '。' + (owari.length ? 'たどると、' + owari.map(function (x) { return 'No.' + x + ' ' + SAKI[x] + '（' + hiduke(x) + '）'; }).join('、') + 'に着きます。' : '') : 'この表では、次に使う作業を「―」としています。') + '</span>'); sel.value = n; return s;
    }
    sel.addEventListener('change', function () { shimesu(+sel.value); TOBU.hazumu(wa, 12); });
    $('.c-e', z).addEventListener('click', function (e) { var b = $('svg', z).getBoundingClientRect(), x = (root.clientWidth > 900 ? (e.clientX - b.left) / b.width : (e.clientY - b.top) / b.height) * 1280, k = null, m = 1e9; R.forEach(function (r) { var q = Math.abs(+r.getAttribute('x') + 6 - x); if (q < m) { m = q; k = r; } }); if (k && m < 40) { shimesu(+k.getAttribute('data-n')); TOBU.hazumu(wa, 12); } });
    hy.addEventListener('click', function (e) {
      var b = e.target.closest('.h-tadoru'); if (!b) return; var r = b.closest('tr'), n = +r.getAttribute('data-n'), kesu = hy.tadori === n; hy.tadori = kesu ? 0 : n; if (!kesu && $('tr.kakureru', hy)) hy.modosu(); var s = kesu ? [] : shimesu(n);
      hy.tr.forEach(function (x) { var m = +x.getAttribute('data-n'); x.classList.toggle('moto', !kesu && m === n); x.classList.toggle('hi', s.indexOf(m) >= 0); $('.h-tadoru', x).setAttribute('aria-pressed', !kesu && m === n); if (s.indexOf(m) >= 0) TOBU.hazumu($('.h-tadoru', x), 12); }); hy.kazoeru();
    });
    shimesu(+sel.value);
  }

  /* ── 現状診断 ── */
  var hk = $('[data-hyou="kadai"]'); if (hk) {
    var g = $('.h-dougu .y-erabi'), yu = '', KK = $('#x-kekka'), TS = {}, NA = {}; $$('.x-gyou li').forEach(function (l) { var s = l.style; TS[l.getAttribute('data-n')] = [+s.getPropertyValue('--a'), +s.getPropertyValue('--b')]; }); hk.tr.forEach(function (r) { NA[r.getAttribute('data-n')] = r.getAttribute('data-na'); });
    hk.F.push(function (r) { return !yu || -r.getAttribute('data-y') === +yu; });
    hk.modosu = function () { yu = ''; $$('button', g).forEach(function (x, i) { x.setAttribute('aria-pressed', !i); }); hk.shiboru(); };
    g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; yu = b.getAttribute('data-y'); $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); hk.shiboru(); TOBU.hazumu(b, 3); });
    hk.addEventListener('change', function (e) {
      if (e.target.type !== 'checkbox') return; var iru = {}; hk.tr.forEach(function (r) { var y = $('.x-jibun input', r).checked, n = r.getAttribute('data-n'); iru[n] = y; r.classList.toggle('nuki', !y); });
      $$('.x-gyou li,.y-kotei li[data-n]').forEach(function (l) { l.classList.toggle('nuki', !iru[l.getAttribute('data-n')]); });
      KK.innerText = [1, 2, 3].map(function (m) { var a = Object.keys(TS).filter(function (n) { return iru[n] && TS[n][0] <= m && TS[n][1] >= m; }).map(function (n) { return NA[n]; }); return m + 'か月目：' + (a.length ? a.join('、') : '置く課題はありません') + '。'; }).join('\n');
      TOBU.hazumu(e.target, 3);
    });
  }
})();
