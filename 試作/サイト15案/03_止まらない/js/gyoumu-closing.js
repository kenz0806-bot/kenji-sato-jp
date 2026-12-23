/* 決算・開示支援：2本ずつ照らす。元帳とつながった数字だけが、面（決まったこと）になる */
(function () {
  'use strict';
  var R = document.getElementById('g-terasu'); if (!R) return;
  var $ = function (s) { return R.querySelector(s); }, B = G.$$('.g-bou button', R), NA = B.map(function (b) { return b.firstChild.textContent; }), v = [1180, 1200, 1200, 1200, 1200], sumi = [1, 0, 0, 0, 0], era = [2, 4];
  var naosu = $('[data-naosu]'), jun = $('[data-jun]'), bun = $('#g-bun'), ji = A3.soroi($('[data-ji]')), dore = 0, B1 = bun.textContent;
  function kaku(w, m, i) { G.kaku($('[data-wakaru]'), w); G.kaku($('[data-mada]'), m); dore = i || 0; naosu.hidden = !dore; if (dore) naosu.firstChild.textContent = NA[dore] + 'に、修正を入れる'; }
  function miru() {
    var a = Math.min.apply(null, era), b = Math.max.apply(null, era), n = sumi.filter(Boolean).length, k;
    B.forEach(function (x, i) { x.setAttribute('aria-pressed', String(era.indexOf(i) >= 0)); x.classList.toggle('sumi', !!sumi[i]); x.style.setProperty('--n', v[i]); G.kaku(x.lastChild, v[i].toLocaleString('en')); });
    ji.ikutsu(n, 5); jun.hidden = n < 5;
    if (n === 5) kaku('5つとも、同じ数字です。', 'ありません。元帳から書類の案まで、順にたどれます。');
    else if (era.length < 2) kaku(NA[a] + 'は、' + v[a].toLocaleString('en') + '。', '何と照らすか。もう1本、押します。');
    else if (v[a] === v[b]) { if (sumi[a] && sumi[b]) kaku('一致します。元帳とつながっています。', 'あと' + (5 - n) + 'つが、まだです。'); else kaku('一致します。', 'どちらも、修正の前の数字かもしれません。'); }
    else if (a === 0 && b > 1 && !sumi[1]) kaku('20、ちがいます。' + NA[b] + 'は、修正の前の数字です。', '集計表が古いままなら、ほかの案も同じです。先に、集計表を照らします。');
    else { k = sumi[a] ? b : a; kaku('20、ちがいます。' + NA[k] + 'には、修正がまだ入っていません。', k === 1 ? '書類の案が、どちらの数字か。' : 'ほかの案は、どうか。', k); }
    bun.textContent = n < 5 ? B1 : '締めたあとに仕訳を直したときは、元帳と集計表、集計表と書類の案の順に照らし合わせたいと考えています。今の資料をもとに、決算・開示の資料の様式をそろえていただけますか。';
  }
  B.forEach(function (b, i) { b.addEventListener('click', function () { era = era.length === 2 || era[0] === i ? [i] : [era[0], i]; miru(); }); });
  naosu.firstChild.addEventListener('click', function () { if (!dore) return; v[dore] = 1180; sumi[dore] = 1; var x = B[dore]; miru(); x.focus({ preventScroll: true }); });
  G.utsusu($('[data-utsusu]'), function () { return jun.hidden ? bun.textContent : '締めたあとに仕訳を直したとき\n' + G.$$('li', jun).map(function (l, i) { return (i + 1) + '. ' + l.textContent; }).join('\n'); });
  miru();
})();
