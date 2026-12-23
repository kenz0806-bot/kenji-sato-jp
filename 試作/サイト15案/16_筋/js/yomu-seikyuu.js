// 片方だけの請求書を1件ずつ。理由が付くと、差が減る
Y.dogu('seikyuu', function (e, kotae) {
  var L = Y.qa('.sq li', e), K = '子会社の営業へ「この注文の商品を、いつ、どの工場に納めましたか。納品記録の番号を教えてください。」', O = '親会社の購買へ「この注文の商品を、いつ受け取り、いつ検収しましたか。受入れと検収の記録はどこにありますか。」';
  function miru() {
    var sa = 0, d = {}; L.forEach(function (l) { var f = Y.qa('fieldset', l), v = f.map(function (x) { var c = Y.q(':checked', x); return c ? c.value : ''; }), g = +l.dataset.gaku; f[1].disabled = v[0] !== 'nai'; var r = v[0] === 'aru' ? '集計漏れ' : v[0] === 'nai' && v[1] === 'chigau' ? '計上時期の違い' : 'まだ理由が分からない'; if (r[0] === 'ま') sa += g; else d[r] = (d[r] || 0) + g; Y.kumi(Y.q('.sq-riyuu', l), r); });
    var w = Object.keys(d).map(function (k) { return k + 'が' + d[k] + '万円'; }).join('、');
    kotae('説明できない差は、' + sa + '万円。', sa ? K + O : w + '。差額の18万円を、すべて説明できます。集計漏れは、連結パッケージの集計範囲を直します。', '親会社の買掛金と子会社の売掛金が合いません。差額18万円のうち、' + (w ? w + 'と分かりました。' : '') + (sa ? sa + '万円の理由が、まだ分かりません。' : ''), sa ? K + '\n' + O : null);
  }
  L.forEach(function (l) { l.addEventListener('change', miru); }); miru();
});
