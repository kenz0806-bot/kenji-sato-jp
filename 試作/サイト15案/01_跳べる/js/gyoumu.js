/* 業務の側の動き。頭の絵の網・引くと埋まる・道具・入力。土台は kihon.js（TOBU）と kyotsu.js（KS） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, T = window.TOBU; if (!KS || !T) return;
  var AI = '10,78,160';
  function $(s, o) { return (o || d).querySelector(s); }
  function $$(s, o) { return [].slice.call((o || d).querySelectorAll(s)); }
  function el(na, cl, oya) { var e = d.createElement(na); if (cl) e.className = cl; if (oya) oya.appendChild(e); return e; }
  function semai() { return root.clientWidth <= 900; }
  var shigoto = [], koma = 0;
  function mawasu(t) { koma = 0; if (d.hidden) return; shigoto = shigoto.filter(function (f) { return f(t); }); if (shigoto.length && !koma) koma = requestAnimationFrame(mawasu); }
  function hataraku(f) { if (shigoto.indexOf(f) < 0) shigoto.push(f); if (!koma) koma = requestAnimationFrame(mawasu); }

  /* ── 頭の絵：マスの重みで沈み、同じだけ跳ぶ、正面から見た網 ── */
  function ami(basho) {
    var atama = basho.parentNode, hako = $('.g-e', atama), ban = $$('.g-m', hako), c = el('canvas', 'ami'), x = c.getContext('2d'); if (!x) return;
    c.setAttribute('aria-hidden', 'true'); atama.insertBefore(c, atama.firstChild);
    var iro = basho.hasAttribute('data-shiro') ? '255,255,255' : AI, tane = basho.getAttribute('data-tane'), W, H, M, U, lam, omo = [], gyou = [], g1, sp, mieru = true, yubi = { x: 0, y: 0, a: 0, m: 0 }, wa = [], gyaku = [], suji = null, ox = 0, oy = 0, na = basho.getAttribute('data-ami');
    function v(e, n) { return parseFloat(e.style.getPropertyValue(n)) || 0; }
    function hakaru() {
      sp = semai(); W = root.clientWidth; c.hidden = sp && basho.offsetHeight < 10; if (c.hidden) { omo = []; gyou = []; return; } var p = atama.getBoundingClientRect(), r = (sp ? basho : hako).getBoundingClientRect(), u = sp ? 24 : 176, s = sp ? 16 : 72, gy = parseFloat(hako.style.getPropertyValue('--gy')) || 10;
      M = sp ? 20 : 32; U = sp ? Math.min(20, (r.height - 48) / gy) : 32; lam = sp ? 30 : 78; H = Math.round(r.height + u + s); ox = r.left; oy = u;
      c.style.top = r.top - p.top - u + 'px'; c.style.height = H + 'px'; var q = Math.min(2, devicePixelRatio || 1); c.width = Math.round(W * q); c.height = Math.round(H * q); x.setTransform(q, 0, 0, q, 0, 0);
      var KW = parseFloat(getComputedStyle(hako).getPropertyValue('--kw')) || (na === 'kansa' ? 22 : 40);
      omo = ban.filter(function (b) { return !(sp && !b.hasAttribute('data-n') && !b.classList.contains('g-tsubu') && !b.classList.contains('g-chi')); }).map(function (b, i) {
        var co = v(b, '--c'), w = v(b, '--w'), ro = v(b, '--r'), h = v(b, '--h'), S = v(b, '--s') * U, o = { b: b, S: S, ofs: 0, t: -1, a: 0, n: b.getAttribute('data-n') || '', nuri: b.classList.contains('g-nuri') || b.classList.contains('g-hashira'), nai: b.classList.contains('g-nai') };
        if (sp) { var k = (co - 1 + w / 2) / KW, q2 = b.classList.contains('g-tsubu') ? 12 : 40; o.q = q2; o.x0 = r.left + r.width * k - q2 / 2; o.x1 = o.x0 + q2; o.y = u + 24 + (ro - 1 + h) * U; o.nai2 = b.classList.contains('g-chi'); if (o.nai2) { o.q = 14; o.x0 += 13; o.x1 = o.x0 + 14; } }
        else { b.style.transform = ''; var e = b.getBoundingClientRect(); o.x0 = e.left; o.x1 = e.right; o.y = Math.round(e.bottom - S - r.top) + u; }
        return o;
      });
      gyou = []; omo.forEach(function (o) { var g = gyou.filter(function (g) { return Math.abs(g.y - o.y) < (sp ? 9 : 4); })[0]; if (!g) gyou.push(g = { y: Math.round(o.y), m: [] }); g.m.push(o); }); omomi();
      g1 = x.createLinearGradient(0, 0, 0, H); [[0, 0], [sp ? .1 : .34, .3], [.5, .42], [.8, .34], [1, 0]].forEach(function (k) { g1.addColorStop(k[0], 'rgba(' + iro + ',' + k[1] * (iro === AI ? 1 : 1.5) + ')'); });
      if (tane === 'suji') { suji = []; var h = 7; for (var i = 0; i < 700; i++) { h = (h * 16807) % 2147483647; suji.push(((h % 9000) + 1000).toLocaleString()); } }
    }
    /* 段ごとの糸の形：マスの下は決めた深さ、マスの間はなめらかに、外は静かに戻る */
    function toku() {
      gyou.forEach(function (g) { g.l = g.m.map(function (o) { var w = o.x1 - o.x0, i = Math.min(sp ? 6 : 44, w * .28); return [o.x0 + i, o.x1 - i, o.S + o.ofs]; }).sort(function (p, q) { return p[0] - q[0]; }); });
    }
    function katachi(l, X) {
      var i, n = l.length, q, k, soto = sp ? 26 : 92; if (X <= l[0][0]) { q = (l[0][0] - X) / soto; return l[0][2] * (1 + q) * Math.exp(-q); }
      if (X >= l[n - 1][1]) { q = (X - l[n - 1][1]) / soto; return l[n - 1][2] * (1 + q) * Math.exp(-q); }
      for (i = 0; i < n; i++) { if (X <= l[i][1]) return l[i][2]; if (X < l[i + 1][0]) { k = (X - l[i][1]) / (l[i + 1][0] - l[i][1]); k = k * k * (3 - 2 * k); return l[i][2] + (l[i + 1][2] - l[i][2]) * k; } } return 0;
    }
    function phi(k) { var q = Math.abs(k) / lam; return q > 7 ? 0 : (1 + q) * Math.exp(-q); }
    function omomi() { var n = gyou.length, A = gyou.map(function (g, i) { return gyou.map(function (h) { return phi(g.y - h.y); }).concat(gyou.map(function (h, j) { return i === j ? 1 : 0; })); }), i, j, k, f; for (i = 0; i < n; i++) { f = A[i][i]; for (j = 0; j < 2 * n; j++) A[i][j] /= f; for (k = 0; k < n; k++) if (k !== i) { f = A[k][i]; for (j = 0; j < 2 * n; j++) A[k][j] -= f * A[i][j]; } } gyaku = A.map(function (r) { return r.slice(n); }); }
    function u(X, Y, t) {
      var s = 0, i, j, n = gyou.length, p = []; for (i = 0; i < n; i++) p.push(katachi(gyou[i].l, X));
      for (i = 0; i < n; i++) { var c = 0; for (j = 0; j < n; j++) c += gyaku[i][j] * p[j]; s += c * phi(Y - gyou[i].y); }
      if (yubi.a) { var ax = X - yubi.x, ay = Y - yubi.y, q = Math.sqrt(ax * ax + ay * ay) / (lam * .7); s += yubi.a * (1 + q) * Math.exp(-q); }
      for (i = 0; i < wa.length; i++) { var w = wa[i], k = (t - w.t) / 1000; if (k <= 0) continue; var bx = X - w.x, by = Y - w.y, z = (Math.sqrt(bx * bx + by * by) - k * 760) / 70; s += w.a * -z * Math.exp(.5 - z * z / 2) * Math.exp(-k * 3.6); }
      return s;
    }
    function kaku(t) {
      if (!omo.length) return; toku(); x.clearRect(0, 0, W, H); var i, j, st = M / 2, nx = Math.ceil((W - ox) / st) + 2, n0 = -Math.ceil(ox / st) - 2, ny = Math.ceil(H / st) + 1, y0 = oy % M - M, P = [], Q = [];
      for (j = 0; j <= ny + 1; j++) { var R = []; for (i = n0; i <= nx; i++) R.push(u(ox + i * st, y0 + j * st, t)); Q.push(R); }
      for (j = 0; j <= ny + 1; j++) { var Rr = []; for (i = 0; i < Q[j].length; i++) { var s = Q[j][i], gx = ((Q[j][i + 1] === undefined ? s : Q[j][i + 1]) - (Q[j][i - 1] === undefined ? s : Q[j][i - 1])) / M, f = s / (Math.abs(s) + 10); Rr.push([ox + (n0 + i) * st + gx * f * (sp ? 10 : 26), y0 + j * st + s, s]); } P.push(Rr); }
      /* 面：沈んだ所・跳んだ所だけ、傾きに合わせて3段の薄い藍 */
      var men = [[], [], []];
      for (j = 0; j < P.length - 2; j += 2) for (i = 0; i < P[j].length - 2; i += 2) { var A = P[j][i], B = P[j][i + 2], C = P[j + 2][i + 2], D = P[j + 2][i], m = Math.abs(A[2] + B[2] + C[2] + D[2]) / 4 / (sp ? 40 : 96) * Math.sin(Math.PI * Math.min(1, (j + 1) / P.length)), n = m > .62 ? 2 : m > .3 ? 1 : m > .06 ? 0 : -1; if (n >= 0) men[n].push(A, B, C, D); }
      men.forEach(function (q, n) { if (!q.length) return; x.fillStyle = 'rgba(' + iro + ',' + [.035, .085, .15][n] + ')'; x.beginPath(); for (var k = 0; k < q.length; k += 4) { x.moveTo(q[k][0], q[k][1]); x.lineTo(q[k + 1][0], q[k + 1][1]); x.lineTo(q[k + 2][0], q[k + 2][1]); x.lineTo(q[k + 3][0], q[k + 3][1]); x.closePath(); } x.fill(); });
      x.strokeStyle = g1; x.lineWidth = 1; x.lineJoin = 'round'; x.beginPath();
      for (j = 0; j < P.length; j += 2) for (i = 0; i < P[j].length; i++) { var a = P[j][i]; if (i) x.lineTo(a[0], a[1]); else x.moveTo(a[0], a[1]); }
      for (i = (n0 & 1) ? 1 : 0; i < P[0].length; i += 2) for (j = 0; j < P.length; j++) { a = P[j][i]; if (j) x.lineTo(a[0], a[1]); else x.moveTo(a[0], a[1]); }
      x.stroke();
      if (suji) { x.font = '500 ' + (sp ? 11 : 13) + 'px "IBM Plex Mono",monospace'; x.textAlign = 'right'; x.fillStyle = 'rgba(' + iro + ',.3)'; var k2 = 0; for (j = 4; j < P.length - 4; j += 2) for (i = (n0 & 1) ? 1 : 0; i < P[j].length - 4; i += sp ? 6 : 4) { a = P[j][i + 4]; var ti = Math.sin(Math.PI * Math.min(1, j / P.length)); x.globalAlpha = Math.max(0, ti); x.fillText(suji[k2++ % suji.length], a[0] - 8, a[1] - 10); } x.globalAlpha = 1; }
      /* 糸：マスが乗っている線 */
      var ito0 = na === 'kansa' && !sp ? Math.round(omo[0].x0) - 40 : -20; x.strokeStyle = 'rgb(' + iro + ')'; if (ito0 > 0) { var gi = x.createLinearGradient(ito0, 0, ito0 + 60, 0); gi.addColorStop(0, 'rgba(' + iro + ',0)'); gi.addColorStop(1, 'rgb(' + iro + ')'); x.strokeStyle = gi; } x.lineWidth = sp ? 2 : 3;
      gyou.forEach(function (G) { var g = G.y; x.beginPath(); for (i = ito0; i <= W + 20; i += 8) { var yy = g + u(i, g, t) + (sp ? 0 : 1); if (i === ito0) x.moveTo(i, yy); else x.lineTo(i, yy); } x.stroke(); });
      if (sp) omo.forEach(function (o) { var yy = o.y + o.S + o.ofs, q = o.q; x.fillStyle = o.nuri ? 'rgb(' + iro + ')' : iro === AI ? '#fff' : 'rgb(' + AI + ')'; x.strokeStyle = 'rgb(' + iro + ')'; x.lineWidth = 2; if (o.nai) x.setLineDash([3, 3]); x.fillRect(o.x0, yy - q, q, q); x.strokeRect(o.x0 + 1, yy - q + 1, q - 2, q - 2); x.setLineDash([]); if (o.n && q > 20) { x.fillStyle = o.nuri ? (iro === AI ? '#fff' : 'rgb(' + AI + ')') : 'rgb(' + iro + ')'; x.font = '600 ' + (o.n.length > 2 ? 14 : 15) + 'px "IBM Plex Mono","Zen Kaku Gothic New",monospace'; x.textAlign = 'center'; x.fillText(o.n, o.x0 + q / 2, yy - q / 2 + 5); } });
    }
    function koma1(t) {
      var tsuzuku = false;
      omo.forEach(function (o) { if (o.t < 0) return; var k = (t - o.t) / 800; if (k < 0) { tsuzuku = true; return; } o.ofs = T.hazumi(k) * o.a; if (k >= 1) { o.ofs = 0; o.t = -1; } else tsuzuku = true; if (!sp) o.b.style.transform = o.ofs ? 'translateY(' + o.ofs.toFixed(2) + 'px)' : ''; });
      if (Math.abs(yubi.m - yubi.a) > .05) { yubi.a += (yubi.m - yubi.a) * .16; tsuzuku = true; } else yubi.a = yubi.m;
      wa = wa.filter(function (w) { return t - w.t < 1400; }); if (wa.length) tsuzuku = true;
      if (mieru) kaku(t); return tsuzuku && mieru;
    }
    function haneru(o, a, osoi) { if (!KS.ugoki() || o.t >= 0) return; o.t = performance.now() + (osoi || 0); o.a = a; hataraku(koma1); }
    function zen() { omo.slice().sort(function (p, q) { return p.x0 - q.x0; }).forEach(function (o, i) { haneru(o, sp ? 8 : 16, i * 70); }); }
    ban.forEach(function (b) {
      function sawaru() { var o = omo.filter(function (k) { return k.b === b; })[0]; if (o) haneru(o, 6); if ($('a.g-b', b)) T.utsuru(b); }
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !sp) sawaru(); }); b.addEventListener('focusin', sawaru);
    });
    atama.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !KS.ugoki()) return; var r = c.getBoundingClientRect(), y = e.clientY - r.top; yubi.x = e.clientX; if (y > 0 && y < H && !e.target.closest('.g-m,.d-lead')) { yubi.y = y; yubi.m = 12; } else yubi.m = 0; hataraku(koma1); });
    atama.addEventListener('pointerleave', function () { yubi.m = 0; hataraku(koma1); });
    atama.addEventListener('click', function (e) { if (!KS.ugoki() || e.target.closest('a,button,summary,input') || String(getSelection())) return; var r = c.getBoundingClientRect(), y = e.clientY - r.top; if (y > 0 && y < H) { wa.push({ x: e.clientX, y: y, a: 12, t: performance.now() }); hataraku(koma1); } if (e.target.closest('h1')) zen(); });
    if (window.IntersectionObserver) new IntersectionObserver(function (l) { mieru = l[l.length - 1].isIntersecting; if (mieru) hataraku(koma1); }).observe(c);
    function naosu() { hakaru(); kaku(performance.now()); }
    naosu(); addEventListener('resize', naosu); d.addEventListener('ks:ugoki', function () { omo.forEach(function (o) { o.t = -1; o.ofs = 0; o.b.style.transform = ''; }); wa = []; yubi.a = yubi.m = 0; naosu(); });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(naosu);
    if (scrollY < 40) zen();
    return { hazumu: zen, kaku: naosu, el: c };
  }
  var basho = $('.g-ami'); if (basho) T.dai = ami(basho);

  /* ── 選択の枠：頭ではいちばん先のマス、本文では読んでいる節の見出し ── */
  if ($('.d-atama[data-jibun]')) { var saisho = $('.g-ima'), hajimete = true; if (saisho && !semai()) T.utsuru(saisho, true); KS.yomi(function (o) { var h = o.setsu && $('.s-midashi', o.setsu); if (h) T.utsuru(h, hajimete); else if (saisho && !semai() && !$('.waku', $('.d-atama'))) T.utsuru(saisho, hajimete); hajimete = false; }); }

  /* ── 引くと埋まる ── */
  $$('.g-hiku').forEach(function (hako) {
    var masu = $$('.g-umaru', hako); if (masu.length < 2) return; var w = null, b, n = masu.length, sunda = false, hiki = null;
    function basho() { if (!w) return; var q = hako.getBoundingClientRect(), a = masu[0].closest('summary').getBoundingClientRect(), z = masu[n - 1].closest('summary').getBoundingClientRect(), m = masu[0].getBoundingClientRect(), l = m.left - 14, r = m.right + 6; w.style.left = l - q.left + 'px'; w.style.top = a.top - q.top + 6 + 'px'; w.style.width = r - l + 'px'; w.style.height = z.bottom - a.top - 12 + 'px'; masu.forEach(function (e, i) { e.classList.toggle('mada', i >= n); }); b.setAttribute('aria-valuenow', n); b.setAttribute('aria-valuetext', n + '行'); }
    function suru(k) { k = Math.max(1, Math.min(masu.length, k)); if (k === n) return; n = k; basho(); }
    function tsukuru() {
      if (w || semai()) return; w = el('span', 'g-hikiwaku', hako); b = el('button', '', w); b.type = 'button'; b.setAttribute('role', 'slider'); b.setAttribute('aria-orientation', 'vertical'); b.setAttribute('aria-label', 'お手元に残るものの行'); b.setAttribute('aria-valuemin', 1); b.setAttribute('aria-valuemax', masu.length);
      b.addEventListener('pointerdown', function (e) { hiki = e.pointerId; sunda = true; b.setPointerCapture(hiki); e.preventDefault(); b.focus({ preventScroll: true }); });
      b.addEventListener('pointermove', function (e) { if (e.pointerId !== hiki) return; var k = 1; masu.forEach(function (m, i) { var r = m.closest('summary').getBoundingClientRect(); if (e.clientY > r.top + r.height * .4) k = i + 1; }); suru(k); });
      function hanasu() { if (hiki === null) return; hiki = null; T.hazumu(w, 6); } b.addEventListener('pointerup', hanasu); b.addEventListener('pointercancel', hanasu); b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
      b.addEventListener('keydown', function (e) { var k = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Home') suru(1); else if (e.key === 'End') suru(masu.length); else if (k) suru(n + k); else return; sunda = true; e.preventDefault(); });
      basho(); if (window.ResizeObserver) new ResizeObserver(basho).observe(hako);
    }
    tsukuru(); addEventListener('resize', function () { tsukuru(); if (w) { w.hidden = semai(); basho(); } });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(basho);
    if (!KS.ugoki() || !window.IntersectionObserver || !w) return;
    var r0 = hako.getBoundingClientRect(); if (r0.top < innerHeight * .6) return;
    n = 1; basho(); var ob = new IntersectionObserver(function (l) { if (!l[0].isIntersecting) return; ob.disconnect(); if (sunda) return; (function tsugi() { if (sunda || n >= masu.length) { if (!sunda) T.hazumu(w, 6); return; } suru(n + 1); setTimeout(tsugi, 200); })(); }, { rootMargin: '0px 0px -45% 0px' }); ob.observe(hako);
    addEventListener('beforeprint', function () { suru(masu.length); });
  });

  /* ── 4つの「いま」 ── 選んだ「いま」の右に、担うことと目指す状態が開く */
  $$('.g-imas').forEach(function (o) {
    var l = $$('.g-imi', o); o.classList.add('ugoku');
    function erabu(k, x) { l.forEach(function (i, n) { var y = n === k; i.classList.toggle('ima', y); $('.g-iq', i).setAttribute('aria-expanded', y); $('.g-ia', i).hidden = !y; }); if (!semai()) T.utsuru($('.g-iq', l[k]), !x); if (x && KS.ugoki()) { T.hazumu($('.g-ia-h', l[k]), 6); T.hazumu($('.g-ia-m', l[k]), 12); } }
    l.forEach(function (i, n) { $('.g-iq', i).addEventListener('click', function () { erabu(n, 1); }); }); l.forEach(function (i, n) { $('.g-ia', i).hidden = n > 0; $('.g-iq', i).setAttribute('aria-expanded', !n); });
  });

  /* ── 分担の表：列の題を押すと、その列だけが残る ── */
  $$('.b-hyou').forEach(function (h) {
    var th = $$('thead th', h); if (th.length < 3 || !/貴社/.test(h.textContent) || !/当事務所/.test($('thead', h).textContent)) return; h.classList.add('g-shibo');
    th.forEach(function (t, n) { if (!n) return; var b = el('button'); b.type = 'button'; b.textContent = t.textContent; b.setAttribute('aria-pressed', 'false'); t.textContent = ''; t.appendChild(b); b.addEventListener('click', function () { var y = b.getAttribute('aria-pressed') !== 'true'; $$('thead button', h).forEach(function (q) { q.setAttribute('aria-pressed', q === b && y); }); $$('tr', h).forEach(function (r) { [].forEach.call(r.children, function (c, i) { c.classList.toggle('usui', y && i > 0 && i !== n); }); }); if (y) T.hazumu(b, 6); }); });
  });

})();
