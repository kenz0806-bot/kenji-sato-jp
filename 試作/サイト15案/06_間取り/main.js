/* main.js — トップの進行。最初の画面（kabe.js・mune.js）、扉、道具、お問い合わせの欄 */
import { egakite, CE } from './kabe.js';
import { kumitate, kankyu, T } from './mune.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ne = document.documentElement;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, KS = window.KS, ugoki = () => !!KS && KS.ugoki(), SITE = 'https://www.kenji-sato.jp/';

// ---------------------------------------------------------------- 最初の画面
const top = $('#top'), cv = $('#ita'), hb = $('.h-b'), hc = $('.h-c'), iu = [$('.h-hi'), $('.h-mi')], ma = $('.ma'), TO = $$('.ma > .to');
let kaki = null, M = null, m = {}, t = 0, muki = 1, owari = false, raf = 0, zen = 0, osoi = 0, tame = 0;
const hiraku = kankyu(.3, .02, .1, 1);
/** できあがりの壁を、css で置いた四角から読む。画面の形が変わっても、同じ式で建つ */
function hakaru() {
  const o = top.getBoundingClientRect(), u = parseFloat(getComputedStyle($('.n-l', ma)).width) / (innerWidth < 900 ? 11 : 32), th = parseFloat(getComputedStyle($('.n1', ma), '::after').height), x = o.width / 2;
  const R = $$('.kb', ma).map(e => { const r = e.getBoundingClientRect(), hashira = e.matches('.p-l, .p-r'), q = { x0: r.left - o.left, y0: r.top - o.top, x1: r.right - o.left, y1: r.bottom - o.top + (hashira ? 30 * u : 0), hashira, kado: e.matches('.kado') }; q.hidari = (q.x0 + q.x1) / 2 < x; return q; });
  const naga = e => { const f = e.style.transform; e.style.transform = 'none'; const r = e.getBoundingClientRect(); e.style.transform = f; return { a: r.left - o.left, b: r.right - o.left, y: r.top - o.top + r.height / 2 }; }, b = naga($('.nb', hb)), I = iu.map(naga);
  const han = (b.b - b.a) / 2; m = { u: th / CE / 48, m0: th, x: (b.a + b.b) / 2, han, xe: han * .885 + 8 * (th / CE / 48), y: b.y, I, h: o.height, y0: R.find(r => r.hashira).y0 };
  M = kumitate(R, m.u, R.find(r => r.hashira).x1 - R.find(r => r.hashira).x0); kaki.awaseru();
}
function maku() {                                                                 // t 秒の画面
  const d = M.ita(t, m.x, m.xe), h = M.hodoke(t), tau = Math.max(0, t - T.hanasu), s0 = clamp((m.xe - 3 * m.u - 5 * m.u) / m.han, .5, 1);
  kaki.kaku(M.kabe(t, m.x, m.xe, m.y), m.m0, { x0: m.x - d, x1: m.x + d, y: m.y0, k: clamp((m.han * 1.7 - d) / (m.han * .8)) * (1 - h) });
  const s = tau ? 1 - (1 - s0) * Math.exp(-6.5 * tau) * Math.cos(8 * tau) : clamp((d - 5 * m.u) / m.han, .5, 1); hb.style.transform = hc.style.transform = `scaleX(${s.toFixed(4)})`; hb.style.transformOrigin = `${m.x - m.I0}px 50%`;
  const pad = 14 * m.u; iu[0].style.transform = `translateX(${(Math.max(0, m.x - d + pad - m.I[0].a) * (1 - h)).toFixed(2)}px)`; iu[1].style.transform = `translateX(${(Math.min(0, m.x + d - pad - m.I[1].b) * (1 - h)).toFixed(2)}px)`;
  TO.forEach((e, i) => { const k = (t - T.hanasu - .5 - i * .1) / .78; e.style.visibility = k > 0 ? 'visible' : 'hidden'; e.style.setProperty('--k', hiraku(clamp(k)).toFixed(4)); });
}
function oeru() { owari = true; muki = 1; t = T.owari; ne.classList.add('owari'); for (const e of [hb, hc, ...iu]) e.style.transform = ''; TO.forEach(e => e.removeAttribute('style')); }
function susumu(dt) {
  if (owari) return false;
  if (tame > 0) tame -= dt; else t += dt * (muki > 0 ? 1 : 1.9);
  if (muki < 0) { t -= dt * 1.9 * 2; if (t <= T.tsuku) { t = T.tsuku; muki = 1; tame = .1; } }
  if (t >= T.owari) { oeru(); return false; } maku(); return true;
}
function koma(n) {
  raf = 0; const dt = zen ? (n - zen) / 1000 : 1 / 60; zen = n; if (window.__manual || document.hidden) { zen = 0; if (!window.__manual) raf = requestAnimationFrame(koma); return; }
  osoi = dt > .08 ? osoi + (dt > .24 ? 2 : 1) : 0; if (osoi > 3 || scrollY > top.offsetHeight * .6) oeru();        // 描くのに時間のかかる機械では、できあがりの姿へ
  if (susumu(Math.min(dt, .05))) raf = requestAnimationFrame(koma); else zen = 0;
}
const okosu = () => { if (!raf && !window.__manual) raf = requestAnimationFrame(koma); };
/** 言葉を押すと、もう一度。途中で押しても、そこから戻る */
function mouichido() { if (!kaki || !ugoki()) return; if (owari) { owari = false; hakaru(); t = T.owari; ne.classList.remove('owari'); } muki = -1; tame = 0; osoi = 0; maku(); okosu(); }
function hajimeru() {
  if (!ugoki() || scrollY > 40 || location.hash || document.hidden || !(kaki = egakite(cv))) { kaki = kaki || egakite(cv); return oeru(); }
  try { hakaru(); maku(); okosu(); } catch (e) { oeru(); }
}
for (const e of [hb, hc]) e.addEventListener('click', mouichido);
addEventListener('resize', () => { if (!owari && kaki) oeru(); });
document.addEventListener('ks:ugoki', () => { if (!ugoki() && !owari) oeru(); });

// ---------------------------------------------------------------- 扉：壁が画面に入ると開き、戻ると閉まる
const SAKAI = $$('[data-sakai], [data-mune]');
if (ugoki() && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(L => { for (const x of L) x.target.toggleAttribute('data-aita', x.isIntersecting || x.boundingClientRect.top < 0); }, { rootMargin: '0px 0px -26% 0px' }); SAKAI.forEach(e => io.observe(e));
  document.addEventListener('ks:ugoki', () => { if (!ugoki()) { io.disconnect(); SAKAI.forEach(e => e.setAttribute('data-aita', '')); } });
} else SAKAI.forEach(e => e.setAttribute('data-aita', ''));

// ---------------------------------------------------------------- 道具：いまの分担を、間取り図で見る
const S = { nagare: 'kau', tan: { kau: [0, 0, 0, 0], shiwake: [0, 0], okane: [0, 0] }, mado: { kau: false, okane: false }, namae: ['Aさん', 'Bさん', 'Cさん', 'Dさん'], bun: '' };
const NAGARE = {
  kau: { na: '買う', shigoto: ['発注', '検収', '記帳', '支払'], moto: 'ipo-internal-control.html', dai: '上場準備の内部統制は、｜どこから始めるか', saki: 'contact.html#ask-ipo-controls',
    bun: ['発注、検収、支払、｜記帳を、｜それぞれ誰が行い、｜誰が承認しているかを｜確認します。', '組織図と｜職務権限表があれば、｜発注と検収の担当が｜記載どおりかを｜確かめます。'] },
  shiwake: { na: '仕訳', shigoto: ['起票', '承認'], moto: 'ipo-internal-control.html', dai: '上場準備の内部統制は、｜どこから始めるか', saki: 'contact.html#ask-jsox',
    bun: ['会計システムでは、｜利用者一覧で｜仕訳の起票と承認の｜両方の権限を持つ人を｜確かめます。'] },
  okane: { na: 'お金', shigoto: ['出納', '記帳'], moto: 'subsidiary-closing.html', dai: '子会社の決算と内部統制は、｜どこから確かめるか', saki: 'contact.html#ask-jsox',
    bun: ['起票と承認、｜現金預金の出納と｜記帳の2組を、｜同じ人が｜兼ねていないかを｜確認します。'] },
};
const MADO = '人数が足りず｜分けられない会社では、｜代わりの統制を置きます。｜例えば、｜預金の入出金明細と｜帳簿を、｜担当者以外の人又は｜親会社が｜毎月照合します。';
const nb = s => s.split('｜').map(x => `<span class="nb">${x}</span>`).join(''), hira = s => s.replaceAll('｜', '');
const heyas = $('.g-heyas'), gna = $('#g-na'), hyo = $('#g-hyo'), gmado = $('.g-mado'), live = $('#g-live'), KAZU = ['', 'ワンルーム', '二部屋', '三部屋', '四部屋'];
const tan = () => S.tan[S.nagare], namae = p => (S.namae[p] || '').trim() || 'ABCD'[p] + 'さん';
const bunten = () => { const G = []; tan().forEach((p, i, A) => { if (i && p === A[i - 1]) G[G.length - 1].push(i); else G.push([i]); }); return G; };
const madoNoHeya = () => { const g = bunten().find(g => g.length > 1); return S.mado[S.nagare] && g ? g[g.length - 1] : -1; }, yobina = () => KAZU[bunten().length] + (madoNoHeya() >= 0 ? '、窓ひとつ' : '');
function tsugi(i) { const A = tan(); if (i === A.length - 1) return '−'; if (A[i + 1] !== A[i]) return namae(A[i + 1]); const w = madoNoHeya(); return w >= 0 && bunten().some(g => g.includes(i) && g.includes(w)) ? '担当者以外の人' : '同じ人'; }
function kaeru(i, hou = 1) {                                                      // その部屋の担当を、次の人へ
  const A = tan(), L = [...new Set(A)].sort((a, b) => a - b); for (let p = 0; p < A.length; p++) if (!L.includes(p)) { L.push(p); break; }
  A[i] = L[(L.indexOf(A[i]) + hou + L.length) % L.length]; egaku();
}
function egaku(hajime) {                                                          // 部屋・壁・呼び名・表・確かめる所
  const n = NAGARE[S.nagare], A = tan();
  if (heyas.dataset.n !== S.nagare) {
    heyas.dataset.n = S.nagare; heyas.replaceChildren(...A.flatMap((_, i) => {
      const h = document.createElement('div'), k = document.createElement('i'); h.className = 'g-heya'; h.innerHTML = '<b></b><button type="button"></button><i class="g-hi" aria-hidden="true"></i>'; h.firstChild.textContent = n.shigoto[i]; h.children[1].addEventListener('click', () => kaeru(i));
      k.className = 'g-kabe'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = '<i class="kb"></i><i class="kb"></i><span class="to"><i></i><i></i><i></i><i></i></span>'; return i ? [k, h] : [h];
    }));
    hyo.replaceChildren(...A.map((_, i) => { const r = document.createElement('tr'); r.innerHTML = '<th scope="row"></th><td><input type="text" maxlength="12" autocomplete="off"></td><td></td>'; r.children[0].textContent = n.shigoto[i]; const f = $('input', r); f.addEventListener('input', () => { S.namae[tan()[i]] = f.value; egaku(); }); return r; }));
    $$('.g-nagare button').forEach(b => { const s = b.dataset.n === S.nagare; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; });
  }
  const G = bunten(), w = madoNoHeya(), y = yobina(), aru = G.some(g => g.length > 1);
  $$('.g-heya', heyas).forEach((h, i) => { h.toggleAttribute('data-hitori', G.some(g => g.length === 1 && g[0] === i)); h.toggleAttribute('data-mado', i === w); const b = h.children[1]; b.textContent = namae(A[i]); b.setAttribute('aria-label', `${n.shigoto[i]}の担当　${namae(A[i])}`); });
  $$('.g-kabe', heyas).forEach((k, i) => k.toggleAttribute('data-ari', A[i] !== A[i + 1]));
  [...hyo.children].forEach((r, i) => { const f = $('input', r); if (document.activeElement !== f) f.value = S.namae[A[i]] ?? ''; f.setAttribute('aria-label', n.shigoto[i] + 'の担当の名前'); r.children[2].textContent = tsugi(i); });
  gna.innerHTML = nb(y.replace('、', '、｜')); gmado.hidden = !aru || S.nagare === 'shiwake'; gmado.setAttribute('aria-pressed', w >= 0); gmado.textContent = w >= 0 ? '窓をはずす' : '窓（確かめる人）をつける';
  $('#g-tashika').innerHTML = [...(w >= 0 ? [MADO] : []), ...n.bun].map(b => `<p>${nb(b)}</p>`).join('') + `<a class="sen" href="${w >= 0 ? 'subsidiary-closing.html' : n.moto}"><span>${nb(w >= 0 ? NAGARE.okane.dai : n.dai)}</span></a>`;
  $('.g-soudan').href = n.saki; if (!hajime) live.textContent = `${y}。${A.map((p, i) => `${n.shigoto[i]}は${namae(p)}`).join('、')}。`;
}
$$('.g-nagare button').forEach((b, i, A) => {
  b.addEventListener('click', () => { S.nagare = b.dataset.n; egaku(); });
  b.addEventListener('keydown', e => { const v = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!v) return; e.preventDefault(); const x = A[(i + v + A.length) % A.length]; x.focus(); x.click(); });
});
heyas.addEventListener('keydown', e => { const L = $$('.g-heya button', heyas), i = L.indexOf(document.activeElement), v = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (i < 0 || !v) return; e.preventDefault(); L[(i + v + L.length) % L.length].focus(); });
gmado.addEventListener('click', () => { S.mado[S.nagare] = !(madoNoHeya() >= 0); egaku(); });
$('.g-utsusu').addEventListener('click', async () => {
  const n = NAGARE[S.nagare], A = tan(), s = $('.g-utsushita'), bun = [`いまの分担（${n.na}）　${yobina()}`, ...A.map((p, i) => `${n.shigoto[i]}：${namae(p)}　次に確かめる人：${tsugi(i)}`), '', ...(madoNoHeya() >= 0 ? [MADO] : []), ...n.bun, SITE + n.moto].map(hira).join('\n');
  try { await navigator.clipboard.writeText(bun); s.textContent = '写しました。'; } catch { const x = $('.g-moji'); x.hidden = false; x.value = bun; x.focus(); x.select(); s.textContent = '選択しました。写してお使いください。'; }
});

// ---------------------------------------------------------------- お問い合わせ：書いた長さだけ、板のあいだが開く
const q = $('#q'), qma = $('.q-ma'), haka = $('.q-haka');
function aki() { haka.textContent = q.value; const n = q.value ? haka.offsetWidth : 0, hako = qma.parentElement.clientWidth, w = parseFloat(getComputedStyle($('.q-l')).width) || 12, moto = hako * (innerWidth < 900 ? .72 : .5); qma.style.setProperty('--aki', Math.round(clamp(n + w * 2 + (innerWidth < 900 ? 44 : 96), moto, hako)) + 'px'); }
q.addEventListener('input', () => { S.bun = q.value; aki(); }); addEventListener('resize', aki);
$('#hitokoto').addEventListener('submit', e => { e.preventDefault(); if (q.value.trim()) $('#t-toi').focus(); });

function start(data) {
  try { if (data && data.S) { Object.assign(S, data.S); q.value = S.bun || ''; } } catch { /* 前の控えが読めなければ、初めの形で */ }
  egaku(true); aki(); const F = document.fonts ? document.fonts.ready : Promise.resolve(); let hajimeta = false, go = () => { if (hajimeta) return; hajimeta = true; m.I0 = hb.offsetLeft; hajimeru(); aki(); window.__ready = true; };
  F.then(go); setTimeout(go, 900);
}
window.__tick = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) if (!owari && kaki && M) susumu(dt); }; window.__ma = { get t() { return t; }, mouichido };
window.claude?.hot?.snapshot?.(() => ({ S })); if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
