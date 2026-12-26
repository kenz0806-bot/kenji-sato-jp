/* 全ページの動き：頭の縮み方、鋼（引き出す・掛ける・止まる）、目次の目盛り、メニュー、探す、入力欄 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, HG = window.HG, KH = window.KH = {};
  function q(s, e) { return (e || d).querySelector(s); }
  function qa(s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); }
  function hiPx(e) { return parseFloat(getComputedStyle(e || root).getPropertyValue('--hi')) || 12; }
  var kiri = false;   // ページの切り替わりで、鋼がもう引き出されて来たか
  addEventListener('pagereveal', function (e) { if (!e.viewTransition) return; if (!KS.ugoki()) e.viewTransition.skipTransition(); else kiri = true; });

  /* ── 1. 頭：少し進むと縮む ── */
  var atama = q('#atama');
  function chijimi() { atama.toggleAttribute('data-chijimi', scrollY > hiPx() * 5); }
  if (atama) { addEventListener('scroll', chijimi, { passive: true }); chijimi(); }

  /* ── 2. 鋼。画面に入ったら引き出す（頭の鋼は、開いたときに） ── */
  KH.hakari = [];
  // 出番：開いた画面に見えていれば、いま。下にあるものは、見えはじめで引っこめ、しっかり見えた所で引き出す（見えない間は、止まった姿のまま）
  function deban(b, el) {
    KH.hakari.push(b); if (!KS.ugoki() || el.hasAttribute('data-shizuka')) return b;
    if (el.getBoundingClientRect().top < innerHeight * .9) { b.hirake(kiri && el.closest('.d-men,.t-top') ? 'kake' : undefined); return b; }
    var a = new IntersectionObserver(function (E) { if (E[0].isIntersecting) { a.disconnect(); if (KS.ugoki() && !b.sunda) b.matsu(); } });
    var c = new IntersectionObserver(function (E) { if (E[0].isIntersecting) { c.disconnect(); a.disconnect(); b.sunda = true; if (KS.ugoki()) b.hirake(); else b.shimau(); } }, { rootMargin: '0px 0px -22% 0px' }); a.observe(el); c.observe(el); return b;
  }
  KH.haru = function (el, o) { return deban(HG.hakari(el, o), el); };
  KH.hakaru = function () { if (HG.hakaru) qa('[data-hr]:not([data-hr-hatta])').forEach(function (el) { deban(HG.hakaru(el), q('.hr-zu', el)); }); };      // 5つの日付の道具（js/hakaru.js を読んだページだけ）
  var t0; addEventListener('resize', function () { clearTimeout(t0); t0 = setTimeout(function () { KH.hakari.forEach(function (b) { b.suBox = 0; b.resize(); }); if (KH.mokuji) KH.mokuji(); }, 80); });
  function minaShimau() { KH.hakari.forEach(function (b) { b.sunda = true; b.shimau(); }); }
  d.addEventListener('ks:ugoki', function (e) { if (!e.detail) minaShimau(); }); addEventListener('beforeprint', minaShimau);

  /* ── 3. 目次：読む時間の目盛り（1目＝10秒）。読んだ分だけ、爪が下りる ── */
  function mokuji() {
    var nav = q('.d-mokuji'), ol = nav && q('ol', nav), li = ol ? qa('li', ol) : [], koko = li.filter(function (l) { return q('a', l).pathname === location.pathname; });
    if (koko.length < 2 || innerWidth < 1100) { if (nav) nav.removeAttribute('data-hatta'); return; }
    var hi = hiPx(nav), t = 0, T = {}, setsu = qa('.m [data-setsu],.m .d-kanren').filter(function (s) { return s.id; });
    setsu.forEach(function (s) { T[s.id] = t; t += s.textContent.replace(/\s/g, '').length / 100; });      // 1分600字＝10秒100字
    var mado = (innerHeight - hi * 8 - 60) / hi, wari = 1; while (Math.max(t / wari, li.length * 3.7) > mado && wari < 3 && t / wari > li.length * 3.7) wari++;   // 低い画面では、1目を20秒・30秒に
    if (wari > 1) { for (var k in T) T[k] /= wari; t /= wari; }
    var mae = -9, y = li.map(function (l) { var x = q('a', l), id = decodeURIComponent((x.hash || '#').slice(1)), e = koko.indexOf(l) >= 0 && d.getElementById(id), s = e && (T[id] === undefined ? e.closest('[data-setsu],.d-kanren') : e), v = s && T[s.id] !== undefined ? T[s.id] : mae + 3; v = Math.max(v, mae + (x.offsetHeight / hi || 3.7)); mae = v; return v; });
    nav.style.setProperty('--nagasa', Math.ceil(Math.max(t, mae + 3)));
    li.forEach(function (l, i) { l.style.setProperty('--y', y[i].toFixed(2)); }); nav.setAttribute('data-hatta', '');
    if (!KH.mo) {
      var hako = d.createElement('div'), a = d.createElement('div'), m = d.createElement('i'), n = d.createElement('p'); a.className = 'mo-ita'; m.className = 'mo-tsume'; n.className = 'mo-ato'; [a, m, n].forEach(function (e) { e.setAttribute('aria-hidden', 'true'); });
      hako.style.position = 'relative'; nav.insertBefore(hako, ol); hako.appendChild(a); hako.appendChild(ol); hako.appendChild(m); hako.appendChild(n); KH.mo = { nav: nav, hako: hako, tsume: m, ato: n }; KH.mo.hg = HG.haru(a, { muki: 'tate', zero: 0, kazoe: 6, bai: 6, tane: 'mokuji', saki: false });
    }
    var M = KH.mo; M.T = T; M.t = t; M.hi = hi; M.wari = wari; M.setsu = setsu; M.hiroi = qa('.d-hon :is(.hr-men,.b-hyou,.b-zu,.b-toi,.b-dan,.b-kurabe,.b-kubari,.hiroi,.hk),.m .d-kanren'); M.hg.resize();
  }
  KH.mokuji = mokuji;
  function susumi() {
    var m = KH.mo; if (!m || innerWidth < 1100) return; var S = m.setsu, line = innerHeight * .4, i = -1, k; for (k = 0; k < S.length; k++) if (S[k].getBoundingClientRect().top <= line) i = k;
    var v = 0; if (i >= 0) { var r = S[i].getBoundingClientRect(), w = Math.min(1, (line - r.top) / Math.max(1, r.height)), a = m.T[S[i].id], b = i + 1 < S.length ? m.T[S[i + 1].id] : m.t; v = a + (b - a) * w; }
    m.tsume.style.setProperty('--ima', (v * m.hi).toFixed(1)); var nokori = Math.max(0, m.t - v) * m.wari / 6; m.ato.textContent = nokori < .25 ? '読み終わり' : 'あと、約' + Math.max(1, Math.round(nokori)) + '分';
    var h = m.hako.getBoundingClientRect(); m.nav.toggleAttribute('data-yokeru', m.hiroi.some(function (e) { var x = e.getBoundingClientRect(); return x.width && x.right > h.left - 8 && x.top < h.bottom + 40 && x.bottom > h.top - 24; }));
  }

  /* ── 4. メニュー：全ページが1本の鋼。触れた題の所まで、爪が走る ── */
  var menyu = q('#menyu'), btn = q('.at-menyu'), hiraki = false, uchi;
  function shizukani(on) { ['main', '#ashi', '.skip'].forEach(function (s) { var e = q(s); if (e) e.inert = on; }); }
  function akeru(on) {
    if (on === hiraki) return; hiraki = on; btn.setAttribute('aria-expanded', String(on)); q('.at-moji', btn).textContent = on ? 'とじる' : 'メニュー'; root.toggleAttribute('data-menyu', on); shizukani(on); menyu.inert = !on;
    if (on) { hariMenyu(); menyu.scrollTop = 0; } else btn.focus({ preventScroll: true });
  }
  function hariMenyu() {
    if (uchi) { uchi.resize(); return; } var hg = q('.me-hg', menyu), v = JSON.parse(hg.getAttribute('data-me')), ita = q('.hg-ita', hg); q('.hg-me', ita).style.visibility = 'hidden';
    uchi = HG.haru(ita, { zero: 0, kara: 0, made: Math.max(v.made, Math.ceil(ita.offsetWidth / hiPx(hg))), kiri: v.made, kazoe: 10, futoi: v.futoi, tane: 'menyu' }); KH.menyuIta = uchi;
    var dai = q('.me-ima-dai', hg), fun = q('.me-ima-fun', hg), moto = [dai.textContent, fun.textContent, hg.style.getPropertyValue('--n')];
    hg.style.setProperty('--n-max', Math.max(6, Math.floor(ita.offsetWidth / hiPx(hg)) - 30));
    function sasu(a) { hg.style.setProperty('--n', a ? a.getAttribute('data-n') : moto[2]); dai.textContent = a ? q('.me-dai', a).textContent : moto[0]; fun.textContent = a ? '読み終わるまで、約' + a.getAttribute('data-f') + '分' : moto[1]; }
    var L = q('.me-kumi', menyu); L.addEventListener('pointerover', function (e) { var a = e.target.closest('a'); if (a) sasu(a); }); L.addEventListener('focusin', function (e) { var a = e.target.closest('a'); if (a) sasu(a); }); L.addEventListener('pointerleave', function () { sasu(null); });
  }
  if (menyu && btn) {
    menyu.inert = true; btn.addEventListener('click', function (e) { e.preventDefault(); akeru(!hiraki); }); btn.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); akeru(!hiraki); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hiraki) akeru(false); });
    menyu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) akeru(false); });
    if (location.hash === '#menyu') akeru(true); addEventListener('pageshow', function (e) { if (e.persisted && hiraki) akeru(false); });
  }

  /* ── 5. 探す ── */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  KH.sagasu = function (input, out) {
    var t, ban = 0; function yaru() {
      var v = input.value.trim(), b = ++ban; if (!v) { out.innerHTML = ''; return; }
      KS.sagasu(v, 12).then(function (R) {
        if (b !== ban) return; var go = v.split(/[\s\u3000]+/).filter(Boolean).map(function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }), re = new RegExp('(' + go.join('|') + ')', 'gi');
        function shirushi(s) { return esc(s).replace(re, '<mark>$1</mark>'); }
        out.innerHTML = R.length ? '<p class="vh">' + R.length + '件見つかりました</p><ol>' + R.map(function (r) { return '<li><a href="' + esc(r.href) + '"><strong>' + shirushi(r.dai) + '</strong><span>' + (r.setsu ? shirushi(r.setsu) + '　' : '') + shirushi(r.nuki || '') + '</span></a></li>'; }).join('') + '</ol>' : '<p>「' + esc(v) + '」は見つかりませんでした。別の言葉でもお試しください。</p>';
      }, function () { if (b === ban) out.innerHTML = '<p>いまは探せません。下の一覧からお選びください。</p>'; });
    }
    input.addEventListener('input', function (e) { if (e.isComposing) return; clearTimeout(t); t = setTimeout(yaru, 140); }); input.addEventListener('compositionend', function () { clearTimeout(t); t = setTimeout(yaru, 60); });
    var f = input.closest('form'); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); yaru(); var a = q('a', out); if (a) a.focus(); });
  };
  var mq = q('#me-q'); if (mq) KH.sagasu(mq, q('.me-kekka'));

  /* ── 6. 入力欄：書いた長さが、下の鋼で測れる（1目＝10字） ── */
  qa('.f textarea').forEach(function (t) {
    var n = d.createElement('div'), i = d.createElement('i'); n.className = 'f-nagasa'; n.setAttribute('aria-hidden', 'true'); n.appendChild(i); t.parentNode.insertAdjacentElement('afterend', n);
    function hakaru() { n.style.setProperty('--n', Math.min(n.offsetWidth - 5, t.value.length / 10 * hiPx(n))); } t.addEventListener('input', hakaru); t.addEventListener('change', hakaru); setTimeout(hakaru, 60); KH.nagasa = hakaru;
  });

  /* ── 7. はじめる。字の形がそろってから、鋼を張る ── */
  function hajime() {
    qa('[data-hk]:not([data-jibun])').forEach(function (el) { KH.haru(el); });      // data-jibun＝そのページの js が自分で張る鋼
    KH.hakaru();
    mokuji(); if (KS.yomi) KS.yomi(susumi); susumi(); addEventListener('load', function () { mokuji(); susumi(); });
    window.__tick = window.__tick || function (dt, n) { for (var i = 0; i < (n || 1); i++) HG.susumu(dt); };
    if (d.fonts) d.fonts.ready.then(function () { KH.hakari.forEach(function (b) { b.naosu(); }); mokuji(); });
    d.addEventListener('toggle', function () { susumi(); }, true);
    KH.hajimatta = { kiri: kiri }; d.dispatchEvent(new CustomEvent('kh:hajime', { detail: { kiri: kiri } })); if (!q('.t-top')) window.__ready = true;
  }
  var z = false; function go() { if (!z) { z = true; hajime(); } }
  if (d.fonts && d.fonts.load) { d.fonts.load('600 20px "IBM Plex Sans JP"', '月決算').then(go, go); setTimeout(go, 350); } else go();
})();
