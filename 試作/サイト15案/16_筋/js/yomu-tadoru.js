// 1つの取引をたどって、論点の一覧を作る
Y.dogu('tadoru', function (e, kotae) {
  var L = Y.qa('li', e);
  function miru() {
    var R = []; L.forEach(function (l) { var c = Y.qa('input', l), n = l.dataset.na; c[1].disabled = c[2].disabled = !c[0].checked; if (!c[0].checked) R.push(n + 'が、残っていない。'); else { if (!c[1].checked) R.push(n + 'に、承認した記録がない。'); if (!c[2].checked) R.push(n + 'で、行った人と承認した人が同じ。'); } });
    kotae(R.length ? '論点は、' + R.length + 'つ。' : 'この取引では、論点が見つからない。', R.length ? R.join('') : '別の取引も選んで、同じ順にたどります。', R.length ? '取引を1つたどりました。' + R.join('') + '論点の一覧から相談したいです。' : '取引を1つたどりましたが、論点は見つかりませんでした。別の取引の選び方から相談したいです。');
  }
  L.forEach(function (l) { l.addEventListener('change', miru); });
});
