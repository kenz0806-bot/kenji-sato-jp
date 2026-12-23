// 申請する期から、4つの期の始まりを出す
Y.dogu('ki', function (e, kotae) {
  var S = Y.qa('select', e), H = Y.qa('.ki-hi', e), t = window.__kyou || new Date(Date.now() + 324e5).toISOString().slice(0, 10), kyou = +t.replace(/-/g, '');
  function miru() {
    var m = +S[0].value, s = m % 12 + 1; [].forEach.call(S[1].options, function (o) { o.textContent = o.value + '年' + m + '月期'; });
    var y = +S[1].value; function kai(Y1, k) { return (Y1 - (s === 1 ? 0 : 1) - k) * 10000 + s * 100 + 1; } function ji(n) { return Math.floor(n / 10000) + '年' + s + '月1日'; }
    [3, 2, 1, 0].forEach(function (k, i) { H[i].textContent = ji(kai(y, k)) + 'から'; }); var n2 = kai(y, 2), ki = y + '年' + m + '月期', sumi = n2 <= kyou;
    kotae('N-2期は、' + ji(n2) + (sumi ? 'に始まっている。' : 'に始まる。'), sumi ? 'N-2期に入ってから、期首にさかのぼって監査を依頼すること（遡及監査）は、難しい場合が多いとされています。' : '監査証明が必要なのは、この日からの2期分です。目安は、日本公認会計士協会が示す標準的な日程で、規則上の期限ではありません。', m + '月決算で、' + ki + 'の上場申請を考えています。N-2期は' + ji(n2) + (sumi ? 'に始まっています。' : 'に始まります。') + '会計監査の準備から相談したいです。');
  }
  S.forEach(function (x) { x.addEventListener('change', function () { miru(); }); });
});
