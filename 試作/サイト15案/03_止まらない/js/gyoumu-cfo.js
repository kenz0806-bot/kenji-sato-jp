/* 社外CFO：1つでも当てはまれば残す。1つも無ければ、会議の紙から出ていく（保存も送信もしない） */
(function () {
  'use strict';
  var R = document.getElementById('g-herasu'); if (!R) return;
  var L = G.$$('.g-gyo>li', R), K = G.$$('.g-shiryo li', R), soto = R.querySelector('[data-soto]'), bun = R.querySelector('#g-bun');
  function yomu() { return L.map(function (li, i) { return { na: li.firstChild.value.trim() || (i + 1) + 'つ目の数字', riyuu: G.$$('button', li).filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.textContent; }) }; }); }
  function miru() {
    var D = yomu(), hazusu = D.filter(function (x) { return !x.riyuu.length; }).map(function (x) { return x.na; });
    D.forEach(function (x, i) { var nai = !x.riyuu.length, k = K[i]; L[i].classList.toggle('hazusu', nai); k.classList.toggle('nai', nai); if (nai) k.setAttribute('aria-hidden', 'true'); else { k.removeAttribute('aria-hidden'); k.firstChild.nodeValue = x.na; k.lastChild.textContent = x.riyuu.join('／'); } });
    G.kaku(soto, hazusu.length ? '会議の資料から外す：' + hazusu.join('、') + '（帳簿には残ります）' : '外す数字は、ありません。');
    bun.textContent = (hazusu.length ? '経営会議の資料から、' + hazusu.join('、') + 'を外せないか考えています。' : '経営会議の資料に載せる数字を、選び直しています。') + '会議で決めたいことから、必要な資料を見直せますか。';
  }
  R.addEventListener('input', miru);
  R.querySelector('.g-gyo').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); miru(); });
  G.utsusu(R.querySelector('[data-utsusu]'), function () { return '次の会議に載せる数字\n' + yomu().filter(function (x) { return x.riyuu.length; }).map(function (x) { return '・' + x.na + '（' + x.riyuu.join('／') + '）'; }).join('\n') + '\n' + soto.textContent; });
  miru();
})();
