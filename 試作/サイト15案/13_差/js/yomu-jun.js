/* 13　子会社：印を付けた会社の光が、確かめる順の場所へ動く。動かない会社だけ、2つの光が重なる */
(function () {
  'use strict';
  var d = document, Y = window.YOMU, el = d.getElementById('jun'); if (!el) return;
  var J = el.querySelector('.j8'), D = JSON.parse(J.getAttribute('data-j8')), E = J.querySelector('.j8-e'), M = [].slice.call(E.querySelectorAll('.hk.m')), B = [].slice.call(E.querySelectorAll('b')), sen = E.querySelector('path'), C = [].slice.call(J.querySelectorAll('input')), dg = Y.dogu('jun');
  var hajime = B.map(function (b) { return +b.getAttribute('data-k'); }), X = []; hajime.forEach(function (k, i) { X[k] = i; });
  function sen1() { sen.setAttribute('d', X.map(function (x, k) { return 'M' + (k * 100 + 50) + ' 0L' + (x * 100 + 50).toFixed(1) + ' 100'; }).join('')); }
  var V = X.map(function (x, k) { var i = hajime.indexOf(k); return window.KASANE.bane(x, function (v) { X[k] = v; M[i].style.setProperty('--i', v.toFixed(4)); B[i].style.setProperty('--i', v.toFixed(4)); sen1(); }, { kata: 95, buru: 17 }); });
  function kaku() {
    var ji = D.na.map(function (_, x) { return C.filter(function (c) { return +c.getAttribute('data-x') === x && c.checked; }).map(function (c) { return D.ji[+c.getAttribute('data-y')]; }); });
    var jun = [0].concat(D.na.map(function (_, i) { return i; }).slice(1).filter(function (i) { return ji[i].length; }), D.na.map(function (_, i) { return i; }).slice(1).filter(function (i) { return !ji[i].length; }));
    jun.forEach(function (k, i) { V[k].he(i); });
    var R = ji.map(function (j, k) { return j.length ? '<p>' + D.na[k] + '　' + j.join('、') + '</p>' : ''; }).join(''), na = jun.map(function (k) { return D.na[k]; }).join('、');
    dg.dasu('<p class="dg-dai2">確かめる順は、<b>' + na + '</b>です。</p>' + (R || '<p>印がないので、規模の順のままです。</p>') + '<p>子会社と一緒に確かめるのは、' + D.km.join('、') + 'の5項目です。</p>', '子会社を確かめる順番と、確かめる項目を相談したいです。', '', na);
  }
  C.forEach(function (c) { c.addEventListener('change', kaku); }); kaku();
})();
