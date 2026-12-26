/* 13　決算スケジュール表：選んだ作業から、その資料を使う作業へ。担当と、前期からの変更で絞る */
(function () {
  'use strict';
  var d = document, KS = window.KS, T = d.querySelector('.nt'); if (!T) return;
  var $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var B = $$('tbody', T), R = $$('tr[data-no]', T), KG = JSON.parse(T.getAttribute('data-kigen')), M = {}, moto = 6, K = d.querySelector('.nt-kazu'), kg = d.querySelector('.nt-ke-g'), km = d.querySelector('.nt-ke-m'), utsu = '', sp = matchMedia('(max-width: 999px)');
  R.forEach(function (r) { M[r.getAttribute('data-no')] = r; r._b = r.parentNode; });
  function tsugi(r) { return r.getAttribute('data-tsugi').split(' ').filter(Boolean).map(Number); }
  function saki(n) { var o = [], q = tsugi(M[n]); while (q.length) { var k = q.shift(); if (o.indexOf(k) < 0) { o.push(k); q = q.concat(tsugi(M[k])); } } return o.sort(function (a, b) { return a - b; }); }
  function na(n) { return M[n].querySelector('.nt-sa').textContent.split('。')[0]; }
  function erabu(n) {
    moto = n; var c = tsugi(M[n]), S = saki(n), k = [], ho = [];
    R.forEach(function (r) { var i = +r.getAttribute('data-no'); r.classList.toggle('moto', i === n); r.classList.toggle('tsugi', S.indexOf(i) >= 0); r.classList.toggle('choku', c.indexOf(i) >= 0); var b = r.querySelector('.nt-no button'); if (b) b.setAttribute('aria-pressed', String(i === n)); });
    S.concat(KG[n] ? [n] : []).sort(function (a, b) { return a - b; }).forEach(function (i) { if (KG[i]) { k.push(KG[i][0] + 'は' + KG[i][2] + 'まで' + KG[i][1] + '日'); ho.push(i); } });
    kg.innerHTML = '<span class="su">No.' + n + '</span> <b>' + na(n) + '</b>';
    km.innerHTML = S.length ? 'この資料を使う作業は、<b class="su">No.' + S.join('・') + '</b><br>' + k.join('、') + '。' : 'この表に、次に使う作業の記載はありません。' + (k.length ? '<br>' + k.join('、') + '。' : '');
    utsu = 'No.' + n + '　' + na(n) + '（' + M[n].querySelector('.nt-hi').textContent.trim() + '、' + M[n].getAttribute('data-ta') + '）\n' + (S.length ? 'この資料を使う作業\n' + S.map(function (i) { return 'No.' + i + '　' + na(i) + '（' + M[i].querySelector('.nt-hi').textContent.trim() + '）'; }).join('\n') + '\n' : '') + k.join('、') + (k.length ? '。' : '');
  }
  /* 見出しと番号を、押せるようにする */
  R.forEach(function (r) { var t = r.querySelector('.nt-no'), n = t.textContent; t.innerHTML = '<button type="button" aria-pressed="false" aria-label="No.' + n + ' の資料を使う作業をたどる">' + n + '</button>'; });
  T.addEventListener('click', function (e) { if (e.target.closest('a')) return; var r = e.target.closest('tr[data-no]'); if (r) erabu(+r.getAttribute('data-no')); });
  if (matchMedia('(hover: hover)').matches) T.addEventListener('pointerover', function (e) { var r = e.target.closest('tr[data-no]'); if (r && e.pointerType === 'mouse') { clearTimeout(T._t); T._t = setTimeout(function () { erabu(+r.getAttribute('data-no')); }, 90); } });
  T.addEventListener('focusin', function (e) { var r = e.target.closest('tr[data-no]'); if (r) erabu(+r.getAttribute('data-no')); });
  var narabi = null, X = d.createElement('tbody'), H = $$('th[data-narabi]', T);
  function kagi(r, h) { return h === 1 ? r.getAttribute('data-ta') : (r.hasAttribute('data-kae') ? 0 : 1); }
  H.forEach(function (h, i) { h.innerHTML = '<button type="button">' + h.textContent + '</button>'; h.setAttribute('aria-sort', i ? 'none' : 'ascending'); h.firstChild.addEventListener('click', function () { narabi = i || null; H.forEach(function (x, j) { x.setAttribute('aria-sort', j === i ? 'ascending' : 'none'); }); miseru(); }); });
  var F = $$('input[name="nt"]'), S = d.getElementById('nt-ta');
  function miseru() {
    var kae = F[1].checked, ta = S.value, n = 0; R.forEach(function (r) { var k = (!kae || r.hasAttribute('data-kae')) && (!ta || r.getAttribute('data-ta') === ta); r.hidden = !k; if (k) n++; });
    if (narabi) { X.innerHTML = ''; T.appendChild(X); R.slice().sort(function (a, b) { var p = kagi(a, narabi), q = kagi(b, narabi); return p < q ? -1 : p > q ? 1 : a.getAttribute('data-no') - b.getAttribute('data-no'); }).forEach(function (r) { X.appendChild(r); }); }
    else R.forEach(function (r) { r._b.appendChild(r); });
    B.forEach(function (b) { b.hidden = !!narabi || !$$('tr[data-no]:not([hidden])', b).length; }); var shibori = kae || ta; T.classList.toggle('shibori', !!shibori); if (shibori) B.forEach(function (b) { hiraku(b, true); });
    K.textContent = n + 'の作業を表示しています。';
  }
  F.concat([S]).forEach(function (x) { x.addEventListener('change', miseru); });
  /* スマホ：時期ごとに開く。はじめは、期末から数値の確定まで */
  function hiraku(b, k) { b.querySelector('.nt-g').classList.toggle('tojita', !k); var u = b.querySelector('.nt-g button'); if (u) u.setAttribute('aria-expanded', String(k)); }
  B.forEach(function (b, i) { var g = b.querySelector('.nt-gn'), u = d.createElement('button'); u.type = 'button'; u.setAttribute('aria-label', g.querySelector('h3').textContent + 'の作業を開く'); u.addEventListener('click', function () { hiraku(b, b.querySelector('.nt-g').classList.contains('tojita')); }); g.appendChild(u); });
  function kumi() { B.forEach(function (b, i) { hiraku(b, !sp.matches || i === 1); b.querySelector('.nt-g button').hidden = !sp.matches; }); }
  kumi(); sp.addEventListener('change', kumi);
  function tobu() { var m = /^#task-(\d+)$/.exec(location.hash); if (!m || !M[m[1]]) return; var r = M[m[1]]; if (r.hidden) { F[0].checked = true; S.value = ''; miseru(); } if (r._b === r.parentNode) hiraku(r._b, true); erabu(+m[1]); r.scrollIntoView({ block: 'center' }); }
  addEventListener('hashchange', tobu); T.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#task-"]'); if (a && a.hash === location.hash) setTimeout(tobu, 0); });
  var u = d.querySelector('[data-nt-utsusu]'), um = u.textContent; u.addEventListener('click', function () { KS.utsusu(utsu, km).then(function () { u.textContent = 'コピーしました'; }, function () { u.textContent = '選んだ状態にしました'; }).then(function () { setTimeout(function () { u.textContent = um; }, 2200); }); });
  miseru(); erabu(moto); tobu();
})();
