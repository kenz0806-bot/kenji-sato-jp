/* 読む側に共通の動き。窓の中の近い層を、外の景色と同じ流れで動かし、もとの所へ帰す */
(function () {
  'use strict';
  var d = document, M = window.MADO, KS = window.KS, Y = window.YOMU = { home: 0, D: 0, ato: [] };
  var $ = Y.q = function (s, e) { return (e || d).querySelector(s); }, $$ = Y.qq = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  Y.kaku = function (e, t) { if (e && e.textContent !== t) e.textContent = t; };
  if (KS.ugoki()) M.jibun = true;
  /* 道具で使う小さな手：結果の文・日付・並べ替え */
  Y.bun = function (A, e) { e = e || $('#dg-bun'); if (!e) return; var t = A.filter(Boolean).map(function (x) { return '<span>' + Y.esc(x) + '</span>'; }).join(''); if (e.innerHTML !== t) e.innerHTML = t; };
  Y.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  Y.hi = function (s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 : NaN; };
  Y.ka = function (n, tosi) { var t = new Date(n * 864e5); return (tosi === false ? '' : t.getUTCFullYear() + '年') + (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日'; };
  Y.on = function (X, f) { X.forEach(function (x) { x.addEventListener('input', f); x.addEventListener('change', f); }); };
  Y.narabe = function (oya, N) { var a = N.map(function (n) { return n.offsetTop; }); N.forEach(function (n) { oya.appendChild(n); }); if (!KS.ugoki() || !N[0].animate) return; N.forEach(function (n, i) { var d = a[i] - n.offsetTop; if (d) n.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }); }); };

  /* ── 近い層 ── n 番目の距離の物は 1/n だけ動く。地面は、地平線を軸に傾く */
  function sou() {
    var W = $('.y-mado'); if (!W) return; var L = [], miru = true, mae = 9e9, h = 1;
    function hakaru() {
      h = W.clientHeight; L = []; miru = W.getBoundingClientRect().bottom > 40;
      $$('.e', W).forEach(function (e) { if (!e.offsetParent && getComputedStyle(e).display === 'none') return; $$('[data-n],[data-c]', e).forEach(function (x) { L.push({ e: x, n: +x.dataset.n, c: +x.dataset.c, m: x.tagName === 'I' ? 'translateX(-50%) ' : '' }); }); });
      mae = 9e9;
    }
    Y.oku = function (D) {
      Y.D = D; if (Math.abs(D - mae) < .15) return; mae = D;
      for (var i = 0; i < L.length; i++) { var x = L[i]; x.e.style.transform = D ? x.n ? x.m + 'translateX(' + (D / x.n).toFixed(2) + 'px)' : 'skewX(' + (Math.atan(D / (h * (1 - x.c))) * 57.2958).toFixed(3) + 'deg)' : ''; }
      Y.ato.forEach(function (f) { f(D); });
    };
    hakaru(); addEventListener('resize', hakaru);
    new IntersectionObserver(function (E) { miru = E[E.length - 1].isIntersecting; }).observe(W);
    var k = M.k; if (!k || !KS.ugoki()) return;
    var sv = 0; Y.home = k.nagare; if (scrollY < innerHeight * .3) k.nagare -= Math.min(600, innerWidth * .7); M.mokuhyou = 0; Y.oku(k.nagare - Y.home);
    var toki = 0, y0 = scrollY;
    M.mawasu(function (dt) {
      var q = performance.now(); if (!window.__manual && toki) dt = Math.min(.5, (q - toki) / 1000); toki = q;
      if (!KS.ugoki()) { k.nagare = Y.home; Y.oku(0); return; }
      sv = sv * Math.exp(-dt / .5) + (scrollY - y0) * (miru ? 1.6 : 5); y0 = scrollY; sv = Math.max(-900, Math.min(900, sv)); k.nagare += sv * dt;
      if (!miru) { Y.home = k.nagare; Y.oku(0); return; }
      if (!M.hiiteru && Math.abs(M.v) < 60) { k.nagare += (Y.home - k.nagare) * (1 - Math.exp(-dt / .62)); if (Math.abs(k.nagare - Y.home) < .2) k.nagare = Y.home; }
      Y.oku(k.nagare - Y.home);
    });
  }

  /* ── いま読んでいる節 ── 右の縁に、名前と、読んだ長さ */
  function ima() {
    var H = $('.y-hon'), T = $$('[data-mokuji] a'); if (!H || !T.length) return;
    var b = d.createElement('div'), s = d.createElement('span'); b.className = 'y-ima'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; b.appendChild(s); d.body.appendChild(b);
    KS.yomi(function (r) { var a = T.filter(function (t) { return t.getAttribute('href') === '#' + r.id; })[0]; if (a) { var x = $('span', a); if (s.innerHTML !== x.innerHTML) s.innerHTML = x.innerHTML; } b.classList.toggle('mieru', !!a && r.wariai > 0 && r.wariai < 1); T.forEach(function (t) { if (t === a) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); });
  }

  /* ── 写す ── */
  function utsusu() {
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-utsusu]'); if (!b) return; var a = $(b.dataset.utsusu); if (!a) return;
      var t = a.innerText.trim(), na = b.dataset.na || (b.dataset.na = b.textContent);
      Promise.resolve(KS.utsusu(t, b)).then(function () { b.textContent = '写しました'; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = na; }, 2400); });
    });
  }

  /* ── 表の札 ── 印に触れると、続きが開く */
  function aku(b, k) { b.setAttribute('aria-expanded', b.closest('tr').classList.toggle('aku', k)); }
  d.addEventListener('click', function (e) { var b = e.target.closest('.hr'); if (b) aku(b); });
  addEventListener('hashchange', function () { var r = d.getElementById(location.hash.slice(1)), b = r && $('.hr', r); if (b) aku(b, true); });

  /* ── 印刷 ── 1つだけ開く組も、紙では全部開く */
  addEventListener('beforeprint', function () { $$('details[name]').forEach(function (x) { x.dataset.kumi = x.getAttribute('name'); x.removeAttribute('name'); }); }, true);
  addEventListener('afterprint', function () { $$('details[data-kumi]').forEach(function (x) { x.setAttribute('name', x.dataset.kumi); }); });

  d.addEventListener('DOMContentLoaded', function () {
    sou(); ima(); utsusu();
  });
})();
