/* 最初の画面の動き。開くと1回だけ動き、止まったら描くのもやめる。3字を押すと、もう一度 */
(() => {
  'use strict';
  const D = document, R = D.documentElement, ken = D.querySelector('.t-ken'), copy = D.querySelector('.t-copy');
  const owari = () => { R.setAttribute('data-owari', ''); R.classList.remove('ugokichuu'); if (copy) copy.style.removeProperty('--d'); window.__ready = true; };
  const tomaru = () => matchMedia('(prefers-reduced-motion: reduce)').matches || R.dataset.ugoki === 'tomeru' || R.hasAttribute('data-ks-tomeru');
  if (!ken || !copy || tomaru()) { owari(); return; }

  const W = 1197, H = 445, cv = D.createElement('canvas'), g = cv.getContext('2d');
  if (!g) { owari(); return; }
  cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
  const E = [...Array(9)].map((_, i) => { const m = new Image(); m.src = `img/k${i}.webp`; return m; });

  // f は 0〜8。となりのコマと足し合わせて、切り替わりをなめらかにする
  const kaku = f => {
    const i = Math.min(7, Math.floor(f)), t = f - i;
    g.globalCompositeOperation = 'copy'; g.globalAlpha = 1 - t; g.drawImage(E[i], 0, 0);
    if (t > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = t; g.drawImage(E[i + 1], 0, 0); }
  };
  const nami = x => x <= 0 ? 0 : x >= 1 ? 1 : (1 - Math.cos(Math.PI * x)) / 2, SUGI = 3 / 262;
  // 落ちた深さ。0＝もとの行、1＝1行ぶん下
  const fukasa = t => {
    if (t < .35) return 0;
    if (t < .6) return ((t - .35) / .25) ** 2;
    if (t < .74) { const x = (t - .6) / .14; return 1 + .03 * Math.sin(Math.PI * x) * (1 - x); }
    if (t < 1.2) return 1;
    if (t < 2.78) return 1 - (1 + SUGI) * nami(((t - 1.2) / 1.58) ** .9);
    return -SUGI * (1 - nami((t - 2.78) / .22));
  };
  // ふくらみ。4段を、0.36秒ずつ。2回目からは、はじめの0.3秒でもとの姿へ戻す
  let kai = 0;
  const fukurami = t => { if (kai > 1 && t < .3) return 8 * (1 - nami(t / .3)); const s = (t - 1.2) / .36; if (s <= 0) return 0; if (s >= 4) return 8; const n = Math.floor(s); return 2 * (n + nami((s - n) / .75)); };

  let ugoki = false;
  const ugokasu = t0 => {
    if (ugoki) return; ugoki = true; kai++; let mae = -1; R.classList.add('ugokichuu');
    const koma = ima => {
      const t = tomaru() ? 3 : Math.max(0, (ima - t0) / 1000), f = fukurami(t);
      if (f !== mae) { kaku(mae = f); if (!cv.parentNode) { ken.append(cv); ken.classList.add('ugoku'); } }
      if (t >= 3) { ugoki = false; owari(); return; }
      copy.style.setProperty('--d', fukasa(t).toFixed(5)); requestAnimationFrame(koma);
    };
    requestAnimationFrame(koma);
  };

  const T = performance.now(), matsu = ms => new Promise(r => setTimeout(r, ms));
  const ji = D.fonts ? Promise.race([Promise.all([D.fonts.load('500 20px "M PLUS 1"', 'が、軽くなる。'), D.fonts.load('900 20px "M PLUS 1"', '佐藤健司がいれば、')]).catch(() => 0), matsu(1500)]) : 0;
  const e = Promise.race([Promise.all(E.map(m => m.decode())).then(() => true), matsu(5000)]);
  Promise.all([e, ji]).then(async ([yometa]) => {
    if (!yometa) { owari(); return; }
    if (D.hidden) await new Promise(r => D.addEventListener('visibilitychange', r, { once: true }));
    const ima = performance.now(); ugokasu(ima - Math.min(350, ima - T));
    ken.addEventListener('click', () => { if (!tomaru()) ugokasu(performance.now()); });
  }).catch(owari);
})();
if (!CSS.supports('word-break', 'auto-phrase')) document.querySelectorAll('main :is(.t-ue:not(.fuki),.t-yoin,.t-futatsu b,.yo-mono b)').forEach(e => { if (!e.children.length && !/grid|flex/.test(getComputedStyle(e).display)) e.innerHTML = e.innerHTML.replace(/[、。](?=.)/g, '$&<wbr>'); });
