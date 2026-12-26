/* 読む側の動き。絵をほどく・読んだ所の印・道具。土台は js/kihon.js（window.KIHON）と js/kyotsu.js（window.KS） */
(function () {
  'use strict';
  var d = document, K = window.KIHON, KS = window.KS, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, YOMU = window.YOMU = window.YOMU || {};
  var m3 = function (m) { return 'matrix3d(' + m.map(function (v) { return Math.abs(v) < 1e-9 ? 0 : +v.toFixed(7); }).join(',') + ')'; };

  // ── 絵をほどく ─────────────────────────────
  // ふだんは平らな絵。触れると、目の位置が動いた分だけ紙がずれ、離すと元の1枚に戻る。奥行きは紙の高さから決める
  var TOSA = [['t24', .8], ['e-kiri', .92], ['t8', .97], ['t2', 1.12], ['awa', 1.34], ['e-sen', 1.2]];
  YOMU.hodoku = function (ba, o) {
    o = o || {}; var men = ba.firstElementChild, kami = [], S = { y: 0, t: 0, vy: 0, vt: 0, on: false }, mae = null;
    function kumu() {
      var W = men.clientWidth, H = men.clientHeight, f = Math.max(620, W * .95), r0 = men.getBoundingClientRect(), k = r0.width / W || 1;
      ba.style.perspective = f + 'px'; ba.style.perspectiveOrigin = '50% 50%';
      kami = $$(o.kami || ':scope > .ek, :scope > .e-ol > .ek', men).filter(function (e) { return e.getBoundingClientRect().width; }).map(function (e, i) {
        e.style.transform = '';
        var r = e.getBoundingClientRect(), x = (r.left - r0.left) / k, y = (r.top - r0.top) / k, w = r.width / k, h = r.height / k, c = ' ' + (e.className.baseVal === undefined ? e.className : e.className.baseVal) + ' ';
        var t = +e.getAttribute('data-tosa') || (TOSA.filter(function (q) { return c.indexOf(' ' + q[0] + ' ') >= 0; })[0] || [0, 1.04])[1];
        return { e: e, m: 'translate(' + -x + 'px,' + -y + 'px) ' + m3(K.okiba(x, y, w, h, t + (i % 3 - 1) * .035, ((i * 37) % 11 - 5) * 1.5, ((i * 53) % 9 - 4) * 1.4, W / 2, H / 2, f)) };
      });
    }
    function hiraku() { if (S.on) return; kumu(); S.on = true; men.classList.add('hodoke'); kami.forEach(function (q) { q.e.style.transform = q.m; }); }
    function tojiru() { S.on = false; men.classList.remove('hodoke'); men.style.transform = ''; kami.forEach(function (q) { q.e.style.transform = ''; }); }
    function koma(dt) {
      // そろうまでの時間は、こま数でなく時計で決める（遅い機械でも、2秒あまりでそろう）
      if (S.osoku && !window.__manual) { var n = performance.now(); dt = Math.max(dt, Math.min(.3, (n - S.n) / 1000)); S.n = n; }
      var h = S.mu ? 9 : S.osoku ? 2.7 : 5.5; S.y += (S.vy - S.y) * (1 - Math.exp(-dt * h)); S.t += (S.vt - S.t) * (1 - Math.exp(-dt * h));
      if (!S.mu && Math.abs(S.y) + Math.abs(S.t) < .06) { S.y = S.t = 0; S.osoku = false; tojiru(); return false; }
      men.style.transform = 'rotateX(' + S.t.toFixed(3) + 'deg) rotateY(' + S.y.toFixed(3) + 'deg)';
      return S.mu ? Math.abs(S.vy - S.y) + Math.abs(S.vt - S.t) > .01 : true;
    }
    function hanasu() { S.mu = false; S.vy = S.vt = 0; mae = null; if (S.on) K.ugokasu(koma); }
    // ずれた角度から来て、1枚にそろう
    S.kuru = function (y, t) { if (!KS.ugoki() || S.on) return; hiraku(); S.y = y; S.t = t; S.vy = S.vt = 0; S.osoku = true; S.n = performance.now(); men.style.transform = 'rotateX(' + t + 'deg) rotateY(' + y + 'deg)'; K.ugokasu(koma); };
    function tomeru() { if (!S.on) return; S.y = S.t = S.vy = S.vt = 0; S.mu = false; tojiru(); }
    ba.addEventListener('pointermove', function (e) {
      e.stopPropagation(); if (!KS.ugoki()) return; if (e.pointerType === 'touch' && !mae) return;
      var r = ba.getBoundingClientRect(), y, t;
      if (e.pointerType === 'touch') { y = clamp((e.clientX - mae.x) * .09, -14, 14); t = clamp((mae.y - e.clientY) * .05, -7, 7); }
      else { y = clamp(((e.clientX - r.left) / r.width - .5) * 20, -10, 10); t = clamp((.5 - (e.clientY - r.top) / r.height) * 11, -6, 6); }
      S.mu = true; S.vy = y * (o.bai || 1); S.vt = t * (o.bai || 1); hiraku(); K.ugokasu(koma);
    });
    ba.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') mae = { x: e.clientX, y: e.clientY }; });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { ba.addEventListener(n, function (e) { if (n !== 'pointerup' || e.pointerType === 'touch') hanasu(); }); });
    var W0 = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== W0) { W0 = innerWidth; tomeru(); } });
    d.addEventListener('ks:ugoki', function () { if (!KS.ugoki()) tomeru(); });
    return S;
  };

  // ── 読み終えた節の紙は、沈む ──────────────────────
  function sunda() {
    var A = $$('.d-mokuji a[href^="#"]'); if (!A.length) return;
    KS.yomi(function () { var ima = -1; A.forEach(function (a, i) { if (a.getAttribute('aria-current')) ima = i; }); A.forEach(function (a, i) { a.toggleAttribute('data-sunda', i < ima); }); });
  }

  // ── 道具 ──────────────────────────────────
  // 結果は js/yomu-dougu.js の計算で作り直す。同じ形なら中身だけを差し替えるので、紙は動いて並び直る
  function awaseru(moto, ato) {
    if (moto.nodeType !== ato.nodeType || moto.nodeName !== ato.nodeName) { moto.replaceWith(ato.cloneNode(true)); return; }
    if (moto.nodeType === 3) { if (moto.nodeValue !== ato.nodeValue) moto.nodeValue = ato.nodeValue; return; }
    if (moto.nodeType !== 1) return;
    [].slice.call(moto.attributes).forEach(function (a) { if (!ato.hasAttribute(a.name)) moto.removeAttribute(a.name); });
    [].slice.call(ato.attributes).forEach(function (a) { if (moto.getAttribute(a.name) !== a.value) moto.setAttribute(a.name, a.value); });
    var M = [].slice.call(moto.childNodes), A = [].slice.call(ato.childNodes);
    A.forEach(function (a, i) { if (M[i]) awaseru(M[i], a); else moto.appendChild(a.cloneNode(true)); });
    M.slice(A.length).forEach(function (m) { moto.removeChild(m); });
  }
  YOMU.awaseru = function (el, html) { var t = d.createElement(el.nodeName); t.innerHTML = html; [].slice.call(el.attributes).forEach(function (a) { t.setAttribute(a.name, a.value); }); awaseru(el, t); };
  YOMU.shiraseru = function (b, bun) { var m = b.getAttribute('data-moto') || b.textContent; b.setAttribute('data-moto', m); b.textContent = bun; clearTimeout(b.__t); b.__t = setTimeout(function () { b.textContent = m; }, 2000); };
  YOMU.utsuseru = function (b, f) { if (!b) return; b.addEventListener('click', function () { var x = f(); KS.utsusu(x.bun, x.el).then(function (ok) { YOMU.shiraseru(b, ok === false ? '選んだ文をコピーしてください' : 'コピーしました'); }, function () { YOMU.shiraseru(b, '選んだ文をコピーしてください'); }); }); };
  YOMU.nani = function (el) { var s = {}; $$('input,select,textarea', el).forEach(function (i) { if (!i.name) return; if (i.type === 'radio') { if (i.checked) s[i.name] = i.value; } else s[i.name] = i.type === 'checkbox' ? i.checked : i.value; }); return s; };
  function dougu() {
    if (!window.DOUGU) return;
    $$('[data-do]').forEach(function (el) {
      var D = window.DOUGU[el.getAttribute('data-do')], ire = $('.do-ire', el), zu = $('.do-zu', el), bun = $('.do-bun', el), ok = $('[data-okuru]', el), r; if (!D) return;
      if (D.kyou) ire.innerHTML = D.ire(D.hajime());
      function dasu() { r = D.dasu(YOMU.nani(ire)); YOMU.awaseru(zu, r.zu); YOMU.awaseru(bun, r.bun); if (ok) ok.setAttribute('data-okuru', r.okuru); if (D.ato) D.ato(ire, r); }
      ire.addEventListener('input', dasu); ire.addEventListener('change', dasu);
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-osu]'); if (!b || !D.osu) return; if (D.osu(b, ire, zu) !== false) dasu(); });
      YOMU.utsuseru($('[data-do-utsusu]', el), function () { return { bun: r.utsusu, el: bun }; });
      el.setAttribute('data-ikiteiru', ''); dasu();
    });
  }

  function hajime() {
    // お問い合わせの紙も、読み上げでたどれる案内のまとまりに入れる
    var ku = $('.kuro'), na; if (ku && !ku.closest('nav')) { na = d.createElement('nav'); na.setAttribute('aria-label', 'ご相談'); ku.parentNode.insertBefore(na, ku); na.appendChild(ku); }
    $$('[data-e]').forEach(function (e) { YOMU.hodoku(e); });
    sunda(); dougu(); (YOMU.ato || []).forEach(function (f) { f(); }); YOMU.mou = true;
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
