/* 決算スケジュール表：選んだ作業から「次に使う作業」をたどる。表の絞り込みと並べかえ */
window.KY.dougu('sk', function (z, o) {
  'use strict';
  var KY = window.KY, d = document, $$ = KY.$$, R = $$('tr[id^="task-"]'), B = o.$$('[data-no]'), U = o.$('[data-sk-u]'), S = {};
  function no(r) { return +r.id.slice(5); }
  // 表から、番号・作業・日付・次に使う作業を読む
  R.forEach(function (r) {
    var c = r.children;
    S[no(r)] = { na: c[1].textContent.trim().split('。')[0], hi: c[2].textContent.trim(), dare: c[3].textContent.trim(), tsugi: $$('a[href^="#task-"]', c[4]).map(function (a) { return +a.getAttribute('href').slice(6); }) };
  });
  // 期限・目安までの日数（5章の表から）
  var SA = {}, t5 = d.getElementById('earnings-target'); if (t5) [].forEach.call(t5.parentNode.children, function (r) { SA[r.children[0].textContent.trim()] = r.children[3].textContent.trim(); });
  function sa(q) { return Object.keys(SA).filter(function (k) { return k.indexOf(q) === 0; }).map(function (k) { return SA[k]; }).filter(function (v, i, A) { return A.indexOf(v) === i; }).join('・'); }
  var SAKI = { 13: ['決算短信の発表', '決算短信'], 14: ['会計監査報告'], 15: ['監査役会の監査報告'], 19: ['総会資料のウェブサイト掲載', '総会資料'], 21: ['有価証券報告書などの提出', '有価証券報告書'] };
  // 近い順にたどる。dan は、何段先か
  function tadoru(n) { var J = [], m = S[n].tsugi.map(function (x) { return [x, 1]; }), mita = {}; while (m.length) { var q = m.shift(); if (mita[q[0]]) continue; mita[q[0]] = q[1]; J.push(q[0]); S[q[0]].tsugi.forEach(function (x) { m.push([x, q[1] + 1]); }); } return { J: J.sort(function (a, b) { return a - b; }), dan: mita }; }
  function kaku(n) {
    var q = tadoru(n), s = S[n];
    o.erabu(B, B[n - 1]);
    B.forEach(function (b) { var k = q.dan[b.dataset.no]; b.classList.toggle('is-teru', !!k); b.style.setProperty('--j', k || 0); });
    R.forEach(function (r) { r.classList.toggle('is-moto', no(r) === n); r.classList.toggle('is-saki', !!q.dan[no(r)]); });
    o.$('[data-sk-n]').textContent = 'No.' + n + '　' + s.na + '（' + s.hi + '・' + s.dare + '）'; U.textContent = '';
    q.J.filter(function (k) { return SAKI[k]; }).forEach(function (k) { var l = U.appendChild(d.createElement('li')), a = l.appendChild(d.createElement('a')); a.href = '#task-' + k; a.textContent = 'No.' + k + ' ' + SAKI[k][0]; l.appendChild(d.createElement('b')).textContent = (k === 13 ? '目安まで' : '期限まで') + sa(SAKI[k][1] || SAKI[k][0]); });
    var oo = q.J.length ? 'No.' + n + 'の結果は、' + q.J.length + '件の作業で使います。' : '表に、次に使う作業は書いてありません。';
    o.dasu({ suji: q.J.length, tani: '件の作業', o: oo, bun: '見本の決算日程表で、No.' + n + ' ' + s.na + '（' + s.hi + '）を選びました。' + (q.J.length ? 'たどれる作業は、No.' + q.J.join('、') + 'です。' : oo) });
  }
  B.forEach(function (b, i) { b.addEventListener('click', function () { kaku(i + 1); }); });
  o.$('[data-sk]').addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key], i = B.indexOf(d.activeElement); if (!k || i < 0) return; e.preventDefault(); var b = B[(i + k + 22) % 22]; b.focus(); b.click(); });
  kaku(6);

  var oya = d.querySelector('#s3 .b-toi'), T = $$('.t', oya), A = {};
  R.forEach(function (r) { r.children[3].textContent.split(/、|（/).forEach(function (x) { x = x.replace(/[）\s].*$/, '').replace(/^子会社.*/, '子会社'); if (x) (A[x] = A[x] || []).push(r); }); });
  var N = Object.keys(A).filter(function (k) { return A[k].length > 1; });
  var P = KY.narabi(oya, '担当と並べ方', [
    ['担当', ['すべての担当'].concat(N.map(function (k) { return k + ' ' + A[k].length; })), function (i) {
      var M = A[N[i - 1]]; R.forEach(function (r) { r.hidden = !!M && M.indexOf(r) < 0; });
      T.forEach(function (t) { var n = $$('tr[id]:not([hidden])', t).length; t.hidden = !n; if (M && n) t.open = true; });
    }],
    ['並べ方', ['番号の順', '担当ごと'], function (i) {
      KY.suberu(R, function () { R.slice().sort(function (p, q) { return i && p.children[3].textContent.localeCompare(q.children[3].textContent, 'ja') || no(p) - no(q); }).forEach(function (r) { r.parentNode.appendChild(r); }); });
    }]
  ]);
  // 行き先の行が、絞り込みで隠れているときは、すべての担当にもどしてから移る
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#task-"]'), r = a && d.getElementById(a.hash.slice(1)); if (r && r.hidden) $$('.ek', P)[0].click(); }, true);
});
