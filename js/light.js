(function () {
  'use strict';
  const root = document.documentElement;
  const group = document.querySelector('.top .mode2');
  if (!group) return;
  const buttons = group.querySelectorAll('[data-tone-btn]');
  const meta = document.querySelector('meta[name="theme-color"]');
  const recommended = root.dataset.p99Rec || root.dataset.tone || 'light';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = matchMedia('(forced-colors: active)');
  const dot = document.createElement('span');
  dot.className = 'tone-dot';
  dot.setAttribute('aria-hidden', 'true');
  group.appendChild(dot);
  group.classList.add('tone-ready');
  group.setAttribute('aria-label', '画面の光');
  buttons.forEach(function (button) {
    button.setAttribute('aria-label', button.dataset.toneBtn === 'dark'
      ? 'Dark（ダーク：暗い画面）' : 'Light（ライト：明るい画面）');
  });

  function paint(tone) {
    root.dataset.tone = tone;
    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.toneBtn === tone));
    });
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }
  function save(tone) {
    paint(tone);
    try { localStorage.setItem('mode', tone); } catch (_) {}
  }
  let finish;
  function stop() { if (finish) finish(); }
  function sync() {
    stop();
    try {
      const mode = localStorage.getItem('mode'), old = localStorage.getItem('tone');
      const light = mode === 'light' || mode === 'paper' || old === 'light' || old === 'paper';
      paint(mode === 'dark' ? mode : (light ? 'light' : recommended));
    } catch (_) {}
  }

  // 表示中のページは操作できるまま、直前の画面だけを重ねる。
  function change(tone) {
    stop();
    if (tone === root.dataset.tone) { save(tone); return; }
    const css = getComputedStyle(root);
    const duration = parseFloat(css.getPropertyValue('--dur-m')) * 1000;
    if (reduce.matches || contrast.matches || !root.classList.contains('js') ||
        !duration || !dot.offsetWidth) { save(tone); return; }
    window.ksMotion?.quiet(duration);
    const distance = group.clientWidth / 2 * (tone === 'dark' ? -1 : 1);
    function simple() {
      const start = getComputedStyle(dot).transform;
      save(tone);
      if (!dot.animate) return;
      const slide = dot.animate([{ transform: start }, { transform: getComputedStyle(dot).transform }],
        { duration, easing: css.getPropertyValue('--ease').trim() });
      const done = function () { if (finish === cancel) finish = null; };
      function cancel() { slide.cancel(); done(); }
      finish = cancel;
      slide.finished.then(done, done);
    }
    if (!document.startViewTransition) { simple(); return; }
    root.style.setProperty('--tone-from', distance + 'px');
    root.classList.add('tone-changing');
    let transition, applied = false;
    function apply() {
      if (applied) return;
      applied = true;
      root.classList.add('tone-live');
      save(tone);
    }
    function clear() {
      if (finish !== skip) return;
      finish = null;
      root.classList.remove('tone-changing', 'tone-live');
      root.style.removeProperty('--tone-from');
    }
    function skip() {
      transition.skipTransition();
      apply();
      clear();
    }
    finish = skip;
    try {
      transition = document.startViewTransition(function () {
        if (finish === skip) apply();
      });
    } catch (_) {
      clear();
      simple();
      return;
    }
    transition.ready.catch(function () {});
    transition.finished.then(clear, clear);
  }
  group.addEventListener('click', function (event) {
    const button = event.target.closest('[data-tone-btn]');
    if (button) change(button.dataset.toneBtn);
  });
  ['pointerdown', 'keydown', 'focusin', 'wheel', 'scroll', 'pagehide', 'beforeprint'].forEach(function (type) {
    window.addEventListener(type, stop, { capture: true, passive: true });
  });
  [reduce, contrast].forEach(function (query) {
    if (query.addEventListener) query.addEventListener('change', stop);
  });
  window.addEventListener('pageshow', function (event) { if (event.persisted) sync(); });
  window.addEventListener('storage', function (event) {
    if (!event.key || event.key === 'mode' || event.key === 'tone') sync();
  });
  paint(root.dataset.tone || recommended);
})();
