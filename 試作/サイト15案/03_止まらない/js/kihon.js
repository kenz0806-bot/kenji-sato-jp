/* 案03 止まらない。 全ページの動き。使い方は kata/kimari.md。外に出すのは window.A3 だけ */
(function () {
  'use strict';
  var d = document, h = d.documentElement, KS = window.KS, NS = 'http://www.w3.org/2000/svg';
  var koko = h.getAttribute('data-p'), ue = $('.o-ue'), semai = matchMedia('(max-width:1024px)');
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function ugoki() { return KS.ugoki() && !h.classList.contains('inai'); }
  function svg(vb, kls, naka) { var s = d.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', kls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.innerHTML = naka; return s; }

  /* ── 字：A3.ji('信')。人（.mj-m）とほかの画（.mj-r）は別の use */
  var YANE = '合全会傘今企倉', NAKA = '内人';
  function ji(c, kls) { var x = c.codePointAt(0).toString(16); return svg('0 0 1000 1000', 'mj mj-' + (YANE.indexOf(c) >= 0 ? 'yane' : NAKA.indexOf(c) >= 0 ? 'naka' : 'hen') + (kls ? ' ' + kls : ''), (c === '人' ? '' : '<use class="mj-r" href="img/ji.svg#r' + x + '"/>') + ('藤司'.indexOf(c) >= 0 ? '' : '<use class="mj-m" href="img/ji.svg#m' + x + '"/>')); }
  /* そのページの字：A3.jiP('close-faster')。メニューの壁から写す */
  function jiP(na, kls) { var s = $('.o-m-kabe a[data-p="' + na + '"] svg'); if (!s) return null; s = s.cloneNode(true); if (kls) kls.split(' ').forEach(function (k) { s.classList.add(k); }); return s; }

  /* ── 歩く人：var n = A3.nin(); 置く(n.el); n.aruku(進んだ量); 止まったら n.tatsu() */
  var NANAME = 'M222 29l137 43q-32 85-76 172t-95.5 165t-106.5 136q-6-18-19.5-47t-29-58.5t-27.5-47.5q43-44 83.5-102t75-125t58.5-136Z', TATE = 'M130 316l138-138v796h-138Z';
  function nin(kls) {
    var s = svg('0 0 364 1000', 'nin' + (kls ? ' ' + kls : ''), '<g><path d="' + NANAME + '"/><path d="' + TATE + '"/><path d="' + TATE + '"/></g>'), g = s.firstChild, k = g.childNodes, ph = 0;
    return { el: s, aruku: function (v) { ph += v; var a = Math.sin(ph) * 33, m = v < 0 ? -1 : 1; k[0].setAttribute('transform', 'rotate(' + (-a * .22) + ' 220 300)'); k[1].setAttribute('transform', 'rotate(' + a + ' 199 260)'); k[2].setAttribute('transform', 'rotate(' + -a + ' 199 260)'); g.setAttribute('transform', 'translate(0 ' + -Math.abs(Math.sin(ph)) * 55 + ') rotate(' + 7 * m + ' 199 965)'); }, tatsu: function () { g.removeAttribute('transform'); for (var i = 0; i < 3; i++) k[i].removeAttribute('transform'); } };
  }

  /* ── 見えたら1度だけ：A3.mieta(要素, すること)。何もしなければ .matsu を外す（.matsu＝人がまだ来ていない） */
  var mi = new IntersectionObserver(function (E) { E.forEach(function (e) { if (!e.isIntersecting) return; mi.unobserve(e.target); var f = e.target.__mieta || []; e.target.__mieta = null; f.forEach(function (g) { g(e.target); }); }); }, { rootMargin: '0px 0px -22% 0px' });
  function mieta(el, f) { (el.__mieta = el.__mieta || []).push(f || function (x) { x.classList.remove('matsu'); }); mi.observe(el); }
  function matsu(el, moto) { if (!KS.ugoki()) return el; el.classList.add('matsu'); mieta(moto || el, function () { el.classList.remove('matsu'); }); return el; }

  /* ── 段：ol の各段に字を置く。段が進むと画が増え、最後の段で人が来る。A3.dan(ol) はそのページの字、A3.dan(ol,{r:[…],m:[…],k:'hen'}) は好きな字 */
  function kakuAtama() { var s = $('.ichiji svg'); return s ? { r: $$('.ij-r path', s).map(function (p) { return p.getAttribute('d'); }), m: $$('.ij-m path:not(.ij-t2)', s).map(function (p) { return p.getAttribute('d'); }), k: s.parentNode.classList.contains('ichiji-hen') ? 'hen' : 'yane' } : null; }
  function dan(ol, J) {
    J = J || kakuAtama(); if (!J) return; var L = $$(':scope>li', ol), n = L.length, R = J.r.length; if (n < 2) return;
    ol.classList.add('tsumu');
    L.forEach(function (li, i) {
      var owari = i === n - 1, tarinai = R < n - 1, kazu = owari || tarinai ? R : Math.max(1, Math.round(R * (i + 1) / n)), w = owari || !tarinai ? 1 : (i + 1) / n;
      var s = svg('0 0 1000 1000', 'mk mk-' + J.k + ' b-dan-ji' + (owari ? ' mk-tatsu' : ''), '<g class="mk-r"' + (w < 1 ? ' style="clip-path:inset(0 0 ' + Math.round((1 - w) * 100) + '% 0)"' : '') + '>' + J.r.slice(0, kazu).map(function (p) { return '<path d="' + p + '"/>'; }).join('') + '</g>' + (owari ? '<g class="mk-m">' + J.m.map(function (p) { return '<path d="' + p + '"/>'; }).join('') + '</g>' : ''));
      li.insertBefore(s, li.firstChild); if (owari) matsu(li, s);
    });
  }

  /* ── そろうと立つ字（道具の応え）：var s = A3.soroi(置く所); s.ikutsu(2, 3)＝3つのうち2つ。全部そろうと、人が来る。s.awanai(true)＝合わない姿 */
  function soroi(oku, J) {
    J = J || kakuAtama(); if (!J) return null;
    var P = function (p) { return '<path d="' + p + '"/>'; }, mae = 0, s = svg('0 0 1000 1000', 'mk soroi mada mk-' + J.k, '<g class="mk-s">' + J.r.map(P).join('') + '</g><g class="mk-r">' + J.r.map(P).join('') + '</g><g class="mk-m">' + J.m.map(P).join('') + '</g>'), K = $$('.mk-r path', s);
    function ikutsu(n, zen) { var k = n >= zen ? K.length : Math.floor(K.length * n / zen); K.forEach(function (p, i) { p.style.transitionDelay = ugoki() ? Math.max(0, i - mae) * 28 + 'ms' : ''; p.classList.toggle('sen', i >= k); }); mae = k; s.classList.toggle('mada', n < zen); s.classList.remove('awanai'); }
    ikutsu(0, 1); oku.appendChild(s);
    return { el: s, ikutsu: ikutsu, awanai: function (on) { s.classList.toggle('awanai', on !== false); s.classList.toggle('mada', on !== false); } };
  }

  window.A3 = { soroi: soroi, ji: ji, jiP: jiP, nin: nin, mieta: mieta, matsu: matsu, dan: dan, ugoki: ugoki, fomu: {} };

  /* ── 頭：読み進むと縮み（狭い画面では隠れ）、戻ると出る。色は、下の壁に合わせる */
  var iro = $('meta[name="theme-color"]'), y0 = scrollY, kuroi = $$('[data-tone=kuro]'), atama = $('.d-atama'), kuroAtama = atama && /^(auditor|outside-auditor|candidate)$/.test(koko);
  function miru() {
    var y = scrollY, dy = y - y0; h.classList.toggle('chijimu', y > 90);
    if (Math.abs(dy) > 8) { h.classList.toggle('shita', dy > 0 && y > innerHeight * .5); y0 = y; }
    if (koko === 'index') return;
    var t = ue.offsetHeight * .6, k = kuroAtama && atama.getBoundingClientRect().bottom > t; if (!k) k = kuroi.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= t && r.bottom > t; });
    k = k ? 'kuro' : 'shiro'; if (h.getAttribute('data-ue') !== k) { h.setAttribute('data-ue', k); if (iro) iro.content = k === 'kuro' ? '#0a0a0b' : '#ffffff'; }     // 端末の枠の色も、壁に合わせる
  }
  addEventListener('scroll', miru, { passive: true }); addEventListener('resize', function () { miru(); if (window.__seki) __seki(); }); miru();
  if (koko === 'index') setTimeout(function () { h.classList.add('o-deru'); }, 6000);                       // 最初の場面が進まない端末でも、頭は出す

  /* ── メニュー：36字の壁。左の18人は左から、右の18人は右から入る */
  var menyu = $('#menyu'), bt = $('.o-hiraku'), kabe = $('.o-m-kabe'), daiji = $('.o-m-dai'), ran = $('#saga'), kekka = $('#kekka');
  var soto = [$('main'), $('.o-ashi'), $('.skip')].filter(Boolean);
  function kabeDai(a) { $$('.sawaru', kabe).forEach(function (x) { x.classList.remove('sawaru'); }); var k = a && $('a[data-p="' + a.getAttribute('data-p') + '"]', kabe); if (k) k.classList.add('sawaru'); k = k || $('a[aria-current]', kabe); daiji.textContent = k ? k.getAttribute('data-dai') : ''; }
  function hiraku(on, mado) {
    if (on === h.classList.contains('hiraku')) { if (mado) mado.focus(); return; }
    h.classList.toggle('hiraku', on); bt.setAttribute('aria-expanded', String(on)); bt.textContent = on ? 'とじる' : 'メニュー'; soto.forEach(function (x) { x.inert = on; });
    if (on) {
      mokujiTojiru(); kabeDai(null); if (mado) mado.focus();
      var L = $$('li', kabe); if (ugoki() && L[0].offsetParent) { var T = L[0].offsetTop, retsu = L.filter(function (x) { return x.offsetTop === T; }).length || 12; L.forEach(function (li, i) { var m = $('.mj-m', li), c = i % retsu, hidari = c < retsu / 2, o = hidari ? retsu / 2 - 1 - c : c - retsu / 2; if (m && m.animate) m.animate([{ translate: (hidari ? -1 : 1) * 1500 + 'px 0', opacity: 0 }, { opacity: 1, offset: .3 }, { translate: '0 0', opacity: 1 }], { duration: 450, delay: 90 + o * 28 + Math.floor(i / retsu) * 40, easing: 'cubic-bezier(.2,1.3,.35,1)', fill: 'backwards' }); }); }
    } else { ran.value = ''; sagasu(); bt.focus({ preventScroll: true }); }
  }
  bt.addEventListener('click', function () { hiraku(!h.classList.contains('hiraku')); });
  ['pointerover', 'focusin'].forEach(function (n) { menyu.addEventListener(n, function (e) { var a = e.target.closest('a[data-p]'); kabeDai(a); }); });
  menyu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname) hiraku(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (h.classList.contains('mokuji-hiraku')) mokujiTojiru(true); else if (h.classList.contains('hiraku')) { if (ran.value) { ran.value = ''; sagasu(); ran.focus(); } else hiraku(false); } }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((d.activeElement || {}).tagName || '')) { e.preventDefault(); hiraku(true, ran); }
  });

  /* ほかのページから戻って来たとき（前の姿のまま出てくる）は、開いていたものを閉じておく */
  addEventListener('pageshow', function (e) { if (!e.persisted) return; h.classList.remove('inai', 'mokuji-hiraku'); if (h.classList.contains('hiraku')) hiraku(false); });

  /* ── 探す：見つけたページの字が、左に立つ */
  var mz = 0, ban = 0, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function sagasu() {
    var q = ran.value.trim(), b = ++ban; menyu.classList.toggle('sagashi', !!q); kekka.hidden = !q; if (!q) { $('ul', kekka).textContent = ''; $('p', kekka).textContent = ''; return; }
    KS.sagasu(q, 20).then(function (R) {
      if (b !== ban) return; $('p', kekka).textContent = R.length ? '「' + q + '」が見つかった所　' + R.length + '件' : '「' + q + '」は見つかりませんでした。言葉を短くすると、見つかることがあります。';
      if (!R.length) menyu.classList.remove('sagashi');                                          // 0件なら、下に全部の題を出しておく
      var ul = $('ul', kekka); ul.textContent = '';
      R.forEach(function (r) { var li = d.createElement('li'), s = jiP(r.na); li.innerHTML = '<a href="' + esc(r.href) + '" data-p="' + esc(r.na) + '"><b>' + esc(r.dai) + '</b>' + (r.setsu && r.setsu !== r.dai ? '<i>' + esc(r.setsu) + '</i>' : '') + (r.nuki ? '<small>' + esc(r.nuki) + '</small>' : '') + '</a>'; if (s) li.firstChild.insertBefore(s, li.firstChild.firstChild); ul.appendChild(li); });
    }).catch(function () { if (b === ban) $('p', kekka).textContent = 'いまは探せませんでした。下の一覧からお選びください。', menyu.classList.remove('sagashi'); });
  }
  ran.addEventListener('input', function () { clearTimeout(mz); mz = setTimeout(sagasu, 140); });
  $('.o-m-saga').addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', kekka); if (a) a.click(); });

  /* ── 読み進み：広い画面は目次の横を、狭い画面は帯の線の上を、赤い人が読む速さで歩く */
  var mk = $('[data-mokuji]'), obi = null;
  function mokujiTojiru(modosu) { if (!obi || !h.classList.contains('mokuji-hiraku')) return; h.classList.remove('mokuji-hiraku'); obi.setAttribute('aria-expanded', 'false'); $('b', obi).textContent = '目次'; if (modosu) obi.focus(); }
  if (mk && koko !== 'index' && mk.querySelectorAll('a').length > 1) (function () {
    var L = $$('a[href^="#"]', mk), n1 = nin(), n2 = nin(), hon = $('[data-yomu]') || $('main'), a1 = 0, a2 = 0, m1 = 0, m2 = 0, iku = 0;
    mk.appendChild(n1.el); if (!mk.id) mk.id = 'mokuji';
    obi = d.createElement('button'); obi.type = 'button'; obi.className = 'o-ima'; obi.setAttribute('aria-expanded', 'false'); obi.setAttribute('aria-controls', mk.id); obi.innerHTML = '<b>目次</b><span></span>'; obi.appendChild(n2.el); ue.appendChild(obi);
    obi.addEventListener('click', function () { if (h.classList.contains('mokuji-hiraku')) return mokujiTojiru(); h.classList.add('mokuji-hiraku'); obi.setAttribute('aria-expanded', 'true'); $('b', obi).textContent = '閉じる'; });
    mk.addEventListener('click', function (e) { if (e.target.closest('a')) mokujiTojiru(); });
    function oku() { n1.el.style.setProperty('--wy', a1.toFixed(1) + 'px'); n2.el.style.translate = a2.toFixed(1) + 'px 0'; }
    function koma() {
      var u = m1 - a1, v = m2 - a2; if (h.classList.contains('inai')) { iku = 0; return; }
      if (Math.abs(u) < .4 && Math.abs(v) < .4) { a1 = m1; a2 = m2; oku(); n1.tatsu(); n2.tatsu(); iku = 0; return; }
      var p = Math.max(-9, Math.min(9, u * .14)), q = Math.max(-14, Math.min(14, v * .14)); a1 += p; a2 += q; n1.aruku(p * .16 + (p < 0 ? -.05 : .05)); n2.aruku(q * .16 + (q < 0 ? -.05 : .05)); oku(); iku = requestAnimationFrame(koma);
    }
    KS.yomi(function (o) {
      var i = -1; L.forEach(function (a, k) { if (decodeURIComponent(a.hash.slice(1)) === o.id) i = k; });
      var f = 0, s = o.setsu, r = s && s.getBoundingClientRect(); if (r && r.height) f = Math.min(1, Math.max(0, (innerHeight * .38 - r.top) / r.height));
      if (i < 0) m1 = L[0] ? L[0].offsetTop - 14 : 0; else { var y1 = L[i].offsetTop - 14, y2 = L[i + 1] ? L[i + 1].offsetTop - 14 : y1 + L[i].offsetHeight * .5; m1 = y1 + (y2 - y1) * f; }
      var W = innerWidth, pad = parseFloat(getComputedStyle(ue).paddingLeft); m2 = W * .66 + o.wariai * (W * .34 - pad - 11);
      if (i >= 0) $('span', obi).textContent = L[i].textContent;
      var R = hon.getBoundingClientRect(); h.classList.toggle('yomichu', semai.matches && i >= 0 && R.top < innerHeight * .3 && R.bottom > innerHeight * .4);
      if (!KS.ugoki()) { a1 = m1; a2 = m2; oku(); } else if (!iku) iku = requestAnimationFrame(koma);
    });
  })();

  /* ── 質問：「何」の人が、開くと答えの側へ走る */
  $$('.r-qa .t').forEach(function (t) {
    var s = $('summary', t), j = ji('何', 'toi-ji'), m; s.insertBefore(j, s.firstChild); m = $('.mj-m', j);
    function hakaru() { var z = j.getBoundingClientRect().width || 44; j.style.setProperty('--ky', Math.round((s.offsetHeight - parseFloat(getComputedStyle(j).top) + 2) / z * 1000) + 'px'); }
    s.addEventListener('click', hakaru); t.addEventListener('toggle', hakaru); if (t.open) hakaru();
  });

  /* ── 段：いちばん大事な手順ひとつにだけ、そのページの字を積む */
  (function () { var k = $$('.b-danzu.r-dankai,.b-dantai.r-dankai,.b-danzu.r-map,.b-dantai.r-map,.b-danzu.r-flow,.b-dantai.r-flow').filter(function (x) { return !x.closest('details') && !x.closest('[data-jibun]'); })[0]; if (!k) return; var o = $$('.b-dan', k).sort(function (a, b) { return b.children.length - a.children.length; })[0]; if (o && o.children.length > 2) dan(o); })();

  /* ── このページの住所を写す（事務所案内・候補者） */
  (function () {
    var b = $('#copyOffice'), sho = $('link[rel="canonical"]'); if (!b || !sho) return;
    var p = $('#officeStatus') || d.createElement('p'); if (p.tagName !== 'P') { var q = d.createElement('p'); q.id = p.id; p.remove(); p = q; }
    p.className = 'o-utsushita'; p.setAttribute('role', 'status'); b.closest('ul').after(p); b.hidden = false;
    b.addEventListener('click', function () { p.textContent = ''; KS.utsusu(sho.href).then(function () { p.textContent = 'このページのURLをコピーしました。'; }, function () { p.textContent = '次のURLを選んでコピーしてください。' + sho.href; }); });
  })();

  /* ── 終わり：相談の「伺」と、次のページの1字 */
  $$('.d-cta').forEach(function (c) { if (c.hasAttribute('data-jibun')) return; var j = ji('伺'); c.appendChild(j); matsu(j, c); });
  $$('.d-tsugi a[data-p]').forEach(function (a) { if (a.hasAttribute('data-jibun')) return; var j = jiP(a.getAttribute('data-p')); if (!j) return; a.appendChild(j); mieta(a, function () { j.classList.add('mieta'); }); });
  var ashi = $('.o-a-dai'); if (ashi) matsu(ashi);

  /* ── お問い合わせ：書き始めると、待っていた人が字に戻る。A3.fomu の5つの受け口は、あとから差し替えてよい */
  var form = $('#askForm');
  if (form) {
    var n3 = nin(), hashi = 0; form.appendChild(n3.el);
    var yoru = function (r) { if (!r) return; n3.el.style.setProperty('--fy', r.offsetTop + 'px'); if (!ugoki()) return; cancelAnimationFrame(hashi); var t0 = performance.now(); (function k(t) { if (t - t0 > 430) return n3.tatsu(); n3.aruku(.32); hashi = requestAnimationFrame(k); })(t0); };
    yoru($('.f-ran', form)); form.addEventListener('focusin', function (e) { yoru(e.target.closest('.f-ran')); });
    // 送っている間：人は字を離れ、押した札の中を、届くまで走る
    var osu = $('.f-okuru', form), osuNaka = osu ? osu.innerHTML : '', hashi2 = 0;
    var okurichuu = function (on) {
      h.classList.toggle('okutteiru', on); cancelAnimationFrame(hashi2); if (on) osu.textContent = '送信しています'; else osu.innerHTML = osuNaka;
      if (on && KS.ugoki()) { var n4 = nin(), W = osu.offsetWidth * .36, x = -24, t0 = performance.now(); osu.appendChild(n4.el); (function k(t) { var dt = Math.min(50, Math.max(0, t - t0)); t0 = t; x += dt * .21; if (x > W + 6) x = -24; n4.el.style.translate = x.toFixed(1) + 'px 0'; n4.aruku(dt * .018); hashi2 = requestAnimationFrame(k); })(t0); }
      uke('okurichuu')(on);
    };
    var uke = function (na) { return function () { return A3.fomu[na] ? A3.fomu[na].apply(null, arguments) : undefined; }; };
    KS.fomu(form, { kawatta: function (s) { h.classList.toggle('kaita', s.nagasa > 0); uke('kawatta')(s); }, machigai: function (el, m) { yoru(el.closest('.f-ran')); uke('machigai')(el, m); }, naotta: uke('naotta'), haitta: uke('haitta'), okurichuu: okurichuu, okurenai: function (t, el) { h.classList.remove('kaita'); if (el) yoru(el.closest('.f-ran')); uke('okurenai')(t, el); }, okutta: function (v) { h.classList.add('kaita'); return uke('okutta')(v); } });
  }

  /* ── 題のしるし：そのページの1字。人がいないあいだは、しるしにも人がいない */
  var link = $('link[rel~="icon"]'), kaku = kakuAtama(), imaIru = null;
  function shirushi(iru) { if (!link || !kaku || iru === imaIru) return; imaIru = iru; link.href = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 1120 1120"><path fill="' + (kuroAtama ? '#0a0a0b' : '#fff') + '" d="M-60-60h1120v1120h-1120z"/><path fill="' + (kuroAtama ? '#fff' : '#0a0a0b') + '" d="' + kaku.r.join('') + '"/>' + (iru ? '<path fill="#dc1f26" d="' + kaku.m.join('') + '"/>' : '') + '</svg>'); }
  if (kaku) { shirushi(koko !== '404' && koko !== 'contact'); new MutationObserver(function () { var c = h.classList; shirushi(koko === '404' ? c.contains('modotta') : !c.contains('inai') && (koko !== 'contact' || c.contains('kaita') && !c.contains('okutteiru'))); }).observe(h, { attributes: true, attributeFilter: ['class'] }); }

  /* ── 見つからないページ：人がいない。字を押すと、走って戻る */
  if (koko === '404') { var iru = function () { h.classList.add('modotta'); }; d.addEventListener('pointerdown', function (e) { if (uchi(e)) iru(); }); }

  /* ── 長く押すと、人がいなくなり、画面のどこも動かなくなる。離すと戻る */
  function uchi(e) { var s = $('.ichiji svg'); if (!s || e.target.closest('a,button,input,textarea,label,summary,.o-ue,.o-menyu')) return false; var r = s.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
  if (koko !== 'index' && koko !== '404') {
    var oshi = 0, itsu = 0, x1 = 0, y1 = 0;
    var kieru = function (on) { clearTimeout(oshi); if (on) { itsu = performance.now(); h.classList.add('inai'); } else if (h.classList.contains('inai')) setTimeout(function () { h.classList.remove('inai'); }, Math.max(0, 500 - (performance.now() - itsu))); };
    d.addEventListener('pointerdown', function (e) { if (e.button || !KS.ugoki() || !uchi(e) || String(getSelection())) return; x1 = e.clientX; y1 = e.clientY; clearTimeout(oshi); oshi = setTimeout(function () { kieru(true); }, 260); });
    d.addEventListener('pointermove', function (e) { if (Math.hypot(e.clientX - x1, e.clientY - y1) > 12 && !h.classList.contains('inai')) clearTimeout(oshi); }, { passive: true });
    ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { addEventListener(n, function () { kieru(false); }); });
  }
})();
