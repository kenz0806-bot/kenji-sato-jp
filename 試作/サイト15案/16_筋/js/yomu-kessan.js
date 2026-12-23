// 決算月から、はじめて適用する年度の始まりと終わり
Y.dogu('kessan', function (e, kotae) {
  var S = Y.q('.ks-jiku', e), M = Y.qa('[name="ks"]', e), B = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  M.forEach(function (r) { r.addEventListener('change', function () {
    var m = +r.value, s = m % 12 + 1, y = s >= 4 ? 2027 : 2028, ey = s === 1 ? y : y + 1; S.style.setProperty('--s', (y - 2027) * 12 + s - 4);
    var a = y + '年' + s + '月1日', z = ey + '年' + m + '月' + (m === 2 && ey % 4 === 0 ? 29 : B[m - 1]) + '日';
    kotae(m + '月決算の会社は、' + a + 'に始まる年度から。', '最初の年度末は、' + z + '。公表の承認日を最初に注記するのも、この年度末です。', m + '月決算の会社です。新リース会計基準と後発事象の会計基準を、' + a + 'に始まる年度から適用します。契約の洗い出しから相談したいです。');
  }); });
});
