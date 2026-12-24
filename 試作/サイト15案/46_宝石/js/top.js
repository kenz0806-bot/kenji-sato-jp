/* 最初の画面と、「貴社の決算は、どんな色ですか。」 */
(() => {
  'use strict';
  const D = document, $ = s => D.querySelector(s), KS = window.KS, I = window.KSishi; if (!I) return; const { Kumi, kiru, ugoki, TSUKI, SHU } = I;
  const mei = (t, c, o = {}) => { const e = D.createElement(t); e.className = c; for (const k in o) e.setAttribute(k, o[k]); return e; };

  // ── 最初の画面 ──
  const hero = $('#top'), waku = $('#h-waku'); if (hero && waku) {
    const YOKO = matchMedia('(min-width:901px)'), K = new Kumi($('#h-e'), waku, { tsuki: 3, kawatta: (k, R) => narabe(k, R) });
    // 境目：名前・列・下へ動かしたときの仕訳・上へ動かしたときの仕訳
    const S = [['流動資産と固定資産の境目', 0, '（借）現金預金　（貸）土地', '（借）機械装置　（貸）現金預金'], ['流動負債と固定負債の境目', 1, '（借）長期借入金　（貸）1年内返済予定の長期借入金', '（借）短期借入金　（貸）長期借入金'], ['固定負債と純資産の境目', 1, '（借）退職給付費用　（貸）退職給付引当金', '（借）新株予約権付社債　（貸）資本金'], ['いちばん上のふち', 2, '（借）買掛金　（貸）現金預金', '（借）商品　（貸）買掛金'], ['いちばん下のふち', 2, '（借）売掛金　（貸）売上高', '（借）給料手当　（貸）現金預金']]
      .map(([na, r, shita, ue]) => ({ na, r, bun: [shita, ue], e: mei('div', 'h-sakai', { role: 'slider', tabindex: 0, 'aria-orientation': 'vertical', 'aria-label': na, 'data-r': r }), p: 0, v: 0, g: 0 }));
    const shiwake = mei('p', 'h-shiwake', { 'aria-live': 'polite' }); for (const s of S) waku.append(s.e); waku.append(shiwake);
    // 境目を d だけ動かす（下へが正）。どの石も8%より小さくしない。動いたぶんを返す
    const ZEN = I.ZEN, SAI = .08, ugokasu = (j, d) => {
      const v = K.v, T = K.zentai(), m = Math.ceil(T * SAI), ku = (lo, hi) => { d = Math.round(kiru(d, Math.min(0, lo), Math.max(0, hi))) || 0; };
      if (j === 0) { ku(m - v.ca, v.fa - m); v.ca += d; v.fa -= d; } if (j === 1) { ku(m - v.cl, v.fl - m); v.cl += d; v.fl -= d; } if (j === 2) { ku(m - v.fl, v.eq - m); v.fl += d; v.eq -= d; }
      const huyasu = (a, b, aki) => Math.min(aki, ...['ca', 'fa', 'cl', 'fl', 'eq'].filter(n => n !== a && n !== b).map(n => Math.floor(v[n] / SAI) - T)), herasu = (a, b) => Math.min(T - ZEN * .7, Math.floor((v[a] - T * SAI) / (1 - SAI)) - 1, Math.floor((v[b] - T * SAI) / (1 - SAI)) - 1);
      if (j === 3) { ku(-huyasu('ca', 'cl', (K.y0 - 74) / K.s), herasu('ca', 'cl')); v.ca -= d; v.cl -= d; K.ue -= d; } if (j === 4) { ku(-herasu('ca', 'eq'), huyasu('ca', 'eq', (K.H - (YOKO.matches ? 34 : 12) - K.y1) / K.s - (YOKO.matches ? 0 : K.H - waku.offsetTop - waku.offsetHeight - 16) / K.s)); v.ca += d; v.eq += d; }
      return d; };
    let kesu = 0, deta = ''; const dasu = b => { clearTimeout(kesu); kesu = setTimeout(() => { shiwake.removeAttribute('data-miseru'); deta = ''; }, 2800); if (b !== deta) { deta = b; shiwake.textContent = b; } shiwake.setAttribute('data-miseru', ''); };
    const susumu = s => { const j = S.indexOf(s); s.muki = 0; if (!ugoki()) { const d = ugokasu(j, s.g - s.p); s.g = s.p = 0; if (d) dasu(s.bun[d > 0 ? 0 : 1]); K.egaku(true); return; }
      K.suru('s' + j, (t, dt) => { s.v += (130 * (s.g - s.p) - 21 * s.v) * dt; const n = s.v * dt + (s.ama || 0), d = Math.round(n), u = d ? ugokasu(j, d) : 0; s.ama = n - d; s.p += u; if (u !== d) { s.v = 0; s.ama = 0; if (!s.tsukami) s.g = s.p; } s.muki += u; if (Math.abs(s.muki) > 60) { dasu(s.bun[s.muki > 0 ? 0 : 1]); s.muki = 0; } if (!s.tsukami && Math.abs(s.v) < 60 && Math.abs(s.g - s.p) < 12) { s.g = s.p = s.v = 0; return false; } return s.tsukami ? Math.abs(s.v) > 8 || Math.abs(s.g - s.p) > 3 : true; }); };
    S.forEach((s, j) => {
      const e = s.e; let y = 0, g0 = 0, saki = 0;
      e.addEventListener('pointerdown', ev => { if (ev.button) return; ev.preventDefault(); e.setAttribute('data-yubi', ''); e.focus({ preventScroll: true }); e.setPointerCapture(ev.pointerId); y = ev.clientY + scrollY; g0 = s.p; s.g = s.p; saki = 0; s.tsukami = true; e.setAttribute('data-tsukami', ''); });
      e.addEventListener('pointermove', ev => { if (!s.tsukami) return; const d = ev.clientY + scrollY - y; if (!saki && Math.abs(d) < 3) return; saki = 1; s.g = g0 + d / K.s; susumu(s); });
      const hanasu = () => { if (!s.tsukami) return; s.tsukami = false; e.removeAttribute('data-tsukami'); if (s.g !== s.p) susumu(s); else { s.g = s.p = s.v = 0; } }; e.addEventListener('pointerup', hanasu); e.addEventListener('pointercancel', hanasu); e.addEventListener('lostpointercapture', hanasu);
      e.addEventListener('blur', () => e.removeAttribute('data-yubi')); e.addEventListener('keydown', ev => { const d = { ArrowDown: 150, ArrowUp: -150, PageDown: 600, PageUp: -600, End: 9999, Home: -9999 }[ev.key]; if (!d) return; ev.preventDefault(); e.removeAttribute('data-yubi'); s.g += d; susumu(s); });
    });
    // 境目の札と、読み上げる値を、石の場所に合わせる
    const narabe = (k, R) => {
      if (!waku.isConnected) return; const v = k.v, zentai = k.zentai(), y = [R[0].sen, R[3].sen, R[4].sen, k.y0, k.y1], zen = Math.round(zentai / ZEN * 100);
      // 割合は、足すと必ず100になるように丸める
      const P = {}; for (const L of [['ca', 'fa'], ['cl', 'fl', 'eq']]) { let a = 100; for (const n of L) a -= P[n] = Math.floor(v[n] / zentai * 100); for (const n of [...L].sort((i, j) => v[j] / zentai * 100 % 1 - v[i] / zentai * 100 % 1).slice(0, a)) P[n]++; }
      const T = [[P.fa, `流動資産${P.ca}%、固定資産${P.fa}%`], [P.fl, `流動負債${P.cl}%、固定負債${P.fl}%`], [P.eq, `固定負債${P.fl}%、純資産${P.eq}%`], [zen, `左右とも${zen}`], [200 - zen, `左右とも${zen}`]];
      S.forEach((s, i) => { s.e.style.transform = `translateY(${(y[i] - k.k.y).toFixed(1)}px)`; if (s.t !== T[i][1]) { s.t = T[i][1]; s.e.setAttribute('aria-valuemin', 0); s.e.setAttribute('aria-valuemax', 200); s.e.setAttribute('aria-valuenow', T[i][0]); s.e.setAttribute('aria-valuetext', T[i][1]); } });
      shiwake.style.transform = `translateY(${(k.y1 - k.k.y + (YOKO.matches ? 12 : 3)).toFixed(1)}px)`;
    }; K.egaku(true);
    // 光は、指やマウスのある方に
    const hikaru = (x, y) => { if (!ugoki() || S.some(s => s.tsukami) || K.shigoto.has('ha')) return; const r = waku.getBoundingClientRect(); K.hikari(kiru((x - r.left - r.width / 2) / (r.width * .72), -1.5, 1.5), kiru((y - r.top - r.height / 2) / (r.height * .72), -1.5, 1.5)); };
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hikaru(e.clientX, e.clientY); }); hero.addEventListener('pointerleave', () => ugoki() && K.hikari(.84, -.54));
    waku.addEventListener('touchmove', e => hikaru(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); waku.addEventListener('touchstart', e => hikaru(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    let moto = null; if (matchMedia('(pointer:coarse)').matches && !(window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission)) addEventListener('deviceorientation', e => { if (e.gamma == null || !K.mie || !ugoki()) return; moto ||= [e.gamma, e.beta]; const x = kiru((e.gamma - moto[0]) / 24, -1, 1), y = kiru((e.beta - moto[1]) / 24, -1, 1); if (Math.hypot(.84 + x - K.ht[0], -.54 + y - K.ht[1]) > .05 && !K.shigoto.has('ha') && !K.shigoto.has('to')) K.hikari(.84 + x, -.54 + y); });
    // すべり込み → そろう → 光る → 色が落ちる
    const HAIRI = YOKO.matches ? [['shita', .2, .92], ['shita', .52, .86], null, ['ue', .34, .8], ['migi', .46, .84], ['shita', .6, .9]] : [['hidari', .2, .86], ['hidari', .44, .86], null, ['migi', .3, .84], ['migi', .46, .84], ['migi', .6, .9]];
    const owari = () => { K.shigoto.clear(); K.zure = K.zure.map(() => [0, 0]); K.aka = K.otosu = K.nobi = 1; K.obi = [-3, .2, 0]; K.egaku(true); };
    if (ugoki() && scrollY < innerHeight * .6) { K.cv.style.visibility = 'hidden'; K.junbi.then(() => { K.cv.style.visibility = ''; K.hairu(HAIRI, () => K.tooru()); }); } else K.junbi.then(owari);
    D.addEventListener('ks:ugoki', () => { if (!ugoki()) { K.hi = K.ht = [.84, -.54]; owari(); } }); K.owari = owari; K.hairi = HAIRI; hero.kumi = K;
    // 触れたとき、つかめる所に短い線を出す
    let sen = 0; const sawaru = () => { waku.setAttribute('data-sawaru', ''); clearTimeout(sen); sen = setTimeout(() => waku.removeAttribute('data-sawaru'), 1500); }; waku.addEventListener('pointerenter', sawaru); waku.addEventListener('pointerdown', sawaru);
  }

  // ── 貴社の決算は、どんな色ですか。 ──
  const ba = $('#ishi'), iw = $('#i-waku'); if (ba && iw) {
    const RAN = ['ca', 'fa', 'cl', 'fl'].map(k => $('#i-' + k)), eq = $('#i-eq'), na = $('#i-na'), rei = $('#i-rei'), RA = [...ba.querySelectorAll('[name=i-tsuki]')]; let K = null, t = 3, w = I.wari(I.REI);
    const suuji = s => { s = s.normalize('NFKC').replace(/[,、\s]/g, ''); return /^(\d+\.?\d*|\.\d+)$/.test(s) ? s : null; };
    // 純資産は、字のけたのまま引き算する（大きい数でも、小数でも、ずれないように）
    const hiku = V => { const S = V.map(s => { const [a, b = ''] = s.split('.'); return [a || '0', b]; }), k = Math.max(...S.map(x => x[1].length)); let [a, b, c, d] = S.map(x => BigInt(x[0] + x[1].padEnd(k, '0'))), z = a + b - c - d; const m = z < 0n; if (m) z = -z; const t = z.toString().padStart(k + 1, '0'), u = k ? t.slice(-k).replace(/0+$/, '') : ''; return (m ? '△' : '') + BigInt(k ? t.slice(0, -k) : t).toLocaleString('ja-JP') + (u ? '.' + u : ''); };
    const iro = () => { const T = TSUKI[t], c = T.s; ba.style.setProperty('--men', T.men); ba.style.setProperty('--jii', T.ji); [['ca', 0], ['fa', 1], ['cl', 2], ['fl', 3], ['eq', 4]].forEach(([k, i]) => ba.querySelector(`[data-r=${k}]`).style.setProperty('--c', SHU[c[i]].c)); na.textContent = `${t}月　${SHU[c[4]].na}`; };
    const miru = sawatta => {
      const v = RAN.map(e => suuji(e.value)); RAN.forEach((e, i) => e.setAttribute('aria-invalid', v[i] === null)); eq.textContent = v.includes(null) ? '' : hiku(v); eq.style.fontSize = ''; if (eq.scrollWidth > eq.clientWidth) eq.style.fontSize = Math.max(11, 24 * eq.clientWidth / eq.scrollWidth - .5) + 'px';
      if (v.includes(null)) return; const n = I.wari(v); if (!n) return; w = n; rei.hidden = v.map(Number).join() !== I.REI.join(); ba.toggleAttribute('data-suki', n.ka > 0); { const [h, m] = [['ca', 'fa', 'ka'], ['cl', 'fl', 'eq']].map(L => L.filter(x => n[x] > 0).length); iw.setAttribute('aria-label', `${h + m}つの四角い石を、左に${h}つ、右に${m}つ組み合わせた絵`); } if (K) K.wariai(w); if (sawatta) shimau(); };
    const shimau = () => { KS.toki('iro', JSON.stringify({ w: [w.ca, w.fa, w.cl, w.fl], t })); D.dispatchEvent(new CustomEvent('ishi:kawatta')); };
    RAN.forEach(e => e.addEventListener('input', () => miru(true)));
    RA.forEach(r => r.addEventListener('change', () => { t = +r.value; iro(); if (K) K.tsukiKaeru(t); shimau(); }));
    const hajime = () => { if (K) return; const r = RA.find(x => x.checked); if (r) t = +r.value; iro(); miru(false); K = new Kumi($('#i-e'), iw, { tsuki: t, wari: w, naga: k => { if (innerWidth > 900) return k.k.h * .44; const r = Math.hypot(...k.hi) || .001; return Math.min(70, 27 / (Math.max(.05, -k.hi[1] / r) * (.25 + .75 * Math.min(r, 1.4)))); } }); ba.kumi = K; if (ugoki()) { K.aka = .8; K.otosu = K.nobi = 0; K.v = { ca: 5000, fa: 5000, ka: 0, cl: 3334, fl: 3333, eq: 3333 }; } K.junbi.then(() => { K.egaku(true); if (!ugoki()) return; let mita = false; new IntersectionObserver((e, o) => { if (!mita && e[e.length - 1].isIntersecting) { mita = true; o.disconnect(); K.wariai(w); K.tooru(); } }, { threshold: .55 }).observe(iw); }); };
    new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); hajime(); } }, { rootMargin: '500px' }).observe(ba); iro();
    ba.addEventListener('pointermove', e => { if (!K || !ugoki() || e.pointerType !== 'mouse') return; const r = iw.getBoundingClientRect(); K.hikari(kiru((e.clientX - r.left - r.width / 2) / (r.width * .72), .22, 1.5), kiru((e.clientY - r.top - r.height / 2) / (r.height * .72), -1.5, 1.5)); }); ba.addEventListener('pointerleave', () => K && ugoki() && K.hikari(.84, -.54));
    iw.addEventListener('touchmove', e => { if (!K || !ugoki()) return; const r = iw.getBoundingClientRect(), f = e.touches[0]; K.hikari(kiru((f.clientX - r.left - r.width / 2) / (r.width * .5), -1.5, 1.5), kiru((f.clientY - r.top - r.height / 2) / (r.height * .5), -1.5, 1.5)); }, { passive: true });
    D.addEventListener('ks:ugoki', () => { if (K && !ugoki()) { K.shigoto.clear(); K.hi = K.ht = [.84, -.54]; K.v = { ...w }; K.r = null; K.z = K.zai(t); K.men = I.iro(TSUKI[t].men); K.men2 = null; K.hiraki = 0; K.aka = K.otosu = K.nobi = 1; K.obi = [-3, .2, 0]; K.egaku(true); } });

    // 1枚の絵にする（数字は載せない）
    const mai = $('#i-mai'), osu = $('#i-ichimai'), ie = $('#i-mai-e'); let mae = '';
    const egaku = async () => {
      const W = 1200, H = 1500, T = TSUKI[t], c = D.createElement('canvas'), g = c.getContext('2d'), hx = 150, hy = 150, hw = 900, hh = 1034; c.width = W; c.height = H; g.fillStyle = T.men; g.fillRect(0, 0, W, H);
      const gc = D.createElement('canvas'); gc.width = W; gc.height = H; let R = null; try { R = I.tsukuru(gc); if (R) await R.junbi; } catch (e) { R = null; }
      const moto = { k: { x: hx, y: hy, w: hw, h: hh }, v: { ...w }, o: {}, ue: 0, hiraki: 1.4, z: Kumi.prototype.zai(t), zure: [0, 0, 0, 0, 0, 0].map(() => [0, 0]), zentai: Kumi.prototype.zentai }, L = Kumi.prototype.katachi.call(moto);
      if (R) { const S = 1034 * .92; R.kaku({ W, H, px: 1, ss: 8, men: I.iro(T.men), men2: null, sakai: null, me: [hx + hw / 2, hy + hh / 2, S * 3.3, S], hi: [.841, -.541, .14, 2.3], naga: 215, obi: [-3, .2, 0], aka: 1, kosa: .92, usu: .26, ten: .70, fuchi: 0, ishi: L }); g.drawImage(gc, 0, 0); R.suteru(); }
      else for (const i of L) if (i.h > .8) hira(g, i);
      const F = '"Kaisei Opti","Hiragino Mincho ProN","Noto Serif CJK JP",serif', b = '佐藤健司がいれば、決算を、見せたくなる。', d = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date()); try { await D.fonts.load(`500 38px ${F}`, b); await D.fonts.load(`400 26px ${F}`, d); } catch (e) { /* いまある字で書く */ }
      g.fillStyle = T.ji; g.textBaseline = 'alphabetic'; g.font = `500 38px ${F}`; g.fillText(b, hx, 1342); g.font = `400 25px ${F}`; g.fillText(d, hx, 1392);
      return new Promise(ok => c.toBlob(ok, 'image/png'));
    };
    const hira = (g, i) => { const m = Math.min(i.w, i.h), D4 = [.09, .09, .32], C = [['#121A33', .1], ['#FFFFFF', .14], ['#121A33', .2], ['#FFFFFF', .3]]; let x = i.x, y = i.y, w = i.w, h = i.h; g.fillStyle = i.z.c; g.fillRect(x, y, w, h); D4.forEach((p, n) => { const d = p * m, P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Q = [[x + d, y + d], [x + w - d, y + d], [x + w - d, y + h - d], [x + d, y + h - d]]; for (let j = 0; j < 4; j++) { const [q, a] = C[(j + n * 3) % 4]; g.globalAlpha = a; g.fillStyle = q; g.beginPath(); for (const z of [P[j], P[(j + 1) % 4], Q[(j + 1) % 4], Q[j]]) g.lineTo(...z); g.fill(); } g.globalAlpha = 1; x += d; y += d; w -= 2 * d; h -= 2 * d; }); };
    osu.addEventListener('click', async () => { if (osu.disabled) return; osu.disabled = true; try { const b = await egaku(); if (mae) URL.revokeObjectURL(mae); ie.src = mae = URL.createObjectURL(b); ie.alt = `${t}月の色の面に、四角い石を組み合わせた絵。下に「佐藤健司がいれば、決算を、見せたくなる。」`; await ie.decode().catch(() => {}); mai.showModal(); } finally { osu.disabled = false; } });
    mai.addEventListener('click', e => { if (e.target === mai) mai.close(); }); mai.addEventListener('close', () => osu.focus({ preventScroll: true }));
  }
})();
/* 文節で折れないブラウザでは、題を読点の後で折る */
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
