/* J-SOX：是正が終わる日を動かすと、期末日の前とあとで、扱いの文が切りかわる */
window.KY.dougu('jg', function (z, o) {
  'use strict';
  var r = o.$('[data-jg]'), HI0 = Date.UTC(2027, 0, 1), KIMATSU = 89;
  function hi(n) { var t = new Date(HI0 + n * 864e5); return (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日'; }
  function kaku() {
    var v = +r.value, sa = KIMATSU - v, mae = sa >= 0, d = hi(v);
    r.setAttribute('aria-valuetext', d); z.style.setProperty('--p', v / 167 * 100); z.classList.toggle('is-ato', !mae);
    var oo = sa ? d + 'に是正が終わると、期末日の' + Math.abs(sa) + '日' + (mae ? '前' : 'あと') + 'です。' : d + 'は、期末日です。';
    var n = mae ? '期末日までに是正されていれば、内部統制は有効と認めることができます。' : '期末日のあとに是正しても、その期末日の評価には影響しません。ただし、内部統制報告書の提出日までに実施した是正は、報告書に付記事項として記載できます。';
    o.dasu({ suji: Math.abs(sa), tani: mae ? '日前' : '日あと', o: oo, n: n, bun: '3月決算で、是正が終わる予定の日は' + d + 'です。' + n });
  }
  r.addEventListener('input', kaku); kaku();
});
