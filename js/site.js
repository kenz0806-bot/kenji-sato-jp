(function () {
  'use strict';
  var root = document.documentElement;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function all(s) { return [].slice.call(document.querySelectorAll(s)); }

  var els = all('[data-io]');
  
  var tmT0 = performance.now(), tmKey = -1e9;
  addEventListener('keydown', function (e) { if (/^(PageDown|PageUp|End|Home|ArrowDown|ArrowUp| |Spacebar|Tab)$/.test(e.key)) tmKey = performance.now(); }, true);
  addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href*="#"]'); if (a && a.pathname === location.pathname) tmKey = performance.now(); }, true);
  addEventListener('hashchange', function () { tmKey = performance.now(); });
  function quick() {
    var t = performance.now();
    if ((root.classList.contains('seen') || root.classList.contains('nosm')) && t - tmT0 < 1500) return true;
    if (t - tmKey < 1200) return true;
    return !!(window.ndScrollV && window.ndScrollV() > 1600);
  }
  function on(e) { if (quick()) { e.classList.add('qk'); requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.remove('qk'); }); }); } e.classList.add('in'); }
  /* 自然の写真（.nq）は、画面に入る一画面ぶん手前で読み始める。見えてから読むと、読み進める途中で写真がパッと現れるため（4G 相当で、読み終わりは写真が 2〜6 割見えてから）。見た目と動きは変えない */
  var nqs = els.filter(function (e) { return e.classList.contains('nq'); }); els = els.filter(function (e) { return !e.classList.contains('nq'); });
  if (!('IntersectionObserver' in window)) nqs.forEach(function (e) { e.classList.add('in'); });
  else { var nio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); nio.unobserve(x.target); } }); }, { rootMargin: '0px 0px 100% 0px' }); nqs.forEach(function (e) { nio.observe(e); }); }
  if (!('IntersectionObserver' in window)) els.forEach(on);
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { on(x.target); io.unobserve(x.target); } }); }, { threshold: .1 }); els.forEach(function (e) { io.observe(e); }); 
    /* 背の高い章（画面の高さの8倍を超える）は、1割が画面に入ることがない。上端が画面の下から4分の1まで来たら出す。画面の向きや大きさが変わったときも見直す */
    var rest = els.slice();
    var tall = function () { rest = rest.filter(function (e) { if (e.classList.contains('in')) return false; var r = e.getBoundingClientRect(); if (r.height > innerHeight * 8 && r.top < innerHeight * .75 && r.bottom > 0) { on(e); io.unobserve(e); return false; } return true; }); };
    var tio = new IntersectionObserver(tall, { rootMargin: '0px 0px -25% 0px', threshold: 0 }); els.forEach(function (e) { tio.observe(e); });
    addEventListener('resize', tall);
  }

  var TONES = ['light', 'dark'], TNAME = {paper: 'ペーパー', dark: 'ダーク', light: 'ライト'}, TBG = {paper: '#f3eee4', dark: '#212121', light: '#f2f0eb'};
  function setTone(t, save) { if (TONES.indexOf(t) < 0) t = 'light'; root.setAttribute('data-tone', t); if (save) store('mode', t);
    all('[data-tone-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tone-btn') === t)); });
    var n = TONES[(TONES.indexOf(t) + 1) % TONES.length];
    all('[data-tone-cycle]').forEach(function (b) { b.setAttribute('aria-label', '画面の明るさ: いまは' + TNAME[t] + '。押すと' + TNAME[n] + 'に切り替わります'); });
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', TBG[t]); }
  all('[data-tone-btn]').forEach(function (b) { b.addEventListener('click', function () { setTone(b.getAttribute('data-tone-btn'), true); }); });
  all('[data-tone-cycle]').forEach(function (b) { b.addEventListener('click', function () { var c = root.getAttribute('data-tone'); if (TONES.indexOf(c) < 0) c = 'light'; setTone(TONES[(TONES.indexOf(c) + 1) % TONES.length], true); }); });
  setTone(root.getAttribute('data-tone') || 'light');

  function setAcc(a) { if (a === 'fuji') root.removeAttribute('data-acc'); else root.setAttribute('data-acc', a); store('acc', a);
    all('[data-acc-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-acc-btn') === a)); }); }
  all('[data-acc-btn]').forEach(function (b) { b.addEventListener('click', function () { setAcc(b.getAttribute('data-acc-btn')); }); });
  setAcc(root.getAttribute('data-acc') || 'fuji');

  var mb = document.querySelector('.menu'), dr = document.querySelector('.drawer');
  function bg(on) { Array.prototype.forEach.call(document.body.children, function (el) { if (el === dr || el.contains(mb) || el.tagName === 'SCRIPT') return; if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); }); }
  function closeDr(back) { if (!dr || !dr.classList.contains('open')) return; dr.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'Menu'; document.body.style.overflow = ''; bg(false); if (back) mb.focus(); }
  if (mb && dr) {
    mb.addEventListener('click', function () { var o = dr.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); mb.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; bg(o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDr(true); });
    window.addEventListener('resize', function () { if (dr.classList.contains('open') && getComputedStyle(mb).display === 'none') closeDr(false); });
  }

  var sb = document.querySelector('.sbar');
  if (sb && 'IntersectionObserver' in window) {
    var first = document.querySelector('main .hero, main .kv, main .dh, main .ph1'), seen = new Set();
    var to = sb.getAttribute('href');
    // 文例を指定しない直接入力のリンクも、同じ相談先として扱う。
    var away = all('.cta, footer').concat(all('main a[href]').filter(function (a) {
      var href = a.getAttribute('href');
      return (href === to || href === to + '#write') && !a.closest('.cta');
    }));
    var upd = function () { root.classList.toggle('sb-on', !(first && seen.has(first)) && !away.some(function (e) { return seen.has(e); })); };
    var sio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) seen.add(x.target); else seen.delete(x.target); }); upd(); }, { threshold: 0 });
    if (first) sio.observe(first); away.forEach(function (e) { sio.observe(e); });
  }

  all('a.totop').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var r = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      try { window.scrollTo({ top: 0, behavior: r ? 'auto' : 'smooth' }); } catch (x) { window.scrollTo(0, 0); }
      var m = document.getElementById('main'); if (m) { try { m.focus({ preventScroll: true }); } catch (x) {   } }
    });
  });

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  all('.fq details').forEach(function (dt) {
    var sm = dt.querySelector('summary'), body = dt.querySelector('summary + *'); if (!sm || !body || !body.animate || reduce) return;
    sm.addEventListener('click', function (e) {
      e.preventDefault();
      if (dt.open) {
        var a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.22,.61,.36,1)' });
        body.style.overflow = 'hidden'; a.onfinish = function () { dt.open = false; body.style.overflow = ''; };
      } else {
        dt.open = true; var h = body.offsetHeight; body.style.overflow = 'hidden';
        var b = body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.22,.61,.36,1)' });
        b.onfinish = function () { body.style.overflow = ''; };
      }
    });
  });

  function lift() { root.classList.remove('pt-out'); if (root.classList.contains('pt-in')) { requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('pt-go'); root.classList.remove('pt-in'); setTimeout(function () { root.classList.remove('pt-go'); }, 1300); }); }); } }
  lift();
  window.addEventListener('pageshow', function (e) { if (e.persisted) {
    root.classList.remove('pt-out', 'pt-in', 'pt-go');
    // 履歴から復帰したときは本文を再び操作可能にする。
    if (mb && dr && dr.classList.contains('open')) closeDr(dr.contains(document.activeElement));
  } });
  
  var PT = false;
  document.addEventListener('click', function (e) {
    if (!PT || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var href = a.getAttribute('href');
    if (!href || a.target === '_blank' || a.hasAttribute('download') || /^(https?:|mailto:|tel:|#)/.test(href) || /\.pdf($|#)/.test(href)) return;
    var u; try { u = new URL(href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) { closeDr(); return; }
    e.preventDefault(); closeDr();
    try { sessionStorage.setItem('pt', '1'); } catch (x) {   }
    root.classList.add('pt-out');
    setTimeout(function () { location.href = u.href; }, 520);
  });
})();
;(function(){var r=document.documentElement;if(!r.classList.contains('nosm'))return;var moved=false,done=false,q=0,ro=null;['wheel','touchstart','keydown','mousedown'].forEach(function(t){addEventListener(t,function(){moved=true;},{once:true,passive:true});});function fit(){if(moved||done||!location.hash)return;var t=null;try{t=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch(e){}if(t&&/^#ask-/.test(location.hash))t=document.getElementById('form')||t;if(t)t.scrollIntoView({block:'start'});}function end(){if(done)return;fit();done=true;if(!moved&&/^#ask-/.test(location.hash)){var h=document.getElementById('form');if(h){h.setAttribute('tabindex','-1');try{h.focus({preventScroll:true});}catch(e){}}}if(ro)ro.disconnect();r.classList.remove('nosm');}function calm(){clearTimeout(q);q=setTimeout(end,600);}addEventListener('load',function(){var f=(document.fonts&&document.fonts.ready)||Promise.resolve();f.then(function(){requestAnimationFrame(function(){fit();if(window.ResizeObserver){ro=new ResizeObserver(function(){fit();calm();});ro.observe(document.body);}calm();setTimeout(end,4000);});});});})();
