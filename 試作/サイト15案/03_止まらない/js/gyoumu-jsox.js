/* 内部統制・J-SOX：手元の資料を押すと、まだの段の手前まで、人が走る */
(function () {
  'use strict';
  var R = document.getElementById('g-doko'); if (!R) return;
  var $ = function (s) { return R.querySelector(s); }, M = $('.g-michi'), L = G.$$('.g-michi>li', R), B = G.$$('.g-michi .g-osu', R), D = G.$$('[data-dan]', R), sh = $('[data-shiteki]'), bun = $('#g-bun'), modoru = $('[data-modoru]');
  var nin = A3.nin(), yuku = G.hashiru(nin, function (x, y) { M.style.setProperty('--wx', x + 'px'); M.style.setProperty('--wy', y + 'px'); }); M.appendChild(nin.el);
  function hashiru(i, sugu) { var r = L[i]; if (L[1].offsetLeft === L[0].offsetLeft) yuku(0, r.offsetTop + (r.offsetHeight - 50) / 2, sugu); else yuku(r.offsetLeft - (i ? nin.el.getBoundingClientRect().width + 6 : 0), 0, sugu); }
  function miru(sugu) {
    var a = B.map(function (b) { return b.getAttribute('aria-pressed') === 'true'; }), i = a.indexOf(false); if (i < 0) i = 5;
    var on = sh.getAttribute('aria-pressed') === 'true', d = [i]; if (on && i !== 4) d.push(4);
    D.forEach(function (x, k) { x.hidden = d.indexOf(k) < 0; x.parentNode.appendChild(x); }); if (on && i === 5) D[4].parentNode.appendChild(D[4]);
    modoru.hidden = a[0] || !a[1];
    var mono = B.filter(function (b, k) { return a[k]; }).map(function (b) { return b.lastChild.textContent; });
    bun.textContent = (mono.length ? '手元にあるのは、' + mono.join('、') + 'です。' : '手元には、まだ評価の資料がありません。') + (on ? '監査法人からの指摘があります。' : '') + D.filter(function (x) { return !x.hidden; }).map(function (x) { return x.getAttribute('data-bun'); }).filter(function (x, k, A) { return A.indexOf(x) === k; }).join('');
    hashiru(i, sugu === true);
  }
  B.concat(sh).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); miru(); }); });
  G.utsusu($('[data-utsusu]'), function () { return D.filter(function (x) { return !x.hidden; }).map(function (x) { return x.querySelector('small').textContent.replace(/　/g, ' ') + '\n' + x.querySelector('.g-toi').textContent + '\n' + G.$$('.zu-ba', x).map(function (z) { return z.firstChild.textContent + '：' + z.lastChild.textContent; }).join('\n'); }).join('\n\n'); });
  addEventListener('resize', function () { miru(true); }); miru(true); if (document.fonts) document.fonts.ready.then(function () { miru(true); });
})();
