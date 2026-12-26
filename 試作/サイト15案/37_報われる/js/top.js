/* 最初の画面の動き。「1」の2倍ほどの幅の黄を、ひと息に「1」まで締める。.t-hero のすぐ後で読む */
(() => {
  'use strict';
  const R = document.documentElement, H = document.querySelector('.t-hero'), E = H && H.querySelector('.t-ichi-e'), P = E && E.querySelector('path'), A = document.querySelector('.a');
  const owaru = () => { R.dataset.t = 'owari'; window.__ready = true; };
  let tomeru; try { tomeru = JSON.parse(localStorage.getItem('ks' + R.dataset.an + ':tomeru')); } catch (e) {}
  if (!P || !A || matchMedia('(prefers-reduced-motion:reduce)').matches || tomeru || scrollY > 40 || location.hash) return owaru();

  // 締まった輪郭と、ゆるんだ輪郭。点の並びは同じ
  const SHIMARI = P.getAttribute('d'), YURUMI = 'M95-1106L125-1106Q165-1106 181.5-1084Q198-1062 198-997L198-311Q198-272 185.5-251Q173-230 150-224L58-200Q-22-180-22-98Q-22-52 4-26Q30 0 85 0L724 0Q779 0 805-26Q831-52 831-98Q831-172 751-199L678-224Q654-232 642-252Q630-272 630-310L630-1328Q630-1437 529-1437Q505-1437 480.5-1430.5Q456-1424 424-1405Q363-1368 307-1349Q251-1330 169-1330L103-1330Q50-1330 19.5-1297.5Q-11-1265-11-1217Q-11-1168 14.5-1137Q40-1106 95-1106Z';
  const yomu = d => [...d.matchAll(/[MLQ]([^MLQZ]*)/g)].map(m => m[1].match(/-?\d+\.?\d*/g).map(Number));
  const ten = [];                                                     // 1点＝[締x, 締y, 緩x, 緩y]。曲がりのきつい所ほど細かく割る
  {
    const a = yomu(SHIMARI), b = yomu(YURUMI);
    const magari = (p, q) => { const d = Math.atan2(q[3] - q[1], q[2] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
    const kyoku = (p, q, u, i) => (1 - u) * (1 - u) * p[i] + 2 * u * (1 - u) * q[i] + u * u * q[i + 2];
    for (let i = 1; i < a.length; i++) {
      const p = a[i - 1].slice(-2), q = b[i - 1].slice(-2), s = a[i], t = b[i];
      if (s.length < 4) { ten.push([...s, ...t]); continue; }
      const n = Math.max(3, Math.ceil(Math.max(magari(p, s), magari(q, t)) / .07));
      for (let k = 1; k <= n; k++) ten.push([kyoku(p, s, k / n, 0), kyoku(p, s, k / n, 1), kyoku(q, t, k / n, 0), kyoku(q, t, k / n, 1)]);
    }
  }
  const N = ten.length, X = new Float64Array(N), Y = new Float64Array(N);

  // 黄の中にある字は、葡萄色の写しを重ねて、同じ縁で切る
  const U = document.createElement('div'), dai = document.createElement('div'), A2 = A.cloneNode(true);
  U.className = 't-utsushi'; dai.className = 't-dai'; dai.innerHTML = H.querySelector('.t-dai').innerHTML; U.append(dai, H.querySelector('.t-shita').cloneNode(true)); A2.classList.add('a-utsushi');
  for (const e of [U, A2]) { e.setAttribute('aria-hidden', 'true'); e.inert = true; }

  let f, ox, oy, r0;                                                  // 字の1単位の長さ、字の原点、はじめのゆるみ（全体で「1」の2倍ほどの幅になる）
  const hakaru = () => {
    const h = H.getBoundingClientRect(), e = E.getBoundingClientRect(); f = e.height / 1456; ox = e.left - h.left - 26 * f; oy = e.bottom - h.top; r0 = e.width * .4;
  };
  const egaku = (r, s, o) => {                                        // r＝縁のゆるみ（画素）、s＝丸さ、o＝帯へのそろい方（1で、まっすぐな帯）
    const g = r / f, z = scrollY, hidari = 198 - g, migi = 630 + g; let d = '', c = '', a = '';
    for (let i = 0; i < N; i++) { const q = ten[i]; X[i] = q[0] + (q[2] - q[0]) * s; Y[i] = q[1] + (q[3] - q[1]) * s; }
    for (let i = 0; i < N; i++) {
      const p = i ? i - 1 : N - 1, n = i < N - 1 ? i + 1 : 0, ax = X[i] - X[p], ay = Y[i] - Y[p], bx = X[n] - X[i], by = Y[n] - Y[i], al = Math.hypot(ax, ay) || 1, bl = Math.hypot(bx, by) || 1, tx = ax / al + bx / bl, ty = ay / al + by / bl, tl = Math.hypot(tx, ty) || 1;
      let x = X[i] - ty / tl * g; x += (Math.min(migi, Math.max(hidari, x)) - x) * o;
      const y = Y[i] + tx / tl * g, m = i ? 'L' : 'M', px = (ox + x * f).toFixed(2), py = oy + y * f;
      d += m + x.toFixed(1) + ' ' + y.toFixed(1); c += m + px + ' ' + py.toFixed(2); if (z) a += m + px + ' ' + (py - z).toFixed(2);
    }
    P.setAttribute('d', d + 'Z'); U.style.clipPath = `path("${c}Z")`; A2.style.clipPath = `path("${z ? a : c}Z")`;
  };

  const NAGASA = .85;                                                 // 締めるのにかける秒数
  let T0 = Infinity;
  const koma = () => {
    const u = Math.max(0, Math.min(1, (performance.now() - T0) / 1000 / NAGASA)), s = 1 - u * u * (3 - 2 * u);
    if (u === 1) { P.setAttribute('d', SHIMARI); H.style.removeProperty('--yori'); U.remove(); A2.remove(); removeEventListener('resize', hakaru); return owaru(); }
    H.style.setProperty('--yori', (4 * s).toFixed(4)); egaku(r0 * s, s, .6 * s); requestAnimationFrame(koma);
  };
  const shimeru = () => document.hidden ? document.addEventListener('visibilitychange', shimeru, { once: true }) : T0 = performance.now() + 150;
  H.append(U); A.after(A2); hakaru(); addEventListener('resize', hakaru); R.dataset.t = 'ugoku'; koma();
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 450))]).then(shimeru);
})();
if (!CSS.supports('word-break', 'auto-phrase')) addEventListener('DOMContentLoaded', () => document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); }));
