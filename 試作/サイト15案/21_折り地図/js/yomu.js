/* 読む側の16ページ。頭の紙は、休んでいるときから少しひらいていて（data-p0）、角を引くと、その続きがひらく。刷ってあるのは本文の [data-kami] そのもの */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, KS = W.KS, ORI = W.ORI, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); }, HARU = 'cubic-bezier(.16,1,.3,1)', na = H.getAttribute('data-p');
  var moto = $('main [data-kami]'), ana = $('.y-ana'), T = $('.tsutsumi'), HG = $('#hirogari'), sp = function () { return innerWidth < 700; }; if ($('.y-shiroi')) H.classList.add('y-tsukue-shiro');

  /* ---- 角の居場所を、頭の紙に合わせる ---- */
  var kado = ana && (ana.getAttribute('data-kado') || '').split(',').map(Number), waku = $('.tsutsumi-waku');
  function oku() {
    if (!T) return; if (!ana || kado.length < 4) { waku.style.display = 'none'; return; } var r = ana.getBoundingClientRect(), b = waku.offsetParent ? waku.offsetParent.getBoundingClientRect() : { left: 0, top: -scrollY }, n = sp() ? 2 : 0, x = Math.min(kado[n] / 100, (innerWidth - 30 - r.left) / r.width);
    T.style.cssText = 'left:' + (r.left - b.left) + 'px;top:' + (r.top - b.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; waku.style.height = r.bottom - b.top + 90 + 'px'; $$('.tsumami', T).forEach(function (e) { e.style.setProperty('--tx', x); e.style.setProperty('--ty', kado[n + 1] / 100); });
  }
  oku(); if (T && ana) { addEventListener('resize', oku); if (D.fonts && D.fonts.ready) D.fonts.ready.then(oku); if (W.ResizeObserver) new ResizeObserver(oku).observe($('.d-atama')); }
  if (HG && W.MutationObserver) new MutationObserver(function () { H.classList.toggle('y-hiraku', HG.classList.contains('miseru')); }).observe(HG, { attributes: true, attributeFilter: ['class'] });

  /* ---- 刷る：字と一緒に、塗った面（SVG の [data-nuri]）も、同じ形で紙に刷る。休んでいる紙にも、もう刷ってある ---- */
  var yobu0 = ORI.yobu, sumi = false; ORI.yobu = function () { return yobu0().then(function (y) { if (!sumi && ORI.hiraku) { sumi = true; kaeru(); } return y; }); };
  function kaeru() {
    var kami0 = ORI.kami, hiraku0 = ORI.hiraku, suri0 = ORI.suri;
    ORI.kami = function (o) { var k = kami0(o); if (o.hajime) { var q = k.oku; k.oku = function (p, x) { return q.call(k, o.hajime + (1 - o.hajime) * p, x); }; } return k; };
    ORI.suri = function (el, s) {
      var c = suri0(el, s); if (!c || !el.classList.contains('y-kami')) return c; var R = el.getBoundingClientRect(), x = c.getContext('2d'); x.setTransform(c.width / R.width, 0, 0, c.height / R.height, 0, 0); x.globalCompositeOperation = 'destination-over';
      $$('.y-ori', el).forEach(function (g) { if (getComputedStyle(g).display === 'none') return; var v = g.viewBox.baseVal, m = new DOMMatrix([R.width / v.width, 0, 0, R.height / v.height, 0, 0]); $$('[data-nuri]', g).reverse().forEach(function (p) { var q = new Path2D(), t = getComputedStyle(p); q.addPath(new Path2D(p.getAttribute('d')), m); if (t.stroke !== 'none') { x.strokeStyle = t.stroke; x.lineWidth = parseFloat(t.strokeWidth) * 1.4; x.stroke(q); } if (t.fill !== 'none') { x.fillStyle = t.fill; x.fill(q); } }); });
      x.globalCompositeOperation = 'source-over'; return c;
    };
    ORI.hiraku = function (z) {
      if (!moto || !z.butai.classList.contains('hirogari-naka')) return hiraku0(z); var kt = z.kata; z.kata = function () { var f = kt(); f.hajime = +moto.getAttribute('data-p0').split(',')[sp() ? 1 : 0]; return f; }; if (na === '404') z.iro = { omote: '#f6f1f2', ura: '#e9d6dc', ji: '#c9b2b9', kage: '#26030f' };
      var S = hiraku0(z); if (!S) return S; var h = S.hakaru; S.hakaru = function () { var r = h(); if (r !== false) { S.gaka.suru(ORI.suri(z.kami)); S.kaku(true); } return r; }; return S;
    };
  }

  /* ---- 道具は、近づいてから読む ---- */
  var dg = $$('[data-dougu]'); if (dg.length) { var yomu = function () { if (yomu.s) return; yomu.s = D.createElement('script'); yomu.s.src = 'js/yomu-dougu.js'; D.head.appendChild(yomu.s); }; if ('IntersectionObserver' in W && !W.__manual) { var io = new IntersectionObserver(function (E) { if (E.some(function (e) { return e.isIntersecting; })) { io.disconnect(); yomu(); } }, { rootMargin: '900px' }); dg.forEach(function (e) { io.observe(e); }); addEventListener('beforeprint', yomu); } else yomu(); }

  /* ---- 図と表は、触れると左右へ1列ずつ広がる（css）。紙の図の中の行き先は、押せばその節へ ---- */
  var P = { journal: journal, 'sample-closing': mihonK, 'sample-jsox': mihonJ, news: news, sitemap: chizu, 404: nashi }[na]; if (P) (D.readyState === 'complete' ? P : function () { D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', P) : setTimeout(P, 0); })();

  /* 一覧：10面の蛇腹。触れた1面だけが平らになる */
  function journal() {
    var A = $$('.y-gun li'); function hira(l) { if (l.classList.contains('hira')) return; $$('.y-gun li.hira').forEach(function (x) { x.classList.remove('hira'); }); l.classList.add('hira'); }
    A.forEach(function (l) { l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hira(l); }); l.addEventListener('focusin', function () { hira(l); }); });
    var f = $('.y-basho'); if (!f) return; f.addEventListener('change', function () { var c = $('input:checked', f), a = c && $('.y-gun a[data-p="' + c.value.split('.')[0] + '"]'); if (!a) return; hira(a.parentElement); $('.y-basho-kotae').innerHTML = $('template[data-v="' + c.value + '"]').innerHTML; });
  }

  /* 見本：決算月を選ぶと、ひと折りして刷り直す */
  function mihonK() {
    var e = $('.n-e'), erabu = $('#kessan'), ji = $('.n-ban-ji'), k = $('#nittei'), d = null; if (!e || !ORI.nittei) return; var semai = function () { return innerWidth < 1200; };
    function suru() { d = ORI.nittei(+erabu.value, ORI.kyou()); ji.textContent = erabu.value + '月'; e.innerHTML = semai() ? ORI.nitteiShuu(d) : ORI.nitteiE(d); } suru(); var haba = semai(); addEventListener('resize', function () { if (haba !== semai()) { haba = semai(); suru(); } });
    addEventListener('beforeprint', function () { if (semai()) e.innerHTML = ORI.nitteiE(d); }); addEventListener('afterprint', suru);
    var ugoku = false; function erabinaosu() {
      if (!KS.ugoki() || ugoku) { suru(); return; } ugoku = true; ORI.yobu().then(function (y) {
        if (!y || !ORI.hiraku) { suru(); ugoku = false; return; } var ba = $('.y-ba'); if (!mihonK.S) { var g = $('.y-tatamu'); mihonK.S = ORI.hiraku({ butai: ba, tsutsumi: g, kami: k, tsumami: [], iro: ORI.IRO, kata: function () { var c = getComputedStyle(k); return { retsu: +c.getPropertyValue('--retsu'), dan: +c.getPropertyValue('--dan'), muki: c.getPropertyValue('--muki').trim() }; }, hayasa: 7 }); } var S = mihonK.S; if (!S) { suru(); ugoku = false; return; }
        ba.classList.add('y-oru'); S.hakaru(); S.oku(1); S.mokuhyou(.84, 15); var t = 0, s = false; ORI.ugokasu(function (dt) { t += dt; if (t > .24 && !s) { s = true; suru(); S.suru(); S.gaka.suru(ORI.suri(k)); S.mokuhyou(1, 7.5); } if (t > .5 && S.p >= 1 || t > 3) { ba.classList.remove('y-oru'); ugoku = false; return false; } });
      });
    }
    erabu.addEventListener('change', erabinaosu); e.addEventListener('click', function (x) { var l = x.target.closest('[data-tsuki]'); if (l && l.getAttribute('data-tsuki') !== erabu.value) { erabu.value = l.getAttribute('data-tsuki'); erabinaosu(); } });
    $('.n-utsusu').addEventListener('click', function () { var b = this.firstElementChild; KS.utsusu(ORI.nitteiBun(d), this).then(function (y) { if (y === false) return; b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = '日程をコピー'; }, 1800); }); });
    // 作業を1つ選ぶと、「次に使う作業」をたどって、行き着く先までの行が灯る
    var R = {}, saki = {}; $$('tr[id^="task-"]').forEach(function (r) { var n = r.id.slice(5); R[n] = r; saki[n] = $$('a[href^="#task-"]', r).map(function (a) { return a.getAttribute('href').slice(6); }).filter(function (x) { return x !== n; }); });
    var kotae = $('.y-tadoru-kotae'); function tadoru(n) { var mita = {}, q = [n]; while (q.length) { var m = q.shift(); (saki[m] || []).forEach(function (x) { if (!mita[x]) { mita[x] = 1; q.push(x); } }); } delete mita[n]; Object.keys(R).forEach(function (m) { R[m].classList.toggle('moto', m === n); R[m].classList.toggle('saki', !!mita[m]); }); var l = Object.keys(mita).map(Number).sort(function (a, b) { return a - b; }); if (kotae) kotae.innerHTML = l.length ? 'No.' + n + ' の資料を使う作業は、<b>' + l.map(function (x) { return '<a href="#task-' + x + '">No.' + x + '</a>'; }).join('、') + '</b>。' : 'No.' + n + ' には、この表の中に次の作業への記載がありません。'; return l; }
    var er = $('#tadoru'); if (er) { er.addEventListener('change', function () { tadoru(er.value); $$('details:has(tr.saki)').forEach(function (x) { x.open = true; }); }); tadoru(er.value); }
    D.addEventListener('click', function (x) { var r = x.target.closest('tr[id^="task-"]'); if (!r || x.target.closest('a')) return; if (er) er.value = r.id.slice(5); tadoru(r.id.slice(5)); });
  }

  /* 見本：自社にも当てはまる課題に印を付けると、工程表がその分だけになる */
  function mihonJ() {
    var K = $('#koutei'), F = $('.y-atehamaru'); if (!K || !F) return; var B = $$('input', F), kaz = $('.y-ate-kazu'), bun = $('#bun-ate'); function suru() { var o = {}, n = 0; B.forEach(function (b) { o[b.value] = b.checked; if (b.checked) n++; }); $$('li[data-no]', K).forEach(function (l) { l.classList.toggle('nashi', !o[l.getAttribute('data-no')]); }); if (kaz) kaz.textContent = n; $$('.y-kadai details').forEach(function (d) { d.classList.toggle('nashi', !o[d.id.slice(6)]); }); if (bun) bun.textContent = '現状診断の見本（説明用のA社）のうち、当社にも当てはまるのは、' + (n ? B.filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute('data-na'); }).join('、') : 'まだ選んでいません') + '。'; try { sessionStorage.setItem('y-ate', JSON.stringify(o)); } catch (e) { } }
    try { var m = JSON.parse(sessionStorage.getItem('y-ate') || 'null'); if (m) B.forEach(function (b) { b.checked = m[b.value] !== false; }); } catch (e) { } F.addEventListener('change', suru); suru(); var u = $('[data-utsu]', F); if (u) u.addEventListener('click', function () { var b = u.firstElementChild; KS.utsusu(bun.textContent + '\n' + $$(':scope > ol > li', K).map(function (l) { return $('p', l).textContent + '：' + $$('li:not(.nashi)', l).map(function (x) { return x.textContent.trim(); }).join('／'); }).join('\n'), bun).then(function (y) { if (y === false) return; b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = '工程表をコピー'; }, 1800); }); });
  }

  /* お知らせ：行に触れると、1年の紙の上の日付が大きくなる */
  function news() { $$('.y-news [data-n]').forEach(function (r) { var t = $$('main .y-k-nen .ten')[+r.getAttribute('data-n')], f = function (a) { return function () { t.classList.toggle('ima', a); r.classList.toggle('ima', a); }; }; r.addEventListener('pointerenter', f(true)); r.addEventListener('pointerleave', f(false)); r.addEventListener('focusin', f(true)); r.addEventListener('focusout', f(false)); }); }

  /* サイトマップ：1つのページに触れると、本文でつながっているページが灯る */
  function chizu() { var j = $('#y-kankei'), k = $('main .y-k-chizu'); if (!j || !k) return; var M = JSON.parse(j.textContent), A = $$('a[data-p]', k); k.addEventListener('pointerover', function (e) { hikari(e.target.closest('a[data-p]')); }); k.addEventListener('focusin', function (e) { hikari(e.target.closest('a[data-p]')); }); k.addEventListener('pointerleave', function () { hikari(null); }); function hikari(a) { var l = a && M[a.getAttribute('data-p')]; k.classList.toggle('tomosu', !!l); A.forEach(function (x) { x.classList.toggle('tsunagari', !!l && (l.indexOf(x.getAttribute('data-p')) >= 0 || x === a)); }); } }

  /* 404：住所のつづりが近いページを、1つだけ */
  function nashi() { var c = $('#chikai'), s = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html?$/, '').toLowerCase(); if (!c || !s || s === '404') return; var kyo = function (a, b) { var d = [], i, j; for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])) : j; } return d[a.length][b.length]; }, L = JSON.parse(c.getAttribute('data-l') || '[]').map(function (x) { return { x: x, k: kyo(s, x[0]) / Math.max(s.length, x[0].length) }; }).sort(function (a, b) { return a.k - b.k; }); if (L[0] && L[0].k < .5) { c.innerHTML = '近いページは、<a href="' + L[0].x[0] + '.html"></a>'; $('a', c).textContent = L[0].x[1]; c.hidden = false; } }
})();
