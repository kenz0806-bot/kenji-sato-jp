/* 全ページ共通の動き。紙が返る（ばね）・上下の帯・全体の一覧・探す・次の期限・押した跡。
   ほかのスクリプトからは window.URA を使う：URA.kaesu(要素, 'ura'|'omote')、URA.ugoki()（動かしてよいか）、URA.ugokasu(関数)（1コマごとに関数(秒) を呼ぶ。false を返すまで続く） */
(() => {
  'use strict';
  const d = document, R = d.documentElement, KS = window.KS;
  const $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
  const ugoki = () => KS ? KS.ugoki() : !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = R.dataset.p === 'index';

  // ── 1コマごとの仕事。動いている物がある間だけ回す ─────────────
  const shigoto = new Set(); let mawari = 0, mae = 0;
  const koma = t => {
    const dt = Math.min(.5, (t - mae) / 1000 || .016); mae = t;
    for (const f of shigoto) if (f(dt) === false) shigoto.delete(f);
    mawari = shigoto.size ? requestAnimationFrame(koma) : 0;
  };
  const ugokasu = f => { shigoto.add(f); if (!mawari) { mae = performance.now(); mawari = requestAnimationFrame(koma); } };

  // ── 返る。角度はばね。途中でもう一度押せば、いまの角度から戻る ───────────
  // el の中の表（.omote / .orime-omote）と裏（.ura / .orime-ura）。軸は data-jiku="tate" で縦、無ければ横
  const men2 = el => [el.querySelector(':scope>.omote,:scope>.orime-omote'), el.querySelector(':scope>.ura,:scope>.orime-ura')];
  const kaesu = (el, men, tsuzuki) => {
    if (!el) return; const ima = el.dataset.men === 'ura' ? 'ura' : 'omote'; men = men || (ima === 'ura' ? 'omote' : 'ura');
    const [o, u] = men2(el); if (!o || !u) return;
    if (!tsuzuki && el.dataset.tsui) for (const t of $$(el.dataset.tsui)) if (t !== el) kaesu(t, men, true);     // 点対称の相方も同時に
    if (ima === men && !el._k) return;
    const h0 = el.offsetHeight; el.dataset.men = men;
    for (const b of [...(el.id ? $$(`[aria-controls="${el.id}"]`) : []), ...$$('[data-kaesu]', el)]) if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', String(men === 'ura'));
    el.dispatchEvent(new CustomEvent('kaetta', { bubbles: true, detail: men }));
    if (!ugoki()) return;
    const h1 = el.offsetHeight, saki = men === 'ura' ? 180 : 0, k = el._k || { a: 180 - saki, v: 0 };
    k.saki = saki; k.v += (saki > k.a ? 1 : -1) * 380; if (el._k) { k.h0 = h0; k.h1 = h1; return; }
    k.h0 = h0; k.h1 = h1; el._k = k;
    const J = el.dataset.jiku === 'tate' ? 'rotateY' : 'rotateX', muki = J === 'rotateY' ? -1 : 1, P = 'perspective(' + Math.max(1100, Math.max(el.offsetWidth, h0, h1) * 1.7 | 0) + 'px) ';
    const kage = d.createElement('i'), tachi = d.createElement('i'); kage.className = 'ochikage'; tachi.className = 'danmen' + (muki < 0 ? ' tate' : ''); el.prepend(kage); el.append(tachi);
    el.classList.add('kaeru-naka');
    ugokasu(dt => {
      for (let i = 0, n = Math.ceil(dt / .017); i < n; i++) { const s = dt / n; k.v += ((k.saki - k.a) * 92 - k.v * 16.4) * s; k.a += k.v * s; }
      const a = k.a, r = a * Math.PI / 180, s = Math.abs(Math.sin(r)), w = Math.min(1, Math.max(0, (k.saki ? a : 180 - a) / 180));
      o.style.transform = P + `${J}(${muki * a}deg)`; u.style.transform = P + `${J}(${muki * (a - 180)}deg)`;
      o.style.setProperty('--kage', (s * .5).toFixed(3)); u.style.setProperty('--kage', (s * .5).toFixed(3));
      if (k.h0 !== k.h1) el.style.height = (k.h0 + (k.h1 - k.h0) * (w * w * (3 - 2 * w))).toFixed(1) + 'px';
      kage.style.opacity = (s * .5).toFixed(3); kage.style.transform = muki > 0 ? `translateY(${(s * 26).toFixed(1)}px) scaleY(${Math.max(.04, Math.abs(Math.cos(r))).toFixed(3)})` : `translateX(${(s * 18).toFixed(1)}px) scaleX(${Math.max(.04, Math.abs(Math.cos(r))).toFixed(3)})`;
      tachi.style.opacity = s > .985 ? 1 : 0;
      if (Math.abs(k.saki - a) < .12 && Math.abs(k.v) < 2) { o.style.cssText = u.style.cssText = ''; el.style.height = ''; kage.remove(); tachi.remove(); el.classList.remove('kaeru-naka'); el._k = null; return false; }
    });
  };
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-kaesu]'); if (!b) return;
    const saki = b.getAttribute('data-kaesu'), M = saki ? $$(saki) : [b.closest('.kaesu,.orime')]; M.forEach(x => kaesu(x)); if (M.length > 1 && b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', String(M[0].dataset.men === 'ura'));
  });
  // 段落の折り目：<div class="orime"><p class="orime-omote">…</p><div class="orime-ura">…</div></div> と書けば、三角が付く
  $$('.orime').forEach((el, i) => {
    if ($(':scope>.orime-t', el)) return; el.id = el.id || 'orime' + i;
    const b = d.createElement('button'); b.type = 'button'; b.className = 'orime-t'; b.setAttribute('data-kaesu', ''); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', el.id);
    b.innerHTML = `<span class="vh">${el.dataset.na || '出典と補足'}</span>`; el.prepend(b);
  });
  // 開いたら返る紙：<div class="kaesu" data-hiraku>。字がそろってから（長くて0.8秒待って）1枚だけ返る。JSが無ければ、はじめから裏
  const hiraku = $$('.kaesu[data-hiraku]');
  if (hiraku.length) {
    if (!ugoki()) hiraku.forEach(el => { el.dataset.men = 'ura'; });
    else Promise.race([d.fonts ? d.fonts.ready : 0, new Promise(r => setTimeout(r, 800))]).then(() => setTimeout(() => hiraku.forEach(el => kaesu(el, 'ura')), 260));
  }
  // 行を開け閉めする間、押した行を画面の同じ高さに留める（ブラウザの送りの調整は、下にある別の題を基準にして、行を画面の外へ飛ばすことがある）
  const KARADA = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
  const todomeru = (s, ms) => {
    const y = s.getBoundingClientRect().top, made = performance.now() + ms; let tome = true; const yame = () => { tome = false; };
    R.style.overflowAnchor = 'none'; KARADA.forEach(n => addEventListener(n, yame, { passive: true }));
    const f = () => {
      if (tome) { const z = s.getBoundingClientRect().top - y; if (Math.abs(z) > .5) scrollBy({ top: z, behavior: 'instant' }); if (performance.now() < made) { requestAnimationFrame(f); return; } }
      R.style.overflowAnchor = ''; KARADA.forEach(n => removeEventListener(n, yame));
    };
    requestAnimationFrame(f);
  };
  // 市松の組（.e）の行の高さは、比で決まる。中の行を開いた時に、ほかの面まで同じ比で伸びないように、閉じた時の高さで止めておく
  const kumi = $$('.e:not(.atama)').filter(E => $('details', E)), hiroi = matchMedia('(min-width:1001px)');
  const tomeoku = () => kumi.forEach(E => {
    E.style.gridTemplateRows = ''; if (!hiroi.matches) return;
    const A = $$('details[open]', E); A.forEach(x => { x.open = false; }); const r = getComputedStyle(E).gridTemplateRows; A.forEach(x => { x.open = true; });
    E.style.gridTemplateRows = r.split(' ').map(v => `minmax(min-content,${v})`).join(' ');
  });
  if (kumi.length) { let matsu = 0; tomeoku(); if (d.fonts) d.fonts.ready.then(tomeoku); addEventListener('load', tomeoku); addEventListener('resize', () => { cancelAnimationFrame(matsu); matsu = requestAnimationFrame(tomeoku); }); }
  // 質問：開くと、答えの紙が上の辺から開く。閉じるときは同じ辺へ戻る
  d.addEventListener('click', e => {
    const s = e.target.closest('summary'), t = s && s.parentElement; if (s && s.closest('main') && !top && !e.target.closest('a')) todomeru(s, ugoki() ? 640 : 160); if (!t || !t.classList.contains('t') || !ugoki()) return;
    const n = $('.t-naka', t); if (!n) return; e.preventDefault(); if (t._a) t._a.forEach(a => a.cancel());
    const ake = !t.open; if (ake) t.open = true; const h = n.offsetHeight, o = { duration: ake ? 520 : 260, easing: ake ? 'cubic-bezier(.2,.7,.1,1)' : 'cubic-bezier(.5,0,.9,.5)' };
    const K = [{ transform: 'perspective(1400px) rotateX(-94deg)', filter: 'brightness(.55)' }, { transform: 'perspective(1400px) rotateX(0)', filter: 'none' }], T = [{ marginBottom: -h + 'px' }, { marginBottom: '0px' }];
    n.style.transformOrigin = '50% 0'; t._a = [n.animate(ake ? K : K.slice().reverse(), o), n.animate(ake ? T : T.slice().reverse(), o)];
    t._a[0].onfinish = () => { if (!ake) t.open = false; t._a = null; };
  });

  // ── 上下の帯：読み下る間は細く、戻ると元の太さ ────────────────
  let maeY = scrollY, tamari = 0;
  if (!top) addEventListener('scroll', () => {
    const y = scrollY, v = y - maeY; maeY = y; tamari = v > 0 === tamari > 0 ? tamari + v : v;
    if (y < 80 || tamari < -40) R.classList.remove('hosoi'); else if (tamari > 60) R.classList.add('hosoi');
  }, { passive: true });
  const setsuna = $('.doko .setsu');
  if (KS && setsuna) KS.yomi(o => {
    R.classList.toggle('susunda', !!o.id && o.wariai > .01);
    const m = o.setsu && $('.s-midashi', o.setsu); if (m) { const c = m.cloneNode(true); $$('.s-bangou,.s-en,.vh', c).forEach(x => x.remove()); setsuna.textContent = c.textContent.trim(); }
  });

  // ── 全体の一覧と、探す ──────────────────────────
  const M = $('.menyu'), akeru = $('.zentai'), ran = $('#sagasu');
  if (M && akeru) {
    const masu = $$('.ichimatsu li', M), n = masu.length;
    masu.forEach((li, i) => { const k = Math.min(i, n - 1 - i); li.style.setProperty('--d', (k * .013).toFixed(3) + 's'); li.style.setProperty('--o', ((17 - k) * .006).toFixed(3) + 's'); });   // 点対称の2枚が、対角から同時に
    const oku = $$('main,.ashi,.obi-ue,.kigen-fuda');
    const hiraki = on => {
      if (on === R.classList.contains('menyu-ake')) return; R.classList.toggle('menyu-ake', on); akeru.setAttribute('aria-expanded', String(on)); oku.forEach(x => { x.inert = on; });
      if (on) { M.scrollTop = 0; setTimeout(() => (matchMedia('(hover:hover)').matches ? ran : $('.toji', M)).focus({ preventScroll: true }), 40); } else akeru.focus({ preventScroll: true });
    };
    akeru.addEventListener('click', () => hiraki(true)); $('.toji', M).addEventListener('click', () => hiraki(false));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !e.isComposing && R.classList.contains('menyu-ake')) { if (ran.value) { ran.value = ''; sagasu(); } else hiraki(false); } });
    addEventListener('pageshow', () => hiraki(false));
    M.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.pathname === location.pathname) { hiraki(false); } });
    // 矢印キーで升を渡る
    M.addEventListener('keydown', e => {
      const li = e.target.closest('.ichimatsu li'); if (!li) return; const retsu = getComputedStyle(li.parentElement).gridTemplateColumns.split(' ').length, i = masu.indexOf(li);
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + retsu, ArrowUp: i - retsu }[e.key]; if (j === undefined || !masu[j]) return; e.preventDefault(); $('a', masu[j]).focus();
    });
    const K = $('.kekka', M); let matsu = 0, ban = 0;
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const sagasu = () => {
      const q = ran.value.trim(), b = ++ban; if (!q || !KS) { M.removeAttribute('data-kekka'); K.innerHTML = ''; return; }
      KS.sagasu(q, 16).then(r => {
        if (b !== ban) return; M.setAttribute('data-kekka', ''); M.scrollTop = 0;
        const go = KS.narasu(q).split(/[\s、。・,]+/).filter(Boolean), nuru = s => { const n = KS.narasu(s); let o = '', i = 0; while (i < s.length) { const g = go.find(x => n.startsWith(x, i)); if (g) { o += `<mark>${esc(s.slice(i, i + g.length))}</mark>`; i += g.length; } else o += esc(s[i++]); } return o; };
        K.innerHTML = r.length ? '<ol>' + r.map(x => `<li><a href="${esc(x.href)}" data-p="${esc(x.na)}"><b>${nuru(x.setsu)}</b><span>${x.setsu === x.dai ? esc(x.shurui) : esc(x.dai)}</span><span>${nuru(x.nuki)}</span></a></li>`).join('') + '</ol>' : '<p class="nashi"><span class="nb">見つかりませんでした。</span></p>';
      }).catch(() => { M.removeAttribute('data-kekka'); });
    };
    ran.addEventListener('input', () => { clearTimeout(matsu); matsu = setTimeout(sagasu, 140); });
    ran.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('.kekka a', M); if (a) { e.preventDefault(); a.focus(); } } });
    // 読んだページは、色が返っている。目で見えない人にも伝える
    const yonda = () => $$('.ichimatsu a[data-yonda]', M).forEach(a => { if (!$('.vh', a)) a.insertAdjacentHTML('beforeend', '<span class="vh">（読んだページ）</span>'); });
    d.addEventListener('ks:yonda', yonda); yonda();
  }

  // ── 次の期限 ──────────────────────────────
  const F = $('.kigen-fuda'), fb = $('.obi .kigen'), sel = $('#kigen-tsuki');
  if (F && fb) {
    const oboe = KS && KS.toki('tsuki'); if (oboe) sel.value = oboe;
    const kaku = () => import('./kigen.js').then(k => {
      const kyou = k.kyou(window.__kyou), l = k.kigen(+sel.value, kyou, 2);
      $('dl', F).innerHTML = l.map(x => { const b = k.bun(x.hi); return `<div><dt>${x.na}</dt><dd><span class="ou">${b.m}</span>月<span class="ou">${b.d}</span>日<small>${x.shu}　あと${x.ato}日${x.kyujitsu ? '　休日に当たります' : ''}</small></dd></div>`; }).join('');
    });
    const ake = on => { R.classList.toggle('kigen-ake', on); fb.setAttribute('aria-expanded', String(on)); if (on) kaku(); };
    F.inert = true;
    fb.addEventListener('click', () => { const on = !R.classList.contains('kigen-ake'); F.inert = !on; ake(on); if (on) setTimeout(() => sel.focus({ preventScroll: true }), 60); });
    sel.addEventListener('change', () => { if (KS) KS.toki('tsuki', sel.value); kaku(); d.dispatchEvent(new CustomEvent('kessan-tsuki', { detail: +sel.value })); });
    d.addEventListener('kessan-tsuki', e => { if (sel.value !== String(e.detail)) { sel.value = e.detail; if (R.classList.contains('kigen-ake')) kaku(); } });
    const tojiru = () => { if (!R.classList.contains('kigen-ake')) return; F.inert = true; ake(false); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && R.classList.contains('kigen-ake')) { tojiru(); fb.focus(); } });
    d.addEventListener('pointerdown', e => { if (!e.target.closest('.kigen-fuda,.kigen')) tojiru(); });
    if (M) { const b = d.createElement('button'); b.type = 'button'; b.className = 'kigen-m'; b.textContent = '次の期限'; M.append(b); b.addEventListener('click', () => { $('.toji', M).click(); F.inert = false; ake(true); setTimeout(() => sel.focus({ preventScroll: true }), 80); }); }     // せまい画面では、一覧の終わりから
  }

  // ── 押した所が沈み、画面を180度回した所が、同じだけ浮く ──────────
  if (!top) {
    let heko, fuku;
    d.addEventListener('pointerdown', e => {
      if (e.button || !ugoki() || e.target.closest('input,textarea,select,.menyu')) return;
      if (!heko) { heko = d.createElement('i'); fuku = d.createElement('i'); heko.className = 'heko'; fuku.className = 'fuku'; heko.ariaHidden = fuku.ariaHidden = 'true'; d.body.append(heko, fuku); }
      const oku = (el, x, y) => { el.getAnimations().forEach(a => a.cancel()); el.style.transform = `translate(${x}px,${y}px)`; return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 70, fill: 'forwards', easing: 'ease-out' }); };
      const w = innerWidth, h = innerHeight, A = [oku(heko, e.clientX, e.clientY), oku(fuku, w - e.clientX, h - e.clientY)];
      const hanasu = () => { removeEventListener('pointerup', hanasu); removeEventListener('pointercancel', hanasu); [heko, fuku].forEach((el, i) => { el.animate([{ opacity: 1 }, { opacity: .3, offset: .3 }, { opacity: 0 }], { duration: 700, fill: 'forwards', easing: 'cubic-bezier(.2,.6,.2,1)' }); A[i].cancel(); }); };
      addEventListener('pointerup', hanasu); addEventListener('pointercancel', hanasu);
    }, { passive: true });
  }

  window.URA = { kaesu, ugoki, ugokasu };
})();
