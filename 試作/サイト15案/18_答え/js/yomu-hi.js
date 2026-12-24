(function () {
  'use strict';
  var d = document, Y = window.YOMU, $ = Y.$, $$ = Y.$$, kai = Y.kai, kiku = Y.kiku, OWARI = Y.OWARI;
  // ── 5つの日：「。」は、いちばん長い所へ移る。面積＝日数 ──────────────
  var h5 = $('#hi5'); if (h5) (function () {
    var B = $$('.hi-fuda button', h5), v = B.map(function (b) { return +b.getAttribute('aria-valuenow'); }), W = $$('.hi-wa', h5), M = $$('.hi-ma li', h5), dai = $('.hi-dai', h5), fu = $('.hi-fuda', h5), se = $('.hi-seki', h5),
      NA = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'], MA = ['資料の受領待ち', '業務の集中', '作業時間', '完成後の修正'], JUN = [3, 0, 1, 2],
      BUN = ['届かないと次の作業が始まらない資料から、受領日を早めます。', '期末の前に行える作業を前倒しし、残りの日程と分担を見直します。', '転記の多い数値から、集計表を一つにまとめます。', '期末に持ち越す判断を一覧にし、期末前に決めます。'];
    function X(t) { return (t - 8) / 12 * 100; }
    function kaku() {
      var n = [0, 1, 2, 3].map(function (i) { return Math.max(0, v[i + 1] - v[i]); }), m = Math.max.apply(0, n), s = m ? JUN.filter(function (i) { return n[i] === m; })[0] : -1, sp = matchMedia('(max-width:900px)').matches, px = dai.clientWidth / 12, dan = [], mx = 0;
      B.forEach(function (b, i) {
        var li = b.parentNode, w = b.offsetWidth, x = (v[i] - 8) * px, r = 0, l = sp && (i < 2 && x - w > -18 || x + w > dai.clientWidth + 18), a = sp ? l ? x - w : x : x - w / 2; while ((dan[r] || []).some(function (y) { return a < y[1] + 3 && y[0] < a + w + 3; })) r++; (dan[r] = dan[r] || []).push([a, a + w]); mx = Math.max(mx, r);
        li.setAttribute('data-muki', l ? 'l' : 'r'); li.style.setProperty('--x', X(v[i])); li.style.setProperty(sp ? '--ds' : '--dan', r); b.setAttribute('aria-valuenow', v[i]); b.setAttribute('aria-valuetext', '4月' + v[i] + '日'); b.lastElementChild.textContent = '4月' + v[i] + '日';
      });
      fu.style.setProperty(sp ? '--dsme' : '--danme', mx + 1);
      W.forEach(function (e, i) { e.style.setProperty('--x', (X(v[i]) + X(Math.max(v[i], v[i + 1]))) / 2); e.style.setProperty('--h', m ? Math.sqrt(n[i] / m).toFixed(4) : 0); e.style.opacity = i === s ? 0 : 1; });
      M.forEach(function (e, i) { e.toggleAttribute('data-ima', i === s); e.lastElementChild.textContent = n[i] + '日'; });
      if (s >= 0) se.style.setProperty('--x', (X(v[s]) + X(v[s + 1])) / 2);
      var dd = NA.map(function (t, i) { return t + ' 4月' + v[i] + '日'; }).join('、');
      kai('hi-kekka', s < 0 ? '<p class="dg-dai">どこにも、日数がかかっていません。</p><p>もう1つ、締め切りが気になった資料で確かめます。</p>' : '<p class="dg-dai">いちばん長いのは、' + MA[s] + '。</p><p>' + BUN[s] + '</p>',
        '資料1つの、5つの日を確かめました（説明用の例から動かしたもの）。' + dd + '。' + MA.map(function (t, i) { return t + n[i] + '日'; }).join('、') + '。' + (s < 0 ? '' : 'いちばん長いのは「' + MA[s] + '」です。最初に変えること：' + BUN[s]) + OWARI);
    }
    function oku(i, t) { t = Math.max(8, Math.min(20, t)); if (t === v[i]) return; v[i] = t; var j; if (i) { for (j = i + 1; j < 5; j++) v[j] = Math.max(v[j], v[j - 1]); for (j = i - 1; j > 0; j--) v[j] = Math.min(v[j], v[j + 1]); } kaku(); }
    B.forEach(function (b, i) {
      b.addEventListener('pointerdown', function (e) {
        if (e.button) return; var x0 = e.clientX, v0 = v[i]; b.setPointerCapture(e.pointerId); b.setAttribute('data-motte', '');
        function ugo(y) { oku(i, v0 + Math.round((y.clientX - x0) / (dai.clientWidth / 12))); } function owa() { b.removeEventListener('pointermove', ugo); b.removeEventListener('pointerup', owa); b.removeEventListener('pointercancel', owa); b.removeAttribute('data-motte'); }
        kiku(b, 'pointermove', ugo); kiku(b, 'pointerup pointercancel', owa);
      });
      b.addEventListener('keydown', function (e) { var k = { ArrowLeft: v[i] - 1, ArrowDown: v[i] - 1, ArrowRight: v[i] + 1, ArrowUp: v[i] + 1, Home: 8, End: 20 }[e.key]; if (k === undefined) return; e.preventDefault(); oku(i, k); });
    });
    // 押すだけの代わり：日の数字を押すと、選んである日がそこへ動く
    var era = 1; B.forEach(function (b, i) { b.addEventListener('focus', function () { era = i; }); });
    dai.addEventListener('click', function (e) { if (e.target.closest('.a-seki')) return; var r = dai.getBoundingClientRect(); oku(era, 8 + Math.round((e.clientX - r.left) / r.width * 12)); });
    kaku(); addEventListener('resize', kaku); if (d.fonts) d.fonts.ready.then(kaku);
  })();
})();
