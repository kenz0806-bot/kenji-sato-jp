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

  /* 開いたあと、白と黒の境目が寄って止まる */
  const NAGASA = 900, owaru = () => { R.dataset.tsuita = ''; E.style.removeProperty('--zx'); E.style.removeProperty('--zy'); soroe(); window.__ready = true; };
  const tomeru = () => matchMedia('(prefers-reduced-motion: reduce)').matches || R.hasAttribute('data-ks-tomeru') || R.dataset.ugoki === 'tomeru';
  if (tomeru()) owaru();
  else {
    let t0 = 0;
    const koma = () => {
      const t = (performance.now() - t0) / NAGASA; if (t >= 1 || tomeru()) return owaru();
      const a = (1 - Math.max(0, t)) ** 4; E.style.setProperty('--zx', `calc(var(--zx0)*${a})`); E.style.setProperty('--zy', `calc(var(--zy0)*${a})`);
      requestAnimationFrame(koma);
    };
    const ji = D.fonts ? D.fonts.load('700 100px "IBM Plex Sans JP"', D.querySelector('.t-dai').textContent).catch(() => 0) : 0;
    Promise.race([ji, new Promise(r => setTimeout(r, 600))]).then(() => { soroe(); t0 = performance.now(); requestAnimationFrame(koma); });
  }

  /* 窓の問い */
  if (mado) {
    const $ = s => mado.querySelector(s), q = mado.querySelectorAll('.t-mado-toi>p'), kazu = $('.t-mado-kazu'); let n = 0, toki = 0;
    const WAKE = ['資産が、<wbr>特定されて<wbr>いないためです。', '経済的利益の<wbr>ほとんど<wbr>すべてを得る<wbr>権利が、<wbr>自社に<wbr>ないためです。', '使用を<wbr>指図する<wbr>権利が、<wbr>自社に<wbr>ないためです。', '原則として、<wbr>資産と負債に<wbr>計上します。'];
    const susumu = m => { q[n].classList.remove('ima'); q[n = m].classList.add('ima'); mado.dataset.n = n; kazu.textContent = n > 2 ? '答え' : n + 1 + '/3'; toki = performance.now(); };
    mado.addEventListener('click', e => { if (performance.now() - toki < 350) { e.preventDefault(); e.stopPropagation(); } }, true);   // 続けて押したときに、出たばかりのボタンまで押さない
    const kotae = (fukumu, w) => { $('.t-kekka').innerHTML = `リースを<wbr>${fukumu ? '含む' : '含まない'}<wbr>見込みです。`; $('.t-wake').innerHTML = WAKE[w] + '<wbr>'; susumu(3); $('a').focus({ preventScroll: true }); };
    for (const b of mado.querySelectorAll('button')) b.addEventListener('click', () => {
      if (b.matches('.t-saisho')) { susumu(0); $('button').focus({ preventScroll: true }); }
      else if (b.matches('[data-iie]')) kotae(false, n);
      else if (n === 2) kotae(true, 3);
      else susumu(n + 1);
    });
  }
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
