/* 最初の画面：絵がそろったら始め、いちばん高い所で止める */
(() => {
  'use strict';
  const R = document.documentElement, E = document.querySelector('.t-hero .t-e'), owari = () => { window.__ready = true; };
  if (!E) return owari();
  const kazu = document.querySelector('[data-okita]'); if (kazu) kazu.textContent = [...E.querySelectorAll('.m')].filter(m => getComputedStyle(m).display !== 'none').length;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || R.hasAttribute('data-ks-tomeru') || R.getAttribute('data-ugoki') === 'tomeru') { R.classList.add('t-tomaru'); return owari(); }
  const yomu = u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); };
  Promise.race([Promise.all(['img/koppu.webp', 'img/mono.webp', 'img/kage.webp'].map(yomu)), new Promise(r => setTimeout(r, 1500))])
    .then(() => requestAnimationFrame(() => { R.classList.add('t-hajime'); setTimeout(owari, 1260); }));
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
