/* 13　全ページ共通の動き。頭／メニューと探す／面の幕／映し（重ねる場所）／切り替わり
   ほかの js からは window.KASANE を使う。使い方は kata/kimari.md */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var KASANE = window.KASANE = {};

  /* ── コマ送り：ページに1本だけ。f(dt, 実際にたった秒) が false を返すまで呼ぶ ── */
  var ugoku = [], mae = 0, raf = 0;
  function susumu(dt, hon) { var L = ugoku; ugoku = []; L = L.filter(function (f) { return f(dt, hon === undefined ? dt : hon) !== false; }); ugoku = L.concat(ugoku.filter(function (f) { return L.indexOf(f) < 0; })); }
  function koma(t) { raf = 0; var hon = Math.max(.001, (t - mae) / 1000), dt = Math.min(.05, hon); mae = t; if (!window.__manual) susumu(dt, hon); if (ugoku.length) raf = requestAnimationFrame(koma); }
  KASANE.koma = function (f) { if (ugoku.indexOf(f) < 0) ugoku.push(f); if (!raf) { mae = performance.now(); raf = requestAnimationFrame(koma); } };
  KASANE.susumeru = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumu(dt || 1 / 60); };

  /* ── ばね：x を saki へ。始まりは速く、止まり際は長い ── */
  KASANE.bane = function (x, kaku, o) {
    var b = { x: x, v: 0, saki: x, kata: (o && o.kata) || 120, buru: (o && o.buru) || 19 }, on = false;
    function step(dt, hon) {
      dt = Math.min(.25, hon || dt);   // 遅い機械でも、合うまでの時間は同じにする
      for (var i = 0, n = Math.max(1, Math.ceil(dt / .009)), h = dt / n; i < n; i++) { b.v += ((b.saki - b.x) * b.kata - b.v * b.buru) * h; b.x += b.v * h; }
      if (Math.abs(b.saki - b.x) < .0008 && Math.abs(b.v) < .004) { b.x = b.saki; b.v = 0; on = false; kaku(b.x, true); return false; }
      kaku(b.x, false);
    }
    b.he = function (s) { b.saki = s; if (!KS.ugoki()) { b.x = s; b.v = 0; kaku(s, true); return; } if (!on) { on = true; KASANE.koma(step); } };   // 向かわせる
    b.ni = function (x1) { b.x = b.saki = x1; b.v = 0; kaku(x1, false); };                                                                             // その場に置く（指についてくる時）
    return b;
  };

  /* ── 幕：左から緑、右から紅紫。重なったまん中から白くなる ── */
  KASANE.maku = function (men, o) {
    if (!men || !KS.ugoki() || !men.animate) return Promise.resolve();
    var g = d.createElement('i'), m = d.createElement('i'), t = { duration: (o && o.toki) || 640, delay: (o && o.okure) || 0, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' };
    g.className = 'maku g'; m.className = 'maku m'; g.setAttribute('aria-hidden', 'true'); m.setAttribute('aria-hidden', 'true'); men.appendChild(g); men.appendChild(m);
    var k = [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }]; g.animate(k, t);
    return m.animate(k, t).finished.catch(function () {}).then(function () { g.remove(); m.remove(); });
  };
  function men() {
    var S = $$('.d-hon > .s2, .d-kanren, [data-maku]'); if (!('IntersectionObserver' in window) || !S.length) return;
    var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); if (e.boundingClientRect.top > innerHeight * .35) KASANE.maku(e.target); }); }, { rootMargin: '0px 0px -14% 0px' });
    S.forEach(function (s) { if (s.getBoundingClientRect().top > innerHeight * .9) io.observe(s); });
  }

  /* ── 頭：縮み方と、お問い合わせの扉の消灯（同じ画面に2つ出さない） ── */
  function atama() {
    var kesu = $('.atama [data-kesu-toki]'), chiji = null;
    function hakaru() { var c = scrollY > (innerWidth < 1000 ? 28 : 64); if (c !== chiji) { chiji = c; root.classList.toggle('chijimu', c); } }
    addEventListener('scroll', hakaru, { passive: true }); addEventListener('resize', hakaru); hakaru();
    if (!kesu || !('IntersectionObserver' in window)) return;
    var mieru = new Set(), yomu = false, maeY = scrollY, tamari = 0, sp = matchMedia('(max-width: 999px)');
    function akari() { kesu.toggleAttribute('data-kesu', mieru.size > 0 || yomu && sp.matches); }
    // スマホでは、読み進めている間は字の上にかからないよう消え、少し戻すと出る
    addEventListener('scroll', function () { var y = scrollY, v = y - maeY; maeY = y; tamari = v * tamari < 0 ? v : tamari + v; if (tamari > 40 && y > 120) yomu = true; else if (tamari < -18 || y < 60) yomu = false; akari(); }, { passive: true });
    var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) mieru.add(e.target); else mieru.delete(e.target); }); akari(); });
    $$('[data-soudan], .d-cta, .r-ask, .r-cta, #askForm, .ashi').forEach(function (x) { io.observe(x); });
  }

  /* ── 題の印（タブの絵）：読み進むほど、2つの光が寄って、白が広がる ── */
  function shirushi() {
    var l = $('link[rel="icon"]'), mae = 0; if (!l || !KS.yomi) return;
    KS.yomi(function (y) {
      var n = Math.round(y.wariai * 8); if (n === mae) return; mae = n; var x = 5 * n / 8, t = 2 * n / 8, r = function (a, b, w, h, c) { return '<rect x="' + a + '" y="' + b + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; };
      l.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">' + r(0, 0, 36, 36, '#1f2f58') + r(3 + x, 4 + t, 20, 24, '#78d5cf') + r(13 - x, 8 - t, 20, 24, '#f7a3b4') + r(13 - x, 8 - t, 10 + 2 * x, 20 + 2 * t, '#fdfdfd') + '</svg>');
    });
  }

  /* ── メニューと探す ── */
  function menyu() {
    var M = $('#menyu'), B = $('.atama-menyu'); if (!M || !B) return;
    var ran = $('#sagasu-ran', M), kekka = $('.sagasu-kekka', M), na = $('span', B), moto = na.textContent, aki = false, okure = 0;
    var soto = $$('main, .ashi, .atama-nav, .atama-na, .atama .tobira, .skip');
    M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); M.inert = true;
    function hiraku(on, sagasu) {
      if (on === aki) return; aki = on; root.classList.toggle('menyu-aki', on); B.setAttribute('aria-expanded', String(on)); na.textContent = on ? '閉じる' : moto; M.inert = !on;
      soto.forEach(function (x) { x.inert = on; });
      if (on && (sagasu || matchMedia('(hover: hover)').matches)) setTimeout(function () { ran.focus({ preventScroll: true }); }, 60);
      if (!on) { B.focus({ preventScroll: true }); if (ran.value) { ran.value = ''; sagasite(); } }
    }
    B.addEventListener('click', function () { hiraku(!aki); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && aki) { e.preventDefault(); if (ran.value) { ran.value = ''; sagasite(); ran.focus(); } else hiraku(false); }
      else if (e.key === '/' && !aki && !/^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); hiraku(true, true); }
      else if (e.key === 'Tab' && aki) {   // メニューの中と「閉じる」だけを回る
        var L = [B].concat($$('a[href], button, input', M).filter(function (x) { return x.offsetParent !== null; })), i = L.indexOf(d.activeElement);
        if (i < 0) return; e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus();
      }
    });
    addEventListener('pageshow', function (e) { if (e.persisted) hiraku(false); });
    M.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('data-p') === KS.koko && a.hash) hiraku(false); });

    function sagasite() {
      var q = ran.value.trim(); clearTimeout(okure);
      if (!q) { M.removeAttribute('data-sagashi'); kekka.hidden = true; kekka.textContent = ''; $$('.atari', M).forEach(function (x) { x.classList.remove('atari'); }); return; }
      okure = setTimeout(function () {
        KS.sagasu(q, 40).then(function (R) {
          if (ran.value.trim() !== q) return; var P = {}; R.forEach(function (r) { P[r.na] = 1; });
          M.setAttribute('data-sagashi', ''); $$('.menyu-kumi a[data-p]', M).forEach(function (a) { a.parentNode.classList.toggle('atari', !!P[a.getAttribute('data-p')]); });
          kekka.hidden = false; kekka.textContent = '';
          var s = d.createElement('p'); s.setAttribute('role', 'status'); s.textContent = R.length ? '「' + q + '」がある所' : '「' + q + '」は見つかりませんでした。'; kekka.appendChild(s);
          if (!R.length) return; var ol = d.createElement('ol');
          R.slice(0, 5).forEach(function (r) { var li = d.createElement('li'), a = d.createElement('a'), b = d.createElement('b'), t = d.createElement('small'); a.href = r.href; a.setAttribute('data-p', r.na); b.textContent = r.setsu; t.textContent = r.dai + (r.nuki ? '　' + r.nuki : ''); a.appendChild(b); a.appendChild(t); li.appendChild(a); ol.appendChild(li); });
          kekka.appendChild(ol); KS.shirushi();
        }, function () { kekka.hidden = false; kekka.textContent = '下の一覧からお選びください。'; });
      }, 140);
    }
    ran.addEventListener('input', sagasite);
    $('.sagasu', M).addEventListener('submit', function (e) { e.preventDefault(); var a = $('.sagasu-kekka a', M); if (a) a.focus(); });
  }

  /* ── 映し：2枚の光をつかんで重ねる場所 ──
     <div class="utsushi" data-utsushi> の中に .u-gyo > .g/.m。ボタンは [data-u-kasaneru]
     返るもの：{ el, he(0〜1), ima(), kasaneru(true/false) }。0 で重なる、1 で離れる */
  KASANE.utsushi = function (el, o) {
    o = o || {}; if (el.KASANE) return el.KASANE;
    var tsukami = null, B = $$('[data-u-kasaneru]', el.parentNode).concat($$('[data-u-kasaneru]', el)).filter(function (b, i, a) { return a.indexOf(b) === i; });
    function kaku(x, tomatta) {
      el.style.setProperty('--hanare', x.toFixed(4)); var k = x < .02; if (k !== el.hasAttribute('data-kasanatta')) { el.toggleAttribute('data-kasanatta', k); B.forEach(function (b) { var s = b.getAttribute('data-u-kasaneru').split('|'); if (s.length > 1) b.textContent = k ? s[1] : s[0]; else b.setAttribute('aria-pressed', String(k)); }); }
      if (o.kawatta) o.kawatta(x, !!tomatta);
    }
    var x0 = o.saisho === undefined ? +(el.getAttribute('data-hajime') || 1) : o.saisho, b = KASANE.bane(x0, kaku, o.bane);
    function haba() { var g = $('.u-gyo', el), c = g && $('.g, .m', g); return Math.max(48, o.haba ? o.haba() : !g ? el.clientWidth * .4 : el.classList.contains('tomaru') ? g.clientWidth / 2 : (g.clientWidth - (c ? c.offsetWidth : 0)) / 2); }
    el.addEventListener('pointerdown', function (e) {
      if (e.button || e.target.closest('a, button, input, textarea')) return; var r = el.getBoundingClientRect(), t = e.target.closest('.m, .g');
      tsukami = { x: e.clientX, x0: b.x, muki: o.muki || (t ? (t.classList.contains('m') ? 1 : -1) : e.clientX > r.left + r.width / 2 ? 1 : -1), w: haba(), ugoita: 0, t: e.timeStamp, v: 0, mae: e.clientX, id: e.pointerId };
    });
    el.addEventListener('pointermove', function (e) {
      if (!tsukami || e.pointerId !== tsukami.id) return; var dx = e.clientX - tsukami.x; if (!tsukami.ugoita && Math.abs(dx) < 5) return;
      if (!tsukami.ugoita) { tsukami.ugoita = 1; try { el.setPointerCapture(e.pointerId); } catch (er) { /* 取れなくても動く */ } el.setAttribute('data-tsukami', ''); }
      var x = tsukami.x0 + dx * tsukami.muki / tsukami.w; tsukami.v = (e.clientX - tsukami.mae) * tsukami.muki / tsukami.w; tsukami.mae = e.clientX;
      if (x < 0) x = x * .18; if (x > 1) x = 1 + (x - 1) * .18; if (x > 0 && x < .09) x *= x / .09;   // 端は重く、合う手前で吸い付く
      b.ni(x);
    });
    function hanasu(e) { if (!tsukami || e.pointerId !== tsukami.id) return; var t = tsukami; tsukami = null; el.removeAttribute('data-tsukami'); if (!t.ugoita) { if (e.type === 'pointerup' && o.tataku !== false) b.he(b.saki > .5 ? 0 : 1); return; } b.he(b.x + t.v * 6 < (t.x0 > .5 ? .72 : .28) ? 0 : 1); }
    el.addEventListener('pointerup', hanasu); el.addEventListener('pointercancel', hanasu);
    B.forEach(function (x) {
      x.hidden = false; x.addEventListener('click', function () { b.he(b.saki > .5 ? 0 : 1); });
      x.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); b.he(Math.min(1, Math.max(0, b.saki + (e.key === 'ArrowLeft' ? -.2 : .2)))); } });
    });
    kaku(x0, true); if (x0 < .02) { el.removeAttribute('data-kasanatta'); kaku(0, true); }
    if (el.hasAttribute('data-jidou') && 'IntersectionObserver' in window) {   // 初めて見えたとき、1度だけ重なる
      var io = new IntersectionObserver(function (E) { if (E.some(function (e) { return e.isIntersecting; })) { io.disconnect(); setTimeout(function () { if (!tsukami && b.saki === x0) b.he(0); }, 420); } }, { threshold: .55 }); io.observe(el);
    }
    return el.KASANE = { el: el, he: b.he, ni: b.ni, ima: function () { return b.x; }, kasaneru: function (on) { b.he(on ? 0 : 1); } };
  };

  /* ── 切り替わり：動きを止めているときは、すぐ替える ── */
  function ukeru(v) { ['ready', 'finished', 'updateCallbackDone'].forEach(function (k) { if (v[k] && v[k].catch) v[k].catch(function () { /* 切り替わりが途中でやめになっても、ページはそのまま替わる */ }); }); }
  addEventListener('pageswap', function (e) { if (!e.viewTransition) return; ukeru(e.viewTransition); if (!KS.ugoki()) e.viewTransition.skipTransition(); });
  addEventListener('pagereveal', function (e) { if (e.viewTransition) ukeru(e.viewTransition); });

  function hajime() {
    atama(); shirushi(); menyu(); men(); $$('[data-utsushi]').forEach(function (x) { KASANE.utsushi(x); });
    var f = $('#askForm'); if (f && !f.hasAttribute('data-tsunaida')) { f.setAttribute('data-tsunaida', ''); KS.fomu(f, {}); }   // 自分でつなぐ js は、先に data-tsunaida を付ける
    window.__tick = window.__tick || function (dt, n) { KASANE.susumeru(dt, n); };
    if (!$('#hikari')) (d.fonts && d.fonts.ready || Promise.resolve()).then(function () { window.__ready = true; });   // トップは top.js が立てる
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else setTimeout(hajime, 0);
})();
