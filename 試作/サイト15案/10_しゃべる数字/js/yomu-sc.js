/* 子会社：当てはまる事情を選ぶと、会社の鍵が、確かめる順へ動く */
window.KY.dougu('sc', function (z, o) {
  'use strict';
  var U = o.$('[data-sc-o]'), J = o.$$('[data-sc-j]'), NA = 'ABCDEFGH'.split(''), S = {}, ima = 'H';
  var JI = ['人やシステムが変わった', '起票と承認が同じ人で、ほかの人の確認がない', '長期間、評価範囲外'];
  U.querySelectorAll('li').forEach(function (l) { S[l.dataset.na] = { l: l, b: l.querySelector('button'), j: [false, l.dataset.na === 'H', false] }; });
  function ari(k) { return S[k].j.some(Boolean); }
  function sha(k) { return k + '社'; }
  // いちばん大きい会社の次に、事情のある会社を大きい順で。残りは規模の順のまま
  function narabi() { var A = NA.slice(1); return [NA[0]].concat(A.filter(ari), A.filter(function (k) { return !ari(k); })); }
  function kaku() {
    var J0 = narabi(), A = NA.filter(ari), wake = A.map(function (k) { return k + '社は、' + JI.filter(function (_, n) { return S[k].j[n]; }).join('。') + '。'; }).join('');
    // 順番が変わる時だけ、鍵を置き直す
    if (J0.some(function (k, n) { return U.children[n] !== S[k].l; })) window.KY.suberu(NA.map(function (k) { return S[k].l; }), function () { J0.forEach(function (k) { U.appendChild(S[k].l); }); });
    NA.forEach(function (k) { var x = S[k]; x.b.setAttribute('aria-pressed', String(k === ima)); x.l.classList.toggle('is-ari', ari(k)); x.b.setAttribute('aria-label', sha(k) + (ari(k) ? '、事情あり' : '')); });
    o.$('[data-sc-na]').textContent = sha(ima); J.forEach(function (b, n) { b.setAttribute('aria-pressed', String(S[ima].j[n])); });
    o.dasu({ suji: A.length, tani: '社', o: A.length ? '順番を早めて確かめるのは、' + A.map(sha).join('、') + 'です。' : '規模の順に、A社から確かめます。', n: A.length ? wake + '確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目です。' : '事情のある会社があれば、会社の鍵を押して選びます。',
      bun: '子会社を確かめる順：' + J0.map(sha).join('、') + '。' + wake + '確かめる項目：決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージ。' });
  }
  NA.forEach(function (k) { S[k].b.addEventListener('click', function () { ima = k; kaku(); }); });
  J.forEach(function (b, n) { b.addEventListener('click', function () { S[ima].j[n] = !S[ima].j[n]; kaku(); }); });
  // 矢印で、となりの会社へ
  U.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); var L = [].slice.call(U.children), l = L[(L.indexOf(S[ima].l) + d + 8) % 8]; ima = l.dataset.na; kaku(); S[ima].b.focus(); });
  kaku();
});
