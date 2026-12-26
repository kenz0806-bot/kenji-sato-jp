/* 道具：2つを選んで照らす。分かることと、まだ分からないこと */
(function () {
  'use strict';
  var G = window.GYOUMU, d = document, $ = G.$, $$ = G.$$, D = G.D, moji = G.moji, kaku = G.kaku, kiku = G.kiku, san = G.san;
  if (!D) return;
  var B = $$('.g-terasu button', D), z = $('.g-terasu', D), g = $('svg', z), sen = $('path', g), base = d.createElementNS('http://www.w3.org/2000/svg', 'path'), E = B.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
  base.setAttribute('class', 'g-te-usui'); g.insertBefore(base, sen);
  // 線は、数字の右から出て、次の数字の左で止まる。上下に並ぶ2つは、右で結ぶ。元帳と計算書類の間にある集計表は、よけて通る
  function waku(b) { var a = z.getBoundingClientRect(), r = $('b', b).getBoundingClientRect(); return { l: r.left - a.left, r: r.right - a.left, y: r.top - a.top + r.height / 2 }; }
  function michi(p, q) {
    var h = z.clientWidth > 700, s = h ? 16 : 10, t = q.l < p.r, x0 = p.r + s, x1 = t ? q.r + s : q.l - s, m = Math.max(x0, x1) + (h ? 110 : 56), a = t ? m : (x0 + x1) / 2;
    return 'M' + [x0, p.y].map(f).join(' ') + 'C' + [a, p.y, a, q.y, x1, q.y].map(f).join(' ');
  }
  function f(x) { return x.toFixed(1); }
  function hiku() {
    var k = {}; B.forEach(function (b) { k[b.dataset.n] = waku(b); });
    base.setAttribute('d', [['moto', 'shuu'], ['shuu', 'tan'], ['shuu', 'kei'], ['shuu', 'yuu']].map(function (x) { return michi(k[x[0]], k[x[1]]); }).join(''));
    var e = B.filter(function (b) { return E.indexOf(b) >= 0; }).map(function (b) { return b.dataset.n; });
    sen.setAttribute('d', e[0] === 'moto' && e[1] !== 'shuu' && k.shuu.l > k.moto.r ? michi(k.moto, k.shuu) + michi(k.shuu, k[e[1]]) : michi(k[e[0]], k[e[1]]));
  }
  function kawaru() {
    var n = E.map(function (b) { return b.dataset.n; }), m = n.indexOf('moto') >= 0, s = n.indexOf('shuu') >= 0, an = E.filter(function (b) { return !/moto|shuu/.test(b.dataset.n); }).map(function (b) { return moji($('span', b)); });
    B.forEach(function (b) { b.setAttribute('aria-pressed', String(E.indexOf(b) >= 0)); });
    kaku('wakaru', m && s ? '元帳と集計表に、20の差があります。' : m ? '元帳と、' + an[0] + 'に、20の差があります。' : s ? '集計表と、' + an[0] + 'は、同じ数字です。' : '2つの案は、同じ数字です。');
    kaku('mada', m && s ? 'どの仕訳の分の差か。' : m ? '集計表が古いのか、案への写し間違いか。' : s ? '集計表が、修正後の元帳と合っているか。' : 'どちらも、修正前の数字かもしれません。'); hiku();
  }
  B.forEach(function (b) { b.addEventListener('click', function () { if (E.indexOf(b) >= 0) return; E = [E[1], b]; kawaru(); }); });
  addEventListener('resize', hiku); if (d.fonts && d.fonts.ready) d.fonts.ready.then(hiku); kawaru();
  G.sonota = function () { return 'ご相談です。締めたあとに仕訳を直したとき、元帳、集計表、開示書類の案の数字を、どの順で照らせばよいかを決めたいです。'; };
})();
