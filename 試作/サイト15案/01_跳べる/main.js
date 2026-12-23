// トップの動き。沈んだ深さと、跳んだ高さは、いつも同じ長さ
import { Ami, Noru, G, sokudo, egaku } from './net.js';
import { butai, TAKE, ATSU } from './solids.js';

const d = document, root = d.documentElement, $ = (s, o = d) => o.querySelector(s), $$ = (s, o = d) => [...o.querySelectorAll(s)];
const KS = window.KS || { ugoki: () => !matchMedia('(prefers-reduced-motion: reduce)').matches }, yuke = () => KS.ugoki();
const hasami = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mazeru = (a, b, t) => a + (b - a) * t, nameraka = t => (t = hasami(t)) * t * (3 - 2 * t), shizuka = t => 1 - Math.pow(1 - hasami(t), 3);
const TATE = matchMedia('(max-width:700px),(max-aspect-ratio:1/1)'), semai = () => root.clientWidth <= 700, tate = () => TATE.matches, takai = () => window.innerHeight, DO = Math.PI / 180;
const kazu = s => parseFloat(getComputedStyle(root).getPropertyValue(s)) || 0;

/* ─────────── 1コマずつの仕事は、ここに1本だけ ─────────── */
const shigoto = new Set(); let koma = 0, mae = 0;
function mawasu(t) { koma = 0; if (d.hidden || window.__manual) return; const dt = mae ? Math.min(.05, (t - mae) / 1000) : 1 / 60; susumeru(dt, mae ? t - mae : 0); mae = t; if (shigoto.size) koma = requestAnimationFrame(mawasu); else mae = 0; }
function susumeru(dt, ms) { for (const f of [...shigoto]) if (f(dt, ms) === false) shigoto.delete(f); }
function hataraku(f) { shigoto.add(f); if (!koma && !window.__manual) koma = requestAnimationFrame(mawasu); }
d.addEventListener('visibilitychange', () => { if (!d.hidden && shigoto.size && !koma) { mae = 0; koma = requestAnimationFrame(mawasu); } });
let egakuka = true;                                                // 手で進めるときは、最後の1コマだけ描く
window.__tick = (dt, n = 1) => { for (let i = 0; i < n; i++) { egakuka = i === n - 1 || shigoto.size > 0 && i % 60 === 59; susumeru(dt || 1 / 60, 0); } egakuka = true; if (sora) sora.kaku(); };

/* ─────────── 上の式と番地、下の見出し ─────────── */
const shiki = (() => {
  const f1 = $('#f1'), f2 = $('#f2'), ref = $('#ref'), exp = $('.exp'); let ima = null, hou = null, t = 0;
  function dasu(n) { f2.textContent = hou.slice(0, n); }
  function utsu(dt) { t += dt * 46; dasu(Math.floor(t)); if (t >= hou.length) { exp.classList.remove('utsu'); return false; } }
  return {
    kaeru(a, b, r) { const k = a + b; if (r && ref) ref.textContent = r; if (k === ima || !f1) return; const hajime = ima === null; ima = k; f1.textContent = a; hou = b; t = 0; if (hajime || !yuke() || !b) { dasu(1e3); exp.classList.remove('utsu'); return; } dasu(0); exp.classList.add('utsu'); hataraku(utsu); },
    kaku(b) { hou = b; ima = null; f2.textContent = b; },
  };
})();
const moshi = s => ['=IF(佐藤健司,', '"' + s + '")'];
const basho = (() => {
  const kd = $$('[data-f],[data-n],#contact').map(e => ({ e, s: e.closest('section') || e })), tabs = $$('.tb-oya a[data-s]'); let mae = null;
  return () => {
    const y = takai() * .46; let a = kd[0]; for (const k of kd) { const r = k.e.getBoundingClientRect(); if (r.top <= y && r.bottom > 0) a = k; } if (a.e === mae) return; mae = a.e;
    const f = a.e.dataset.f, n = a.e.dataset.n, h = a.e.dataset.ref || a.s.dataset.ref || (window.TOBU && TOBU.banchi && $('h2,h3', a.e) ? TOBU.banchi($('h2,h3', a.e)) : '');
    if (a.e.id === 'contact') otoiawase.shiki(); else shiki.kaeru(...(f ? moshi(f) : ['=' + n, '']), h);
    for (const t of tabs) if (t.dataset.s.split(' ').includes(a.s.id)) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
  };
})();

/* ─────────── 最初の1枚：会社が網に落ちて、同じだけ跳ぶ ─────────── */
const sora = (() => {
  const canvas = $('#sky'), sorE = $('#sora'), bot = $('#kaisha'), dai = $('.dai'), shita = $('.shita'), who = $('.who'); if (!canvas) return null;
  let B = null, ami, kai = [], W, H, u, q, han, xc, sx, sy, T, jikan = 0, hajimari = true, m = 0, mm = 0, mieru = true, yubi = null, osoi = 0, shitaDe = false;
  const FU = 11 * DO, S = 1.5, FUKASA = 6;                         // 見おろす角、重みの沈み、幕開けで沈む深さ（＝跳ぶ高さ）
  function hiroge() {
    W = root.clientWidth; H = canvas.clientHeight || takai(); const r = bot.getBoundingClientRect(), y = r.top + scrollY; if (!r.width) return; u = r.width / 17.6; sx = r.left + r.width / 2; const yn = y + r.height - S * u;
    const h2 = tate() ? { w: 30, d: 20, m: .5 } : { w: 40, d: 20, m: .5 }; xc = tate() ? (sx - W / 2) / u : (sx - W / 2) / u;
    q = q || Math.min(2, devicePixelRatio || 1);
    if (!B || !han || han.w !== h2.w) { if (B && han.w !== h2.w) { osamaru(); return; } han = h2; ami = new Ami(han.w, han.d, han.m); try { B = B || butai(canvas, han); } catch (e) { console.error(e); B = null; } if (!B) return; kai = B.ji.map((j, i) => new Noru({ s: S, i, x: xc + j.x, z: 0, hw: j.hw, hd: ATSU / 2, vy: 0, ro: 0, rv: 0 })); ami.oshi = kai; moji(); }
    kai.forEach((k, i) => { k.x = xc + B.ji[i].x; }); T = [xc, TAKE / 2 - S, 0]; sy = yn - T[1] * u * Math.cos(FU); B.hiroge(W, H, q);
  }
  /* シートの上の数字。どれも、このサイトに出てくる数 */
  function moji() {
    const c = d.createElement('canvas'), k = 48; c.width = han.w * k; c.height = han.d * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '500 ' + k * .47 + 'px "IBM Plex Mono",monospace'; x.textAlign = 'right'; x.textBaseline = 'middle';
    const kz = '40449 2027 30 60 9 22 45 3 6 12 2026 4 31 24 17 80 64 13 21 44 51 28 41 8 90 14'.split(' '); let i = 0, s = 11; for (let n = 0; n < 200 && i < kz.length; n++) { s = (s * 73 + 41) % 1009; const cx = s % (han.w / 2.5), cz = (s * 7) % han.d; x.fillText(kz[i], (cx + 1) * 2.5 * k - k * .3, (cz + .54) * k); i++; }
    B.moji(c);
  }
  function osamaru() { for (const k of kai) { k.y = -S; k.v = 0; k.on = true; k.jou = 'yasumi'; k.ro = k.rv = 0; } ami.shizumeru(120); ami.men(B.H); hajimari = false; jikan = 9; }
  function otosu() { ami.h.fill(0); ami.v.fill(0); jikan = 0; hajimari = true; kai.forEach((k, i) => { k.otosu(7 + i * .5); k.hazumu = FUKASA; k.ro = k.rv = 0; }); hataraku(ippo); }
  function ippo(dt, ms) {
    if (!B || !root.classList.contains('tatsu')) return false; jikan += dt; let ugoku = hajimari;
    if (ms) { osoi = ms > 24 ? osoi + 1 : Math.max(0, osoi - 1); if (osoi > 14) { osoi = 0; if (q > 1) { q = Math.max(1, q * .75); B.hiroge(W, H, q); } else if (ms > 50) { root.classList.remove('tatsu'); return false; } } }
    for (const k of kai) {
      if (k.susumu(dt)) ugoku = true; k.vy = k.v;
      const ko = k.on ? Math.atan((ami.takasa(k.x + k.hw, 0) - ami.takasa(k.x - k.hw, 0)) / (k.hw * 2)) * .55 : 0; k.rv += ((ko - k.ro) * 260 - k.rv * 17) * dt; k.ro += k.rv * dt;
      const ho = k.jou === 'kuu' ? 1 + hasami(Math.abs(k.v) * .0016, 0, .05) : 1 - hasami(-k.y - S, 0, 6) * .007; k.no = mazeru(k.no || 1, ho, Math.min(1, dt * 26));
    }
    if (ami.susumu(dt) > .06) ugoku = true;
    if (Math.abs(m - mm) > .0004) { mm += (m - mm) * Math.min(1, dt * 14); ugoku = true; } else mm = m;
    if (hajimari && jikan >= 2.2) hajimari = false;
    if (yubi) ugoku = true; if (egakuka) { ami.men(B.H); egaku1(true); } return ugoku && mieru;
  }
  /* 文字の置いてある所。はじめはシートのマス目に合わせて、きっちり空ける */
  function aketoku(a) {
    const ana = []; for (const e of [dai, shita]) { const r = e.getBoundingClientRect(); let x0 = r.left - 8, x1 = r.right + 8, y0 = r.top - 6, y1 = r.bottom + 6; if (e === shita) { x0 = -9; x1 = W + 9; }
      if (a < 1) { const s = u * 48 / (48 + T[1]), gx = sx - xc * s + ((han.w / 2) % 2.5) * s, w = 2.5 * s, k = 1 - a; const f = (v, o, w, n) => mazeru(v, o + n((v - o) / w) * w, k); x0 = f(x0, gx, w, Math.floor); x1 = f(x1, gx, w, Math.ceil); y0 = f(y0, sy, s, Math.floor); y1 = f(y1, sy, s, Math.ceil); }
      ana.push((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2); }
    return ana;
  }
  function egaku1(h) {
    const a = hajimari ? nameraka((jikan - .42) / .92) : 1, ne = hajimari ? 1 - nameraka((jikan - .92) / .56) : 0, p = nameraka(mm), fu = mazeru(mazeru(90 * DO, FU, a), -25 * DO, p);
    const sup = TAKE / 2 * Math.cos(ne * Math.PI / 2) + ATSU / 2 * Math.sin(ne * Math.PI / 2), y = (kai[0].y + kai[1].y) / 2, uu = mazeru(u, u * (tate() ? 1.1 : 1.24), p);
    B.kaku({ u: uu, sx: mazeru(sx, W * (tate() ? .5 : .56), p), sy: mazeru(sy, H * (tate() ? .30 : .31), p), T, fu, D: 48, h, B: [xc, y, 0], neru: ne,
      kai: kai.map((k, i) => ({ x: xc, y: k.y + sup, z: 0, ro: k.ro, ne: ne * Math.PI / 2, yaw: -.21 * (1 - ne) * (1 - p * .4), no: k.no || 1 })),
      futo: [mazeru(1, 1.1, a), mazeru(1, 1.2, a)], koi: [mazeru(.24, .72, a), mazeru(.24, .4, a), .46 * a], kazu: .8 * (1 - nameraka((jikan - .5) / .5)) * (hajimari ? 1 : 0), fuchi: 3 * hasami((a - .62) / .3), waku: hasami((a - .62) / .3), zen: 1, soto: hajimari ? .48 * (1 - nameraka((jikan - .45) / .5)) : 0, oku: a, kage: .3, utsu: 1, yawa: 1 + 40 * hasami(a * 6), ana: hajimari ? aketoku(a) : [] });
  }
  /* 押すと指についてくる。離すと、沈んだだけ跳ぶ */
  const OSU = 3;
  function oshi(e) { if (!yuke() || !B || hajimari) return; yubi = { t: 0 }; if (bot.setPointerCapture && e.pointerId !== undefined) bot.setPointerCapture(e.pointerId); const px = e.clientX || sx; for (const b of kai) if (b.jou !== 'kuu') b.osu(OSU * (1 - .22 * hasami(Math.abs(px - (sx + (b.x - xc) * u)) / (9 * u)))); hataraku(ippo); }
  function hanasu() { if (!yubi) return; yubi = null; for (const b of kai) if (b.jou === 'osu') b.hanasu(OSU); hataraku(ippo); }
  bot.addEventListener('pointerdown', e => { if (!e.button) oshi(e); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) bot.addEventListener(n, hanasu); bot.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); oshi({}); } }); bot.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hanasu(); }); bot.addEventListener('contextmenu', e => e.preventDefault());
  /* 触れた言葉の、ちょうど上の網がくぼむ。網の上を指で通っても、少しくぼむ */
  const kubo = { x: 0, z: 5, r: 2, f: 0 }; function kubomu(x, z, f) { if (!B || !yuke() || hajimari) return; kubo.x = hasami(x, -han.w / 2 + 2, han.w / 2 - 2); kubo.z = hasami(z, -han.d / 2 + 2, han.d / 2 - 2); kubo.f = f; ami.yubi = [kubo]; hataraku(ippo); }
  $$('.lead a').forEach(a => { const on = () => { const r = a.getBoundingClientRect(); kubomu((r.left + r.width / 2 - W / 2) / u / 1.16, 6, 760); }, off = () => kubomu(kubo.x, kubo.z, 0); a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); });
  if (matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => { if (m > .02 || !B || e.target.closest('a')) return; const g = B.jimen(e.clientX, e.clientY); if (g && Math.abs(g[0]) < han.w / 2 && Math.abs(g[1]) < han.d / 2) kubomu(g[0], g[1], 420); else if (kubo.f) kubomu(kubo.x, kubo.z, 0); });
  function okuru() {
    const y = scrollY, h = takai(); m = hasami((y - h * .06) / (h * .8)); const k = hasami(1 - y / (h * .34)); for (const e of [shita, dai]) { e.style.opacity = k === 1 ? '' : k; e.style.visibility = k ? '' : 'hidden'; }
    if (m > .9 && !shitaDe && B && !hajimari && yuke()) { shitaDe = true; kai.forEach(b => b.hanasu(OSU)); } if (m < .3) shitaDe = false;
    if (m !== mm && B) hataraku(ippo);
  }
  if (window.IntersectionObserver) new IntersectionObserver(l => { mieru = l[l.length - 1].isIntersecting; if (mieru && B) hataraku(ippo); }).observe(sorE);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('tatsu'); });
  return {
    hajimeru() { hiroge(); if (!B) { root.classList.remove('tatsu'); return; } okuru(); if (scrollY > takai() * .3) { mm = m; osamaru(); hataraku(ippo); } else otosu(); },
    okuru, hiroge() { if (!B) return; hiroge(); if (!hajimari) { mm = m; hataraku(ippo); } }, tomeru() { if (yuke()) { root.classList.add('tatsu'); hiroge(); if (B) { osamaru(); egaku1(true); } } else root.classList.remove('tatsu'); },
    kaku() { if (B && root.classList.contains('tatsu')) { ami.men(B.H); egaku1(true); } },
    get B() { return B; }, get kai() { return kai; }, get ami() { return ami; }, get jikan() { return jikan; },
  };
})();

/* ─────────── 網に乗るマス：「いま」が沈んだ分だけ、「目指す状態」が上にある ─────────── */
class Nose {
  constructor(oya, hako, ue) {
    Object.assign(this, { oya, hako, ue }); const c = this.c = d.createElement('canvas'); c.className = 'ami2'; c.setAttribute('aria-hidden', 'true'); oya.appendChild(c); this.x = c.getContext('2d'); this.fuka = 3; this.mieru = false; this.sumi = false; this.ima = this.koma.bind(this);
    this.b = new Noru({ s: 3, z: 0, hd: 1.1, vy: 0 }); this.b.y = -3; this.hakaru();
    hako.addEventListener('pointerdown', e => { if (e.button || !yuke() || e.target.closest('input')) return; this.osu = 1; hataraku(this.ima); this.b.osu(6); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) hako.addEventListener(n, () => { if (this.osu) { this.osu = 0; this.b.hanasu(Math.max(4, -this.b.y)); this.tobasu = true; hataraku(this.ima); } });
    new IntersectionObserver(l => { const e = l[l.length - 1]; this.mieru = e.isIntersecting; if (this.mieru) hataraku(this.ima); }).observe(c);
  }
  hakaru() {
    const { oya, hako, c } = this; hako.style.transform = ''; const p = oya.getBoundingClientRect(), r = hako.getBoundingClientRect(); this.W = root.clientWidth; const u = this.u = semai() ? 24 : 32, q = Math.min(2, devicePixelRatio || 1), D = 46, fu = 9 * DO;
    this.y0 = r.bottom - p.top - this.fuka * u; const ue = 3.2 * u, sh = 6.6 * u; this.ue0 = ue; c.style.top = this.y0 - ue + 'px'; this.H = ue + sh; c.style.height = this.H + 'px'; c.width = Math.round(this.W * q); c.height = Math.round(this.H * q); this.x.setTransform(q, 0, 0, q, 0, 0);
    const w = Math.ceil((this.W / u + 10) / 5) * 5; if (!this.a || this.a.w !== w) { this.a = new Ami(w, 14, .5); this.a.oshi = [this.b]; } this.b.x = (r.left + r.width / 2 - this.W / 2) / u; this.b.hw = r.width / u / 2 - .4;
    this.o = { W: this.W, H: this.H, u, y0: ue, cx: this.W / 2, fu, D, hako: [r.left, r.top - p.top - this.y0 + ue, r.width, r.height] }; if (this.b.jou === 'yasumi') { this.b.y = -this.fuka; this.a.shizumeru(90); this.kaku(); }
  }
  kaku() { const dy = (-this.b.y - this.fuka) * this.u; this.hako.style.transform = Math.abs(dy) > .05 ? `translateY(${dy.toFixed(2)}px)` : ''; const h = this.o.hako; egaku(this.x, this.a, { ...this.o, P: null, hako: [h[0], h[1] + dy, h[2], h[3]] }); }
  otosu() { this.sumi = true; if (!yuke()) return; this.a.h.fill(0); this.a.v.fill(0); this.b.otosu(5); this.tobasu = true; hataraku(this.ima); }
  koma(dt) { const b = this.b, a = b.susumu(dt); b.vy = b.v; if (this.tobasu && b.on && b.v > -1 && b.y < -2) { this.tobasu = false; this.ue && tobaseru(this.ue, this.b.x * this.u + this.W / 2); } const v = this.a.susumu(dt); if (egakuka) this.kaku(); return (a || v > .05 || this.osu) && this.mieru ? true : false; }
}
/* 言葉が、網から跳ね上がって、いつもの場所に着く */
function tobaseru(el, cx, H) {
  if (!el.animate) return; el.classList.remove('mada'); const hen = [];
  for (const ln of $$('.ln', el).length ? $$('.ln', el) : [el]) { const w = d.createTreeWalker(ln, NodeFilter.SHOW_TEXT), t = []; while (w.nextNode()) t.push(w.currentNode); for (const n of t) { const f = d.createDocumentFragment(); for (const c of n.data) { const i = d.createElement('i'); i.textContent = c; f.appendChild(i); hen.push(i); } hen.push([n, f]); } }
  const ko = []; for (const x of hen) if (Array.isArray(x)) { x[0].replaceWith(x[1]); ko.push(x[0]); }
  const ji = $$('i', el), k = 96, osoi = [], L = ji.map(i => i.getBoundingClientRect()); let owari = 0;
  ji.forEach((i, n) => { const t = Math.abs(L[n].left + L[n].width / 2 - cx) * .38, f = []; owari = Math.max(owari, t); for (let s = 0; s <= 24; s++) { const p = s / 24, y = p < .52 ? k * Math.pow(1 - p / .52, 2) * 1 - 10 * nameraka(p / .52) : -10 * Math.cos((p - .52) / .48 * Math.PI * .5) * Math.pow(1 - (p - .52) / .48, .5); f.push({ transform: `translateY(${y.toFixed(2)}px)`, opacity: Math.min(1, p * 7) }); } i.animate(f, { duration: 620, delay: t, fill: 'backwards', easing: 'linear' }); });
  setTimeout(() => { for (const n of ko) { const par = n.__p; } el.innerHTML = el.dataset.moto; }, owari + 700);
}

const nose = [];
function norukata() {
  for (const w of $$('.work')) { const dd = $('.ima', w), dt = $('dt', dd), m = d.createElement('div'); const ue = $('.saki dd', w); ue.dataset.moto = ue.innerHTML; $$(':scope > *', dd); nose.push(new Nose(w, masume(dd), ue)); }
  const f = $('#ask'); if (f) { const h = $('#contact h2'); h.dataset.moto = h.innerHTML; nose.push(otoiawase.n = new Nose($('#contact'), masume($('.ima', f)), h)); }
  if (yuke() && window.IntersectionObserver) { const io = new IntersectionObserver(l => { for (const e of l) { const n = nose.find(n => n.hako === e.target); if (e.isIntersecting && !n.sumi) n.otosu(); else if (!e.isIntersecting && n.sumi && e.boundingClientRect.top > takai()) { n.sumi = false; n.ue.classList.add('mada'); } } }, { rootMargin: '0px 0px -16% 0px' }); for (const n of nose) { if (n.hako.getBoundingClientRect().top > takai()) n.ue.classList.add('mada'); else n.sumi = true; io.observe(n.hako); } }
}
function masume(e) { e.classList.add('masu-oya'); return e; }

/* ─────────── 進め方：同じ歩みで、3・6・12 と沈んで、3・6・12 と跳ぶ ─────────── */
const michi = (() => {
  const e = $('#michi'); if (!e) return null; const mado = $('#mado'), kaisha = $('.kk', e), KAKU = [[0, 48], [290, 96], [700, 192]]; let p = -1, saki = 0;
  const taka = x => { let i = KAKU.length - 1; while (i && x < KAKU[i][0]) i--; const [x0, k] = KAKU[i], w = 290 * Math.sqrt(k / 48), s = w * .44, t = x - x0; return t < s ? -k * Math.sin(Math.PI * t / s) : k * (1 - Math.pow((t - s) / (w - s) * 2 - 1, 2)); };
  function kaku(x) { mado.setAttribute('width', x.toFixed(1)); const y = taka(Math.min(1279.9, x)); kaisha.setAttribute('transform', `translate(${x.toFixed(1)} ${(200 - y).toFixed(1)})`); }
  function ippo(dt) { const s = saki - p; if (Math.abs(s) < .0006) { p = saki; if (egakuka) kaku(p * 1120); return false; } p += s * Math.min(1, dt * 9); if (egakuka) kaku(p * 1120); }
  return { okuru() { if (!yuke()) { if (p !== 1) { p = saki = 1; kaku(1120); } return; } const r = e.getBoundingClientRect(), h = takai(); if (r.bottom < -200 || r.top > h + 200) { if (p < 0) { p = 0; kaku(0); } return; } saki = hasami((h * .84 - r.top) / (h * .62)); if (p < 0) p = saki; if (saki !== p) hataraku(ippo); } };
})();

/* ─────────── お問い合わせ：書いた言葉の重さで沈む。朱は、画面にいつも1つ ─────────── */
const otoiawase = {
  n: null,
  shiki() { const q = $('#q'); shiki.kaeru('=IF(佐藤健司,', '"' + (q.value || '＿＿＿＿') + '")', 'B4'); },
  hajimeru() {
    const q = $('#q'), f = $('#ask'), t = $('#toi'); if (!q) return; f.addEventListener('submit', e => { e.preventDefault(); if (this.n && yuke()) { this.n.b.hanasu(6); this.n.tobasu = false; hataraku(this.n.ima); } });
    q.addEventListener('input', () => { shiki.kaku('"' + (q.value || '＿＿＿＿') + '")'); if (this.n && yuke() && this.n.b.jou !== 'kuu') { this.n.b.v -= 5; this.n.b.jou = 'uke'; hataraku(this.n.ima); } });
    if (window.IntersectionObserver) new IntersectionObserver(l => root.classList.toggle('toi-aru', l[l.length - 1].isIntersecting), { rootMargin: '-64px 0px -48px 0px' }).observe(t);
  },
};

/* ─────────── 始まり ─────────── */
function hajimeru() {
  window.__boot = true; if (sora && root.classList.contains('tatsu')) sora.hajimeru(); norukata(); otoiawase.hajimeru(); basho();
  const okuru = () => { sora && sora.okuru(); michi && michi.okuru(); basho(); }; addEventListener('scroll', okuru, { passive: true }); michi && michi.okuru();
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { sora && sora.hiroge(); nose.forEach(n => n.hakaru()); okuru(); }, 60); });
  d.addEventListener('ks:ugoki', () => { sora && sora.tomeru(); michi && michi.okuru(); nose.forEach(n => { n.b.jou = 'yasumi'; n.b.y = -n.fuka; n.ue.classList.remove('mada'); n.hakaru(); }); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => nose.forEach(n => n.hakaru()));
  window.__ready = true; window.__S = { sora, nose, shigoto };
}
hajimeru();
