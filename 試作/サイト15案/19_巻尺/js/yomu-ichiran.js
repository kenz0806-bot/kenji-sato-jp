/* 代表ノートの一覧・お知らせ・サイトマップ・404 の動き */
(function () {
  'use strict';
  var d = document, Y = window.YM, KS = window.KS, HG = window.HG, q = Y.q, qa = Y.qa;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bunsetsu(s) { return esc(s).replace(/([、。？])(?=.)/g, '$1<wbr>'); }
  /* 代表ノート：櫛の歯を1本えらぶと、その記事の場面・題・時間が出る。押すと、その記事へ */
  function note(z) {
    var K = q('.n-kushi', z), B = qa('.y-ob', K), y = q('.n-yomi', z), T = JSON.parse(y.getAttribute('data-note')), ima = +K.getAttribute('aria-valuenow') - 1, oshi = null; B.forEach(function (b, i) { b.style.setProperty('--i', i); });
    function erabu(i) { i = Math.max(0, Math.min(T.length - 1, i)); if (i === ima) return; ima = i; var t = T[i]; B.forEach(function (b, k) { b.classList.toggle('n-ima', k === i); }); K.setAttribute('aria-valuenow', i + 1); K.setAttribute('aria-valuetext', t[1]); q('.n-hito', y).innerHTML = bunsetsu(t[2]); var a = q('.n-dai a', y); a.textContent = t[1]; a.href = t[0]; q('.n-fun b', y).textContent = t[3]; y.removeAttribute('data-kawari'); void y.offsetWidth; y.setAttribute('data-kawari', ''); }
    function doko(e) { var r = K.getBoundingClientRect(), sp = Y.sp(), v = sp ? e.clientX - r.left : e.clientY - r.top, m = 1e9, k = 0; B.forEach(function (b, i) { var x = (sp ? b.offsetLeft + b.offsetWidth / 2 : b.offsetTop + b.offsetHeight / 2), a = Math.abs(x - v); if (a < m) { m = a; k = i; } }); return k; }
    K.addEventListener('pointermove', function (e) { erabu(doko(e)); }); K.addEventListener('pointerdown', function (e) { oshi = { x: e.clientX, y: e.clientY, t: e.pointerType, i: ima }; erabu(doko(e)); }); K.addEventListener('click', function (e) { if (oshi && oshi.t === 'mouse') location.href = T[ima][0]; });
    K.addEventListener('keydown', function (e) { var v = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (v) { e.preventDefault(); erabu(ima + v); } else if (e.key === 'Home') { e.preventDefault(); erabu(0); } else if (e.key === 'End') { e.preventDefault(); erabu(99); } else if (e.key === 'Enter') location.href = T[ima][0]; });
    qa('li[data-na]').forEach(function (l) { l.addEventListener('pointerenter', function () { for (var i = 0; i < T.length; i++) if (T[i][0] === l.getAttribute('data-na') + '.html') erabu(i); }); });
  }
  /* お知らせ：触れた知らせの日まで、暦の鋼が送られる。彫った日付は、爪の下を通る日のとおりに変わる */
  function shirase(z) {
    var ob = q('.y-ob', z), k = ob.kane, svg = q('.hk-su', z), D = qa('.hk-d', svg), v0 = HG.hi(z.getAttribute('data-hizuke').split(' ')[0]), G = qa('.b-dl [data-hi]'), mae = '';
    var W = 432, H = 144, b = Y.bane(0, function (v, hayasa) { var g = k.hg; if (!g) return; k.a = v; g.okuri = -v * k.hiPx; g.o.kara = Math.floor(v - k.zero) - 3; g.o.made = Math.ceil(v + g.L / k.hiPx - k.zero) + 3; g.hayasa = -hayasa * k.hiPx / 60; g.ugoiteru = Math.abs(hayasa) > .5; g.suru(); g.kaku(); var a = HG.ymd(v0 + Math.round(v)), s = a.m + '.' + a.d; if (s !== mae) { mae = s; var p = HG.suuji(s, W, H, 19.3).d; D.forEach(function (e) { e.setAttribute('d', p); }); } }, 52);
    G.forEach(function (t) { var g = t.closest('.b-dl>div') || t.parentNode, n = HG.hi(t.getAttribute('data-hi')) - v0; function iku() { qa('.b-dl>div[data-ima]').forEach(function (x) { x.removeAttribute('data-ima'); }); g.setAttribute('data-ima', ''); if (b.me !== n) b.he(n); } g.addEventListener('pointerenter', iku); g.addEventListener('focusin', iku); g.addEventListener('pointerdown', iku); });
  }
  /* サイトマップ：触れた行の線まで、爪が動く。読んだページの分は、刷りがすり減って地の色に */
  function chizu() {
    qa('.c-hako').forEach(function (h) { var A = qa('li a', h); A.forEach(function (a, i) { function iku() { h.style.setProperty('--ima', i + 1); } a.addEventListener('pointerenter', iku); a.addEventListener('focus', iku); }); h.addEventListener('pointerleave', function () { h.style.removeProperty('--ima'); }); });
    function heru() { qa('.c-hako').forEach(function (h) { var ob = q('.y-ob', h), k = ob.kane; if (!k || !k.hg) return; var y0 = ob.getBoundingClientRect().top, J = qa('li a', h).filter(function (a) { return a.hasAttribute('data-yonda'); }).map(function (a) { var r = a.getBoundingClientRect(); return [(r.top - y0) / k.hiPx - k.zero, (r.bottom - y0) / k.hiPx - k.zero]; }); if (J.length) { k.hg.o.ji = J; k.hg.kaku(); } }); }
    setTimeout(heru, 60); d.addEventListener('ks:yonda', heru);
  }
  /* 404：爪は、止まる所が見つからずに、右のはしから 0 へ戻る。触れた所だけ、目盛りが読める */
  function nashi(z) {
    var s = q('.m-suri', z), i = d.createElement('div'), t = q('.m-tsume', z), e = q('.y-e', z), ob = q('.y-ob', z), te = false; i.className = 'y-ita'; s.appendChild(i); var g = HG.haru(i, { zero: ob.kane.zero, tane: '404', saki: false }); window.KH.hakari.push({ resize: function () { g.resize(); }, naosu: function () { g.resize(); }, shimau: function () { }, hirake: function () { }, matsu: function () { } });
    function hikaru(x) { s.style.setProperty('--mx', x + 'px'); }
    function zero() { return ob.kane.zero * Y.hi(); } hikaru(zero());
    var b = Y.bane(0, function (v) { t.style.setProperty('--tx1', v + 'px'); if (!te) hikaru(zero() + v); }, 14);
    ob.addEventListener('pointermove', function (ev) { te = true; hikaru(ev.clientX - ob.getBoundingClientRect().left); }); ob.addEventListener('pointerdown', function (ev) { te = true; hikaru(ev.clientX - ob.getBoundingClientRect().left); });
    ob.addEventListener('pointerleave', function () { te = false; hikaru(zero() + b.ima); });
    if (KS.ugoki()) { b.he(e.offsetWidth * .94); setTimeout(function () { b.he(0); }, 1500); }
  }
  Y.go(function () { var n = q('.y-note'), s = q('.y-shirase'), m = q('.y-nashi'); if (n) note(n); if (s) shirase(s); if (q('.c-zen')) chizu(); if (m) nashi(m); });
})();
