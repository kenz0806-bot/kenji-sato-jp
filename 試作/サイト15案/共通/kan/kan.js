/* 館の切り替え。押した札が広がって、次の館になる。読んでいた一文は、その場に残る。
   head で読む（defer を付けない）。覚え書きは、移る間だけ sessionStorage に置く。 */
(() => {
  const H = document.documentElement, KAGI = 'ks-kan', KAKI = '佐藤健司がいれば、';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const shizuka = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yomu = k => { try { return JSON.parse(sessionStorage.getItem(k)) } catch (e) { return null } };
  const kaku = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  const VT = 'onpagereveal' in window && 'CSSViewTransitionRule' in window;
  H.classList.add('kan-js');

  // 前の画面と次の画面の、同じ物に同じ名前を付ける
  const tsuketa = [];
  const na = (el, n) => { if (el) { el.style.setProperty('view-transition-name', n, 'important'); tsuketa.push(el) } };
  const hazusu = () => { tsuketa.splice(0).forEach(el => el.style.removeProperty('view-transition-name')); delete H.dataset.kanIku; delete H.dataset.kanKita; for (const x of ['iro', 't', 'r', 'b', 'l']) H.style.removeProperty('--kan-' + x) };
  const mieru = el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true);
  };
  const soroe = s => s.replace(/\s+/g, '').replace(/^[\d０-９]{1,2}(?=\D)/, '');
  const kakidashi = () => $$('main h1 *').filter(e => e.textContent.trim() === KAKI && mieru(e)).pop();
  const kyotsu = () => { na($$('[data-rogo] svg').find(mieru), 'kan-rogo'); if (!$('.kan[data-aki]')) { na($('.kan'), 'kan-fuda'); na($$('.kan .kan-ten').find(mieru), 'kan-ten') } };

  // いま読んでいる所の手がかり。次の館で、同じ文字の所を探すために使う。
  // 見出しに使う札は館ごとに違うので、文字と、すぐ前の見出しで照らし合わせる
  const DAI = /^H[1-4]$/, BUN = /^(H[1-6]|P|LI|D[DT]|T[DH]|FIGCAPTION|SUMMARY|LEGEND|LABEL)$/, HAKO = /^(DIV|SECTION|ARTICLE|UL|OL|DL|TABLE|TBODY|TR|FORM|FIGURE|HEADER|FOOTER|DETAILS|A)$/;
  const yomitoru = () => {
    let mae = '', setsu = ''; const L = [];
    for (const el of $$('*', $('main') || document.body)) {
      const dai = DAI.test(el.tagName); if (el.closest('nav,script,style,template,svg,.hd-ho,.kan' + (dai ? '' : ',.vh'))) continue;
      const moji = soroe(el.textContent.slice(0, 400)).slice(0, 48);
      if (moji.length > (dai ? 1 : 4)) L.push({ el, moji, mae, setsu, dai });
      if (dai) mae = moji;
      if (el.tagName === 'H2') setsu = moji;
    }
    return L;
  };
  // 同じ文字の所を、出てくる順に並べる（入れ子になった札は、1か所と数える）
  const onaji = (L, au) => L.filter(au).reduce((G, x) => { const g = G.at(-1); g && g[0].el.contains(x.el) ? g.push(x) : G.push([x]); return G }, []);
  // どれだけ同じ文字か（0〜1）。見出しに添え書きを含める館と、含めない館があるので、書き出しが同じなら近いとみなす
  const nita = (a, b) => a === b ? 1 : Math.min(a.length, b.length) > 5 && (a.startsWith(b) || b.startsWith(a)) ? Math.min(a.length, b.length) / Math.max(a.length, b.length) : 0;
  // 字として画面に出る物か。読み上げ専用の隠し見出しは、置き場所が当てにならないので、行き先にしない
  const deru = el => { const r = el.getBoundingClientRect(); return !el.closest('.vh') && r.width > 3 && r.height > 3 && (el.checkVisibility?.({ visibilityProperty: true }) ?? true) };
  function tegakari() {
    const h = innerHeight, me = h * .34, L = yomitoru(), K = [];
    for (const x of L) {
      if (!BUN.test(x.el.tagName) && x.el.tagName !== 'STRONG') continue;
      const r = x.el.getBoundingClientRect();
      if (r.top < 84 || r.top > h * .7 || r.width < 40 || r.height < 8 || r.height > h * (x.dai ? .7 : .4) || !deru(x.el) || !mieru(x.el)) continue;
      K.push({ ...x, y: r.top, ten: Math.abs(r.top - me) + r.height * .3 - (x.dai ? h * .2 : 0) });
    }
    K.sort((a, b) => a.ten - b.ten);
    const mazu = K[0], koko = mazu ? L.findIndex(x => x.el === mazu.el) : L.findLastIndex(x => deru(x.el) && x.el.getBoundingClientRect().top < me);
    const kaku = x => ({ el: x.el, tag: x.el.tagName, moji: x.moji, mae: x.mae, setsu: x.setsu, y: x.y, ban: onaji(L, o => o.moji === x.moji && o.mae === x.mae).findIndex(g => g.some(o => o.el === x.el)) });
    return [...K.slice(0, 8), ...L.slice(0, koko + 1).filter(x => x.dai).reverse().slice(0, 6)].map(kaku);      // 後ろの6つは、読んでいる所より前の見出し（近い順。画面に出ていなければ y は無い）
  }
  function sagasu(b, L) {
    const omosa = el => el.tagName === b.tag ? 3 : BUN.test(el.tagName) ? 2 : HAKO.test(el.tagName) ? 0 : 1;
    const erabu = au => onaji(L, au).map((g, i) => {
      const x = g.filter(o => deru(o.el)).sort((p, q) => omosa(q.el) - omosa(p.el))[0], tojita = !x && g.find(o => o.el.closest('details:not([open])')), z = L.indexOf(g.at(-1)) + 1;
      const tsugi = !x && !tojita && L.slice(z, z + 60).find(o => omosa(o.el) && deru(o.el));      // 隠し見出しなら、そのすぐ下の見える文へ
      return { el: (x || tojita || tsugi || {}).el, ten: (x ? 8 : 5) + (g.some(o => nita(o.mae, b.mae)) ? 4 : 0) + (b.setsu && g.some(o => nita(o.setsu, b.setsu)) ? 3 : 0) + nita((x || g[0]).moji, b.moji) * 16 - Math.abs(i - b.ban) * .1 };
    }).filter(m => m.el).sort((p, q) => q.ten - p.ten)[0]?.el;
    return erabu(o => o.moji === b.moji) || erabu(o => { const n = nita(o.moji, b.moji); return n > .6 || n > .4 && nita(o.mae, b.mae) }) || null;
  }

  // 出るとき
  addEventListener('click', ev => {
    const a = ev.target.closest?.('.kan a');
    if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const k = $('.kan'), hiraita = k.hasAttribute('data-aki');
    if (a.hasAttribute('aria-current')) { ev.preventDefault(); if (hiraita) $('.kan-aku').click(); return }
    const fuda = hiraita ? a : $('b', a), r = fuda.getBoundingClientRect(), top = k.hasAttribute('data-top'), K = top ? [] : tegakari();
    k.setAttribute('data-iku', '');
    const hako = [r.top, innerWidth - r.right, innerHeight - r.bottom, r.left], iro = getComputedStyle(fuda).backgroundColor;
    kaku(KAGI, { t: Date.now(), hako, iro, ue: top || scrollY < 40, hi: scrollY / Math.max(1, H.scrollHeight - innerHeight), an: H.dataset.an, bun: K.map(({ el, ...x }) => x) });
    if (shizuka()) return;
    if (VT && !yomu(KAGI + '-nashi')) { H.dataset.kanIku = ''; kyotsu(); na(top ? kakidashi() : K[0]?.y != null && K[0].el, top ? 'kan-kaki' : 'kan-bun'); return }
    ev.preventDefault();
    const m = document.createElement('i'); m.className = 'kan-maku'; m.style.background = iro; document.body.append(m);
    const iku = () => { location.href = a.href };
    m.animate([{ clipPath: `inset(${hako.map(v => v + 'px').join(' ')} round 2px)` }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 360, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'forwards' }).finished.then(iku, iku);
  });
  addEventListener('pageshow', ev => { if (ev.persisted) { hazusu(); $('.kan-maku')?.remove() } });

  // 着いたとき
  const S = yomu(KAGI); kaku(KAGI, null);
  // お問い合わせの書きかけの文も、いっしょに移す（案ごとに分けて覚えているので、前の館の分を、この館の分にする）
  if (S?.an && S.an !== H.dataset.an) try { for (const k of ['message', 'name', 'email', 'company', 'rei']) { const m = `ks${S.an}:f:${k}`, v = sessionStorage.getItem(m); if (v != null) { sessionStorage.setItem(`ks${H.dataset.an}:f:${k}`, v); sessionStorage.removeItem(m) } } } catch (e) {}

  // せまい画面では、いまの館の1枚に畳んである。押すと開き、外を押す・Esc・送ると閉じる。
  // 読み進めている間は、札が右の端へ退く。移ってきたばかりのときは、触るまで退かない。
  document.addEventListener('DOMContentLoaded', () => {
    const k = $('.kan'), aku = k && $('.kan-aku', k); if (!aku) return;
    const mei = aku.getAttribute('aria-label'); let miru = !S, y = scrollY, yAki = 0;
    const aiteru = () => k.hasAttribute('data-aki');
    const aki = v => { H.classList.remove('kan-hajime'); k.toggleAttribute('data-aki', v); aku.setAttribute('aria-expanded', v); aku.setAttribute('aria-label', v ? '閉じる' : mei); yAki = scrollY };
    aku.addEventListener('click', ev => { aki(!aiteru()); k.toggleAttribute('data-nomu', false); if (aiteru() && !ev.detail) $('a:not([aria-current])', k).focus({ preventScroll: true }) });
    addEventListener('click', ev => { if (aiteru() && !ev.target.closest?.('.kan')) { ev.preventDefault(); ev.stopPropagation(); aki(false) } }, true);
    addEventListener('keydown', ev => { if (ev.key === 'Escape' && aiteru()) { aki(false); aku.focus({ preventScroll: true }) } });
    addEventListener('pageshow', ev => { if (ev.persisted) { aki(false); k.toggleAttribute('data-iku', false) } });
    addEventListener('scroll', () => {
      if (aiteru()) { if (Math.abs(scrollY - yAki) > 60) aki(false); return }
      const d = scrollY - y; if (Math.abs(d) < 10) return; y = scrollY;
      k.toggleAttribute('data-nomu', miru && d > 0 && y > 120 && y < H.scrollHeight - innerHeight - 160);
    }, { passive: true });
    addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && innerWidth - ev.clientX < 90) k.toggleAttribute('data-nomu', false) }, { passive: true });
    for (const t of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(t, () => { miru = true }, { once: true, passive: true });
  });

  if (S && Date.now() - S.t < 10000) {
    const ugoki = !shizuka(); let el = null, fureta = false, sunda = false;
    const machi = document.createElement('link'); machi.rel = 'expect'; machi.href = '#kan'; machi.setAttribute('blocking', 'render'); document.head.append(machi);
    if (ugoki) { H.dataset.kanKita = ''; H.classList.add('kan-mada'); H.style.setProperty('--kan-iro', S.iro); S.hako.forEach((v, i) => H.style.setProperty('--kan-' + 'trbl'[i], Math.max(0, v) + 'px')) }
    let y = 0, mazu = false, okutta = null;
    const okuru = () => {
      if (S.ue && !S.bun.length || fureta) return;
      if (okutta != null && Math.abs(scrollY - okutta) > 240) { fureta = true; return }      // 自分で送り始めた人を、引き戻さない
      if (!el?.isConnected) { el = null; const L = S.bun.length ? yomitoru() : []; for (const [i, b] of S.bun.entries()) if (el = sagasu(b, L)) { mazu = !i && b.y != null; y = b.y ?? (parseFloat(getComputedStyle(H).scrollPaddingTop) || 96); break } }
      if (!el) { if (!S.ue) scrollTo({ top: S.hi * (H.scrollHeight - innerHeight), behavior: 'instant' }); return }
      for (let d = el.closest('details:not([open])'); d; d = d.parentElement.closest('details:not([open])')) if (el.closest('summary')?.parentElement !== d) d.open = true;      // 行の頭の字に着いた時は、行を開けない
      if (!S.ue) { scrollTo({ top: scrollY + el.getBoundingClientRect().top - y, behavior: 'instant' }); okutta = scrollY }
    };
    const hajimeru = vt => {
      if (sunda) return; sunda = true; okuru();
      if (!ugoki) return;
      H.classList.remove('kan-mada');
      if (vt) { kyotsu(); S.bun.length ? mazu && mieru(el) && na(el, 'kan-bun') : na(kakidashi(), 'kan-kaki'); vt.finished.finally(hazusu); return }
      if (VT) kaku(KAGI + '-nashi', 1);
      H.classList.add('kan-ake'); setTimeout(() => { H.classList.remove('kan-ake'); hazusu() }, 600);
    };
    if ('onpagereveal' in window) addEventListener('pagereveal', ev => hajimeru(ev.viewTransition), { once: true });
    else document.addEventListener('DOMContentLoaded', () => hajimeru(null));
    setTimeout(() => hajimeru(null), 4000);
    for (const t of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(t, () => { fureta = true }, { once: true, passive: true });
    for (const t of ['DOMContentLoaded', 'load']) addEventListener(t, () => requestAnimationFrame(okuru));
    // 着いてしばらくは、字の形や図が決まって上の段の高さが変わるので、変わるたびに合わせ直す
    addEventListener('DOMContentLoaded', () => { const m = new ResizeObserver(okuru); for (const e of [document.body, $('main')]) e && m.observe(e); addEventListener('load', () => setTimeout(() => m.disconnect(), 2500)) });
  } else if (!yomu(KAGI + '-mita')) H.classList.add('kan-hajime');
  kaku(KAGI + '-mita', 1);
})();
