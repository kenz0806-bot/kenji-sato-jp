/* トップの最初の画面。火曜の午後をふさいでいる会議が、1年ぶんの長さで抜ける。そのあと、となりの色が白のふちへ行き渡る */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KI = window.KI, KS = window.KS, T = window.TABA, q = KI.q, qq = KI.qq, t1 = q('.t1'), cv = q('.yo-gl'), oku = q('.yo-oku'), KAI = window.KAI, COL = [0, .0625, .6875, .791667, .895833, 1];
  var W, H, k, am, gogo, sp, x1, x2, me, zure = 0;
  function hakaru() {
    W = root.clientWidth; H = t1.offsetHeight; var c = getComputedStyle(t1.parentElement); sp = matchMedia('(max-width:1023px)').matches;
    var b = q('.k[data-g]'), a = q('.k:not([data-g])'); gogo = q('.yo-gl').offsetTop; k = cv.offsetHeight / 10; am = a ? a.offsetHeight / parseFloat(a.style.getPropertyValue('--n')) : k;
    x1 = sp ? parseFloat(c.getPropertyValue('--sx1')) : W * COL[1]; x2 = sp ? W - parseFloat(c.getPropertyValue('--sx2')) : W * COL[2]; me = [x1 - k * (sp ? 9 : 22), gogo - k];
  }
  // ── 白の中に見える、となりの会議の側面 ─────────────────────
  var NS = 'http://www.w3.org/2000/svg';
  function hashi(c) { return sp ? [0, x1, x2, W, W, W][c] : W * COL[c]; }
  function ten(P) { return P.map(function (p) { return (p[0] * 1440 / W).toFixed(1) + ',' + (p[1] * 828 / H).toFixed(1); }).join(' '); }
  function tate(r) { return r < 8 ? r * am : gogo + (r - 8) * k; }
  // 穴：[列, はじまり, おわり]。その右の壁＝となりの列の会議の側面、天井＝上の会議の下の面
  function egakuOku() {
    var m = [me[0] + zure, me[1]], s = '', D = 25 * k, L = 2 * k, n = 0, g = '';
    function bai(a) { return 1 / (1 + a * L / D); }
    function X(x, a) { return m[0] + (x - m[0]) * bai(a); } function Yy(y, a) { return m[1] + (y - m[1]) * bai(a); }
    function kabe(x, y0, y1, iro, cls) {   // 側面。1枚ごとの目地と、奥へ溶ける色
      var id = 'o' + n++, a = X(x, 0) * 1440 / W, b = X(x, 5) * 1440 / W; g += '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + a.toFixed(1) + '" y1="0" x2="' + b.toFixed(1) + '" y2="0">' + [[0, .96], [.6, .66], [1, .44], [1.6, .26], [2.4, .12], [3.4, .04], [5, 0]].map(function (o) { return '<stop offset="' + ((x - X(x, o[0])) / (x - X(x, 5))).toFixed(3) + '" stop-color="' + iro + '" stop-opacity="' + o[1] + '"/>'; }).join('') + '</linearGradient>';
      var t = '<polygon points="' + ten([[X(x, 0), Yy(y0, 0)], [X(x, 5), Yy(y0, 5)], [X(x, 5), Yy(y1, 5)], [X(x, 0), Yy(y1, 0)]]) + '" fill="url(#' + id + ')"/>';
      [1, 2, 3].forEach(function (i) { t += '<polyline points="' + ten([[X(x, i), Yy(y0, i)], [X(x, i), Yy(y1, i)]]) + '" stroke="#fff" stroke-opacity="' + [.55, .4, .25][i - 1] + '" stroke-width="1.2"/>'; });
      return t + '<polyline points="' + ten([[X(x, 0), Yy(y0, 0)], [X(x, 2.6), Yy(y0, 2.6)]]) + '" stroke="#14171A" stroke-opacity=".10" stroke-width="1"/>';
    }
    function yuka(xa, xb, y, iro, ue) {     // 天井・床（上の会議の下の面、下の会議の上の面）
      var t = ''; [0, .5, 1, 1.6, 2.4].forEach(function (a, i, A) { var b = A[i + 1] || 3.6; t += '<polygon points="' + ten([[X(xa, a), Yy(y, a)], [X(xb, a), Yy(y, a)], [X(xb, b), Yy(y, b)], [X(xa, b), Yy(y, b)]]) + '" fill="' + iro + '" fill-opacity="' + [.92, .66, .42, .22, .09][i] + '"/>'; });
      return t;
    }
    function mado(id, x, y, w, h, naka, cls) { g += '<clipPath id="' + id + '"><rect x="' + (x * 1440 / W).toFixed(1) + '" y="' + (y * 828 / H).toFixed(1) + '" width="' + (w * 1440 / W).toFixed(1) + '" height="' + (h * 828 / H).toFixed(1) + '"/></clipPath>'; return '<g clip-path="url(#' + id + ')"><g class="' + (cls || '') + '">' + naka + '</g></g>'; }
    function retsu(c) { return KAI.filter(function (x) { return x.c === c && x.m !== 'ki'; }); }
    // 昼の帯の上下
    var hiruU = '', hiruS = ''; for (var c = 0; c < 5; c++) { var A = retsu(c).filter(function (x) { return x.r < 6; }).pop(), B = retsu(c).filter(function (x) { return x.r > 7; })[0], xa = hashi(c), xb = hashi(c + 1); if (xb <= xa) continue; hiruU += yuka(xa, xb, tate(6), T.IRO[A.m][2]); if (c !== 1) hiruS += yuka(xa, xb, gogo, T.IRO[B.m][1]); }
    s += mado('h1', 0, tate(6), W, gogo - tate(6), hiruU + hiruS);
    // 火曜の午後
    s += mado('h2', x1, gogo, x2 - x1, H, retsu(2).filter(function (x) { return x.r > 7; }).map(function (x) { return kabe(x2, tate(x.r), tate(x.r + x.n), T.IRO[x.m][2]); }).join(''), 'oku-a');
    if (!sp) {
      s += mado('h3', 0, tate(2), x1, tate(4) - tate(2), yuka(0, x1, tate(2), T.IRO.gu[2]) + kabe(x1, tate(2), tate(4), T.IRO.ha[2]), 'oku-b');
      s += mado('h4', W * COL[3], tate(16), W * .104167, tate(18) - tate(16), kabe(W * COL[4], tate(15), tate(18), T.IRO.ha[2]), 'oku-b');
    }
    oku.innerHTML = '<defs>' + g + '</defs>' + s;
  }
  // ── 見せ場 ────────────────────────────────
  // 会議の字を、画面と同じ場所・同じ字で、正面の絵に写す
  function utsusu(g, E, ox, oy) {
    E.forEach(function (e) {
      var w = d.createTreeWalker(e, NodeFilter.SHOW_TEXT), t; while ((t = w.nextNode())) { if (!t.data.trim()) continue; var c = getComputedStyle(t.parentElement), r = d.createRange(); r.selectNodeContents(t); var b = r.getClientRects()[0]; if (!b) continue; g.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; var m = g.measureText('あ'), a = m.fontBoundingBoxAscent, z = m.fontBoundingBoxDescent; g.fillText(t.data, b.left - ox, b.top - oy + (b.height - a - z) / 2 + a); }
    });
  }
  function hizuke(n) { var o = [], x, i, t; for (i = 0; i < n; i++) { t = window.KAYOU + i * 7 * 864e5; x = new Date(t); o.push(KI.shukujitsu && KI.shukujitsu(t) ? '' : (x.getUTCMonth() + 1) + '/' + x.getUTCDate()); } return o; }
  var naka = null;
  function nuku(owari) {
    var E = qq('.k[data-c="1"][data-g]'), r = t1.getBoundingClientRect(), w = W, h = cv.offsetHeight, hoka = qq('.k[data-m="ki"]').filter(function (e) { return E.indexOf(e) < 0; });
    if (!E.length) return owari();
    var z = T.me(k, x1, 0, sp ? 9 : 22), ban = E.map(function (e) { return KAI[+e.getAttribute('data-i')]; }), t = T.nuki(cv, { w: w, h: h, men: [x1, 0, x2, h], me: z.me, D: z.D, L: z.L, N: 52, iro: 'ki', sakai: ban.slice(1).map(function (x) { return (x.r - 8) * k; }), hy: k * (sp ? .62 : .56), ht: k * (sp ? .5 : .652), hizuke: hizuke(52), hyou: sp ? T.HYOU_SP : T.HYOU, ji: function (g) { utsusu(g, E, r.left + x1, r.top + gogo); }, kieta: function () { shimai(true); } });
    if (!t) return owari();
    var s = 0, hazushita = false, okita = true; t.egaku(0); cv.classList.add('deta'); E.forEach(function (e) { e.style.visibility = 'hidden'; });
    function shimai(isogu) { if (!okita) return; okita = false; naka = null; cv.classList.remove('deta'); t.dispose(); E.concat(hoka).forEach(function (e) { e.remove(); }); if (isogu) root.classList.add('isogu'); owari(); }
    naka = { shimai: shimai, t: t };
    setTimeout(function () { shimai(true); }, 4800);   // 遅い機械でも、5秒までに午後が空く
    KI.mawasu(function (dt) { if (!okita) return false; s += dt; if (s > .86 && !hazushita) { hazushita = true; hoka.forEach(function (e) { e.classList.add('nai'); }); } if (t.susumu(s, Math.min(dt, .017) * .62)) { shimai(); return false; } });
  }
  function aita() { root.classList.remove('mada'); window.__owatta = true; try { localStorage.setItem('ks24:mita', new Date().toDateString()); } catch (e) { /* 使えなくても困らない */ } }

  // ── 時刻の目盛り。1分に1回だけ動く ───────────────────────
  var ima = d.createElement('span'); ima.className = 'yo-ima'; t1.appendChild(ima);
  function tokei() { var n = new Date(), h = n.getHours() + n.getMinutes() / 60, r = Math.min(18, Math.max(0, (h - 9) * 2)); ima.style.top = Math.min(H - 2, r < 6 ? r * am : r < 8 ? tate(6) + (r - 6) / 2 * (gogo - tate(6)) : tate(r)) + 'px'; }

  function hajime() {
    hakaru(); egakuOku(); tokei(); setInterval(tokei, 6e4); addEventListener('resize', function () { if (naka) naka.shimai(true); hakaru(); egakuOku(); tokei(); });
    if (!root.classList.contains('mada')) { window.__ready = true; return; }
    var ji = '読み合わせ（3回目）差し戻しの説明再提出の準備監査法人臨時', f = d.fonts ? Promise.all([d.fonts.load('700 40px "BIZ UDPGothic"', ji), d.fonts.load('600 30px Figtree', '12/29:')]) : Promise.resolve(), jikan = new Promise(function (ok) { setTimeout(ok, 700); });
    Promise.race([f, jikan]).catch(function () { }).then(function () { nuku(function () { aita(); window.__ready = true; }); ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, function tobu() { if (naka) naka.shimai(true); removeEventListener(n, tobu); }, { passive: true }); }); });
  }
  hajime();
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
