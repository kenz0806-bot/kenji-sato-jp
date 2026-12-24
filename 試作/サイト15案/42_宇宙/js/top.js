/* 最初の画面：打ち上げ、輪、打ち出し */
(() => {
  'use strict';
  const D = document, R = D.documentElement, M = window.MICHI, F = window.FUDE, KS = window.KS;
  const hero = D.querySelector('.t-hero'), q = s => hero.querySelector(s), e = hero && q('.t-e'), wa = hero && q('.wa');
  const HOSHI = [33.97,8.49,2.64,37.66,9.97,2.01,59.41,4.19,3.72,59.56,4.52,4.3,59.68,4.39,3.87,59.7,3.96,4.14,59.99,4.05,2.85,60.36,3.92,3.62,63.12,11.33,2.84,69.79,-5.47,0.87,76.64,10.45,2.69,82.57,5.39,1.65,84.1,-1.3,-2.2,84.78,-2.2,2.97,95.3,-0.82,2.87,99.1,-6.74,1.93,99.94,2.07,3.06,110.24,10.1,1.58,113.22,6.68,1.16,134.58,-10.97,3.11,140.7,9.72,2.97,149.61,8.81,2.01,149.83,0.46,1.36,190.14,2.79,2.74,203.84,-2.05,0.98,225.08,0.33,2.75,229.37,8.5,2.61,230.69,-7.64,3.25,242.57,-1.99,2.29,242.94,-5.48,2.89,243.19,1.01,2.56,247.8,-4.04,2.9,249.23,11.39,2.54,249.76,-4.57,1.06,251.46,-6.12,2.82,257.97,7.2,2.43,261.39,-1.84,3.27,271.26,-6.99,2.98,274.58,-6.47,2.72,275.08,-11.05,1.79,276.32,-2.14,2.82,280.18,-3.95,3.17,282.39,-3.45,2.05,283.64,-7.18,2.6,286.25,1.44,2.88,304.05,4.59,3.05,323.4,8.61,2.9,323.54,-2.6,2.85,333.35,10.66,2.95,333.86,-21.14,1.17,338.87,-8.19,3.27];
  const usu = wa && M && F && F.nuno(e, 't-hoshi'), ban = usu && F.nuno(e, 't-ban');
  if (!ban) { R.classList.add('e-nashi'); window.__ready = true; return; }
  const { DEG, TAU, mod, MU, HIKARI, tama } = M, { sqrt, cos, sin, exp, hypot, min, max, tanh, atan2 } = Math;
  const te = q('.t-te'), uchi = q('.t-uchi'), orosu = q('.t-orosu'), kazuFuda = q('.t-kazu [role=status]'), sumi = q('#t-sumi');
  const tomatta = /[?&]byou=([\d.]+)/.exec(location.search);   // 見せ場を、その秒で止めて見る（?byou=1.4）
  const yubi = matchMedia('(pointer:coarse)');

  /* 場所 ─ 面の上では、まん中の光が原点、輪の半径が1、上が正 */
  const B = { W: 0, H: 0, r: 1, sx: 0, sy: 0 }; let C, moji = [];
  const kei = th => { const r = (1 - C.e * C.e) / (1 + C.e * cos(th - C.kin * DEG)); return [r * cos(th), r * sin(th)]; };
  const Dz = 3.4, K = { a: 0, b: 0, va: 0, vb: 0, ma: 0, mb: 0, sa: 0, ca: 1, sb: 0, cb: 1 };
  const sha = (x, y, o) => { const z = y * K.sa - x * K.sb * K.ca, k = Dz / (Dz - z); if (o) o.k = k; return [B.sx + B.r * k * x * K.cb, B.sy - B.r * k * (y * K.ca + x * K.sb * K.sa)]; };
  const modosu = (px, py) => { const u = (px - B.sx) / B.r, w = (B.sy - py) / B.r, a = K.cb - u * K.sb * K.ca / Dz, b = u * K.sa / Dz, c = K.sb * K.sa - w * K.sb * K.ca / Dz, d = K.ca + w * K.sa / Dz, t = a * d - b * c; return [(u * d - b * w) / t, (a * w - u * c) / t]; };

  function hakaru() {
    const h = hero.getBoundingClientRect(), w = wa.getBoundingClientRect(); C = M.chikyuu(M.ima());
    B.W = h.width; B.H = h.height; B.r = w.width / 2; const cx = w.left - h.left + B.r, cy = w.top - h.top + B.r;
    B.sx = cx + B.r * C.e * cos(C.kin * DEG); B.sy = cy - B.r * C.e * sin(C.kin * DEG); B.sema = innerWidth <= 820; sumi.style.visibility = B.sema && sumi.scrollWidth > sumi.clientWidth + 1 ? 'hidden' : '';
    hero.style.setProperty('--py', cy.toFixed(1)); R.style.setProperty('--cx', cx.toFixed(1)); hero.style.setProperty('--pr', B.r.toFixed(1));
    usu.awaseru(B.W, B.H); ban.awaseru(B.W, B.H);
    // 字のある所（星を置かない・そこからは打ち出さない）
    sumi.removeAttribute('data-naka'); const su = sumi.getBoundingClientRect(), d = (x, y) => hypot(x - h.left - cx, y - h.top - cy), chikai = d(min(su.right, max(su.left, cx + h.left)), min(su.bottom, max(su.top, cy + h.top))), naka = chikai < B.r + 12; if (naka) sumi.setAttribute('data-naka', ''); B.ue = (parseFloat(getComputedStyle(R).getPropertyValue('--a')) || 68) + 6; B.shita = B.sema ? q('.t-soba').getBoundingClientRect().top - h.top - 8 : B.H;
    moji = []; const s = D.createRange(), iru = (n, ue) => { const o = D.createTreeWalker(n, 4); while (o.nextNode()) { const p = o.currentNode; if (!p.data.trim() || p.parentElement.closest(naka ? '.maru,[hidden],.t-sumi' : '.maru,[hidden]')) continue; s.selectNodeContents(p); for (const c of s.getClientRects()) if (c.width > 2) moji.push([c.left - h.left, c.top - ue, c.right - h.left, c.bottom - ue]); } };
    iru(hero, h.top); const at = D.querySelector('.a'); if (at) { iru(at, 0); for (const a of at.querySelectorAll('svg,.bo')) { const c = a.getBoundingClientRect(); if (c.width) moji.push([c.left, c.top, c.right, c.bottom]); } }
    for (const a of hero.querySelectorAll('.bo')) { const c = a.getBoundingClientRect(); moji.push([c.left - h.left, c.top - h.top, c.right - h.left, c.bottom - h.top]); }
    kumu(); oku(); sora(byou()); kageru();
  }
  const ataru = (x, y, m) => moji.some(c => x > c[0] - m && x < c[2] + m && y > c[1] - m && y < c[3] + m);

  // 字のうしろでは、点と跡を落とす。字の塊ごとに、縁のぼけた形を前もって作り、線が掛かったときだけ使う
  let kage = []; const hen = D.createElement('canvas'), hx = hen.getContext('2d'), ARA = 8;
  function kageru() {
    const h = hero.getBoundingClientRect(), s = D.createRange(), d = min(devicePixelRatio || 1, 1.5); kage = [];
    for (const oya of hero.querySelectorAll('.t-mei,.t-kaki,.t-soba,.t-nani,.t-osu,.t-te,.t-sumi')) { const L = [], o = D.createTreeWalker(oya, 4);
      while (o.nextNode()) { const p = o.currentNode; if (!p.data.trim() || p.parentElement.closest('.bo,[hidden]')) continue; s.selectNodeContents(p); for (const c of s.getClientRects()) if (c.width > 2) L.push([c.left - h.left - 9, c.top - h.top - 8, c.right - h.left + 9, c.bottom - h.top + 8].map(v => v / ARA)); }
      if (!L.length) continue; const [a, b, e, f] = [0, 1, 2, 3].map(k => k < 2 ? Math.floor(min(...L.map(c => c[k]))) - 1 : Math.ceil(max(...L.map(c => c[k]))) + 1); hen.width = e - a; hen.height = f - b; for (const r of L) hx.fillRect(r[0] - a, r[1] - b, r[2] - r[0], r[3] - r[1]);
      const k = { c: D.createElement('canvas'), x: a * ARA, y: b * ARA, w: (e - a) * ARA, h: (f - b) * ARA, on: false }; k.c.width = Math.round(k.w * d); k.c.height = Math.round(k.h * d); k.c.getContext('2d').drawImage(hen, 0, 0, k.c.width, k.c.height); kage.push(k); }
  }
  const fureru = P => { for (const k of kage) for (let i = 0; !k.on && i < P.length; i += 2) k.on = P[i] > k.x && P[i] < k.x + k.w && P[i + 1] > k.y && P[i + 1] < k.y + k.h; return P; };
  const otosu = x => { x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .6; for (const k of kage) if (k.on) { x.drawImage(k.c, k.x, k.y, k.w, k.h); k.on = false; } x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; };

  /* 星 */
  let hoshi = [], hoshiOwari = false;
  function oku() {
    const zure = (M.ima() / M.HI - 10957.5) / 36525 * 1.39697; hoshi = []; hoshiOwari = false;
    const ok = (x, y, m) => x > 6 && x < B.W - 6 && y > B.ue && y < min(B.H - 6, B.shita) && !ataru(x, y, m), KOU = [0, .05, -.05, .1, -.1, .16, .22, .3, .4, .5, .62, .75, .9, 1.05, 1.2];
    const L = []; for (let i = 0; i < HOSHI.length; i += 3) L.push(HOSHI.slice(i, i + 3));
    const kumi = L.filter(s => s[0] > 59 && s[0] < 61), hitori = L.filter(s => !kumi.includes(s)).map(s => [s]);
    for (const g of [kumi, ...hitori]) { const moto = g.map(([l, b]) => [(l + zure) * DEG, 1.17 * (1 + b * DEG)]);
      for (const k of KOU) { const p = moto.map(([t, r]) => [B.sx + B.r * (r + k) * cos(t), B.sy - B.r * (r + k) * sin(t), r + k]); if (p.every(([x, y, r]) => r > 1.05 && ok(x, y, 10))) { p.forEach(([x, y], i) => hoshi.push([x, y, g[i][2]])); break; } } }
  }
  function sora(t) {
    if (hoshiOwari) return; usu.fuku(); const x = usu.x; let zen = true;
    for (const [X, Y, m] of hoshi) { const k = min(1, max(0, (t - 1.7 - (m + 2.2) * .36) / .9)); if (k < 1) zen = false; const s = k * k * (3 - 2 * k), l = 10 ** (-.4 * m);
      F.ten(x, X, Y, 1.14 * l ** .22, s * min(1, 1.1 * l ** .26)); if (m < 1.7) F.nijimi(x, X, Y, 5.6 * l ** .32 + 1.6, s * min(.9, .6 * l ** .2)); }
    hoshiOwari = zen;
  }

  /* 打ち上げ */
  const T1 = .3, NOBORU = .76, TAME = .5, HABA = .17; let U;
  function kumu() {
    const yb = -(B.H + 24 - B.sy) / B.r, ya = B.sema ? 1.02 : 1.13, g = 2 * (ya - yb) / NOBORU ** 2, th = 171 * DEG, p = kei(th), p2 = kei(th + 1e-4), s3 = sqrt(2 * (ya - p[1]) / g);
    const vy = g * s3, vx = vy * (p2[0] - p[0]) / -(p2[1] - p[1]), ta = T1 + NOBORU + TAME * HABA, t3 = ta + s3 + TAME * HABA, w0 = hypot(vx, vy) / hypot(...p);
    const mawari = TAU + mod(C.kei * DEG - th, TAU), T3 = 1.12 + .6 * (mawari / TAU - 1), c = w0 * T3 / mawari, d = 1 - c;
    U = { ya, g, th, vx, xa: p[0] - vx * s3, ta, t3, T3, mawari, f: [c, 4 * c + 10 * d, -7 * c - 15 * d, 3 * c + 6 * d], owari: t3 + T3 };
    let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; mawari * susumi(m) < TAU ? lo = m : hi = m; } U.toji = t3 + T3 * hi;
  }
  const susumi = u => { const f = U.f; return u >= 1 ? 1 : u * (f[0] + u * u * (f[1] + u * (f[2] + u * f[3]))); };
  const sigma = t => { const u = t - U.ta; return u - TAME * HABA * tanh(u / HABA); };
  const tobu = t => { const s = sigma(t); return [U.xa + U.vx * s, U.ya - U.g * s * s / 2]; };
  const kaku = t => U.th + U.mawari * susumi((t - U.t3) / U.T3);

  /* 時刻 */
  let T0 = performance.now(), hajimaru = KS.ugoki() && scrollY < innerHeight * .8;
  const byou = () => tomatta ? +tomatta[1] : hajimaru && KS.ugoki() ? (performance.now() - T0) / 1000 : 99;

  /* 描く */
  let hiite = null, kiete = null, hikaru = -9, tomeIma = 0; const O = {};
  const ima = () => KS.ugoki() ? (tomeIma = 0, M.ima()) : tomeIma || (tomeIma = M.ima());
  const michi = (o, a, b, n) => { const P = []; for (let i = 0; i <= n; i++) P.push(...sha(...o.ten(a + (b - a) * i / n))); return P; };
  function wo(x, t) {
    const owari = t >= U.owari, th = owari ? C.kei * DEG + TAU : t < U.t3 ? 0 : kaku(t), kara = U.th, made = th; if (!owari && t < U.t3) return;
    const zen = made - kara >= TAU || owari, n = zen ? 180 : max(4, Math.ceil((made - kara) / TAU * 180)), a0 = zen ? made - TAU : kara, P = [], A = [];
    const u = (t - U.t3) / U.T3, hayai = owari ? 0 : U.mawari * (susumi(u + .004) - susumi(u)) / .004 / U.T3, o = max(.5, hayai * .17), pika = t > U.toji && t < U.toji + 3 ? .42 * exp(-(t - U.toji) / .38) * (1 - exp(-(t - U.toji) / .05)) : 0;
    // 書き始めは、上から来た跡の明るさを、そのまま受け取る
    const hiraki = owari ? 0 : 1 - min(1, max(0, (made - kara) / TAU - .86) / .14), uke = hiraki ? akarusa(U.t3, t) : 0; for (let i = 0; i <= n; i++) { const h = a0 + (made - a0) * i / n; P.push(...sha(...kei(h), O)); const k = O.k ** 3, f = hiraki ? hiraki * exp(-(h - kara) / .2) : 0; A.push(k * ((1 - f) * (.57 + pika + .43 * exp(-(made - h) / o)) + f * uke)); }
    F.nagare(x, P, A, B.sema ? 1.15 : 1.25);
    // 走っているあいだは、点のうしろに残光
    if (!owari || pika > .01) { const m = max(0, A.length - 60), k = owari ? 0 : min(1, hayai / 3); if (k > .02) F.zankou(x, P.slice(m * 2), A.slice(m).map((a, i) => k * .8 * exp(-(A.length - 1 - m - i) * TAU / 180 / .42)), 1.2); }
  }
  const akarusa = (s, t) => .95 * exp(-(t - s) / .46) * (.42 + .58 * min(1, 2.2 / hypot(U.vx, U.g * sigma(s)))) * (t > U.t3 ? exp(-(t - U.t3) / .45) : 1);
  function ato(x, t) {
    if (t < T1 || t > U.t3 + 2.4) return; const b = min(t, U.t3), n = 84, P = [], A = [];
    for (let i = 0; i <= n; i++) { const s = T1 + (b - T1) * i / n, p = tobu(s); P.push(...sha(...p)); A.push(akarusa(s, t)); }
    F.zankou(x, fureru(P), A, 1.4);
  }
  function mawari(x, now) {
    for (let i = tama.length - 1; i >= 0; i--) { const o = tama[i], s = (now - o.t) / 1000; if (s < 0) continue; let a = min(1, (now - o.deta) / 500);
      if (o.kieru) { a *= max(0, 1 - (now - o.kieru) / 1600); if (!a) { tama.splice(i, 1); continue; } }
      if (s >= o.tsuku) { tama.splice(i, 1); hikaru = performance.now(); continue; }
      const k = o.kaku(s), p = o.ten(k); if (o.shurui === 'deru' && hypot(...p) > 7) { tama.splice(i, 1); continue; }
      if (o.shurui === 'mawaru') { const isshuu = !KS.ugoki() || s >= o.shuuki; F.sen(x, fureru(michi(o, isshuu ? 0 : o.K0, isshuu ? TAU : o.K0 + mod(k - o.K0, TAU), 110)), 1, a * .23); }
      const obi = min(s, 2.4, o.shuuki * .4), n = 26; let kb = o.kaku(s - obi), ke = k; if (o.tojiru) while (kb > ke) kb -= TAU;
      const P = michi(o, kb, ke, n), A = []; for (let j = 0; j <= n; j++) A.push(a * .8 * (j / n) ** 2.2 * (obi < 2 ? min(1, .3 + obi / 2) : 1)); F.nagare(x, fureru(P), A, 1.3);
      const [X, Y] = sha(...p); F.nijimi(x, X, Y, 8, a * .4); F.ten(x, X, Y, 1.9, a); }
  }
  // ボタンから昇っていく点と、その跡
  const noboru = [];
  function nosete(x, pn) {
    for (let i = noboru.length - 1; i >= 0; i--) { const q = noboru[i], t = (pn - q.t) / 1000, b = min(t, q.T), n = 44, P = [], A = []; if (t > q.T + 1.5) { noboru.splice(i, 1); continue; }
      for (let j = 0; j <= n; j++) { const s = b * j / n; P.push(...sha(...q.basho(s / q.T))); A.push(.9 * exp(-(t - s) / .3)); } F.zankou(x, fureru(P), A, 1.3);
      if (t < q.T) { const X = P[2 * n], Y = P[2 * n + 1]; F.nijimi(x, X, Y, 9, .55); F.ten(x, X, Y, 2, 1); } }
  }
  // 引いているあいだの道
  function hikuMichi(x, pn) {
    const hk = hiite || kiete; if (hk && hk.o) { const o = hk.o, a = hiite ? 1 : max(0, 1 - (pn - kiete.owari) / 260), m = hk.akarusa; if (!a) kiete = null; else {
      const b = o.shurui === 'mawaru' ? o.K0 + TAU : o.shurui === 'ochiru' ? o.Kh : o.tojiru ? o.K0 + TAU : Math.acosh((1 - 7 / o.a) / o.e), P = fureru(michi(o, o.K0, b, 150)), n = 150;
      if (o.shurui === 'mawaru') F.sen(x, P, 1.15, a * m); else { const A = []; for (let i = 0; i <= n; i++) A.push(a * m * (o.shurui === 'deru' ? (1 - i / n) ** .8 : 1)); F.nagare(x, P, A, 1); }
      if (o.shurui === 'mawaru') for (let i = 1; i < 12; i++) { const [X, Y] = sha(...o.basho(o.shuuki * i / 12)); F.ten(x, X, Y, 1.5, a * max(0, m - .34) * 1.9); }
      const [X, Y] = sha(o.x, o.y); if (hiite) { fureru([hiite.x, hiite.y]); const g = [X, Y, hiite.x, hiite.y], l = hypot(g[0] - g[2], g[1] - g[3]); if (l > 7) { F.sen(x, [X, Y, X + (g[2] - X) * (1 - 6 / l), Y + (g[3] - Y) * (1 - 6 / l)], 1, .3); x.globalAlpha = .62; x.lineWidth = 1; x.strokeStyle = F.SHIRO; x.beginPath(); x.arc(g[2], g[3], 6, 0, 7); x.stroke(); } F.nijimi(x, X, Y, 10, .5); F.ten(x, X, Y, 2.2, 1); } } }
  }
  function egaku() {
    const t = byou(), x = ban.x, now = ima(), pn = performance.now(); C = M.chikyuu(now); katamuku(pn); sora(t); ban.fuku();
    nazoru(x, dt); mawari(x, now); nosete(x, pn); ato(x, t); hikuMichi(x, pn); otosu(x); wo(x, t);
    // まん中の光
    const h = min(1, max(0, (t - .35) / .9)), pk = exp(-(pn - hikaru) / 420) * (pn > hikaru ? 1 : 0); if (h) { const g = B.sema ? .8 : 1; F.nijimi(x, B.sx, B.sy, (11 + 9 * pk) * g, h * (.7 + .3 * pk)); F.nijimi(x, B.sx, B.sy, (34 + 40 * pk) * g, h * (.09 + .22 * pk)); F.ten(x, B.sx, B.sy, (2 + .6 * pk) * g, h); }
    // きょうの点
    if (t >= T1) { const p = t < U.t3 ? tobu(t) : kei(t < U.owari ? kaku(t) : C.kei * DEG), [X, Y] = sha(...p), g = B.sema ? .86 : 1; x.globalCompositeOperation = 'destination-out'; F.ten(x, X, Y, 7.2 * g, 1); x.globalCompositeOperation = 'lighter'; F.nijimi(x, X, Y, 18 * g, .55, F.AO); x.globalCompositeOperation = 'source-over'; F.ten(x, X, Y, 4 * g, 1, F.AO); x.globalCompositeOperation = 'lighter'; }
    if (!te.hasAttribute('data-on') && t > U.owari - .5) te.setAttribute('data-on', ''); yubiSasou(t);
    return !tomatta && KS.ugoki() && (t < U.owari + 3 || !hoshiOwari || hiite || kiete || tama.length || noboru.length || pk > .01 || yure || nz.on || nz.a > .01 || yubi.matches);
  }

  /* なぞる ─ 手のある遠さで、ひと回りの速さを見せる。近いほど速い */
  const nz = { r: .6, m: .6, a: 0, ph: 0, on: false };
  function nazoru(x, d) {
    nz.a += ((nz.on && !hiite ? 1 : 0) - nz.a) * (1 - exp(-d * (nz.on ? 6 : 12))); nz.r += (nz.m - nz.r) * (1 - exp(-d * 18)); nz.ph = mod(nz.ph + d * sqrt(MU / nz.r ** 3), TAU); if (nz.a < .01) return;
    const P = []; for (let i = 0; i <= 120; i++) P.push(...sha(nz.r * cos(i / 120 * TAU), nz.r * sin(i / 120 * TAU))); F.sen(x, fureru(P), 1, .17 * nz.a);
    for (let i = 0; i < 12; i++) { const h = nz.ph + i * TAU / 12, [X, Y] = sha(nz.r * cos(h), nz.r * sin(h)); F.ten(x, X, Y, 1.35, .62 * nz.a); }
  }

  /* 奥行き */
  let yure = false, mae = 0, dt = 0;
  function katamuku(pn) {
    const d = min(.05, (pn - mae) / 1000); mae = pn; if (!KS.ugoki()) { K.a = K.b = K.va = K.vb = 0; } else if (!hiite) {
      if (yubi.matches) { const s = pn / 1000, k = min(1, max(0, byou() - U.owari) / 6); K.ma = k * .085 * sin(s * TAU / 47); K.mb = k * .1 * sin(s * TAU / 61 + .6); }
      for (const [p, v, m] of [['a', 'va', 'ma'], ['b', 'vb', 'mb']]) { K[v] += (20 * (K[m] - K[p]) - 8.6 * K[v]) * d; K[p] += K[v] * d; } }
    dt = d; K.sa = sin(K.a); K.ca = cos(K.a); K.sb = sin(K.b); K.cb = cos(K.b); yure = hypot(K.va, K.vb) > 2e-4 || hypot(K.a - K.ma, K.b - K.mb) > 2e-4;
  }

  /* まわす */
  let raf = 0, miete = true, koma30 = 0;
  const mawasu = () => { if (!raf && miete && !D.hidden) raf = requestAnimationFrame(koma); };
  function koma(n) { raf = 0; if (yubi.matches && !hiite && !tama.length && byou() > U.owari + 3 && n - koma30 < 30) return mawasu(); koma30 = n; if (egaku()) mawasu(); }
  new IntersectionObserver(L => { miete = L[0].isIntersecting; if (miete) { mae = performance.now(); mawasu(); } }).observe(hero);
  D.addEventListener('visibilitychange', () => { if (!D.hidden) { mae = performance.now(); mawasu(); } }); D.addEventListener('ks:ugoki', () => { hakaru(); mawasu(); });
  let sai = 0; const saido = () => { cancelAnimationFrame(sai); sai = requestAnimationFrame(() => { hakaru(); mawasu(); }); };
  new ResizeObserver(saido).observe(hero); addEventListener('resize', saido); if (D.fonts) { D.fonts.ready.then(saido); D.fonts.addEventListener && D.fonts.addEventListener('loadingdone', saido); }

  /* 打ち出す */
  const HAYASA = TAU / 7.2, basho = ev => { const h = hero.getBoundingClientRect(); return [ev.clientX - h.left, ev.clientY - h.top]; };
  const kazoeru = () => { const n = tama.filter(o => o.shurui === 'mawaru' && !o.kieru).length; kazuFuda.innerHTML = n ? `<span class="nb">いま ${n}${n < 10 ? 'つ' : '個'}、</span><span class="nb">回っています。</span>` : ''; orosu.hidden = !n; kageru(); };
  const shimau = () => KS.shimau('tama', tama.filter(o => o.shurui === 'mawaru' && !o.kieru).map(o => [o.x, o.y, o.vx, o.vy, o.t]));
  function hanatsu(x, y, vx, vy, t = M.ima(), deta = t) {
    const tomaru = !KS.ugoki(), o = Object.assign(M.uchidasu(x, y, vx, vy, 0, MU, HIKARI), { t, deta: tomaru ? t - 9e3 : deta }); if (tomaru) { tomeIma = 0; if (o.shurui !== 'mawaru') { kazoeru(); mawasu(); return o; } } tama.push(o); sasou(false);
    const L = tama.filter(p => p.shurui === 'mawaru' && !p.kieru); if (L.length > 12) L[0].kieru = M.ima(); kazoeru(); D.dispatchEvent(new CustomEvent('uchidashi')); mawasu(); return o;
  }
  const hakaruMichi = () => { const [x, y] = hiite.p, [a, b] = modosu(hiite.x, hiite.y); let vx = HAYASA * (x - a), vy = HAYASA * (y - b); const v = hypot(vx, vy), m = 2.6 * sqrt(MU / hypot(x, y)); if (v > m) { vx *= m / v; vy *= m / v; } hiite.o = M.uchidasu(x, y, vx, vy, 0, MU, HIKARI); };
  function hajimeru(id, X, Y) { const p = modosu(X, Y); if (hypot(...p) < HIKARI * 1.3) return; hiite = { id, x: X, y: Y, x0: X, y0: Y, p, akarusa: .34 }; kiete = null; hero.setAttribute('data-hiku', ''); sasou(false); try { hero.setPointerCapture(id); } catch (er) { /* つかめなくても続ける */ } hakaruMichi(); mawasu(); akaruku(); }
  // 閉じる道になった瞬間、線が明るくなる
  let ak = 0; function akaruku() { cancelAnimationFrame(ak); if (!hiite) return; const m = hiite.o.shurui === 'mawaru' ? .86 : .34; hiite.akarusa += (m - hiite.akarusa) * .3; ak = requestAnimationFrame(akaruku); }
  function owaru(yameru) { if (!hiite) return; const h = hiite; hiite = null; hero.removeAttribute('data-hiku'); kiete = KS.ugoki() ? { ...h, owari: performance.now() } : null; if (!yameru) { hanatsu(h.o.x, h.o.y, h.o.vx, h.o.vy); shimau(); } mawasu(); }
  let machi = null; const yamete = () => { if (machi) clearTimeout(machi.t); machi = null; };
  const aki = ev => ev.isPrimary && ev.button < 1 && !ev.target.closest('a,button') && !ataru(...basho(ev), 6);
  hero.addEventListener('pointerdown', ev => { if (hiite || !aki(ev)) return; const [X, Y] = basho(ev); if (ev.pointerType === 'mouse') { ev.preventDefault(); return hajimeru(ev.pointerId, X, Y); } machi = { id: ev.pointerId, X, Y, t: setTimeout(() => { const m = machi; machi = null; if (m) hajimeru(m.id, m.X, m.Y); }, 240) }; });
  hero.addEventListener('pointermove', ev => { const [X, Y] = basho(ev);
    if (hiite && ev.pointerId === hiite.id) { hiite.x = X; hiite.y = Y; hakaruMichi(); return mawasu(); }
    if (machi && ev.pointerId === machi.id) { const dx = X - machi.X, dy = Y - machi.Y; if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.2) { const m = machi; yamete(); hajimeru(m.id, m.X, m.Y); if (hiite) { hiite.x = X; hiite.y = Y; hakaruMichi(); } } else if (Math.abs(dy) > 12) yamete(); return; }
    if (ev.pointerType === 'mouse' && KS.ugoki()) { K.ma = .13 * (Y / B.H * 2 - 1); K.mb = .16 * (X / B.W * 2 - 1); const ok = aki(ev), l = hypot(...modosu(X, Y)); nz.on = ok && l > .06 && l < 1.02 && byou() > U.owari; if (nz.on) { nz.m = l; if (nz.a < .02) nz.r = l; } mawasu(); sasou(ok, X, Y); } });
  hero.addEventListener('pointerup', ev => { if (hiite && ev.pointerId === hiite.id) owaru(false); else if (machi && ev.pointerId === machi.id) { const p = modosu(machi.X, machi.Y); yamete(); if (hypot(...p) > HIKARI * 1.3) hanatsu(...p, 0, 0); } });
  hero.addEventListener('pointercancel', () => { yamete(); owaru(true); }); hero.addEventListener('touchmove', ev => { if (hiite && ev.cancelable) ev.preventDefault(); }, { passive: false }); hero.addEventListener('contextmenu', ev => { if (hiite) ev.preventDefault(); });
  hero.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse' && !hiite) { K.ma = K.mb = 0; nz.on = false; sasou(false); mawasu(); } }); addEventListener('keydown', ev => { if (ev.key === 'Escape' && hiite) owaru(true); });
  // ひとつ打ち上げる：ボタンから昇って、ちょうど輪になる速さで乗る
  const NAGASA = [.62, .4, .82, .5, .72, .3, .92, .56, .34, .77, .45, .67]; let ban_ = innerWidth <= 820 ? 2 : 0;
  uchi.addEventListener('click', () => {
    const r = NAGASA[ban_++ % 12], v = sqrt(MU / r), h = hero.getBoundingClientRect(), b = uchi.getBoundingClientRect(), a = modosu(b.left + b.width / 2 - h.left, b.top + 6 - h.top), t = atan2(a[1], a[0]) + (60 + 9 * (ban_ % 3)) * DEG;
    const z = [r * cos(t), r * sin(t)], w = [-sin(t), cos(t)], d = hypot(z[0] - a[0], z[1] - a[1]), ugoku = KS.ugoki(), T = ugoku ? .8 + .16 * d : 0, n = M.ima();
    if (ugoku) { const m = [(z[0] - a[0]) / d, (z[1] - a[1]) / d + .5], l = hypot(...m), p1 = [a[0] + m[0] / l * .36 * d, a[1] + m[1] / l * .36 * d], p2 = [z[0] - w[0] * .42 * d, z[1] - w[1] * .42 * d], s1 = v * T / (1.26 * d);
      noboru.push({ t: performance.now(), T, basho: q => { const u = .4 * q + (2.2 - s1) * q * q + (s1 - 1.6) * q ** 3, k = 1 - u; return [0, 1].map(i => k ** 3 * a[i] + 3 * k * k * u * p1[i] + 3 * k * u * u * p2[i] + u ** 3 * z[i]); } }); }
    hanatsu(...z, v * w[0], v * w[1], n + T * 1000, n - 9e3); shimau(); });
  orosu.addEventListener('click', () => { const n = M.ima(), L = tama.filter(o => o.shurui === 'mawaru'); noboru.length = 0; for (const o of L) { const p = o.basho((n - o.t) / 1000); tama.splice(tama.indexOf(o), 1); if (o.t <= n) hanatsu(...p, 0, 0, n, n - 9e3); } kazoeru(); shimau(); uchi.focus({ preventScroll: true }); });
  // 手を止めた人にだけ、ひと言
  const saso = D.createElement('span'); saso.className = 't-saso'; saso.setAttribute('aria-hidden', 'true'); saso.textContent = '引いて、離す'; hero.append(saso); let st = 0;
  // 指の人には、見せ場のあとに一度だけ、輪の中で
  let ichido = false; const yubiSasou = t => { if (ichido || !yubi.matches || t < U.owari + 1.1 || t > U.owari + 2) return; ichido = true; if (tama.length || hiite) return; saso.style.transform = `translate(${B.sx - saso.offsetWidth / 2}px,${B.sy - B.r * .56}px)`; saso.setAttribute('data-on', ''); st = setTimeout(() => saso.removeAttribute('data-on'), 3800); };
  function sasou(on, X, Y) { clearTimeout(st); saso.removeAttribute('data-on'); if (!on || hiite || tama.length) return; st = setTimeout(() => { if (byou() < U.owari || tama.length) return; saso.style.transform = `translate(${min(X + 16, B.W - 90)}px,${Y + 14}px)`; saso.setAttribute('data-on', ''); }, 700); }

  /* すみの2行 */
  const hiraita = M.ima() - performance.now(), fu = n => Math.floor(n).toLocaleString('ja-JP'); let kyou = 0, KM;
  const nokori = () => { const k = M.ki(2000, 4, 3, M.ima()); if (k.kyou !== kyou) { kyou = k.kyou; sumi.innerHTML = `<span>3月決算なら、期末まであと<b>${k.nokori}</b>日。</span><span>このページを開いてから、</span><span>地球は <b></b>km 進みました。</span>`; KM = sumi.querySelectorAll('b')[1]; } };
  let kazuMae = 0; const susumu = shiyou => { if (D.hidden || (!miete && !shiyou)) return; const n = performance.now(); if (R.dataset.ugoki === 'tomeru' && KM.textContent) return; if (!shiyou && !KS.ugoki() && n - kazuMae < 5000) return; kazuMae = n; nokori(); KM.textContent = fu(M.michinori(hiraita, M.ima())); };
  nokori(); susumu(true); setInterval(susumu, 100);

  /* はじめる */
  const mukashi = KS.dasu('tama'); hakaru();
  if (Array.isArray(mukashi)) for (const m of mukashi.slice(-12)) if (Array.isArray(m) && m.length === 5 && m.every(Number.isFinite)) hanatsu(...m, M.ima() + U.owari * 1000);
  if (!KS.ugoki()) te.setAttribute('data-on', ''); mawasu(); egaku(); window.__ready = true;
})();
/* 文節で折れないブラウザでは、題を読点の後で折る */
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
