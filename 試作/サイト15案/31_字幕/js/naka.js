/* 中のページの動き：絵に灯りを入れる・場面を選ぶ・本文の言葉に字幕を出す */
(() => {
  'use strict';
  const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];

  // 場面の絵。見える所まで来たら、灯りが入る
  const koma = $$('.j-koma'), tomosu = e => e.setAttribute('data-tomotta', '');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { tomosu(e.target); io.unobserve(e.target); } }, { threshold: .65 });
    koma.forEach(e => io.observe(e));
  } else koma.forEach(tomosu);

  // ご相談の場面。広い画面では、いつも1つだけ開いている。スマホでは、選んだ所のすぐ下に開く（ほかを閉じると、押した所が動くので閉じない）
  const semai = matchMedia('(max-width:820px)'), bamen = $$('.j-bamen');
  for (const w of bamen) {
    const ba = $$('details', w); let erabi = ba[0];
    const kumi = () => { for (const x of ba) if (semai.matches) x.removeAttribute('name'); else { x.open = x === erabi; x.setAttribute('name', 'bamen'); } };
    kumi(); semai.addEventListener('change', kumi);
    // 紙には4つとも出す。刷り終わったら、選んであった場面に戻す
    addEventListener('beforeprint', () => ba.forEach(x => { x.removeAttribute('name'); x.open = true; })); addEventListener('afterprint', kumi);
    w.addEventListener('click', e => {
      const s = e.target.closest('summary'); if (!s) return; erabi = s.parentNode; erabi.setAttribute('data-eranda', ''); if (semai.matches) return;
      if (erabi.open) { e.preventDefault(); return; }
      for (const x of ba) if (x !== erabi) x.open = false;
    });
  }

  // 字幕。読んでいるあたりに言葉が来たら、画面の下に出す
  const kotoba = $$('.ji[data-ji]'), susumu = $('.j-susumu'); if (!susumu || !kotoba.length) return;
  const tsukuru = (na, c, html) => { const e = D.createElement(na); e.className = c; e.innerHTML = html; return e; };
  const iri = tsukuru('p', 'j-iri', '<span></span><button type="button">字幕<b aria-hidden="true"></b></button>');
  const obi = tsukuru('div', 'j-obi', '<div aria-hidden="true"><p class="j-obi-koe"></p><p class="j-obi-ji"></p></div><button type="button">字幕を切る</button>');
  const koe = $('.j-obi-koe', obi), ji = $('.j-obi-ji', obi), osu = $('button', iri), yame = $('button', obi), KAGI = 'jimaku31', sunda = new Set();
  let ima = null, made = 0, tm = 0, sawari = null, kiri = false; try { kiri = localStorage.getItem(KAGI) === 'kiri'; } catch (e) {}
  const kesu = () => { clearTimeout(tm); if (ima) ima.removeAttribute('data-ima'); ima = null; sawari = null; obi.removeAttribute('data-deta'); };
  // 読み終わった言葉・消された言葉は、いちど画面の外へ出るまで、出し直さない
  const yameru = () => { if (ima) sunda.add(ima); kesu(); };
  const dasu = e => {
    if (e === ima) return; if (ima) { ima.removeAttribute('data-ima'); sunda.add(ima); }
    ima = e; e.setAttribute('data-ima', ''); const l = e.dataset.ji.split('|');
    koe.textContent = e.textContent; ji.replaceChildren(...l.map(x => { const s = D.createElement('span'); s.textContent = x; return s; }));
    obi.setAttribute('data-deta', ''); made = performance.now() + l.join('').length / 4 * 1000;   // 1秒に4文字
  };
  // 閉じた所の中と、画面の外・頭の帯の裏にある言葉は、数えない
  const atama = $('.a');
  const mieru = e => {
    for (let d = e.closest('details'); d; d = d.parentNode.closest('details')) if (!d.open && !(d.firstElementChild && d.firstElementChild.contains(e))) return false;
    const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > atama.getBoundingClientRect().bottom && r.top < innerHeight;
  };
  // 相談文は、それ自体が字幕。帯が掛かる所では出さない
  const jama = () => { const o = obi.getBoundingClientRect(); return bamen.some(w => { const r = w.getBoundingClientRect(); return r.top < o.bottom && r.bottom > o.top; }); };
  // 読んでいるあたり（画面の高さの 24〜68%）の、まん中からの遠さ。外なら 9
  const tooi = e => { const r = e.getBoundingClientRect(), t = (r.top + r.bottom) / 2 / innerHeight; return t > .24 && t < .68 ? Math.abs(t - .48) : 9; };
  const erabu = () => {
    let y = null, k = 9;
    for (const e of kotoba) { if (!mieru(e)) { sunda.delete(e); continue; } const z = sunda.has(e) ? 9 : tooi(e); if (z < k) { k = z; y = e; } }
    return y;
  };
  // 字幕が替わるのは、送って止まった時だけ。読み終わって2秒たったら、消える
  const miru = tomatta => {
    clearTimeout(tm); if (kiri) return; if (sawari) { dasu(sawari); return; } if (ima && yame.matches(':hover,:focus')) { tm = setTimeout(miru, 600); return; }
    const n = performance.now(); let y = ima && !tomatta ? ima : erabu(); if (ima && n < made && mieru(ima) && (!y || tooi(ima) < 9)) y = ima;
    if (y && y === ima && n > made + 2000) { yameru(); return; }
    if (y) dasu(y); if (!y || jama()) { kesu(); return; }
    tm = setTimeout(miru, made + 2030 - n);
  };
  const ato = (ms = 150) => { clearTimeout(tm); tm = setTimeout(miru, ms, true); };
  addEventListener('scroll', () => { if (ima && (!mieru(ima) || !sawari && jama())) kesu(); ato(); }, { passive: true }); addEventListener('resize', () => ato());
  // 開いた答えに、ほかの字幕をかぶせない
  D.addEventListener('click', e => { if (!e.target.closest('summary')) return; for (const x of kotoba) if (mieru(x)) sunda.add(x); if (ima) yameru(); }, true); D.addEventListener('toggle', () => ato(400), true);
  // 言葉に乗せた時も出す。ただし帯の出る所では、押す物が隠れるので出さない
  const shita = e => { const o = obi.getBoundingClientRect(), r = e.getBoundingClientRect(); return r.bottom > o.bottom - 124 && r.top < o.bottom && r.right > o.left && r.left < o.right; };
  for (const e of kotoba) {
    e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse' && !shita(e)) { sawari = e; miru(); } });
    e.addEventListener('pointerleave', v => { if (sawari === e && !obi.contains(v.relatedTarget)) { sawari = null; ato(1500); } });
  }
  obi.addEventListener('pointerleave', () => { if (sawari) { sawari = null; ato(600); } });
  // 入れる・切る。切ったことは、次のページでも覚えている
  const kae = k => {
    kiri = k; osu.setAttribute('aria-pressed', String(!k)); $('b', osu).textContent = k ? '切' : '入'; $('span', iri).textContent = k ? '字幕を切っています。' : 'むずかしい言葉に、字幕がつきます。';
    if (k) kesu(); else ato(0);
  };
  const osareta = k => { kae(k); try { localStorage.setItem(KAGI, k ? 'kiri' : 'iri'); } catch (e) {} };
  osu.addEventListener('click', () => { sunda.clear(); osareta(!kiri); });
  // 帯の「切る」を押したら、いま読んでいる言葉の所に戻る
  yame.addEventListener('click', () => { const i = ima; osareta(true); if (i) { i.tabIndex = -1; i.focus({ preventScroll: true }); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && ima && !R.hasAttribute('data-menyu')) yameru(); });
  susumu.append(iri); $('#main').append(obi); kae(kiri);
})();
