/* 全ページ共通の動き：頭が縮む・メニュー・探す・リンクの下線・頭の柱（読んだ節が消える）・ページの上へ */
(function () {
  'use strict';
  var D = document, R = D.documentElement, W = window, KS = W.KS || {}, q = function (s, e) { return (e || D).querySelector(s); }, Q = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var ugoki = function () { return !KS.ugoki || KS.ugoki(); };
  function tomaru() { if (ugoki()) R.removeAttribute('data-tomaru'); else R.setAttribute('data-tomaru', ''); } tomaru(); D.addEventListener('ks:ugoki', tomaru);

  // ── 頭が縮む ──
  var tanomi = 0; function okuri() { tanomi = 0; if (W.scrollY > 24) R.setAttribute('data-susunda', ''); else R.removeAttribute('data-susunda'); }
  W.addEventListener('scroll', function () { if (!tanomi) tanomi = requestAnimationFrame(okuri); }, { passive: true }); okuri();

  // ── リンクの下線は、漢字の下にだけ引く（漢字の無い言葉は、ぜんぶに引く） ──
  var kan; try { kan = new RegExp('(\\p{Script=Han}+)', 'u'); } catch (e) { kan = /([\u3400-\u9fff\u3005]+)/; }
  Q('main p a,main dd a,main td a,main .b-ul a,main .b-ol a,main figcaption a').forEach(function (a) {
    if (a.className || q('img,svg,strong', a) || !kan.test(a.textContent)) return; a.classList.add('kl');
    var w = D.createTreeWalker(a, NodeFilter.SHOW_TEXT), L = [], n; while ((n = w.nextNode())) L.push(n);
    L.forEach(function (t) { var b = t.data.split(kan); if (b.length < 2) return; var f = D.createDocumentFragment(); b.forEach(function (x, i) { if (!x) return; if (i % 2) { var s = D.createElement('span'); s.className = 'kj'; s.textContent = x; f.appendChild(s); } else f.appendChild(D.createTextNode(x)); }); t.parentNode.replaceChild(f, t); });
  });

  // ── 頭の柱：触れるとその節の名、押すとそこへ。読んだ節は消える ──
  var ha = q('.ha'), nafuda = q('.ha-na');
  if (ha) {
    var dai = {}; Q('[data-mokuji] a').forEach(function (a) { dai[(a.getAttribute('href') || '').slice(1)] = a.textContent.trim(); });
    var na = function (id) { var s = D.getElementById(id), h = s && q('.s-midashi', s); return dai[id] || (h ? h.textContent.trim() : ''); };
    Q('i[data-h]', ha).forEach(function (i) {
      var id = i.dataset.h; i.addEventListener('pointerenter', function () { nafuda.textContent = na(id); nafuda.classList.add('deru'); }); i.addEventListener('pointerleave', function () { nafuda.classList.remove('deru'); });
      i.addEventListener('click', function () { var s = D.getElementById(id); if (!s) return; s.scrollIntoView({ behavior: ugoki() ? 'smooth' : 'auto', block: 'start' }); history.replaceState(null, '', '#' + id); });
    });
    var S = Q('.d-hon [data-setsu]').filter(function (s) { return s.id; }), yonda = function () { var L = W.innerHeight * .7; S = S.filter(function (s) { if (s.getBoundingClientRect().bottom < L) { Q('i[data-h="' + s.id + '"]', ha).forEach(function (i) { i.setAttribute('data-yonda', ''); }); return false; } return true; }); };
    var ma = 0; W.addEventListener('scroll', function () { if (W.scrollY < 80 || ma) return; ma = setTimeout(function () { ma = 0; yonda(); }, 120); }, { passive: true });
  }

  // ── メニュー ──
  var n = q('#menyu'), h = q('.a-hiraku'), ji = h && q('span', h), aketa = false, soto = Q('main,.z,.a-na,.a-nav,.ha');
  function akeru(on, modosu) {
    if (on === aketa) return; aketa = on; if (on) R.setAttribute('data-menyu', ''); else R.removeAttribute('data-menyu'); h.setAttribute('aria-expanded', String(on)); ji.textContent = ji.getAttribute(on ? 'data-toji' : 'data-hiraku'); soto.forEach(function (x) { x.inert = on; });
    if (on) { n.scrollTop = 0; setTimeout(function () { if (aketa && matchMedia('(min-width:720px)').matches) q('#sagasu').focus({ preventScroll: true }); }, 60); } else if (modosu) h.focus({ preventScroll: true });
  }
  if (n && h) {
    h.addEventListener('click', function (e) { e.preventDefault(); akeru(!aketa, true); }); h.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); akeru(!aketa, true); } });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aketa) akeru(false, true); else if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((D.activeElement || {}).tagName || '')) { e.preventDefault(); akeru(true); } });
    n.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) akeru(false); });
    n.addEventListener('keydown', function (e) { if (e.key !== 'Tab') return; var L = Q('a[href],input', n).filter(function (x) { return x.offsetParent; }); if (!e.shiftKey && D.activeElement === L[L.length - 1]) { e.preventDefault(); h.focus(); } });
  }
  // ── 探す ──
  var s = q('#sagasu'), kk = q('#n-kekka'), kz = q('.n-kazu'), hy = q('.n-hyou'), mt, ban = 0;
  function hikaru(p, t, w) { var i = w ? t.toLowerCase().indexOf(w.toLowerCase()) : -1; if (i < 0) { p.appendChild(D.createTextNode(t)); return; } p.appendChild(D.createTextNode(t.slice(0, i))); var m = D.createElement('mark'); m.textContent = t.slice(i, i + w.length); p.appendChild(m); p.appendChild(D.createTextNode(t.slice(i + w.length))); }
  if (s && KS.sagasu) s.addEventListener('input', function () {
    clearTimeout(mt); var w = s.value.trim(), b = ++ban; if (!w) { kk.hidden = true; hy.hidden = false; kz.textContent = ''; return; }
    mt = setTimeout(function () { KS.sagasu(w, 12).then(function (L) { if (b !== ban) return; kk.textContent = ''; L.forEach(function (x) { var li = D.createElement('li'), a = D.createElement('a'), g = D.createElement('strong'), k = D.createElement('span'); a.href = x.href; hikaru(g, x.dai + (x.setsu && x.setsu !== x.dai ? '　' + x.setsu : ''), w); hikaru(k, x.nuki || '', w); a.appendChild(g); a.appendChild(k); li.appendChild(a); kk.appendChild(li); }); kk.hidden = !L.length; hy.hidden = !!L.length; kz.textContent = L.length ? L.length + '件' : '見つかりませんでした。'; }).catch(function () { kk.hidden = true; hy.hidden = false; kz.textContent = '読み込めませんでした。下の一覧から選べます。'; }); }, 140);
  });

  // ── ページの上へ ──
  Q('a[href="#top"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); W.scrollTo({ top: 0, behavior: ugoki() ? 'smooth' : 'auto' }); q('.a-na a').focus({ preventScroll: true }); }); });
  if (KS.yomi && q('[data-yomu]')) KS.yomi(function () {});
  if (R.getAttribute('data-shurui') !== 'top') W.__ready = true;
})();
