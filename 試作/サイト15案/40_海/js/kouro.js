/* 下の場面の航跡の線。送りに合わせて、船が線の先を進む */
(() => {
  'use strict';
  const D = document, KS = window.KS || {}, { hypot, atan2, cos, sin, abs, min, max, PI, exp, ceil } = Math, $ = s => D.querySelector(s);
  const ue = $('#works'), shita = $('#contact'), main = $('main'); if (!ue || !shita) return;
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, oya) => { const e = D.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (oya) oya.append(e); return e; };
  const seigen = (x, a, b) => min(b, max(a, x)), nameraka = (a, b, x) => { x = seigen((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const svg = el('svg', { class: 't-kouro', 'aria-hidden': 'true', focusable: 'false' }, main);
  const yotei = el('path', { class: 'k-yotei' }, svg), ato = el('path', { class: 'k-ato' }, svg), ko = el('path', { class: 'k-fune' }, svg), oo = el('g', { class: 'k-fune' }, svg);
  el('path', { d: 'M-100-11.1Q-99-13.95-88-15H38C66-15 86-7.8 100 0C86 7.8 66 15 38 15H-88Q-99 13.95-100 11.1Z' }, oo);
  { let d = '', x = 65.5; for (let i = 0; i < 12; i++) { if (i === 9) x = -60.4; d += `M${x - 9.6} -11.4H${x - .4}V11.4H${x - 9.6}Z`; x -= 10 + (i % 3 === 2 ? 3.4 : 1.6); } el('path', { class: 'k-ni', d: d + 'M-54 -13.4H-44V13.4H-54Z' }, oo); }
  ko.setAttribute('d', 'M-15-3.7Q-14.8-4.3-13-4.3H2C9-4.3 13.4-2.4 15 0C13.4 2.4 9 4.3 2 4.3H-13Q-14.8 4.3-15 3.7Z');

  let W = 0, H = 0, L = 0, ten = [], zen = 0, hyou = [], ima = -1, mokuhyou = 0, haya = 0, y0 = 0, naraberu = [0, 1], hanareru = [1, 2], raf = 0, mae = 0, todoita = false, yobu = null;
  // 点の並びを、なめらかな1本にする
  const tsunagu = p => { const u = p.map((z, i) => { if (z[2]) return [0, 1]; const a = p[max(i - 1, 0)], b = p[min(i + 1, p.length - 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }), o = [[p[0][0], p[0][1], 0]]; let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`, s = 0;
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], m = hypot(b[0] - a[0], b[1] - a[1]) * .40, dy = max(b[1] - a[1], 1), f = v => min(m, dy * .62 / max(v[1], .02)), k = m, k1 = f(u[i - 1]), k2 = f(u[i]), c = [a[0] + u[i - 1][0] * k1, a[1] + u[i - 1][1] * k1], e = [b[0] - u[i][0] * k2, b[1] - u[i][1] * k2]; d += `C${[...c, ...e, b[0], b[1]].map(v => v.toFixed(1)).join(' ')}`;
      const n = ceil(k / 2.4); for (let j = 1; j <= n; j++) { const t = j / n, q = 1 - t, x = q * q * q * a[0] + 3 * q * q * t * c[0] + 3 * q * t * t * e[0] + t * t * t * b[0], y = q * q * q * a[1] + 3 * q * q * t * c[1] + 3 * q * t * t * e[1] + t * t * t * b[1], z = o[o.length - 1]; s += hypot(x - z[0], y - z[1]); o.push([x, y, s]); } }
    return { d, o, L: s }; };
  const tokoro = s => { const o = ten; if (s <= 0) { const a = o[0], b = o[1], d = b[2] || 1; return [a[0] + (b[0] - a[0]) / d * s, a[1] + (b[1] - a[1]) / d * s]; } if (s >= zen) { const a = o[o.length - 2], b = o[o.length - 1], d = b[2] - a[2] || 1; return [b[0] + (b[0] - a[0]) / d * (s - zen), b[1] + (b[1] - a[1]) / d * (s - zen)]; }
    let a = 0, b = o.length - 1; while (b - a > 1) { const c = a + b >> 1; o[c][2] <= s ? a = c : b = c; } const t = (s - o[a][2]) / (o[b][2] - o[a][2] || 1); return [o[a][0] + (o[b][0] - o[a][0]) * t, o[a][1] + (o[b][1] - o[a][1]) * t]; };

  // 文のない所だけを通る道
  function hakaru() {
    const m = main.getBoundingClientRect(), u = ue.getBoundingClientRect(); W = m.width; y0 = u.top + scrollY; H = shita.getBoundingClientRect().top - u.top; const w = e => { const r = e.getBoundingClientRect(); return { a: r.top - u.top, b: r.bottom - u.top, h: r.height, x: r.left - m.left }; };
    const migi = e => { const q = D.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect().right - m.left; };
    const wz = [...ue.querySelectorAll('.t-waza')].map(w), naka = w($('.t-waza > :nth-child(2)')), hk = w($('.t-hoka')), [ab, sa, no, au, fl] = ['about', 'samples', 'notes', 'auditor', 'flow'].map(i => { const e = D.getElementById(i), o = w(e), t = e.querySelector('.t-ue'); o.g = w(e.querySelector('h2')).a - o.a; if (t) { o.r = migi(t); o.u = w(t); } return o; }), h2 = w(ue.querySelector('h2')), X0 = h2.x, XL = X0 * (W < 700 ? .35 : .5), XR = W - XL, hiro = naka.x > X0 + 60, xe = hiro ? W * .74 : W * .5, p = [];
    L = seigen(W * .066, 44, 104); const ireru = o => max(W * .86, o.r + L * .7) < XR - 12 ? max(W * .86, o.r + L * .7) : XR;
    if (hiro) { const a = X0 + 150, b = naka.x - 26, c = (a + b) / 2, A = max((b - a) / 2 - L * .16, 4), wb = wz[2].b - (parseFloat(getComputedStyle($('.t-waza')).paddingBottom) + 8);
      p.push([W * .72, 0], [W * .52, h2.a * .42], [c + A, wz[0].a + 6]); wz.forEach((z, i) => { p.push([c - A, z.a + z.h * .46]); if (i < 2) p.push([c + A, z.b]); });
      p.push([c, wb - 6, 1], [W * .50, (wb + hk.a) / 2 + 8], [XR, hk.a + 50, 1], [XR, ab.a - 10, 1], [ireru(ab), (ab.u.a + ab.u.b) / 2, 1], [XR, ab.u.b + 60, 1], [XR, ab.b - 30, 1], [W * .5, sa.a + sa.g * .42], [XL, sa.a + sa.g * .98, 1], [XL + 3, no.a + 40, 1], [XL, no.b, 1], [W * .5, au.a + au.g * .52]);
      const i = ireru(au); p.push([i, (au.u.a + au.u.b) / 2, 1], [i + (XR - i) * .3, fl.a, 1], [XR, fl.a + fl.g * 1.1, 1], [XR - 3, fl.b - 60, 1]);
    } else { const f = min(4, XL * .3);
      p.push([W * .58, 0], [XR, h2.a * .9, 1]); wz.forEach((z, i) => { p.push([XR - f, z.a + z.h * .33, 1], [XR + f * .6, z.a + z.h * .78, 1]); });
      p.push([XR - f * .5, hk.a + hk.h * .5, 1], [XR, ab.a - 20, 1], [W * .5, ab.a + ab.g * .38], [XL, ab.a + ab.g * .95, 1], [XL + f, ab.a + ab.h * .5, 1], [XL, sa.a, 1], [XL + f, no.a, 1], [XL, au.a - 20, 1], [W * .5, au.a + au.g * .40], [XR, au.a + au.g * .95, 1], [XR - f, fl.a + 20, 1], [XR, fl.a + fl.h * .5, 1], [XR - f, fl.b - 24, 1], [W * .70, fl.b + (H - fl.b) * .52]);
    }
    p.push([xe, H, 1]); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.top = u.top - m.top + 'px';
    const t = tsunagu(p); ten = t.o; zen = t.L; yotei.setAttribute('d', t.d); ato.setAttribute('d', t.d);
    // 画面の高さから、線の上の場所へ（横に渡る所では、ゆっくり進むようにならす）
    const n = ceil(H / 8) + 1, s = new Float64Array(n), r = new Float64Array(n + 1); { let i = 0; for (let k = 0; k < n; k++) { while (i < ten.length - 1 && ten[i][1] < k * 8) i++; s[k] = max(ten[i][2], k ? s[k - 1] : 0); } } for (let k = 0; k < n; k++) r[k + 1] = r[k] + s[k];
    const ha = ceil(min(innerHeight * .24, 210) / 8); hyou = Array.from({ length: n }, (_, k) => { const h = min(ha, k, n - 1 - k); return (r[k + h + 1] - r[k - h]) / (2 * h + 1); });
    const sy = y => hyou[seigen(Math.round(y / 8), 0, n - 1)]; naraberu = [sy(0) + L * .3, sy(wz[0].a + 40)]; hanareru = [sy(fl.b - 30), zen + L * .1];
  }
  // 小さな船の、線の上の場所と、横へのずれ
  const yoko = s => { const a = 1 - nameraka(...naraberu, s), b = nameraka(...hanareru, s), k = L * (W < 700 ? .145 : .175), n = k + L * (1.5 * a * a + .95 * b), u = s - L * (.18 + 1.6 * a), p = tokoro(u - 2), q = tokoro(u + 2), h = atan2(q[1] - p[1], q[0] - p[0]); return [(p[0] + q[0]) / 2 - sin(h) * n, (p[1] + q[1]) / 2 + cos(h) * n]; };
  function kaku() {
    const s = ima, a = tokoro(s - L * .40), b = tokoro(s + L * .40), h = atan2(b[1] - a[1], b[0] - a[0]), k = L / 200;
    oo.setAttribute('transform', `translate(${((a[0] + b[0]) / 2).toFixed(2)} ${((a[1] + b[1]) / 2).toFixed(2)}) rotate(${(h * 180 / PI).toFixed(2)}) scale(${k.toFixed(4)})`);
    const l = max(s - L * .42, 0); ato.style.strokeDasharray = `${l.toFixed(1)} ${(zen + 50).toFixed(0)}`; ato.style.visibility = l > 0 ? '' : 'hidden';
    const p = yoko(s - 3), q = yoko(s + 3), c = yoko(s); ko.setAttribute('transform', `translate(${c[0].toFixed(2)} ${c[1].toFixed(2)}) rotate(${(atan2(q[1] - p[1], q[0] - p[0]) * 180 / PI).toFixed(2)}) scale(${(k * 1.17).toFixed(4)})`);
  }
  const ugoku = () => KS.ugoki ? KS.ugoki() : true;
  function saki() { const y = scrollY + innerHeight * .58 - y0; return y <= 0 ? y * 1.2 - L * .6 : y >= H ? zen + L * .75 : hyou[seigen(Math.round(y / 8), 0, hyou.length - 1)]; }
  function koma(n) { raf = 0; if (!ugoku()) return; const dt = min(.05, (n - mae) / 1000 || .016); mae = n; const m = mokuhyou = max(saki(), -L * 2), d = m - ima; if (abs(d) > innerHeight * 1.6) ima = m - Math.sign(d) * innerHeight * .9;
    haya += ((m - ima) * 26 - haya * 10.2) * dt; ima += haya * dt; if (abs(m - ima) < .15 && abs(haya) < 1.5) { ima = m; haya = 0; } kaku();
    const z = ima > zen + L * .35; if (z !== todoita) { todoita = z; if (yobu) yobu(z); } if (ima !== m || haya) raf = requestAnimationFrame(koma); }
  const okosu = () => { if (raf || !ugoku() || D.hidden) return; mae = performance.now(); raf = requestAnimationFrame(koma); };
  function yarinaosu() { hakaru(); if (ugoku()) { ima = max(saki(), -L * 2); haya = 0; kaku(); okosu(); } else { cancelAnimationFrame(raf); raf = 0; haya = 0; ima = hyou[Math.round(min((ue.querySelectorAll('.t-waza')[1] || ue).getBoundingClientRect().bottom - ue.getBoundingClientRect().top, H) / 8)] || zen * .3; kaku(); ato.style.strokeDasharray = 'none'; } }
  window.Kouro = { deguchi: () => { const a = tokoro(zen - 6), b = tokoro(zen), h = atan2(b[1] - a[1], b[0] - a[0]); const c = yoko(zen + L * .35); return { x: b[0], muki: h, L, ko: [c[0], c[1] - H], tsuita: todoita }; }, yobu: f => { yobu = f; if (todoita) f(true); }, get ten() { return ten; }, get L() { return L; }, yoko, naosu: yarinaosu };
  addEventListener('scroll', okosu, { passive: true }); D.addEventListener('visibilitychange', okosu); D.addEventListener('ks:ugoki', yarinaosu);
  let tm = 0; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(yarinaosu, 90); }).observe(main); yarinaosu(); (D.fonts && D.fonts.ready || Promise.resolve()).then(yarinaosu);
})();
