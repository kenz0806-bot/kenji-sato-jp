/* ten.js … 点「、」と、すべる文。
   Ten.katachi(v)            点の形（値 → 曲線）。書き出し（kata/ten.mjs）と画面が、同じ計算を使う
   Ten.michi(v)              SVG の d（高さ1000。入り＝左上の角が 0,0）
   Ten.nuru(canvas, v, o)    点を刷る（インクの縁の溜まり・紙の目・押しの影）
   Ten.shizumu(要素, 強さ)   一度だけ沈んで戻る（入りの1点は動かない）
   Ten.obi(要素, o)          文の帯。引く・矢印・点を押す → 重くすべって、点で止まる
   Ten.tokei                 時計は1つだけ。window.__manual が真なら Ten.tokei.susumu(ミリ秒) で手で進める */
(function (g) {
  'use strict';
  const RAD = Math.PI / 180, { sin, cos, max, min, abs, round, hypot, exp, pow, PI } = Math;
  const hasami = (x, a, b) => x < a ? a : x > b ? b : x;

  /* ---------- 形 ----------
     iri 入りの向き／owari 終わりの向き（度。真横0、真下90）、mage 曲がりをどこに寄せるか、
     saki 入りの細さ、hutori 腹の太り、p 太り方、yori 太りを右上へ寄せる量 */
  const KIHON = { iri: 31, owari: 72, mage: 1.6, saki: .028, hutori: .31, p: 1.7, yori: .165 };

  function katachi(v) {
    v = Object.assign({}, KIHON, v);
    // 中心の曲がりを細かく積み、あいだは接線つきでつなぐ（折れ線にすると、曲率がざわつく）
    const M = 96, cx = [0], cy = [0], muki = u => (v.iri + (v.owari - v.iri) * pow(u, v.mage)) * RAD, G = [[.1127016654, 5 / 18], [.5, 4 / 9], [.8872983346, 5 / 18]];
    for (let n = 0; n < M; n++) { let x = 0, y = 0; for (const [t, w] of G) { const a = muki((n + t) / M); x += cos(a) * w; y += sin(a) * w; } cx.push(cx[n] + x / M); cy.push(cy[n] + y / M); }
    const shin = u => {
      const x = hasami(u, 0, 1) * M, k = min(M - 1, x | 0), t = x - k, a = muki(k / M), b = muki((k + 1) / M), t2 = t * t, t3 = t2 * t;
      const A = 2 * t3 - 3 * t2 + 1, B = (t3 - 2 * t2 + t) / M, C = 3 * t2 - 2 * t3, D = (t3 - t2) / M;
      return [A * cx[k] + B * cos(a) + C * cx[k + 1] + D * cos(b), A * cy[k] + B * sin(a) + C * cy[k + 1] + D * sin(b)];
    };
    // 1周を1本の式で。角も継ぎ目も無い
    const ten = th => {
      const u = (1 - cos(th)) / 2, F = v.saki + (v.hutori - v.saki) * pow(u, v.p), a = muki(u), c = shin(u);
      const h = sin(th) * F + v.yori * 4 * u * (1 - u) * v.hutori;
      return [c[0] + sin(a) * h, c[1] - cos(a) * h];
    };
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    for (let n = 0; n < 720; n++) { const q = ten(2 * PI * n / 720); x0 = min(x0, q[0]); y0 = min(y0, q[1]); x1 = max(x1, q[0]); y1 = max(y1, q[1]); }
    const s = 1 / (y1 - y0);
    return { v, haba: (x1 - x0) * s, ten: th => { const q = ten(th); return [(q[0] - x0) * s, (q[1] - y0) * s]; } };
  }

  function michi(v, N = 36) {
    const k = katachi(v), d = 1e-4, D = 2 * PI / N, f = x => String(round(x * 10000) / 10);
    const nod = [...Array(N)].map((_, n) => { const t = n * D, a = k.ten(t - d), b = k.ten(t + d), p = k.ten(t); return [p[0], p[1], (b[0] - a[0]) / (2 * d) * D / 3, (b[1] - a[1]) / (2 * d) * D / 3]; });
    let s = `M${f(nod[0][0])} ${f(nod[0][1])}`;
    nod.forEach((a, n) => { const b = nod[(n + 1) % N]; s += `C${f(a[0] + a[2])} ${f(a[1] + a[3])} ${f(b[0] - b[2])} ${f(b[1] - b[3])} ${f(b[0])} ${f(b[1])}`; });
    return { d: s + 'Z', haba: k.haba, v: k.v };
  }

  /* 高さ y（0〜1）での左の縁・右の縁。文がどこまで入れるかを、曲線そのもので測る */
  function fuchi(v, y) {
    const k = katachi(v), xs = []; let a = k.ten(0);
    for (let n = 1; n <= 720; n++) { const b = k.ten(2 * PI * n / 720); if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); a = b; }
    return xs.length ? [min(...xs), max(...xs)] : null;
  }

  /* ---------- 刷る ---------- */
  let ME = null;                                                   // 紙の目：短い繊維を、向きをばらして漉いた1枚（512の升。端どうしがつながる）
  function me() {
    if (ME) return ME;
    let t = 20260331; const r = () => (t = (t * 1664525 + 1013904223) >>> 0) / 4294967296, W = 512, ara = new Float32Array(W * W);
    for (let i = 0; i < W * W; i++) ara[i] = r() - .5;
    const cv = document.createElement('canvas'); cv.width = cv.height = W; const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, W, W); c.lineCap = 'round';
    for (let k = 0; k < 5200; k++) {
      const x = r() * W, y = r() * W, a = r() * PI, n = 7 + r() * r() * 46, m = (r() - .5) * 1.1, akarui = r() < .5; c.lineWidth = .5 + r() * 1.3; c.strokeStyle = akarui ? `rgba(255,255,255,${.05 + r() * .16})` : `rgba(0,0,0,${.05 + r() * .16})`;
      const dx = cos(a) * n, dy = sin(a) * n, ex = cos(a + m) * n, ey = sin(a + m) * n;
      for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) { const X = x + ox, Y = y + oy; if (X < -60 || Y < -60 || X > W + 60 || Y > W + 60) continue; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + dx * .5, Y + dy * .5, X + (dx + ex) * .5, Y + (dy + ey) * .5); c.stroke(); }
    }
    const d = c.getImageData(0, 0, W, W).data, sen = new Float32Array(W * W); for (let i = 0; i < sen.length; i++) sen[i] = (d[i * 4] - 128) / 64;
    return ME = { ara, sen };
  }
  const iro = s => { const m = /^#(..)(..)(..)$/.exec(s.trim()); if (m) return m.slice(1).map(x => parseInt(x, 16)); const q = /(\d+)\D+(\d+)\D+(\d+)/.exec(s); return q ? q.slice(1, 4).map(Number) : [31, 59, 45]; };

  function bokashi(a, W, H, r) {                                   // 縁からの近さを測るためのぼかし（箱を2回）
    const b = new Float32Array(a.length), n = 2 * r + 1;
    for (let k = 0; k < 2; k++) {
      for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let x = -r; x <= r; x++) s += a[o + hasami(x, 0, W - 1)]; for (let x = 0; x < W; x++) { b[o + x] = s / n; s += a[o + min(W - 1, x + r + 1)] - a[o + max(0, x - r)]; } }
      for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[hasami(y, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[min(H - 1, y + r + 1) * W + x] - b[max(0, y - r) * W + x]; } }
    }
    return a;
  }

  /* 墨の色 o.sumi、紙の色 o.kami、高さ o.takasa（CSS の px）、まわりの余り o.amari。画素の倍率は2まで */
  function nuru(cv, v, o) {
    const dpr = min(2, g.devicePixelRatio || 1), h = o.takasa, am = o.amari ?? 10, k = katachi(v), W = round((h * k.haba + am * 2) * dpr), H = round((h + am * 2) * dpr);
    cv.width = W; cv.height = H; cv.style.width = W / dpr + 'px'; cv.style.height = H / dpr + 'px';
    const c = cv.getContext('2d', { willReadFrequently: true }), p = new Path2D(michi(v).d), sc = h * dpr / 1000;
    c.setTransform(sc, 0, 0, sc, am * dpr, am * dpr); c.fillStyle = '#000'; c.fill(p); c.setTransform(1, 0, 0, 1, 0, 0);
    const im = c.getImageData(0, 0, W, H), d = im.data, A = new Float32Array(W * H); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3] / 255;
    const chika = bokashi(A.slice(), W, H, max(1, round(.55 * dpr))), tooi = bokashi(A.slice(), W, H, max(1, round(1.7 * dpr))), { ara, sen } = me(), S = iro(o.sumi), K = iro(o.kami);
    const akari = K.map(x => min(255, x + 20)), kage = K.map((x, i) => x * .7 + S[i] * .12);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, a = A[i], q = i * 4; if (!a && chika[i] < .004) { d[q + 3] = 0; continue; }
      const nx = chika[y * W + min(W - 1, x + 1)] - chika[y * W + max(0, x - 1)], ny = chika[min(H - 1, y + 1) * W + x] - chika[max(0, y - 1) * W + x];
      const hikari = -(nx * .56 + ny * .83), m = (y & 511) << 9 | (x & 511);   // 左上からの光。負＝左上の壁、正＝右下の壁
      // 面は紙の繊維でごく浅く揺れる。墨の乗りきらない繊維の先が、ところどころ細く抜ける。縁の1〜2px には墨が溜まり、抜けない
      const t = tooi[i], tame = t < .99 ? -9 * (1 - t) * 2 : 0, f = sen[m], g1 = ara[m], mura = f * 5.2 + g1 * 5;
      const nuke = t > .995 ? hasami((f - .46) * 1.5, 0, .34) * (.75 + g1 * .5) : 0;
      const oku = hikari < 0 ? hikari * 34 : hikari * 12, L = hikari > 0 ? akari : kage, e = min(1, abs(hikari) * (hikari > 0 ? 1.9 : .8)) * (1 - a), al = a + e * (1 - a);
      for (let z = 0; z < 3; z++) { const in_ = (S[z] + tame + mura + oku) * (1 - nuke) + K[z] * nuke; d[q + z] = al ? (in_ * a + L[z] * e * (1 - a)) / al : 0; }
      d[q + 3] = al * 255;
    }
    c.putImageData(im, 0, 0); return cv;
  }

  /* ---------- 時計は1つ ---------- */
  const shigoto = new Set(); let mae = 0, raf = 0, tomari = 0;
  const tokei = {
    ireru(f) { shigoto.add(f); if (!raf && !g.__manual) { mae = 0; raf = requestAnimationFrame(koma); } },
    nuku(f) { shigoto.delete(f); },
    tomeru(ms) { tomari = ms; },                                   // その時間だけ、全部の動きを止める
    susumu(ms) { if (tomari > 0) { const z = min(tomari, ms); tomari -= z; ms -= z; if (ms <= 0) return; } for (const f of [...shigoto]) if (f(ms) === false) shigoto.delete(f); },
    ugoiteiru: () => shigoto.size
  };
  function koma(t) { raf = 0; const dt = mae ? min(34, t - mae) : 16; mae = t; if (!document.hidden) tokei.susumu(dt); if (shigoto.size && !g.__manual) raf = requestAnimationFrame(koma); }

  /* ---------- 沈む ----------
     入り（左上の角）を留めて、腹だけがわずかに沈み、少し行きすぎて戻る。長さはいつも 520 */
  const NAGASA = 520;
  const shizumi = t => t < 0 || t > NAGASA ? 0 : t < 70 ? pow(t / 70, .6) : exp(-(t - 70) / 105) * cos((t - 70) / 520 * 2 * PI * 1.18);
  function shizumu(el, tsuyosa = 1) {
    if (!el) return; let t = 0; if (el._shizumu) tokei.nuku(el._shizumu);
    const f = dt => { t += dt; const s = shizumi(t) * tsuyosa; el.style.setProperty('--shizumi', s.toFixed(4)); if (t >= NAGASA) { el.style.setProperty('--shizumi', '0'); el._shizumu = null; return false; } };
    el._shizumu = f; tokei.ireru(f); f(0);
  }

  /* ---------- すべる文 ----------
     o = { kugiri:[字の数,…]（点を置ける所）, hajime（はじめの切れ目の番号）, tate()（真なら縦）, jiku()（軸の座標。要素の左端・上端から px）,
           ana（点の入る間。em）, mae（前半と点のあいだ。em）, tomatta(番号, 強さ)（止まったとき）, hajimaru()（動きだしたとき） }
     返り値 { iku(番号, すぐに), kaeru(要素の中身, {kugiri, hajime}), hakaru(), ban, ji, … }
     文字は1字も変えない。並びも変えない。軸のどちらがわに何字あるかだけが替わる。 */
  function obi(el, o) {
    let ji = [...el.querySelectorAll('i')], K = o.kugiri.slice(), c = [], fs = 16, ana = 0, u = 0, w = 0, ban = o.hajime || 0, moku = ban, hiku = null, ataru = -1, jotai = 'tomaru', saki = 1, tame = 0, saikou = 0, deru = null;
    const tate = () => o.tate ? o.tate() : false, dp = min(3, g.devicePixelRatio || 1);
    function hakaru() {
      el.classList.remove('hakatta'); ji.forEach(x => { x.style.transform = ''; });
      const T = tate(); fs = parseFloat(getComputedStyle(el).fontSize); let s = 0; c = [0];
      ji.forEach(x => { s += T ? fs * (1 - (o.tsumeTate ?? .035)) : x.getBoundingClientRect().width; c.push(s); });
      ana = (T ? o.anaTate || .98 : o.ana || .74) * fs; el.classList.add('hakatta'); u = c[K[ban]]; w = 0; jotai = 'tomaru'; ataru = -1; egaku();
    }
    const chikasa = () => { let d = 1e9; for (const k of K) d = min(d, abs(u - c[k])); return d; };
    function egaku() {
      const T = tate(), d0 = chikasa(), q = hasami(1 - d0 / (fs * .235), 0, 1), m = 1 - pow(1 - q, 2.2), J = o.jiku(), uki = (1 - m) * fs * (o.uki ?? 1) * (T ? .1 + .22 * min(1, d0 / (fs * .9)) : .06 + .12 * min(1, d0 / (fs * .9))),   // すべっている間は、点から離れる側へ浮く（横は上へ、縦は左へ）
        t = ataru, shizuka = jotai === 'tomaru' && t < 0, F = x => shizuka ? String(round(x * dp) / dp) : x.toFixed(2), sukima = (T ? .15 : o.mae ?? .06) * fs;
      ji.forEach((x, k) => {
        const mig = (c[k] + c[k + 1]) / 2 > u; let p = J + c[k] - u + (mig ? ana * m : -sukima * m);
        if (t >= 0) {                                             // 玉突き：止まった字から、外へ順に伝わって静まる
          const d = mig ? k - K[ban] : K[ban] - 1 - k, tt = t - d * 13; if (tt > 0) p -= saki * fs * .05 * exp(-d / 3.2) * exp(-tt / 95) * sin(tt / 165 * 2 * PI);
        }
        x.style.transform = T ? `translate(${F(-uki)}px,${F(p)}px)` : `translate(${F(p)}px,${F(-uki)}px)`;
      });
      o.egaita && o.egaita({ u, c, K, J, ana, fs, m, ban, jotai });
    }
    function kachi(hayasa) {
      u = c[K[moku]]; w = 0; ban = moku; jotai = 'tomaru'; ataru = 0; saki = hayasa < 0 ? -1 : 1;
      o.tomatta && o.tomatta(ban, min(1, .55 + abs(hayasa) / (fs * 40)));
    }
    /* 重い帯：動きだしは鈍く、走って、止まる手前で長く這い、最後の数px は点に吸い込まれて、そこで止まる */
    function koma(dt) {
      let s = dt / 1000;
      if (ataru >= 0) { ataru += dt; if (ataru > 620) ataru = -1; }
      if (deru) { deru.t += dt; const z = min(1, deru.t / 340); el.style.setProperty('--deru', (z * z * z).toFixed(4)); if (z === 1) { const f = deru.f; deru = null; el.style.setProperty('--deru', '0'); f(); } return; }
      while (s > 0) {
        const h = min(s, .004); s -= h;
        if (jotai === 'hiku') { const a = (hiku.u - u) * 210 - w * 24; w += a * h; u += w * h; suikomu(h); }
        else if (jotai === 'suberu') {
          const z = c[K[moku]] - u, k = abs(z), muki = z > 0 ? 1 : -1;
          if (k < fs * .22) { w += muki * fs * 165 * h; const v = u + w * h; if ((c[K[moku]] - v) * z <= 0) { kachi(w); break; } u = v; }
          else { tame = min(1, tame + h / .34); const V = muki * min(saikou, 3.1 * k + fs * .42) * tame * (2 - tame); w += (V - w) * min(1, h * 13); u += w * h; }
        }
      }
      egaku(); if (jotai === 'tomaru' && ataru < 0) { o.shizumatta && o.shizumatta(ban); return false; }
    }
    /* 引いているあいだ：切れ目の近くでは吸いつき、語の途中では押し戻される */
    function suikomu(h) { let b = K[0]; for (const k of K) if (abs(u - c[k]) < abs(u - c[b])) b = k; const z = c[b] - u, r = fs * .85; if (abs(z) < r) w += z * 780 * (1 - abs(z) / r) * h; }
    const hashiru = b => { moku = b; saikou = max(fs * 11.5, abs(c[K[b]] - u) / .62); jotai = 'suberu'; o.hajimaru && o.hajimaru(b); tokei.ireru(koma); };
    function iku(b, sokuza) {
      b = hasami(b, 0, K.length - 1); if (sokuza) { ban = moku = b; u = c[K[b]]; w = 0; ataru = -1; jotai = 'tomaru'; egaku(); o.tomatta && o.tomatta(b, 0); return; }
      if (b === ban && jotai === 'tomaru') { ataru = 0; saki = 1; o.tomatta && o.tomatta(b, .5); tokei.ireru(koma); return; }
      if (jotai !== 'suberu') tame = 0; hashiru(b);
    }
    /* 切れ目の手前（z em）に置いておく。iku で、そこからすべって点で止まる */
    function zurasu(z) { u = c[K[ban]] - z * fs; w = 0; jotai = 'matsu'; ataru = -1; egaku(); }
    /* 文ごと入れ替える：いまの文は左へ出て、次の文が右から来て、点で止まる。naka は <i>1字</i> の並び */
    function kaeru(naka, z, sokuza) {
      const ireru = () => { el.innerHTML = naka; ji = [...el.querySelectorAll('i')]; K = z.kugiri.slice(); ban = moku = z.hajime || 0; hakaru(); if (sokuza) { o.tomatta && o.tomatta(ban, 0); return; } u = c[K[ban]] - (tate() ? innerHeight * .62 : innerWidth * .64); w = 0; tame = .25; egaku(); hashiru(ban); };
      if (sokuza) ireru(); else { o.hajimaru && o.hajimaru(-1); deru = { t: 0, f: ireru }; tokei.ireru(koma); }
    }
    /* 指・マウス。引いた分だけ、重く遅れて付いてくる */
    const xy = e => tate() ? e.clientY : e.clientX;
    el.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || deru) return; hiku = { x: xy(e), u0: u, u, d: 0 }; try { el.setPointerCapture(e.pointerId); } catch (_) { } jotai = 'hiku'; ataru = -1; el.classList.add('hiku'); tokei.ireru(koma); });
    el.addEventListener('pointermove', e => {
      if (!hiku) return; const d = xy(e) - hiku.x; if (hiku.d < 5 && abs(d) >= 5) o.hajimaru && o.hajimaru(-1); hiku.d = max(hiku.d, abs(d)); const a = c[K[0]] - fs * .7, b = c[K[K.length - 1]] + fs * .7; let z = hiku.u0 - d; if (z < a) z = a - (a - z) * .22; if (z > b) z = b + (z - b) * .22; hiku.u = z;
    });
    const hanasu = () => {
      if (!hiku) return; const furi = hiku.d; hiku = null; el.classList.remove('hiku'); tame = 1;
      if (furi < 5) { tame = 0; hashiru(ban < K.length - 1 ? ban + 1 : 0); return; }   // 引かずに押しただけ：次の切れ目へ
      const y = u + w * .16; let b = 0; K.forEach((k, i) => { if (abs(c[k] - y) < abs(c[K[b]] - y)) b = i; }); hashiru(b);
    };
    el.addEventListener('pointerup', hanasu); el.addEventListener('pointercancel', hanasu);
    el.addEventListener('keydown', e => {
      const b = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], m = e.key === 'Home' ? 0 : e.key === 'End' ? K.length - 1 : null;
      if (b) { e.preventDefault(); iku(hasami(moku + b, 0, K.length - 1), o.sokuza && o.sokuza()); } else if (m !== null) { e.preventDefault(); iku(m, o.sokuza && o.sokuza()); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); iku(moku < K.length - 1 ? moku + 1 : 0, o.sokuza && o.sokuza()); }
    });
    hakaru();
    return { iku, kaeru, zurasu, hakaru, el, get ban() { return ban; }, get moku() { return moku; }, get u() { return u; }, get ji() { return ji; }, get c() { return c; }, get fs() { return fs; }, get jotai() { return jotai; }, get kazu() { return K.length; } };
  }

  /* 1行が替わる：いまの文が左へ短く抜け、次の文が右から来て点で止まる（要素は点より右の文だけ） */
  function kawaru(el, naka, sokuza) {
    if (!el) return; if (el._kawaru) tokei.nuku(el._kawaru); if (sokuza) { el.innerHTML = naka; el.style.transform = ''; el.style.opacity = ''; return; }
    let t = 0, ireta = false; const f = dt => {
      t += dt; if (t < 110) { const z = t / 110; el.style.transform = `translateX(${(-13 * z * z).toFixed(2)}px)`; el.style.opacity = (1 - z).toFixed(3); return; }
      if (!ireta) { el.innerHTML = naka; ireta = true; } const z = min(1, (t - 110) / 340), nokori = z < .82 ? 34 * pow(1 - z / .82, 2.2) + 2.2 : z < .9 ? 2.2 * (1 - (z - .82) / .08) : 0;
      el.style.transform = nokori ? `translateX(${nokori.toFixed(2)}px)` : ''; el.style.opacity = min(1, z * 3.2).toFixed(3); if (z === 1) { el.style.opacity = ''; el._kawaru = null; return false; }
    }; el._kawaru = f; tokei.ireru(f);
  }

  g.Ten = { KIHON, katachi, michi, fuchi, nuru, shizumu, shizumi, obi, kawaru, tokei };
})(typeof window !== 'undefined' ? window : globalThis);
