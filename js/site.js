(function () {
  'use strict';
  var root = document.documentElement;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function all(s) { return [].slice.call(document.querySelectorAll(s)); }

  all("[data-io]").forEach(function (e) { e.classList.add("in"); });

  function setAcc(a) { if (a === 'fuji') root.removeAttribute('data-acc'); else root.setAttribute('data-acc', a); store('acc', a);
    all('[data-acc-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-acc-btn') === a)); }); }
  all('[data-acc-btn]').forEach(function (b) { b.addEventListener('click', function () { setAcc(b.getAttribute('data-acc-btn')); }); });
  setAcc(root.getAttribute('data-acc') || 'fuji');

  var mb = document.querySelector('.menu'), dr = document.querySelector('.drawer');
  function bg(on) { Array.prototype.forEach.call(document.body.children, function (el) { if (el === dr || el.contains(mb) || el.tagName === 'SCRIPT') return; if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); }); }
  function closeDr(back) { if (!dr || !dr.classList.contains('open')) return; dr.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'Menu'; document.body.style.overflow = ''; bg(false); if (back) mb.focus({preventScroll:true}); }
  if (mb && dr) {
    // 同じページ内の履歴移動では pageshow が発火しない。
    function closeOnNavigation() { closeDr(dr.contains(document.activeElement)); }
    window.addEventListener('popstate', closeOnNavigation);
    window.addEventListener('hashchange', closeOnNavigation);
    // 中間幅ではメニューとヘッダーの両方に同じページ内のリンクがある。
    // フォームが再読込を止める前に本文の操作を戻す。
    function closeForAnchor(e) {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      var a = e.target.closest('a[href]');
      if (a && a.hash && a.origin === location.origin && a.pathname === location.pathname) closeDr(false);
    }
    dr.addEventListener('click', closeForAnchor);
    mb.closest('header').addEventListener('click', closeForAnchor);
    mb.addEventListener('click', function () { var o = dr.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); mb.textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; bg(o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDr(true); });
    window.addEventListener('resize', function () { if (dr.classList.contains('open') && getComputedStyle(mb).display === 'none') closeDr(false); });
  }

  // 下部の案内は本文の位置にかかわらず同じ場所に置く。
  // 読み込み直後は :target の反映を待たず、指定された項目を開く。
  function openLinkedDetail() {
    if (!location.hash) return;
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    var target = document.getElementById(id);
    if (target && target.matches('main details[id]')) target.open = true;
  }
  addEventListener('hashchange', openLinkedDetail);
  // 同じ項目を閉じてから、同じリンクを選んだ場合は hashchange が起きない。
  document.addEventListener('click', function (e) {
    if (!location.hash || e.defaultPrevented || e.button !== 0 ||
        e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (a && a.href === location.href && !a.target) openLinkedDetail();
  });
  // 履歴から読み直すときは、スクロール位置の復元に先立って説明を開く。
  var panels = all('main details[id]');
  function restoreDetails() {
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var ids = nav && nav.type === 'back_forward' && history.state && history.state.guideOpen;
    if (!Array.isArray(ids)) return false;
    panels.forEach(function (detail) {
      detail.open = ids.indexOf(detail.id) !== -1;
    });
    return true;
  }
  if (!restoreDetails()) openLinkedDetail();
  if (panels.length && !document.getElementById('askForm')) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || a.pathname === location.pathname) return;
      var ids = panels.filter(function (detail) { return detail.open; }).map(function (detail) { return detail.id; });
      if (!ids.length && !(history.state && history.state.guideOpen) && !document.querySelector('details:target')) return;
      // 入力内容やリンク先は記録しない。固定ナビからの移動では前の目印を消す。
      var state = Object.assign({}, history.state, {guideOpen:ids});
      delete state.guideLink;
      var panel = a.closest('main details[id][open]');
      if (panel) {
        var y = a.getBoundingClientRect().top;
        if (y >= 0 && y < innerHeight) {
          state.guideLink = {id:panel.id, index:Array.prototype.indexOf.call(panel.querySelectorAll('a[href]'), a),
            top:Math.round(y), width:innerWidth};
        }
      }
      try { history.replaceState(state, ''); } catch (err) { }
    });
  }
  all('a.totop').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (x) { window.scrollTo(0, 0); }
      var m = document.getElementById('main'); if (m) { try { m.focus({ preventScroll: true }); } catch (x) {   } }
    });
  });

  // 開閉自体は標準の details に任せる。連続した操作も直ちに反映される。
  // 利用者が開いたときだけ、下部の案内に隠れる本文の冒頭を見せる。
  var bar = document.querySelector('body > .sbar'), lastPress = 0;
  var guides = bar ? all('main details.guide-detail > summary, main .fq details > summary, main details.region-more > summary') : [];
  if (guides.length) {
    ['pointerdown','touchstart','wheel','keydown','pagehide','hashchange'].forEach(function (type) {
      window.addEventListener(type, function () { lastPress++; }, {capture:true, passive:true});
    });
  }
  guides.forEach(function (summary) {
    summary.addEventListener('click', function (e) {
      if (!e.isTrusted || !matchMedia('(max-width: 639px)').matches) return;
      var press = ++lastPress, detail = summary.parentElement;
      if (detail.open) return;
      var origin = window.scrollY;
      function reveal(recheck) {
        if (press !== lastPress || !detail.open || document.hidden || !bar.offsetHeight ||
            (recheck && window.scrollY !== origin)) return;
        var content = summary.nextElementSibling;
        var choices = detail.id === 'consultChoices';
        var barVisible = getComputedStyle(bar).visibility === 'visible';
        if (!content || (!barVisible && !choices)) return;
        // 業務の説明は div 内、FAQ と地域の補足は summary 直後の段落から始まる。
        var wrapped = content.tagName === 'DIV';
        var first = wrapped ? content.firstElementChild : content;
        var last = wrapped ? content.lastElementChild : detail.lastElementChild;
        if (!first || !last) return;
        var start = first.getBoundingClientRect().top;
        var end = last.getBoundingClientRect().bottom;
        var lines = 2 * parseFloat(getComputedStyle(first).lineHeight);
        var edge = barVisible ? bar.getBoundingClientRect().top : window.innerHeight;
        var goal = Math.min(end, start + lines);
        // 図は下端のラベルまでがひとまとまり。見出しを残せる範囲で全体を見せる。
        if (first.matches('.note-enlarge, .pathway')) {
          goal = first.getBoundingClientRect().bottom;
        } else if (choices) {
          // 出発ページによって先頭に並ぶ候補が異なる。表示中の候補だけを数える。
          var options = content.querySelectorAll('.asks li:not([hidden]) > button:not([hidden])');
          if (options.length) goal = options[Math.min(2, options.length - 1)].getBoundingClientRect().bottom;
        }
        if (window.visualViewport) edge = Math.min(edge, visualViewport.offsetTop + visualViewport.height);
        var hidden = goal - edge;
        // 冒頭が読める場合は動かさない。短い回答は最初の段落をまとめて見せる。
        if (hidden <= 0) return;
        if (choices || first.matches('.note-enlarge, .pathway')) {
          hidden += parseFloat(getComputedStyle(root).getPropertyValue('--within')) || 0;
        }
        if (!wrapped) {
          var bottom = first.getBoundingClientRect().bottom - parseFloat(getComputedStyle(first).paddingBottom);
          if (bottom - start <= window.innerHeight / 4) hidden = bottom - edge;
        }
        // 見出しが長くても、押した見出しの先頭は固定ナビの下に残す。
        var room = summary.getBoundingClientRect().top - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0);
        var shift = Math.min(Math.ceil(hidden), Math.floor(room));
        if (!(shift > 0)) return;
        if (!recheck) origin = window.scrollY;
        window.scrollBy({top: shift, behavior: 'instant'});
        // WebKit がタップ直後に元の位置を復元したときだけ、一度だけ再計算する。
        if (!recheck) setTimeout(function () { reveal(true); }, 120);
      }
      requestAnimationFrame(function () { reveal(false); });
    });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) {
    root.classList.remove('pt-out', 'pt-in', 'pt-go');
    // 履歴から復帰したときは本文を再び操作可能にする。
    if (mb && dr && dr.classList.contains('open')) closeDr(dr.contains(document.activeElement));
  } });
})();
// ページ内の行き先を、書体と画像の読み込み後にも合わせる。
// 読み手が操作した後は位置を動かさない。
(function () {
  var root = document.documentElement;
  var navigation = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var returning = navigation && navigation.type === 'back_forward';
  var mark = returning && history.state && history.state.guideLink;
  if (!root.classList.contains('nosm') && !mark) return;
  // 履歴から読み直す際、ブラウザが復元した位置を保存先の見出しで上書きしない。
  // WebKit では復元の次にフラグメントへの再移動が起こる場合がある。
  var restored;
  if (returning) {
    addEventListener('scroll', function () { restored = window.scrollY; }, {once:true, passive:true});
  }
  var moved = false, done = false, timer, observer;
  ['wheel', 'touchstart', 'keydown', 'mousedown', 'pagehide'].forEach(function (type) {
    addEventListener(type, function () { moved = true; }, { once: true, passive: true });
  });
  addEventListener('hashchange', function () { moved = true; }, { once:true });
  function fit() {
    if (moved || done) return;
    // 文例を開いた直後でも、すでにフォームを操作している人の選択を優先する。
    if (document.activeElement?.closest('#askForm')) {
      moved = true;
      return;
    }
    // 書体などで行数が変わった場合は、元のリンクを基準にずれだけを補う。
    if (mark) {
      if (mark.width !== innerWidth || mark.top >= innerHeight) return;
      var panel = document.getElementById(mark.id);
      var link = panel && panel.open && panel.querySelectorAll('a[href]')[mark.index];
      if (link && link.getClientRects().length) {
        var delta = link.getBoundingClientRect().top - mark.top;
        if (Math.abs(delta) > 2) window.scrollBy({top:delta, behavior:'instant'});
      }
      return;
    }
    if (!location.hash) return;
    if (returning) {
      // 書体の読み込み後、ブラウザが読んでいた位置を補正することがある。
      // 元のリンク先まで画面が戻った場合だけ、見出しへの再移動を取り消す。
      if (restored === undefined || window.scrollY === restored) return;
      var anchor = document.querySelector(':target');
      if (anchor) {
        var top = anchor.getBoundingClientRect().top;
        if (top >= 0 && top < window.innerHeight) {
          window.scrollTo({top:restored, behavior:'instant'});
        }
      }
      return;
    }
    var target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    if (!target) return;
    var example = /^#ask-/.test(location.hash);
    var form = document.getElementById('askForm');
    // 初回の移動も、文例を選び直したときと同じ位置に合わせる。
    if (example || target.id === 'form') {
      if (form && form.getClientRects().length && typeof form.messageAnchor === 'function') {
        target = form.messageAnchor(example ? null : target);
      } else if (example) target = document.getElementById('form') || target;
    }
    target.scrollIntoView({ block: 'start' });
    if (example || target === form || (form && form.contains(target))) return target;
  }
  function end() {
    if (done) return;
    var target = fit();
    done = true;
    if (target) {
      try { (target.closest('#askForm') || target).focus({ preventScroll: true }); } catch (e) { }
    }
    if (observer) observer.disconnect();
    root.classList.remove('nosm');
  }
  function calm() { clearTimeout(timer); timer = setTimeout(end, 600); }
  addEventListener('load', function () {
    var fonts = (document.fonts && document.fonts.ready) || Promise.resolve();
    fonts.then(function () {
      requestAnimationFrame(function () {
        fit();
        if (window.ResizeObserver) {
          observer = new ResizeObserver(function () { fit(); calm(); });
          observer.observe(document.body);
        }
        calm();
        setTimeout(end, 4000);
      });
    });
  });
})();

// 読む位置と装飾を分離する。見出しや本文の表示は監視やタイマーに依存しない。
(function startMotion() {
  'use strict';
  const root = document.documentElement;
  const get = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const css = getComputedStyle(root);
  // WebKit では defer の実行時に外部スタイルがまだ届いていない場合がある。
  if (!css.getPropertyValue('--ease') && document.readyState !== 'complete') {
    window.addEventListener('load', startMotion, {once:true});
    return;
  }
  // 明暗切替の追加処理が届かない場合も、二つのボタンを使えるようにする。
  const toneGroup = get('.top .mode2');
  if (toneGroup) {
    const setFallback = tone => {
      root.dataset.tone = tone;
      toneGroup.querySelectorAll('[data-tone-btn]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.toneBtn === tone));
      });
      const meta = get('meta[name="theme-color"]');
      const bg = css.getPropertyValue('--bg').trim();
      if (meta && bg) meta.content = bg;
    };
    setFallback(root.dataset.tone);
    toneGroup.addEventListener('click', event => {
      if (toneGroup.classList.contains('tone-ready')) return;
      const button = event.target.closest('[data-tone-btn]');
      if (!button) return;
      setFallback(button.dataset.toneBtn);
      try { localStorage.setItem('mode',root.dataset.tone); } catch (_) {}
    });
  }
  const ms = key => parseFloat(css.getPropertyValue(key)) * 1000;
  const ease = () => css.getPropertyValue('--ease').trim();
  const distance = () => parseFloat(css.getPropertyValue('--shift'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const hover = matchMedia('(hover: hover)');
  const allows = () => root.classList.contains('js') && !reduce.matches &&
    !!Element.prototype.animate && !!ms('--dur-m') && !!ease() && Number.isFinite(distance()) && !document.hidden;
  const running = new Set();
  let until = 0;
  function quiet(duration = 0) {
    until = performance.now() + duration;
    for (const stop of [...running]) stop();
  }
  window.ksMotion = {quiet};
  const busy = () => running.size || performance.now() < until || root.classList.contains('tone-changing');
  function play(node, frames, options = {}, cleanup = () => {}) {
    if (!allows()) { cleanup(); return; }
    const animation = node.animate(frames, {duration:ms('--dur-m'), easing:ease(), ...options});
    function end(completed) {
      if (!running.delete(stop)) return;
      cleanup(completed);
      if (!running.size) update();
    }
    function stop() { animation.cancel(); end(); }
    running.add(stop);
    animation.finished.then(() => end(true), () => end(false));
  }
  function ornament(parent, cls) {
    const el = document.createElement('span');
    el.className = cls;
    el.setAttribute('aria-hidden','true');
    parent.append(el);
    return el;
  }
  const rise = () => [{opacity:.4, transform:'translateY(' + distance() + 'px)'}, {opacity:1, transform:'none'}];
  const draw = [{transform:'scaleX(0)'}, {transform:'scaleX(1)'}];
  const intro = get('.aa-id');
  let onCover = false;
  if (intro && allows() && !location.hash && !root.classList.contains('seen') && !scrollY) {
    const photo = get('.aa-ph picture img');
    onCover = true;
    const lines = all('.aa-t,.aa-j');
    const zoom = 'scale(1.06)';
    // 最初に文字を読めるように保つ。写真は二行が止まってから静かに引く。
    if (photo) photo.style.transform = zoom;
    let pending = lines.length, interrupted = false;
    function afterLine(completed) {
      if (!completed) interrupted = true;
      if (--pending || !photo) return;
      photo.style.removeProperty('transform');
      if (interrupted || !allows() || scrollY || photo.hidden) { onCover = false; return; }
      play(photo,[{transform:zoom},{transform:'none'}],{duration:ms('--dur-photo')}, () => { onCover = false; });
    }
    lines.forEach((p,i) => {
      const frames = [
        {opacity:.88,transform:'translateY('+distance()+'px)',clipPath:'inset(-10% -2% 12%)'},
        {opacity:1,transform:'none',clipPath:'inset(-10% -2%)'}
      ];
      play(p,frames,{duration:ms('--dur-l'),delay:i*ms('--stagger'),fill:'backwards'},afterLine);
    });
  }

    function settlePoints(element, play) {
    const mark = element.matches('.ex-mk') ? element : element.querySelector('.ex-mk');
    if (!mark) return;
    const duration = ms('--dur-l');
    const shape = mark.dataset.mark;
    const offsets = {
      row:  [[-1,-7],[0,2],[0,7],[2,-4],[1,4],[-1,-6],[1,7],[0,-3]],
      grid: [[-3,3],[2,-6],[4,1],[3,2],[5,-4],[-4,-1],[-2,4],[2,-4]],
      ring: [[-3,6],[5,-4],[-7,3],[5,3],[2,-8],[-4,5],[8,-2],[-6,-4]]
    };
    const shift = (x, y) => 'translate(' + x + 'px,' + y + 'px)';
    const rest = {transform:'none'};
    mark.querySelectorAll('circle:not(.k)').forEach((dot, i) => {
      const frames = [{transform:shift(...offsets[shape][i])}];
      if (shape === 'ring') {
        // 升目を経て、元の輪に戻す。
        const snap = n => Math.round((n - 30) / 12) * 12 + 30 - n;
        frames.push({transform:shift(snap(dot.cx.baseVal.value), snap(dot.cy.baseVal.value)), offset:.8});
      }
      frames.push(rest);
      play(dot, frames, {duration});
    });
    if (shape === 'grid') {
      const line = x => 'translateX(' + x + 'px) scaleX(0)';
      play(mark.querySelector('path'), [
        {transform:line(18)}, {transform:line(18), offset:.66},
        {transform:'translateX(18px) scaleX(1)', offset:.9},
        {transform:'translateX(18px) scaleX(1)', offset:.97},
        {transform:line(42)}
      ], {duration});
    }
    const accent = {transform:shift(0,-3), opacity:.65};
    play(mark.querySelector('.k'), [
      accent, {...accent, offset:.8}, {transform:'none', opacity:1}
    ], {duration});
  }

  // 罫線の幅、太さ、色を元の組版から取る。別の線は足さない。
  function rule(el, edge, carrier = el) {
    const s = getComputedStyle(el);
    if (!parseFloat(s.getPropertyValue('border-'+edge+'-width')) || !el.offsetWidth) return false;
    const color = s.getPropertyValue('border-'+edge+'-color');
    const host = getComputedStyle(carrier).position === 'static';
    if (host) carrier.classList.add('stroke-host');
    const track = ornament(carrier, 'stroke-track');
    track.style[edge] = '-1px';
    const line = ornament(track, 'stroke-ink');
    line.style.color = color;
    play(line, draw, {}, () => {
      track.remove();
      if (host) carrier.classList.remove('stroke-host');
    });
    return true;
  }
  function arrive(el) {
    if (el.matches('.ex-mk')) return settlePoints(el,play);
    if (el.matches('.guide-list,.list:not(a),.news')) {
      const items = Array.from(el.children);
      // 対比しやすいよう行は最初から読める状態にする。罫線は動かさず文字だけを整える。
      if (items.length && items.length <= 6 && el.matches('.guide-list')) {
        const beat = ms('--stagger');
        const cap = beat * 5;
        items.forEach((item,i) => {
          const link = item.querySelector(':scope > a');
          if (!link) return;
          const delay = Math.min(i * beat,cap - beat);
          const duration = Math.min(ms('--dur-s'),cap - delay);
          play(link,[{opacity:.78},{opacity:1}],{delay,duration,fill:'backwards'});
        });
      }
      if (items.length) {
        const first = items[0];
        if (!rule(first,'top') && first.firstElementChild?.matches('a')) rule(first.firstElementChild,'top');
        rule(el,'bottom',items[items.length - 1]);
      }
      return;
    }
    if (el.matches('div.sh')) {
      if (rule(el, 'top')) return;
    }
    if (el.matches('.jh2') && el.closest('.blk2')) {
      const prev = el.closest('.blk2').previousElementSibling;
      if (prev && prev.matches('.blk2') && rule(prev,'bottom')) return;
    }
    play(el,rise());
  }
  // 一画面で複数の区切りを越えても、一度に動かすのは一つだけ。
  const targets = 'main div.sh,main .jh2,main .guide-list,main .ex-mk,main .list:not(a),main .news,main .note-take';
  let scrolling = false, lastY = scrollY, frame = 0;
  if (allows() && window.IntersectionObserver) {
    const once = new IntersectionObserver(entries => {
      const incoming = entries.filter(e => e.isIntersecting);
      for (const e of incoming) once.unobserve(e.target);
      if (!allows() || scrolling || busy() || location.hash && root.classList.contains('nosm')) return;
      incoming.sort((a,b) => Number(b.target.matches('.ex-mk')) - Number(a.target.matches('.ex-mk')));
      for (const e of incoming) {
        if (e.boundingClientRect.bottom < 0 || e.boundingClientRect.top < innerHeight * .42) continue;
        arrive(e.target);
        if (busy()) break;
      }
    }, {rootMargin:'0px 0px 12px 0px'});
    all(targets).forEach(el => once.observe(el));
  }

  const nav = get('.guide-nav .subnav');
  const links = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')).map(a =>
    ({a, section:document.getElementById(a.hash.slice(1))})).filter(l => l.section)
    .map(({a, section}) => ({a, start:section.querySelector(':scope > h2') || section})) : [];
  const article = get('main.yh .doc');
  let read, current;
  function position() {
    frame = 0;
    const delta = Math.abs(lastY-scrollY);
    scrolling = delta > innerHeight * .33;
    if ((scrolling || (onCover && scrollY && delta)) && running.size && !get('#askDone:not([hidden])')) quiet();
    lastY = scrollY;
    if (intro) {
      const title = intro.getBoundingClientRect();
      root.classList.toggle('aa-hid', title.bottom > 64 && title.top < innerHeight);
    }
    if (article && allows()) {
      if (!read) read = ornament(document.body,'reading-rule');
      const box = article.getBoundingClientRect();
      const portion = (innerHeight - box.top) / Math.max(1,box.height);
      if (!busy()) read.style.transform = 'scaleX(' + Math.min(1,Math.max(0,portion)) + ')';
    } else if (read) { read.remove(); read = null; }
    if (!links.length) return;
    // 節の余白を通り過ぎ、目次から飛んだときの位置に見出しが届いたら切り替える。
    const style = getComputedStyle(root);
    const top = (parseFloat(style.scrollPaddingTop) || 0) +
      (parseFloat(style.getPropertyValue('--within')) || 0) + 2;
    let next;
    for (const link of links) {
      if (link.start.getBoundingClientRect().top <= top) next = link.a;
    }
    if (next === current) return;
    if (current) current.removeAttribute('aria-current');
    current = next;
    if (!current) return;
    current.setAttribute('aria-current', 'location');
    if (nav.scrollWidth <= nav.clientWidth || nav.querySelector('a:focus-visible')) return;
    const box = nav.getBoundingClientRect(), pos = current.getBoundingClientRect();
    if (pos.left < box.left) nav.scrollLeft += pos.left - box.left;
    else if (pos.right > box.right) nav.scrollLeft += pos.right - box.right;
  }
  function update() { if (!frame) frame = requestAnimationFrame(position); }
  ['scroll','resize','pageshow','load','hashchange'].forEach(type => addEventListener(type,update,{passive:true}));
  document.addEventListener('toggle',update,true);
  if (document.fonts) document.fonts.ready.then(update);
  update();

  // キーボードとタップにも同じ応答を返す。複数行のリンクは行ごとに線を引く。
  let lastLink;
  function clearLine() {
    if (!lastLink) return;
    lastLink.querySelectorAll('.stroke-ink').forEach(el => el.remove());
    lastLink.classList.remove('line-active','stroke-host');
    lastLink.querySelector('.zn')?.classList.remove('stroke-host');
    lastLink = null;
  }
  function enter(a, tap) {
    if (!a || !allows() || root.classList.contains('tone-changing')) return;
    if (lastLink === a && !tap) return;
    quiet();
    clearLine();
    const arrow = a.querySelector('.go'), num = a.querySelector('.zn');
    const duration = ms('--dur-s');
    lastLink = a;
    // マウスとキーボードの反応は CSS（矢印が進み、行の線が引かれる）に任せる。
    if (arrow && tap) {
      const step = {transform:'translateX(' + (distance()/2) + 'px)'};
      play(arrow, [{transform:'none'},step,{transform:'none'}], {duration});
    }
    if (num && tap) {
      num.classList.add('stroke-host');
      const line = ornament(num,'stroke-ink');
      play(line,draw,{duration},() => {
        if (tap || !a.matches(':hover,:focus-visible')) line.remove();
      });
    }
    // 自分の線を CSS で持つリンクには、もう1本を重ねない。
    if (arrow || num || a.matches('.subnav a,.fn>p>a.lk:only-child,.registers a') || (!tap && a.matches('.ln,.ft a'))) return;
    if (!a.matches('.ln,.lk,.bd2 p a,.bd2 dd a,.nt a,.dlead a,.ft a,.crumb a,.top nav a:not(.ob),.hero-b .eb a')) return;
    const rects = Array.from(a.getClientRects()).filter(r => r.width && r.height);
    if (!rects.length) return;
    const origin = rects[0];
    if (getComputedStyle(a).position === 'static') a.classList.add('stroke-host');
    a.classList.add('line-active');
    for (const r of rects) {
      const line = ornament(a,'stroke-ink');
      Object.assign(line.style,{top:(r.bottom-origin.top-1)+'px',left:(r.left-origin.left)+'px',right:'auto',width:r.width+'px'});
      play(line,draw,{duration},() => { if (tap) line.remove(); });
    }
  }
  function leave(a) {
    if (a !== lastLink || !a) return;
    const lines = a.querySelectorAll('.stroke-ink');
    quiet();
    lastLink = null;
    a.classList.remove('line-active');
    if (!lines.length) {
      a.classList.remove('stroke-host');
      a.querySelector('.zn')?.classList.remove('stroke-host');
    }
    lines.forEach(line => {
      play(line,[...draw].reverse(),{duration:ms('--dur-s')},() => {
        line.remove();
        if (a !== lastLink) {
          a.classList.remove('stroke-host');
          a.querySelector('.zn')?.classList.remove('stroke-host');
        }
      });
    });
  }
  const linkOf = e => e.target.closest && e.target.closest('a[href]');
  document.addEventListener('pointerover', e => {
    const a = linkOf(e);
    if (hover.matches && e.pointerType === 'mouse' && a && !a.contains(e.relatedTarget)) enter(a,false);
  });
  document.addEventListener('pointerout', e => {
    const a = linkOf(e);
    if (a && !a.contains(e.relatedTarget) && !a.matches(':focus-visible')) leave(a);
  });
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') enter(linkOf(e),true);
  },{passive:true});
  document.addEventListener('focusin', e => {
    const a = linkOf(e);
    if (a && a.matches(':focus-visible')) enter(a,false);
  });
  document.addEventListener('focusout',e => leave(linkOf(e)));
  function reset() { quiet(); clearLine(); update(); }
  if (reduce.addEventListener) reduce.addEventListener('change',reset);
  ['beforeprint','pagehide'].forEach(type => addEventListener(type,reset));
  // 初回やアドレスバーの開閉でも resize が届く。折り返しが変わる時だけ止める。
  let lineWidth = root.clientWidth;
  addEventListener('resize', () => {
    if (root.clientWidth === lineWidth) return;
    lineWidth = root.clientWidth;
    reset();
  });

  const done = get('#askDone');
  if (done) {
    const title = done.querySelector('.state');
    const mark = document.createElement('span');
    mark.className = 'sent-mark';
    mark.setAttribute('aria-hidden','true');
    title.prepend(mark);
    new MutationObserver(() => {
      if (done.hidden) return;
      quiet();
      play(mark,[{opacity:.4,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}]);
    }).observe(done,{attributes:true,attributeFilter:['hidden']});
  }
})();

// 携帯と項目の多い目次に同じ開閉ボタンを使う。リンクの複製はしない。
(function () {
  'use strict';
  const list = document.querySelector('main > .guide-nav > nav.subnav');
  if (!list || !list.querySelector('a[href^="#"]') || !window.MutationObserver) return;
  const wrap = list.parentElement;
  const longList = list.querySelectorAll('a[href^="#"]').length >= 7;
  const narrow = matchMedia('(max-width:639px)');
  const toggle = document.createElement('button');
  const place = document.createElement('span');
  const action = document.createElement('span');
  const mark = document.createElement('span');
  const shortTitle = {
    '適用が決まった基準と、案の段階の改正':'決まった基準と改正案',
    '委託しても、会社に残ること':'委託後に会社に残ること',
    '専門家は、「きっかけ」をつくる':'専門家の役割',
    '委託できる業務と、会社に残る責任':'委託する業務と会社の責任',
    '各地に子会社や工場がある会社':'各地の子会社や工場',
    'J-SOXの評価範囲での子会社の扱い':'J-SOXの評価範囲と子会社'
  };
  toggle.type = 'button';
  toggle.className = 'contents-toggle';
  place.className = 'contents-place';
  mark.setAttribute('aria-hidden', 'true');
  toggle.append(place, action, mark);
  if (!list.id) list.id = 'page-contents';
  toggle.setAttribute('aria-controls', list.id);

  function setPlace() {
    const link = list.querySelector('a[aria-current="location"]');
    const label = link ? link.textContent.trim() : list.getAttribute('aria-label');
    place.textContent = shortTitle[label] || label;
    place.classList.toggle('here', !!link);
  }
  function show(open) {
    toggle.setAttribute('aria-expanded', String(open));
    action.textContent = open ? '閉じる' : '目次';
    mark.textContent = open ? '−' : '＋';
    if (!narrow.matches) {
      action.textContent = open ? '目次を閉じる' : '目次';
      return;
    }
    if (!open) return;
    // 最初に目次が画面の下端に現れたときも、一覧を固定バーまでの間に収める。
    const top = document.querySelector('header.top').getBoundingClientRect().bottom;
    const bar = document.querySelector('body > .sbar');
    const bottom = bar && bar.offsetHeight ? bar.getBoundingClientRect().top : innerHeight;
    const fit = Math.min(wrap.getBoundingClientRect().top - top, list.getBoundingClientRect().bottom - bottom);
    if (fit > 0) window.scrollBy({top:Math.ceil(fit), behavior:'instant'});
    const current = list.querySelector('a[aria-current="location"]');
    list.scrollTop = current ? current.offsetTop - (list.clientHeight - current.offsetHeight) / 2 : 0;
  }
  function expanded() {
    return toggle.isConnected && toggle.getAttribute('aria-expanded') === 'true';
  }
  toggle.addEventListener('click', () => show(!expanded()));
  list.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!expanded() || !link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    show(false);
    // 再選択も通常のアンカー移動に任せる。Tab で選んだ節に続けて進めるようにする。
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
    }
    target.focus({preventScroll:true});
  });
  function outside(event) {
    // 広い画面では目次も本文の一部。外側を押した瞬間に本文を動かさない。
    if (narrow.matches && expanded() && !wrap.contains(event.target)) show(false);
  }
  document.addEventListener('focusin', outside);
  document.addEventListener('pointerdown', outside, {passive:true});
  document.addEventListener('click', outside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !expanded()) return;
    if (!narrow.matches && !wrap.contains(event.target)) return;
    show(false);
    toggle.focus({preventScroll:true});
  });
  function closeContents() {
    // 本文中のリンクで移動した後に、上の目次を畳むと着地点がずれる。
    if (!narrow.matches || !expanded()) return;
    const returnFocus = list.contains(document.activeElement);
    show(false);
    if (returnFocus) toggle.focus({preventScroll:true});
  }
  window.addEventListener('popstate', closeContents);
  window.addEventListener('hashchange', closeContents);
  window.addEventListener('pagehide', closeContents);
  const observer = new MutationObserver(setPlace);
  function sync() {
    observer.disconnect();
    if (narrow.matches || longList) {
      if (!toggle.isConnected) wrap.prepend(toggle);
      show(list.contains(document.activeElement));
      if (narrow.matches) {
        setPlace();
        observer.observe(list, {attributes:true, subtree:true, attributeFilter:['aria-current']});
      }
    } else {
      const returnFocus = document.activeElement === toggle;
      toggle.remove();
      if (returnFocus) list.querySelector('a[href^="#"]').focus({preventScroll:true});
    }
  }
  if (narrow.addEventListener) narrow.addEventListener('change', sync);
  else narrow.addListener(sync);
  sync();
})();

// 携帯のフッター。見出しのリンク先は変えず、下層へのリンクだけを開閉する。
(function () {
  'use strict';
  const narrow = matchMedia('(max-width:639px)');
  document.querySelectorAll('footer .ft .col').forEach((group, i) => {
    const heading = group.querySelector('a');
    const links = group.querySelector('ul');
    if (!heading || !links) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'footer-toggle';
    if (!links.id) links.id = 'footer-links-' + (i + 1);
    button.setAttribute('aria-controls', links.id);
    button.setAttribute('aria-label', heading.textContent.trim() + 'の関連ページ');
    function setOpen(open) {
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? '−' : '＋';
    }
    function sync() {
      if (narrow.matches) {
        setOpen(links.contains(document.activeElement));
        group.insertBefore(button, links);
      } else {
        if (document.activeElement === button) heading.focus({preventScroll:true});
        button.remove();
      }
    }
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    group.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !button.isConnected || button.getAttribute('aria-expanded') !== 'true') return;
      setOpen(false);
      button.focus();
    });
    if (narrow.addEventListener) narrow.addEventListener('change', sync);
    else narrow.addListener(sync);
    sync();
  });
})();
