/* 全ページ共通の動き：全ページの一覧・探す・頭の見え方 */
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = s => D.querySelector(s), KS = window.KS;
  const men = $('#menyu'), hiraku = $('.a-hiraku'), ran = $('#sagasu'), kekka = $('#n-kekka'), kazu = $('.n-kazu'), hyou = $('.n-hyou');
  const okuri = () => R.toggleAttribute('data-okutta', scrollY > 40); addEventListener('scroll', okuri, { passive: true }); okuri();
  if (men && hiraku) {
    hiraku.setAttribute('role', 'button'); hiraku.setAttribute('aria-controls', 'menyu'); hiraku.setAttribute('aria-expanded', 'false');
    const kae = on => { if (on && !R.hasAttribute('data-menyu')) R.style.setProperty('--bou', innerWidth - R.clientWidth + 'px'); R.toggleAttribute('data-menyu', on);   // 送りの棒が消える分、頭の帯が横にずれないように
      hiraku.setAttribute('aria-expanded', on); hiraku.textContent = on ? '閉じる' : 'メニュー'; for (const e of D.querySelectorAll('main, .z')) e.inert = on; if (on && ran) dasu(); if (on && matchMedia('(hover:hover)').matches) setTimeout(() => ran && ran.focus({ preventScroll: true }), 60); };
    hiraku.addEventListener('click', e => { e.preventDefault(); kae(!R.hasAttribute('data-menyu')); }); hiraku.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); hiraku.click(); } });
    addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing || !R.hasAttribute('data-menyu')) return; if (ran && ran.value) { e.preventDefault(); ran.value = ''; dasu(); ran.focus({ preventScroll: true }); return; } kae(false); hiraku.focus({ preventScroll: true }); });   // 言葉が入っていれば、まず言葉を消す
    men.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.pathname === location.pathname) kae(false); }); addEventListener('pageshow', e => e.persisted && kae(false));
    let ban = 0, tm; const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
    const dasu = async () => { const q = ran.value.trim(), n = ++ban; if (!q) { kekka.hidden = true; hyou.hidden = false; kazu.textContent = ''; return; } let r = null; try { r = await KS.sagasu(q, 999); } catch (e) {} if (n !== ban || !r) return;
      const mita = new Set(); r = r.filter(x => !mita.has(x.na) && mita.add(x.na));   // 1ページに1行。いちばん近い節へ着く
      hyou.hidden = true; kekka.hidden = false; kazu.textContent = r.length ? `${r.length}ページに見つかりました。` : '見つかりませんでした。別の言葉でお探しください。'; kekka.innerHTML = r.map(x => `<li><a href="${esc(x.href)}"><b>${esc(x.dai)}</b><small>${x.setsu && x.setsu !== x.dai ? esc(x.setsu) + '　' : ''}${esc(x.nuki || '')}</small></a></li>`).join(''); };
    if (ran) for (const t of ['input', 'search']) ran.addEventListener(t, () => { clearTimeout(tm); tm = setTimeout(dasu, 140); });
  }
  // 同じ行き先をもう一度押した時も、開く（住所が変わらないので、共通の動きには届かない）
  D.addEventListener('click', e => { const a = e.target.closest('main a[href^="#"]'), s = a && a.hash === location.hash && D.getElementById(decodeURIComponent(a.hash.slice(1))); if (s && KS) KS.hiraku(s); });
  for (const f of D.querySelectorAll('.t-soudan form')) f.addEventListener('submit', e => { e.preventDefault(); const a = $('.t-soudan .bo'); if (a) a.click(); });
  // 文字を大きくしている人の画面では、折らない言葉が横にはみ出すことがある。はみ出した所だけ、途中で折れるようにする
  const hani = D.createRange(), migi = e => { hani.selectNodeContents(e); const r = hani.getBoundingClientRect(); return r.width ? r.right : 0; }; let yuru = [], haba = 0;
  const yurumeru = () => {
    for (const e of yuru) e.style.whiteSpace = e.style.overflowWrap = ''; yuru = []; haba = R.clientWidth;
    for (let i = 0; i < 4; i++) {
      const a = [...D.querySelectorAll(':is(main,footer) :is(o-n,.nb,.j-fuda,.ji,.j-ku,.j-na,time,.b-zu li)')].filter(e => migi(e) > haba + 1 && !e.closest('.hd,.b-hyou'));
      if (!a.length) return; for (const e of a) { e.style.whiteSpace = 'normal'; e.style.overflowWrap = 'anywhere'; } yuru.push(...a);
    }
  };
  addEventListener('load', yurumeru); let yt; addEventListener('resize', () => { if (R.clientWidth === haba) return; clearTimeout(yt); yt = setTimeout(yurumeru, 200); });
  if (R.dataset.p !== 'index') window.__ready = true;
})();
