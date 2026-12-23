/* 13　J-SOXの現状診断：自社にも当てはまる課題に印。印の付いた課題だけ、2つの光が重なる */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, L = [].slice.call(d.querySelectorAll('.kd-g')); if (!L.length) return;
  var I = [].slice.call(d.querySelectorAll('.kt-i')), K = d.querySelector('.nt-kazu'), F = [].slice.call(d.querySelectorAll('input[name="kd"]')), A = d.querySelector('[data-kd-mina]'), dg = Y.dogu('jisha');
  function in_(li) { return li.classList.contains('in'); }
  function no(li) { return li.getAttribute('data-no'); }
  function kaku() {
    var S = L.filter(in_), N = S.map(no), T = [].map.call(d.querySelectorAll('.kt > li'), function (m) { return [m.querySelector('h3').textContent, [].slice.call(m.querySelectorAll('.kt-i')).filter(function (i) { var n = no(i); return !n || N.indexOf(n) >= 0; }).map(function (i) { return i.querySelector('p').textContent.trim(); })]; });
    I.forEach(function (i) { var n = no(i); i.classList.toggle('in', !n || N.indexOf(n) >= 0); });
    K.textContent = S.length ? S.length + 'つに印が付いています。' : '印は付いていません。'; A.textContent = S.length ? '印をすべて外す' : '8つすべてに印を付ける';
    dg.dasu(S.length ? '<p class="dg-dai2">印の付いた課題は、<b class="su">' + S.length + 'つ</b>です。</p><ol>' + T.filter(function (t) { return t[1].length; }).map(function (t) { return '<li><span>' + t[0] + '</span><span>' + t[1].join('<br>') + '</span></li>'; }).join('') + '</ol>' : '<p class="dg-dai2">印の付いた課題はありません。</p><p>課題の一覧で、自社にも当てはまるものに印を付けます。</p>',
      'J-SOXの現状診断の見本を読みました。' + (S.length ? '当社にも当てはまりそうな課題は、' + S.map(function (li) { return li.querySelector('.kd-q strong').textContent + '（' + li.querySelector('.kd-q > span').textContent + '）'; }).join('、') + 'です。' : ''),
      T.map(function (t) { return t[0] + '\n' + t[1].map(function (x) { return '・' + x; }).join('\n'); }).join('\n') + '\n\n' + S.map(function (li) { var D = li.querySelectorAll('dd'); return 'No.' + no(li) + '　' + li.querySelector('.kd-q strong').textContent + '\n対応方針：' + D[2].textContent + '\n目安：' + D[3].textContent; }).join('\n\n'), N.join());
  }
  function shirusu(li, k) { li.classList.toggle('in', k); li.querySelector('.kd-in').setAttribute('aria-pressed', String(k)); }
  L.forEach(function (li) { li.querySelector('.kd-in').addEventListener('click', function () { shirusu(li, !in_(li)); kaku(); }); });
  A.addEventListener('click', function () { var k = !L.some(in_); L.forEach(function (li) { shirusu(li, k); }); kaku(); });
  F.forEach(function (f) { f.addEventListener('change', function () { L.forEach(function (li) { li.hidden = !!f.value && li.getAttribute('data-level') !== f.value; }); }); });
  addEventListener('hashchange', function () { var e = d.querySelector(location.hash.indexOf('#issue-') === 0 ? location.hash : '#__'); if (e && e.hidden) { F[0].checked = true; L.forEach(function (li) { li.hidden = false; }); e.scrollIntoView(); } if (e) e.querySelector('details').open = true; });
  if (/^#issue-\d$/.test(location.hash)) d.querySelector(location.hash + ' details').open = true;
  kaku();
})();
