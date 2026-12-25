/* 全ページ共通の動き：頭・メニュー・探す・電卓・表の鍵・印字。共通の部品 KS（js/kyotsu.js）のあとに読む */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var KH = window.KH = {};                                     // 下層の js から使える入口
  function ugoku() { return KS.ugoki() && !d.hidden; }
  function ato(ms, f) { return setTimeout(f, ms); }

  // ページの切り替わりは、止める設定のときは出さない
  addEventListener('pagereveal', function (e) { if (e.viewTransition && !KS.ugoki()) e.viewTransition.skipTransition(); });

  // ── 頭：下へ読み進めると縮む。縮むと中身が 24px 上がるので、戻る境目は、縮む境目より上に置く（同じ高さだと、伸び縮みをくり返す）
  var atama = $('[data-atama]'), na = $('.at-na'), chiisai = null;
  function chijimu() {
    var c = scrollY > (chiisai ? 100 : 140); if (!atama || c === chiisai) return; chiisai = c;
    atama.classList.toggle('is-chiisai', c); root.style.setProperty('--at', Math.max(na ? na.offsetHeight + 12 : 0, innerWidth < 860 ? c ? 56 : 68 : c ? 60 : 84) + 'px');
  }
  function hakarinaosu() { chiisai = null; chijimu(); }
  addEventListener('scroll', chijimu, { passive: true });
  addEventListener('resize', hakarinaosu);
  // 字だけを大きくする設定（25％から）では、頭を組み替える。--mj が倍率
  { let m = d.createElement('i'), f = function () { var b = m.offsetWidth / 32 || 1; root.classList.toggle('moji-ooki', b >= 1.25); root.style.setProperty('--mj', b); hakarinaosu(); }; m.className = 'moji-hakaru'; d.body.appendChild(m); f(); if (window.ResizeObserver) new ResizeObserver(f).observe(m); }
  // 1画面に収まるページには、読み進みを出さない
  { let y = $('.yomi'), shimau = function () { y.hidden = root.scrollHeight <= innerHeight + 60; }; if (y) { shimau(); addEventListener('load', shimau); addEventListener('resize', shimau); } }

  // ── 電卓：数字が言葉になる
  // KH.shaberu(el) … もう一度言う。しゃべるのは、いつも1台ずつ（順番を待つ）
  var machi = [], ima = null, tokei = [];
  function yasumu(ms, f) { tokei.push(ato(ms, f)); }
  function tsugi() { if (ima || !machi.length) return; ima = machi.shift(); iu(ima, function () { ima = null; tsugi(); }); }
  var JOUTAI = ['is-koto', 'is-ima', 'is-kieru', 'is-kazu', 'is-usui', 'is-yomeru'];
  function kesu(el, L) { L.forEach(function (c) { el.classList.remove(c); }); }
  // 言葉は、はじめから読めている。画面に入ると、そのうしろの薄い数字が1画ずつ消えて、言葉だけが残る。押したときは、いちど数字にもどってから、言う
  function iu(el, owari) {
    var g = $$('.den-g', el).length, n = $$('.den-gyou', el).length, oshita = el.__oshita; el.__oshita = 0;
    kesu(el, JOUTAI);
    if (!ugoku()) { el.classList.add('is-koto'); owari(); return; }
    el.classList.add(oshita ? 'is-kazu' : 'is-usui');
    yasumu(oshita ? 620 : el.dataset.ma ? +el.dataset.ma : 420, function () {
      if (!oshita) { el.classList.add('is-oshi'); ato(130, function () { el.classList.remove('is-oshi'); }); }
      el.classList.add('is-kieru');
      yasumu(g * 26 + 110, function () {
        kesu(el, ['is-kieru', 'is-kazu', 'is-usui']); el.classList.add('is-koto', 'is-ima'); if (!oshita) el.classList.add('is-yomeru');
        yasumu(n * 170 + 420, function () { kesu(el, ['is-ima', 'is-yomeru']); owari(); });
      });
    });
  }
  KH.shaberu = function (el, isogu) {
    if (isogu) { tokei.forEach(clearTimeout); tokei = []; if (ima && ima !== el) { kesu(ima, JOUTAI); ima.classList.add('is-koto'); } ima = null; el.__oshita = 1; machi = machi.filter(function (x) { return x !== el; }); machi.unshift(el); }
    else if (machi.indexOf(el) < 0 && ima !== el) machi.push(el);
    tsugi();
  };
  KH.den = function (el) {                                     // 電卓を使えるようにする（あとから足した分にも）
    if (el.__den) return; el.__den = 1;
    var b = $('.den-i', el); if (b) b.addEventListener('click', function () { el.classList.add('is-oshi'); ato(130, function () { el.classList.remove('is-oshi'); }); KH.shaberu(el, true); });
    if (!('IntersectionObserver' in window)) { el.classList.add('is-koto'); return; }
    if (KS.ugoki()) el.classList.add('is-usui');
    new IntersectionObserver(function (E, o) { if (E.some(function (x) { return x.isIntersecting; })) { o.disconnect(); KH.shaberu(el); } }, { threshold: .6 }).observe($('.den-k', el) || el);
  };

  // ── 印字：画面に入った瞬間に、一度だけ上から出る。入る前も読める状態のまま
  KH.insatsu = function (els) {
    if (!('IntersectionObserver' in window)) return;
    var o = new IntersectionObserver(function (E) { E.forEach(function (x) { if (!x.isIntersecting) return; o.unobserve(x.target); if (ugoku()) { x.target.classList.add('is-utsu'); x.target.addEventListener('animationend', function f(e) { if (e.target !== x.target) return; x.target.classList.remove('is-utsu'); x.target.removeEventListener('animationend', f); }); } }); });
    els.forEach(function (e) { if (e.getBoundingClientRect().top > innerHeight) o.observe(e); });   // はじめから見えている分は動かさない
  };

  // ── 表：見出しを鍵にして、押した列を濃くする
  KH.hyou = function (h) {
    var t = $('table', h), M = $$('thead th', h); if (!t || !M.length) return;
    M.forEach(function (th, i) {
      if ($('a,button', th)) return; var b = d.createElement('button'); b.type = 'button'; b.className = 'hy-kagi'; b.setAttribute('aria-pressed', 'false');
      while (th.firstChild) b.appendChild(th.firstChild); th.appendChild(b);
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        $$('.hy-kagi', h).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); $$('.is-koi', h).forEach(function (x) { x.classList.remove('is-koi'); });
        b.setAttribute('aria-pressed', String(on)); if (on) $$('tbody tr', t).forEach(function (r) { if (r.children[i]) r.children[i].classList.add('is-koi'); });
      });
    });
    function hakaru() { h.classList.remove('is-osamaru'); if (h.scrollWidth <= h.clientWidth + 2) h.classList.add('is-osamaru'); }
    hakaru(); addEventListener('resize', hakaru); if (d.fonts) d.fonts.ready.then(hakaru);
  };

  // ── メニューと、探す
  var hako = $('[data-menyu-hako]'), aki = false, modosu = null;
  function menyu(on, kara) {
    if (!hako || on === aki) return; aki = on;
    if (on) {
      modosu = d.activeElement; hako.classList.remove('is-tojiru'); hako.classList.add('is-aki'); root.classList.add('is-menyu');
      $$('[data-menyu]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
      if (kara !== 'yubi') $('#mn-sagasu').focus(); else { hako.tabIndex = -1; hako.focus({ preventScroll: true }); }
    } else {
      hako.classList.remove('is-aki'); if (KS.ugoki()) { hako.classList.add('is-tojiru'); ato(230, function () { hako.classList.remove('is-tojiru'); }); }
      root.classList.remove('is-menyu'); $$('[data-menyu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); if (modosu && modosu.focus) modosu.focus({ preventScroll: true });
    }
  }
  KH.menyu = menyu;
  function menyuHajime() {
    if (!hako) return;
    var ran = $('#mn-sagasu'), koto = $('#mn-koto'), kekka = $('#mn-kekka'), K = $$('.mn-ban a', hako), saisho = '', toki = 0, bangou = 0;
    $$('[data-menyu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('role', 'button'); b.addEventListener('click', function (e) { e.preventDefault(); menyu(!aki, e.pointerType === 'touch' ? 'yubi' : ''); }); b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); menyu(!aki); } }); });
    hako.setAttribute('role', 'dialog'); hako.setAttribute('aria-modal', 'true');
    $('[data-menyu-toji]', hako).addEventListener('click', function () { menyu(false); });
    // 触れた鍵の言葉が、窓に出る
    function deru(a) { koto.textContent = a ? a.dataset.koto || '' : saisho; }
    K.forEach(function (a) { a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') deru(a); }); a.addEventListener('focus', function () { deru(a); }); });
    $('.mn-ban', hako).addEventListener('pointerleave', function () { deru(null); });
    function narabu(E) {
      kekka.textContent = ''; kekka.hidden = !E; if (!E) return;
      if (!E.length) { var l = d.createElement('li'); l.className = 'mn-nashi'; l.textContent = '見つかりませんでした。'; kekka.appendChild(l); [['sitemap', 'サイトマップ'], ['contact', 'お問い合わせ']].forEach(function (x) { var l = d.createElement('li'), a = d.createElement('a'), b = d.createElement('b'); a.href = x[0] + '.html'; a.dataset.p = x[0]; b.textContent = x[1]; a.appendChild(b); l.appendChild(a); kekka.appendChild(l); }); return; }
      E.forEach(function (x) { var l = d.createElement('li'), a = d.createElement('a'), b = d.createElement('b'), s = d.createElement('small'); a.href = x.href; a.dataset.p = x.na; b.textContent = x.dai + (x.setsu && x.setsu !== x.dai ? '　' + x.setsu : ''); s.textContent = x.nuki; a.appendChild(b); if (x.nuki) a.appendChild(s); l.appendChild(a); kekka.appendChild(l); });
    }
    function sagasu() {
      var v = ran.value.normalize('NFKC').trim(), no = ++bangou; K.forEach(function (a) { a.classList.remove('is-atari'); });
      if (!v) { saisho = ''; deru(null); narabu(null); return; }
      var suji = v.toLowerCase(), A = K.filter(function (a) { return a.dataset.suji && (a.dataset.suji === suji || a.dataset.suji.replace('%', '') === suji); });
      A.forEach(function (a) { a.classList.add('is-atari'); }); saisho = A.length ? A[0].dataset.koto : ''; deru(null);
      KS.sagasu(v, 8).then(function (E) {
        if (no !== bangou) return; var kasanari = {}, mae = A.map(function (a) { kasanari[a.dataset.p] = 1; return { href: a.getAttribute('href'), na: a.dataset.p, dai: $('.mn-dai', a).textContent, setsu: '', nuki: a.dataset.koto }; });
        narabu(mae.concat(/^[\d%.-]+$/.test(suji) && mae.length ? [] : E.filter(function (x) { return !(kasanari[x.na] && !x.setsu); })));
      }, function () { narabu(A.length ? A.map(function (a) { return { href: a.getAttribute('href'), na: a.dataset.p, dai: $('.mn-dai', a).textContent, setsu: '', nuki: a.dataset.koto }; }) : null); });
    }
    ran.addEventListener('input', function () { clearTimeout(toki); toki = ato(140, sagasu); });
    $('[data-sagasu]', hako).addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(toki); sagasu(); ato(160, function () { var a = $('a', kekka); if (a) a.focus(); }); });
    // キーボード：Esc で閉じる、Tab は中で回る、矢印で鍵を移る
    hako.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); menyu(false); return; }
      var F = $$('a,button,input', hako).filter(function (x) { return x.offsetParent; }), i = F.indexOf(d.activeElement);
      if (e.key === 'Tab') { if (e.shiftKey && i <= 0) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && i === F.length - 1) { e.preventDefault(); F[0].focus(); } return; }
      if (/^Arrow/.test(e.key) && d.activeElement !== ran || e.key === 'ArrowDown') {
        var L = $$('a', hako).filter(function (x) { return x.offsetParent; }), k = d.activeElement.getBoundingClientRect(), yoi = null, s0 = 1e9;
        L.forEach(function (x) { if (x === d.activeElement) return; var r = x.getBoundingClientRect(), dx = r.left + r.width / 2 - k.left - (d.activeElement === ran ? 40 : k.width / 2), dy = r.top + r.height / 2 - k.top - k.height / 2, m = { ArrowRight: dx > 6 && dx + Math.abs(dy) * 4, ArrowLeft: dx < -6 && -dx + Math.abs(dy) * 4, ArrowDown: dy > 6 && dy + Math.abs(dx) * 2, ArrowUp: dy < -6 && -dy + Math.abs(dx) * 2 }[e.key]; if (m !== false && m < s0) { s0 = m; yoi = x; } });
        if (yoi) { e.preventDefault(); yoi.focus(); }
      }
    });
  }

  function hajime() {
    chijimu(); menyuHajime(); $$('[data-den]').forEach(KH.den); $$('.b-hyou').forEach(KH.hyou); KH.insatsu($$('.b-dan > li, .tape'));
    // 言葉より先に印刷するときは、言葉を出しておく
    addEventListener('beforeprint', function () { $$('[data-den]').forEach(function (e) { kesu(e, JOUTAI); e.classList.add('is-koto'); }); });
    if (!window.__ready && !$('[data-junbi]')) window.__ready = true;
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
