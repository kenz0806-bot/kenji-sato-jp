/* AI・ITの活用：合った6行は畳まれ、残った1行の前に、人が来る */
(function () {
  'use strict';
  var R = document.getElementById('g-sho'); if (!R) return;
  var b = R.querySelector('.g-osu'), p = R.querySelector('[data-kotoba]'), nin = A3.nin(), KOTOBA = p.textContent;
  p.parentNode.insertBefore(nin.el, p);
  function miru(on) { R.classList.toggle('sunda', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'はじめに戻す' : '請求書番号と金額で照合する'; G.kaku(p, on ? KOTOBA : '7行の明細があります。'); }
  b.addEventListener('click', function () { miru(!R.classList.contains('sunda')); });
  miru(false);
})();
