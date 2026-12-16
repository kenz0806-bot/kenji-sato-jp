(function () {
  var root = document.documentElement, s = document.querySelector('[data-sb-start]');
  if (!s) return;
  var busy = false, hold = null;
  function check() {
    busy = false;
    var top = s.getBoundingClientRect().top, h = innerHeight;
    var next = hold === null ? top > h * 0.6 : (hold ? top > h * 0.6 : top > h * 0.7);
    if (next !== hold) { hold = next; root.classList.toggle('sb-hold', hold); }
  }
  function ask() { if (!busy) { busy = true; requestAnimationFrame(check); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  check();
})();
