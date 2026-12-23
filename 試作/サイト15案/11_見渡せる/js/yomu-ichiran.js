/* 代表ノートの一覧・お知らせ・サイトマップ・見つからないとき の動き。紙の面は、触れたページの紙が手前へ出る */
(function () {
  'use strict';
  var d = document, Y = window.YOMU = window.YOMU || {}, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };

  var nam = function (a) { return a && (a.getAttribute('data-k') || a.getAttribute('data-p')) || ''; };
  // 面の紙を、名前で手前へ。oku を渡すと、ほかの紙は奥へ下がる
  function mae(ba, na, oku) {
    $$('.mk', ba).forEach(function (m) { var u = na.indexOf(m.getAttribute('data-k')) >= 0; m.classList.toggle('ue', u); m.classList.toggle('oku', !!oku && !u); });
  }

  function men() {
    var j = $('[data-jm]'), c = $('[data-cz]'), ba = j || c, dai = $('[data-jm-dai]'), KS = window.KS; if (!ba) return;
    // 広い画面では、紙そのものが行き先になる（同じ行き先は、一覧の行にもある）
    if (matchMedia('(min-width:1201px)').matches) $$('.mk[data-h]', ba).forEach(function (m) { var a = d.createElement('a'); [].forEach.call(m.attributes, function (x) { a.setAttribute(x.name === 'data-h' ? 'href' : x.name, x.value); }); a.tabIndex = -1; a.setAttribute('aria-label', m.getAttribute('data-mei')); m.replaceWith(a); });
    var moto = [], oku = false, S = j && Y.hodoku(j, { kami: '.mk', bai: 1.2 });
    var modosu = function () { mae(ba, moto, oku); if (dai) dai.textContent = ''; };
    var mise = function (n) { mae(ba, [n], false); };
    ba.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch') return; var m = e.target.closest('.mk'); if (!m) return; mise(nam(m)); if (dai) dai.textContent = m.getAttribute('data-mei'); $$('.cz-s a.ue').forEach(function (a) { a.classList.remove('ue'); }); if (c) $$('.cz-s a[data-p="' + nam(m) + '"]').slice(0, 1).forEach(function (a) { a.classList.add('ue'); }); });
    ba.addEventListener('pointerleave', function () { modosu(); $$('.cz-s a.ue').forEach(function (a) { a.classList.remove('ue'); }); });
    // 一覧の行に触れると、面の紙が手前へ
    $$(j ? '.j-hon a[data-p]' : '.cz-s a[data-p]').forEach(function (a) {
      var n = nam(a); if (!$('.mk[data-k="' + n + '"]', ba)) return;
      ['pointerenter', 'focus'].forEach(function (t) { a.addEventListener(t, function () { mise(n); }); }); ['pointerleave', 'blur'].forEach(function (t) { a.addEventListener(t, modosu); });
    });
    if (j) {
      // いまの場面 → 読む1本
      var R = $$('[name=ba]'), era = function () { var r = R.filter(function (x) { return x.checked; })[0]; if (!r) return; moto = [r.value]; $$('[data-ba]').forEach(function (k) { k.hidden = k.getAttribute('data-ba') !== r.value; }); modosu(); };
      R.forEach(function (r) { r.addEventListener('change', era); }); era(); if (S) S.kuru(16, -7);
    } else {
      var hiraku = function () { c.classList.add('hiraita'); setTimeout(function () { c.classList.add('shizuka'); }, 1000); };
      if (KS.ugoki()) setTimeout(hiraku, 650); else hiraku();
      // ページの名前でしぼる
      var q = $('#cz-q'), kazu = $('[data-cz-kazu]'), hira = function (s) { return String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, function (x) { return String.fromCharCode(x.charCodeAt(0) - 96); }); };
      if (q) q.addEventListener('input', function () {
        var k = hira(q.value).trim().split(/\s+/).filter(Boolean), at = [], n = 0;
        $$('.cz-s').forEach(function (s) { var h = hira($('h2', s).textContent), aru = 0; $$('li', s).forEach(function (li) { var t = h + ' ' + hira(li.textContent), ok = k.every(function (x) { return t.indexOf(x) >= 0; }); li.hidden = !ok; if (ok) { aru++; n++; at.push(nam($('a', li))); } }); s.hidden = !aru; });
        moto = k.length ? at : []; oku = k.length > 0; modosu(); kazu.textContent = !k.length ? '' : n ? n + 'ページあります。' : 'この言葉を名前に含むページは、ありません。';
      });
    }
  }

  // お知らせ：横に動かすと、手前の紙ほど大きくずれる
  function shirase() {
    var dl = $('[data-ns]'), K = window.KIHON, KS = window.KS; if (!dl) return; var L = $$(':scope > div', dl), S = { x: 0, v: 0 }, BAI = [15, 11, 8, 5.5, 2.5, 1.5];
    var koma = function (dt) { S.x += (S.v - S.x) * (1 - Math.exp(-dt * 6)); var owari = Math.abs(S.v - S.x) < .004; if (owari) S.x = S.v; L.forEach(function (l, i) { l.style.transform = S.x ? 'translateX(' + (-S.x * BAI[i]).toFixed(2) + 'px)' : ''; }); return !owari; };
    dl.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || !KS.ugoki()) return; S.v = (e.clientX / innerWidth - .5) * 2; K.ugokasu(koma); });
    dl.addEventListener('pointerleave', function () { S.v = 0; K.ugokasu(koma); });
  }

  // 見つからないとき：3枚の紙が、そろわない。横に動かすと、1か所だけそろう
  function nashi() {
    var ba = $('[data-na]'), K = window.KIHON, KS = window.KS; if (!ba) return; var h = ba.firstElementChild, S = { k: 0, v: 0 }, x0 = null, TOKORO = .72;
    var koma = function (dt) { S.k += (S.v - S.k) * (1 - Math.exp(-dt * 5)); var o = Math.abs(S.v - S.k) < .003; if (o) S.k = S.v; h.style.setProperty('--k', S.k.toFixed(4)); return !o; };
    var ugo = function () { if (!KS.ugoki()) { S.k = S.v = 0; h.style.setProperty('--k', 0); return; } K.ugokasu(koma); };
    var de = function (t) { S.v = Math.min(1.25, Math.max(0, Math.abs(t - TOKORO) * 2.4 - .06)); ugo(); };
    ba.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') x0 = e.clientX; });
    ba.addEventListener('pointermove', function (e) { var r = ba.getBoundingClientRect(); if (e.pointerType === 'touch') { if (x0 !== null) de(TOKORO - .42 + (e.clientX - x0) / r.width); } else de((e.clientX - r.left) / r.width); });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { ba.addEventListener(n, function () { x0 = null; S.v = 1; ugo(); }); });
    d.addEventListener('ks:ugoki', function () { S.v = KS.ugoki() ? 1 : 0; ugo(); });
    S.v = KS.ugoki() ? 1 : 0; setTimeout(ugo, 500);
  }

  (Y.ato = Y.ato || []).push(function () { men(); shirase(); nashi(); });
  if (Y.mou) { men(); shirase(); nashi(); }
})();
