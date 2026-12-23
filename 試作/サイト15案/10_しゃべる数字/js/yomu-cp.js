/* 増減分析：金額の閾値を動かすと、理由を書いてもらう例が変わる */
window.KY.dougu('cp', function (z, o) {
  'use strict';
  var r = o.$('[data-cp]'), L = [{ k: 'zan', na: '残高', m: 80 }, { k: 'jin', na: '人件費', m: 600 }, { k: 'uri', na: '売上', m: 30000 }];   // 万円
  // つまみ1つ分は、1けたの20分の1。切りのよい金額に丸める
  function gaku() { var x = Math.pow(10, 1 + r.value / 20), k = Math.pow(10, Math.floor(Math.log(x) / Math.LN10 + 1e-9)), K = [1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10]; return Math.round(k * K.reduce(function (a, b) { return Math.abs(b - x / k) < Math.abs(a - x / k) ? b : a; })); }
  function yen(m) { return m >= 10000 ? [m / 10000, '億円'] : [m, '万円']; }
  function kaku() {
    var g = gaku(), y = yen(g), t = y[0].toLocaleString('ja-JP') + y[1], K = L.filter(function (x) { return x.m >= g; });
    z.style.setProperty('--p', r.value / 80 * 100);
    L.forEach(function (x) {
      var on = x.m >= g; o.$('.cp-' + x.k).classList.toggle('is-on', on); var li = o.$('[data-cp-r="' + x.k + '"]'); li.classList.toggle('is-on', on);
      o.kaku(li.querySelector('[data-cp-k]'), on ? '理由を書いてもらう' : x.k === 'jin' ? '計上や区分に誤りがないかを確かめる' : x.k === 'zan' ? '詳しい説明までは求めない' : '閾値に届かない');
    });
    r.setAttribute('aria-valuetext', t);
    var s = y[0] % 1 ? Math.round(y[0] * 10) : y[0], naka = K.length ? '理由を書いてもらうのは、' + K.map(function (x) { return x.na; }).join('と') + 'です。' : '3つの例は、どれも閾値に届きません。';
    o.$('.dm-s').classList.toggle('is-ten', y[0] % 1 > 0);
    o.dasu({ suji: s, tani: y[1], o: '閾値を' + t + 'にすると、' + naka, n: '子会社へ：' + t + '以上増減した科目は、原因と、その金額を書いてください。例「3月にA社へ大口の出荷があり、2,800万円増えた。」',
      bun: t + '以上増減した科目は、増減の理由を書いてください。原因と、その金額まで書いてあれば足ります。例「3月にA社へ大口の出荷があり、2,800万円増えた。」' });
  }
  r.addEventListener('input', kaku); kaku();
});
