// 壁の絵。左右いっぱいの極太の行が、すきまなく積み重なっている。行と行のあいだを1か所開くと、開いた分だけほかの行が平たくなる
// （全体の高さは変わらない）。文字は輪郭の点から毎回描くので、開いた口の丸みに沿って、字そのものがたわむ。
//
//   import { hekimen } from './hekimen.js';
//   import JI from './hekimen-ji.js';                          // 字の輪郭 [{ bun, haba, ten }]
//   const h = hekimen(canvas, { ji: JI, iro: { sumi, ki, naka, fuchi } });
//   h.resize(幅, 高さ)            大きさが変わったとき。高さは壁の全部の高さで、開け閉めしても変わらない
//   h.hiraku(j, 高さ, x)          j 行目の下を、x の所から左右へ開く（x は左からの px）。前に開いていた所は閉じる
//   h.nozoku(j, 広さ, x)          j 行目の下を、x のまわりだけ少し開く（触れたとき）。広さ 0 で戻る
//   h.hipparu(j, 広さ, x)         引っぱっているとき
//   h.tick(dt)                    進めて描く。まだ動いていれば true
//   h.kata(j)                     j 行目の下の、いまの形 { y 中心, ue[], sita[] }（左から等間隔）
//   h.gyo(j, x)                   j 行目の、いまの { y, h }（x の所。無ければまん中）
//   h.kyou(j, x)                  j 行目の下の行間の、x の所の { ue, sita }
//   h.dispose()
const A = {}; 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.split('').forEach((c, i) => { A[c.charCodeAt(0)] = i; });

// 点の並びを読む。x 0〜1、v 0〜1（行の上〜下）、f 輪郭の始まり
function yomu(ten) {
  const x = [], v = [], f = [];
  for (const q of ten.split('.')) for (let i = 0; i < q.length; i += 5) {
    const a = k => A[q.charCodeAt(i + k)];
    x.push(((a(0) * 64 + a(1)) * 64 + a(2)) / 262143); v.push((a(3) * 64 + a(4)) / 4095 * 1.06 - .03); f.push(i ? 0 : 1);
  }
  return { n: x.length, x: Float32Array.from(x), v: Float32Array.from(v), f: Uint8Array.from(f) };
}

export function hekimen(canvas, o) {
  const ctx = canvas.getContext('2d'), n = o.ji.length, K = 49, iro = { sumi: '#141413', ki: '#f2e780', naka: '#f5ec93', fuchi: '#eadd6d', ...o.iro };
  const R = o.ji.map(j => yomu(j.ten)), F = Float64Array;
  let W = 0, T = 0, dpr = 1, h0 = 0, hm = 0, ochita = true, kaki = true;
  const c = new F(n * K), v = new F(n * K), g = new F(n * K), P = new F(n + 1);
  const a = new F(n), av = new F(n), at = new F(n), X = new F(n), Xt = new F(n), s = new F(n).fill(5), sv = new F(n), st = new F(n).fill(5);   // 行間ごとの、開き・中心・広がり（対数）
  const U = Array.from({ length: n }, () => new F(K + 3)), D = Array.from({ length: n }, () => new F(K + 3));      // 行ごとの上の線と高さ（両端に1つずつ余分）
  const KR = 2600, KF = 22, KX = 5200;                          // 行の硬さ、もとの場所へ戻る力、となりの列との張り
  let aki = -1, akiT = 0;

  const rgba = (h, a) => { const m = parseInt(h.slice(1), 16); return `rgba(${m >> 16},${m >> 8 & 255},${m & 255},${a})`; };
  const TERI = rgba(iro.fuchi, .9);                             // 行のふちに映る、帯の色

  function resize(w, t) {
    const mae = T; W = w; T = t; dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(W * dpr); canvas.height = Math.round(T * dpr); canvas.style.width = W + 'px'; canvas.style.height = T + 'px';
    h0 = T / n; hm = Math.min(h0 * .4, W < 821 ? 17 : 15);
    for (const r of R) { r.i = new Uint8Array(r.n); r.w = new Float32Array(r.n * 4); r.px = new Float32Array(r.n); for (let k = 0; k < r.n; k++) { const q = Math.min(K - 1.0001, r.x[k] * (K - 1)), i = Math.floor(q), u = q - i, u2 = u * u, u3 = u2 * u; r.i[k] = i; r.px[k] = r.x[k] * W; r.w.set([(-u3 + 2 * u2 - u) / 2, (3 * u3 - 5 * u2 + 2) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2], k * 4); } }
    for (let j = 0; j < n; j++) for (let k = 0; k < K; k++) c[j * K + k] = mae ? c[j * K + k] * T / mae : (j + 1) * h0;
    ochita = false; kaki = true; haba(); katachi(); egaku();
  }

  function haba() { for (let j = 0; j < n; j++) { const e = Math.exp(s[j]); for (let k = 0; k < K; k++) { const d = (k / (K - 1) * W - X[j]) / e; g[j * K + k] = a[j] * Math.exp(-.5 * d * d); } } }
  function susumu(dt) {
    const N = Math.max(1, Math.ceil(dt * 480)), q = dt / N; let ug = false;
    for (let m = 0; m < N; m++) {
      for (let j = 0; j < n; j++) {
        const kg = at[j] > 30 ? 95 : 190; av[j] += (kg * (at[j] - a[j]) - 1.5 * Math.sqrt(kg) * av[j]) * q; a[j] = Math.max(0, a[j] + av[j] * q); if (!a[j] && av[j] < 0) av[j] = 0;
        X[j] += (Xt[j] - X[j]) * Math.min(1, q * 16); sv[j] += (70 * (st[j] - s[j]) - 15 * sv[j]) * q; s[j] += sv[j] * q;
      }
      haba();
      for (let k = 0; k < K; k++) {
        let ue = 0; for (let j = 0; j < n; j++) { const i = j * K + k, sita = j < n - 1 ? c[i] - g[i] / 2 : T - g[i]; P[j] = (h0 - hm) / Math.max(.6, sita - ue - hm) - 1; ue = j < n - 1 ? c[i] + g[i] / 2 : T; }
        const l = k ? -1 : 0, r = k < K - 1 ? 1 : 0;
        for (let j = 0; j < n - 1; j++) { const i = j * K + k; v[i] += (KR * (P[j] - P[j + 1]) + KF * ((j + 1) * h0 - c[i]) + KX * (c[i + l] + c[i + r] - 2 * c[i]) - 34 * v[i]) * q; }
      }
      for (let i = 0; i < (n - 1) * K; i++) c[i] += v[i] * q;
      for (let k = 0; k < K; k++) {                              // 行はいちばん平たい高さより低くならない
        let ue = 0; for (let j = 0; j < n - 1; j++) { const i = j * K + k, m = ue + hm * .7 + g[i] / 2; if (c[i] < m) { c[i] = m; if (v[i] < 0) v[i] = 0; } ue = c[i] + g[i] / 2; }
        let sita = T - g[(n - 1) * K + k]; for (let j = n - 2; j >= 0; j--) { const i = j * K + k, m = sita - hm * .7 - g[i] / 2; if (c[i] > m) { c[i] = m; if (v[i] > 0) v[i] = 0; } sita = c[i] - g[i] / 2; }
      }
    }
    for (let i = 0; i < (n - 1) * K && !ug; i++) if (Math.abs(v[i]) > .8) ug = true;
    for (let j = 0; j < n && !ug; j++) if (Math.abs(at[j] - a[j]) > .15 || Math.abs(av[j]) > .8 || a[j] > .5 && (Math.abs(Xt[j] - X[j]) > .5 || Math.abs(st[j] - s[j]) > .02 && at[j] > 0)) ug = true;
    return ug;
  }

  function katachi() {
    for (let k = 0; k < K; k++) { let ue = 0; for (let j = 0; j < n; j++) { const i = j * K + k, sita = j < n - 1 ? c[i] - g[i] / 2 : T - g[i]; U[j][k + 1] = ue; D[j][k + 1] = sita - ue; ue = j < n - 1 ? c[i] + g[i] / 2 : T; } }
    for (let j = 0; j < n; j++) for (const q of [U[j], D[j]]) { q[0] = 2 * q[1] - q[2]; q[K + 1] = 2 * q[K] - q[K - 1]; q[K + 2] = q[K + 1]; }
  }
  const tate = (q, x) => { const p = Math.max(0, Math.min(K - 1.0001, x / W * (K - 1))), i = Math.floor(p), u = p - i, u2 = u * u, u3 = u2 * u; return ((-u3 + 2 * u2 - u) * q[i] + (3 * u3 - 5 * u2 + 2) * q[i + 1] + (-3 * u3 + 4 * u2 + u) * q[i + 2] + (u3 - u2) * q[i + 3]) / 2; };

  // いまの線のまわりへ、だんだん薄く
  function niji(c, hiro, kosa) { ctx.strokeStyle = c; for (let i = 1; i <= 9; i++) { ctx.lineWidth = 2 * hiro * Math.pow(i / 9, 1.35); ctx.globalAlpha = kosa * (1.25 - i / 12); ctx.stroke(); } ctx.globalAlpha = 1; }
  // 行間の帯。形のとおりに塗り、明かりがまわりへにじむ
  function obi(j) {
    const N = 72, sita = j < n - 1 ? U[j + 1] : null, ys = x => sita ? tate(sita, x) : T + 60; let y0 = 1e9, y1 = -1e9, mx = 0; ctx.beginPath(); ctx.moveTo(-60, tate(U[j], 0) + tate(D[j], 0));
    for (let k = 0; k <= N; k++) { const x = W * k / N, u = tate(U[j], x) + tate(D[j], x), z = sita ? tate(sita, x) : T; if (u < y0) y0 = u; if (z > y1) y1 = z; if (z - u > mx) mx = z - u; ctx.lineTo(x, u); }
    ctx.lineTo(W + 60, tate(U[j], W) + tate(D[j], W)); ctx.lineTo(W + 60, ys(W)); for (let k = N; k >= 0; k--) ctx.lineTo(W * k / N, ys(W * k / N)); ctx.lineTo(-60, ys(0)); ctx.closePath();
    const t = Math.min(1, mx / 26), m = ctx.createLinearGradient(0, y0, 0, y1), f = Math.min(.5, 7 / Math.max(1, y1 - y0)); m.addColorStop(0, iro.fuchi); m.addColorStop(f, iro.ki); m.addColorStop(.5, iro.naka); m.addColorStop(1 - f, iro.ki); m.addColorStop(1, iro.fuchi); ctx.fillStyle = m;
    ctx.globalCompositeOperation = 'source-atop'; niji(TERI, 5 + 10 * t, .15); ctx.fill();
    ctx.globalCompositeOperation = 'destination-over'; ctx.fill(); niji(iro.ki, 12 + 13 * t, .2);
  }

  function egaku() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, T); ctx.fillStyle = iro.sumi; ctx.beginPath();
    for (let j = 0; j < n; j++) {
      const r = R[j], u = U[j], d = D[j], w = r.w; let owari = false;
      for (let k = 0, m = 0; k < r.n; k++, m += 4) {
        const i = r.i[k], w0 = w[m], w1 = w[m + 1], w2 = w[m + 2], w3 = w[m + 3];
        const ue = w0 * u[i] + w1 * u[i + 1] + w2 * u[i + 2] + w3 * u[i + 3], th = w0 * d[i] + w1 * d[i + 1] + w2 * d[i + 2] + w3 * d[i + 3], p = .7 + th * .014, y = ue + p + r.v[k] * (th - 2 * p);
        if (r.f[k]) { if (owari) ctx.closePath(); ctx.moveTo(r.px[k], y); owari = true; } else ctx.lineTo(r.px[k], y);
      }
      if (owari) ctx.closePath();
    }
    ctx.fill();
    for (let j = 0; j < n; j++) if (a[j] > .25) obi(j);
    ctx.globalCompositeOperation = 'source-over';
  }

  function hirogeru(j, x) { const k = a[j] < 1.5; if (x !== undefined) { Xt[j] = x; if (k) X[j] = x; } if (k) { s[j] = Math.log(70); sv[j] = 0; } }
  const api = {
    get aki() { return aki; }, get T() { return T; }, n,
    resize,
    hiraku(j, takasa, x, hayai) {
      for (let i = 0; i < n; i++) if (i !== j && at[i] > 0) { at[i] = 0; st[i] = Math.log(W * .3); }
      aki = j; if (j < 0) { ochita = false; return; } hirogeru(j, x); at[j] = akiT = takasa; st[j] = Math.log(W * 9); ochita = false;
      if (hayai) { a[j] = takasa; s[j] = st[j]; for (let i = 0; i < n; i++) if (i !== j) a[i] = 0; av.fill(0); }
    },
    nozoku(j, hiro, x) { for (let i = 0; i < n; i++) { if (i === aki) continue; if (i === j && hiro > 0) { hirogeru(i, x); at[i] = hiro; st[i] = Math.log(Math.max(80, W * .055 + hiro * 4.5)); } else if (at[i]) at[i] = 0; } ochita = false; },
    hipparu(j, hiro, x) { hirogeru(j, x); if (aki >= 0 && aki !== j) at[aki] = Math.max(0, akiT - hiro * 1.1); at[j] = hiro; st[j] = Math.log(W * .16 + hiro * 7); ochita = false; },
    narasu() { if (W) { susumu(0); katachi(); egaku(); } },    // 絵を変えずに、計算と描画を1回通す
    ochitsuku() { for (let i = 0; i < 500 && susumu(1 / 60); i++); ochita = true; kaki = true; },
    tick(dt) { if (!W || ochita && !kaki) return false; const ug = ochita ? false : susumu(dt); if (!ug) { ochita = true; haba(); } katachi(); egaku(); kaki = false; return ug; },
    kata(j, N = 24) { const ue = [], sita = []; for (let k = 0; k <= N; k++) { const x = W * k / N, y = tate(U[j], x) + tate(D[j], x); ue.push(y); sita.push(j < n - 1 ? tate(U[j + 1], x) : T); } const x = X[j] || W / 2, y0 = tate(U[j], x) + tate(D[j], x), y1 = j < n - 1 ? tate(U[j + 1], x) : T; return { a: a[j], y: (y0 + y1) / 2, ue, sita, taira: Math.exp(s[j]) > W * 5 }; },
    kyou(j, x) { return { ue: tate(U[j], x) + tate(D[j], x), sita: j < n - 1 ? tate(U[j + 1], x) : T }; },
    gyo(j, x = W / 2) { return { y: tate(U[j], x), h: tate(D[j], x) }; },
    zenkou() { let s = 0; for (let j = 0; j < n; j++) s += D[j][25] + g[j * K + 24]; return s; },       // 行の高さと行間の合計（いつも T と同じ）
    dispose() { canvas.width = canvas.height = 1; ochita = true; },
  };
  return api;
}
