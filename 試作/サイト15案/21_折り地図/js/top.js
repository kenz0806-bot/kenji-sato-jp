/* トップ：角を引く（送る・押す・矢印でも同じ）と、包みが1年の日程にひらく。ひらき具合を決めるのは、いつも1つの値 p だけ */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, KS = W.KS, ORI = W.ORI, $ = function (s) { return D.querySelector(s); };
  var maku = $('.maku'), butai = $('.butai'), mon = $('.maku-mon'), kami = $('#nittei'), tsu = $('.maku-tsumami'), ba = $('.maku-tsutsumi'), e = $('.n-e'), erabu = $('#kessan'), ji = $('.n-ban-ji'), S = null, R = 1, d = null, okuri = false, haba = 0, tameshi = null;

  /* ---- 刷る：決算月が決まれば、12か月と、すべての日付が決まる ---- */
  function semai() { return innerWidth < 1200; }
  function suru() { d = ORI.nittei(+erabu.value, ORI.kyou()); ji.textContent = erabu.value + '月'; e.innerHTML = semai() ? ORI.nitteiShuu(d) : ORI.nitteiE(d); }
  // 印刷は、どの幅の画面からでも、折って使える1年の1枚に刷り替える
  addEventListener('beforeprint', function () { if (semai()) e.innerHTML = ORI.nitteiE(d); }); addEventListener('afterprint', function () { if (semai()) suru(); });
  // 選び直すと、ひらいた紙が少しだけたたまれ、刷り直されて、また張る
  var orikaeshi = null; function erabinaosu() {
    if (!S || !S.hiraiteru() || !KS.ugoki() || S.p < .98) { suru(); if (S) S.suru(); return; }
    if (orikaeshi) { orikaeshi.t = 0; return; } orikaeshi = { t: 0, sunda: false }; S.mokuhyou(.86, 15);
    ORI.ugokasu(function (dt) { var o = orikaeshi; o.t += dt; if (o.t > .24 && !o.sunda) { o.sunda = true; suru(); S.suru(); S.mokuhyou(1, 7.5); } if (o.t > .24) { orikaeshi = null; return false; } });
  }
  erabu.addEventListener('change', erabinaosu);
  e.addEventListener('click', function (x) { var l = x.target.closest('[data-tsuki]'); if (l && l.getAttribute('data-tsuki') !== erabu.value) { erabu.value = l.getAttribute('data-tsuki'); erabinaosu(); } });
  $('.n-utsusu').addEventListener('click', function () { var b = this.firstElementChild; KS.utsusu(ORI.nitteiBun(d), this).then(function (y) { if (y === false) return; b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = '日程をコピー'; }, 1800); }); });
  suru();

  /* ---- 書く一文 ---- */
  var q = $('#q'), qb = $('.t-utsusu'); if (q && qb) { qb.addEventListener('click', function () { var b = this.firstElementChild; KS.utsusu(D.querySelector('label[for=q]').textContent + q.value, q).then(function (y) { if (y === false) return; b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = 'コピー'; }, 1800); }); }); q.form.addEventListener('submit', function (x) { x.preventDefault(); $('.t-osu .osu').click(); }); }

  /* ---- 子会社の数：増やすと、包みが厚くなる。居場所も、引く回数も変わらない ---- */
  var sha = 4, ran = $('.maku-kazu'), KB = [].slice.call(D.querySelectorAll('.maku-kazu button'));
  function atsu() { return ORI.ATSU * (1 + (sha - 4) * (semai() ? .07 : .16)); }
  KB.forEach(function (b) { b.addEventListener('click', function () { sha = ORI.hasami(sha + +b.getAttribute('data-sa'), 1, 12); $('#kazu').textContent = sha + '社'; KB[0].disabled = sha < 2; KB[1].disabled = sha > 11; if (S) { S.atsuku(atsu()); fuda(); } }); });
  // 名札は「子会社の数」のとなり。折り返して組む狭い画面では、そのすぐ下
  function fuda() {
    if (S.p > .004) return; var a = ran.getBoundingClientRect(), t = tsu.getBoundingClientRect(), n = tsu.firstElementChild.offsetHeight, s = getComputedStyle(ran).flexWrap === 'wrap';
    tsu.style.setProperty('--nx', Math.round((s ? a.left : a.right + 44) - t.left) + 'px'); tsu.style.setProperty('--ny', Math.round((s ? a.bottom + 4 : (a.top + a.bottom - n) / 2) - t.top) + 'px');
  }

  /* ---- 幕 ---- */
  function hira() { H.classList.add('hira', 'susunda'); butai.classList.add('hiraita'); }
  // 背の低い画面では、最初の画面に全部が入らない。動かさずに、上から順に読める組み方にする
  if (!KS.ugoki() || !ORI.hiraku || innerHeight < 620) { hira(); D.addEventListener('ks:ugoki', yarinaosu); return; }
  function yarinaosu() { var y = scrollY; H.classList.toggle('hira', !KS.ugoki()); if (KS.ugoki() && !S) location.reload(); else if (S) { S.hakaru(); scrollTo(0, y); } }
  var yomu = function () { var g = getComputedStyle(kami), v = function (n) { return g.getPropertyValue(n).trim(); }; return { retsu: +v('--retsu'), dan: +v('--dan'), muki: v('--muki'), atsu: sha === 4 ? undefined : atsu() }; };
  S = ORI.hiraku({
    butai: butai, tsutsumi: ba, kami: kami, tsumami: tsu, iro: ORI.IRO, kata: yomu, hayasa: 4.2,
    kawatta: function (p) {
      if (okuri) scrollTo(0, Math.round(p * R));
      // 紙が、文字の上へひろがる。覆われた文字は、もう触れない
      var o = 1 - ORI.nameraka(.16, .5, Math.max(p, scrollY / R)); mon.style.opacity = o; mon.style.visibility = o <= 0 ? 'hidden' : ''; H.classList.toggle('susunda', p > .4); tsu.style.setProperty('--fuda', Math.max(0, 1 - p / .03).toFixed(2)); butai.style.setProperty('--kura', ORI.nameraka(.1, .8, p).toFixed(3));
    },
    owatta: function (p) { okuri = false; fuda(); },
    shin: { hiita: function (p) { tameshi = null; okuri = false; scrollTo(0, Math.round(p * R)); }, hanashita: function (a) { okuru(a ? 1 : 0, 5); }, oshita: function () { if (S.p < .5) okuru(1); }, oku: function (p) { okuru(p, 8); } }
  });
  if (!S) { hira(); return; }
  function okuru(p, w) { tameshi = null; okuri = true; S.mokuhyou(p, w || (p ? 3.6 : 4.6)); tsu.setAttribute('aria-expanded', String(p > .5)); }
  function kaeru() { tameshi = null; okuri = false; }
  ['wheel', 'touchstart'].forEach(function (n) { addEventListener(n, function (x) { if (!x.target.closest || !x.target.closest('.tsumami')) kaeru(); }, { passive: true }); });
  addEventListener('keydown', function (x) { if (/^(Page|Arrow|Home|End| )/.test(x.key) && x.target !== tsu) kaeru(); });
  addEventListener('scroll', function () { if (okuri || tsu.classList.contains('nigiri')) return; if (scrollY > 2) tameshi = null; if (!tameshi) S.mokuhyou(ORI.hasami(scrollY / R, 0, 1), 9.5); }, { passive: true });
  function hakaru() { R = innerHeight * 1.2; tsu.classList.add('ugoku'); if (S.hakaru() !== false) fuda(); ba.style.visibility = 'hidden'; }
  addEventListener('resize', function () { if (innerWidth === haba && semai()) return; var a = semai() !== (haba < 1200); haba = innerWidth; if (a) suru(); hakaru(); S.suru(); });
  // 幕のあいだは、頭の帯を敷かない（紙が主役）。紙が上へ動き始めたら、字が重ならないように、すぐ敷く
  var owari = null; function obi() { var a = maku.getBoundingClientRect().bottom < innerHeight - 1; if (a !== owari) { owari = a; H.classList.toggle('makuato', a); } } addEventListener('scroll', obi, { passive: true }); obi();
  if ('IntersectionObserver' in W) new IntersectionObserver(function (E) { S.miseru(E[0].isIntersecting); }).observe(butai);

  /* ---- 幕開け：角がひとりでに少し引かれて、また静かにたたまれる（引けることが、見て分かる）。触ったら、すぐ譲る ---- */
  (D.fonts && D.fonts.ready ? Promise.race([D.fonts.ready, new Promise(function (y) { setTimeout(y, 900); })]) : Promise.resolve()).then(function () {
    haba = innerWidth; hakaru(); if (scrollY > 4) { S.oku(ORI.hasami(scrollY / R, 0, 1)); return; } S.kaku(true); if (!W.__manual) makuake();
  });
  function makuake() {
    tameshi = { t: 0, n: 0 }; ORI.ugokasu(function (dt) { var m = tameshi; if (!m) return false; m.t += dt; if (m.n === 0 && m.t > .12) { m.n = 1; S.mokuhyou(.07, 4.2); } if (m.n === 1 && m.t > .86) { m.n = 2; S.mokuhyou(0, 4.4); } if (m.t > 2.4) { tameshi = null; return false; } });
  }
  W.addEventListener('pointerdown', function () { if (tameshi) { tameshi = null; if (scrollY < 4 && !tsu.classList.contains('nigiri')) S.mokuhyou(0, 5); } }, true);
  D.addEventListener('ks:ugoki', yarinaosu);
  W.__oru = { S: S, okuru: okuru, makuake: makuake, R: function () { return R; } }; W.__ready = true;
})();
