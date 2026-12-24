/* 最初の画面の動きが終わったら、動かすための用意を外す */
(() => {
  'use strict';
  const e = document.querySelector('.t-hero');
  const owari = () => { e.setAttribute('data-tomatta', ''); window.__ready = true; };
  const u = e.getAnimations ? e.getAnimations({ subtree: true }) : [];
  if (u.length) Promise.allSettled(u.map(x => x.finished)).then(owari); else owari();
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
