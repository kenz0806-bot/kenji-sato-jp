// お問い合わせ：向かいの席。送ると、紙がまるごと返る
import { mukai } from './mukai.js';
const d = document, KS = window.KS, URA = window.URA, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const F = $('#askForm'), S = $('[data-seki]'), M = $('#f-message'), J = $('[data-mukai]'), K = $('[data-saigo]'), B = $('#consultChoices'), R = d.documentElement;

const utsusu = mukai(M, J);
// 欄の紙が、上の辺から起き上がって、中身の入った面になる
const okosu = (e, kara = -88) => { if (URA.ugoki() && e) e.animate([{ transform: `perspective(1400px) rotateX(${kara}deg)`, filter: 'brightness(.7)' }, { transform: 'none', filter: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.7,.1,1)' }); };
const hako = e => e.closest('.f-hako');

KS.fomu(F, {
  kawatta: s => {
    utsusu();
    $$('.f-ran', F).forEach(r => { const e = $('input,textarea', r); r.toggleAttribute('data-kaita', !!e.value.trim()); });
  },
  haitta: u => { utsusu(); if (B && u.dokokara === 'bunrei') B.open = false; const h = hako(M); h.style.transformOrigin = '50% 0'; okosu(h); if (J) okosu(J, 88); },
  machigai: e => { const r = e.closest('.f-ran'); if (!r.hasAttribute('data-ng')) { r.setAttribute('data-ng', ''); okosu(hako(e), 180); } },
  naotta: e => { const r = e.closest('.f-ran'); if (r.hasAttribute('data-ng')) { r.removeAttribute('data-ng'); okosu(hako(e), 180); } },
  // 送っている間：送る札の中で、2色の升が返り続ける
  okurichuu: on => { const b = $('button[type=submit]', F); b.dataset.na = b.dataset.na || b.innerHTML; b.innerHTML = on ? '<span>送信しています</span><i class="masu" aria-hidden="true"></i>' : b.dataset.na; },
  okutta: () => {
    const D = $('#askDone'); D.hidden = false; J.textContent = ''; URA.kaesu(K, 'ura');
    setTimeout(() => { F.hidden = true; D.focus({ preventScroll: true }); }, URA.ugoki() ? 620 : 0); S.scrollIntoView({ block: 'start', behavior: URA.ugoki() ? 'smooth' : 'auto' }); R.setAttribute('data-todoita', '');
    return false;
  },
});
// 文例を選んだら、書く欄へ戻る
if (B) B.addEventListener('click', e => { if (e.target.closest('[data-ask]')) setTimeout(() => M.scrollIntoView({ block: 'center', behavior: URA.ugoki() ? 'smooth' : 'auto' }), 60); });
