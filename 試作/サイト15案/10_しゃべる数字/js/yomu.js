/* 読む側の動き。窓の画素が図の棒になる・触れた所の応え・答えの紙・道具の共通の所。基本の js（KS・KH）のあとに読む */
(function () {
  'use strict';
  var d = document, KS = window.KS;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var KY = window.KY = { $: $, $$: $$ };                       // ページごとの js から使う入口
  function ugoku() { return KS.ugoki() && !d.hidden; }

  // ── 六角の棒。中心・長さ・太さ・向きから、輪郭を作る（kata/yomu.mjs の bo と同じ） ──
  function r1(v) { return Math.round(v * 10) / 10; }
  var bo = KY.bo = function (x, y, l, t, r) {
    var k = l < 4 ? 0 : Math.min(t, l) / 2, h = t / 2, a = l / 2, c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180);
    return 'M' + [[-a, 0], [-a + k, -h], [a - k, -h], [a, 0], [a - k, h], [-a + k, h]].map(function (p) { return r1(x + p[0] * c - p[1] * s) + ' ' + r1(y + p[0] * s + p[1] * c); }).join('L') + 'Z';
  };

  // ── 窓の画素が、図の棒になる ──
  // 窓の数字が消える順（26ミリ秒ずつ）に、同じ画素がその場所から飛び立って、決まった所へ収まる
  function tobasu(z) {
    var den = $('.den', z) || $('.hd .den'); if (!den || !$('.bo[data-i]', z)) return;
    var B = [], hajime = 0, tomo = 0, NAGASA = 720;
    function owari(b) { b.e.setAttribute('d', bo.apply(null, b.o)); b.e.style.opacity = ''; }
    function atsumeru() {
      var s = $$('.bz', z).filter(function (x) { return x.getBoundingClientRect().width; })[0], R = s.getBoundingClientRect(), k = s.viewBox.baseVal.width / R.width, G = $$('.den-g', den);
      return $$('.bo[data-i]', s).map(function (e) {
        var g = G[+e.dataset.i], q = g && g.getBoundingClientRect(), o = e.dataset.b.split(',').map(Number); if (!q) return null;
        var tate = q.height > q.width;
        return { e: e, i: +e.dataset.i, o: o, k: [(q.left + q.width / 2 - R.left) * k, (q.top + q.height / 2 - R.top) * k, Math.max(q.width, q.height) * k, Math.min(q.width, q.height) * k, o[4] > 45 === tate ? o[4] : tate ? 90 : 0] };
      }).filter(Boolean);
    }
    function koma(t) {
      if (!hajime) hajime = t; var nokori = 0;
      B.forEach(function (b) {
        var p = Math.min(1, Math.max(0, (t - hajime - b.i * 26) / NAGASA)); if (p < 1) nokori++;
        b.e.style.opacity = t - hajime < b.i * 26 ? 0 : '';
        var q = 1 - Math.pow(1 - p, 4); b.e.setAttribute('d', p >= 1 ? bo.apply(null, b.o) : bo.apply(null, b.k.map(function (v, n) { return v + (b.o[n] - v) * q; })));
      });
      tomo = nokori && !d.hidden ? requestAnimationFrame(koma) : 0; if (!tomo) B.forEach(owari);
    }
    var mae = '';
    new MutationObserver(function () {
      var c = den.className; if (c === mae) return; var k = c.indexOf('is-kieru') >= 0 && mae.indexOf('is-kieru') < 0; mae = c;
      if (k && ugoku()) { cancelAnimationFrame(tomo); B.forEach(owari); B = atsumeru(); hajime = 0; z.classList.add('is-tobi'); tomo = requestAnimationFrame(koma); }
      else if (c.indexOf('is-koto') >= 0) z.classList.add('is-tobi');
    }).observe(den, { attributes: true, attributeFilter: ['class'] });
    if (!KS.ugoki()) { z.classList.add('is-tobi'); return; }
    // 電卓が画面の外にあって、まだしゃべらないとき：図だけ見えていれば、棒は先に出しておく
    if ('IntersectionObserver' in window) new IntersectionObserver(function (E, o) { if (E[0].isIntersecting) { o.disconnect(); setTimeout(function () { z.classList.add('is-tobi'); }, 1400); } }, { threshold: .3 }).observe(z);
  }
  $$('.zb').forEach(tobasu);

  // ── 同じものを指す所が、いっしょに応える（data-z の名が同じ所） ──
  function teru(na, on) { if (na) $$('[data-z="' + na + '"]').forEach(function (e) { e.classList.toggle('is-teru', on); }); }
  function oya(e) { return e.target.closest && e.target.closest('[data-z]'); }
  ['pointerover', 'focusin'].forEach(function (n) { d.addEventListener(n, function (e) { var x = oya(e); if (x) teru(x.dataset.z, true); }); });
  ['pointerout', 'focusout'].forEach(function (n) { d.addEventListener(n, function (e) { var x = oya(e); if (x) teru(x.dataset.z, false); }); });

  // ── 鍵の列と、1枚の紙：1つ開くと、ほかは閉じる。紙の高さだけ場所を空ける ──
  $$('[data-kami]').forEach(function (z) {
    var T = $$('.t', z), hiroi = matchMedia('(min-width: 860px)'), RO = window.ResizeObserver && new ResizeObserver(taka);
    function taka() { var o = T.filter(function (t) { return t.open; })[0], n = o && $('.t-naka', o); if (n) z.style.setProperty('--th', n.offsetHeight + 'px'); }
    T.forEach(function (t) {
      $('summary', t).addEventListener('click', function (e) { if (hiroi.matches && t.open) e.preventDefault(); });
      t.addEventListener('toggle', function () { if (!hiroi.matches || !t.open) return; T.forEach(function (x) { if (x !== t) x.open = false; }); taka(); });
      if (RO) RO.observe($('.t-naka', t));
    });
    function hajime() { z.classList.toggle('is-kami', hiroi.matches); if (hiroi.matches && !T.some(function (t) { return t.open; })) T[0].open = true; taka(); }
    hajime(); hiroi.addEventListener('change', hajime);
  });

  // ── 目次の上の小さな窓：読んだ分だけ、ページの数字の画素が点いていく ──
  var me = $('.m > .d-mokuji'), G = $$('.hd .den-g');
  if (me && G.length) {
    var bb = null, ns = 'http://www.w3.org/2000/svg', s = d.createElementNS(ns, 'svg'), M = d.createElement('p');
    G.forEach(function (g) { var b = g.getBBox(), x = [b.x, b.y, b.x + b.width, b.y + b.height]; bb = bb ? [Math.min(bb[0], x[0]), Math.min(bb[1], x[1]), Math.max(bb[2], x[2]), Math.max(bb[3], x[3])] : x; });
    M.className = 'me-mado'; M.setAttribute('aria-hidden', 'true'); s.setAttribute('viewBox', [bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]].map(r1).join(' '));
    var P = G.map(function (g) { var p = d.createElementNS(ns, 'path'); p.setAttribute('d', g.getAttribute('d')); s.appendChild(p); return p; });
    M.appendChild(s); me.insertBefore(M, me.firstChild);
    KS.yomi(function (y) { var n = Math.round(y.wariai * P.length); P.forEach(function (p, i) { p.classList.toggle('on', i < n); }); });
  }
  // 前に読んだ所：目次の鍵に「前回」の印を残す
  if (me) {
    var na = 'yomi-' + KS.koko, saigo = KS.dasu(na), x0 = saigo && $('a[href="#' + saigo + '"]', me); if (x0) x0.setAttribute('data-mae', '');
    KS.yomi(function (y) { if (y.id && y.id !== saigo && y.wariai > .04) KS.shimau(na, saigo = y.id); });
  }
  // 閉じていた所の表は、開いた時に、はみ出すかを測り直す
  d.addEventListener('toggle', function (e) { if (e.target.open && e.target.querySelector && e.target.querySelector('.b-hyou')) dispatchEvent(new Event('resize')); }, true);

  // ── 7本の画素の数字。値が変わった画素だけ、点いたり消えたりする ──
  var KEI = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
  KY.n7 = function (svg, v) {
    var D = $$('g', svg), t = String(v); while (t.length < D.length) t = ' ' + t;
    D.forEach(function (g, i) { var k = KEI[t[i]] || ''; $$('path', g).forEach(function (p) { p.classList.toggle('on', k.indexOf(p.dataset.g) >= 0); }); });
  };
  // ── 鍵の並び（絞り込み・並べ方）：組ごとに1つが押された形になり、押した番号を渡す ──
  function erabu(K, x) { K.forEach(function (k) { k.setAttribute('aria-pressed', String(k === x)); }); }
  KY.narabi = function (mae, na, kumi) {
    var P = d.createElement('div'); P.className = 'sk-f'; P.setAttribute('role', 'group'); P.setAttribute('aria-label', na);
    kumi.forEach(function (k) {
      if (k[0]) P.appendChild(d.createElement('span')).textContent = k[0];
      var B = k[1].map(function (t, i) { var b = P.appendChild(d.createElement('button')); b.type = 'button'; b.className = 'ek'; b.textContent = t; b.addEventListener('click', function () { erabu(B, b); k[2](i); }); return b; });
      erabu(B, B[0]);
    });
    mae.parentNode.insertBefore(P, mae);
  };
  // 並べかえたものが、元の場所からすべって移る
  KY.suberu = function (I, f) {
    var A = I.map(function (e) { return e.getBoundingClientRect(); }); f(); if (!ugoku()) return;
    I.forEach(function (e, n) { var q = e.getBoundingClientRect(), x = A[n].left - q.left, y = A[n].top - q.top; if ((x || y) && e.animate) e.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  };
  // ── 道具の共通の所 ──
  // KY.dougu('札', function (z, o) { … o.dasu({ suji, tani, o, n, bun }) … })
  //   suji 窓の数字、tani その単位、o 大きな文、n 小さな文、bun 写す・相談へ渡す文
  KY.dougu = function (fuda, f) {
    var z = $('[data-dougu="' + fuda + '"]'); if (!z) return;
    var bun = '', ne = 0, u = $('[data-dg-utsusu]', z), a = $('[data-dg-okuru]', z), yomi = $('[data-dg-yomi]', z), hajimete = true;
    function kaku(e, t) { if (!e || e.textContent === t) return; e.textContent = t; if (!hajimete && ugoku()) { e.classList.remove('is-iu'); void e.offsetWidth; e.classList.add('is-iu'); } }
    f(z, {
      $: function (s) { return $(s, z); }, $$: function (s) { return $$(s, z); }, kaku: kaku,
      erabu: erabu,
      dasu: function (q) {
        if (q.suji !== undefined) { KY.n7($('.dm .n7', z), q.suji); $('[data-dm-suji]', z).textContent = q.suji; }
        if (q.tani) $('.dm-t', z).textContent = q.tani;
        if (q.o !== undefined) kaku($('[data-dm-o]', z), q.o);
        if (q.n !== undefined) kaku($('[data-dm-n]', z), q.n);
        bun = q.bun; a.setAttribute('data-okuru', bun);
        if (!hajimete) { clearTimeout(ne); ne = setTimeout(function () { yomi.textContent = q.yomi || [q.o, q.n].filter(Boolean).join(''); }, 500); }
        hajimete = false;
      }
    });
    var moto = u.textContent, t0 = 0;
    u.addEventListener('click', function () {
      KS.utsusu(bun, $('.dm', z)).then(function () { u.textContent = '写しました'; }, function () { u.textContent = '選びました'; }).then(function () { clearTimeout(t0); t0 = setTimeout(function () { u.textContent = moto; }, 2400); });
    });
  };
  // 日付（世界時の0時で持つ）
  KY.hi = function (t) { var x = new Date(t); return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; };
  KY.kyou = function () { var k = window.__kyou ? new Date(window.__kyou + 'T00:00:00Z') : new Date(Date.now() + 324e5); return Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()); };
})();
