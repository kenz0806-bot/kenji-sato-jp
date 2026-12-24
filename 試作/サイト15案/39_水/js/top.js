/* 水盤（最初の画面・お問い合わせ）と、字のしずく */
(() => {
  'use strict';
  const D = document, R = D.documentElement, KS = window.KS, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
  const hasami = (x, a, b) => x < a ? a : x > b ? b : x, nare = (t, a, b) => { t = hasami((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ugoku = () => KS && KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches, minna = [];
  const hero = $('.t-hero'), copy = $('.t-copy'), soudan = $('.t-soudan'), ji = () => parseFloat(getComputedStyle(copy).fontSize), OKU = 'ここまで待てる人と、仕事がしたい。';

  // ── 水盤 ──────────────────────────────
  const RAKU = .43, CAM = 1.3, takasa = t => 4.6 * t - 4.9 * t * t;   // 着くまで t 秒のしずくの高さ（m）と、のぞきこむ目の高さ
  const suiban = (ba, e, o) => {
    const c = D.createElement('canvas'), m = window.Mizu && Mizu(c); if (!m) return null; e.append(c);
    const B = D.createElement('canvas'), T = D.createElement('canvas'), s = { m, ba, t: 0, te: 0, hajime: 0, yure: .05, otosu: [], hane: [], michi: [], W: 0, H: 0 };
    let id = 0, mae = 0, omosa = 0, dan = -1, b = 1, tani = 1, arai = false, mieru = true, osu = null, yubi = null, mt = 0;

    // 底の絵を描く
    const kaku = () => {
      const z = Math.min(2, Math.max(1.25, b * 1.25), 4096 / s.W, 4096 / s.H), q = ba.getBoundingClientRect(), x = B.getContext('2d'), t = T.getContext('2d');
      B.width = Math.round(s.W * z); B.height = Math.round(s.H * z); T.width = Math.ceil(s.W / 4); T.height = Math.ceil(s.H / 4);
      x.setTransform(z, 0, 0, z, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, s.W, s.H); x.globalCompositeOperation = 'lighter'; t.setTransform(.25, 0, 0, .25, 0, 0); t.fillStyle = '#f00'; t.fillRect(0, 0, s.W, s.H);
      const hako = r => ({ x: r.left - q.left, y: r.top - q.top, w: r.width, h: r.height });
      o.kaku({
        x, t, tani, hako: el => hako(el.getBoundingClientRect()),
        // el の字を、1字ずつ、見えている場所に刷る
        moji(el, iro, g = x, dx = 0, dy = 0, futo = 0) {
          const k = getComputedStyle(el), w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = D.createRange(); g.font = `${k.fontWeight} ${k.fontSize} ${k.fontFamily}`; g.textAlign = 'left'; const a = g.measureText('国').fontBoundingBoxAscent || parseFloat(k.fontSize) * .88; let n = 0, i = 0;
          while (n = w.nextNode()) { let p = 0; for (const ch of n.data) { r.setStart(n, p); r.setEnd(n, p += ch.length); const h = hako(r.getBoundingClientRect()), f = typeof iro === 'function' ? iro(i, h, ch) : iro; i++; if (f && ch.trim() && h.w) { const X = h.x + dx + (/\d/.test(ch) ? (h.w - g.measureText(ch).width) / 2 : 0), Y = h.y + a + dy; g.fillStyle = f; g.fillText(ch, X, Y); if (futo) { g.strokeStyle = f; g.lineWidth = futo; g.strokeText(ch, X, Y); } } } }
        }
      });
      m.soko(B, T);
    };
    const okisa = () => {
      s.W = ba.clientWidth; s.H = ba.offsetHeight; tani = ji() / 150; arai = false; b = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(3.4e6 / (s.W * s.H)));
      m.ookisa(s.W, s.H, b, tani, dan > 0); Object.assign(m.i, o.hikari(s.W, s.H)); kaku();
      if (window.__manual) dan = Math.max(dan, 0);
      if (dan < 0) { const px = new Uint8Array(4), f = () => { const t = performance.now(); m.susumu(.001); m.egaku(); m.gl.readPixels(0, 0, 1, 1, m.gl.RGBA, m.gl.UNSIGNED_BYTE, px); return performance.now() - t; }; f(); omosa = f(); dan = omosa < 17 ? 0 : omosa < 40 ? 1 : 2; if (dan) return okisa(); }
      hosoku(true);
    };
    // 遅い機械では、動いているあいだだけ粗く描く
    const hosoku = on => { if (dan < 2 || arai === on) return; arai = on; m.bai(on ? Math.min(b, Math.sqrt(4.4e5 / (s.W * s.H))) : b); m.egaku(); };

    const susumeru = dt => {
      let n = dt; const p = s.michi.splice(0);
      if (p.length > 1) { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), g = L.reduce((x, y) => x + y, 0); if (g > .4) { const hosoi = Math.max(1, Math.ceil(L.length / 4)); for (let i = 0; i < L.length; i += hosoi) { const j = Math.min(L.length, i + hosoi), l = L.slice(i, j).reduce((x, y) => x + y, 0); if (l) m.nazoru(...p[i], ...p[j], Math.max(.004, dt * l / g)); } fureta(); nagareru(p[0], p[p.length - 1], dt); } else yasumu(); } else yasumu();
      uzumaku(dt); if (p.length > 1) { s.michi.push(p[p.length - 1]); } else if (p.length) s.michi.push(p[0]);
      for (;;) { const q = s.otosu.filter(q => !q.sumi && q.t <= s.t + n).sort((x, y) => x.t - y.t)[0]; if (!q) break; const d = Math.max(0, q.t - s.t); if (d > .001) { m.susumu(d); s.t += d; n -= d; } m.otosu(q.x, q.y, q.r, q.a); q.sumi = true; if (q.sen) fureta();
        if (q.a > 40) s.hane.push([s.t + .10, q.x, q.y, q.r * 1.05, -q.a * .62], [s.t + .21, q.x, q.y, q.r * .95, q.a * .40], [s.t + .33, q.x, q.y, q.r * .9, -q.a * .22]); }
      for (const h of s.hane) if (h[0] <= s.t + n) { m.otosu(h[1], h[2], h[3], h[4]); h[0] = 0; } s.hane = s.hane.filter(h => h[0]);   // くぼみが跳ね返る
      if (n > 0) { m.susumu(n); s.t += n; } s.otosu = s.otosu.filter(q => !q.sumi);
      // 落ちてくるしずくと、紙に締まる影
      let k = 0; const oku = (x, y, r, w, a, sx, sy, sr, sa) => { if (k > 3) return; m.D.set([x, y, r, w], k * 4); m.E.set([sx, sy, sr, sa], k * 4); m.A[k++] = a; };
      for (const q of s.otosu) { const t = (q.t - s.t) / q.raku; if (t >= 1) continue; const z = takasa(t * RAKU) * (q.raku / RAKU), f = CAM / (CAM - z), r = q.mie * tani, d = (z * 46 + 6) * tani; oku(s.W / 2 + (q.x - s.W / 2) * f, s.H * .45 + (q.y - s.H * .45) * f, r * f, .1 + z * .6, 1 - nare(t, .55, 1), q.x + d * .55, q.y + d * .8, r * (1.15 + z * 5), .54 * (1 - nare(t, .08, 1))); }
      if (osu) { const t = s.t - osu.t - .2; if (t > 0) { const g = 1 - Math.exp(-t * 1.5), r = (4 + 21 * g) * tani; osu.g = g; fureta(); oku(osu.x, osu.y, r, .07, nare(t, 0, .12), osu.x + r * .5, osu.y + r * .75, r * 1.12, .34); } }
      m.ns = k;
      const h = s.t - s.hajime, S = s.t - s.te; m.i.ima = Math.min(9, h); o.koma && o.koma(s, h, S);
      s.yure += (o.yure * (1 - nare(S, 3, 27)) - s.yure) * (1 - Math.exp(-dt * 1.6)); m.i.yure = s.yure;
      return S;
    };
    // 指が水を引くと、うしろに渦が2つずつ生まれて、押された向きへ進む
    const uzu = [], hiki = { l: 0, v: 0, m: null, p: null }, umu = () => { if (hiki.m && hiki.l > 46 * tani && hiki.v > 260 * tani) { const [a, b] = hiki.m, G = Math.min(1900, 420 + hiki.v / tani * .75) * tani * tani * 26, d = 27 * tani, D = Math.min(1, .45 + hiki.v / tani / 1600); if (uzu.length > 6) uzu.splice(0, 2); for (const f of [1, -1]) uzu.push({ x: hiki.p[0] - b * d * f, y: hiki.p[1] + a * d * f, G: G * f, t: 0, D }); } hiki.l = 0; };
    const nagareru = (a, b, dt) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = l / dt; if (hiki.m && hiki.m[0] * u[0] + hiki.m[1] * u[1] < .35) umu(); hiki.m = u; hiki.v = Math.max(v, hiki.v * Math.exp(-dt * 5)); hiki.l += l; hiki.p = b; if (hiki.l > 300 * tani) umu(); };
    const yasumu = () => { if (hiki.l) umu(); hiki.v = 0; };
    const uzumaku = dt => { const c = 24 * tani, k = Math.min(dt, .05), V = uzu.map((p, i) => { let x = 0, y = 0; uzu.forEach((q, j) => { if (i === j) return; const a = p.x - q.x, b = p.y - q.y, f = q.G * Math.exp(-q.t * .55) / (Math.PI * 2) / (a * a + b * b + c * c * .5); x -= b * f; y += a * f; }); return [x, y]; }); m.Y.fill(0); uzu.forEach((q, i) => { q.x += V[i][0] * k; q.y += V[i][1] * k; q.t += dt; m.Y.set([q.x, q.y, c * (1 + q.t * .12), 19 * tani * q.D * nare(q.t, 0, .35) * Math.exp(-q.t * .62)], i * 4); }); while (uzu.length && uzu[0].t > 6) uzu.shift(); };
    const fureta = () => { s.te = s.t; hosoku(true); };
    const koma = now => {
      if (window.__manual) { id = 0; return; } id = requestAnimationFrame(koma);
      const S = s.t - s.te; if (!s.otosu.length && s.michi.length < 2 && !osu && now - mae < (dan > 1 && S > 1.6 ? Math.min(omosa * 5, 400) : S > 4 ? 30 : 0)) return;   // 静かなあいだは、ゆっくり描く
      const dt = Math.min(.5, Math.max(.001, (now - mae) / 1000)); mae = now; const k = susumeru(dt); hosoku(k < 1.6 || s.otosu.length > 0); m.egaku(); s.aketa && s.aketa();
      if (k > 38 && !s.otosu.length) { cancelAnimationFrame(id); id = 0; }                                 // 鏡のように止まったら、描くのもやめる
    };
    const okiru = () => { if (!id && mieru && !D.hidden && ugoku() && !window.__manual) { mae = performance.now(); id = requestAnimationFrame(koma); } };
    const tomaru = () => { cancelAnimationFrame(id); id = 0; };
    const hanareru = () => { tomaru(); m.wasureru(); s.te = s.t - 1.7; };                                    // 戻ってきたら、静かな水から
    s.tick = (dt, nashi) => { const k = susumeru(dt); if (nashi) return; hosoku(k < 1.6 || s.otosu.length > 0); m.egaku(); s.aketa && s.aketa(); };

    // なぞる・押す
    const basho = v => { const q = ba.getBoundingClientRect(); return [v.clientX - q.left, v.clientY - q.top]; }, osenai = 'a,button,input,summary,label';
    const iku = p => { s.michi.push(p); if (s.michi.length > 24) s.michi.splice(1, 1); if (osu && Math.hypot(p[0] - osu.x, p[1] - osu.y) > 10) osu = null; okiru(); };
    const oku = (p, v) => { osu = v.target.closest(osenai) ? null : { x: p[0], y: p[1], t: s.t, g: 0 }; okiru(); };
    const hanasu = () => { if (osu) { const g = osu.g; s.otosu.push({ x: osu.x, y: osu.y, t: s.t + (g ? .07 : .24), raku: g ? .07 : .24, mie: g ? 4 + 21 * g : 6, r: 9.5 + 15 * g, a: 52 + 78 * g, sen: 1 }); okiru(); } osu = null; };
    ba.addEventListener('pointermove', v => { if (v.pointerType !== 'touch') iku(basho(v)); }, { passive: true });
    ba.addEventListener('pointerdown', v => { if (v.pointerType !== 'touch' && v.button === 0) oku(basho(v), v); }, { passive: true });
    addEventListener('pointerup', v => { if (v.pointerType !== 'touch') hanasu(); }, { passive: true });
    ba.addEventListener('pointerleave', v => { if (v.pointerType !== 'touch') { s.michi.length = 0; osu = null; } }, { passive: true });
    ba.addEventListener('touchstart', v => { if (v.touches.length > 1) { osu = null; return; } s.michi.length = 0; const p = basho(v.touches[0]); s.michi.push(p); oku(p, v); }, { passive: true });
    ba.addEventListener('touchmove', v => iku(basho(v.touches[0])), { passive: true });
    ba.addEventListener('touchend', () => { s.michi.length = 0; hanasu(); }, { passive: true }); ba.addEventListener('touchcancel', () => { s.michi.length = 0; osu = null; }, { passive: true });
    // 傾ける（許可は頼まない。許可のいる機械には、何も届かない）
    let moto = null;
    if (window.DeviceOrientationEvent && matchMedia('(pointer:coarse)').matches) addEventListener('deviceorientation', v => { if (v.gamma === null || !id) return; const k = [v.gamma, v.beta]; if (!moto) moto = k.slice(); const g = k.map((x, i) => { moto[i] += (x - moto[i]) * .006; return hasami((x - moto[i]) / 26, -1, 1); }), y = m.i.kata; m.i.kata = g.map((x, i) => y[i] + (x * .5 - y[i]) * .12); });

    new IntersectionObserver(v => { mieru = v[v.length - 1].isIntersecting; if (mieru) okiru(); else hanareru(); }).observe(ba);
    D.addEventListener('visibilitychange', () => { if (D.hidden) hanareru(); else okiru(); });
    D.addEventListener('ks:ugoki', () => { if (ugoku()) { o.shirushi('ari'); okiru(); } else { tomaru(); o.shirushi('nashi'); } });
    c.addEventListener('webglcontextlost', v => { v.preventDefault(); tomaru(); o.shirushi('nashi'); });
    new ResizeObserver(() => { if (ba.clientWidth === s.W && Math.abs(ba.offsetHeight - s.H) < 2) return; clearTimeout(mt); mt = setTimeout(() => { okisa(); if (!id) m.egaku(); okiru(); }, 140); }).observe(ba);
    Object.assign(s, { kaku, okisa, okiru, fureta, hosoku, tani: () => tani }); okisa(); minna.push(s); return s;
  };

  // ── 最初の画面 ─────────────────────────
  const TEN = [.46, .76, 1.06], AT = [[.1685, -.72], [.13, -.5], [.148, -.14]];
  const hikari = (W, H) => { const tate = H > W, n = tate ? [.93, .37] : [.88, .475], w = (tate ? .56 : .37) * W, d = n[0] * W * (tate ? .60 : .60) + n[1] * H * .5; return { hi1: [...n, d - w * .5, d + w * .5], hi2: [tate ? 6 : 9, d + w * .08, (tate ? 8 : 14), 1] }; };
  const sumu = () => { const b = $('.t-sumu', copy).firstChild, r = D.createRange(), q = hero.getBoundingClientRect(), fs = ji(); r.setStart(b, 0); r.setEnd(b, 1); const h = r.getBoundingClientRect(), n = $('.t-sumu', copy).getBoundingClientRect(); return { x: h.left - q.left, y: n.top - q.top + (n.height - 1.448 * fs) / 2 + 1.16 * fs, fs }; };
  const soko = k => {
    const { x, t, tani } = k, q = hero.getBoundingClientRect(), fs = ji(), r = D.createRange();
    // 題
    for (const nb of $$('.nb', copy)) {
      const n = nb.getBoundingClientRect(), y = n.top - q.top + (n.height - 1.448 * fs) / 2 + 1.16 * fs, w = D.createTreeWalker(nb, NodeFilter.SHOW_TEXT); let c;
      while (c = w.nextNode()) for (let i = 0; i < c.data.length; i++) { const j = JI[c.data[i]]; if (!j) continue; r.setStart(c, i); r.setEnd(c, i + 1); const X = r.getBoundingClientRect().left - q.left, nuru = (d, iro) => { x.save(); x.translate(X, y); x.scale(fs / 1000, fs / 1000); x.fillStyle = iro; x.fill(new Path2D(d)); x.restore(); };
        if (j.d) { nuru(j.d, '#f00'); j.s.forEach((s, a) => { nuru(s, '#0f0'); t.fillStyle = `rgb(255,${Math.round(TEN[a] / 6.375 * 255)},0)`; const u = [[-20, -850, 310, 232], [-20, -618, 310, 216], [-20, -402, 310, 480]][a]; t.fillRect(X + u[0] / 1000 * fs, y + u[1] / 1000 * fs, u[2] / 1000 * fs, u[3] / 1000 * fs); }); } else nuru(j, '#f00'); }
    }
    // 水の上にあるものの影
    t.globalCompositeOperation = 'lighter'; const dx = 17 * tani, dy = 25 * tani; for (const [a, b] of [[-3, 0], [3, 0], [0, -4], [0, 4], [0, 0]]) k.moji($('.t-kaki', hero), 'rgba(0,0,255,.085)', t, dx + a, dy + b); const bo = k.hako($('.bo', hero)); for (let a = 0; a < 5; a++) { t.fillStyle = 'rgba(0,0,255,.10)'; t.fillRect(bo.x + dx - a * 2 + 4, bo.y + dy - a * 2 + 4, bo.w + a * 4 - 8, bo.h + a * 4 - 8); } t.globalCompositeOperation = 'source-over';
    // 表
    const toki = (p, s) => { t.fillStyle = `rgb(${Math.round(s * 6)},0,0)`; t.fillRect(p.x - 12, p.y, p.w + 24, p.h); }, G = $$('.t-hyou p', hero); let ato = null;
    G.forEach((p, i) => { const h = k.hako(p), kei = p.classList.contains('hy-kei'), chuu = p.classList.contains('hy-chuu'); toki(h, kei ? 6.9 : chuu ? .9 : .9 + i * .39); for (const e of p.children.length ? p.children : [p]) k.moji(e, '#00f', x, 0, 0, .4);
      if (kei) { t.fillRect(h.x - 12, h.y - 6, h.w + 24, 8); x.fillStyle = '#00f'; x.fillRect(h.x, h.y, h.w, 1); const y = h.y + h.h; x.fillRect(h.x, y - 4, h.w, 1); x.fillRect(h.x, y - 1, h.w, 1); ato = () => { const g = t.createLinearGradient(h.x, 0, h.x + h.w, 0); g.addColorStop(0, 'rgb(45,0,0)'); g.addColorStop(1, 'rgb(51,0,0)'); t.fillStyle = g; t.fillRect(h.x - 4, y - 8, h.w + 8, 12); }; }
      if (chuu) { const f = parseFloat(getComputedStyle(p).fontSize) * 1.16, w = h.x; x.font = `500 ${f}px ${getComputedStyle(p).fontFamily}`; x.textAlign = 'left'; x.fillStyle = '#00f'; const sp = innerWidth <= 820, y = h.y + h.h - f * (sp ? 1.75 : .42), hw = x.measureText(OKU).width; x.fillText(OKU, w, y); x.strokeStyle = '#00f'; x.lineWidth = .4; x.strokeText(OKU, w, y); t.fillStyle = 'rgb(171,0,0)'; t.fillRect(w - 6, y - f * 1.2, hw + 12, f * 1.7); } }); if (ato) ato();
  };
  const hajimeru = () => {
    const shirushi = v => { R.dataset.mizu = v; }, s = suiban(hero, $('.t-e', hero), { kaku: soko, hikari, shirushi, yure: .05, koma(s, h) { s.m.i.shiro = (.03 + .048 * nare(h, .4, 1.2)) * (1 - nare(h, 1.35, 2.7)); s.m.i.machi = s.sumi ? 0 : -99; if (!s.sumi && h > 1.7) { s.sumi = 1; s.m.wasureru(); s.te = Math.max(s.te, s.t); } } });
    if (!s) return false; const z = sumu(); s.hajime = s.t; s.te = s.t + 1.2;
    AT.forEach((a, i) => s.otosu.push({ x: z.x + a[0] * z.fs, y: z.y + a[1] * z.fs, t: s.t + TEN[i], raku: RAKU, mie: [6.5, 7.5, 9.5][i], r: [13, 14, 17][i], a: [74, 84, 128][i] }));
    s.aketa = () => { s.aketa = null; shirushi('ari'); window.__ready = true; }; s.m.susumu(.001); s.m.egaku(); s.aketa(); s.okiru();
    if (D.fonts) D.fonts.ready.then(() => { s.kaku(); s.okiru(); });
    return true;
  };

  // ── お問い合わせ ────────────────────────
  const ran = $('#q'), utsushi = $('.t-utsushi'); let futari = null, mae = '';
  const awaseru = () => { if (!utsushi) return; utsushi.style.fontSize = ''; const f = parseFloat(getComputedStyle(utsushi).fontSize); for (let k = 1; k > .16 && utsushi.scrollHeight > utsushi.clientHeight + 2; k *= .86) utsushi.style.fontSize = f * k + 'px'; };
  const soudanSoko = k => { k.moji($('.t-yoin', soudan), '#f00'); const a = [...mae], b = [...utsushi.textContent]; k.moji(utsushi, (i, h, ch) => { const atarashii = a[i] !== b[i]; if (atarashii && k.wa) k.wa.push([h.x + h.w / 2, h.y + h.h / 2, h.w]); return atarashii ? '#0f0' : '#f00'; }); k.t.fillStyle = 'rgb(255,0,0)'; };
  const futatsume = () => {
    if (futari || !soudan || R.dataset.mizu !== 'ari') return; let e = $('.t-mizu', soudan); if (!e) { e = D.createElement('div'); e.className = 't-mizu'; e.setAttribute('aria-hidden', 'true'); soudan.prepend(e); }
    const wa = [], shirushi = v => { soudan.dataset.mizu = v; }; futari = suiban(soudan, e, { kaku: k => { k.wa = wa; wa.length = 0; soudanSoko(k); }, hikari, shirushi, yure: .042 }); if (!futari) { futari = 0; return; } futari.wa = wa; mae = utsushi.textContent; futari.hajime = futari.t - 9; futari.te = futari.t - 1.7; futari.kaku(); futari.m.susumu(.001); futari.m.egaku(); shirushi('ari'); futari.okiru(); if (D.fonts) D.fonts.ready.then(() => futari.kaku());
  };
  if (ran && utsushi) {
    const utsusu = () => { utsushi.textContent = ran.value; awaseru(); if (!futari) return; futari.wa.length = 0; futari.kaku(); const n = futari.wa.slice(-7); futari.hajime = futari.t; n.forEach(([x, y, w], i) => futari.otosu.push({ x, y, t: futari.t + .01 + i * .05, raku: .01, mie: 1, r: hasami(w * .13 / futari.tani(), 6, 12), a: hasami(w * .32 / futari.tani(), 12, 34), sen: 1 })); mae = ran.value; futari.okiru(); };
    ran.addEventListener('input', () => { utsusu(); if (D.fonts && D.fonts.load) D.fonts.load(`700 40px "Zen Kaku Gothic New"`, ran.value || 'あ').then(v => { if (v.length && futari) futari.kaku(); }, () => {}); }); if (ran.value) utsusu();
  }

  // ── 字のしずく ──────────────────────────
  const sen = ch => `<svg viewBox="0 -880 1000 1000" aria-hidden="true" focusable="false"><path d="${JI[ch].d}"/><g>${JI[ch].s.map(s => `<path d="${s}"/>`).join('')}</g></svg>`;
  const DO = () => Math.min(devicePixelRatio || 1, 2), KAMI = [.965, .984, .984];
  const ochiru = t => [0, 1, 2].map(i => { const k = t - .42 - i * .3; return k < 0 ? { ochi: k > -.42 ? -k / .42 : 0 } : { kata: hasami(k / .17, .001, 1), yure: Math.exp(-k * 5.5) * Math.sin(k * 27), wa: k < 3 ? k : -1 }; });
  for (const e of $$('.t-ji')) {
    const ch = e.dataset.ji; if (!window.JI || !JI[ch]) continue; e.innerHTML = sen(ch); const g = $('g', e), c = D.createElement('canvas'); let t = -1, id = 0, mt = 0;
    const kaku = v => { const n = Math.round(e.clientWidth * 1.4 * DO()); if (!n) return; if (c.width !== n) c.width = c.height = n; if (Shizuku.utsusu(ch, c, { kei: 1000 / 9, kami: KAMI }, ochiru(v))) { if (!c.isConnected) e.append(c); g.style.opacity = 0; } };
    const io = new IntersectionObserver(v => { if (!v[v.length - 1].isIntersecting || t >= 0) return; if (!window.Shizuku || !Shizuku.ari()) { io.disconnect(); return; } t = 0; if (!ugoku()) { t = 9; kaku(9); return; }
      g.style.opacity = 0; const h = performance.now(), koma = n => { t = (n - h) / 1000; kaku(Math.max(0, t)); if (t < 4.2) id = requestAnimationFrame(koma); }; id = requestAnimationFrame(koma); }, { threshold: .55 }); io.observe(e);
    e.shizuku = v => { t = v; cancelAnimationFrame(id); kaku(v); }; new ResizeObserver(() => { clearTimeout(mt); mt = setTimeout(() => t > 4 && kaku(9), 150); }).observe(e);
  }
  // 最初の画面が落ちついてから、空いた時間に先に用意しておく
  setTimeout(() => { const j = $$('.t-ji').map(e => e.dataset.ji), aku = window.requestIdleCallback || (f => setTimeout(f, 60)), tsugi = () => { if (!j.length || !window.Shizuku || !window.JI) return; Shizuku.junbi([j.shift()]); aku(tsugi); }; aku(tsugi); }, 4200);
  for (const a of $$('.t-kotoba a')) {
    if (!window.JI) break; const w = [...a.textContent], i = w.findIndex(ch => JI[ch] && JI[ch].s); if (i < 0) continue;
    a.innerHTML = `${w.slice(0, i).join('')}<span class="mz"><i>${w[i]}</i>${sen(w[i])}</span>${w.slice(i + 1).join('')}`; const z = $('.mz', a), c = D.createElement('canvas'), ch = w[i]; let t = 0, on = false, id = 0, mt = 0;
    const kaku = () => { const n = Math.round(c.offsetWidth * Math.max(2, DO())); if (!n) return false; if (c.width !== n) c.width = c.height = n; return Shizuku.utsusu(ch, c, { kei: 0, kami: KAMI, kage: .5, koi: .8 }, [0, 1, 2].map(i => { const k = t - i * .07; return k <= 0 ? {} : { kata: hasami(k / .16, .001, 1), yure: Math.exp(-k * 6) * Math.sin(k * 30) }; })); };
    const koma = n => { const d = hasami((n - mt) / 1000, 0, .05); mt = Math.max(mt, n); t = on ? t + d : Math.min(t, .3) - d * 1.6; if (!on && t <= 0) { id = 0; t = 0; c.remove(); delete z.dataset.nure; return; } kaku(); id = on && t > 1.4 ? 0 : requestAnimationFrame(koma); };
    const kae = v => { if (on === v || !window.Shizuku || !Shizuku.ari()) return; on = v; if (on && !c.isConnected) z.append(c); if (!ugoku()) { t = on ? 2 : 0; if (on) { kaku(); z.dataset.nure = ''; } else { c.remove(); delete z.dataset.nure; } return; } if (on) z.dataset.nure = ''; mt = performance.now(); if (!id) id = requestAnimationFrame(koma); };
    a.addEventListener('pointerenter', () => kae(true)); a.addEventListener('pointerleave', () => kae(a.matches(':focus-visible'))); a.addEventListener('focus', () => kae(true)); a.addEventListener('blur', () => kae(false));
  }

  // ── はじめる ────────────────────────────
  window.__tick = (dt, nashi) => { for (const s of minna) s.tick(dt, nashi); };
  if (!hero || !window.JI || !window.Mizu) { R.dataset.mizu = 'nashi'; window.__ready = true; return; }
  const yaru = () => { R.dataset.mizu = 'junbi'; let y = false; try { y = hajimeru(); } catch (x) { console.warn(x); } if (!y) { R.dataset.mizu = 'nashi'; window.__ready = true; } };
  if (ugoku()) yaru(); else { R.dataset.mizu = 'nashi'; window.__ready = true; D.addEventListener('ks:ugoki', function f() { if (ugoku() && !minna.length) { D.removeEventListener('ks:ugoki', f); yaru(); } }); }
  if (soudan) new IntersectionObserver((v, io) => { if (v[v.length - 1].isIntersecting && ugoku()) { futatsume(); if (futari) io.disconnect(); } }, { rootMargin: '700px' }).observe(soudan);
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
