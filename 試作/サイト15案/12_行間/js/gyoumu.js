/* 業務の側のページだけの動き。行と行間の鎖（MA.Kusari）と、平たい字（MA.Gyo）を使い回す
   E        行と行間の絵（[data-e]）。1か所が開くと、ほかの行がつぶれる。全体の高さは変わらない
   DOUGU    ページごとの道具（[data-dougu]）。見本が入った状態で始まり、結果は相談の一文になる */
(function () {
  'use strict';
  var d = document, root = d.documentElement, MA = window.MA, KS = window.KS; if (!MA) return;
  var hosoi = matchMedia('(max-width:820px)'), hasami = MA.hasami;
  function q(s, o) { return (o || d).querySelector(s); }
  function qa(s, o) { return Array.prototype.slice.call((o || d).querySelectorAll(s)); }
  function gyo(b, dan, tz) { var g = kakusu(new MA.Gyo(b, dan, tz), dan), h = g.hakaru; g.hakaru = function (W) { h.call(g, W); if (dan.length > 1 && g.ws[0]) g.ws[0].splice(1); return g; }; return g; }
  // 2段の行では、1段目の右の端に、次の段の最初の字がのぞかないようにする
  function kakusu(g, dan) { if (dan.length > 1) Array.prototype.slice.call(g.el[0].children, 1).forEach(function (x) { x.style.display = 'none'; }); return g; }
  function wari(e, k) { return (e.getAttribute(k) || '').split('|').filter(Boolean); }
  // 読む人が字を大きくしているときだけ、折らない語も折れるようにする（5字の幅で知る）
  var MIRU = window.ResizeObserver, mono = d.createElement('i'); if (MIRU) { mono.className = 'mono'; mono.setAttribute('aria-hidden', 'true'); mono.textContent = '字字字字字'; d.body.appendChild(mono); new MIRU(function () { root.classList.toggle('moji-dai', mono.offsetWidth > 84); }).observe(mono); }

  // ── 行と行間の絵
  function E(el) {
    var T = this; this.el = el; el.classList.add('e-on'); this.r = []; this.aki = +el.getAttribute('data-ki'); this.oshi = el.hasAttribute('data-oshi'); this.zenbu = el.hasAttribute('data-zen'); this.hajimete = true;
    qa(':scope>.e-r', el).forEach(function (x, i) {
      var m = q('.e-m', x), y = { x: x, g: q('.e-g', x), m: m, o: m && m.firstElementChild, k: qa('.e-k', x), osu: !!q('a.e-k,button.e-k', x), c: q('.e-cell', x), h: +x.getAttribute('data-h') || 1, a: 0, a0: +x.getAttribute('data-aki') || 0, full: 0, yo: 0, L: 1 }; T.r.push(y);
      y.k.forEach(function (b) {
        b.addEventListener('focus', function () { if (b.matches(':focus-visible') && !T.oshi) T.hiraku(i); });
        b.addEventListener('click', function (e) { if (T.oshi || !y.m || T.aki === i || !e.detail || matchMedia('(hover:hover) and (pointer:fine)').matches) return; e.preventDefault(); T.hiraku(i); });
      });
      if (m) m.addEventListener('focusin', function () { if (T.aki !== i && !T.zen) T.hiraku(i); });
    });
    if (!this.oshi) el.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !e.movementX && !e.movementY) return; var g = e.target.closest && e.target.closest('.e-g'); if (g) T.r.forEach(function (y, i) { if (y.g === g && y.m) T.hiraku(i); }); }, { passive: true });
    // 開かない絵の行も、触れるとその1本が厚くなり、ほかがその分つぶれる
    if (this.oshi && !el.closest('[data-dougu]')) { el.addEventListener('pointerover', function (e) { if (e.pointerType !== 'mouse') return; var x = e.target.closest('.e-r'); T.fureru(x && e.target.closest('.e-g') ? T.r.findIndex(function (y) { return y.x === x; }) : -1); }); el.addEventListener('pointerleave', function () { T.fureru(-1); }); el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; var x = e.target.closest('.e-r'); if (!x) return; T.fureru(T.r.findIndex(function (y) { return y.x === x; })); clearTimeout(T.machi); T.machi = setTimeout(function () { T.fureru(-1); }, 1600); }, { passive: true }); }
    if (el.parentNode.matches('.d-atama,.d-atama>*')) this.saisho = function (e) { var p = d.createElement('i'), a = q('.mei-ato', e.parentNode); p.style.cssText = 'position:absolute;visibility:hidden;height:' + (root.classList.contains('shizuka') ? 0 : 'calc(var(--n)*var(--u))'); q('.tsumi').appendChild(p); var h = innerHeight - p.offsetHeight - 24 - (a ? a.offsetHeight + 10 : 0) - (e.getBoundingClientRect().top + scrollY); p.remove(); return h; };
    this.k = new MA.Kusari(this.r.length); this.kumitate();
    MA.koma(function (dt) { return T.egaku(dt); });
    d.addEventListener('ma:naoshita', function () { if (T.sp !== hosoi.matches) T.kumitate(); else T.hakaru(); }); d.addEventListener('ma:ji', function () { T.W = 0; });
    // 字を大きくする設定や、字の間を広げる設定で中身の背が変わったら、測り直して行間を広げる
    if (MIRU) { var ro = new MIRU(function () { if (T.r.some(function (y) { return y.o && Math.abs(y.o.offsetHeight - y.full) > 1 || y.c && y.c.firstElementChild.offsetHeight !== y.cb; })) { T.nokosu = T.mada2 = true; T.hakaru(); } }); this.r.forEach(function (y) { if (y.o || y.c) ro.observe(y.o || y.c.firstElementChild); }); }
  }
  E.prototype.kumitate = function () {
    var sp = this.sp = hosoi.matches; this.zen = this.zenbu && !sp;
    this.r.forEach(function (y) { y.L = 1; y.gy = y.k.map(function (b) { qa('.hira', b).forEach(function (h) { h.remove(); }); var hh = q('.e-h', b); if (!hh) { hh = d.createElement('span'); hh.className = 'e-h'; hh.setAttribute('aria-hidden', 'true'); b.appendChild(hh); } var dan = wari(b, sp ? 'data-sp' : 'data-pc'), g = gyo(hh, dan, wari(b, 'data-tz')); y.L = Math.max(y.L, dan.length); return g; }); });
    this.W = 0; this.hakaru();
  };
  // 行と行のあいだの白。段が2つある行は、次の行との境目を少しあける
  E.prototype.sakai = function (y, i) { return (this.sp ? y.a0 * .4 : y.a0) + (y.L > 1 && i < this.r.length - 1 ? this.sp ? 9 : 12 : 0); };
  E.prototype.kihonG = function (i) { var y = this.r[i]; y.a = this.sakai(y, i); return this.zen ? y.full : i === this.aki && y.m ? y.full : y.a + (y.yo && !this.oshi ? 5 : 0); };
  E.prototype.hakaru = function () {
    var T = this, el = this.el, W = el.clientWidth, sp = this.sp, k = this.k, H0 = el.clientHeight, s0; if (!W) return; if (W === this.W && H0 === this.H0 && !this.mada2) return; this.W = W; this.mada2 = false;
    var hm = [], h0 = [], sm = 0, sa = 0, mx = 0, ss = 0, mi = this.mi = !sp && innerHeight < 801 ? 34 : 44.6;   // 背の低い横長の画面では、行を少し薄くして、最初の画面に収める
    this.r.forEach(function (y, i) { y.a = T.sakai(y, i); y.k.forEach(function (b, n) { var g = y.gy[n], o = g.k; g.hakaru(b.offsetWidth); if (T.nokosu) g.k = o; }); y.full = y.o ? y.o.offsetHeight : 0; if (y.c) { y.c.style.height = ''; y.cb = y.c.firstElementChild.offsetHeight; } var m = y.c ? y.c.offsetHeight : y.usui ? 9 : y.osu ? Math.max(mi, 26 * y.L) : Math.max((sp ? 26 : 30) * Math.min(1.7, y.L), (+y.x.getAttribute('data-min') || 0) * (sp ? .72 : 1)); hm.push(m); h0.push(y.h * (y.L > 1 ? 1.5 : 1)); sm += m; sa += y.a; ss += y.full; mx = Math.max(mx, y.full); });
    this.nokosu = false; el.style.minHeight = ''; var iru = sm * 1.02 + 3 + (this.zen ? ss : sa + mx), t = Math.max(el.clientHeight, iru);
    // 狭い画面では、最初の画面の下の端まで壁を伸ばす
    if (sp && this.saisho && !this.zen) { if (this.spW !== W) { this.spW = W; this.spT = this.saisho(el); } t = Math.max(t, Math.min(this.spT, iru + (W > 600 ? 460 : 130))); (el.parentNode.matches('.mei') ? el.parentNode : el).style.marginBottom = Math.max(0, this.spT - t).toFixed(0) + 'px'; }
    if (t > el.clientHeight + .5) el.style.minHeight = Math.ceil(t) + 'px'; this.H0 = el.clientHeight; t = el.clientHeight;
    // 行の中に文がある行は、その文の背に足りる重みにする
    this.r.forEach(function (y, i) { if (!y.c) return; var m = hm[i] * 1.12, o = 0; h0.forEach(function (v, n) { if (n !== i) o += v; }); y.h = h0[i] = Math.max(+y.x.getAttribute('data-h') || 1, m * o / (t - m)); });
    var g = this.hajimete ? null : Array.prototype.slice.call(k.g); k.oku(t, h0, hm); this.r.forEach(function (y, i) { k.G[i] = T.kihonG(i); }); 
    if (this.hajimete && MA.ugoki() && !this.zen) { var a = this.aki; this.aki = -1; this.r.forEach(function (y, i) { k.G[i] = T.kihonG(i); }); k.ochitsuku(); this.aki = a; this.r.forEach(function (y, i) { k.G[i] = T.kihonG(i); }); } else k.ochitsuku();
    this.hajimete = false; this.mada = true; this.shirusu(); MA.okosu();
  };
  E.prototype.shirusu = function () { var T = this; this.r.forEach(function (y, i) { y.x.toggleAttribute('data-aki-ima', i === T.aki); }); };
  E.prototype.hiraku = function (i) { if (i === this.aki) return; var m = this.r[this.aki]; if (m) m.yo = 1; this.aki = i; this.ugokasu(); this.el.dispatchEvent(new CustomEvent('e:hiraku', { bubbles: true, detail: { i: i } })); };
  E.prototype.ugokasu = function () { var T = this; this.r.forEach(function (y, i) { T.k.G[i] = T.kihonG(i); }); this.shirusu(); if (!MA.ugoki()) this.k.ochitsuku(); this.mada = true; MA.okosu(); };
  // 行の厚みを変える。w は重みの配列
  E.prototype.omomi = function (w) { var s = 0, z = 0, k = this.k, T = this, i; w.forEach(function (x, n) { T.r[n].h = x; }); for (i = 0; i < w.length; i++) s += w[i] * (this.r[i].L > 1 ? 1.5 : 1); for (i = 0; i < w.length; i++) { k.hn[i] = w[i] * (this.r[i].L > 1 ? 1.5 : 1) * k.T / s; k.m[i] = z += k.hn[i]; } this.ugokasu(); };   // 落ち着く位置も、重みの合計に合わせて移す
  E.prototype.fureru = function (i) { if (this.sawari === i) return; this.sawari = i; var k = this.k, s = 0, w = this.r.map(function (y, n) { var v = y.h * (y.L > 1 ? 1.5 : 1) * (n === i ? 1.6 : 1); s += v; return v; }); w.forEach(function (v, n) { k.hn[n] = v * k.T / s; }); if (!MA.ugoki()) k.ochitsuku(); this.mada = true; MA.okosu(); };
  // 行間の中身を入れかえる
  E.prototype.naka = function (i, html) { var y = this.r[i]; q('.e-naka-ire', y.o) ? q('.e-naka-ire', y.o).innerHTML = html : y.o.innerHTML = html; y.full = y.o.offsetHeight; };
  E.prototype.egaku = function (dt) {
    if (!this.W || !(this.k.ug || this.mada || this.nobi > 0)) return false; this.mada = false; var k = this.k, ug = MA.ugoki() ? k.susumu(dt) : false;
    if (this.nobi > 0) { this.nobi -= dt; ug = true; this.r.forEach(function (y) { y.gy.forEach(function (g, n) { g.W = y.k[n].offsetWidth; }); }); }
    for (var i = 0; i < this.r.length; i++) {
      var y = this.r[i], r = Math.max(0, k.r[i]), g = Math.max(0, k.g[i]), a = y.a + (y.yo && !this.oshi ? 5 : 0), o = y.full > a ? hasami((g - a) / (y.full - a), 0, 1.1) : 0, hh = this.zen ? g : Math.max(0, g - a * (1 - o));
      y.x.style.transform = 'translateY(' + k.y[i].toFixed(2) + 'px)'; y.g.style.height = r.toFixed(2) + 'px'; if (y.c) y.c.style.height = r.toFixed(2) + 'px';
      for (var n = 0; n < y.gy.length; n++) if (y.gy[n].egaku(r, dt)) ug = true;
      if (y.osu) this.hirogu(y, r, i ? k.r[i - 1] : 99, i < this.r.length - 1 ? k.r[i + 1] : 99, i > 0 && k.g[i - 1] > 24, i === this.r.length - 1);
      if (y.m) { y.m.style.transform = 'translateY(' + (r + (g - hh) / 2).toFixed(2) + 'px)'; y.m.style.height = hh.toFixed(2) + 'px'; y.o.style.transform = 'translateY(' + ((hh - y.full) / 2).toFixed(2) + 'px)'; y.m.style.visibility = hh < 1 ? 'hidden' : ''; }
    }
    this.mada = ug; return ug;
  };

  // 細くつぶれた行も、押せる所は44px残す。見える字の高さは変えない。細い行がとなり合うときは、上の行は上へ、下の行は下へ広げる
  E.prototype.hirogu = function (y, r, ue, shita, aite, saigo) {
    var s = r < (this.sp ? 43.5 : 33) ? 44 - r : 0, a = shita < 33 ? (ue < 33 ? s / 2 : s) : ue < 33 ? 0 : s / 2; if (aite) a = Math.min(a, 8); if (saigo) a = Math.max(a, s - 14); var t = s < .2 ? '' : a.toFixed(1) + '/' + s.toFixed(1); if (y._s === t) return; y._s = t; y.x.style.zIndex = t ? 2 : '';
    y.k.forEach(function (b) { var h = q('.e-h', b).style; b.style.top = t ? -a.toFixed(1) + 'px' : ''; b.style.height = t ? 'calc(100% + ' + s.toFixed(1) + 'px)' : ''; h.top = t ? a.toFixed(1) + 'px' : ''; h.bottom = t ? (s - a).toFixed(1) + 'px' : ''; });
  };

  // 押せる所が重なる所では、指の下に見えている行を選ぶ。細い行は上下に少し広く受けとる
  E.prototype.dono = function (v, i) { if (!v.detail || !v.clientY) return i; var y = v.clientY - this.el.getBoundingClientRect().top, k = this.k, b = 1e9; this.r.forEach(function (x, n) { var h = Math.max(0, (24 - k.r[n]) / 2), u = k.y[n] - h, s = k.y[n] + k.r[n] + h, z = y < u ? u - y : y > s ? y - s : h ? -1 : 0; if (z < b) { b = z; i = n; } }); return i; };

  // ── 文を写す・送る
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-utsusu]'); if (!b || !KS) return; var s = q(b.getAttribute('data-utsusu')), t = b.textContent; KS.utsusu(s ? s.innerText.trim() : '', b).then(function () { shirase(b, 'コピーしました', t); }, function () { shirase(b, 'コピーできませんでした', t); }); });
  function shirase(b, t, moto) { b.textContent = t; b.setAttribute('data-sumi', ''); clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = moto; b.removeAttribute('data-sumi'); }, 2200); }
  // 途中で折らない語を包む。字は変えない
  var TSU = /「(?:はい|いいえ|分からない)」[、。でと]?|J-SOX|社外CFO|よくあるご質問|きょうから\d[\d,]*日|(?:N-\d期と)?N(?:-\d)?期|[（「]?\d[\d,]*(?:年\d+月(?:\d+日|期)?|年|月\d+日|月期?|日|行|期|件|つ|点セット)|[ァ-ヴー]{3,}|[一-龠]?[ぁ-ん]?っ[てた]|ここまで|(?:依頼|原則|根拠)として|[（「][^（）「」、。]{2}/g;
  function tsu(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(TSU, '<span class="tg">$&</span>'); }
  function bun(e, t) { e.innerHTML = tsu(t).replace(/「(?:<[^>]*>|[^」<]){1,13}」(です|[はがをもで、。])*/g, function (m) { return /<span[^>]*>[^<]*$/.test(m) ? m : '<span class="nb">' + m + '</span>'; }); }
  function kaku(e, t) { if (e && e.textContent !== t) e.innerHTML = t.indexOf('\n') < 0 ? tsu(t) : t.split('\n').map(function (x, i) { return (i ? '<i hidden>\n</i>' : '') + '<span class="ln">' + tsu(x) + '</span>'; }).join(''); }
  function kyou() { var s = window.__kyou, n = s ? new Date(s + 'T12:00:00+09:00') : new Date(), p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(n).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  var HI = 864e5; function wa(t) { var x = new Date(t); return x.getUTCFullYear() + '年' + (x.getUTCMonth() + 1) + '月' + x.getUTCDate() + '日'; }

  // ── 道具
  var DOUGU = {
    // 期の暦。右の端が申請期の終わり。行の長さは、期の初日から終わりまでの日数
    ipo: function (f) {
      var e = q('.e-ipo').__e, tsuki = q('#ko-tsuki', f), nen = q('#ko-nen', f), kekka = q('.ko-kekka', f), rows = e.r.slice().reverse();     // rows[0] が申請期
      function naosu(saisho) {
        var m = +tsuki.value, y = +nen.value; qa('option', nen).forEach(function (o) { o.textContent = o.value + '年' + m + '月期'; });
        var owari = Date.UTC(y, m, 1), ima = kyou(), Z = owari - Date.UTC(y - 4, m, 1), saki = null, naka = false;
        rows.forEach(function (r, n) { var a = Date.UTC(y - 1 - n, m, 1), w = (owari - a) / Z, b = r.k[0], s = q('[data-hi]', r.x), nokori = Math.round((a - ima) / HI); b.style.setProperty('--l', (1 - w).toFixed(4)); b.style.setProperty('--w', w.toFixed(4)); b.style.setProperty('--sl', ((1 - w) * .62).toFixed(4)); b.style.setProperty('--sw', (1 - (1 - w) * .62).toFixed(4)); r.x.style.setProperty('--l', (1 - w).toFixed(4)); r.x.style.setProperty('--sl', ((1 - w) * .62).toFixed(4));
          s.innerHTML = '<time datetime="' + new Date(a).toISOString().slice(0, 10) + '">' + wa(a) + '</time>' + (nokori > 0 ? 'に始まります。<span class="tg">きょうから<b>' + nokori.toLocaleString() + '日</b></span>' : (a <= ima && ima < Date.UTC(y - n, m, 1) ? 'に始まりました。いま、この期の途中です。' : 'に始まり、終わりました。')); if (n < 3 && nokori > 0) saki = r; if (n < 3 && nokori <= 0) naka = true; r.nokori = nokori; });
        var i = e.r.indexOf(saki || rows[0]); if (saki === null) i = 3; var N2 = rows[2], N1 = rows[1];
        kaku(kekka, (N2.nokori > 0 ? '監査証明が必要な2期（N-2期とN-1期）は、' + N2.nokori.toLocaleString() + '日後に始まります。' : N1.nokori > 0 ? 'N-2期は、すでに始まっています。途中の期からでも、一部だけでも承ります。' : 'N-1期まで、すでに始まっています。途中の期からでも、一部だけでも承ります。'));
        e.nokosu = !saisho; e.mada2 = true; e.aki = N2.nokori > 0 ? 1 : i; e.hakaru(); if (!saisho) { e.nobi = .62; clearTimeout(e.machi2); e.machi2 = setTimeout(function () { e.nokosu = true; e.mada2 = true; e.hakaru(); }, 660); }
      }
      f.addEventListener('submit', function (v) { v.preventDefault(); }); f.addEventListener('change', function () { naosu(false); }); naosu(true);
    },
    // 会議の資料。3つの問いのどれかが「はい」なら残る
    cfo: function (f) {
      var e = q('.e-cfo', f).__e, kazu = q('.cf-kazu', f), bun = q('#cf-bun', f), RI = ['見た人が何かを決められる', '手を打つ目安を決めて見ている', '過去に手を打ったことがある'];
      function kotae(r) { return qa('[data-q]', r.x).map(function (b) { return b.getAttribute('aria-pressed') === 'true'; }); }
      function naosu() {
        var n = 0, L = [], K = [], w = e.r.map(function (r) { var a = kotae(r), ok = a.some(Boolean), t = q('.e-moji', r.k[0]).textContent.trim(); r.usui = !ok; r.x.toggleAttribute('data-kezuru', !ok); if (ok) { n++; L.push('・' + t + '（' + RI.filter(function (x, i) { return a[i]; }).join('、') + '）'); } else K.push(t); return ok ? 2.2 : .42; });
        kaku(kazu, e.r.length + '行のうち、残す ' + n + '行'); e.mada2 = true; e.nokosu = true; var hm = e.k.hm; e.r.forEach(function (r, i) { hm[i] = r.usui ? 9 : e.mi; }); e.omomi(w);
        kaku(bun, '経営会議の資料を見直したいです。\n残す行：\n' + (L.join('\n') || '・まだ決まっていません') + (K.length ? '\n削るか迷っている行：' + K.join('、') : ''));
      }
      e.r.forEach(function (r, i) {
        r.k[0].addEventListener('click', function (v) { var m = e.dono(v, i); e.hiraku(e.aki === m ? -1 : m); e.r.forEach(function (x, n) { x.k[0].setAttribute('aria-expanded', String(n === e.aki)); }); });
        r.x.addEventListener('pointerenter', function (v) { if (v.pointerType === 'mouse' && r.usui && e.aki !== i) { e.k.hn[i] = e.k.T / 14; e.k.kata[i] = 4; e.mada = true; MA.okosu(); } }); r.x.addEventListener('pointerleave', function () { if (r.usui) { e.k.kata[i] = 1; e.omomi(e.r.map(function (y) { return y.h; })); } });
        qa('[data-q]', r.x).forEach(function (b) { b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); kaku(q('.cf-hai', b), on ? 'はい' : 'いいえ'); naosu(); }); });
      });
      naosu(); e.aki = 0; e.r[0].k[0].setAttribute('aria-expanded', 'true'); e.ugokasu();
    },
    // 2つ選んで照らす。選んでいない行はつぶれ、2つのうち下の行の下に、分かることが開く
    closing: function (f) {
      var e = q('.e', f).__e, sel = [2, 3], na = e.r.map(function (r) { return r.k[0].querySelector('.e-moji').textContent; });
      function kekka(a, b) {
        if (a === 0 && b === 1) return ['1,180 と 1,200 で、合いません。', '集計表に、仕訳の直しがまだ入っていないこと。', 'どの書類まで、修正前の数字が入っているか。'];
        if (a === 0) return ['1,180 と 1,200 で、合いません。', na[b] + 'に、修正前の数字が入っていること。', '転記元の集計表と、ほかの書類がどうなっているか。'];
        if (a === 1) return ['どちらも 1,200 で、合っています。', na[b] + 'が、集計表のとおりに転記されていること。', '集計表そのものが、修正後の元帳と合っているか。'];
        return ['どちらも 1,200 で、合っています。', '2つの書類に、同じ金額が載っていること。', 'その金額が、修正後の数字かどうか。どちらも修正前の数字かもしれません。'];
      }
      function naosu() {
        e.r.forEach(function (r, i) { var on = sel.indexOf(i) >= 0; r.k[0].setAttribute('aria-pressed', String(on)); r.x.toggleAttribute('data-erabu', on); });
        if (sel.length === 2) { var a = Math.min(sel[0], sel[1]), b = Math.max(sel[0], sel[1]), t = kekka(a, b); e.naka(b, '<div class="te-kekka" role="status"><p class="e-toi"></p><dl class="e-dl"><div><dt>分かること</dt><dd></dd></div><div><dt>まだ分からないこと</dt><dd></dd></div></dl></div>'); var o = e.r[b].o; kaku(q('.e-toi', o), t[0]); qa('dd', o).forEach(function (x, n) { kaku(x, t[n + 1]); }); kaku(q('#te-bun', f), '締めたあとに仕訳を一つ直しました。' + na[a] + 'と' + na[b] + (a ? 'は、同じ金額です。' + (a === 1 ? '集計表そのものが修正後の元帳と合っているか' : 'この金額が修正後の数字かどうか') + '、確かめ方を相談したいです。' : 'を照らし合わせると、金額が合いません。どの書類まで修正前の数字が入っているか、確かめ方を相談したいです。')); e.r[b].full = o.offsetHeight; if (e.r[b].full + e.r.length * 30 > e.k.T) { e.mada2 = true; e.aki = b; e.hakaru(); } e.aki = b; } else e.aki = -1;
        e.omomi(e.r.map(function (r, i) { return sel.indexOf(i) >= 0 ? 1.8 : .8; }));
      }
      e.r.forEach(function (r, i) { r.k[0].addEventListener('click', function () { var n = sel.indexOf(i); if (n >= 0) sel.splice(n, 1); else { sel.push(i); if (sel.length > 2) sel.shift(); } naosu(); }); }); naosu();
    },
    // 手元にある資料の行はつぶれ、最初に欠けている段階が開く
    jsox: function (f) {
      var e = q('.e', f).__e, box = qa('input', f), oki = q('#js-bun', f), M = box.slice(0, 5).map(function (b) { return b.parentNode.textContent.trim(); }), na = e.r.map(function (r) { return q('.e-moji', r.x).textContent; });
      function naosu() {
        var a = box.slice(0, 5).map(function (b) { return b.checked; }), s = box[5].checked, i = a.indexOf(false); if (i < 0) i = 5;
        e.r.forEach(function (r, n) { r.x.toggleAttribute('data-sumi', n < 5 && a[n]); r.x.toggleAttribute('data-narabe', s && n === 4); }); e.aki = i; e.omomi(e.r.map(function (r, n) { return n === i ? 1.5 : n < 5 && a[n] ? .62 : s && n === 4 ? 1.4 : 1; }));
        var aru = M.filter(function (x, n) { return a[n]; }); bun(oki, (aru.length ? '手元にあるのは、' + aru.join('、') + 'です。' : '手元にある資料は、まだありません。') + (s ? '監査法人から、不備の指摘を受けています。' : '') + '次は「' + na[i] + '」から進めたいと考えています。' + (s && i !== 4 ? '「' + na[4] + '」も、あわせて相談したいです。' : '') + 'どこまでをお願いできるか、伺えますか。');
      }
      box.forEach(function (b) { b.addEventListener('change', naosu); }); naosu();
    },
    lease: function (f) {
      var ka = q('#le-ka', f), tsuki = q('#le-tsuki', f), oki = q('#le-bun', f), itsu = q('#le-itsu', f), li = qa('.le-toi>li', f), K = ['はい', 'いいえ', '分からない'];
      function naosu() {
        var a = li.map(function (x) { return +q('[aria-pressed=true]', x).getAttribute('data-k'); }), m = +tsuki.value, i0 = Date.UTC(2027, m, 1); if (i0 < Date.UTC(2027, 3, 1)) i0 = Date.UTC(2028, m, 1); var n = Math.round((i0 - kyou()) / HI), y = new Date(Date.UTC(new Date(i0).getUTCFullYear() + 1, new Date(i0).getUTCMonth(), 0)), wakaranai = li.filter(function (x, i) { return a[i] === 2; }).map(function (x) { return x.getAttribute('data-na'); }), iie = li.filter(function (x, i) { return a[i] === 1; }).map(function (x) { return x.getAttribute('data-na'); });
        li.forEach(function (x, i) { x.setAttribute('data-a', a[i]); x.toggleAttribute('data-ki', a[i] === 2 && a.indexOf(2) === i); });
        bun(oki, '「' + ka.value + '」で支払っている契約を1件、確かめました。' + li.map(function (x, i) { return x.getAttribute('data-na') + 'は「' + K[a[i]] + '」'; }).join('、') + 'です。' + (wakaranai.length ? '分からなかった「' + wakaranai.join('」「') + '」は、契約書のどこを見ればよいでしょうか。' : iie.length ? 'この記録で、判断の根拠として足りるか確かめたいです。' : 'リースの識別の根拠として、ほかに何を残せばよいでしょうか。'));
        kaku(itsu, m + '月決算の会社では、' + wa(i0) + 'に始まる' + y.getUTCFullYear() + '年' + (y.getUTCMonth() + 1) + '月期から、原則として適用されます。' + (n > 0 ? 'きょうから' + n.toLocaleString() + '日です。' : 'すでに始まっています。'));
      }
      f.addEventListener('change', naosu); li.forEach(function (x) { qa('button', x).forEach(function (b) { b.addEventListener('click', function () { qa('button', x).forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); }); naosu(); }); }); }); naosu();
    }
  };

  // ── 事務所と会社のあいだ
  function basho(f) {
    var e = q('.e', f).__e, b = qa('[data-iki]', f), o = qa('.ba-kaeru button', f);
    function iku(n) { e.aki = n ? 0 : 1; e.ugokasu(); o.forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === n)); }); }
    b.forEach(function (x) { x.addEventListener('click', function () { iku(+x.getAttribute('data-iki')); }); if (x.classList.contains('e-k')) x.setAttribute('tabindex', '-1'); });
  }

  // ── お問い合わせ。上の行と、下の行（送るボタン）のあいだに書く
  function fomu(f) {
    var ue = q('.f-ue-gyo', f), oku = q('.f-okuru', f), ok = q('.f-ok-gyo', f), moto = q('.hr-moto', ok).textContent, done = q('#askDone'), ta = q('#f-message', f), noz = q('.f-nozoki', f);
    function kaeru(on) { var t = on ? '送信しています' : moto; q('.hr-moto', ok).textContent = t; ok.__g && ok.__g.naoshi(t, on ? ['送信して', 'います'] : wari(ok, 'data-dan')); }
    // 送る直前の高さと、画面の位置を覚えておく。送っているあいだ、上の行と下の行が近づいて、行間は細い明かりだけになる（全体の高さは同じ）
    var ma = q('.f-ma', f), so = q('.f-soko', f), y0 = 0, ug = [], toki;
    f.addEventListener('submit', function () { hodoku(); y0 = scrollY; root.style.overflowAnchor = 'none'; f.style.setProperty('--H', f.offsetHeight + 'px'); f.style.setProperty('--B', (so.getBoundingClientRect().top - f.getBoundingClientRect().top).toFixed(0) + 'px'); ma.style.height = ma.offsetHeight + 'px'; so.style.height = so.offsetHeight + 'px'; void f.offsetHeight; }, true);
    function hodoku() { clearTimeout(toki); ug.forEach(function (x) { x.cancel(); }); ug = []; ma.style.height = so.style.height = root.style.overflowAnchor = ''; f.removeAttribute('data-modoru'); }
    // 送れなかったときは、押した所の画面のまま、行間がもう一度開いて、書いた文と知らせが出てくる
    function modosu(el) {
      var E = [[f, 'paddingTop'], [ue, 'height'], [ma, 'height'], [so, 'height']], yomu = function (x) { return getComputedStyle(x[0])[x[1]]; }, a = E.map(yomu), b, x = el || q('#askMsg', f);
      f.setAttribute('data-sugu', ''); ma.style.height = so.style.height = ''; b = E.map(yomu); f.removeAttribute('data-sugu'); scrollTo({ top: y0, behavior: 'instant' });
      function owari() { hodoku(); var r = x.getBoundingClientRect(); if (r.top < 96 || r.bottom > innerHeight - 96) x.scrollIntoView({ block: 'center', behavior: KS.ugoki() ? 'smooth' : 'auto' }); }
      if (!MA.ugoki() || !f.animate) { owari(); return; } f.setAttribute('data-modoru', '');
      ug = E.map(function (y, i) { var s = {}, e = {}; s[y[1]] = a[i]; e[y[1]] = b[i]; return y[0].animate([s, e], { duration: 600, easing: getComputedStyle(root).getPropertyValue('--tsubusu').trim() || 'ease' }); }); toki = setTimeout(owari, 610);
    }
    function kasaneru(v) {
      var s = (v.message || '').replace(/\s+/g, ''), k = s.split(/([^、。！？!?]+[、。！？!?]*)/).filter(Boolean), a = ''; while (k.length && (a.length < 7 || (a + k[0]).length < 15)) a += k.shift(); a = a.slice(0, hosoi.matches ? 17 : 24); var b = s.slice(a.length); b = (/^.{6,24}?[。、]/.exec(b) || [b.slice(0, 24)])[0].slice(0, hosoi.matches ? 17 : 24);
      if (b.length < 3) { b = a; a = q('.hr-moto', ue).textContent; }
      [a, b].forEach(function (t, i) { var x = q(i ? '.ft-shita' : '.ft-ue', done); qa('.hira', x).forEach(function (h) { h.remove(); }); x.style.setProperty('--ln', t.length); setTimeout(function () { MA.hira(x, [t]); }, 0); });
    }
    KS.fomu(f, {
      kawatta: function (s) { var n = Math.min(s.nagasa, 160), k = ['message', 'name', 'email'].filter(function (x) { return (s.atai[x] || '').trim(); }).length; f.style.setProperty('--kaita', (n / 160).toFixed(3)); f.style.setProperty('--ume', k); },
      machigai: function (el) { el.closest('.f-ran').setAttribute('data-ng', ''); if (!f.hasAttribute('data-okurichuu')) hodoku(); },
      naotta: function (el) { el.closest('.f-ran').removeAttribute('data-ng'); },
      haitta: function (x) { var r = ta.closest('.f-ran'); r.setAttribute('data-haitta', ''); setTimeout(function () { r.removeAttribute('data-haitta'); }, 1400); var c = q('#consultChoices', f); if (c && x.dokokara === 'bunrei' && c.open) { c.open = false; ta.focus({ preventScroll: false }); } },
      okurichuu: kaeru,
      okurenai: function (t, el) { modosu(el); },
      okutta: function (v) { hodoku(); kasaneru(v); f.hidden = true; done.hidden = false; done.classList.add('ft-deru'); done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center', behavior: KS.ugoki() ? 'smooth' : 'auto' }); return false; }
    });
    // 文例の札に触れると、入る文が下に見える
    if (noz) KS.bunrei().then(function (B) { var m = {}; B.forEach(function (x) { m[x.k] = x.b; }); function miseru(e) { var b = e.target.closest && e.target.closest('[data-ask]'); if (b) noz.textContent = m['ask-' + b.getAttribute('data-ask')] || ''; } f.addEventListener('pointerover', miseru); f.addEventListener('focusin', miseru); noz.textContent = m['ask-scope'] || ''; }, function () {});
  }

  // 何段かで立っている見出しは、1段目の右の端に、次の段の最初の字がのぞかないようにする。つぶれて1本になるときは、続きとして現れる
  var gyoE = MA.Gyo.prototype.egaku;
  MA.Gyo.prototype.egaku = function (h, dt, lh) {
    var ug = gyoE.apply(this, arguments), n = this.el.length, s = n > 1 && this.k === 0 && !this.v;
    if (this._shimau !== s) { this._shimau = s; for (var c = this.el[0].children, i = 1; i < c.length; i++) c[i].style.visibility = s ? 'hidden' : ''; }
    return ug;
  };
  // 上の長い答えが閉じると、押した行が上へ動く。見出しの下へ隠れてしまう分だけ画面を送って、押した行を見える所に留める
  d.addEventListener('ma:hiraku', function (e) {
    var k = (MA.kabe || []).filter(function (x) { return x.el === e.target; })[0], x = k && k.t[e.detail.i], t = k && k.el.closest('.tsu'), ue = t && q('.gyo-hako', t), t0 = performance.now(), y = -1; if (!x || !(e.detail.mae >= 0) || e.detail.mae > e.detail.i) return;
    (function f() { if (y >= 0 && Math.abs(scrollY - y) > 3) return; var s = x.s.getBoundingClientRect().top - (ue ? ue.getBoundingClientRect().bottom : 70) - 10; if (s < 0) scrollBy({ top: s, behavior: 'instant' }); y = scrollY; if (performance.now() - t0 < 900) requestAnimationFrame(f); })();
  });

  // ── はじめる
  function hajimeru() {
    qa('[data-hira]').forEach(function (h) {
      var m = q('.hr-moto', h), t = m.cloneNode(true); qa('.vh', t).forEach(function (v) { v.remove(); }); var dan = wari(h, 'data-dan'); if (!dan.length || !hosoi.matches) dan = [t.textContent.replace(/\s+/g, h.lang === 'en' ? ' ' : '')];
      function tsukuru(x) { qa('.hira', h).forEach(function (y) { y.remove(); }); var g = MA.hira(h, x, wari(h, hosoi.matches && h.hasAttribute('data-tz-sp') ? 'data-tz-sp' : 'data-tz')), m = g.hakaru; if (x.length > 1) { kakusu(g, x); g.hakaru = function (W) { m.call(g, W); if (g.ws[0]) g.ws[0].splice(1); return g; }; g.naosu(); } return g; }
      h.__g = tsukuru(dan); h.__g.naoshi = function (x, sp) { var g = tsukuru(sp && sp.length && hosoi.matches ? sp : [x]); g.naoshi = h.__g.naoshi; h.__g = g; };
    });
    qa('a[data-pdf]').forEach(function (a) { if (/PDF/.test(a.textContent)) a.classList.add('pdf-ari'); });
    qa('[data-e]').forEach(function (x) { x.__e = new E(x); });
    qa('[data-dougu]').forEach(function (x) { var f = DOUGU[x.getAttribute('data-dougu')]; if (f) f(x); });
    qa('.ba').forEach(function (x) { if (q('.ba-kaeru', x)) basho(x); });
    var f = q('#askForm'); if (f && KS) fomu(f);
    var co = q('#copyOffice'); if (co) { co.hidden = false; var li = co.closest('[hidden]'); if (li) li.hidden = false; co.addEventListener('click', function () { var t = co.textContent, c = q('link[rel=canonical]'); KS.utsusu(c ? c.href : location.href.split('#')[0], co).then(function () { shirase(co, 'コピーしました', t); }, function () { shirase(co, 'コピーできませんでした', t); }); }); }
    // 折りたたんだ説明を開くと、同じ並びのほかの段がつぶれる
    d.addEventListener('toggle', function (e) { var c = e.target; if (!c.classList || !c.classList.contains('dan-chu')) return; var o = c.closest('.dan'); if (c.open) qa('.dan-chu[open]', o).forEach(function (x) { if (x !== c) x.open = false; }); o.toggleAttribute('data-hiraita', !!q('.dan-chu[open]', o)); }, true);
    // 2つの考えの図。見えたら、行がそろい、減る
    qa('[data-ven]').forEach(function (v) { if (!window.IntersectionObserver || !MA.ugoki()) return v.classList.add('sorou'); new IntersectionObserver(function (L, o) { if (L[0].isIntersecting) { v.classList.add('sorou'); o.disconnect(); } }, { threshold: .55 }).observe(v); });
    // 小さなA4。いま読んでいる節の行が濃くなる
    var ka = q('.ka'); if (ka && KS) KS.yomi(function (s) { qa('a', ka).forEach(function (a) { a.toggleAttribute('data-ima', a.getAttribute('href') === '#' + s.id); }); });
    // 閉じた壁は、見えたときに1つ目が開く。押すと開くことが、説明なしで分かる
    function mietara(el, f) { if (!window.IntersectionObserver) return f(); new IntersectionObserver(function (L, o) { if (L[0].isIntersecting) { o.disconnect(); f(); } }, { threshold: .35 }).observe(el); }
    (MA.kabe || []).forEach(function (k) {
      mietara(k.el, function () { if (k.aki < 0 && k.t.length) k.hiraku(0); });
      // のぞいているだけの答えの中へ Tab で進んだら、そのまま全部開く（閉じると、いまいる所が消える）
      k.el.addEventListener('focusin', function (e) { var n = e.target.closest('.t-naka'); k.t.forEach(function (x, i) { if (x.n === n && i !== k.aki) k.hiraku(i); }); });
    });
    qa('.e-ba').forEach(function (x) { mietara(x, function () { if (x.__e.aki < 0) x.__e.hiraku(0); }); });
    // 書体がそろってから（長くても1.4秒）、積もった行が上から順に入る
    var ts = q('.tsumi'), haitta = function () { if (ts) ts.classList.add('mae'); }; (d.fonts ? d.fonts.ready : Promise.resolve()).then(function () { setTimeout(haitta, 90); }); setTimeout(haitta, 1400);
    MA.naosu(); modoru();
  }
  // 「戻る」で来たら、読んでいた文を、読んでいた高さに置く。組み上がるまでのあいだだけ。さわったらやめる
  function modoru() {
    var K = 'y' + location.pathname, nv = performance.getEntriesByType('navigation')[0], s = '', te = 0, t0 = performance.now(), L = function () { return qa('.s-naka :is(p,li,dt,dd,h3,summary):not([data-dougu] *)'); };
    try { s = nv && nv.type === 'back_forward' && sessionStorage.getItem(K) || ''; } catch (e) { /* しまえないだけ */ }
    addEventListener('pagehide', function () { var a = L(), i = a.findIndex(function (x) { var r = x.getBoundingClientRect(); return r.height && r.top > innerHeight * .3; }); try { sessionStorage.setItem(K, i < 0 ? '' : i + ' ' + a[i].getBoundingClientRect().top); } catch (e) { /* しまえないだけ */ } });
    s = s.split(' '); var x = s[1] && L()[s[0]]; if (!x) return;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, function () { te = 1; }, { passive: true, once: true }); });
    (function f() { if (te || performance.now() - t0 > 1800) return; var r = x.getBoundingClientRect(), z = r.top - s[1]; if (r.height && Math.abs(z) > 2) scrollBy({ top: z, behavior: 'instant' }); requestAnimationFrame(f); })();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajimeru); else hajimeru();
})();
