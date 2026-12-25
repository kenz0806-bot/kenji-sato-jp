/* 全ページ共通の動き：全ページの一覧・探す・頭の見え方 */
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = s => D.querySelector(s), KS = window.KS;
  const men = $('#menyu'), hiraku = $('.a-hiraku'), ran = $('#sagasu'), kekka = $('#n-kekka'), kazu = $('.n-kazu'), hyou = $('.n-hyou');
  const okuri = () => R.toggleAttribute('data-okutta', scrollY > 40); addEventListener('scroll', okuri, { passive: true }); okuri();
  if (men && hiraku) {
    hiraku.setAttribute('role', 'button'); hiraku.setAttribute('aria-controls', 'menyu'); hiraku.setAttribute('aria-expanded', 'false');
    const kae = on => { R.toggleAttribute('data-menyu', on); hiraku.setAttribute('aria-expanded', on); hiraku.textContent = on ? '閉じる' : 'メニュー'; for (const e of D.querySelectorAll('main, .z')) e.inert = on; if (on) setTimeout(() => ran && ran.focus({ preventScroll: true }), 60); };
    hiraku.addEventListener('click', e => { e.preventDefault(); kae(!R.hasAttribute('data-menyu')); }); hiraku.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); hiraku.click(); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && R.hasAttribute('data-menyu')) { kae(false); hiraku.focus({ preventScroll: true }); } });
    men.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.pathname === location.pathname) kae(false); }); addEventListener('pageshow', e => e.persisted && kae(false));
    let ban = 0, tm; const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
    const dasu = async () => { const q = ran.value.trim(), n = ++ban; if (!q) { kekka.hidden = true; hyou.hidden = false; kazu.textContent = ''; return; } let r = null; try { r = await KS.sagasu(q, 12); } catch (e) {} if (n !== ban || !r) return;
      hyou.hidden = true; kekka.hidden = false; kazu.textContent = r.length ? `${r.length}件` : '見つかりませんでした。別の言葉でお探しください。'; kekka.innerHTML = r.map(x => `<li><a href="${esc(x.href)}"><b>${esc(x.dai)}</b><small>${esc(x.setsu || '')}　${esc(x.nuki || '')}</small></a></li>`).join(''); };
    if (ran) ran.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(dasu, 140); });
  }
  // 同じ行き先をもう一度押した時も、開く（住所が変わらないので、共通の動きには届かない）
  D.addEventListener('click', e => { const a = e.target.closest('main a[href^="#"]'), s = a && a.hash === location.hash && D.getElementById(decodeURIComponent(a.hash.slice(1))); if (s && KS) KS.hiraku(s); });
  for (const f of D.querySelectorAll('.t-soudan form')) f.addEventListener('submit', e => { e.preventDefault(); const a = $('.t-soudan .bo'); if (a) a.click(); });
  if (R.dataset.p !== 'index') window.__ready = true;
})();
