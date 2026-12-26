/* 13　読む側の動き。頭の光をつかむ／図の場が画面に入ったら光を合わせる／目次を場面にゆずる／前に読んだ所 */
(function () {
  'use strict';
  var d = document, KS = window.KS, KASANE = window.KASANE;
  var $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var YOMU = window.YOMU = {};

  /* 頭の絵：つかんで横にずらせる。離すと、もとの形に合う */
  YOMU.tsukamu = function (el, haba) {
    var t = null, b = KASANE.bane(0, function (x) { el.style.setProperty('--hanare', x.toFixed(4)); });
    el.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('a, button, input, select, [data-nigiru]')) return; var r = el.getBoundingClientRect(); t = { x: e.clientX, x0: b.x, m: e.clientX > r.left + r.width / 2 ? 1 : -1, id: e.pointerId, u: 0 }; });
    el.addEventListener('pointermove', function (e) { if (!t || e.pointerId !== t.id) return; var dx = e.clientX - t.x; if (!t.u && Math.abs(dx) < 5) return; if (!t.u) { t.u = 1; try { el.setPointerCapture(e.pointerId); } catch (er) { /* 取れなくても動く */ } el.setAttribute('data-tsukami', ''); } var x = t.x0 + dx * t.m / (haba || 220); b.ni(Math.max(-1.1, Math.min(1.1, x))); });
    function hanasu(e) { if (!t || e.pointerId !== t.id) return; t = null; el.removeAttribute('data-tsukami'); b.he(0); }
    el.addEventListener('pointerup', hanasu); el.addEventListener('pointercancel', hanasu); return b;
  };
  $$('.ya-zu[data-tsukamu]').forEach(function (x) { YOMU.tsukamu(x); });

  /* 道具の枠：結果を白い所に出し、写す・相談に渡す。題が変わったときだけ、ふちの光が寄る */
  YOMU.esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  // 日付・数と単位は、途中で折らない
  var TANI = /第\d+(?:-\d+)?(?:条|項|号)|N-\d期|\d{4}年\d{1,2}月(?:\d{1,2}日|期)?|\d{1,2}月\d{1,2}日(?:（.）)?|約?\d[\d,.]*(?:年|か月|月|日間|日|社|件|％|%|つ|回|億円|万円|円)/g;
  YOMU.ori = function (h) { return h.split(/(<[^>]*>)/).map(function (x, i) { return i % 2 ? x : x.replace(TANI, '<h-n>$&</h-n>'); }).join(''); };
  YOMU.dogu = function (id) {
    var el = d.getElementById(id), K = $('.dg-kekka', el), bun = $('.dg-bun', el), u = $('[data-utsusu]', el), so = $('[data-soudan-dogu]', el), moto = u.textContent, utsu = '', mae = null;
    u.addEventListener('click', function () { KS.utsusu(utsu || bun.innerText.replace(/\n{2,}/g, '\n'), bun).then(function () { u.textContent = 'コピーしました'; }, function () { u.textContent = '選んだ状態にしました'; }).then(function () { setTimeout(function () { u.textContent = moto; }, 2200); }); });
    return { el: el, dasu: function (html, soudan, utsushi, shurui) {
      html = YOMU.ori(html); if (bun.innerHTML !== html) bun.innerHTML = html; so.setAttribute('data-okuru', soudan); utsu = utsushi || '';
      if (mae !== null && mae !== shurui && KS.ugoki()) { K.classList.remove('kawatta'); void K.offsetWidth; K.classList.add('kawatta'); } mae = shurui === undefined ? '' : shurui;
    } };
  };
  YOMU.hi = function (s) { var a = String(s).split('-').map(Number); return a[1] + '月' + a[2] + '日'; };
  YOMU.nichi = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); };
  YOMU.tasu = function (s, n) { return new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10); };

  /* 図の場：光のある所が画面に入ったら、2つの光が合う（1か所ずつ）。一気に下まで送ったときは、通りすぎた所も合わせておく */
  if ('IntersectionObserver' in window && KS.ugoki()) {
    var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.toggle('mada', false); } }); }, { rootMargin: '200000px 0px -24% 0px' });
    $$('[data-awaseru] .hk, [data-awaseru] .hl').map(function (x) { return x.classList.contains('hl') ? x : x.parentNode; }).filter(function (x, i, A) { return A.indexOf(x) === i && x.getBoundingClientRect().top > innerHeight * .76; }).forEach(function (x) { x.classList.add('mada'); io.observe(x); });
  }

  /* 目次：図の場が横いっぱいに来ている間は、ゆずって消える */
  var M = $('.y-hon > .d-mokuji'), Z = $$('.y-hon > .y-ba, .y-hon > .hiro');
  if (M && Z.length && !$('.y-yk')) KS.yomi(function () { var r = M.getBoundingClientRect(), k = innerWidth >= 1000 && Z.some(function (z) { var q = z.getBoundingClientRect(); return q.top < r.bottom + 56 && q.bottom > r.top - 24; }); if (k !== M.classList.contains('kakure')) { M.classList.toggle('kakure', k); M.inert = k; } });

  /* 紙に出すとき：同じ組の開閉は、1つ開くとほかが閉じる。先に組の名前を外してから、全部開く */
  var KU = $$('details[name]').map(function (x) { return [x, x.getAttribute('name')]; });
  addEventListener('beforeprint', function () { KU.forEach(function (k) { k[2] = k[0].open; k[0].removeAttribute('name'); }); }, true);
  addEventListener('afterprint', function () { setTimeout(function () { KU.forEach(function (k) { k[0].open = k[2]; k[0].setAttribute('name', k[1]); }); }, 0); });

  /* ページ内検索：開く前に、閉じた答えの中も探せる形にする（見つかると、その答えが開く） */
  function sagasu() { d.documentElement.classList.add('y-sagasu'); }
  addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && /^[fg]$/i.test(e.key) || e.key === 'F3') sagasu(); }, true); addEventListener('blur', sagasu);

  /* 前に読んだ所：とちゅうで閉じたページには、戻る1行を出す */
  var Y = $('.y-hon[data-yomu]'), na = d.documentElement.getAttribute('data-p'); if (Y) {
    var D = KS.dasu('doko') || {}, A = $$('[data-setsu][id]', Y), e = !location.hash && A.filter(function (x, i) { return i > 0 && i < A.length - 1 && x.id === D[na]; })[0], h = e && e.querySelector('h2');
    if (h) { var a = d.createElement('a'), t = M && $('a[href="#' + e.id + '"]', M); a.className = 'shizuka ya-mae'; a.href = '#' + e.id; a.textContent = '前に読んだ所へ：' + h.textContent.replace(/^\s*\d+\.?\s*/, ''); $('.ya-ue').appendChild(a); if (t) t.insertAdjacentHTML('beforeend', '<small class="mk-mae">前に読んだ所</small>'); }
    KS.yomi(function (y) { if (y.id && y.id !== D[na]) { D[na] = y.id; KS.shimau('doko', D); } });
  }
})();

/* 代表ノートの一覧：触れた1組へ、2つの光が差し込んで重なる。スマホでは、画面の真ん中に来た1組 */
(function () {
  'use strict';
  var J = document.querySelector('.jn'); if (!J) return;
  var A = [].slice.call(J.querySelectorAll('.jn-a')), KS = window.KS, ima = null, y = window.KASANE.bane(0, function (x) { J.style.setProperty('--jy', x.toFixed(2) + 'px'); }, { kata: 210, buru: 27 });
  function oku(a) { return a.getBoundingClientRect().top - J.getBoundingClientRect().top; }
  function erabu(a, sugu) { if (!a) return; if (a !== ima) { if (ima) ima.parentNode.removeAttribute('data-ima'); ima = a; a.parentNode.setAttribute('data-ima', ''); } J.style.setProperty('--jh', a.offsetHeight + 'px'); if (sugu) y.ni(oku(a)); else y.he(oku(a)); }
  A.forEach(function (a) { a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') erabu(a); }); a.addEventListener('focus', function () { erabu(a); }); });
  function hakaru() { A.forEach(function (a) { var s = a.querySelector('.jn-s'); a.parentNode.style.setProperty('--s', (s.offsetTop + s.offsetHeight) + 'px'); }); erabu(ima, true); }   // 場面の字の下の端で、2つの光を分ける
  ima = innerWidth >= 1000 && J.querySelector('[data-hajime]') || A[0]; ima.parentNode.setAttribute('data-ima', ''); hakaru();
  addEventListener('resize', hakaru);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(hakaru);
  KS.yomi(function () { if (innerWidth >= 1000) return; var m = innerHeight * .46, best = null, k = 1e9; A.forEach(function (a) { var r = a.getBoundingClientRect(), q = Math.abs((r.top + r.bottom) / 2 - m); if (q < k) { k = q; best = a; } }); erabu(scrollY > 40 ? best : A[0], true); });
})();
