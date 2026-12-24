/* 絵の核。1枚の広さを変えずに、縦と横の比だけを変えて描く。使い方は kata/kimari.md の「絵の核」 */
(() => {
  'use strict';
  const D = document, W = window, N = W.NOBE = {};
  const clamp = N.clamp = (a, b, x) => x < a ? a : x > b ? b : x;
  const ss = N.ss = (a, b, x) => { x = clamp(0, 1, (x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // 緩急は1つだけ：速く始まり、止まり際が長く重い
  const kan = N.kan = s => 1 - Math.pow(1 - clamp(0, 1, s), 2.4);
  const SUMI = '#1C1114', SHOTAI = 'Murecho, "Hiragino Sans", "Noto Sans JP", sans-serif', KAMI = '#FBFCFD';
  const E = {}, BAI = () => Math.min(2, W.devicePixelRatio || 1);
  N.e = src => E[src] || (E[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  // 書体を待つ。来なければ false（待つのは最大で ms まで）
  N.shotai = (bun, ms = 1100) => Promise.race([
    Promise.all([['500 12px Murecho', bun], ['900 80px Murecho', '要するに、が言える。佐藤健司がいれば']].map(([f, t]) => D.fonts.load(f, t))).then(x => x.every(y => y.length), () => false),
    new Promise(r => setTimeout(() => r(false), ms))]);
  const nuno = (w, h) => { const c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // 画面の文字を、そのまま1本の文にする（空白は除く）
  N.bun = e => { let s = ''; for (const x of [].concat(e)) s += x.textContent; return s.replace(/\s+/g, ''); };
  // 板の上の字（span.j）が、いまどこにあるか。x は板の左から、y は字の下の線
  N.jiwari = (ji, ban) => { const b = ban.getBoundingClientRect(); return [...ji.querySelectorAll('.j')].map(e => { const r = e.getBoundingClientRect(), z = parseFloat(getComputedStyle(e).fontSize); return { c: e.textContent, x: r.left - b.left, y: r.top - b.top + (r.height - 1.448 * z) / 2 + 1.16 * z, z }; }); };

  // 全文を、1枚に余りなく流す。字の大きさは、広さと字数から決まる
  const nagasu = (n, w, h, mx, my) => {
    let best = null;
    for (let z = 5; z < 18; z += .05) {
      const retsu = Math.floor((w - 2 * mx) / z); if (retsu < 6) break;
      const gyou = Math.ceil(n / retsu), okuri = (h - 2 * my - z) / Math.max(1, gyou - 1);
      if (okuri / z < 1.27) break; best = { z, retsu, gyou, okuri };
    }
    return best || { z: 5, retsu: Math.max(6, Math.floor((w - 2 * mx) / 5)), gyou: Math.ceil(n / Math.max(6, Math.floor((w - 2 * mx) / 5))), okuri: 6 };
  };

  // 1枚。cv に描く。o.taru 側面のふくらみ（0〜0.06）
  N.ichimai = (cv, o = {}) => {
    const g = cv.getContext('2d'), S = { h: 0 };
    let bai = 1, cw = 0, ch = 0, A = 0, w0 = 0, w1 = 0, h0 = 0, h1 = 0, koi, usui, hori, F, ita = null, saigo = null;
    S.matsu = N.e((o.e || 'img/') + 'ita.webp').then(i => { ita = i; if (saigo) S.egaku(saigo); });
    // 仕込む。終わりの板 w1×h1、はじめの高さ h0、板の上の字 moji（N.jiwari）、中身の文 bun
    S.shikomu = k => {
      ({ w1, h1, h0 } = k); A = w1 * h1; w0 = A / h0; bai = BAI(); cw = cv.clientWidth; ch = cv.clientHeight;
      if (cv.width !== Math.round(cw * bai) || cv.height !== Math.round(ch * bai)) { cv.width = Math.round(cw * bai); cv.height = Math.round(ch * bai); }
      const mx = clamp(9, 26, w0 * .043), my = mx * 1.12, moji = [...k.bun]; F = nagasu(moji.length, w0, h0, mx, my); S.kumi = { ...F, n: moji.length, w0, h0, w1, h1 };
      const kx = bai * clamp(1, 2.4, w1 / w0 * .75), ky = bai * 1.25, zen = nuno(w0 * kx, h0 * ky), z = zen.getContext('2d'), hiro = (w0 - 2 * mx) / F.retsu;
      z.scale(zen.width / w0, zen.height / h0); z.font = `500 ${F.z}px ${SHOTAI}`; z.fillStyle = SUMI; z.textAlign = 'center';
      moji.forEach((c, i) => { const q = i % F.retsu; z.fillText(c, mx + (q + .5) * hiro, my + F.z * .88 + (i - q) / F.retsu * F.okuri); });
      // 終わりの板の字を、はじめの1枚の比に戻した形で切り分ける
      const ji = (t, iro, dx, dy) => { t.fillStyle = iro; for (const m of k.moji) { t.font = `900 ${m.z}px ${SHOTAI}`; t.fillText(m.c, m.x + dx, m.y + dy); } };
      const kata = nuno(zen.width, zen.height), q = kata.getContext('2d'); q.scale(zen.width / w1, zen.height / h1); ji(q, SUMI, 0, 0);
      const kiru = na => { const c = nuno(zen.width, zen.height), t = c.getContext('2d'); t.drawImage(zen, 0, 0); t.globalCompositeOperation = na; t.drawImage(kata, 0, 0); return c; };
      koi = kiru('destination-in'); usui = kiru('destination-out');
      hori = nuno(w1 * bai, h1 * bai); const t = hori.getContext('2d'); t.scale(hori.width / w1, hori.height / h1); ji(t, 'rgba(255,255,255,.9)', 0, 1.4); ji(t, SUMI, 0, 0);
      return S.kumi;
    };
    S.haba = h => A / h;                                    // 高さから幅。広さは変わらない
    S.wariai = h => clamp(0, 1, (h - h1) / (h0 - h1));       // 1＝全文、0＝1行
    // s：h いまの高さ、x(w) 左の端、yuka 立っている床、utsuri 上の面の映りこみ 0〜1、akari 明るさ 0〜1、be 彫りの濃さ（省くと高さから）
    S.egaku = s => {
      saigo = s; if (!A) return; const h = s.h, w = A / h, a = S.wariai(h), y = s.yuka - h, x = s.x(w), cx = x + w / 2; S.h = h;
      const usu = .065 + .935 * Math.pow(a, 1.25), hag = 1 - ss(.02, .62, a), be = s.be ?? Math.pow(1 - ss(.003, .337, a), 1.7), utsuri = s.utsuri ?? 1;
      const fuku = (o.taru || 0) * Math.sin(Math.PI * (1 - a)), n = fuku > .0006 ? F.gyou : 1, R = []; let kk = 0, yy = y;
      const b = i => fuku * (1 - ((i + .5) / n * 2 - 1) ** 2);
      for (let i = 0; i < n; i++) kk += 1 / (1 + b(i)); kk /= n;
      for (let i = 0; i < n; i++) { const ww = w * (1 + b(i)) * kk, hh = A / n / ww; R.push([cx - ww / 2, yy, ww, hh]); yy += hh; }
      S.R = R;
      const xl = R[0][0], xr = xl + R[0][2], B = w * fuku * kk, P = new Path2D();
      P.moveTo(xl, y); P.lineTo(xr, y); P.quadraticCurveTo(xr + B, y + h / 2, xr, y + h); P.lineTo(xl, y + h); P.quadraticCurveTo(xl - B, y + h / 2, xl, y); P.closePath();
      g.setTransform(bai, 0, 0, bai, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cw, ch);
      g.save(); g.shadowColor = `rgba(44,32,38,${.34 - .06 * hag})`; g.shadowBlur = 22 * bai; g.shadowOffsetX = 7 * bai; g.shadowOffsetY = 4 * bai; g.fillStyle = KAMI; g.fill(P); g.restore();
      g.save(); g.clip(P);
      if (hag > .003) {
        g.globalAlpha = hag; if (ita) { g.imageSmoothingQuality = 'medium'; g.drawImage(ita, xl - B, y, xr - xl + 2 * B, h); } else { g.fillStyle = '#CDD3D9'; g.fillRect(xl - B, y, xr - xl + 2 * B, h); }
        if (s.akari) { g.globalAlpha = s.akari * hag; g.fillStyle = '#fff'; g.fillRect(xl - B, y, xr - xl + 2 * B, h); }
        const f = (y0, y1, c, al) => { const t = g.createLinearGradient(0, y0, 0, y1); t.addColorStop(0, `rgba(${c},${al})`); t.addColorStop(.35, `rgba(${c},${al * .34})`); t.addColorStop(1, `rgba(${c},0)`); g.globalAlpha = 1; g.fillStyle = t; g.fillRect(xl - B, Math.min(y0, y1), xr - xl + 2 * B, Math.abs(y1 - y0)); };
        f(y, y + h1 * .30, '255,255,255', .5 * hag * utsuri); f(y + h, y + h - h1 * .17, '104,114,125', .24 * hag);
      }
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = s.shizuka ? 'high' : 'medium';
      const e = (im, al) => { if (al < .004) return; g.globalAlpha = al; const hh = im.height / n; R.forEach((r, i) => { const t = Math.round(r[1] * bai) / bai, u = Math.round((r[1] + r[3]) * bai) / bai; g.drawImage(im, 0, i * hh, im.width, hh, r[0], t, r[2], u - t); }); };
      e(usui, usu); e(koi, 1 - .0 * be); e(hori, be); g.globalAlpha = 1;
      // 縁：上は光、下は影。紙のうちは、細い線だけ
      if (hag > .003) {
        g.fillStyle = `rgba(255,251,251,${.98 * hag})`; g.fillRect(xl - B, y, xr - xl + 2 * B, 1.25); g.fillStyle = `rgba(255,255,255,${.5 * hag})`; g.fillRect(xl - B, y + 1.25, xr - xl + 2 * B, 1.1);
        g.fillStyle = `rgba(62,70,80,${.9 * hag})`; g.fillRect(xl - B, y + h - 1.2, xr - xl + 2 * B, 1.2); g.fillStyle = `rgba(255,255,255,${.38 * hag})`; g.fillRect(xl - B, y + h - 2.5, xr - xl + 2 * B, 1.3);
      }
      g.restore();
      const sen = (x0, m, c, z) => { g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + m * B, y + h / 2, x0, y + h); g.strokeStyle = c; g.lineWidth = z; g.stroke(); };
      sen(xl + .7, -1, `rgba(255,255,255,${.9 * hag})`, 1.4); sen(xr - .7, 1, `rgba(74,82,92,${.22 + .5 * hag})`, 1.4); if (hag < 1) sen(xl + .5, -1, `rgba(74,66,72,${.16 * (1 - hag)})`, 1);
      // 床との境：立っている所だけ、細く濃い
      const k = g.createLinearGradient(0, s.yuka, 0, s.yuka + 5); k.addColorStop(0, 'rgba(30,24,28,.62)'); k.addColorStop(1, 'rgba(30,24,28,0)'); g.fillStyle = k; g.fillRect(xl - 2, s.yuka, xr - xl + 6, 5);
    };
    S.menseki = () => (S.R || []).reduce((t, r) => t + r[2] * r[3], 0);
    S.sumi = () => { const c = nuno(200, 280), t = c.getContext('2d', { willReadFrequently: true }), hakaru = im => { t.clearRect(0, 0, 200, 280); t.imageSmoothingQuality = 'high'; t.drawImage(im, 0, 0, 200, 280); const d = t.getImageData(0, 0, 200, 280).data; let a = 0; for (let i = 3; i < d.length; i += 4) a += d[i]; return a / 255 / 56000; }; return koi ? { koi: hakaru(koi), usui: hakaru(usui) } : null; };
    return S;
  };

  // 板ひとつを、そのまま使える部品にする。箱の中に canvas と .ita（.ita-ji に span.j の字）を置く
  // o.bun 中身の文、o.h0 全文のときの高さ、o.yose 'hidari'｜'naka'｜'migi'、o.taru、o.kawatta(p, 字数)
  N.ita = (hako, o = {}) => {
    const ban = hako.querySelector('.ita'), ji = hako.querySelector('.ita-ji'), cv = hako.querySelector('canvas') || hako.insertBefore(Object.assign(D.createElement('canvas'), { className: 'ita-cv' }), hako.firstChild);
    cv.setAttribute('aria-hidden', 'true'); const M = N.ichimai(cv, o), T = { p: 0, M }; let id = 0, G = null, bun = typeof o.bun === 'function' ? o.bun() : o.bun || '';
    const x = w => { const t = G.w1; return G.dx + (o.yose === 'migi' ? t - w : o.yose === 'naka' ? (t - w) / 2 : 0); };
    T.kumu = () => { const b = ban.getBoundingClientRect(), c = cv.getBoundingClientRect(); if (!b.width) return; G = { w1: b.width, h1: b.height, h0: Math.max(b.height * 1.05, (typeof o.h0 === 'function' ? o.h0() : o.h0) || hako.clientHeight), dx: b.left - c.left, yuka: b.bottom - c.top }; M.shikomu({ ...G, moji: N.jiwari(ji, ban), bun }); T.oku(T.p); };
    // p：0＝1行、1＝全文
    T.oku = p => { T.p = p = clamp(0, 1, p); if (!G) return; hako.toggleAttribute('data-nobita', p < .002); M.egaku({ h: G.h1 + (G.h0 - G.h1) * p, x, yuka: G.yuka, shizuka: p < .002, utsuri: p < .002 ? .55 : 1 }); if (o.kawatta) o.kawatta(p, Math.round([...ji.textContent].length + ([...bun].length - [...ji.textContent].length) * p)); };
    T.susumu = (saki, ms = 905) => new Promise(r => { cancelAnimationFrame(id); if (W.KS && !KS.ugoki()) { T.oku(saki); return r(); } const moto = T.p, t0 = performance.now(), h = p => G.h1 + (G.h0 - G.h1) * p; const f = t => { const s = clamp(0, 1, (t - t0) / ms), u = kan(s), a = h(moto), b = h(saki); T.oku(s < 1 ? (a * Math.pow(b / a, u) - G.h1) / (G.h0 - G.h1) : saki); s < 1 ? id = requestAnimationFrame(f) : r(); }; id = requestAnimationFrame(f); });
    T.kaeru = b => { bun = b; T.kumu(); };
    T.kumu(); D.fonts.ready.then(T.kumu); let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(T.kumu, 120); }).observe(hako); return T;
  };

  // つまみ：縦に引く。矢印・Home（全文）・End（1行）・Esc も効く。o.ima() いまの割合、o.oku(p)、o.nagasa() 1まで引く距離、o.hanashita()
  N.tsumami = (el, o) => {
    let y0 = 0, p0 = 0, motsu = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; motsu = true; y0 = e.clientY; p0 = o.ima(); el.setPointerCapture(e.pointerId); o.tsukanda && o.tsukanda(); e.preventDefault(); el.focus({ preventScroll: true }); });
    el.addEventListener('pointermove', e => { if (motsu) o.oku(clamp(0, 1, p0 + (y0 - e.clientY) / o.nagasa())); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { if (!motsu) return; motsu = false; o.hanashita && o.hanashita(); });
    el.addEventListener('keydown', e => { const k = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: .3, PageDown: -.3 }[e.key]; if (k) o.oku(clamp(0, 1, Math.round((o.ima() + k) * 10) / 10)); else if (e.key === 'Home') o.oku(1); else if (e.key === 'End' || e.key === 'Escape') o.oku(0); else return; e.preventDefault(); o.hanashita && o.hanashita(true); });
  };

  // 束：本文の、本当の縮刷。見出し・段落・表・図の場所が、そのまま小さくなる。o.nuku 上から薄くする割合
  N.taba = (cv, moto) => {
    const w = cv.clientWidth, h = cv.clientHeight, r0 = moto.getBoundingClientRect(); if (!w || !h || r0.height < 10) return null;
    const bai = Math.max(1.5, BAI()), g = cv.getContext('2d'), mx = w * .075, hx = (w - 2 * mx) / r0.width, hy = (h - 6) / r0.height; cv.width = w * bai; cv.height = h * bai; g.scale(bai, bai);
    const X = x => mx + (x - r0.left) * hx, Y = y => 3 + (y - r0.top) * hy;
    g.fillStyle = KAMI; g.fillRect(0, 0, w, h); const t = g.createLinearGradient(0, 0, w, 0); t.addColorStop(0, 'rgba(255,255,255,.9)'); t.addColorStop(.5, 'rgba(255,255,255,0)'); t.addColorStop(1, 'rgba(150,158,168,.30)'); g.fillStyle = t; g.fillRect(0, 0, w, h);
    const r = D.createRange(), OYA = 'p,li,dl,table,details,h2,h3,h4,figure';
    for (const e of moto.querySelectorAll('h2,h3,h4,p,li,dt,dd,summary,td,th,figcaption,caption')) {
      if (/^(LI|DD|TD)$/.test(e.tagName) && e.querySelector(OYA)) continue; const dai = /^H[234]$/.test(e.tagName); r.selectNodeContents(e);
      g.fillStyle = dai ? SUMI : 'rgba(28,17,20,.58)'; for (const b of r.getClientRects()) { if (b.width < 2 || b.height < 6) continue; const z = b.height * hy; g.fillRect(X(b.left), Y(b.top) + z * .2, Math.max(.6, b.width * hx), Math.max(dai ? 1.5 : .55, z * (dai ? .66 : .46))); }
    }
    g.fillStyle = 'rgba(28,17,20,.34)'; for (const e of moto.querySelectorAll('tr')) { const b = e.getBoundingClientRect(); if (b.height) g.fillRect(X(b.left), Y(b.bottom), b.width * hx, .5); }
    g.strokeStyle = 'rgba(28,17,20,.55)'; g.lineWidth = .7; for (const e of moto.querySelectorAll('.b-zu, .b-hyou')) { const b = e.getBoundingClientRect(); if (b.height) g.strokeRect(X(b.left), Y(b.top), b.width * hx, b.height * hy); }
    return { r0, hy, basho: y => (y - 3) / hy };                // basho：束の中の高さから、本文の中の高さへ
  };
})();
