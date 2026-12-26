/* 全ページ共通の動き。window.KI に、トップと下層が使う道具を置く（使い方は kata/kimari.md） */
(function () {
  'use strict';
  var d = document, root = d.documentElement, KS = window.KS, ITO = window.ITO, KI = window.KI = {};
  function q(s, e) { return (e || d).querySelector(s); }
  function qq(s, e) { return [].slice.call((e || d).querySelectorAll(s)); }
  function tsukuru(tag, cls, oya, moji) { var e = d.createElement(tag); if (cls) e.className = cls; if (moji) e.textContent = moji; if (oya) oya.appendChild(e); return e; }
  function kagiru(v, a, b) { return v < a ? a : v > b ? b : v; }
  KI.q = q; KI.qq = qq; KI.tsukuru = tsukuru; KI.kagiru = kagiru;

  // ── このページの織り図 ─────────────────────────────
  var Z = JSON.parse((q('#orizu') || {}).textContent || '{"h":"012301230123","t":["1100","0110","0011","1001"],"f":"0123","n":0,"i":"","s":[],"d":[]}');
  Z.i = Z.i.replace(/([a-z])(\d+)/g, function (m, c, n) { return new Array(+n + 1).join(c); });
  KI.Z = Z;
  KI.ue = function (j) { var t = Z.t[+Z.f[(j % Z.f.length + Z.f.length) % Z.f.length]]; return Z.h.split('').map(function (s) { return +t[+s]; }); };   // j 段目の上下。1＝たて糸が上
  var IRO = KI.IRO = { k: 'ko', s: 'sumi', m: 'sashi' };

  // ── 1本の時計。動くものが無くなれば止まる ─────────────────────
  var hito = [], raf = 0, mae = 0, nunos = [];
  function koma(t) { raf = 0; var dt = kagiru((t - mae) / 1000, .001, .09); mae = t; susumu(dt); if (hito.length && !window.__manual) raf = requestAnimationFrame(koma); }
  function susumu(dt) { hito = hito.filter(function (f) { return f(dt) !== false; }); }
  KI.mawasu = function (f) { if (hito.indexOf(f) < 0) hito.push(f); if (!raf && !window.__manual) { mae = performance.now(); raf = requestAnimationFrame(koma); } };
  window.__tick = function (dt, n) { n = n || 1; for (var i = 0; i < n; i++) { KI.tobasu = true; susumu(dt); } KI.tobasu = false; nunos.forEach(function (n) { n.egaku(); }); };
  KI.mie = function (el, cb, ato) { if (!window.IntersectionObserver) { cb(true); return; } new IntersectionObserver(function (L) { cb(L[L.length - 1].isIntersecting); }, { rootMargin: ato || '0px' }).observe(el); };

  // ── 幅。糸の間隔は、いつも画面の12分の1 ──────────────────────
  KI.haba = function () { return root.clientWidth; };
  KI.dan = function () { var c = getComputedStyle(root), v = c.getPropertyValue('--dan'); return parseFloat(v) * (/rem/.test(v) ? parseFloat(c.fontSize) : 1); };   // 縦の1段（px）
  function awaseru() { root.style.setProperty('--W', root.clientWidth + 'px'); }
  addEventListener('resize', awaseru); awaseru();

  // ── 織りの絵を、面の後ろに敷く ─────────────────────────────
  // KI.nuno(面, {D: 段の配列, dan, soko, ato …}) → Promise<布>。面は幅いっぱいの要素（.ori か .d-atama）
  KI.nuno = function (oya, o) {
    o = o || {}; var c = tsukuru('canvas', 'nuno'); c.setAttribute('aria-hidden', 'true'); oya.insertBefore(c, oya.firstChild);
    return ITO.yomu().then(function () {
      var n = new ITO.Nuno(c, o), mieru = true, w0 = 0, h0 = 0; n.oya = oya; if (typeof o.kami === 'function') { var kf = o.kami, kk = null, kw = 0; o.kami = function (n) { if (kw !== n.W + n.H / 1e4) { kw = n.W + n.H / 1e4; kk = kf(n); } return kk; }; } n.D = o.D || [];
      n.awaseru = function () { var w = root.clientWidth, h = KI.takasa(oya); if (!w || !h || w === w0 && h === h0) return; w0 = w; h0 = h; c.style.height = h + 'px'; n.hakaru(w, h); n.egaku(); };
      n.awaseru(); nunos.push(n); c.setAttribute('data-deta', '');
      if (window.ResizeObserver) new ResizeObserver(function () { n.awaseru(); }).observe(oya);
      function ugoku(dt) { var u = n.tick(dt); if (o.koma) u = o.koma(n, dt) || u; if (mieru && u && !KI.tobasu) n.egaku(); return u || n.isogashii() ? undefined : false; }
      n.okiru = function () { KI.mawasu(ugoku); return n; };
      KI.mie(oya, function (m) { mieru = m; if (m) n.egaku(); });
      return n;
    });
  };

  // 絵の高さ：帯のあとに白い面が続く並べ方では、その手前まで
  KI.takasa = function (oya) { var L = getComputedStyle(oya).display === 'grid' && q(':scope > .d-lead, :scope > .b-hito, :scope > .d-hi', oya); return L ? L.offsetTop : oya.offsetHeight; };
  // 最初の面の、紙が隠している左上の四角
  KI.kami = function (n) { var c = getComputedStyle(root), kw = +c.getPropertyValue('--kw') || 9, nh = parseFloat(c.getPropertyValue('--nh')) || 0, k = q(':scope > .kami', n.oya); return k ? { w: k.offsetWidth, h: k.offsetTop + k.offsetHeight } : { w: n.ma * kw, h: n.H - n.ma * (nh + .62) }; };

  // ── 下層の最初の面。段は、上から順に、このページの節 ─────────────────
  // 触れると段が手前へ出て、節の題が札で出る。押すと、その節へ行く。横に引くと、その1本が抜ける
  // 節の段が無いページ（お問い合わせ・事務所・社外監査役など）は、紙の右の中ほどから下の端までを、ひと続きの布にする。お問い合わせだけ、下の1段がすみれ
  function hitotsuduki(oya) {
    var iro = root.getAttribute('data-shurui') === 'soudan' ? 'sashi' : 'sumi';
    return KI.nuno(oya, { dan: function (n) { return n.ma * (n.W < 700 ? .62 : .56); }, kami: KI.kami, soko: function (n) {
      var b = n.H + n.ma * .10, y = KI.kami(n).h, k = Math.max(1, Math.round((b - (n.W < 860 ? y + (n.H - y) * .17 : n.H * .44)) / n.dan)); if (n.D.length !== k) { n.D = []; for (var i = 0; i < k; i++) n.D.push({ ue: KI.ue(i), iro: i ? 'sumi' : iro }); n.kawatta = true; } return b;
    } }).then(function (n) { KI.hikeru(n); KI.atamaNuno = n; return n; });
  }
  KI.atama = function (oya) {
    if (!Z.d.length) return hitotsuduki(oya); var S = Z.d, L = S.length, D = []; for (var i = L - 1; i >= 0; i--) D.push({ ue: KI.ue(L - 1 - i), iro: IRO[S[i][1]], ht: S[i][0], setsu: i });
    var hajime = D.pop(), ugoku = KS.ugoki(); if (hajime && !ugoku) D.push(hajime);
    return KI.nuno(oya, { D: D, dan: function (n) { return n.ma * (L ? S.reduce(function (a, s) { return a + s[0]; }, 0) / L : .5); }, soko: function (n) { return n.H + n.ma * .10; }, kami: KI.kami }).then(function (n) {
      n.muki = 1; if (hajime && ugoku) setTimeout(function () { n.oru(hajime, { tsuyosa: .8, hayasa: 1.25 }).okiru(); }, window.__manual ? 0 : 240);
      if (L) { KI.hikeru(n); KI.fuda(n, function (D) { var s = Z.s[D.setsu]; return s && { t: s[1], id: s[0] }; }); }
      KI.atamaNuno = n; return n;
    });
  };
  // どの布の糸も、横に引ける。途中で放すと戻る。引ききると抜けて、ひと呼吸おいて、次の1本が同じ道を通って入る。
  // osu(段) があれば、押しただけの時に呼ぶ。乗せただけでは、何も動かさない
  KI.hikeru = function (n, osu) {
    var c = n.cv, m = null, v = 0;
    function kawari(D) { setTimeout(function () { if (D.nk && D.nk.p === 1 && n.D.indexOf(D) >= 0) n.ireru(D, { byou: KS.ugoki() ? 1.3 : .01 }).okiru(); }, 1000); }                   // 抜けた道へ、次の1本
    n.nukikiru = function (D, muki, byou) { n.nuku(D, { made: 1, muki: muki, byou: KS.ugoki() ? byou : .01, owari: kawari }).okiru(); };
    function basho(e) { return n.danNo(e.clientY - c.getBoundingClientRect().top); }
    c.addEventListener('pointerdown', function (e) { var i = basho(e); n.hiita = false; if (i < 0 || e.button) return; v = 0; m = { x: e.clientX, tx: e.clientX, tt: performance.now(), id: e.pointerId, D: n.D[i] }; });
    c.addEventListener('pointermove', function (e) {
      if (!m) { if (osu && e.pointerType === 'mouse') c.style.cursor = basho(e) >= 0 ? 'grab' : ''; return; }
      if (e.pointerId !== m.id) return; var dx = e.clientX - m.x, N = m.D.nk, t = performance.now();
      if (!n.te) { if (Math.abs(dx) < 8) return; n.hiita = true; if (N && N.p === 1) return; m.muki = N && N.p > 0 ? N.muki : dx > 0 ? 1 : -1; m.p = N ? N.p : 0; n.te = true; n.fureru(-1); c.style.cursor = 'grabbing'; if (c.setPointerCapture) c.setPointerCapture(m.id); }
      if (t > m.tt) { v = .6 * v + .4 * Math.max(0, (e.clientX - m.tx) * m.muki / n.W / (t - m.tt) * 1000); m.tx = e.clientX; m.tt = t; }
      n.hipparu(m.D, m.p + dx * m.muki / n.W, m.muki); n.okiru();
    });
    function hanasu(e) {
      if (!m || e.pointerId !== m.id) return; var D = m.D, N = D.nk; c.style.cursor = '';
      if (n.te) { if (N.p > .45 || v > .8) n.nukikiru(D, m.muki, kagiru((1 - N.p) / Math.max(v, 1), .35, 1)); else n.nuku(D, { made: 0, byou: KS.ugoki() ? .7 : .01 }).okiru(); } else if (osu && e.type === 'pointerup') osu(D);
      n.te = false; m = null;
    }
    c.addEventListener('pointerup', hanasu); c.addEventListener('pointercancel', hanasu);
  };
  // 段に触れた時の札。dare(段) → {t: 文, id: 行き先}
  KI.fuda = function (n, dare) {
    var c = n.cv, f = tsukuru('span', 'n-fuda', n.oya), x = 0, xM = 0, ima = -1; f.setAttribute('aria-hidden', 'true');
    function oku() { var y = n.danY(ima)[0]; f.style.transform = 'translate(' + Math.round(kagiru(x, 0, n.W - f.offsetWidth - 16)) + 'px,' + Math.round(y - f.offsetHeight - 6) + 'px)'; }
    function au(e) { var r = c.getBoundingClientRect(), i = n.danNo(e.clientY - r.top), z = i >= 0 && dare(n.D[i]); xM = e.clientX - r.left + 14; if (i !== ima) { n.fureru(z ? i : -1); n.okiru(); if (z) { if (ima < 0) x = xM; f.textContent = z.t; f.setAttribute('data-deta', ''); } else f.removeAttribute('data-deta'); ima = z ? i : -1; c.style.cursor = z ? 'pointer' : ''; } if (z) KI.mawasu(ou); return z; }
    function ou(dt) { if (ima < 0) return false; x += (xM - x) * Math.min(1, dt * 14); oku(); return Math.abs(xM - x) > .4 ? undefined : false; }
    function hanareru() { ima = -1; n.fureru(-1); n.okiru(); f.removeAttribute('data-deta'); }
    c.addEventListener('pointermove', function (e) { if (n.te) { if (ima >= 0) hanareru(); } else if (e.pointerType === 'mouse') au(e); }); c.addEventListener('pointerleave', hanareru);
    c.addEventListener('click', function (e) { if (n.hiita) return; var z = au(e); if (z) { oku(); KI.iku(z.id); if (e.pointerType !== 'mouse') setTimeout(hanareru, 1400); } });
  };
  KI.iku = function (id) { var e = id && d.getElementById(id); if (!e) return; KS.hiraku(e); e.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); try { history.replaceState(null, '', '#' + encodeURIComponent(id)); } catch (x) { /* 置き場所によっては使えない */ } };

  // ── 帯：12本の細いたて糸に、読んだ分だけ段が入る ───────────────────
  var OBI = { k: ['#c9cfda', '#8d95a5'], s: ['#3c404b', '#14161c'], m: ['#5949c4', '#33268f'] };
  // 帯の絵を1枚に描く。ma 糸の間隔、dn 1段の高さ、n 段の数、iro 段の色（文字列）、yoko 横向き
  KI.obiE = function (o) {
    var qp = Math.min(3, window.devicePixelRatio || 1), w = 12 * o.ma, h = o.n * o.dn, c = ITO.cvs((o.yoko ? h : w) * qp, (o.yoko ? w : h) * qp), g = c.getContext('2d'), j, k; if (o.yoko) g.setTransform(0, qp, qp, 0, 0, 0); else g.scale(qp, qp);
    g.fillStyle = '#5b6272'; g.fillRect(0, 0, w, h);
    for (j = 0; j < o.n; j++) {
      var I = OBI[o.zenbu || o.iro[j]] || OBI.k, y = j * o.dn, ue = o.ue(j), G = g.createLinearGradient(0, y, 0, y + o.dn); G.addColorStop(0, I[0]); G.addColorStop(.35, I[0]); G.addColorStop(1, I[1]); g.fillStyle = G; g.fillRect(0, y + o.dn * .05, w, o.dn * .9);
      for (k = 0; k < 12; k++) if (ue[k]) { var x = (k + .5) * o.ma, b = o.ma * .40, T = g.createLinearGradient(x - b, 0, x + b, 0); T.addColorStop(0, '#ffffff'); T.addColorStop(.45, '#eff2f7'); T.addColorStop(1, '#aeb6c5'); g.fillStyle = 'rgba(14,17,36,.38)'; g.fillRect(x - b * .8, y - .2, b * 2.1, o.dn + .5); g.fillStyle = T; g.fillRect(x - b, y - .35, b * 2, o.dn + .7); }
    }
    return c;
  };
  KI.tateE = function (g, ma, h, y0) { for (var k = 0; k < 12; k++) { var x = (k + .5) * ma, b = ma * .30, G = g.createLinearGradient(x - b, 0, x + b * 1.9, 0); G.addColorStop(0, '#f0f3f8'); G.addColorStop(.5, '#c6cdd9'); G.addColorStop(.52, 'rgba(28,34,60,.20)'); G.addColorStop(1, 'rgba(28,34,60,0)'); g.fillStyle = G; g.fillRect(x - b, y0 || 0, b * 3, h - (y0 || 0)); } };

  // 読む所の位置（px）と、帯の段の対応。節ごとに、まっすぐ割り当てる
  function taiou(hon) {
    var S = Z.s.map(function (s, i) { var e = s[0] && d.getElementById(s[0]) || qq('[data-setsu]', hon)[i]; return e ? { y: e.getBoundingClientRect().top + scrollY, r: s[2], id: e.id, t: s[1] } : null; }).filter(Boolean), r = hon.getBoundingClientRect(); S.push({ y: r.bottom + scrollY, r: Z.n }); if (S[0]) S[0].r = 0;
    return { S: S, dan: function (y) { if (y <= S[0].y) return 0; for (var i = 0; i < S.length - 1; i++) if (y < S[i + 1].y) return S[i].r + (S[i + 1].r - S[i].r) * (y - S[i].y) / Math.max(1, S[i + 1].y - S[i].y); return Z.n; }, y: function (r) { for (var i = 0; i < S.length - 1; i++) if (r < S[i + 1].r) return S[i].y + (S[i + 1].y - S[i].y) * (r - S[i].r) / Math.max(1, S[i + 1].r - S[i].r); return S[S.length - 1].y; }, setsu: function (r) { var x = S[0]; for (var i = 0; i < S.length - 1; i++) if (r >= S[i].r) x = S[i]; return x; } };
  }
  KI.obi = function (hon) {
    var o = tsukuru('div', 'o', hon), c = tsukuru('canvas', '', o), g = c.getContext('2d'), sp = q('.a-obi'), cs = tsukuru('canvas', '', sp), gs = cs.getContext('2d'), T, E, M, Es, dn, H, ima = 0, saki = 0, era = null, fure = -1, qp = Math.min(2, window.devicePixelRatio || 1), f; o.setAttribute('aria-hidden', 'true');
    var na = root.getAttribute('data-p'), shiori = (KS.dasu && KS.dasu('shiori') || {})[na] || 0;
    function hakaru() {
      T = taiou(hon); var hiroi = matchMedia('(min-width:1200px)').matches; H = innerHeight - 48 - KI.dan() * 3; dn = Math.min(5, H * .80 / Z.n);
      if (hiroi) { c.width = 84 * qp; c.height = H * qp; c.style.height = H + 'px'; E = KI.obiE({ ma: 7, dn: dn, n: Z.n, iro: Z.i, ue: KI.ue }); M = KI.obiE({ ma: 7, dn: dn, n: Z.n, iro: Z.i, ue: KI.ue, zenbu: 'm' }); } else { E = null; cs.width = root.clientWidth * qp; cs.height = 10 * qp; Es = KI.obiE({ ma: 10 / 12, dn: root.clientWidth / Z.n, n: Z.n, iro: Z.i, ue: KI.ue, yoko: 1 }); }
      yomu(); ima = saki; egaku();
    }
    function egaku() {
      if (E) {
        g.setTransform(qp, 0, 0, qp, 0, 0); g.clearRect(0, 0, 84, H); KI.tateE(g, 7, H); var h = ima * dn; if (h > .5) { var b = E.width / 84; g.drawImage(E, 0, 0, E.width, h * b, 0, 0, 84, h); g.fillStyle = 'rgba(18,22,40,.30)'; g.fillRect(0, h, 84, 1.5);
          if (era) { var a = Math.floor(era[0]) * dn, z = Math.min(ima, Math.ceil(era[1])) * dn; if (z > a) g.drawImage(M, 0, a * b, M.width, (z - a) * b, 0, a, 84, z - a); }
          if (fure >= 0 && fure < ima) { var y = Math.floor(fure) * dn; g.drawImage(E, 0, y * b, E.width, dn * b, -3, y - 2, 90, dn + 4); } }
        if (shiori > ima + 1) { g.fillStyle = '#5B3DF5'; g.fillRect(0, shiori * dn, 84, 2); }
      } else if (Es) { gs.setTransform(qp, 0, 0, qp, 0, 0); gs.clearRect(0, 0, cs.width, 10); var w = ima / Z.n * root.clientWidth, s = Es.width / root.clientWidth; if (w > 1) gs.drawImage(Es, 0, 0, w * s, Es.height, 0, 0, w, 10); }
    }
    function yomu() { saki = kagiru(T.dan(scrollY + innerHeight * .42), 0, Z.n); if (scrollY + innerHeight > d.documentElement.scrollHeight - 4) saki = Z.n; }
    function koma(dt) { var s = saki - ima; if (!KS.ugoki()) s = 0; ima = s ? ima + s * Math.min(1, dt * 9) : saki; if (Math.abs(saki - ima) < .02) ima = saki; egaku(); return ima === saki ? false : undefined; }
    var jikan = 0; addEventListener('scroll', function () { yomu(); KI.mawasu(koma); clearTimeout(jikan); jikan = setTimeout(function () { if (!KS.shimau || !KS.dasu || saki < 2) return; var S = KS.dasu('shiori') || {}; S[na] = saki > Z.n * .96 ? 0 : Math.round(saki); KS.shimau('shiori', S); }, 600); }, { passive: true });
    addEventListener('resize', hakaru); if (window.ResizeObserver) new ResizeObserver(function () { T = taiou(hon); yomu(); KI.mawasu(koma); }).observe(hon);
    // 選んだ文字の行の段だけ、色が変わる
    d.addEventListener('selectionchange', function () { var s = getSelection(), r = s.rangeCount && !s.isCollapsed && hon.contains(s.anchorNode) ? s.getRangeAt(0).getBoundingClientRect() : null, m = era; era = r && r.height ? [T.dan(r.top + scrollY), Math.max(T.dan(r.top + scrollY) + 1, T.dan(r.bottom + scrollY))] : null; if (era || m) egaku(); });
    // 帯に触れると、その段で読んだ節の題。押すと、そこへ戻る
    c.addEventListener('pointermove', function (e) { var r = (e.clientY - c.getBoundingClientRect().top) / dn; fure = r < Z.n ? r : -1; if (fure >= 0) { f = f || tsukuru('span', 'n-fuda', o); f.textContent = T.setsu(r).t; f.style.transform = 'translate(96px,' + (c.offsetTop + Math.floor(r) * dn - 17) + 'px)'; f.setAttribute('data-deta', ''); } else if (f) f.removeAttribute('data-deta'); egaku(); });
    c.addEventListener('pointerleave', function () { fure = -1; if (f) f.removeAttribute('data-deta'); egaku(); });
    c.addEventListener('click', function (e) { var r = (e.clientY - c.getBoundingClientRect().top) / dn; if (r < Z.n) scrollTo({ top: T.y(r) - innerHeight * .42, behavior: KS.ugoki() ? 'smooth' : 'auto' }); });
    hakaru(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { T = taiou(hon); });
    // 前に読んだ所へ
    var mk = q('.d-mokuji'); if (shiori > Z.n * .06 && mk && !location.hash) { var s = T.setsu(shiori), p = tsukuru('p', 'd-shiori', mk), a = tsukuru('a', 'l', p, '前に読んだ所へ'); a.href = '#' + (s.id || 'main'); a.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: T.y(shiori) - innerHeight * .42, behavior: KS.ugoki() ? 'smooth' : 'auto' }); }); }
    return { taiou: function () { return T; } };
  };

  // ── 節の切れ目：12本のたて糸と、よこ糸1本。上下は、このページの織り図の順 ──────────
  KI.kireme = function (s, j) {
    var ue = KI.ue(j), t = '', y = 'M0 .5'; ue.forEach(function (u, k) { var x = k + .5; if (u) { t += 'M' + x + ' 0V1'; y += 'H' + (x - .035) + 'M' + (x + .035) + ' .5'; } else t += 'M' + x + ' 0V.28M' + x + ' .72V1'; });
    var e = tsukuru('span', 'k-ito'); e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 12 1" preserveAspectRatio="none"><path class="y" d="' + y + 'H12"/><path d="' + t + '"/></svg>'; s.insertBefore(e, s.firstChild);
  };

  // ── 頭：送ると縮み、いまの節の題が出る。最初の面を過ぎたら、影を消す ─────────────
  function atamaUgoki() {
    var se = q('.a-setsu'), at = q('.d-atama, .t-atama'), so = false;
    function miru() { var y = scrollY; root.toggleAttribute('data-chijimi', y > 90); root.toggleAttribute('data-kami', !at || at.getBoundingClientRect().bottom < 70); }
    addEventListener('scroll', miru, { passive: true }); miru();
    KS.yomi(function (o) { var h = o.setsu && q('.s-midashi, h2', o.setsu), c = h && h.cloneNode(true); if (c) qq('.s-en, .s-bangou, .vh', c).forEach(function (x) { x.remove(); }); var t = c ? c.textContent.trim() : ''; if (se && se.textContent !== t) { se.textContent = t; favicon(o.wariai); } });
    // お問い合わせの入口が画面にある間は、頭の入口を引っこめる（同じ画面に2つ置かない）
    var M = new Set(), I = window.IntersectionObserver && new IntersectionObserver(function (L) { L.forEach(function (e) { if (e.isIntersecting) M.add(e.target); else M.delete(e.target); }); root.toggleAttribute('data-soudan', M.size > 0); }, { rootMargin: '-60px 0px 0px' });
    if (I) qq('.d-cta a[href*="contact.html"], .z-soudan a, [data-soudan-iriguchi]').forEach(function (a) { I.observe(a); });
  }
  // 題のアイコン：このページの織り図。読み進んだ分だけ、すみれになる
  function favicon(w) { if (!Z.n) return; var c = ITO.cvs(48, 48), g = c.getContext('2d'), l = q('link[rel="icon"]'); g.fillStyle = '#fcfdfe'; g.fillRect(0, 0, 48, 48); for (var j = 0; j < 12; j++) { g.fillStyle = j < Math.round(w * 12) ? '#5B3DF5' : '#1B1D24'; KI.ue(j).forEach(function (u, k) { if (u) g.fillRect(k * 4, j * 4, 4, 4); }); } try { if (l) { l.type = 'image/png'; l.href = c.toDataURL(); } } catch (e) { /* そのままの印で */ } }

  // ── 全ページの一覧と、探す ─────────────────────────────
  function menyu() {
    var n = q('#menyu'), b = q('.a-hiraku'), m = q('.a-menu'), i = q('#sagasu'), kz = q('.n-kazu'), kk = q('.n-kekka'), hy = q('.n-hyou'), kabe, aki = false, moji = m && m.textContent, matsu = 0; if (!n || !b) return;
    b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'menyu');
    function hokano(on) { qq('main, .z, .skip, .a-nav, .a-na').forEach(function (e) { e.inert = on; }); }
    function kabeTsukuru() { kabe = tsukuru('div', 'n-kabe'); kabe.setAttribute('aria-hidden', 'true'); qq('.n-hyou li > a').forEach(function (a) { var x = tsukuru('a', '', kabe); x.href = a.getAttribute('href'); x.tabIndex = -1; x.setAttribute('data-p', a.getAttribute('data-p')); if (a.hasAttribute('data-yonda')) x.setAttribute('data-yonda', ''); if (a.getAttribute('aria-current')) x.setAttribute('aria-current', 'page'); x.appendChild(q('.o-zu', a).cloneNode(true)); });
      n.insertBefore(kabe, n.firstChild); function terasu(e) { var a = e.target.closest && e.target.closest('a[data-p]'), p = a && a.getAttribute('data-p'); shiboru(p ? [p] : null); qq('.n-hyou li > a').forEach(function (x) { x.style.opacity = p && kabe.contains(a) && x.getAttribute('data-p') !== p ? .25 : ''; }); } n.addEventListener('pointerover', terasu); n.addEventListener('focusin', terasu); kabe.addEventListener('pointerleave', function () { qq('.n-hyou li > a').forEach(function (x) { x.style.opacity = ''; }); }); }
    function shiboru(P) { if (i && i.value.trim() && !kk.hidden && !P) return; kabe.toggleAttribute('data-shiboru', !!P); qq('a', kabe).forEach(function (a) { a.toggleAttribute('data-atari', !!P && P.indexOf(a.getAttribute('data-p')) >= 0); }); }
    function hiraku() { if (aki) return; aki = true; if (!kabe) kabeTsukuru(); n.removeAttribute('data-tojiru'); n.setAttribute('data-hiraita', ''); n.scrollTop = 0; root.setAttribute('data-menyu', ''); b.setAttribute('aria-expanded', 'true'); if (m) m.textContent = m.getAttribute('data-toji'); hokano(true); }
    function tojiru(modosu) { if (!aki) return; aki = false; n.removeAttribute('data-hiraita'); if (KS.ugoki()) { n.setAttribute('data-tojiru', ''); n.addEventListener('animationend', function f() { n.removeEventListener('animationend', f); n.removeAttribute('data-tojiru'); }); setTimeout(function () { n.removeAttribute('data-tojiru'); }, 420); } root.removeAttribute('data-menyu'); b.setAttribute('aria-expanded', 'false'); if (m) m.textContent = moji; hokano(false); if (modosu) b.focus({ preventScroll: true }); }
    b.addEventListener('click', function (e) { e.preventDefault(); if (aki) tojiru(true); else hiraku(); }); b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aki) { if (i.value) { i.value = ''; sagasu(); } else tojiru(true); } else if (e.key === '/' && !aki && !/INPUT|TEXTAREA/.test(d.activeElement.tagName)) { e.preventDefault(); hiraku(); i.focus(); } });
    n.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (a && (a.getAttribute('data-p') === root.getAttribute('data-p'))) setTimeout(function () { tojiru(); }, 0); }); addEventListener('pageshow', function (e) { if (e.persisted) tojiru(); });
    function shirusu(el, t, k) { var i = 0, l = t.toLowerCase(), z = k.toLowerCase(); while (z) { var j = l.indexOf(z, i); if (j < 0) break; el.appendChild(d.createTextNode(t.slice(i, j))); tsukuru('mark', '', el, t.slice(j, j + z.length)); i = j + z.length; } el.appendChild(d.createTextNode(t.slice(i))); }
    function sagasu() { var k = i.value.trim(); i.toggleAttribute('data-kaita', !!k); if (!k) { kk.hidden = true; hy.hidden = false; kz.textContent = ''; kabe.removeAttribute('data-shiboru'); return; }
      KS.sagasu(k, 14).then(function (R) { if (i.value.trim() !== k) return; kk.textContent = ''; hy.hidden = !!R.length; kk.hidden = !R.length; kz.textContent = R.length ? R.length + '件' : '見つかりませんでした。'; shiboru(R.map(function (r) { return String(r.href).replace(/\.html.*$/, ''); })); R.forEach(function (r) { var a = tsukuru('a', '', tsukuru('li', '', kk)); a.href = r.href; a.setAttribute('data-p', String(r.href).replace(/\.html.*$/, '')); shirusu(tsukuru('span', '', a), r.setsu && r.setsu !== r.dai ? r.dai + '　' + r.setsu : r.dai, k); if (r.nuki) shirusu(tsukuru('span', 'n-nuki', a), r.nuki, k); }); }).catch(function () { kk.hidden = true; hy.hidden = false; kz.textContent = 'いまは探せません。一覧からお選びください。'; }); }
    if (i) i.addEventListener('input', function () { clearTimeout(matsu); matsu = setTimeout(sagasu, 140); });
  }

  // ── 行き先のページの織り図を、リンクの右に置く ───────────────────────
  function yukisaki() { qq('.b-saki > li > a[data-p], .d-tsugi > a[data-p]').forEach(function (a) { var m = q('#menyu .n-hyou a[data-p="' + a.getAttribute('data-p') + '"] .o-zu'); if (m && !q('.o-zu', a)) a.appendChild(m.cloneNode(true)); }); }
  // 入力欄：書いてあるかどうか
  d.addEventListener('input', function (e) { var r = e.target.closest && e.target.closest('.f-ran'); if (r) r.toggleAttribute('data-kaita', !!e.target.value.trim()); });

  // 字の布は、要るページだけ読む
  function jinuno() { var x = q('[data-jinuno]') && tsukuru('script', '', d.body); if (x) x.src = q('script[src*="js/kihon.js"]').getAttribute('src').replace('kihon.js', 'jinuno.js'); }
  // 戻ってきた時：開いていた所を、開いたままにする（高さが変わらないので、元の場所へ戻れる）
  function oboeru() {
    var K = 'aita-' + root.getAttribute('data-p'), L = qq('main details'), N = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    try { if (N && N.type === 'back_forward') (sessionStorage.getItem(K) || '').split(',').forEach(function (i) { if (i && L[i]) L[i].open = true; }); } catch (e) { /* 覚えられない所では、閉じたまま */ }
    addEventListener('pagehide', function () { try { sessionStorage.setItem(K, L.map(function (x, i) { return x.open ? i : ''; }).filter(String).join(',')); } catch (e) { /* 同じ */ } });
  }
  function hajime() {
    oboeru(); var at = q('.d-atama:not([data-nuno="nashi"])'), hon = q('[data-yomu]'); qq('.s2[data-setsu]').forEach(function (s, i) { KI.kireme(s, i); });
    menyu(); atamaUgoki(); yukisaki(); jinuno(); if (hon && Z.n && Z.s.length) KI.obi(hon); favicon(0);
    if (at) KI.atama(at).then(function () { window.__ready = true; }, function () { window.__ready = true; }); else if (!q('.t-atama')) window.__ready = true;
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', hajime); else hajime();
})();
