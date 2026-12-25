/* 最初の画面：筒・1本の棒・紙。下の場面（字の組み変え・お問い合わせの筒）は js/shita.js、縦長の絵は js/katami.js */
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = (s, e) => (e || D).querySelector(s), $$ = (s, e) => [...(e || D).querySelectorAll(s)], KS = window.KS, hero = $('.t-hero');
  window.__ready = true; if (!hero || !window.Furu) return;
  const PI = Math.PI, kiru = (x, a, b) => x < a ? a : x > b ? b : x, nami = (a, b, x) => { x = kiru((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, maze = (a, b, k) => a + (b - a) * k;
  const tsukuru = h => { const t = D.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }, ni = n => String(n + 1).padStart(2, '0');
  const ma = $('.t-e'), toi = $('.n-toi'), KA = $$('.n-k'), butai = $('.n-butai'), sen = $('.n-sen'), mei = $('.t-mei'), kaki = $('.t-kaki'), copy = $('.t-copy'), shita = $('.t-shita');

  // 置くもの
  const cv = tsukuru('<canvas class="n-e"></canvas>'), tsumami = tsukuru('<div class="n-tsumami"></div>'), kage = tsukuru('<i class="n-kagebou" aria-hidden="true"></i>'), bou = tsukuru('<i class="n-bou" aria-hidden="true"></i>');
  const dougu = tsukuru('<div class="n-dougu"><div class="n-te"><button type="button" class="n-hiku">1本、引く</button><p class="n-nokori">監査の前に確かめること、全部で<b>20</b>本</p><p class="n-hoka"><button type="button" class="n-moji n-furu" hidden>スマホを振って引く</button><button type="button" class="n-moji n-saisho" hidden>はじめから</button></p></div></div>');
  const ban = tsukuru('<button type="button" class="n-ban"><b>00</b>確かめること</button>');
  const kami = tsukuru('<div class="n-kami" role="region" aria-label="確かめること"><i class="n-jiku" aria-hidden="true"></i><div class="n-men"><p class="n-no">00</p><div class="n-bun" aria-live="polite"><p class="n-fuda">確かめること</p><p class="n-koto"></p><p class="n-fuda">つまずきやすい点</p><p class="n-ten"></p><p class="n-saki"><a href="services.html"></a></p></div><div class="n-soko"><p class="n-nokori">全部で<b>20</b>本</p><button type="button" class="n-moji n-eni">画像で保存</button><button type="button" class="n-moji n-toji">閉じる</button></div></div><p class="n-pdf"><a href="https://www.kenji-sato.jp/closing-controls-check.pdf" target="_blank" rel="noopener">期末前・監査前の20項目（PDF）</a></p></div>');
  ma.append(cv); butai.append(ban, kami); hero.append(tsumami, kage, bou, dougu); kami.inert = true;
  const te = $('.n-te', dougu), hiku = $('.n-hiku', dougu), saisho = $('.n-saisho', dougu), furuBo = $('.n-furu', dougu);

  let BUN = null; const yomu = KS.data('tenken').then(x => { BUN = x; }).catch(() => { te.hidden = true; });
  let T = null; try { T = window.Tsutsu && Tsutsu(cv); } catch (e) { }
  if (!T) ma.setAttribute('data-shizu', '');
  const F = Furu({ r: 100, x: 0, y: 0, a: -.1, ph: .34 });

  // 大きさと、筒の置き場所。立っている所・逆さになる所・落ち着く所
  let W = 1, H = 1, k = 1, sp = false, r = 100, BA = {};
  const hakaru = () => {
    const o = hero.getBoundingClientRect(), b = butai.getBoundingClientRect(); W = hero.clientWidth; H = hero.clientHeight; sp = W <= 820;
    const q = parseFloat(getComputedStyle(toi).fontSize), tx = toi.offsetLeft, ty = toi.offsetTop, by = b.top - o.top, bx = b.left - o.left, gyou = q * 1.16;
    if (!sp) {
      const sita = by + b.height + 8, ue = ($('.a') || mei).offsetHeight + 8; r = kiru(Math.min(W * .080, H * .130, (sita - ue) / 4.04), 58, 150); hero.style.removeProperty('--s');
      const mi = (tx + q * 6.3 + W) / 2; // 題の右の外の、まん中
      BA = { tatsu: [mi, ty + gyou + r * .22, -.1], furu: [mi, ty + gyou * 1.02, PI + .12], sumu: [W - bx * .55 - r * 1.42, Math.min(by + b.height * .5 - r * .16, sita - r * 2.02), PI + .22] };
    } else {
      const at = ($('.a') || mei).offsetHeight; r = kiru(Math.min(W * .09, (by + b.height - at) / 4.04), 33, 84); hero.style.setProperty('--s', kiru((W * .5 + 84 > 300 ? Math.min(W * .049, 22) : 16) / q, .1, .5).toFixed(4));
      const mi = W - r * 1.2 - 2;
      BA = { tatsu: [mi, ty + q * 1.12 * 1.35, -.1], furu: [mi, ty + q * 1.12 * 2.05, PI + .12], sumu: [W - 4 - r * 1.24, at + 8 + r * 2.0, PI - .18] };
    }
    k = Math.min(devicePixelRatio || 1, 1.5) * komakasa;
    if (T) T.ookisa(W, H, k);
  };
  let komakasa = 1;

  // うしろの字を、筒ごしに見る絵へ写す
  const E = [D.createElement('canvas'), D.createElement('canvas')], KQ = new Float32Array(16), KT = new Float32Array(16), haba = D.createRange();
  const hai = (i, w, h) => { const e = E[i], a = Math.round(w), b = Math.round(h); if (e.width !== a || e.height !== b) { e.width = a; e.height = b; } const c = e.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, a, b); return c; };
  const ASC = {}; const asc = (c, f) => ASC[f] || (c.font = f, ASC[f] = c.measureText('字').fontBoundingBoxAscent);
  const kaku = (c, el, o, usu) => {
    const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') return; usu *= +s.opacity; if (usu < .02) return;
    const B = el.getBoundingClientRect(), x = B.left - o.left, y = B.top - o.top, iro = s.backgroundColor;
    if (el.matches('.n-sen,.n-jiku')) { const g = el.matches('.n-sen'), G = g ? c.createLinearGradient(0, y, 0, y + B.height) : c.createLinearGradient(x, 0, x + B.width, 0); G.addColorStop(0, '#CDB083'); G.addColorStop(.3, '#F7EACF'); G.addColorStop(.55, '#F1DFBB'); G.addColorStop(1, '#B8945F'); c.globalAlpha = usu; c.fillStyle = G; c.fillRect(x, y, B.width, B.height); c.fillStyle = '#DC4C2C'; if (g) c.fillRect(x + 14, y, 13, B.height); else c.fillRect(x, y + 13, B.width, 12); return; }
    if (el.matches('.n-men')) { c.globalAlpha = usu; const G = c.createLinearGradient(x, 0, x + 60, 0); G.addColorStop(0, '#E4E6EC'); G.addColorStop(.45, '#FBFBFC'); G.addColorStop(1, '#FFF'); c.fillStyle = G; c.fillRect(x, y, B.width, B.height); }
    else if (!/, 0\)$|transparent/.test(iro)) { c.globalAlpha = usu; c.fillStyle = iro; c.fillRect(x, y, B.width, B.height); }
    for (const n of el.childNodes) {
      if (n.nodeType === 1) { kaku(c, n, o, usu); continue; } if (n.nodeType !== 3 || !n.data.trim()) continue;
      const f = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, a = asc(c, f), sita = /underline/.test(s.textDecorationLine); c.font = f; c.fillStyle = s.color; c.globalAlpha = usu;
      for (let i = 0; i < n.length; i++) { if (/\s/.test(n.data[i]) && n.data[i] !== '　') continue; haba.setStart(n, i); haba.setEnd(n, i + 1); const q = [...haba.getClientRects()].pop(); if (!q || !q.width) continue; c.fillText(n.data[i], q.left - o.left, q.top - o.top + a); if (sita) c.fillRect(q.left - o.left, q.bottom - o.top + 1, q.width, 1); }
    }
  };
  const utsusu = () => { // いつもの字
    if (!T) return; const c = hai(0, W * k, H * k), o = hero.getBoundingClientRect(); c.setTransform(k, 0, 0, k, 0, 0); c.textBaseline = 'alphabetic';
    if (ba === 'kotae') { if (!hero.hasAttribute('data-kami')) kaku(c, copy, o, 1), kaku(c, kaki, o, 1), senAri && kaku(c, sen, o, 1); }
    kaku(c, mei, o, 1); kaku(c, shita, o, 1); if (hiraita) kaku(c, $('.n-jiku', kami), o, 1), kaku(c, $('.n-men', kami), o, 1); c.globalAlpha = 1; T.ji(0, E[0]);
  };
  const utsusuToi = () => { // 問いの字。大きく組んだときの場所のまま写しておき、かたまりごとに動かして読む
    if (!T) return; const c = hai(1, W * k, H * k), s = getComputedStyle(toi), f = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, q = parseFloat(s.fontSize); c.setTransform(k, 0, 0, k, 0, 0); c.font = f; const m = c.measureText('字'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent;
    KA.forEach((e, i) => { const x = toi.offsetLeft + e.offsetLeft, y = toi.offsetTop + e.offsetTop, h = e.offsetHeight; [...e.textContent].forEach((j, n) => c.fillText(j, x + n * q * .98, y + (h - a - d) / 2 + a)); KQ.set([x, y, x + e.offsetWidth, y + h], i * 4); }); T.ji(1, E[1]);
  };
  let toiIro = [.082, .09, .11];
  const toiYomu = () => { const o = hero.getBoundingClientRect(); KA.forEach((e, i) => { const b = e.getBoundingClientRect(); KT.set([b.left - o.left, b.top - o.top, b.width / e.offsetWidth, 1], i * 4); }); const m = getComputedStyle(toi).color.match(/[\d.]+/g); if (m) toiIro = m.slice(0, 3).map(v => v / 255); };

  // いまの場面
  let toita = performance.now(), toiNaga = .64, yureru = 0, shizuT = 0, furuKazu = 0, ba = '', toki = 0, shiro = 9, shiroA = null, saishoNo = -1, senAri = false, hiraita = false, kamiNo = -1, tobi = null, toiUgoku = 0, utsusuAto = [], hikiKazu = 0;
  const kaeru = b => { ba = b; hero.setAttribute('data-ba', b); toiUgoku = 1.2; utsusuAto = [0, .55, 1.25]; };
  const kazu = n => { saisho.hidden = n > 18; saisho.toggleAttribute('data-kara', !n); if (n && $('.n-kara', te)) $('.n-kara', te).remove(); hiku.hidden = !n; $('.n-te .n-nokori', dougu).hidden = !n; furuDasu(); };
  const furuDasu = () => { if (F.yure && hikiKazu > furuKazu) delete furuBo.dataset.ari; furuBo.hidden = !furuBo.dataset.ari || !F.nokori || !iki(); };
  const senDasu = no => { saishoNo = no; senAri = true; hero.setAttribute('data-sen', ''); $('b', ban).textContent = ni(no); ban.setAttribute('aria-label', ni(no) + '　確かめることを開く'); };

  // 飛ぶ棒。しっぽではなく、まん中・向き・長さで動かす
  const oku = (x, y, a, l, h, s, u) => {
    const tx = x - Math.cos(a) * l / 2, ty = y - Math.sin(a) * l / 2; bou.style.cssText = `visibility:visible;width:${l.toFixed(1)}px;height:${h.toFixed(2)}px;margin-top:${(-h / 2).toFixed(2)}px;--saki:${s.toFixed(1)}px;transform:translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(${a.toFixed(4)}rad)`;
    kage.style.cssText = `visibility:visible;width:${l.toFixed(1)}px;height:${h.toFixed(2)}px;margin-top:${(-h / 2).toFixed(2)}px;opacity:${(.9 - u * .35).toFixed(2)};transform:translate(${(tx + 3 + 13 * u).toFixed(2)}px,${(ty + 5 + 20 * u).toFixed(2)}px) rotate(${a.toFixed(4)}rad)`;
  };
  const kakusu = () => { bou.style.visibility = kage.style.visibility = 'hidden'; };
  const saki = () => { // 棒が行き着く所
    const o = hero.getBoundingClientRect(); if (tobi.yuki === 'sen') { const b = sen.getBoundingClientRect(); return { x: b.left - o.left + b.width / 2, y: b.top - o.top + b.height / 2, a: PI, l: b.width, h: b.height, s: 38 }; }
    const b = $('.n-jiku', kami).getBoundingClientRect(); return { x: b.left - o.left + b.width / 2, y: b.top - o.top + b.height / 2, a: PI * 1.5, l: b.height, h: b.width, s: 34 };
  };
  const tobasu = (no, v, yuki) => { const c = F.kuchi(), l = Furu.L * F.T.r * c.k, x = c.x + Math.cos(c.a) * l * .5, y = c.y + Math.sin(c.a) * l * .5; tobi = { no, yuki, t: 0, x, y, a: c.a, l, h: Furu.RR * 2 * F.T.r, s: .14 * F.T.r * c.k, vx: Math.cos(c.a) * v * F.T.r, vy: Math.sin(c.a) * v * F.T.r }; oku(x, y, c.a, l, tobi.h, tobi.s, 1); };
  const tobu = dt => {
    const t = tobi; t.t += dt; const d = t.yuki === 'sen' ? .66 : .60, u = Math.min(1, t.t / d), g = saki(), u2 = u * u, u3 = u2 * u, a0 = 2 * u3 - 3 * u2 + 1, m0 = (u3 - 2 * u2 + u) * d * .55, a1 = 3 * u2 - 2 * u3, q = nami(0, .82, u), n = t.yuki === 'sen' ? nami(.22, 1, u) : nami(.1, .9, u); let da = g.a - t.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (t.yuki !== 'sen' && da < 0) da += PI * 2;
    oku(a0 * t.x + m0 * t.vx + a1 * g.x, a0 * t.y + m0 * t.vy + a1 * g.y, t.a + da * q, maze(t.l, g.l, n), maze(t.h, g.h, q), maze(t.s, g.s, q), Math.sin(PI * u) * .9 + .1 * (1 - u));
    if (u >= 1) { tobi = null; if (t.yuki === 'sen') { senDasu(t.no); utsusuAto.push(0); } else kamiHiraku(t.no); requestAnimationFrame(kakusu); }
  };

  // 紙
  // 「、」までのかたまりが1行に入るなら、その途中では折らない
  const kumu = (e, t) => {
    e.textContent = ''; const n = Math.floor(e.clientWidth / parseFloat(getComputedStyle(e).fontSize) + .25), ireru = (o, x) => x.split(/(その後|「売上」の集計範囲)/).forEach((b, i) => { if (!b) return; if (i % 2) { const q = D.createElement('span'); q.className = 'n-hitotsu'; q.textContent = b; o.append(q); } else o.append(b); });
    for (const b of t.match(/[^、]+、?/g)) { if (b.length > n || b.length === t.length) { ireru(e, b); continue; } const q = D.createElement('span'); q.className = 'nb n-fushi'; q.textContent = b; e.append(q); }
  };
  const kaki2 = no => { const b = BUN && BUN[no]; if (!b) return; kamiNo = no; $('.n-no', kami).textContent = b.no; kumu($('.n-koto', kami), b.koto); kumu($('.n-ten', kami), b.ten); const a = $('.n-saki a', kami); a.href = b.saki; a.textContent = ''; const q = D.createElement('span'); a.append(q); kumu(q, b.na); };
  const kamiHiraku = no => { kaki2(no); hero.setAttribute('data-kami', ''); hero.setAttribute('data-hiraita', ''); hiraita = true; kami.inert = false; utsusuAto = [.12, .3, .62]; shizuT = 0; if (!F.nokori) setTimeout(kara, 500); if (!iki()) seishi(); };
  const kamiTatamu = () => { hero.removeAttribute('data-hiraita'); hiraita = false; kami.inert = true; utsusuAto = [.3]; };
  const kamiTojiru = () => { kamiTatamu(); hero.removeAttribute('data-kami'); utsusuAto = [.3, .9]; if (!iki()) seishi(); };
  const kara = () => { if ($('.n-kara', te) || F.nokori) return; const p = tsukuru('<p class="n-kara" role="status"></p>'); te.prepend(p); setTimeout(() => { p.innerHTML = '<span>もう、引くものがありません。</span><span>お願いすることも、もう残っていないはずです。</span>'; p.setAttribute('data-deta', ''); }, 60); };

  // 引く
  const hikuyo = () => {
    if (ba !== 'kotae' || !BUN || !F.nokori || tobi) return; if (sokowaki()) return;
    if (!iki()) { const no = F.nuku(); if (no < 0) return; kamiTatamu(); kamiHiraku(no); return; }
    F.matsu = false; F.hiku();
  };
  const sokowaki = () => F.isogashii && iki();
  F.kiku = {
    kawatta: kazu,
    deta: o => { hikiKazu++; if (ba === 'toi' || !senAri && saishoNo < 0) { tobasu(o.no, o.v, 'sen'); return; } F.matsu = true; if (hiraita) kamiTatamu(); hero.setAttribute('data-kami', ''); tobasu(o.no, o.v, 'kami'); },
    ate: j => { if (navigator.vibrate && (F.mochi && yubi || F.yure) && j > .9 && performance.now() - buru > 70) { buru = performance.now(); try { navigator.vibrate(8); } catch (e) { } } }
  };
  let buru = 0, yubi = false;
  hiku.addEventListener('click', hikuyo); $('.n-toji', kami).addEventListener('click', () => { kamiTojiru(); hiku.focus({ preventScroll: true }); });
  ban.addEventListener('click', () => { if (tobi || saishoNo < 0) return; kamiHiraku(saishoNo); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && hiraita) { const naka = kami.contains(D.activeElement); kamiTojiru(); if (naka) hiku.focus({ preventScroll: true }); } });
  saisho.addEventListener('click', () => { kamiTojiru(); toiNaga = 1.72; toita = Infinity; hajime(); hiku.focus({ preventScroll: true }); });
  $('.n-eni', kami).addEventListener('click', () => { if (window.Katami && BUN[kamiNo]) window.Katami({ bun: BUN[kamiNo], T, F, modosu: () => { hakaru(); utsusuToi(); utsusu(); seishi(); } }); });

  // つかんで振る
  let mochiban = null, maeT = 0, tomaruT = 0;
  const basho = e => { const o = hero.getBoundingClientRect(); return [e.clientX - o.left, e.clientY - o.top]; };
  tsumami.addEventListener('pointerdown', e => { if (e.button || !iki() || ba !== 'kotae') return; mochiban = e.pointerId; yubi = e.pointerType !== 'mouse'; try { tsumami.setPointerCapture(mochiban); } catch (x) { } const [x, y] = basho(e); F.motsu(x, y); maeT = e.timeStamp; tsumami.setAttribute('data-motsu', ''); e.preventDefault(); });
  tsumami.addEventListener('pointermove', e => { if (e.pointerId !== mochiban) return; const [x, y] = basho(e); F.ugokasu(x, y, Math.max(.004, (e.timeStamp - maeT) / 1000)); maeT = e.timeStamp; tomaruT = performance.now(); });
  const hanasu = e => { if (e.pointerId !== mochiban) return; mochiban = null; F.hanasu(); tsumami.removeAttribute('data-motsu'); }; tsumami.addEventListener('pointerup', hanasu); tsumami.addEventListener('pointercancel', hanasu);
  // 見る向き。指やカーソルの方へ、筒がわずかに回る
  let mx = 0, my = 0; hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const [x, y] = basho(e); mx = kiru(x / W * 2 - 1, -1, 1); my = kiru(y / H * 2 - 1, -1, 1); }, { passive: true });

  // 機械を振る
  const DM = window.DeviceMotionEvent; let jt = 0, kita = false;
  const furi = e => { const a = e.acceleration && e.acceleration.x !== null ? e.acceleration : null; if (!a) return; const t = performance.now(), dt = Math.min(.05, (t - jt) / 1000 || .016); jt = t; kita = true; yureru = Math.max(Math.hypot(a.x, a.y, a.z || 0), yureru * Math.exp(-dt * 7)); if (ba === 'kotae' && iki()) F.yusuru(a.x, a.y, a.z || 0, dt); };
  const furuYame = () => { F.yure = false; delete furuBo.dataset.ari; furuBo.hidden = true; }, furuHajime = () => { F.yure = true; furuBo.setAttribute('data-yure', ''); furuBo.disabled = true; furuBo.textContent = 'スマホを振ると、1本出ます'; addEventListener('devicemotion', furi); setTimeout(() => { if (!kita) furuYame(); }, 2500); };
  if (DM && matchMedia('(pointer:coarse)').matches && T) {
    const ari = () => { furuBo.dataset.ari = '1'; if (ba) furuDasu(); };
    if (typeof DM.requestPermission === 'function') ari(); else { const tamesu = e => { if (e.acceleration && e.acceleration.x !== null) { removeEventListener('devicemotion', tamesu); ari(); } }; addEventListener('devicemotion', tamesu); }
    furuBo.addEventListener('click', async () => { if (typeof DM.requestPermission === 'function') { try { if (await DM.requestPermission() !== 'granted') throw 0; } catch (e) { furuYame(); return; } } furuKazu = hikiKazu; furuHajime(); });
  }

  // 描く
  const egaku = () => {
    if (!T || !T.yoi) return; if (toiUgoku > 0) toiYomu();
    T.egaku({ x: F.T.x, y: F.T.y, r: F.T.r, M: F.M, A: F.A, B: F.B, n: F.n, shiro, kobu: [KQ, KT], toi: toiIro, kasane: iki() ? kasane : 4 });
    const c = Math.abs(F.M[3]), d = Math.abs(F.M[4]), w = (c * 1.74 + 1.1) * F.T.r, h = (d * 1.74 + .7) * F.T.r; tsumami.style.width = w * 2 + 'px'; tsumami.style.height = h * 2 + 'px'; tsumami.style.transform = `translate(${(F.T.x - w).toFixed(1)}px,${(F.T.y - h).toFixed(1)}px)`;
    if (!tobi) { const m = F.kuchi(); if (m.e > .01) { const l = m.e * F.T.r * m.k; oku(m.x + Math.cos(m.a) * l / 2, m.y + Math.sin(m.a) * l / 2, m.a, l, Furu.RR * 2 * F.T.r, Math.min(l, .14 * F.T.r * m.k), .35); deteiru = true; } else if (deteiru) { deteiru = false; kakusu(); } }
  };
  let deteiru = false, kasane = 1;
  const susumu = dt => {
    toki += dt; F.T.hph += (mx * -.30 - F.T.hph) * Math.min(1, dt * 3.2);
    if (F.mochi && performance.now() - tomaruT > 40) F.tomaru();
    F.susumu(dt);
    if (ba === 'toi') { shiro = toki < 1.18 ? 9 : maze(2.35, -2.35, kiru((toki - 1.18) / .72, 0, 1)); if (toki > toiNaga || performance.now() - toita > 1100) kaeru('kotae'); }   // 問いだけの時間は、書体や筒の用意を待った分も入れて数える
    else if (shiro > -9) { shiro = toki < 1.92 ? maze(2.35, -2.35, kiru((toki - 1.18) / .72, 0, 1)) : -9; }
    if (ba === 'kotae' && toki > 2.6 && toki < 9 && saishoNo < 0 && !tobi) { const no = F.nuku(); if (no >= 0) { if (deteiru) { deteiru = false; kakusu(); } senDasu(no); utsusuAto = [0]; } }
    if (F.matsu && !tobi) { const u = F.mochi ? Math.hypot(F.T.vx, F.T.vy) / F.T.r > 2.4 : F.yure && yureru > 5; shizuT = u ? 0 : shizuT + dt; if (shizuT > .3) F.matsu = false; } // 1本出たら、いちど手が止まるまで、つぎを出さない
    if (tobi) tobu(dt); if (toiUgoku > 0) toiUgoku -= dt;
    if (utsusuAto.length) { utsusuAto = utsusuAto.map(x => x - dt); if (utsusuAto[0] <= 0) { utsusuAto.shift(); utsusu(); } }
  };
  let raf = 0, mae = 0, mieru = true, osoi = 0, kazoe = 0, deta1 = false, nibui = 0;
  const iki = () => KS.ugoki() && !!T && T.yoi;
  const koma = t => {
    raf = 0; if (!iki() || !mieru || D.hidden) { mae = 0; return; } raf = requestAnimationFrame(koma);
    const shizuka = ba === 'kotae' && toki > 4.2 && !F.mochi && !F.isogashii && !tobi && toiUgoku <= 0 && !utsusuAto.length && Math.hypot(F.T.vx, F.T.vy) < F.T.r * .5; if (shizuka && mae && t - mae < 30) return;
    const ms = mae ? t - mae : 16; mae = t; kasane = shizuka && nibui < 12 ? komakasa < .8 ? 4 : 2 : 1; if (kasane > 1) nibui = ms > 45 ? nibui + 1 : 0; toki += Math.max(0, ms / 1000 - .5); susumu(Math.min(ms / 1000, .5)); egaku(); if (!deta1) { deta1 = true; cv.setAttribute('data-deta', ''); }
    // 重い機械では、細かさを下げる
    if (toki > 3.4 && komakasa > .5 && !shizuka) { kazoe++; if (ms > 34) osoi++; if (kazoe >= 40) { if (osoi > 24) { komakasa = Math.max(.5, komakasa * .75); narasu(); egaku(); } kazoe = osoi = 0; } }
  };
  const mawasu = () => { if (!raf && iki() && ba && mieru && !D.hidden) { mae = 0; raf = requestAnimationFrame(koma); } };
  const narasu = () => { hakaru(); utsusuToi(); toiYomu(); utsusu(); };
  // 止まった姿
  const seishi = () => { if (!T || !T.yoi) return; utsusuAto = []; shiro = -9; toiYomu(); utsusu(); egaku(); cv.setAttribute('data-deta', ''); };
  const owari = () => { // 動きを止めたとき：終わりの姿へ
    if (tobi) { const t = tobi; tobi = null; kakusu(); if (t.yuki === 'sen') senDasu(t.no); else kamiHiraku(t.no); } if (ba !== 'kotae') kaeru('kotae'); hakaru(); F.oku(r, ...BA.sumu); F.ochitsuku(); toki = Math.max(toki, 9); if (saishoNo < 0) senDasu(F.nuku()); if (deteiru) { deteiru = false; kakusu(); } narasu(); seishi();
  };
  const hajime = () => {
    saishoNo = -1; senAri = false; hikiKazu = 0; hero.removeAttribute('data-sen'); F.yure = F.yure && true; F.matsu = false;
    if (!iki()) { F.hajime(); owari(); return; }
    kaeru('toi'); te.style.setProperty('--okure', (2.72 - toiNaga).toFixed(2) + 's'); hakaru(); F.oku(r, ...BA.sumu); F.T.x = BA.tatsu[0]; F.T.y = BA.tatsu[1]; F.T.a = BA.tatsu[2]; F.T.vx = F.T.vy = F.T.om = 0; F.T.ph = .34; F.susumu(1 / 200); F.hajime(); shiro = 9; toki = 0; F.hajimeru(BA.furu[0], BA.furu[1]); narasu(); mawasu();
  };
  const owatte = () => { // 筒が描けない機械では、字と線だけで
    kaeru('kotae'); if (saishoNo < 0) { const no = F.nuku(); setTimeout(() => senDasu(no), KS.ugoki() ? 900 : 0); }
  };

  new IntersectionObserver(x => { mieru = x[x.length - 1].isIntersecting; if (mieru) mawasu(); }).observe(hero);
  D.addEventListener('visibilitychange', mawasu);
  D.addEventListener('ks:ugoki', () => { furuDasu(); if (iki()) { utsusuAto = [0]; mawasu(); } else if (T && T.yoi) owari(); });
  let W0 = 0, H0 = 0; new ResizeObserver(() => { if (!ba || hero.clientWidth === W0 && hero.clientHeight === H0) return; W0 = hero.clientWidth; H0 = hero.clientHeight; hakaru(); if (ba === 'kotae') F.oku(r, ...BA.sumu); if (T && T.yoi) { narasu(); egaku(); } }).observe(hero);

  // 書体がそろってから始める。待つのは、長くても0.8秒
  const matsu = ms => new Promise(f => setTimeout(f, ms)), JI = [...new Set(hero.textContent.replace(/\s/g, ''))].join('');
  hero.setAttribute('data-ba', KS.ugoki() ? 'toi' : 'kotae');
  Promise.race([Promise.all([D.fonts ? D.fonts.load('800 100px Murecho', JI) : 0, D.fonts ? D.fonts.load('700 20px Murecho', JI) : 0, D.fonts ? D.fonts.load('400 20px Murecho', JI) : 0]).catch(() => 0), matsu(800)]).then(() => matsu(60)).then(() => {
    W0 = hero.clientWidth; H0 = hero.clientHeight; hakaru();
    if (!T || !T.yoi) { ma.setAttribute('data-shizu', ''); if (KS.ugoki()) setTimeout(owatte, 640); else owatte(); return; }
    if (KS.ugoki()) hajime(); else { ba = 'kotae'; owari(); }
  });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { if (ba && T && T.yoi) { for (const f in ASC) delete ASC[f]; narasu(); if (!iki()) egaku(); } });
  window.Negai = { F, T, kumu };
})();
/* 文節で折れないブラウザでは、題を読点の後で折る */
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
