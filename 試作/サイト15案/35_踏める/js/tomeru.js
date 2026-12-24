/* 道具「止まる所を、置いてみる」。形：[data-tomeru] の中に ol.dg-michi > li（span 地点の名、button 区間）、.dg-kotae、.dg-riyuu、.dg-soudan a
   停止線の無い区間がいちばん長い所に、止まれる距離の帯が伸びて残る。返事は、押した瞬間に文で出る。車は、あとから走って見せる */
(function () {
  'use strict';
  var KS = window.KS || {}, tate = matchMedia('(max-width:759px)');
  Array.prototype.forEach.call(document.querySelectorAll('[data-tomeru]'), function (R) {
    var O = R.querySelector('.dg-michi'), B = [].slice.call(R.querySelectorAll('.dg-michi button')), N = [].map.call(R.querySelectorAll('.dg-michi span'), function (s) { return s.textContent; });
    var kotae = R.querySelector('.dg-kotae'), riyuu = R.querySelector('.dg-riyuu'), sou = R.querySelector('.dg-soudan a'), riyuu0 = riyuu && riyuu.textContent;
    var obi = document.createElement('i'), kuruma = document.createElement('img'); obi.className = 'dg-obi dg-nagai'; kuruma.className = 'dg-kuruma'; kuruma.src = 'img/kuruma.webp'; kuruma.alt = ''; O.append(obi, kuruma);
    function hakaru() { // 停止線の無い、いちばん長いつづき。i番目の区間は、地点iとi+1のあいだ
      var on = B.map(function (b) { return b.getAttribute('aria-pressed') === 'true'; }), m = { a: 0, n: 0 }, a = 0; on.concat(true).forEach(function (x, i) { if (x) { if (i - a > m.n) m = { a: a, n: i - a }; a = i + 1; } }); m.on = on; return m;
    }
    function basho(i) { // 区間iの停止線の位置（道の上で、px）。-1 は道の始まり
      if (i < 0) return 0; var b = B[Math.min(i, B.length - 1)], r = b.getBoundingClientRect(), o = O.getBoundingClientRect(); if (tate.matches) return i >= B.length ? O.offsetHeight : r.top - o.top + r.height / 2; return i >= B.length ? O.offsetWidth : r.left - o.left + r.width / 2;
    }
    function miseru(hashiru) {
      var m = hakaru(), t; kuruma.hidden = !m.n; obi.hidden = !m.n;
      if (!m.n) t = '毎回、止まって進みません。'; else t = N[m.a] + 'から' + N[m.a + m.n] + 'までに、確かめる所を置けます。';
      kotae.textContent = t; if (riyuu) riyuu.textContent = m.n ? riyuu0 : '重要なリスクに対応しない統制まで要点に選ぶと、評価の作業が増え、重要な統制を確かめる時間が減ります。';
      if (sou) { var bun = m.n ? '売上の流れのうち、' + N[m.a] + 'から' + N[m.a + m.n] + 'までに、確かめる所がありません。どこに、どの照合を置くかを相談したい。' : '売上の流れのうち、確かめる所をどこまで減らせるかを相談したい。'; sou.setAttribute('data-okuru', bun); }
      var x0 = basho(m.a - 1), x1 = basho(m.a + m.n), k = tate.matches; if (!m.n) return;
      if (k) { obi.style.top = x0 + 'px'; obi.style.bottom = 'auto'; obi.style.height = Math.max(0, x1 - x0 - 8) + 'px'; } else { obi.style.top = ''; obi.style.height = ''; obi.style.left = x0 + 'px'; obi.style.width = Math.max(0, x1 - x0 - 9) + 'px'; kuruma.style.left = (x1 - 26) + 'px'; }
      if (hashiru && obi.animate && (!KS.ugoki || KS.ugoki())) { var e = 'cubic-bezier(.333,.667,.667,1)', d = 600 + 200 * m.n; if (k) obi.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: d, easing: e }); else { obi.animate([{ clipPath: 'inset(-3px 100% -3px 0)' }, { clipPath: 'inset(-3px 0 -3px 0)' }], { duration: d, easing: e }); kuruma.animate([{ transform: 'translateX(' + (x0 - x1) + 'px)' }, { transform: 'none' }], { duration: d, easing: e }); } }
    }
    B.forEach(function (b, i) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); miseru(true); }); b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); miseru(true); } }); });
    miseru(false); addEventListener('resize', function () { miseru(false); }); addEventListener('load', function () { miseru(false); });
    if (window.IntersectionObserver && !window.__manual) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); miseru(true); } }, { threshold: .4 }).observe(O);
  });
})();
