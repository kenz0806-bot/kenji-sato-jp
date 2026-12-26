// 5つの日付。後ろの日付は、前の日付に押されて動く
Y.dogu('hizuke', function (e, kotae) {
  var R = Y.qa('input', e), G = Y.qa('.hz-gyo', e), A = Y.qa('.hz-aida', e), NA = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], JUN = [3, 0, 1, 2],
    TE = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'],
    SO = [function (n) { return '決算の資料が、予定より' + n + '日遅れて届いています。届かないと次の作業が始まらない資料から、受領日を早める進め方を相談したいです。'; }, function (n) { return '決算の資料が届いてから手をつけるまでに' + n + '日かかっています。期末の前に行える作業の前倒しと、日程と分担の見直しを相談したいです。'; }, function (n) { return '決算の作業に、着手から完成まで' + n + '日かかっています。転記の多い数値の集計表を、一つにまとめる進め方を相談したいです。'; }, function (n) { return '決算の数字が、完成から確定までに' + n + '日かかっています。期末に持ち越す判断の一覧づくりから相談したいです。'; }];
  function miru(i) {
    var v = R.map(function (r) { return +r.value; }), k; if (i >= 1) { for (k = i + 1; k < 5; k++) v[k] = Math.max(v[k], v[k - 1]); for (k = i - 1; k >= 1; k--) v[k] = Math.min(v[k], v[k + 1]); }
    v.forEach(function (x, j) { R[j].value = x; G[j].style.setProperty('--v', x); var t = '4月' + (x + 1) + '日'; R[j].setAttribute('aria-valuetext', t); Y.q('output', G[j]).textContent = t; });
    var n = NA.map(function (_, j) { return Math.max(0, v[j + 1] - v[j]); }), m = Math.max.apply(0, n), s = JUN.filter(function (j) { return n[j] === m; })[0];
    A.forEach(function (a, j) { a.style.setProperty('--a', v[j]); a.style.setProperty('--b', v[j + 1]); Y.q('b', a).textContent = n[j] + '日'; a.classList.toggle('ima', m > 0 && j === s); });
    if (!m) kotae('どこも、止まっていません。', '別の資料でも、5つの日付を並べてみます。', '決算の資料ごとに、受領予定日から確定した日までを並べて、止まっている所を確かめたいです。'); else kotae('いちばん長いのは、' + NA[s] + '。' + m + '日。', TE[s], SO[s](m));
  }
  R.forEach(function (r, i) { r.addEventListener('input', function () { miru(i); }); });
});
