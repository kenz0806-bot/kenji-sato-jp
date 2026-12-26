/* 読む側：頭の絵と、本文の中の鋼を張る。1目の幅は、どこでも同じ（--hi）。暦や金額の鋼は、なぞると1目ずつ読める */
(function () {
  'use strict';
  var d = document, HG = window.HG, KS = window.KS, KH = window.KH, Y = window.YM = { hari: [] };
  Y.q = function (s, e) { return (e || d).querySelector(s); }; Y.qa = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); };
  Y.hi = function () { return parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--hi')) || 12; }; Y.sp = function () { return innerWidth < 768; };
  // 部品が動く長さ。止める設定のときは、0
  Y.ugoki = function () { return KS.ugoki(); };
  // ばね。me（行き先）へ、行き過ぎずに寄る。動くたびに kaku(いまの値, 速さ)
  Y.bane = function (ima, kaku, katasa) { var b = { ima: ima, me: ima, v: 0, tick: function (dt) { var k = katasa || 190, c = 2 * Math.sqrt(k) * .86; for (var i = 0; i < 4; i++) { b.v += ((b.me - b.ima) * k - b.v * c) * dt / 4; b.ima += b.v * dt / 4; } var owari = Math.abs(b.me - b.ima) < .01 && Math.abs(b.v) < .05; if (owari) { b.ima = b.me; b.v = 0; } kaku(b.ima, b.v); return !owari; }, he: function (n) { b.me = n; if (!KS.ugoki()) { b.ima = n; b.v = 0; kaku(n, 0); } else HG.okosu(b); } }; return b; };
  function kesu(h, suji, koyomi) { var s = h.suru; h.suru = function () { var m = HG.me; HG.me = function (o) { var r = m(o); if (suji) r.ji = r.ji.filter(function (e) { return e[2]; }); if (!koyomi) r.sen = r.sen.filter(function (e) { return !e[1]; }); return r; }; try { s.call(h); } finally { HG.me = m; } }; h.suru(); h.kaku(); }   // 札を置く下の縁には、暦のほかは刷らない

  function Kane(el) { this.el = el; this.ita = Y.q('.y-ita', el); this.sunda = true; this.haru(); }
  var K = Kane.prototype;
  K.atai = function () { var o = JSON.parse(this.el.getAttribute('data-ob') || '{}'), sp = innerWidth < (o.tab || 768), k = {}, a; for (a in o) if (a !== 'sp') k[a] = o[a]; if (sp) for (a in o.sp || {}) k[a] = o.sp[a]; k.tate = sp ? o.tatesp : o.tate; return k; };
  K.haru = function () {
    var r = this.ita.getBoundingClientRect(), hi = Y.hi(), k = this.k = this.atai(), cs = getComputedStyle(this.el); if (r.width < 8 || r.height < 8) return;
    var L = (k.tate ? r.height : r.width) / hi, z = k.zero !== undefined ? k.zero : k.migikara ? L - parseFloat(cs.getPropertyValue('--r')) : k.hidari ? parseFloat(cs.getPropertyValue('--zero')) : 0, a = k.kara || 0, nashi = k.kazoe === 1e5 || k.suji === 0 || k.mijika;
    this.zero = z; this.a = a; this.hiPx = hi;
    var o = { muki: k.tate ? 'tate' : 'yoko', zero: z, okuri: -a * hi, kara: Math.floor(a - z) - 1, made: Math.ceil(a + L - z) + 1, koyomi: k.koyomi, kazoe: k.mijika ? 1e5 : k.kazoe === 1e5 ? 10 : k.kazoe, bai: k.bai, futoi: k.futoi, kiri: k.kiri, ji: k.ji, tane: k.tane, saki: false };
    if (this.hg) { this.hg.o = o; this.hg.tate = !!k.tate; this.hg.okuri = o.okuri; this.hg.resize(); return; }
    this.hg = HG.haru(this.ita, o); if (nashi || k.koyomi === undefined) kesu(this.hg, nashi, k.koyomi !== undefined); this.el.setAttribute('data-hatta', '');
    if (k.yomi) nazoru(this);
  };
  K.resize = K.naosu = K.haru; K.shimau = K.hirake = K.matsu = function () { };

  // なぞると、細い線が1目ごとに掛かって、その目が読める（日付なら曜日と祝日まで）
  function nazoru(b) {
    var el = b.el, s = d.createElement('span'), t = d.createElement('b'), n = null; s.className = 'y-yomi'; s.setAttribute('aria-hidden', 'true'); s.appendChild(t); el.appendChild(s);
    function yomu(e) {
      var r = b.ita.getBoundingClientRect(), tate = b.k.tate, hi = b.hiPx, v = Math.round(((tate ? e.clientY - r.top : e.clientX - r.left)) / hi - b.zero + b.a), k = b.k; if (v === n) return; n = v;
      var p = (v - b.a + b.zero) * hi, x = r.left + p; if (k.kiri !== undefined && (v < 0 || v > k.kiri)) return hanasu();
      if (k.yomi === 'hi') { var h = HG.hi(k.koyomi) + v; t.textContent = HG.hizuke(h, { nen: 1 }) + (HG.iwai(h) ? '　' + HG.iwai(h) : ''); } else t.textContent = (k.bai && k.bai !== 1 ? Math.round(v / k.bai * 10) / 10 : v).toLocaleString() + k.yomi;
      s.style.setProperty('--p', p + 'px'); s.toggleAttribute('data-migi', !tate && x > innerWidth - 230); el.setAttribute('data-nazoru', '');
    }
    function hanasu() { n = null; el.removeAttribute('data-nazoru'); }
    el.addEventListener('pointermove', yomu); el.addEventListener('pointerdown', yomu); el.addEventListener('pointerleave', hanasu); el.addEventListener('pointercancel', hanasu);
  }

  /* 光：頭の面の上で指を動かすと、鋼がわずかに傾いて、映った窓が動く */
  function hikari() {
    var men = Y.q('.y-atama .d-men'), H = Y.hari.filter(function (b) { return b.hg && b.el.closest('.y-atama'); }).slice(0, 3); if (!men || !H.length || !matchMedia('(hover:hover)').matches) return;
    var s = Y.bane(0, function (v) { H.forEach(function (b) { b.hg.neru = v; b.hg.kaku(); }); }, 60); men.addEventListener('pointermove', function (e) { if (KS.ugoki()) s.he((e.clientX / innerWidth - .5) * 7); }, { passive: true }); men.addEventListener('pointerleave', function () { s.he(0); });
  }
  /* 本文の図と道具：しっかり見えた所で、鋼が伸びる（1回だけ） */
  function mieru() {
    var L = Y.qa('.d-hon :is(.b-zu,.dg-men),.c-zen'); if (!L.length || !KS.ugoki()) return; var o = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) { o.unobserve(e.target); e.target.setAttribute('data-mieta', ''); e.target.removeAttribute('data-matsu'); } }); }, { rootMargin: '0px 0px -18% 0px' });
    L.forEach(function (e) { if (e.getBoundingClientRect().top > innerHeight * .95) { e.setAttribute('data-matsu', ''); o.observe(e); } });
    function mina() { L.forEach(function (e) { e.removeAttribute('data-matsu'); }); } addEventListener('beforeprint', mina); d.addEventListener('ks:ugoki', function (e) { if (!e.detail) mina(); });
  }
  Y.haru = function (e) { Y.qa('.y-ob[data-ob]', e).forEach(function (el) { if (el.getAttribute('data-hatta') !== null) return; var b = new Kane(el); el.kane = b; Y.hari.push(b); KH.hakari.push(b); }); };
  function go() { Y.haru(); Y.hajimatta = true; d.dispatchEvent(new CustomEvent('ym:hajime')); hikari(); mieru(); }
  Y.go = function (f) { if (Y.hajimatta) f(); else d.addEventListener('ym:hajime', f, { once: true }); };
  if (KH.hajimatta) go(); else d.addEventListener('kh:hajime', go, { once: true });
})();
