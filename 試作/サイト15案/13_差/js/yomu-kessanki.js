/* 13　2027年4月：決算月を選ぶと、最初に適用する年度に光が合う */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('kessanki'); if (!el) return;
  var Z = el.querySelector('.kk-zu'), M = [].slice.call(Z.querySelectorAll('.hk.m')), g = Z.querySelector('.kk-g'), na = Z.querySelector('.kk-na'), a = Z.querySelector('.kk-a'), b = Z.querySelector('.kk-b'), dg = Y.dogu('kessanki');
  var J0 = Date.UTC(2026, 3, 1), J1 = Date.UTC(2029, 6, 1);                       // 物差し：2026年4月1日から2029年7月1日
  function w(t) { return (t - J0) / (J1 - J0); }
  function hi(t) { var x = new Date(t); return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; }
  function oku(e, x0, x1) { e.style.setProperty('--cx', (x0 * 18).toFixed(3)); e.style.setProperty('--cw', ((x1 - x0) * 18).toFixed(3)); e.style.setProperty('--sx', (x0 * 100).toFixed(2)); e.style.setProperty('--sw', ((x1 - x0) * 100).toFixed(2)); }
  var bane = window.KASANE.bane(0, function (x) { M.forEach(function (m, i) { var s = J0 + x * 864e5 * 30.4375, y = 365.25 * 864e5; oku(m, w(s + i * y) + .001, w(s + (i + 1) * y) - .001); }); var k = Math.max(0, Math.min(2, K)), s0 = J0 + x * 864e5 * 30.4375 + k * 365.25 * 864e5; oku(g, w(s0), w(s0 + 365.25 * 864e5)); na.style.setProperty('--cx', (w(s0) * 18 + .35).toFixed(3)); na.style.setProperty('--sz', (w(s0) * 100).toFixed(2)); }, { kata: 110, buru: 18 }), K = 1;
  function kaku() {
    var m = +el.querySelector('input:checked').value, y = m === 3 ? 2027 : m > 3 ? 2027 : 2028, s = Date.UTC(m === 12 ? 2028 : y, m % 12, 1), e = Date.UTC((m === 12 ? 2028 : y) + 1, m % 12, 1) - 864e5;
    if (m === 3) { s = Date.UTC(2027, 3, 1); e = Date.UTC(2028, 2, 31); }
    var zure = (new Date(s).getUTCMonth() - 3 + 12) % 12, h0 = Date.UTC(2026, 3 + zure, 1); K = Math.round((s - h0) / (365.25 * 864e5)); bane.he(zure);
    a.innerHTML = hi(s) + 'から'; b.innerHTML = hi(e) + 'まで';
    dg.dasu('<p class="dg-dai2">最初に適用するのは、<b>' + hi(s) + '</b>に始まる年度です。</p><p>その年度末は、' + hi(e) + 'です。公表の承認日を最初に注記するのは、この年度末の財務諸表です。</p><p>継続企業の会計基準（2026年12月16日の時点では案）も、この年度末からです。</p>',
      m + '月決算の会社です。新リースと後発事象の会計基準を、' + hi(s) + 'に始まる年度から適用する準備について相談したいです。', '', m);
  }
  el.addEventListener('change', function (e) { if (e.target.name === 'kk') kaku(); }); kaku();
})();
