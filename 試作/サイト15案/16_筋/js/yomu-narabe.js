// 印を付けた会社が、いちばん大きい会社の次まで上がる
Y.dogu('narabe', function (e, kotae) {
  var O = Y.q('ol', e), L = Y.qa('li', O).sort(function (a, b) { return a.dataset.i - b.dataset.i; }), J = ['人やシステムが変わった', '起票と承認が同じ人で、ほかの人の確認がない', '長期間、評価範囲外'];
  function miru(t) {
    var s = L.map(function (l) { return Y.qa(':checked', l).map(function (c) { return J[c.dataset.k]; }); }), ue = L.filter(function (l, i) { return i && s[i].length; }), jun = [L[0]].concat(ue, L.filter(function (l, i) { return i && !s[i].length; })), y = L.map(function (l) { return l.offsetTop; });
    jun.forEach(function (l) { O.appendChild(l); }); L.forEach(function (l) { l.classList.toggle('ue', ue.indexOf(l) >= 0); }); if (t) t.focus({ preventScroll: true });
    if (EN.ugoki() && L[0].animate) L.forEach(function (l, i) { var d = y[i] - l.offsetTop; if (d) l.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' }); });
    var n = ue.map(function (l) { return +l.dataset.i + 1 + '番目'; }), r = J.filter(function (j) { return s.some(function (x) { return x.indexOf(j) >= 0; }); });
    kotae(n.length ? '規模の順で' + n.join('と') + 'の会社も、先に確かめる。' : r.length ? 'いちばん大きい会社から、確かめる。' : '印がなければ、規模の順に確かめる。', (r.length ? r.join('。') + '。' : '') + '確かめるのは、決算体制、職務分掌、残高の裏付け、アクセス権限、連結パッケージの5項目です。', r.length ? '確かめる順を上げたい子会社があります。事情は、' + r.join('、') + '。5項目の確かめ方から相談したいです。' : '子会社の決算と内部統制を、確かめる順番から相談したいです。');
  }
  L.forEach(function (l) { l.addEventListener('change', function (v) { miru(v.target); }); });
});
