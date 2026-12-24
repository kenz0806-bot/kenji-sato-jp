/* 最初の画面の動き。時刻は秒 */
(() => {
  'use strict';
  const R = document.documentElement, hero = document.querySelector('.t-hero'), basho = hero.querySelector('.e-me'), ji = hero.querySelector('.e-ji');
  const kizami = [...basho.querySelectorAll('.e-k')], mado = [...basho.querySelectorAll('.e-m')], OWARI = 2.8;
  const wari = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), yuru = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, osame = x => 1 - (1 - x) ** 3.15;
  let A, B, W = 0, hajime = 0, raf = 0, owatta = false;
  const me = window.ME ? ME.tsukuru(hero.querySelector('.e-gl'), { kieta: x => { hero.toggleAttribute('data-gl', !x); if (!x && owatta) egaku(9); } }) : null;

  function hakaru() {
    const r = hero.getBoundingClientRect(), b = basho.getBoundingClientRect(); W = r.width;
    A = ME.hakaru(ji, hero); B = { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, h: b.height };
    me.ookisa(r.width, r.height, devicePixelRatio);
  }
  function egaku(t) {
    if (t < .3) return me.kesu();
    const p = wari(t, .3, .58), a = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2, b = yuru(wari(t, .55, .97)), c = osame(wari(t, .93, 1.9)), D = Math.max(900, B.h * 2.26);
    const x = A.x + (B.x - A.x) * b, h0 = A.h * (1 + .36 * a), h = h0 + (B.h * .84 - h0) * b + B.h * .16 * c;
    const yoko = Math.atan2(D, x - W / 2) * 180 / Math.PI;   // 1本の線に見える角度
    me.kaku([{ x, y: A.y + (B.y - A.y) * b, h, D, kaku: yoko * a + (180 - yoko) * c, atsumi: h * .0268, nama: a, suke: t < .75 ? 1 : 0, akari: [2, 2.2, 2.4].map(k => wari(t, k, k + .3)) }]);
  }
  function koma(n) {
    const t = Math.max(0, n - hajime) / 1000; egaku(t);
    kizami.forEach(e => e.classList.toggle('deta', t > 1.7)); mado.forEach((e, i) => e.classList.toggle('deta', t > 2 + i * .2));
    if (t < OWARI) raf = requestAnimationFrame(koma); else owaru();
  }
  function owaru() { cancelAnimationFrame(raf); owatta = true; if (me) egaku(9); hero.setAttribute('data-owari', ''); window.__ready = true; }

  const naosu = () => { hakaru(); if (owatta) egaku(9); };
  if (me) { hero.setAttribute('data-gl', ''); hakaru(); new ResizeObserver(naosu).observe(hero); document.fonts.addEventListener('loadingdone', naosu); }
  if (!me || !window.KS || !KS.ugoki() || R.hasAttribute('data-ks-tomeru') || scrollY > 60) return owaru();
  const hajimeru = () => { if (owatta) return; hakaru(); requestAnimationFrame(n => { hajime = n; koma(n); }); };
  Promise.race([document.fonts.load('700 100px "M PLUS 2"', '監査の目が、手に入る。'), new Promise(r => setTimeout(r, 900))]).catch(() => {}).then(() => document.hidden ? document.addEventListener('visibilitychange', hajimeru, { once: true }) : hajimeru());
  document.addEventListener('ks:ugoki', () => { if (!owatta && !KS.ugoki()) owaru(); });
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
