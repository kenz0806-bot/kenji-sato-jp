/* トップだけの動き。最初の画面の「？」→「。」は js/kihon.js の KIHON.toi が受け持つ */
(function () {
  'use strict';
  var d = document, U = window.URUSHI, KS = window.KS, toi = window.KIHON.toi;

  // 準備ができた合図。字と、漆の絵がそろったら
  function junbi() { window.__ready = true; }
  Promise.all([d.fonts ? d.fonts.ready : 0, toi && toi.mono ? toi.mono.yonda.catch(function () { }) : 0]).then(junbi, junbi);
  // 手で1コマずつ進めるとき：window.__manual = true にしてから window.__tick(秒, 回数)
  window.__tick = function (dt, n) { n = n || 1; while (n--) U.mawasu(dt || 1 / 60); };

  // 一文の続きの欄：送信も保存もしない
  var f = d.getElementById('tsuzuki'); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); });
})();
