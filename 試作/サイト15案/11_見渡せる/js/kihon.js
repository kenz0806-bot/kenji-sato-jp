/* 全ページ共通の動き。window.KIHON に入る
   KIHON.sorou(要素, {mai, haba, toki})   要素の字を数枚の紙に分け、ほどけた所から、そろえる
   KIHON.okiba(x,y,幅,高さ,遠さ,横の向き,縦の向き, ex,ey,f)   紙の置き場所の行列（matrix3d の16個）。(ex,ey,f) から見ると、必ず元の四角に重なる
   KIHON.ake() / KIHON.toji()             全体を開く／閉じる
   KIHON.tsuzukeru(t, 目当て, dt, 速さ)    追いかけ */
(function () {
  'use strict';
  var d = document, root = d.documentElement, K = window.KAMI, KS = window.KS || { ugoki: function () { return true; }, koko: 'index', yonda: function () { return []; } };
  var KIHON = window.KIHON = {};
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  // ── 紙の置き場所 ─────────────────────────────
  // 目 (ex,ey,f) と、画面の四角 (x,y,w,h) を結ぶ視線が、傾いた平面と交わる所へ紙を置く
  function okiba(x, y, w, h, tosa, yoko, tate, ex, ey, f) {
    var r = Math.PI / 180, cy = Math.cos(yoko * r), sy = Math.sin(yoko * r), cp = Math.cos(tate * r), sp = Math.sin(tate * r);
    var a = sy * cp, b = sp, c = cy * cp, mx = x + w / 2, my = y + h / 2;
    var k = tosa * (a * (mx - ex) + b * (my - ey) - c * f), w0 = -a * ex - b * ey - c * f, s = 1 / w0;
    // 局所の (u,v) を面の (x+u, y+v) と読む形まで、まとめておく
    var X = [ex * a + k, ey * a, f * a, a], Y = [ex * b, ey * b + k, f * b, b], W = [ex * w0 - k * ex, ey * w0 - k * ey, f * w0 - k * f, w0], m = [];
    [X, Y, [0, 0, 1 / s, 0], W].forEach(function (q, i) { for (var j = 0; j < 4; j++) m.push((i === 3 ? W[j] + X[j] * x + Y[j] * y : q[j]) * s); });
    return m;
  }
  KIHON.okiba = okiba;
  var m3 = function (m) { return 'matrix3d(' + m.map(function (v) { return Math.abs(v) < 1e-9 ? 0 : +v.toFixed(7); }).join(',') + ')'; };
  KIHON.tsuzukeru = function (t, m, dt, h) { return m + (t - m) * Math.exp(-dt * h); };

  // 止まり際の形：速く来て、いちど静かになり、最後にすっと吸い付く（0〜1）
  function suitsuku(p) {
    if (p <= 0) return 0; if (p >= 1) return 1;
    var a = .955 * (1 - Math.pow(1 - Math.min(1, p / .82), 3.4)), q = clamp((p - .74) / .2, 0, 1), b = q * q * (3 - 2 * q);
    return a + (1 - a) * b;
  }
  KIHON.suitsuku = suitsuku;

  // 1本の時計。動くものがあるときだけ回る
  var ugoku = [], mae = 0, mawasu = 0;
  function koma(t) {
    var j = Math.min(.2, (t - mae) / 1000 || .016), dt = Math.min(.05, j); mae = t;   // j：実際に過ぎた時間。決まった秒数で終わる動きに使う
    ugoku = ugoku.filter(function (f) { return f(dt, j) !== false; });
    mawasu = ugoku.length ? requestAnimationFrame(koma) : 0;
  }
  KIHON.ugokasu = function (f) { if (ugoku.indexOf(f) < 0) ugoku.push(f); if (!mawasu && !window.__manual) { mae = performance.now(); mawasu = requestAnimationFrame(koma); } };
  KIHON.koma = function (dt) { ugoku = ugoku.filter(function (f) { return f(dt) !== false; }); };   // 検査のとき、手で進める

  // ── 頭の縮み方 ──────────────────────────────
  var chiisai = null;
  function mirU() { var c = scrollY > 24; if (c !== chiisai) { chiisai = c; root.classList.toggle('chiisai', c); } }
  addEventListener('scroll', mirU, { passive: true }); mirU();

  // ── 黒い紙は、どの画面でも1枚だけ ─────────────────────
  function kuroiKami() {
    var k = $('[data-kuro]'), ba = $$('.d-cta,[data-kuro-ba]'), sha = $$('img[src$="profile.jpg"],.d-mokuji ol'), io2; if (!k || !('IntersectionObserver' in window)) return;
    var mieru = [], miru = function (E) { E.forEach(function (e) { mieru = mieru.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) mieru.push(e.target); }); k.classList.toggle('shimau', mieru.length > 0); };
    var io = new IntersectionObserver(miru, { rootMargin: '0px 0px -8px 0px' }); ba.forEach(function (b) { io.observe(b); });
    // 写真と目次の上には、何も重ねない：黒い紙の場所に来たら、紙のほうが引っこむ
    function shashin() {
      if (io2) io2.disconnect(); mieru = mieru.filter(function (x) { return sha.indexOf(x) < 0; }); if (!k.offsetWidth) return;
      var l = k.offsetLeft, t = k.offsetTop, m = [t - 16, innerWidth - l - k.offsetWidth, innerHeight - t - k.offsetHeight, l - 16].map(function (v) { return -Math.max(0, Math.round(v)) + 'px'; });
      io2 = new IntersectionObserver(miru, { rootMargin: m.join(' ') }); sha.forEach(function (e) { io2.observe(e); });
    }
    if (sha.length) { var ti = 0; shashin(); addEventListener('resize', function () { clearTimeout(ti); ti = setTimeout(shashin, 120); }); }
  }

  // ── 全体 ─────────────────────────────────
  var zen, zu, men, F = {}, aite = {}, T = { t: 0, saki: 0, v: 0 }, modori = null, sen, dai, M = null;
  function kumu() {                                   // 紙の地図を組む（初めて開くときと、幅が変わったとき）
    if (!K || !zu) return;
    var tate = innerWidth <= 1100, W = zu.clientWidth * (tate ? 1 : .46), H = zu.clientHeight; if (!W || !H) return;
    var Q = K.yoko, w1 = Math.min(W * (tate ? .94 : .93), (H - (tate ? 80 : 250)) * Q.w / Q.h), h1 = w1 * Q.h / Q.w, B = 2.5, w0 = w1 * B, s = w0 / Q.w, h0 = Q.h * s, f = w0 * 1.35;   // 近づいても字が粗くならないよう、2.5倍で組んで縮める
    if (!men) {
      zu.innerHTML = '<div class="zu-butai"><div class="zu-men"></div><svg class="zu-sen"></svg></div><p class="zu-dai"></p>';
      men = $('.zu-men', zu); dai = $('.zu-dai', zu); sen = $('.zu-sen', zu);
      Object.keys(K.k).forEach(function (n) { var e = d.createElement('div'); e.className = 'zu-kami' + (n === KS.koko ? ' ima' : ''); e.dataset.zu = n; e.innerHTML = n === 'contact' ? '<i class="zu-kuro"></i>' : '<i></i>'; men.appendChild(e); F[n] = e; });
    }
    var b = men.parentNode, ox = tate ? (W - w1) / 2 : zu.clientWidth * .54 + (W - w1) * .35, oy = tate ? H - h1 - 16 : Math.max(96, (H - h1) * .42);
    b.style.cssText = 'left:' + ox + 'px;top:' + oy + 'px;width:' + w0 + 'px;height:' + h0 + 'px;transform:scale(' + 1 / B + ');perspective:' + f + 'px;perspective-origin:50% 50%';
    Object.keys(K.k).forEach(function (n) {
      var k = K.k[n], q = k[0], e = F[n], x = q[0] * s, y = q[1] * s, w = q[2] * s, h = q[3] * s;
      var kuro = n === 'contact'; e.__oki = [kuro ? .76 : .82 + k[2] * .2, .8, .7].map(function (t, i) { var m = i || kuro ? 0 : .8; return m3(okiba(x, y, w, h, t, q[4] * m, q[5] * m, w0 / 2, h0 / 2, f)); });   // いつもの所、いまのページ、触れている紙。目からは同じ大きさのまま、手前へ出る。黒い紙は、いつも手前
      e.style.cssText = 'transition:none;width:' + w + 'px;height:' + h + 'px;transform:' + e.__oki[n === KS.koko ? 1 : 0] + (n === 'contact' ? '' : ';background-image:url(img/moji-yoko.svg);background-size:' + Q.mw * s + 'px ' + Q.mh * s + 'px;background-position:' + (Q.mx * s - x) + 'px ' + (Q.my * s - y) + 'px');
    });
    void men.offsetWidth; Object.keys(F).forEach(function (n) { F[n].style.transition = ''; });
    var ima = K.k[KS.koko] || K.k.index; M = { cx: (ima[0][0] + ima[0][2] / 2) * s, cy: (ima[0][1] + ima[0][3] / 2) * s, bai: clamp(zu.clientWidth * .8 * B / (ima[0][2] * s), 2.4, 7), s: s };
    kaku();
  }
  function kaku() {                                   // t：0＝いまの紙が目の前いっぱい、1＝全体が見える
    if (!men || !M) return; var u = suitsuku(T.t), n = 1 - u, b = 1 + (M.bai - 1) * n * n;
    men.style.transformOrigin = M.cx + 'px ' + M.cy + 'px';
    men.classList.toggle('ugoku', n >= .0005);        // 動いている間は、紙を描き直さない
    men.style.transform = n < .0005 ? 'none' : 'scale(' + b.toFixed(4) + ') rotateX(' + (15 * n).toFixed(3) + 'deg) rotateY(' + (-46 * n).toFixed(3) + 'deg)';
  }
  function susumu(dt, j) {
    dt = j || dt; if (T.t === T.saki) { if (!T.saki) owari(); return false; }
    T.t = T.saki ? Math.min(1, T.t + dt / .85) : Math.max(0, T.t - dt / .3); kaku(); return true;
  }
  function owari() { root.classList.remove('ake'); }
  function hoka(on) { [].forEach.call(d.body.children, function (e) { if (e !== zen && e.tagName !== 'SCRIPT') e.inert = on; }); }
  function yonda() { var Y = KS.yonda(); Object.keys(F).forEach(function (n) { F[n].classList.toggle('yonda', n !== 'contact' && Y.indexOf(n) >= 0); }); }
  KIHON.ake = function (motoE) {
    if (!zen || T.saki) return; modori = motoE || d.activeElement; root.classList.add('ake'); hoka(true); T.saki = 1; if (!M) T.t = 0; kumu(); yonda(); hikaru(null);
    zen.scrollTop = 0; if (!KS.ugoki()) { T.t = 1; kaku(); } else KIHON.ugokasu(susumu);
    var q = $('.sagasu-q', zen), t = $('[data-zentai-toji]', zen); (matchMedia('(hover:hover) and (min-width:1101px)').matches ? q : t).focus({ preventScroll: true });
    d.dispatchEvent(new CustomEvent('ks:zentai', { detail: true }));
  };
  KIHON.toji = function () {
    if (!zen || !T.saki) return; T.saki = 0; hoka(false); if (!KS.ugoki()) { T.t = 0; kaku(); owari(); } else { KIHON.ugokasu(susumu); root.classList.remove('ake'); }
    if (modori && modori.focus) modori.focus({ preventScroll: true }); d.dispatchEvent(new CustomEvent('ks:zentai', { detail: false }));
  };
  // 触れている紙と、行き来の多い紙。線がすっと走る
  var ima = null, KAN = null;
  function hikaru(n) {
    if (n === ima && n) return; ima = n; Object.keys(F).forEach(function (m) { F[m].classList.toggle('atari', m === n); F[m].classList.remove('naka'); if (F[m].__oki) F[m].style.transform = F[m].__oki[m === n ? 2 : m === KS.koko ? 1 : 0]; });
    $$('.ichi a', zen).forEach(function (a) { a.classList.toggle('atari', !!n && a.getAttribute('data-p') === n); });
    if (!men || !dai) return; sen.innerHTML = '';
    var m = n || KS.koko, a = aite[m]; dai.textContent = ''; if (a) { dai.appendChild(d.createTextNode(a.textContent)); }
    if (!n || !K.k[n] || innerWidth <= 1100) return;
    var hiku = function () { if (ima !== n || !KAN[n]) return; var s = M.s, p = K.k[n][0], x = (p[0] + p[2] / 2) * s, y = (p[1] + p[3] / 2) * s;
      sen.innerHTML = KAN[n].slice(0, 4).filter(function (o) { return K.k[o]; }).map(function (o, i) { F[o].classList.add('naka'); var q = K.k[o][0], X = (q[0] + q[2] / 2) * s, Y = (q[1] + q[3] / 2) * s, l = Math.hypot(X - x, Y - y); return '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + X.toFixed(1) + ' ' + Y.toFixed(1) + '" style="--l:' + l.toFixed(0) + ';animation-delay:' + i * 45 + 'ms"/><circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="6" style="animation-delay:' + (i * 45 + 200) + 'ms"/>'; }).join(''); };
    if (KAN) hiku(); else if (KS.data) KS.data('kankei').then(function (k) { KAN = k; hiku(); }, function () { KAN = {}; });
  }

  // ── 探す ─────────────────────────────────
  function sagasu() {
    var f = $('[data-sagasu]'), q = $('.sagasu-q'), o = $('[data-sagasu-kekka]'), kz = $('[data-sagasu-kazu]'), mate = 0, saigo = 0; if (!f || !KS.sagasu) return;
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    function shirushi(s, go) { var t = KS.narasu(s), at = -1, g = ''; go.some(function (x) { at = t.indexOf(x); g = x; return at >= 0; }); return at < 0 ? esc(s) : esc(s.slice(0, at)) + '<mark>' + esc(s.slice(at, at + g.length)) + '</mark>' + esc(s.slice(at + g.length)); }
    function miru() {
      var v = q.value.trim(), ko = ++saigo; root.classList.toggle('sagashichu', !!v);
      if (!v) { o.innerHTML = ''; if (kz) kz.textContent = ''; Object.keys(F).forEach(function (n) { F[n].classList.remove('tooi'); }); return; }
      KS.sagasu(v, 14).then(function (R) {
        if (ko !== saigo) return; var go = KS.narasu(v).split(/[\s、。・,]+/).filter(Boolean), aru = {};
        R.forEach(function (r) { aru[r.na] = 1; });
        o.innerHTML = R.length ? '<ul>' + R.map(function (r) { return '<li><a href="' + r.href + '" data-p="' + r.na + '"><b>' + shirushi(r.setsu, go) + '</b><small>' + (r.setsu === r.dai ? '' : esc(r.dai) + '　') + shirushi(r.nuki, go) + '</small></a></li>'; }).join('') + '</ul>' : '';
        if (kz) kz.textContent = R.length ? R.length + '件' : '見つかりませんでした。';
        Object.keys(F).forEach(function (n) { F[n].classList.toggle('tooi', !aru[n]); });
      }, function () { if (kz) kz.textContent = '見つかりませんでした。'; });
    }
    q.addEventListener('input', function () { clearTimeout(mate); mate = setTimeout(miru, 130); });
    f.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(mate); miru(); setTimeout(function () { var a = $('a', o); if (a) a.focus(); }, 260); });
    zen.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; var A = [q].concat($$(root.classList.contains('sagashichu') ? '.sagasu-kekka a' : '.ichiran a', zen)), i = A.indexOf(d.activeElement); if (i < 0) return;
      e.preventDefault(); A[clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, A.length - 1)].focus();
    });
  }

  // ── そろう題 ────────────────────────────────
  // 字の入った要素を、大きさの違う数枚の紙に分ける。目がずれている間はばらばらに見え、合うと元の字に戻る
  var SO = [];
  function tane(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function wakeru(x, y, w, h, n, R, out) {
    if (n < 2) { out.push([x, y, w, h]); return; } var a = n >> 1, t = (a / n) * (.8 + .4 * R());
    if (w > h * 1.15) { wakeru(x, y, w * t, h, a, R, out); wakeru(x + w * t, y, w * (1 - t), h, n - a, R, out); } else { wakeru(x, y, w, h * t, a, R, out); wakeru(x, y + h * t, w, h * (1 - t), n - a, R, out); }
  }
  KIHON.sorou = function (el, o) {
    o = o || {}; if (el.__so) return el.__so;
    var S = el.__so = { yo: 0, ta: 0, vy: 0, vt: 0, p: 0, toki: o.toki || .75 }, moto = d.createElement('span'); moto.className = 'so-moto'; moto.style.display = 'block';
    while (el.firstChild) moto.appendChild(el.firstChild); el.appendChild(moto); el.classList.add('so-junbi');
    var ba, men;
    function kumu() {
      if (ba) ba.remove(); var m = 16, W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
      var r = d.createRange(); r.selectNodeContents(moto); var b = r.getBoundingClientRect(), e = el.getBoundingClientRect(); W = Math.min(W, b.right - e.left) + m * 2; H += m * 2;
      var R = tane(el.textContent + (KS.koko || '')), kz = o.mai || +el.getAttribute('data-sorou') || clamp(Math.round(el.textContent.trim().length / 5) + 1, 3, 5), L = [], f = Math.max(W, 520) * (o.f || 1.1); wakeru(0, 0, W, H, kz, R, L);
      ba = d.createElement('span'); ba.className = 'so-butai'; ba.setAttribute('aria-hidden', 'true'); ba.style.cssText = 'left:' + -m + 'px;top:' + -m + 'px;width:' + W + 'px;height:' + H + 'px;perspective:' + f + 'px;perspective-origin:50% 50%;visibility:hidden';
      men = d.createElement('span'); men.className = 'so-men'; ba.appendChild(men);
      L.forEach(function (q, i) {
        var k = d.createElement('span'), n = d.createElement('span'), tosa = [.78, 1.5, 1.08, .9, 1.28][(i * 2 + (R() * 2 | 0)) % 5]; k.className = 'so-mai'; n.innerHTML = moto.innerHTML; $$('[id]', n).forEach(function (x) { x.removeAttribute('id'); }); $$('a', n).forEach(function (x) { x.tabIndex = -1; });
        n.style.cssText = 'left:' + (m - q[0]) + 'px;top:' + (m - q[1]) + 'px;width:' + el.clientWidth + 'px'; k.style.cssText = 'width:' + q[2] + 'px;height:' + q[3] + 'px;transform:' + m3(okiba(q[0], q[1], q[2], q[3], tosa, (R() - .5) * 46, (R() - .5) * 34, W / 2, H / 2, f)); k.appendChild(n); men.appendChild(k);
      });
      el.appendChild(ba); S.W = W;
    }
    function kaku() {
      if (!ba) return; var u = 1 - suitsuku(S.p), y = u * (o.yoko || -46) + S.yo, t = u * (o.tate || 16) + S.ta, on = Math.abs(y) + Math.abs(t) > .02;
      el.classList.toggle('so-ugoku', on); ba.style.visibility = on ? 'visible' : 'hidden'; men.style.transform = 'rotateX(' + t.toFixed(3) + 'deg) rotateY(' + y.toFixed(3) + 'deg)'; men.style.setProperty('--ko', Math.min(1, (Math.abs(y) + Math.abs(t)) / 7).toFixed(3));
    }
    S.koma = function (dt) {
      if (S.p < 1) S.p = Math.min(1, S.p + dt / S.toki); S.vy *= Math.exp(-dt * 7); S.vt *= Math.exp(-dt * 7);
      S.yo += (S.vy - S.yo) * (1 - Math.exp(-dt * 9)); S.ta += (S.vt - S.ta) * (1 - Math.exp(-dt * 9)); kaku();
      if (S.p >= 1 && Math.abs(S.yo) + Math.abs(S.ta) + Math.abs(S.vy) + Math.abs(S.vt) < .03) { S.yo = S.ta = S.vy = S.vt = 0; kaku(); el.classList.add('so-owari'); return false; } return true;
    };
    kumu(); if (KS.ugoki()) { kaku(); KIHON.ugokasu(S.koma); } else { S.p = 1; kaku(); el.classList.add('so-owari'); }
    // 触ると、動かした分だけほどける。手を止めると、そろう
    var ba2 = o.ba || el.closest('.d-atama') || el, px = null, py = 0;
    ba2.addEventListener('pointermove', function (e) { if (S.p < 1 || !KS.ugoki() || e.pointerType === 'touch') return; if (px !== null) { S.vy = clamp(S.vy + (e.clientX - px) * .16, -15, 15); S.vt = clamp(S.vt - (e.clientY - py) * .12, -10, 10); KIHON.ugokasu(S.koma); } px = e.clientX; py = e.clientY; });
    ba2.addEventListener('pointerleave', function () { px = null; });
    S.kumu = function () { kumu(); kaku(); }; SO.push(S); return S;
  };

  // ── ページの切り替わり ───────────────────────────
  // 押した紙が、そのまま次のページの紙になる
  function kirikae() {
    var oshita = null;
    d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target) return; oshita = a.closest('[data-kami],.kami-a,.d-tsugi a'); });
    addEventListener('pageswap', function (e) { if (!e.viewTransition || !oshita) return; var m = $('.m'); if (m) m.style.viewTransitionName = 'none'; oshita.style.viewTransitionName = 'kami'; });
    addEventListener('pageshow', function (e) { if (e.persisted) { var m = $('.m'); if (m) m.style.viewTransitionName = ''; if (oshita) oshita.style.viewTransitionName = ''; KIHON.toji(); } });
  }

  function hajime() {
    zen = $('#zentai'); zu = $('[data-zentai-zu]'); kuroiKami(); kirikae();
    if (zen) {
      $$('.ichi a[data-p]', zen).forEach(function (a) { var n = a.getAttribute('data-p'); if (!aite[n]) aite[n] = a; });
      $$('[data-zentai]').forEach(function (b) { b.setAttribute('role', 'button'); b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', function (e) { e.preventDefault(); KIHON.ake(b); }); b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); KIHON.ake(b); } }); });
      zen.setAttribute('role', 'dialog'); zen.setAttribute('aria-modal', 'true');
      $('[data-zentai-toji]', zen).addEventListener('click', KIHON.toji);
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && T.saki) { var q = $('.sagasu-q', zen); if (q && q.value && d.activeElement === q) { q.value = ''; q.dispatchEvent(new Event('input')); } else KIHON.toji(); }
        else if (e.key === '/' && !T.saki && !/^(INPUT|TEXTAREA|SELECT)$/.test((d.activeElement || {}).tagName || '')) { e.preventDefault(); KIHON.ake(); }
      });
      var n0 = function (e) { var a = e.target.closest && e.target.closest('a[data-p]'); return a ? a.getAttribute('data-p') : null; };
      $('.zentai-moji', zen).addEventListener('pointerover', function (e) { hikaru(n0(e)); }); $('.zentai-moji', zen).addEventListener('focusin', function (e) { hikaru(n0(e)); });
      zu.addEventListener('pointerover', function (e) { var k = e.target.closest('[data-zu]'); hikaru(k ? k.dataset.zu : null); });
      zu.addEventListener('pointerleave', function () { hikaru(null); });
      zu.addEventListener('click', function (e) { var k = e.target.closest('[data-zu]'), a = k && aite[k.dataset.zu]; if (a) a.click(); });
      zen.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('aria-current') === 'page' && !/#/.test(a.getAttribute('href'))) { e.preventDefault(); KIHON.toji(); scrollTo(0, 0); } });
      sagasu();
    }
    var h = 0, w0 = innerWidth; addEventListener('resize', function () { clearTimeout(h); h = setTimeout(function () { if (innerWidth === w0 && !T.saki) return; w0 = innerWidth; if (men) kumu(); SO.forEach(function (s) { s.kumu(); }); }, 180); });
    d.addEventListener('ks:ugoki', function () { if (!KS.ugoki()) SO.forEach(function (s) { s.p = 1; s.yo = s.ta = s.vy = s.vt = 0; s.koma(0); }); });
    var E = $$('.d-dai,[data-sorou]').filter(function (e) { return e.getAttribute('data-sorou') !== '0'; }); if (E.length) { var y = false, iku = function () { if (y) return; y = true; E.forEach(function (e) { KIHON.sorou(e); }); }; if (d.fonts && d.fonts.ready) d.fonts.ready.then(iku); setTimeout(iku, 900); }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
