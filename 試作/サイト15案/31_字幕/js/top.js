/* 最初の画面：字幕が点くたびに、その字の光で、部屋が見えてくる */
(() => {
  'use strict';
  const R = document.documentElement, H = document.querySelector('.t-hero');
  if (!H) { window.__ready = true; return; }
  const TOKI = [0, 500, 1300, 2100], OWARI = 3000;      // 段ごとの、点く時刻（ミリ秒）
  let r = 0, t0 = 0;
  const dan = n => { if (H.dataset.akari !== String(n)) H.dataset.akari = n; };
  const yameru = () => { cancelAnimationFrame(r); r = 0; window.__ready = true; };
  const koma = () => {
    const t = performance.now() - t0; let n = 0; while (n < 3 && t >= TOKI[n + 1]) n++;
    dan(n); if (t < OWARI) r = requestAnimationFrame(koma); else yameru();
  };
  const tomaru = matchMedia('(prefers-reduced-motion: reduce)').matches || R.dataset.ugoki === 'tomeru' || R.hasAttribute('data-ks-tomeru');
  if (tomaru) { dan(3); window.__ready = true; }
  else {
    dan(0);
    const e = Promise.all([...H.querySelectorAll('.t-e img')].map(i => i.decode().catch(() => {}))), m = new Promise(k => setTimeout(k, 1200));
    Promise.race([e, m]).then(() => { if (H.dataset.akari === '0' && !window.__ready) r = requestAnimationFrame(() => { t0 = performance.now(); koma(); }); });
  }
  // 題を押すと、字幕の入／切
  for (const d of H.querySelectorAll('.t-kaki, .t-copy')) d.addEventListener('click', () => { if (String(getSelection())) return; const n = H.dataset.akari; yameru(); dan(n === '3' ? 0 : 3); });
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
