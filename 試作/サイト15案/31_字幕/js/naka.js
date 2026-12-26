/* 中のページの動き：絵に灯りを入れる・場面を選ぶ・本文の言葉に字幕を出す */
(() => {
  'use strict';
  const D = document, R = D.documentElement, KS = window.KS, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];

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
      const s = e.target.closest('summary'); if (!s) return; erabi = s.parentNode; erabi.setAttribute('data-eranda', '');
      // 開いた文とボタンが、画面の下か、頭の帯の裏に外れる時だけ、その分を送る。押した行は見える所に残す
      requestAnimationFrame(() => { if (!erabi.open) return; const obi = $('.a').getBoundingClientRect().bottom, shita = Math.min($('.bo', erabi).getBoundingClientRect().bottom + 32 - innerHeight, s.getBoundingClientRect().top - obi - 12), t = shita > 0 ? shita : Math.min(0, $('.j-soudan', erabi).getBoundingClientRect().top - obi - 28); if (t) scrollBy({ top: t, behavior: KS.ugoki() ? 'smooth' : 'auto' }); });
      if (semai.matches) return;
      if (erabi.open) { e.preventDefault(); return; }
      for (const x of ba) if (x !== erabi) x.open = false;
    });
  }

  // お問い合わせの文例。選んだら、文例の一覧を閉じて、文の入った欄を見せる
  const bunrei = $('#consultChoices'), ran = $('.f-ran');
  if (bunrei && ran) bunrei.addEventListener('click', e => {
    if (!e.target.closest('[data-ask]')) return;
    KS.bunrei().then(() => setTimeout(() => { bunrei.open = false; $('summary', bunrei).focus({ preventScroll: true }); ran.scrollIntoView({ behavior: KS.ugoki() ? 'smooth' : 'auto', block: 'start' }); }, 0), () => {});
  });

  // このページのURLをコピーする
  const utsusu = $('#copyOffice'), shirase = $('#officeStatus'), koko = $('link[rel=canonical]');
  if (utsusu && shirase && koko) {
    utsusu.hidden = false; shirase.setAttribute('role', 'status'); shirase.className = 'j-utsushita'; utsusu.after(shirase);   // 知らせは、押した所のすぐ下に出す
    utsusu.addEventListener('click', () => KS.utsusu(koko.href, shirase).then(() => { shirase.textContent = 'このページのURLをコピーしました。'; }, () => { shirase.textContent = '次のURLを選んでコピーしてください。' + koko.href; }));
  }

  // 字幕。読んでいるあたりに言葉が来たら、画面の下に出す
  const kotoba = $$('.ji[data-ji]'), susumu = $('.j-susumu'); if (!susumu || !kotoba.length) return;
  const tsukuru = (na, c, html) => { const e = D.createElement(na); e.className = c; e.innerHTML = html; return e; };
  const iri = tsukuru('p', 'j-iri', '<span></span><button type="button">字幕<b aria-hidden="true"></b></button>');
  const obi = tsukuru('div', 'j-obi', '<div aria-hidden="true"><p class="j-obi-koe"></p><p class="j-obi-ji"></p></div><button type="button">字幕を切る</button>');
  const koe = $('.j-obi-koe', obi), ji = $('.j-obi-ji', obi), osu = $('button', iri), yame = $('button', obi), KAGI = 'jimaku31', sunda = new Set();
  let ima = null, made = 0, tm = 0, ot = 0, kt = 0, nt = 0, mx = -1, my = -1, moto = null, sawari = null, mukau = null, kiri = false; const nosete = matchMedia('(hover:hover)'); try { kiri = localStorage.getItem(KAGI) === 'kiri'; } catch (e) {}
  const kesu = () => { clearTimeout(tm); clearTimeout(ot); if (ima) ima.removeAttribute('data-ima'); ima = null; sawari = null; for (const x of ['data-deta', 'data-osu']) obi.removeAttribute(x); };
  // 読み終わった言葉・消された言葉は、いちど画面の外へ出るまで、出し直さない
  const yameru = () => { if (ima) sunda.add(ima); kesu(); };
  const dasu = e => {
    if (e === ima) return; if (ima) { ima.removeAttribute('data-ima'); sunda.add(ima); }
    ima = e; e.setAttribute('data-ima', ''); const l = e.dataset.ji.split('|');
    koe.textContent = e.textContent; ji.replaceChildren(...l.map(x => { const s = D.createElement('span'); s.textContent = x; return s; }));
    // 出たばかりの帯は、押す物をさえぎらない（下の物を押そうとした指が、当たらないように）
    if (!obi.hasAttribute('data-deta')) ot = setTimeout(() => obi.setAttribute('data-osu', ''), 700);
    obi.setAttribute('data-deta', ''); made = performance.now() + l.join('').length / 4 * 1000;   // 1秒に4文字
  };
  // 閉じた所の中と、画面の外・頭の帯の裏にある言葉は、数えない
  const atama = $('.a');
  const mieru = e => {
    for (let d = e.closest('details'); d; d = d.parentNode.closest('details')) if (!d.open && !(d.firstElementChild && d.firstElementChild.contains(e))) return false;
    const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > atama.getBoundingClientRect().bottom && r.top < innerHeight;
  };
  // 帯が掛かる所では出さない物。相談文と、主な支援の絵の文（それ自体が字幕）、目次、1行で立っているリンクとボタン
  const hitori = a => { const o = a.closest('p,li,dd,td,div'); return o && o.textContent.trim() === a.textContent.trim(); };
  const jimaku = $$('.j-bamen,.j-shien,.j-susumu'), yokeru = [...jimaku, ...$$('#main a[href],#main button').filter(hitori)];
  const jama = (na = yokeru) => { const o = obi.getBoundingClientRect(); return na.some(w => { const r = w.getBoundingClientRect(); return r.width > 0 && r.top < o.bottom && r.bottom > o.top && r.left < o.right && r.right > o.left; }); };
  // マウスのある所へ、下から出てこない
  const uede = () => { const o = obi.getBoundingClientRect(); return mx > o.left && mx < o.right && my > o.top && my < o.bottom; };
  addEventListener('pointermove', v => { if (v.pointerType === 'mouse') { mx = v.clientX; my = v.clientY; } }, { passive: true }); R.addEventListener('pointerleave', () => { mx = my = -1; });
  // 読んでいるあたり（画面の高さの 24〜68%）の、まん中からの遠さ。外なら 9
  const tooi = e => { const r = e.getBoundingClientRect(), t = (r.top + r.bottom) / 2 / innerHeight; return t > .24 && t < .68 ? Math.abs(t - .48) : 9; };
  const erabu = () => {
    let y = null, k = 9;
    for (const e of kotoba) { if (!mieru(e)) { sunda.delete(e); continue; } const z = sunda.has(e) ? 9 : tooi(e); if (z < k) { k = z; y = e; } }
    return y;
  };
  // 字幕が替わるのは、送って止まった時だけ。読み終わって2秒たったら、消える
  const miru = tomatta => {
    clearTimeout(tm); if (kiri) return; if (sawari) { dasu(sawari); return; } if (ima && (nosete.matches && yame.matches(':hover') || yame.matches(':focus-visible'))) { tm = setTimeout(miru, 600); return; }
    const n = performance.now(); let y = ima && !tomatta ? ima : erabu(); if (ima && n < made && mieru(ima) && (!y || tooi(ima) < 9)) y = ima;
    if (y && y === ima && n > made + 2000) { yameru(); return; }
    const deteita = !!ima; if (y) dasu(y); if (!y || jama() || !deteita && uede()) { kesu(); return; }
    tm = setTimeout(miru, made + 2030 - n);
  };
  const ato = (ms = 700) => { clearTimeout(tm); tm = setTimeout(miru, ms, true); };
  addEventListener('scroll', () => { if (ima && (!mieru(ima) || !sawari && jama(jimaku))) kesu(); ato(); }, { passive: true }); addEventListener('resize', () => ato());
  // 開いた答えに、ほかの字幕をかぶせない
  D.addEventListener('click', e => { if (!e.target.closest('summary')) return; for (const x of kotoba) if (mieru(x)) sunda.add(x); clearTimeout(tm); clearTimeout(nt); if (ima) yameru(); }, true); D.addEventListener('toggle', () => { if (ima && !mieru(ima)) kesu(); }, true);
  // 言葉に乗せた時も出す。通りすぎただけ・送った画面の方がマウスの下へ来ただけでは出さない。帯の出る所でも、押す物が隠れるので出さない
  const hanareru = ms => { sawari = null; clearTimeout(tm); tm = setTimeout(yameru, Math.max(ms, made - performance.now())); };   // 離れたら、読み終わる頃に消えるだけ。ほかの言葉には替わらない
  const shita = e => { const o = obi.getBoundingClientRect(), r = e.getBoundingClientRect(); return r.bottom > o.bottom - 124 && r.top < o.bottom && r.right > o.left && r.left < o.right; };
  for (const e of kotoba) {
    e.addEventListener('pointermove', v => { if (v.pointerType !== 'mouse' || mukau === e || v.clientX === mx && v.clientY === my || shita(e)) return; mukau = e; clearTimeout(nt); nt = setTimeout(() => { sawari = e; miru(); }, 300); });
    e.addEventListener('pointerleave', v => { mukau = null; clearTimeout(nt); if (sawari === e && !obi.contains(v.relatedTarget)) hanareru(1500); });
  }
  obi.addEventListener('pointerleave', () => { if (sawari) hanareru(600); });
  // 帯で切った時は、切れたことと「戻す」を、しばらく出しておく
  const owaru = () => { clearTimeout(kt); if (!obi.hasAttribute('data-kitta')) return; if (moto && obi.contains(D.activeElement)) { moto.tabIndex = -1; moto.focus({ preventScroll: true }); } obi.removeAttribute('data-kitta'); yame.textContent = '字幕を切る'; kesu(); };
  // 入れる・切る。切ったことは、次のページでも覚えている
  const kae = (k, ms = 0) => {
    owaru(); kiri = k; osu.setAttribute('aria-pressed', String(!k)); $('b', osu).textContent = k ? '切' : '入'; $('span', iri).textContent = k ? '字幕を切っています。' : '聞き慣れない言葉に、字幕がつきます。';
    if (k) kesu(); else ato(ms);
  };
  const osareta = k => { kae(k); try { localStorage.setItem(KAGI, k ? 'kiri' : 'iri'); } catch (e) {} };
  osu.addEventListener('click', () => { sunda.clear(); osareta(!kiri); });
  yame.addEventListener('click', () => {
    if (obi.hasAttribute('data-kitta')) { mx = my = -1; osareta(false); return; }
    moto = ima; osareta(true); koe.textContent = '字幕を切りました。'; ji.replaceChildren(); yame.textContent = '字幕を戻す';
    for (const x of ['data-kitta', 'data-deta', 'data-osu']) obi.setAttribute(x, ''); kt = setTimeout(owaru, 5000);
  });
  // 帯そのものを押したら、帯だけが消える
  const shimau = () => { if (ima) yameru(); else owaru(); };
  obi.addEventListener('click', e => { if (!e.target.closest('button')) shimau(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !R.hasAttribute('data-menyu')) shimau(); });
  susumu.append(iri); $('#main').append(obi); kae(kiri, 1200);
})();
