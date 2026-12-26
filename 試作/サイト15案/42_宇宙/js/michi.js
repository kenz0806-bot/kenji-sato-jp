/* 道の計算。時刻から、場所・速さ・日数を出す。見た目は持たない。window.MICHI に入る */
(() => {
  'use strict';
  const TAU = Math.PI * 2, DEG = Math.PI / 180, HI = 864e5;
  const GM = 1.32712440018e11, AU = 149597870.7, A = 1.000001018;   // km^3/s^2、km、天文単位
  const mod = (a, n) => ((a % n) + n) % n;

  // 日付をためすとき：住所の後ろに ?d=2027-03-31 を付けると、その日の、いまの時刻になる
  const shitei = /[?&]d=(\d{4})-(\d\d)-(\d\d)/.exec(location.search), zure = (() => {
    if (!shitei) return 0; const n = Date.now() + 324e5;
    return Date.UTC(+shitei[1], shitei[2] - 1, +shitei[3]) - (n - mod(n, HI));
  })();
  const ima = () => Date.now() + zure;

  // 地球：中心から見た方角（度、北から見て反時計回り）・遠さ・速さ（km/秒）
  const chikyuu = ms => {
    const T = (ms / HI + 2440587.5 + 8e-4 - 2451545) / 36525;
    const L = 280.46646 + T * (36000.76983 + T * 3.032e-4), M = (357.52911 + T * (35999.05029 - T * 1.537e-4)) * DEG;
    const e = 0.016708634 - T * (4.2037e-5 + T * 1.267e-7);
    const C = (1.914602 - T * (4.817e-3 + T * 1.4e-5)) * Math.sin(M) + (0.019993 - 1.01e-4 * T) * Math.sin(2 * M) + 2.89e-4 * Math.sin(3 * M);
    const r = A * (1 - e * e) / (1 + e * Math.cos(M + C * DEG));
    return { kei: mod(L + C + 180, 360), r, e, kin: mod(L - M / DEG + 180, 360), hayasa: Math.sqrt(GM / AU * (2 / r - 1 / A)) };
  };
  // a から b まで（ミリ秒）に進む道のり（km）
  const michinori = (a, b) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / HI)), h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += chikyuu(a + h * (i + .5)).hayasa * h / 1000; return s; };

  // 日本時間の年月日と、その日の0時
  const nihon = ms => { const d = new Date(ms + 324e5); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
  const reiji = (y, m, d) => { const t = new Date(0); t.setUTCFullYear(y, m - 1, d); return t.getTime() - 324e5; };
  const matsujitsu = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const nissuu = (a, b) => Math.round((b - a) / HI);

  // 設立の年月と決算月から、いま何期めか・今期の残りの日数・何周したか
  const ki = (sy, sm, km, ms) => {
    const [y, m, d] = nihon(ms), kyou = reiji(y, m, d), s = sy * 12 + sm - 1, t = y * 12 + m - 1;
    const hajime = s + mod(km - 1 - s, 12), kon = t + mod(km - 1 - t, 12), ey = Math.floor(kon / 12), em = kon % 12 + 1, owari = reiji(ey, em, matsujitsu(ey, em));
    const kara = reiji(sy, sm, 1), hi = nissuu(kara, kyou);
    return { ki: (kon - hajime) / 12 + 1, nokori: nissuu(kyou, owari), owari, kyou, kara, hi, shuu: Math.floor(hi / 365.25636), hajime, kon };
  };

  // 平均の角度 M から、ひらたさ e（0以上1未満）の道の上の角度を解く
  const toku = (M, e) => {
    M = mod(M + Math.PI, TAU) - Math.PI; if (e < 1e-12) return M;
    let E = M + .85 * e * Math.sign(Math.sin(M) || 1);
    for (let i = 0; i < 40; i++) { const s = e * Math.sin(E), f = E - s - M, g = 1 - e * Math.cos(E), d = -5 * f / (g + Math.sqrt(Math.abs(16 * g * g - 20 * f * s))); E += d; if (Math.abs(d) < 1e-13) break; }
    return E;
  };
  const tokuSoto = (M, e) => { let H = Math.asinh(M / e); for (let i = 0; i < 60; i++) { const d = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1); H -= Math.max(-1, Math.min(1, d)); if (Math.abs(d) < 1e-13) break; } return H; };

  // 離した瞬間の場所と速さ（中心が原点、輪の半径が1）から、道の形を決める。mu は引く力、hikari は中心の光の大きさ
  const uchidasu = (x, y, vx, vy, t0, mu, hikari) => {
    let r = Math.hypot(x, y), v2, k;
    for (let i = 0; i < 4; i++) { v2 = vx * vx + vy * vy; k = v2 / 2 - mu / r; if (Math.abs(k) > 1e-5 * mu / r) break; vx *= 1.0001; vy *= 1.0001; }
    const rv = x * vx + y * vy, a = -mu / (2 * k), ex = ((v2 - mu / r) * x - rv * vx) / mu, ey = ((v2 - mu / r) * y - rv * vy) / mu;
    let e = Math.hypot(ex, ey), w = Math.atan2(ey, ex); const s = x * vy - y * vx < 0 ? -1 : 1, tojiru = a > 0;
    if (e < 1e-7) { e = 0; w = Math.atan2(y, x); }
    const n = Math.sqrt(mu / Math.abs(a * a * a)), b = Math.abs(a) * Math.sqrt(Math.abs(1 - e * e)), cw = Math.cos(w), sw = Math.sin(w), q = Math.abs(a) * Math.abs(1 - e);
    const K0 = tojiru ? (e ? Math.atan2(rv / Math.sqrt(mu * a), 1 - r / a) : 0) : Math.asinh(rv / (e * Math.sqrt(-mu * a)));
    const M0 = tojiru ? K0 - e * Math.sin(K0) : e * Math.sinh(K0) - K0;
    const ten = K => { const X = tojiru ? a * (Math.cos(K) - e) : -a * (e - Math.cosh(K)), Y = s * b * (tojiru ? Math.sin(K) : Math.sinh(K)); return [X * cw - Y * sw, X * sw + Y * cw]; };
    const kaku = t => { const M = M0 + n * (t - t0); return tojiru ? toku(M, e) : tokuSoto(M, e); };
    let shurui = tojiru ? 'mawaru' : 'deru', tsuku = Infinity, Kh = 0;
    if (q < hikari && (tojiru || rv < 0)) {
      shurui = 'ochiru'; Kh = tojiru ? -Math.acos(Math.max(-1, Math.min(1, (1 - hikari / a) / e))) : -Math.acosh((1 - hikari / a) / e);
      const Mh = tojiru ? Kh - e * Math.sin(Kh) : e * Math.sinh(Kh) - Kh; tsuku = t0 + (tojiru ? mod(Mh - M0, TAU) : Mh - M0) / n; if (tojiru && K0 > Kh) Kh += TAU;
    }
    return { x, y, vx, vy, t0, a, e, n, s, w, q, K0, Kh, shurui, tojiru, tsuku, shuuki: tojiru ? TAU / n : Infinity, ten, kaku, basho: t => ten(kaku(t)), tooi: K => tojiru ? a * (1 - e * Math.cos(K)) : -a * (e * Math.cosh(K) - 1) };
  };

  window.MICHI = { TAU, DEG, HI, mod, ima, zure, chikyuu, michinori, nihon, reiji, matsujitsu, nissuu, ki, toku, uchidasu, MU: TAU * TAU / 576, HIKARI: .034, tama: [] };
})();
