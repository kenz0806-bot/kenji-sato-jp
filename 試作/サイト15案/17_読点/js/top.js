/* トップ。題の2行めが一度だけすべって、点で止まる。点は動かない。
   読点の場面の文は、引く・矢印・点を押す、のどれでも動く */
(function () {
  'use strict';
  const D = document, $ = s => D.querySelector(s), KS = window.KS || {}, KH = window.KH;
  if (!window.Ten || !KH) { window.__ready = true; return; }
  const ugoki = () => KS.ugoki ? KS.ugoki() : true, tate = () => KH.semai.matches;
  const made = (ten, bun) => { const a = ten.getBoundingClientRect(), b = bun.getBoundingClientRect(), s = getComputedStyle(ten); return tate() ? a.top - parseFloat(s.marginTop) - b.top : a.left - parseFloat(s.marginLeft) - b.left; };   // 文の箱の端から、点の入りまで
  const naosu = [];

  /* ---------- 題 ---------- */
  const oten = $('#oten'), sube = $('#sube'), hi = $('.t-copy .ten'); let mada = ugoki() && !window.__manual, hajimete = true, dai = null;
  /* 点で止まった瞬間、動いているものを全部、0.4秒だけ止める。そのあと、1つずつ戻す */
  function hitoiki() {
    Ten.tokei.tomeru(400); const L = D.getAnimations ? D.getAnimations().filter(a => a.playState === 'running') : []; L.forEach(a => a.pause());
    setTimeout(() => L.forEach((a, i) => setTimeout(() => a.play(), i * 90)), 400);
    Ten.shizumu(oten, 1); setTimeout(() => Ten.shizumu(hi, 1), 700);
  }
  if (sube) {
    dai = Ten.obi(sube, {
      kugiri: [5], tate, jiku: () => made(oten, sube), uki: .5, sokuza: () => !ugoki(),
      hajimaru() { sube.classList.add('ugoki-chuu'); }, shizumatta() { sube.classList.remove('ugoki-chuu'); },
      tomatta(b, tsuyosa) { if (!ugoki()) return; if (hajimete) { hajimete = false; hitoiki(); } else { Ten.shizumu(oten, tsuyosa); Ten.shizumu(hi, tsuyosa); } }
    });
    const oku = () => { dai.hakaru(); if (mada) dai.zurasu(tate() ? 1.1 : 1.6); };
    oku(); naosu.push(oku); sube.addEventListener('pointerdown', () => { mada = false; });
  }

  /* ---------- 読点の場面 ---------- */
  const bun = $('#bun'), oten2 = $('#oten2'), imi = $('#imi .ato-n'), usui = $('.t-usui');
  if (bun && oten2) {
    const BUN = { mon: '三月に届いた請求書を計上した', kugiri: [3, 10], imi: ['計上した日のこと。', '届いた日のこと。'], mae: '三月は、' };
    const jiku = () => made(oten2, bun), maeAto = b => { const k = BUN.kugiri[b]; return BUN.mon.slice(0, k) + '、' + BUN.mon.slice(k); };
    let hanashita = false;
    const obi = Ten.obi(bun, {
      kugiri: BUN.kugiri, hajime: 0, tate, jiku, sokuza: () => !ugoki(),
      hajimaru() { usui.classList.remove('deteiru'); bun.classList.add('ugoki-chuu'); },
      shizumatta() { bun.classList.remove('ugoki-chuu'); },
      tomatta(b, tsuyosa) {
        bun.setAttribute('aria-valuenow', b + 1); bun.setAttribute('aria-valuetext', `${maeAto(b)}。${BUN.mae}${BUN.imi[b]}`);
        if (ugoki() && tsuyosa) { Ten.shizumu(oten2, tsuyosa); Ten.shizumu($('#imi .ten'), tsuyosa); }
        if (imi.textContent !== BUN.imi[b]) Ten.kawaru(imi, BUN.imi[b], !ugoki());
        usuiOku();
      }
    });
    /* もう1つの切れ目の下に、薄い点を置く */
    function usuiOku() {
      if (!usui.offsetParent) return;
      const b = obi.ban === 0 ? 1 : 0, c = obi.c, fs = obi.fs, u = c[BUN.kugiri[obi.ban]], J = jiku(), p = J + c[BUN.kugiri[b]] - u + (b > obi.ban ? fs * .74 : -fs * .06), r = bun.getBoundingClientRect(), o = usui.offsetParent.getBoundingClientRect();
      const x = tate() ? r.left - o.left + 24 + fs * .5 - 12 : r.left - o.left + p - 20, y = tate() ? r.top - o.top + p - 20 : r.top - o.top + fs * 1.3 - 6;
      usui.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; usui.dataset.b = b; usui.classList.add('deteiru');
    }
    usui.addEventListener('click', () => { hanashita = true; obi.iku(+usui.dataset.b, !ugoki()); });
    oten2.addEventListener('pointerdown', () => { if (ugoki()) Ten.shizumu(oten2, .5); });
    oten2.addEventListener('click', () => { hanashita = true; obi.iku(obi.ban ? 0 : 1, !ugoki()); });
    bun.addEventListener('pointerdown', () => { hanashita = true; }); bun.addEventListener('keydown', () => { hanashita = true; });
    naosu.push(() => { obi.hakaru(); usuiOku(); });
    /* 画面に入ったら、いちどだけすべる */
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(L => { if (!L.some(e => e.isIntersecting)) return; io.disconnect(); setTimeout(() => { if (ugoki() && !hanashita && !window.__manual) obi.iku(1); }, 700); }, { threshold: .6 }); io.observe(bun.parentElement); }
    window.__obi = obi;
  }

  let w = innerWidth; const zenbu = () => naosu.forEach(f => f());
  addEventListener('resize', () => { if (tate() && innerWidth === w) return; w = innerWidth; zenbu(); });
  /* はじめの1回：読める状態から、0.9秒後に、いちどだけすべって、点で止まる */
  const ready = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  ready.then(() => { if (scrollY > innerHeight * .5) mada = false; zenbu(); window.__ready = true; if (mada) setTimeout(() => { if (mada && dai) { mada = false; dai.iku(0); } }, 900); });
  window.__tick = (dt, n = 1) => { for (let i = 0; i < n; i++) Ten.tokei.susumu(dt); };
  window.__dai = dai;
})();
