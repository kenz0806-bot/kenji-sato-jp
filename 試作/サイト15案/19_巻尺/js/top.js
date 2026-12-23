/* トップの動き。1 最初の画面の鋼（44日まで伸び、1日ずつ戻って41日で止まる。爪は手で動かせる）
   2 実務支援の3つ　3 代表・進め方　4 お問い合わせの欄　5 頭の「お問い合わせ」の出し入れ */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, HG = window.HG, KH = window.KH; if (!HG || !KH) return;
  function q(s, e) { return (e || d).querySelector(s); } function qa(s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); }
  var semai = matchMedia('(max-width:1099px)');

  /* ── 1. 最初の画面 ── */
  function saisho(kiri) {
    var el = q('.t-hk'); if (!el) return; var fuda = q('.hg-fuda', el), tsume = q('.hg-tsume', el), zero = HG.hi('2027-03-31'), mae = 41, tsu = null;
    function shirusu(b) { var n = Math.max(1, Math.round(b.n)); if (n === mae) return; mae = n; var h = HG.hizuke(zero + n), i = HG.iwai(zero + n); fuda.textContent = h + (i ? ' ' + i : ''); tsume.setAttribute('aria-valuenow', n); tsume.setAttribute('aria-valuetext', '期末から' + n + '日、' + h + (i ? '、' + i : '')); }
    var B = HG.hakari(el, { ugoita: shirusu }); KH.hakari.push(B); window.__hk = B; if (KS.ugoki()) B.hirake(kiri ? 'kake' : undefined);
    var su = q('.hk-su', el); if (su) su.addEventListener('click', function () { if (KS.ugoki() && B.dan === '') B.hirake('kake'); });      // 大きな数字を押すと、もう一度はじめから測る
    function ichi(e) { var r = B.ita.getBoundingClientRect(); return (B.tate ? e.clientY - r.top : e.clientX - r.left) / B.hg.hi; }
    tsume.addEventListener('pointerdown', function (e) { tsu = ichi(e) - B.n; tsume.setPointerCapture(e.pointerId); B.tsumamu(B.n); e.preventDefault(); });
    tsume.addEventListener('pointermove', function (e) { if (tsu !== null) B.tsumamu(Math.max(1, Math.min(85, ichi(e) - tsu))); });
    function hanasu() { if (tsu === null) return; tsu = null; B.hanasu(); } tsume.addEventListener('pointerup', hanasu); tsume.addEventListener('pointercancel', hanasu);
    tsume.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key], m = e.key === 'Home' ? 1 : e.key === 'End' ? 85 : k ? Math.round(B.tomeru === undefined ? B.n : B.tomeru) + k : e.key === 'Escape' ? 41 : null; if (m === null) return; e.preventDefault(); B.hanasu(Math.max(1, Math.min(85, m))); });
  }

  // 場面の鋼は、はじめから置いてある（右から滑り込むのは、最初の画面だけ）。動くのは爪だけ。出番の前と、止めたときに、書き足した部品の姿もそろえる
  function hari(el, o, mae, sue) {
    if (!el) return null; var P = HG.hakari, b; HG.hakari = function (e, p) { var x = P(e, p), h = x.hirake, s = x.shimau; x.hirake = function () { h.call(x, 'kake'); }; x.matsu = function () { x.n = 0; if (x.heya0 === undefined) x.heya0 = x.hg.heya; el.setAttribute('data-hk-dan', 'hiki'); x.egaku(); if (mae) mae(x); }; x.shimau = function () { s.call(x); if (sue) sue(x); }; return x; };
    try { b = KH.haru(el, o); } finally { HG.hakari = P; } return b;
  }

  /* ── 2. 実務支援 ── */
  function kessan() {     // 爪が通った日の作業だけ、名前が出る。作業の名に触れると、その日まで測り直す
    var g = q('.g1'), el = q('.tg', g); if (!el) return; var li = qa('.g1-ji li', g), fuda = q('.hg-fuda', el), zero = HG.hi('2027-03-31');
    function shirusu(b) { li.forEach(function (l) { l.toggleAttribute('data-mada', +l.getAttribute('data-d') > b.n + .3); }); fuda.textContent = HG.hizuke(zero + Math.max(0, Math.round(b.n))); }
    var b = hari(el, { ugoita: shirusu, tomatta: function () { g.setAttribute('data-sunda', ''); } }, shirusu, function (b) { shirusu(b); g.setAttribute('data-sunda', ''); }), t; if (!b) return;
    li.forEach(function (l) { l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch' || b.dan === 'hiki' || b.dan === 'kake' || b.dan === 'hashiri') return; clearTimeout(t); if (KS.ugoki()) b.hanasu(+l.getAttribute('data-d')); });
      l.addEventListener('click', function () { if (!g.hasAttribute('data-sunda') || !KS.ugoki()) return; clearTimeout(t); b.hanasu(+l.getAttribute('data-d')); t = setTimeout(function () { b.hanasu(85); }, 2600); }); });
    q('.g1-ji', g).addEventListener('pointerleave', function () { clearTimeout(t); t = setTimeout(function () { if (b.tomeru !== undefined && b.tomeru !== 85) b.hanasu(85); }, 240); });
  }
  function jsox() {       // 今期の刷りが止まってから、翌期の鋼が、その下から出てくる
    var g = q('.g2'), E = qa('.tg', g); if (E.length < 2) return; var li = qa('.g2-dan:first-child .g2-ji li', g);
    function kata() { var k = semai.matches ? 8 : 14, z = []; for (var i = 0; i <= 6; i++) z.push(i * k); return { n: k * 6, kizami: z }; }
    function shirusu(b) { var k = b.N / 6; li.forEach(function (l, i) { l.toggleAttribute('data-mada', b.n < i * k + k * .55); }); }
    var o = kata(), a = hari(E[0], { n: o.n, kizami: o.kizami, ugoita: shirusu, tomatta: function () { g.removeAttribute('data-mae'); } }, function (b) { g.setAttribute('data-mae', ''); shirusu(b); }, function (b) { g.removeAttribute('data-mae'); shirusu(b); }), c = KH.haru(E[1], o);
    semai.addEventListener('change', function () { var o = kata(); [a, c].forEach(function (b) { b.N = b.n = o.n; b.hg.o.kizami = o.kizami; b.o.kizami = o.kizami; b.dan = ''; b.resize(); }); g.removeAttribute('data-mae'); });
  }
  function ipo() {        // 申請する期（0）から、右から左へ（せまい画面では下から上へ）さかのぼる
    var g = q('.g3'), el = q('.g3-hk', g); if (!el) return; var ita = q('.hg-ita', el), tsume = q('.hg-tsume', el), li = qa('.g3-ji li', g), N, bai, hg, me = { n: 0, dan: '', t: 0 };
    function kata() { return semai.matches ? { N: -36, bai: 1, kazoe: 12, naka: 6, futoi: [-12, -24, -36] } : { N: -72, bai: 2, kazoe: 24, naka: 2, futoi: [-24, -48, -72] }; }
    function okiba() { var tate = semai.matches, r = ita.getBoundingClientRect(), hi = parseFloat(getComputedStyle(el).getPropertyValue('--hi')) || 12; hg.tate = tate; hg.o.muki = tate ? 'tate' : 'yoko'; hg.o.zero = (tate ? r.height : r.width) / hi; var k = kata(), sumi = me.dan === ''; N = k.N; bai = k.bai; ['kazoe', 'bai', 'naka', 'futoi'].forEach(function (a) { hg.o[a] = k[a]; }); if (sumi) me.n = N; }
    hg = HG.haru(ita, { muki: 'yoko', zero: 0, kara: -120, made: 0, kazoe: 24, bai: 2, naka: 2, gyaku: 1, futoi: [-24, -48, -72], tane: 'ipo', saki: false, tsume: [{ n: -72 }] }); el.setAttribute('data-hk-hatta', '');
    function egaku() { tsume.style.setProperty('--n', me.n.toFixed(3)); hg.tsume[0].n = me.n; hg.o.hani = [me.n, 0, 0]; li.forEach(function (l) { var m = +l.getAttribute('data-m'); l.toggleAttribute('data-mada', me.dan !== '' && m > 0 && -me.n < m * bai - .6); }); hg.kaku(); }
    me.resize = function () { okiba(); hg.resize(); egaku(); }; me.naosu = function () {}; me.shimau = function () { me.n = N; me.dan = ''; hg.neru = 0; hg.ugoiteru = false; egaku(); };
    me.matsu = function () { me.n = 0; me.dan = 'matsu'; egaku(); }; me.hirake = function () { me.n = 0; me.t = 0; me.dan = 'hashiri'; HG.okosu(me); };
    me.tick = function (dt) { if (me.dan !== 'hashiri') return false; me.t += dt; hg.ugoiteru = true; var T = 1.15, u = Math.min(1, me.t / T), x = u >= 1 ? 1 : (function () { var e = Math.exp(-5.2 * u); return 1 - e * (Math.cos(5.4 * u) + .96 * Math.sin(5.4 * u)); })(), m = me.n; me.n = N * x; var v = (me.n - m) * hg.hi; hg.neru += (Math.max(-7, Math.min(7, v * .28)) - hg.neru) * Math.min(1, dt * 14); if (u >= 1 && Math.abs(hg.neru) < .05) { me.n = N; hg.neru = 0; hg.ugoiteru = false; me.dan = ''; egaku(); return false; } egaku(); return true; };
    me.resize(); KH.hakari.push(me); semai.addEventListener('change', me.resize); deban(me, el);
  }
  function deban(b, el) {
    if (!KS.ugoki()) return; if (el.getBoundingClientRect().top < innerHeight * .9) { b.hirake(); return; }
    var a = new IntersectionObserver(function (E) { if (E[0].isIntersecting) { a.disconnect(); if (KS.ugoki() && !b.sunda) b.matsu(); } }), c = new IntersectionObserver(function (E) { if (E[0].isIntersecting) { c.disconnect(); a.disconnect(); b.sunda = true; if (KS.ugoki()) b.hirake(); else b.shimau(); } }, { rootMargin: '0px 0px -22% 0px' }); a.observe(el); c.observe(el);
  }

  /* ── 3. 代表（1目＝四半期、36目で約9年）・進め方（1目＝1分。せまい画面では1目＝2分） ── */
  function hoka() {
    hari(q('.t-daihyou .tg'), {}); var el = q('.t-nagare .tg'); if (!el) return;
    function kata() { return semai.matches ? { n: 30, futoi: [15, 30], kazoe: 5, bai: .5 } : { n: 60, futoi: [30, 60], kazoe: 10, bai: 1 }; }
    var b = hari(el, kata()); semai.addEventListener('change', function () { var o = kata(); b.N = b.n = o.n; ['futoi', 'kazoe', 'bai'].forEach(function (k) { b.hg.o[k] = o[k]; }); b.dan = ''; b.resize(); });
  }

  /* ── 4. お問い合わせの欄：書いた字の数だけ、爪が進む ── */
  function ran() { var i = q('#q'), m = q('.t-ran-ita'); if (!i || !m) return; function hakaru() { m.style.setProperty('--n', Math.min(60, i.value.length)); } i.addEventListener('input', hakaru); i.addEventListener('change', hakaru); addEventListener('pageshow', function () { setTimeout(hakaru, 60); }); }

  /* ── 5. 大きなお問い合わせのボタンが見えている間は、頭の同じ言葉を引っこめる ── */
  function osu() { var M = new Set(), o = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) M.add(e.target); else M.delete(e.target); }); root.toggleAttribute('data-osu', M.size > 0); }, { rootMargin: '-60px 0px 0px 0px', threshold: .5 }); qa('main .b-osu').forEach(function (b) { o.observe(b); }); }

  function hajime(kiri) { saisho(kiri); kessan(); jsox(); ipo(); hoka(); ran(); osu(); window.__ready = true; }
  if (KH.hajimatta) hajime(KH.hajimatta.kiri); else d.addEventListener('kh:hajime', function (e) { hajime(e.detail.kiri); });
})();
