/* 答え合わせの面。順番は、いつも同じ：黒（見本の答え・あなたの答え）が先→0.4秒後に緑（このサイトの答え）→2つの間に、理由→相談の文。
   中身は kata/awase.mjs が、はじめから本文に書いておく。ここでは、指す・引く・ひらくの3つだけをする */
(function () {
  'use strict';
  var d = document, AW = window.AW = {}, AIDA = 400;
  function $(s, e) { return e.querySelector(s); } function $$(s, e) { return [].slice.call(e.querySelectorAll(s)); }
  AW.tsunagu = function (e) {
    if (e.__aw) return e.__aw; var B = $$('.aw-gyou button', e), kotae = (e.getAttribute('data-kotae') || '').split(',').map(Number), mihon = +e.getAttribute('data-mihon'), mou = $('.aw-mou', e), na = $('.aw-kekka', e), t1 = 0, ima = -1, k = d.createElement('i'), m = d.createElement('i');
    k.className = 'aw-ya'; m.className = 'aw-ya aw-ya-m'; k.innerHTML = YA.e(false); m.innerHTML = YA.e(true); k.setAttribute('aria-hidden', 'true'); m.setAttribute('aria-hidden', 'true'); var G = $('.aw-gyou', e); G.append(m, k);
    function ba(b, migi) { var r = $('span', b).getBoundingClientRect(), g = G.getBoundingClientRect(); return [(migi ? r.right + 6 : r.left - 6) - g.left, r.bottom - g.top + 2]; }
    function oku(y, p) { y.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }
    function midori(b) { var n = kotae.indexOf(b) >= 0 ? b : kotae[0], onaji = n === b; kotae.forEach(function (i) { B[i].setAttribute('data-m', ''); }); oku(m, ba(B[n], onaji)); m.setAttribute('data-deta', ''); e.setAttribute('data-sugata', onaji ? 'atta' : 'mou'); if (mou) mou.hidden = onaji; }
    function erabu(b, jibun, sugu) {
      clearTimeout(t1); ima = b; B.forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === b)); x.removeAttribute('data-m'); }); e.removeAttribute('data-sugata'); m.removeAttribute('data-deta'); e.setAttribute('data-dare', jibun ? 'anata' : 'mihon');
      oku(k, ba(B[b], true)); k.setAttribute('data-deta', ''); if (na) na.textContent = jibun ? na.getAttribute('data-anata') : na.getAttribute('data-mihon');
      if (sugu || !YA.ugoki()) midori(b); else t1 = setTimeout(function () { midori(b); }, AIDA + 260);
      if (AW.eranda) AW.eranda(e, b, jibun);
    }
    B.forEach(function (b, i) { b.addEventListener('click', function () { erabu(i, true); }); b.addEventListener('keydown', function (ev) { var n = ev.key === 'ArrowDown' ? i + 1 : ev.key === 'ArrowUp' ? i - 1 : -1; if (n >= 0 && n < B.length) { ev.preventDefault(); B[n].focus(); } if (ev.key === 'Escape') erabu(mihon, false); }); });
    e.setAttribute('data-tsunagatta', '');
    var io = new IntersectionObserver(function (E) { if (E[0].isIntersecting && ima < 0) { io.disconnect(); erabu(mihon, false, !YA.ugoki()); } }, { threshold: .55 }); io.observe(G);
    var A = { erabu: erabu, resize: function () { if (ima >= 0) { oku(k, ba(B[ima], true)); var n = kotae.indexOf(ima) >= 0 ? ima : kotae[0]; oku(m, ba(B[n], n === ima)); } }, dispose: function () { clearTimeout(t1); io.disconnect(); k.remove(); m.remove(); e.removeAttribute('data-tsunagatta'); e.__aw = null; } };
    addEventListener('resize', A.resize); if (d.fonts) d.fonts.ready.then(A.resize); e.__aw = A; return A;
  };
  function hajime() { $$('[data-awase]', d).forEach(AW.tsunagu); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
