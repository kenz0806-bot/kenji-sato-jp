/* 道具「締めたあとに、仕訳を一つ直した」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, utsusu = G.utsusu, kotae = G.kotae;
  G.tsukau('terasu', function (D) {
    var K = {}, sumi = {}, era = ['tanshin', 'yuuhou'], NA = { moto: '元帳', shuukei: '集計表', tanshin: '決算短信の案', keisan: '計算書類の案', yuuhou: '有価証券報告書の案' }, V = { moto: 1180, shuukei: 1200, tanshin: 1200, keisan: 1200, yuuhou: 1200 }, JUN = ['moto', 'shuukei', 'tanshin', 'keisan', 'yuuhou'];
    $$('.ts-kami', D).forEach(function (b) { K[b.dataset.k] = b; b.addEventListener('click', function () { var k = b.dataset.k, i = era.indexOf(k); if (i >= 0) era.splice(i, 1); else { era.push(k); if (era.length > 2) era.shift(); } kaku(true); }); });
    function naosu(k) { V[k] = 1180; sumi[k] = 1; moji($('b', K[k]), '1,180'); moji($('.ts-shirushi', K[k]), '修正後'); }
    function kaku(osareta) {
      JUN.forEach(function (k) { K[k].setAttribute('aria-pressed', String(era.indexOf(k) >= 0)); });
      if (era.length === 2 && osareta) {
        var p = era.slice().sort(function (a, b) { return JUN.indexOf(a) - JUN.indexOf(b); }), a = p[0], b = p[1], onaji = V[a] === V[b], oo, mada;
        if (a === 'moto' && b === 'shuukei') { oo = sumi.shuukei ? '一致しています。集計表に、修正後の数字が入っています。' : '20の差。集計表は、修正前のままでした。1,180に直します。'; naosu('shuukei'); mada = 'まだ分からないこと：それぞれの書類の案に、修正後の数字が入っているか。'; }
        else if (a === 'shuukei' && !sumi.shuukei) { oo = '一致しています。ただし、集計表が修正前の数字かもしれません。'; mada = '先に、元帳と集計表を照らし合わせます。'; }
        else if (a === 'shuukei') { oo = sumi[b] ? '一致しています。' + NA[b] + 'に、修正後の数字が入っています。' : '20の差。' + NA[b] + 'は、修正前のままでした。1,180に直します。'; naosu(b); mada = '次は、集計表と、残りの書類の案です。'; }
        else if (a === 'moto') { oo = onaji ? '一致しています。元帳の、修正後の数字が入っています。' : '20の差。'; mada = onaji ? '' : 'まだ分からないこと：集計表と、書き写す所の、どちらで止まったか。'; }
        else { oo = onaji ? '一致しています。ただし、どちらも修正前の数字かもしれません。' : '20の差。'; mada = onaji ? 'まだ分からないこと：集計表に、修正後の数字が入っているか。' : 'どちらが修正後の数字かは、集計表と照らすと分かります。'; }
        if (sumi.shuukei && sumi.tanshin && sumi.keisan && sumi.yuuhou) mada = '4つとも、元帳の修正後の数字にそろいました。';
        kotae(D, NA[a] + 'と、' + NA[b], oo, mada);
      } else if (era.length < 2 && osareta) kotae(D, era.length ? NA[era[0]] + 'と、' : '照らし合わせる2つ', era.length ? 'もう1つ選んでください。' : '2つ選んでください。', '');
      $$('[data-j]', D).forEach(function (l) { var s = !!sumi[l.dataset.j]; l.classList.toggle('sumi', s); moji($('em', l), s ? '確かめた' : 'まだ'); });
      $$('[data-s]', D).forEach(function (l) { l.setAttribute('class', sumi[l.dataset.s] ? 'sumi' : ''); });
    }
    utsusu(D, function () { return '締めたあとに仕訳を直したときに、照らす順番\n1 元帳と、集計表\n2 集計表と、決算短信の案\n3 集計表と、計算書類の案\n4 集計表と、有価証券報告書の案'; });
    kaku(false);
  });
})();
