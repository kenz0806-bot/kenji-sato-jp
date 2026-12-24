/* 業務の3つの図。線も数も、式から出す */
(() => {
  'use strict';
  const D = document, M = window.MICHI, KS = window.KS; if (!M) return;
  const { TAU, DEG, toku } = M, { sin, cos, sqrt, min, max, floor, exp } = Math, hasami = (x, a = 0, b = 1) => min(b, max(a, x)), nameraka = u => u * u * (3 - 2 * u);
  const el = (t, a, oya) => { const e = D.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (oya) oya.append(e); return e; }, f2 = n => n.toFixed(2);
  // 紙に刷るときは、終わりの姿にする
  let kami = false; const ugoki = () => !kami && KS.ugoki(), zenbu = []; addEventListener('beforeprint', () => { kami = true; zenbu.forEach(k => k(performance.now(), 0)); }); addEventListener('afterprint', () => { kami = false; dispatchEvent(new Event('resize')); });
  // 見えているあいだだけ、まわす
  const miru = (e, koma) => { zenbu.push(koma); let on = false, raf = 0, mae = 0; const k = n => { raf = 0; const d = min(.1, (n - mae) / 1000 || 0); mae = n; if (koma(n, d) !== false && on && !D.hidden && ugoki()) raf = requestAnimationFrame(k); }, yobu = () => { if (on && !raf && !D.hidden) { mae = performance.now(); raf = requestAnimationFrame(k); } }; new IntersectionObserver(L => { on = L[0].isIntersecting; yobu(); }, { rootMargin: '10% 0px' }).observe(e); D.addEventListener('visibilitychange', yobu); D.addEventListener('ks:ugoki', yobu); addEventListener('scroll', yobu, { passive: true }); addEventListener('resize', yobu); return yobu; };

  // 図がまるごと見えた所を0、頭の下に着いた所を1とした、送りの進み
  const okuri = (fig, ato = 0) => { const r = fig.getBoundingClientRect(), a = parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--a')) || 68, z = innerHeight - r.height - a - 16; return hasami((innerHeight - 8 - r.bottom + ato) / max(140, z + ato)); };

  // 画面に留まっているあいだの進み。留まらない画面では、上の送りの進みを使う
  const tomari = (fig, kawari) => { const art = fig.closest('article'), g = getComputedStyle(fig); if (g.position !== 'sticky') return kawari(); const kara = art.querySelector('h3').getBoundingClientRect().bottom + parseFloat(getComputedStyle(art).rowGap), made = art.getBoundingClientRect().bottom - parseFloat(getComputedStyle(art).paddingBottom) - fig.offsetHeight; return (parseFloat(g.top) - kara) / max(1, made - kara); };

  // 留まっている文が画面より長いとき（例をひらいたとき）は、下の端がそろう所まで送る
  { const L = [...D.querySelectorAll('#works .t-waza > div')], soroeru = () => { const a = (parseFloat(getComputedStyle(D.documentElement).getPropertyValue('--a')) || 68) + 14; for (const d of L) { const z = innerHeight - d.offsetHeight - 20; d.style.top = z < a ? z + 'px' : ''; } }; const o = new ResizeObserver(soroeru); for (const d of L) o.observe(d); addEventListener('resize', soroeru); soroeru(); }

  /* 1　同じ時間ごとの12の扇 */
  { const fig = D.querySelector('.zu-ogi'); if (fig) {
    const te = fig.querySelector('input'), hako = fig.querySelector('.zu-e'), s = (hako.replaceChildren(), el('svg', { viewBox: '0 0 600 500' }, hako)), CX = 300, CY = 250, b = 222, PH = 190 * DEG, SHUU = 8.4;
    const ogi = [...Array(12)].map((_, k) => el('path', { class: k === 11 ? 'o o-m' : k % 2 ? 'o o-u' : 'o' }, s)), hi = el('g', { class: 'hi' }, s); el('circle', { r: 8 }, hi); el('circle', { r: 1.9, class: 'zn' }, hi);
    const ato = [...Array(9)].map((_, i) => el('circle', { class: 'zn', r: f2(4.6 * (1 - i / 9) ** .8), opacity: f2(.5 * (1 - i / 9)) }, s)), ten = el('circle', { class: 'zn', r: 6.5 }, s);
    let e = -1, ME = .6, a, ox, oy, sawatta = false, M0 = 2.2, noko = 2 * TAU;
    const oku = (E, r = 1) => { const x = a * (cos(E) - e) * r, y = b * sin(E) * r; return [ox + x * cos(PH) - y * sin(PH), oy - x * sin(PH) - y * cos(PH)]; };
    const kaku = () => { a = b / sqrt(1 - e * e); ox = CX + a * e * cos(PH); oy = CY - a * e * sin(PH); hi.setAttribute('transform', `translate(${f2(ox)} ${f2(oy)})`);
      ogi.forEach((p, k) => { const A = toku(k * TAU / 12, e), Z = toku((k + 1) * TAU / 12, e), z = Z <= A ? Z + TAU : Z; let d = `M${f2(ox)} ${f2(oy)}`; for (let i = 0; i <= 28; i++) d += 'L' + oku(A + (z - A) * i / 28).map(f2).join(' '); p.setAttribute('d', d + 'Z'); }); };
    // 玉は2周で止まる。触れると、また1周
    const sawaru = () => { noko = max(noko, TAU); yobu(); }; te.addEventListener('input', () => { sawatta = true; sawaru(); }); fig.addEventListener('pointerenter', sawaru);
    const yobu = miru(fig, (n, d) => { if (!sawatta) te.value = ugoki() ? 100 * hasami((tomari(fig, () => okuri(fig)) - .1) / .72) : 100;
      const m = .6 * (1 - nameraka(te.value / 100)), mae = e; ME += (m - ME) * (ugoki() ? 1 - exp(-d * 7) : 1); if (Math.abs(ME - m) < .0004) ME = m; if (e !== ME) { e = ME; kaku(); }
      if (ugoki()) { const k = min(noko, d * TAU / SHUU * min(1, noko / .7 + .04)); noko -= k; M0 += k; } const [x, y] = oku(toku(M0, e)); ten.setAttribute('cx', f2(x)); ten.setAttribute('cy', f2(y)); ato.forEach((c, i) => { const [x, y] = oku(toku(M0 - (i + 1) * .075, e)); c.setAttribute('cx', f2(x)); c.setAttribute('cy', f2(y)); }); return noko > 0 || ME !== m; });
    e = .6; kaku(); e = -1; } }

  /* 2　直す所と、要る力 */
  { const fig = D.querySelector('.zu-zure'); if (fig) {
    const te = fig.querySelector('input'), hako = fig.querySelector('.zu-e'), s = (hako.replaceChildren(), el('svg', {}, hako)), P = {}; for (const [k, t, c] of [['yotei', 'path', 'ten'], ['soto', 'path', 'usu'], ['jissai', 'path', 'futo'], ['modori', 'path', 'futo'], ['chikara', 'path', 'ya'], ['saki', 'circle', 'wa2'], ['saki2', 'circle', 'zn'], ['moto', 'circle', 'zn'], ['naosu', 'circle', 'zn'], ['ima', 'circle', 'ao']]) P[k] = el(t, { class: c }, s);
    P.saki.setAttribute('r', 11); P.saki2.setAttribute('r', 2.2); P.moto.setAttribute('r', 3.4); P.naosu.setAttribute('r', 5); P.ima.setAttribute('r', 4);
    let W = 0, H, kyori, zure, sawatta = false, u = .86, toki = 0, noko = 2; const X0 = 14, X1 = 22;
    // 力 ＝ ずれの角度 × 行き先までの距離 ÷ 残りの時間（全体の距離も時間も1とする）
    const CHIKARA = (kakudo, noko) => kakudo * 1 / noko;
    const hakaru = () => { W = hako.clientWidth; H = W < 560 ? 250 : max(300, min(400, W * .3)); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('height', H); kyori = W - X0 - X1; zure = (W < 560 ? 13 : 5.2) * DEG; };
    const michi = t => H - 64 - (W < 560 ? 26 : 54) * 4 * t * (1 - t), ten = (t, d) => [X0 + kyori * t, michi(t) - d], sen = (A, Z, d) => { let o = ''; for (let i = 0; i <= 60; i++) { const t = A + (Z - A) * i / 60; o += (i ? 'L' : 'M') + ten(t, d(t)).map(f2).join(' '); } return o; };
    const yobu = miru(fig, (n, dt) => { if (!W || W !== hako.clientWidth) hakaru(); if (!sawatta) te.value = ugoki() ? 86 - 68 * nameraka(hasami((okuri(fig) - .08) / .72)) : 24;
      const m = te.value / 100; u += (m - u) * (ugoki() ? 1 - exp(-dt * 12) : 1); if (Math.abs(u - m) < 4e-4) u = m; const D0 = Math.tan(zure) * kyori, hanare = t => D0 * t, modoru = t => D0 * u * (1 - t) / (1 - u);
      P.yotei.setAttribute('d', sen(0, 1, () => 0)); P.jissai.setAttribute('d', sen(0, u, hanare)); P.soto.setAttribute('d', sen(u, 1, hanare)); P.modori.setAttribute('d', sen(u, 1, modoru));
      const [x, y] = ten(u, hanare(u)), [ax, ay] = ten(1, 0), [bx, by] = ten(0, 0), F = CHIKARA(zure, 1 - u), L = F / zure * (W < 560 ? 9 : 15); P.saki.setAttribute('cx', ax); P.saki.setAttribute('cy', ay); P.saki2.setAttribute('cx', ax); P.saki2.setAttribute('cy', ay); P.moto.setAttribute('cx', bx); P.moto.setAttribute('cy', by); P.naosu.setAttribute('cx', f2(x)); P.naosu.setAttribute('cy', f2(y));
      P.chikara.setAttribute('d', `M${f2(x)} ${f2(y - 9 - L)}V${f2(y - 10)}M${f2(x - 4.5)} ${f2(y - 17)}L${f2(x)} ${f2(y - 9)}L${f2(x + 4.5)} ${f2(y - 17)}`); fig.dataset.chikara = F.toFixed(5); fig.dataset.nagasa = L.toFixed(2);
      if (ugoki() && noko) { toki += dt / 6.5; if (toki >= 1.12) { toki = 0; noko--; } const t = min(1, toki), [px, py] = ten(t, t < u ? hanare(t) : modoru(t)); P.ima.setAttribute('cx', f2(px)); P.ima.setAttribute('cy', f2(py)); P.ima.setAttribute('opacity', f2(min(1, toki * 12) * hasami((1.12 - toki) / .1))); } else P.ima.setAttribute('opacity', 0); return noko > 0 || u !== m; });
    const sawaru = () => { noko = max(noko, 1); yobu(); }; te.addEventListener('input', () => { sawatta = true; sawaru(); }); fig.addEventListener('pointerenter', sawaru); } }

  /* 3　止まる時間のある秒読み */
  { const fig = D.querySelector('.zu-byou'); if (fig) {
    const su = fig.querySelector('b'), tani = fig.querySelector('.byou-su span'), tome = fig.querySelector('.byou-tome'), TOMARU = [24, 12, 3], MA = 12; let dashita = '';
    // 進み（0〜80）→ 数。3か所で、12ぶん止まる
    const kazoe = u => { let n = 36; for (const t of TOMARU) { if (u < n - t) return [n - floor(u), 0]; u -= n - t; n = t; if (u < MA) return [n, 1]; u -= MA; } return [n - floor(u), 0]; };
    const dasu = (n, on) => { const k = n + ',' + on; if (k === dashita) return; dashita = k; su.textContent = Math.abs(n); tani.textContent = n > 0 ? 'か月前' : n < 0 ? 'か月後' : ''; tome.toggleAttribute('data-on', !!on); };
    miru(fig, () => { if (!ugoki()) dasu(12, 1); else dasu(...kazoe(80.99 * hasami((tomari(fig, () => (innerHeight * .82 - fig.getBoundingClientRect().top) / (innerHeight * .82 - 84)) - .03) / .92))); return false; }); } }
})();
