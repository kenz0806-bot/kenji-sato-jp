/* 道具「自社は、いつからか」「契約を1件、確かめて残す」 */
(function () {
  'use strict';
  var G = window.GD; if (!G) return;
  var $ = G.$, $$ = G.$$, moji = G.moji, tag = G.tag, hi = G.hi, kyou = G.kyou, bun = G.bun, utsusu = G.utsusu, erabareta = G.erabareta;
  G.tsukau('itsukara', function (D) {
    var T = $('[data-tsuki]', D);
    function kaku() { var m = +T.value, s = m % 12 + 1, y = s >= 4 ? 2027 : 2028, n = hi(y, s, 1) - kyou(), e = s === 1 ? y : y + 1; moji($('strong', D), y + '年' + s + '月1日から'); moji($('.it-kekka span', D), e + '年' + m + '月期の期首。' + (n > 0 ? 'あと' + n + '日' : '始まっています')); }
    T.addEventListener('change', kaku); kaku();
  });
  G.tsukau('keiyaku', function (D) {
    var N = ['資産の特定', '経済的利益を得る権利', '使用を指図する権利'], Q = ['どの場所や物を使うかは、契約書や仕様書に書いてありますか。', 'その場所や物を、当社だけで使っていますか。', 'いつ、何に使うかを、当社で決めていますか。'], U = $('[data-kei-l]', D), G = $$('.kei-l li', D);
    function kaku() {
      var v = G.map(erabareta), m = v.indexOf('mada'), hai = v.every(function (x) { return x === 'hai'; }), dai;
      U.textContent = ''; v.forEach(function (x, i) { var l = tag('li'); l.append(tag('b', x === 'hai' ? 'はい' : x === 'iie' ? 'いいえ' : '分からない'), tag('span', N[i]), tag('em', x === 'hai' ? '根拠にした条項：' : x === 'iie' ? '当たらないと考えた理由：' : '使っている部門に尋ねる：' + Q[i])); U.appendChild(l); });
      moji($('[data-kei-dai]', D), m >= 0 ? '分からない問いを、先に確かめます。' : hai ? 'リースが含まれるかもしれません。根拠の条項を書き添えます。' : '当たらないと考えた理由を、書き残します。');
      bun(D, m >= 0 ? '保管料の契約がリースに当たるかを確かめています。「' + N[m] + '」が分からないとき、契約書のどこを見ればよいでしょうか。' : hai ? '保管料の契約に、リースが含まれるかもしれません。判断の根拠を、どう書き残せばよいでしょうか。' : '保管料の契約は、リースに当たらないと考えています。判断の根拠を、どう書き残せばよいでしょうか。');
    }
    D.addEventListener('change', kaku); utsusu(D, function () { return '判断の記録（下書き）　保管料の契約\n' + $$('li', U).map(function (l) { return $('span', l).textContent + '：' + $('b', l).textContent + '　' + $('em', l).textContent; }).join('\n') + '\n会計処理を決めるのは、貴社です。'; }); kaku();
  });
})();
