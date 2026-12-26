/* 現状診断：当てはまる課題だけの、3か月の一覧にする。課題の並べかえも */
window.KY.dougu('sj', function (z, o) {
  'use strict';
  var KY = window.KY, d = document, $$ = KY.$$, B = o.$$('[data-no]'), U = o.$('[data-sj-u]'), T = $$('.kt-t').map(function (t) { return { na: KY.$('.kt-n', t).textContent, I: $$('.kt-i', t) }; });
  function kotoba(e) { var c = e.cloneNode(true); $$('a', c).forEach(function (a) { a.remove(); }); return c.textContent.trim(); }
  function kaku() {
    var on = {}, n = 0; B.forEach(function (b) { var v = b.getAttribute('aria-pressed') === 'true'; on[b.dataset.no] = v; if (v) n++; });
    $$('[data-kd]').forEach(function (e) { e.classList.toggle('is-hazusu', !on[e.dataset.kd]); });
    U.textContent = ''; var bun = [];
    T.forEach(function (t) {
      var K = n ? t.I.filter(function (e) { return !e.dataset.kd || on[e.dataset.kd]; }).map(function (e) { return (e.dataset.kd ? 'No.' + e.dataset.kd + ' ' : '') + kotoba(e); }) : [];   // 番号のない作業は、いつも残す
      if (!K.length) return; var l = U.appendChild(d.createElement('li')); l.appendChild(d.createElement('b')).textContent = t.na; K.forEach(function (x) { l.appendChild(d.createElement('span')).textContent = x; }); bun.push(t.na + '：' + K.join('、'));
    });
    o.dasu({ suji: n, tani: '件', o: n === 8 ? '8つとも選んでいます。' : n ? '選んだ' + n + '件だけの工程表です。' : 'どの課題も選んでいません。', bun: n ? '見本の現状診断のうち、当社にも当てはまる課題は' + n + '件です。' + bun.join('。') + '。' : 'どの課題も選んでいません。' });
  }
  B.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); kaku(); }); });
  kaku();

  // 並べ方：優先度の順（番号）か、工程表で先に着手する月の順か
  var kd = d.querySelector('.kd'), I = $$('.kd > li'), tsuki = {}; if (!kd) return;
  T.forEach(function (t, m) { t.I.forEach(function (e) { var k = e.dataset.kd; if (k && !(k in tsuki)) tsuki[k] = m; }); });
  KY.narabi(kd, '課題の並べ方', [['', ['優先度の順', '着手する月の順'], function (i) {
    KY.suberu(I, function () { I.slice().sort(function (p, q) { p = p.dataset.kd; q = q.dataset.kd; return i && tsuki[p] - tsuki[q] || p - q; }).forEach(function (l) { kd.appendChild(l); }); });
  }]]);
});
