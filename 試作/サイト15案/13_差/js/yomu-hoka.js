/* 13　お知らせ・サイトマップ・404 */
(function () {
  'use strict';
  var d = document, KS = window.KS, Y = window.YOMU, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  function namae(a) { return (/([a-z0-9-]+)\.(?:html|pdf)/.exec(a.getAttribute('href') || '') || [])[1]; }

  /* お知らせ：読んだ記事のお知らせだけ、もう1つの光が重なって白い */
  var N = $$('.nw-g'); if (N.length) { var y = KS.yonda(); N.forEach(function (g, i) { var A = $$('dd a', g); if (A.length && A.every(function (a) { return y.indexOf(namae(a)) >= 0; })) setTimeout(function () { g.classList.add('yonda'); }, 500 + i * 60); }); }

  /* サイトマップ：触れたページと関係するページに、もう一方の光を当てる。名前で絞る */
  var S = d.querySelector('[data-sm]'); if (S) {
    var L = $$('li', S), t = null; var erabu = function (a) { clearTimeout(t); t = setTimeout(function () { var na = a && namae(a); if (!na) return L.forEach(function (l) { l.classList.remove('kan'); }); KS.kankei(na).then(function (K) { K = K.filter(function (n) { return !/^(services|about|journal|news)$/.test(n); }).slice(0, 6); L.forEach(function (l) { var n = namae(l.firstElementChild.tagName === 'A' ? l.firstElementChild : l.querySelector('a')); l.classList.toggle('kan', n !== na && K.indexOf(n) >= 0); }); }).catch(function () { /* 読めなければ、光を当てないだけ */ }); }, a ? 70 : 220); };
    S.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch') return; var a = e.target.closest('li a'); if (a) erabu(a); }); S.addEventListener('pointerleave', function () { erabu(null); });
    S.addEventListener('focusin', function (e) { var a = e.target.closest('li a'); if (a) erabu(a); }); S.addEventListener('focusout', function () { erabu(null); });
    var q = d.getElementById('sm-q'), ns = d.querySelector('.sm-nashi'), kana = function (s) { return String(s).normalize('NFKC').toLowerCase().replace(/[\u3041-\u3096]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) + 96); }).replace(/\s/g, ''); };
    q.addEventListener('input', function () { var k = kana(q.value), n = 0; L.forEach(function (l) { var m = !k || kana(l.textContent).indexOf(k) >= 0; l.hidden = !m; if (m) n++; }); $$('.sm-gun', S).forEach(function (g) { g.classList.toggle('kara', !$$('li:not([hidden])', g).length); }); ns.innerHTML = !k ? '' : n ? n + 'ページが当てはまります。' : '「' + Y.esc(q.value) + '」が名前に入ったページは、ありません。'; });
  }

  /* 404：2枚の光が寄って、文が読める。つかんで離せる。住所が近いページがあれば、その名前を出す */
  var y4 = d.querySelector('[data-y4]'); if (y4) {
    var b = Y.tsukamu(y4, innerWidth * .3); if (KS.ugoki()) { b.ni(.16); setTimeout(function () { b.he(0); }, 260); }
    var saki = (/([^/]+?)(?:\.html?)?\/?$/.exec(decodeURIComponent(location.pathname)) || [])[1], out = d.querySelector('.y4-chikai');
    var kyori = function (a, z) { var D = [], i, j; for (i = 0; i <= a.length; i++) { D[i] = [i]; for (j = 1; j <= z.length; j++) D[i][j] = i ? Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === z[j - 1] ? 0 : 1)) : j; } return D[a.length][z.length]; };
    if (saki && saki !== '404') fetch('data/sagasu.json').then(function (r) { return r.json(); }).then(function (P) { var c = P.filter(function (p) { return p.n !== '404' && p.n !== 'index'; }).map(function (p) { return [kyori(saki.toLowerCase(), p.n) / Math.max(saki.length, p.n.length), p]; }).sort(function (x, z) { return x[0] - z[0]; })[0]; if (c && c[0] < .45) out.innerHTML = '名前の近いページ：<a href="' + c[1].n + '.html">' + Y.esc(c[1].t) + '</a>'; }).catch(function () { /* 出さない */ });
  }
})();
