/* 頭の帯の色（全ページ）と、トップの業務3つ・お問い合わせ・いちばん下の動き */
(() => {
  'use strict';
  const D = document, R = D.documentElement, KS = window.KS || {}, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
  const ugoki = () => !KS.ugoki || KS.ugoki(), tsukuru = (na, kumi, moji) => { const e = D.createElement(na); if (kumi) e.className = kumi; if (moji) e.textContent = moji; return e; };
  // 画面に wari だけ入ったら、1回だけ呼ぶ
  const mietara = (e, wari, f) => { const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting && (y.intersectionRatio >= wari || y.intersectionRect.height > innerHeight * wari))) { o.disconnect(); f(); } }, { threshold: [.1, .2, .3, .4, .5, .6, .7, .8] }); o.observe(e); };
  // 時間の並び。とちゅうで止められる
  const narabi = () => { let T = []; return { ato: (ms, f) => T.push(setTimeout(f, ms)), tomeru: () => { T.forEach(clearTimeout); T = []; } }; };

  addEventListener('pageswap', e => { if (e.viewTransition && !ugoki()) e.viewTransition.skipTransition(); });

  // ── 頭の帯の色 ──
  const a = $('.a');
  if (a) {
    const BA = $$('[data-men],.t-hero,#ishi,.d-cta,.d-tsugi a,.z'), top = R.dataset.p === 'index'; let mae = '', machi = 0;
    const akarui = m => [.2126, .7152, .0722].reduce((s, k, i) => { const x = parseInt(m.slice(1 + i * 2, 3 + i * 2), 16) / 255; return s + k * (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); }, 0);
    const iro = e => {
      const s = getComputedStyle(e), v = n => s.getPropertyValue(n).trim();
      if (e.matches('.d-atama')) return null;
      if (e.matches('.t-hero')) return [v('--e-men'), v('--e-ji'), '#2A3C9C', '#FFF'];
      if (e.id === 'ishi') { const K = window.KSishi, r = $('input[name=i-tsuki]:checked', e), t = K && r && K.TSUKI[r.value], m = t ? K.SHU[t.s[0]].c : '#2A3C9C'; return [v('--men'), v('--jii'), m, akarui(m) > .19 ? '#121A33' : '#FFF']; }
      if (e.matches('.z')) return [v('--ashi'), v('--ashi-ji'), v('--iro'), v('--iro-ji')];
      if (e.matches('.d-cta,.d-tsugi a')) return [v('--iro'), v('--iro-ji'), v('--i2'), v('--i2-ji')];
      return top ? [v('--m'), v('--j'), v('--o'), v('--oj')] : [v('--ji'), v('--sumi'), v('--iro'), v('--iro-ji')];
    };
    const miru = () => {
      machi = 0; const y = a.offsetHeight + 1, w = innerWidth * .8; let e = null; for (const b of BA) { const r = b.getBoundingClientRect(); if (r.top <= y && r.bottom > y && r.width > w) e = b; }
      const c = e && iro(e), k = String(c); if (k === mae) return; mae = k; ['--am', '--aj', '--ao', '--ao-ji'].forEach((n, i) => c ? a.style.setProperty(n, c[i]) : a.style.removeProperty(n));
    };
    const yobu = () => { machi ||= requestAnimationFrame(miru); };
    addEventListener('scroll', yobu, { passive: true }); addEventListener('resize', yobu); D.addEventListener('ishi:kawatta', () => setTimeout(yobu, 60)); miru();
  }

  // ── 1　数字と、根拠 ──
  const k1 = $('#k1');
  if (k1) {
    const B = $$('button', k1), kumi = n => B.filter(b => b.dataset.k === String(n)), T = narabi();
    for (const b of B) { const s = tsukuru('span', 'k1-iro'); s.setAttribute('aria-hidden', 'true'); s.append(...$$('.k1-na,.k1-su', b).map(x => x.cloneNode(true))); b.append(s); }
    const someru = n => { if (String(n) === '3') k1.dataset.soroi = ''; kumi(n).forEach(b => { b.dataset.some = ''; }); }, zenbu = () => { T.tomeru(); [0, 1, 2, 3, 4].forEach(someru); };
    k1.dataset.yoi = '';
    if (!ugoki()) zenbu(); else mietara(k1, .45, () => { [0, 1, 2, 4].forEach((n, i) => T.ato(350 + i * 380, () => someru(n))); T.ato(1500, () => { k1.dataset.soroi = ''; }); T.ato(2100, () => someru(3)); });
    const sawaru = n => { if (n === null) { delete k1.dataset.sawaru; B.forEach(b => delete b.dataset.koko); return; } k1.dataset.sawaru = ''; B.forEach(b => b.toggleAttribute('data-koko', b.dataset.k === n)); someru(n); };
    let osu = null; for (const b of B) { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sawaru(b.dataset.k); }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) sawaru(b.dataset.k); }); b.addEventListener('blur', () => { osu = null; sawaru(null); }); b.addEventListener('click', () => { osu = osu === b.dataset.k ? null : b.dataset.k; if (matchMedia('(hover:none)').matches) sawaru(osu); }); }
    k1.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') sawaru(null); }); D.addEventListener('ks:ugoki', () => { if (!ugoki()) zenbu(); });
  }

  // ── 2　9つの仕事の地図 ──
  const k2 = $('#k2');
  if (k2) {
    const B = $$('button', k2), kotae = $('.k2-kotae', k2), NA = B.map(b => b.lastElementChild.textContent), HITO = 'ABCD', T = narabi();
    const TONARI = [[0, 1], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 8], [3, 4], [3, 6], [3, 8], [4, 5], [4, 6], [5, 6], [5, 7], [6, 7], [6, 8], [7, 8]];
    const s = B.map(b => +b.dataset.t), hito = B.map(b => { const t = tsukuru('span', 'k2-tonari'), h = tsukuru('span', 'k2-hito'); t.innerHTML = '<span class="nb">同じ人が、</span><span class="nb">続けて受け持っています。</span>'; b.append(t, h); return h; });
    const fuda = t => `<span>受け持ち</span> ${HITO[t]}`, kaku = i => { hito[i].innerHTML = fuda(s[i]); };
    const miru = () => {
      const O = TONARI.filter(([x, y]) => s[x] === s[y]); B.forEach((b, i) => b.toggleAttribute('data-tonari', O.some(p => p[0] === i) && !O.some(p => p[1] === i)));
      kotae.innerHTML = O.length ? `<span class="vh">${O.map(p => NA[p[0]] + 'と' + NA[p[1]]).join('、')}。同じ人が、続けて受け持っています。</span>押すと、受け持つ人が替わります。` : 'どの仕事にも、別の目が入りました。'; k2.toggleAttribute('data-sorotta', !O.length);
    };
    const nuru = (i, t, x, y) => {
      const b = B[i]; if (b.owaru) b.owaru(); s[i] = t; const owaru = () => { b.owaru = null; b.dataset.t = t; kaku(i); if (m) m.remove(); miru(); }; let m = null; if (!ugoki()) return owaru();
      const w = b.offsetWidth, h = b.offsetHeight; x ??= w / 2; y ??= h / 2; m = tsukuru('span', 'k2-iro'); m.setAttribute('aria-hidden', 'true'); m.dataset.t = t; m.append(...[...b.children].filter(e => !e.matches('.k2-iro,.k2-tonari')).map(e => e.cloneNode(true))); m.lastElementChild.innerHTML = fuda(t); b.append(m); b.owaru = owaru;
      m.animate([{ clipPath: `inset(${y}px ${w - x}px ${h - y}px ${x}px)` }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.1,1)' }).onfinish = () => { if (b.owaru === owaru) owaru(); };
    };
    if (ugoki()) { [[1, 0], [0, 0], [7, 1]].forEach(([i, t]) => { s[i] = t; B[i].dataset.t = t; }); mietara(k2, .5, () => { T.ato(2300, () => nuru(0, 2)); T.ato(4700, () => nuru(7, 2)); }); }
    s.forEach((_, i) => kaku(i)); miru();
    B.forEach((b, i) => b.addEventListener('click', e => { T.tomeru(); const r = b.getBoundingClientRect(), te = e.detail > 0; nuru(i, (s[i] + 1) % 4, te ? e.clientX - r.left : undefined, te ? e.clientY - r.top : undefined); }));
  }

  // ── 3　どの向きから見ても ──
  const k3 = $('#k3');
  if (k3) {
    const hako = $('.k3-ishi', k3), cv = tsukuru('canvas'), c = cv.getContext('2d'), OSU = $$('.k3-toi button', k3), TOI = OSU.map(b => b.textContent), bun = tsukuru('p', 'k3-bun'), T = narabi(); bun.setAttribute('aria-live', 'polite'); hako.append(cv); hako.after(bun); k3.dataset.yoi = '';
    const kake = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
    const hidari = p => [p[0], -p[1], -p[2], -p[3]], tadasu = p => { const l = Math.hypot(...p); return p.map(x => x / l); }, mawari = (x, y, z) => { const k = Math.hypot(x, y, z), s = k ? Math.sin(k / 2) / k : 0; return [Math.cos(k / 2), x * s, y * s, z * s]; };
    const mawasu = (q, v) => { const [w, x, y, z] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), e = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * e - z * b, v[1] + w * b + z * a - x * e, v[2] + w * e + x * b - y * a]; };
    const ten = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], hoko = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
    // 形：3つの向きに、正面が2つずつ。そのあいだを辺の面12と角の面8でつなぐ、26面
    const A = [.88, .7, .6], F = [[0, .36, .27], [.55, 0, .3], [.56, .4, 0]], MEN = [], P1 = [1, -1], kado = (i, s) => A.map((a, k) => s[k] * (k === i ? a : F[i][k]));
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3, S = (u, v, w) => { const s = []; s[i] = u; s[j] = v; s[k] = w; return s; };
      for (const u of P1) { MEN.push([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([v, w]) => kado(i, S(u, v, w)))); for (const v of P1) MEN.push([kado(i, S(u, v, 1)), kado(i, S(u, v, -1)), kado(j, S(u, v, -1)), kado(j, S(u, v, 1))]); } }
    for (const x of P1) for (const y of P1) for (const z of P1) MEN.push([0, 1, 2].map(i => kado(i, [x, y, z])));
    const HOU = MEN.map(m => { const [p, q, r] = m, u = q.map((x, i) => x - p[i]), v = r.map((x, i) => x - p[i]), n = hoko([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), g = m.reduce((s, x) => s + ten(x, n), 0); return g < 0 ? n.map(x => -x) : n; });
    // 色
    const lin = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4, IRO = [[0x78, 0x24, 0xCC], [0x00, 0x94, 0x86], [0x18, 0x38, 0xC6]].map(m => m.map(x => Math.log(Math.max(.004, lin(x / 255)))));
    const lab = ([r, g, b]) => { const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
    const css = ([L, A, B]) => { const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3; return 'rgb(' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(x => { x = Math.min(1, Math.max(0, x)); return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055)); }) + ')'; };
    const irome = v => { const w = v.map(x => x * x); return lab([0, 1, 2].map(k => Math.exp(w[0] * IRO[0][k] + w[1] * IRO[1][k] + w[2] * IRO[2][k]))); };
    // 四角どうしの重なりを切り出す
    const kiru = (P, Q) => { let s = 0; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; s += p[0] * q[1] - q[0] * p[1]; }); s = Math.sign(s); for (let i = 0; i < Q.length && P.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], g = x => s * ((q[0] - p[0]) * (x[1] - p[1]) - (q[1] - p[1]) * (x[0] - p[0])), O = []; P.forEach((x, j) => { const y = P[(j + 1) % P.length], a = g(x), b = g(y); if (a >= 0) O.push(x); if (a * b < 0) { const t = a / (a - b); O.push([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]); } }); P = O; } return P; };
    const HIKARI = hoko([-.55, -.72, .5]), URA = hoko([.62, .5, -.6]); let H = 0, Wd = 0, bai = 1;
    const nuru = (P, i) => { if (P.length < 3) return; c.beginPath(); P.forEach((p, j) => c[j ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.fillStyle = c.strokeStyle = i; c.fill(); c.stroke(); };
    const egaku = () => {
      if (!Wd) return; c.setTransform(bai, 0, 0, bai, Wd / 2 * bai, H * .53 * bai); c.clearRect(-Wd, -H, Wd * 2, H * 2); c.lineWidth = .8; c.lineJoin = 'round';
      const S = hankei() , P = MEN.map(m => m.map(v => { const [x, y, z] = mawasu(q, v), k = S * 5.6 / (5.6 - z); return [x * k, y * k, z]; })), N = HOU.map(n => mawasu(q, n)), modosu = hidari(q), mae = [], ushiro = [];
      N.forEach((n, i) => { let x = 0, y = 0, z = 0; MEN[i].forEach(v => { const r = mawasu(q, v); x += r[0]; y += r[1]; z += r[2]; }); const m = MEN[i].length; (-n[0] * x / m - n[1] * y / m + n[2] * (5.6 - z / m) > 0 ? mae : ushiro).push(i); });
      for (const i of mae) {
        const n = N[i], k = 1 / 1.62, cs = n[2], tz = Math.sqrt(1 - k * k * (1 - cs * cs)), t = [(k * cs - tz) * n[0], (k * cs - tz) * n[1], -k + (k * cs - tz) * n[2]], base = irome(hoko(mawasu(modosu, t))), ue = ten(n, HIKARI), dx = t[0] / -t[2] * S * .78, dy = t[1] / -t[2] * S * .78;
        nuru(P[i], css([base[0] + .1 * ue, base[1], base[2]]));
        for (const j of ushiro) { const f = ten(N[j], URA), l = base[0] + .1 * ue + (f > 0 ? .12 : .2) * f - .015, u = f > 0 ? 1 + .22 * f : 1 + .06 * f; nuru(kiru(P[j].map(p => [p[0] - dx, p[1] - dy]), P[i]), css([l, base[1] * u, base[2] * u])); }
      }
    };
    const hankei = () => Math.min(Wd * .41, H * .445);
    // 向き：24通りの置き方のうち、いちばん近いものへ、重さをもって落ち着く
    const OKI = []; { const h = Math.SQRT1_2, X = [h, h, 0, 0], Y = [h, 0, h, 0], mita = new Set(), hiro = p => { p = tadasu(p); const k = p.map(x => Math.round(x * 100)), s = k.find(x => x) < 0 ? -1 : 1, key = k.map(x => x * s + 0).join(); if (mita.has(key)) return; mita.add(key); OKI.push(p); hiro(kake(X, p)); hiro(kake(Y, p)); }; hiro([1, 0, 0, 0]); }
    const katamuki = (x = 0, y = 0) => kake(mawari(.2 + y, 0, 0), mawari(0, -.3 + x, 0)), dono = p => { const v = mawasu(hidari(p), [0, 0, 1]).map(Math.abs); return v[2] >= v[0] && v[2] >= v[1] ? 0 : v[0] >= v[1] ? 1 : 2; };
    const chikai = (p, n) => { let b = OKI[0], m = -1; for (const o of OKI) { if (n !== undefined && dono(o) !== n) continue; const k = kake(katamuki(), o), d = Math.abs(k[0] * p[0] + k[1] * p[1] + k[2] * p[2] + k[3] * p[3]); if (d > m) { m = d; b = o; } } return b; };
    let oki = [1, 0, 0, 0], kx = 0, ky = 0, q = kake(katamuki(), oki), om = [0, 0, 0], ima = -1, te = null, ugoiteru = false, mieru = false;
    const kiku = () => { const n = dono(q); if (n === ima) return; ima = n; const s = tsukuru('span', '', TOI[n]); bun.replaceChildren(s); OSU.forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === n)); };
    const mawaru = () => {
      if (ugoiteru || !mieru) return; ugoiteru = true; let t0 = 0; const koma = t => {
        const dt = t0 ? Math.min(.034, (t - t0) / 1000) : .016; t0 = t;
        if (!te) for (let i = 0; i < 2; i++) { const e = kake(kake(katamuki(kx, ky), oki), hidari(q)), s = e[0] < 0 ? -1 : 1, l = Math.hypot(e[1], e[2], e[3]), a = l > 1e-6 ? 2 * Math.atan2(l, e[0] * s) / l * s : 0; for (const k of [0, 1, 2]) om[k] += (17 * a * e[k + 1] - 5.6 * om[k]) * dt / 2; q = tadasu(kake(mawari(om[0] * dt / 2, om[1] * dt / 2, om[2] * dt / 2), q)); if (Math.hypot(...om) < .004 && l < .0008) { om = [0, 0, 0]; q = kake(katamuki(kx, ky), oki); ugoiteru = false; } }
        kiku(); egaku(); if (ugoiteru && mieru && !(te && te.shizuka)) requestAnimationFrame(koma); else ugoiteru = false;
      }; requestAnimationFrame(koma);
    };
    const mukeru = n => { oki = chikai(q, n); if (!ugoki()) { q = kake(katamuki(), oki); om = [0, 0, 0]; kiku(); egaku(); } else mawaru(); };
    const hakaru = () => { const r = hako.getBoundingClientRect(); Wd = r.width; H = r.height; bai = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(Wd * bai); cv.height = Math.round(H * bai); egaku(); };
    new ResizeObserver(hakaru).observe(hako); new IntersectionObserver(x => { mieru = x[x.length - 1].isIntersecting; if (mieru) mawaru(); }).observe(hako); kiku();
    OSU.forEach(b => b.addEventListener('click', () => { T.tomeru(); kx = ky = 0; mukeru(+b.dataset.m); }));
    hako.addEventListener('pointerdown', e => { if (e.button) return; T.tomeru(); te = { x: e.clientX, y: e.clientY, t: performance.now() }; om = [0, 0, 0]; hako.setPointerCapture(e.pointerId); hako.dataset.tsukami = ''; });
    hako.addEventListener('pointermove', e => {
      if (!te) { if (e.pointerType === 'mouse' && ugoki()) { const r = hako.getBoundingClientRect(); kx = ((e.clientX - r.left) / r.width - .5) * .7; ky = -((e.clientY - r.top) / r.height - .5) * .5; mawaru(); } return; }
      const n = performance.now(), dx = e.clientX - te.x, dy = e.clientY - te.y, dt = Math.max(.006, (n - te.t) / 1000), k = 1 / (hankei() * .82), w = [-dy * k, dx * k, 0]; q = tadasu(kake(mawari(...w), q)); om = om.map((o, i) => o * .55 + w[i] / dt * .45); te = { x: e.clientX, y: e.clientY, t: n }; kiku(); egaku();
    });
    const hanasu = () => { if (!te) return; if (performance.now() - te.t > 90) om = [0, 0, 0]; te = null; kx = ky = 0; delete hako.dataset.tsukami; const l = Math.hypot(...om), m = Math.min(1, 9 / (l || 1)); om = om.map(o => o * m); oki = chikai(tadasu(kake(mawari(...om.map(o => o * .3)), q))); if (ugoki()) mawaru(); else { q = kake(katamuki(), oki); kiku(); egaku(); } };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => hako.addEventListener(n, hanasu)); hako.addEventListener('pointerleave', () => { if (!te && ugoki()) { kx = ky = 0; mawaru(); } });
    if (ugoki()) mietara(hako, .5, () => { [[1700, 1], [4100, 2], [6500, 0]].forEach(([t, n]) => T.ato(t, () => mukeru(n))); }); D.addEventListener('ks:ugoki', () => { if (!ugoki()) { T.tomeru(); mukeru(ima); } });
  }

  // ── お問い合わせの欄 ──
  const ran = $('#q'), obi = $('#so-obi');
  if (ran && obi) {
    const IRO = [[/\s/, 'transparent'], [/[\u3041-\u309F]/, '#F490A8'], [/[\u30A0-\u30FF\uFF66-\uFF9F]/, '#6CC6BF'], [/[\u3400-\u9FFF々〆]/, '#EC7A26'], [/[0-9０-９]/, '#F4C02A'], [/./, '#FBFAF8']]; let mae = [];
    const kawaru = () => {
      const n = [...ran.value]; let i = 0, j = 0; while (i < mae.length && i < n.length && mae[i] === n[i]) i++; while (j < mae.length - i && j < n.length - i && mae[mae.length - 1 - j] === n[n.length - 1 - j]) j++;
      [...obi.children].slice(i, mae.length - j).forEach(e => e.remove()); const mukou = obi.children[i] || null; n.slice(i, n.length - j).forEach((m, k) => { const e = tsukuru('i'); e.style.cssText = `--c:${IRO.find(r => r[0].test(m))[1]};animation-delay:${Math.min(k, 24) * 26}ms`; obi.insertBefore(e, mukou); }); mae = n;
    };
    ran.addEventListener('input', () => { delete obi.dataset.owari; kawaru(); }); ran.addEventListener('focus', () => { delete obi.dataset.owari; }); ran.addEventListener('blur', () => { obi.dataset.owari = ''; }); kawaru();
  }

  // ── いちばん下 ──
  const owari = $('#owari-ishi'); if (owari && window.KSishi) window.KSishi.oku(owari);
})();
