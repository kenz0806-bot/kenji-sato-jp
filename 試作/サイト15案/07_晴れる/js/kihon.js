/* 全ページの動き。
   前半＝窓を描く部品（window.MADO：omado 大きな窓、komado 小さな窓、koshi 格子窓、sen 指の線の図）
   後半＝頭・メニュー・読み進み・目次・開閉・入力欄。使い方は kata/kimari.md */
(function () {
  'use strict';
  const d = document, html = d.documentElement, KS = window.KS;
  const $ = (s, o) => (o || d).querySelector(s), $$ = (s, o) => [...(o || d).querySelectorAll(s)];
  const TOP = html.dataset.p === 'index', SHURUI = html.dataset.shurui;
  const TOKEI = { modoru: 90, nuguu: .6, kumoru: .5, shitatari: 30 }; // 秒
  const hasamu = (v, a, b) => Math.min(b, Math.max(a, v)), naka = (a, b, t) => a + (b - a) * t, nada = t => t * t * (3 - 2 * t);
  const ran = s => () => (s = s * 16807 % 2147483647) / 2147483647; // いつも同じでたらめ
  const tane = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) % 2147483629; return h + 11; };
  const ugoki = () => KS.ugoki();
  const E = (t, o, ...c) => { const e = d.createElement(t); for (const k in o) e[k] = o[k]; e.append(...c); return e; };

  /* ── 小さな窓の絵（2次元） ── */
  let keshiki = null, tsubu = null, yama = null, gara = null, yamaMachi = null;
  const yomu = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const eJunbi = Promise.all([yomu('img/keshiki.webp'), yomu('img/tsubu.webp')]).then(([a, b]) => { keshiki = a; tsubu = b; mados.forEach(w => w.yogore()); });
  const yamaYomu = () => yamaMachi || (yamaMachi = yomu('img/yama.webp').then(i => { yama = i; mados.forEach(w => w.yogore()); }));

  // 景色：絵の中のどこを見るか。n＝0 入道雲・1 山並み・2 雲の上・3 青、または 'i/n'（終わりの空を n 枚の窓に分けた i 番目）
  function kei(n, hi) {
    if (typeof n === 'string' && n.includes('/')) {
      if (!yama) { yamaYomu(); return null; } const [i, z] = n.split('/').map(Number), w = Math.min(1440 / z, 640), h = Math.min(w / hi, 560), x = (1440 - w) * (z > 1 ? i / (z - 1) : .7);
      return { img: yama, x, y: hasamu(560 - h * .5, 0, 900 - h), w, h };
    }
    if (!keshiki) return null; const k = 4 / 3, w = hi > k ? 360 : 270 * hi, h = hi > k ? 360 / hi : 270;
    return { img: keshiki, x: 360 * (n % 4) + (360 - w) * .5, y: (270 - h) * .5, w, h };
  }
  // にじんだ景色：ごく小さく写してから引きのばす
  const bokeN = new Map();
  function boke(v) {
    const k = [v.img.src, v.x | 0, v.y | 0, v.w | 0].join(); let c = bokeN.get(k); if (c) return c;
    c = d.createElement('canvas'); c.width = 12; c.height = 9; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(v.img, v.x, v.y, v.w, v.h, 0, 0, 12, 9); bokeN.set(k, c); return c;
  }
  // くもったガラス：にじんだ景色＋白い息＋水の粒
  function kumori(c, W, H, k, v, a) {
    c.save(); c.globalAlpha = a; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(boke(v), 1, 1, 10, 7, 0, 0, W, H);
    c.fillStyle = 'rgba(219,228,235,.70)'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, W * .25, H); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(108,132,156,.20)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (tsubu) { gara = gara || c.createPattern(tsubu, 'repeat'); gara.setTransform(new DOMMatrix().scale(k * .5)); c.fillStyle = gara; c.fillRect(0, 0, W, H); }
    c.restore();
  }
  // 手のひらの道筋：右へ左へ3度。点＝[x, y, 半径, 進み0〜1]
  const MICHI = [[.03, .17], [.93, .15], [.97, .34], [.93, .49], [.06, .52], [.02, .70], [.06, .84], [.95, .83]], michiN = new Map();
  function michi(W, H, t) {
    const key = (W | 0) + ',' + (H | 0) + ',' + t % 97, aru = michiN.get(key); if (aru) return aru;
    const R = H * .212, p = MICHI.map(([x, y]) => [x * W, y * H]), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const S = L[L.length - 1], n = Math.ceil(S / Math.max(1.2, R * .2)), o = [], a = t % 97;
    for (let i = 0, j = 1; i <= n; i++) { const s = i / n * S; while (j < p.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / (L[j] - L[j - 1]); o.push([naka(p[j - 1][0], p[j][0], f), naka(p[j - 1][1], p[j][1], f), R * (1 + .06 * Math.sin(i * .11 + a) + .035 * Math.sin(i * .27 + a * 2.3) + .02 * Math.sin(i * .71 + a)), i / n]); }
    michiN.set(key, o); return o;
  }
  // ぬぐった跡：P＝澄んだ所の形、T＝縁の下に残る粒 [x, y, 半径, 流れた長さ]
  function ato(W, H, k, s, te = []) {
    const M = michi(W, H, s.tane), P = new Path2D(), T = [], q = ran(s.tane % 9973 + 5); let n = 0;
    for (; n < M.length && s.hare > 0 && M[n][3] <= s.hare; n++) { const [x, y, r] = M[n]; P.moveTo(x + r, y); P.arc(x, y, r, 0, 6.2832); }
    for (const [x, y, r] of te) { P.moveTo(x + r, y); P.arc(x, y, r, 0, 6.2832); }
    for (let i = 2; i < M.length; i += 3) { const [x, y, r] = M[i], a = q(), b = q(), e = q(); if (i >= n || a > .62) continue; const bx = x, by = y + r * .99; let soto = by < H - 2 * k; for (let j = 0; j < n && soto; j++) if ((M[j][0] - bx) ** 2 + (M[j][1] - by) ** 2 < (M[j][2] * .965) ** 2) soto = false; if (soto) T.push([bx, by, k * (.7 + 1.9 * b * b) * Math.min(1.5, H / k / 90 + .55), e > .72 && H > 90 * k ? H * (.05 + .2 * b) : 0]); }
    for (const [x, y, r, l] of T) if (l) P.rect(x - r * .55, y, r * 1.1, l);
    return { P, T };
  }
  const fuchi = (c, P, k) => { c.save(); c.translate(0, 1.5 * k); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(P); c.restore(); };      // 下の縁の、水の厚み
  function tsubuKaku(c, T) { for (const [x, y, r, l] of T) { const yy = y + l; c.fillStyle = 'rgba(26,68,120,.62)'; c.beginPath(); c.ellipse(x, yy, r, r * 1.14, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, yy + r * .45, r * .6, r * .42, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x - r * .32, yy - r * .42, r * .24, 0, 7); c.fill(); } }
  // 1枚の窓を描く。s＝{hare 澄み具合0〜1, usu 戻ってきたくもり0〜1, tane, zenbu 角まで澄ますか}
  function madoKaku(c, X, Y, W, H, k, v, s) {
    c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip(); c.translate(X, Y);
    const zen = s.zenbu && s.hare >= 1; if (!zen || s.usu > 0) kumori(c, W, H, k, v, 1);
    if (s.hare > 0) {
      const { P, T } = zen ? { T: [] } : ato(W, H, k, s); c.globalAlpha = 1 - s.usu; if (P) fuchi(c, P, k);
      c.save(); if (P) c.clip(P); c.globalAlpha = 1 - s.usu; c.drawImage(v.img, v.x, v.y, v.w, v.h, 0, 0, W, H);
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
      tsubuKaku(c, T); c.globalAlpha = 1;
    }
    // 桟の影：上と左が、すこし暗い
    const f = Math.min(9 * k, H * .14); let g = c.createLinearGradient(0, 0, 0, f); g.addColorStop(0, 'rgba(18,38,60,.34)'); g.addColorStop(1, 'rgba(18,38,60,0)'); c.fillStyle = g; c.fillRect(0, 0, W, f);
    g = c.createLinearGradient(0, 0, f * .7, 0); g.addColorStop(0, 'rgba(18,38,60,.22)'); g.addColorStop(1, 'rgba(18,38,60,0)'); c.fillStyle = g; c.fillRect(0, 0, f * .7, H);
    c.restore();
  }

  /* 窓の台帳と、1本のコマ送り */
  const mados = new Set(), ugoku = new Set(); // ugoku：いま動いている窓
  const oo = new Set(); let machi = [], machiT = 0, mawaru = 0, neru = 0, yasumi = 0, mae = 0, jitsu = 0; // jitsu：前のコマからの本当の秒　 oo：大きな窓　machi：順にぬぐわれるのを待つ窓　yasumi：次のコマまで休む秒
  const joutai = (t, zenbu) => ({ hare: 0, nerai: 0, usu: 0, iki: 0, toki: 0, tane: t, zenbu: !!zenbu });
  // 1枚の進みを dt 秒だけ進める。変わったら true
  function susumu(s, dt, modoru) {
    if (s.iki) { s.usu = Math.min(1, s.usu + dt / TOKEI.kumoru); if (s.usu >= 1) { s.hare = s.usu = s.iki = 0; } return true; }
    if (s.hare < s.nerai) { s.hare = Math.min(s.nerai, s.hare + dt / (s.byou || TOKEI.nuguu) * (.35 + 1.3 * (1 - s.hare / Math.max(.01, s.nerai)))); s.toki = 0; return true; }
    if (s.hare > s.nerai) { s.hare = s.nerai; return true; }
    return false;
  }
  function okosu() { clearTimeout(neru); neru = 0; if (!mawaru && !(window.__manual && !TOP) && !d.hidden) { mae = 0; mawaru = requestAnimationFrame(loop); } }
  function koma(dt, egaku = true) {
    machiT -= dt; if (machi.length && machiT <= 0) { const w = machi.shift(); machiT = .18; if (w.mieru) w.hareru(); else w.matta = false; }
    for (const w of [...ugoku]) if (!w.susumeru(dt)) ugoku.delete(w);
    for (const w of oo) w.susumeru(dt, egaku);
  }
  function loop(t) {
    mawaru = 0; jitsu = mae ? (t - mae) / 1000 : 1 / 60; const dt = Math.min(.1 + yasumi, jitsu); mae = t; koma(dt); yasumi = 0; if (d.hidden) return;
    if (!ugoku.size && !machi.length) { const L = ugoki() ? [...oo].filter(w => w.mieru) : []; if (!L.length) return; yasumi = Math.min(...L.map(w => w.yasumu())); }
    if (yasumi > .03) neru = setTimeout(() => { neru = 0; mawaru = requestAnimationFrame(loop); }, yasumi * 1000); else mawaru = requestAnimationFrame(loop);
  }
  d.addEventListener('visibilitychange', okosu);
  // 戻るくもり：90秒かけて、ゆっくり。見えている窓だけ、1秒に1度描きなおす
  setInterval(() => { if (d.hidden || window.__manual) return; for (const w of mados) if (w.mieru && w.modosu) w.modosu(1); }, 1000);
  const mihari = new IntersectionObserver(L => L.forEach(e => { const w = e.target._mado; if (w) { w.mieru = e.isIntersecting; if (w.mieru) w.miete(); } }), { rootMargin: '80px 0px' });
  const nakahodo = new IntersectionObserver(L => L.forEach(e => { const w = e.target._mado; if (e.isIntersecting && w && !w.matta) { w.matta = true; machi.push(w); okosu(); } }), { rootMargin: '-14% 0px -18%' });
  const nobichijimi = new ResizeObserver(L => L.forEach(e => { const w = e.target._mado; if (w) w.yogore(true); }));
  // 大きな窓が画面へ戻ったら、見ていない間に過ぎた時間だけ、くもりを進めてから動かす
  const kaette = new IntersectionObserver(L => L.forEach(e => { const w = e.target._omado, t = performance.now(); if (!e.isIntersecting) { w.kieta = t; return; } if (w.kieta) w.m.susumeru(Math.min(TOKEI.modoru, (t - w.kieta) / 1000)); w.kieta = 0; w.mieru = true; okosu(); }));
  function haru(host) { const cv = E('canvas'); cv.setAttribute('aria-hidden', 'true'); host.prepend(cv); return cv; }
  const bai = () => Math.min(2, window.devicePixelRatio || 1);

  /* 小さな窓 */
  // MADO.komado(要素, {kei:0〜3|'i/n', modoru:秒（0で戻らない）, zenbu, jidou:見えたら自分で澄む})
  function komado(el, o = {}) {
    if (el._mado) return el._mado;
    const cv = haru(el), c = cv.getContext('2d'), D = el.dataset, kn = o.kei ?? (D.kei !== undefined ? (/\//.test(D.kei) ? D.kei : +D.kei) : mados.size % 4);
    const s = joutai(tane((D.p || '') + mados.size), o.zenbu), modoru = o.modoru ?? (D.modoru !== undefined ? +D.modoru : TOKEI.modoru); let kitanai = true, W = 0, H = 0;
    const w = {
      el, s, mieru: false, matta: false,
      kaku() { const k = bai(), a = Math.round(el.clientWidth * k), b = Math.round(el.clientHeight * k); if (!a || !b) return; if (a !== W || b !== H) { cv.width = W = a; cv.height = H = b; } const v = kei(kn, a / b); if (!v) return; kitanai = false; madoKaku(c, 0, 0, a, b, k, v, s); },
      yogore() { kitanai = true; if (w.mieru) w.kaku(); }, miete() { if (kitanai) w.kaku(); },
      susumeru(dt) { const y = susumu(s, dt); if (y) { if (w.mieru) w.kaku(); else kitanai = true; } el.classList.toggle('hareta', s.hare >= 1 && !s.iki); return y; },
      // 途中まで澄ます（読み進みなど）。sugu＝動かさずに
      made(v, sugu) { s.iki = 0; s.usu = 0; s.nerai = hasamu(v, 0, 1); if (sugu || !ugoki()) { s.hare = s.nerai; w.yogore(); el.classList.toggle('hareta', s.hare >= 1); } else { ugoku.add(w); okosu(); } },
      hareru(sugu) { w.made(1, sugu); }, kumoru(sugu) { s.nerai = 0; if (sugu || !ugoki()) { s.hare = s.usu = s.iki = 0; w.yogore(); el.classList.remove('hareta'); } else if (s.hare > 0) { s.iki = 1; ugoku.add(w); okosu(); } w.matta = false; },
      modosu(t) { if (!modoru || s.hare < 1 || s.iki || !ugoki()) return; s.usu += t / modoru; if (s.usu >= 1) { s.hare = s.nerai = s.usu = 0; w.matta = false; el.classList.remove('hareta'); } w.kaku(); }
    };
    el._mado = w; mados.add(w); mihari.observe(el); nobichijimi.observe(el); if (o.jidou || D.jidou !== undefined) nakahodo.observe(el);
    return w;
  }

  /* 格子窓：1つの景色を、桟で分けた何枚かで見る */
  // MADO.koshi(要素, 升目の配列（子の要素）か [列, 行], {sukima, e:'sora' 青空だけ|'yama' 雲と山並み, zenbu})
  function koshi(host, masu, o = {}) {
    if (host._mado) return host._mado;
    const cv = haru(host), c = cv.getContext('2d'), retsu = !Array.isArray(masu) || typeof masu[0] === 'number' ? masu : null, n = retsu ? retsu[0] * retsu[1] : masu.length, S = Array.from({ length: n }, (_, i) => joutai(tane('k' + i) + i * 977, o.zenbu)); let kitanai = true;
    const hako = i => {
      if (!retsu) { const e = masu[i]; return [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]; }
      const [a, b] = o.kumi ? o.kumi() : retsu, g = o.sukima ?? 8, w = (host.clientWidth - g * (a - 1)) / a, h = (host.clientHeight - g * (b - 1)) / b; return [i % a * (w + g), Math.floor(i / a) * (h + g), w, h];
    };
    const w = {
      el: host, S, mieru: false, hako, n,
      kaku(dake) {
        const k = bai(), W = Math.round(host.clientWidth * k), H = Math.round(host.clientHeight * k); if (!W || !H) return; if (!yama) { yamaYomu(); return; }
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; dake = null; }
        const Z = o.e === 'sora' ? [40, 60, 640, 430] : [0, 0, 1440, 900], hi = W / H, zw = Math.min(Z[2], Z[3] * hi), zh = zw / hi, zx = Z[0] + (Z[2] - zw) * .6, zy = Z[1] + (Z[3] - zh) * (o.e === 'sora' ? .5 : .8), q = zw / W;
        for (let i = 0; i < n; i++) { if (dake && !dake.has(i)) continue; const [x, y, a, b] = hako(i).map(v => Math.round(v * k)); madoKaku(c, x, y, a, b, k, { img: yama, x: zx + x * q, y: zy + y * q, w: a * q, h: b * q }, S[i]); }
        kitanai = false; host.classList.add('koshi-e');
      },
      yogore() { kitanai = true; if (w.mieru) w.kaku(); }, miete() { if (kitanai) w.kaku(); },
      susumeru(dt) { const y = new Set(); S.forEach((s, i) => { if (susumu(s, dt)) y.add(i); if (!retsu) masu[i].classList.toggle('hareta', s.hare > .62 && !s.iki); }); if (y.size) { if (w.mieru) w.kaku(y); else kitanai = true; } return y.size > 0; },
      hareru(i, sugu) { const s = S[i]; if (!s || s.nerai === 1 && !s.iki) return; s.iki = s.usu = 0; s.nerai = 1; if (sugu || !ugoki()) { s.hare = 1; if (!retsu) masu[i].classList.add('hareta'); w.yogore(); } else { ugoku.add(w); okosu(); } },
      kumoru(i, sugu) { const s = S[i]; if (!s || s.nerai === 0) return; s.nerai = 0; if (sugu || !ugoki()) { s.hare = s.usu = s.iki = 0; if (!retsu) masu[i].classList.remove('hareta'); w.yogore(); } else if (s.hare > 0) { s.iki = 1; ugoku.add(w); okosu(); } },
      yameru() { mihari.unobserve(host); nobichijimi.unobserve(host); mados.delete(w); ugoku.delete(w); cv.remove(); host.classList.remove('koshi-e'); delete host._mado; if (!retsu) masu.forEach(e => e.classList.remove('hareta')); }
    };
    host._mado = w; mados.add(w); mihari.observe(host); nobichijimi.observe(host); return w;
  }

  /* ── 大きな窓（WebGL2。mado.js） ── */
  // くもりの質。akarui＝下層の頭（明るいくもり）、kiri＝ぬぐってもすぐ戻る霧、aki＝開いた窓（ガラスなし）
  const KUMORI = {
    akarui: { iro: [.89, .925, .955], kusumi: .62, hikari: .27, chiri: .81, kime: .17, tama: 1.15, koi: .985, usui: .03, ato: 1, fuka: .17, mura: .15 },
    kiri: { iro: [.95, .962, .97], kusumi: .80, hikari: .16, chiri: .92, kime: .10, tama: .9, koi: 1, usui: .4, ato: 0, fuka: 0, modoru: 1.6, mura: .10 },
    aki: { na: 0, kumori: 0, fuka: .24, kasumi: .8 }
  };
  // 窓の向こう。ページの名前で決まる：雲の上／山並み／雲の寄りの違い
  const MUKOU = { 'ipo-preparation': 'unkai', 'ipo-audit-prep': 'unkai', 'ipo-internal-control': 'unkai', 'jsox-ipo': 'yama', 'jsox-guide': 'yama', 'jsox-outsourcing': 'yama', 'internal-audit': 'yama', 'fraud-investigation': 'yama' };
  function mukou(na, sp, hi, kata) { // hi：窓の高さ ÷ 画面の高さ。見せ場（雲の頭・地平・雲の海）が、題の下の、ぬぐう所に来るように切り取る
    const q = ran(tane(na)), x = q() - .5, k = kata === 'aki' ? 'aki' : MUKOU[na] || 'kumo', yori = k === 'aki' ? 1.3 : 1.02, dv = 1 / yori, du = dv * innerWidth / innerHeight / 1.6;
    const kiru = (y, doko) => (y - dv * hi * doko) / (1 - dv), yoko = g => .525 + du * (.5 - g);
    if (k === 'unkai') return { umi: 'umi.webp', ue: 1, mie: [.5, 0, yori], umitaka: .655 - hi * (.76 + x * .06) };
    if (k === 'aki') return { mie: [yoko(sp ? .66 : .77), kiru(.52, sp ? .93 : .66), yori] };
    if (k === 'yama') return { mie: [yoko((sp ? .7 : .74) + x * .3), kiru(.795, sp ? .94 : .87), yori], kasumi: .6, fuka: sp ? .46 : .32 };
    return { mie: [yoko((sp ? .66 : .72) + x * .3), kiru(.50 + x * .04, .84), yori] };
  }
  const kyousei = matchMedia('(forced-colors:active)').matches; // 強制の配色
  const itsu = t => `rgb(255,${Math.round(255 * (1 - t))},0)`;
  // 字のある所だけの枠（箱の幅は拾わない）
  function jiWaku(el) { const w = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = d.createRange(), L = []; for (let n; (n = w.nextNode());) if (n.data.trim() && !n.parentElement.closest('.vh')) { g.selectNodeContents(n); L.push(...g.getClientRects()); } return L; }
  // 頁に組んだ字の位置のまま、指の太さで窓に書く
  function nazoru(el, host, futoi) {
    const o = host.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize), ji = [], w = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = d.createRange();
    for (let n; (n = w.nextNode());) { if (n.parentElement.closest('.vh,.nugui-fuda')) continue; for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; g.setStart(n, i); g.setEnd(n, i + 1); const r = [...g.getClientRects()].pop() || g.getBoundingClientRect(); ji.push([n.data[i], r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]); } }
    const f = futoi || (fs < 120 ? .057 + hasamu(fs - 50, 0, 70) * .00022 : .099 - .00022 * Math.min(fs, 200));      // 小さい字ほど細く（画数の多い字がつぶれない）
    const kaku = (c, iro) => ji.forEach(([t, x, y], i) => { let q = iro; if (!q) { q = c.createLinearGradient(x - fs * .5, 0, x + fs * .5, 0); q.addColorStop(0, itsu(i / ji.length)); q.addColorStop(1, itsu((i + 1) / ji.length)); } c.font = `${fs}px "Zen Kurenaido"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round'; c.lineWidth = fs * f; c.fillStyle = c.strokeStyle = q; c.strokeText(t, x, y); c.fillText(t, x, y); });
    kaku.shita = ji.filter(([t, x, y]) => !/[・、。ー\-（）「」]/.test(t) && !ji.some(([, u, v]) => v > y + fs * .5 && Math.abs(u - x) < fs * .8)).sort((a, b) => a[1] - b[1]).map(([, x, y]) => [x, y + fs * .3]); // 下に字がない字。水の筋は、ここから流れる
    return kaku;
  }
  // 自由な文を、枠 [x, y, w, h] の中に指で書く（文節の切れ目で折る）
  function bunKaku(bun, waku, sp) {
    return c => {
      const [x0, y0, w, h] = waku(), n = [...bun].length; if (!n) return; const go = bun.match(/[^ぁ-んー、。，．・！？）」』\n]*[ぁ-んー、。，．・！？）」』]*\n?/g).filter(Boolean);
      const oru = k => { const L = ['']; for (const g of go) { const m = g.replace(/\n/g, ''); for (const t of [...m].length > k ? [...m] : [m]) { if ([...L[L.length - 1] + t].length > k) L.push(''); L[L.length - 1] += t; } if (/\n$/.test(g)) L.push(''); } return L; };
      let fs = hasamu(w / Math.min(n, 7), 26, sp ? 60 : 120), L; for (; fs > 20; fs *= .95) { L = oru(Math.max(1, Math.floor(w / fs))); if (L.length * fs * 1.28 < h) break; }
      c.font = `${fs}px "Zen Kurenaido"`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = c.lineCap = 'round'; c.lineWidth = fs * .082; let i = -1;
      L.forEach((s, g) => [...s].forEach((t, k) => { i++; const x = x0 + (k + .5) * fs, y = y0 + (g + .5) * fs * 1.28, r = c.createLinearGradient(x - fs / 2, 0, x + fs / 2, 0); r.addColorStop(0, itsu(i / n)); r.addColorStop(1, itsu((i + 1) / n)); c.fillStyle = c.strokeStyle = r; c.strokeText(t, x, y); c.fillText(t, x, y); }));
    };
  }
  // 描き終わりを、画面を止めずに待つ
  const egaita = gl => new Promise(ok => {
    if (window.__manual) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return ok(); }
    const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!s) return ok(); gl.flush(); let n = 0;
    const f = () => { if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED && n++ < 300) setTimeout(f, 12); else { gl.deleteSync(s); ok(); } }; setTimeout(f, 4);
  });
  // MADO.omado(要素, {kata:'akarui'|'kiri'|'aki', dai:指の字にする見出し, sawaru:ぬぐえる範囲の要素, hitofuki:false か data-hitofuki="nashi" で最初のひと拭きなし, …mado.js の設定})
  async function omado(host, o = {}) {
    let M; try { M = await import('../mado.js'); } catch (e) { return null; }
    const sp = () => innerWidth < 768, kata = o.kata || host.dataset.kata || 'akarui', { kata: _k, dai: _d, sawaru: _s, hitofuki: _h, ...hoka } = o, hito = _h !== false && host.dataset.hitofuki !== 'nashi', maru = _d === null && hito; let maruT = -1; // maru：題が活字の窓（お問い合わせ）。ひと拭きは、トップと同じ丸い形を、字の面に描く
    const m = M.mado(host, { matsu: !!window.__manual, saidai: 2e6, ...KUMORI[kata], awa: hasamu(host.clientHeight / innerHeight * .7, .2, .6), ...mukou(html.dataset.p, sp(), host.clientHeight / innerHeight, kata), tama: 0, ato: 0, ushinau() { html.classList.remove('madoari'); }, ...hoka }); if (!m) return null;
    const dai = o.dai === undefined && kata !== 'aki' && kata !== 'kiri' ? $('.d-dai', host.closest('.d-atama') || d) : o.dai || null; let toki = 0, tsugi = 0, isogi = 0, tare = 0, tamari = 0, te = null, bun = '', bunG = null, bunT = 1, nami = null; const shigoto = [];
    const w = {
      m, host, mieru: true,
      // 題（と文）を窓に書く
      kaku() { const a = dai ? nazoru(dai, host) : null; w.shita = a ? a.shita : []; w.ake(); m.kaku((c, W, H) => { if (a) a(c, bun && itsu(0)); if (bunG) bunG(c, W, H); if (maru) w.maruku(c, W, H); }); m.ji = bun ? bunT : maru ? maruT : 1; },
      // 字の後ろは、雲をよける
      ake() {
        const e = dai || $('.d-dai', host.parentNode); if (!e) return; const h = host.getBoundingClientRect(), r = e.getBoundingClientRect(), so = kata === 'aki' && $('.d-dai2,.d-en', host.parentNode), mg = Math.max(0, ...[...jiWaku(e), ...(so ? jiWaku(so) : [])].map(c => c.right));
        w.T = [r.left - h.left, r.top - h.top, mg - h.left, r.bottom - h.top]; m.set({ yure: maru ? sp() ? .4 : .6 : hasamu(parseFloat(getComputedStyle(e).fontSize) / 140, .42, 1), ake: maru ? null : kata === 'aki' ? [-.1, -.1, sp() ? 1.1 : (mg - h.left) / innerWidth + .04, sp() ? ((so || e).getBoundingClientRect().bottom - h.top) / innerHeight - .02 : 1.1] : bun ? [-.1, -.2, 1.1, 1.2] : [-.1, -.2, (mg - h.left) / innerWidth + .03, (r.bottom - h.top) / innerHeight + .01] });
      },
      // 文を、指で書いたように出す（お問い合わせなど）。waku()＝[x, y, 幅, 高さ]。省くと、題の下の空いた所
      kakuBun(t, waku = () => { const h = host.getBoundingClientRect(), r = (dai || host.parentNode).getBoundingClientRect(), y = dai ? r.bottom - h.top + 6 : 0; return [r.left - h.left, y, m.W - (r.left - h.left) * 2, m.H - y - 24]; }) { const mk = [...bun]; bun = t; let i = 0; const a = [...t]; while (i < a.length && a[i] === mk[i]) i++; bunT = a.length ? Math.min(.999, i / a.length) : 1; bunG = t ? bunKaku(t, waku, sp()) : null; w.kaku(); isogi = 3; okosu(); },
      // 手のひらで道筋をたどる（0〜1 の割合の点の列）
      nuguu(ten, haba, byou = TOKEI.nuguu, sugu) { shigoto.push({ p: ten.map(([x, y, f = 1]) => [x * m.W, y * m.H, f]), h: haba, t: 0, d: byou, tane: Math.random() * 40 }); if (sugu) { w.te(99); } isogi = 3; okosu(); },
      te(dt) { for (let k = shigoto.length; k--;) { const s = shigoto[k], P = s.p, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const S = L[L.length - 1], at = u => { let i = 1; while (i < P.length - 1 && L[i] < u) i++; const f = (u - L[i - 1]) / Math.max(1, L[i] - L[i - 1]); return [0, 1, 2].map(k => naka(P[i - 1][k], P[i][k], f)); }; const e = t => 1 - Math.pow(1 - hasamu(t, 0, 1), 1.9), a = e(s.t / s.d) * S; s.t += dt; const b = e(s.t / s.d) * S, n = Math.max(1, Math.ceil((b - a) / 26)); let q = at(a); for (let i = 1; i <= n; i++) { const v = at(naka(a, b, i / n)); m.hiku(q[0], q[1], v[0], v[1], s.h * v[2], 1, s.tane); q = v; } if (s.t >= s.d) shigoto.splice(k, 1); } },
      // 1点から、窓ぜんたいが澄んでいく
      hareru(x, y) { if (!ugoki()) { m.modosu(0); return; } nami = { x, y, t: 0 }; isogi = 3; okosu(); },
      // 丸い拭き跡：左の端を段ごとにずらした3本（狭い画面は2本）を、右の縁の外まで。題の字と、下の文は空ける
      maruku(c, W, H) {
        const S = sp(), T = w.T, h = host.getBoundingClientRect(), fs = parseFloat(getComputedStyle($('.d-dai', host.parentNode)).fontSize), so = $('.d-dai2', host.parentNode), b = T[1] + fs * 1.12, z = S ? so.getBoundingClientRect().top - h.top - 14 : H + 20, R = hasamu((z - b - fs * (S ? .3 : .26)) / 3.7, S ? 34 : 52, S ? 50 : 90), y = z - R, d = R * 1.7, migi = T[2] + fs * .3 + R;
        const x = S ? W * .24 : Math.max(W * .42, Math.max(...jiWaku(so).map(r => r.right)) - h.left + 56 + R), L = S ? [[W * .42, y - d], [x, y]] : [[migi, y - d * 2], [y - d - R < b + 8 ? Math.max(migi, x) : x + W * .06, y - d], [x, y]]; c.save(); c.globalCompositeOperation = 'lighten';
        L.forEach(([a, y], i) => { const n = Math.ceil((W + R - a) / 4); for (let j = 0; j <= n; j++) { const u = j / n; c.fillStyle = `rgb(255,${Math.round(255 * (1 - (i + (i % 2 ? 1 - u : u)) / L.length))},255)`; c.beginPath(); c.arc(a + (W + R - a) * u, y + R * (.12 * (1 - 2 * u) - .1 * Math.sin(Math.PI * u)), R * (1 + .05 * Math.sin(j * .035 + 1 + i * 2) + .025 * Math.sin(j * .11 + i)), 0, 7); c.fill(); } }); c.restore();
      },
      // はじめのひと拭き：題を避けた広い所を、ひじを軸にした弧で、右へ左へ1〜3度。手の幅は、入りと抜きで細くなる
      hitofuki(sugu) {
        if (maru) { m.ji = maruT = +!!sugu; isogi = Math.max(isogi, 1.5); okosu(); return; }
        w.ake(); const S = sp(), W = m.W, H = m.H, T = w.T || [0, H * .3, W * .5, H * .6], migi = !!dai && !S && W - T[2] > W * .32, q = ran(tane(html.dataset.p) + 3), xa = W * (S ? .075 : migi ? T[2] / W + .05 : .40), R0 = S ? 40 : 74, x1 = W * (S ? 1.02 : .955) - R0, y0 = migi ? T[1] + (T[3] - T[1]) * .12 : T[3] + (S ? 18 : 15), so = $('.d-dai2,.d-en', host.parentNode), y1 = S && so ? so.getBoundingClientRect().top - host.getBoundingClientRect().top - 9 : H - (S ? 30 : 42), h = y1 - y0;
        if (h < 48) return; const n = hasamu(Math.round(h / (S ? 82 : 108)), 1, 3), aida = h / n, R = Math.min(aida * .5, S ? 44 : 80), x0 = migi ? Math.max(xa, T[2] + R + 22) : dai || S || !so ? xa : Math.max(xa, Math.max(...jiWaku(so).map(c => c.right)) - host.getBoundingClientRect().left + R + 16), P = []; // 題の字に、手が掛からないように離す
        for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * (i ? .05 + q() * .14 : 0), b = x1 - (x1 - x0) * (i ? .05 + q() * .22 : 0), y = y0 + aida * (i + .5), L = []; for (let j = 0; j <= 12; j++) { const u = j / 12; L.push([naka(a, b, u), y + aida * .12 * (1 - 2 * u) - Math.min(aida * .2, (b - a) * .035) * 4 * u * (1 - u), .74 + .26 * Math.sin(Math.PI * hasamu(u * 1.15, 0, 1))]); } P.push(...(i % 2 ? L.reverse() : L)); }
        w.nuguu(P.map(([x, y, f]) => [x / W, y / H, f]), R, TOKEI.nuguu, sugu);
        if (!sugu) tare = omoi ? 2.4 : 6; if (!sugu) [.24, .68].forEach((u, i) => m.shizuku(naka(x0, x1, u + q() * .1), y1 - aida * .5 + R * .96, .8, { made: ((S ? 2.6 : 3.4) + i) * (omoi ? .4 : 1), tomari: H * .97 })); // 下の縁に水がたまって、流れ出す
      },
      // 次に描くまでの秒。ぬぐっている間は毎コマ、しずくが落ちる間は1秒に30枚まで、何も起きていないときは12枚（絵の部品が無い機械では4秒に1枚）
      yasumu: () => (isogi > 0 ? omoi ? .12 : 0 : tare > 0 ? omoi ? .4 : .033 : omoi ? 4 : .085) - tamari,
      susumeru(dt, egaku) {
        const r = host.getBoundingClientRect(); w.mieru = r.bottom > -20 && r.top < innerHeight + 20; if (!w.mieru) { tamari = 0; return; }
        tamari += dt; toki += dt; const j = omoi ? Math.max(dt, jitsu) : dt; isogi -= j; tare -= j; if (egaku && !window.__manual && w.yasumu() > .004) return;
        const s = tamari; tamari = 0; if (shigoto.length) w.te(s);
        if (maru && maruT >= 0 && maruT < 1) { maruT = Math.min(1, maruT + (window.__manual ? s : Math.max(s, Math.min(jitsu, .3))) / .9); m.ji = 1 - Math.pow(1 - maruT, 1.9); isogi = Math.max(isogi, .3); }
        if (bun && bunT < 1) { bunT = ugoki() ? Math.min(1, bunT + s / hasamu([...bun].length * .1, .4, 2.4)) : 1; m.ji = bunT; isogi = Math.max(isogi, .3); }
        if (nami) { nami.t += s; const e = 1 - Math.pow(1 - hasamu(nami.t / 1.5, 0, 1), 3); m.set({ hare: [nami.x, nami.y, naka(-60, Math.hypot(m.W, m.H) * 1.25, e), 110] }); isogi = .3; if (nami.t > 1.5) { nami = null; m.modosu(0); m.set({ hare: null }); } }
        const n = Math.floor(toki / TOKEI.shitatari); if (n > tsugi && kata === 'akarui' && ugoki()) { tsugi = n; m.shizuku(m.W * (.07 + .86 * (n * .618034 % 1)), m.H * .06, .8, { made: sp() ? 4.6 : 6 }); tare = omoi ? 2 : 6; }
        m.basho(r.left, r.top); m.tick(Math.min(.12, s), egaku, Math.min(s, 4.2)); hakaru(s);
      }
    };
    // 重い機械では、画素を減らす
    let kazu = 0, goukei = 0, omoi = false; function hakaru(s) { if (isogi <= 0 || window.__manual) return; kazu++; goukei += s; if (kazu < 24) return; const h = goukei / kazu; kazu = goukei = 0; if (h > .07) omoi = true; if (h > .026 && m.O.bairitsu > .8) { m.O.bairitsu = Math.max(.8, m.O.bairitsu * .82); if (m.resize()) { w.kaku(); m.tick(0, true, 0); } } }
    // 手：ゆっくりなら指の線、速ければ手のひら
    const saw = o.sawaru || host.closest('.d-atama') || host; let p = null;
    const hitotsu = (c, r) => { const x = c.clientX - r.left, y = c.clientY - r.top, t = c.timeStamp, yubi = c.pointerType !== 'mouse', a = yubi ? 20 : 15, b = yubi ? 42 : 62; if (y > r.height + 30) { p = null; m.hanasu(); return; } if (!p || t - p.t > 180) { p = { x, y, t, h: a }; m.hanasu(); if (yubi) m.nuguu(x, y, a); return; } const l = Math.hypot(x - p.x, y - p.y), v = l / Math.max(1, t - p.t); if (l < 1.5) return; p.h += (naka(a, b, nada(hasamu((v - .35) / 1.5, 0, 1))) - p.h) * .28; m.nuguu(x, y, p.h); p.x = x; p.y = y; p.t = t; };
    if (kata !== 'aki') { const ugo = ev => { const r = host.getBoundingClientRect(); if (ev.clientY > r.bottom + 40) return; const e = ev.getCoalescedEvents ? ev.getCoalescedEvents() : []; for (const c of e.length ? e : [ev]) hitotsu(c, r); isogi = 3; okosu(); }; saw.addEventListener('pointerdown', ugo); saw.addEventListener('pointermove', ugo); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) saw.addEventListener(n, ev => { if (ev.type === 'pointerup' && ev.pointerType === 'mouse') return; p = null; m.hanasu(); }); saw.style.touchAction = 'pan-y'; }
    await Promise.all([m.yomi, d.fonts.load('60px "Zen Kurenaido"', dai ? dai.textContent : 'あ').catch(() => 0), d.fonts.ready]);
    // 会社の仮想の画面など、絵の部品が無い機械では、画素とコマを減らし、はじめから拭いた姿で出す
    const nashi = m.nashi, herasu = () => { omoi = true; m.O.bairitsu = .8; m.resize(); w.kaku(); }, ichimai = async () => { const t = performance.now(); m.tick(1 / 60, true, 0); await egaita(m.gl); return performance.now() - t; };
    if (nashi) herasu(); else w.kaku(); if (hito && kata === 'akarui' && (nashi || !ugoki())) { w.hitofuki(true); isogi = 0; }
    m.basho(host.getBoundingClientRect().left, host.getBoundingClientRect().top);
    if (await ichimai() > 90 && !nashi && !window.__manual && await ichimai() > 60) { herasu(); m.tick(1 / 60, true, 0); }
    host.classList.add('deta'); if (dai) html.classList.add('madoari');
    if (ugoki() && kata === 'akarui' && !nashi) { isogi = omoi ? 2.4 : 4; setTimeout(() => { if (hito) w.hitofuki(); const K = w.shita; if (K.length) [[.24, 1], [.76, .8]].forEach(([q, k], i) => { const j = Math.floor(q * K.length); if (i && j === Math.floor(.24 * K.length)) return; const [x, y] = K[j], h = host.getBoundingClientRect(), ue = [...host.parentNode.querySelectorAll('.d-dai2,.d-en')].flatMap(jiWaku).filter(c => c.top - h.top > y && c.left - h.left - 14 < x && c.right - h.left + 14 > x).map(c => c.top - h.top - 12); m.shizuku(x, y, (sp() ? 3.4 : 4.6) * k, { hashi: 1, tomari: ue.length ? Math.min(...ue) : i ? m.H * .93 : 0 }); }); }, window.__manual ? 0 : 420); }
    addEventListener('resize', () => { if (m.resize()) { w.kaku(); m.tick(0, true, 0); isogi = 1; okosu(); } else w.kaku(); });
    oo.add(w); host._omado = w; kaette.observe(host); okosu(); return w;
  }

  /* ── ぬぐうと替わる窓（.nugui）。js/nugui.js は、近づいたときに読みこむ ── */
  const kit = { $, E, tane, jiWaku, hasamu, haru, joutai, kumori, nazoru, ato, fuchi, tsubuKaku, susumu, ugoku, okosu, mados, mihari, nobichijimi, bai, yama: () => yama, yamaYomu };
  const chikazuku = new IntersectionObserver(L => L.forEach(e => { if (!e.isIntersecting || !ugoki()) return; chikazuku.unobserve(e.target); import('./nugui.js').then(M => M.default(e.target, kit)).catch(() => e.target.classList.add('narabu')); }), { rootMargin: '60% 0px' });
  const nugui = host => { if (!host._mado && !kyousei) chikazuku.observe(host); };

  /* ── 指の線の図 ── */
  // <svg class="yubi-zu"><path class="sen" d="…">。画面に入ると、書いた順に1本ずつ引かれる。1本＝0.6秒まで
  function sen(svg) {
    if (svg._sen) return; svg._sen = true; const L = $$('.sen', svg).filter(p => p.getTotalLength); if (!ugoki() || !L.length) return;
    const l = L.map(p => p.getTotalLength()), hayasa = Math.max(...l) / 600; L.forEach((p, i) => { p.style.strokeDasharray = l[i] + 30; p.style.strokeDashoffset = l[i] + 30; });
    const io = new IntersectionObserver(E => { if (!E.some(e => e.isIntersecting)) return; io.disconnect(); let t = 0; if (window.GestureEvent) svg.classList.add('karui'); L.forEach((p, i) => { const n = Math.max(120, l[i] / hayasa); p.style.transition = `stroke-dashoffset ${n}ms cubic-bezier(.3,.5,.4,1) ${t}ms`; t += n * .7; requestAnimationFrame(() => { p.style.strokeDashoffset = 0; }); }); setTimeout(() => L.forEach(p => { p.style.strokeDasharray = p.style.strokeDashoffset = p.style.transition = ''; svg.classList.remove('karui'); }), t + 900); }, { rootMargin: '0px 0px -20%' });
    io.observe(svg); addEventListener('beforeprint', () => L.forEach(p => { p.style.strokeDasharray = p.style.strokeDashoffset = ''; }));
  }

  window.MADO = { komado, koshi, omado, nugui, sen, nazoru, TOKEI, get omado1() { return [...oo][0]; } };

  /* ── 頭：下へ送ると引っ込み、戻すと出る ── */
  const atamaMado = $('.d-atama'), menOf = $$('[data-iro]'); let yMae = 0, takasa = 0;
  function okutta() {
    const y = scrollY, H = html.scrollHeight; if (Math.abs(y - yMae) <= Math.abs(H - takasa)) yMae = y; takasa = H; // 文の高さが変わって動いただけのときは、頭を出し入れしない
    const dy = y - yMae; if (Math.abs(dy) > 4 || y < 80) { html.classList.toggle('sagaru', dy > 0 && y > 120 && !html.classList.contains('mn-aku')); yMae = y; }
    let kabe; if (TOP) { kabe = false; for (const e of menOf) { const r = e.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44) kabe = e.dataset.iro === 'kabe'; } } else { const o = $('.omado', atamaMado || d), b = (o || atamaMado); kabe = b ? b.getBoundingClientRect().bottom - (o ? 0 : 200) < 60 : y > 60; }
    html.classList.toggle('kabe-ni', kabe); if (kabe) html.classList.remove('saku');
  }
  addEventListener('scroll', okutta, { passive: true }); addEventListener('resize', okutta);
  d.addEventListener('focusin', e => { if (e.target.closest('.kamoi')) html.classList.remove('sagaru'); });

  /* ── メニュー。窓の絵と「探す」（js/menyu.js）は、はじめて開くときに読みこむ ── */
  const mn = $('#menyu'), hiraku = $('[data-menyu]'), toji = $('[data-menyu-toji]'); let mnNaka = null;
  const menyuJunbi = () => mnNaka || (mnNaka = import('./menyu.js').then(M => M.default({ $, $$, E, koshi, KS, mn, tojiru })).catch(() => { mnNaka = null; }));
  const hoka = b => $$('body>main,body>.garasu,body>.ashi,body>aside,body>.kamoi,body>.skip').forEach(e => { e.inert = b; });
  function akeru() { menyuJunbi(); html.classList.add('mn-aku'); html.classList.remove('sagaru'); hiraku.setAttribute('aria-expanded', 'true'); hoka(true); mn.scrollTop = 0; setTimeout(() => (matchMedia('(hover:hover)').matches ? $('#sagasu-q') : toji).focus({ preventScroll: true }), 40); }
  function tojiru(modoru = true) { if (!html.classList.contains('mn-aku')) return; html.classList.remove('mn-aku'); hiraku.setAttribute('aria-expanded', 'false'); hoka(false); if (modoru) hiraku.focus({ preventScroll: true }); }
  if (mn && hiraku) {
    for (const [k, v] of [['role', 'button'], ['aria-expanded', 'false'], ['aria-controls', 'menyu']]) hiraku.setAttribute(k, v); mn.setAttribute('role', 'dialog'); mn.setAttribute('aria-modal', 'true'); toji.hidden = false;
    hiraku.addEventListener('pointerenter', menyuJunbi); hiraku.addEventListener('click', e => { e.preventDefault(); akeru(); }); hiraku.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); akeru(); } });
    toji.addEventListener('click', () => tojiru()); $('[data-sagasu]').addEventListener('submit', e => e.preventDefault());
    d.addEventListener('keydown', e => { if (e.key === 'Escape') tojiru(); else if (e.key === '/' && !e.target.closest('input,textarea,[contenteditable]') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); akeru(); } });
  }

  /* ── 読み進み：右上の小さな窓と、目次の窓 ── */
  const ym = $('[data-yomi-mado]'), yomiM = ym && komado(ym, { kei: 1, modoru: 0, zenbu: true }); let mokuji = null, maeW = -1;
  function mokujiKumu() {
    const nav = $('.d-mokuji'), ol = nav && $('ol', nav); const li = ol ? $$(':scope>li', ol) : []; if (li.length < 2 || nav.dataset.madoNashi !== undefined) return; const tate = SHURUI === 'note' && innerWidth >= 1080, kata = tate ? 'tate' : 'koshi'; if (mokuji && mokuji.kata === kata) return;
    if (mokuji && mokuji.k) mokuji.k.yameru(); $$('.komado', ol).forEach(e => { e.hidden = !tate; });
    const saki = li.map(l => { const a = $('a', l), h = a && a.getAttribute('href'); return h && h[0] === '#' ? d.getElementById(decodeURIComponent(h.slice(1))) : null; });
    if (tate) { const w = li.map((l, i) => { const a = $('a', l); let s = $('.komado', a); if (!s) { s = E('span', { className: 'komado' }); s.setAttribute('aria-hidden', 'true'); a.prepend(s); } return komado(s, { kei: i % 4, modoru: 0, zenbu: true }); }); mokuji = { kata, saki, hareru: (i, v, s) => v ? w[i].s.nerai || w[i].hareru(s) : w[i].s.nerai && w[i].kumoru(s) }; }
    else { const k = koshi(ol, li, { e: 'sora' }); mokuji = { kata, saki, k, hareru: (i, v, s) => v ? k.hareru(i, s) : k.kumoru(i, s) }; li.forEach((l, i) => { l.onpointerenter = () => k.hareru(i); l.onpointerleave = () => { if (!mokuji.yonda || !mokuji.yonda[i]) k.kumoru(i); }; }); }
  }
  mokujiKumu(); addEventListener('resize', () => { mokujiKumu(); maeW = -1; });
  let fudaT = 0; const fudaL = $('link[rel="icon"]'); // 題のアイコンの小窓も、読んだ分だけ澄む
  function fuda(v) { clearTimeout(fudaT); if (!fudaL || v < .05) return; fudaT = setTimeout(() => { const k = kei(1, 4 / 3); if (!k) return; const c = E('canvas', { width: 64, height: 64 }), x = c.getContext('2d'); x.fillStyle = '#f3f6f8'; x.fillRect(0, 7, 64, 50); madoKaku(x, 5, 12, 54, 40, 1, k, { hare: v, usu: 0, tane: 7, zenbu: true }); fudaL.type = 'image/png'; fudaL.href = c.toDataURL(); }, 260); }
  KS.yomi(o => {
    const v = Math.round(o.wariai * 36) / 36; if (yomiM && v !== maeW) { maeW = v; yomiM.made(v); fuda(v); }
    if (mokuji) { const y = mokuji.saki.map(e => !!e && e.getBoundingClientRect().top < innerHeight * .5); mokuji.yonda = y; y.forEach((v, i) => mokuji.hareru(i, v)); }
  });
  addEventListener('pageshow', e => { if (e.persisted) KS.shirushi(); });

  /* ── 既定の部品に、窓を付ける ── */
  const hameru = (oya, o) => { const s = E('span', { className: 'komado' }); s.setAttribute('aria-hidden', 'true'); oya.prepend(s); return komado(s, o); };
  function kazaru(oya = d) {
    $$('.b-hyou :is(td,th)', oya).forEach(c => { const t = c.textContent.trim(); if (/^(.{1,7}|\d+月\d+日（.）)$/.test(t)) c.classList.add('mijikai'); else if (/^[^、]{1,7}(、[^、]{1,7})+$/.test(t)) c.classList.add('narabi'); }); // 短い語と日付は、欄の中で折らない
    // 手順：見えた順に1枚ずつ澄む。窓の向こうは、1つの景色のつづき
    for (const ol of $$('.b-dan:not([data-mado-nashi])', oya)) { const L = $$(':scope>li', ol); L.forEach((l, i) => { if (!$(':scope>.komado', l)) hameru(l, { kei: `${i}/${L.length}`, jidou: true }); }); }
    // 質問：押すと、すっとぬぐわれて答えが読める。閉じると、またくもる
    $$('details.t:not([data-mado-nashi])', oya).forEach((t, i) => { const s = $('summary', t); if ($('.komado', s)) return; const w = hameru(s, { kei: i % 4, modoru: 0 }); if (t.open) w.hareru(true); t.addEventListener('toggle', () => { if (t.open) w.hareru(); else w.kumoru(); }); s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !t.open) w.made(.34); }); s.addEventListener('pointerleave', () => { if (!t.open && w.s.nerai) w.kumoru(); }); });
    $$('[data-komado]', oya).forEach(e => { const w = komado(e); if (e.dataset.hare !== undefined) w.made(+e.dataset.hare || 0, true); });
    $$('svg.yubi-zu', oya).forEach(sen); $$('.nugui', oya).forEach(nugui);
    // つまみ：動かした分だけ、溝が澄む
    $$('.tsumami input', oya).forEach(e => { const f = () => e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min || 1)); e.addEventListener('input', f); f(); });
  }
  MADO.kazaru = kazaru; kazaru();

  /* 壁の光：365秒でひとまわり。見えている所だけ、1秒に1度。どのページでも、同じ時刻なら同じ所に落ちている */
  const hinata = new Set(), susumeHi = () => { if (!ugoki() || d.hidden) return; const v = (.5 - .5 * Math.cos(Date.now() / 365e3 * 2 * Math.PI)).toFixed(4); hinata.forEach(e => e.style.setProperty('--hi', v)); };
  if (!window.__manual) setInterval(susumeHi, 1000);
  const hi = new IntersectionObserver(L => { L.forEach(e => hinata[e.isIntersecting ? 'add' : 'delete'](e.target)); if (!window.__manual) susumeHi(); }); $$('.hiatari,.d-hon>.s2:nth-of-type(3n+1),.d-kanren').forEach(e => hi.observe(e));
  /* お問い合わせの窓口は、同じ画面に入口があるとき引っ込む */
  const iru = new Set(), io = new IntersectionObserver(L => { L.forEach(e => e.isIntersecting ? iru.add(e.target) : iru.delete(e.target)); html.classList.toggle('madoguchi-nashi', iru.size > 0); }, { rootMargin: '0px 0px -8%' }); $$('.d-cta,.ashi,.tobira2,[data-madoguchi-nashi]' + (TOP ? '' : ',main a[href^="contact.html"]')).forEach(e => io.observe(e));

  /* 入力欄：書いた欄は、澄んだまま */
  const kaita = e => { if (e.matches && e.matches('input,textarea')) e.classList.toggle('kaita', !!e.value); };
  d.addEventListener('input', e => kaita(e.target)); $$('.f input,.f textarea').forEach(kaita);
  // お問い合わせ：案の側（gyoumu.js）が KS.fomu を呼んでいなければ、既定の形でつなぐ
  MADO.kaita = f => $$('input,textarea', f || d).forEach(kaita);
  addEventListener('load', () => { const f = $('#askForm'); if (f && !f.__ks) KS.fomu(f, { kawatta: () => MADO.kaita(f) }); });

  /* ── 行の折り方を整える（js/ori.js）。字が届いてから ── */
  if (!TOP) import('./ori.js').then(m => d.fonts.ready.then(() => d.fonts.addEventListener('loadingdone', m.default({ $, E })))).catch(() => {});

  /* ── はじまり ── */
  d.addEventListener('ks:ugoki', () => { okosu(); if (!ugoki()) { machi = []; for (const w of mados) if (w.el.dataset.jidou !== undefined || w.el.closest('.b-dan')) w.hareru && w.hareru(true); } });
  okutta();
  if (!TOP) {
    const a = $('.d-atama'); let O = $('.omado', a || d); const aki = SHURUI === 'hito' || html.dataset.p === 'about';
    if (a && !O) { O = E('div', { className: 'omado' }); O.setAttribute('aria-hidden', 'true'); a.prepend(O); okutta(); }
    // スマホの窓口の札は、はじめは窓の桟に掛かっている（桟が画面の下に隠れるときは、右下に出す）
    if (O) { const saku = () => { const y = Math.round(O.getBoundingClientRect().bottom + scrollY); html.style.setProperty('--sill', y + 'px'); if (y > innerHeight - 9) html.classList.remove('saku'); }; html.classList.toggle('saku', scrollY < 60); saku(); addEventListener('resize', saku); d.fonts.ready.then(saku); }
    const owari = () => eJunbi.then(() => { window.__ready = true; });
    if (O && O.dataset.jibun === undefined && !kyousei) omado(O, { kata: O.dataset.kata || (aki ? 'aki' : SHURUI === 'nashi' ? 'kiri' : 'akarui'), dai: html.dataset.p === 'contact' ? null : undefined }).then(owari, owari); else owari();
    window.__tick = (dt = 1 / 60, n = 1) => { okutta(); for (let i = 0; i < n; i++) koma(dt, i === n - 1); };
  }
})();
