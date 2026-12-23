/* 13　J-SOX：是正が終わる予定の日。期末日をこえた分だけ、色が残る */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('zesei'); if (!el) return;
  var Z = el.querySelector('.zs-zu'), T = JSON.parse(Z.getAttribute('data-zs')), I = [0, 1, 2].map(function (i) { return d.getElementById('zs-' + i); }), g = Z.querySelector('.hk.g'), m = Z.querySelector('.hk.m'), ki = Z.querySelector('.zs-ki'), te = Z.querySelector('.zs-te'), n = Z.querySelector('.zs-n'), dg = Y.dogu('zesei'), J = null;
  function x(v) { return Y.nichi(J[0], v) / J[1]; }
  function jiku() { var V = I.map(function (i) { return i.value; }), a = V.slice().sort(), h = Y.nichi(a[0], a[2]); J = [Y.tasu(a[0], -Math.max(30, Math.round(h * .5))), Math.max(120, Math.round(h * 1.75))]; }
  function kaku() {
    var v = I[0].value, k = I[1].value, t = I[2].value; if (!v || !k || !t) return; var s = Y.nichi(v, k), e = Y.nichi(v, t);
    Z.style.setProperty('--v', x(v).toFixed(4)); Z.style.setProperty('--k', x(k).toFixed(4)); Z.style.setProperty('--t', x(t).toFixed(4)); ki.lastChild.textContent = Y.hi(k); te.lastChild.textContent = Y.hi(t);
    if (t < k) return dg.dasu('<p class="dg-dai2">日付の順番を確かめてください。</p><p>提出日は、期末日より後の日付です。</p>', '', '', 'jun');
    var h = s >= 0 ? '<p class="dg-dai2"><b>期末日' + (s ? 'の' + s + '日前' : '') + '</b>に終わります。</p><p>' + T.mae + '</p>' : e >= 0 ? '<p class="dg-dai2"><b>期末日の' + (-s) + '日後</b>に終わります。</p><p>' + T.ato + '</p>' : '<p class="dg-dai2"><b>提出日より後</b>です。</p><p>この道具では、内部統制報告書の提出日までの是正を扱います。提出日より後の扱いは、監査法人と確かめます。</p>';
    dg.dasu(h + '<p>' + T.keikaku + '</p>', '内部統制の不備の是正について相談したいです。期末日は' + Y.hi(k) + '、是正が終わる予定の日は' + Y.hi(v) + 'です。', '', s >= 0 ? 1 : e >= 0 ? 2 : 3);
  }
  I.forEach(function (i) { var moto = i.value; i.addEventListener('change', function () { if (!i.value) i.value = moto; moto = i.value; jiku(); kaku(); }); });
  var t = null; n.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); t = { x: e.clientX, v: I[0].value }; try { n.setPointerCapture(e.pointerId); } catch (er) { /* 取れなくても動く */ } n.setAttribute('data-tsukami', ''); });
  n.addEventListener('pointermove', function (e) { if (!t) return; var w = Z.clientWidth * (innerWidth < 1000 ? 1 : .9) / J[1], v = Y.tasu(t.v, Math.round((e.clientX - t.x) / w)); if (x(v) < .02 || x(v) > .98) return; I[0].value = v; kaku(); });
  function hanasu() { if (!t) return; t = null; n.removeAttribute('data-tsukami'); } n.addEventListener('pointerup', hanasu); n.addEventListener('pointercancel', hanasu);
  jiku(); kaku();
})();
