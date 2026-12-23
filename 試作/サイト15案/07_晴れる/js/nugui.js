/* 晴れる。 ぬぐうと替わる窓：くもりに指で書いた「いま」を手がぬぐうと、向こうに「目指す状態」が見える。
   <div class="nugui"><p class="nugui-ima">…</p><p class="nugui-saki">…</p></div>
   画面の中ほどへ来ると、ひと息おいてぬぐわれる。上へ戻すと、またくもる。手でもぬぐえる。js/kihon.js が、近づいたときに読みこむ */

// 空の絵（1440×900）の、横の位置ごとの、雲の頭の高さ
const kumoAtama = x => x < 840 ? 590 : x < 900 ? 430 : x < 1080 ? 345 : x < 1260 ? 430 : 550;

export default function (host, K) {
  const { $, E, tane, jiWaku, hasamu, haru, joutai, kumori, nazoru, ato, fuchi, tsubuKaku, susumu, ugoku, okosu, mados, mihari, nobichijimi, bai } = K, d = document;
  if (host._mado) return host._mado;
  const ima = $('.nugui-ima', host), saki = $('.nugui-saki', host), fuda = $('.nugui-fuda', ima);
  const cv = haru(host), c = cv.getContext('2d'), men = E('canvas'), x = men.getContext('2d'); // cv：見えている絵　men：くもりの面
  const s = joutai(tane(ima.textContent)), te = [], masu = new Set(); // te：手でぬぐった点　masu：手が通った升目
  let W = 0, H = 0, matsu = 0, kitanai = true, sawatta = false; s.byou = .9;

  // 空の切り取り：字の右が空いていれば雲を横に、空いていなければ字の下に置く。白い字の後ろには、いつも青だけが来る
  function sora(a, b) {
    const o = host.getBoundingClientRect(); let migi = 0, shita = 0;
    for (const r of jiWaku(saki)) { migi = Math.max(migi, r.right - o.left); shita = Math.max(shita, r.bottom - o.top); }
    const haba = host.clientWidth, w = Math.min(1040, 620 * a / b, 330 * haba / shita), h = w * b / a, q = w / haba, yoko = haba - migi > haba * .27;
    const vx = hasamu(yoko ? 840 - (migi + 24) * q : 1050 - w * .72, 0, 1440 - w); let y = 345 - h * (yoko ? .2 : 0);
    for (let i = 0; i <= 40; i++) y = Math.min(y, kumoAtama(vx + (migi + 12) * q * i / 40) - (shita + 12) * q);
    return { img: K.yama(), x: vx, y: hasamu(y, 0, 900 - h), w, h };
  }
  // くもりの面：景色のにじみ、水の粒、指の字。大きさが変わったときだけ作り直す
  function kumu(a, b, k) {
    const v = sora(a, b); cv.width = men.width = W = a; cv.height = men.height = H = b;
    Object.assign(host.style, { backgroundImage: 'url(img/yama.webp)', backgroundSize: 144000 / v.w + '% auto', backgroundPosition: `${v.x / (1440 - v.w) * 100}% ${v.y / (900 - v.h) * 100}%` });
    host.classList.add('e'); kumori(x, a, b, k, v, 1);
    const kaku = nazoru(ima, host, .068); x.save(); x.scale(k, k); x.translate(0, 1.5); kaku(x, 'rgba(255,255,255,.85)'); x.translate(0, -1.5); kaku(x, '#0a4c9f');
    if (fuda) { const o = host.getBoundingClientRect(), r = fuda.getBoundingClientRect(); x.font = '500 15px "Zen Kaku Gothic New"'; x.textAlign = 'left'; x.fillStyle = '#15212c'; x.fillText(fuda.textContent, r.left - o.left, r.top - o.top + r.height / 2); }
    x.restore();
  }
  const w = {
    el: host, s, mieru: false,
    kaku() {
      const k = bai(), a = Math.round(host.clientWidth * k), b = Math.round(host.clientHeight * k); if (!a || !b) return;
      if (!K.yama()) { K.yamaYomu(); return; } if (a !== W || b !== H) kumu(a, b, k);
      kitanai = false; c.clearRect(0, 0, a, b); c.drawImage(men, 0, 0);
      if (s.hare > 0 || te.length) { const { P, T } = ato(a, b, k, s, te); fuchi(c, P, k); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(P); c.globalCompositeOperation = 'source-over'; tsubuKaku(c, T); }
      if (s.usu > 0) { c.globalAlpha = s.usu; c.drawImage(men, 0, 0); c.globalAlpha = 1; }
    },
    yogore(o) { kitanai = true; if (o) W = 0; if (w.mieru) w.kaku(); },
    miete() { if (kitanai) w.kaku(); },
    susumeru(dt) {
      const y = susumu(s, dt) || sawatta; sawatta = false; if (y) w.kaku();
      if (!s.iki && !s.hare && !s.nerai && s.toki < 0) { te.length = 0; masu.clear(); s.toki = 0; w.kaku(); }
      host.classList.toggle('hareta', s.hare > .6 && !s.iki); return y;
    },
    hareru() { s.iki = s.usu = 0; s.nerai = 1; ugoku.add(w); okosu(); },
    kumoru() { if (!s.nerai) return; s.nerai = 0; s.iki = 1; s.toki = -1; ugoku.add(w); okosu(); }
  };
  // 手でぬぐう：窓の3分の1を通ったら、残りも晴れる
  host.addEventListener('pointermove', e => {
    if (s.nerai || s.iki) return; const r = host.getBoundingClientRect(), k = bai(), X = (e.clientX - r.left) * k, Y = (e.clientY - r.top) * k;
    te.push([X, Y, H * .13]); masu.add((X / W * 12 | 0) + ',' + (Y / H * 5 | 0)); sawatta = true; ugoku.add(w); okosu(); if (masu.size > 19) w.hareru();
  });
  new IntersectionObserver(L => {
    const e = L[L.length - 1]; clearTimeout(matsu); if (e.intersectionRatio >= .7) matsu = setTimeout(w.hareru, 900); else if (e.boundingClientRect.top > innerHeight * .4) w.kumoru();
  }, { rootMargin: '0px 0px -30%', threshold: [0, .7] }).observe(host);
  host._mado = w; mados.add(w); mihari.observe(host); nobichijimi.observe(host); d.fonts.load('60px "Zen Kurenaido"', ima.textContent).then(() => w.yogore(true)); return w;
}
