/* 読む側（代表ノート・見本・お知らせ・地図・404）の動き。頭の模型を立て、押した所に応える */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, MA = window.MA = window.MA || {}, $ = function (q, e) { return (e || d).querySelector(q); }, $$ = function (q, e) { return [].slice.call((e || d).querySelectorAll(q)); }, tate = matchMedia('(max-width: 899px)'), koko = d.currentScript.src;

  // ── 頭の模型。真上から見た図が起き上がり、扉がひらく。立ったら、止まる ──
  $$('[data-ymo]').forEach(function (ba) {
    var J = JSON.parse($('script[type]', ba).textContent), sp = tate.matches && J.sp, S = sp || J.pc, muki = sp ? { a: J.sa, e: J.se } : { a: J.a, e: J.e }, waku = $('.y-waku', ba), cv = d.createElement('canvas'), yuka = d.createElement('div'), yameru = function () { yuka.hidden = true; root.classList.remove('y-egaku'); }; yuka.className = 'y-yuka'; yuka.appendChild(cv);
    import(new URL('yomu-mokei.js', koko).href).then(function (M) {
      ba.insertBefore(yuka, ba.firstChild); var bai = Math.min(2, devicePixelRatio || 1), owari = S.length - 1, jidou = owari > 0 && KS.ugoki(), ima = jidou ? 0 : owari, m = M.mokei(cv, S, { bai: bai, muki: muki, hi: J.hi, ima: ima, futo: sp ? 1.3 : 1.8 }); if (!m) { yameru(); return; }
      var H = S[0].h, kumi = function (j) { var g = H[j] && H[j][10]; return g ? H.reduce(function (o, h, i) { if (h[10] === g) o.push(i); return o; }, []) : [j]; };
      var fuda = H.map(function (h) { if (!h[5]) return null; var e = d.createElement('div'); e.className = 'mf y-mf'; e.innerHTML = '<span>' + h[5].join('<br>') + '</span>'; yuka.appendChild(e); return e; });
      var zen = 0, raf = 0, osoi = false, haya = [], sasu = -1;
      var oki = function () { m.resize(); var r = waku.getBoundingClientRect(), b = yuka.getBoundingClientRect(); m.waku = { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };
      var hakaru = function (ms) { if (osoi || haya.length > 11 || window.__manual) return; haya.push(ms); if (haya.length < (ms > 240 ? 2 : 5)) return; var L = haya.slice(1).sort(function (a, b) { return a - b; }), n = L[L.length >> 1]; if (n > 50) { osoi = true; jidou = false; kaeru(owari); m.sugu(); m.miru(0, 0); } else if (n > 26 && bai > 1 && haya.length > 8) { bai = 1; m.resize(1); } };
      function koma(dt, n) {
        if (!KS.ugoki()) { jidou = false; m.kaeru(ima = owari, 1); m.sugu(); } for (; n > 1; n--) m.tick(dt, false);
        if (jidou && m.toki() > m.okure + 2.5) { jidou = false; kaeru(owari); }
        var u = m.tick(dt), ken = m.ken(), mieru = m.toki() > m.okure + .9; if (m.T.ng) { yameru(); return false; }
        fuda.forEach(function (f, i) { if (!f) return; var px = m.ji(i) * ken; f.toggleAttribute('data-mieru', mieru && px >= 12.4); if (mieru) { f.style.fontSize = (Math.min(34, px) * 2).toFixed(1) + 'px'; f.style.transform = m.matrix(i); } }); return u || jidou;
      }
      function egaku(t) { raf = 0; if (zen) hakaru(t - zen); var dt = Math.min(.05, zen ? (t - zen) / 1000 : .016); zen = t; if (koma(dt)) raf = requestAnimationFrame(egaku); else zen = 0; }
      function okosu() { if (!raf && !window.__manual && !d.hidden) raf = requestAnimationFrame(egaku); }
      // 壁がすべる：札を押すと、もう一方の姿へ
      function kaeru(j) { ima = j; m.kaeru(j, !KS.ugoki() || osoi); $$('[data-kae]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-kae') === j)); }); okosu(); }
      $$('[data-kae]').forEach(function (b) { b.addEventListener('click', function () { jidou = false; kaeru(+b.getAttribute('data-kae')); }); });
      oki(); root.classList.add('y-egaku'); koma(0); okosu();
      addEventListener('resize', function () { oki(); okosu(); }); d.addEventListener('visibilitychange', okosu); d.addEventListener('ks:ugoki', function () { oki(); okosu(); }); if (d.fonts) d.fonts.ready.then(function () { oki(); okosu(); }); new ResizeObserver(function () { oki(); okosu(); }).observe(ba);
      // 部屋に重ねると、明かりが入って扉が動く。押すと、その話の所へ
      var ateru = function (L) { m.ima(L); if (L.length && KS.ugoki() && !osoi) m.tataku(L); okosu(); }, doko = function (e) { var b = yuka.getBoundingClientRect(); return m.heya(e.clientX - b.left, e.clientY - b.top); }, iku = function (j) { return H[j] && H[j][9]; };
      var shiraseru = function (j) { d.dispatchEvent(new CustomEvent('y:sasu', { detail: { g: H[j] && H[j][10], j: j } })); };
      ba.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; if (KS.ugoki() && !osoi) m.miru(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); var j = doko(e); if (j !== sasu) { var mae = H[sasu] && H[sasu][10], ato = H[j] && H[j][10]; sasu = j; ba.style.cursor = iku(j) ? 'pointer' : ''; if (!mae || mae !== ato) { ateru(j < 0 ? [] : kumi(j)); shiraseru(j); } } if (!osoi) okosu(); }, { passive: true });
      ba.addEventListener('pointerleave', function () { sasu = -1; m.miru(0, 0); ateru([]); shiraseru(-1); });
      ba.addEventListener('click', function (e) { var s = iku(doko(e)); if (!s) return; if (s[0] !== '#') { location.href = s; return; } var o = d.getElementById(s.slice(1)); if (!o) return; if (KS.hiraku) KS.hiraku(o); history.pushState(null, '', s); o.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); });
      MA.ymo = { m: m, H: H, ateru: ateru, kaeru: kaeru, okosu: okosu, sagasu: function (g) { return H.reduce(function (o, h, i) { if (h[10] === g) o.push(i); return o; }, []); } }; d.dispatchEvent(new Event('y:mokei'));
      var t0 = window.__tick; window.__tick = function (dt, n) { if (t0) t0(dt, n); koma(dt, n || 1); }; root.setAttribute('data-mokei-junbi', '');
    }).catch(yameru);
  });
})();
