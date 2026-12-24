/* いちばん下の輪。書いた文が、線にそって回る */
(() => {
  'use strict';
  const D = document, S = D.querySelector('.t-soudan'), M = window.MICHI, F = window.FUDE, KS = window.KS, wa = S && S.querySelector('.wa'), ba = S && S.querySelector('.owari-e'), ran = D.querySelector('#q'); if (!wa || !M || !F) return;
  const e = F.nuno(ba, ''); if (!e) return; const { TAU, DEG, mod, tama } = M, { sin, cos, exp, min, max, hypot } = Math, x = e.x;
  let r = 1, L = 0, sx, sy, C, T0 = 0, mieta = false, raf = 0, fumi = null, kieru = null;
  const kei = th => { const k = r * (1 - C.e * C.e) / (1 + C.e * cos(th - C.kin * DEG)); return [sx + k * cos(th), sy - k * sin(th)]; };
  function hakaru() { const s = S.getBoundingClientRect(), w = wa.getBoundingClientRect(); C = M.chikyuu(M.ima()); r = w.width / 2; const sp = innerWidth <= 820, cx = w.left - s.left + r, cy = w.top - s.top + r, y = sp ? min(cx, s.width - cx) : r * 1.95; L = y; const h = sp ? r + 34 : y;
    ba.style.cssText = `left:${cx - y}px;top:${cy - h}px;width:${2 * y}px;height:${2 * h}px`; e.awaseru(2 * y, 2 * h); sx = y + r * C.e * cos(C.kin * DEG); sy = h - r * C.e * sin(C.kin * DEG); mawasu(); }
  const yuru = u => u >= 1 ? 1 : u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
  function egaku(n) {
    raf = 0; const ugoki = KS.ugoki(), t = ugoki && T0 ? (n - T0) / 1000 : 99, now = M.ima(); C = M.chikyuu(now); e.fuku();
    const u = yuru(min(1, max(0, (t - .25) / 2.1))), a = C.kei * DEG, th = a + TAU * u, m = 150, P = [], A = [], o = u < 1 ? .9 : .5, pika = t > 2.35 && t < 5 ? .4 * exp(-(t - 2.35) / .4) : 0;
    for (let i = 0; i <= m; i++) { const h = a + (th - a) * i / m; P.push(...kei(h)); A.push(.5 + pika + .46 * exp(-(th - h) / o)); } if (u > 0) F.nagare(x, P, A, 1.1); F.nijimi(x, sx, sy, 9, .62); F.ten(x, sx, sy, 1.7);
    // 上で打ち出した点も、ここで小さく回っている
    for (const b of tama) { if (b.shurui !== 'mawaru' || b.kieru) continue; const s = max(0, (now - b.t) / 1000), k = b.kaku(s), Q = []; for (let i = 0; i <= 90; i++) { const p = b.ten(i / 90 * TAU); Q.push(sx + r * p[0], sy - r * p[1]); } F.sen(x, Q, 1, .2); const ob = min(s, 2.2, b.shuuki * .36); let kb = b.kaku(s - ob); while (kb > k) kb -= TAU; const Z = [], B = []; for (let i = 0; i <= 18; i++) { const p = b.ten(kb + (k - kb) * i / 18); Z.push(sx + r * p[0], sy - r * p[1]); B.push(.7 * (i / 18) ** 2); } F.nagare(x, Z, B, 1.1); const p = b.ten(k); F.ten(x, sx + r * p[0], sy - r * p[1], 1.6); }
    const [X, Y] = kei(th); x.globalCompositeOperation = 'destination-out'; F.ten(x, X, Y, 6.4); x.globalCompositeOperation = 'lighter'; F.nijimi(x, X, Y, 15, .55, F.AO); x.globalCompositeOperation = 'source-over'; F.ten(x, X, Y, 3.5, 1, F.AO);
    for (const f of [kieru, fumi]) if (f) { const s = (n - f.t) / 1000, al = f === kieru ? 1 - min(1, (n - f.owari) / 350) : min(1, s / .9); if (f === kieru && al <= 0) { kieru = null; continue; } narabe(f, ugoki ? (f === kieru ? (f.owari - f.t) / 1000 : s) : 0, ugoki ? max(0, al) : 1); }
    if (ugoki && (t < 5 || tama.length || fumi || kieru)) mawasu();
  }
  // 書いた文を、線のすぐ外に1字ずつ
  function narabe(f, s, al) {
    const R = r + 15; let px = 13; x.font = `400 ${px}px "Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif`; let W = f.ji.map(c => x.measureText(c).width + 1.2), z = W.reduce((a, b) => a + b, 0); const mx = TAU * R * .94; if (z > mx) { const k = mx / z; px *= k; W = W.map(w => w * k); z = mx; x.font = `400 ${px}px "Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif`; }
    x.fillStyle = F.SHIRO; x.textAlign = 'center'; x.textBaseline = 'middle'; const hashiri = max(0, s - .5), v = TAU / 64 * (hashiri < 2 ? hashiri * hashiri / 4 : hashiri - 1); let a = TAU / 4 + z / R / 2 + v; const cx = sx - r * C.e * cos(C.kin * DEG), cy = sy + r * C.e * sin(C.kin * DEG);
    f.ji.forEach((c, i) => { const h = a - W[i] / R / 2; a -= W[i] / R; const k = min(1, max(0, s * 26 - i) / 6) || (KS.ugoki() ? 0 : 1); x.globalAlpha = al * k; x.save(); x.translate(cx + R * cos(h), cy - R * sin(h)); x.rotate(TAU / 4 - h); x.fillText(c, 0, 0); x.restore(); });
  }
  let mt; if (ran) ran.addEventListener('input', () => { clearTimeout(mt); if (fumi) { kieru = { ...fumi, owari: performance.now() }; fumi = null; } mawasu(); const v = ran.value.trim(); if (v) mt = setTimeout(() => { fumi = { ji: [...v], t: performance.now() }; mawasu(); }, 1500); });
  const mawasu = () => { if (!raf && mieta && !D.hidden) raf = requestAnimationFrame(egaku); };
  new IntersectionObserver(l => { mieta = l[0].isIntersecting; if (mieta && !T0 && l[0].intersectionRatio > .45) T0 = performance.now(); mawasu(); }, { threshold: [0, .5, .8] }).observe(wa);
  new ResizeObserver(hakaru).observe(S); if (D.fonts) D.fonts.ready.then(hakaru); for (const k of ['ks:ugoki', 'visibilitychange', 'uchidashi']) D.addEventListener(k, mawasu); hakaru();
})();
