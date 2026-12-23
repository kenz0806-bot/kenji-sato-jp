/* お問い合わせの入力。gyoumu.js のあとに読む */
(function () {
  'use strict';
  var G = window.GYOUMU; if (!G) return;
  var d = document, KS = window.KS, $ = G.$, $$ = G.$$;
  // お問い合わせ：左に「いま」、右に「これから」。書くほど寄って重なり、下の欄に1つの文で入る
  function soudan() {
    var f = d.getElementById('askForm'); if (!f || !KS.fomu) return; var ft = $('[data-ft]', f), a = $('#ft-ima', f), b = $('#ft-kore', f), m = $('#f-message', f), ireta = '', ks;
    function kasane() { var x = a.value.trim(), y = b.value.trim(), z = m.value.trim(), jika = z && m.value !== ireta, n = Math.min(1, Math.max(x.length + y.length, jika ? z.length : 0) / 40) * (jika || (x && y) ? 1 : .5); $('.ft-e', ft).style.setProperty('--ka', n.toFixed(3)); }
    function awaseru() { var t = [a.value.trim(), b.value.trim()].filter(Boolean).join('\n'); if (m.value.trim() && m.value !== ireta) return kasane(); ireta = t; ks.ireru(t, null); KS.toki('f:ima', a.value); KS.toki('f:kore', b.value); kasane(); }
    ks = KS.fomu(f, {
      kawatta: function (s) { f.style.setProperty('--sorotta', s.sorotta ? 1 : 0); },
      haitta: function () { rei(); if (ft) kasane(); },
      okutta: function () { var s = d.getElementById('askDone'), w = f.closest('.ct-form'); f.hidden = true; s.hidden = false; w.setAttribute('data-todoita', ''); s.focus({ preventScroll: true }); w.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); return false; }
    });
    if (ft) { ft.hidden = false; a.value = KS.toki('f:ima') || ''; b.value = KS.toki('f:kore') || ''; ireta = [a.value.trim(), b.value.trim()].filter(Boolean).join('\n'); [a, b].forEach(function (x) { x.addEventListener('input', awaseru); }); m.addEventListener('input', kasane); kasane(); }
    // 分野を選ぶと、その分野の文例を3つまで並べる
    var kago = $('#consultChoices', f), narabi = d.createElement('div'); narabi.className = 'rb'; narabi.hidden = true;
    function rei() { if (kago) kago.open = false; }
    if (kago) {
      kago.addEventListener('click', function (v) {
        var t = v.target.closest && v.target.closest('.f-rei [data-ask]'); if (!t) return; v.stopPropagation(); var k = t.getAttribute('data-ask');
        KS.bunrei().then(function (B) {
          var L = B.filter(function (x) { return x.k === 'ask-' + k; }).concat(B.filter(function (x) { return x.s === k && x.k !== 'ask-' + k; })); $$('.f-rei [data-ask]', kago).forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
          narabi.textContent = ''; L.forEach(function (x) { var y = d.createElement('button'); y.type = 'button'; y.className = 'rb-b'; y.setAttribute('data-ask', x.k.slice(4)); y.setAttribute('aria-pressed', 'false'); y.textContent = x.b; narabi.append(y); });
          t.closest('ul').after(narabi); narabi.hidden = false; if (narabi.getBoundingClientRect().bottom > innerHeight) narabi.scrollIntoView({ block: 'center', behavior: KS.ugoki() ? 'smooth' : 'auto' });
        });
      }, true);
    }
  }
  soudan();
  G.kabe();
})();
