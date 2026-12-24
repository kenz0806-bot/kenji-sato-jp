/* 道具「分かったことと、まだのことを分ける」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, erabareta = G.erabareta, utsusu = G.utsusu, kotae = G.kotae;
  G.tsukau('wakeru', function (D) {
    var L = $$('[data-w]', D), S = { a: 'jijitsu', b: 'jijitsu', c: 'mada', d: 'mada' }, TOI = '1 どの資料で、承認の有無を確かめられるか。\n2 いつ単価が変わり、どの取引にその単価が使われたか。';
    function kaku() {
      var v = {}, n = 0; L.forEach(function (l) { v[l.dataset.w] = erabareta(l); if (v[l.dataset.w]) n++; });
      if (v.c === 'jijitsu') return kotae(D, '「承認を受けずに変更した」', '承認の記録が見つからないだけでは、承認を受けずに変更したとはいえません。', 'まだ確かめていないことに置いて、どの資料で確かめるかを決めます。');
      if (n < 4) return kotae(D, '置いたのは、4つのうち' + n + 'つ', n ? '残りの' + (4 - n) + 'つは、どちらでしょうか。' : '4つとも、どちらかに置きます。', '');
      if (v.d === 'jijitsu') return kotae(D, '「どの取引に、その単価が使われたか」', '取引の記録と照らし合わせるまでは、まだ確かめていないことです。', '');
      kotae(D, '調べる範囲を決める、2つの問い', 'どの資料で、承認の有無を確かめられるか。いつ単価が変わり、どの取引に使われたか。', 'この2つを整理して、対象とする期間と取引を決めます。');
    }
    D.addEventListener('change', kaku); utsusu(D, function () { return '調べる範囲を決める、2つの問い\n' + TOI; }); kaku();
  });
})();
