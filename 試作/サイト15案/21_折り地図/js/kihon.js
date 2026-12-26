/* 全ページ共通の動き。KS（kyotsu.js）と ORI（ori.js・ori-e.js・ori-hiraku.js）の上に乗る
   長さは3つだけ：小 .25秒、中 .55秒、大 およそ1.6秒。緩急は1つ：始まりは速く、止まり際は紙が張る */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, KS = W.KS, ORI = W.ORI, HARU = 'cubic-bezier(.16,1,.3,1)';
  var $ = function (s, e) { return (e || D).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); };
  var IRO = ORI.IRO = { omote: '#74243d', ura: '#e9d6dc', ji: '#ead5db', kage: '#26030f' };
  // 紙を動かす部分（WebGL と、引く仕掛け）は、最初に指・マウス・キーが動いたときに読む。読むだけの人には、重さをかけない
  var yobi = null; ORI.yobu = function () { return yobi || (yobi = ORI.men ? Promise.resolve(true) : new Promise(function (ok) { var n = 2; ['js/ori-e.js', 'js/ori-hiraku.js'].forEach(function (u) { var s = D.createElement('script'); s.src = u; s.async = false; s.onload = s.onerror = function () { if (!--n) ok(!!ORI.men); }; D.head.appendChild(s); }); })); };
  ['pointermove', 'pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, ORI.yobu, { once: true, passive: true, capture: true }); });
  var hitori = null, FUTA = ['main', '.atama', '.ashi', '.tsutsumi', '.skip'];
  // 重なる面（メニュー・ひらいた1枚）が出ている間は、うしろを触れなくする
  function futa(el, a) { FUTA.forEach(function (s) { $$(s).forEach(function (e) { if (!e.contains(el) || !el) e.inert = a; }); }); H.style.overflow = a ? 'hidden' : ''; hitori = a ? el : null; }

  /* ---- 頭：少し送ると、下半分が折れて裏へ回る ---- */
  var chijimi = null; function atama() { var a = scrollY > 90; if (a !== chijimi) { chijimi = a; H.classList.toggle('chijimu', a); } }
  addEventListener('scroll', atama, { passive: true }); atama();
  // 頭に出るページの名は、入りきらなければ、助詞の手前で切って「…」（途中の字で切らない）
  var kb = $('.atama-koko b'), kz = kb ? kb.textContent : ''; function kokoNa() {
    if (!kb) return; kb.textContent = kz; if (!kb.clientWidth) return; for (var n = kz.length; n > 5 && kb.scrollWidth > kb.clientWidth + 1; n--) kb.textContent = kz.slice(0, n - 1).replace(/[、。「（・をがはのにでと]+$/, '') + '…';
  } addEventListener('resize', kokoNa); if (D.fonts && D.fonts.ready) D.fonts.ready.then(kokoNa); else kokoNa();

  /* ---- 事務所名の前の紙と、題のアイコン：読んだ分だけ、ひらく ---- */
  var inshi = $('.inshi'), icon = $('link[rel=icon]'), ik = ORI.kami({ retsu: 4, dan: 3, h: 1.1 }), im = -1, jm = -1;
  function shirushi(w) {
    var n = Math.round(w * 24), m = Math.round(w * 8), e = function (t, c, u, z) { return ORI.e(ik, Object.assign({ p: .02 + .98 * t, cx: c[0], cy: c[1], shaku: u * ORI.lerp(1, .86, t), katamuki: 34 * (1 - t), kyori: 9 + 14 * t, ura: '#f1e4e8', ji: '#ffffff', heri: .9 }, z)); };
    if (inshi && n !== im) { im = n; inshi.innerHTML = e(n / 24, [20, 17 - 2 * n / 24], 10.5, { omote: '#a64a69', sen: .5 }); }
    if (icon && m !== jm) { jm = m; if (m || jm > 0) icon.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#641d35"/>' + e(m / 8, [32, 35 - 3 * m / 8], 25 - 9 * m / 8, { omote: '#9c3f5e', sen: 1.1 }) + '</svg>'); }
  }

  /* ---- 包み：角を引くと、そのページの1枚がひらく ----
     main の中に [data-kami="横の面の数,縦の面の数,1面の高さ÷幅"] の付いた要素があれば、それがひらく1枚になる（無ければ、ページの見取り） */
  function tsutsumi() {
    var T = $('.tsutsumi'), HG = $('#hirogari'); if (!T || !HG) return;
    var ba = $('.tsutsumi-ba', T), naka = $('.hirogari-naka', HG), kami = $('.kami', HG), tsu = $('.tsumami', T), ura = $('.tsumami-ura', HG), toji = $('.tojiru', HG), moto = $('main [data-kami]'), S = null, akete = false, saki = null;
    if (moto) { var u = moto.cloneNode(true); u.classList.add('kami'); $$('[id]', u).concat(u).forEach(function (e) { e.removeAttribute('id'); }); u.removeAttribute('data-kami'); kami.replaceWith(u); kami = u; }
    HG.hidden = false;
    var yomu = function () { var g = getComputedStyle(kami), v = function (n) { return g.getPropertyValue(n).trim(); }; return { retsu: +v('--retsu') || 6, dan: +v('--dan') || 4, muki: v('--muki') || 'tate' }; };
    function kumu() {
      if (S !== null) return S; if (!ORI.hiraku) return null;
      S = ORI.hiraku({
        butai: naka, tsutsumi: ba, kami: kami, tsumami: [tsu, ura], iro: IRO, kata: yomu, mae: mae, mukau: function (a) { if (a) akeru(); else tojiru(); },
        kawatta: function (p) { HG.style.setProperty('--tsukue', ORI.nameraka(.0, .34, p).toFixed(3)); },
        owatta: function (p) { if (p <= 0) { if (!tsu.matches(':hover')) kakusu(); } else if (p >= 1 && akete) { futa(HG, true); toji.focus({ preventScroll: true }); } }
      }) || false;
      return S;
    }
    function mae() { if (kumu() && !HG.classList.contains('miseru')) { S.hakaru(); HG.classList.add('miseru'); ba.style.visibility = 'hidden'; } }
    function kakusu() { HG.classList.remove('miseru'); ba.style.visibility = ''; }
    function akeru() { akete = true; HG.classList.add('aku'); }
    function tojiru() { if (!akete) return; akete = false; futa(HG, false); HG.classList.remove('aku'); if (saki) { var h = saki; saki = null; location.hash = h; } else tsu.focus({ preventScroll: true }); }
    function sugu(a) { HG.classList.toggle('miseru', a); HG.classList.toggle('aku', a); naka.classList.toggle('hiraita', a); HG.style.setProperty('--tsukue', a ? 1 : 0); ura.setAttribute('aria-expanded', a); tsu.setAttribute('aria-expanded', a); ura.style.display = 'none'; if (a) { akete = true; futa(HG, true); toji.focus(); } else tojiru(); }      // 絵が使えない環境
    // まだ読み込んでいないうちに押されたら、読み終わりしだい、ひらく
    ['pointerenter', 'focus'].forEach(function (n) { tsu.addEventListener(n, function () { ORI.yobu().then(kumu); }); });
    tsu.addEventListener('click', function () { if (S === false) sugu(true); else if (S === null) ORI.yobu().then(function () { if (kumu()) { mae(); S.ake(true); } else sugu(true); }); }); toji.addEventListener('click', function () { if (S) S.ake(false); else sugu(false); });
    ura.addEventListener('click', function () { if (S === false) sugu(false); });
    HG.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); if (S) S.ake(false); else sugu(false); } });
    HG.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); saki = a.getAttribute('href'); if (S) S.ake(false, 6); else sugu(false); } });
    addEventListener('resize', function () { if (S && akete) S.hakaru(); });
    ORI.tsutsumi = { ake: function (a) { mae(); if (S) S.ake(a !== false); else sugu(a !== false); }, S: function () { return kumu(); } };
  }

  /* ---- メニュー：全ページが面になった、1枚の紙 ---- */
  function menyu() {
    var M = $('#menyu'), B = $('.atama-menyu'); if (!M || !B) return;
    var C = $('.menyu-chizu', M), L = $$('li', C), N = $('.menyu-naka', M), toji = $('.menyu-toji', M), ran = $('#sagasu-ran'), kekka = $('#sagasu-kekka'), kazu = $('.sagasu-kazu', M), F = null, s = null, aku = false, na = '';
    function kumu() {
      s = s || ORI.bane(0, 5.2, 1); var sp = innerWidth < 1100, w = N.clientWidth - parseFloat(getComputedStyle(N).paddingLeft) * 2, k = innerWidth + 'x' + innerHeight; if (k === na) return; na = k;
      var l = L.filter(function (e) { return !e.classList.contains('kara') || e.classList.contains(sp ? 'sp' : 'pc'); }), retsu = sp ? 2 : 7, u = w / retsu, t = sp ? 66 : ORI.hasami((innerHeight - 176) / (l.length / 7), 78, 132);
      L.forEach(function (e) { e.classList.toggle('ari', l.indexOf(e) >= 0); }); F = ORI.men(l, { haba: u, takasa: t, retsu: retsu, dan: l.length / retsu, muki: sp ? 'yoko' : 'tate' }); C.style.width = F.haba + 'px'; C.style.height = F.take + 'px'; C.style.transformStyle = 'preserve-3d'; C.style.setProperty('--fw', sp ? '0px' : u + 'px'); C.style.setProperty('--fh', sp ? t + 'px' : '0px'); C.classList.toggle('yoko', sp);
    }
    function egaku(p) { F.oku(p); C.classList.toggle('tomatta', p >= 1); C.style.transform = p >= 1 ? 'none' : 'perspective(1700px) rotateX(' + (34 * (1 - ORI.nameraka(.1, .96, p))).toFixed(2) + 'deg) scale(' + ORI.lerp(1.25, 1, ORI.nameraka(0, .5, p)).toFixed(3) + ')'; if (p >= 1) C.style.transformStyle = 'flat'; else C.style.transformStyle = 'preserve-3d'; }
    function koma(dt) { s.koma(dt); var y = s.tomatta(.0012); egaku(y ? s.to : ORI.hasami(s.x, 0, .9999)); if (!aku && s.x < .5) M.classList.remove('aku'); return !y; }
    function hiraku(a) {
      if (a === aku) return; aku = a; B.setAttribute('aria-expanded', String(a)); if (a) { na = ''; kumu(); M.classList.add('aku'); futa(M, true); setTimeout(function () { ran.focus({ preventScroll: true }); }, 30); } else { futa(M, false); B.focus({ preventScroll: true }); }
      s.w = a ? 5.2 : 9; s.to = a ? 1 : 0; if (KS.ugoki()) ORI.ugokasu(koma); else { s.oku(s.to); egaku(s.to); M.classList.toggle('aku', a); }
    }
    B.addEventListener('click', function () { ORI.yobu().then(function (y) { if (y) hiraku(!aku); }); }); toji.addEventListener('click', function () { hiraku(false); });
    M.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (ran.value) { ran.value = ''; sagasu(); ran.focus(); } else hiraku(false); } });
    addEventListener('resize', function () { if (aku) { kumu(); egaku(1); } });
    D.addEventListener('keydown', function (e) { if (e.key === '/' && !hitori && !/^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement.tagName)) { e.preventDefault(); ORI.yobu().then(function () { hiraku(true); }); } });
    // 探す：当たったページの面だけが明るく残り、その下に、当たった所が並ぶ
    var machi = 0, ban = 0, esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    function sagasu() {
      var q = ran.value.trim(), b = ++ban; if (!q) { kekka.hidden = true; kekka.innerHTML = ''; kazu.textContent = ''; C.classList.remove('sagashichuu'); return; }
      KS.sagasu(q, 40).then(function (R) {
        if (b !== ban) return; var P = {}, l = []; R.forEach(function (r) { P[r.na] = (P[r.na] || 0) + 1; if (P[r.na] < 3) l.push(r); }); var go = q.split(/[\s、。・,]+/).filter(Boolean).map(function (g) { return g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }), re = go.length ? new RegExp('(' + go.join('|') + ')', 'gi') : null, nuru = function (t) { t = esc(t); return re ? t.replace(re, '<mark>$1</mark>') : t; };
        kekka.innerHTML = l.slice(0, 6).map(function (r) { return '<li><a href="' + esc(r.href) + '"><b>' + nuru(r.dai) + '</b><small>' + nuru(r.setsu && r.setsu !== r.dai ? r.setsu : r.nuki) + '</small></a></li>'; }).join(''); kekka.hidden = !l.length;
        L.forEach(function (e) { var a = $('a', e); e.classList.toggle('atari', !!(a && P[a.getAttribute('data-p')])); }); C.classList.toggle('sagashichuu', l.length > 0); kazu.textContent = l.length ? Object.keys(P).length + 'ページ' : '見つかりません';
      });
    }
    ran.addEventListener('input', function () { clearTimeout(machi); machi = setTimeout(sagasu, 140); }); $('.sagasu', M).addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', kekka); if (a) a.click(); });
    M.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (a && a.pathname === location.pathname) hiraku(false); });
    ORI.menyu = { hiraku: hiraku };
  }

  /* ---- 開閉：面が、上の折り目から下へひらく ---- */
  D.addEventListener('click', function (e) {
    var m = e.target.closest('summary'), d = m && m.parentElement, n = m && m.nextElementSibling; if (!d || d.tagName !== 'DETAILS' || !n || !n.animate || !KS.ugoki()) return;
    e.preventDefault(); if (d._u) d._u.cancel(); var to = d.hasAttribute('data-tojiru') || !d.open, h; if (to) { d.removeAttribute('data-tojiru'); d.open = true; } h = n.scrollHeight; n.style.overflow = 'clip';
    var a = { height: '0px', transform: 'perspective(1100px) rotateX(-82deg)', opacity: .2, paddingBottom: '0px' }, b = { height: h + 'px', transform: 'perspective(1100px) rotateX(0)', opacity: 1 }; if (!to) d.setAttribute('data-tojiru', '');
    var u = d._u = n.animate(to ? [a, b] : [b, a], { duration: to ? 550 : 300, easing: to ? HARU : 'cubic-bezier(.5,0,.15,1)' });
    u.onfinish = function () { d._u = null; n.style.overflow = ''; if (!to) { d.open = false; d.removeAttribute('data-tojiru'); } };
  });

  /* ---- 手順：立っていた面が、手前から順に、平らになる ---- */
  function tejun() {
    if (!('IntersectionObserver' in W) || !KS.ugoki()) return;
    var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('taoreru'); e.target.classList.remove('matsu'); }); }, { rootMargin: '0px 0px -12% 0px' });
    $$('.b-dan').forEach(function (d) { if (d.getBoundingClientRect().top < innerHeight || d.closest('details:not([open])')) return; $$(':scope > li', d).forEach(function (l, i) { l.style.setProperty('--n', Math.min(i, 9)); }); d.classList.add('matsu'); io.observe(d); });
  }

  /* ---- いまいる所：右の端の折り図。段＝節で、高さは節の長さの割合 ---- */
  function orizu() {
    var S = $$('main [data-setsu]').filter(function (s) { return s.id; }), n = S.length; if (n < 3 || innerWidth < 1100 && matchMedia('(max-width:1099px)').matches) return;
    var w = 44 / 3, v = w * Math.tan(12 * Math.PI / 180) / 2, e = D.createElement('div'), T = S.map(function (s) { return s.offsetHeight; }), zen = T.reduce(function (a, b) { return a + b; }, 0), take = Math.min(innerHeight * .46, n * 46), y = 0, h = '';
    S.forEach(function (s, j) { var t = Math.max(13, T[j] / zen * take), P = ''; for (var i = 0; i < 3; i++) { var a = i & 1 ? v : -v, b = -a, y0 = j ? y + a : y, y1 = j ? y + b : y, y2 = j < n - 1 ? y + t + b : y + t, y3 = j < n - 1 ? y + t + a : y + t; P += '<path d="M' + [i * w, y0].map(ma).join(' ') + 'L' + [(i + 1) * w, y1].map(ma).join(' ') + 'L' + [(i + 1) * w, y2].map(ma).join(' ') + 'L' + [i * w, y3].map(ma).join(' ') + 'Z"/>'; } h += '<g data-to="' + s.id + '">' + P + '</g>'; y += t; });
    function ma(x) { return x.toFixed(1); }
    e.className = 'orizu'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 44 ' + y.toFixed(1) + '" width="44" height="' + y.toFixed(1) + '">' + h + '</svg>'; e.style.opacity = 0; e.style.transition = 'opacity .4s'; D.body.appendChild(e);
    var G = $$('g', e); e.addEventListener('click', function (x) { var g = x.target.closest('g'), s = g && D.getElementById(g.getAttribute('data-to')); if (s) s.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto' }); });
    KS.yomi(function (o) { var k = S.indexOf(o.setsu); G.forEach(function (g, i) { $$('path', g).forEach(function (p) { p.setAttribute('class', i === k ? 'ima' : i > k ? 'mada' : ''); }); }); var a = $('.ashi'), at = $('.d-atama') || $('.maku'), d = at && at.getBoundingClientRect().bottom > innerHeight * .3 || a && a.getBoundingClientRect().top < innerHeight * .78; e.style.opacity = d ? 0 : 1; e.style.pointerEvents = d ? 'none' : ''; });
  }

  /* ---- 文字を選ぶと、その段落の面だけが、少し持ち上がる ---- */
  var era = null; D.addEventListener('selectionchange', function () {
    var s = getSelection(), t = function (n) { n = n && (n.nodeType === 1 ? n : n.parentElement); return n && n.closest ? n.closest('p,li,dd,h3,figcaption') : null; }, a = s && !s.isCollapsed ? t(s.anchorNode) : null; if (a && (a !== t(s.focusNode) || !a.closest('.d-hon, .shiro') || a.closest('.enji, .f, summary') || $('details, ul, ol, table', a))) a = null;
    if (a === era) return; if (era) era.classList.remove('eranda'); era = a; if (a) a.classList.add('eranda');
  });

  /* ---- 届いた：書いた紙が、1つの動きで小さくたたまれて、包みになる ---- */
  function todoku() {
    var f = $('#askForm'), s = $('#askDone'); if (!f || !s || !KS.fomu) return;
    KS.fomu(f, { okutta: function () { var o = D.createElement('div'); o.className = 'f-oki'; o.setAttribute('aria-hidden', 'true'); s.insertBefore(o, s.firstChild); ORI.yobu().then(function () { ORI.tatamu(f, { kirikae: function () { f.hidden = true; s.hidden = false; s.scrollIntoView({ block: 'center' }); }, oki: function () { return o; }, owari: function () { s.focus({ preventScroll: true }); } }); }); return false; } });
  }

  function hajime() { tsutsumi(); menyu(); tejun(); orizu(); todoku(); KS.yomi(function (o) { shirushi(D.documentElement.getAttribute('data-p') === 'index' ? ORI.hasami(scrollY / Math.max(1, H.scrollHeight - innerHeight), 0, 1) : o.wariai); }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
