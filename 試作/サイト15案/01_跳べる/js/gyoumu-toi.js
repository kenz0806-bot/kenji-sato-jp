/* お問い合わせ：分野から場面へ */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, T = window.TOBU; if (!KS || !T) return;
  function $(s, o) { return (o || d).querySelector(s); }
  function $$(s, o) { return [].slice.call((o || d).querySelectorAll(s)); }
  function el(na, cl, oya) { var e = d.createElement(na); if (cl) e.className = cl; if (oya) oya.appendChild(e); return e; }
  function semai() { return root.clientWidth <= 900; }
  /* ── お問い合わせ：分野を選ぶと、その分野の場面が下に並ぶ ── */
  var cc = $('#consultChoices'); if (cc && !semai()) cc.open = true; if (cc) KS.bunrei().then(function (all) {
    var naka = $('.t-naka', cc), ran = el('div', 'g-bamen2'), h = el('h3', 'b-h', ran), u = el('ul', 'f-rei', ran); ran.hidden = true;
    naka.addEventListener('click', function (v) { var b = v.target.closest('[data-ask]'); if (!b || ran.contains(b)) return; var k = b.getAttribute('data-ask'), l = all.filter(function (x) { return x.s === k && x.k !== 'ask-' + k; }); ran.hidden = !l.length; h.textContent = b.textContent + 'の場面'; u.textContent = ''; l.forEach(function (x) { var i = el('button', '', el('li', '', u)); i.type = 'button'; i.setAttribute('data-ask', x.k.replace('ask-', '')); i.setAttribute('aria-pressed', 'false'); i.setAttribute('aria-controls', 'f-message'); i.textContent = x.l; }); b.closest('ul').after(ran); if (KS.ugoki() && l.length) T.hazumu(ran, 6); });
  }, function () {});
})();
