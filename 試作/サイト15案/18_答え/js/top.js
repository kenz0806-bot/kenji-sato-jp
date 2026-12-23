/* トップだけの動き。黒い物は、いつも床に触れたまま、ほどけて、丸まって、腰を下ろす。
   絵の連番は js/urushi.js、ここは「重さ」を受け持つ。置き場所は .mo、席は .za（css/top.css） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, U = window.URUSHI, KS = window.KS, HIROI = innerWidth > 900 && innerHeight > 560;
  function $(s, x) { return (x || d).querySelector(s); }
  function $$(s, x) { return [].slice.call((x || d).querySelectorAll(s)); }
  function hasami(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ugoki() { return U.ugoki(); }

  // ── 床と重さ ───────────────────────────────
  // 進みごとの、いちばん下の高さ（枠の幅を1として）。36枚の絵の、黒の下の端を1枚ずつ測った値
  var ASHI = [1.3085, 1.3104, 1.3133, 1.3171, 1.3211, 1.3249, 1.328, 1.3297, 1.3282, 1.3229, 1.3139, 1.3019, 1.2873, 1.2699, 1.25, 1.2276, 1.2029, 1.1759, 1.1468, 1.1159, 1.0836, 1.0506, 1.0196, .9947, .9777, .9669, .9594, .954, .9501, .948, .9483, .9501, .9516, .9522, .9523, .9523];
  var YUKA = .9523, WA = .35972, OCHI = 2850, KIJUN = 619;      // 座ったときの下の端／輪の半径／落ちる速さ（px/秒²。どの大きさでも同じ）／揺れの速さを決めた大きさ
  function ashi(t) { var p = hasami(t, 0, 1) * 35, i = Math.floor(p); return i >= 35 ? YUKA : ASHI[i] + (ASHI[i + 1] - ASHI[i]) * (p - i); }
  // 決めた点を、行き過ぎずになめらかに通る道すじ
  function michi(P) {
    var n = P.length, k = [], m = [0], i; for (i = 0; i < n - 1; i++) k.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (i = 1; i < n - 1; i++) m.push(k[i - 1] * k[i] <= 0 ? 0 : 2 * k[i - 1] * k[i] / (k[i - 1] + k[i])); m.push(0);
    function f(x) { if (x <= 0) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; var j = 0; while (x > P[j + 1][0]) j++; var h = P[j + 1][0] - P[j][0], q = (x - P[j][0]) / h, r = q * q, s = r * q; return (2 * s - 3 * r + 1) * P[j][1] + (s - 2 * r + q) * h * m[j] + (3 * r - 2 * s) * P[j + 1][1] + (s - r) * h * m[j + 1]; }
    f.T = P[n - 1][0]; f.saki = P[n - 1][1]; f.gyaku = function (t) { var l = 0, h = f.T, u = f(h) > f(0); for (var i = 0; i < 24; i++) { var c = (l + h) / 2; if ((f(c) < t) === u) l = c; else h = c; } return (l + h) / 2; }; return f;
  }
  // 閉じる：ゆっくりほどけて、尾を引きこみ、最後にきゅっと閉じる。　開く：輪がゆるんで、立ち上がる
  var TOJIRU = michi([[0, 0], [.36, .05], [.72, .17], [1, .34], [1.14, .56], [1.25, .78], [1.36, .92], [1.56, 1]]), HIRAKU = michi([[0, 1], [.12, .985], [.32, .86], [.54, .5], [.74, .17], [.98, 0]]), HANBUN = michi([[0, 0], [.36, .05], [.72, .17], [1.04, .36], [1.4, .5]]);

  // ── 物1つ ────────────────────────────────
  var zenbu = [];
  function Mono(el, t, o) {      // o：立っているあいだ、席より右に寄っている量（枠の幅に対して）。丸まりながら、左へ滑って着く
    var s = this, c = d.createElement('canvas'), te = d.createElement('span'); te.className = 'mo-te'; s.el = el; s.c = c; s.te = te; s.t = s.m = t || 0; s.tv = s.y = s.v = s.th = s.w = s.x = 0; s.yuka = 0; s.yoko = 0; s.zure = o || 0; s.kata = 90; s.nebari = 19; s.nagare = null; s.sei = false;
    s.e = new U.Mono(c, { na: 'index', t: s.t, ookii: HIROI });
    s.yonda = s.e.yonda.then(function () { el.append(c, te); s.aru = true; s.hakaru(); s.okeru(); el.setAttribute('data-aru', ''); U.okosu(); return s; });
    te.addEventListener('pointerdown', function (e) { if (e.button) return; s.shizuka(false); s.e.fureru(e); s.tsutsuku(); });      // 触れた所に、指の跡。つつくと、わずかに揺れる
    U.kakeru(function (dt) { return s.tick(dt); }); zenbu.push(s);
  }
  Mono.prototype.hakaru = function () { this.u = this.el.offsetWidth; this.om = 1.7 * 2 * Math.PI * Math.sqrt(KIJUN / Math.max(40, this.u)); this.Y = this.y = this.taka(); };
  Mono.prototype.taka = function () { return this.yuka + (YUKA - ashi(this.t)) * this.u; };      // 足が床に着く高さ
  Mono.prototype.kaku = function () { this.e.susumeru(this.t); var q = hasami((this.t - .5) / .4, 0, 1); this.x = this.th * WA * this.u + this.zure * this.u * (1 - q * q * (3 - 2 * q)); this.el.style.transform = 'translate(' + (this.yoko + this.x).toFixed(2) + 'px,' + this.y.toFixed(2) + 'px) rotate(' + this.th.toFixed(5) + 'rad)'; };
  Mono.prototype.okeru = function (t) { var s = this; if (t !== undefined) s.t = s.m = t; s.nagare = null; s.tv = s.v = s.th = s.w = 0; s.Y = s.y = s.taka(); s.kaku(); s.shizuka(true); };      // 動かさずに、その姿で置く
  Mono.prototype.ni = function (t, yowaku) { this.m = hasami(t, 0, 1); this.kata = yowaku ? 30 : 90; this.nebari = yowaku ? 11 : 19; this.nagare = null; this.shizuka(false); U.okosu(); };
  Mono.prototype.nagasu = function (f, o) { o = o || {}; this.nagare = { f: f, k: f.gyaku(this.t), h: 1 / hasami(Math.sqrt(this.u / KIJUN), .7, 1.05), tochuu: o.tochuu, owari: o.owari }; this.utta = f.saki < .6; this.shizuka(false); U.okosu(); };
  Mono.prototype.shizuka = function (on) { on = !!on && this.t > .9995; if (on !== this.sei) { this.sei = on; this.el.toggleAttribute('data-sei', on); } };
  Mono.prototype.tsutsuku = function () { if (this.t > .9 && !this.nagare && ugoki()) this.w -= .022 * this.om; U.okosu(); };
  Mono.prototype.tick = function (dt) {
    var s = this; if (!s.aru || !s.u) return false;
    var n = s.nagare; if (!n && !s.owari && Math.abs(s.m - s.t) < .0004 && Math.abs(s.tv) < .002 && Math.abs(s.y - s.taka()) < .04 && Math.abs(s.v) < 6 && Math.abs(s.th) < .0005 && Math.abs(s.w) < .02) {
      if (s.nemuru) return false; s.nemuru = true; s.t = s.m; s.tv = s.v = s.th = s.w = 0; s.Y = s.y = s.taka(); s.kaku(); s.shizuka(true); if (s.suwatta) s.suwatta(); return false;
    }
    s.nemuru = false; var k = Math.max(1, Math.ceil(dt * 240)), q = dt / k;
    while (k--) {
      if (n) { n.k += q * n.h; s.t = n.f(n.k); if (n.tochuu && n.tochuu(s)) n.tochuu = null; if (n.k >= n.f.T) { s.t = s.m = n.f.saki; s.tv = 0; s.nagare = null; if (n.owari) n.owari(s); n = null; } }
      else { s.tv += (s.kata * (s.m - s.t) - s.nebari * s.tv) * q; s.t = hasami(s.t + s.tv * q, 0, 1); }
      if (s.hako) { s.hako.k += q / s.hako.T; var b = Math.min(1, s.hako.k); s.yoko = s.hako.a * (1 - b); if (b >= 1) s.hako = null; }
      var Y = s.taka(), vY = (Y - s.Y) / q; s.Y = Y; if (Math.abs(vY) > 6000) vY = 0; s.v += OCHI * q; s.y += s.v * q;
      if (s.y >= Y) { var a = s.v - vY; s.y = Y; s.v = vY; if (a > 190 && !s.utta && s.t > .55) { s.utta = true; s.v = vY - a * .2; s.w -= (s.muki || 1) * .052 * hasami(Math.sqrt(KIJUN / s.u), 1, 2.6) * hasami(a / 900, .35, 1.1) * s.om; if (s.chakuchi) s.chakuchi(a); } }
      s.w -= (s.om * s.om * s.th + .5 * s.om * s.w) * q; s.th += s.w * q;
    }
    s.kaku(); if (s.oshi) s.oshi(dt); return true;
  };

  // ── 座った拍子に、となりの字が、わずかに押される ───────────────────
  function Oshi(s, gyou, sukima) {      // gyou：字の入った行、sukima：字と輪のすき間（px を返す）
    var ji = null, rireki = [], ato = 0;
    s.chakuchi = (function (mae) { return function (a) { if (mae) mae(a); if (!ji) wakeru(); ato = 1.1; }; })(s.chakuchi);
    function wakeru() {
      ji = []; rireki = []; var hako = $$('.nb', gyou); (hako.length ? hako : [gyou]).forEach(function (x) { [].slice.call(x.childNodes).forEach(function (t) { if (t.nodeType !== 3) return; var f = d.createDocumentFragment(); [].forEach.call(t.data, function (c) { var i = d.createElement('i'); i.className = 'oi'; i.textContent = c; f.appendChild(i); ji.push(i); }); x.replaceChild(f, t); }); });
      var soko = ji[ji.length - 1].getBoundingClientRect().bottom; ji = ji.reverse(); s.osu = ji.filter(function (i) { return Math.abs(i.getBoundingClientRect().bottom - soko) < 4; });
    }
    function modosu() { ji.forEach(function (i) { i.replaceWith(d.createTextNode(i.textContent)); }); gyou.normalize(); ji = null; }
    s.suwatta = function () { if (ji) modosu(); };
    s.oshi = function (dt) {
      if (!ji) return; ato -= dt; rireki.unshift([dt, Math.min(0, s.x + s.yoko + sukima())]); if (rireki.length > 60) rireki.pop();
      s.osu.forEach(function (i, n) { var t = n * .026, k = 0, p = 0; while (k < rireki.length && t >= 0) { p = rireki[k][1]; t -= rireki[k][0]; k++; } if (t > 0) p = 0; p *= Math.pow(.74, n); i.style.transform = Math.abs(p) > .05 ? 'translateX(' + p.toFixed(2) + 'px)' : ''; });
      if (ato <= 0) modosu();
    };
  }

  // ── 最初の画面 ─────────────────────────────
  var t1 = $('.t1'), oo = null, ima = 0, tsugi = 0, jotai = '', machi = 0, osite = false, kaeta = true, toi = $$('.t1-toi p');
  function joutai(x) { jotai = x; t1.setAttribute('data-u', x); }
  // 問いを替える。最初の画面・道具・両方の押す所が、いっしょに替わる
  function toiKae(i) { ima = i; kaeta = true; toi.forEach(function (p, k) { p.hidden = k !== i; }); $$('.t1-gyou button, .kt-erabu button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-w') === i)); }); if (dougu) dougu.kaeru(i); }
  function tojiru() { joutai('tojiru'); oo.muki = 1; oo.nagasu(TOJIRU); }
  function hodoku(i) {
    tsugi = i; if (!oo || !oo.aru || !ugoki() || t1.getBoundingClientRect().bottom < 80) { toiKae(i); return; }
    if (jotai === 'matsu') { toiKae(i); machi = 1.05; return; }
    kaeta = false; joutai('hodoku'); oo.nagasu(HIRAKU, { owari: function () { if (!kaeta) toiKae(tsugi); joutai('matsu'); machi = .95; } });
  }
  function osamaru() { if (oo) { oo.okeru(1); } joutai('owari'); shirushi(true); }
  // 題の横の小さな印も、答えが出るまでは「？」
  var inn = $('link[rel="icon"]'), moto = inn && inn.href;
  function shirushi(maru) { if (!inn) return; inn.href = maru ? moto : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#E9ECEE"/><g fill="none" stroke="#0E1113" stroke-linecap="round" stroke-width="9.5"><path d="M21 24.5C21 17 26 13 32 13s11.500 4 11.500 10.500c0 8-11 8.500-11 18"/><path d="M32.300 53v.1"/></g></svg>'); }

  if (t1) {
    var oomono = $('.mo-oo', t1);
    if (!ugoki() || scrollY > innerHeight * .6) { oomono.setAttribute('data-sei', ''); joutai('owari'); }
    else { joutai('matsu'); machi = .95; shirushi(false); }
    var hajimeru = function () {
      oo = new Mono(oomono, jotai === 'owari' ? 1 : 0, .075); var te = oo.te;
      oo.chakuchi = function () { joutai('owari'); shirushi(true); };
      new Oshi(oo, $('.t1-ji', t1), function () { return HIROI ? oo.u * .012 : 99; });
      U.kakeru(function (dt) {
        if (!oo.aru) return false;
        oomono.toggleAttribute('data-tatsu', jotai === 'matsu' && oo.t < .0006 && !oo.e.ato.length && Math.abs(oo.y - oo.taka()) < .3);      // じっと立っているあいだは、細かい静止の絵
        if (jotai === 'hodoku' && !kaeta && oo.t < .42) toiKae(tsugi);
        if (jotai !== 'matsu') return false; if (!osite) machi -= dt; if (machi <= 0) tojiru(); return true;
      });
      te.addEventListener('pointerdown', function (e) { if (e.button) return; osite = true; if (jotai !== 'matsu') hodoku((ima + 1) % toi.length); else if (jotai === 'matsu') oo.ni(.1); });
      ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { if (!osite) return; osite = false; if (jotai === 'matsu') machi = oo.t > .02 ? 0 : Math.max(machi, .75); }); });
      te.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && jotai === 'owari' && !oo.nagare) oo.ni(.9); });
      te.addEventListener('pointerleave', function () { if (jotai === 'owari' && !oo.nagare) oo.ni(1, true); });
      return oo.yonda;
    };
    $$('.t1-gyou button').forEach(function (b) { b.addEventListener('click', function () { hodoku(+b.getAttribute('data-w')); }); });
  }

  // ── 道具：問いを選ぶと見本が入り、書きかえて、写せる。根拠の行が空いているあいだは、閉じきらない ──────
  var dougu = null, kami = $('#ktKami');
  if (kami) dougu = (function () {
    var ran = $$('textarea', kami), bt = $$('.kt-erabu button'), atai = bt.map(function (b) { return JSON.parse(b.getAttribute('data-kotae')); }), q = $('#ktQ'), iu = $('#ktShirase'), motoIu = iu.textContent, m = null, i0 = 0, toki = 0;
    var bun = bt.map(function (b) { return b.innerHTML.replace(/<i class="tsubu".*?<\/i>/, ''); });
    function aru(k) { return !!ran[k].value.trim(); }
    function katachi() { var n = [0, 1, 2].filter(aru).length; return n === 3 ? 1 : !aru(2) ? n * .19 : .62; }      // 根拠が無いと、点が輪の外に残る
    function sei() { if (m) { if (ugoki()) m.ni(katachi()); else m.okeru(katachi()); } }
    function takasa(x) { if (CSS.supports('field-sizing', 'content')) return; x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; }
    function ireru(k) { ran[k].value = atai[i0][k]; takasa(ran[k]); }
    ran.forEach(function (x, k) { takasa(x); x.addEventListener('input', function () { atai[i0][k] = x.value; takasa(x); iu.textContent = motoIu; sei(); }); });
    bt.forEach(function (b, i) { b.addEventListener('click', function () { hodoku(i); if (i0 !== i) toiKae(i); }); });
    kami.addEventListener('submit', function (e) {
      e.preventDefault(); var na = $$('label', kami).map(function (l) { return l.textContent; }), t = q.textContent + '\n' + ran.map(function (x, k) { return na[k] + '：' + x.value.trim(); }).join('\n');
      KS.utsusu(t, ran[0]).then(function () { iu.textContent = aru(2) ? '写しました。' : '写しました。根拠になる資料が、まだ空いています。'; if (!aru(2)) ran[2].focus({ preventScroll: true }); }, function () { iu.textContent = '写せませんでした。文字を選んで、写してください。'; });
    });
    return {
      kaeru: function (i) {
        if (i === i0) return; i0 = i; q.innerHTML = bun[i]; iu.textContent = motoIu; var r = kami.getBoundingClientRect(), mieru = m && m.aru && ugoki() && r.top < innerHeight && r.bottom > 0; clearTimeout(toki);
        if (!mieru) { ran.forEach(function (x, k) { ireru(k); }); if (m && m.aru) m.okeru(katachi()); return; }
        ran.forEach(function (x) { x.value = ''; }); m.ni(0); var k = 0; (function tsugi() { ireru(k); m.ni(k === 2 ? katachi() : (k + 1) * .19); if (++k < 3) toki = setTimeout(tsugi, 260); })();
      },
      tsukuru: function () { m = new Mono($('.mo-kt', kami), katachi()); return m; }
    };
  })();

  // ── 終わり：一文の続きを書くほど、「？」が閉じる。送信も保存もしない ───────────────
  var tz = $('#tsuzuki'), owari = null;
  if (tz) owari = (function () {
    var x = $('#q'), iu = $('#owShirase'), motoIu = iu.textContent, dare = $('label', tz).textContent, m = null;
    function bun() { return x.value.replace(/[\s。．.]+$/, '').replace(/\s*\n\s*/g, ''); }
    function katachi() { var n = bun().length; return n ? Math.min(1, .3 + n * .1) : 0; }
    function sei() { var n = x.value.length; tz.setAttribute('data-naga', n > 24 ? 2 : n > 9 ? 1 : 0); if (!CSS.supports('field-sizing', 'content')) { x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; } iu.textContent = motoIu; if (m) { if (ugoki()) m.ni(katachi()); else m.okeru(katachi()); } }
    x.addEventListener('input', sei); x.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (tz.requestSubmit) tz.requestSubmit(); } });
    tz.addEventListener('submit', function (e) { e.preventDefault(); if (!bun()) { x.focus(); return; } KS.utsusu(dare + bun() + '。', x).then(function () { iu.textContent = '写しました。このまま、お問い合わせの欄に貼れます。'; }, function () { iu.textContent = '写せませんでした。文字を選んで、写してください。'; }); });
    if (x.value) sei();
    return { tsukuru: function () { m = new Mono($('.mo-ow', tz), katachi()); return m; } };
  })();

  // ── 見える所まで来たら、閉じる物たち ─────────────────────────
  var matsu = [];
  function kuru() {
    var H = innerHeight; matsu = matsu.filter(function (x) {
      if (!x.m.aru) return true; if (!ugoki()) { x.sugu(); return false; } var r = x.el.getBoundingClientRect(); if (r.top > H * x.line) return true;
      if (r.bottom < 0) x.sugu(); else setTimeout(x.hajime, x.okure || 0); return false;
    });
    if (t1 && oo && oo.aru && jotai !== 'owari' && t1.getBoundingClientRect().bottom < 0) { if (!kaeta) toiKae(tsugi); osamaru(); }
  }
  function tsuginoMono() {
    // 3つの業務：問いの終わりに立つ「？」が、丸まって、答えの終わりへ落ちる
    $$('.w').forEach(function (w) {
      var za = $('.za-w', w), ta = $('.w-tatsu', w), m = new Mono($('.mo-w', w), 0, .075), dai = $('.w-dai', w), dx = 0, dy = 0;
      function hakaru() { var a = ta.getBoundingClientRect(), b = za.getBoundingClientRect(), u = m.u || m.el.offsetWidth; dx = a.left - b.left - u * .15 - m.el.offsetLeft; dy = a.bottom - b.bottom; }
      m.yonda.then(function () { hakaru(); if (ugoki()) { m.yoko = dx; m.yuka = dy; m.okeru(0); } else m.okeru(1); w.setAttribute('data-aru', ''); });
      m.hakaraseru = function () { hakaru(); if (m.tatsu !== false && ugoki()) { m.yoko = dx; m.yuka = dy; } };
      m.chakuchi = function () { w.setAttribute('data-owari', ''); }; new Oshi(m, dai, function () { return m.u * .03; });
      matsu.push({ el: dai, m: m, line: .7, sugu: function () { w.setAttribute('data-owari', ''); m.tatsu = false; m.yoko = m.yuka = 0; m.okeru(1); }, hajime: function () {
        m.tatsu = false; m.muki = dx < 0 ? -1 : 1; m.nagasu(TOJIRU, { tochuu: function (s) { if (s.t < .5) return false; s.yuka = 0; s.Y = s.taka(); s.hako = { a: dx, k: 0, T: Math.sqrt(2 * Math.max(10, -dy) / OCHI) * 1.04 }; return true; } });
      } });
    });
    var km = $('.mo-kime'); if (km) { var mk = new Mono(km, 0, HIROI ? .075 : 0); new Oshi(mk, km.closest('.gyo') || km.parentNode, function () { return mk.u * .012; }); mk.yonda.then(function () { if (!HIROI && ugoki()) mk.okeru(.68); }); matsu.push({ el: km.closest('.kime'), m: mk, line: .62, sugu: function () { mk.okeru(1); }, hajime: function () { mk.nagasu(TOJIRU); } }); }      // せまい画面では、立つと上の行に当たるので、丸まりかけから
    // 進め方：同じ床に、立った姿・丸まりかけ・座った姿
    $$('.mo-fl').forEach(function (el, i) { var m = new Mono(el, 0), li = el.closest('li'); matsu.push({ el: li, m: m, line: .5, okure: i * 170, sugu: function () { m.okeru(i / 2); }, hajime: function () { if (i) m.nagasu(i === 1 ? HANBUN : TOJIRU); } }); });
    if (dougu) dougu.tsukuru(); if (owari) owari.tsukuru();
    Promise.all(zenbu.map(function (m) { return m.yonda; })).then(kuru, function () { }); KS.yomi(kuru);
  }

  // ── 始まり ───────────────────────────────
  function junbi() { window.__ready = true; }
  var oya = t1 ? hajimeru() : 0; Promise.all([d.fonts ? d.fonts.ready : 0, oya]).then(junbi, junbi);
  function ato() { setTimeout(tsuginoMono, 60); } if (d.readyState === 'complete') ato(); else addEventListener('load', ato);
  function hakarinaosu() { zenbu.forEach(function (m) { if (!m.aru) return; var u = m.u; m.u = m.el.offsetWidth; if (m.hakaraseru) m.hakaraseru(); if (u !== m.u || m.hakaraseru) { m.hakaru(); if (!m.nagare) m.kaku(); } }); }
  var haba = innerWidth; addEventListener('resize', function () { if (innerWidth === haba && !HIROI) return; haba = innerWidth; hakarinaosu(); }); if (d.fonts && d.fonts.ready) d.fonts.ready.then(hakarinaosu);
  function zenbuOku() { matsu.forEach(function (x) { if (x.m.aru) x.sugu(); }); matsu = []; if (oo && oo.aru) { if (!kaeta) toiKae(tsugi); osamaru(); } zenbu.forEach(function (m) { if (m.nagare) m.okeru(m.nagare.f.saki); }); }
  d.addEventListener('ks:ugoki', function (e) { if (!e.detail) zenbuOku(); }); addEventListener('beforeprint', zenbuOku);      // 動きを止めたとき・紙に刷るときは、全部、答えの出た姿で置く
  // つぎのページへ行くとき、いま見えている黒い物が、そのまま次の「？」になる
  addEventListener('pageswap', function (e) { if (!e.viewTransition) return; var k = null, o = 0; zenbu.forEach(function (m) { m.el.style.viewTransitionName = 'none'; var r = m.el.getBoundingClientRect(); if (r.bottom > 40 && r.top < innerHeight - 40 && r.width > o) { o = r.width; k = m.el; } }); if (k) k.style.viewTransitionName = 'maru'; });
  addEventListener('pageshow', function (e) { if (e.persisted) zenbu.forEach(function (m) { m.el.style.viewTransitionName = ''; }); });
  // 手で1コマずつ進めるとき：window.__manual = true にしてから window.__tick(秒, 回数)
  window.__tick = function (dt, n) { n = n || 1; while (n--) U.mawasu(dt || 1 / 60); };
})();
