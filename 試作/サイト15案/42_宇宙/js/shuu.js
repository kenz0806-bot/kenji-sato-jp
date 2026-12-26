/* 設立の日から今日までの道を、1本の線で巻く */
(() => {
  'use strict';
  const D = document, S = D.querySelector('.t-shuu'), M = window.MICHI, F = window.FUDE, KS = window.KS; if (!S || !M || !F) return;
  const q = s => S.querySelector(s), nen = q('#shuu-nen'), okuru = q('#shuu-okuru'), tsuki = q('#shuu-tsuki'), ketsu = q('#shuu-ketsu'), kotae = q('.shuu-kotae'), yomi = q('#shuu-yomi'), kiBun = q('.shuu-ki'), rei = q('.shuu-rei'), ba = q('.shuu-e'), mado = q('.shuu-mado'), kami = q('.shuu-kami');
  const e = F.nuno(ba, ''); if (!e) return;
  const { DEG, HI, mod } = M, SHUU = 365.25636 * HI, { min, max, floor, exp, hypot, PI } = Math, KIZAMI = 4 * HI, NAGASA = 2500;
  let ima = M.ima(), hyou = null, W = 0, H = 0, cx, cy, Rr, yo = 0;
  const [KY, KM] = M.nihon(ima); nen.max = okuru.max = KY;
  // 今日から4日ごとにさかのぼった、本当の方角
  const tsukuru = () => { const n = Math.ceil((ima - M.reiji(1868, 1, 1)) / KIZAMI) + 2, c = new Float32Array(n), s = new Float32Array(n); for (let i = 0; i < n; i++) { const k = M.chikyuu(ima - i * KIZAMI).kei * DEG; c[i] = Math.cos(k); s[i] = Math.sin(k); } hyou = { c, s, n }; };
  const houkou = t => M.chikyuu(t).kei * DEG;
  let K, saki = {}, ue = null, hajime = 0, kakiowari = false, raf = 0, mieta = false;
  const manOku = km => { const n = Math.round(km / 1e6), o = floor(n / 100), m = n % 100 * 100; return `${o ? o + '億' : ''}${m ? m.toLocaleString('ja-JP') + '万' : ''}km`; };
  function yomu() {
    let y = Math.round(+nen.value), m = +tsuki.value; const [ky, km] = M.nihon(M.ima()); if (!(y >= 1868 && y <= ky)) return false; if (y === ky && m > km) { m = km; tsuki.value = m; }
    ima = M.ima(); K = M.ki(y, m, +ketsu.value, ima); okuru.value = y; okuru.setAttribute('aria-valuetext', y + '年');
    const L = []; for (let a = K.hajime; a < K.kon; a += 12) { const ey = floor(a / 12), em = a % 12 + 1, t = M.reiji(ey, em, M.matsujitsu(ey, em)) + HI; L.push([t, houkou(t)]); }
    saki = { t0: K.kara, th: houkou(K.owari + HI), ten: L, na: `${K.kon % 12 + 1}月${M.nihon(K.owari)[2]}日` }; if (!ue) ue = { t0: saki.t0, th: saki.th, koi: 1 };
    const b = x => `<b>${x}</b>`, z = K.kon - 12, zy = floor(z / 12), zm = z % 12 + 1, h0 = z >= K.hajime ? M.reiji(zy, zm, M.matsujitsu(zy, zm)) + HI : K.kara, mi = K.kyou > h0 ? manOku(M.michinori(h0, K.kyou)) : 'km'; kiBun.innerHTML = `<span class="nb">いま第${b(K.ki)}期。</span>${mi === 'km' ? '' : `<span class="nb">今期は、ここまで</span><span class="nb">およそ${mi}。</span>`}`;
    yomi.textContent = (K.shuu ? `太陽を、${K.shuu}周。` : 'いま、1周目。') + kiBun.textContent; return true;
  }
  let dashita = '', haba = [-1, 0]; const kotaeru = n => { const h = n ? `<span class="shuu-m">太陽を、</span><span class="nb"><b>${n}</b>周。</span>` : '<span class="shuu-m">いま、</span><span class="nb"><b>1</b>周目。</span>'; if (h === dashita) return; kotae.innerHTML = dashita = h; const b = kotae.querySelector('b'); if (K.shuu !== haba[0]) { kotae.classList.toggle('mitsu', K.shuu > 99); b.textContent = K.shuu || 1; haba = [K.shuu, b.offsetWidth]; b.textContent = n || 1; } b.style.minWidth = haba[1] + 'px'; };

  // 渦。o：中心・大きさ・設立の時刻・いまの時刻・どこまで巻いたか・決算の向き
  function uzu(x, o) {
    const N = (o.t1 - o.t0) / SHUU, R = o.R, aida = min(.3 * R, .9 * R / max(N, .001)), rr = t => R - (o.t1 - t) / SHUU * aida, futo = o.b || 1, w = min(1.15 * futo, aida * .5), mitsu = min(1, max(.36, aida / (4.2 * futo)));
    const P2 = (t, r) => { const i = (o.t1 - t) / KIZAMI, a = min(hyou.n - 2, max(0, floor(i))), f = i - a, c = hyou.c[a] + (hyou.c[a + 1] - hyou.c[a]) * f, s = hyou.s[a] + (hyou.s[a + 1] - hyou.s[a]) * f; return [o.x + r * c, o.y - r * s]; };
    // 決算日の向き
    F.sen(x, [o.x + R * .045 * Math.cos(o.th), o.y - R * .045 * Math.sin(o.th), o.x + R * 1.05 * Math.cos(o.th), o.y - R * 1.05 * Math.sin(o.th)], futo, .34 * o.koi);
    for (let k = 0; ; k++) { const a = o.t0 + k * SHUU, z = min(a + SHUU, o.tt); if (a >= o.tt) break; const P = [...P2(a, rr(a))]; let i = Math.ceil((o.t1 - a) / KIZAMI) - 1; const iz = floor((o.t1 - z) / KIZAMI) + 1; for (; i >= iz; i--) { const r = rr(o.t1 - i * KIZAMI); P.push(o.x + r * hyou.c[i], o.y - r * hyou.s[i]); } P.push(...P2(z, rr(z)));
      F.sen(x, P, w, (.3 + .5 * (k + 1) / max(1, N)) * (mitsu < 1 && (k + 1) % 10 ? mitsu : 1)); if (z >= o.tt) break; }
    const d = min(2.3 * futo, max(.8 * futo, aida * .2)); for (const [t, th] of o.ten || []) if (t <= o.tt) { const r = rr(t); F.ten(x, o.x + r * Math.cos(th), o.y - r * Math.sin(th), d, o.tenKoi); }
    F.nijimi(x, o.x, o.y, 9 * futo, .6); F.ten(x, o.x, o.y, 1.7 * futo, 1);
    const [X, Y] = P2(o.tt, rr(o.tt)); x.globalCompositeOperation = 'destination-out'; F.ten(x, X, Y, 7 * futo, 1); x.globalCompositeOperation = 'lighter'; F.nijimi(x, X, Y, 17 * futo, .55, F.AO); x.globalCompositeOperation = 'source-over'; F.ten(x, X, Y, 3.9 * futo, 1, F.AO);
    x.globalAlpha = o.koi; x.fillStyle = '#D9DDE3'; x.font = `500 ${o.ji || 13}px "Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif`; const c = Math.cos(o.th), s = Math.sin(o.th), lw = x.measureText(o.na).width, g = 8 * futo; x.textBaseline = 'middle'; x.fillText(o.na, o.x + (R * 1.05 + g) * c - lw * (1 - c) / 2, o.y - (R * 1.05 + g) * s); x.globalCompositeOperation = 'lighter';
  }
  const yuru = u => { u = min(1, max(0, u)); return 1 - (1 - u ** 1.7) ** 3; };
  function egaku(n) {
    raf = 0; if (!hyou) tsukuru(); const u = KS.ugoki() && hajime ? (n - hajime) / NAGASA : 1, d = KS.ugoki() ? .16 : 1;
    // 選び直すと、線がほどけて、巻き直る
    ue.t0 += (saki.t0 - ue.t0) * d; if (Math.abs(saki.t0 - ue.t0) < 2 * HI) ue.t0 = saki.t0; const dt = mod(saki.th - ue.th + PI, 2 * PI) - PI; ue.th += dt * d; if (Math.abs(dt) < .002) ue.th = saki.th; const ugoku = ue.t0 !== saki.t0 || ue.th !== saki.th; ue.koi += ((ugoku ? 0 : 1) - ue.koi) * (d === 1 ? 1 : .2);
    const tt = ue.t0 + (ima - ue.t0) * yuru(u); e.fuku(); uzu(e.x, { x: cx, y: cy, R: Rr, t0: ue.t0, t1: ima, tt, th: ue.th, na: saki.na, ten: saki.ten, tenKoi: .95 * ue.koi, koi: u < 1 ? min(1, u * 3) : 1, ji: W < 500 ? 12 : 13 });
    kotaeru(u >= 1 && !ugoku ? K.shuu : floor((tt - ue.t0) / SHUU)); if (u < 1 || ugoku || ue.koi < .99) mawasu(); else kakiowari = true;
  }
  const mawasu = () => { if (!raf && mieta && !D.hidden) raf = requestAnimationFrame(egaku); };
  function hakaru() { const r = ba.getBoundingClientRect(); W = r.width; H = r.height; yo = -parseFloat(getComputedStyle(e.c).left) || 0; e.awaseru(W + 2 * yo, H); cx = W / 2 + yo; cy = H / 2; Rr = min(W, H) / 2 / 1.05 - (W < 500 ? 34 : 24); if (mieta) mawasu(); }
  new ResizeObserver(hakaru).observe(ba); if (D.fonts) D.fonts.ready.then(hakaru);
  new IntersectionObserver(L => { const on = L[0].isIntersecting; if (on && !hajime) { hajime = KS.ugoki() ? performance.now() : 1; } mieta = on; if (on) mawasu(); }, { threshold: .35 }).observe(ba);
  addEventListener('beforeprint', () => { hajime = -1e6; ue.t0 = saki.t0; ue.th = saki.th; ue.koi = 1; egaku(performance.now()); });
  D.addEventListener('ks:ugoki', () => mawasu()); D.addEventListener('visibilitychange', () => mawasu());
  const kawaru = () => { if (yomu()) { rei.hidden = true; if (hajime && performance.now() - hajime < NAGASA) hajime = -1e5; mawasu(); } };
  nen.addEventListener('input', kawaru); nen.addEventListener('change', () => { nen.value = min(M.nihon(M.ima())[0], max(1868, Math.round(+nen.value) || 2008)); kawaru(); });
  okuru.addEventListener('input', () => { nen.value = okuru.value; kawaru(); }); tsuki.addEventListener('change', kawaru); ketsu.addEventListener('change', kawaru); q('form').addEventListener('submit', ev => { ev.preventDefault(); kawaru(); });
  setInterval(() => { if (M.nihon(M.ima())[2] !== M.nihon(ima)[2]) { hyou = null; yomu(); mawasu(); } }, 30000);

  // 1枚の絵にする（1200×1500）
  q('.shuu-ichi').addEventListener('click', async () => {
    if (D.fonts) try { await Promise.all(['500 60px "Zen Kaku Gothic New"', '400 30px "Zen Kaku Gothic New"', '200 120px Outfit', '300 30px Outfit'].map(f => D.fonts.load(f, '太陽を、周。0123456789佐藤健司がいれば軌道に乗る年月日'))); } catch (er) { /* 届かなければ、手もとの字で */ }
    if (!hyou) tsukuru(); const c = D.createElement('canvas'); c.width = 1200; c.height = 1500; const x = c.getContext('2d'); x.fillStyle = '#08090C'; x.fillRect(0, 0, 1200, 1500);
    const n = D.createElement('canvas'); n.width = 1200; n.height = 1500; const y = n.getContext('2d'); y.globalCompositeOperation = 'lighter'; y.lineJoin = 'round'; uzu(y, { x: 600, y: 590, R: 430, t0: saki.t0, t1: ima, tt: ima, th: saki.th, na: saki.na, ten: saki.ten, tenKoi: .95, koi: 1, b: 1.7, ji: 22 }); x.drawImage(n, 0, 0);
    x.fillStyle = F.SHIRO; x.textBaseline = 'alphabetic'; const Z = '"Zen Kaku Gothic New","Noto Sans CJK JP",sans-serif', ji = (t, f, X, Y) => { x.font = f; x.fillText(t, X, Y); return X + x.measureText(t).width; };
    let X = 92; if (K.shuu) { X = ji('太陽を、', `500 92px ${Z}`, X, 1280) - 38; X = ji(String(K.shuu), `200 176px Outfit,${Z}`, X, 1280) + 10; ji('周。', `500 92px ${Z}`, X, 1280); } else { X = ji('いま、', `500 92px ${Z}`, X, 1280) - 38; X = ji('1', `200 176px Outfit,${Z}`, X, 1280) + 10; ji('周目。', `500 92px ${Z}`, X, 1280); }
    ji('佐藤健司がいれば、軌道に、乗る。', `400 30px ${Z}`, 98, 1400); const [ty, tm, td] = M.nihon(ima), hi = `${ty}年${tm}月${td}日`; x.font = `400 24px ${Z}`; x.fillText(hi, 1104 - x.measureText(hi).width, 1400);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', `設立の日から今日までの道を、1本の線で描いた絵。${K.shuu ? `太陽を、${K.shuu}周。` : 'いま、1周目。'}佐藤健司がいれば、軌道に、乗る。${hi}`); kami.replaceChildren(c); mado.showModal ? mado.showModal() : mado.setAttribute('open', '');
  });
  q('.shuu-toji').addEventListener('click', () => mado.close()); mado.addEventListener('click', ev => { if (ev.target === mado) mado.close(); });
  yomu(); kotaeru(KS.ugoki() ? 0 : K.shuu);
  // 頭の色：黒い場面の上にいるあいだは、黒のまま
  const R0 = D.documentElement, saigo = D.querySelector('.t-soudan'), kuro = () => R0.toggleAttribute('data-kuro', S.getBoundingClientRect().bottom > 40 || saigo.getBoundingClientRect().top < 40); addEventListener('scroll', kuro, { passive: true }); addEventListener('resize', kuro); kuro();
})();
