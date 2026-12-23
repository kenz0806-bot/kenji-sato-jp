/* お問い合わせ：書いた分だけ閉じ、必須がそろうと「。」になる */
(function () {
  'use strict';
  var d = document, $ = window.GYOUMU.$, KS = window.KS, U = window.URUSHI, K = window.KIHON || {};
  var f = $('#askForm'), fu = $('.g-fuwa'); if (f && fu && f.__ks) {
    if (K.toi) K.toi.owatta = true;                                                              // このページの「？」は、頭の台本ではなく、書いた分で動く
    var mae = f.__ks.o.kawatta, cv = d.createElement('canvas'), mono = null, T = $('[data-toi]'), nok = $('.g-nokori'), RAN = [['message', 'ご相談内容', function (v) { return v.trim().length >= 5; }], ['name', 'お名前', function (v) { return !!v.trim(); }], ['email', 'メールアドレス', function (v) { return /.+@.+\..+/.test(v); }]];
    cv.setAttribute('aria-hidden', 'true');
    if (K.e) { mono = new U.Mono(cv, { na: K.e, t: 0 }); mono.yonda.then(function () { fu.appendChild(cv); fu.setAttribute('data-aru', ''); }, function () { }); cv.addEventListener('pointerdown', function (x) { mono.fureru(x); }); }
    KS.fomu(f, { kawatta: function (s) {
      if (mae) mae(s); var v = s.atai, nk = RAN.filter(function (r) { return !r[2](v[r[0]] || ''); }), w = Math.min(1, v.message.trim().length / 60) * .5 + (v.name.trim() ? .17 : 0) + (RAN[2][2](v.email) ? .21 : v.email ? .08 : 0), t = s.sorotta ? 1 : Math.min(.9, w);
      if (mono) { if (U.ugoki()) mono.ou(t); else mono.susumeru(t); }
      if (nok) nok.textContent = s.sorotta ? 'そろいました。' : 'あと、' + nk.map(function (r) { return r[1]; }).join('と、') + '。';
      if (s.sorotta && T.getAttribute('data-u') !== 'owari') { T.setAttribute('data-u', 'owari'); T.dispatchEvent(new CustomEvent('toi:owari', { bubbles: true })); } else if (!s.sorotta) T.setAttribute('data-u', 'matsu');
    } });
  }
})();
