// 代表ノートの本棚の動き。
// 本は、ばねと重さで動く（厚い本ほど、ゆっくり出て、ゆっくり止まる）。押すと、棚の本を引き出し、途中で、厚みのある立体に持ちかえて、開く。
// 時間は、たった時間で数える（1/240秒ずつ）。動きを減らす設定では、回さずに、開いた姿を出す
(() => {
  const D = document, R = D.querySelector('[data-hd]'); if (!R) return;
  const KS = window.KS || {}, $ = (s, e = R) => e.querySelector(s), $$ = (s, e = R) => [...e.querySelectorAll(s)];
  const ugoku = () => KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const { sin, cos, abs, sign, asin, min, max, round } = Math, RAD = Math.PI / 180, kiru = (x, a = 0, b = 1) => min(b, max(a, x)), maze = (a, b, t) => a + (b - a) * t;
  const fu = (e, na, v) => e.toggleAttribute('data-' + na, !!v), mukeru = e => e.focus({ preventScroll: true });   // 印を付ける・外す／焦点を移す（画面は動かさない）
  const mado = $('.hd-mado'), retsu = $('.hd-retsu'), kata = $('template').content, dai = $('.hd-dai'), sub = $('.hd-sub'), naka = b => kata.querySelector(`[data-hon="${b.n}"]`);
  if (window.chrome || navigator.userAgentData) fu(mado, 'hiro', true);                                              // 描く範囲を広げるのは、Chrome の仲間だけ（理由は hondana.css）
  const hane = +(getComputedStyle(R).getPropertyValue('--hd-hane') || .3), ushiro = R.dataset.shitate !== 'nuno';   // hane：当たったときの跳ね返り。0 なら、跳ねも揺れもしない

  // ── ばね：x いま、g 行き先、v 勢い、w 強さ、z 止まりやすさ ─────────
  const haru = (x, w, z) => ({ x, g: x, v: 0, w, z: hane ? z : max(z, 1) });
  const osu = (s, dt) => { s.v += (s.w * s.w * (s.g - s.x) - 2 * s.z * s.w * s.v) * dt; s.x += s.v * dt; };
  const tomatta = s => abs(s.g - s.x) < 3e-4 && abs(s.v) < 3e-3 ? (s.x = s.g, s.v = 0, true) : false;
  const ataru = (s, kabe, muki, kaeri) => { if ((s.x - kabe) * muki > 0) { s.x = kabe; const v = s.v * muki; if (v > 0) s.v *= -kaeri; return v; } return 0; };   // 壁に当たって、跳ね返る

  // ── 棚 ─────────────────────────────────
  const ho = $$('.hd-ho').map((li, i) => {
    const d = +li.style.getPropertyValue('--_d'), omo = kiru(Math.sqrt(d / 27), .6, 1.2), sa = li.classList.contains('hd-sasshi'), deru = 'hajime' in li.dataset ? 11 / 148 : 0;
    return { li, i, a: $('a', li), n: li.dataset.hon, d, h: +li.style.getPropertyValue('--_h'), omo, sa, deru, ita: sa ? .4 : 3, kg: $('.hd-kg', li), ya: $('.hd-yami', li), t: haru(0, 20 / omo, .58), z: haru(deru, 13, .8), x: haru(0, 18, .7), l: haru(0, 9, 1), kr: +li.style.getPropertyValue('--_kr'), k: { x: +li.style.getPropertyValue('--_kr'), v: 0 }, m: '' };
  });
  const TEMAE = 11 / 148, hajimari = $('.hd-iu', naka({ n: 'hakushi' })).textContent;                                                  // TEMAE：いま説明している本を、少し前に出しておく量
  let u = 2, po = [0, 0], hi = 0, hayasa = 0, eran = null, kore = null, mojiId = 0, suki = { b: null, x: 0 };                                       // suki：抜けている本と、すき間の開きぐあい
  const hakaru = () => {
    u = parseFloat(getComputedStyle(retsu).height) / 214; const s = getComputedStyle(mado); po = s.perspectiveOrigin.split(' ').map(parseFloat); hi = parseFloat(s.getPropertyValue('--hd-hi')) || 0;   // hi：窓の左へ、隠して広げた幅
    ho.forEach(b => { let x = 0, y = 0; for (let e = b.li; e && e !== mado; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } b.lx = x; b.ty = y; });
  };
  const moji = b => { if (kore === b) return; kore = b; if (b.n === 'hakushi') dai.textContent = jibun || hajimari; else dai.innerHTML = $('h2', naka(b)).innerHTML; ho.forEach(o => { o.deru = o === b ? TEMAE : 0; }); sub.innerHTML = ($('[data-sub]', naka(b)) || {}).innerHTML || ''; if (ugoku()) dai.parentNode.animate([{ opacity: 0 }, { opacity: 1 }], 220); };
  const erabu = (b, ma) => { clearTimeout(mojiId); eran = b; ho.forEach(o => { const s = b ? abs(o.i - b.i) : 9; o.l.g = !s ? 1 : s === 1 ? .34 : s === 2 ? .1 : 0; fu(o.li, 'eran', !s); }); if (b && ma) mojiId = setTimeout(() => { moji(b); okosu(); }, ma); else if (b) moji(b); okosu(); };   // ma：通りすぎただけの本では、説明を替えない
  const katamukeru = () => { const b = eran, T = .4 + .6 / (1 + hayasa / 800); ho.forEach(o => { if (o === (ima && ima.b) || o.kaeru) return; o.z.w = 13; o.z.z = .8; const s = b ? o.i - b.i : 9; o.t.g = !s ? T : abs(s) === 1 ? .12 * T : 0; o.z.g = !s ? o.deru * .6 + .11 * T : o.deru; o.x.g = s && abs(s) < 4 ? 1.5 / s * T : 0; }); };   // 指をかけた本が手前へ傾き、となりがわずかに寄る。速くなぞるほど、浅い
  const taoreru = () => { const b = suki.b, L = b && ho[b.i - 1], M = b && ho[b.i + 1]; if (!b || b.sa || b.n === 'hakushi') return null; const o = !L ? M : !M || M.sa || L.d <= M.d ? L : M; return { o, k: (o === L ? 1 : -1) * asin(kiru((b.d + .8) / o.h * suki.x)) / RAD }; };   // 倒れかかるのは、薄いほう
  const tanaFumu = dt => {
    if (suki.b && !(ima && ima.b === suki.b) && !T.some(t => t.b === suki.b && t.jo === 'kaeru')) { suki.x = min(suki.x, kiru(suki.b.z.x * 1.7 - .25)); if (!suki.x) suki.b = null; }   // 帰ってきた本に押されて、もたれていた本が立つ
    const Y = taoreru(); let ugo = false; hayasa *= 1 - 7 * dt; if (hayasa < 2) hayasa = 0; else ugo = true; katamukeru();
    for (const b of ho) {
      osu(b.t, dt); const v = ataru(b.t, 0, -1, hane); if (v > 1.2) for (const s of [-1, 1]) if (ho[b.i + s]) ho[b.i + s].x.v += s * v * .9;            // とん、と収まって、となりへ伝わる
      osu(b.z, dt); const w = ataru(b.z, b.kaeru ? b.deru : 0, -1, hane * .5); if (w > .5) for (const s of [-1, 1]) if (ho[b.i + s]) { ho[b.i + s].x.v += s * w * 9; ho[b.i + s].t.v += w * 1.1; } if (w > 0 && w < .3) b.kaeru = false;
      osu(b.x, dt); osu(b.l, dt);
      const K = b.sa ? b.kr + (suki.b && suki.b.n === 'hakushi' ? 7 * suki.x : 0) : Y && Y.o === b ? Y.k : 0, m = abs(K), s = sign(K || b.k.x) || 1, k = b.k; let x = k.x * s, y = k.v * s;
      if (m || x) { if (m > .04 && x < m) y += (4000 * sin(x * RAD) + 70) * dt - (hane ? 0 : y * 7 * dt); x += y * dt; if (x >= m) { x = m; y = y > 25 ? -y * hane * .8 : 0; } if (x < 0) x = y = 0; k.x = x * s; k.v = y * s; }
      if (!(tomatta(b.t) & tomatta(b.z) & tomatta(b.x) & tomatta(b.l)) || k.v) ugo = true;
    }
    return ugo;
  };
  const deteru = b => b && b !== suki.b ? b.z.x + b.t.x * .17 : 0;
  const tanaKaku = () => ho.forEach(b => {
    const k = b.k.x, p = k > 0 ? b.d * u : 0, m = `translate3d(${(b.x.x * u).toFixed(2)}px,0,${(b.z.x * 148 * u).toFixed(2)}px)${k ? ` translateX(${p.toFixed(1)}px) rotate(${k.toFixed(3)}deg) translateX(${-p.toFixed(1)}px)` : ''} rotateX(${(b.t.x * -8.5).toFixed(3)}deg)`;
    if (m !== b.m) b.li.style.transform = b.m = m;
    const mieru = b.sa || b.n === 'hakushi' || b.k.x || deteru(b) > .012 || suki.b && abs(b.i - suki.b.i) === 1; if (mieru !== b.mi) fu(b.li, 'mieru', !!(b.mi = mieru));
    const g = kiru((deteru(ho[b.i - 1]) - deteru(b)) * 5.5).toFixed(2); if (g !== b.g) b.kg.style.opacity = b.g = g;
    const y = (ushiro ? 1 - b.l.x : b.l.x).toFixed(3); if (y !== b.y) b.ya.style.opacity = b.y = y;
  });

  // ── 手に取った本 ─────────────────────────────
  const f = (c, x = '') => `<div class="hd-f hd-${c}">${x}<u></u></div>`, te = D.createElement('div');
  te.className = 'hd-te'; te.dataset.shitate = R.dataset.shitate; te.tabIndex = -1; te.setAttribute('role', 'dialog'); te.setAttribute('aria-modal', 'true');
  te.innerHTML = `<div class="hd-maku"></div>${`<div class="hd-kage"></div><div class="hd-hon">${f('u1 hd-nu') + f('u3 hd-fu') + f('u4 hd-fu') + f('u5 hd-fu') + f('u2') + f('t1') + f('t2') + f('t3') + f('s2') + f('s4') + ['s1', 's3', 's0'].map(s => f(s, '<span aria-hidden="true"></span>')).join('') + f('kasane') + f('pe hd-p0')}<div class="hd-as">${f('p2') + f('pe hd-p3', '<div class="hd-naka"></div>')}</div><div class="hd-me">${f('pe hd-p1', '<div class="hd-naka"></div>') + f('pe hd-p4')}</div><svg class="hd-himo" viewBox="0 0 20 220" aria-hidden="true"><path d="M7 0C4 50 13 108 9 160S9 200 11 220"/><path d="M7 0C4 50 13 108 9 160S9 200 11 220"/></svg><div class="hd-ob">${f('o2') + f('o3 hd-fu') + f('o4 hd-fu') + f('o5 hd-fu') + f('o1', '<div class="hd-hyou" aria-hidden="true"></div><i class="hd-tsuya"></i>')}</div></div>`.repeat(2)}<div class="hd-sousa"><button type="button" data-iku="-1"><span>前の本</span></button><button type="button" data-iku="0"><span>棚に戻す</span></button><button type="button" data-iku="1"><span>次の本</span></button></div>`;
  D.body.append(te);
  const maku = $('.hd-maku', te), sousa = $('.hd-sousa', te), kageE = $$('.hd-kage', te), T = $$('.hd-hon', te).map((e, n) => { const p = {}; $$('.hd-f,.hd-as,.hd-me,.hd-ob,.hd-himo,.hd-tsuya,.hd-hyou', e).forEach(x => { const n = x.getAttribute('class').split(' ').pop(), k = $(':scope>u', x); p[n.slice(3)] = x; if (k) p['_' + n.slice(3)] = k; }); return { e, p, kage: kageE[n], jo: '', S: {} }; });
  let ima = null, shizuka = false, k = 3, vw = 0, vh = 0, futa = true, hx = 0, hy = 0, soto = [], jibun = KS.toki && KS.toki('hondana') || '';
  const hirogeru = () => {                                                                                          // 手に取ったときの大きさ。広い画面は見開き、狭い画面は1ページ
    vw = innerWidth; vh = innerHeight; futa = vw >= 900 && vw > vh * 1.05; k = futa ? min((vw - 140) / 296, (vh - (vh < 760 ? 108 : 146)) / 214, 3.8) : min((vw - 16) / 148, vh > 560 ? (vh - 118) / 214 : 3); fu(te, 'hitotsu', !futa); te.style.setProperty('--_k', k.toFixed(3) + 'px'); k = +k.toFixed(3);
  };
  const ichi = t => { const b = t.b, r = mado.getBoundingClientRect(), tp = (t.h - (b.sa ? 0 : 6)) * k, W = 148 * k; t.i = { ox: r.left + po[0], oy: r.top + po[1], x: r.left + b.lx - mado.scrollLeft + b.d * u / 2, y: r.top + b.ty + b.h * u / 2, z: b.z.x * 148 * u }; hx = futa ? round(vw / 2) : round(vw / 2 - W / 2) + W / 2; hy = round((vh - 50) / 2 - tp / 2) + tp / 2; };

  const komeru = (t, b) => {                                                                                        // 本の中身を、面に入れる
    const { e, p } = t, c = naka(b).cloneNode(true), n = $('.hd-naka', p.p1), l = $('.hd-naka', p.p3), h = $('h2', c), hd = $('header', c), s = $('section', c), nav = $('nav', c), ft = $('footer', c);
    if (b.n === 'hakushi') h.textContent = jibun; t.b = b; e.className = 'hd-hon ' + [...b.li.classList].filter(x => /^hd-(n\d|sasshi)$/.test(x)).join(' '); e.dataset.hon = b.n; fu(e, 'kaku', b.d < 14); fu(e, 'hakushi', b.n === 'hakushi');
    t.h = futa || vh > 560 ? b.h : (vh - 72) / k; for (const [x, y] of [['--_D', b.d], ['--_T', t.h], ['--_ii', b.ita], ['--_cc', b.sa ? 0 : 3], ['--_f', b.li.style.getPropertyValue('--_f')]]) e.style.setProperty(x, y);
    for (const s of ['s0', 's1', 's3']) p[s].firstChild.innerHTML = b.sa ? '' : b.a.innerHTML; const hyou = p.hyou; hyou.replaceChildren($('p', hd).cloneNode(true), h.cloneNode(true)); hyou.insertAdjacentHTML('beforeend', '<p>佐藤健司</p>');
    $('p', hd).remove(); $('[data-sub]', c)?.remove(); if (b.n === 'hakushi') hd.remove(); const mae = [...c.children].filter(x => x !== nav && x !== ft), ue = D.createElement('div'); ue.className = 'hd-ue'; ue.append(...(futa ? [nav] : [...mae, nav])); n.replaceChildren(ue, ft); l.replaceChildren(...(futa ? mae : []));
    const q = $('textarea', e); if (q) { q.value = jibun; q.oninput = () => { jibun = q.value.replace(/\n/g, ''); KS.toki && KS.toki('hondana', jibun || null); hakushi(); }; q.onkeydown = v => { if (v.key === 'Enter' && !v.isComposing) { v.preventDefault(); q.blur(); } }; }
    osameru(e); te.setAttribute('aria-label', h.textContent || $('label', e)?.textContent || '');
  };
  const osameru = e => {                                                                                            // 低い画面では、頁に収まるまで字と余白をつめる
    const K = $$('.hd-naka', e), koeru = () => K.some(n => { const z = n.lastElementChild, u = $('.hd-ue', n); return z && z.offsetTop + z.offsetHeight > n.clientHeight - 10 * k || u && u.scrollHeight > u.clientHeight + 2; });
    let v = 1; e.style.setProperty('--_ts', 1); while (futa && v > .77 && koeru()) e.style.setProperty('--_ts', v = +(v - .04).toFixed(2));
    const m = !futa && $('.hd-ue nav', e), o = m && m.parentNode; if (!o) return; m.style.display = ''; if (o.scrollHeight > o.clientHeight + 1) m.style.display = 'none';            // 1ページの時：目次は、全部の行が入る時だけ見せる（途中で切れた目次は、章が少なく見える）
  };
  // 題の無い本：書いた字が、背の題になる（列の数は、字がいちばん大きくなるように決める）
  const hakushi = () => {
    const b = ho[ho.length - 1], s = [...jibun]; let y = { f: 0, c: 1 }; for (let c = 1; c < 5; c++) { const f = min(b.d * (c > 1 ? .84 : .5) / (c * 1.2 - (c > 1 ? .2 : .2)), 140 / Math.ceil(s.length / c), 9); if (f > y.f * 1.04) y = { f, c }; }
    const L = Math.ceil(s.length / y.c), g = []; for (let i = 0; i < s.length; i += L) g.push(s.slice(i, i + L).join(''));
    for (const x of [b.li, ...T.filter(t => t.b === b).map(t => t.e)]) { x.style.setProperty('--_f', y.f.toFixed(2)); for (const w of $$('.hd-se', x)) w.innerHTML = g.map(m => `<span>${m.replace(/[&<>]/g, c => `&#${c.charCodeAt()};`).replace(/(?<!#)[0-9]+(?!;)/g, '<span class="hd-kazu">$&</span>')}</span>`).join(''); const h = $('.hd-hyou h2', x); if (h) h.textContent = jibun; }
    if (kore === b) dai.textContent = jibun || hajimari;
  };

  const atarashii = () => ({ q: haru(0, 10.6, .86), r: haru(1, 11.2, .78), o: haru(0, 11.5, .9), a: haru(0, 10.8, .95), m: haru(0, 9, 1), f: haru(0, 12, .5), z: haru(0, 9, .8), ux: haru(0, 8.5, .5), uy: haru(0, 8.5, .5), y: haru(0, 9.5, .92), h: haru(0, 10, .16) });
  // 端末の「戻る」では、まず本を棚に戻す。棚に戻したら、そのぶんの履歴も戻す
  let kasane = false, modori = false; const kasaneru = () => { if (!kasane) try { history.pushState({ ...history.state, hon: 1 }, ''); kasane = true; } catch (x) { /* 使えなくても開ける */ } }, hagasu = () => { if (kasane) { kasane = false; modori = true; history.back(); } };
  addEventListener('popstate', () => { if (modori) { modori = false; return; } if (kasane) { kasane = false; modosu(); } }); if (history.state && history.state.hon) { modori = true; history.back(); }
  const nuku = (b, ake = true) => {                                                                                 // 抜く
    if (ima && ima.b === b) return; const t = T.find(x => !x.jo) || T.find(x => x !== ima); if (t.jo) kakusu(t);
    hakaru(); hirogeru(); komeru(t, b); t.S = atarashii(); t.ake = ake; t.mou = false; t.jo = 'hiku'; t.s = 0; fu(t.e, 'toji', true); ima = t; fu(te, 'ake', true); te.style.pointerEvents = ''; for (const s of ['q', 'r', 'o', 'a']) t.S[s].w /= maze(1, b.omo, .7);
    kasaneru(); if (!soto.length) soto = [...D.body.children].filter(x => x !== te && !x.inert); soto.forEach(x => x.inert = true); mukeru(te);
    b.kaeru = false; b.z.g = 1.2; b.x.g = 0; moji(b); eran = null;
    ugoku() ? okosu() : isogu();
  };
  const motsu = t => { const b = t.b; ichi(t); t.jo = 'motsu'; t.S.z.v = b.z.v * 148 * u * .55; t.S.f.v = 330 * b.omo; t.S.h.v = 90; t.S.q.g = 1; t.S.r.g = 0; fu(t.e, 'ake', true); fu(t.e, 'toji', false); fu(b.li, 'nuke', true); suki = { b, x: 1 }; };       // 棚から、手へ
  const kakusu = t => { t.jo = ''; fu(t.e, 'ake'); t.kage.style.opacity = 0; for (const n of $$('.hd-naka', t.e)) n.replaceChildren(); if (t.b && t.b !== (ima && ima !== t && ima.b)) fu(t.b.li, 'nuke'); t.b = null; if (ima === t) { ima = null; } if (!T.some(x => x.jo)) fu(te, 'ake'); };
  const isogu = () => { const t = ima; if (!t) return; if (t.jo === 'hiku') { t.b.z.x = .8; t.b.z.v = 0; motsu(t); } const S = t.S; S.q.g = 1; S.r.g = 0; S.o.g = S.a.g = 1; t.ake = true; for (const n in S) { S[n].x = S[n].g; S[n].v = 0; } kakuTe(t); hiraita(t); okosu(); };                              // 急ぐ人には、すぐ開いた姿
  const hiraita = t => { if (t.mou) return; t.mou = true; const b = t.b; fu(b.li, 'hiraita', true); const h = KS.dasu && KS.dasu('hiraita') || []; if (KS.shimau && !h.includes(b.n)) KS.shimau('hiraita', [...h, b.n]); const q = $('textarea', t.e), y = $('.hd-yomu', t.e); if (t === ima && !te.querySelector('.hd-sousa :focus')) (q && matchMedia('(hover:hover)').matches ? q : y).focus({ preventScroll: true }); };
  const modosu = () => {                                                                                            // 閉じて、棚のすき間へ帰る
    const t = ima; if (!t || t.jo === 'kaeru') return; hagasu(); soto.forEach(x => x.inert = false); soto = []; const b = t.b;
    if (t.jo === 'hiku' || !ugoku()) { b.z.g = b.deru; b.t.g = 0; suki = { b: null, x: 0 }; b.z.x = min(b.z.x, ugoku() ? 1 : b.deru); kakusu(t); modoruMe(b); okosu(); return; }
    t.jo = 'kaeru'; t.mou = false; te.style.pointerEvents = 'none'; const S = t.S; S.o.g = S.a.g = S.m.g = S.ux.g = S.uy.g = S.y.g = 0; S.o.w = S.a.w = 15; S.r.w = 11.5; S.q.w = 10.5; S.r.z = S.q.z = .95; okosu();
  };
  const modoruMe = b => { shizuka = true; ho.forEach(o => o.a.tabIndex = o === b ? 0 : -1); mukeru(b.a); shizuka = false; };   // 焦点は、もとの本へ（傾けずに、収まったままにする）
  const modoshita = t => { const b = t.b, hoka = ima !== t; b.z.x = .8; b.z.v = -2; b.z.g = -.6; b.z.w = 8 / b.omo; b.z.z = .3; b.kaeru = true; b.t.x = b.t.g = 0; kakusu(t); if (!hoka) modoruMe(b); };
  const tsugi = (muki, v = 0) => {                                                                                  // となりの本（棚の順）
    const t = ima; if (!t || t.jo !== 'motsu') return; const b = t.b, n = ho[(b.i + muki + ho.length) % ho.length], s = T.find(x => x !== t); if (s.jo) kakusu(s);
    komeru(s, n); s.S = atarashii(); s.ake = true; s.mou = false; s.jo = 'motsu'; s.i = t.i; ima = s; fu(b.li, 'nuke'); b.kaeru = false; b.z.x = b.z.g = b.deru; b.z.v = b.t.x = b.t.g = 0; fu(n.li, 'nuke', true); n.z.x = .8; n.z.g = 1; suki = { b: n, x: 1 }; mado.scrollLeft = n.lx + n.d * u / 2 - (mado.clientWidth + hi) / 2; ichi(s); moji(n); fu(s.e, 'ake', true); fu(s.e, 'toji');
    const S = s.S; S.q.x = S.q.g = 1; S.r.x = S.r.g = 0; S.y.x = muki * 1.3; S.y.g = 0; t.jo = 'saru'; t.S.y.g = -muki * 1.7; t.S.y.v = v; t.S.y.w = 7.5; t.S.o.g = t.S.a.g = 0; t.S.o.w = t.S.a.w = 13; mukeru(te);
    if (ugoku()) okosu(); else { kakusu(t); isogu(); }
  };

  const teFumu = (t, dt) => {
    const S = t.S, b = t.b; t.s += dt;
    if (t.jo === 'hiku') { const s = kiru((t.s - .03) / .2); b.z.w = maze(3, 17, s * s) / b.omo; b.z.z = .95; b.t.g = b.z.x > .16 ? .1 : 1.25; suki = { b: null, x: 0 }; if (b.z.x > .8) motsu(t); return; }   // はじめは重く、動きだすと軽い
    if (t.jo === 'motsu' && t.ake && S.r.x < .42 && abs(S.y.x) < .5) { S.o.g = 1; if (S.o.x > .16) S.a.g = 1; if (S.a.x > .93) hiraita(t); }
    if (t.jo === 'kaeru') { ichi(t); t.i.z = .8 * 148 * u; if (S.o.x < .34) { S.r.g = 1; S.q.g = 0; } suki.x = kiru((S.q.x + .1) * 4); if (S.r.x > .95 && S.q.x < .05) { modoshita(t); return; } }
    if (t.jo === 'saru' && abs(S.y.x) > 1.25) { kakusu(t); return; }
    for (const n in S) if (!(t.tsukamu && t.tsukamu.includes(n))) osu(S[n], dt);
    ataru(S.o, 1, 1, hane * .5); ataru(S.a, 1, 1, 0); ataru(S.o, 0, -1, hane * .4); ataru(S.a, 0, -1, 0); if (S.a.x > S.o.x) S.a.x = S.o.x;
    return !Object.values(S).every(tomatta);
  };
  const kakuTe = t => {
    const { S, b, p, e, i } = t, q = S.q.x, c = kiru(q), O = kiru(S.o.x), W = 148 * k, A = (b.d - 2 * b.ita) * k, maru = b.d < 14 ? 0 : b.d * k * .135, us = u / k, yama = sin(Math.PI * c);
    const cx = W / 2 * (futa ? 1 - O : 1), cz = -A / 2 * (1 - O), ry = 90 * S.r.x + S.ux.x - S.y.x * 46, rx = S.uy.x + 3.5 * yama * (1 - O), rz = -2.2 * yama * S.r.x, ox = maze(i.ox, hx, c), oy = maze(i.oy, hy, c);
    const X = maze(i.x, hx, q) + S.y.x * vw, Y = maze(i.y, hy, q) + S.f.x, Z = maze(i.z - (cx + maru) * us, 0, q) + S.z.x + 60 * yama, s = maze(us, 1, q);
    e.style.transform = `translate(${ox}px,${oy}px) perspective(2000px) translate3d(${(X - ox).toFixed(3)}px,${(Y - oy).toFixed(3)}px,${Z.toFixed(3)}px)${abs(rz) + abs(rx) + abs(ry) > 1e-3 ? ` rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)` : ''} scale3d(${s},${s},${s * (1 - .9 * O)}) translate3d(${-cx.toFixed(3)}px,0,${-cz.toFixed(3)}px)`;
    p.ob.style.transform = `translateZ(${1 - O}px) rotateY(${-180 * O}deg)`; p.as.style.transform = `translateZ(.6px) rotateY(${-180 * kiru(S.a.x)}deg)`; p.me.style.transform = `translateZ(${.3 + .6 * S.m.x}px) rotateY(${-180 * kiru(S.m.x)}deg)`;
    p.himo.style.transform = `translate3d(0,${-t.h * k / 2 + 3 * k}px,.95px) rotate(${(S.h.x * .4 + rz * O).toFixed(2)}deg)`; if (t.ura !== O > .6) fu(e, 'ura', t.ura = O > .6); const hm = O < .02 && abs(ry) > 24; if (t.hm !== hm) p.himo.style.visibility = (t.hm = hm) ? 'hidden' : '';
    // 光は、左上から。面の向きで、明るさが決まる
    const a = ry * RAD, g = rx * RAD, hikari = (x, y, z) => { const X = x * cos(a) + z * sin(a), z1 = -x * sin(a) + z * cos(a); return kiru(-.4 * X - .5 * (y * cos(g) - z1 * sin(g)) + .77 * (y * sin(g) + z1 * cos(g))); }, kura = (n, v, z = 0) => { const o = kiru((.74 - v) * .74 + z, 0, .8).toFixed(3), x = p['_' + n]; if (x && x._ !== o) x.style.opacity = x._ = o; };
    const F = -Math.PI * O, G = -Math.PI * kiru(S.a.x), M = -Math.PI * kiru(S.m.x);
    kura('s0', hikari(-1, 0, 0)); kura('s1', hikari(-.94, 0, -.34)); kura('s2', hikari(-.74, 0, -.67)); kura('s3', hikari(-.94, 0, .34)); kura('s4', hikari(-.74, 0, .67)); kura('o1', hikari(sin(F), 0, cos(F))); kura('o2', hikari(-sin(F), 0, -cos(F))); kura('nu', hikari(0, 0, -1)); kura('t1', hikari(0, -1, 0), -.12); kura('t2', hikari(0, 1, 0)); kura('t3', hikari(1, 0, 0));
    kura('p2', hikari(sin(G), 0, cos(G)), .3 * (1 - O)); kura('p3', hikari(-sin(G), 0, -cos(G))); kura('p1', hikari(sin(M), 0, cos(M)), .42 * (1 - kiru(S.a.x * 1.15)) + .02); kura('p4', hikari(-sin(M), 0, -cos(M))); kura('p0', .74, .3 * sin(-M));
    if (futa) p.p1.firstChild.style.opacity = kiru(S.a.x * 2.6 - 1.4).toFixed(2);                                    // 先に、左の要約。目次は、そのあと
    p.tsuya.style.transform = `translateX(${(-ry * .9 + 6).toFixed(2)}%)`; p.tsuya.style.opacity = kiru(1.1 - abs(ry - 14) / 46).toFixed(3);
    const kh = t.h * k, l = futa ? maze(-W / 2, -W, O) : -W / 2, hb = max(.12, abs(cos(a)) * W + abs(sin(a)) * b.d * k) / W; t.kage.style.width = W - 40 + 'px'; t.kage.style.height = kh - 40 + 'px'; t.kage.style.transform = `translate(${X + (l + 20 * (futa ? 1 + O : 1)) * hb + 7 * k * c}px,${Y + (20 - kh / 2) * s + 6 * k * c}px) scale(${hb * (futa ? 1 + O : 1) * s},${s})`; t.kage.style.opacity = (c * c * .9).toFixed(3);
  };

  // ── 時計。動くものが無くなったら、止まる ──────────────────
  let id = 0, mae = 0, amari = 0; const H = 1 / 240;
  const mawaru = x => {
    amari += min(.2, max(0, (x - mae) / 1000)); mae = x; let ugo = amari < H; while (amari >= H) { amari -= H; ugo = tanaFumu(H); for (const t of T) if (t.jo) ugo = teFumu(t, H) !== false || ugo; }
    kaku(); id = ugo || T.some(t => t.jo === 'hiku' || t.jo === 'kaeru' || t.jo === 'saru') ? requestAnimationFrame(mawaru) : 0;
  };
  const kaku = () => { tanaKaku(); let m = 0; for (const t of T) if (t.jo && t.jo !== 'hiku') { kakuTe(t); if (t.jo !== 'saru') m = max(m, kiru(t.S.q.x)); } maku.style.opacity = m.toFixed(3); sousa.style.opacity = kiru(m * 3 - 2).toFixed(3); };
  const okosu = () => { if (!id) { mae = performance.now(); amari = 0; id = requestAnimationFrame(mawaru); } };

  // ── 棚を、なぞる・押す ──────────────────────────
  let mx = 0, mt = 0;
  const doko = e => {                                                                                               // その場所の本。冊子は斜めに立つので、傾きを見て、いちばん近いもの（すき間でも、浮いた冊子が開く）
    const r = mado.getBoundingClientRect(), y = (e.clientY - r.top - ho[0].ty) / u; let b = null, m = 17;
    if (y > -24 && y < 226) for (const o of ho) { const x = (e.clientX - r.left + mado.scrollLeft - o.lx) / u, z = abs(x - o.d / 2 - (o.h - y) * Math.tan(o.k.x * RAD)); if (o.sa ? z < m : x > 0 && x < o.d + .5) { b = o; m = o.sa ? z : 0; } }
    return b;
  };
  mado.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return; const dt = e.timeStamp - mt, b = doko(e); if (dt > 0) hayasa = maze(hayasa, abs(e.clientX - mx) / dt * 1000, .4); mx = e.clientX; mt = e.timeStamp;
    mado.style.cursor = b ? 'pointer' : ''; if (b !== eran) erabu(b, 90); else okosu();
  });
  mado.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') erabu(null); });
  R.addEventListener('focusin', e => { const b = ho.find(o => o.a === e.target); if (b && !shizuka) { ho.forEach(o => o.a.tabIndex = o === b ? 0 : -1); erabu(b); } });
  R.addEventListener('focusout', () => erabu(null));
  R.addEventListener('keydown', e => { const n = ho.findIndex(o => o.a === e.target), s = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: ho.length - 1 }[e.key]; if (n < 0 || s === undefined) return; e.preventDefault(); ho[kiru(s, 0, ho.length - 1)].a.focus(); });
  R.addEventListener('click', e => { const c = ho.find(o => o.a.contains(e.target)), b = (!c || c.sa && e.detail) && mado.contains(e.target) && doko(e) || c || e.target.closest('.hd-kore') && kore; if (!b || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); nuku(b); });
  mado.addEventListener('scroll', () => {                                                                             // 送った分を、本の厚みで分ける。薄い冊子にも、選べる幅を持たせる
    if (ima || mado.scrollWidth <= mado.clientWidth + 2) return; const H = ho.map(b => max(b.d * u, 40)); let x = kiru(mado.scrollLeft / (mado.scrollWidth - mado.clientWidth)) * H.reduce((a, b) => a + b, 0), i = 0;
    while (i < H.length - 1 && x >= H[i]) x -= H[i++]; if (ho[i] !== eran) erabu(ho[i]);
  }, { passive: true });

  // ── 手の本を、つまむ・払う・めくる ────────────────────
  let tsu = null;
  te.addEventListener('pointerdown', e => { const t = ima; tsu = null; if (!t || e.button || t.jo !== 'motsu' || e.target.closest('button,textarea') || e.pointerType === 'mouse' && e.target.closest('a,p,h2,h3')) return; const g = e.target.closest('.hd-p1,.hd-p3,.hd-o2,.hd-p2'); tsu = { x: e.clientX, y: e.clientY, X: e.clientX, T: e.timeStamp, v: 0, m: '', migi: g && g.matches('.hd-p1'), hidari: g && !g.matches('.hd-p1'), yubi: e.pointerType === 'touch', id: e.pointerId }; });
  te.addEventListener('pointermove', e => {
    const t = ima, s = tsu; if (!s || !t || e.pointerId !== s.id) return; const dx = e.clientX - s.x, dy = e.clientY - s.y, S = t.S, dt = e.timeStamp - s.T;
    if (!s.m) { if (Math.hypot(dx, dy) < 7) return; s.m = !futa && t.ake ? abs(dx) > abs(dy) ? 'y' : 'x' : t.ake && s.migi && dx < -abs(dy) ? 'm' : t.ake && s.hidari && dx > abs(dy) ? 'o' : 'u'; if (s.m === 'x') { tsu = null; return; } te.setPointerCapture(e.pointerId); t.tsukamu = s.m === 'u' ? 'ux uy' : s.m === 'o' ? ['o', 'a'] : [s.m]; }
    if (dt > 0) { s.v = maze(s.v, (e.clientX - s.X) / dt * 1000, .5); s.X = e.clientX; s.T = e.timeStamp; }
    const gomu = (d, M) => sign(d) * M * (1 - Math.exp(-abs(d) * .34 / M));
    if (s.m === 'y') S.y.x = dx / vw * .9; if (s.m === 'm') S.m.x = kiru(-dx / (190 * k)); if (s.m === 'o') S.o.x = S.a.x = 1 - kiru(dx / (230 * k)); if (s.m === 'u') { S.ux.x = gomu(dx, t.ake ? 26 : 88); S.uy.x = -gomu(dy, t.ake ? 20 : 40); }
    for (const n of [].concat(t.tsukamu.split ? t.tsukamu.split(' ') : t.tsukamu)) S[n].v = 0; okosu();
  });
  const hanasu = e => {
    const t = ima, s = tsu; tsu = null; if (!s || !t) return; t.tsukamu = null; const S = t.S, v = s.v;
    hiita = s.m || !t.ake ? e.timeStamp : 0; if (!s.m) { if (e.type === 'pointerup' && !t.ake) { t.ake = true; S.o.g = 1; okosu(); } return; }
    if (s.m === 'y') { if (abs(S.y.x) > .17 || abs(v) > 420 && v * S.y.x > 0) tsugi(-sign(S.y.x), v / vw); } if (s.m === 'm') { if (S.m.x > .3 || v < -500) yomu($('.hd-yomu', t.e)); else S.m.g = 0; } if (s.m === 'o') { if (S.o.x < .62 || v > 600) { t.ake = false; t.mou = false; S.o.g = S.a.g = 0; } else S.o.g = S.a.g = 1; } if (s.m === 'u') { S.ux.v = kiru(v * .12, -160, 160); }
    okosu();
  }; let hiita = 0;
  te.addEventListener('pointerup', hanasu); te.addEventListener('pointercancel', hanasu);
  const yomu = a => { if (!a) return; if (a.target || !ugoku()) { a.target ? window.open(a.href, '_blank', 'noopener') : location.href = a.href; return; } const t = ima; t.S.m.g = 1; t.S.m.w = 11; okosu(); setTimeout(() => { location.href = a.href; }, 330); };   // ページがめくれて、本文へ
  te.addEventListener('click', e => {
    const t = ima, a = e.target.closest('a'), i = e.target.closest('[data-iku]'); if (!t) return; if (e.timeStamp - hiita < 60 && !a) return;
    if (i) return +i.dataset.iku ? tsugi(+i.dataset.iku) : modosu();
    if (t.jo === 'hiku' || t.ake && t.S.a.x < .9) { e.preventDefault(); return isogu(); }
    if (a) { if (a.matches('.hd-yomu') && !a.target && !e.ctrlKey && !e.metaKey && !e.shiftKey && futa) { e.preventDefault(); yomu(a); } return; }
    if (!e.target.closest('.hd-hon')) modosu();
  });
  te.addEventListener('keydown', e => {
    const t = ima; if (!t) return; if (e.key === 'Escape') { e.preventDefault(); return modosu(); } if (e.target.matches('textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tsugi(e.key === 'ArrowRight' ? 1 : -1); } else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a,button')) { e.preventDefault(); isogu(); } else if (/^(Page|Home|End|ArrowUp|ArrowDown|\x20)/.test(e.key) && futa && !e.target.closest('button')) e.preventDefault();
  });
  te.addEventListener('wheel', e => { const n = e.target.closest('.hd-ue'); if (!n || n.scrollHeight <= n.clientHeight + 1) e.preventDefault(); }, { passive: false });

  // ── はじめに ───────────────────────────────
  (KS.dasu && KS.dasu('hiraita') || []).forEach(n => { const b = ho.find(o => o.n === n); if (b) fu(b.li, 'hiraita', true); });
  ho.forEach(b => b.a.tabIndex = b.deru ? 0 : -1); if (!ho.some(b => b.deru)) ho[0].a.tabIndex = 0;
  const saisho = () => { hakaru(); hirogeru(); if (ima) { osameru(ima.e); ichi(ima); } kaku(); }; if (jibun) hakushi(); kore = ho.find(b => b.deru); saisho();
  addEventListener('resize', saisho); addEventListener('load', saisho); addEventListener('pageshow', e => { if (e.persisted && ima) { ima.S.m.x = ima.S.m.g = ima.S.m.v = 0; kaku(); } });
})();
