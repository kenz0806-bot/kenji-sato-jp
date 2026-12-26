/* 全ページに共通の動き：頭の縮み・全ページの絵巻・探す・窓の外の景色・切り替わりの向き
   ほかの台本からは window.MADO を使う。
     MADO.mawasu(fn)   毎コマの仕事を足す。fn(dt秒, 経った秒)。コマ送りはページに1本だけ
     MADO.k            景色の描画器（使えないときは null）
     MADO.okuru(px)    手前の層を px だけ流す（右へ正）。景色の全部が、距離に応じて動く
     MADO.v / mokuhyou いまの速さと、めざす速さ（手前の層。px/秒）。tau は、近づく遅さ（秒）
     MADO.jibun        true にすると、めざす速さを自分で決める（トップが使う）
     MADO.hajime       景色ができた直後に、1度だけ呼ばれる関数 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS || { ugoki: function () { return true; }, toki: function () {}, sagasu: function () { return Promise.resolve([]); } };
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var M = window.MADO = { k: null, v: 0, mokuhyou: 0, jibun: false, tau: .9, hiiteru: false };

  /* ── コマ送り（1本だけ） ── */
  var shigoto = [], mae = 0, keika = 0, ugoiteru = 0;
  M.mawasu = function (fn) { shigoto.push(fn); okosu(); };
  function susumu(dt) { keika += dt; for (var i = 0; i < shigoto.length; i++) shigoto[i](dt, keika); }
  function koma(t) {
    ugoiteru = 0; if (window.__manual || d.hidden) { mae = 0; return; }
    var dt = mae ? Math.min(.05, (t - mae) / 1000) : 1 / 60; mae = t; susumu(dt);
    ugoiteru = requestAnimationFrame(koma);
  }
  function okosu() { if (!ugoiteru && !window.__manual && !d.hidden) { mae = 0; ugoiteru = requestAnimationFrame(koma); } }
  d.addEventListener('visibilitychange', okosu);
  window.__tick = function (dt, n) { for (var i = 0; i < (n || 1); i++) susumu(dt || 1 / 60); };

  /* ── 頭：下へ読むと細くなり、上へ戻すと戻る ── */
  var y0 = 0;
  function atama() { var y = scrollY, s = y - y0; if (y < 80) root.removeAttribute('data-semai'); else if (s > 6) root.setAttribute('data-semai', ''); else if (s < -14) root.removeAttribute('data-semai'); if (Math.abs(s) > 6) y0 = y; }
  addEventListener('scroll', atama, { passive: true });

  /* ── 全ページの絵巻 ── */
  function emaki() {
    var E = $('[data-emaki]'), A = $$('[data-emaki-aku]'); if (!E || !A.length) return;
    var maki = $('[data-emaki-e]', E), L = $$('.e-maki a', E), toji = $('[data-emaki-toji]', E), yobi = null, hoka = ['.atama', 'main', '.ashi', '.skip'];
    A.forEach(function (a) { a.setAttribute('role', 'button'); a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'emaki'); });
    E.setAttribute('role', 'dialog'); E.setAttribute('aria-modal', 'true'); E.setAttribute('aria-label', '全ページ'); E.inert = true;
    function ima() { return L.filter(function (a) { return a.hasAttribute('aria-current'); })[0] || L[0]; }
    function mannaka(a, sugu) { var r = a.parentElement, m = maki.getBoundingClientRect(), q = r.getBoundingClientRect(); maki.scrollBy({ left: q.left + q.width / 2 - m.left - m.width / 2, behavior: sugu || !KS.ugoki() ? 'instant' : 'smooth' }); }
    function eranda(a) { L.forEach(function (x) { x.tabIndex = x === a ? 0 : -1; }); }
    function aku() {
      yobi = d.activeElement; if (!maki.dataset.e) { maki.dataset.e = '1'; $('ol', maki).style.setProperty('--emaki', 'none'); $('ol', maki).style.backgroundImage = 'url(img/emaki.webp)'; }
      E.inert = false; E.setAttribute('data-aki', ''); root.setAttribute('data-emaki', ''); hoka.forEach(function (s) { var x = $(s); if (x) x.inert = true; });
      A.forEach(function (a) { a.setAttribute('aria-expanded', 'true'); }); eranda(ima()); mannaka(ima(), true); toji.focus({ preventScroll: true });
    }
    function tojiru(modosu) {
      E.removeAttribute('data-aki'); E.inert = true; root.removeAttribute('data-emaki'); hoka.forEach(function (s) { var x = $(s); if (x) x.inert = false; });
      A.forEach(function (a) { a.setAttribute('aria-expanded', 'false'); }); if (modosu !== false && yobi && yobi.focus) yobi.focus({ preventScroll: true });
    }
    A.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); aku(); }); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); aku(); } }); });
    toji.addEventListener('click', function () { tojiru(); });
    E.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); tojiru(); } });
    E.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) tojiru(false); });
    // 左の矢印で西（次）へ、右の矢印で東（前）へ
    maki.addEventListener('keydown', function (e) {
      var i = L.indexOf(d.activeElement); if (i < 0) return;
      var j = e.key === 'ArrowLeft' ? i + 1 : e.key === 'ArrowRight' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : i; if (j === i || !L[j]) return;
      e.preventDefault(); eranda(L[j]); L[j].focus({ preventScroll: true }); mannaka(L[j]);
    });
    // マウスでは、つかんで引ける。離すと、少し滑って止まる
    var x0 = 0, v = 0, t0 = 0, hiki = 0, tsukami = false;
    maki.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; tsukami = true; x0 = e.clientX; hiki = 0; v = 0; t0 = e.timeStamp; });
    addEventListener('pointermove', function (e) { if (!tsukami) return; var dx = e.clientX - x0, dt = Math.max(1, e.timeStamp - t0); x0 = e.clientX; t0 = e.timeStamp; hiki += Math.abs(dx); v = v * .6 + dx / dt * .4; maki.scrollLeft -= dx; });
    addEventListener('pointerup', function () { if (!tsukami) return; tsukami = false; if (Math.abs(v) > .05 && KS.ugoki()) (function suberu() { if (tsukami || Math.abs(v) < .02) return; maki.scrollLeft -= v * 16; v *= .95; requestAnimationFrame(suberu); })(); });
    maki.addEventListener('click', function (e) { if (hiki > 6) { e.preventDefault(); e.stopPropagation(); } hiki = 0; }, true);
    maki.addEventListener('dragstart', function (e) { e.preventDefault(); });
    M.emaki = { aku: aku, tojiru: tojiru };
  }

  /* ── 探す ── */
  function sagasu() {
    $$('[data-sagasu]').forEach(function (f) {
      var i = $('input', f), u = $('[data-kekka]', f), ban = 0, machi = 0; if (!i || !u) return;
      function kaku() {
        var q = i.value.trim(), n = ++ban; if (!q) { u.textContent = ''; return; }
        KS.sagasu(q, 8).then(function (R) {
          if (n !== ban) return; u.textContent = '';
          if (!R.length) { var p = d.createElement('li'); p.textContent = '「' + q + '」は、見つかりませんでした。'; p.style.padding = '12px 2px'; u.appendChild(p); return; }
          R.forEach(function (r) { var l = d.createElement('li'), a = d.createElement('a'), s = d.createElement('strong'), m = d.createElement('small'); a.href = r.href; s.textContent = r.setsu && r.setsu !== r.dai ? r.dai + '　' + r.setsu : r.dai; m.textContent = r.nuki; a.appendChild(s); a.appendChild(m); l.appendChild(a); u.appendChild(l); });
        }, function () { u.textContent = ''; });
      }
      i.addEventListener('input', function () { clearTimeout(machi); machi = setTimeout(kaku, 140); });
      f.addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', u); if (a) a.click(); else kaku(); });
      f.addEventListener('keydown', function (e) { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; var L = [i].concat($$('a', u)), n = L.indexOf(d.activeElement); if (n < 0) return; var m = L[n + (e.key === 'ArrowDown' ? 1 : -1)]; if (m) { e.preventDefault(); m.focus(); } });
    });
  }

  /* ── 窓の外の景色 ── */
  function keshiki() {
    var S = $('[data-soto]'), J = $('#keshiki-atai'), atai = {};
    function nashi() { root.setAttribute('data-keshiki', 'nashi'); window.__ready = true; }            // 描けないときは、絵のまま
    if (!S || !J || !window.KESHIKI) return nashi();
    try { atai = JSON.parse(J.textContent); } catch (e) { return nashi(); }
    M.atai = atai; if (!KS.ugoki()) (M.o = M.o || {}).kakari = 0;
    var k = M.k = window.KESHIKI.hajimeru(S, atai, M.o || {}); if (!k) return nashi();
    M.okuru = function (px) { k.nagare += px; };
    if (M.hajime) M.hajime(k);
    // 窓は、横に引ける。離すと、重さで長く滑って止まる
    d.addEventListener('pointerdown', function (e) {
      if (e.button || !e.target.closest('.mado,.sukima') || e.target.closest('a,button,input,textarea,label') || !KS.ugoki()) return;
      var x0 = e.clientX, y1 = e.clientY, t0 = e.timeStamp, v = 0, kimeta = 0, id = e.pointerId;
      function ugoku(e) {
        if (e.pointerId !== id) return; var dx = e.clientX - x0;
        if (!kimeta) { if (Math.abs(dx) < 5 && Math.abs(e.clientY - y1) < 5) return; if (Math.abs(dx) < Math.abs(e.clientY - y1)) return hanasu(e); kimeta = 1; M.hiiteru = true; root.setAttribute('data-hiki', ''); }
        var dt = Math.max(4, e.timeStamp - t0); x0 = e.clientX; t0 = e.timeStamp; v = v * .7 + dx / dt * 1000 * .3; M.okuru(dx); M.v = 0; okosu();
      }
      function hanasu(e) { if (e.pointerId !== id) return; removeEventListener('pointermove', ugoku); removeEventListener('pointerup', hanasu); removeEventListener('pointercancel', hanasu); if (kimeta) { M.v = Math.max(-2400, Math.min(2400, e.timeStamp - t0 > 90 ? 0 : v)); M.tau = 1.5; M.hiiteru = false; root.removeAttribute('data-hiki'); } }
      addEventListener('pointermove', ugoku); addEventListener('pointerup', hanasu); addEventListener('pointercancel', hanasu);
    });
    var toki = 12;
    M.mawasu(function (dt) {
      if (KS.ugoki()) {
        toki += dt; if (!M.jibun) M.mokuhyou = scrollY < innerHeight * .1 ? 34 : 0;                       // 頭の窓は、静かに流れ続ける。読み始めると止まる
        if (!M.hiiteru) { M.v = M.mokuhyou + (M.v - M.mokuhyou) * Math.exp(-dt / M.tau); if (Math.abs(M.v) < .05) M.v = 0; k.nagare += M.v * dt; }
      } else M.v = 0;
      k.tick(dt, toki);
    });
    d.addEventListener('ks:ugoki', function () { k.kakari = KS.ugoki() ? .42 : 0; k.kakinaosu(); okosu(); });
    var haba = innerWidth, takasa = innerHeight; addEventListener('resize', function () { if (innerWidth === haba && Math.abs(innerHeight - takasa) < 120) return k.madoHakaru(); haba = innerWidth; takasa = innerHeight; k.resize(); });
    if (window.ResizeObserver) new ResizeObserver(function () { k.madoHakaru(); k.kakinaosu(); }).observe(d.body);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { k.madoHakaru(); k.kakinaosu(); });
    S.setAttribute('data-ugoku', ''); root.setAttribute('data-keshiki', 'aru'); window.__ready = true;
  }

  /* ── 相談の入口は、同じ画面に2つ出さない ── 本文の側に見えている間、頭の「お問い合わせ」は隠す */
  function iriguchi() {
    var L = $$('main a[href^="contact.html"].oshi, main [data-toi], main .f-okuru, main .d-cta a[href^="contact.html"]'), mieru = []; if (!L.length || !window.IntersectionObserver) return;
    var o = new IntersectionObserver(function (E) { E.forEach(function (e) { mieru = mieru.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) mieru.push(e.target); }); if (mieru.length) root.setAttribute('data-tana', 'mieru'); else root.removeAttribute('data-tana'); }, { rootMargin: '-60px 0px 0px' });
    L.forEach(function (x) { o.observe(x); });
  }

  /* ── 切り替わりの向き ── 絵巻で西へ行くときは右へ、東へ戻るときは左へ流れる */
  addEventListener('pageswap', function (e) { if (e.viewTransition && M.atai) KS.toki('ban', String(M.atai.no)); });
  addEventListener('pagereveal', function (e) { if (!e.viewTransition) return; var b = KS.toki('ban'), J = $('#keshiki-atai'); try { if (b && J && +b > JSON.parse(J.textContent).no) e.viewTransition.types.add('higashi'); } catch (x) { /* 向きが分からなくても困らない */ } });

  // 文字を先に出し、そのあとで景色を起こす
  function ato(f) { var zumi = false; function g() { if (!zumi) { zumi = true; f(); } } requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(g, 0); }); }); setTimeout(g, 900); }
  d.addEventListener('DOMContentLoaded', function () { emaki(); sagasu(); atama(); iriguchi(); ato(keshiki); });
})();
