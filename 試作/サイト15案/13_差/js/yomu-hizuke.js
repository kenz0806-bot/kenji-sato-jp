/* 13　決算早期化：1つの資料の5つの日付から、止まった所を出す。光のふちが、日付そのもの */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, KS = window.KS, el = d.getElementById('hizuke'); if (!el) return;
  var Z = el.querySelector('.dz-zu'), D = JSON.parse(Z.getAttribute('data-dz')), I = [].slice.call(el.querySelectorAll('.dz-ran input')), T = Z.querySelector('.dz-te'), me = Z.querySelector('.dz-me'), na = Z.querySelector('.dz-na');
  var g = Z.querySelector('.dz-g'), m = Z.querySelector('.dz-m'), yo = Z.querySelector('.dz-yo'), ku = [].slice.call(el.querySelectorAll('.dz-ku li')), dg = Y.dogu('hizuke');
  var NA = ['受領予定日', '受領日', '着手日', '完成日', '確定した日'], hi = D.hi.slice(), jiku = [D.d0, D.n], JUN = [3, 0, 1, 2];   // 同じ長さのときは、改善の順番で先のもの
  function pos(x) { return Y.nichi(jiku[0], x) / jiku[1]; }
  function okeru(x) { return innerWidth >= 1000 ? 'calc(' + (x * 18).toFixed(3) + ' * var(--r))' : null; }
  function oki(e, a, b) { e.style.setProperty('--cx', (a * 18).toFixed(3)); e.style.setProperty('--cw', Math.max(0, (b - a) * 18).toFixed(3)); e.style.setProperty('--sx', (a * 100).toFixed(2)); e.style.setProperty('--sw', Math.max(0, (b - a) * 100).toFixed(2)); }
  function jikuNao() { // 5つの日付が入る、いちばん短い物差し
    var a = hi.slice().sort(), n = Y.nichi(a[0], a[4]); if (pos(a[0]) >= 0 && pos(a[4]) <= 1 && n >= jiku[1] * .25) return false;
    var L = Math.max(10, Math.ceil(n * 1.4)); jiku = [Y.tasu(a[0], -Math.floor((L - n) / 2)), L];
    var dan = Math.max(1, Math.ceil(L / (innerWidth < 1000 ? 7 : 12))), h = ''; for (var i = 0; i <= L; i += dan) { var x = Y.tasu(jiku[0], i).split('-'); h += '<span style="--i:' + i / L + '"' + (i + dan > L ? ' class="owari"' : '') + '>' + (i === 0 || +x[2] <= dan ? +x[1] + '/' : '') + +x[2] + '</span>'; } me.innerHTML = h; return true;
  }
  var N = NA.map(function (t, i) { var b = d.createElement('button'); b.type = 'button'; b.className = 'dz-n n' + i; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.setAttribute('data-nigiru', ''); b.setAttribute('data-na', t); T.appendChild(b); return b; });
  function kaku() {
    var P = hi.map(pos), n = [Math.max(0, Y.nichi(hi[0], hi[1])), Y.nichi(hi[1], hi[2]), Y.nichi(hi[2], hi[3]), Y.nichi(hi[3], hi[4])];
    oki(g, P[1], P[3]); oki(m, P[2], P[4]); oki(yo, Math.min(P[0], P[1]), P[1]); N.forEach(function (b, i) { b.style.setProperty('--i', P[i].toFixed(4)); });
    var k = JUN.reduce(function (a, b) { return n[b] > n[a] ? b : a; }), dame = n.some(function (x) { return x < 0 || x !== x; });
    ku.forEach(function (li, i) { li.querySelector('b').textContent = (n[i] === n[i] ? n[i] : '–') + '日'; li.toggleAttribute('data-nagai', !dame && n[k] > 0 && i === k); });
    if (dame) return dg.dasu('<p class="dg-dai2">日付の順番を確かめてください。</p><p>受領日、着手日、完成日、確定した日の順に並びます。</p>', '', '', 'jun');
    if (!n[k]) return dg.dasu('<p class="dg-dai2">4つの区間は、どれも0日です。</p>', '', '', 'zero');
    var t = D.ku[k]; dg.dasu('<p class="dg-dai2"><b>' + t + '</b>が、いちばん長い所です。<b class="su">' + n[k] + '日</b></p><p>' + D.mi[k][0] + '</p><p>最初に変えること：' + D.mi[k][1] + '</p>',
      '1つの資料の日付で見ると、いちばん長い所は「' + t + '」（' + n[k] + '日）でした。' + NA.map(function (x, i) { return x + ' ' + Y.hi(hi[i]); }).join('、') + 'です。日程と分担の見直しを相談したいです。', '', k);
    na.textContent = '';
  }
  function ireru(i, v, tsumande) { // 前後の日付を追いこさない
    if (i === 1) v = v > hi[2] ? hi[2] : v; if (i === 2) v = v < hi[1] ? hi[1] : v > hi[3] ? hi[3] : v; if (i === 3) v = v < hi[2] ? hi[2] : v > hi[4] ? hi[4] : v; if (i === 4) v = v < hi[3] ? hi[3] : v;
    if (hi[i] === v) return; hi[i] = v; I[i].value = v; if (!tsumande) jikuNao(); kaku();
  }
  I.forEach(function (x, i) { x.addEventListener('change', function () { if (!x.value) { x.value = hi[i]; return; } hi[i] = x.value; jikuNao(); kaku(); }); });
  N.forEach(function (b, i) {
    var t = null;
    b.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); t = { x: e.clientX, v: hi[i] }; try { b.setPointerCapture(e.pointerId); } catch (er) { /* 取れなくても動く */ } b.setAttribute('data-tsukami', ''); Z.setAttribute('data-ugokasu', ''); });
    b.addEventListener('pointermove', function (e) { if (!t) return; var w = T.getBoundingClientRect().width / jiku[1], v = Y.tasu(t.v, Math.round((e.clientX - t.x) / w)); if (pos(v) < 0 || pos(v) > 1) return; ireru(i, v, true); });
    function hanasu() { if (!t) return; t = null; b.removeAttribute('data-tsukami'); Z.removeAttribute('data-ugokasu'); jikuNao(); kaku(); }
    b.addEventListener('pointerup', hanasu); b.addEventListener('pointercancel', hanasu);
  });
  kaku();
})();
