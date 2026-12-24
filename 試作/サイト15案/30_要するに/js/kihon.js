/* 全ページ共通の動き：一覧・探す・束・読む長さ・写す */
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)], KS = window.KS, N = window.NOBE, fmt = n => n.toLocaleString('ja-JP');

  // ── 全ページの一覧と、探す ──
  const men = $('#menyu'), hiraku = $('.a-hiraku'), ran = $('#sagasu'), kekka = $('#n-kekka'), kazu = $('.n-kazu'), hyou = $('.n-hyou');
  if (men && hiraku) {
    const soto = () => $$('main, footer, .skip'); hiraku.setAttribute('role', 'button'); hiraku.setAttribute('aria-expanded', 'false'); hiraku.setAttribute('aria-controls', 'menyu');
    const kae = on => { R.toggleAttribute('data-menyu', on); hiraku.setAttribute('aria-expanded', on); hiraku.setAttribute('aria-label', on ? '閉じる' : 'メニュー'); soto().forEach(e => e.inert = on); if (on) setTimeout(() => ran.focus({ preventScroll: true }), KS.ugoki() ? 160 : 0); else if (men.contains(D.activeElement)) hiraku.focus({ preventScroll: true }); };
    hiraku.setAttribute('aria-label', 'メニュー');
    hiraku.addEventListener('click', e => { e.preventDefault(); kae(!R.hasAttribute('data-menyu')); }); hiraku.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); hiraku.click(); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && R.hasAttribute('data-menyu')) { if (ran.value) { ran.value = ''; dasu(); } else kae(false); } if (e.key === '/' && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement.tagName)) { e.preventDefault(); kae(true); } });
    men.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash && a.pathname === location.pathname) kae(false); }); addEventListener('pageshow', e => e.persisted && kae(false));
    if (location.hash === '#menyu') kae(true);
    let ban = 0, tm; const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
    const shirushi = (t, k) => { let s = esc(t); for (const w of k) s = s.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`); return s; };
    const dasu = async () => { const q = ran.value.trim(), n = ++ban; if (!q) { kekka.hidden = true; hyou.hidden = false; kazu.textContent = ''; return; } let r; try { r = await KS.sagasu(q, 12); } catch { r = null; } if (n !== ban) return; if (!r) { hyou.hidden = false; kekka.hidden = true; kazu.textContent = '索引を読めませんでした。下の一覧からお選びください。'; return; } const k = q.split(/[\s　]+/).filter(Boolean); kekka.hidden = false; hyou.hidden = r.length > 0; kazu.textContent = r.length ? `${r.length}件` : '見つかりませんでした'; kekka.innerHTML = r.map(x => `<li><a href="${x.href}"><b>${shirushi(x.dai, k)}</b><span>${esc(x.na)}${x.nuki ? '　' + shirushi(x.nuki, k) : ''}</span></a></li>`).join(''); };
    ran.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(dasu, 140); });
  }

  // ── 頭：塗った面を過ぎたら、本文の地の色に ──
  const nuri = $('.t1-obi, .o'), atama = $('.a');
  if (nuri && atama) new IntersectionObserver(x => R.toggleAttribute('data-sugita', !x[0].isIntersecting && x[0].boundingClientRect.bottom < innerHeight / 2), { rootMargin: `-${atama.offsetHeight + 8}px 0px 0px` }).observe(nuri);

  // ── 束：本文の縮刷。読んだぶんだけ、右の小さな帯が下りて、残りの長さが見える ──
  const hon = $('[data-yomu]'), taba = $('.taba');
  if (hon && N) {
    const no = D.createElement('div'); no.className = 'nokori'; no.setAttribute('aria-hidden', 'true'); no.innerHTML = '<canvas></canvas><i></i>'; if (hon.offsetHeight > innerHeight * 1.6) D.body.append(no);
    const cv = $('canvas', no); let T = null, tm;
    const egaku = () => { if (taba) N.taba(taba, hon); if (no.isConnected) T = N.taba(cv, hon); };
    D.fonts.ready.then(() => { (window.requestIdleCallback || setTimeout)(egaku, { timeout: 600 }); }); new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(egaku, 260); }).observe(hon);
    const iku = (e, c) => { if (!T && !taba) return; const r = c.getBoundingClientRect(), t = (e.clientY - r.top) / r.height, y = hon.getBoundingClientRect().top + scrollY + t * hon.offsetHeight - 120; scrollTo({ top: y, behavior: KS.ugoki() ? 'smooth' : 'auto' }); };
    no.addEventListener('click', e => iku(e, cv)); if (taba) { taba.style.cursor = 'pointer'; taba.addEventListener('click', e => iku(e, taba)); }
    new IntersectionObserver(x => no.toggleAttribute('data-mieru', x[0].isIntersecting), { rootMargin: '-40% 0px -50% 0px' }).observe(hon);
    if (KS.yomi) KS.yomi(() => {});
  }

  // ── 質問の右に、答えの長さ ──
  for (const s of $$('.b-toi .t > summary')) { const n = $('.t-naka', s.parentNode), e = D.createElement('span'); e.className = 't-ji'; e.setAttribute('aria-hidden', 'true'); e.textContent = `${fmt(n.textContent.replace(/\s/g, '').length)}字`; s.append(e); }

  // ── 読む長さ：要するに・要点・全文。いま読んでいる行は、画面の同じ高さに残る ──
  const ran3 = $('.nagasa-ran');
  if (ran3 && hon) {
    const su = $('.nagasa .kazu'), nagai = e => e.textContent.replace(/\s/g, '').length, ichi = $('.o-ichi:not(.o-mae)') || $('.d-dai'), zen = +su.dataset.zen; su.textContent = fmt(zen); su.after('字');
    for (const s of $$('.s-naka', hon)) { const k = [...s.children]; let i = k.findIndex(e => /^(P|DIV|UL|OL|DL|SECTION|FIGURE)$/.test(e.tagName) && e.textContent.trim()); if (i < 0 || i >= k.length - 1) continue; const o = D.createElement('div'), n = D.createElement('div'); o.className = 'y-oru'; o.append(n); n.append(...k.slice(i + 1)); s.append(o); }
    const ato = D.createElement('p'); ato.className = 'ichi-ato'; ato.innerHTML = '<button type="button" class="ko"><span class="ko-dai">全文を読む</span></button>'; hon.before(ato); $('button', ato).onclick = () => { $('[value=zen]', ran3).checked = true; kae('zen'); };
    const youten = () => [...$$('.s-midashi', hon), ...$$('.s-naka > :first-child', hon)].reduce((a, e) => a + nagai(e), 0);
    const kae = v => {
      const m = innerHeight * .4, ima = $$('.s2, .s3, .s-naka > *', hon).filter(e => { const r = e.getBoundingClientRect(); return r.height && r.top <= m && r.bottom > m; }).pop(), y = ima && ima.getBoundingClientRect().top;
      R.dataset.nagasa = v; $$('[data-aketa]', hon).forEach(e => e.removeAttribute('data-aketa')); su.textContent = fmt(v === 'zen' ? zen : v === 'youten' ? youten() : nagai(ichi));
      if (ima && scrollY > 40) { const t0 = performance.now(), f = () => { const r = ima.getBoundingClientRect(); if (r.height) scrollBy(0, r.top - y); if (performance.now() - t0 < 560) requestAnimationFrame(f); }; f(); }
    };
    ran3.addEventListener('change', e => kae(e.target.value));
    const akeru = e => { for (let o = e && e.closest('.y-oru'); o; o = o.parentElement.closest('.y-oru')) o.setAttribute('data-aketa', ''); };
    const tobu = () => { if (location.hash.length > 1) { const e = D.getElementById(decodeURIComponent(location.hash.slice(1))); if (R.dataset.nagasa === 'ichi') { $('[value=zen]', ran3).checked = true; kae('zen'); } akeru(e); } }; addEventListener('hashchange', tobu); hon.addEventListener('focusin', e => akeru(e.target));
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'f' && R.dataset.nagasa && R.dataset.nagasa !== 'zen') { $('[value=zen]', ran3).checked = true; kae('zen'); } });
    addEventListener('beforeprint', () => { R.dataset.nagasa = 'zen'; });
    const u = $('.utsusu'); if (u) u.addEventListener('click', async () => { const moto = u.textContent, t = `${$$('.o-ichi').map(e => e.textContent).join('') || ichi.textContent}\n${$('h1').textContent}\n${($('link[rel=canonical]') || location).href}`; await KS.utsusu(t, ichi); u.textContent = 'コピーしました'; setTimeout(() => u.textContent = moto, 1810); });
  }
  if (!R.dataset.p || R.dataset.p !== 'index') window.__ready = true;
})();
