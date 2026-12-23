// メニューの中の、種別の絞り込みと、探す。メニューを押しそうになったときに、kihon.js が1度だけ読む
export default function (KH, KS, mn) {
  const $ = q => mn.querySelector(q), $$ = (q, e) => [...(e || mn).querySelectorAll(q)], esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const re = $('.mn-re'), ke = $('.mn-ke'), kazu = $('.mn-kazu'), q = $('[data-sagasu]'), gyou = $$('.mn-g', re), fuda = $$('.mn-fu button'); let shurui = '';

  // 種別で絞る：前にそこに在った行から札が返り、詰まる
  const basho = g => { const r = g.getBoundingClientRect(); return Math.round(r.left / 40) + ':' + Math.round((r.top + mn.scrollTop) / 12); };
  function shiboru(k) {
    shurui = k; fuda.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.kumi === k)));
    const mae = {}; gyou.forEach(g => { if (!g.hidden) mae[basho(g)] = KH.utsushi(g.querySelector('a')); });
    gyou.forEach(g => { g.hidden = !!k && g.dataset.kumi !== k; });
    const M = gyou.filter(g => !g.hidden); re.classList.toggle('shibori', !!k); re.style.setProperty('--retsu', Math.ceil(M.length / 2)); kazu.textContent = k ? `${k}　${M.length}ページ` : '';
    if (KS.ugoki()) KH.kaesuMieru(M, 0, g => mae[basho(g)]);
  }
  fuda.forEach(x => x.addEventListener('click', () => { if (q.value) { q.value = ''; sagasu(); } if (x.dataset.kumi !== shurui) shiboru(x.dataset.kumi); }));

  // 探す：見つかった順に、行が札で替わる
  let ban = 0, tm = 0, maeno = [];
  function nuru(s, w) { const i = w ? KS.narasu(s).indexOf(w) : -1; return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + w.length)) + '</mark>' + esc(s.slice(i + w.length)); }
  function sagasu() {
    const v = q.value.trim(), no = ++ban; if (!v) { ke.hidden = true; re.hidden = false; kazu.textContent = ''; maeno = []; return; }
    KS.sagasu(v, 24).then(L => {
      if (no !== ban) return; const w = KS.narasu(v).split(/[\s、。・,]+/)[0], F = $$('.mn-g > a', ke).map(KH.utsushi);
      re.hidden = true; ke.hidden = false; kazu.textContent = L.length ? `「${v}」　${L.length}件` : `「${v}」は、見つかりませんでした。別のことばでお探しください。`;
      ke.innerHTML = L.map(x => { const s = x.setsu && x.setsu !== x.dai ? x.setsu : ''; return `<li class="mn-g"><a href="${esc(x.href)}" data-p="${esc(x.na)}"><span class="mn-d">${nuru(s || x.dai, w)}</span><span class="mn-h">${s ? esc(x.dai) + '　' : ''}${nuru(x.nuki || '', w)}</span></a></li>`; }).join('');
      const ato = L.map(x => x.href), N = $$('.mn-g', ke); if (KS.ugoki()) KH.kaesuMieru(N.filter((_, i) => ato[i] !== maeno[i]), 0, e => F[N.indexOf(e)]); maeno = ato;
    }).catch(() => { kazu.textContent = 'いまは探せません。下の一覧からお選びください。'; });
  }
  q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(sagasu, 130); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !ke.hidden) { const a = ke.querySelector('a'); if (a) a.focus(); } });
  if (q.value.trim()) sagasu();
}
