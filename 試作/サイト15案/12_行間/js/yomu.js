/* 読む側の16ページの動き。行と行間だけを動かす */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, MA = window.MA;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); };
  function ugoki() { return !KS || KS.ugoki(); }
  function hosoi() { return innerWidth <= 820; }

  // ── 最初の画面。行間が開く ──
  // 黄の行間は、中の文が入る高さを先に測っておく
  function hakaruE() { $$('.e .ki,.zs .ki,.ik .ki').forEach(function (k) { var n = $('.ki-n', k); if (n && n.offsetHeight) k.style.setProperty('--mh', n.offsetHeight + 20 + 'px'); }); }
  addEventListener('resize', hakaruE);
  var BANE = getComputedStyle(root).getPropertyValue('--bane').trim(); try { new KeyframeEffect(null, null, { easing: BANE }); } catch (x) { BANE = 'cubic-bezier(.16,1,.3,1)'; }
  // 閉じた形から、変形だけで開く。L＝[要素, 高さが伸び縮みするか]。測るあいだだけ、閉じた形にする
  function hiraki(L, tojiru, modosu, ms) {
    var r = function () { return L.map(function (x) { var q = x[0].getBoundingClientRect(); return [q.top, q.height]; }); }, A, B, o = []; tojiru(); A = r(); modosu(); B = r();
    L.forEach(function (x, i) { var a = A[i], b = B[i]; if (!b[1]) return; var y = x[1] ? a[0] - b[0] : a[0] + a[1] / 2 - b[0] - b[1] / 2; x[0].style.transformOrigin = '0 0'; var m = x[0].animate([{ transform: 'translateY(' + y.toFixed(2) + 'px)' + (x[1] ? ' scaleY(' + Math.max(.001, a[1] / b[1]).toFixed(4) + ')' : '') }, { transform: 'none' }], { duration: ms || 800, easing: BANE, fill: 'backwards' }); m.pause(); o.push(m); });
    return o;
  }
  function hashi(el, o) { if (el.matches('.gy,.ki')) o.push([el, 1]); else if (!el.querySelector('.gy,.ki')) o.push([el, 0]); else $$(':scope>*', el).forEach(function (c) { hashi(c, o); }); return o; }
  function hajimeru(f) { var s = false, g = function () { if (!s) { s = true; f(); } }; if (d.readyState === 'complete') return g(); d.addEventListener('DOMContentLoaded', g); addEventListener('load', g); }
  // 書体と、壁の高さが決まったら始める（長くても1.4秒）
  function sorottara(f) { var s = false, g = function () { if (!s) { s = true; f(); } }; (d.fonts ? d.fonts.ready : Promise.resolve()).then(function () { setTimeout(g, 90); }); setTimeout(g, 1400); }
  hajimeru(function () { $$('.jn').forEach(function (x) { x.classList.add('mae'); }); sorottara(function () { $$('.tsumi').forEach(function (x) { x.classList.add('mae'); }); }); });
  $$('.e').forEach(function (e) {
    hajimeru(function () {
      hakaruE(); if (!ugoki()) { e.classList.add('mae', 'ak'); return; }
      var L = []; $$(':scope>:not(.y-dai)', e).forEach(function (c) { hashi(c, L); });
      var mina = function () { hakaruE(); return hiraki(L, function () { e.classList.add('toji'); }, function () { e.classList.remove('toji'); }); }, M = mina(), f = function () { if (!M) return; M.forEach(function (m) { m.cancel(); }); mina().forEach(function (m) { m.play(); }); M = null; e.classList.add('ak'); };
      e.classList.add('mae'); sorottara(f);
    });
    $$('[data-k]', e).forEach(function (a) { var k = a.getAttribute('data-k'), on = function (v) { return function () { $$('[data-k="' + k + '"]', e).forEach(function (b) { b.classList.toggle('tomo', v && b !== a); }); }; }; a.addEventListener('pointerenter', on(true)); a.addEventListener('pointerleave', on(false)); a.addEventListener('focus', on(true)); a.addEventListener('blur', on(false)); });
  });

  // ── 開け閉めの壁 ──
  // 閉じた行の高さの合計が、いちばん長い中身を開いたときと同じになるように、先に高さを取る。だから下の文は動かない
  var KABE = [];
  function Kabe(el) {
    var K = this; this.el = el; this.ima = -1; this.t = $$(':scope>.w-t', el).map(function (t, i) {
      var x = { t: t, s: $('.w-s', t), a: $('.w-a', t), o: $('.w-oku', t), b: 1 };
      x.s.addEventListener('click', function (e) { e.preventDefault(); K.hiraku(K.ima === i ? -1 : i, true); });
      x.s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') K.nozoku(i); }); x.s.addEventListener('pointerleave', function () { K.nozoku(-1); });
      x.t.addEventListener('toggle', function () { if (t.open && !x.jibun && K.ima !== i) K.hiraku(i); });
      return x;
    });
    this.noz = -1; this.hakaru(); KABE.push(this);
  }
  Kabe.prototype.hakaru = function () {
    var sp = hosoi(), K = this, n = this.t.length, mx = 0, W = this.el.clientWidth; if (!W) return; this.sp = sp; this.W = W; this.el.classList.remove('ugoku', 'aki');
    this.t.forEach(function (x) { x.jibun = true; x.t.open = true; x.a.style.height = ''; x.full = x.o.offsetHeight; mx = Math.max(mx, x.full); var ko = $$('.w-ko,.w-sub', x.s).reduce(function (a, e) { return a + e.offsetHeight; }, 0), dan = $$('.g', x.s).filter(function (g) { return g.getClientRects().length; }).map(function (g) { return g.viewBox.baseVal.height / 142; })[0] || 1; x.dan = dan; x.tojiru = (sp ? 40 : 58) * dan + (dan > 1 ? 0 : 6) + ko; x.min = 44; });
    var sm = 0, s0 = 0; this.t.forEach(function (x) { sm += x.min; s0 += x.tojiru; }); var iru = mx + sm + 46, T = Math.min(Math.max(s0, iru), s0 * (sp ? 1.7 : 5)); this.T = T; this.s0 = s0; this.oku();
    setTimeout(function () { K.el.classList.add('ugoku'); }, 30);
  };
  Kabe.prototype.oku = function () {
    var K = this, i = this.ima, n = this.t.length, h = [], a = [];
    if (i < 0) { var no = this.noz >= 0 ? 11 : 0; this.t.forEach(function (x, j) { h[j] = x.tojiru * (K.T - no) / K.s0; a[j] = j === K.noz ? no : 0; }); }
    else { var sm = 0; this.t.forEach(function (x, j) { if (j !== i) sm += x.min; }); var x = this.t[i], T = Math.max(this.T, x.full + sm + Math.min(x.tojiru * 1.1, 90)), am = T - x.full - sm, ima = Math.min(am, x.tojiru * 1.7), hoka = (am - ima) / Math.max(1, n - 1); this.t.forEach(function (y, j) { h[j] = j === i ? ima : y.min + hoka; a[j] = j === i ? x.full : 0; }); }
    this.el.classList.toggle('aki', i >= 0);
    this.t.forEach(function (x, j) { x.t.classList.toggle('ima', j === i); if (a[j] > 0) { x.jibun = true; x.t.open = true; } x.s.style.height = h[j].toFixed(2) + 'px'; x.a.style.height = a[j].toFixed(2) + 'px'; x.s.setAttribute('aria-expanded', String(j === i)); clearTimeout(x.m); if (!a[j]) x.m = setTimeout(function () { if (K.ima !== j && K.noz !== j) { x.t.open = false; setTimeout(function () { x.jibun = x.t.open; }, 60); } }, ugoki() ? 640 : 0); });
  };
  // 押した行が画面の外へ出てしまうときだけ、行を指の下に留める
  Kabe.prototype.hiraku = function (i, te) {
    var x = this.t[i], y0 = x ? x.s.getBoundingClientRect().top : 0, y1 = this.el.getBoundingClientRect().top; this.ima = i; this.noz = -1; if (i >= 0) hitotsu(this.el); this.oku(); if (!te || !x) return;
    this.t.slice(0, i).forEach(function (z) { y1 += parseFloat(z.s.style.height) + parseFloat(z.a.style.height); }); var ue = 76; $$('.gyo-hako').forEach(function (g) { var q = g.getBoundingClientRect(); if (q.top < innerHeight * .5) ue = Math.max(ue, q.bottom + 6); }); if (y1 > ue && y1 < innerHeight - 170) return;
    var t0 = performance.now(), f = function () { var s = x.s.getBoundingClientRect().top - y0; if (Math.abs(s) > .5) scrollBy({ top: s, behavior: 'instant' }); if (performance.now() - t0 < 720) requestAnimationFrame(f); }; f();
  };
  Kabe.prototype.nozoku = function (i) { if (this.ima >= 0) return; this.noz = i; this.oku(); };
  $$('[data-w]').forEach(function (e) { new Kabe(e); });

  // 壁は、1つ目を開けておく。閉じた黒い行だけが並ぶと、押せると分かりにくい。近くにほかの行間があれば閉じたまま、1つ目が長いときは明かりだけをもらす
  hajimeru(function () {
    var h = innerHeight, ki = $$('.ki,.ik-a,.sg-a').filter(function (e) { return !e.closest('.w') && e.offsetHeight; });
    KABE.forEach(function (K) {
      var r = K.el.getBoundingClientRect(), n = K.t.length, chikai = ki.some(function (e) { var q = e.getBoundingClientRect(); return q.bottom > r.top - h * .5 && q.top < r.bottom + h * .3; });
      if (K.ima >= 0 || chikai || r.top < h) return; ki.push(K.el); if (K.t[0].full + n * 44 < h * 1.05) K.hiraku(0); else { K.noz = 0; K.oku(); }
    });
  });

  // ── 行間の注 ──
  function chuHiraku(t, on) {
    var n = $('.chu-naka', t); if (!n || on === t.open && !t._ugoku) return;
    if (!ugoki()) { t.open = on; return; }
    var h0 = t.open ? n.offsetHeight : 0; if (on) { t.open = true; n.style.height = ''; } var h1 = on ? n.scrollHeight + 14 : 0; t._ugoku = true; n.style.transition = 'none'; n.style.height = h0 + 'px'; n.offsetHeight; n.style.transition = 'height .55s var(--bane),border-width .3s'; n.style.height = h1 + 'px';
    clearTimeout(t._m); t._m = setTimeout(function () { t._ugoku = false; n.style.height = n.style.transition = ''; if (!on) t.open = false; }, 570);
  }
  $$('.ch .chu').forEach(function (t) { $('summary', t).addEventListener('click', function (e) { e.preventDefault(); var on = !t.open; if (on) hitotsu(t); chuHiraku(t, on); }); });
  // 1つ開くと、画面の中で開いていた前の行間は閉じる
  function hitotsu(jibun) {
    $$('.ch .chu[open]').forEach(function (t) { if (t === jibun) return; var r = t.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) chuHiraku(t, false); });
    KABE.forEach(function (K) { if (K.el === jibun || K.ima < 0) return; var r = K.el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) K.hiraku(-1); });
  }

  // ── 行き先が、畳んだ中にあるとき。開けてから連れていく ──
  // 開く動きや書体の読み込みで行の高さが変わるので、落ち着くまで止まる所を合わせ直す。触られたら、そこでやめる
  function awaseru(e, aki) {
    var yameta = false, yame = function () { yameta = true; }; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, yame, { once: true, passive: true }); });
    var A = { tomaru: function () { return Math.max(0, Math.min(e.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0) - aki, root.scrollHeight - innerHeight)); },
      awase: function (n) { if (yameta) return; var y = A.tomaru(); if (Math.abs(y - scrollY) > 3) scrollTo({ top: y, behavior: 'instant' }); if (n) setTimeout(function () { A.awase(n - 1); }, 150); } };
    return A;
  }
  function iku(id, suberu) {
    var e = id && d.getElementById(id); if (!e) return false; var t = e.closest('details') || (e.classList.contains('b-id') ? e.closest('details') : null); if (!t) return false;
    var o = t; while (o) { if (o.classList.contains('w-t')) KABE.forEach(function (K) { K.t.forEach(function (x, i) { if (x.t === o) K.hiraku(i); }); }); else o.open = true; o = o.parentElement && o.parentElement.closest('details'); }
    setTimeout(function () { var A = awaseru(e, 10); if (!(suberu && ugoki())) return A.awase(14); var ato = false, tsugi = function () { if (!ato) { ato = true; A.awase(6); } }; addEventListener('scrollend', tsugi, { once: true }); setTimeout(tsugi, 1600); scrollTo({ top: A.tomaru(), behavior: 'smooth' }); }, 60); return true;
  }
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; var id = decodeURIComponent(a.hash.slice(1)), x = d.getElementById(id); if (x && x.closest('details')) { e.preventDefault(); history.pushState(null, '', a.hash); iku(id, true); } });
  addEventListener('hashchange', function () { iku(decodeURIComponent(location.hash.slice(1)), true); }); if (location.hash) setTimeout(function () { var id = decodeURIComponent(location.hash.slice(1)), x = d.getElementById(id); if (!iku(id) && x) awaseru(x, 0).awase(14); }, 260);

  // ── 写す・相談へ渡す ──
  $$('[data-utsu]').forEach(function (b) { b.addEventListener('click', function () { var t = $(b.getAttribute('data-utsu')), s = b.parentNode.querySelector('.dg-shi'); KS.utsusu(t.value, t).then(function () { s.textContent = 'コピーしました。'; }, function () { s.textContent = '選んだ文をコピーしてください。'; t.select(); }); setTimeout(function () { s.textContent = ''; }, 3200); }); });

  // 何段かで立っている見出しは、1段目の右の端に、次の段の最初の字がのぞかないようにする。つぶれて1本になるときは、続きとして現れる
  if (MA && MA.Gyo) { var gyoE = MA.Gyo.prototype.egaku; MA.Gyo.prototype.egaku = function () {
    var ug = gyoE.apply(this, arguments), n = this.el.length, s = n > 1 && this.k === 0 && !this.v;
    if (this._shimau !== s) { this._shimau = s; for (var c = this.el[0].children, i = 1; i < c.length; i++) c[i].style.visibility = s ? 'hidden' : ''; }
    return ug;
  }; }

  // 「戻る」で来たら、読んでいた文を、読んでいた高さに置く。畳んだ中の文なら、開けてから。さわったらやめる
  (function () {
    var K = 'y' + location.pathname, nv = performance.getEntriesByType('navigation')[0], s = '', te = false, aketa = false, t0 = performance.now(), L = function () { return $$('.s-naka :is(p,li,dt,dd,h3,summary):not([data-dg] *)'); };
    try { s = nv && nv.type === 'back_forward' && sessionStorage.getItem(K) || ''; } catch (e) { /* しまえないだけ */ }
    addEventListener('pagehide', function () { var a = L(), i = a.findIndex(function (x) { var r = x.getBoundingClientRect(); return r.height && r.top > innerHeight * .3; }); try { sessionStorage.setItem(K, i < 0 || scrollY < 200 ? '' : i + ' ' + a[i].getBoundingClientRect().top); } catch (e) { /* しまえないだけ */ } });
    s = s.split(' '); var x = s[1] && L()[s[0]]; if (!x) return;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, function () { te = true; }, { passive: true, once: true }); });
    (function f() {
      if (te || performance.now() - t0 > 2200) return; var r = x.getBoundingClientRect(), z = r.top - s[1], t = r.height ? null : x.closest('details:not([open])');
      if (t && !aketa) { aketa = true; KABE.forEach(function (k) { k.t.forEach(function (y, i) { if (y.t === t) k.hiraku(i); }); }); if (!t.open) t.open = true; }
      if (r.height && Math.abs(z) > 2) scrollBy({ top: z, behavior: 'instant' }); requestAnimationFrame(f);
    })();
  })();

  var machi = 0; function naosu() { KABE.forEach(function (K) { if (K.W !== K.el.clientWidth || K.sp !== hosoi()) K.hakaru(); }); }
  addEventListener('resize', function () { cancelAnimationFrame(machi); machi = requestAnimationFrame(naosu); }); d.addEventListener('ma:ji', function () { KABE.forEach(function (K) { K.hakaru(); }); });
  // 紙に出すときは、壁を全部開く。戻ったら、開いていた所だけに戻す
  addEventListener('beforeprint', function () { KABE.forEach(function (K) { K.t.forEach(function (x) { x.jibun = true; }); }); });
  addEventListener('afterprint', function () { setTimeout(function () { KABE.forEach(function (K) { K.oku(); }); }, 120); });
  window.YO = { hiraki: hiraki, hajimeru: hajimeru, iku: iku, KABE: KABE, chuHiraku: chuHiraku, hitotsu: hitotsu, $: $, $$: $$, ugoki: ugoki };
})();
