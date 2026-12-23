// お問い合わせ：向かいの席。書くほど、傾きが水平に戻る。送ると、紙がまるごと返る
import { mukai } from './mukai.js';
const d = document, KS = window.KS, URA = window.URA, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const F = $('#askForm'), S = $('[data-seki]'), N = $('.seki-naka', S), M = $('#f-message'), J = $('[data-mukai]'), K = $('[data-saigo]'), B = $('#consultChoices'), R = d.documentElement;

// 傾き：何も書いていない時が左へ1度。必要な欄がそろうと、ちょうど水平
let ima = -1, saki = -1, v = 0, mawaru = false;
const oku = () => { N.style.transform = Math.abs(ima) < .002 ? 'none' : `rotate(${ima.toFixed(3)}deg)`; };
const katamuki = a => { saki = a; if (!URA.ugoki()) { ima = 0; oku(); return; } if (mawaru) return; mawaru = true; URA.ugokasu(dt => { v += ((saki - ima) * 60 - v * 12) * dt; ima += v * dt; oku(); if (Math.abs(saki - ima) < .002 && Math.abs(v) < .004) { ima = saki; v = 0; oku(); mawaru = false; return false; } }); };
if (!URA.ugoki()) ima = saki = 0; oku();

const utsusu = mukai(M, J);
// 欄の紙が、上の辺から起き上がって、中身の入った面になる
const okosu = (e, kara = -88) => { if (URA.ugoki() && e) e.animate([{ transform: `perspective(1400px) rotateX(${kara}deg)`, filter: 'brightness(.7)' }, { transform: 'none', filter: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.7,.1,1)' }); };
const hako = e => e.closest('.f-hako');

KS.fomu(F, {
  kawatta: s => {
    utsusu(); const t = s.atai, n = Math.min(1, s.nagasa / 40) * .52 + (t.name.trim() ? .2 : 0) + (t.email.trim() ? .28 : 0);
    katamuki(s.sorotta ? 0 : -1 + Math.min(.94, n));
    $$('.f-ran', F).forEach(r => { const e = $('input,textarea', r); r.toggleAttribute('data-kaita', !!e.value.trim()); });
  },
  haitta: u => { utsusu(); if (B && u.dokokara === 'bunrei') B.open = false; const h = hako(M); h.style.transformOrigin = '50% 0'; okosu(h); if (J) okosu(J, 88); },
  machigai: e => { const r = e.closest('.f-ran'); if (!r.hasAttribute('data-ng')) { r.setAttribute('data-ng', ''); okosu(hako(e), 180); } },
  naotta: e => { const r = e.closest('.f-ran'); if (r.hasAttribute('data-ng')) { r.removeAttribute('data-ng'); okosu(hako(e), 180); } },
  // 送っている間：送る札の中で、2色の升が返り続ける。紙は水平のまま待つ
  okurichuu: on => { const b = $('button[type=submit]', F); b.dataset.na = b.dataset.na || b.innerHTML; b.innerHTML = on ? '<span>送信しています</span><i class="masu" aria-hidden="true"></i>' : b.dataset.na; if (on) katamuki(0); },
  // 送れなかった時：紙が、書いている向きへ戻ってくる。書いた字はそのまま
  okurenai: () => katamuki(-1),
  okutta: () => {
    const D = $('#askDone'); D.hidden = false; katamuki(0); J.textContent = ''; URA.kaesu(K, 'ura');
    setTimeout(() => { F.hidden = true; D.focus({ preventScroll: true }); }, URA.ugoki() ? 620 : 0); S.scrollIntoView({ block: 'start', behavior: URA.ugoki() ? 'smooth' : 'auto' }); R.setAttribute('data-todoita', '');
    return false;
  },
});
// 文例を選んだら、書く欄へ戻る
if (B) B.addEventListener('click', e => { if (e.target.closest('[data-ask]')) setTimeout(() => M.scrollIntoView({ block: 'center', behavior: URA.ugoki() ? 'smooth' : 'auto' }), 60); });
