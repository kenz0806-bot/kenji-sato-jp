/* 13　J-SOXの委託：決めた／まだ。まだのものだけ、2つの光がずれて色が残る */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('kimeru'); if (!el) return;
  var B = [].slice.call(el.querySelectorAll('.km button')), N = JSON.parse(el.querySelector('.km').getAttribute('data-km')), dg = Y.dogu('kimeru');
  var ato = el.querySelector('.km-1').outerHTML + '<ul class="km-2">' + N.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
  function kaku() {
    var M = B.filter(function (b) { return b.getAttribute('aria-pressed') !== 'true'; }).map(function (b) { return b.getAttribute('data-na'); });
    dg.dasu((M.length ? '<p class="dg-dai2">まだ決めていないのは、<b>' + M.join('、') + '</b>です。</p>' : '<p class="dg-dai2">8つとも、決めてあります。</p>') + ato, 'J-SOXの評価を外部に委託する前に決めることを相談したいです。' + (M.length ? 'まだ決めていないのは、' + M.join('、') + 'です。' : ''), '委託の前に決めること\n' + B.map(function (b) { return (b.getAttribute('aria-pressed') === 'true' ? '決めた　' : 'まだ　　') + b.getAttribute('data-na'); }).join('\n') + '\n\n報告を受けたら照らすこと\n' + N.join('\n'), M.length);
  }
  B.forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(k)); b.querySelector('b').textContent = k ? '決めた' : 'まだ'; kaku(); }); }); kaku();
})();
