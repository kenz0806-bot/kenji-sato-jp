(function () {
  'use strict';
  var Y = window.YOMU, $ = Y.$, kai = Y.kai, OWARI = Y.OWARI;
  // ── 閾値 ────────────────────────────────
  var ir = $('#iki-r'); if (ir) (function () {
    var G = [['10万円', 1e5], ['50万円', 5e5], ['100万円', 1e6], ['1,000万円', 1e7], ['1億円', 1e8], ['2億円', 2e8], ['5億円', 5e8]], H = '計上や区分に誤りがないかを確かめる', R = '理由を書いてもらう', N = '詳しい説明までは求めない';
    function kaku() { var g = G[+ir.value], a = 8e5 > g[1], b = 3e8 > g[1]; $('#iki-o').textContent = g[0]; ir.setAttribute('aria-valuetext', g[0]); $('.iki-s').style.setProperty('--s', Math.sqrt(g[1] / 3e8).toFixed(4));
      kai('iki-kekka', '<ul class="iki-l"><li' + (a ? ' data-on' : '') + '><strong>残高</strong><span>80万円減った</span><b>' + (a ? R : N) + '</b></li><li' + (b ? ' data-on' : '') + '><strong>売上</strong><span>3億円増えた</span><b>' + (b ? R : N) + '</b></li><li><strong>人件費</strong><span>人員も給与も減っているのに、20%増えた</span><b>' + H + '</b></li></ul>',
        '増減分析の閾値を' + g[0] + 'とすると、80万円減った残高は「' + (a ? R : N) + '」、3億円増えた売上は「' + (b ? R : N) + '」。率で気づく人件費の20%増は「' + H + '」（説明のための数値）。' + OWARI); }
    ir.addEventListener('input', kaku); kaku();
  })();
})();
