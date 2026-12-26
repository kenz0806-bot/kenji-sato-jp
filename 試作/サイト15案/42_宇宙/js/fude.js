/* 線と光の筆。加算で重ねる。window.FUDE に入る */
(() => {
  'use strict';
  if (!document.createElement('canvas').getContext('2d')) return;
  const D = document, SHIRO = '#F2F3F5', AO = '#9CC7FF';
  // にじみの版（白と青）。中心が明るく、すぐに落ちる
  const han = rgb => { const c = D.createElement('canvas'), n = c.width = c.height = 128, x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 16; i++) { const u = i / 16; g.addColorStop(u, `rgba(${rgb},${(Math.exp(-u * u * 7.5) * (1 - u) ** 1.4).toFixed(4)})`); } x.fillStyle = g; x.fillRect(0, 0, n, n); return c; };
  const H = { [SHIRO]: han('242,243,245'), [AO]: han('156,199,255') };
  // 画布を用意する。描く細かさは 1.5 倍まで
  const nuno = (oya, cls) => { const c = D.createElement('canvas'); c.className = cls; oya.append(c); const x = c.getContext('2d'); let W = 0, T = 0, d = 1;
    return x && { c, x, awaseru(w, h) { d = Math.min(devicePixelRatio || 1, 1.5); W = w; T = h; const a = Math.round(w * d), b = Math.round(h * d); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } }, fuku() { x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, T); x.globalCompositeOperation = 'lighter'; x.lineCap = 'butt'; x.lineJoin = 'round'; } }; };
  const nijimi = (x, X, Y, r, a, iro = SHIRO) => { if (a <= .002) return; x.globalAlpha = Math.min(1, a); x.drawImage(H[iro], X - r, Y - r, r * 2, r * 2); };
  const ten = (x, X, Y, r, a = 1, iro = SHIRO) => { if (a <= .002) return; x.globalAlpha = Math.min(1, a); x.fillStyle = iro; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  // 1本の線。P は [x, y, x, y, …]
  const sen = (x, P, w, a, iro = SHIRO, kara = 0) => { if (a <= .002 || P.length < 4) return; x.globalAlpha = Math.min(1, a); x.strokeStyle = iro; x.lineWidth = w; x.beginPath(); x.moveTo(P[kara], P[kara + 1]); for (let i = kara + 2; i < P.length; i += 2) x.lineTo(P[i], P[i + 1]); x.stroke(); };
  // 所どころで明るさの変わる線。A は点ごとの明るさ
  const nagare = (x, P, A, w, iro = SHIRO) => { x.strokeStyle = iro; x.lineWidth = w; for (let i = 0, n = A.length - 1; i < n; i++) { const a = (A[i] + A[i + 1]) / 2; if (a <= .004) continue; x.globalAlpha = Math.min(1, a); x.beginPath(); x.moveTo(P[i * 2], P[i * 2 + 1]); x.lineTo(P[i * 2 + 2], P[i * 2 + 3]); x.stroke(); } };
  // 残光：細い線の外に、うすい光を2重に重ねる
  const zankou = (x, P, A, w, b = 1) => { nagare(x, P, A, w); nagare(x, P, A.map(a => a * .17 * b), w * 3.4); nagare(x, P, A.map(a => a * .055 * b), w * 9); };
  window.FUDE = { SHIRO, AO, nuno, nijimi, ten, sen, nagare, zankou };
})();
