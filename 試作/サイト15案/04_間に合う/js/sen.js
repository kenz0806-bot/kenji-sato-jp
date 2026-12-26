// 日数の線：右の端が期限。線は右から、きょう（左）へ伸びる。札の字は、右の点から順に、空いている段へ下げる。
// kihon.js の KH.sen が読む。o = {ten: [[日数, '名前', 藍にするなら true, '日数の代わりに出す字']], tani: '日', kizami: 目盛の間（日）}
const $ = (q, e) => e.querySelector(q), $$ = (q, e) => [...e.querySelectorAll(q)], esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default function (KH, KS, el, o) {
  const hiroi = matchMedia('(min-width: 1024px)'), T = o.ten.slice().sort((a, b) => a[0] - b[0]), a = T[0][0], W = T[T.length - 1][0] - a || 1, tani = o.tani === undefined ? '日' : o.tani;
  el.classList.add('sn'); el.style.setProperty('--hi', ((o.kizami || 5) / W * 100).toFixed(3) + '%');
  el.innerHTML = '<span class="sn-s" aria-hidden="true"></span><ol>' + T.map(t => `<li${t[2] ? ' class="ao"' : ''} style="--x:${((t[0] - a) / W).toFixed(4)};--d:${t[0] - a}"><i class="ten" aria-hidden="true"></i><span class="sn-m"><b class="sn-d">${esc(t[3] || t[0] + tani)}</b><span class="sn-n">${esc(t[1])}</span></span></li>`).join('') + '</ol>';
  const L = $$('li', el);
  function narabe() {
    if (!hiroi.matches) { el.style.setProperty('--dan', 1); return; }
    const w0 = el.clientWidth, U = []; let dan = 0;          // U：その段で、いまいちばん左にある字の左端
    L.slice().reverse().forEach(li => {
      const x = parseFloat(li.style.getPropertyValue('--x')) * w0, w = $('.sn-m', li).offsetWidth + 22, hidari = x > w0 - w, s = hidari ? x - w : x; let k = 0;
      while (U[k] !== undefined && s + w > U[k]) k++;
      U[k] = s; dan = Math.max(dan, k); li.style.setProperty('--k', k); li.classList.toggle('migi', hidari);
    });
    el.style.setProperty('--dan', dan + 1);
  }
  narabe();
  if ('ResizeObserver' in window) { let w = 0; new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; narabe(); } }).observe(el); }
  if (document.fonts) document.fonts.ready.then(narabe);
  if (KS.ugoki()) { el.classList.add('mada'); KH.mietara(el, () => el.classList.remove('mada')); }
  return el;
}
