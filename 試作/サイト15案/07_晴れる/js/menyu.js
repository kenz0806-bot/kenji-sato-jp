/* 晴れる。 メニューの中身：36枚の窓と「探す」。はじめてメニューを開くときに、js/kihon.js が読みこむ */
export default function ({ $, $$, E, koshi, KS, mn, tojiru }) {
  /* 36枚の窓：1枚が1ページ。読んだページは晴れたまま。題にふれると、その窓がぬぐわれる */
  const waku = $('[data-mn-koshi]', mn), A = $$('[data-ichiran] a', mn);
  const mado = koshi(waku, [6, 6], { sukima: 8, e: 'yama', zenbu: true, kumi: () => innerWidth < 768 ? [12, 3] : [6, 6] });
  const yonda = () => { const Y = KS.yonda(); A.forEach((a, i) => { if (Y.includes(a.dataset.p)) mado.hareru(i, true); }); };
  let ima = -1;
  const nerau = i => {
    if (i === ima) return;
    if (ima >= 0) { A[ima].classList.remove('nerai'); if (!KS.yonda().includes(A[ima].dataset.p)) mado.kumoru(ima); }
    ima = i; if (i >= 0) { A[i].classList.add('nerai'); mado.hareru(i); }
  };
  A.forEach((a, i) => { for (const n of ['pointerenter', 'focus']) a.addEventListener(n, () => nerau(i)); for (const n of ['pointerleave', 'blur']) a.addEventListener(n, () => nerau(-1)); });
  const doko = e => { const r = waku.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return A.findIndex((_, i) => { const [a, b, w, h] = mado.hako(i); return x >= a && x < a + w && y >= b && y < b + h; }); };
  waku.addEventListener('pointermove', e => nerau(doko(e))); waku.addEventListener('pointerleave', () => nerau(-1)); waku.addEventListener('click', e => { const i = doko(e); if (i >= 0) A[i].click(); });
  yonda(); document.addEventListener('ks:yonda', yonda);

  /* いま見ているページの目次（広い画面では、窓の下） */
  const M = $$('.d-mokuji a'), koko = $('[data-koko]', mn);
  if (M.length && koko) { koko.hidden = false; if (innerWidth >= 1080) $('.mn-hidari', mn).append(koko); koko.append(E('p', {}, '目次'), E('ul', {}, ...M.map(a => E('li', {}, E('a', { href: a.getAttribute('href'), onclick: () => tojiru(false) }, a.textContent))))); }

  /* 探す：題・見出し・本文から。見つかった語に印を付ける */
  const q = $('#sagasu-q'), kekka = $('[data-kekka]'), ichiran = $('[data-ichiran]'); let machi = 0, ban = 0;
  const shirushi = (t, go) => {
    const f = document.createDocumentFragment(), n = KS.narasu(t); let i = 0;
    while (i < t.length) { let at = -1, l = 0; for (const g of go) { const a = n.indexOf(g, i); if (a >= 0 && (at < 0 || a < at)) { at = a; l = g.length; } } if (at < 0) { f.append(t.slice(i)); break; } f.append(t.slice(i, at), E('mark', {}, t.slice(at, at + l))); i = at + l; }
    return f;
  };
  function sagasu() {
    const v = q.value.trim(), n = ++ban; if (!v) { kekka.replaceChildren(); ichiran.classList.remove('toji'); return; }
    KS.sagasu(v, 18).then(R => {
      if (n !== ban) return; ichiran.classList.toggle('toji', R.length > 0); const go = KS.narasu(v).split(/[\s、。・,]+/).filter(Boolean);
      if (!R.length) { kekka.replaceChildren(E('p', {}, '見つかりませんでした。言葉を短くすると、見つかることがあります。')); return; }
      kekka.replaceChildren(E('p', {}, `${R.length}か所`), E('ul', {}, ...R.map(r => E('li', {}, E('a', { href: r.href, onclick: () => tojiru(false) }, E('b', {}, shirushi(r.setsu || r.dai, go)), ...(r.setsu && r.setsu !== r.dai ? [E('span', {}, r.dai)] : []), E('span', {}, shirushi(r.nuki, go)))))));
    }, () => { if (n === ban) kekka.replaceChildren(E('p', {}, 'いまは探せません。下の一覧からお選びください。')); });
  }
  q.addEventListener('input', () => { clearTimeout(machi); machi = setTimeout(sagasu, 150); });
  $('[data-sagasu]').addEventListener('submit', () => { clearTimeout(machi); sagasu(); setTimeout(() => { const a = $('a', kekka); if (a) a.focus(); }, 220); });
  if (q.value) sagasu();
}
