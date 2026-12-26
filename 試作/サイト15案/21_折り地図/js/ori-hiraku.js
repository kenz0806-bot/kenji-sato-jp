/* 包みの角を、1か所引いてひらく仕掛け（トップの1年の日程も、下層の包みも、これ1つ）
   ORI.ugokasu(f)          コマ送りに加わる。f(dt) が false を返すと抜ける（requestAnimationFrame はページに1本だけ）
   ORI.bane(x, w, z)       ばね。w 速さ、z 1＝行き過ぎない
   ORI.suri(要素)          ふつうの HTML を、1字ずつ位置を測って絵にする（紙に刷る絵）
   ORI.hiraku({...})       仕掛けを組む。戻り値の ake(true/false) でひらく・たたむ
   ORI.men(k, 要素の並び)  HTML の面そのものを折る（メニュー） */
(function () {
  'use strict';
  var W = window, D = document, ORI = W.ORI, lerp = ORI.lerp, hasami = ORI.hasami, nameraka = ORI.nameraka;

  /* ---- コマ送り ---- */
  var shigoto = [], raf = 0, mae = 0;
  function susumu(dt) { shigoto.slice().forEach(function (f) { if (f(dt) === false) shigoto.splice(shigoto.indexOf(f), 1); }); }
  function koma(t) { raf = 0; var dt = Math.min(.05, Math.max(.001, (t - mae) / 1000)); mae = t; susumu(dt); mawasu(); }
  function mawasu() { if (!raf && shigoto.length && !W.__manual && !D.hidden) raf = requestAnimationFrame(koma); }
  ORI.ugokasu = function (f) { if (shigoto.indexOf(f) < 0) shigoto.push(f); if (!raf) mae = performance.now(); mawasu(); };
  W.__tick = function (dt, n) { for (n = n || 1; n-- > 0;) susumu(dt || 1 / 60); };
  D.addEventListener('visibilitychange', function () { mae = performance.now(); mawasu(); });
  ORI.bane = function (x, w, z) {
    var b = { x: x, v: 0, to: x, w: w || 9, z: z || 1, oku: function (y) { b.x = b.to = y; b.v = 0; return b; }, koma: function (dt) { for (var n = Math.ceil(dt / .008), h = dt / n; n--;) { b.v += (b.w * b.w * (b.to - b.x) - 2 * b.z * b.w * b.v) * h; b.x += b.v * h; } return b.x; }, tomatta: function (e) { return Math.abs(b.to - b.x) < (e || .0004) && Math.abs(b.v) < (e || .0004) * 12; } };
    return b;
  };
  var ugoki = function () { return W.KS && KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches; };

  /* ---- 刷る：いま画面にある字・線・点の位置を測り、同じ所に描く。だから、ひらききって HTML に替わっても1pxもずれない ---- */
  ORI.suri = function (el, saidai) {
    var R = el.getBoundingClientRect(); if (!R.width || !R.height) return null;
    var s = Math.min((saidai || 2300) / R.width, (saidai || 2300) / R.height, 3), c = D.createElement('canvas'); c.width = Math.round(R.width * s); c.height = Math.round(R.height * s);
    var x = c.getContext('2d'), han = D.createRange(), tate = {}; x.scale(c.width / R.width, c.height / R.height); x.translate(-R.left, -R.top); x.textBaseline = 'alphabetic';
    (function aruku(e) {
      var mw = !e._m && e.getAttribute && e.getAttribute('data-mawasu');      // 回して組んだ所（たたんだときの表紙）。まっすぐに戻して測り、同じ中心で回して刷る
      if (mw) { var rb = e.getBoundingClientRect(), mx = rb.left + rb.width / 2, my = rb.top + rb.height / 2; e._m = 1; e.style.transform = 'none'; x.save(); x.translate(mx, my); x.rotate(mw * Math.PI / 180); x.translate(-mx, -my); aruku(e); x.restore(); e.style.transform = ''; e._m = 0; return; }
      var g = getComputedStyle(e); if (g.display === 'none' || e.hasAttribute('data-surazu') || g.opacity === '0' || (g.visibility === 'hidden' && e !== el && e.style.visibility === 'hidden') || (e.classList.contains('vh'))) return;
      if (e !== el && !(e instanceof SVGElement)) {
        var r = e.getBoundingClientRect(), bg = g.backgroundColor, en = parseFloat(g.borderTopLeftRadius) >= r.width / 2 - .5 && r.width > 0 && r.width === r.height || g.borderTopLeftRadius === '50%';
        if (r.width && r.height && g.display !== 'inline') {
          if (bg !== 'transparent' && !/, 0\)$/.test(bg)) { x.fillStyle = bg; if (en) { x.beginPath(); x.ellipse(r.left + r.width / 2, r.top + r.height / 2, r.width / 2, r.height / 2, 0, 0, 7); x.fill(); } else x.fillRect(r.left, r.top, r.width, r.height); }
          var h = [parseFloat(g.borderTopWidth), parseFloat(g.borderRightWidth), parseFloat(g.borderBottomWidth), parseFloat(g.borderLeftWidth)], ik = [g.borderTopColor, g.borderRightColor, g.borderBottomColor, g.borderLeftColor];
          if (en && h[0]) { x.strokeStyle = ik[0]; x.lineWidth = h[0]; x.beginPath(); x.ellipse(r.left + r.width / 2, r.top + r.height / 2, (r.width - h[0]) / 2, (r.height - h[0]) / 2, 0, 0, 7); x.stroke(); }
          else[[r.left, r.top, r.width, h[0]], [r.right - h[1], r.top, h[1], r.height], [r.left, r.bottom - h[2], r.width, h[2]], [r.left, r.top, h[3], r.height]].forEach(function (b, n) { if (h[n] && !/, 0\)$/.test(ik[n])) { x.fillStyle = ik[n]; x.fillRect(b[0], b[1], b[2], b[3]); } });
        }
      }
      if (e.value && /^(INPUT|TEXTAREA)$/.test(e.tagName) && !/^(radio|checkbox|submit|button)$/.test(e.type)) {        // 欄に書いた字も、紙に残る
        var b = e.getBoundingClientRect(), px = parseFloat(g.paddingLeft), hy = parseFloat(g.lineHeight) || parseFloat(g.fontSize) * 1.7, fz = parseFloat(g.fontSize), haba = e.clientWidth - px * 2, yy = b.top + parseFloat(g.paddingTop) + hy / 2 + fz * .36; x.font = g.fontWeight + ' ' + g.fontSize + ' ' + g.fontFamily; x.fillStyle = g.color;
        e.value.split('\n').forEach(function (l) { var t = ''; for (var i = 0; i <= l.length; i++) { if (i === l.length || x.measureText(t + l[i]).width > haba) { if (yy < b.bottom - 4) x.fillText(t, b.left + px, yy); yy += hy; t = ''; } t += l[i] || ''; } });
      }
      for (var n = e.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 1) aruku(n);
        else if (n.nodeType === 3 && /\S/.test(n.data) && !(e instanceof SVGElement)) {
          var f = g.fontStyle + ' ' + g.fontWeight + ' ' + g.fontSize + ' ' + g.fontFamily; x.font = f; x.fillStyle = g.color; if (!tate[f]) { var m = x.measureText('永'); tate[f] = [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent]; }
          var a = tate[f][0], d = tate[f][1], t = n.data;
          for (var i = 0; i < t.length; i++) { var u = t.codePointAt(i) > 65535 ? 2 : 1; if (/\s/.test(t[i])) continue; han.setStart(n, i); han.setEnd(n, i + u); var L = han.getClientRects(), q = L[L.length - 1]; if (q && q.width) x.fillText(t.substr(i, u), q.left, q.top + a * q.height / (a + d)); i += u - 1; }
        }
      }
    })(el);
    return c;
  };

  /* ---- 仕掛け ----
     butai     絵を置く箱（この箱いっぱいに canvas を敷く）
     tsutsumi  たたんだ包みの居場所（この箱に収まる大きさで置く）
     kami      ひらいた1枚。ふつうの HTML。幅と高さは CSS で決める
     tsumami   角の button（1つでも、並びでも）。いつも角の先に付いてくる
     kata()    {retsu, dan, muki}  面の数と向き。1面の縦横は、kami の実際の大きさから決まる
     iro       {omote, ura}
     ue        上に空けておく高さ（頭の帯の分。px）
     e         刷る絵が先にあるとき（無ければ kami を測って刷る）
     mae()     触れる前。mukau(true/false) ひらき始め・たたみ始め。hiraita(true/false) HTML に替わる・戻る。owatta(p) 落ち着いたとき
     kawatta(p, 状態)   ひらき具合が変わるたび
     mawasu(p) 机の上での回し方（度）。閉じた包みの表の字を、読む向きにそろえるとき
     itsumo()  true なら、たたんだままでも刷っておく（表紙に字があるとき）
     koi(p), sure(p)  刷った字の濃さと、折り目の擦れの濃さ（0〜1。無ければ、いつも1）
     S.michi   関数を入れると、その間だけ {p, cx, cy, shaku, katamuki, kyori, koi, kage} のとおりに描く（ひらき具合 S.p と、角の button は動かさない）
     shin      進みを外で決めるとき（トップは、スクロールの位置が決める）{hiita(p), hanashita(先), oshita()} */
  ORI.hiraku = function (z) {
    var B = z.butai, KA = z.kami, TL = [].concat(z.tsumami || []), cv = D.createElement('canvas'); cv.className = 'ori-cv'; cv.setAttribute('aria-hidden', 'true');
    var g = ORI.gaka(cv, z.iro); if (!g) return null; B.insertBefore(cv, B.firstChild);
    var S = { p: z.hajime || 0 }, k = null, w = 1, h = 1, s0 = 1, s1 = 1, c0 = [0, 0], c1 = [0, 0], hyou = [], P = ORI.bane(S.p, z.hayasa || 4.4), uki = ORI.bane(.42, 16, .55), zx = ORI.bane(0, 13, .72), zy = ORI.bane(0, 13, .72), sawari = ORI.bane(0, 10, .8), nigiri = null, shizuka = 0, yoko = false, surimachi = true, akete = null, d0 = ORI.MIRU, mieru = true;
    S.k = function () { return k; };
    var oru = function (p) { return z.mawasu ? k.oku(p, { mawasu: z.mawasu(p, k) * Math.PI / 180 }) : k.oku(p); }, f0 = null;
    // 紙の枚数が増えた分だけ厚くする。包みの置き場所と大きさは変えない
    S.atsuku = function (a) { f0.atsu = a; k = ORI.kami(f0); g.kami(k); if (hyou.length) S.kaku(); };
    // 閉じた居場所から、ひらいた居場所まで。大きさは比で、場所はまっすぐに移る
    var moto = function (p) { var e = nameraka(0, 1, p) * .35 + p * .65; return { cx: lerp(c0[0], c1[0], e), cy: lerp(c0[1], c1[1], e), shaku: Math.exp(lerp(Math.log(s0), Math.log(s1), Math.pow(p, .8))), katamuki: d0 * (1 - nameraka(.12, .97, p)), kyori: lerp(9, 24, p) }; };
    // 途中の紙が画面の外へ出ないように、ひらき具合ごとに、収まる大きさと場所を先に計算しておく（両端では、動かさない）
    var yose = null, oki = S.oki = function (p) { var q = moto(p), i, f, a, b; if (!yose) return q; p = hasami(p, 0, 1) * 60; i = Math.min(59, Math.floor(p)); f = p - i; a = yose[i]; b = yose[i + 1]; q.cx += lerp(a[0], b[0], f); q.cy += lerp(a[1], b[1], f); q.shaku *= lerp(a[2], b[2], f); return q; };
    function osame() {
      var mx = Math.max(12, w * .028), mt = z.ue || 66, mb = Math.max(24, h * .04), hh = Math.min(h, innerHeight), t = [], i, n;
      for (i = 0; i <= 60; i++) {
        var q = moto(i / 60), c = ORI.kamera(q), T = oru(i / 60).ten, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (n = 0; n < T.length; n += 3) { var g2 = ORI.gamen(c, [T[n], T[n + 1], T[n + 2]]); x0 = Math.min(x0, g2[0]); x1 = Math.max(x1, g2[0]); y0 = Math.min(y0, g2[1]); y1 = Math.max(y1, g2[1]); } if (!i) S.soto = [x0, y0, x1, y1];       // たたんだ包みの外形
        var s = Math.min(1, (w - 2 * mx) / (x1 - x0), (hh - mt - mb) / (y1 - y0)); x0 = q.cx + (x0 - q.cx) * s; x1 = q.cx + (x1 - q.cx) * s; y0 = q.cy + (y0 - q.cy) * s; y1 = q.cy + (y1 - q.cy) * s;
        t.push([x0 < mx ? mx - x0 : x1 > w - mx ? w - mx - x1 : 0, y0 < mt ? mt - y0 : y1 > hh - mb ? hh - mb - y1 : 0, s]);
      }
      t[0] = t[60] = [0, 0, 1];
      for (n = 0; n < 4; n++) t = t.map(function (v, i) { if (i < 1 || i > 59) return v; var r = Math.min(4, i >> 1, 60 - i), a = [0, 0, 0], m; for (m = -r; m <= r; m++) t[i + m].forEach(function (x, j) { a[j] += x / (2 * r + 1); }); return a; });
      yose = t;
    }
    var kado = function (p) { var o = oru(p), T = o.ten, n = T.length - 3; return ORI.gamen(ORI.kamera(oki(p)), [T[n], T[n + 1], T[n + 2]]); };
    S.hakaru = function () {
      var b = B.getBoundingClientRect(), t = z.tsutsumi.getBoundingClientRect(), m = KA.getBoundingClientRect(), f = z.kata(); if (!b.width || !m.width) return false; yoko = f.muki === 'yoko';
      w = b.width; h = b.height; f.w = 1; f.h = (m.height / f.dan) / (m.width / f.retsu); var na = JSON.stringify(f);
      if (na !== S.na) { S.na = na; f0 = f; k = ORI.kami(f); g.kami(k); }
      s0 = ORI.osameru(f.atsu ? ORI.kami(Object.assign({}, f, { atsu: 0 })) : k, t.width, t.height) * (z.ookisa || 1); s1 = m.width / k.haba; TL.forEach(function (e) { var q = (e.offsetParent || B).getBoundingClientRect(); e._o = [b.left - q.left, b.top - q.top]; e.style.left = e.style.top = 0; });
      c0 = [t.left - b.left + t.width / 2, t.top - b.top + t.height / 2]; c1 = [m.left - b.left + m.width / 2, m.top - b.top + m.height / 2];
      g.okisa(w, h, Math.min(W.devicePixelRatio || 1, 2)); yose = null; osame(); hyou = []; for (var i = 0; i <= 60; i++) hyou.push(kado(i / 60)); S.saki = hyou[0]; surimachi = true; S.kaku(); return true;
    };
    S.suru = function () { surimachi = true; if (akete) return; ugokidasu(); };
    S.kaku = function (saigo) {
      if (!k) return; if (surimachi && (S.p > .004 || z.itsumo && z.itsumo())) { surimachi = false; g.suru(z.e || ORI.suri(KA)); }
      var m = S.michi && S.michi(), p = m ? m.p : S.p, q = m || oki(Math.min(1, p)); q.o = oru(p); q.cx += zx.x; q.cy += zy.x; q.tsumami = m && m.tsumami !== undefined ? m.tsumami : uki.x; q.saigo = !!saigo; if (!m) q.koi = akete && !S.hakkiri ? 0 : z.koi ? z.koi(p) : 1; q.sure = (yoko ? lerp(1, .46, nameraka(.7, 1, p)) : 1) * (z.sure ? z.sure(p) : 1);       // 横長の面では、字が折り目をまたぐ。平らになるほど、擦れを薄くして字を立てる
      g.kaku(q); if (m) return;
      var C = g.gamen(g.saki), E = g.gamen(g.kadoTen); TL.forEach(function (e) { e.style.transform = 'translate(' + ((C[0] + E[0]) / 2 + (e._o ? e._o[0] : 0)).toFixed(1) + 'px,' + ((C[1] + E[1]) / 2 + (e._o ? e._o[1] : 0)).toFixed(1) + 'px)'; });
    };
    function aruHiraki(a) { TL.forEach(function (e) { e.setAttribute('aria-expanded', String(!!a)); }); }
    function shiraseru() { var a = S.p > .9992; if (a !== akete) { akete = a; B.classList.toggle('hiraita', a); aruHiraki(P.to > .5); if (z.hiraita) z.hiraita(a); } if (z.kawatta) z.kawatta(S.p, S); }
    function ichikoma(dt) {
      if (!mieru) return false;
      uki.to = nigiri ? .95 : sawari.to ? .66 : .42; uki.koma(dt); sawari.koma(dt); if (!nigiri) { zx.to = zy.to = 0; } zx.koma(dt); zy.koma(dt);
      if (!nigiri) P.koma(dt); var p = hasami(P.x + sawari.x * .02 * (1 - nameraka(0, .3, P.x)), 0, 1.0); if (!nigiri && P.to > .5 && p > .9985 && Math.abs(P.v) < .05) p = 1; S.p = p;
      var yami = P.tomatta() && uki.tomatta(.002) && zx.tomatta(.05) && zy.tomatta(.05) && sawari.tomatta(.002) && !nigiri;
      if (yami) S.p = P.to >= 1 ? 1 : P.to <= 0 ? 0 : S.p; shiraseru(); S.kaku(yami); if (yami && z.owatta) z.owatta(S.p); return !yami;
    }
    var ugokidasu = S.ugokidasu = function () { if (ugoki()) ORI.ugokasu(ichikoma); else { P.oku(P.to); uki.oku(.42); zx.oku(0); zy.oku(0); sawari.oku(0); S.p = hasami(P.x, 0, 1); shiraseru(); S.kaku(true); if (z.owatta) z.owatta(S.p); } };
    S.mokuhyou = function (p, hayai) { P.to = p; if (hayai) P.w = hayai; ugokidasu(); };
    S.oku = function (p) { P.oku(p); S.p = p; shiraseru(); ugokidasu(); };
    S.ake = function (a, hayai) { P.w = hayai || z.hayasa || 4.4; P.to = a ? 1 : 0; aruHiraki(a); ugokidasu(); if (z.mukau) z.mukau(!!a); };
    S.miseru = function (m) { mieru = m; if (m) ugokidasu(); };
    S.hiraiteru = function () { return P.to > .5; };
    S.gaka = g; S.cv = cv;
    // 引く：指の所に、いちばん近い角の道のりを探す。道から外れた分は、紙ごと寄る
    function sagasu(x, y, p0) { var b = 1e9, r = p0; for (var i = 0; i < hyou.length; i++) { var p = i / 60, d = Math.hypot(hyou[i][0] - x, hyou[i][1] - y) + Math.abs(p - p0) * 60; if (d < b) { b = d; r = p; } } var a = Math.max(0, r - 1 / 60), e = Math.min(1, r + 1 / 60); for (i = 0; i < 9; i++) { var m1 = a + (e - a) / 3, m2 = e - (e - a) / 3, k1 = kado(m1), k2 = kado(m2); if (Math.hypot(k1[0] - x, k1[1] - y) < Math.hypot(k2[0] - x, k2[1] - y)) e = m2; else a = m1; } return (a + e) / 2; }
    TL.forEach(function (TS) {
      var ugoita = false;
      TS.addEventListener('pointerdown', function (e) {
        if (e.button) return; if (z.mae) z.mae(); if (!k) return; var C = kado(S.p), b = B.getBoundingClientRect(); nigiri = { dx: e.clientX - b.left - C[0], dy: e.clientY - b.top - C[1], x: e.clientX, y: e.clientY, t: performance.now(), v: 0, p: S.p }; ugoita = false;
        try { TS.setPointerCapture(e.pointerId); } catch (x) { } TS.classList.add('nigiri'); ugokidasu();
      });
      TS.addEventListener('pointermove', function (e) {
        if (!nigiri) return; if (!ugoita && Math.hypot(e.clientX - nigiri.x, e.clientY - nigiri.y) < 6) return; ugoita = true;
        var b = B.getBoundingClientRect(), x = e.clientX - b.left - nigiri.dx, y = e.clientY - b.top - nigiri.dy, p = sagasu(x, y, S.p), q = p > .9 ? .9 + (p - .9) * .72 : p;       // 終わりぎわは、紙が張って重い
        var C = kado(q), rx = x - C[0], ry = y - C[1], r = Math.hypot(rx, ry), f = 1 / (1 + r / 170), t = performance.now(); nigiri.v = lerp(nigiri.v, (q - nigiri.p) / Math.max(.004, (t - nigiri.t) / 1000), .4); nigiri.p = q; nigiri.t = t; P.oku(q); zx.oku(rx * f); zy.oku(ry * f); if (z.shin && z.shin.hiita) z.shin.hiita(q); ugokidasu();
      });
      var hanasu = function () { if (!nigiri) return; var v = nigiri.v, p = P.x; nigiri = null; TS.classList.remove('nigiri'); if (ugoita) { var a = p + v * .18 > .5; if (z.shin) z.shin.hanashita(a); else { P.v = hasami(v, -3, 3); S.ake(a, 6); } } ugokidasu(); };
      TS.addEventListener('pointerup', hanasu); TS.addEventListener('pointercancel', hanasu);
      TS.addEventListener('click', function (e) { if (ugoita) { ugoita = false; e.preventDefault(); return; } if (z.mae) z.mae(); if (z.shin) z.shin.oshita(); else S.ake(P.to < .5); });
      TS.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { if (z.mae) z.mae(); sawari.to = 1; ugokidasu(); } }); TS.addEventListener('pointerleave', function () { sawari.to = 0; ugokidasu(); });
      TS.addEventListener('focus', function () { if (z.mae) z.mae(); });
      TS.addEventListener('keydown', function (e) {
        var a = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : a ? hasami(Math.round(P.to * 12 + a) / 12, 0, 1) : e.key === 'Escape' && P.to > 0 ? 0 : null;
        if (to === null) return; e.preventDefault(); if (z.shin && z.shin.oku) z.shin.oku(to); else { aruHiraki(to > .5); if (z.mukau) z.mukau(to > 0); S.mokuhyou(to, 8); }
      });
    });
    g.modotta = function () { surimachi = true; S.kaku(true); };
    return S;
  };

  /* ---- いま見えている1枚（白い紙）を、1つの動きでたたんで、oki の箱に置く。お問い合わせの「届いた」 ----
     el 紙になる要素、kirikae() 紙が動きだす瞬間に画面を差し替える関数、oki() 包みを置く箱、owari() 置いたあと */
  ORI.tatamu = function (el, o) {
    var r = el.getBoundingClientRect(), retsu = Math.max(4, Math.min(8, Math.round(r.width / 118))), dan = Math.max(3, Math.round(r.height / (r.width / retsu * 1.18))), iro = o.iro || { omote: '#ffffff', ura: '#e9d6dc', ji: '#e3ccd3', kage: '#26030f' };
    var okuBa = function () { var b = o.oki(), w = b.clientWidth, h = b.clientHeight, k = ORI.kami({ retsu: retsu, dan: dan, h: r.height / dan / (r.width / retsu) }); return { b: b, w: w, h: h, svg: '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="overflow:visible" aria-hidden="true">' + ORI.e(k, Object.assign({ cx: w / 2, cy: h / 2, shaku: ORI.osameru(k, w, h), katamuki: ORI.MIRU, kyori: 9, id: 'tt' }, iro)) + '</svg>' }; };
    var sumu = function () { var q = okuBa(); q.b.innerHTML = q.svg; if (o.owari) o.owari(); };
    if (!ugoki()) { o.kirikae(); sumu(); return; }
    var e = ORI.suri(el), ba = D.createElement('div'), kage = D.createElement('div'); ba.style.cssText = 'position:fixed;inset:0;z-index:70;pointer-events:none'; kage.style.cssText = 'position:absolute;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; ba.appendChild(kage); D.body.appendChild(ba); o.kirikae();
    var S = ORI.hiraku({ butai: ba, tsutsumi: o.oki(), kami: kage, e: e, hajime: 1, iro: iro, hayasa: 3.7, kata: function () { return { retsu: retsu, dan: dan }; }, owatta: function (p) { if (p > 0) return; sumu(); ba.remove(); } });
    if (!S) { ba.remove(); sumu(); return; }
    S.hakaru(); S.hakkiri = true; requestAnimationFrame(function () { S.ake(false); });
  };

  /* ---- HTML の面そのものを折る。els[j*retsu+i] が、左から i 番目、上から j 番目の面 ----
     o：haba 1面の幅（px）, takasa 1面の高さ（px）, katamuki, kyori。戻り値の oku(p) で、全部の面が一度に動く */
  ORI.men = function (els, o) {
    var k = ORI.kami({ retsu: o.retsu, dan: o.dan, h: o.takasa / o.haba, muki: o.muki }), S = { k: k }, u = o.haba, HI = ORI.HI;
    var at = function (i, j) { return els[k.yoko ? i * k.nj + j : j * k.ni + i]; }, x, i, j;
    for (i = 0; i < k.ni; i++) for (j = 0; j < k.nj; j++) { var e = at(i, j), P = k.men4(i, j); if (!e) continue; if (k.yoko) P = [P[0], P[3], P[2], P[1]]; var l = Math.min(P[0][0], P[3][0]), t = Math.min(P[0][1], P[1][1]), r = Math.max(P[1][0], P[2][0]), b = Math.max(P[2][1], P[3][1]); e.style.left = l * u + 'px'; e.style.top = t * u + 'px'; e.style.width = (r - l) * u + 'px'; e.style.height = (b - t) * u + 'px'; e.style.clipPath = 'polygon(' + P.map(function (q) { return ((q[0] - l) * u).toFixed(2) + 'px ' + ((q[1] - t) * u).toFixed(2) + 'px'; }).join(',') + ')'; e._o = [l, t]; }
    S.haba = k.haba * u; S.take = k.take * u;
    S.oku = function (p) {
      var q = k.oku(Math.min(1, p)), T = q.ten, M = q.M, n = q.n, hira = p >= 1;
      for (var i = 0; i < k.ni; i++) for (var j = 0; j < k.nj; j++) {
        var e = at(i, j); if (!e) continue; if (hira) { e.style.transform = ''; e.style.setProperty('--kage', ((j & 1 ? .12 : 0) + (i & 1 ? .05 : 0)).toFixed(2)); continue; }        // 平らになっても、折り跡の明暗は残る
        var A = k.hira(i, j), B = k.hira(i + 1, j), C = k.hira(i, j + 1), a = (i * (k.nj + 1) + j) * 3, b = a + (k.nj + 1) * 3, c = a + 3;
        // 平らな面の3点が、折った面の3点へ移る行列
        var d1 = [B[0] - A[0], B[1] - A[1]], d2 = [C[0] - A[0], C[1] - A[1]], dt = d1[0] * d2[1] - d1[1] * d2[0], V1 = [T[b] - T[a], T[b + 1] - T[a + 1], T[b + 2] - T[a + 2]], V2 = [T[c] - T[a], T[c + 1] - T[a + 1], T[c + 2] - T[a + 2]];
        var ex = V1.map(function (v, m) { return (v * d2[1] - V2[m] * d1[1]) / dt; }), ey = V1.map(function (v, m) { return (-v * d2[0] + V2[m] * d1[0]) / dt; }), N = k.muki(n, k.sv(i), k.sh(j)); N = [0, 1, 2].map(function (m) { return M[0][m] * N[0] + M[1][m] * N[1] + M[2][m] * N[2]; });
        // 机の奥向きは上、画面の下向きが正
        var ox = e._o[0], oy = e._o[1], px = T[a] + ex[0] * (ox - A[0]) + ey[0] * (oy - A[1]), py = T[a + 1] + ex[1] * (ox - A[0]) + ey[1] * (oy - A[1]), pz = T[a + 2] + ex[2] * (ox - A[0]) + ey[2] * (oy - A[1]);
        e.style.transform = 'matrix3d(' + [ex[0], -ex[1], ex[2], 0, ey[0], -ey[1], ey[2], 0, 0, 0, 1, 0, (px + k.haba / 2 - ox) * u, (-py + k.take / 2 - oy) * u, pz * u, 1].map(function (v) { return v.toFixed(5); }).join(',') + ')';
        var E = .66 * Math.max(0, N[0] * HI[0] + N[1] * HI[1] + N[2] * HI[2]) / HI[2] + .34 * (.35 + .65 * (.5 + .5 * N[2])); e.style.setProperty('--kage', (1 - E).toFixed(3));
      }
    };
    return S;
  };
})();
