/* 読む側16ページに共通の動き：選択の枠・頭の絵の初めの1度・写す。記事の道具は yomu-kiji.js、見本は yomu-mihon.js */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, TOBU = window.TOBU;
  function $(q, o) { return (o || d).querySelector(q); }
  function $$(q, o) { return [].slice.call((o || d).querySelectorAll(q)); }
  var Y = window.YOMU = { $: $, $$: $$, na: root.getAttribute('data-p') };

  /* 選択の枠：はじめは頭の絵のいちばん大事な所。読みはじめたら、いまの節の見出しへ */
  var jibun = $('.d-atama[data-jibun]'), hajime = $('[data-waku]') || (jibun && $('.d-dai', jibun)), mae = null;
  if (jibun && TOBU && hajime) {
    if (KS && KS.yomi) KS.yomi(function (o) {
      var h = o.setsu && $('.s-midashi', o.setsu), k = h || hajime; if (k === mae || !k) return; var hayaku = mae === null; mae = k; TOBU.utsuru(k, hayaku);
    }); else TOBU.utsuru(hajime, true);
  }

  /* 頭の絵：開いたとき1度だけ、沈んで、同じだけ跳ねる */
  var e = $('.y-e'); function tobu() { if (!e || !KS.ugoki() || scrollY > 60) return; e.classList.add('tobu'); setTimeout(function () { e.classList.remove('tobu'); }, 1600); if (e.animate && !/i-zu|z-zu|v-zu|o-zu|c-zu/.test(e.className)) TOBU.hazumu(e, 12); }
  requestAnimationFrame(function () { requestAnimationFrame(tobu); });

  /* 委託の線：まっすぐな所から沈んで、段に着く */
  var sen = $$('.o-pc .z-ita'); if (sen.length && KS.ugoki() && scrollY < 60) {
    var t0 = 0, f = function (h) { h = h.toFixed(1); var y = 97 + +h; return 'M0 97H270C312 97 298 ' + y + ' 344 ' + y + 'H664C710 ' + y + ' 696 97 738 97H1000'; }, koma = function (t) {
      t0 = t0 || t; var u = Math.min(1, (t - t0) / 900), v = u >= 1 ? 1 : 1 - Math.exp(-5 * u) * Math.cos(u * 9.4); sen.forEach(function (p) { p.setAttribute('d', f(170 * v)); }); if (u < 1) requestAnimationFrame(koma);
    }; requestAnimationFrame(koma);
  }

  /* 写す */
  d.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-y-utsusu]'); if (!b) return; var m = $(b.getAttribute('data-y-utsusu')); if (!m) return;
    var moto = b.getAttribute('data-moto') || b.textContent; b.setAttribute('data-moto', moto);
    KS.utsusu(m.innerText.replace(/[ \t]+/g, ' ').trim(), m).then(function () { b.textContent = 'コピーしました'; b.classList.add('dekita'); TOBU.hazumu(b, 3); }, function () { b.textContent = '選びました'; }).then(function () { clearTimeout(b.t); b.t = setTimeout(function () { b.textContent = moto; b.classList.remove('dekita'); }, 2400); });
  });

  /* どちらか1つを選ぶ札 */
  Y.erabi = function (g, f) { g.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); f(b.getAttribute('data-v') || '', b); }); };
  Y.atai = function (g) { var b = $('button[aria-pressed="true"]', g); return b ? b.getAttribute('data-v') : ''; };
  Y.kaku = function (el, html) { if (el && el.innerHTML !== html) el.innerHTML = html; };

  /* 日付：日数の整数で持つ */
  Y.nichi = function (y, m, n) { return Math.round(Date.UTC(y, m - 1, n) / 864e5); };
  Y.hizuke = function (n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  Y.kyou = function () { var s = window.__kyou || new Date(Date.now() + 324e5).toISOString().slice(0, 10), a = s.split('-').map(Number); return Y.nichi(a[0], a[1], a[2]); };

  /* ── 代表ノート ── */
  var mado = $('.j-mado'); if (mado) {
    var a = $$('.j-gyou a[data-e]'), ima = null, sentaku = function (x, hajime) {
      if (x === ima) return; ima = x; a.forEach(function (y) { y.classList.toggle('ima', y === x); });
      $$('.j-e', mado).forEach(function (s) { s.classList.toggle('ima', s.getAttribute('data-n') === x.getAttribute('data-e')); });
      var s = $('.j-e.ima', mado); if (s && !hajime) TOBU.hazumu(s, 12); if (!hajime && root.clientWidth > 1100) TOBU.utsuru($('.s-dai', x));
    };
    if (a.length) { sentaku(a[0], true); }
    a.forEach(function (x) { x.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') sentaku(x); }); x.addEventListener('focus', function () { sentaku(x); }); });
    if (KS.yomi) { var y0 = scrollY; addEventListener('scroll', function () { if (Math.abs(scrollY - y0) < 80 || root.clientWidth <= 1100) return; y0 = scrollY; var m = innerHeight * .42, k = null, kyori = 1e9; a.forEach(function (x) { var r = x.getBoundingClientRect(), z = Math.abs((r.top + r.bottom) / 2 - m); if (z < kyori) { kyori = z; k = x; } }); if (k && kyori < 400) sentaku(k); }, { passive: true }); }
  }

  /* ── お知らせ ── 行と、糸の上の四角が、互いに応える */
  var ni = $$('.n-ito i').sort(function (a, b) { return a.getAttribute('data-i') - b.getAttribute('data-i'); }), ng = $$('.n-gyou>div'); ng.forEach(function (g, i) { function on(v) { return function () { if (ni[i]) { ni[i].classList.toggle('ima', v); if (v) TOBU.hazumu(ni[i], 12); } }; } g.addEventListener('pointerenter', on(true)); g.addEventListener('pointerleave', on(false)); g.addEventListener('focusin', on(true)); g.addEventListener('focusout', on(false)); });
  if (ni.length && KS.ugoki()) ni.forEach(function (x, i) { setTimeout(function () { TOBU.hazumu(x, 12, 700); }, 200 + (ni.length - i) * 90); });

  /* ── サイトマップ ── 言葉でしぼる */
  var gs = $('[data-g].g-sagasu'); if (gs) {
    var q = $('input', gs), li = $$('.g-gyou>li'), st = $('.g-status', gs), zen = li.length, sorou = function (s) { return s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[\s・、。\-－]/g, ''); };
    var ii = { 'じぇいそっくす': 'jsox', '短信': '決算開示', '開示': '開示', '顧問': '報酬', '上場準備': 'ipo', '監査役': '監査役' };
    st.textContent = zen + 'の行き先';
    q.addEventListener('input', function () { var v = sorou(q.value), w = ii[v] ? sorou(ii[v]) : v, n = 0; li.forEach(function (x) { var t = sorou(x.textContent), y = !v || t.indexOf(v) >= 0 || t.indexOf(w) >= 0; x.classList.toggle('kakureru', !y); if (y) n++; }); $$('.g-dan').forEach(function (g) { var a = $$('.g-gyou>li:not(.kakureru)', g).length; g.classList.toggle('kara', !a); $('.g-kazu', g).textContent = a; }); st.textContent = n ? n + 'の行き先' : '見つかりません。別の言葉でお探しください。'; });
    gs.addEventListener('submit', function (ev) { ev.preventDefault(); var h = $('.g-gyou>li:not(.kakureru) a'); if (h && q.value) h.focus(); });
  }

  /* ── 404 ── 打ちまちがえた住所の綴りに、いちばん近いページを1つだけ */
  var ch = $('.n-chikai'); if (ch && window.fetch) {
    var tsuzuri = (location.pathname.split('/').filter(Boolean).pop() || '').split('.')[0].toLowerCase();
    var kumi = function (s) { var o = [], i; s = '^' + s + '$'; for (i = 0; i < s.length - 1; i++) o.push(s.substr(i, 2)); return o; };
    var niru = function (a, b) { var x = kumi(a), z = kumi(b), k = x.length + z.length, n = 0; x.forEach(function (t) { var i = z.indexOf(t); if (i >= 0) { n++; z.splice(i, 1); } }); return 2 * n / k + (('-' + b + '-').indexOf('-' + a + '-') >= 0 ? .25 : 0); };
    if (/^[\w-]{3,60}$/.test(tsuzuri) && tsuzuri !== '404') fetch('sitemap.html').then(function (r) { return r.text(); }).then(function (h) {
      var t = new DOMParser().parseFromString(h, 'text/html'), yoi = .45, k = null;
      $$('.g-gyou a', t).forEach(function (a) { var m = (a.getAttribute('href') || '').match(/^([a-z0-9-]+)\.html/), v = m ? niru(tsuzuri, m[1]) : 0; if (v > yoi) { yoi = v; k = a; } });
      if (!k) return; var l = $('a', ch); l.textContent = ($('.s-dai', k) || k).textContent; l.setAttribute('href', k.getAttribute('href').split('#')[0]); ch.hidden = false;
    }).catch(function () {});
  }
})();
