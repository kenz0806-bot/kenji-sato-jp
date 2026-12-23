/* 案03 業務の側：道具の小さな共通の手。window.G だけを外に出す */
(function () {
  'use strict';
  var d = document;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  /* 写す：押した札の字が、写したことを知らせる */
  function utsusu(bt, f) { if (!bt) return; var moto = bt.textContent, t = 0; bt.addEventListener('click', function () { KS.utsusu(f()).then(function () { bt.textContent = 'コピーしました'; }, function () { bt.textContent = 'コピーできませんでした'; }).then(function () { clearTimeout(t); t = setTimeout(function () { bt.textContent = moto; }, 2200); }); }); }
  /* 日本時間のきょう（1970年1月1日からの日数） */
  function hi(y, m, n) { return Math.round(Date.UTC(y, m - 1, n) / 864e5); }
  function kyou() { var s = window.__kyou || new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()), a = s.split('-').map(Number); return hi(a[0], a[1], a[2]); }
  function wa(n) { var t = new Date(n * 864e5); return t.getUTCFullYear() + '年' + (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日'; }
  /* 変わった字だけを書きかえる（同じなら触らない。読み上げが2度鳴らない） */
  function kaku(el, s) { if (el && el.textContent !== s) el.textContent = s; }
  /* 1人が、いまいる所から選んだ所まで走る。返す関数(x, y, すぐ) */
  function hashiru(nin, oku) {
    var ima = null, iku = 0;
    return function (x, y, sugu) {
      var m = ima, t0 = 0; cancelAnimationFrame(iku);
      if (!m || sugu || !A3.ugoki()) { ima = [x, y]; oku(x, y); nin.tatsu(); return; }
      var dx = x - m[0], dy = y - m[1], L = Math.abs(dx) + Math.abs(dy), T = Math.min(900, 250 + L * .6), muki = dx < 0 || (!dx && dy < 0) ? -.28 : .28;
      if (L < 1) { nin.tatsu(); return; }
      iku = requestAnimationFrame(function k(t) { t0 = t0 || t; var u = Math.min(1, (t - t0) / T), e = u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2; ima = [m[0] + dx * e, m[1] + dy * e]; oku(ima[0], ima[1]); if (u < 1) { nin.aruku(muki); iku = requestAnimationFrame(k); } else nin.tatsu(); });
    };
  }
  /* data-hito="選ぶもの"：触れた（指の画面では、いま読んでいる）ものの席（.g-seki）へ、1人だけの人が走る */
  function hito(O) {
    var I = $$(O.getAttribute('data-hito'), O), Z = $$('.g-seki', O), nin = A3.nin('g-nin'), i = 0, yuku = hashiru(nin, function (x, y) { nin.el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px'; });
    O.appendChild(nin.el); O.classList.add('hito');
    function miru(k, sugu) { if (k === i && !sugu) return; i = k; I.forEach(function (x, n) { x.classList.toggle('iru', n === k); }); var a = Z[k].getBoundingClientRect(), o = O.getBoundingClientRect(); nin.el.style.height = a.height + 'px'; yuku(a.left - o.left - O.clientLeft, a.top - o.top - O.clientTop, sugu); }
    I.forEach(function (x, n) { x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') miru(n); }); x.addEventListener('focusin', function () { miru(n); }); x.addEventListener('click', function () { miru(n); }); });
    if (matchMedia('(hover:none)').matches) addEventListener('scroll', function () { var c = innerHeight * .5, b = 0, m = 1e9; I.forEach(function (x, n) { var r = x.getBoundingClientRect(), z = Math.abs((r.top + r.bottom) / 2 - c); if (z < m - 1) { m = z; b = n; } }); if (m < innerHeight * .4) miru(b); }, { passive: true });
    miru(0, true); if (window.ResizeObserver) new ResizeObserver(function () { miru(i, true); }).observe(O);
  }
  $$('[data-hito]').forEach(hito);
  window.G = { $: $, $$: $$, utsusu: utsusu, hi: hi, kyou: kyou, wa: wa, kaku: kaku, hashiru: hashiru };
})();
