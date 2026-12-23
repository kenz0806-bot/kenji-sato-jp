/* 全ページの動き。使うのは KS（共通）と Ten（点）だけ。
   外から使える：KH.suru(要素, 値)（巨大な点を刷る）、KH.jiku()（軸の x。px）、KH.shizumu(要素, 強さ) */
(function () {
  'use strict';
  const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
  const semai = matchMedia('(max-width:899px)'), KS = window.KS || {}, ugoki = () => KS.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const iro = na => getComputedStyle(R).getPropertyValue(na).trim();
  const hakoJiku = D.createElement('i'); hakoJiku.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:0;width:var(--jiku);left:0;top:0'; D.body.append(hakoJiku);
  const jiku = () => hakoJiku.getBoundingClientRect().width;
  const shizumu = (el, t = 1) => { if (el && ugoki()) Ten.shizumu(el, t); };

  /* ---------- 動いてよいか ---------- */
  const ugokuKa = () => { R.classList.toggle('ugoku', ugoki()); R.classList.toggle('tomeru', !ugoki()); };
  ugokuKa(); D.addEventListener('ks:ugoki', ugokuKa);

  /* ---------- 巨大な点を刷る（形はページごとに違う。値は HTML の data-v） ---------- */
  const atai = el => { const [hutori, owari, iri] = (el.dataset.v || '').split(' ').map(Number); return hutori ? { hutori, owari, iri } : {}; };
  function suru(el, v) {
    if (!el) return; const h = el.clientHeight; if (!h || el._h === h) return; el._h = h;
    let cv = $('canvas', el); if (!cv) { cv = D.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.append(cv); }
    const men = { m: ['--toki', '--matsu'], k: ['--matsu', '--kami'] }[el.dataset.men] || ['--matsu', '--toki'];
    try { Ten.nuru(cv, v || atai(el), { takasa: h, sumi: iro(men[0]), kami: iro(men[1]), amari: 10 }); el.classList.add('sutta'); } catch (e) { el.classList.remove('sutta'); }
  }
  const ato = window.requestIdleCallback || (f => setTimeout(f, 60));
  const mieru = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { mieru.unobserve(e.target); ato(() => suru(e.target)); } }), { rootMargin: '30% 0px' }) : null;
  $$('.oten').forEach(e => mieru ? mieru.observe(e) : suru(e));
  let haba = innerWidth; addEventListener('resize', () => {
    if (innerWidth === haba && semai.matches) return; haba = innerWidth;
    R.style.setProperty('--haba', `${haba}x${innerHeight}`);          // 画面の幅から決まる寸法を、その場で全部計算し直させる（窓の幅を変えている間も、軸がずれない）
    clearTimeout(suru.t); suru.t = setTimeout(() => { $$('.oten.sutta').forEach(e => suru(e)); hakaru(); }, 160);
  });

  /* ---------- 頭の縮み ---------- */
  const at = $('#at'), hajime = $('.d-michi,.t-copy'); let sakai = 60;
  const chijimu = () => R.classList.toggle('chijimu', scrollY > sakai);          // はじめの字が、頭の帯に届く手前で縮む

  /* ---------- 読み進みの点 ----------
     軸の上を、読んだ割合だけ下りる。節の題・手順・問いの点に近づくと、寸分たがわず重なる。節の題では、一度だけ沈む */
  const su = $('.susumi'), hon = $('[data-yomu]'), kaku = $('.f'); let sen = [], menL = [], notta = null, wariai = 0, maeY = 0, zure = 0, ima = 0;
  const ato2 = (e, na) => { const c = getComputedStyle(e, na), t = parseFloat(c.top); return c.content === 'none' || isNaN(t) ? null : t; };
  function hakaru() {
    sen = []; let sa = null; if (hajime) sakai = Math.max(8, hajime.offsetTop - (semai.matches ? 56 : 72) - 8);
    menL = $$('.s-men > .s-midashi').map(h => ({ h, o: $('.oten', h), sunda: false }));
    $$('.s2 > .s-midashi .ten, .d-kanren > .s-midashi .ten').forEach(s => { const r = s.getBoundingClientRect(); if (!r.height) return; if (sa === null) sa = r.top - s.closest('.s-midashi').getBoundingClientRect().top; sen.push({ s, dai: true, y: r.top + scrollY }); });
    $$('.f-dai').forEach(s => { if (sa !== null) sen.push({ s, dai: true, y: s.getBoundingClientRect().top + sa + scrollY }); });
    $$('.b-toi .t-toi .ten').forEach(s => { const r = s.getBoundingClientRect(); if (r.height) sen.push({ s, y: r.top + scrollY }); });
    $$('.b-dan > li').forEach(s => { const t = ato2(s, '::after'), r = s.getBoundingClientRect(); if (t !== null && r.height && !s.closest('.b-kurabe')) sen.push({ s, y: r.top + t + scrollY }); });
    $$('.b-zu > :is(ul,ol):not(.b-dan,.b-kurabe) > li').forEach(s => { const t = ato2(s, '::before'), r = s.getBoundingClientRect(); if (t !== null && r.height) sen.push({ s, y: r.top + t + scrollY }); });
    $$('.b-saki:is(.r-end,.r-acts) > li > a').forEach(s => { const t = ato2(s, '::before'), r = s.getBoundingClientRect(); if (t !== null && r.height) sen.push({ s, y: r.top + t + scrollY }); });
    sen.sort((a, b) => a.y - b.y);
  }
  function susumu() {
    if (!su || !hon) return; const r = hon.getBoundingClientRect(), vh = innerHeight, ue = 48 + 34, shita = vh - 55, mieru2 = r.top < ue && r.bottom > vh * .38;
    R.classList.toggle('yomichuu', mieru2); if (!mieru2) { notta = null; return; }
    let Y = ue + (shita - ue) * wariai, nori = null, d0 = 34; for (const p of sen) { const d = p.y - scrollY, k = Math.abs(d - Y) - (p.dai ? 8 : 0); if (k < d0) { d0 = k; nori = p; } }
    if (nori) Y = nori.y - scrollY;
    /* 章の頭の面では、小さな点は大きな点に落ちて、大きな点が一度だけ沈む */
    for (const m of menL) { const r = m.h.getBoundingClientRect(), o = m.o.getBoundingClientRect(); if (Y >= o.top && !m.sunda) { m.sunda = true; if (ima && o.top > 0) shizumu(m.o, 1); } else if (Y < o.top - 8) m.sunda = false; if (Y > r.top - 12 && Y < Math.max(r.bottom, o.bottom) + 8) { R.classList.remove('yomichuu'); notta = null; ima++; return; } }
    if (kaku && !kaku.hidden) { const q = kaku.getBoundingClientRect(); if (Y > q.top - 21 && Y < q.bottom + 21) { R.classList.remove('yomichuu'); notta = null; return; } }     // 書く欄の点と、まぎらわしくしない
    if (nori !== notta) { zure = ima && ugoki() ? Math.max(-60, Math.min(60, maeY + zure - Y)) : 0; if (nori && nori.dai && ima) shizumu(su, 1); notta = nori; ima++; }
    maeY = Y; if (Math.abs(zure) > .4) { zure *= .7; requestAnimationFrame(susumu); } else zure = 0;
    su.style.transform = `translate(0,${(Math.round((Y + zure) * 100) / 100)}px)`;
  }
  if (KS.yomi) KS.yomi(o => { wariai = o.wariai; susumu(); });
  let mati = 0; const kuru = () => { if (!mati) mati = requestAnimationFrame(() => { mati = 0; chijimu(); susumu(); }); };
  addEventListener('scroll', kuru, { passive: true }); addEventListener('load', () => { hakaru(); kuru(); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { hakaru(); kuru(); });
  if ('ResizeObserver' in window && hon) new ResizeObserver(() => { clearTimeout(hakaru.t); hakaru.t = setTimeout(() => { hakaru(); kuru(); }, 80); }).observe(hon);

  /* ---------- 題のアイコンの点が、読み進むと下がる ---------- */
  const shirushi = $('link[rel="icon"]'); let dan = -1;
  if (shirushi && window.Ten) {
    const d = Ten.michi({ saki: .07, hutori: .33, owari: 66, iri: 35 }).d, moto = shirushi.href;
    const kaeru = () => { const n = Math.round((KS.yomi ? wariai : 0) * 8); if (n === dan) return; dan = n; shirushi.href = n ? 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#DBC5C0"/><g transform="translate(20 ${9 + n * 2.6}) scale(.027)"><path fill="#1F3B2D" d="${d}"/></g></svg>`) : moto; };
    setInterval(() => { if (!D.hidden) kaeru(); }, 700);
  }

  /* ---------- 全ページの一覧 ---------- */
  const me = $('#menyu'), zen = $('.at-zen'); let hiraita = false, modoru = null;
  function menyu(ake) {
    if (!me || ake === hiraita) return; hiraita = ake; R.classList.toggle('menyu-hiraku', ake); zen.setAttribute('aria-expanded', ake); me.setAttribute('aria-hidden', String(!ake)); me.inert = !ake;
    $$('main,.as').forEach(e => { e.inert = ake; });
    if (ake) { modoru = D.activeElement; const g = $('a[aria-current="page"]', me); if (g) { me.scrollTop = 0; const r = g.getBoundingClientRect(); me.scrollTop = Math.max(0, r.top - innerHeight * .382); } else me.scrollTop = 0; if (matchMedia('(hover:hover)').matches) $('#me-q').focus({ preventScroll: true }); else zen.focus({ preventScroll: true }); }
    else if (modoru) { modoru.focus({ preventScroll: true }); }
  }
  if (me && zen) {
    me.inert = true; me.setAttribute('aria-hidden', 'true');
    zen.addEventListener('click', e => { e.preventDefault(); menyu(!hiraita); });
    zen.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); menyu(!hiraita); } });
    D.addEventListener('keydown', e => {
      if (e.key === 'Escape' && hiraita) menyu(false);
      if (e.key === '/' && !hiraita && !/^(INPUT|TEXTAREA)$/.test(D.activeElement.tagName)) { e.preventDefault(); menyu(true); $('#me-q').focus(); }
      if (e.key === 'Tab' && hiraita) { const L = [zen, $('.at-sou'), ...$$('a,input,button', me)].filter(x => x.offsetParent !== null); const i = L.indexOf(D.activeElement), n = e.shiftKey ? i - 1 : i + 1; if (i < 0 || n < 0 || n >= L.length) { e.preventDefault(); L[n < 0 ? L.length - 1 : 0].focus(); } }
      if (/^Arrow(Down|Up)$/.test(e.key) && hiraita) { const L = $$('.me-kekka a,.me-gyo:not([hidden]) a', me), i = L.indexOf(D.activeElement); e.preventDefault(); const n = L[Math.min(L.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (n) n.focus(); }
    });
    me.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.pathname === location.pathname && !a.hash) { e.preventDefault(); menyu(false); scrollTo({ top: 0, behavior: ugoki() ? 'smooth' : 'auto' }); } });
  }
  addEventListener('pageshow', e => { if (e.persisted) menyu(false); });
  addEventListener('pageswap', e => { if (e.viewTransition && !ugoki()) e.viewTransition.skipTransition(); });      // 動きを止めている間は、切り替わりも止める

  /* ---------- 探す：当たらない行は左右へ薄く引く。軸の上の行は動かない ---------- */
  const q = $('#me-q'), kekka = $('.me-kekka'), kazu = $('.me-kazu'); let machi = 0, ban = 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TEN = '<svg class="ten" viewBox="0 0 1100 1000" aria-hidden="true"><use href="#ten"/></svg>';
  async function sagasu() {
    const t = q.value.trim(), b = ++ban; me.classList.toggle('sagashichuu', !!t); me.scrollTop = 0;
    if (!t) { kekka.innerHTML = ''; kazu.textContent = ''; $$('.me-gyo', me).forEach(g => g.classList.remove('atari')); return; }
    let L; try { L = await KS.sagasu(t, 12); } catch (e) { if (b === ban) { kekka.innerHTML = ''; me.classList.remove('sagashichuu'); kazu.textContent = 'いまは探せません。全部のページは、下の一覧から開けます。'; } return; }
    if (b !== ban) return; const na = new Set(L.map(x => x.na || x.href.replace(/\.html.*$/, '')));
    $$('.me-gyo', me).forEach(g => { const a = $('a', g); g.classList.toggle('atari', na.has(a.dataset.p) || a.textContent.toLowerCase().includes(t.toLowerCase())); });
    kazu.textContent = L.length ? `「${t}」のあるところ ${L.length}か所` : `「${t}」は見つかりませんでした。言葉を短くすると、見つかることがあります。`;
    const ko = t.split(/[\s　]+/).filter(Boolean).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), re = new RegExp(`(${ko.join('|')})`, 'gi');
    kekka.innerHTML = L.map(x => `<li><a href="${esc(x.href)}">${TEN}<span class="kk-shu">${esc(x.shurui || '')}</span><span class="kk-dai">${esc(x.dai)}${x.setsu && x.setsu !== x.dai ? `　${esc(x.setsu)}` : ''}</span>${x.nuki ? `<span class="kk-nuki">${esc(x.nuki).replace(re, '<mark>$1</mark>')}</span>` : ''}</a></li>`).join('');
  }
  if (q && KS.sagasu) { q.addEventListener('input', () => { clearTimeout(machi); machi = setTimeout(sagasu, 130); }); q.form.addEventListener('submit', e => { e.preventDefault(); sagasu().then(() => { const a = $('a', kekka); if (a) a.focus(); }); }); }

  /* ---------- 本文の読点：触れると、前と後がわずかに離れる。選ぶと、読点だけ濃く残る ---------- */
  function tenWake(hako) {
    const w = D.createTreeWalker(hako, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.includes('、') && !n.parentElement.closest('.jk,.tn,script,style,textarea,button,svg') ? 1 : 2 }), L = []; while (w.nextNode()) L.push(w.currentNode);
    for (const n of L) {
      const f = D.createDocumentFragment(), s = n.data; let i = 0; const tsuke = (c, t) => { const e = D.createElement('i'); e.className = c; e.textContent = t; f.append(e); };
      for (let k = s.indexOf('、'); k >= 0; k = s.indexOf('、', k + 1)) { if (k - 1 > i) f.append(s.slice(i, k - 1)); if (k > i) tsuke('tn-m', s[k - 1]); tsuke('tn', '、'); i = k + 1; if (s[i] && s[i + 1] !== '、') { tsuke('tn-a', s[i]); i++; } }
      f.append(s.slice(i)); n.replaceWith(f);
    }
  }
  // 触れた段落と、選んだ段落だけを分ける。はじめの文は、ひと続きのまま
  const BUN = '.s-naka p, .d-lead p, .s-naka dd, .s-naka li', waketa = new WeakSet(), wakeru = e => { if (!e || waketa.has(e) || e.querySelector('p,li,dd')) return; waketa.add(e); tenWake(e); };
  ['pointerover', 'pointerdown'].forEach(k => D.addEventListener(k, e => wakeru(e.target.closest && e.target.closest(BUN)), { passive: true }));
  let erabi = 0; D.addEventListener('selectionchange', () => { if (erabi) return; erabi = requestAnimationFrame(() => { erabi = 0; const s = getSelection(); if (!s.isCollapsed) $$(BUN).forEach(e => { if (!waketa.has(e) && s.containsNode(e)) wakeru(e); }); }); });

  /* ---------- 飛び先に着くと、その題の点が沈む ---------- */
  D.addEventListener('ks:tobisaki', e => { const s = (e.detail && e.detail.nodeType ? e.detail : e.target); const t = s && s.querySelector && s.querySelector('.s-midashi :is(.oten,.ten)'); if (t) t.animate && ugoki() && t.animate([{ transform: 'scale(1)' }, { transform: 'scale(.78)', offset: .13 }, { transform: 'scale(1.05)', offset: .46 }, { transform: 'scale(1)' }], { duration: 550 }); });

  /* ---------- PDF の札。題に書いてあるものには重ねない ---------- */
  $$('a[data-pdf]').forEach(a => { if (!/PDF/.test(a.textContent)) a.dataset.pdf = 'fuda'; });

  /* ---------- 書く欄：書けると、欄の点に墨が入る ---------- */
  $$('.f-ran').forEach(r => { const e = $('input,textarea', r); if (!e) return; const miru = () => r.toggleAttribute('data-kaita', e.value.trim() !== '' && e.checkValidity()); ['input', 'change', 'blur'].forEach(k => e.addEventListener(k, miru)); setTimeout(miru, 60); });

  /* ---------- 古いブラウザの開閉（::details-content が無いとき）はそのまま開く ---------- */
  window.KH = { suru, jiku, shizumu, atai, menyu, hakaru, semai };
  chijimu(); kuru();
})();
