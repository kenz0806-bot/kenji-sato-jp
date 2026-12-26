/* 最初の画面の動き：いっせいにせり上がり、左から打たれ、決める所だけが半分沈んで待つ。約3秒で止まる */
(() => {
  'use strict';
  const R = document.documentElement, H = document.querySelector('.t-hero'), cv = H.querySelector('canvas'), E = H.querySelector('.t-enter'), ki = [...H.querySelectorAll('.ki')], B = window.BAN;
  const MEN = '#CADBA1', NAN = 16 / 27, hasamu = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const tomeru = () => R.matches('[data-ks-tomeru],[data-ugoki=tomeru]') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 打つ間（ミリ秒）。人の手のようにゆらし、読点のあとだけ長く休む
  const MA = [62, 78, 51, 84, 57, 70, 49, 66, 120, 58, 73, 52, 120, 64, 80, 47, 69, 90], UTSU = [.5]; MA.forEach((m, i) => UTSU.push(UTSU[i] + m * .00093));
  let b = null, u = 0, T = 0, K = [], O = null, s = .5, saki = .5, maku = true, ugoki = 0, mae = 0;

  const owari = () => { maku = false; H.classList.add('owari'); window.__ready = true; };
  const hakaru = () => {
    const h = H.getBoundingClientRect(), haba = e => { const r = e.getBoundingClientRect(); return [r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, r.width, r.height]; };
    O = haba(E); u = O[3] / 2; T = 27 * u / 128; K = ki.map(haba);
  };
  const iro = p => '#' + [[202, 218], [219, 241], [161, 84]].map(([a, c]) => Math.round(a + (c - a) * p).toString(16).padStart(2, '0')).join('');
  // takasa＝19字それぞれの高さ（0〜1）、sz＝決める所の沈み、p＝黄緑の満ち方
  const narabe = (takasa, sz, p) => {
    const L = [{ k: 'l', x: O[0], y: O[1], w: O[2] + 2, h: O[3] + 2, dan: u / 4, r: u * .07, z: -6, horu: 1 }];
    ki.forEach((e, i) => { const z = takasa ? takasa[i] * T : 0, ue = z > .06; if (ue) L.push({ k: 'h', x: K[i][0], y: K[i][1], w: K[i][2] - 2.2, h: K[i][3] - 2.2, r: u * .04, z }); });
    const z = T * (1 - sz);
    L.push({ k: 'l', x: O[0], y: O[1], w: O[2] - 2.2, h: O[3] - 2.2, dan: u / 4, r: u * .0625, z: Math.max(z, 0), men: Math.max(1.4, u * .02), ku: .1, c: iro(p), sk: T / 2 });
    return L;
  };
  const kaku = (takasa, sz, p) => {
    ki.forEach((e, i) => { const z = takasa ? takasa[i] * T : 0, ue = z > .06; e.classList.toggle('ue', ue); e.style.top = ue ? `${-z * NAN}px` : ''; });
    E.style.setProperty('--z', `${T * (1 - sz) * NAN}px`); b.kaku(narabe(takasa, sz, p), { ox: 0, oy: 0 });
  };
  const bai = ugoku => B.osoi() ? (ugoku ? .6 : 1) : B.bai(ugoku);
  const tomaru = () => { b.awaseru(bai(false)); kaku(null, s, 1); };

  // 開いてから約3秒
  let hajime = 0;
  const koma = () => {
    ugoki = 0; if (!maku) return; const t = (performance.now() - hajime) / 1000; if (t >= 2.7) { s = .5; tomaru(); owari(); yubi(saki); return; }
    const a = 1 - (1 - hasamu((t - .15) / .3)) ** 3;
    const z = UTSU.map(x => { const q = (t - x) / .07; return q <= 0 ? a : q < 1 ? 1 - q ** 2.6 : q < 1.7 ? .05 * Math.sin(Math.PI * (q - 1) / .7) : 0; });
    const p = hasamu((t - 2) / .4), e = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    kaku(z, 1 - a + (t < 2.4 ? .52 * e : .5 + .02 * (1 - hasamu((t - 2.4) / .25)) ** 2), hasamu((t - 1.75) / .2)); ugoki = requestAnimationFrame(koma);
  };

  // 触れると少し沈み、押すと底まで
  const shizumu = () => { const n = performance.now(), dt = Math.min(.05, (n - mae) / 1000); mae = n; s += (saki - s) * (1 - Math.exp(-dt * (saki === 1 ? 45 : 17))); const mada = Math.abs(saki - s) > .003; if (!mada) s = saki; kaku(null, s, 1); ugoki = mada ? requestAnimationFrame(shizumu) : 0; };
  const yubi = v => { saki = v; if (b && !maku && !ugoki && s !== v) { if (tomeru()) { s = v; kaku(null, s, 1); return; } mae = performance.now(); ugoki = requestAnimationFrame(shizumu); } };
  E.addEventListener('pointerenter', e => e.pointerType === 'mouse' && yubi(.7)); E.addEventListener('pointerleave', () => yubi(.5)); E.addEventListener('pointerdown', () => yubi(1)); addEventListener('pointerup', () => yubi(E.matches(':hover') ? .7 : .5)); addEventListener('pointercancel', () => yubi(.5));
  E.addEventListener('focus', () => E.matches(':focus-visible') && yubi(.7)); E.addEventListener('blur', () => yubi(.5)); addEventListener('pageshow', e => { if (e.persisted) yubi(.5); });

  const e0 = () => { b = null; H.classList.remove('gl'); ki.forEach(e => { e.classList.remove('ue'); e.style.top = ''; }); E.style.removeProperty('--z'); owari(); };   // 描けないときは、置いてある絵
  if (tomeru() || !B) return e0();
  b = B.tateru(cv, { men: MEN, tsubu: 'img/tsubu.webp', osokutemo: true, ushinatta: e0 }); if (!b) return e0();
  const osoi = setTimeout(() => { if (!hajime) e0(); }, 1200);   // 用意に手間取る機械では、動かさずに終わりの姿を出す
  b.dekitara(() => { if (!b || !maku) return; 
    // 見えないうちに1度描いて、最初のコマの引っかかりを無くす
    const g = b.gl; b.awaseru(bai(true)); hakaru(); b.kaku(narabe(ki.map(() => 1), 0, 0), { ox: 0, oy: 0 }); const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush();
    const matsu = () => { if (!b || !maku) return; if (f && g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED) { setTimeout(matsu, 16); return; } clearTimeout(osoi); hakaru(); H.classList.add('gl'); hajime = performance.now(); koma(); }; matsu();
  });
  // 大きさが変わったら、測り直して続ける
  const naosu = () => { if (!b || !H.classList.contains('gl')) return; ki.forEach(e => { e.style.top = ''; }); b.awaseru(bai(maku)); hakaru(); if (!maku) kaku(null, s, 1); };
  new ResizeObserver(naosu).observe(H); if (document.fonts) document.fonts.ready.then(naosu);
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
