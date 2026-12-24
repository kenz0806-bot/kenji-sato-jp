/* 成果物の例：散らばった予定が、上の行から順に1枚の表へ整う。画面に入ったときに1回だけ。 */
(() => {
  const sec = document.querySelector('.samples'), men = sec ? [...sec.querySelectorAll('.sz-p')] : [];
  if (!men.length) return;
  const tabs = [...sec.querySelectorAll('[role=tab]')], table = men[0].querySelector('table');
  let anims = [], wait = false, timer = 0;

  // 切り替え
  const settle = () => {
    wait = false; clearTimeout(timer); anims.forEach(a => a.cancel()); anims = [];
    men[0].classList.remove('mae');
    table.querySelectorAll('.w').forEach(e => e.removeAttribute('style'));
  };
  const show = (n, focus) => {
    settle();
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; });
    men.forEach((m, i) => { m.classList.toggle('on', i === n); m.classList.toggle('tsugi', i === n); });
    if (focus) tabs[n].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') show(i); });
    t.addEventListener('keydown', e => {
      const n = { ArrowRight: 1 - i, ArrowLeft: 1 - i, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault(); if (n !== i) show(n, true);
    });
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver || !table.animate) return;

  // 整う前の置き場所。日付は自分の行の高さで左右にずらし、ほかの言葉は空いている所へ
  const X = [.68, .27, .86, .12, .5], Y = [-8, 10, -4, 9, -9];
  let parts = [];
  const scatter = () => {
    const W = [...table.querySelectorAll('tbody .w')].filter(e => { e.removeAttribute('style'); return e.offsetWidth; });
    const b = table.tBodies[0].getBoundingClientRect(), put = [];
    let s = b.width > 620 ? 11 : 7;
    const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    parts = W.map(e => {
      const r = e.getBoundingClientRect(), tr = e.closest('tr');
      return { e, row: tr.sectionRowIndex, col: e.parentNode.cellIndex, x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
    });
    [...parts].sort((p, q) => p.col - q.col).forEach(p => {
      let X1 = X[p.row] * (b.width - p.w), Y1 = p.y + Y[p.row];
      if (p.col) for (let k = 0, best = -1e9; k < 400; k++) {
        const x = rnd() * (b.width - p.w), y = 12 + rnd() * (b.height - p.h - 12);
        const g = Math.min(60, ...put.map(q => Math.max((Math.max(q.x - x - p.w, x - q.x - q.w)) * .55, Math.max(q.y - y - p.h, y - q.y - q.h))));
        if (g > best) { best = g; X1 = x; Y1 = y; }
      }
      put.push({ x: X1, y: Y1, w: p.w, h: p.h });
      p.at = `translate(${Math.round(X1 - p.x)}px,${Math.round(Y1 - p.y)}px)`;
      p.t = Y1 / b.height * 1200;
      p.o = p.col ? (p.col === 1 ? .5 : .32) : 1;
      p.e.style.transform = p.at; p.e.style.opacity = p.o;
    });
    men[0].classList.add('mae');
  };

  // 日付が左へそろい、通ったあとに、その行の言葉が現れる
  const play = () => {
    const P = parts; settle();
    anims = P.map(p => {
      if (!p.col) return p.e.animate([{ transform: p.at }, { transform: 'none' }], { duration: 1700, delay: 150 + p.row * 240, easing: 'cubic-bezier(.62,0,.14,1)', fill: 'backwards' });
      const on = (innerWidth < 980 ? 1120 : 1000) + p.row * 240 + p.col * 110, off = Math.min(p.t, on - 460), all = on + 1000;
      return p.e.animate([
        { transform: p.at, opacity: p.o, offset: 0 }, { transform: p.at, opacity: p.o, offset: off / all },
        { transform: p.at, opacity: 0, offset: (off + 440) / all }, { transform: 'translateX(14px)', opacity: 0, offset: (off + 440) / all },
        { transform: 'translateX(14px)', opacity: 0, offset: on / all, easing: 'cubic-bezier(.16,1,.3,1)' }, { transform: 'none', opacity: 1, offset: 1 }
      ], all);
    });
  };

  // 組み方がそろってから、見えていないあいだに散らす。もう見えている表は、整ったまま崩さない
  const begin = () => {
    const r = table.getBoundingClientRect();
    if (!table.offsetWidth || men[0].classList.contains('tsugi') || (r.top < innerHeight && r.bottom > 0)) return;
    wait = true; scatter();
    let w0 = innerWidth;
    addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; wait ? scatter() : settle(); });
    if (document.fonts) document.fonts.addEventListener('loadingdone', () => wait && scatter());
    const io = new IntersectionObserver(l => {
      const e = l[l.length - 1];
      if (!wait) return io.disconnect();
      if (e.intersectionRatio < .5 && e.intersectionRect.height < innerHeight * .4) return;
      io.disconnect(); wait = false; timer = setTimeout(play, 450);
    }, { threshold: [.1, .2, .3, .4, .5, .6] });
    io.observe(table);
  };
  document.readyState === 'complete' ? begin() : addEventListener('load', begin);
})();
