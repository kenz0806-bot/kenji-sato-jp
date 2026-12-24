/* 間に合う：全ページの動き。動くのは黒い標の札だけ。どの動きも、右から左、下から上へ進む。
   1 土台　2 期限と決算月　3 札（hyo 大きな札の段、kaesu どんな要素も1枚の札に、hizuke 日付の札）　4 日数の線（sen）　5 頭　6 メニューと探す　7 目次　8 開閉　9 行き来する注　10 始める
   ほかの js からは window.KH で使う。使い方は kata/kimari.md */
(function () {
  'use strict';
  var d = document, R = d.documentElement, KS = window.KS, KH = window.KH = {}, NE = new URL('../', d.currentScript.src).href;
  var $ = function (q, e) { return (e || d).querySelector(q); }, $$ = function (q, e) { return [].slice.call((e || d).querySelectorAll(q)); };
  var koko = R.getAttribute('data-p') || 'index', hiroi = matchMedia('(min-width: 1024px)');
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var shiraseru = function (na, x) { d.dispatchEvent(new CustomEvent(na, { detail: x })); };

  // ── 1 土台：動く物は、この1つの輪で回す。何も動いていなければ止まる ─────────
  var wa = [], mae = 0, raf = 0;
  function mawasu(t) {
    var dt = Math.min(.05, (t - (mae || t)) / 1000); mae = t;
    wa = wa.filter(function (f) { return f(dt); });
    raf = wa.length ? requestAnimationFrame(mawasu) : 0; if (!raf) mae = 0;
  }
  KH.mawaru = function (f) { if (wa.indexOf(f) < 0) wa.push(f); if (!raf) raf = requestAnimationFrame(mawasu); };
  // 見えたら1度だけ
  KH.mietara = function (el, f, yohaku) {
    if (!('IntersectionObserver' in window)) return f(el);
    var o = new IntersectionObserver(function (L) { L.forEach(function (e) { if (e.isIntersecting) { o.unobserve(e.target); f(e.target); } }); }, { rootMargin: yohaku || '0px 0px -12% 0px' });
    (el.length === undefined ? [el] : el).forEach(function (x) { o.observe(x); });
  };
  d.addEventListener('touchstart', function () { /* 押した応え（:active）を、指でも出す */ }, { passive: true });

  // ── 2 期限と決算月 ─────────────────────────────
  var koyomi; KH.koyomi = function () { return koyomi || (koyomi = import(NE + 'kigen.js')); };       // 期限の計算（kigen.js）
  KH.tsuki = function (v) {                       // 決算月。渡すと替わり、ks:tsuki が飛ぶ
    if (v) { KS.shimau('tsuki', +v); shiraseru('ks:tsuki', +v); }
    var t = +KS.dasu('tsuki'); return t >= 1 && t <= 12 ? t : 3;
  };
  function kiNaka(k, K) { return '<span class="ki-m">次の' + k.shu + '</span><span class="ki-n">' + k.na + '</span><time class="ki-d" datetime="' + K.iso(k.hi) + '">' + K.bun(k.hi).m + '月' + K.bun(k.hi).d + '日（' + K.YOBI[K.bun(k.hi).w] + '）</time>' + (k.kyujitsu ? '<span class="ki-y">休日<i>に当たります</i></span>' : '') + (koko === 'contact' ? '' : '<span class="ki-a">' + (k.ato ? 'まだ<b>' + k.ato + '</b>日' : 'きょう') + '</span>'); }
  function kigenWoOku() {
    var L = $$('[data-kigen]'), at = $('.d-atama'), hy = $('.hy'), na = $('.hy-na');
    if (koko === 'index' || !hy) return;
    if (!L.length && at && hy.hasAttribute('data-dan')) { var e = d.createElement('div'); e.className = 'ki'; e.setAttribute('data-kigen', ''); at.appendChild(e); L = [e]; }
    if (na) { var h = d.createElement('div'); h.className = 'ki'; h.setAttribute('data-kigen', 'atama'); h.setAttribute('aria-hidden', 'true'); $('.hy-me').before(h); L.push(h); }
    KH.koyomi().then(function (K) {
      function kaku(kaesu) {
        var t = KH.tsuki(), k = K.kigen(t, K.kyou(window.__kyou), 1)[0];
        L.forEach(function (e) {
          var b = $('.ki-b', e);
          if (!b) {
            e.innerHTML = (e.getAttribute('data-kigen') === 'atama' ? '' : '<select aria-label="決算月">' + Array.from({ length: 12 }, function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '月決算</option>'; }).join('') + '</select>') + '<span class="ki ki-b">' + kiNaka(k, K) + '</span>';
            var s = $('select', e); if (s) { s.value = t; s.addEventListener('change', function () { KH.tsuki(s.value); }); }
          } else if (kaesu) KH.kaesu(b, function () { b.innerHTML = kiNaka(k, K); });
          var s2 = $('select', e); if (s2) s2.value = t;
        });
      }
      kaku(); d.addEventListener('ks:tsuki', function () { kaku(true); });
    }).catch(function () { L.forEach(function (e) { e.remove(); }); });
  }

  // ── 3 札 ──────────────────────────────────
  // KH.kaesu(要素, 中身を替える関数, {okure ミリ秒, mae 前の見た目の写し})：要素をまるごと1枚の札として返す
  function utsushi(e) { var c = e.cloneNode(true); $$('.kr', c).forEach(function (x) { x.remove(); }); c.removeAttribute('id'); $$('[id]', c).forEach(function (x) { x.removeAttribute('id'); });
    $$('a', c).concat(c).forEach(function (x) { x.removeAttribute('href'); });                     // 写しは絵なので、押す所にしない
    if (c.tagName !== 'BUTTON') return c; var s = d.createElement('span'); s.className = c.className; s.style.cssText = c.style.cssText; s.append.apply(s, [].slice.call(c.childNodes)); return s; }
  KH.utsushi = utsushi;
  KH.kaesu = function (el, kaeru, o) {
    o = o || {}; var furui = $(':scope > .kr', el); if (furui) furui.remove();
    var r0 = el.getBoundingClientRect(), yaru = KS.ugoki() && r0.width && r0.bottom > 0 && r0.top < innerHeight && el.animate;
    var m = yaru ? o.mae || utsushi(el) : null; if (kaeru) kaeru(); if (!yaru) return Promise.resolve();
    var a = utsushi(el), cs = getComputedStyle(el), ji = el, iro = 'transparent';
    while (ji && (iro === 'transparent' || /, 0\)$/.test(iro))) { iro = getComputedStyle(ji).backgroundColor; ji = ji.parentElement; }
    if (cs.position === 'static') el.style.position = 'relative';
    var kr = d.createElement('span'); kr.className = 'kr'; kr.setAttribute('aria-hidden', 'true'); kr.inert = true;
    kr.style.inset = '-' + cs.borderTopWidth + ' -' + cs.borderRightWidth + ' -' + cs.borderBottomWidth + ' -' + cs.borderLeftWidth;
    var men = function (e, c) { var x = e.cloneNode(true); x.classList.add(c); x.style.cssText += ';position:absolute;inset:0;margin:0;width:100%;height:100%;max-width:none;min-height:0;animation:none;transition:none;background-color:' + iro; return x; };
    var shita = men(m, 'kr-l'), h = d.createElement('span'), omote = men(m, 'kr-u'), ura = men(a, 'kr-l'); h.className = 'kr-h'; h.append(omote, ura); kr.append(shita, h); el.append(kr);
    var T = { duration: 380, delay: o.okure || 0, fill: 'both' }, ochi = getComputedStyle(R).getPropertyValue('--ochi').trim() || 'ease-in';
    ura.style.transform = 'rotateX(180deg)';
    omote.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.55)', offset: .4 }, { filter: 'brightness(.55)' }], T); shita.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.7)', offset: .5 }, { filter: 'brightness(.7)' }], T);
    return h.animate([{ transform: 'rotateX(0deg)', easing: ochi }, { transform: 'rotateX(-180deg)', offset: .62, easing: 'ease-out' }, { transform: 'rotateX(-168deg)', offset: .78, easing: 'ease-in' }, { transform: 'rotateX(-180deg)' }], T).finished.then(function () { kr.remove(); }, function () { kr.remove(); });
  };

  // KH.hyo(箱, {dan: ['字','字'], mai: 枚数, mae: ['前の字']})：大きな札の段。{kaeru(['字']), ban} を返す（Promise）
  var hane; function haneWoYomu() { return hane || (hane = import(NE + 'hane.js')); }
  var HIKARI = { kaku: -40, dan: [0, .2, .7, 1.5], kura: .8 };          // 光は右から差す
  function matsu(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  KH.hyo = function (el, o) {
    var n = o.mai || 9, ima = o.dan;
    function kumu(D) { el.innerHTML = D.map(function (t) { return '<span data-n="' + n + '" style="--m:' + n + '">' + esc(t) + '</span>'; }).join(''); }
    kumu(ima); el.classList.remove('yomeru'); el.classList.add('kara');
    var ji = ima.join('') + (o.mae || []).join('');
    return Promise.all([haneWoYomu(), Promise.race([matsu(1400), d.fonts && d.fonts.load ? d.fonts.load('800 60px Murecho', ji) : 0])]).then(function (x) {
      var hanten = x[0].hanten; if (!el.isConnected) return null;
      if (d.fonts && d.fonts.load) d.fonts.load('800 60px Murecho', hanten.kotoba).catch(function () { /* 途中の札だけなので、無くても困らない */ });
      var ban = hanten(el, { ita: 'kuro', hikari: HIKARI }), S = function () { return $$('[data-n]', el); };
      el.classList.add('hanten'); el.classList.remove('kara');
      var karada = { ban: ban, dan: ima, kaeru: function (D, op) { ireru(D, op || {}); }, owari: function () { mi.disconnect(); ban.dispose(); el.classList.remove('hanten'); } };
      function mawaru() { KH.mawaru(ban.tick2 || (ban.tick2 = function (dt) { return ban.tick(dt); })); }
      function ireru(D, op) {
        var mu = !!op.kanarazu;
        if (D.length !== ima.length) { ban.dispose(); kumu(D.map(function () { return ''; })); el.classList.add('hanten'); ban = karada.ban = hanten(el, { ita: 'kuro', hikari: HIKARI }); }
        ima = karada.dan = D; var ugoki = KS.ugoki() && !op.sugu, kazu = 0;
        S().map(function (s, i) { return [s, D[i] || '']; }).reverse().forEach(function (q) {      // 下の段の、右の札から
          var s = q[0], t = q[1], j = Array.from(t); while (j.length < n) j.push('');
          s.textContent = t; var hajime = kazu, saki = j.length - 1; while (!mu && saki > 0 && !j[saki]) saki--;
          ban.kaeru(s, t, ugoki ? { dan: op.dan2 || [1, 2], yure: .012, kanarazu: mu, okure: function (i) { return (op.ma || 0) + Math.min(11, hajime + Math.max(0, saki - i)) * .022; } } : { sugu: true });
          kazu += Math.min(6, saki);
        });
        mawaru();
      }
      S().forEach(function (s, i) { ban.kaeru(s, (o.mae && o.mae[i]) || '', { sugu: true }); });
      mawaru(); ban.tick(.001);
      var W = el.clientWidth, mi = new ResizeObserver(function () { if (Math.abs(el.clientWidth - W) < 1) return; W = el.clientWidth; ban.resize(); mawaru(); }); mi.observe(el);
      if (d.fonts) d.fonts.ready.then(function () { if (el.isConnected) { ban.suriNaosu(); mawaru(); } });
      if (o.matsu !== true) ireru(ima, { ma: o.ma === undefined ? .06 : o.ma });
      return karada;
    }).catch(function () { el.classList.remove('kara', 'hanten'); el.classList.add('yomeru'); return null; });
  };
  // KH.hizuke(日の番号, {ao: 藍にする})：日付の札。{html} ではなく文字列を返す（KH.koyomi() の後で使う）
  KH.hizuke = function (K, n, o) { var b = K.bun(n); return '<time class="hz' + (o && o.ao ? ' ao' : '') + '" datetime="' + K.iso(n) + '"><span class="hz-t">' + b.m + '月</span><span class="hz-d">' + b.d + '</span><span class="hz-y">' + K.YOBI[b.w] + '</span></time>'; };

  // 見つからないとき：行き先の札が、何枚か探して、空のまま止まる
  function karaDan() {
    var at = $('.m-nashi .d-atama'); if (!at) return; var e = d.createElement('div'); e.className = 'kr-dan'; e.setAttribute('aria-hidden', 'true'); at.append(e);
    KH.hyo(e, { dan: [''], mai: hiroi.matches ? 18 : 9, matsu: true }).then(function (k) { if (k && KS.ugoki()) k.kaeru([''], { dan2: [7, 12], kanarazu: true, ma: .3 }); });
  }

  // 題：前のページと段の数が同じ標なら、紙が入れ替わったあと、前の題から返る。そうでなければ、空の札から返る
  function utsuri() { return d.getAnimations ? d.getAnimations().filter(function (a) { return a.effect && /^::view-t/.test(a.effect.pseudoElement || ''); }) : []; }      // いま動いている、切り替わり
  function utsuriGo() { return Promise.all([window.__kiri && window.__kiri.finished].concat(utsuri().map(function (a) { return a.finished; }))).catch(function () { /* 途中で飛ばされても、札は返す */ }); }
  function hazusu() { if (utsuri().length) setTimeout(hazusu, 200); else R.removeAttribute('data-onaji'); }      // 印は、切り替わりが消えてから外す（先に外すと、もう一度始まる）
  KH.dai = Promise.resolve(null);
  function daiE() { var a = $('.d-atama .d-dai'), b = $('.d-atama .d-dai2'); return a && b && a.lang === 'en' ? b : a; }      // 題の要素。英字の題には、日本語の題が続いている
  function dai() {
    var hy = $('.hy'), J = hy && hy.getAttribute('data-dan'), oboe = function () { return null; }; addEventListener('pagehide', function () { KS.toki('hyo', oboe()); R.removeAttribute('data-onaji'); }); if (!J) return;
    var D = JSON.parse(J), el = daiE(); if (!el || el.hasAttribute('data-jibun')) return;
    var kioku = null; try { kioku = JSON.parse(KS.toki('hyo') || 'null'); } catch (e) { kioku = null; }
    var ima = function () { return hiroi.matches ? { dan: D.pc, mai: 18 } : { dan: D.sp, mai: 9 }; }, x = ima();
    haneWoYomu().catch(function () { /* 読めないときは hyo が字に戻す */ });
    var P = KH.dai = new Promise(function (r) { requestAnimationFrame(r); }).then(function () {      // 最初の1枚が出てから。data-onaji は、そのときに head の台本が付けている
      var onaji = R.hasAttribute('data-onaji') && kioku;
      return KH.hyo(el, { dan: x.dan, mai: x.mai, mae: onaji ? kioku.dan : null, matsu: true }).then(function (k) {
        return (onaji ? utsuriGo() : Promise.resolve()).then(function () { hazusu(); if (k) k.kaeru(k.dan, { ma: onaji ? .03 : .1 }); return k; });
      });
    });
    var kawaru = function () { P.then(function (k) { if (k) k.owari(); x = ima(); P = KH.dai = KH.hyo(el, { dan: x.dan, mai: x.mai }); }); };
    if (hiroi.addEventListener) hiroi.addEventListener('change', kawaru);
    oboe = function () { return JSON.stringify({ t: Date.now(), dan: x.dan, mai: x.mai, y: scrollY > 1 || R.classList.contains('shibaru') ? 1 : 0 }); };
  }

  // ── 4 日数の線：KH.sen(箱, {ten: [[日数, '名前', 藍にするなら true]], tani: '日', kizami: 5}) → Promise。描き方は js/sen.js ──
  KH.sen = function (el, o) { return import(NE + 'js/sen.js').then(function (m) { return m.default(KH, KS, el, o); }).catch(function () { return null; }); };      // 読めないときは null（同じ中身の表か手順が、紙の上に残っている）

  // ── 5 頭 ──────────────────────────────────
  var hy = $('.hy'), ima = null, imaB = null, daiTxt = '';
  function setsuNa(o) { var h = o.setsu && $('.s-midashi', o.setsu); if (!h) return daiTxt; var a = $('[data-mokuji] a[href="#' + CSS.escape(o.id) + '"]'); return a ? a.textContent.trim() : h.firstChild && h.firstChild.textContent.trim() || daiTxt; }
  function atama() {
    if (!hy) return;
    if (koko === 'index') return;
    var h1 = daiE(), moku = $('[data-mokuji] ol'), nagai = moku && moku.children.length > 1; if (!h1) return;
    var kr = $('.d-michi [aria-current]'); daiTxt = (kr || h1).textContent.trim();
    ima = d.createElement('button'); ima.type = 'button'; ima.className = 'hy-ima'; ima.innerHTML = '<b></b>'; imaB = ima.firstChild; imaB.textContent = daiTxt; $('.hy-na').after(ima);
    var yobu = function (t) { ima.setAttribute('aria-label', t + '：' + (nagai ? 'このページの目次' : 'ページの先頭へ')); }; yobu(daiTxt);      // 見えている字を、読み上げの名前にも必ず入れる
    var mo = null, tojiru = function () { if (mo) { mo.remove(); mo = null; ima.setAttribute('aria-expanded', 'false'); } };
    if (nagai) ima.setAttribute('aria-expanded', 'false');
    ima.addEventListener('click', function () {
      if (!nagai) return scrollTo({ top: 0, behavior: KS.ugoki() ? 'smooth' : 'auto' });
      if (mo) return tojiru();
      mo = d.createElement('div'); mo.className = 'hy-mo'; mo.innerHTML = '<a href="#top">ページの先頭</a>' + $$('a', moku).map(function (a) { return '<a href="' + esc(a.getAttribute('href')) + '"' + (a.hasAttribute('aria-current') ? ' aria-current="true"' : '') + '>' + a.innerHTML + '</a>'; }).join('');
      hy.append(mo); ima.setAttribute('aria-expanded', 'true'); mo.addEventListener('click', function (e) { if (e.target.closest('a')) tojiru(); });
      if (KS.ugoki()) $$('a', mo).slice(0, 12).forEach(function (a, i, L) { a.animate([{ transform: 'perspective(300px) rotateX(-88deg)', transformOrigin: '50% 100%' }, { transform: 'none', transformOrigin: '50% 100%' }], { duration: 200, delay: (L.length - 1 - i) * 16, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)' }); });
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mo) { tojiru(); ima.focus(); } });
    d.addEventListener('click', function (e) { if (mo && !hy.contains(e.target)) tojiru(); });
    new IntersectionObserver(function (L) { var on = !L[0].isIntersecting && L[0].boundingClientRect.top < 0; if (on === hy.classList.contains('saki')) return; hy.classList.toggle('saki', on); if (on) { KH.imaKaku && KH.imaKaku(); KH.kaesu(ima, null, { mae: kara(ima) }); } else tojiru(); }, { rootMargin: '-60px 0px 0px 0px' }).observe(h1);
    var nagasa = function () { hy.style.setProperty('--yomu', R.scrollHeight > innerHeight * 2.2 ? 1 : 0); }; nagasa(); addEventListener('load', nagasa); addEventListener('resize', nagasa);
    // 札に入りきらない題は、入る所までで「…」にする
    var kakuT = '', kaku = function (t) { kakuT = t; yobu(t); imaB.textContent = t; if (!imaB.clientWidth) return; for (var n = t.length; n > 4 && imaB.scrollWidth > imaB.clientWidth; ) imaB.textContent = t.slice(0, --n) + '…'; };
    KS.yomi(function (o) { var t = hiroi.matches ? daiTxt : setsuNa(o); if (kakuT !== t) { if (hy.classList.contains('saki')) KH.kaesu(ima, function () { kaku(t); }); else kaku(t); } });
    KH.imaKaku = function () { kaku(kakuT || daiTxt); };
    var cta = $('.d-cta'); if (cta && 'IntersectionObserver' in window) new IntersectionObserver(function (L) { R.toggleAttribute('data-kaita', L[0].isIntersecting); }).observe(cta);
  }
  function kara(e) { var c = utsushi(e); $$('b', c).forEach(function (b) { b.textContent = ''; }); return c; }

  // ── 6 メニュー（絞り込みと探すは js/sagasu.js。押しそうになったときに読む） ──────────────
  // 見えている行だけ、下の行から順に返す。maeF があれば、その写しから返る
  KH.kaesuMieru = function (L, hajime, maeF) {
    var H = innerHeight, M = L.filter(function (g) { var r = g.getBoundingClientRect(); return r.top < H && r.bottom > 0; }), n = M.length;
    M.forEach(function (g, i) { var a = $('a', g); if (!a) return; var m = maeF && maeF(g); if (!m) { m = utsushi(a); m.textContent = ''; } KH.kaesu(a, null, { mae: m, okure: hajime + (n - 1 - i) * 12 }); });
  };
  function menyu() {
    var mn = $('#menyu'), b = $('[data-menyu]'); if (!mn || !b) return; var main = $('main'), as = $('.as'), q = $('[data-sagasu]', mn), hirakuKa = false, yonda = null;
    b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'menyu');
    function junbi() { yonda = yonda || import(NE + 'js/sagasu.js').then(function (m) { m.default(KH, KS, mn); }).catch(function () { yonda = null; }); }
    ['pointerenter', 'focus', 'touchstart'].forEach(function (n) { b.addEventListener(n, junbi, { passive: true, once: true }); });
    function hiraku(v, modosu) {
      if (v === hirakuKa) return; hirakuKa = v; if (v) { junbi(); mn.style.setProperty('--atama-t', Math.max(0, hy.getBoundingClientRect().bottom) + 'px'); }
      mn.classList.toggle('hiraku', v); R.classList.toggle('shibaru', v); b.setAttribute('aria-expanded', String(v)); b.textContent = v ? '閉じる' : 'メニュー'; [main, as].forEach(function (e) { if (e) e.inert = v; }); hy.classList.toggle('hiraita', v);
      if (v) { mn.scrollTop = 0; if (KS.ugoki()) KH.kaesuMieru($$('.mn-re .mn-g:not([hidden])', mn), 40); } else if (modosu) b.focus();
    }
    b.addEventListener('click', function (e) { e.preventDefault(); hiraku(!hirakuKa); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); hiraku(!hirakuKa); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hirakuKa) { if (q.value) { q.value = ''; q.dispatchEvent(new Event('input')); } else hiraku(false, true); } });
    mn.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) hiraku(false); });
    KH.menyu = hiraku; if (location.hash === '#menyu') hiraku(true);
    addEventListener('pageshow', function (e) { if (e.persisted) hiraku(false); });
  }

  // ── 7 目次と、欄外まで使う広い図・表 ────────────────────────
  function mokuji() {
    var mo = $('.d-mokuji[data-mokuji]'), ol = mo && $('ol', mo), A = ol ? $$('a', ol) : [], maeA = null;
    if (ol && A.length > 1) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'mo-b'; b.setAttribute('aria-expanded', 'false'); b.innerHTML = 'このページの目次<small>' + A.length + '</small>'; mo.prepend(b);
      b.addEventListener('click', function () { var v = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(v)); b.classList.remove('kaetta'); void b.offsetWidth; b.classList.add('kaetta'); });
      ol.addEventListener('click', function () { b.setAttribute('aria-expanded', 'false'); });
    } else if (mo && A.length <= 1) mo.hidden = true;
    KS.yomi(function (o) {
      var i = A.findIndex(function (a) { return a.hasAttribute('aria-current'); }), a = A[i]; A.forEach(function (x, j) { x.classList.toggle('yonda', i >= 0 && j < i); });
      if (a && a !== maeA && maeA !== null && hiroi.matches) { var m = utsushi(a); m.removeAttribute('aria-current'); m.style.color = 'transparent'; KH.kaesu(a, null, { mae: m }); }
      maeA = a || false;
      if (!ol || !hiroi.matches) return; var r = ol.getBoundingClientRect();
      R.toggleAttribute('data-hiroi', $$('.hiroi, .zen, .s-naka > .b-hyou, .t-naka > .b-hyou', $('main')).some(function (e) { var q = e.getBoundingClientRect(); return q.width && q.left < r.right && q.top < r.bottom + 20 && q.bottom > r.top - 20; }));
    });
    // はみ出す表だけ、横に流せるようにする
    var T = $$('.b-hyou'), miru = function () { T.forEach(function (t) { t.classList.remove('nagasu'); if (t.scrollWidth > t.clientWidth + 1 && innerWidth > 767) t.classList.add('nagasu'); }); };
    if (T.length) { miru(); addEventListener('resize', miru); d.addEventListener('toggle', miru, true); }
  }

  // ── 8 開閉：左の札が返り、中身が羽根のように落ちてくる ─────────────────
  function kaihei() {
    d.addEventListener('click', function (e) {
      var s = e.target.closest && e.target.closest('main summary'); if (!s || e.target.closest('a')) return; var D = s.parentElement, n = s.nextElementSibling; if (!n || !KS.ugoki() || !n.animate) return;
      e.preventDefault(); if (D.hasAttribute('data-tojiru')) return; s.classList.remove('kaetta'); void s.offsetWidth; s.classList.add('kaetta');
      n.style.overflow = 'clip';
      if (!D.open) {
        D.open = true; var h = n.offsetHeight, P = 'perspective(2400px) ', g = Math.min(1, 420 / h);
        n.animate([{ height: '0px', transform: P + 'rotateX(' + 58 * g + 'deg)', transformOrigin: '50% 0', easing: 'cubic-bezier(.4,.1,.7,.7)' }, { height: h + 'px', transform: P + 'rotateX(0deg)', transformOrigin: '50% 0', offset: .6, easing: 'ease-out' }, { height: h + 'px', transform: P + 'rotateX(' + 7 * g + 'deg)', transformOrigin: '50% 0', offset: .8, easing: 'ease-in' }, { height: h + 'px', transform: P + 'rotateX(0deg)', transformOrigin: '50% 0' }], { duration: 420 }).finished.then(function () { n.style.overflow = ''; }, function () { n.style.overflow = ''; });
      } else {
        D.setAttribute('data-tojiru', '');
        n.animate([{ height: n.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: .2 }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.then(function () { D.open = false; D.removeAttribute('data-tojiru'); n.style.overflow = ''; }, function () { D.open = false; D.removeAttribute('data-tojiru'); n.style.overflow = ''; });
      }
    });
  }

  // ── 9 行き来する注：本文の [data-chui="注の id"] と、注の中の [data-modoru] ──────
  KH.chui = function (moto) {
    $$('[data-chui]', moto || d).forEach(function (a) {
      var id = a.getAttribute('data-chui'), n = d.getElementById(id); if (!n || a.hasAttribute('data-sumi')) return; a.setAttribute('data-sumi', ''); if (!a.id) a.id = 'm-' + id;
      a.setAttribute('href', '#' + id); var m = $('[data-modoru]', n); if (m) m.setAttribute('href', '#' + a.id);
      a.addEventListener('click', function () { setTimeout(function () { KH.kaesu(n, null, {}); }, 60); }); if (m) m.addEventListener('click', function () { setTimeout(function () { KH.kaesu(a, null, {}); }, 60); });
    });
  };

  // ── 10 始める ────────────────────────────────
  // 足の札は、見えたときに1度だけ返る
  function ashi() {
    var f = $('.as-f'); if (!f || koko === 'index') return;
    KH.mietara(f, function () { KH.hyo(f, { dan: [f.textContent.trim()], mai: 9, matsu: true }).then(function (k) { if (k) KH.mietara(f, function () { k.kaeru(k.dan, { dan2: [3, 5] }); }, '0px 0px -8% 0px'); }); }, '0px 0px 900px 0px');
  }
  // 罫と手順の線は、見えたときに右から・下から1度だけ伸びる
  function sen() { if (!KS.ugoki() || !('IntersectionObserver' in window)) return; var L = $$('.s2, .d-kanren, .b-dan', $('main.m')).filter(function (e) { return e.getBoundingClientRect().top > innerHeight; }); L.forEach(function (e) { e.classList.add('mada'); }); if (L.length) KH.mietara(L, function (e) { e.classList.remove('mada'); }, '0px 0px -6% 0px'); }
  // お問い合わせの欄は、ページの js が KS.fomu を呼ばないときだけ、ここで始める
  var fomu0 = KS.fomu; KS.fomu = function (f, o) { f.setAttribute('data-fomu', ''); return fomu0(f, o); };
  addEventListener('pageswap', function (e) { if (e.viewTransition && !KS.ugoki()) e.viewTransition.skipTransition(); });
  if ($('main.m')) { dai(); karaDan(); }
  function hajime() {
    [atama, kigenWoOku, menyu, mokuji, kaihei, sen, ashi, KH.chui].forEach(function (f) { try { f(); } catch (e) { setTimeout(function () { throw e; }); } });
    $$('.f-hako :is(input, textarea):not([placeholder])').forEach(function (e) { e.placeholder = ' '; });      // 空の欄を、css で見分けるため
    var f = $('#askForm'); if (f && !f.hasAttribute('data-fomu')) KS.fomu(f);
  }
  if (d.readyState === 'complete' || d.readyState === 'interactive' && d.currentScript === null) hajime(); else d.addEventListener('DOMContentLoaded', hajime);
})();
