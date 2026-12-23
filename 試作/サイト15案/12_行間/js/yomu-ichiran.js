/* 代表ノートの一覧・サイトマップ・404 の仕掛け。この3枚だけが読み込む */
(function () {
  'use strict';
  var Y = window.YO, d = document, KS = window.KS; if (!Y) return;
  var $ = Y.$, $$ = Y.$$, ugoki = Y.ugoki;
  var D = function (na, f) { $$('[data-dg="' + na + '"]').forEach(f); };
  var kaeru = function (el, s) { if (el && el.textContent !== s) el.textContent = s; };

  // ── 代表ノートの一覧：場面を選ぶ・行に触れると、その1本の行間が開く ──
  D('journal', function (e) {
    var t = $$('.jn-t', e), s = $('#bamen'), ima; e.style.setProperty('--n', getComputedStyle($('.tsumi')).getPropertyValue('--n'));
    var hakaru = function () { t.forEach(function (x) { $('.jn-a', x).style.setProperty('--ah', $('.jn-n', x).offsetHeight + 'px'); }); };
    function hiraku(x) { if (ima === x) return; ima = x; t.forEach(function (y) { y.classList.toggle('aki', y === x); }); }
    t.forEach(function (x) { var m; x.addEventListener('pointerenter', function (p) { if (p.pointerType === 'mouse') m = setTimeout(function () { hiraku(x); }, 110); }); x.addEventListener('pointerleave', function () { clearTimeout(m); }); $('.jn-g', x).addEventListener('focus', function () { hiraku(x); }); });
    if (s) s.addEventListener('change', function () { var x = t.filter(function (y) { return y.getAttribute('data-p') === s.value; })[0]; hiraku(x); var r = x.getBoundingClientRect(); if (r.top < 120 || r.bottom + 120 > innerHeight) scrollTo({ top: scrollY + r.top - innerHeight * .3, behavior: ugoki() ? 'smooth' : 'instant' }); });
    var yonda = function () { var n = KS.yonda ? KS.yonda() : []; t.forEach(function (x) { x.classList.toggle('yonda', n.indexOf(x.getAttribute('data-p')) >= 0); }); }; d.addEventListener('ks:yonda', yonda); yonda();
    hakaru(); addEventListener('resize', hakaru); if (d.fonts) d.fonts.ready.then(hakaru); hiraku(t.filter(function (y) { return y.getAttribute('data-p') === (s ? s.value : ''); })[0] || t[0]);
  });

  // ── サイトマップ：なぞった所だけがふくらむ。全体の高さは変わらない ──
  D('chizu', function (e) {
    var w = $('.sm-n', e), q = $('#sm-q', e), kk = $('.sm-kekka', e), LB = 28, aku = false;
    // 1本の壁。焦点は動かず、そのまわりだけが広がる
    var R = $$('.sm-r', w).map(function (r) {
      var li = $$('li', r), h2 = $$('h2', r), n = li.length, o = { r: r, li: li, f: .4, fm: .4, k: 0, mk: 0, ah: 0, ima: -1, omo: li.map(function () { return 1; }), m: li.map(function () { return 1; }) };
      var mae = li.map(function (x) { return x.previousElementSibling ? 0 : 1; });
      o.egaku = function () {
        var t = o.T - o.ah - h2.length * LB, su = 0, y = 0, c = o.f * t, b = [0], kon = -1, zu = 0, h = 0; o.omo.forEach(function (v) { su += v; }); o.omo.forEach(function (v) { y += v; b.push(y / su * t); });
        b = b.map(function (v) { var D = v < c ? c : t - c, p = Math.abs(v - c) / (D || 1); p = (1 + o.k) * p / (o.k * p + 1); return v < c ? c - D * p : c + D * p; }); for (var i = 0; i < n; i++) if (b[i] <= c && c <= b[i + 1] + .01) { kon = i; break; }
        li.forEach(function (x, i) { if (mae[i]) { h2[h++].style.transform = 'translateY(' + (b[i] + zu).toFixed(2) + 'px)'; zu += LB; } var g = b[i + 1] - b[i], on = i === kon && o.k > .35; x.style.transform = 'translateY(' + (b[i] + zu).toFixed(2) + 'px)'; x.style.setProperty('--gh', Math.max(1, g - 2).toFixed(2) + 'px'); x.classList.toggle('ima', on); x.style.setProperty('--ah', on ? o.ah.toFixed(1) + 'px' : '0px'); x.style.zIndex = on ? 2 : ''; if (on) zu += o.ah; }); o.ima = kon;
      };
      o.koma = function () { if (!aku) return false; var u = Math.abs(o.k - o.mk) > .004 || Math.abs(o.f - o.fm) > .0004; o.k += (o.mk - o.k) * .17; o.f += (o.fm - o.f) * .34; var am = o.mk > 1 ? 34 : 0; if (Math.abs(o.ah - am) > .3) { o.ah += (am - o.ah) * .2; u = true; } else o.ah = am; o.omo.forEach(function (v, i) { if (Math.abs(v - o.m[i]) > .004) { o.omo[i] += (o.m[i] - v) * .18; u = true; } }); if (u) o.egaku(); return u; };
      if (window.MA && MA.koma) MA.koma(o.koma);
      o.ugokasu = function () { if (!aku) return; if (!ugoki()) { o.k = o.mk; o.f = o.fm; o.omo = o.m.slice(); o.ah = o.mk > 1 ? 34 : 0; o.egaku(); } else MA.okosu(); };
      // 指した高さが、つぶれた壁のどの行かを求める
      r.addEventListener('pointermove', function (p) { if (!aku) return; var y = p.clientY - r.getBoundingClientRect().top, zu = 0; h2.forEach(function (x) { if (x.getBoundingClientRect().top - r.getBoundingClientRect().top < y - 4) zu += LB; }); var x = o.ima >= 0 && li[o.ima].classList.contains('ima') ? li[o.ima].getBoundingClientRect() : null; if (x && p.clientY > x.bottom) zu += o.ah; else if (x && p.clientY > x.bottom - o.ah) return; o.fm = Math.min(.998, Math.max(.002, (y - zu) / (o.T - o.ah - h2.length * LB))); o.mk = 2.2; R.forEach(function (z) { if (z !== o) { z.mk = 0; z.ugokasu(); } }); o.ugokasu(); });
      r.addEventListener('pointerleave', function () { o.mk = 0; o.ugokasu(); });
      li.forEach(function (x, i) { $('a', x).addEventListener('focus', function () { if (!aku || !x.querySelector('a:focus-visible')) return; var s = 0, su = 0; o.m.forEach(function (v, j) { if (j < i) s += v; su += v; }); o.fm = (s + o.m[i] / 2) / su; o.mk = 2.2; R.forEach(function (z) { if (z !== o) { z.mk = 0; z.ugokasu(); } }); o.ugokasu(); }); $('a', x).addEventListener('blur', function () { o.mk = 0; o.ugokasu(); }); });
      return o;
    });
    function kumu() { aku = innerWidth > 820 && matchMedia('(hover:hover)').matches; w.classList.toggle('kabe2', aku); R.forEach(function (o) { if (!aku) { o.r.style.height = ''; $$('li,h2', o.r).forEach(function (x) { x.style.cssText = ''; }); return; } o.T = Math.max(560, innerHeight - w.getBoundingClientRect().top - scrollY - 46); o.r.style.height = o.T + 'px'; o.egaku(); }); w.classList.add('mae'); }
    var zenbu = R.reduce(function (a, o) { return a.concat(o.li.map(function (x, i) { return { x: x, o: o, i: i }; })); }, []);
    function sagasu() {
      var v = q.value.trim(); if (!v) { zenbu.forEach(function (z) { z.o.m[z.i] = 1; z.x.classList.remove('hazure'); z.x.hidden = false; }); kaeru(kk, ''); R.forEach(function (o) { o.ugokasu(); }); return; }
      KS.sagasu(v, 60).then(function (K) {
        if (q.value.trim() !== v) return; var a = {}, c = 0; K.forEach(function (x) { a[String(x.href).split('#')[0].replace(/\.html$/, '') || 'index'] = 1; });
        zenbu.forEach(function (z) { var on = !!(a[z.x.getAttribute('data-p') || ''] || $('.vh', z.x).textContent.indexOf(v) >= 0); z.on = on; if (on) c++; }); zenbu.forEach(function (z) { z.o.m[z.i] = z.on || !c ? 1 : .2; z.x.classList.toggle('hazure', !z.on && c > 0); if (!aku) z.x.hidden = !z.on && c > 0; });
        kaeru(kk, c ? c + 'ページ' : '見つかりませんでした。別の言葉で探してください。'); R.forEach(function (o) { o.ugokasu(); });
      });
    }
    q.addEventListener('input', sagasu); $('.sm-s', e).addEventListener('submit', function (p) { p.preventDefault(); var x = zenbu.filter(function (z) { return z.on; })[0]; if (x && q.value.trim()) $('a', x.x).focus(); });
    kumu(); addEventListener('resize', kumu); addEventListener('load', kumu); if (d.fonts) d.fonts.ready.then(kumu);
  });

  // ── 404：開いた住所を、そのまま黒い行にする。近い名前のページがあれば、そっと出す ──
  D('nashi', function (e) {
    var b = $('.n4-g', e), a = $('.n4-a', e), n = $('.n4-n', e), m = $('.n4-m', e), na = decodeURIComponent((window.__michi || location.pathname).split('/').filter(Boolean).pop() || '404').replace(/\.html$/, ''), aki = true;
    b.innerHTML = '<svg class="g" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><text x="-4" y="87" textLength="1008" lengthAdjust="spacingAndGlyphs"></text></svg>'; $('text', b).textContent = na;
    var kyori = function (x, y) { var p = [], i, j; for (i = 0; i <= x.length; i++) { p[i] = [i]; for (j = 1; j <= y.length; j++) p[i][j] = i ? Math.min(p[i - 1][j] + 1, p[i][j - 1] + 1, p[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)) : j; } return p[x.length][y.length]; };
    if (na !== '404') { var k = $$('.me-gyo a[href]').map(function (x) { var h = x.getAttribute('href').split('#')[0].replace(/\.html$/, ''); return { x: x, d: kyori(na.toLowerCase(), h) / Math.max(na.length, h.length) }; }).sort(function (p, q) { return p.d - q.d; })[0]; if (k && k.d < .45) { var l = d.createElement('a'); l.href = k.x.getAttribute('href'); l.textContent = ($('.vh,span:not(.hira)', k.x) || k.x).textContent.trim(); m.append('近い名前のページ：', l); m.hidden = false; } }
    function hiraku(on, sugu) { aki = on; b.setAttribute('aria-expanded', String(on)); b.setAttribute('aria-label', na + '　' + (on ? '行間を閉じる' : '行間を開く')); a.style.transition = sugu ? 'none' : ''; a.style.height = on ? n.offsetHeight + 'px' : '0px'; n.inert = !on; }
    b.addEventListener('click', function () { hiraku(!aki); }); hiraku(true, true);
    window.YO.hajimeru(function () { if (ugoki()) window.YO.hiraki($$(':scope>*', e).map(function (x) { return [x, x === a ? 1 : 0]; }), function () { a.style.height = '0px'; }, function () { hiraku(true, true); }).forEach(function (m) { m.effect.updateTiming({ delay: 420 }); m.play(); }); e.classList.add('mae'); }); addEventListener('resize', function () { if (aki) hiraku(true, true); });
  });
})();
