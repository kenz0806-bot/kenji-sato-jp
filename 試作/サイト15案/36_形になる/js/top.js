/* 最初の画面の動き */
(() => {
  'use strict';
  const D = document, R = D.documentElement, hero = D.querySelector('.t-hero'), kagi = hero ? hero.querySelectorAll('.t-kagi') : [];
  const UTSU = 900, HYOU = 900, HIRAKU = 34;
  const ugoku = () => !matchMedia('(prefers-reduced-motion:reduce)').matches && R.dataset.ugoki !== 'tomeru' && !R.hasAttribute('data-ks-tomeru');
  let ura = null, hyou = null, haka = [], ban = 0;
  window.__maku = true;

  const owaru = () => { ban++; delete R.dataset.maku; if (ura) ura.remove(); ura = null; window.__ready = true; };
  if (!hero || kagi.length < 2) return owaru();

  const hakaru = () => {
    const [a, b] = haka.map(e => [e.offsetWidth, e.offsetHeight]);
    return { W: hero.offsetWidth, H: hero.offsetHeight, ax: a[0], ay: a[1], lx: b[0], ly: b[1] };
  };
  /* 面1つの輪郭。fx・fy は内側の縁のたわみ */
  const wa = ([x, y, ax, ay, lx, ly], fx, fy) => `M${x} ${y}L${lx} ${y}L${lx} ${ay}Q${(lx + ax) / 2} ${ay + 2 * fy} ${ax} ${ay}Q${ax + 2 * fx} ${(ay + ly) / 2} ${ax} ${ly}L${x} ${ly}Z`;
  const katachi = (t, OWARI) => {
    const { W, H, ax, ay, lx, ly } = hakaru(), r = hero.getBoundingClientRect(), [k, m] = [...kagi].map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]; });
    const f = (k[2] - k[0]) * .38, p = Math.min(1, t / HIRAKU), u = Math.max(0, t - HIRAKU);
    const e = p < 1 ? 0 : 14 * Math.exp(-u / 60) * Math.cos(u / 40), s = 12 * Math.exp(-u / 480) * (1 - Math.min(1, Math.max(0, (t - OWARI + 380) / 360))), h = p < 1 ? 0 : s * Math.sin(u * .047), v = p < 1 ? 0 : s * Math.sin(u * .064);
    const mae = [k[0], k[1], k[0] + f, k[1] + f, k[2], k[3]], ato = [m[2], m[3], m[2] - f, m[3] - f, m[0], m[1]], saki = [0, 0, ax + e, ay + e, lx + e, ly + e];
    const a = saki.map((z, i) => mae[i] + (z - mae[i]) * p), b = saki.map((z, i) => ato[i] + ((i % 2 ? H : W) - z - ato[i]) * p);
    return wa(a, v, h) + wa(b, -v, -h);
  };

  const hajimeru = (T1, HYOUJI = HYOU) => {
    const no = ++ban, OWARI = HYOUJI + 700;
    if (!hyou) {
      hyou = D.createElement('div'); hyou.className = 't-hyou'; hyou.setAttribute('aria-hidden', 'true');
      hyou.innerHTML = '<b>日程の案</b>' + [['決算日', '3月31日', 0], ['資料の締め', '4月9日', 9], ['監査の初日', '4月12日', 12], ['短信の発表', '5月7日', 37]].map(([a, b, n]) => `<div style="--n:${n}"><span>${a}</span><i></i><span>${b}</span></div>`).join('');
      hero.append(hyou);
      haka = [0, 1].map(() => { const e = D.createElement('i'); e.className = 't-hakaru'; hero.append(e); return e; });
    }
    if (ura) ura.remove();
    ura = D.createElement('div'); ura.className = 't-ura'; ura.setAttribute('aria-hidden', 'true'); ura.inert = true;
    for (const c of hero.querySelectorAll(':scope>:is(.t-hitokoto,.t-dai,.t-shita)')) ura.append(c.cloneNode(true));
    ura.style.clipPath = 'inset(50%)'; hero.append(ura); R.dataset.maku = 'mae';
    const koma = () => {
      if (no !== ban) return;
      const t = performance.now() - T1;
      if (t > OWARI) return owaru();
      const m = t < 0 ? 'mae' : t < HYOUJI ? 'men' : 'dai';
      if (R.dataset.maku !== m) R.dataset.maku = m;
      if (t >= 0) ura.style.clipPath = `path("${katachi(t, OWARI)}")`;
      requestAnimationFrame(koma);
    };
    requestAnimationFrame(koma);
  };

  /* 面を押すと、もう一度 */
  const men = e => {
    if (!haka.length || e.target.closest('a,button')) return false;
    const { W, H, ax, ay, lx, ly } = hakaru(), r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const naka = (x, y) => (x < lx && y < ay) || (x < ax && y < ly);
    return naka(x, y) || naka(W - x, H - y);
  };
  hero.addEventListener('pointermove', e => hero.toggleAttribute('data-oseru', ugoku() && men(e)), { passive: true });
  hero.addEventListener('click', e => { if (!R.dataset.maku && ugoku() && getSelection().isCollapsed && men(e)) hajimeru(performance.now() + 450); });
  D.addEventListener('ks:ugoki', e => { if (!e.detail) owaru(); });

  if (!R.dataset.maku || !ugoku()) return owaru();
  const moji = D.fonts ? D.fonts.load('800 99px "LINE Seed JP"', 'ひと言が、形になる。').catch(() => {}) : 0;
  Promise.race([moji, new Promise(r => setTimeout(r, Math.max(0, 900 - performance.now())))]).then(() => { if (!R.dataset.maku) return; const T1 = Math.max(UTSU, performance.now() + 300); hajimeru(T1, Math.max(500, HYOU + UTSU - T1)); });
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
