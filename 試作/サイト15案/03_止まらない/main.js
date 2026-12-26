/* トップの動き。時計は1本だけ。赤い人は、いつも1人。人が席を離れているあいだは、画面のどこも動かない */
import { maku, sugata, sen, ATAMA } from './glyphs.js';
const d = document, h = d.documentElement, KS = window.KS, C = h.classList, NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t, han = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const svg = (k, vb) => { const s = d.createElementNS(NS, 'svg'), p = d.createElementNS(NS, 'path'); s.setAttribute('class', k); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); if (vb) s.setAttribute('viewBox', vb); s.append(p); return [s, p]; };
const ugoku = () => KS.ugoki() && !matchMedia('(forced-colors:active)').matches;

/* ── 時計 ── */
let iku = 0, maeno = 0; const shigoto = [];                                     // それぞれ f(秒) が true を返すあいだ、時計は回る
const susumu = dt => { let m = false; for (const f of shigoto) if (f(dt)) m = true; return m; };
const koma = n => { iku = 0; const dt = Math.min(.05, Math.max(0, (n - maeno) / 1000)); maeno = n; if (!d.hidden && susumu(dt)) iku = requestAnimationFrame(koma); };
const mawasu = () => { if (iku || window.__manual || d.hidden) return; maeno = performance.now(); iku = requestAnimationFrame(koma); };
window.__tick = (dt = 1 / 60, n = 1) => { cancelAnimationFrame(iku); iku = 0; for (let i = 0; i < n; i++) susumu(dt); };
d.addEventListener('visibilitychange', () => { if (!d.hidden) mawasu(); });

/* ── 最初の画面：字に乗っている人が、ひとつ跳ねて座り直す ── */
const ba = $('.hajime'), kao = $('.h-kao'), yami = $('.yami'), ko = $('.ko'), ya = $('.ya', kao), shi = $$('.shi rect', kao), moto = shi.map(r => ['x', 'y', 'width', 'height'].map(k => r.getAttribute(k)));
let M = null, t = 0, naniga = '', hito = null, nami = null;
const waku = (r, q) => { r.setAttribute('x', q[0].toFixed(1)); r.setAttribute('y', q[1].toFixed(1)); r.setAttribute('width', (q[2] - q[0]).toFixed(1)); r.setAttribute('height', (q[3] - q[1]).toFixed(1)); };
function hakaru() {
  const Z = kao.offsetWidth, cy = kao.offsetTop, W = ba.clientWidth;
  M = maku({ W, Z, cx: kao.offsetLeft, cy, G: cy + .949 * Z, ten: 6 });
}
/* 書き出しを、動いているあいだだけ1字ずつ重ねる（元の文はそのまま残し、色だけ消す） */
function kasaneru() {
  const o = d.createElement('span'), r = d.createRange(), R = ko.getBoundingClientRect(), X = ba.getBoundingClientRect().left, em = parseFloat(getComputedStyle(ko).fontSize), L = [];
  o.className = 'nami'; o.setAttribute('aria-hidden', 'true');
  for (const nb of $$('.nb', ko)) { const x = nb.firstChild; for (let i = 0; i < x.length; i++) { r.setStart(x, i); r.setEnd(x, i + 1); const b = r.getBoundingClientRect(), e = d.createElement('i'); e.textContent = x.data[i]; o.append(e); L.push({ e, x: b.left, y: b.top, m: (b.left + b.right) / 2 - X, n: Math.round((b.top - R.top) / em / 1.2) }); } }
  ko.append(o); L.map(l => { r.selectNodeContents(l.e); const b = r.getBoundingClientRect(); return [b.left, b.top]; }).forEach((p, i) => { L[i].x -= p[0]; L[i].y -= p[1]; });
  C.add('wakete'); return { o, L, em };
}
function kaku(E) {
  hito[1].setAttribute('d', E.d); shi.forEach((r, i) => waku(r, E.shita[i]));
  yami.style.transform = `translateX(${E.kabe.toFixed(1)}px)`;
  for (const l of nami.L) l.e.style.transform = `translate(${l.x.toFixed(2)}px,${(l.y + E.moji(l.m, l.n) * nami.em).toFixed(2)}px)`;
}
/* 黒い面は、大きな字の後ろだけ */
function men() { const r = kao.getBoundingClientRect(); yami.style.clipPath = `inset(${Math.max(0, r.top - 12)}px 0 ${Math.max(0, innerHeight - r.bottom - 6)}px 0)`; }
function hajimeru(nani) {
  if (!ugoku()) return owaru(); if (naniga) owaru();
  hakaru(); men(); hito = svg('hashiru'); ba.append(hito[0]); nami = kasaneru(); naniga = nani; t = 0;
  C.remove('mae', 'inai'); C.add(nani); kaku((nani === 'hane' ? M.haneru : M)(0)); mawasu();
}
function owaru() {
  C.remove('mae', 'inai', 'kuru', 'hane', 'wakete'); if (hito) hito[0].remove(); if (nami) nami.o.remove(); hito = nami = null; naniga = ''; yami.style.transform = '';
  shi.forEach((r, i) => ['x', 'y', 'width', 'height'].forEach((k, j) => r.setAttribute(k, moto[i][j])));
}
shigoto.push(dt => { if (!naniga) return false; t += dt; const E = (naniga === 'hane' ? M.haneru : M)(t); if (E.iru) { owaru(); return false; } kaku(E); return true; });
/* 長く押すと、人が席を離れて脇に立ち、字も画面も止まる。離すと、同じ人が席へ戻る。短く押すと、跳ねる */
let oshi = 0, px = 0, py = 0, fureta = false;
const hanareru = () => { oshi = 0; owaru(); men(); C.add('mae', 'inai'); };
const hanasu = () => { if (oshi) { clearTimeout(oshi); oshi = 0; if (fureta) hajimeru('hane'); } else if (C.contains('inai')) hajimeru('kuru'); fureta = false; };
kao.addEventListener('pointerdown', e => { if (e.button || !ugoku() || naniga === 'kuru' || scrollY > innerHeight * .5) return; px = e.clientX; py = e.clientY; fureta = true; clearTimeout(oshi); oshi = setTimeout(hanareru, 260); });
addEventListener('pointermove', e => { if (oshi && Math.hypot(e.clientX - px, e.clientY - py) > 12) { clearTimeout(oshi); oshi = 0; fureta = false; } }, { passive: true });
addEventListener('pointerup', hanasu); addEventListener('blur', () => { fureta = false; hanasu(); });
addEventListener('pointercancel', () => { fureta = false; hanasu(); });
kao.addEventListener('contextmenu', e => { if (e.pointerType !== 'mouse' || C.contains('inai')) e.preventDefault(); });
/* 途中で送ったり、キーを押したら、最後の姿へ */
const tobasu = () => { if (naniga || C.contains('mae')) { clearTimeout(oshi); oshi = 0; owaru(); } };
addEventListener('scroll', () => { if (scrollY > 24) tobasu(); }, { passive: true }); d.addEventListener('keydown', e => { if (!/^(Shift|Control|Alt|Meta)$/.test(e.key)) tobasu(); });
addEventListener('resize', () => { if (naniga) owaru(); }); addEventListener('pageshow', e => { if (e.persisted) owaru(); });

/* ── 業務の壁：左に立つ人のところへ、次の字が下から来る。節の境目で、一気に替わる ── */
const tabi = $('.tabibito'), [tSvg, tHito] = svg('', '0 0 1000 1000'), GI = $$('.gi').map(el => ({ el, ji: $('.gi-ji', el), k: el.dataset.ji }));
const KAKU = GI.map(g => { const s = svg('tj', '0 0 1000 1000')[0]; s.replaceChildren($('.j-kaku', g.ji).cloneNode(true)); tabi.append(s); return s; });      // 人のとなりの、ほかの画
let ima = -1, maeji = 0, utsuri = 1; tabi.append(tSvg);
function semaiTokoro() {                                                        // 狭い画面：いま見ている字に、左から人が来る。通りすぎた字の人は、黒くなって残る
  let i = -1; const V = innerHeight; GI.forEach((g, k) => { const r = g.ji.getBoundingClientRect(); if (r.top + r.height * .5 < V * .88) i = k; });
  GI.forEach((g, k) => { g.el.classList.toggle('tatta', k <= i); g.el.classList.toggle('satta', k < i); g.el.classList.toggle('ima', k === i); });
}
function nanban() { const T = tabi.getBoundingClientRect().top, H = tabi.offsetHeight; let i = 0; GI.forEach((g, k) => { if (k && g.ji.getBoundingClientRect().top - T < H * .5) i = k; }); return i; }
function hitoKaku() {                                                           // 前の字の人から、いまの字の人へ
  const a = GI[maeji].k, b = GI[ima].k, A = ATAMA[a], B = ATAMA[b], e = utsuri * utsuri * (3 - 2 * utsuri), s = Math.sin(e * Math.PI);
  tHito.setAttribute('d', sen(sugata(.25 * s, a, b, e), { x: lerp(A[0], B[0], e), y: lerp(A[1], B[1], e) - 24 * s, k: 1 }));
}
shigoto.push(dt => {
  if (!C.contains('aruku')) return false; if (innerWidth < 760) { semaiTokoro(); return false; }
  const b = tabi.getBoundingClientRect(); if (b.bottom < -innerHeight || b.top > innerHeight * 2) return false;
  const i = nanban();
  if (i !== ima) { utsuri = ima < 0 ? 1 : 0; maeji = ima < 0 ? i : ima; ima = i; KAKU.forEach((s, k) => { s.classList.toggle('ima', k === i); s.classList.toggle('sumi', k < i); }); hitoKaku(); }
  if (utsuri === 1) return false; utsuri = Math.min(1, utsuri + dt / .3); hitoKaku(); return utsuri < 1;
});

/* ── お問い合わせの1行：書いた字の終わりに、人が立つ ── */
const ran = $('.k-ran'), q = $('#q'), [qSvg, qHito] = svg('matsu-hito', '0 0 400 1000'), mono = d.createElement('span');
let qx = 0, qm = 0, qp = 0; mono.className = 'k-haba'; mono.setAttribute('aria-hidden', 'true'); ran.append(mono, qSvg);
const qKaku = s => { qHito.setAttribute('d', sen(sugata(.4 * s), { x: 310, y: 49 - 22 * s, k: 1, r: 5 * s, gy: 920 })); qSvg.style.transform = `translateX(${qx.toFixed(1)}px)`; };
function qIku(suguni) { mono.textContent = q.value; const w = mono.offsetWidth, k = qSvg.getBoundingClientRect().width || 20; qm = q.offsetLeft + (w ? Math.min(w + k * .25, q.offsetWidth - k * 1.05) : 0); q.style.paddingLeft = w ? 0 : ''; if (suguni || !ugoku()) { qx = qm; qKaku(0); } else mawasu(); }
shigoto.push(dt => { const u = qm - qx; if (Math.abs(u) < .3) { if (qp) { qx = qm; qp = 0; qKaku(0); } return false; } const v = u * Math.min(1, dt * 13); qx += v; qp += Math.abs(v) / (qSvg.clientWidth || 20) * 2.6 + .05; qKaku(Math.abs(Math.sin(qp)) * Math.min(1, Math.abs(u) / 8)); return true; });
q.addEventListener('input', () => qIku()); $('form.k-ran').addEventListener('submit', e => { e.preventDefault(); $('.k-iku .fuda').click(); });

/* 頭の「お問い合わせ」は、同じ札が画面にあるあいだは引っこむ */
new IntersectionObserver(E => C.toggle('kiiteru', E[E.length - 1].isIntersecting), { rootMargin: '-45% 0px -20% 0px' }).observe($('#contact'));

/* ── 動かす／動かさない ── */
function kirikae() {
  const on = ugoku(); C.toggle('aruku', on); if (!on) { owaru(); GI.forEach(g => g.el.classList.remove('tatta', 'satta')); } else { susumu(0); mawasu(); }
}
addEventListener('scroll', mawasu, { passive: true }); addEventListener('resize', () => { qIku(true); mawasu(); }); d.addEventListener('ks:ugoki', kirikae);
kirikae(); qIku(true); if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => qIku(true));
/* 字の場所を測るので、書体が届いてから跳ねる。1.2秒で届かなければ、そのまま */
if (ugoku() && !location.hash && scrollY < 24) {
  const todoita = d.fonts && d.fonts.load ? d.fonts.load('900 1em "Noto Sans JP"', ko.textContent).catch(() => {}) : 0;
  Promise.race([todoita, new Promise(r => setTimeout(r, 1200, 'osoi'))]).then(k => { if (k !== 'osoi') setTimeout(() => { if (scrollY < 24 && !naniga && !oshi && !C.contains('mae')) hajimeru('hane'); }, 260); });
}
window.__ready = true;
window.__san = { maku: () => M, iu: () => ({ naniga, t }), kuru: () => hajimeru('kuru'), hane: () => hajimeru('hane') };
