/* 就任前に確かめることの道具。入れた内容は、保存も送信もしない */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, T = window.TOBU; if (!KS || !T) return;
  function $(s, o) { return (o || d).querySelector(s); }
  function $$(s, o) { return [].slice.call((o || d).querySelectorAll(s)); }
  function el(na, cl, oya) { var e = d.createElement(na); if (cl) e.className = cl; if (oya) oya.appendChild(e); return e; }
  function semai() { return root.clientWidth <= 900; }
  var BUN = {};
  /* ── 道具 ── どれも、結果は読める文で返り、そのまま相談の一文になる */
  function dg(na, f) { var e = $('[data-dg="' + na + '"]'); if (e) f(e); }
  function kaeru(e, t) { if (!e || e.textContent === t) return false; e.textContent = t; return true; }
  function yohaku(e, t) { kaeru($('.g-watasu', e), t); }
  function osu(b, v, a, z) { b.setAttribute('aria-pressed', v); kaeru($('small', b), v ? a : z); }
  dg('shuunin', function (e) {
    var s = $('.g-shita', e), n = $('.g-nichi', e), l = $$('.g-nana li', e), saisho = $('.g-watasu', e).textContent;
    function miru() { var m = l.filter(function (x) { return $('button', x).getAttribute('aria-pressed') !== 'true'; }); s.textContent = m.map(function (x) { return $('span', x).textContent + '\n' + $('.g-bun', x).textContent; }).join('\n\n') || '7つとも確かめています。'; if (kaeru(n, String(m.length)) && KS.ugoki()) T.hazumu(n, 12); yohaku(e, saisho.split('\n')[0] + (m.length ? '\n\nこれから確かめる事項：' + m.map(function (x) { return $('span', x).textContent; }).join('、') : '')); }
    e.addEventListener('click', function (v) { var b = v.target.closest('.g-nana button'); if (b) { osu(b, b.getAttribute('aria-pressed') !== 'true', '確かめた', 'まだ'); miru(); } }); miru();
  });
  d.addEventListener('click', function (v) {
    var b = v.target.closest('[data-utsusu]'); if (!b) return; var e = b.closest('.g-dg'), na = b.getAttribute('data-utsusu'), s = $('.g-shita', e), moto = b.getAttribute('data-moto') || b.textContent, t = BUN[na] ? BUN[na]() : s ? s.textContent : $$('.g-jun li', e).map(function (l, i) { return i + 1 + ' ' + l.textContent; }).join('\n'); b.setAttribute('data-moto', moto);
    KS.utsusu(t, s).then(function () { b.textContent = 'コピーしました'; T.hazumu(b, 6); }, function () { b.textContent = 'コピーできませんでした'; }).then(function () { setTimeout(function () { b.textContent = moto; }, 2400); });
  });

})();
