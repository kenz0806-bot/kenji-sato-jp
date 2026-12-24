/* 下の場面：願いごとの字が、見出しに組み変わる。お問い合わせの横の、小さな筒 */
(() => {
  'use strict';
  const D = document, $ = (s, e) => (e || D).querySelector(s), $$ = (s, e) => [...(e || D).querySelectorAll(s)], KS = window.KS;
  const kosu = (a, b) => {
    const r = D.createRange(), O = b.getBoundingClientRect(), L = [], w = D.createTreeWalker(a, 4);
    for (let n; (n = w.nextNode());) for (let i = 0; i < n.length; i++) { if (/\s/.test(n.data[i])) continue; r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getBoundingClientRect(); L.push({ c: n.data[i], x: q.left - O.left, y: q.top - O.top, w: q.width, h: q.height }); }
    return L;
  };

  // 1つの業務。細い字の願いごとを大きく置いておき、着いたら、同じ字は見出しの中の居場所へ、残りは下へ
  const kumi = hako => {
    const negai = $('.n-negai', hako), ue = $('.t-ue', hako), oo = D.createElement('p'); let jun = 0;
    oo.className = 'n-ookii'; oo.setAttribute('aria-hidden', 'true');
    for (const b of $$('.nb', negai)) { const s = D.createElement('span'); s.className = 'n-bun'; for (const c of b.textContent) { const i = D.createElement('i'); i.textContent = c; s.append(i); } oo.append(s); }
    hako.append(oo); hako.classList.add('n-mae');
    const sumu = () => { if (jun === 2) return; jun = 2; hako.classList.remove('n-mae'); hako.classList.add('n-ato'); oo.hidden = true; };
    const kawaru = () => {
      if (jun) return; jun = 1;
      const O = hako.getBoundingClientRect(), P = oo.getBoundingClientRect(), futosa = getComputedStyle(ue).fontSize, k = parseFloat(futosa) / parseFloat(getComputedStyle(oo).fontSize), saki = kosu(ue, hako), A = [];
      const moto = $$('i', oo).map(e => { const q = e.getBoundingClientRect(); return { e, c: e.textContent, x: q.left - O.left, y: q.top - O.top, w: q.width, h: q.height }; });
      // 見出しの頭から順に、まだ使っていない同じ字を探す。続きの字があれば、それを先に
      let mae = -1;
      for (const s of saki) {
        const t = moto[mae + 1], j = t && !t.tsukau && t.c === s.c ? mae + 1 : moto.findIndex(m => !m.tsukau && m.c === s.c);
        if (j >= 0) { moto[j].tsukau = s; mae = j; } else { s.atarashii = true; mae = -1; }
      }
      moto.forEach((m, n) => {
        if (m.tsukau) {
          const s = m.tsukau, dx = s.x + s.w / 2 - m.x - m.w / 2, dy = s.y + s.h / 2 - m.y - m.h / 2, d = Math.min(1, Math.hypot(dx, dy) / 500);
          A.push(m.e.animate([{ transform: 'none', fontWeight: 300 }, { transform: `translate(${dx * .5}px,${dy * .5 - 10 - 26 * d}px) scale(${(1 + k) / 2})`, fontWeight: 560, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${k})`, fontWeight: 800 }], { duration: 820, delay: 140 + saki.indexOf(s) * 26, easing: 'cubic-bezier(.45,.02,.2,1)', fill: 'both' }));
        } else {
          const z = (n * 37) % 11;
          A.push(m.e.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .25 }, { transform: `translateY(${m.h * 1.15 + z * 3}px) rotate(${(z - 5) * 2.2}deg)`, opacity: 0 }], { duration: 640, delay: z * 26, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }));
        }
      });
      saki.forEach((s, n) => {
        if (!s.atarashii) return;
        const e = D.createElement('b'); e.textContent = s.c; e.style.cssText = `left:${s.x + O.left - P.left}px;top:${s.y + O.top - P.top}px;height:${s.h}px;line-height:${s.h}px;font-size:${futosa}`; oo.append(e);
        A.push(e.animate([{ opacity: 0, fontWeight: 300, transform: 'translateY(-.18em)' }, { opacity: 1, fontWeight: 800, transform: 'none' }], { duration: 560, delay: 430 + n * 26, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }));
      });
      Promise.all(A.map(a => a.finished)).then(sumu, sumu);
    };
    return { ue, kawaru, sumu };
  };
  const K = KS.ugoki() && 'animate' in Element.prototype && 'IntersectionObserver' in window ? $$('.t-waza>div').filter(e => $('.n-negai', e)).map(kumi) : [];
  if (K.length) {
    const io = new IntersectionObserver(L => {
      for (const x of L) {
        const s = K.find(y => y.ue === x.target);
        if (x.isIntersecting) { io.unobserve(x.target); setTimeout(s.kawaru, 420); } else if (x.boundingClientRect.bottom < 0) { io.unobserve(x.target); s.sumu(); }
      }
    }, { rootMargin: '0px 0px -30% 0px', threshold: [0, 1] });
    const hajime = () => K.forEach(s => io.observe(s.ue));
    if (D.fonts) Promise.race([D.fonts.ready, new Promise(f => setTimeout(f, 2500))]).then(hajime); else hajime();
    D.addEventListener('ks:ugoki', () => { if (!KS.ugoki()) K.forEach(s => s.sumu()); }); addEventListener('beforeprint', () => K.forEach(s => s.sumu()));
  }

  // お問い合わせ：書き始めると、1本入る
  const q = $('#q'); if (!q) return;
  const f = q.form, ko = D.createElement('span'); ko.className = 'n-ko'; ko.setAttribute('aria-hidden', 'true');
  ko.innerHTML = '<svg viewBox="4 4 112 184" width="112" height="184" focusable="false"><defs><linearGradient id="cw" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity=".85"/><stop offset="1" stop-color="#FFF" stop-opacity=".22"/></linearGradient><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D3D7E0" stop-opacity=".34"/><stop offset="1" stop-color="#C6CAD6" stop-opacity=".62"/></linearGradient><clipPath id="c0"><path d="M97.8,162L74,177.3L76,29.6L102.8,26Z"/></clipPath><clipPath id="c1"><path d="M74,177.3L33.4,173.4L29.6,28.7L76,29.6Z"/></clipPath><clipPath id="c2"><path d="M33.4,173.4L23.6,155.5L19,24.5L29.6,28.7Z"/></clipPath><clipPath id="c7"><path d="M102.8,26L76,29.6L29.6,28.7L19,24.5L47.2,21.7L85.3,22.4Z"/></clipPath></defs><g clip-path="url(#c0)"><path d="M97.8,162L74,177.3L76,29.6L102.8,26Z" fill="url(#cg)"/><path d="M20.4,154.7L45.4,142.6L44,20.9L15.8,23.7Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M45.4,142.6L79.5,145.4L82.2,21.6L44,20.9Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M79.5,145.4L94.6,161.2L99.6,25.2L82.2,21.6Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M94.6,161.2L70.8,176.5L30.2,172.6L20.4,154.7L45.4,142.6L79.5,145.4Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><g stroke-linecap="round"></g></g><g clip-path="url(#c1)"><path d="M74,177.3L33.4,173.4L29.6,28.7L76,29.6Z" fill="url(#cw)"/><path d="M24.4,154.3L49.3,142.2L48,20.5L19.8,23.3Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M49.3,142.2L83.4,145L86.1,21.1L48,20.5Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M83.4,145L98.6,160.8L103.6,24.8L86.1,21.1Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M98.6,160.8L74.7,176.1L34.1,172.2L24.4,154.3L49.3,142.2L83.4,145Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><g stroke-linecap="round"></g></g><g clip-path="url(#c2)"><path d="M33.4,173.4L23.6,155.5L19,24.5L29.6,28.7Z" fill="url(#cw)"/><path d="M27.6,155.1L52.5,143L51.2,21.3L23,24.1Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M52.5,143L86.6,145.8L89.3,21.9L51.2,21.3Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M86.6,145.8L101.8,161.6L106.8,25.6L89.3,21.9Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M101.8,161.6L77.9,176.9L37.3,173L27.6,155.1L52.5,143L86.6,145.8Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><g stroke-linecap="round"></g></g><g clip-path="url(#c7)"><path d="M102.8,26L76,29.6L29.6,28.7L19,24.5L47.2,21.7L85.3,22.4Z" fill="url(#cw)"/><path d="M23.6,159.5L48.6,147.5L47.2,25.8L19,28.5Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M48.6,147.5L82.7,150.2L85.3,26.4L47.2,25.8Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M82.7,150.2L97.8,166L102.8,30L85.3,26.4Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><path d="M97.8,166L74,181.3L33.4,177.4L23.6,159.5L48.6,147.5L82.7,150.2Z" fill="none" stroke="#F0437B" stroke-opacity=".34" stroke-width="0.6"/><g stroke-linecap="round"></g></g><g class="n-ko-bou"><path d="M51 157L71 42" stroke="#8F97A6" stroke-width="5.6" stroke-linecap="round"/><path d="M50.6 156.6L70.6 41.6" stroke="#FFF" stroke-width="3.4" stroke-linecap="round"/><path d="M68.6 56L71 42" stroke="#E8487B" stroke-width="5.6" stroke-linecap="round"/></g><path d="M97.8,162L74,177.3L76,29.6L102.8,26Z" fill="none" stroke="#F0437B" stroke-width="4" stroke-opacity=".09"/><path d="M97.8,162L74,177.3L76,29.6L102.8,26Z" fill="none" stroke="#F2588A" stroke-width="0.8" stroke-linejoin="round"/><path d="M74,177.3L33.4,173.4L29.6,28.7L76,29.6Z" fill="none" stroke="#F0437B" stroke-width="4" stroke-opacity=".09"/><path d="M74,177.3L33.4,173.4L29.6,28.7L76,29.6Z" fill="none" stroke="#F2588A" stroke-width="0.8" stroke-linejoin="round"/><path d="M33.4,173.4L23.6,155.5L19,24.5L29.6,28.7Z" fill="none" stroke="#F0437B" stroke-width="4" stroke-opacity=".09"/><path d="M33.4,173.4L23.6,155.5L19,24.5L29.6,28.7Z" fill="none" stroke="#F2588A" stroke-width="0.8" stroke-linejoin="round"/><path d="M102.8,26L76,29.6L29.6,28.7L19,24.5L47.2,21.7L85.3,22.4Z" fill="none" stroke="#F0437B" stroke-width="4" stroke-opacity=".09"/><path d="M102.8,26L76,29.6L29.6,28.7L19,24.5L47.2,21.7L85.3,22.4Z" fill="none" stroke="#F2588A" stroke-width="0.8" stroke-linejoin="round"/></svg>';
  f.append(ko); const miru = () => f.toggleAttribute('data-kaita', !!q.value.trim()); q.addEventListener('input', miru); miru();
  f.addEventListener('submit', e => { e.preventDefault(); const a = $('[data-okuru-kara="#q"]'); if (a) a.click(); });
})();
