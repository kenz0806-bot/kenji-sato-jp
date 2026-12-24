/* 06 間取り　全ページの動き。window.MA に、下層で使える部品を入れる（使い方は kata/kimari.md）
 *   MA.tobira(要素)          中の .s-to・[data-tobira] を、画面に入ったら90度ひらく
 *   MA.akari(部屋の番号)      右上の平面図の、その部屋に明かりを入れる
 *   MA.fomu(form, {…})       お問い合わせの欄（KS.fomu ＋ この案の応え）
 *   MA.zu                    いまのページの平面図の数（S 1坪の字数, W, D, h 部屋, k 壁, t 扉, m 窓） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, $ = function (q, e) { return (e || d).querySelector(q); }, $$ = function (q, e) { return [].slice.call((e || d).querySelectorAll(q)); };
  var MA = window.MA = {}, SVG = 'http://www.w3.org/2000/svg', hiroi = matchMedia('(min-width: 1100px)'), tate = matchMedia('(max-width: 899px)');
  function el(na, z, naka) { var e = d.createElement(na); for (var k in z || {}) e.setAttribute(k, z[k]); if (naka) e.innerHTML = naka; return e; }
  function hajime() {
    var atai = $('#mokei-atai'), Z = atai ? JSON.parse(atai.textContent) : null, S = $$('[data-setsu]'), mz = $('#mz'), moku = $('.d-mokuji'); MA.zu = Z;
    var bangou = function (id, i) { if (!Z) return -1; for (var j = 0; j < Z.h.length; j++) if (id ? Z.h[j][4] === id : Z.h[j][5] === i) return j; for (j = 0; j < Z.h.length; j++) if (Z.h[j][5] === i) return j; return -1; };
    var iku = function (j) { var h = Z && Z.h[j]; if (!h) return; var s = h[4] ? d.getElementById(h[4]) : S[h[5]]; if (!s) return; if (h[4]) history.pushState(null, '', '#' + h[4]); s.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); };

    // ── 頭：送ると、半間まで低くなる。お問い合わせの入口が画面にあるあいだは、頭の扉を引っこめる ──
    // 狭い画面の右下の扉は、読み進めているあいだは引っこみ、少し戻すと出てくる
    var mae0 = scrollY, chijimu = function () { var y = scrollY; root.toggleAttribute('data-chijimu', y > 40); if (y < 80 || y < mae0 - 6) root.removeAttribute('data-kudaru'); else if (y > mae0 + 6) root.setAttribute('data-kudaru', ''); else return; mae0 = y; }; addEventListener('scroll', chijimu, { passive: true }); chijimu();
    var toi = $('.ka-toi'), iri = $$('main a[href*="contact.html"], main #askForm').filter(function (a) { return a.id === 'askForm' || a.closest('.r-cta, .r-acts, .d-cta, [data-iriguchi]') || a.classList.contains('tobira'); }), mie = new Set();
    if (toi && iri.length) { var hatsu = true, io = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) mie.add(x.target); else mie.delete(x.target); }); if (hatsu) toi.style.transition = 'none'; toi.classList.toggle('kakureru', mie.size > 0); if (hatsu) { hatsu = false; void toi.offsetWidth; toi.style.transition = ''; } }); iri.forEach(function (a) { io.observe(a); }); }

    // ── 節の境目の扉と、左の余白の寸法線 ──
    $$('.d-hon > .s2').forEach(function (s, i) { if ($('.s-to', s)) return; s.insertBefore(el('i', { 'class': 's-to', 'aria-hidden': 'true' }), s.firstChild); var j = bangou(s.id, i); if (j >= 0) s.insertBefore(el('i', { 'class': 's-yo', 'aria-hidden': 'true' }, '<span>' + Z.h[j][9].toLocaleString() + '字</span>'), s.firstChild); });
    MA.tobira = function (e) { var o = new IntersectionObserver(function (L) { L.forEach(function (x) { if (x.isIntersecting) { x.target.setAttribute('data-aita', ''); o.unobserve(x.target); } }); }, { rootMargin: '0px 0px -28% 0px' }); $$('.s-to, [data-tobira]', e).forEach(function (t) { if (KS.ugoki()) o.observe(t); else t.setAttribute('data-aita', ''); }); };
    MA.tobira(d); d.addEventListener('ks:ugoki', function () { if (!KS.ugoki()) MA.tobira(d); });

    // ── 平面図：右の余白（広い画面）・頭の中（狭い画面）。いま読んでいる部屋に、明かりが入る ──
    var chiisai = [], fukusei = function (cls) { var z = mz.cloneNode(true); z.removeAttribute('id'); z.setAttribute('class', 'mz ' + cls); $$('text', z).forEach(function (t) { t.remove(); }); chiisai.push(z); return z; };
    if (mz && Z) {
      if (!moku && $('.d-hon')) { moku = el('div', { 'class': 'd-mokuji', 'aria-hidden': 'true' }); $('.d-hon').before(moku); }
      if (moku) { var c = fukusei('mz-chiisai'), naka = el('div', { 'class': 'mo-naka' }); while (moku.firstChild) naka.appendChild(moku.firstChild); moku.appendChild(naka); naka.insertBefore(c, naka.firstChild); $$('.z-heya', c).forEach(function (g, j) { g.addEventListener('click', function () { iku(j); }); }); }
      var ima = $('.ka-ima'); if (ima) { ima.hidden = false; ima.appendChild(fukusei('mz-atama')); }
      // 狭い画面の目次：題の左に、キープラン（全部の部屋を淡く、その部屋だけを墨で塗った、ごく小さな図）
      var U = 96, box = function (h) { var t = 10; return 'M' + (h[0] * U + t) + ' ' + (h[1] * U + t) + 'h' + (h[2] * U - t * 2) + 'v' + (h[3] * U - t * 2) + 'h' + (t * 2 - h[2] * U) + 'z'; }, zenbu = Z.h.map(box).join('');
      $$('.d-mokuji[data-mokuji] a').forEach(function (a, i) { var j = bangou(decodeURIComponent(a.hash.slice(1)), i), h = Z.h[j]; if (!h) return; var s = d.createElementNS(SVG, 'svg'); s.setAttribute('class', 'mi'); s.setAttribute('viewBox', mz.getAttribute('viewBox')); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path d="' + zenbu + '"/><rect x="' + h[0] * U + '" y="' + h[1] * U + '" width="' + h[2] * U + '" height="' + h[3] * U + '"/>'; a.insertBefore(s, a.firstChild); });
      // 頭の中の平面図を押すと、このページの目次がおりてくる
      if (ima && moku && moku.hasAttribute('data-mokuji')) {
        var oriru = el('nav', { 'class': 'hiraku-mokuji', 'data-mokuji': '', 'aria-label': 'このページの目次' }); oriru.id = 'hiraku-mokuji'; oriru.innerHTML = $('ol', moku).outerHTML; d.body.appendChild(oriru); ima.setAttribute('aria-controls', 'hiraku-mokuji');
        var toji = function () { oriru.removeAttribute('data-aku'); ima.setAttribute('aria-expanded', 'false'); };
        ima.addEventListener('click', function () { var on = !oriru.hasAttribute('data-aku'); oriru.toggleAttribute('data-aku', on); ima.setAttribute('aria-expanded', String(on)); });
        oriru.addEventListener('click', function (e) { if (e.target.closest('a')) toji(); }); d.addEventListener('click', function (e) { if (!oriru.contains(e.target) && !ima.contains(e.target)) toji(); }); d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && oriru.hasAttribute('data-aku')) { toji(); ima.focus(); } });
      } else if (ima) ima.addEventListener('click', function () { scrollTo({ top: 0, behavior: KS.ugoki() ? 'smooth' : 'auto' }); });
    }
    var imaNo = -2, mokei = null, HIRAKU = function (z, j) { $$('.z-to6', z).forEach(function (t) { var h = +t.getAttribute('data-h'), k = $('.z-ha6', t), o = $('.z-ko6', t), on = h === j || h === -1; o.style.opacity = on ? 1 : 0; k.style.transform = on ? '' : 'rotate(' + tojiru(h, t) + 'deg)'; k.style.transformOrigin = jiku(h, t); }); };
    // 平面図の扉：閉じた向き（度）と、蝶番の位置
    function to1(h, t) { var L = Z.t.filter(function (x) { return x[6] === h; }), i = $$('.z-to6[data-h="' + h + '"]', t.parentNode).indexOf(t); return L[i]; }
    function tojiru(h, t) { var x = to1(h, t); return x ? -x[4] * 90 : 0; } function jiku(h, t) { var x = to1(h, t); return x && x[4] * x[3] < 0 ? '50% 100%' : '50% 0'; }
    MA.akari = function (j) { if (j === imaNo) return; imaNo = j; chiisai.forEach(function (z) { $$('.z-heya', z).forEach(function (g, i) { g.toggleAttribute('data-ima', i === j); }); HIRAKU(z, j); }); };
    if (Z) { MA.akari(-1); KS.yomi(function (o) { MA.akari(o.setsu ? bangou(o.id, S.indexOf(o.setsu)) : -1); }); }

    // ── 頭の模型 ──
    var ba = $('[data-mokei]'); if (ba && Z) mokeiHajime(ba, Z, moku, iku);

    // ── 表：収まるときは、見出しを画面の上に貼りつける ──
    var hyou = function () { $$('.b-hyou').forEach(function (h) { h.classList.remove('osamaru'); h.classList.toggle('osamaru', h.scrollWidth <= h.clientWidth + 1); }); }; hyou(); addEventListener('resize', hyou); if (d.fonts) d.fonts.ready.then(hyou);

    // ── お問い合わせの欄。種類の担当が MA.fomu を先に呼んでいれば、そちらに任せる ──
    var f = $('#askForm'); MA.fomu = function (form, o) { form.setAttribute('data-fomu', ''); return KS.fomu(form, o || {}); }; addEventListener('load', function () { if (f && !f.hasAttribute('data-fomu')) MA.fomu(f); });
    $$('.f-hako :is(input, textarea)').forEach(function (i) { if (!i.placeholder) i.placeholder = ' '; });
    ieHajime();
  }

  /* 模型。広い画面では、画面に留めた床の上に置き、送ると、右上の平面図へ移っていく。狭い画面と遅い機械では、頭といっしょに送る */
  function mokeiHajime(ba, Z, moku, iku) {
    var cv = d.createElement('canvas'), yuka = el('div', { 'class': 'mo-yuka' }), owatta = false; yuka.appendChild(cv); ba.insertBefore(yuka, ba.firstChild);
    // 描く場所を失っても、絵は残り、次に描くときに開き直す（tatemono.js）。開き直せないときは、平面図に戻す
    var modosu = function () { owatta = true; yuka.remove(); root.classList.remove('egaku'); root.classList.add('mokuji-hatsu'); ['data-tobu', 'data-owari'].forEach(function (k) { ba.removeAttribute(k); }); };
    import(new URL('mokei.js', scriptURL).href).then(function (M) {
      var bai = Math.min(2, devicePixelRatio || 1), m = M.mokei(cv, Z, { bai: bai, muki: tate.matches ? { a: -17, e: 56 } : { a: -21, e: 54 } }); if (!m) { yuka.remove(); return; }
      var fuda = Z.h.map(function (h) { if (!h[6]) return null; var e = el('div', { 'class': 'mf' }, '<span>' + h[6].map(function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }).join('<br>') + '</span>'); yuka.appendChild(e); return e; });
      var e1 = $('.mo-e', ba), tsubo = $('.mo-tsubo', ba), zen = 0, raf = 0, yoko = 0, sasu = -1, osoi = false, haya = [], tomeru = function () { return hiroi.matches && !osoi && KS.ugoki(); };   // 画面に留めて、右上へ移すのは、広い画面で、速い機械で、動きを止めていないときだけ
      var oki = function () { ba.toggleAttribute('data-osoi', !tomeru()); m.resize(); var r = e1.getBoundingClientRect(), b = yuka.getBoundingClientRect(); m.waku = { x: r.left - b.left, y: r.top - b.top + (tomeru() ? scrollY : 0), w: r.width, h: r.height }; saki(b); };
      function saki(b) { var c = moku && $('.mz-chiisai', moku); m.saki = null; if (!tomeru() || !c) return; var r = c.getBoundingClientRect(), t = parseFloat(getComputedStyle($('.mo-naka', moku)).top) || 88; m.saki = { x: r.left - b.left, y: t, w: r.width, h: r.height }; yoko = Math.max(200, moku.getBoundingClientRect().top + scrollY - t); }
      // 1コマが 50ミリ秒をこえる機械では、起き上がりを省いて、立った姿を1枚だけ描く
      var hakaru = function (ms) { if (osoi || haya.length > 11 || window.__manual) return; haya.push(ms); if (haya.length < (ms > 240 ? 2 : 5)) return; var L = haya.slice(1).sort(function (a, b) { return a - b; }), n = L[L.length >> 1]; if (n > 50) { osoi = true; m.sugu(); m.miru(0, 0); m.tobu = 0; oki(); } else if (n > 26 && bai > 1 && haya.length > 8) { bai = 1; m.resize(1); } };
      function egaku(t) { raf = 0; if (zen) hakaru(t - zen); var dt = Math.min(.05, zen ? (t - zen) / 1000 : .016); zen = t; if (koma(dt)) raf = requestAnimationFrame(egaku); else zen = 0; }
      function koma(dt, n) {
        if (owatta) return false;
        if (!KS.ugoki()) m.sugu(); m.tobu = m.saki ? Math.min(1, scrollY / yoko) : 0; var owari = m.saki ? m.tobu >= 1 : scrollY > ba.offsetHeight + 100; ba.toggleAttribute('data-owari', owari); ba.toggleAttribute('data-tobu', m.tobu > .02); root.classList.toggle('mokuji-hatsu', !m.saki || owari); if (owari) { fuda.forEach(function (f) { if (f) f.removeAttribute('data-mieru'); }); return false; }
        for (; n > 1; n--) m.tick(dt, false); var u = m.tick(dt); if (m.T.ng) { modosu(); return false; } var ken = m.ken(), mieru = m.toki() > m.okure + .9 && m.tobu < .08; if (tsubo) tsubo.style.setProperty('--tsubo', ken.toFixed(1) + 'px');
        fuda.forEach(function (f, i) { if (!f) return; var px = Z.h[i][7] * ken; f.toggleAttribute('data-mieru', mieru && px >= 12.4); if (mieru) { f.style.fontSize = (Math.min(25, px) * 2).toFixed(1) + 'px'; f.style.transform = m.matrix(i); } });
        return u;
      }
      var okosu = function () { if (!raf && !window.__manual && !d.hidden) raf = requestAnimationFrame(egaku); }, okuru = function () { if (tomeru()) okosu(); };
      oki(); root.classList.add('egaku'); koma(0); okosu();
      addEventListener('scroll', okuru, { passive: true }); addEventListener('resize', function () { oki(); okosu(); }); d.addEventListener('visibilitychange', okosu); d.addEventListener('ks:ugoki', function () { oki(); okosu(); }); if (d.fonts) d.fonts.ready.then(function () { oki(); okosu(); }); new ResizeObserver(function () { oki(); okosu(); }).observe(ba);
      // カーソル：わずかに見下ろす角度が変わる。部屋に重ねると明かりが入って扉が動き、押すとその節へ
      var doko = function (e) { var b = yuka.getBoundingClientRect(); return m.tobu < .1 ? m.heya(e.clientX - b.left, e.clientY - b.top) : -1; };
      ba.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return; if (KS.ugoki() && !osoi) m.miru(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); var j = doko(e), kawatta = j !== sasu;
        if (kawatta) { sasu = j; m.ima(j); ba.style.cursor = j >= 0 ? 'pointer' : ''; if (j >= 0 && KS.ugoki() && !osoi) m.tataku(j); } if (!osoi || kawatta) okosu();
      }, { passive: true });
      ba.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; var j = doko(e); if (j < 0) return; m.ima(j); if (KS.ugoki() && !osoi) m.tataku(j); okosu(); }, { passive: true });   // 指で触れた部屋にも、明かりが入って扉が動く
      ba.addEventListener('pointerleave', function () { sasu = -1; m.ima(-1); m.miru(0, 0); okosu(); });
      ba.addEventListener('click', function (e) { var j = doko(e); if (j >= 0) iku(j); });
      MA.mokei = m; var t0 = window.__tick; window.__tick = function (dt, n) { if (t0) t0(dt, n); koma(dt, n || 1); }; root.setAttribute('data-mokei-junbi', '');
    }).catch(function () { yuka.remove(); });
  }
  var scriptURL = d.currentScript ? d.currentScript.src : new URL('js/kihon.js', location.href).href;

  /* 全ページ（家の間取り図）と、探す */
  function ieHajime() {
    var ie = $('[data-ie]'), aku = $$('[data-ie-aku]'); if (!ie) return; var ba = $('[data-ie-zu]', ie), na = $('[data-ie-ima]', ie), ran = $('#sagasu', ie), kekka = $('[data-kekka]', ie), mae = null, zu = null, heya = {}, hoka = [];
    ie.setAttribute('role', 'dialog'); ie.setAttribute('aria-modal', 'true'); ie.setAttribute('aria-labelledby', 'ie-dai'); ie.inert = true;
    var yonda = function () { var Y = KS.yonda(); for (var p in heya) { heya[p].toggleAttribute('data-yonda', Y.indexOf(p) >= 0); heya[p].toggleAttribute('data-koko', p === KS.koko); } }; d.addEventListener('ks:yonda', yonda);
    var hiraku = function (P) { if (!zu) return; $$('.z-to6', zu).forEach(function (t) { var g = zuHeya[+t.getAttribute('data-h')], on = +t.getAttribute('data-h') === -1 || (g && P.indexOf(g) >= 0); $('.z-ko6', t).style.opacity = on ? 1 : 0; $('.z-ha6', t).style.transform = on ? '' : 'rotate(' + t.getAttribute('data-toji') + 'deg)'; }); }, zuHeya = [];
    var yomu = function () {
      if (zu) return; zu = true; fetch('img/ie.svg').then(function (r) { return r.text(); }).then(function (s) {
        ba.innerHTML = s; zu = $('svg', ba); $$('.z-heya', zu).forEach(function (g) { var p = g.getAttribute('data-p'); heya[p] = g; zuHeya.push(p); var a = $('.ie-ichiran a[data-p="' + p + '"]', ie); if (!a) return; g.addEventListener('pointerenter', function () { sasu(p, true); }); g.addEventListener('pointerleave', function () { sasu(p, false); }); g.addEventListener('click', function () { a.click(); }); });
        $$('.z-to6', zu).forEach(function (t) { var k = $('.z-ha6', t), m = /M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/.exec(k.getAttribute('d')), c = /A[^z]*? 0 0 (\d)/.exec($('.z-ko6', t).getAttribute('d')); t.setAttribute('data-toji', c && c[1] === '1' ? -90 : 90); k.style.transformOrigin = +m[4] < +m[2] ? '50% 100%' : '50% 0'; });
        yonda(); hiraku([KS.koko]);
      }).catch(function () { zu = null; });
    };
    var sasu = function (p, on) { var g = heya[p], a = $('.ie-ichiran a[data-p="' + p + '"]', ie); if (g) g.toggleAttribute('data-sasu', on); if (a) a.toggleAttribute('data-sasu', on); if (na) na.textContent = on && a ? a.textContent : ''; if (!kekka.firstChild) hiraku(on ? [p, KS.koko] : [KS.koko]); };
    $$('.ie-ichiran a', ie).forEach(function (a) { var p = a.getAttribute('data-p'); ['pointerenter', 'focus'].forEach(function (t) { a.addEventListener(t, function () { sasu(p, true); }); }); ['pointerleave', 'blur'].forEach(function (t) { a.addEventListener(t, function () { sasu(p, false); }); }); });
    var akeru = function (e) { if (e) e.preventDefault(); mae = d.activeElement; yomu(); ie.inert = false; ie.setAttribute('data-aku', ''); root.setAttribute('data-ie', ''); hoka = [].slice.call(d.body.children).filter(function (x) { return x !== ie && !x.inert && x.tagName !== 'SCRIPT'; }); hoka.forEach(function (x) { x.inert = true; }); aku.forEach(function (b) { b.setAttribute('aria-expanded', 'true'); }); setTimeout(function () { (hiroi.matches ? ran : $('[data-ie-toji]', ie)).focus({ preventScroll: true }); }, 60); };
    var tojiru = function () { if (!ie.hasAttribute('data-aku')) return; hoka.forEach(function (x) { x.inert = false; }); hoka = []; ie.removeAttribute('data-aku'); root.removeAttribute('data-ie'); aku.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); if (mae && mae.focus) mae.focus({ preventScroll: true }); ie.inert = true; };
    aku.forEach(function (b) { b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ie'); b.addEventListener('click', akeru); b.addEventListener('keydown', function (e) { if (e.key === ' ') akeru(e); }); b.addEventListener('pointerenter', yomu, { once: true }); });
    $('[data-ie-toji]', ie).addEventListener('click', tojiru); d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (ran.value && d.activeElement === ran) { ran.value = ''; saga(); } else tojiru(); } else if (e.key === '/' && !/INPUT|TEXTAREA/.test(d.activeElement.tagName) && !e.metaKey && !e.ctrlKey) akeru(e); });
    ie.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname && a.hash) tojiru(); });
    addEventListener('pageshow', function (e) { if (e.persisted) tojiru(); });
    // 探す：当たった部屋の扉だけが、ひらく
    var T = 0, no = 0, saga = function () {
      var q = ran.value.trim(), n = ++no; if (!q) { kekka.innerHTML = ''; for (var p in heya) heya[p].removeAttribute('data-atari'); hiraku([KS.koko]); return; }
      KS.sagasu(q, 20).then(function (R) {
        if (n !== no) return; var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }, P = R.map(function (r) { return r.na; }), nurui = function (s) { var t = KS.narasu(s), k = KS.narasu(q).split(/\s+/)[0], i = t.indexOf(k); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + k.length)) + '</mark>' + esc(s.slice(i + k.length)); };
        kekka.innerHTML = R.length ? '<ul>' + R.map(function (r) { return '<li><a href="' + r.href + '" data-p="' + r.na + '"><b>' + nurui(r.setsu) + '</b>' + (r.setsu !== r.dai ? '<small>' + esc(r.dai) + '</small>' : '') + (r.nuki ? '<small>' + nurui(r.nuki) + '</small>' : '') + '</a></li>'; }).join('') + '</ul>' : '<p>見つかりませんでした。</p>'; kekka.toggleAttribute('data-nashi', !R.length);
        for (var p in heya) heya[p].toggleAttribute('data-atari', P.indexOf(p) >= 0); hiraku(P);
      }).catch(function () { /* 読めないときは、一覧のまま */ });
    };
    ran.addEventListener('input', function () { clearTimeout(T); T = setTimeout(saga, 140); }); ran.form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(T); saga(); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
