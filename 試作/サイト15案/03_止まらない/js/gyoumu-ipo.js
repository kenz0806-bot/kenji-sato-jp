/* IPO準備支援：決算月と申請期から、4つの期の始まりの日と、N-2期の期首までの日数 */
(function () {
  'use strict';
  var R = document.getElementById('g-koyomi'); if (!R) return;
  var $ = function (s) { return R.querySelector(s); }, T = $('[data-tsuki]'), Y = $('[data-nen]'), O = $('.g-koyomi'), L = G.$$('.g-koyomi>li', R), kyou = G.kyou(), nin = A3.nin(), bun = $('#g-bun');
  var yuku = G.hashiru(nin, function (x, y) { O.style.setProperty('--wx', x + 'px'); O.style.setProperty('--wy', y + 'px'); }); O.appendChild(nin.el);
  var BUN = { mae: '上場を検討しています。今の体制で何が足りないか、どのように確かめればよいでしょうか。', naka: '上場準備で内部統制を整えるとき、どの取引から見直し、どんな記録を残しておく必要がありますか。', ato: '上場準備で、ショートレビューの指摘のうち、どれから手をつけるか迷っています。期限と今の体制を踏まえて、進める順番を相談できますか。' };
  function hajime(y, m, k) { return m === 12 ? G.hi(y - k, 1, 1) : G.hi(y - 1 - k, m + 1, 1); }            // k 期前の期首
  function tatsu(ki, sugu) {                                                                        // きょうの所に、人が立つ（帯の外なら、いちばん近い端）
    var i = 0; while (i < 3 && kyou >= ki[i + 1]) i++;
    var u = Math.min(1, Math.max(0, (kyou - ki[i]) / 365)), li = L[i];
    if (L[1].offsetLeft === L[0].offsetLeft) yuku(0, li.offsetTop + (li.offsetHeight - 60) * u, sugu); else yuku(li.offsetLeft + (li.offsetWidth - 30) * u, 0, sugu);
  }
  function miru(sugu) {
    var m = +T.value, y = +Y.value, ki = [3, 2, 1, 0].map(function (k) { return hajime(y, m, k); }), ato = ki[1] - kyou;
    G.$$('option', Y).forEach(function (o) { o.textContent = o.value + '年' + m + '月期'; });
    L.forEach(function (li, i) { var t = li.querySelector('time'); G.kaku(t, G.wa(ki[i])); t.dateTime = new Date(ki[i] * 864e5).toISOString().slice(0, 10); li.classList.toggle('sugi', kyou >= ki[i]); });
    G.kaku($('[data-made]'), ato > 0 ? 'あと' : '期首から'); G.kaku($('[data-hi]'), Math.abs(ato).toLocaleString('en'));
    G.kaku($('[data-kotoba]'), ato > 0 ? '申請期の2期前（N-2期）が始まる前に、監査法人への依頼時期を検討します。' : 'N-2期は、もう始まっています。途中の期からでも、一部だけでも承ります。');
    G.kaku($('[data-kyou]'), 'きょうは' + G.wa(kyou) + '。日数は、N-2期の期首' + (ato > 0 ? 'まで。' : 'から。'));
    bun.textContent = m + '月決算で、' + y + '年' + m + '月期の上場申請を考えています。' + (ato > 0 ? BUN.mae : kyou < ki[2] ? BUN.naka : BUN.ato);
    tatsu(ki, sugu === true);
  }
  T.addEventListener('change', miru); Y.addEventListener('change', miru);
  G.utsusu($('[data-utsusu]'), function () { return L.map(function (li) { return li.children[0].textContent + '　' + li.children[1].textContent + '　' + li.children[2].textContent; }).join('\n') + '\n' + $('[data-kotoba]').textContent; });
  addEventListener('resize', function () { miru(true); }); miru(true);
})();
