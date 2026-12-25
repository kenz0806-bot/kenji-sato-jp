/* 業務の側の動き。札を返す・相談文の紙・道具 */
(() => {
  'use strict';
  const d = document, KS = window.KS, URA = window.URA, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
  // 札：JSがある時だけ、押すと返るボタンになる（無い時は、ふつうの行き先）
  $$('a[data-kaesu]').forEach(a => { a.setAttribute('role', 'button'); a.setAttribute('aria-expanded', 'false'); a.addEventListener('click', e => e.preventDefault()); a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
  // キーで返した時は、出てきた面の札へ、焦点もついて行く
  d.addEventListener('click', e => { const b = !e.detail && e.target.closest('.kaesu [data-kaesu]'), K = b && b.closest('.kaesu'), f = K && $(`:scope>.${K.dataset.men === 'ura' ? 'ura' : 'omote'} [data-kaesu]`, K); if (f) f.focus({ preventScroll: true }); });
  // このページの住所を写す
  const u = $('#copyOffice'), st = $('#officeStatus');
  if (u) { u.hidden = false; u.classList.add('utsusu-url'); if (st) st.setAttribute('role', 'status'); const moto = u.textContent, iu = t => { u.textContent = t; if (st) { st.textContent = t; st.className = 'vh'; } setTimeout(() => { u.textContent = moto; }, 2200); }; u.addEventListener('click', () => KS.utsusu((($('link[rel=canonical]') || {}).href || location.href).split('#')[0], u).then(() => iu('コピーしました'), () => iu('コピーできませんでした'))); }
  // 題のアイコン：このページの頭の、藍と紙の置き方をそのまま写す（いくつも開いたとき、形で見分けられる）
  const ic = $('link[rel=icon]'), am = $('.e.atama,.seki');
  if (ic && am) addEventListener('load', () => setTimeout(() => { const R = am.getBoundingClientRect(), n = v => Math.round(v * 32), e = (s, c) => `<path fill="#${c}" d="${$$(s, am).map(m => { const r = m.getBoundingClientRect(); if (!r.width) return ''; const x = n((r.left - R.left) / R.width), y = n((r.top - R.top) / R.height); return `M${x} ${y}h${n((r.right - R.left) / R.width) - x}v${n((r.bottom - R.top) / R.height) - y}H${x}z`; }).join('')}"/>`; ic.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#0b3a80" d="M0 0h32v32H0z"/>${e(am.matches('.seki') ? 'section.ka' : '.men.ka', 'f1f0ec')}${e('.men.ka .nuri', '0b3a80')}${e('.men.ai .nuri', 'f1f0ec')}</svg>`); }, 400), { once: true });
  // 場面：触れた場面の相談文が、右の紙に返って出る
  $$('.bamen').forEach(b => {
    const k = $('.ba-migi', b), A = $$('.ba', b); let ima = 0, machi; if (!k) return;
    const kaku = (men, i) => { const t = $('.ba-bun', A[i]); $(`.${men} p`, k).innerHTML = t ? t.innerHTML : ''; };
    const dasu = i => { clearTimeout(machi); if (i === ima) return; const m = k.dataset.men === 'ura' ? 'ura' : 'omote', K = k._k, noko = K ? Math.abs(K.saki - K.a) : 0;
      if (noko > 92) { ima = i; kaku(m, i); return; } if (noko > 9) { machi = setTimeout(dasu, 50, i); return; }
      ima = i; const s = m === 'ura' ? 'omote' : 'ura'; kaku(s, i); URA.kaesu(k, s); };
    A.forEach((a, i) => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dasu(i); }); a.addEventListener('focus', () => dasu(i)); });
  });
})();
