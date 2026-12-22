/* 図の線を、見えた行から一度だけ引く。文字は初めから読める。動きを減らす設定では引いた形のまま */
(function () {
  var box = document.querySelector('.join, .dankai');
  if (!box || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.classList.add('wait');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -22% 0px' });
  [].forEach.call(box.children, function (li) { io.observe(li); });
  addEventListener('beforeprint', function () { box.classList.remove('wait'); });
})();
