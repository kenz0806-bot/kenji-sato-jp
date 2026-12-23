/* 全ページの動き：頭、メニュー、探す、右の端の輪、節の終わりの「。」、質問、表、相談の欄、切り替わり */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, U = window.URUSHI, KIHON = window.KIHON = {};
  function $(s, x) { return (x || d).querySelector(s); }
  function $$(s, x) { return [].slice.call((x || d).querySelectorAll(s)); }
  function tsukuru(tag, cls, naka) { var e = d.createElement(tag); if (cls) e.className = cls; if (naka !== undefined) e.textContent = naka; return e; }
  function hasami(x, a, b) { return x < a ? a : x > b ? b : x; }

  // ── 頭の問い ───────────────────────────────
  var toiEl = $('[data-toi]'), e = toiEl ? toiEl.getAttribute('data-toi') : null;       // このページの漆の絵の名前
  KIHON.e = e; KIHON.toi = toiEl ? new U.Toi(toiEl) : null;
  d.addEventListener('ks:ugoki', function (x) { if (!x.detail && KIHON.toi) KIHON.toi.osameru(); });
  // 題の横の小さな印も、答えが出るまでは「？」
  var shirushi = $('link[rel="icon"]'); if (shirushi && KIHON.toi && !KIHON.toi.owatta) {
    var moto = shirushi.href; shirushi.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#E8DDC0"/><g fill="none" stroke="#1C110E" stroke-linecap="round" stroke-width="9.5"><path d="M21 24.5C21 17 26 13 32 13s11.500 4 11.500 10.500c0 8-11 8.500-11 18"/><path d="M32.300 53v.1"/></g></svg>');
    toiEl.addEventListener('toi:owari', function () { shirushi.href = moto; }, { once: true });
  }

  // ── 頭：下へ送ると引っこみ、戻すと出る ─────────────────────
  var mae = scrollY, tamari = 0;
  function atama() {
    var y = scrollY, s = y - mae; mae = y; tamari = s * tamari < 0 ? s : tamari + s;
    root.toggleAttribute('data-okutta', y > 12);
    if (y < 120) root.removeAttribute('data-kudari'); else if (tamari > 40) root.setAttribute('data-kudari', ''); else if (tamari < -26) root.removeAttribute('data-kudari');
  }
  addEventListener('scroll', atama, { passive: true }); atama();
  var at = $('.atama'); if (at) at.addEventListener('focusin', function () { root.removeAttribute('data-kudari'); });
  // 本文の「お問い合わせ」が見えている間は、頭のほうを引っこめる
  if (window.IntersectionObserver && $('.a-ask')) {
    var mieru = new Set(), io1 = new IntersectionObserver(function (E) { E.forEach(function (x) { if (x.isIntersecting) mieru.add(x.target); else mieru.delete(x.target); }); root.toggleAttribute('data-ask-aru', mieru.size > 0); });
    $$('main a[href^="contact.html"]').forEach(function (a) { io1.observe(a); });
  }

  // ── メニュー ────────────────────────────────
  var btn = $('#menyuBtn'), men = $('#menyu'), aite = $$('main, .ashi, .skip'), hiraita = false;
  if (btn && men) {
    btn.setAttribute('role', 'button'); btn.setAttribute('aria-controls', 'menyu'); btn.setAttribute('aria-expanded', 'false'); men.inert = true;
    var tb = $('.tsubu', btn), moji = btn.firstChild;
    var ugokasu = KIHON.menyu = function (on, kara) {
      if (on === hiraita) return; hiraita = on; var r = tb.getBoundingClientRect(); men.style.setProperty('--mx', (r.left + r.width * .47).toFixed(0) + 'px'); men.style.setProperty('--my', (r.top + r.height * .43).toFixed(0) + 'px');
      root.toggleAttribute('data-menyu', on); btn.setAttribute('aria-expanded', String(on)); tb.toggleAttribute('data-toji', on); moji.data = on ? '閉じる' : 'メニュー'; men.inert = !on; aite.forEach(function (x) { x.inert = on; });
      if (on) { men.scrollTop = 0; if (kara === 'kagi') { var i = $('#sg-ran'); setTimeout(function () { if (hiraita && i) i.focus({ preventScroll: true }); }, 60); } } else if (kara !== 'iku') btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', function (x) { x.preventDefault(); ugokasu(!hiraita, x.detail === 0 ? 'kagi' : 'yubi'); });
    btn.addEventListener('keydown', function (x) { if (x.key === ' ') { x.preventDefault(); ugokasu(!hiraita, 'kagi'); } });
    d.addEventListener('keydown', function (x) { if (x.key === 'Escape' && hiraita) ugokasu(false); if (x.key === '/' && !hiraita && !/^(INPUT|TEXTAREA)$/.test((d.activeElement || {}).tagName || '')) { x.preventDefault(); root.removeAttribute('data-kudari'); ugokasu(true, 'kagi'); } });
    men.addEventListener('click', function (x) { var a = x.target.closest('a'); if (a && a.pathname === location.pathname) ugokasu(false, 'iku'); });
    addEventListener('pageshow', function (x) { if (x.persisted && hiraita) ugokasu(false, 'iku'); });
  }

  // ── 探す ────────────────────────────────
  var ran = $('#sg-ran'), kekka = $('#sg-kekka'), form = $('#sagasu'), tokei = 0, ima = '';
  function irodoru(el, s, go) { // 探した言葉だけ、溜色にする
    var n = KS.narasu(s), g = go.map(KS.narasu).filter(Boolean), i = 0; while (i < s.length) { var hit = null; g.forEach(function (k) { if (n.substr(i, k.length) === k && (!hit || k.length > hit.length)) hit = k; }); if (hit) { el.appendChild(tsukuru('mark', '', s.substr(i, hit.length))); i += hit.length; } else { var j = i; do j++; while (j < s.length && !g.some(function (k) { return n.substr(j, k.length) === k; })); el.append(s.slice(i, j)); i = j; } }
  }
  function sagasu(v) {
    v = String(v || '').trim(); ima = v; root.toggleAttribute('data-sagashi', !!v); if (!v) { kekka.textContent = ''; return Promise.resolve(); }
    return KS.sagasu(v, 14).then(function (R) {
      if (v !== ima) return; kekka.textContent = ''; var go = v.split(/[\s\u3000、。]+/);
      if (!R.length) { var p = tsukuru('p', '', 'この言葉のあるページは、見つかりませんでした。'), a = tsukuru('a', '', 'お問い合わせ'); a.href = 'contact.html'; p.append('言葉を短くするか、', a, 'からお尋ねください。'); kekka.appendChild(p); return; }
      R.forEach(function (r) {
        var a = tsukuru('a'), t = tsukuru('span', 'sg-dai'), n = tsukuru('span', 'sg-nuki'); a.href = r.href; a.setAttribute('data-p', r.na); irodoru(t, r.setsu, go); irodoru(n, (r.dai !== r.setsu ? r.dai + '　' : '') + r.nuki, go); a.append(t, n); kekka.appendChild(a);
      });
    }, function () { kekka.textContent = 'いまは探せませんでした。下の一覧からお選びください。'; root.removeAttribute('data-sagashi'); });
  }
  if (form) {
    ran.addEventListener('input', function (x) { if (x.isComposing) return; clearTimeout(tokei); tokei = setTimeout(function () { sagasu(ran.value); }, 130); });
    ran.addEventListener('compositionend', function () { sagasu(ran.value); });
    form.addEventListener('submit', function (x) { x.preventDefault(); sagasu(ran.value).then(function () { var a = $('a', kekka); if (a) a.focus(); }); });
    $$('.sg-rei button', form).forEach(function (b) { b.addEventListener('click', function () { ran.value = b.textContent; sagasu(ran.value); }); });
  }

  // ── 右の端の輪：読むほど閉じる ───────────────────────
  var wa = $$('.d-mokuji a').map(function (a) { return { a: a, w: $('.wa', a), s: d.getElementById(decodeURIComponent(a.hash.slice(1))) }; }).filter(function (x) { return x.s && x.w; });
  if (wa.length) KS.yomi(function () {
    var H = innerHeight, soko = scrollY + H > root.scrollHeight - 6;
    wa.forEach(function (x) { var r = x.s.getBoundingClientRect(), w = soko ? 1 : hasami((H * .66 - r.top) / Math.max(1, r.height), 0, 1), o = w >= 1; if (o !== x.o) { x.o = o; x.a.toggleAttribute('data-owatta', o); } if (!o) x.w.style.setProperty('--w', String(Math.round(62 + w * 32))); });
  });

  // ── 節の終わりの「。」 ─────────────────────────
  var M = KIHON.maru = []; function mou() { return U.ugoki(); }
  if (e) {
    // 見える所まで来たら閉じる。飛ばして通り過ぎたものは、閉じた姿にしておく
    var kuru = function () { var H = innerHeight; M.forEach(function (m) { if (m.toji) return; var r = m.el.getBoundingClientRect(); if (r.top + r.height * .9 > H * .84) return; if (r.bottom > 0 && mou()) m.tojiru(); else { m.toji = true; m.mono.susumeru(1); } }); };
    var tsugi = function () { if (!mou()) return; $$('.maru:not([data-soto])').forEach(function (el) { el.__maru = new U.Maru(el, e, KIHON.toi && KIHON.toi.ookii); M.push(el.__maru); }); KS.yomi(kuru); };
    if (d.readyState === 'complete') setTimeout(tsugi, 200); else addEventListener('load', function () { setTimeout(tsugi, 200); });
  }

  // ── 終わりの「。」：開けた問いのぶんだけ、大きくなる ──────────────
  var o = $('.maru-o'), aketa = new Set();
  function ookisa() { if (!o) return; o.style.removeProperty('--mo'); if (!aketa.size) return; var h = parseFloat(getComputedStyle(o).width), k = parseFloat(getComputedStyle(root).getPropertyValue('--k')) || 17, t = k * 4; o.style.setProperty('--mo', Math.min(innerWidth * .62, Math.sqrt(h * h + aketa.size * t * t)).toFixed(1) + 'px'); }
  $$('details.t').forEach(function (x) { x.addEventListener('toggle', function () { if (x.open) aketa.add(x); else aketa.delete(x); if (o) { o.style.transition = 'none'; ookisa(); void o.offsetWidth; o.style.transition = ''; } }); });
  // 次の問いに触れると、「。」がほどけて「？」に戻りかける
  var ts = $('.owari .d-tsugi a'); if (ts && o) {
    var hodoku = function (on) { var m = o.__maru; if (m && mou() && (m.toji || !on)) m.hodoku(on); };
    ts.addEventListener('pointerenter', function (x) { if (x.pointerType === 'mouse') hodoku(true); }); ts.addEventListener('pointerdown', function () { hodoku(true); }); ts.addEventListener('pointerleave', function () { hodoku(false); }); ts.addEventListener('focus', function () { if (ts.matches(':focus-visible')) hodoku(true); }); ts.addEventListener('blur', function () { hodoku(false); });
  }

  // ── 表：入りきらないときだけ、中で送れるようにする ─────────────
  var hyou = $$('.b-hyou'); function haba() { hyou.forEach(function (h) { var t = h.firstElementChild; h.removeAttribute('data-yoko'); if (innerWidth > 900 && t && t.scrollWidth > h.clientWidth + 2) h.setAttribute('data-yoko', ''); }); }
  if (hyou.length) { haba(); addEventListener('resize', haba); if (d.fonts && d.fonts.ready) d.fonts.ready.then(haba); }

  // ── 相談の欄：書くほど、輪が閉じる ───────────────────────
  var f = $('#askForm'); if (f) {
    var soko = $('.f-soko', f), okuru = $('.f-okuru', f), naka = okuru.innerHTML, m0 = null; KIHON.fomu = {};
    if (e && soko) { var w0 = tsukuru('span', 'f-wa'), c0 = d.createElement('canvas'); w0.setAttribute('aria-hidden', 'true'); w0.appendChild(c0); soko.insertBefore(w0, soko.firstChild); m0 = KIHON.fomu.mono = new U.Mono(c0, { na: e, t: .6 }); c0.addEventListener('pointerdown', function (x) { m0.fureru(x); }); }
    KS.fomu(f, {
      kawatta: function (s) {
        $$('input,textarea', f).forEach(function (x) { x.toggleAttribute('data-kaita', !!x.value); }); if (!m0) return;
        var v = s.atai, w = Math.min(1, v.message.trim().length / 40) * .45 + (v.name.trim() ? .2 : 0) + (/.+@.+\..+/.test(v.email) ? .35 : v.email ? .12 : 0), t = s.sorotta ? 1 : .6 + .26 * w; if (mou()) m0.ou(t); else m0.susumeru(t);
      },
      okurichuu: function (on) { okuru.innerHTML = on ? '送信しています' : naka; if (m0 && mou()) m0.ou(on ? .9 : 1); }
    });
  }

  // ── ページの切り替わり：終わりの「。」が、次のページの「？」へ動く ─────────
  addEventListener('pageswap', function (x) {
    if (!x.viewTransition) return; var k = $$('.maru-o, .a-seki').filter(function (m) { var r = m.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && getComputedStyle(m).visibility !== 'hidden'; })[0], u = $('.u');
    if (toiEl && toiEl.getAttribute('data-u') !== 'owari' && u && u.getBoundingClientRect().bottom > 0) return;
    if (u) u.style.viewTransitionName = 'none'; if (k) { k.style.viewTransitionName = 'maru'; KIHON.namae = k; }
  });
  addEventListener('pageshow', function (x) { if (x.persisted && KIHON.namae) { KIHON.namae.style.viewTransitionName = ''; KIHON.namae = null; } });
  // 行き先の「？」を、触れたときに先に読んでおく
  var yonda = {}; d.addEventListener('pointerover', function (x) { var a = x.target.closest && x.target.closest('a[data-p]'), n = a && a.getAttribute('data-p'); if (!n || yonda[n] || x.pointerType !== 'mouse') return; yonda[n] = 1; setTimeout(function () { if (a.matches(':hover')) { var l = d.createElement('link'); l.rel = 'prefetch'; l.as = 'document'; l.href = n + '.html'; d.head.appendChild(l); if (!/^(about|profile|candidate)$/.test(n)) new Image().src = 'img/toi-' + n + '.avif'; } else yonda[n] = 0; }, 90); });
})();
