/* 黒い帯の上にいるあいだは、頭も黒いまま */
(() => { const R = document.documentElement, a = document.querySelector('.d-atama'); if (!a) return; const miru = () => R.toggleAttribute('data-kuro', a.getBoundingClientRect().bottom > 40); addEventListener('scroll', miru, { passive: true }); addEventListener('resize', miru); miru(); })();
