/* トップ。点は動かない。文がすべって、点で止まる */
(function () {
  'use strict';
  const D = document, $ = s => D.querySelector(s), KS = window.KS || {}, KH = window.KH;
  const bun = $('#bun'), oten = $('#oten'), imi = $('#imi .ato-n'), usui = $('.t-usui'), chiisai = [$('.t-dai .ten'), $('#imi .ten')];
  if (!bun || !window.Ten) { window.__ready = true; return; }
  const ugoki = () => KS.ugoki ? KS.ugoki() : true, tate = () => KH.semai.matches;
  const BUN = { mon: '三月に届いた請求書を計上した', kugiri: [3, 10], imi: ['計上した日。', '届いた日。'], mae: '三月なのは、' };
  const y0 = () => oten.getBoundingClientRect().top - bun.getBoundingClientRect().top, jiku = () => tate() ? y0() : KH.jiku();
  const maeAto = b => { const k = BUN.kugiri[b]; return BUN.mon.slice(0, k) + '、' + BUN.mon.slice(k); };
  let hanashita = false;

  const obi = Ten.obi(bun, {
    kugiri: BUN.kugiri, hajime: 0, tate, jiku, sokuza: () => !ugoki(),
    hajimaru() { usui.classList.remove('deteiru'); bun.classList.add('ugoki-chuu'); },
    shizumatta() { bun.classList.remove('ugoki-chuu'); },
    tomatta(b, tsuyosa) {
      bun.setAttribute('aria-valuenow', b + 1); bun.setAttribute('aria-valuetext', `${maeAto(b)}。${BUN.mae}${BUN.imi[b]}`);
      if (ugoki() && tsuyosa) { Ten.shizumu(oten, tsuyosa); chiisai.forEach(t => t && Ten.shizumu(t, tsuyosa)); }
      if (imi.textContent !== BUN.imi[b]) Ten.kawaru(imi, BUN.imi[b], !ugoki());
      usuiOku();
    }
  });
  /* もう1つの切れ目の下に、薄い点を置く */
  function usuiOku() {
    const b = obi.ban === 0 ? 1 : 0, c = obi.c, fs = obi.fs, u = c[BUN.kugiri[obi.ban]], J = jiku(), p = J + c[BUN.kugiri[b]] - u + (b > obi.ban ? fs * .74 : -fs * .06), r = bun.getBoundingClientRect(), o = usui.offsetParent.getBoundingClientRect();
    const x = tate() ? r.left - o.left + 24 + fs * .5 - 12 : r.left - o.left + p - 20, y = tate() ? r.top - o.top + p - 20 : r.top - o.top + fs * 1.3 - 6;
    usui.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; usui.dataset.b = b; usui.classList.add('deteiru');
  }
  usui.addEventListener('click', () => { hanashita = true; obi.iku(+usui.dataset.b, !ugoki()); });
  oten.addEventListener('pointerdown', () => { if (ugoki()) Ten.shizumu(oten, .5); });
  oten.addEventListener('click', () => { hanashita = true; obi.iku(obi.ban ? 0 : 1, !ugoki()); });
  bun.addEventListener('pointerdown', () => { hanashita = true; }); bun.addEventListener('keydown', () => { hanashita = true; });

  let w = innerWidth; const naosu = () => { obi.hakaru(); usuiOku(); };
  addEventListener('resize', () => { if (tate() && innerWidth === w) return; w = innerWidth; naosu(); });
  /* はじめの1回：止まって読める状態から、0.9秒後に、いちどだけすべる */
  const ready = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  ready.then(() => { naosu(); window.__ready = true; if (ugoki() && scrollY < innerHeight * .5 && !window.__manual) setTimeout(() => { if (!hanashita) obi.iku(1); }, 900); });
  window.__tick = (dt, n = 1) => { for (let i = 0; i < n; i++) Ten.tokei.susumu(dt); };
  window.__obi = obi;
})();
