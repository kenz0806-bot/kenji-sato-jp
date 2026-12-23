/* 案20 島：全ページで同じ動き。島と水の絵は js/shima.js、共通の部品は js/kyotsu.js。使い方は kata/kimari.md の8と9 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, S = window.Shima, KS = window.KS;
  var SP = matchMedia('(max-width:760px)'), SEMA = matchMedia('(max-width:1180px)'), koko = root.getAttribute('data-p') || 'index', shurui = root.getAttribute('data-shurui');
  var $ = function (q, o) { return (o || d).querySelector(q); }, $$ = function (q, o) { return [].slice.call((o || d).querySelectorAll(q)); };
  var HIKU = 'cubic-bezier(.12,.72,.18,1)', DAN = 27.5;                    // 1段 27.5ms
  var K = window.SHIMA20 = { S1: null, menyu: null };
  function kazu(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function mojisuu(e) { return e.textContent.replace(/\s+/g, '').length; }
  function daiNo(h) { if (!h) return ''; var c = h.cloneNode(true); $$('.s-en,.s-bangou,.vh', c).forEach(function (x) { x.remove(); }); return c.textContent.trim(); }

  // ── 頭：水の上では透けていて、送ると紙が1枚かさなる。左上に、いま読んでいる節の名 ──
  var atama = $('.k-atama'), imaE = $('.k-ima'), imaBun = imaE ? imaE.textContent : '';
  function atamaMiru() { if (atama) atama.classList.toggle('riku', scrollY > 30 || K.itsumoRiku === true); }
  function imaKaeru(t) { if (!imaE || t === imaE.textContent) return; imaE.style.opacity = 0; setTimeout(function () { imaE.textContent = t; imaE.style.opacity = ''; }, KS.ugoki() ? 140 : 0); }

  // ── 島 ── 題は深い水、主役の1文は陸、導入は陸。置いてある所を測って、地形のほうを合わせる
  var host = $('[data-shima]'), YASUMU = 13.7, S1 = null;                   // 休んでいる水位
  function shimaTakasa() { var t = $('[data-tana]'), y = t ? t.getBoundingClientRect().top + scrollY : innerHeight; root.style.setProperty('--shima-h', Math.round(y + (SP.matches ? 60 : 84)) + 'px'); }
  function shimaHajime() {
    if (!host || !S) return;
    ['.d-michi ol', '.d-label', '.d-dai', '.d-dai2', '.d-en'].concat(SP.matches ? [] : ['.k-nav', '.k-me']).forEach(function (q) { var e = $(q); if (e && !e.hasAttribute('data-fuchi')) e.setAttribute('data-fuchi', ''); });
    if (!$('[data-tana]')) { var t = $$('.d-atama>:is(.d-lead,.d-hi,.b-hito,.b-zu,.d-mokuji)').filter(function (e) { return e.offsetHeight > 2; })[0] || $('.d-mokuji') || $('.d-hon'); if (t) t.setAttribute('data-tana', ''); }
    shimaTakasa();
    var mine = []; try { mine = JSON.parse(host.getAttribute('data-mine') || '[]'); } catch (e) { mine = []; }
    var ue = scrollY > 60, kihon = { tane: koko, mine: mine, w: +host.getAttribute('data-w') || YASUMU, ms: 44 * DAN, ryou: SP.matches ? 8 : 5, ue: SP.matches ? 64 : 88, hakatta: mineNaraberu, naosu: SP.matches ? function (z) { z.fuchi = z.fuchi.filter(function (f) { return f.y > 60; }); z.fuchi.push({ x: -80, y: -90, w: z.w + 160, h: 122, d: -1, s: 9 }); return z; } : null };
    var kz = (host.getAttribute('data-kouzu') || '').split(' '); if (!ue && KS.ugoki()) kihon.w0 = kz[0] === 'hiroi' ? 14.4 : 20.4;
    var kn = kihon.naosu; if (kz[0]) kihon.naosu = function (z) { return S.kouzu(kn ? kn(z) : z, kz[0], +kz[1] || 0, JSON.parse(host.getAttribute('data-hi') || '[]')); };
    if (shurui === 'nashi') {                                              // 水だけの面。引いていくと、水の下に「404」が透ける
      var moto = kihon.naosu; kihon.ryou = 0; kihon.ms = 104 * DAN; kihon.naosu = function (z) {
        if (moto) z = moto(z); var hi = z.w > 760, U = hi ? Math.min(150, z.w * .1) : 82, a = U * .3, x = hi ? z.w * .735 - U * 1.8 : z.w / 2 - U * 1.75, y = hi ? Math.max(120, z.h * .17) : 116;
        var F = { 4: [[0, 0, .24, 1.12], [0, .9, 1.02, .24], [.62, 0, .24, 1.55]], 0: [[0, 0, .24, 1.55], [.76, 0, .24, 1.55], [0, 0, 1, .24], [0, 1.31, 1, .24]] };
        [4, 0, 4].forEach(function (n, i) { F[n].forEach(function (b) { z.oka.push({ x: x + i * (U + a) + b[0] * U, y: y + b[1] * U, w: b[2] * U, h: b[3] * U, t: 9.6, fuchi: 0, k: 1.08, A: 4, s: 2.7 }); }); });
        z.dodai = { x: 0, y: 0, a: 1, b: 1, t: -30 }; return z;
      };
    }
    if (K.junbi) K.junbi(kihon);
    S1 = K.S1 = S.oku(host, kihon); root.classList.add('mizu');
    if (host.classList.contains('nashi')) { host.insertAdjacentHTML('afterbegin', S.e(S1.chikei, kihon.w)); }
    mizuMiru();
  }
  // 送ると、同じ量ずつ水が引く
  function mizuMiru() { if (!S1 || K.jibunde) return; var H = host.offsetHeight, t = scrollY / (H * .62); if (scrollY > 2 || S1.hiita) { S1.hiita = true; S1.hiku(t < 0 ? 0 : t > 1 ? 1 : t); } }

  // 節の峰。近づくと、そこだけ水が引いて、節の名が出る
  var MINE = [];
  function mineNaraberu(me) {
    MINE.forEach(function (m) { m.a.remove(); }); MINE = []; var main = $('main'); if (!main || SP.matches || !matchMedia('(hover:hover)').matches || host.hasAttribute('data-shizuka')) return;
    var mine = []; try { mine = JSON.parse(host.getAttribute('data-mine') || '[]'); } catch (e) { return; }
    me.mine.forEach(function (m) {
      var id = (mine[m.setsu] || [])[2], h = id && d.getElementById(id); if (!h) return; var dai = daiNo($('.s-midashi', h)); if (!dai) return;
      var a = d.createElement('a'); a.className = 'mine-na'; a.href = '#' + id; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); a.textContent = dai.length > 17 ? dai.slice(0, 16) + '…' : dai; main.appendChild(a);
      var w = a.offsetWidth / 2 + 14; a.style.left = Math.max(w, Math.min(me.chikei.w - w, m.x)) + 'px'; a.style.top = m.y + 'px'; MINE.push({ a: a, x: Math.max(w, Math.min(me.chikei.w - w, m.x)), y: m.y, w: w, i: m.setsu });
    });
  }
  var ukiMine = null;
  function mineMiru(e) {
    if (!S1 || !MINE.length || e.pointerType === 'touch') return; var y = e.clientY + scrollY, x = e.clientX, k = null, ma = 96;
    if (y < host.offsetHeight) MINE.forEach(function (m) { var c = Math.hypot((m.x - x) * .8, m.y - y); if (c < ma) { ma = c; k = m; } });
    if (k === ukiMine) return; if (ukiMine) { ukiMine.a.classList.remove('uku'); S1.hanasu('m' + ukiMine.i); }
    ukiMine = k; if (k) { k.a.classList.add('uku'); S1.fureru('m' + k.i, k.x, k.y, Math.max(3, S1.ima() - S1.takasa(k.x + k.w * .8, k.y) + 2), Math.max(70, k.w * 1.25)); }
  }

  // ── 紙の縁と入り江 ── 節の境に、上の紙の縁。左の余白に、まだ読んでいない字数と同じ割合の水
  var hon = $('.d-hon'), nag = null, SETSU = [], zenbu = 1, nami = 0;       // nami＝いまの水位（本文）
  function hakaru() {
    if (!hon) return; SETSU = $$('.d-hon>[data-setsu]').map(function (e) { return { e: e, n: e._n || (e._n = mojisuu(e)), y: 0, h: 0 }; });
    zenbu = SETSU.reduce(function (a, s) { return a + s.n; }, 0) || 1; var T = hon.getBoundingClientRect().top; SETSU.forEach(function (s) { var r = s.e.getBoundingClientRect(); s.y = r.top - T; s.h = r.height; });
  }
  function sen(p, tojiru) { var f = function (v) { return Math.round(v * 10) / 10; }, n = p.length, o = tojiru ? '' : 'M' + f(p[0][0]) + ' ' + f(p[0][1]), i; if (tojiru) { o = 'M' + f((p[0][0] + p[n - 1][0]) / 2) + ' ' + f((p[0][1] + p[n - 1][1]) / 2); for (i = 0; i < n; i++) { var q = p[(i + 1) % n]; o += 'Q' + f(p[i][0]) + ' ' + f(p[i][1]) + ' ' + f((p[i][0] + q[0]) / 2) + ' ' + f((p[i][1] + q[1]) / 2); } return o + 'Z'; } for (i = 1; i < n - 1; i++) o += 'Q' + f(p[i][0]) + ' ' + f(p[i][1]) + ' ' + f((p[i][0] + p[i + 1][0]) / 2) + ' ' + f((p[i][1] + p[i + 1][1]) / 2); return o + 'L' + f(p[n - 1][0]) + ' ' + f(p[n - 1][1]); }
  function nagisa() {
    if (!hon || !S || !SETSU.length || K.nagisaNashi) return;
    if (!nag) { nag = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); nag.setAttribute('class', 'k-nagisa'); nag.setAttribute('aria-hidden', 'true'); hon.insertBefore(nag, hon.firstChild); }
    var W = hon.clientWidth, x0 = parseFloat(getComputedStyle(hon).paddingLeft) || 20, hiroi = x0 > 150, atari = 0, o = '';
    SETSU.forEach(function (s, i) {
      var n1 = s.n1 || (s.n1 = S.yuragi(koko + i)), p = [], x; for (x = -40; x <= W + 60; x += 44) p.push([x, s.y + n1(x / 330, .3) * 9 + n1(x / 105, 4) * 2.6]); var L = sen(p);
      atari += s.n; var nokori = Math.max(0, 1 - atari / zenbu), r = Math.sqrt(nokori), fue = 1 + nami / 20 * .55;
      if (nokori > .01) {
        var migi = !hiroi, R = (hiroi ? Math.min(x0 * .6, 268) : W * .34) * r * (hiroi ? Math.min(fue, 1.3) : 1), A = (hiroi ? 212 : 34) * r * (hiroi ? fue : 1), KA = hiroi ? 7 : 4;
        // 形が揺れても、決めた広さは変えない。本文に届くほど張り出す時は、縦へ逃がす
        var kata = function (u, k) { return Math.pow(1 - u * u, .62) * (.86 + .52 * n1(u * 1.55 + 9, 2.2 + k * .05) + .1 * n1(u * 4.6 + 3, 7 + k * .04)); }, tate = function (u) { return u + n1(u * 1.4, 11) * .16; }, me = 0, tsu = 0, j;
        for (j = -14; j < 14; j++) { var ka = kata(j / 14, 0), kb = kata((j + 1) / 14, 0); me += (ka + kb) / 2 * (tate((j + 1) / 14) - tate(j / 14)); tsu = Math.max(tsu, kb); }
        R *= 1.28 / Math.max(.5, me); var oshi = Math.min(1, (hiroi ? x0 - 56 : W * .5) / Math.max(1, R * tsu)); R *= oshi; A /= Math.max(.7, oshi);
        var cy = s.y + (hiroi ? 96 + A * .62 : 6);
        for (var k = 0; k < KA; k++) {
          var q = [], a = A * Math.pow(1 - k / KA, .72), b = R * Math.pow(1 - k / KA, .8), t;
          for (t = -14; t <= 14; t++) { var u = t / 14, bb = kata(u, k) * b, yy = cy + tate(u) * a; q.push([migi ? W - bb : bb, yy]); }
          q.unshift([migi ? W + 30 : -30, cy - a]); q.push([migi ? W + 30 : -30, cy + a]);
          var D = sen(q, 1); if (!k) o += '<path d="' + D + '" fill="none" stroke="#c4d9f0" stroke-width="7"/><path d="' + D + '" fill="none" stroke="#fcfcfd" stroke-width="5"/>';
          var c = S.mizuiro(k * (hiroi ? 1.7 : 1.6) * (.5 + .5 * r) + .2 + nami * .12).map(function (v) { return Math.round(v * 255); }); o += '<path d="' + D + '" fill="rgb(' + c + ')"' + (k ? ' stroke="#fff" stroke-opacity=".32" stroke-width=".8"' : ' stroke="#fff" stroke-width="1.4"') + '/>';
        }
      }
      o += '<path d="' + L + '" fill="none" stroke="#1d5084" stroke-opacity=".035" stroke-width="9" transform="translate(2 6)"/><path d="' + L + '" fill="none" stroke="#1d5084" stroke-opacity=".08" stroke-width="3" transform="translate(1 2)"/><path d="' + L + '" fill="none" stroke="#98b9df" stroke-width="1"/>';
    });
    nag.innerHTML = '<g transform="translate(0 60)">' + o + '</g>';
  }

  // ── 水位の目盛り ── 大事さで決まる高さ（0〜20）より上だけを残す。沈んだ文は、1本の細い水になってその場に残る
  var HAKO = [], moku = 0, sui = null, TOME = [[13.5, '先に知ること'], [6.5, '詳しく'], [0, '全部']], MITSUKARU = 'onbeforematch' in root;
  function takasaNo(e, i, asai) {
    var a = e.getAttribute('data-takasa'); if (a) return +a; var c = ' ' + (e.getAttribute('class') || '') + ' ', t = e.tagName;
    if (/ b-(hyou|zu|danzu|dantai|kurabetai|kurabezu) /.test(c)) return 15; if (/ b-shutten /.test(c)) return 2; if (/ b-chu /.test(c)) return 3; if (/ r-(tip|quote|note) /.test(c)) return 5;
    if (/ b-(h|toi) /.test(c) || /^H[2-4]$/.test(t)) return 14; if (/ b-saki /.test(c)) return 4.5; if (/ b-(hito|kubari) /.test(c)) return 5; if (/^[UOD]L$/.test(t)) return 11;
    return t === 'P' ? (i === 0 ? (asai ? 16 : 12.5) : Math.max(7.4, 10.5 - i * .3)) : 9;
  }
  function suiHajime() {
    var iru = hon && (hon.hasAttribute('data-mizu') || /^(gyoumu|note|mihon)$/.test(shurui)) && SETSU.length >= 3 && zenbu > 1100; if (!iru) return;
    HAKO = []; $$('.d-hon .s-naka').forEach(function (h) {
      var n = 0, asai = h.parentElement.classList.contains('s2'), H = { h: h, ko: [] }; HAKO.push(H);
      [].forEach.call(h.children, function (e) {
        var t = takasaNo(e, n, asai), k = { e: e, t: t, n: mojisuu(e), uki: false }; if (e.tagName === 'P') n++; H.ko.push(k);
        if (/(^| )b-toi( |$)/.test(e.className)) { var Q = { h: e, ko: [] }; $$(':scope>details', e).forEach(function (x, j) { var s = mojisuu($('summary', x)), m = mojisuu(x) - s; k.n -= s + m; Q.ko.push({ e: x, t: j < 2 ? 14 : Math.max(7, 11.5 - j * .5), n: s, m: m, uki: false }, { e: null, t: Math.max(3, 9 - j), n: m }); }); if (Q.ko.length) HAKO.push(Q); return; }
        $$('details>.t-naka,details>div', e).forEach(function (x, j) { if (x.parentElement.closest('details') !== x.parentElement) return; var m = mojisuu(x); k.n -= m; H.ko.push({ e: null, t: Math.max(3, 8 - j), n: m }); });
        $$('.b-dan>li', e).forEach(function (li) { var L = { h: li, ko: [] }; [].forEach.call(li.children, function (x) { if (/(^| )k( |$)/.test(x.className) || x.tagName === 'DETAILS') return; var m = mojisuu(x); k.n -= m; L.ko.push({ e: x, t: +x.getAttribute('data-takasa') || 9, n: m, uki: false }); }); if (L.ko.length) HAKO.push(L); });
      });
    });
    var goukei = function (w) { return HAKO.reduce(function (a, b) { return a + b.ko.reduce(function (x, k) { return x + (k.t >= w ? k.n : 0); }, 0); }, 0); };
    sui = { e: d.createElement('aside'), goukei: goukei }; var e = sui.e; e.className = 'k-sui'; e.setAttribute('aria-label', '読む深さ');
    e.innerHTML = '<svg aria-hidden="true"></svg>' + TOME.map(function (t) { return '<button type="button" data-w="' + t[0] + '" aria-pressed="' + (t[0] === 0) + '"><span>' + t[1] + '</span><small>約' + Math.max(1, Math.round(goukei(t[0]) / 600)) + '分</small></button>'; }).join('') + '<div class="k-tsumami" role="slider" tabindex="0" aria-orientation="vertical" aria-label="水位" aria-valuemin="0" aria-valuemax="20" aria-valuenow="0" aria-valuetext="全部"><i></i></div>';
    ($('main') || d.body).insertAdjacentElement('afterend', e); sui.svg = $('svg', e); sui.t = $('.k-tsumami', e);
    $$('button', e).forEach(function (b) { b.addEventListener('click', function () { mizuKaeru(+b.getAttribute('data-w')); }); });
    var T = sui.t, moto = null; function suiiNo(y) { var r = e.getBoundingClientRect(); return Math.max(0, Math.min(18, (1 - (y - r.top) / r.height) * 20)); }
    T.addEventListener('pointerdown', function (v) { moto = v.pointerId; T.setPointerCapture(moto); T.classList.add('motsu'); v.preventDefault(); T.focus({ preventScroll: true }); });
    T.addEventListener('pointermove', function (v) { if (moto === null) return; nami = nm = suiiNo(v.clientY); suiKaku(); });
    var hanasu = function (v) { if (moto === null) return; moto = null; T.classList.remove('motsu'); mizuKaeru(suiiNo(v.clientY)); }; T.addEventListener('pointerup', hanasu); T.addEventListener('pointercancel', hanasu);
    T.addEventListener('keydown', function (v) { var k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[v.key], w = k ? moku + k : v.key === 'Home' ? 0 : v.key === 'End' ? 18 : null; if (w === null) return; v.preventDefault(); mizuKaeru(Math.max(0, Math.min(18, w))); });
    HAKO.forEach(function (h) { h.ko.forEach(function (k) { if (k.e) k.e.addEventListener('beforematch', function () { k.uki = true; setTimeout(function () { ateru(moku); }, 0); }); }); });
    suiKaku();
  }
  var nm = 0, namiOku = false;                                              // nm＝目盛りに見せている水位
  function suiKaku() {
    if (!sui || SEMA.matches) return; var H = sui.e.clientHeight, W = sui.e.clientWidth, B = 66, Y = function (t) { return H * (1 - t / 20); }, o = '', i;
    var mine = []; try { mine = JSON.parse(host.getAttribute('data-mine')); } catch (e) { mine = []; }
    var ta = SETSU.map(function (s) { var m = mine.filter(function (q) { return q[2] === s.e.id; })[0]; return m ? m[0] : 10; }), sai = Math.max.apply(0, SETSU.map(function (s) { return s.n; })), cx = [], haba = [], at = 0, p, x;
    SETSU.forEach(function (s, k) { var w = 3 + 12 * Math.sqrt(s.n / sai); haba.push(w); cx.push(at + w); at += w * 2; }); var bai = (B - 2) / at; cx = cx.map(function (v) { return v * bai; }); haba = haba.map(function (v) { return v * bai; });
    var y = Y(nm), f1 = function (v) { return v.toFixed(1); }, L = 'M0 ' + H; cx.forEach(function (c, k) { L += 'V' + f1(Y(ta[k])) + 'H' + f1(c + haba[k]); }); L += 'V' + H;
    o += '<linearGradient id="sui-iro" x1="0" x2="0" y1="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 ' + f1(y) + ') scale(1 ' + H + ')"><stop stop-color="#aec9e8"/><stop offset="1" stop-color="#4d7cb1"/></linearGradient><clipPath id="sui-shita"><rect x="-2" y="' + f1(y) + '" width="' + W + '" height="' + f1(H - y + 2) + '"/></clipPath><clipPath id="sui-kami"><path d="' + L + 'Z"/></clipPath><path d="' + L + 'Z" fill="#fff"/>';
    o += '<g clip-path="url(#sui-shita)"><rect width="' + (B - 2) + '" height="' + H + '" fill="url(#sui-iro)"/><path d="' + L + 'Z" fill="#d9e7f7" fill-opacity=".74"/></g><g clip-path="url(#sui-kami)" stroke="#83a9d4" stroke-width="1">'; for (i = 1; i < 20; i++) o += '<path d="M0 ' + (Math.round(Y(i)) + .5) + 'H' + B + '" stroke-opacity="' + (i % 5 ? .5 : 1) + '"/>'; o += '</g><path d="' + L + '" fill="none" stroke="#5d8abd" stroke-width="1"/>';
    if (sui.ima >= 0 && cx[sui.ima] !== undefined) { var c0 = cx[sui.ima], h0 = haba[sui.ima], y0 = Y(ta[sui.ima]); o += '<path d="M' + f1(c0 - h0) + ' ' + H + 'V' + f1(y0) + 'H' + f1(c0 + h0) + 'V' + H + 'Z" fill="#15487a" fill-opacity=".1"/><path d="M' + f1(c0 - h0 - .5) + ' ' + f1(y0) + 'H' + f1(c0 + h0 + .5) + '" stroke="#07325b" stroke-width="3.4"/>'; }
    for (i = 0; i <= 20; i++) o += '<path d="M' + W + ' ' + Y(i).toFixed(1) + 'h-' + (i % 5 ? 4 : 9) + '" stroke="#98b9df" stroke-width="1"/>';
    sui.svg.innerHTML = o; sui.t.style.top = y + 'px'; $('i', sui.t).textContent = nm > .2 ? kazu(sui.goukei(nm)) + '字' : ''; $$('button', sui.e).forEach(function (b) { b.style.top = Y(+b.getAttribute('data-w')) + 'px'; });
  }
  function ateru(w) {
    HAKO.forEach(function (H) {
      $$(':scope>.mizu-obi', H.h).forEach(function (x) { x.remove(); }); var g = null;
      H.ko.forEach(function (k) {
        if (!k.e) return;
        if (k.t < w && !k.uki) {
          k.e.setAttribute('data-shizumu', ''); k.e.setAttribute('hidden', MITSUKARU ? 'until-found' : '');
          if (!g) { g = d.createElement('button'); g.type = 'button'; g.className = 'mizu-obi'; g.innerHTML = '<span></span><b></b>'; g.firstChild.textContent = k.e.textContent.replace(/\s+/g, '').slice(0, 60); g._k = []; g._n = 0; H.h.insertBefore(g, k.e); g.addEventListener('click', ukaberu); }
          g._k.push(k); g._n += k.n + (k.m || 0); g.lastChild.textContent = kazu(g._n) + '字'; g.style.setProperty('--h', Math.round(Math.max(44, Math.min(84, 30 + g._n / 11))) + 'px');
        } else { if (k.e.hasAttribute('data-shizumu')) { k.e.removeAttribute('data-shizumu'); k.e.removeAttribute('hidden'); } g = null; }
      });
    });
  }
  function ukaberu(v) { var g = v.currentTarget, k = g._k; k.forEach(function (x) { x.uki = true; }); ugokasu(function () { ateru(moku); }, k.map(function (x) { return x.e; }), g); k[0].e.setAttribute('tabindex', '-1'); k[0].e.focus({ preventScroll: true }); }
  // 並べ替えても、いま読んでいる節は同じ高さに残す。動く分だけ、なめらかにずらす
  function ugokasu(suru, atarashii, ikari) {
    var H = innerHeight, mono = $$('.d-hon>[data-setsu]>.s-midashi,.d-hon .s-naka>*,.d-kanren,.d-cta').filter(function (e) { return e.offsetParent && !e.hasAttribute('data-shizumu'); }), mae = mono.map(function (e) { return e.getBoundingClientRect(); });
    var ik = ikari || null, iy = ik ? ik.getBoundingClientRect().top : 0; if (!ik) { SETSU.forEach(function (s) { var r = s.e.getBoundingClientRect(); if (r.top <= H * .42) ik = s.e; }); if (!ik && SETSU[0]) ik = SETSU[0].e; if (ik) iy = Math.max(-1e6, ik.getBoundingClientRect().top); }
    var mieta = mono.filter(function (e, i) { return mae[i].bottom > -H && mae[i].top < H * 2; });
    suru(); var ato = atarashii && atarashii[0] ? atarashii[0] : ik; if (ato) { var y2 = ato.getBoundingClientRect().top, hoshii = iy; if (!ikari && ik && iy < 0 && ik.getBoundingClientRect().bottom < H * .3 + (y2 - iy) * 0) hoshii = Math.min(92, iy); var sa = y2 - hoshii; if (Math.abs(sa) > 1) scrollBy({ top: sa, behavior: 'instant' }); }
    if (KS.ugoki() && mieta[0] && mieta[0].animate) {
      mono.forEach(function (e, i) { if (mieta.indexOf(e) < 0 || !e.isConnected || e.hasAttribute('data-shizumu')) return; var r = e.getBoundingClientRect(), dy = mae[i].top - r.top; if (r.top > H * 1.4 || r.bottom < -H * .4 || Math.abs(dy) < 2) return; e.animate([{ transform: 'translateY(' + Math.max(-H, Math.min(H, dy)) + 'px)' }, { transform: 'none' }], { duration: 20 * DAN, easing: HIKU }); });
      (atarashii || $$('.mizu-obi')).forEach(function (e) { e.animate([{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 -20px 0)' }], { duration: 20 * DAN, easing: HIKU }); });
    }
    hakaru(); nagisa(); shimaTakasa();
  }
  function mizuKaeru(w) {
    w = Math.round(w * 2) / 2; TOME.forEach(function (t) { if (Math.abs(t[0] - w) < .9) w = t[0]; }); moku = w; if (!w) HAKO.forEach(function (h) { h.ko.forEach(function (k) { k.uki = false; }); });
    var na = TOME.filter(function (t) { return w >= t[0]; })[0][1]; sui.t.setAttribute('aria-valuenow', w); sui.t.setAttribute('aria-valuetext', na + '、' + kazu(sui.goukei(w)) + '字'); $$('button', sui.e).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-w') === w)); });
    ugokasu(function () { ateru(w); }); namiOku = true; S.okosu(); if (!KS.ugoki()) { nami = nm = w; suiKaku(); nagisa(); }
  }
  if (S) S.kakari(function (dt) { if (!namiOku) return false; var sa = moku - nm, v = sa * (1 - Math.exp(-dt / .13)); if (Math.abs(sa) < .03) { nm = moku; namiOku = false; } else nm += v; nami = nm; suiKaku(); nagisa(); return namiOku; });

  // ── 質問 ── 閉じているあいだ、下の水の厚さが、答えの長さ
  function toiHajime() {
    $$('details.t').forEach(function (t) {
      var n = $('.t-naka', t), s = $('summary', t); if (!n || !s) return; t.style.setProperty('--atsusa', Math.round(Math.max(3, Math.min(26, mojisuu(n) / 22))) + 'px');
      s.addEventListener('click', function (e) {
        if (!KS.ugoki() || !n.animate) return; e.preventDefault(); if (t._a) { t._a.cancel(); t._a = null; }
        var aku = !t.open, h; if (aku) t.open = true; h = n.offsetHeight; n.style.overflow = 'clip';
        t._a = n.animate([{ height: 0, paddingBottom: 0, clipPath: 'inset(0 0 100% 0)' }, { height: h + 'px', clipPath: 'inset(0 0 0 0)' }], { duration: Math.min(20, 10 + h / 60) * DAN, easing: HIKU, direction: aku ? 'normal' : 'reverse' });
        t._a.onfinish = function () { n.style.overflow = ''; t._a = null; if (!aku) t.open = false; };
      });
      t.addEventListener('toggle', function () { hakaru(); nagisa(); });
    });
  }

  // ── メニュー ── 全部のページが群島になる。触れたページの峰だけ、水から出る
  var zen = $('#menyu'), hiraku = $('[data-menyu]'), umi = $('.z-umi'), Z = null, ZW = SP.matches ? 16.7 : 12.6, ZM = {}, modoru = null;
  function guntou(h, M) {
    M = M || {};
    var W = h.clientWidth, H = h.clientHeight, ko = $$('.z-kumi', zen), sema = W < 700, P = sema ? [[.2, .36], [.53, .27], [.82, .4], [.3, .74], [.69, .75]] : [[.36, .19], [.7, .37], [.3, .52], [.69, .67], [.35, .84]], out = { w: W, h: H, tane: 'menyu', oka: [], mine: [], dodai: { x: W / 2, y: H / 2, a: W * .1, b: H * .1, t: -3, s: 40 }, shaku: sema ? .56 : .82 };
    ko.forEach(function (k, i) {
      var c = P[i % 5], x = c[0] * W, y = c[1] * H, t = $('.z-shimana[data-i="' + i + '"]', h); if (!t) { t = d.createElement('span'); t.className = 'z-shimana'; t.setAttribute('data-i', i); t.textContent = $('h2', k).textContent; h.appendChild(t); }
      t.style.left = x + 'px'; t.style.top = y + 'px'; var w = t.offsetWidth, a = $$('a', k), r = Math.sqrt(a.length), R = (sema ? 16 : 30) + r * (sema ? 6 : 17); k.id = 'z-' + i;
      out.oka.push({ x: x - w / 2, y: y - (sema ? 9 : 13), w: w, h: sema ? 18 : 26, t: 19.6, fuchi: sema ? 0 : 4, A: 7, s: 6 });
      var ran = S.tane('kumi' + i), ki = ran() * 6; a.forEach(function (l, j) { var q = ki + j / a.length * 6.2832, f = j % 2 ? 1.28 : .92, px = x + Math.cos(q) * (w / 2 + R * f * .9), py = y + Math.sin(q) * R * f; px = Math.max(26, Math.min(W - 26, px)); py = Math.max(26, Math.min(H - 26, py)); out.mine.push({ x: px, y: py, t: Math.min(17.6, +l.getAttribute('data-taka') || 9), r: .05 }); M[l.getAttribute('data-p')] = { x: px, y: py }; });
    });
    return out;
  }
  function akeru(e) {
    if (e) e.preventDefault(); modoru = d.activeElement; zen.classList.add('aku'); root.classList.add('tojiru'); hiraku.setAttribute('aria-expanded', 'true'); $$('body>main,body>.k-atama,body>.k-ashi,body>.k-sui,body>.skip').forEach(function (x) { x.inert = true; });
    if (!Z && S) { Z = K.menyu = S.oku(umi, { tane: 'menyu', w: ZW, w0: 20.9, ms: 44 * DAN, hakaru: function (h) { return guntou(h, ZM); }, bai: 1.5 }); if (umi.classList.contains('nashi')) umi.insertAdjacentHTML('afterbegin', S.e(Z.chikei, ZW)); } else if (Z && KS.ugoki()) { Z.mizu(20.9, { ms: 1 }); setTimeout(function () { Z.mizu(ZW, { ms: 40 * DAN }); }, 30); }
    setTimeout(function () { (SP.matches ? $('.z-toji') : $('#z-q')).focus({ preventScroll: true }); }, 60);
  }
  function tojiru() { if (!zen.classList.contains('aku')) return; zen.classList.remove('aku'); root.classList.remove('tojiru'); hiraku.setAttribute('aria-expanded', 'false'); $$('[inert]').forEach(function (x) { x.inert = false; }); if (modoru && modoru.focus) modoru.focus({ preventScroll: true }); }
  function menyuHajime() {
    if (!zen || !hiraku) return; hiraku.setAttribute('role', 'button'); hiraku.setAttribute('aria-expanded', 'false'); hiraku.setAttribute('aria-controls', 'menyu'); hiraku.addEventListener('click', akeru); hiraku.addEventListener('keydown', function (e) { if (e.key === ' ') akeru(e); });
    umi.addEventListener('click', function (e) { var t = e.target.closest('.z-shimana'), k = t && $('#z-' + t.getAttribute('data-i')); if (k) k.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); });
    $('.z-toji').addEventListener('click', tojiru); zen.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.pathname === location.pathname && a.hash) tojiru(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') tojiru(); if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName || '') && !e.ctrlKey && !e.metaKey) { akeru(e); } if (e.key === 'Tab' && zen.classList.contains('aku')) { var f = $$('a[href],button,input', zen).filter(function (x) { return x.offsetParent; }), a = d.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
    var ue = function (e) { var a = e.target.closest && e.target.closest('a[data-p]'), m = a && ZM[a.getAttribute('data-p')]; if (Z && m) Z.fureru(a.getAttribute('data-p'), m.x, m.y, 7, 54); }, shita = function (e) { var a = e.target.closest && e.target.closest('a[data-p]'); if (Z && a && !a._kekka) Z.hanasu(a.getAttribute('data-p')); };
    ['pointerover', 'focusin'].forEach(function (n) { zen.addEventListener(n, ue); }); ['pointerout', 'focusout'].forEach(function (n) { zen.addEventListener(n, shita); });
    var q = $('#z-q'), ke = $('#z-kekka'), sh = $('.z-shirase'), ic = $('.z-ichiran'), matsu = 0, uita = [];
    q.addEventListener('input', function () { clearTimeout(matsu); matsu = setTimeout(sagasu, 140); });
    $('.z-sagasu').addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', ke); if (!ke.hidden && a) a.click(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { var a = $('a', ke.hidden ? ic : ke); if (a) { e.preventDefault(); a.focus(); } } });
    ke.addEventListener('keydown', function (e) { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; var f = $$('a', ke), i = f.indexOf(d.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); e.preventDefault(); if (i < 0) q.focus(); else if (f[i]) f[i].focus(); });
    function sagasu() {
      var v = q.value.trim(); if (Z) uita.forEach(function (n) { Z.hanasu(n); }); uita = []; if (!v) { ke.hidden = true; ic.hidden = false; sh.textContent = ''; return; }
      KS.sagasu(v, 24).then(function (R) {
        if (q.value.trim() !== v) return; ic.hidden = true; ke.hidden = false; ke.textContent = ''; sh.textContent = R.length ? R.length + '件' : '見つかりませんでした。';
        R.forEach(function (r) { var li = d.createElement('li'), a = d.createElement('a'), b = d.createElement('b'), s = d.createElement('span'); a.href = r.href; a.setAttribute('data-p', r.na); a._kekka = true; b.textContent = r.dai + (r.setsu && r.setsu !== r.dai ? '　' + r.setsu : ''); s.textContent = r.nuki; hikaru(s, v); a.appendChild(b); a.appendChild(s); li.appendChild(a); ke.appendChild(li); if (uita.indexOf(r.na) < 0 && uita.length < 11) uita.push(r.na); });
        if (Z) uita.forEach(function (n) { var m = ZM[n]; if (m) Z.fureru(n, m.x, m.y, 7, 54); }); KS.shirushi();
      }).catch(function () { sh.textContent = ''; });
    }
    function hikaru(s, v) { var t = s.textContent, i = KS.narasu(t).indexOf(KS.narasu(v)); if (i < 0) return; var m = d.createElement('mark'); m.textContent = t.slice(i, i + v.length); s.textContent = t.slice(0, i); s.appendChild(m); s.appendChild(d.createTextNode(t.slice(i + v.length))); }
  }

  // ── 足 ── 水を全部抜いた、このページの島。線だけの地形図
  K.chizu = function (T, o) { o = o || {}; var s = ''; for (var c = 1; c <= 20; c++) s += '<path d="' + S.michi(S.tokosen(T, c + .01), 1, 1) + '" stroke-width="' + (c % 5 ? .8 : 1.4) + '" stroke="' + (c % 5 ? '#c4d9f0' : '#aec9e8') + '"/>'; return '<svg viewBox="0 0 ' + T.w + ' ' + T.h + '" preserveAspectRatio="xMidYMid slice" fill="none"' + (o.at || '') + '>' + s + '</svg>'; };
  function ashiHajime() {
    var a = $('.k-ashi'), e = $('.k-ashi-e'); if (!a || !e || !S || !window.IntersectionObserver) return;
    new IntersectionObserver(function (x, io) { if (!x[0].isIntersecting) return; io.disconnect(); var W = a.clientWidth, H = a.clientHeight, mig = W > 900, D = mig ? { x: W * .77, y: H * .3, w: W * .11, h: H * .12 } : { x: W * .4, y: H * .1, w: W * .3, h: 40 }, n = S.haichi(D, K.ashiMine || [[13, 900], [11, 600], [15, 400], [9, 700], [12, 300]], mig ? { x: W * .66, y: H * .12, w: W * .32, h: H * .62 } : { x: 20, y: 20, w: W - 40, h: 170 }, koko, mig ? .8 : .5); e.innerHTML = K.chizu(S.chikei({ w: W, h: H, tane: koko, aki: 10, oka: [{ x: D.x, y: D.y, w: D.w, h: D.h, t: 20 }], mine: n, dodai: { x: D.x + D.w / 2, y: D.y + D.h, a: mig ? W * .1 : W * .3, b: mig ? H * .22 : 60, t: 6, s: mig ? 17 : 9 } })); }, { rootMargin: '300px' }).observe(a);
  }

  // ── 相談の欄 ── 書いた分だけ、水が引く
  function fomuHajime() {
    var f = $('#askForm'); if (!f || !KS.fomu || K.fomuJibunde) return;
    KS.fomu(f, { kawatta: function () { $$('input,textarea,select', f).forEach(function (x) { x.classList.toggle('kaita', !!x.value.trim()); }); var m = f.elements.message, n = m ? m.value.trim().length : 0; if (S1) S1.mizu(Math.max(5.7, YASUMU - n / 22)); }, okutta: function () { if (S1) S1.mizu(.6, { ms: 44 * DAN }); } });
  }

  // ── 印刷 ── 水のない地形図になる
  addEventListener('beforeprint', function () { if (S1 && host && !$('.shima-s', host)) host.insertAdjacentHTML('afterbegin', K.chizu(S1.chikei, { at: ' class="shima-s" data-insatsu' })); });
  addEventListener('afterprint', function () { $$('[data-insatsu]').forEach(function (x) { x.remove(); }); });

  // ── つなぐ ──
  var maeY = 0, deteiru = false;
  function okutta() { atamaMiru(); mizuMiru(); if (sui && SEMA.matches) { var y = scrollY; if (Math.abs(y - maeY) > 24) { sui.ue = y < maeY; maeY = y; suiDeru(); } } }
  function suiDeru() { if (!sui) return; var r = hon.getBoundingClientRect(), aru = r.top < innerHeight * .45 && r.bottom > innerHeight * .6, v = aru && (!SEMA.matches || sui.ue || !sui.ima); if (v !== deteiru) { deteiru = v; sui.e.classList.toggle('deru', v); sui.e.inert = !v; } }
  function hajime() {
    if (d.documentElement.classList.contains('hajimeta')) return; root.classList.add('hajimeta');
    atamaMiru(); toiHajime(); menyuHajime(); ashiHajime();
    var matsu = new Promise(function (ok) { var t = setTimeout(ok, 800); (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(function () { clearTimeout(t); ok(); }); });
    matsu.then(function () {
      try { shimaHajime(); hakaru(); nagisa(); suiHajime(); fomuHajime(); } catch (e) { if (window.console) console.error(e); }
      KS.yomi(function (o) { var i = -1; SETSU.forEach(function (s, k) { if (s.e === o.setsu) i = k; }); if (sui) { if (sui.ima !== i) { sui.ima = i; suiKaku(); } suiDeru(); } imaKaeru(o.setsu && hon && hon.contains(o.setsu) ? daiNo($('.s-midashi', o.setsu)) || imaBun : imaBun); });
      if (K.owari) K.owari(); window.__ready = true; d.dispatchEvent(new CustomEvent('shima:dekita'));
    });
    addEventListener('scroll', okutta, { passive: true }); addEventListener('pointermove', mineMiru, { passive: true });
    var hb = innerWidth, ma = 0; addEventListener('resize', function () { clearTimeout(ma); ma = setTimeout(function () { shimaTakasa(); hakaru(); nagisa(); suiKaku(); if (innerWidth !== hb) { hb = innerWidth; suiDeru(); } }, 120); });
    if (window.ResizeObserver && hon) { var hh = 0; new ResizeObserver(function () { if (Math.abs(hon.offsetHeight - hh) > 3) { hh = hon.offsetHeight; hakaru(); nagisa(); } }).observe(hon); }
    d.addEventListener('ks:tobisaki', function (e) { var x = e.detail; HAKO.forEach(function (h) { h.ko.forEach(function (k) { if (k.e && k.e.contains(x) && k.t < moku) { k.uki = true; ateru(moku); x.scrollIntoView(); } }); }); });
    addEventListener('pageshow', function (e) { if (e.persisted) tojiru(); });
  }
  K.guntou = guntou; K.hakaru = hakaru; K.nagisa = nagisa; K.mizuKaeru = function (w) { if (sui) mizuKaeru(w); }; K.shimaTakasa = shimaTakasa;
  if (d.readyState === 'complete') hajime(); else { d.addEventListener('DOMContentLoaded', hajime); addEventListener('load', hajime); }
})();
