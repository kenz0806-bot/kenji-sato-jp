/* 全ページ共通の動き：メニュー、探す、頭、読み進み、頭の絵の1.0秒、欄の帯、右の端の帯 */
(function () {
  'use strict';
  var D = document, H = D.documentElement, KS = window.KS || {}, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var ugoki = function () { return KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches; };

  // ── メニュー ──
  var n = $('#menyu'), b = $('.a-hiraku'), mae, L = b && b.querySelector('span'), M = L && L.textContent;
  function hiraku(on) {
    if (!n || on === H.hasAttribute('data-menyu')) return;
    H.toggleAttribute('data-menyu', on); b.setAttribute('aria-expanded', on); L.textContent = on ? '閉じる' : M;
    $$('main,.z').forEach(function (e) { e.inert = on; }); n.inert = !on;
    if (on) { mae = D.activeElement; setTimeout(function () { var i = $('#sagasu'); if (i && matchMedia('(min-width:760px)').matches) i.focus(); }, 60); }
    else if (mae && mae.focus) mae.focus({ preventScroll: true });
  }
  if (b && n) {
    n.inert = true;
    b.addEventListener('click', function (e) { e.preventDefault(); hiraku(!H.hasAttribute('data-menyu')); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') hiraku(false); });
    n.addEventListener('click', function (e) { if (e.target.closest('a[href]')) hiraku(false); });
  }

  // ── 探す ──
  var q = $('#sagasu'), k = $('#n-kekka'), kz = $('.n-kazu'), hy = $('.n-hyou'), tk;
  var esc = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  if (q && k && KS.sagasu) q.addEventListener('input', function () {
    clearTimeout(tk);
    tk = setTimeout(function () {
      var v = q.value.trim();
      if (!v) { k.hidden = true; hy.hidden = false; kz.textContent = ''; return; }
      KS.sagasu(v, 12).then(function (r) {
        if (q.value.trim() !== v) return;
        k.hidden = !r.length; hy.hidden = !!r.length; kz.textContent = r.length ? r.length + '件' : 'ことばを変えてお探しください';
        k.innerHTML = r.map(function (x) { return '<li><a href="' + x.href + '"><strong>' + esc(x.dai) + '</strong><small>' + (x.setsu ? '<b>' + esc(x.setsu) + '</b>　' : '') + esc(x.nuki) + '</small></a></li>'; }).join('');
      });
    }, 140);
  });

  // ── 頭・読み進み・左の声・右の端の帯 ──
  var koe = $('.koe'), kn = koe && $('span', koe), setsu = $$('.d-hon>.s2'), obi, obiNa, my = scrollY, mt = 0, tome, v = 0, matsu = 0;
  function oriru() { H.toggleAttribute('data-oriru', scrollY > 40); }
  function midashi(m) { return Array.prototype.filter.call(m.childNodes, function (x) { return !(x.classList && (x.classList.contains('s-en') || x.classList.contains('s-bangou'))); }).map(function (x) { return x.textContent; }).join('').trim(); }
  function koeru() {   // 左の席の声：つぎの節の名
    if (!koe) return;
    var y = innerHeight * .5, i = setsu.findIndex(function (s) { return s.getBoundingClientRect().top > y; }), m = i >= 0 && $('.s-midashi', setsu[i]);
    koe.hidden = !m; if (m) { var t = midashi(m); if (kn.textContent !== t) kn.textContent = t; }
  }
  function ikioi() {   // いまの勢いで止まる所まで、右の端の帯が伸びる
    var t = performance.now(), d = t - mt;
    if (d > 8 && d < 120) v = v * .6 + (scrollY - my) / d * 1000 * .4; else if (d >= 120) v = 0;
    my = scrollY; mt = t;
    if (!ugoki() || H.hasAttribute('data-kaiteiru') || innerWidth < 760) return;
    if (!obi) {
      obi = D.createElement('i'); obi.className = 'obi'; obiNa = D.createElement('i'); obiNa.className = 'obi-na';
      obi.setAttribute('aria-hidden', 'true'); obiNa.setAttribute('aria-hidden', 'true'); D.body.append(obi, obiNa);
    }
    if (v > 900) {
      var s = Math.min(1, v * .32 / (innerHeight * .52)), y = innerHeight * (.38 + .52 * s) + v * .1, x = null;
      $$('[data-setsu]').some(function (e) { var r = e.getBoundingClientRect(); if (r.top <= y && r.bottom > y) x = e; return r.top > y; });
      obi.style.setProperty('--o', s); obiNa.style.transform = 'translateY(' + (innerHeight * .52 * s - 26) + 'px)';
      var h = x && $('h2,h3', x); obiNa.textContent = h ? midashi(h).slice(0, 18) : ''; obiNa.style.visibility = h ? '' : 'hidden'; H.setAttribute('data-ikioi', '');
    }
    clearTimeout(tome); tome = setTimeout(function () { v = 0; H.removeAttribute('data-ikioi'); }, 200);
  }
  addEventListener('scroll', function () { if (matsu) return; matsu = 1; requestAnimationFrame(function () { matsu = 0; oriru(); koeru(); ikioi(); }); }, { passive: true });
  oriru(); koeru(); if (KS.yomi) KS.yomi(function () { });

  // 目次の間隔＝節の本当の長さ
  addEventListener('load', function () {
    $$('.d-mokuji li').forEach(function (l) {
      var a = $('a', l), e = a && D.getElementById(decodeURIComponent((a.getAttribute('href') || '').replace(/^.*#/, '')));
      e = e && (e.closest('[data-setsu]') || e.parentElement); l.style.setProperty('--n', e ? Math.max(1, Math.round(e.offsetHeight / 100)) : 1);
    });
  });

  // 読んできた跡：足もとの道
  function ato() {
    if (!KS.yonda) return; var y = KS.yonda() || [];
    $$('.z-michi i').forEach(function (i) { i.classList.toggle('z-kita', y.indexOf(i.dataset.na) >= 0 && !i.classList.contains('z-ima')); });
  }
  ato(); D.addEventListener('ks:yonda', ato);

  // ── 絵（.e）── 止まる1.0秒前から入って、止まる
  // KE.hashiru(要素, 秒) もう一度走って止まる ／ KE.kaku(要素, 残り秒) 止まるまで、あと何秒の姿かを描く（0で、止まった姿）
  function yomu(E) {
    if (E.__v) return E.__v; var j = $('script', E); if (!j || !window.MICHI) return null;
    var x = JSON.parse(j.textContent); E.__v = x; x.T = MICHI.byou(x.m); return x;
  }
  function kaku(E, nokori) {
    var x = yomu(E); if (!x) return;
    var na = innerWidth < 760 ? 'sp' : 'pc', g = $('.e-' + na + ' g', E), me = x[na].me, t = x.T - nokori, tomatta = nokori <= 0;
    if (me.zoom && !tomatta) { var m2 = {}; for (var i in me) m2[i] = me[i]; m2.y = me.y - MICHI.nokori(x.m, t); me = m2; }
    var s = MICHI.egaku(x[na].hyou, me, tomatta ? undefined : t, x.ji);
    g.innerHTML = na === 'pc' && !x.na ? s : s.replace(/url\(#(g-michi|t[123])/g, 'url(#$1' + na + x.na);
  }
  function hashiru(E, byo) {
    var x = yomu(E), t0; if (!x) return; byo = Math.min(byo || 1, x.T); cancelAnimationFrame(E.__r);
    (function f(t) { t0 = t0 || t; var r = byo - (t - t0) / 1000; kaku(E, r); if (r > 0) E.__r = requestAnimationFrame(f); })(performance.now());
  }
  window.KE = { hashiru: hashiru, kaku: kaku };
  if (!window.__manual && ugoki() && !location.hash && scrollY < 40) $$('.d-atama .e').slice(0, 1).forEach(function (E) { hashiru(E, 1); });

  // ── お問い合わせの欄：書いた長さだけ、帯が伸びる ──
  $$('.f :is(input,textarea)').forEach(function (i) {
    var h = i.closest('.f-hako'); if (!h) return;
    var hakaru = function () { var m = i.value.trim().length, w = i.tagName === 'TEXTAREA' ? 240 : i.type === 'email' ? 24 : 12; h.style.setProperty('--kaita', m ? Math.min(1, m / w).toFixed(3) : 0); };
    i.addEventListener('input', hakaru); setTimeout(hakaru, 400);
  });

  // 開閉：開くとき、中身が道の先から入って止まる
  $$('details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      var c = d.open && $('summary', d).nextElementSibling;
      if (c && c.animate && ugoki()) c.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.333,.667,.667,1)' });
    });
  });
})();
