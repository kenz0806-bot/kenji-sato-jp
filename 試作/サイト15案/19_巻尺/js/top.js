/* トップの最初の画面：鋼を引き出し、期末から41日で止める。爪は手で動かせる */
(function () {
  'use strict';
  var d = document, KS = window.KS, HG = window.HG, KH = window.KH, el = d.querySelector('.t-hk'); if (!el || !HG) return;
  var fuda = el.querySelector('.hg-fuda'), tsume = el.querySelector('.hg-tsume'), zero = HG.hi('2027-03-31'), B = null, mae = 41;
  function shirusu(b) { var n = Math.max(1, Math.round(b.n)); if (n === mae) return; mae = n; var h = HG.hizuke(zero + n), i = HG.iwai(zero + n); fuda.textContent = h + (i ? ' ' + i : ''); tsume.setAttribute('aria-valuenow', n); tsume.setAttribute('aria-valuetext', '期末から' + n + '日、' + h + (i ? '、' + i : '')); }
  function hajime(kiri) {
    B = HG.hakari(el, { ugoita: shirusu }); KH.hakari.push(B); window.__hk = B;      // 大きさの変化と「動きを止める」は kihon.js がまとめて見る
    if (KS.ugoki()) B.hirake(kiri ? 'kake' : undefined); window.__ready = true;
    // つまむ（指・マウス）と、矢印キー
    var tsu = null;
    function ichi(e) { var r = B.ita.getBoundingClientRect(); return ((B.tate ? e.clientY - r.top : e.clientX - r.left) / B.hg.hi); }
    tsume.addEventListener('pointerdown', function (e) { tsu = ichi(e) - B.n; tsume.setPointerCapture(e.pointerId); B.tsumamu(B.n); e.preventDefault(); });
    tsume.addEventListener('pointermove', function (e) { if (tsu === null) return; B.tsumamu(Math.max(1, Math.min(85, ichi(e) - tsu))); });
    function hanasu() { if (tsu === null) return; tsu = null; B.hanasu(); } tsume.addEventListener('pointerup', hanasu); tsume.addEventListener('pointercancel', hanasu);
    tsume.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key], m = e.key === 'Home' ? 1 : e.key === 'End' ? 85 : k ? Math.round(B.tomeru === undefined ? B.n : B.tomeru) + k : e.key === 'Escape' ? 41 : null; if (m === null) return; e.preventDefault(); B.hanasu(Math.max(1, Math.min(85, m))); });
  }
  if (KH.hajimatta) hajime(KH.hajimatta.kiri); else d.addEventListener('kh:hajime', function (e) { hajime(e.detail.kiri); });
})();
