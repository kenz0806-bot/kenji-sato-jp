/* 図の線と点を、見えた行から一度だけ動かす。文字は初めから読める。動きを減らす設定では仕上がった形のまま */
(function () {
  var bs = [].slice.call(document.querySelectorAll('.join, .dankai, .nagare, .zu1'));
  if (!bs.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -22% 0px' });
  bs.forEach(function (box) {
    box.classList.add('wait');
    [].forEach.call(box.children, function (li) { io.observe(li); });
  });
  addEventListener('beforeprint', function () { bs.forEach(function (box) { box.classList.remove('wait'); }); });
})();
