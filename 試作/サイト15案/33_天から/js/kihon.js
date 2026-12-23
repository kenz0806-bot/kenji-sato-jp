/* 全ページ共通の動き：空を始める・頭が縮む・メニュー・探す・いまの高さ・開閉・ページの上へ・ページの移り方 */
(function () {
  'use strict';
  var D = document, R = D.documentElement, W = window, KS = W.KS || {}, q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var ugoki = function () { return !KS.ugoki || KS.ugoki(); }, keta = function (m) { return String(Math.round(m)).replace(/\B(?=(\d{3})+$)/g, ','); };

  // ── 頭の空 ──
  function hajime(el) { if (el.__sora || !W.Ten) return el.__sora || null; var s = Ten.hajime(el); if (!s) { var i = new Image(); i.alt = ''; i.src = el.getAttribute('data-e') || 'img/sora/' + R.getAttribute('data-p') + '.webp'; el.appendChild(i); } return s || null; }
  W.Sora = { hajime: hajime }; W.__tick = function (dt, k) { if (W.Ten) Ten.tick(dt, k); };
  var E = Q('.sora[data-sora]'), sora = E[0] ? hajime(E[0]) : null;
  // 2つめからの空は、近づいてから始める
  if (E.length > 1) { var ioS = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { ioS.unobserve(x.target); hajime(x.target); } }); }, { rootMargin: '30% 0px' }); E.slice(1).forEach(function (x) { ioS.observe(x); }); }
  if (R.getAttribute('data-shurui') !== 'top') { if (sora) sora.deki.then(function () { W.__ready = true; }, function () { W.__ready = true; }); else W.__ready = true; }

  // ── 送り：頭が縮む・いまの高さ ──
  var me = q('.me'), ima = q('.me-ima'), suuji = q('.me-ima b'), ue = me ? +me.getAttribute('data-ue') : 0, shita = me ? +me.getAttribute('data-shita') : 0, tanomi = 0, mM = 1, mP = 1;
  function hakaru() { mM = me && q('.me-naka') ? q('.me-naka').clientHeight : 1; mP = Math.max(1, D.documentElement.scrollHeight - W.innerHeight); }
  function okuri() {
    tanomi = 0; var y = W.scrollY, w = Math.min(1, Math.max(0, y / mP)); if (y > 24) R.setAttribute('data-susunda', ''); else R.removeAttribute('data-susunda');
    if (sora && y < W.innerHeight * 1.2) sora.okuru(y); if (ima) { ima.style.top = (w * 100).toFixed(2) + '%'; suuji.textContent = keta(ue + (shita - ue) * w); }
  }
  W.addEventListener('scroll', function () { if (!tanomi) tanomi = requestAnimationFrame(okuri); }, { passive: true }); W.addEventListener('resize', function () { hakaru(); okuri(); }); W.addEventListener('load', function () { hakaru(); okuri(); });
  if (W.ResizeObserver) new ResizeObserver(hakaru).observe(D.body); hakaru(); okuri();
  // 目盛りの上を、いつも同じ速さで降りる（画面の送りには、つられない）
  var hito = q('.me-hito'), koko = 0, HAYA = (W.Ten ? Ten.HAYA : .045) * Math.min(W.innerHeight, W.innerWidth * .66);
  if (hito) setInterval(function () { if (D.hidden || !ugoki() || W.__manual) return; koko = Math.min(mP, koko + HAYA * .5); hito.style.transform = 'translateY(' + (koko / mP * mM).toFixed(1) + 'px)'; W.__koko = koko; }, 500);

  // ── メニュー（上から下りる幕） ──
  var n = q('#menyu'), h = q('.a-hiraku'), ji = q('.a-hiraku span'), aketa = false, soto = Q('main,.z,.me,.a-na,.a-nav');
  function akeru(on, modosu) { if (on === aketa) return; aketa = on; if (on) R.setAttribute('data-menyu', ''); else R.removeAttribute('data-menyu'); h.setAttribute('aria-expanded', String(on)); ji.textContent = ji.getAttribute(on ? 'data-toji' : 'data-hiraku'); soto.forEach(function (x) { x.inert = on; }); if (on) { n.scrollTop = 0; setTimeout(function () { var s = q('#sagasu'); if (aketa && matchMedia('(min-width:720px)').matches) s.focus({ preventScroll: true }); }, 60); } else if (modosu) h.focus({ preventScroll: true }); }
  if (n && h) {
    h.addEventListener('click', function (e) { e.preventDefault(); akeru(!aketa, true); }); h.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); akeru(!aketa, true); } });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aketa) akeru(false, true); else if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((D.activeElement || {}).tagName || '')) { e.preventDefault(); akeru(true); } });
    n.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) akeru(false); });
    n.addEventListener('keydown', function (e) { if (e.key !== 'Tab') return; var L = Q('a[href],input', n).filter(function (x) { return x.offsetParent; }); if (!e.shiftKey && D.activeElement === L[L.length - 1]) { e.preventDefault(); h.focus(); } });
  }
  // ── 探す ──
  var s = q('#sagasu'), kk = q('#n-kekka'), kz = q('.n-kazu'), hy = q('.n-hyou'), mt, ban = 0;
  function shirushi(p, t, w) { var i = w ? t.toLowerCase().indexOf(w.toLowerCase()) : -1; if (i < 0) { p.appendChild(D.createTextNode(t)); return; } p.appendChild(D.createTextNode(t.slice(0, i))); var m = D.createElement('mark'); m.textContent = t.slice(i, i + w.length); p.appendChild(m); p.appendChild(D.createTextNode(t.slice(i + w.length))); }
  if (s && KS.sagasu) s.addEventListener('input', function () {
    clearTimeout(mt); var w = s.value.trim(), b = ++ban; if (!w) { kk.hidden = true; hy.hidden = false; kz.textContent = ''; return; }
    mt = setTimeout(function () { KS.sagasu(w, 12).then(function (L) { if (b !== ban) return; kk.textContent = ''; L.forEach(function (x) { var li = D.createElement('li'), a = D.createElement('a'), g = D.createElement('strong'), k = D.createElement('span'); a.href = x.href; shirushi(g, x.dai + (x.setsu && x.setsu !== x.dai ? '　' + x.setsu : ''), w); shirushi(k, x.nuki || '', w); a.appendChild(g); a.appendChild(k); li.appendChild(a); kk.appendChild(li); }); kk.hidden = !L.length; hy.hidden = !!L.length; kz.textContent = L.length ? L.length + '件' : '見つかりませんでした。'; }).catch(function () { kk.hidden = true; hy.hidden = false; kz.textContent = '読み込めませんでした。下の一覧から選べます。'; }); }, 140);
  });

  // ── ページの上へ：物は、来た時と同じ速さで昇っていく ──
  Q('a[href="#top"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); if (sora && sora.noboru) sora.noboru(); W.scrollTo({ top: 0, behavior: ugoki() ? 'smooth' : 'auto' }); q('.a-na a').focus({ preventScroll: true }); }); });

  // ── ページの移り方：高さの差だけ、上か下へ流れる ──
  var T = {}; Q('#menyu a[data-p]').forEach(function (a) { var m = q('.n-m', a); if (m) T[a.getAttribute('data-p')] = +(m.textContent.replace(/,/g, '') || 0); });
  function kimeru(muki, byou) { R.style.setProperty('--muki', muki); R.style.setProperty('--ido', byou + 's'); }
  try { var j = JSON.parse(sessionStorage.getItem('ten-ido') || 'null'); if (j) { sessionStorage.removeItem('ten-ido'); kimeru(j[0], j[1]); } } catch (e) {}
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-p]'); if (!a || e.metaKey || e.ctrlKey || a.target) return; var x = T[R.getAttribute('data-p')], y = T[a.getAttribute('data-p')]; if (y === undefined) y = 0; if (x === undefined) x = 8421; var sa = x - y, b = +(.25 + .25 * Math.min(1, Math.abs(sa) / 8421)).toFixed(2); kimeru(sa >= 0 ? 1 : -1, b); try { sessionStorage.setItem('ten-ido', JSON.stringify([sa >= 0 ? 1 : -1, b])); } catch (x2) {} });
  // 読み進み（--yomi）
  if (KS.yomi && q('[data-yomu]')) KS.yomi(function () {});
})();
