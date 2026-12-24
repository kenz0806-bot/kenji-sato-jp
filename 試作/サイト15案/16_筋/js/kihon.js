/* 16　全ページ共通の動き。頭・総目次・探す・問いと引き出し線・節の下線・触れた時の応え・開閉・選んだ字。
   長さは3つだけ：触れる .18秒／紙と組み .45秒／引き出す .7秒。線は js/enpitsu.js（EN）が引く */
(function () {
  'use strict';
  var d = document, H = d.documentElement, EN = window.EN, KS = window.KS, KAN = 'cubic-bezier(.16,1,.3,1)', $ = function (s, e) { return (e || d).querySelector(s); }, A = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var M = 18, BIRO = false; function hakaru() { M = parseFloat(getComputedStyle(d.body).fontSize) || 18; BIRO = innerWidth >= 1180; EN.m = M; } hakaru();
  H.classList.add('en');
  function himatsubushi(f) { window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300); }
  function tomari() { H.classList.toggle('tomari', !EN.ugoki()); } tomari(); d.addEventListener('ks:ugoki', tomari);

  // ── 総目次 ─────────────────────────────
  var me = $('#menyu'), mb = $('.ten-menyu'), mq = $('#me-q'), mk = $('.me-kekka'), mz = $('.me-kazu'), mm = $('.me-mokuji'), waki = A('#main,.toi-hako,.oku'), msen = null;
  if (me && mb) {
    me.inert = true; A('.me-kumi').forEach(function (k) { A('li', k).forEach(function (l, i) { l.style.setProperty('--i', i + 1); }); });
    var hiraku = function (on) {
      if (on === H.classList.contains('menyu-ari')) return; H.classList.toggle('menyu-ari', on); mb.setAttribute('aria-expanded', on); me.inert = !on; waki.forEach(function (e) { e.inert = on; });
      if (msen) { msen.toru(); msen = null; }
      if (on) { me.scrollTop = 0; me.focus({ preventScroll: true }); var a = $('.mo-gyo[aria-current] .mo-dai'); if (a) EN.matsu(EN.ugoki() ? .42 : 0, function () { if (H.classList.contains('menyu-ari')) msen = EN.shita(a, { tane: 'menyu' }); }); }
      else { mb.focus({ preventScroll: true }); if (mq.value) { mq.value = ''; sagasu(); } }
    };
    mb.addEventListener('click', function (e) { e.preventDefault(); hiraku(!H.classList.contains('menyu-ari')); });
    mb.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); mb.click(); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && H.classList.contains('menyu-ari')) hiraku(false); });
    me.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname && a.hash) hiraku(false); });
    // 探す。当たった言葉の下に、青い線が走る
    var ban = 0, yoyaku = 0, hit = [];
    var sagasu = function () {
      var w = mq.value.trim(), k = ++ban; hit.forEach(function (s) { s.toru(); }); hit = []; if (!w) { mk.textContent = ''; mz.textContent = ''; mm.hidden = false; return; }
      KS.sagasu(w, 8).then(function (L) {
        if (k !== ban) return; mk.textContent = ''; mm.hidden = L.length > 0; mz.textContent = L.length ? '' : '「' + w + '」は、見つかりませんでした。';
        L.forEach(function (x) {
          var li = d.createElement('li'), a = d.createElement('a'), t = d.createElement('span'), n = d.createElement('span'), s = d.createElement('span'); a.href = x.href; a.setAttribute('data-p', x.na); a.setAttribute('data-nashi', ''); t.className = 'mk-dai'; n.className = 'mo-no'; n.setAttribute('aria-hidden', 'true'); s.className = 'mk-soe';
          shirusu(t, x.dai, w); n.textContent = getComputedStyle($('.menyu a[data-p="' + x.na + '"]') || a).getPropertyValue('--no').replace(/["'\s]/g, ''); shirusu(s, [x.setsu, x.nuki].filter(Boolean).join('　'), w); a.append(t, n, s); li.appendChild(a); mk.appendChild(li);
        });
        A('mark', mk).slice(0, 3).forEach(function (e, i) { hit.push(EN.shita(e, { okure: .06 + i * .12, tane: w + i })); });
      });
    };
    var shirusu = function (e, t, w) { t = String(t || ''); var i = t.toLowerCase().indexOf(w.toLowerCase()); if (i < 0) { e.textContent = t; return; } var b = d.createElement('mark'); b.textContent = t.slice(i, i + w.length); e.append(t.slice(0, i), b, t.slice(i + w.length)); };
    mq.addEventListener('input', function () { clearTimeout(yoyaku); yoyaku = setTimeout(sagasu, 150); });
    mq.form.addEventListener('submit', function (e) { e.preventDefault(); sagasu(); var a = $('a', mk); if (a) a.focus(); });
  }

  // ── 頭：題が見えなくなったら、事務所名の後ろが「いま読んでいる節の題」に組み替わる ──
  var ha = $('.ten-hashira span'), h1 = $('h1'), motoHa = ha ? ha.textContent : '', imaHa = motoHa;
  function hashira(t) {
    if (!ha || t === imaHa) return; imaHa = t; if (!EN.ugoki() || !H.classList.contains('sagatta')) { ha.textContent = t; return; }
    ha.textContent = ''; [].slice.call(t, 0, 40).forEach(function (c, i) { var e = d.createElement('span'); e.className = 'hk'; e.textContent = c; e.style.transform = 'translateX(1.6em)'; e.style.opacity = 0; e.style.transitionDelay = i * 14 + 'ms'; ha.appendChild(e); });
    void ha.offsetWidth; A('.hk', ha).forEach(function (e) { e.style.transform = e.style.opacity = ''; }); setTimeout(function () { if (imaHa === t) ha.textContent = t; }, 520 + t.length * 14);
  }
  // キーで移るときは、その場所へすぐ動く。指やマウスのときは、なめらかに
  addEventListener('keydown', function (e) { if (e.key === 'Tab') H.style.scrollBehavior = 'auto'; }, true); addEventListener('pointerdown', function () { H.style.scrollBehavior = ''; }, true);
  if (h1 && window.IntersectionObserver) new IntersectionObserver(function (L) { var x = L[L.length - 1]; H.classList.toggle('sagatta', !x.isIntersecting && x.boundingClientRect.top < innerHeight / 2); }, { rootMargin: '-56px 0px 0px' }).observe(h1);
  EN.daiji = function (s) { var h = s && (s.matches('.s-midashi') ? s : $('.s-midashi,.f-dai', s)); if (!h) return ''; h = h.cloneNode(true); A('.s-en,.s-bangou,.vh,canvas', h).forEach(function (x) { x.remove(); }); return h.textContent.trim(); };

  // ── 読み進み：左の余白を、短い青い線が下りる ──────────────
  var ys = $('.yomi-sen'); if (ys && !$('[data-yomi-nashi]')) EN.matsu(0, function () { EN.hiku(ys, [[0, 0], [.6, ys.offsetHeight]], { futosa: BIRO ? 3.6 : 2.6, toki: .45, tane: 'yomi', yumi: .4, me: 1.4 }); });
  if (KS.yomi) KS.yomi(function (s) { hashira(EN.daiji(s.setsu) || motoHa); });

  // ── 節に着くと、題の下に一度だけ線。次の節に着くと、前の線は薄くなって残る ──
  var mae = null;
  function tsuita(h) { if (h.__sen) return; if (mae) mae.usuku(); mae = h.__sen = EN.shita(h, { futosa: Math.max(3, parseFloat(getComputedStyle(h).fontSize) * .13), tane: 'dai' }); }
  EN.tsuita = tsuita;
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); tsuita(x.target); } }); }, { rootMargin: '-56px 0px -34% 0px', threshold: 1 });
    A('[data-setsu]>.s-midashi:not([data-nashi])').forEach(function (h) { io.observe(h); });
    // 読み終えた節の題の脇に、点を1つ
    var io2 = new IntersectionObserver(function (L) { L.forEach(function (x) { if (!x.isIntersecting && x.boundingClientRect.bottom < innerHeight * .55 && x.rootBounds) { var h = $('.s-midashi', x.target); io2.unobserve(x.target); if (h && !h.__ten && h.__sen) { h.__ten = true; var q = h.getBoundingClientRect(), y = parseFloat(getComputedStyle(h).lineHeight) / 2, z = BIRO ? -1.3 * M : -.82 * M; EN.hiku(h, [[z, y + 1.5], [z + 3.5, y - 1.5]], { futosa: BIRO ? 8 : 6, toki: .14, tane: 'ten', yumi: 0, bure: 0, nuke: 0, kona: 0 }); } } }); }, { rootMargin: '0px 0px -45% 0px' });
    A('[data-setsu]').forEach(function (s) { io2.observe(s); });
  }

  // ── 問いから、答えの節まで。紙の端を伝う引き出し線 ────────────
  var toi = $('.toi[data-kotae]'), hs = null, saki = null, L1 = 0;
  function kotae() { var k = toi.getAttribute('data-kotae'); if (k === '0') return null; var s = /^\d+$/.test(k) ? A('main [data-setsu],main section.s')[+k - 1] : d.getElementById(k); if (!s) return null; return { s: s, h: $('.s-midashi,.f-dai,h2,h3', s) || s }; }
  function hikidashi(sugu) {
    if (!toi || toi.classList.contains('sumi')) return; var k = kotae(); if (!k) return; var mk = hs ? hs.nagasaIma : 0; if (hs) hs.toru();
    var l = EN.gyo(toi).pop(), e = EN.gyo(k.h).pop(), Y = scrollY; if (!l || !e) return; var W = H.clientWidth, x = W - (BIRO ? 1.5 * M : .46 * M), r = Math.min(1.6 * M, 26), sx = l.x1 + .55 * M, sy = l.mid + Y + M * .1, se = e.x1 + 1.5 * M > x - r, ex = e.x1 + .9 * M, ey = e.mid + Y - (se ? 1.1 * e.fs : 0); if (ey - sy < 4 * r) return;   // 題が右いっぱいなら、題の手前で止める
    var T = [[sx, sy]], i; if (x - sx > r * 1.4) T.push([x - r, sy + 1]); for (i = 1; i < 8; i++) T.push([x - r + r * Math.sin(i / 8 * Math.PI / 2), sy + 1 + r * (1 - Math.cos(i / 8 * Math.PI / 2))]); T.push([x, sy + r + 1], [x, ey - (se ? 0 : r)]); if (!se) { for (i = 1; i < 8; i++) T.push([x - r * (1 - Math.cos(i / 8 * Math.PI / 2)), ey - r + r * Math.sin(i / 8 * Math.PI / 2)]); T.push([x - r, ey], [ex, ey + 1.5]); }
    hs = EN.nagai(d.body, T, { futosa: BIRO ? 3.4 : 2.6, tane: location.pathname, bure: 1.5 }); hs.nagasaIma = mk; hs.ey = ey; hs.sy = sy; hs.k = k; hs.ato = function (n) { hs.nagasaIma = n; if (n >= hs.nagasa - 2 && k.h.matches('.s-midashi')) tsuita(k.h); }; saki = function (hayaku) { var y = scrollY + innerHeight * (hs.ey < scrollY + innerHeight * .92 ? 1 : .8), a = hs.ashi, lo = 0, hi = a.n; if (y >= hs.ey) lo = a.n; else while (lo < hi) { var c = lo + hi >> 1; if (a.Y[c] < y) lo = c + 1; else hi = c; } hs.saki(hs.nagasa * lo / a.n, hayaku); }; if (mk) hs.saki(mk, true); saki(sugu);
  }
  EN.hikinaosu = function () { if (hs) { var k = hs.nagasaIma; hikidashi(true); hs.saki(k, true); } };
  addEventListener('scroll', function () { if (saki) saki(); }, { passive: true });

  // ── 触れた時：字の下を線が走り、離れると薄くなって消える ──────────
  var HAKO = '.b-botan,.d-cta .r-ask a,.f-okuru', NASHI = '[data-nashi],.toi,.skip,.ten-na,.h-e', fure = new Map();
  function mato(a) { return $('.s-dai,.mo-dai,.mt,.t-toi,.oku-dai', a) || (a.children.length === 1 && a.firstElementChild.tagName === 'SPAN' ? a.firstElementChild : a); }
  function sawaru(a) { if (fure.has(a) || a.matches(NASHI) || a.querySelector('img')) return; var s = a.matches(HAKO) ? EN.kakomu(a, { px: 7, py: 6, futosa: 3.2, toki: .42, tane: 'botan' }) : EN.shita(mato(a), { toki: undefined, tane: a.href || 'a' }); fure.set(a, s); }
  function hanareru(a) { var s = fure.get(a); if (!s) return; fure.delete(a); keshi(s); }
  function doko(e) { return e.target.closest && e.target.closest('a[href],' + HAKO); }
  d.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch') return; var a = doko(e); if (a) sawaru(a); });
  d.addEventListener('pointerout', function (e) { var a = doko(e); if (a && !(e.relatedTarget && a.contains(e.relatedTarget)) && a !== d.activeElement) hanareru(a); });
  d.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') { var a = doko(e); if (a) { sawaru(a); setTimeout(function () { hanareru(a); }, 900); } } });
  d.addEventListener('focusin', function (e) { var a = doko(e); if (a && a.matches(':focus-visible') && !a.matches('.ten-menyu')) sawaru(a); }); d.addEventListener('focusout', function (e) { var a = doko(e); if (a) hanareru(a); });

  // ── 開閉：行のあいだが空いて、答えが入る。左に傍線 ───────────
  function bousen(n) { if (n.__sen || n.matches('.f-bunrei .t-naka')) return; var h = n.clientHeight - 2.4 * M; if (h < 8) return; var x = innerWidth < 720 ? -.5 * M : .35 * M; if (getComputedStyle(n).position === 'static') n.style.position = 'relative'; n.__sen = EN.hiku(n, [[x, .4 * M], [x + 1, .4 * M + h]], { futosa: 3.2, toki: Math.min(.7, .25 + h / 900), tane: 'bou' }); }
  function toru(n) { if (n && n.__sen) { n.__sen.toru(); n.__sen = null; } }
  d.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('summary'); if (!s || e.defaultPrevented || e.target.closest('a')) return; var t = s.parentElement, n = s.nextElementSibling; if (!n) return; e.preventDefault();
    var akeru = t.__a ? !t.__a.ake : !t.open, h0 = t.open ? n.offsetHeight : 0; if (t.__a) { t.__a.cancel(); t.__a = null; }
    if (!EN.ugoki()) { t.open = akeru; if (akeru) bousen(n); else toru(n); ato(); return; }
    if (akeru) t.open = true; else toru(n); n.style.height = ''; var h = n.offsetHeight, p = getComputedStyle(n).paddingBottom; n.style.overflow = 'clip';
    var a = t.__a = n.animate([{ height: h0 + 'px', paddingBottom: h0 ? p : 0, opacity: h0 ? 1 : 0 }, { height: (akeru ? h : 0) + 'px', paddingBottom: akeru ? p : 0, opacity: akeru ? 1 : 0 }], { duration: 450, easing: KAN }); a.ake = akeru;
    a.onfinish = function () { t.__a = null; n.style.overflow = ''; if (!akeru) t.open = false; else bousen(n); ato(); };
  });
  // 横に並ぶ折りたたみは、中身を出す場所が1つ。開いたら、ほかを閉じる（印刷のときは、全部開いたまま）
  var suri = 0; addEventListener('beforeprint', function () { suri = 1; }); addEventListener('afterprint', function () { setTimeout(function () { suri = 0; }, 60); });
  d.addEventListener('toggle', function (e) {
    var t = e.target, k = !suri && t.open && t.matches('details') && innerWidth > 1179 && CSS.supports('selector(::details-content)') && t.closest('.k-tsui'); if (!k) return;
    A('details[open]').forEach(function (x) { if (x === t || !k.contains(x) || x.contains(t) || t.contains(x)) return; if (x.__a) { x.__a.cancel(); x.__a = null; } if (x.children[1]) { toru(x.children[1]); x.children[1].style.overflow = ''; } x.open = false; });
  }, true);
  var atoT = 0; function ato() { clearTimeout(atoT); atoT = setTimeout(function () { EN.hikinaosu(); }, 60); }
  A('details[open]').forEach(function (t) { if (t.children[1]) EN.matsu(.3, function () { bousen(t.children[1]); }); });

  // ── 文の組み直し（下層でも使う部品）。.bun[data-bun] の中の ol.bun-han>li を、はじめの文から順に組む。<b> の下に線が入り、次の文へ ──
  // 大きさは style で渡す（升）：--h 組む所の高さ／--k 字の上限（--hs --ks はスマホ）。data-itsu：mieta 見えたら｜okuru 少し送ったら｜te 自分で susumu(n) を呼ぶ
  EN.katsuji = function () {                                // 絵を先に敷いてから字を透かす（字が一瞬も消えない）
    if (EN.katsuji.sumi) return; EN.katsuji.sumi = true; EN.mekire(function (u) { H.style.setProperty('--me', 'url(' + u + ')'); });
    EN.sumi(function (u) { H.style.setProperty('--sumi-mura', 'url(' + u + ')'); setTimeout(function () { H.classList.add('sumi-ari'); }, 90); });
  };
  // 前の文。押すと、その姿に戻る。右から1字ずつ寄って出る
  EN.mukashi = function (l, f) { var b = d.createElement('button'); b.type = 'button'; [].slice.call(l.childNodes).forEach(function tsumu(n) { if (n.nodeType === 1 && n.tagName !== 'B') return [].slice.call(n.childNodes).forEach(tsumu); var o = n.nodeType === 3 ? b : b.appendChild(d.createElement('b')); [].forEach.call(n.textContent.replace(/\s*\n\s*/g, ''), function (c) { var s = d.createElement('span'); s.className = 'kk'; s.textContent = c; o.appendChild(s); }); }); l.textContent = ''; l.appendChild(b); b.addEventListener('click', f); };
  EN.kumi = function (el, o) {
    if (el.kumi) return el.kumi; EN.katsuji(); el.setAttribute('data-bun', ''); o = o || {}; var li = A('.bun-han>li', el), itsu = o.itsu || el.getAttribute('data-itsu') || 'mieta', go = li.map(function (l) { return ($('b', l) || {}).textContent; }), tan = li.map(function (l) { var t = A('.nb', l).map(function (x) { return x.textContent; }); return t.length ? t : [l.textContent.trim()]; }), S = null, mu = [], sue = li.length - 1, K = {}, B, G;
    function z(n) { return parseFloat(getComputedStyle(el).getPropertyValue('--' + n + (innerWidth < 720 ? 's' : ''))) * M; }
    function wari() { var h = z('h'), k = z('k'); G = tan.map(function (t) { return EN.wari(t, el.clientWidth, h, 1.24, k); }); el.style.setProperty('--kj', NS.apply(0, G.map(function (g) { return g.s; })) + 'px'); return G.map(function (g) { return g.g; }); }
    function NS() { return Math.max.apply(Math, arguments); }
    function sen(okure) { var b = go[B.dan] && B.basho(go[B.dan]); if (S) S.toru(); S = null; if (b && (B.dan < sue || o.sue)) S = EN.hiku(B.oki, [[b.x - b.s * .03, b.y + b.s * 1.05], [b.x + b.w + b.s * .07, b.y + b.s * 1.025]], { futosa: b.s * .165, toki: .5, okure: okure || 0, tane: 'bun', atsu: 1.02 }); return S; }
    function mae(v) { li.forEach(function (l, k) { var b = $('b', l); if (k < v && !mu[k] && b) mu[k] = EN.shita(b, { tane: 'mae' + k, okure: .34, toki: .24, futosa: parseFloat(getComputedStyle(b).fontSize) * .17, aki: -.06 }); else if (k >= v && mu[k]) { mu[k].toru(); mu[k] = null; } }); }
    K.susumu = function (n, ato) { if (S) { var s = S; S = null; s.cv.style.opacity = 0; EN.matsu(.3, function () { s.toru(); }); } B.kumu(n, function () { sen(.06); if (ato) ato(); if (o.kunda) o.kunda(B.dan); }); mae(B.dan); };
    K.naosu = function () { B.naosu(wari()); if (S) sen(); };
    li.forEach(function (l, v) { if (v < sue) EN.mukashi(l, function () { K.susumu(v < B.dan ? v : v + 1); }); });
    var g = wari(); K.B = B = new EN.Bun(el, { gyo: g, toki: o.toki || 1, okuri: 1.24, takasa: function () { return z('h'); }, saidai: function () { return z('k'); }, kawatta: o.kawatta }); $('.bun-han', el).after(B.oki); B.oki.addEventListener('click', function () { if (B.dan < sue) K.susumu(B.dan + 1); }); B.naosu(); el.kumi = K;
    function jidou() { if (!EN.ugoki()) { B.sugu(sue); mae(sue); if (o.kunda) o.kunda(sue); return; } sen(.1); EN.matsu(.95, function tsugi() { K.susumu(B.dan + 1, function () { if (B.dan < sue) EN.matsu(1.5, tsugi); }); }); }
    if (itsu === 'te') sen(); else if (itsu === 'okuru') { sen(.3); addEventListener('scroll', function f() { if (scrollY > innerHeight * .06) { removeEventListener('scroll', f); jidou(); } }, { passive: true }); if (!EN.ugoki()) jidou(); }
    else { var i = new IntersectionObserver(function (L) { if (L[0].isIntersecting) { i.disconnect(); jidou(); } }, { rootMargin: '0px 0px -22% 0px', threshold: .75 }); i.observe(B.oki); }
    return K;
  };

  // ── 書いて、送る。まちがいは欄の下に線と問い／送っている間は、鉛筆が枠を回り続ける／届くと四隅が合う（css） ──
  var fo = $('#askForm'), kago = [], mawari = 0;
  function mawaru() { var b = $('.f-okuru', fo); if (kago.length > 1) keshi(kago.shift()); if (kago[0]) kago[0].usuku(); kago.push(EN.kakomu(b, { px: 7, py: 6, futosa: 3.2, toki: 1.5, tane: 'okuru' + mawari++ })); if (EN.ugoki()) kago.t = setTimeout(mawaru, 1650); }
  function keshi(s) { (s.sen || [s]).forEach(function (x) { x.cv.style.opacity = 0; setTimeout(function () { x.toru(); }, 480); }); }
  if (fo && KS.fomu) KS.fomu(fo, {
    machigai: function (r) { var h = r.parentNode, y = h.offsetHeight + 1.5; if (!h.__sen) h.__sen = EN.hiku(h, [[-3, y], [Math.min(h.offsetWidth * .6, 14 * M), y + 2.5]], { futosa: 4.6, toki: .45, tane: r.id }); },
    naotta: function (r) { var h = r.parentNode; if (h.__sen) { h.__sen.usuku(); keshi(h.__sen); h.__sen = null; } },
    okurichuu: function (on) { var b = $('.f-okuru', fo); if (on) { fo.__na = b.textContent; b.textContent = '送信しています'; hanareru(b); mawaru(); } else { b.textContent = fo.__na; clearTimeout(kago.t); kago.forEach(keshi); kago = []; } },
    okurenai: function () { var m = $('#askMsg'); toru(m); m.__sen = EN.hiku(m, [[2, 4], [3, m.offsetHeight - 4]], { futosa: 3.2, toki: .45, tane: 'okurenai' }); if (getComputedStyle(m).position === 'static') m.style.position = 'relative'; }
  });

  // ── 目次：題・点線・いまの画面で何枚めか ────────────────
  var mo = A('[data-mokuji] a[href^="#"]'); mo.forEach(function (a) { if ($('.mt', a)) return; var t = d.createElement('span'), i = d.createElement('i'), n = d.createElement('span'); t.className = 'mt'; while (a.firstChild) t.appendChild(a.firstChild); i.className = 'mo-ten'; n.className = 'mo-no'; n.setAttribute('aria-hidden', 'true'); a.append(t, i, n); });
  function maisuu() { var h = innerHeight - 56; mo.forEach(function (a) { var e = d.getElementById(decodeURIComponent(a.hash.slice(1))); if (e) $('.mo-no', a).textContent = Math.floor((e.getBoundingClientRect().top + scrollY) / h) + 1; }); }

  // ── 選んだ字：青鉛筆で塗った跡。紙の目が透ける ────────────────
  var nuriE = null, nuriL = d.createElement('div'); nuriL.setAttribute('aria-hidden', 'true');
  himatsubushi(function () {
    EN.kami(); himatsubushi(function () {
      EN.nuriji(function (u) { nuriE = u; d.body.appendChild(nuriL); H.classList.add('nuri-ari'); });
      var s = new EN.Sen({ w: 360, h: 5, dpr: 2, me: 1.4 }), o = { futosa: 2.3, atsu: .8, tane: 'yonda', nuke: 0, iri: 0, kona: 0 }, a = EN.ashidori([[-4, 3], [364, 3]], o), c = d.createElement('canvas'), g; EN.susumu(s, a, 0, a.n, o, EN.tane('y')); c.width = s.W; c.height = s.H; g = c.getContext('2d'); var im = g.createImageData(s.W, s.H); s.usu = .42; s.nuru(0, 0, s.W - 1, s.H - 1, im.data); g.putImageData(im, 0, 0); EN.jusho(c, function (u) { H.style.setProperty('--sen-usui', 'url(' + u + ')'); });
      A('a[data-p]').forEach(function (a, i) { a.style.setProperty('--yx', -(i * 97 % 360) + 'px'); });
    });
  });
  var eranda = 0; d.addEventListener('selectionchange', function () { if (!nuriE || eranda) return; eranda = requestAnimationFrame(nuru); });
  function nuru() {
    eranda = 0; nuriL.textContent = ''; var s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return; var r = s.getRangeAt(0), w = d.createTreeWalker(r.commonAncestorContainer.nodeType === 3 ? r.commonAncestorContainer.parentNode : r.commonAncestorContainer, 4), t, q = d.createRange(), G = [], n = 0, z = EN.tane('nuri' + EN.kai);
    while ((t = w.nextNode()) && n < 500) { if (!r.intersectsNode(t) || !t.nodeValue.trim()) continue; n++; q.setStart(t, t === r.startContainer ? r.startOffset : 0); q.setEnd(t, t === r.endContainer ? r.endOffset : t.length); [].forEach.call(q.getClientRects(), function (c) { if (c.width < 1) return; var g = G[G.length - 1]; if (g && Math.abs(g.t - c.top) < 4 && c.left - g.r < 6) { g.r = Math.max(g.r, c.right); g.b = Math.max(g.b, c.bottom); } else G.push({ l: c.left, r: c.right, t: c.top, b: c.bottom }); }); }
    G.slice(0, 160).forEach(function (g) {
      var e = d.createElement('i'), fs = Math.min(g.b - g.t, (g.b - g.t) / 1.448 * 1.12), y = (g.t + g.b) / 2 - fs / 2 + scrollY, x = g.l + scrollX - 2, W = g.r - g.l + 5, P = [], k, j; for (k = 0; k <= 6; k++) P.push([z() * 5, k / 6 * 100]); for (k = 6; k >= 0; k--) P.push([W - z() * 5, k / 6 * 100]); e.className = 'nuri';
      e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + W + 'px;height:' + fs + 'px;background:url(' + nuriE + ') ' + -(x % 256) + 'px ' + -(y % 256) + 'px;clip-path:polygon(' + P.map(function (p) { return p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + '%'; }).join(',') + ')'; nuriL.appendChild(e);
    });
  }

  // ── 書体がそろってから、線を置く ─────────────────────
  var haba = innerWidth, bu = A('.bun[data-bun]'), moji = bu.map(function (e) { return $('.bun-han', e).textContent; }).join('');
  function hajime() { hakaru(); maisuu(); bu.forEach(function (e) { EN.kumi(e); }); EN.matsu(EN.ugoki() ? .35 : 0, function () { hikidashi(); if (saki) saki(); }); if (H.getAttribute('data-p') !== 'index') window.__ready = true; }
  (d.fonts && d.fonts.ready ? Promise.all([d.fonts.ready, moji ? Promise.race([d.fonts.load('500 20px "Shippori Mincho B1"', moji), new Promise(function (ok) { setTimeout(ok, 1800); })]) : 0]) : Promise.resolve()).then(hajime, hajime);
  var kae = 0; addEventListener('resize', function () { if (innerWidth === haba) return; haba = innerWidth; clearTimeout(kae); kae = setTimeout(function () { hakaru(); maisuu(); A('.bun[data-bun]').forEach(function (e) { if (e.kumi) e.kumi.naosu(); }); EN.hikinaosu(); A('.s-midashi').forEach(function (h) { if (h.__sen) { h.__sen.toru(); h.__sen = null; if (mae) tsuita(h); } }); }, 240); });
  if (window.ResizeObserver) { var takasa = 0; new ResizeObserver(function () { var h = d.body.offsetHeight; if (takasa && Math.abs(h - takasa) > 2) ato(); takasa = h; }).observe(d.body); }
  addEventListener('pageswap', function () { try { sessionStorage.setItem('ks16-n', ($('.ten') || H).getAttribute('data-n') || 0); } catch (e) {} });
  var h0 = window.claude && window.claude.hot; if (h0 && h0.snapshot) h0.snapshot(function () { return { y: scrollY }; });
})();
