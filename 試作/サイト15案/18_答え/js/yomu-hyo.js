(function () {
  'use strict';
  var d = document, KS = window.KS, Y = window.YOMU, $ = Y.$, $$ = Y.$$, moji = Y.moji, kiku = Y.kiku, OWARI = Y.OWARI;
  // ── 暦：丸に触れると、その日の作業 ───────────────────────
  var ko = $('.z-koyo'); if (ko) { var kb = $('.ko-bun', ko), k0 = kb.textContent; $$('.ko-k', ko).forEach(function (a) { kiku(a, 'pointerenter focus', function () { kb.textContent = a.getAttribute('data-bun'); }); }); $('.ko-b', ko).addEventListener('pointerleave', function () { kb.textContent = k0; }); }

  // ── 決算日程表：担当でしぼる。番号を押すと、遅れの届く先が灯る ───────────
  var hy = $('[data-dougu=hyo]'); if (hy) (function () {
    var R = {}, T = $('#hy-t'), hito = [], mo = $('#hy-m'), hyo0 = $('#hy-b').textContent, HI = [365, 330, 330, 0, 6, 13, 15, 16, 23, 23, 30, 30, 41, 44, 50, 51, 58, 61, 62, 64, 78, 85]; hy.hidden = false;
    $$('#s3 tbody tr').forEach(function (r) {
      var c = r.children, n = +moji(c[0]); if (!n) return; R[n] = { r: r, na: moji(c[1]), hi: moji(c[2]), hito: moji(c[3]), saki: $$('a[href^="#task-"]', c[4]).map(function (a) { return +a.hash.slice(6); }) };
      var b = d.createElement('button'); b.type = 'button'; b.className = 'hy-no'; b.textContent = n; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', '作業' + n + ' の遅れが届く先を灯す'); c[0].textContent = ''; c[0].appendChild(b); b.addEventListener('click', function () { tomosu(b.getAttribute('aria-pressed') === 'true' ? 0 : n); });
      R[n].hito.split('、').forEach(function (h) { h = h.replace(/\d社$/, ''); if (hito.indexOf(h) < 0) hito.push(h); });
    });
    hito.forEach(function (h) { var o = d.createElement('option'); o.value = o.textContent = h; T.appendChild(o); });
    function bun(t) { $('#hy-b').textContent = t; $('#hy-bun').textContent = t === hyo0 ? '決算日程表の例（説明用のB社、3月決算）を見ています。' + OWARI : t + OWARI; }
    function tomosu(n) {
      var ato = {}, f = function (k) { R[k].saki.forEach(function (s) { if (!ato[s] && R[s]) { ato[s] = 1; f(s); } }); }; if (n) f(n); var S = Object.keys(ato).map(Number).sort(function (a, b) { return a - b; });
      Object.keys(R).forEach(function (k) { var r = R[k]; r.r.toggleAttribute('data-hi', !!ato[k]); r.r.toggleAttribute('data-moto', +k === n); $('.hy-no', r.r).setAttribute('aria-pressed', +k === n); }); mo.hidden = !n; if (n) S.forEach(function (s) { KS.hiraku(R[s].r); });
      if (!n) return bun(hyo0); var x = R[n], l = S[S.length - 1]; bun('作業' + n + '「' + x.na.replace(/[。（].*$/, '').slice(0, 26) + '」（' + x.hi + '、' + x.hito + '）' + (S.length ? 'が遅れると、' + S.length + 'つの作業に届きます。作業' + S.join('、') + '。いちばん先は、' + R[l].hi + 'の「' + R[l].na.replace(/[。（].*$/, '').slice(0, 24) + '」' + (n > 3 ? '（期末から' + HI[l - 1] + '日）。' : '。') : 'のあとに、この表の中で続く作業はありません。'));
    }
    T.addEventListener('change', function () { var v = T.value, n = 0; Object.keys(R).forEach(function (k) { var on = !v || R[k].hito.indexOf(v) >= 0; R[k].r.toggleAttribute('data-kakusu', !on); if (on) { n++; if (v) KS.hiraku(R[k].r); } }); if (!$('[data-moto]')) bun(v ? v + 'の作業は、' + n + 'つ。' + Object.keys(R).filter(function (k) { return R[k].hito.indexOf(v) >= 0; }).map(function (k) { return '作業' + k + '（' + R[k].hi + '）'; }).join('、') : hyo0); });
    mo.addEventListener('click', function () { tomosu(0); }); bun(hyo0);
  })();
})();
