/* 図の線と点を、見えた行から一度だけ動かす。文字は初めから読める。動きを減らす設定では仕上がった形のまま */
(function () {
  var bs = [].slice.call(document.querySelectorAll('.join, .dankai, .nagare, .zu1'));
  if (!bs.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { 
      if (!e.isIntersecting) return;
      var li = e.target, box = li.parentNode;
      li.classList.add('seen'); io.unobserve(li);
      /* 仕上がったあとに明暗を切り替えても、動き直さない */
      if (box.classList.contains('nagare') && li.classList.contains('soro')) setTimeout(function () { box.classList.remove('wait'); }, 4000);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  var shown = performance.getEntriesByType && performance.getEntriesByType('paint').length;
  bs.forEach(function (box) {
    /* もう見えている図は、消して描き直さない */
    var r = box.getBoundingClientRect();
    if (shown && r.top < innerHeight && r.bottom > 0) return;
    box.classList.add('wait');
    [].forEach.call(box.children, function (li) { io.observe(li); });
  });
  addEventListener('beforeprint', function () { bs.forEach(function (box) { box.classList.remove('wait'); }); });
})();
