/* 16　トップだけ。大きな1文が、問いが入るたびに組み直される */
(function () {
  'use strict';
  var d = document, EN = window.EN, bun = d.getElementById('bun'), toi = d.getElementById('toi'), q = [].slice.call(toi.children), li = [].slice.call(bun.querySelectorAll('.bun-han>li')), sen = null, mukashi = [], KOTAE = [0, 1, 2], B;
  function sp() { return innerWidth < 720; }
  function tate() { return innerWidth < 1180 && innerHeight > innerWidth; }   // 縦に長い画面（スマホも）
  function gyo() { return sp() ? [['売上が', '増えた', 'ため。'], ['大口の', '出荷が', 'あり、', '増えた。'], ['3月に', 'A社へ大口の', '出荷があり、', '2,800万円', '増えた。']] : tate() ? [['売上が', '増えたため。'], ['大口の出荷があり、', '増えた。'], ['3月にA社へ', '大口の出荷があり、', '2,800万円増えた。']] : [['売上が増えたため。'], ['大口の出荷があり、増えた。'], ['3月にA社へ大口の出荷があり、', '2,800万円増えた。']]; }
  // 元の文は、押すと、いつでもその姿に戻る
  li.forEach(function (l, v) { EN.mukashi(l, function () { if (v >= B.dan) return; susumu(v); if (l.contains(d.activeElement)) toi.focus({ preventScroll: true }); }); });

  // 青い線：いまの文の「増えた」の下
  function hiku(okure) { var b = B.basho('増えた'); if (!b) return; var s = b.s, y = b.y + s * 1.036; sen = EN.hiku(B.oki, [[b.x - s * .03, y + s * .012], [b.x + b.w + s * .07, y - s * .012]], { futosa: s * .165, toki: .56, okure: okure || 0, tane: 'top', atsu: 1.02 }); }
  // 問い：答えの入ったものは薄く残り、まだのものは、いまの「増えた」の下について動く
  var qx = [0, 0], qw = 0;
  function toiX(n, x) { return n ? [0, n === 1 ? Math.max(qw, x) : qw] : [x, x + qw]; }
  function toiOku() { q[0].style.transform = 'translateX(' + qx[0].toFixed(2) + 'px)'; q[1].style.transform = 'translateX(' + (qx[1] - qw).toFixed(2) + 'px)'; }
  function tsuku(b, dt) {                                   // dt なし：すぐその場所へ
    if (tate()) { if (dt) okuUe(); else q[0].style.transform = q[1].style.transform = ''; return; }
    var u = b.U.filter(function (u) { return u.c === '増'; })[0], p = dt && b.K ? b.k / b.K : 1, a = toiX(b.mae || 0, u.x), z = toiX(b.dan, u.x), k = dt ? 1 - Math.exp(-dt * 15) : 1; p = p * p * (3 - 2 * p);
    [0, 1].forEach(function (i) { var x = a[i] + (z[i] - a[i]) * p; qx[i] += (x - qx[i]) * k; }); toiOku();
  }
  function tou() { q.forEach(function (e, i) { e.classList.toggle('kotaeta', i < KOTAE[B.dan]); }); if (!tate()) { qw = q[0].offsetWidth; tsuku(B); } else { q[0].style.transform = q[1].style.transform = ''; if (han) han.style.transform = 'translateY(-100%)'; } }
  function furui(v) { li.forEach(function (l, k) { var b = l.querySelector('b'); if (k < v && !mukashi[k]) mukashi[k] = EN.shita(b, { tane: 'mae' + k, okure: .34, toki: .24, futosa: parseFloat(getComputedStyle(b).fontSize) * .17, aki: -.06 }); else if (k >= v && mukashi[k]) { mukashi[k].toru(); mukashi[k] = null; } }); }
  // 元の文の置き場：いまの字の上の端から決める。段が替わると、なめらかに上へ送られる
  var han = bun.querySelector('.bun-han'), M = function () { return parseFloat(getComputedStyle(d.body).fontSize); };
  // 縦に長い画面では、いま組んでいる字の、いちばん上の行に付いて動く（重ならない）
  var saki = 0; function okuUe() { var k = Math.min(0, Math.min.apply(0, B.U.map(function (u) { return u.a > .5 ? u.y : 9e9; })) - saki); han.style.transform = 'translateY(calc(-100% + ' + k.toFixed(1) + 'px))'; }
  function okuHan(f) {
    var y = li.map(function (l) { return l.classList.contains('mae') ? l.getBoundingClientRect().top : null; }); if (f) f(); saki = B.yotei(B.dan).y; var m = M(), b = Math.min(tate() ? 9e9 : innerWidth / 80 * 3, saki - (sp() ? .25 : .75) * m); han.style.bottom = 'auto'; han.style.top = B.oki.offsetTop + b + 'px'; han.style.transform = 'translateY(-100%)'; if (f && tate() && EN.ugoki()) okuUe();
    if (EN.ugoki()) li.forEach(function (l, i) { var k = y[i] === null ? 0 : y[i] - l.getBoundingClientRect().top; if (Math.abs(k) > 1 && l.classList.contains('mae')) l.animate([{ transform: 'translateY(' + k + 'px)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }); });
  }
  function susumu(n, ato) {
    if (sen) { var s = sen; sen = null; s.cv.style.opacity = 0; EN.matsu(.3, function () { s.toru(); }); }
    okuHan(function () { B.kumu(n, function () { tou(); if (n < 2) hiku(.08); if (ato) ato(); }); }); furui(n); if (n !== 0) q.forEach(function (e, i) { e.classList.toggle('kotaeta', i < KOTAE[n]); });
  }
  toi.addEventListener('click', function () { if (toi.classList.contains('mada')) return; susumu((B.dan + 1) % 3); });
  addEventListener('scroll', function () { if (B && B.dan === 1 && toi.kiita && scrollY > innerHeight * .1 && scrollY < innerHeight * .8) { toi.kiita = false; susumu(2); } }, { passive: true });

  function hajime() {
    EN.katsuji();
    B = new EN.Bun(bun, { gyo: gyo(), toki: 1.0, okuri: tate() ? 1.12 : 1.24, kawatta: function (b, dt) { if (dt) tsuku(b, dt); }, takasa: function (n) { var o = bun.querySelector('.bun-oki').clientHeight; return sp() && n === 2 ? o - 1.4 * M() : o; } }); bun.insertBefore(B.oki, toi); window.TOP = B; B.naosu(); tou(); okuHan();
    if (!EN.ugoki()) { B.sugu(1); okuHan(); furui(1); tou(); hiku(); toi.kiita = true; }
    else { toi.classList.add('mada'); void toi.offsetWidth; hiku(.35); EN.matsu(.8, function () { toi.classList.remove('mada'); }); EN.matsu(1.3, function () { susumu(1, function () { toi.kiita = true; }); }); }
    // 自分の線も引ける。「増えた」に線がかかると、次の問いの答えが入って、文が組み直される
    EN.te(d.getElementById('top'), { cls: 'te', futosa: sp() ? 9 : 13, yurusu: function (e) { return !e.closest('a,button,h1,.okuduke p,.okuduke li') && !toi.classList.contains('mada'); }, hiita: function (s) {
      var b = B.basho('増えた'), o = B.oki.getBoundingClientRect(), h = d.getElementById('top').getBoundingClientRect(); if (!b || B.dan > 1) return; var x = o.left - h.left + b.x, y = o.top - h.top + b.y, k = Math.min(s.hako[2], x + b.w) - Math.max(s.hako[0], x);
      if (k > b.w * .45 && s.hako[3] > y && s.hako[1] < y + b.s * 1.5) EN.matsu(.18, function () { s.usuku(); susumu(B.dan + 1, function () { s.toru(); }); });
    } });
    window.__ready = true;
  }
  var h = innerWidth, t = 0; addEventListener('resize', function () { if (innerWidth === h || !B) return; h = innerWidth; clearTimeout(t); t = setTimeout(function () { B.naosu(gyo()); tou(); okuHan(); if (sen) { sen.toru(); hiku(); } }, 200); });
  (d.fonts && d.fonts.load ? Promise.race([Promise.all([d.fonts.load('500 100px "Shippori Mincho B1"', '売上が増えたため。大口の出荷あり、3月にA社へ2,800万円'), d.fonts.load('300 50px "Zen Kaku Gothic New"', 'どの取引で、いくら。')]), new Promise(function (ok) { setTimeout(ok, 1800); })]) : Promise.resolve()).then(hajime, hajime);
})();
