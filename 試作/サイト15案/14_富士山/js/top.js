/* トップページだけの動き：幕開け（鉄骨の橋を抜ける）・急ぐものと大きいもの・書いた続きが空に立つ */
(function () {
  'use strict';
  var d = document, KS = window.KS, M = window.MADO; if (!KS || !M) return;
  function q1(s, e) { return (e || d).querySelector(s); }
  function qa(s, e) { return [].slice.call((e || d).querySelectorAll(s)); }
  M.jibun = true;                                                      // このページの景色は、呼ばれたときだけ流れる

  /* ── 幕開け ── 橋の上を走り、抜けたところで静まる。2.4秒で終わる
     場所（手前の層の m）は時刻から決まる。速さ 53m/秒で .9秒、そのあと静まる */
  var HAYASA = 53, MADE = 0.9, SHIZUMARU = 0.42, HASHI = { kara: -52, made: -9 };
  function basho(t) { return t < MADE ? -HAYASA * SHIZUMARU - HAYASA * (MADE - t) : -HAYASA * SHIZUMARU * Math.exp(-(t - MADE) / SHIZUMARU); }
  function makuake(k) {
    var el = q1('#top .mado'), t = 0, x; k.kakeru(el, HASHI); k.moya(el, 0);                            // 橋は、窓を逆へ引くと、また現れる
    if (!KS.ugoki() || location.hash.length > 1 || scrollY > innerHeight * 0.5) return;
    if (KS.toki('maku')) t = 1.02;                                                                    // 戻ってきたときは、橋の終わりだけ
    KS.toki('maku', '1'); x = basho(t); k.sueru(el, x * k.shaku(el)); k.moya(el, 0.9);
    M.mawasu(function (dt) {
      if (t > 4) return; t += dt; var y = t > 4 ? 0 : basho(t); if (!KS.ugoki()) { t = 9; y = 0; k.moya(el, 0); return; }
      k.nagare += (y - x) * k.shaku(el); x = y; k.moya(el, 0.9 * Math.pow(Math.max(0, Math.min(1, 1 - (t - 1.35) / 0.85)), 2));
    });
  }

  /* ── 急ぐものと、大きいもの ── 気になっていること：[最初にすること, 読む先, その題, 距離 m, PC の置き場所, スマホの置き場所]
     置き場所は [左から何割, 高さ m]。順は、遠いものから */
  var J = 'close-faster.html', JD = '決算早期化の進め方', S = 'sample-jsox.html#s3', SD = '現状診断の成果物（J-SOX）', KOTO = {
    c: ['論点の一覧を、作る。', 'ipo-internal-control.html#s4', '上場準備の内部統制は、どこから始めるか', 5000, [0.65, 38], [0.3, 30]],
    a: ['期末に持ち越す判断を、期末前に決める。', J + '#s2', JD, 5000, [0.355, 38], [0.22, 150]],
    b: ['同じ評価範囲でよいかを、確かめる。', S, SD, 5000, [0.055, 38], [0.12, 270]],
    d: ['次の作業が始まらない資料から、受領日を早める。', J + '#s1', JD, 500, [0.33, -6.5], [0.06, 0]],
    e: ['期末の前に行える作業を、前倒しする。', J + '#s1', JD, 500, [0.02, -6.5], [0.3, -12]],
    f: ['転記の多い数値から、集計表を一つにまとめる。', J + '#s1', JD, 50, [0.055, 3.9], [0.06, 3]],
    g: ['文書の置き場所を、一本化する。', S, SD, 50, [0.47, 3.9], [0.2, 4.9]]
  }, JUN = ['c', 'a', 'b', 'd', 'e', 'f', 'g'];
  function wakeru() {
    var el = q1('[data-dougu]'), B = qa('[data-k]', el), H = q1('[data-hitotsu]'), A = q1('[data-ato]'), Y = q1('[data-saki]'), U = q1('[data-utsusu]'), junban = ['f', 'd', 'c'], L = [], nokori = 0, haya = 0, okina = 0;
    function kire(e, s) { e.textContent = ''; s.match(/[^、。]+[、。]?/g).forEach(function (m) { var n = d.createElement('span'); n.className = 'nb'; n.textContent = m; e.appendChild(n); }); }
    function erabareta() { return JUN.filter(function (k) { return junban.indexOf(k) >= 0; }); }
    function dasu() {
      var E = erabareta(); kire(H, E.length ? KOTO[E[0]][0] : '気になっているものを、選んでください。'); A.textContent = '';
      E.slice(1).forEach(function (k, i) { var l = d.createElement('li'), n = d.createElement('span'), b = d.createElement('span'); n.className = 'tp-na'; n.textContent = i ? 'そのあと' : '次に'; kire(b, KOTO[k][0]); l.appendChild(n); l.appendChild(b); A.appendChild(l); });
      Y.style.visibility = U.style.visibility = E.length ? '' : 'hidden'; if (E.length) { Y.setAttribute('href', KOTO[E[0]][1]); Y.firstElementChild.textContent = KOTO[E[0]][2]; }
      B.forEach(function (b) { b.setAttribute('aria-pressed', String(junban.indexOf(b.dataset.k) >= 0)); });
    }
    function bun(k) { return q1('[data-k="' + k + '"]', el).textContent; }
    // 景色の中へ。遠い文は動かず、近い文ほど速く通りすぎる。落ち着いたときの置き場所は、いつも同じ
    function sadameru(l) { l.x = l.ie - (l.tomaru ? 0 : (M.k.soe(el) + nokori) * 50 / l.d); }
    function tateru() {
      if (!M.k || !M.k.mieru(el)) return; var W = innerWidth, sp = W < 700, oo = sp ? 19 : Math.min(34, W * 0.0238); okina = W + 640;
      L = JUN.map(function (k) {
        var z = KOTO[k], o = z[sp ? 5 : 4], tooi = z[3] > 999, chikai = z[3] < 100, l = { k: k, bun: bun(k), d: z[3], ie: W * o[0], taka: o[1], px: oo * (tooi ? (sp ? 0.8 : 0.71) : chikai ? 1 : 0.88), a: junban.indexOf(k) >= 0 ? 1 : 0, T: tooi ? 0.8 : 0.86, mawaru: chikai ? okina : 0, tomaru: tooi, ashi: chikai };
        sadameru(l); return l;
      });
      M.k.tateru(el, L);
    }
    B.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.k, i = junban.indexOf(k); if (i >= 0) junban.splice(i, 1); else { junban.push(k); if (junban.length > 3) junban.shift(); if (KS.ugoki() && M.k) { nokori += okina; L.forEach(function (l) { if (l.mawaru) sadameru(l); else l.deru = !l.tomaru; }); } }
        dasu(); if (M.k) M.k.kakinaosu();
      });
    });
    var sasu = q1('span', U), moto = sasu.textContent, modosu = 0;
    U.addEventListener('click', function () {
      var E = erabareta(), t = ['最初に決める1つ', '次に', 'そのあと']; clearTimeout(modosu);
      KS.utsusu(E.map(function (k, i) { return t[Math.min(2, i)] + '：' + KOTO[k][0]; }).join('\n'), H).then(function () { sasu.textContent = '写しました'; }, function () { sasu.textContent = '選びました'; }).then(function () { modosu = setTimeout(function () { sasu.textContent = moto; }, 2400); });
    });
    return { tateru: tateru, koma: function (dt) { // 選ぶたびに、景色がひと流れする
      if (!M.k || !L.length) return; var kawaru = false, w = 2.9, s; if (!nokori && !M.k.soe(el)) L.forEach(sadameru);
      if (nokori > 0.4 || haya > 1) { haya = Math.max(0, haya + (w * w * nokori - 2 * w * haya) * dt); s = Math.min(nokori, haya * dt); nokori -= s; M.k.nagare += s; } else if (nokori) { M.k.nagare += nokori; nokori = haya = 0; }
      L.forEach(function (l) {
        var iru = junban.indexOf(l.k) >= 0, m = iru ? 1 : 0; if (l.deru && nokori < okina * 0.42 && l.a === 0) { l.deru = false; sadameru(l); } if (l.deru || (iru && l.a === 0 && nokori > okina * 0.6)) m = 0;
        if (l.a !== m) { l.a = !KS.ugoki() || (l.mawaru && m) ? m : m ? Math.min(1, l.a + dt * 2.4) : Math.max(0, l.a - dt * 4); kawaru = true; }
      });
      if (kawaru) M.k.kakinaosu();
    } };
  }

  /* ── 書いた続きが、空に立つ ── 最初の窓と同じ組みで、読点ごとに列を替える */
  function sora() {
    var q = q1('#q'), u = q1('[data-sora]'), m = q1('#contact .mado'); if (!q || !u) return;
    function kumu() {
      var s = q.value.trim(), L = s ? s.match(/[^、。]+[、。]*|[、。]+/g) : [], k = parseFloat(getComputedStyle(u.parentNode).fontSize), H = m.clientHeight * 0.655, W = m.clientWidth * (innerWidth < 700 ? 0.74 : 0.5) - k * 0.8, D = [1, 0.75, 0.5, 1 / 3, 0.25], i, n, C = [];
      function wakeru(x) { var r = x; while (r.length > n + (/[、。]$/.test(r) ? 0.5 : 0)) { C.push(r.slice(0, n)); r = r.slice(n); } C.push(r); }
      for (i = 0; i < D.length; i++) { // 入る中で、いちばん大きい字
        n = Math.max(1, Math.floor(H / (k * D[i]))); C = []; L.forEach(wakeru);
        if (C.length * k * D[i] * 1.3 <= W && (i > 2 || C.length === L.length)) break;
      }
      u.style.setProperty('--u', D[Math.min(i, D.length - 1)] + 'em'); u.textContent = C.join('\n');
    }
    q.addEventListener('input', kumu); addEventListener('resize', kumu); kumu();
  }

  /* ── 進め方の題を、電柱の頭にそろえる ── */
  function susumi() {
    var e = q1('.tp-susumi'), m = e && q1('.mado', e); if (!m) return;
    function hakaru() { e.style.setProperty('--mh', m.offsetHeight + 'px'); }
    hakaru(); addEventListener('resize', hakaru); if (d.fonts) d.fonts.ready.then(hakaru);
  }

  var W = null;
  M.hajime = function (k) {
    window.TEKKYOU(k); makuake(k); if (W) { W.tateru(); M.mawasu(W.koma); addEventListener('resize', W.tateru); if (d.fonts) d.fonts.ready.then(W.tateru); }
    // 見えていないうちに、次の窓の色と形をそろえておく
    var L = qa('[data-na]').map(function (e) { return M.atai.hoka[e.dataset.na]; }), yobi = window.requestIdleCallback || function (f) { return setTimeout(f, 120); };
    setTimeout(function tsugi() { var v = L.shift(); if (v) yobi(function () { k.youi(v); setTimeout(tsugi, 180); }); }, 3200);
  };
  W = wakeru(); sora(); susumi();
})();
