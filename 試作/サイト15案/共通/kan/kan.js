/* 館の切り替え。押した札が広がって、次の館になる。読んでいた一文は、その場に残る。
   head で読む（defer を付けない）。覚え書きは、移る間だけ sessionStorage に置く。 */
(() => {
  const H = document.documentElement, KAGI = 'ks-kan', KAKI = '佐藤健司がいれば、';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const shizuka = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yomu = k => { try { return JSON.parse(sessionStorage.getItem(k)) } catch (e) { return null } };
  const kaku = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  const VT = 'onpagereveal' in window && 'CSSViewTransitionRule' in window;

  // 前の画面と次の画面の、同じ物に同じ名前を付ける
  const tsuketa = [];
  const na = (el, n) => { if (el) { el.style.setProperty('view-transition-name', n, 'important'); tsuketa.push(el) } };
  const hazusu = () => { tsuketa.splice(0).forEach(el => el.style.removeProperty('view-transition-name')); delete H.dataset.kanIku; delete H.dataset.kanKita; for (const x of ['iro', 't', 'r', 'b', 'l']) H.style.removeProperty('--kan-' + x) };
  const mieru = el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true);
  };
  const soroe = s => s.replace(/\s+/g, '').replace(/^[\d０-９]{1,2}(?=\D)/, '');
  const kakidashi = () => $$('main h1 *').filter(e => e.textContent.trim() === KAKI && mieru(e)).pop();
  const kyotsu = () => { na($$('[data-rogo] svg').find(mieru), 'kan-rogo'); na($('.kan'), 'kan-fuda'); na($('.kan .ten'), 'kan-ten') };

  // いま読んでいる一文。次の館で、同じ文字の所を探すための手がかりにする
  const bunzen = () => $$('h1,h2,h3,h4,p,li,dt,dd,td,figcaption,summary', $('main') || document.body).filter(e => !e.closest('nav')).map(el => ({ el, tag: el.tagName, moji: soroe(el.textContent).slice(0, 48) })).filter(b => b.moji.length > (/^H/.test(b.tag) ? 1 : 4));
  function ichibun() {
    const h = innerHeight, me = h * .34, zen = bunzen(); let yoi = null, ten = Infinity;
    for (const b of zen) {
      const r = b.el.getBoundingClientRect(), dai = /^H/.test(b.tag);
      if (r.top < 84 || r.top > h * .7 || r.width < 40 || r.height < 8 || r.height > h * (dai ? .7 : .4)) continue;
      const t = Math.abs(r.top - me) + r.height * .3 - (dai ? h * .2 : 0);
      if (t < ten && mieru(b.el)) { ten = t; yoi = { ...b, y: r.top } }
    }
    if (yoi) yoi.ban = zen.filter(b => b.tag === yoi.tag && b.moji === yoi.moji).findIndex(b => b.el === yoi.el);
    return yoi;
  }
  function sagasu(b) {
    const zen = bunzen(), onaji = zen.filter(x => x.moji === b.moji), tag = onaji.filter(x => x.tag === b.tag);
    const nita = zen.filter(x => x.moji.startsWith(b.moji) || b.moji.startsWith(x.moji)).sort((x, y) => y.moji.length - x.moji.length);
    return (tag[b.ban] || tag[0] || onaji[0] || nita[0])?.el;
  }

  // 出るとき
  addEventListener('click', ev => {
    const a = ev.target.closest?.('.kan a');
    if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    if (a.hasAttribute('aria-current')) { ev.preventDefault(); return }
    const fuda = $('b', a), r = fuda.getBoundingClientRect(), top = $('.kan').hasAttribute('data-top'), b = top ? null : ichibun();
    const hako = [r.top, innerWidth - r.right, innerHeight - r.bottom, r.left], iro = getComputedStyle(fuda).backgroundColor;
    kaku(KAGI, { t: Date.now(), hako, iro, ue: top || scrollY < 40, hi: scrollY / Math.max(1, H.scrollHeight - innerHeight), bun: b && { tag: b.tag, moji: b.moji, ban: b.ban, y: b.y } });
    if (shizuka()) return;
    if (VT && !yomu(KAGI + '-nashi')) { H.dataset.kanIku = ''; kyotsu(); na(top ? kakidashi() : b?.el, top ? 'kan-kaki' : 'kan-bun'); return }
    ev.preventDefault();
    const m = document.createElement('i'); m.className = 'kan-maku'; m.style.background = iro; document.body.append(m);
    const iku = () => { location.href = a.href };
    m.animate([{ clipPath: `inset(${hako.map(v => v + 'px').join(' ')} round 2px)` }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 360, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'forwards' }).finished.then(iku, iku);
  });
  addEventListener('pageshow', ev => { if (ev.persisted) { hazusu(); $('.kan-maku')?.remove() } });

  // 着いたとき
  const S = yomu(KAGI); kaku(KAGI, null);
  if (S && Date.now() - S.t < 10000) {
    const ugoki = !shizuka(); let el = null, fureta = false, sunda = false;
    const machi = document.createElement('link'); machi.rel = 'expect'; machi.href = '#kan'; machi.setAttribute('blocking', 'render'); document.head.append(machi);
    if (ugoki) { H.dataset.kanKita = ''; H.classList.add('kan-mada'); H.style.setProperty('--kan-iro', S.iro); S.hako.forEach((v, i) => H.style.setProperty('--kan-' + 'trbl'[i], Math.max(0, v) + 'px')) }
    const okuru = () => {
      if (S.ue && !S.bun || fureta) return;
      if (S.bun && !el?.isConnected) el = sagasu(S.bun);
      if (!el) { if (!S.ue) scrollTo({ top: S.hi * (H.scrollHeight - innerHeight), behavior: 'instant' }); return }
      const d = el.closest('details:not([open])'); if (d && el.tagName !== 'SUMMARY') d.open = true;
      if (!S.ue) scrollTo({ top: scrollY + el.getBoundingClientRect().top - S.bun.y, behavior: 'instant' });
    };
    const hajimeru = vt => {
      if (sunda) return; sunda = true; okuru();
      if (!ugoki) return;
      H.classList.remove('kan-mada');
      if (vt) { kyotsu(); S.bun ? el && mieru(el) && na(el, 'kan-bun') : na(kakidashi(), 'kan-kaki'); vt.finished.finally(hazusu); return }
      if (VT) kaku(KAGI + '-nashi', 1);
      H.classList.add('kan-ake'); setTimeout(() => { H.classList.remove('kan-ake'); hazusu() }, 600);
    };
    if ('onpagereveal' in window) addEventListener('pagereveal', ev => hajimeru(ev.viewTransition), { once: true });
    else document.addEventListener('DOMContentLoaded', () => hajimeru(null));
    setTimeout(() => hajimeru(null), 4000);
    for (const t of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(t, () => { fureta = true }, { once: true, passive: true });
    for (const t of ['DOMContentLoaded', 'load']) addEventListener(t, () => requestAnimationFrame(okuru));
  } else if (!yomu(KAGI + '-mita')) H.classList.add('kan-hajime');
  kaku(KAGI + '-mita', 1);
})();
