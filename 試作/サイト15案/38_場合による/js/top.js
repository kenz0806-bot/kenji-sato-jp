/* 最初の画面の動き */
(() => {
  'use strict';
  const D = document, R = D.documentElement, E = D.querySelector('.t-hero'), ten = D.querySelector('.t-ten'), mado = D.querySelector('.t-mado');

  /* 点の字の点を、地の点にそろえる */
  const soroe = () => {
    const c = getComputedStyle(E), kx = parseFloat(c.gridTemplateColumns), ky = parseFloat(c.gridTemplateRows), e = E.getBoundingClientRect(), r = ten.getBoundingClientRect(), a = x => ((x % 4) + 4) % 4 + 'px';
    ten.style.setProperty('--mx', a(kx - 2 - (r.left - e.left))); ten.style.setProperty('--my', a(ky - (r.top - e.top)));
  };
  addEventListener('resize', soroe, { passive: true });

  /* 2px → 16px → 128px → 面。最後に境目が寄って止まる */
  const T = [250, 600, 1000, 1900], owaru = () => { R.dataset.ten = 'men'; E.style.removeProperty('--zx'); E.style.removeProperty('--zy'); soroe(); window.__ready = true; };
  const tomeru = () => matchMedia('(prefers-reduced-motion: reduce)').matches || R.hasAttribute('data-ks-tomeru') || R.dataset.ugoki === 'tomeru';
  if (tomeru()) owaru();
  else {
    const kita = performance.now(), haba = innerWidth > 820 ? 1 : .6; let t0 = 0, dan = 0;
    const koma = () => {
      const t = performance.now() - t0, n = T.findIndex(x => t < x);
      if (n < 0 || tomeru()) return owaru();
      if (n !== dan) { dan = n; R.dataset.ten = n > 2 ? 'men' : n; }
      if (n > 2) { const a = (1 - (t - T[2]) / (T[3] - T[2])) ** 4; E.style.setProperty('--zx', 48 * haba * a + 'px'); E.style.setProperty('--zy', 32 * haba * a + 'px'); }
      requestAnimationFrame(koma);
    };
    const ji = D.fonts ? D.fonts.load('700 100px "IBM Plex Sans JP"', D.querySelector('.t-dai').textContent).catch(() => 0) : 0;
    Promise.race([ji, new Promise(r => setTimeout(r, 600))]).then(() => { soroe(); t0 = Math.max(kita, performance.now() - 130); requestAnimationFrame(koma); });
  }

  /* 窓の問い */
  if (mado) {
    const q = mado.querySelectorAll('.t-mado-toi>p'), a = mado.querySelector('a'); let n = 0;
    for (const b of mado.querySelectorAll('button')) b.addEventListener('click', () => {
      if (n > 2) return; q[n].classList.remove('ima'); q[++n].classList.add('ima'); mado.dataset.n = n; if (n > 2) a.focus({ preventScroll: true });
    });
  }
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
