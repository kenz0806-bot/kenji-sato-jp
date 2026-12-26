/* 決算早期化：5つの日付をつまんで動かすと、4つの長さと、最初に変えることが返る */
window.KY.dougu('cf', function (z, o) {
  'use strict';
  var R = o.$$('[data-cf]'), N = o.$$('[data-cf-n]'), M = o.$$('.cf-m > li'), D = o.$$('[data-cf-d]'), HI0 = Date.UTC(2027, 3, 1);
  var v = [5, 10, 19, 23, 26];                                 // 4月1日から数えた日。説明用の例
  var NA = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'];
  var KAE = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'];
  var JUN = [3, 0, 1, 2];                                      // 同じ長さのときに、先に変える順
  function hi(n) { var t = new Date(HI0 + n * 864e5); return (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日'; }
  function kaku() {
    R.forEach(function (r, i) { r.value = v[i]; r.setAttribute('aria-valuetext', hi(v[i])); r.closest('li').style.setProperty('--d', v[i]); N[i].textContent = hi(v[i]); });
    var n = [0, 1, 2, 3].map(function (i) { return Math.max(0, v[i + 1] - v[i]); });
    M.forEach(function (m, i) { m.style.setProperty('--a', Math.min(v[i], v[i + 1])); m.style.setProperty('--b', v[i + 1]); D[i].textContent = n[i] + '日'; m.classList.toggle('is-0', !n[i]); });
    var naga = Math.max.apply(null, n), k = JUN.filter(function (i) { return n[i] === naga; })[0];
    M.forEach(function (m, i) { m.classList.toggle('is-naga', !!naga && i === k); });
    o.dasu(naga ? { suji: naga, tani: '日', o: 'いちばん長いのは、' + NA[k] + 'です。', n: '最初に変えること：' + KAE[k],
      bun: '資料1つの日付を並べました。受領予定日 ' + hi(v[0]) + '、受領日 ' + hi(v[1]) + '、着手日 ' + hi(v[2]) + '、完成日 ' + hi(v[3]) + '、確定した日 ' + hi(v[4]) + '。いちばん長いのは、' + NA[k] + 'の' + naga + '日です。最初に変えること：' + KAE[k] }
      : { suji: 0, tani: '日', o: '4つとも、0日です。', n: '日付の鍵を動かすと、長い所が出ます。', bun: '資料1つの日付を並べました。4つとも0日です。' });
  }
  R.forEach(function (r, i) {
    r.addEventListener('input', function () {
      v[i] = +r.value; var j;
      for (j = i + 1; i && j < 5; j++) v[j] = Math.max(v[j], v[j - 1]);           // うしろの日付は、押されて動く
      for (j = i - 1; j > 0; j--) v[j] = Math.min(v[j], v[j + 1]);                // 手前の日付は、引かれて動く（予定日は動かない）
      kaku();
    });
  });
  kaku();
});
