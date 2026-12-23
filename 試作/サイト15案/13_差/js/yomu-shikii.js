/* 13　連結パッケージ：閾値のつまみ。左の光の先が、右の光に届いた分だけ白くなる */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('shikii'); if (!el) return;
  var Z = el.querySelector('.sk-zu'), t = d.getElementById('sk-t'), o = d.getElementById('sk-kin'), L = [].slice.call(Z.querySelectorAll('li[data-kin]')), jin = el.querySelector('.sk-jin').outerHTML, dg = Y.dogu('shikii');
  function marume(v) { var k = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; }
  function en(v) { return v >= 1e8 ? (Math.round(v / 1e7) / 10).toLocaleString('ja-JP') + '億円' : Math.round(v / 1e4).toLocaleString('ja-JP') + '万円'; }
  function kaku() {
    var v = marume(Math.pow(10, +t.value)), koeta = [];
    Z.style.setProperty('--t', ((+t.value - 5) / 4).toFixed(4)); o.textContent = en(v); t.setAttribute('aria-valuetext', en(v));
    L.forEach(function (li) { var k = +li.getAttribute('data-kin') >= v; li.toggleAttribute('data-koeta', k); var s = li.querySelector('.sk-ko'), bun = k ? '理由を書いてもらう' : '詳しい説明までは求めない'; if (s.textContent !== bun) s.textContent = bun; if (k) koeta.push(li.querySelector('b').textContent); });
    var h = koeta.length === 2 ? '<p class="dg-dai2">2つとも、理由を書いてもらいます。</p><p>金額の小さい増減にも、説明を求めることになります。</p>' : koeta.length ? '<p class="dg-dai2">理由を書いてもらうのは、<b>' + koeta[0] + '</b>です。</p><p>率では残高のほうが大きく動いていますが、閾値は金額で決めます。</p>' : '<p class="dg-dai2">どちらも、閾値に届きません。</p><p>売上のように大きな科目の動きも、理由が書かれないまま届きます。</p>';
    dg.dasu(h + jin, '増減の理由を書いてもらう閾値について相談したいです。いま考えている金額は' + en(v) + 'です。', '', koeta.length);
  }
  t.addEventListener('input', kaku); kaku();
})();
