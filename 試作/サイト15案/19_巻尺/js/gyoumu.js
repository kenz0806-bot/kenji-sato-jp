/* 業務の側の動き。最初の画面の鋼を張り、爪が通った所から絵が立ち上がる。
   前半（特別な刷り方）は、書き出し（kata/gyoumu.mjs）からも同じ計算を使う */
(function (G) {
  'use strict';
  var HG = G.HG;
  /* ── 1. 特別な刷り方 ── dake 区切りの線だけ／gyaku 0 が右／meibo 名簿（nuki 番目だけ無い）／hoso 細かい線だけ／usui 浅い線／suNashi 数字なし */
  HG.toku = function (o, f) {
    if (!(o.dake || o.gyaku || o.meibo || o.hoso || o.usui || o.suNashi)) return f();
    var me = HG.me; HG.me = function (a) { return suru(me(a), o, a); }; try { return f(); } finally { HG.me = me; }
  };
  function suru(m, o, a) {
    var h = a.haba, k = a.kazoe || 10, u = o.hitome || 12;
    if (o.dake) { m.sen = m.sen.filter(function (e) { return e[0] % k === 0 && e[0] <= o.dake; }).map(function (e) { return [e[0], e[1], e[1] ? h * .2 : h * .62, e[1] ? 1 : 2.5]; }); m.ji = []; for (var i = 1; i * k <= o.dake; i++) m.ji.push([i * k, h * .14, 0, String(i), h * .4, h * .055]); }
    if (o.usui) { m.ji = []; m.sen = m.sen.filter(function (e) { return !e[1]; }).map(function (e) { return [e[0], 0, e[2] * .42, e[3]]; }); }
    if (o.hoso) { m.ji = []; m.sen = m.sen.filter(function (e) { return e[0] % k; }); }
    if (o.gyaku) { m.sen = m.sen.filter(function (e) { return e[0] >= -o.gyaku; }); m.ji = []; for (i = k; i <= o.gyaku; i += k) { var t = String(i), w = HG.suujiHaba(t, h * .28, 2.3); m.ji.push([-i + (w + 11) / u, h * .15, 0, t, h * .28, 2.3]); } }
    if (o.meibo) { var ue = o.fuchi === 'shita' ? 1 : 0; m.ji = []; m.sen = m.sen.filter(function (e) { return e[1] !== ue; }).map(function (e) { return [e[0], e[1], h * (e[0] % 5 ? .1 : .17), 1]; }); for (i = 1; i * o.meibo < a.made; i++) if (i !== o.nuki) m.sen.push([i * o.meibo, ue, h * .56, 3]); }
    if (o.suNashi) m.ji = [];
    return m;
  }
  if (typeof document === 'undefined') return;

  /* ── 2. 絵の鋼（.gi）と、頭の鋼（.gk [data-hk]） ── */
  var d = document, KS = G.KS, KH = G.KH, GY = G.GY = {}, ita = [];
  var q = GY.q = function (s, e) { return (e || d).querySelector(s); }, qa = GY.qa = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); };
  function hi(e) { return parseFloat(getComputedStyle(e).getPropertyValue('--hi')) || 12; }
  function semai() { return innerWidth < 768; }
  function okikae(o) { var t = semai() ? o.sp : innerWidth < 1100 ? o.tab : 0, s = o.bai && o.bai === o.kazoe; if (t) for (var k in t) o[k] = t[k]; if (s) o.bai = o.kazoe; return o; }   // せまい画面では、区切りの間隔を変える（1目の幅は変えない）
  function tsugou(hg, o) { var s = Object.getPrototypeOf(hg).suru; hg.suru = function () { var t = this; HG.toku(o, function () { s.call(t); }); }; return hg; }
  GY.haru = function (el) {
    var o = okikae(JSON.parse(el.getAttribute('data-gi'))), muki = getComputedStyle(el).getPropertyValue('--muki').trim() || o.muki || 'yoko', c = { muki: muki, zero: o.zero || 0, kazoe: o.kazoe, bai: o.bai, futoi: o.futoi, kiri: o.kiri, koyomi: o.koyomi, tane: o.tane, ji: o.ji, tsume: o.tsume, sori: o.sori }, hg;
    if (!el.offsetWidth || !el.offsetHeight) return null;
    if (o.gyaku) { c.zero = (muki === 'tate' ? el.offsetHeight : el.offsetWidth) / hi(el); c.saki = false; c.kara = -Math.ceil(c.zero) - 1; c.made = 0; }
    HG.toku(o, function () { hg = HG.haru(el, c); }); tsugou(hg, o); hg.gyaku = o.gyaku; el.setAttribute('data-gi-hatta', ''); ita.push(hg); return hg;
  };
  var t0; addEventListener('resize', function () { clearTimeout(t0); t0 = setTimeout(function () { ita.forEach(function (h) { var m = getComputedStyle(h.el).getPropertyValue('--muki').trim(); if (m) h.tate = m === 'tate'; if (h.gyaku) { h.o.zero = (h.tate ? h.el.offsetHeight : h.el.offsetWidth) / hi(h.el); h.o.kara = -Math.ceil(h.o.zero) - 1; } h.resize(); }); if (GY.hakaru) GY.hakaru(); }, 90); });

  /* 爪の進みを、頭の中の印（data-k）へ伝える。通った所から立ち上がる */
  function tsutaeru(gk, b) {
    var L = gk._k || (gk._k = qa('[data-k]', gk).map(function (e) { return [e, +e.getAttribute('data-k')]; })), n = b.n / b.hitotsu;
    gk.style.setProperty('--ima', b.n.toFixed(2)); L.forEach(function (x) { var on = n >= x[1] - .03; if (on !== x[2]) { x[2] = on; x[0].toggleAttribute('data-mada', !on); } });
  }
  GY.hiku = function (el, tasu) {                            // 頭の鋼を1本、引き出す
    var gk = el.closest('.gk') || el, o = okikae(JSON.parse(el.getAttribute('data-hk'))), b, c = {}; for (var k in o) c[k] = o[k]; for (k in tasu || {}) c[k] = tasu[k];
    c.ugoita = function (b) { tsutaeru(gk, b); if (tasu && tasu.ugoita) tasu.ugoita(b); }; c.tomatta = function (b) { gk.setAttribute('data-tomatta', ''); if (tasu && tasu.tomatta) tasu.tomatta(b); };
    if (KS.ugoki()) qa('[data-k]', gk).forEach(function (e) { e.setAttribute('data-mada', ''); });
    HG.toku(o, function () { b = KH.haru(el, c); }); tsugou(b.hg, o); if (!KS.ugoki()) gk.setAttribute('data-tomatta', ''); return b;
  };
  d.addEventListener('ks:ugoki', function (e) { if (!e.detail) qa('[data-mada]').forEach(function (x) { x.removeAttribute('data-mada'); }); });

  /* ── 3. 短い動き。f(t) を 0→1 で呼ぶ。止める設定なら、終わりの姿だけ ── */
  GY.nagara = function (T, f, owari, okure) { if (!KS.ugoki()) { f(1); if (owari) owari(); return; } var t = -(okure || 0); f(0); HG.okosu({ tick: function (dt) { t += dt; f(Math.max(0, Math.min(1, t / T))); if (t >= T && owari) owari(); return t < T; } }); };
  // 掛かる：少し行き過ぎて戻る（鋼の爪と同じ緩急）
  GY.kachi = function (t) { return t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * (Math.cos(9.4 * t) + .66 * Math.sin(9.4 * t)); };

  /* ── 4. ページごとの開き方 ── */
  var HIRAKU = {
    // IPO：右の 0 に掛けて、左へ引き出す
    gyaku: function (gk) {
      var hg = q('.hg', gk), g = q('.gi', gk), su = q('.gy-su path:last-child', gk), all = qa('.gy-su path', gk), ts = q('.gy-tsume', gk), tate = semai(), jik = tate ? 'Y' : 'X', L = tate ? hg.offsetHeight : hg.offsetWidth; if (!g) return;
      GY.nagara(.46, function (t) { var x = -L * Math.pow(1 - t, 1.9); g.style.transform = x ? 'translate' + jik + '(' + x.toFixed(1) + 'px)' : ''; }, function () {
        GY.nagara(.92, function (t) { var n = Math.max(.5, 36 * GY.kachi(t)); ts.style.setProperty('--n', n.toFixed(2)); var w = tate ? 432 : n * 12, z = HG.suuji('N-3', w, 240, 32).d; if (!tate) all.forEach(function (p) { p.setAttribute('d', z); p.setAttribute('transform', 'translate(' + (432 - w + (p === su ? 0 : 1)).toFixed(1) + ' ' + (p === su ? 0 : 1) + ')'); }); }, function () { gk.setAttribute('data-tomatta', ''); });
      });
    },
    // 事務所について：写真の横と縦を測ってから、2本とも巻き取られる
    hito: function (gk) {
      var y = q('.ht-yoko', gk), t = q('.ht-tate', gk); if (!y) return; gk.setAttribute('data-hakaru', '');
      GY.nagara(.8, function (k) { gk.style.setProperty('--y', GY.kachi(k).toFixed(4)); }, null, .25); GY.nagara(.9, function (k) { gk.style.setProperty('--t', GY.kachi(k).toFixed(4)); }, function () {
        GY.nagara(.75, function (k) { var m = 1 - HG.modori(k); gk.style.setProperty('--t', m.toFixed(4)); gk.style.setProperty('--y', m.toFixed(4)); }, function () { gk.setAttribute('data-tomatta', ''); }, .9);
      }, .5);
    }
  };

  /* ── 5. 本文の応え ── */
  // 相談の場面：触れた文の長さまで、下の鋼が伸びる
  GY.hakaru = function () { qa('.sc a').forEach(function (a) { var s = q('.s-dai', a), r = 0; qa('.nb', s).concat(s.children.length ? [] : [s]).forEach(function (e) { r = Math.max(r, e.getBoundingClientRect().right); }); var x = a.getBoundingClientRect().left, u = hi(a); if (r) a.style.setProperty('--naga', Math.ceil((r - x) / u)); }); };
  // 相談文の見本：場面に触れると、その文例が横に出る（読むだけ。押せば、お問い合わせに入る）
  function mihon() {
    var ul = q('.sc'); if (!ul || !matchMedia('(min-width:1100px)').matches) return; var hako;
    KS.bunrei().then(function (B) {
      var M = {}; B.forEach(function (b) { M[b.k] = b; }); hako = d.createElement('div'); hako.className = 'sc-mihon'; hako.setAttribute('aria-hidden', 'true'); hako.innerHTML = '<p class="sc-na"></p><p class="sc-bun"></p>';
      function dasu(a) { var b = M[(a.hash || '').slice(1)]; if (!b || !b.b) return; hako.firstChild.textContent = '相談文の例'; hako.lastChild.textContent = b.b; hako.style.setProperty('--y', a.parentNode.offsetTop + 'px'); hako.setAttribute('data-deta', ''); qa('a', ul).forEach(function (x) { x.toggleAttribute('data-ima', x === a); }); }
      ul.appendChild(hako); var a0 = q('a', ul); if (a0) dasu(a0); ul.addEventListener('pointerover', function (e) { var a = e.target.closest('a'); if (a) dasu(a); }); ul.addEventListener('focusin', function (e) { var a = e.target.closest('a'); if (a) dasu(a); });
    }, function () {});
  }
  // 道具の結果を、お問い合わせへ渡す・写す。文例（#ask-…）より、いまの結果を先に入れてもらうため、行き先は欄そのものにする
  GY.watasu = function (dg, bun) {
    var a = q('[data-okuru]', dg), b = q('[data-dg-utsusu]', dg); a.setAttribute('href', 'contact.html#form'); a.setAttribute('data-okuru', bun);
    if (b) b.onclick = function () { var t = b._t || (b._t = b.textContent); KS.utsusu(bun, b).then(function () { b.textContent = 'コピーしました'; }, function () { b.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { b.textContent = t; }, 1800); }); };
  };
  // URL を写す（事務所案内・候補者のページ）
  qa('[data-utsusu-url]').forEach(function (b) { b.hidden = false; var t = b.textContent; b.addEventListener('click', function () { KS.utsusu(location.origin + location.pathname).then(function () { b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = t; }, 1800); }, function () {}); }); });

  function hajime() {
    var gk = q('.gk'), kind = gk && (gk.className.match(/gk-([a-z]+)/) || [])[1];
    qa('.gi[data-gi]').forEach(GY.haru);
    if (gk) { qa('[data-hk][data-jibun]', gk).forEach(function (e) { if (!e.closest('[data-nokori]')) GY.hiku(e); }); if (HIRAKU[kind] && KS.ugoki()) HIRAKU[kind](gk); else if (!q('[data-hk][data-jibun]', gk)) gk.setAttribute('data-tomatta', ''); }
    GY.hakaru(); mihon(); if (gk) gk.setAttribute('data-hajime', ''); GY.hajimatta = true; d.dispatchEvent(new CustomEvent('gy:hajime'));
  }
  if (KH.hajimatta) hajime(); else d.addEventListener('kh:hajime', hajime);
})(typeof window !== 'undefined' ? window : globalThis);
