/* 業務の3つの図 */
(() => {
  'use strict';
  const D = document, KS = window.KS, ugoku = () => !KS || KS.ugoki(), hasamu = (a, b, c) => Math.max(a, Math.min(b, c));
  // 動いているあいだだけ、次のコマを頼む。f(経った秒) が true を返すと続く
  const mawasu = f => { let id = 0, mae = 0; const k = t => { const d = Math.min(.05, (t - mae) / 1000); mae = t; id = f(d) ? requestAnimationFrame(k) : 0; }; return () => { if (!id) { mae = performance.now(); id = requestAnimationFrame(k); } }; };
  const mietara = (e, f, wari = .5) => { if (!ugoku()) return; const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { o.disconnect(); f(); } }, { threshold: wari }); o.observe(e); };
  const nobiru = (z, a, b, d) => { const e = 1 - Math.exp(-d * z); return Math.abs(b - a) < .001 ? b : a + (b - a) * e; };

  /* 1　6つの作業。全体の日数は、前後のつながりから毎回計算する */
  const z1 = D.querySelector('[data-wz=nissu]'); if (z1) {
    const li = [...z1.querySelectorAll('li')], S = li.map(e => ({ e, moto: +e.dataset.n, n: +e.dataset.n, mae: e.dataset.mae ? e.dataset.mae.split(',').map(Number) : [], bou: e.querySelector('.wz-bou'), tsu: e.querySelector('.wz-tsumami'), hiku: e.querySelector('.wz-hiku') })), M = S.reduce((a, s) => a + s.moto, 0), suu = z1.querySelector('.wz-zentai b'), owari = z1.querySelector('.wz-owari'), tsuna = z1.querySelector('.wz-tsunagi'), sen = [...tsuna.querySelectorAll('path')];
    let narabi = true;
    const kumu = () => { // 早くていつ始まり、いつ終わるか。後ろからも数えて、余りの無い作業を見つける
      let t = 0; for (const s of S) { s.a1 = narabi ? Math.max(0, ...s.mae.map(j => S[j].o1)) : t; s.o1 = s.a1 + s.n; t = s.o1; } const Z = Math.max(...S.map(s => s.o1)); for (const s of S) s.oso = Z;
      if (narabi) for (let i = S.length - 1; i >= 0; i--) for (const j of S[i].mae) S[j].oso = Math.min(S[j].oso, S[i].oso - S[i].n);
      for (const s of S) { s.mu = !narabi || s.oso === s.o1; s.e.classList.toggle('mu', s.mu); s.tsu.setAttribute('aria-valuenow', s.n); s.tsu.setAttribute('aria-valuetext', s.n + '日'); s.hiku.setAttribute('aria-disabled', s.n < 2); } return Z;
    };
    const egaku = () => { let Z = 0; for (const s of S) { s.bou.style.left = s.a / M * 100 + '%'; s.bou.style.width = s.w / M * 100 + '%'; Z = Math.max(Z, s.a + s.w); } owari.style.left = Z / M * 100 + '%'; const t = String(Math.round(Z)); if (suu.textContent !== t) suu.textContent = t;
      for (const p of sen) { const j = +p.dataset.kara, i = +p.dataset.he, a = S[j], b = S[i]; p.setAttribute('d', `M${a.a + a.w} ${j + .5}H${b.a}V${i + .5}`); p.classList.toggle('mu', a.mu && b.mu && a.o1 === b.a1); } };
    const susumu = mawasu(d => { let u = false; S.forEach((s, i) => { const z = narabi && s.iri ? 5.2 - i * .35 : 13; s.a = nobiru(z, s.a, s.a1, d); s.w = nobiru(13, s.w, s.n, d); u = u || s.a !== s.a1 || s.w !== s.n; }); egaku(); return u; });
    const kawaru = () => { kumu(); tsuna.style.opacity = narabi ? 1 : 0; if (ugoku()) susumu(); else { for (const s of S) { s.a = s.a1; s.w = s.n; } egaku(); } };
    kumu(); for (const s of S) { s.a = s.a1; s.w = s.n; }
    if (ugoku()) { narabi = false; kumu(); for (const s of S) { s.a = s.a1; s.iri = 1; } tsuna.style.opacity = 0; egaku(); mietara(z1.querySelector('ol'), () => setTimeout(() => { if (!narabi) { narabi = true; kawaru(); } }, 650), .55); const owaru = () => { narabi = true; kumu(); tsuna.style.opacity = 1; for (const s of S) { s.a = s.a1; s.w = s.n; } egaku(); }; addEventListener('beforeprint', owaru); D.addEventListener('ks:ugoki', () => { if (!ugoku()) owaru(); }); }
    S.forEach((s, i) => {
      const kaeru = n => { n = hasamu(1, s.moto, n); if (!narabi) narabi = true; suu.parentElement.setAttribute('role', 'status'); for (const x of S) x.iri = 0; if (n !== s.n) s.n = n; kawaru(); };
      s.hiku.addEventListener('click', () => kaeru(s.n - 1)); let x0 = null, n0 = 0;
      s.tsu.addEventListener('pointerdown', e => { s.tsu.setPointerCapture(e.pointerId); x0 = e.clientX; n0 = s.n; });
      s.tsu.addEventListener('pointermove', e => { if (x0 === null) return; const n = Math.round(n0 + (e.clientX - x0) / (s.bou.parentElement.clientWidth / M)); if (hasamu(1, s.moto, n) !== s.n || !narabi) kaeru(n); });
      for (const t of ['pointerup', 'pointercancel']) s.tsu.addEventListener(t, () => { x0 = null; });
      s.tsu.addEventListener('keydown', e => { const n = { ArrowLeft: s.n - 1, ArrowDown: s.n - 1, ArrowRight: s.n + 1, ArrowUp: s.n + 1, Home: 1, End: s.moto }[e.key]; if (n !== undefined) { e.preventDefault(); kaeru(n); } });
    });
  }

  /* 2　200件の点。確かめる数と見逃した数は、いまの線で毎回かぞえる */
  const z2 = D.querySelector('[data-wz=ten]'); if (z2) {
    const men = z2.querySelector('.wz-men'), T = men.dataset.ten.split(';').map((q, i) => { const [y, x, g] = q.split(',').map(Number); return { y: y / 1000, x: x / 1000, g, b: (i + .5) / 200, i }; }), p = c => men.querySelector('.' + c), tsu = p('wz-tsumamu'), [naru, minu] = z2.querySelectorAll('.wz-kazu b'), mou = z2.querySelector('.wz-mou'), iu = p('wz-iu'), wakatta = new Set();
    let futatsu = false, X = 0, L = .62, X1 = 0, L1 = .62, u = 0, u1 = 0;
    const doko = t => { const f = hasamu(0, 1, (u * 1.5 - (t.i % 40) / 80)); return t.b + (t.x - t.b) * f * f * (3 - 2 * f); }, d = A => A.map(t => `M${(doko(t) * 1000).toFixed(1)} ${(1000 - t.y * 1000).toFixed(1)}h0`).join('');
    const egaku = () => {
      const na = t => t.y > L && (X <= .001 || t.x > X), A = T.filter(na), G = T.filter(t => t.g && !na(t)), W = T.filter(t => wakatta.has(t) || (futatsu && t.g && u > .8)); p('wz-p1').setAttribute('d', d(A)); p('wz-p0').setAttribute('d', d(T.filter(t => !na(t)))); for (const c of ['wz-w1', 'wz-w2', 'wz-w3']) p(c).setAttribute('d', d(W.filter(t => t.g)));
      p('wz-sen').setAttribute('d', X > .001 ? `M${X * 1000} 0V${1000 - L * 1000}H1000` : `M0 ${1000 - L * 1000}H1000`); tsu.style.left = (futatsu ? X * 100 : 94) + '%'; tsu.style.top = 100 - L * 100 + '%'; if (naru.textContent !== String(A.length)) naru.textContent = A.length; if (minu.textContent !== String(G.length)) minu.textContent = G.length;
      tsu.setAttribute('aria-valuenow', Math.round(L * 100)); tsu.setAttribute('aria-valuetext', `確かめる${A.length}件、見逃した${G.length}件`);
    };
    const susumu = mawasu(s => { X = nobiru(8, X, X1, s); L = nobiru(14, L, L1, s); if (Math.abs(L - L1) < .0015) L = L1; if (Math.abs(X - X1) < .0015) X = X1; u += hasamu(-s / 1.1, s / 1.1, u1 - u); egaku(); return X !== X1 || L !== L1 || Math.abs(u - u1) > .0005; });
    const kawaru = () => { if (ugoku()) susumu(); else { X = X1; L = L1; u = u1; egaku(); } };
    egaku(); mou.addEventListener('click', () => { futatsu = !futatsu; mou.setAttribute('aria-pressed', futatsu); z2.toggleAttribute('data-futatsu', futatsu); tsu.setAttribute('aria-label', futatsu ? '線の高さと、横の位置' : '線の高さ'); u1 = futatsu ? 1 : 0; X1 = futatsu ? .66 : 0; L1 = futatsu ? .42 : .62; iu.style.opacity = 0; kawaru(); });
    let tsukami = false; const he = e => { const r = men.getBoundingClientRect(); L1 = hasamu(.02, .98, 1 - (e.clientY - r.top) / r.height); if (futatsu) X1 = hasamu(.02, .98, (e.clientX - r.left) / r.width); kawaru(); };
    tsu.addEventListener('pointerdown', e => { tsukami = true; tsu.setPointerCapture(e.pointerId); }); tsu.addEventListener('pointermove', e => { if (tsukami) he(e); }); for (const t of ['pointerup', 'pointercancel']) tsu.addEventListener(t, () => { tsukami = false; });
    tsu.addEventListener('keydown', e => { const k = { ArrowUp: [0, .02], ArrowDown: [0, -.02], ArrowRight: [.02, 0], ArrowLeft: [-.02, 0] }[e.key]; if (!k) return; e.preventDefault(); L1 = hasamu(.02, .98, L1 + (k[1] || (futatsu ? 0 : k[0]))); if (futatsu) X1 = hasamu(.02, .98, X1 + k[0]); kawaru(); });
    // 点を押すと、その1件だけが分かる
    let tm = 0; men.addEventListener('click', e => { if (e.target === tsu) return; const r = men.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = null, k = 26; for (const t of T) { const q = Math.hypot(doko(t) * r.width - x, (1 - t.y) * r.height - y); if (q < k) { k = q; b = t; } } if (!b) return; wakatta.add(b); iu.textContent = b.g ? '誤り' : '誤りなし'; iu.style.left = hasamu(6, 94, doko(b) * 100) + '%'; iu.style.top = (1 - b.y) * 100 + '%'; iu.style.opacity = 1; clearTimeout(tm); tm = setTimeout(() => { iu.style.opacity = 0; }, 1600); egaku(); });
  }

  /* 3　角が4つの道。曲がりのきつい所ほど、本当に遅くなる */
  const z3 = D.querySelector('[data-wz=shuu]'); if (z3) {
    const michi = z3.querySelector('.wz-m2'), ten = z3.querySelector('.wz-ten'), to = [...z3.querySelectorAll('.wz-to')], fu = [...z3.querySelectorAll('.wz-f')], bou = [...z3.querySelectorAll('.wz-nagasa i')], N = 600, L = michi.getTotalLength(), P = Array.from({ length: N + 1 }, (_, i) => { const q = michi.getPointAtLength(L * i / N); return [q.x, q.y]; }), h = L / N;
    const kk = P.map((p, i) => { const a = P[(i - 5 + N) % N], b = P[(i + 5) % N], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], c = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs(2 * (u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v) * c)); });
    const tomari = to.map(c => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'); let b = 0, d = 1e9; P.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; b = i; } }); return b; });
    const shuu = (G, jou, tomaru, machi) => { // 1周ぶんの速さと時刻
      const v = kk.map(k => Math.min(jou, Math.sqrt(G / Math.max(k, 1e-6)))); if (tomaru) for (const i of tomari) v[i] = 0; for (let w = 0; w < 2; w++) { for (let i = 2 * N - 1; i >= 0; i--) v[i % N] = Math.min(v[i % N], Math.sqrt(v[(i + 1) % N] ** 2 + 2 * G * h)); for (let i = 1; i <= 2 * N; i++) v[i % N] = Math.min(v[i % N], Math.sqrt(v[(i - 1) % N] ** 2 + 2 * G * .62 * h)); }
      const t = [0]; for (let i = 1; i <= N; i++) t.push(t[i - 1] + 2 * h / (v[i - 1] + v[i % N]) + (tomaru && tomari.includes(i - 1) ? machi : 0)); return { t, T: t[N], machi: tomaru ? tomari.map(i => [t[i], machi]) : [] };
    };
    const A = shuu(520, 260, true, 1.0), B = shuu(760, 520, false, 0), W = A.T;
    const nagasa = (k, t) => { const s = k ? B : A; bou[k].style.width = Math.min(t, s.T) / W * 100 + '%'; bou[k].querySelectorAll('b').forEach((b, j) => { const [a, m] = s.machi[j], z = hasamu(0, m, t - a); b.style.left = t > 0 ? a / Math.min(t, s.T) * 100 + '%' : 0; b.style.width = t > 0 ? z / Math.min(t, s.T) * 100 + '%' : 0; }); };
    while (bou[0].children.length < tomari.length) bou[0].append(D.createElement('b'));
    const oku = (s, t) => { let a = 0, b = N; while (b - a > 1) { const c = a + b >> 1; s.t[c] <= t ? a = c : b = c; } const f = hasamu(0, 1, (t - s.t[a] - (s.machi.find(m => m[0] === s.t[a]) || [0, 0])[1]) / Math.max(1e-6, s.t[b] - s.t[a] - (s.machi.find(m => m[0] === s.t[a]) || [0, 0])[1])), p = P[a], q = P[b]; ten.setAttribute('cx', p[0] + (q[0] - p[0]) * f); ten.setAttribute('cy', p[1] + (q[1] - p[1]) * f); return a; };
    const owari = () => { nagasa(0, 99); nagasa(1, 99); oku(B, B.T); for (const c of to) c.classList.remove('mada'); for (const f of fu) f.classList.remove('kakureru'); }; owari();
    let k = 0, t = 0, tsugi = false, mieru = true, deta = false; const susumu = mawasu(d => { if (!mieru || !deta) return false; t += d; const s = k ? B : A, i = oku(s, t); nagasa(k, t); if (!k) tomari.forEach((q, j) => { if (t >= s.t[q]) fu[j].classList.remove('kakureru'); }); else tomari.forEach((q, j) => { if (i >= q) to[j].classList.remove('mada'); }); if (t < s.T) return true; if (tsugi && !k) { hajime(1, false); return true; } return false; });
    const hajime = (n, renzoku) => { k = n; t = 0; tsugi = renzoku; if (!n) { for (const f of fu) f.classList.add('kakureru'); nagasa(1, 0); } for (const c of to) c.classList.add('mada'); nagasa(n, 0); };
    const osu = [...z3.querySelectorAll('[data-shuu]')], kiru = () => { for (const b of osu) b.disabled = !ugoku(); if (!ugoku()) { deta = false; owari(); } }; kiru(); D.addEventListener('ks:ugoki', kiru);
    if (ugoku()) { hajime(0, true); mietara(z3.querySelector('.wz-men'), () => setTimeout(() => { if (ugoku()) { deta = true; susumu(); } }, 400), .7); addEventListener('beforeprint', () => { deta = false; owari(); }); }
    new IntersectionObserver(([e]) => { mieru = e.isIntersecting; if (mieru && deta && t < (k ? B : A).T) susumu(); }).observe(z3);
    for (const b of osu) b.addEventListener('click', () => { const n = +b.dataset.shuu - 1; if (n) { nagasa(0, 99); for (const f of fu) f.classList.remove('kakureru'); } hajime(n, !n); deta = true; susumu(); });
  }
})();
