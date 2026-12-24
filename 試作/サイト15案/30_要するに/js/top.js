/* トップの最初の3秒と、縁のつまみ。形の計算は js/nobe.js（NOBE） */
(() => {
  'use strict';
  const D = document, W = window, R = D.documentElement, N = W.NOBE, $ = s => D.querySelector(s), t1 = $('.t1'); if (!t1 || !N) return;
  const cv = $('.t1-cv'), ban = $('.t1-ban'), ji = ban.querySelector('.ita-ji'), obi = $('.t1-obi'), iro = obi.querySelector('.o-iro'), fuchi = $('.t1-fuchi'), mei = $('.t1-mei'), ue = $('.t1-ue'), dai = $('.t1-dai'), kazu = $('.t1-kazu .kazu'), moto = $('.t1-moto'), tsu = $('.t1-tsumami'), suki = $('.t1-suki'), fuda = $('.t1-fuda'), FUDA = fuda ? fuda.textContent : '';
  const issho = [$('.t1-ba')], hosoi = matchMedia('(max-width:899px)'), M = N.ichimai(cv, { taru: hosoi.matches ? 0 : .06 }), { ss, kan, clamp } = N;
  const mieru = [...D.querySelectorAll('main section:not(#top)')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('.t-rei-naka, form, button, canvas, [hidden]').forEach(x => x.remove()); return c; }), bun = N.bun(mieru), KAZU = [...bun].length, OWARI = 10;
  let G = null, ima = { h: 0, suki: 0 }, p = 0, id = 0, tm = 0, saigoKazu = 0;

  const hakaru = () => {
    dai.style.transform = ''; const c = cv.getBoundingClientRect(), b = ban.getBoundingClientRect(), d = dai.getBoundingClientRect(), o = obi.offsetHeight + fuchi.offsetHeight, sp = hosoi.matches;
    const yuka = d.top - c.top, h1 = b.height, h0 = yuka - (ue.offsetHeight + fuchi.offsetHeight), x0 = parseFloat(getComputedStyle(ue).paddingLeft);
    const w1 = sp ? Math.max(c.width + 40, (c.width - 2 * x0) * h0 / h1) : b.width, w0 = w1 * h1 / h0, migi = b.right - c.left, zure = (w1 - b.width) / 2;
    G = { yuka, h0, h1, w0, w1, B: o, suki: yuka - h1 - o, sp, x: sp ? w => (c.width - w) / 2 : w => c.width - x0 + (migi - c.width + x0) * (w - w0) / (w1 - w0) - w };
    M.shikomu({ w1, h1, h0, bun, moji: N.jiwari(ji, ban).map(m => ({ ...m, x: m.x + (sp ? zure : 0) })) });
  };
  // いまの姿を1つの値（高さ h と、すき間）から、ぜんぶ計算し直す
  const oku = s => {
    ima = s; const dy = G.yuka - s.h - s.suki - G.B, t = y => Math.abs(y) < .01 ? '' : `translate3d(0,${y.toFixed(2)}px,0)`;
    obi.style.transform = fuchi.style.transform = mei.style.transform = t(dy); iro.style.transform = t(-dy); suki.style.transform = t(dy); suki.style.opacity = clamp(0, 1, s.suki / G.suki).toFixed(3); if (G.sp) for (const e of issho) e.style.transform = t(dy);
    dai.style.transform = t(s.tawami || 0); M.egaku({ h: s.h, x: G.x, yuka: G.yuka + (s.tawami || 0), utsuri: s.utsuri, akari: s.akari, be: s.be, shizuka: s.shizuka });
    const a = M.wariai(s.h), n = Math.round(OWARI + (KAZU - OWARI) * a), nw = performance.now(); kazu.style.fontStretch = (62 + 63 * clamp(0, 1, (M.haba(s.h) - G.w0) / (G.w1 - G.w0))).toFixed(1) + '%';
    if (s.shizuka || !s.ugoku || nw - saigoKazu > 70) { saigoKazu = nw; kazu.textContent = n.toLocaleString('ja-JP'); }
  };
  const DAN = q => q < .002 ? FUDA : q < .3 ? '要するに' : q < .62 ? '理由' : q < .998 ? '根拠' : '全文';   // 上げると、この順で全文へ戻る
  const tomaru = () => { cancelAnimationFrame(id); id = 0; p = 0; if (moto) moto.textContent = `${KAZU.toLocaleString('ja-JP')}字 →`; if (fuda) fuda.textContent = FUDA; R.dataset.top = 'tomatta'; oku({ h: G.h1, suki: G.suki, be: 1, utsuri: .5, akari: .12, shizuka: true }); for (const e of issho) e.style.transform = ''; aria(); };

  // ── 最初の3秒 ──  間 → 3px沈む → 延びる → 間 → 離れる
  const J = W.__J = { ma: 320, shizumu: 80, nobiru: 1280, yasumu: 226, hanareru: 453 }, S = 3;
  const sugata = t => {
    const { h0, h1, suki } = G, a = J.ma, b = a + J.shizumu, c = b + J.nobiru, d = c + J.yasumu;
    if (t < a) return { h: h0, suki: 0, ugoku: 1 };
    if (t < b) { const s = ss(0, 1, (t - a) / J.shizumu); return { h: h0 - S * s, suki: 0, tawami: 1.5 * s, ugoku: 1 }; }
    if (t < c) { const u = kan((t - b) / J.nobiru), x = h0 - S, y = h1 + S; return { h: x * Math.pow(y / x, u), suki: 0, tawami: 1.5, ugoku: 1 }; }
    if (t < d) { const s = ss(0, 1, (t - c) / 57); return { h: h1 + S * (1 - s), suki: 0, tawami: 1.5, ugoku: 1 }; }
    const u = kan((t - d) / J.hanareru); return { h: h1, suki: suki * u, be: 1, tawami: 1.5 * (1 - ss(0, .5, u)), utsuri: 1 - .5 * u, akari: .12 * u, ugoku: 1 };
  };
  const ZEN = J.ma + J.shizumu + J.nobiru + J.yasumu + J.hanareru;
  const hajimeru = () => { R.dataset.top = 'ugoku'; if (moto) moto.textContent = ''; let t0 = 0; const f = t => { t0 = t0 || t; const s = t - t0; if (s >= ZEN) return tomaru(); oku(sugata(s)); id = requestAnimationFrame(f); }; oku(sugata(0)); id = requestAnimationFrame(f); };

  // ── つまみ ──  上げると全文、下ろすと1行
  const aria = () => { tsu.setAttribute('aria-valuenow', Math.round(p * 100)); tsu.setAttribute('aria-valuetext', p < .002 ? '1行' : p > .998 ? '全文' : `${kazu.textContent}字`); };
  const nagasa = q => { cancelAnimationFrame(id); id = 0; clearTimeout(tm); p = q; if (p < .002) return tomaru(); if (fuda) fuda.textContent = DAN(p); R.dataset.top = 'ugoku'; oku({ h: G.h1 + (G.h0 - G.h1) * p, suki: G.suki * (1 - p), utsuri: .5 + .5 * p }); };
  const modoru = () => { const q = p, t0 = performance.now(), ms = KS.ugoki() ? 640 : 0, a = G.h1 + (G.h0 - G.h1) * q, f = t => { const s = ms ? clamp(0, 1, (t - t0) / ms) : 1; if (s >= 1) return tomaru(); const h = a * Math.pow(G.h1 / a, kan(s)); p = (h - G.h1) / (G.h0 - G.h1); if (fuda) fuda.textContent = DAN(p); oku({ h, suki: G.suki * (1 - p), utsuri: .5 + .5 * p, ugoku: 1 }); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); };
  let hajime = 0; const agaru = () => { const t0 = performance.now(), ms = KS.ugoki() ? 640 : 0, f = t => { const s = ms ? clamp(0, 1, (t - t0) / ms) : 1; nagasa(Math.max(.01, kan(s))); if (s < 1) id = requestAnimationFrame(f); else { aria(); tm = setTimeout(modoru, 1800); } }; id = requestAnimationFrame(f); };
  N.tsumami(tsu, { ima: () => p, oku: q => { if (G) nagasa(q); }, nagasa: () => G.h0 - G.h1 + G.suki, tsukanda: () => { clearTimeout(tm); if (id) tomaru(); hajime = p; }, hanashita: kagi => { if (!kagi && Math.abs(p - hajime) < .01) return p < .5 ? agaru() : modoru(); aria(); clearTimeout(tm); tm = setTimeout(modoru, 1500); } });

  const okutta = () => R.toggleAttribute('data-okutta', scrollY > 24);
  addEventListener('scroll', () => { okutta(); if (R.dataset.top === 'ugoku' && id && scrollY > 12) tomaru(); }, { passive: true }); okutta();
  let rt; const yarinaosu = () => { clearTimeout(rt); rt = setTimeout(() => { if (!G) return; hakaru(); tomaru(); }, 160); }; let ww = innerWidth, hh = innerHeight; addEventListener('resize', () => { if (innerWidth !== ww || Math.abs(innerHeight - hh) > 130 || !hosoi.matches && innerHeight !== hh) { ww = innerWidth; hh = innerHeight; yarinaosu(); } });
  document.addEventListener('ks:ugoki', e => { if (!e.detail && G) tomaru(); });

  // 幕開けは、外から開いた最初の1回だけ。「戻る」・#付き・送ったあと・動きを減らす設定では、すぐ止まった姿
  const nav = (performance.getEntriesByType('navigation')[0] || {}).type, uchi = D.referrer && new URL(D.referrer).origin === location.origin && nav !== 'reload';
  const miseru = () => W.__manual || KS.ugoki() && nav !== 'back_forward' && !location.hash && scrollY < 12 && !uchi && !D.hidden;
  (async () => {
    const [kita] = await Promise.all([N.shotai(bun), M.matsu]); hakaru();
    if (W.__manual) { let t = 0; R.dataset.top = 'ugoku'; oku(sugata(0)); W.__tick = (dt, n = 1) => { for (let i = 0; i < n; i++) t += dt; if (t >= ZEN) { t = ZEN; tomaru(); } else oku(sugata(t)); return { t, h: ima.h, suki: ima.suki, haba: M.haba(ima.h) }; }; }
    else if (kita && miseru()) hajimeru(); else { tomaru(); D.fonts.ready.then(() => { if (!id) { hakaru(); tomaru(); } }); }
    W.__menseki = () => M.menseki(); W.__sumi = () => M.sumi(); W.__kumi = () => ({ ...M.kumi, KAZU, G: { ...G, x: undefined } }); W.__nagasa = q => { nagasa(q); aria(); }; W.__ready = true;
  })();
})();
