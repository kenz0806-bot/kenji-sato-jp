// 全ページに共通の動き：頭・メニュー・探す・読み進み・行そろえ・開閉・紙（お問い合わせ）・頭の幕
// どれも、無くても読める。動きを止める設定（端末と、足のボタン）のときは、形だけが変わる
(function () {
  'use strict';
  var D = document, H = D.documentElement, KS = window.KS, na = H.getAttribute('data-p'), top = na === 'index';
  var q = function (s, e) { return (e || D).querySelector(s); }, qa = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var KH = window.KH = { ugoki: function () { return KS ? KS.ugoki() : false; } };
  var kami = q('.kami'), menyu = q('.menyu'), hiraku = q('.hiraku'), dai = q('h1.d-dai:not([lang])') || q('.d-dai[lang] + .d-dai2');

  // ── メニュー：全ページの小さな幕。開いている間は、うしろを触れなくする
  if (menyu && hiraku) {
    var ushiro = [kami, q('main'), q('.ashi')].filter(Boolean), ran = q('#sagasu'), kekka = q('.m-kekka'), kazu = q('#m-kazu'), matsu = 0, ban = 0;
    menyu.inert = true;
    var akeru = function (on, sagasu) {
      if (on === menyu.classList.contains('aita')) return;
      menyu.classList.toggle('aita', on); H.classList.toggle('menyu-aki', on); hiraku.setAttribute('aria-expanded', String(on)); menyu.inert = !on; ushiro.forEach(function (e) { e.inert = on; });
      if (on) { menyu.scrollTop = 0; (sagasu || matchMedia('(hover: hover) and (pointer: fine)').matches ? ran : q('.m-tojiru')).focus({ preventScroll: true }); } else hiraku.focus({ preventScroll: true });
    };
    KH.menyu = akeru;
    hiraku.addEventListener('click', function () { akeru(true); });
    q('.m-tojiru').addEventListener('click', function () { akeru(false); });
    menyu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) akeru(false); });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menyu.classList.contains('aita')) { if (ran.value) { ran.value = ''; sagashi(); ran.focus(); } else akeru(false); }
      else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement.tagName)) { e.preventDefault(); akeru(true, true); ran.focus(); }
    });

    addEventListener('pageshow', function (e) { if (e.persisted) akeru(false); });      // 戻ってきたときに、開いたままにしない

    // 探す：打つたびに、全ページの一覧が、見つかった所の一覧に変わる
    var shirushi = function (t, go) { // 合った語に印を付けて返す
      var f = D.createDocumentFragment(), n = KS.narasu(t), i = 0; while (i < t.length) { var at = -1, l = 0; go.forEach(function (g) { var a = n.indexOf(g, i); if (a >= 0 && (at < 0 || a < at)) { at = a; l = g.length; } }); if (at < 0) break; f.append(t.slice(i, at)); var m = D.createElement('mark'); m.textContent = t.slice(at, at + l); f.append(m); i = at + l; } f.append(t.slice(i)); return f;
    };
    var sagashi = function () {
      var v = ran.value.trim(), kore = ++ban; if (!v) { menyu.classList.remove('sagashite'); kekka.hidden = true; kekka.textContent = ''; kazu.textContent = ''; return; }
      KS.sagasu(v, 24).then(function (R) {
        if (kore !== ban) return; var go = KS.narasu(v).split(/[\s、。・,]+/).filter(Boolean); kekka.textContent = ''; kazu.textContent = R.length ? R.length + 'か所' : '見つかりませんでした'; menyu.classList.toggle('sagashite', !!R.length); kekka.hidden = !R.length;   // 見つからないときは、全ページの一覧をそのまま見せる
       
        R.forEach(function (r) { var l = D.createElement('li'), a = D.createElement('a'), g = D.createElement('i'), s = D.createElement('span'), b = D.createElement('b'), p = D.createElement('small'), u = D.createElement('small'); a.href = r.href; a.setAttribute('data-p', r.na); g.className = 'gire'; b.append(shirushi(r.setsu || r.dai, go)); p.textContent = r.dai; u.append(shirushi(r.nuki || '', go)); s.append(b); if (r.setsu && r.setsu !== r.dai) s.append(p); s.append(u); a.append(g, s); l.append(a); kekka.append(l); });
      }).catch(function () { if (kore === ban) { kazu.textContent = '検索を読み込めませんでした'; menyu.classList.remove('sagashite'); } });
    };
    ran.addEventListener('input', function () { clearTimeout(matsu); matsu = setTimeout(sagashi, 110); });
    menyu.addEventListener('keydown', function (e) {
      if (e.isComposing || !/^(ArrowDown|ArrowUp|Enter)$/.test(e.key)) return; var L = qa('.m-kekka:not([hidden]) a'), i = L.indexOf(D.activeElement); if (!L.length) return;
      if (e.key === 'Enter') { if (D.activeElement === ran) { e.preventDefault(); L[0].click(); } return; }
      e.preventDefault(); if (e.key === 'ArrowDown') (L[i + 1] || L[0]).focus(); else (i > 0 ? L[i - 1] : ran).focus();
    });
  }

  // ── 頭：幕を過ぎたら縮んで、いまいるページと節を出す
  if (!top && kami && KS) {
    var setsu = q('.ima-setsu'), mokuji = {}; qa('[data-mokuji] a[href^="#"]').forEach(function (a) { mokuji[decodeURIComponent(a.hash.slice(1))] = a.textContent.trim(); });
    KS.yomi(function (o) { var b = dai ? dai.getBoundingClientRect().bottom : 0; kami.classList.toggle('chijimi', scrollY > 60 && b < 40); if (setsu && mokuji[o.id] !== undefined || setsu && !o.id) setsu.textContent = mokuji[o.id] || ''; });
  }

  // ── 行そろえ：高さが行（--r）の倍数でない塊に、下へ少し足して、次の文を罫線に戻す。画面に見えている所は動かさない
  var KATAMARI = '.s-naka > :is(p:not(.r-poem), ul, ol, dl, figure, div, blockquote), .t-naka, .f';
  function soroeru() {
    if (top) return; mijikai(); var r = parseFloat(getComputedStyle(H).getPropertyValue('--r')) || 32, hon = q('.d-hon'), E = qa(KATAMARI, hon), M = qa('.s-midashi', hon), shita = scrollY + innerHeight, tasu = 0;
    E.concat(M).forEach(function (e) { if (e.dataset.soroe) { e.style.paddingBottom = e.style.paddingTop = ''; delete e.dataset.soroe; } });
    E.map(function (e) { var b = e.getBoundingClientRect(); return [e, b.height, b.top + scrollY > shita, parseFloat(getComputedStyle(e).paddingBottom) || 0]; }).forEach(function (x) { var a = x[1] % r; if (!x[2] || !x[1] || a < .75 || r - a < .75) return; x[0].style.paddingBottom = (x[3] + r - a).toFixed(2) + 'px'; x[0].dataset.soroe = '1'; });
    // 見出しは、すぐ下の文が、ページの上の端から数えた行の線に乗るように、上に足す
    M.map(function (e) { var n = e.nextElementSibling, b = e.getBoundingClientRect(); return n && b.height ? [e, n.getBoundingClientRect().top + scrollY, b.top + scrollY > shita] : null; }).forEach(function (x) { if (!x) return; var a = (x[1] + tasu) % r; if (!x[2] || a < .75 || r - a < .75) return; x[0].style.paddingTop = (r - a).toFixed(2) + 'px'; x[0].dataset.soroe = '1'; tasu += r - a; });
  }
  // 最後の行に数文字だけ残った段落に、印を付ける（折り方は css の .mijika）
  function mijikai() {
    var P = qa('.d-lead > p, .s-naka > p, .t-naka > p, .b-dl dd', q('main')), R = D.createRange(); P.forEach(function (e) { e.classList.remove('mijika'); });
    P.filter(function (e) { R.selectNodeContents(e); var L = R.getClientRects(), n = L.length; if (n < 2) return false; var y = L[n - 1].bottom, a = 1e9, b = 0, ue = false; for (var i = 0; i < n; i++) if (Math.abs(L[i].bottom - y) < 12) { a = Math.min(a, L[i].left); b = Math.max(b, L[i].right); } else ue = true; return ue && b - a < 78; }).forEach(function (e) { e.classList.add('mijika'); });
  }
  KH.soroeru = soroeru;

  // ── 小さな幕：見えた時に1度だけ、触れた時にも揺れる
  var YURERU = '.noren, .r-flow > .b-dan > li, .r-months > .b-dan > li, .r-handoff > .b-dan > li';
  KH.yurasu = function (e) { if (!KH.ugoki() || e.classList.contains('yure')) return; e.classList.add('yure'); };
  D.addEventListener('animationend', function (e) { if (/^yure/.test(e.animationName)) e.target.closest('.yure') && e.target.closest('.yure').classList.remove('yure'); });
  D.addEventListener('pointerover', function (e) { var y = e.target.closest && e.target.closest(YURERU); if (y && !(e.relatedTarget && y.contains(e.relatedTarget))) KH.yurasu(y); });
  if (window.IntersectionObserver) { var mita = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { mita.unobserve(x.target); KH.yurasu(x.target); } }); }, { threshold: .4 }); KH.miru = function (e) { mita.observe(e); }; qa(YURERU).forEach(KH.miru); }
  // 引かれる：図の面（data-someru）が、見えた時に1度だけ色づく。後から足した面は KH.someru(要素) で見張る。面は切り抜いて隠してあるので、場所を測って決める
  var machi = [], mise = 0, mitsukeru = function () { mise = 0; machi = machi.filter(function (e) { var b = e.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight * .9) return e.isConnected; e.classList.add('somatta'); return false; }); }, sagaseru = function () { if (machi.length && !mise) mise = requestAnimationFrame(mitsukeru); };
  KH.someru = function (e) { machi.push(e); sagaseru(); }; qa('[data-someru]').forEach(KH.someru); addEventListener('scroll', sagaseru, { passive: true }); addEventListener('resize', sagaseru); D.addEventListener('toggle', sagaseru, true);

  // ── 飛んできた所を、幕の色で知らせる
  D.addEventListener('ks:tobisaki', function (e) { var x = e.detail; if (!x || !x.closest) return; x = x.closest('details, section, form') || x; x.classList.add('tobi'); setTimeout(function () { x.classList.remove('tobi'); }, 2200); });

  // ── 紙（お問い合わせ）：書いた欄には幕の色が引かれ、そろうと、送るボタンが濃くなる。届いたら、紙の上の幕が上がる（css の .f-todoita）
  var form = q('#askForm'); if (form && KS && KS.fomu) KS.fomu(form, {
    kawatta: function () { qa('.f-ran', form).forEach(function (r) { var i = q('input, textarea', r); r.toggleAttribute('data-kaita', !!i && !!i.value.trim()); }); },
    okutta: function () { if (KH.nuno) KH.nuno.yurasu(.5); }
  });

  // ── 頭の幕：支度ができたら、css の幕と掛けかえる（js/maku.js）
  KH.nuno = null; var kaketeiru = false;
  function kakeru() {
    if (top || !dai || !KH.ugoki() || kaketeiru || na === '404' || matchMedia('(forced-colors: active)').matches || new URLSearchParams(location.search).has('css')) return Promise.resolve(); kaketeiru = true;
    var c = getComputedStyle(dai); return (D.fonts && D.fonts.load ? D.fonts.load('600 40px "Noto Serif JP"', dai.textContent) : Promise.resolve()).catch(function () { }).then(function () { return import(new URL('maku.js', KH.moto).href); }).then(function (m) { return m.default(dai, c); }).then(function (n) { KH.nuno = n; if (n && !KH.ugoki()) { n.tomeru(); KH.nuno = null; } }).catch(function () { kaketeiru = false; });
  }
  KH.moto = D.currentScript ? D.currentScript.src : new URL('js/kihon.js', location.href).href;
  D.addEventListener('ks:ugoki', function (e) { if (e.detail) kakeru(); else if (KH.nuno) { KH.nuno.tomeru(); KH.nuno = null; kaketeiru = false; } if (!e.detail) kaketeiru = false; });
  var tick0 = window.__tick; if (!top) window.__tick = function (dt, n) { if (tick0) tick0(dt, n); if (KH.nuno) KH.nuno.tick(dt || 1 / 60, n || 1); };

  // ── 戻る・進むで止めた設定のページへ来たときは、切り替わりも出さない
  addEventListener('pagereveal', function (e) { if (e.viewTransition && !KH.ugoki()) e.viewTransition.skipTransition(); });
  addEventListener('pageswap', function (e) { if (e.viewTransition && !KH.ugoki()) e.viewTransition.skipTransition(); });

  function hajime() {
    soroeru(); var hen = 0, w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(hen); hen = setTimeout(soroeru, 180); });
    var mono = D.fonts ? D.fonts.ready.then(soroeru) : Promise.resolve();
    if (top) return; Promise.all([mono, kakeru()]).then(function () { window.__ready = true; });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
