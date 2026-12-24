/* 業務の側の動き。壁の凹凸を壁に合わせる／画面に入った光を合わせる／文を写す。道具は gyoumu-dougu.js、お問い合わせは gyoumu-soudan.js */
(function () {
  'use strict';
  var d = document, KS = window.KS, root = d.documentElement;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var iu = function (e, t) { if (e && e.textContent !== t) e.textContent = t; };
  // 文節で折る（正本と同じ見た目になるよう、句読点のうしろで分ける）
  var fushi = function (e, t) { if (!e) return; e.textContent = ''; t.split(/(?<=[、。])/).forEach(function (x) { var s = d.createElement('span'); s.className = 'nb'; s.textContent = x; e.append(s); }); };

  // 光が動いても、壁の凹凸は壁に留まる：光の絵の始まりを、ページの左上にそろえる
  function kabe(moto) {
    var L = $$('.hk', moto), y0 = scrollY, x0 = d.body.getBoundingClientRect().left, P = L.map(function (x) { var r = x.getBoundingClientRect(), t = getComputedStyle(x).translate.split(' '); return [(r.left - x0 - (parseFloat(t[0]) || 0)) % 640, (r.top + y0 - (parseFloat(t[1]) || 0)) % 640]; });
    L.forEach(function (x, i) { x.style.setProperty('--bx', -Math.round(P[i][0]) + 'px'); x.style.setProperty('--by', -Math.round(P[i][1]) + 'px'); });
  }

  // 画面に入ったとき、一度だけ合う
  function tomosu() {
    var L = $$('[data-tomosu], .sd'), tomoru = function (x) { x.setAttribute('data-tomotta', ''); }; if (!('IntersectionObserver' in window)) { L.forEach(tomoru); return; }
    var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); tomoru(e.target); } }); }, { rootMargin: '0px 0px -14% 0px' });
    L.forEach(function (x) { if (x.getBoundingClientRect().top < innerHeight * .86) tomoru(x); else io.observe(x); });
  }

  // 文を写す
  function utsusu() {
    $$('[data-utsusu]').forEach(function (b) {
      var moto = b.textContent; b.hidden = false;
      b.addEventListener('click', function () { var e = $(b.getAttribute('data-utsusu')); if (!e) return; KS.utsusu(e.textContent.trim(), e).then(function () { b.textContent = 'コピーしました'; }, function () { b.textContent = '文を選びました'; }).then(function () { setTimeout(function () { b.textContent = moto; }, 2200); }); });
    });
  }

  var DOUGU = {
    // 全国・大阪：光が届くか、光ごと動くか
    enkei: function (e) { var B = $$('[data-ek]', e), s = $('[data-ek-s]', e); B.forEach(function (b) { b.addEventListener('click', function () { B.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); e.setAttribute('data-ima', b.dataset.ek); s.replaceChildren.apply(s, $('span', b).cloneNode(true).childNodes); }); }); },

    // 社外監査役：引き寄せても、1列手前で止まり、離すと元へ戻る
    hanasu: function (e) {
      var x0 = null, ban = 0; e.addEventListener('pointerdown', function (v) { if (v.button) return; x0 = v.clientX; e.style.transition = 'none'; try { e.setPointerCapture(v.pointerId); } catch (z) { /* 使えなくても読める */ } });
      e.addEventListener('pointermove', function (v) { if (x0 === null) return; var a = e.parentNode.querySelector('.au-g').getBoundingClientRect().right, b = e.getBoundingClientRect(), aida = b.left - ban - a, saki = Math.min(0, v.clientX - x0), to = aida - 36; ban = -to * (1 - Math.exp(saki / to)); e.style.translate = ban.toFixed(1) + 'px 0'; });
      ['pointerup', 'pointercancel'].forEach(function (n) { e.addEventListener(n, function () { x0 = null; ban = 0; e.style.transition = ''; e.style.translate = ''; }); });
    }
  };

  // プロフィール：触れた段落と、向かいの段落に明かりを当てる
  function tsui() { $$('.taiyaku > section').forEach(function (s, i, A) { $$('p[style]', s).forEach(function (p, n) { var q = $$('p[style]', A[1 - i])[n], f = function (on) { [p, q].forEach(function (x) { if (x) x.classList.toggle('tsui', on); }); }; p.addEventListener('pointerenter', function () { f(true); }); p.addEventListener('pointerleave', function () { f(false); }); }); }); }

  // その場で使う道具を、名前でつなぐ（gyoumu-dougu.js・gyoumu-soudan.js も、ここの小道具を使う）
  function tsukau(M) { $$('[data-dougu]').forEach(function (e) { var f = M[e.getAttribute('data-dougu')]; if (f) f(e); }); }
  window.GYOUMU = { $: $, $$: $$, iu: iu, fushi: fushi, kabe: kabe, tsukau: tsukau };

  function hajime() {
    kabe(); tomosu(); utsusu(); tsui(); tsukau(DOUGU); var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(kabe, 200); });
    addEventListener('toggle', function (v) { if (v.target.matches && v.target.matches('details')) setTimeout(kabe, 420); }, true);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
