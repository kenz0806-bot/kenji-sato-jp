// 題の絵。はじめは、つぶれて読めない1本の黒い行。まん中から上下に押し分けると、2行の題になり、あいだの黄の面に、そばの一文が出る。
// 全体の高さは、はじめから取ってある（下の文は1画素も動かない）
//
//   const e = dai(canvas, { ji: DAI, iro: { sumi, ki } });       // 字の輪郭（hekimen-ji.js の DAI。上の行と下の行）
//   e.resize(幅, 高さ, 1行の高さ, 左の余白, 字の幅)      e.hajimeru(すぐに)      e.tojiru(true / false)      あいだを閉じる・開く
//   e.fureru(x, 広さ)                触れた所のまわりだけ、行が押されて薄くなる。広さ 0 で戻る
//   e.tick(dt)                       進めて描く。まだ動いていれば true
//   e.kata(x)                        x の所の [上の行の上, 上の行の下, 下の行の上, 下の行の下]
import { yomu } from './hekimen.js';

const HOSOI = 13, HAJIMARI = .34, ZURE = .24, OWARI = 1.7, N = 128;      // つぶれた行の高さ、押し分け始める時（秒）、左右へ広がる遅れ、終わり
const ZETA = .86, OMEGA = 10.5, OD = OMEGA * Math.sqrt(1 - ZETA * ZETA), hasami = (v, a, b) => Math.max(a, Math.min(b, v));
const hiraki = s => s <= 0 ? 0 : 1 - Math.exp(-ZETA * OMEGA * s) * (Math.cos(OD * s) + ZETA * OMEGA / OD * Math.sin(OD * s));

export function dai(canvas, o) {
  const ctx = canvas.getContext('2d'), R = o.ji.map(j => yomu(j.ten)), iro = o.iro, Q = [0, 1, 2, 3].map(() => new Float64Array(N + 2)), te = { x: 0, xt: 0, a: 0, at: 0 };
  let W = 0, T = 0, H = 0, G = 0, Y = 0, B = 0, dpr = 1, t = -1, q = 1, qv = 0, qt = 1, kaki = true;

  // x の所の、4本の線
  function sen(x) {
    const u = Math.abs(x - Y - B / 2) / W, p = t > OWARI ? 1 : hiraki(t - HAJIMARI - u * ZURE), more = t > OWARI || t < .06 ? 0 : 8 * hasami((t - .06) / .24, 0, 1) * Math.exp(-.5 * (u / .2) ** 2) * (1 - Math.min(1, p * 3));
    const h = HOSOI + (H - HOSOI) * p + (1 - q) * p * G / 2, g = G * p * q + more, b = Math.min(h * .5, te.a > .05 ? te.a * Math.exp(-.5 * ((x - te.x) / (W * .05 + 46)) ** 2) : 0);
    return [T / 2 - g / 2 - h, T / 2 - g / 2 - b, T / 2 + g / 2 + b, T / 2 + g / 2 + h];
  }
  function narabe() { for (let k = 0; k <= N + 1; k++) { const s = sen(Math.min(W, k * W / N)); for (let i = 0; i < 4; i++) Q[i][k] = s[i]; } }
  const yomi = (a, x) => { const p = hasami(x / W, 0, 1) * N, k = Math.floor(p); return a[k] + (a[k + 1] - a[k]) * (p - k); };

  function egaku() {
    narabe(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, T); ctx.fillStyle = iro.sumi; ctx.beginPath();
    R.forEach((r, j) => {
      const ue = Q[j * 2], st = Q[j * 2 + 1]; let aru = false;
      for (let k = 0; k < r.n; k++) { const x = Y + r.x[k] * B, a = yomi(ue, x), th = yomi(st, x) - a, p = .5 + th * .012, y = a + p + r.v[k] * (th - 2 * p); if (r.f[k]) { if (aru) ctx.closePath(); ctx.moveTo(x, y); aru = true; } else ctx.lineTo(x, y); }
      if (aru) ctx.closePath();
    });
    ctx.fill(); const mx = Q[2][N >> 1] - Q[1][N >> 1]; if (mx < .4 && te.a < .4) return;
    ctx.beginPath(); ctx.moveTo(-60, Q[1][0]); for (let k = 0; k <= N; k++) ctx.lineTo(k * W / N, Q[1][k]); ctx.lineTo(W + 60, Q[1][N]); ctx.lineTo(W + 60, Q[2][N]); for (let k = N; k >= 0; k--) ctx.lineTo(k * W / N, Q[2][k]); ctx.lineTo(-60, Q[2][0]); ctx.closePath();
    ctx.fillStyle = iro.ki; ctx.globalCompositeOperation = 'destination-over'; ctx.fill();                  // 明かりは紙にだけにじむ。字は黒いまま
    const hiro = 10 + 16 * Math.min(1, mx / 40); ctx.strokeStyle = iro.ki; for (let i = 1; i <= 9; i++) { ctx.lineWidth = 2 * hiro * Math.pow(i / 9, 1.35); ctx.globalAlpha = .2 * (1.25 - i / 12); ctx.stroke(); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  return {
    get T() { return T; }, get hajimeta() { return t >= 0; }, get hiraita() { return t > HAJIMARI + .5; },
    resize(w, tt, h, yo, jh) { W = w; T = tt; H = h; Y = yo || 0; B = jh || W - 2 * Y; G = T - 2 * H; dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(W * dpr); canvas.height = Math.round(T * dpr); canvas.style.width = W + 'px'; canvas.style.height = T + 'px'; kaki = true; egaku(); },
    hajimeru(sugu) { if (t < 0) t = sugu ? OWARI + 1 : 0; else if (sugu) t = OWARI + 1; kaki = true; },
    tojiru(b, sugu) { qt = b ? 0 : 1; if (sugu) { q = qt; qv = 0; } kaki = true; },
    fureru(x, a) { if (a) { if (te.a < .5) te.x = x; te.xt = x; } te.at = a; kaki = true; },
    tick(dt) {
      if (!W) return false; let ug = false; if (t >= 0 && t <= OWARI) { t += dt; ug = true; }
      if (q !== qt || qv) { const m = Math.max(1, Math.ceil(dt * 240)), d = dt / m; for (let i = 0; i < m; i++) { qv += (90 * (qt - q) - 18 * qv) * d; q += qv * d; } if (Math.abs(qt - q) < .0006 && Math.abs(qv) < .004) { q = qt; qv = 0; } ug = true; }
      if (te.a > .05 || te.at) { te.a += (te.at - te.a) * Math.min(1, dt * 9); te.x += (te.xt - te.x) * Math.min(1, dt * 14); if (!te.at && te.a < .05) te.a = 0; if (Math.abs(te.at - te.a) > .05 || Math.abs(te.xt - te.x) > .3) ug = true; }
      if (ug || kaki) egaku(); kaki = false; return ug;
    },
    kata: sen, shizuka: () => t > OWARI && q === 1 && te.a < .05,
    zenkou() { const s = sen(W / 2); return (s[1] - s[0]) + (s[2] - s[1]) + (s[3] - s[2]); },
  };
}
