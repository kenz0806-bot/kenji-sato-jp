// トップの動き。沈んだ深さと、跳んだ高さは、いつも同じ長さ
import { Ami, Noru, G, sokudo, egaku } from './net.js';
import { butai, ookisa, TAKE, ATSU } from './solids.js';

const d = document, root = d.documentElement, $ = (s, o = d) => o.querySelector(s), $$ = (s, o = d) => [...o.querySelectorAll(s)];
const KS = window.KS || { ugoki: () => !matchMedia('(prefers-reduced-motion: reduce)').matches }, yuke = () => KS.ugoki();
const hasami = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mazeru = (a, b, t) => a + (b - a) * t, nameraka = t => (t = hasami(t)) * t * (3 - 2 * t), shizuka = t => 1 - Math.pow(1 - hasami(t), 3);
const TATE = matchMedia('(max-width:700px),(max-aspect-ratio:1/1)'), semaku = () => root.clientWidth <= 900, tate = () => TATE.matches, takai = () => window.innerHeight, DO = Math.PI / 180;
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

/* ─────────── 最初の1枚：会社が網に落ちて、同じだけ跳んで、宙で止まる ─────────── */
const sora = (() => {
  const canvas = $('#sky'), sorE = $('#sora'), bot = $('#kaisha'), dai = $('.dai'), soba = $('.soba'), shita = $('.shita'), verb = $('#kotae .ln:last-child'); if (!canvas) return null;
  let B = null, ami, kai = [], W, H, u, q, han, xc, sx, sy, mu, my, T, jikan = 0, hajimari = true, m = 0, mm = 0, mieru = true, yubi = null, osoi = 0, tonda = false, UKI = 3.4, UKI2 = 3.4;   // 沈む深さ（＝跳んで止まる高さ）。上の一文に届かない所まで。UKI2 は、見上げた時の高さ
  const FU = 11 * DO, S = 1.5;                                     // 見おろす角、置き場所の底（平らな網から下へ）
  function hiroge() {
    W = root.clientWidth; H = canvas.clientHeight || takai(); bot.style.transform = ''; const r = bot.getBoundingClientRect(), y = r.top + scrollY; if (!r.width) return; const ko = kazu('--ko'); u = r.width / 17.6 / ko; sx = r.left + r.width / 2; const yn = y + r.height - S * u; UKI = hasami((r.top - soba.getBoundingClientRect().bottom - (tate() ? 12 + (1 - ko) * 8.5 * u : 24)) / (.98 * u) - S, 1.2, kazu('--uki')); bot.style.transform = `translateY(${(-(UKI + S) * .98 * u).toFixed(1)}px)`;
    const h2 = tate() ? { w: 30, d: 20, m: .5 } : { w: 40, d: 20, m: .5 }; xc = tate() ? (sx - W / 2) / u : (sx - W / 2) / u;
    q = q || Math.min(2, devicePixelRatio || 1);
    if (!B || !han || han.w !== h2.w) { if (B && han.w !== h2.w) { osamaru(); return; } han = h2; ookisa(ko); ami = new Ami(han.w, han.d, han.m); try { B = B || butai(canvas, han); } catch (e) { console.error(e); B = null; } if (!B) return; kai = B.ji.map((j, i) => new Noru({ s: -UKI, tome: true, i, x: xc + j.x, z: 0, hw: j.hw, hd: ATSU / 2, vy: 0, ro: 0, rv: 0 })); ami.oshi = kai; moji(); }
    kai.forEach((k, i) => { k.x = xc + B.ji[i].x; k.s = -UKI; if (k.jou === 'yasumi') k.y = UKI; }); T = [xc, 2.74, 0]; sy = yn - T[1] * u * Math.cos(FU); B.hiroge(W, H, q);
    const mT = $('.m1').getBoundingClientRect().top - $('#message').getBoundingClientRect().top - 20; const aki = mT - kazu('--bar') - 26, mu0 = tate() ? W / 22 : u * .92; UKI2 = hasami(aki / mu0 - TAKE - 2.7, Math.min(1.5, UKI), UKI); const zen = UKI2 + TAKE + 2.7; mu = Math.min(mu0, aki / zen); my = mT - (aki - zen * mu) / 2 - (2.7 + T[1] * .97) * mu;   // 見上げるとき、会社も網も、言葉の上に収まる大きさと高さ
  }
  /* シートの上の数字。どれも、このサイトに出てくる数 */
  function moji() {
    const c = d.createElement('canvas'), k = 48; c.width = han.w * k; c.height = han.d * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '500 ' + k * .47 + 'px "IBM Plex Mono",monospace'; x.textAlign = 'right'; x.textBaseline = 'middle';
    const kz = '40449 2027 30 60 9 22 45 3 6 12 2026 4 31 24 17 80 64 13 21 44 51 28 41 8 90 14'.split(' '); let i = 0, s = 11; for (let n = 0; n < 200 && i < kz.length; n++) { s = (s * 73 + 41) % 1009; const cx = s % (han.w / 2.5), cz = (s * 7) % han.d; x.fillText(kz[i], (cx + 1) * 2.5 * k - k * .3, (cz + .54) * k); i++; }
    B.moji(c);
  }
  function osamaru() { root.classList.remove('mada'); for (const k of kai) { k.y = UKI; k.v = 0; k.on = true; k.jou = 'yasumi'; k.ro = k.rv = 0; } ami.shizumeru(120); ami.men(B.H); hajimari = false; jikan = 9; }
  function otosu() { root.classList.add('mada'); ami.h.fill(0); ami.v.fill(0); jikan = 0; hajimari = true; kai.forEach((k, i) => { k.otosu(7 + i * .5); k.hazumu = UKI; k.ro = k.rv = 0; }); hataraku(ippo); }
  function ippo(dt, ms) {
    if (!B || !root.classList.contains('tatsu')) return false; jikan += dt; let ugoku = hajimari;
    if (ms) { osoi = ms > 24 ? osoi + 1 : Math.max(0, osoi - 1); if (osoi > 14) { osoi = 0; if (q > 1) { q = Math.max(1, q * .75); B.hiroge(W, H, q); } else if (ms > 50) { root.classList.remove('tatsu'); return false; } } }
    for (const k of kai) {
      if (k.susumu(dt)) ugoku = true; k.vy = k.v;
      const ko = k.on && k.y < 0 ? Math.atan((ami.takasa(k.x + k.hw, 0) - ami.takasa(k.x - k.hw, 0)) / (k.hw * 2)) * .55 : 0; k.rv += ((ko - k.ro) * 260 - k.rv * 17) * dt; k.ro += k.rv * dt;
      const ho = k.jou === 'kuu' ? 1 + hasami(Math.abs(k.v) * .0016, 0, .05) : 1 - hasami(-k.y - S, 0, 6) * .007; k.no = mazeru(k.no || 1, ho, Math.min(1, dt * 26));
    }
    if (ami.susumu(dt) > .2) ugoku = true;
    const ima = kai[0].jou === 'kuu' && kai[0].v > 0; if (ima && !tonda && m < .02 && yuke()) haneru(verb, sx - 9 * u, 1.1 * u); tonda = ima;   // 「会社」が網を離れると、「跳べる。」も跳ぶ
    if (Math.abs(m - mm) > .0004) { mm += (m - mm) * Math.min(1, dt * 14); ugoku = true; } else mm = m;
    if (hajimari && jikan >= 1.7) { hajimari = false; root.classList.remove('mada'); }   // 受けとめてから、一文の墨が濃くなる
    if (yubi) ugoku = true; if (egakuka) { ami.men(B.H); egaku1(true); } return ugoku && mieru;
  }
  /* 文字の置いてある所。はじめはシートのマス目に合わせて、きっちり空ける */
  function aketoku(a) {
    const ana = []; for (const e of tate() ? [dai, shita] : [dai, shita, soba]) { const r = e.getBoundingClientRect(); let x0 = r.left - 8, x1 = r.right + 8, y0 = r.top - 6, y1 = r.bottom + 6; if (e === shita) { x0 = -9; x1 = W + 9; }
      if (a < 1) { const s = u * 48 / (48 + T[1]), gx = sx - xc * s + ((han.w / 2) % 2.5) * s, w = 2.5 * s, k = 1 - a; const f = (v, o, w, n) => mazeru(v, o + n((v - o) / w) * w, k); x0 = f(x0, gx, w, Math.floor); x1 = f(x1, gx, w, Math.ceil); y0 = f(y0, sy, s, Math.floor); y1 = f(y1, sy, s, Math.ceil); }
      ana.push((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2); }
    return ana;
  }
  function egaku1(h) {
    const a = hajimari ? nameraka((jikan - .42) / .92) : 1, ne = hajimari ? 1 - nameraka((jikan - .92) / .56) : 0, p = nameraka(mm), fu = mazeru(mazeru(90 * DO, FU, a), -14 * DO, p);
    const sup = TAKE / 2 * Math.cos(ne * Math.PI / 2) + ATSU / 2 * Math.sin(ne * Math.PI / 2), sage = (UKI - UKI2) * p, y = (kai[0].y + kai[1].y) / 2 - sage, uu = mazeru(u, mu, p);
    const oi = hajimari ? Math.max(0, -y) * .45 * Math.cos(fu) * u * (1 - nameraka((jikan - 1) / .5)) : 0;   // 沈むものを、目で少しだけ追う
    B.kaku({ u: uu, sx: mazeru(sx, W * (tate() ? .5 : .6), p), sy: mazeru(sy - oi, my, p), T, fu, D: 48, h, B: [xc, y, 0], neru: ne,
      kai: kai.map((k, i) => ({ x: xc, y: k.y - sage + sup, z: 0, ro: k.ro, ne: ne * Math.PI / 2, yaw: .06 * (1 - ne), no: k.no || 1 })),
      futo: [mazeru(1, 1.1, a), mazeru(1, 1.2, a)], koi: [mazeru(.24, .72, a), mazeru(.24, .4, a), .46 * a], kazu: .8 * (1 - nameraka((jikan - .5) / .5)) * (hajimari ? 1 : 0), fuchi: 3 * hasami((a - .62) / .3), waku: hasami((a - .62) / .3), tumami: hasami((a - .98) / .02), zen: 1, soto: hajimari ? .48 * (1 - nameraka((jikan - .45) / .5)) : 0, oku: a, kage: .26, utsu: 1, yawa: 1 + 40 * hasami(a * 6), ana: hajimari ? aketoku(a) : [] });
  }
  /* 押すと指についてくる。離すと、沈んだだけ跳ぶ */
  function oshi(e) { if (!yuke() || !B || hajimari) return; yubi = { t: 0 }; if (bot.setPointerCapture && e.pointerId !== undefined) bot.setPointerCapture(e.pointerId); const px = e.clientX || sx; for (const b of kai) if (b.jou !== 'kuu') b.osu(UKI * (1 - .22 * hasami(Math.abs(px - (sx + (b.x - xc) * u)) / (9 * u)))); hataraku(ippo); }
  function hanasu() { if (!yubi) return; yubi = null; for (const b of kai) if (b.jou === 'osu') b.hanasu(UKI); hataraku(ippo); }
  bot.addEventListener('pointerdown', e => { if (!e.button) oshi(e); });
  if (matchMedia('(hover:hover)').matches) for (const [n, s] of [['pointerenter', .5], ['pointerleave', 0]]) bot.addEventListener(n, () => { if (!B || !yuke() || hajimari) return; for (const b of kai) { b.s = s - UKI; if (b.jou === 'yasumi') b.jou = 'uke'; } hataraku(ippo); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) bot.addEventListener(n, hanasu); bot.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); oshi({}); } }); bot.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hanasu(); }); bot.addEventListener('contextmenu', e => e.preventDefault());
  /* 触れた言葉の、ちょうど上の網がくぼむ。網の上を指で通っても、少しくぼむ */
  const kubo = { x: 0, z: 5, r: 2, f: 0 }; function kubomu(x, z, f) { if (!B || !yuke() || hajimari) return; kubo.x = hasami(x, -han.w / 2 + 2, han.w / 2 - 2); kubo.z = hasami(z, -han.d / 2 + 2, han.d / 2 - 2); kubo.f = f; ami.yubi = [kubo]; hataraku(ippo); }
  $$('.lead a').forEach(a => { const on = () => { const r = a.getBoundingClientRect(); kubomu((r.left + r.width / 2 - W / 2) / u / 1.16, 6, 760); }, off = () => kubomu(kubo.x, kubo.z, 0); a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); });
  if (matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => { if (m > .02 || !B || e.target.closest('a')) return; const g = B.jimen(e.clientX, e.clientY); if (g && Math.abs(g[0]) < han.w / 2 && Math.abs(g[1]) < han.d / 2) kubomu(g[0], g[1], 420); else if (kubo.f) kubomu(kubo.x, kubo.z, 0); });
  function okuru() {
    const y = scrollY, h = takai(); m = hasami((y - h * .06) / (h * .8)); const k = hasami(1 - y / (h * .34)); for (const e of [shita, dai]) { e.style.opacity = k === 1 ? '' : k; e.style.visibility = k ? '' : 'hidden'; }
    if (m !== mm && B) hataraku(ippo);
  }
  if (window.IntersectionObserver) new IntersectionObserver(l => { mieru = l[l.length - 1].isIntersecting; if (mieru && B) hataraku(ippo); }).observe(sorE);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('tatsu'); });
  return {
    hajimeru() { hiroge(); if (!B) { root.classList.remove('tatsu'); return; } okuru(); if (scrollY > takai() * .3) { mm = m; osamaru(); hataraku(ippo); } else otosu(); if (canvas.animate) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'linear' }); },
    okuru, hiroge() { if (!B) return; hiroge(); if (!hajimari) { mm = m; hataraku(ippo); } }, tomeru() { if (yuke()) { root.classList.add('tatsu'); hiroge(); if (B) { osamaru(); egaku1(true); } } else root.classList.remove('tatsu'); },
    kaku() { if (B && root.classList.contains('tatsu')) { ami.men(B.H); egaku1(true); } },
    get B() { return B; }, get kai() { return kai; }, get ami() { return ami; }, get jikan() { return jikan; },
  };
})();

/* ─────────── 網に乗るマス：「いま」が沈みきって、同じだけ跳ぶと、網は平らに戻る ─────────── */
class Nose {
  constructor(oya, hako, ue, o) {
    Object.assign(this, { oya, hako, ue, ne: .4, hiroi: 3, semai: 2, kami: 3, shimo: 5, futo: 3 }, o); const c = this.c = d.createElement('canvas'); c.className = 'ami2'; c.setAttribute('aria-hidden', 'true'); oya.appendChild(c); this.x = c.getContext('2d'); this.mieru = this.sumi = false; this.ima = this.koma.bind(this);
    this.b = new Noru({ s: this.ne, z: 0, hd: 2, vy: 0 }); this.b.y = -this.ne; this.hakaru();
    if (window.IntersectionObserver) new IntersectionObserver(l => { const e = l[l.length - 1]; this.mieru = e.isIntersecting; if (this.mieru) hataraku(this.ima); else if (this.ochiru && e.boundingClientRect.top > takai() * .9) this.machi(); }).observe(c);
  }
  get fuka() { return semaku() ? this.semai : Math.min(this.hiroi, Math.max(1.2, this.aki - .25)); }   // 沈む深さ（＝跳ぶ高さ）。単位は行。上の見出しに届かない所まで
  /* 置き場所をはかる。平らな網のいちばん手前の線が、箱の底 */
  hakaru() {
    const { oya, hako, c } = this; hako.style.transform = ''; const p = oya.getBoundingClientRect(), r = hako.getBoundingClientRect(); this.W = root.clientWidth; const u = this.u = parseFloat(getComputedStyle(oya).getPropertyValue('--gyo')) || 32, q = Math.min(2, devicePixelRatio || 1);
    this.aki = this.midashi && !semaku() ? (r.top - this.midashi.getBoundingClientRect().bottom) / u : 99; this.y0 = r.bottom - p.top - 1.5; const ue = this.kami * u; c.style.top = this.y0 - ue + 'px'; this.H = ue + this.shimo * u; c.style.height = this.H + 'px'; c.width = Math.round(this.W * q); c.height = Math.round(this.H * q); this.x.setTransform(q, 0, 0, q, 0, 0);
    const w = Math.ceil((this.W / u + 12) / 5) * 5; if (!this.a || this.a.w !== w) { this.a = new Ami(w, 16, .5); this.a.oshi = [this.b]; } this.b.x = (r.left + r.width / 2 - this.W / 2) / u; this.b.hw = r.width / u / 2 - .3;
    this.o = { W: this.W, H: this.H, u, y0: ue, cx: this.W / 2, fu: 13 * DO, D: 46, kiri: 1, futo: this.futo, P: null }; if (this.b.jou === 'yasumi') this.shizuka(); else this.kaku();
  }
  shizuka() { this.b.jou = 'yasumi'; this.b.on = true; this.b.y = -this.b.s; this.oya.classList.remove('mada'); this.a.shizumeru(90, 72, 190); this.kaku(); }
  kaku() { const dy = -this.b.y * this.u; this.hako.style.transform = Math.abs(dy) > .05 ? `translateY(${dy.toFixed(2)}px)` : ''; egaku(this.x, this.a, this.o); }
  /* 見える所に来るまで、上で待つ */
  machi() { this.sumi = false; if (!yuke()) return; const b = this.b; b.jou = 'machi'; b.on = false; b.v = 0; b.y = Math.min(this.fuka, Math.max(.6, this.aki - .85)); this.a.h.fill(0); this.a.v.fill(0); this.oya.classList.add('mada'); this.kaku(); }
  otosu() { this.sumi = true; const b = this.b, f = this.fuka; if (!yuke()) return this.shizuka(); if (b.jou === 'machi') { b.otosu(b.y); b.hazumu = f; } else b.shizumu(f); b.tameru = .6; this.tobasu = !!this.ue; hataraku(this.ima); }
  koma(dt) {
    const b = this.b, a = b.jou !== 'machi' && b.susumu(dt); b.vy = b.v; if (this.tobasu && b.jou === 'kuu' && b.v > 0) { this.tobasu = false; this.oya.classList.remove('mada'); haneru(this.ue, b.x * this.u + this.W / 2, 1.5 * this.u); }
    const v = this.a.susumu(dt, 72, 190), tsuzuku = (a || v > .2) && this.mieru; if (egakuka || !tsuzuku) this.kaku(); return tsuzuku;
  }
}
/* 網に乗った言葉が、沈んだものに近い字から順に、ひと跳びする */
function haneru(el, cx, k) {
  if (!el.animate || el.__tobu) return; el.__tobu = true; const moto = el.innerHTML, w = d.createTreeWalker(el, NodeFilter.SHOW_TEXT), moji = []; while (w.nextNode()) moji.push(w.currentNode);
  for (const n of moji) { const f = d.createElement('span'); f.className = 'nb'; f.style.whiteSpace = 'nowrap'; for (const c of n.data) { const i = d.createElement('i'); i.textContent = c; f.appendChild(i); } n.replaceWith(f); }
  const ji = $$('i', el), L = ji.map(i => { const r = i.getBoundingClientRect(); return r.left + r.width / 2; }), T = Math.sqrt(8 * k / (G * 32)) * 1e3, f = []; let owari = 0;
  for (let s = 0; s <= 20; s++) { const p = s / 20, t = p / .72, y = p < .72 ? k * 4 * t * (1 - t) : k * .12 * Math.sin((p - .72) / .28 * Math.PI); f.push({ transform: `translateY(${-y.toFixed(2)}px)` }); }
  ji.forEach((i, n) => { const o = Math.min(340, Math.abs(L[n] - cx) * .34); owari = Math.max(owari, o); i.animate(f, { duration: T / .72, delay: o }); });
  setTimeout(() => { el.innerHTML = moto; el.__tobu = false; }, owari + T / .72 + 60);            // 1字ずつの箱は、すぐに片づける
}

const nose = [];
function norukata() {
  for (const w of $$('.work')) nose.push(new Nose(w, $('.ima', w), $('.ato', w), { ochiru: true, midashi: $('h3 a', w) }));
  const f = $('#ask'), o = $('.owari'); if (o) nose.push(new Nose(o, $('p', o), null, { ochiru: true, hiroi: 1.5, semai: 1.5, kami: 2.4, shimo: 3, futo: 2 }));
  if (f) nose.push(otoiawase.n = new Nose($('#contact'), $('.ima', f), $('#contact h2')));
  if (!window.IntersectionObserver) return;
  const io = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { const n = nose.find(n => n.hako === e.target); if (!n.sumi) n.otosu(); } }, { rootMargin: '0px 0px -20% 0px' });
  for (const n of nose) if (n.ochiru) { if (n.hako.getBoundingClientRect().top < takai()) n.sumi = true; else n.machi(); io.observe(n.hako); }
}

/* ─────────── 進め方：同じ歩みで、3・6・12 と沈んで、3・6・12 と跳ぶ ─────────── */
const michi = (() => {
  const e = $('#michi'); if (!e) return null; const mado = $('#mado'), kaisha = $('.kk', e), KAKU = [[0, 48], [290, 96], [700, 192]]; const ICHI = p => 48 + p * (1117 - 48); let p = -1, saki = 0;
  const taka = x => { let i = KAKU.length - 1; while (i && x < KAKU[i][0]) i--; const [x0, k] = KAKU[i], w = 290 * Math.sqrt(k / 48), s = w * .44, t = x - x0; return t < s ? -k * Math.sin(Math.PI * t / s) : k * (1 - Math.pow((t - s) / (w - s) * 2 - 1, 2)); };
  function kaku(x) { mado.setAttribute('width', x.toFixed(1)); const y = taka(Math.min(1279.9, x)); kaisha.setAttribute('transform', `translate(${x.toFixed(1)} ${(200 - y).toFixed(1)})`); }
  function ippo(dt) { const s = saki - p; if (Math.abs(s) < .0006) { p = saki; kaku(ICHI(p)); return false; } p += s * Math.min(1, dt * 9); if (egakuka) kaku(ICHI(p)); }
  return { saigo() { p = saki = 1; kaku(ICHI(1)); }, okuru() { if (!yuke()) { if (p !== 1) { p = saki = 1; kaku(ICHI(1)); } return; } const r = e.getBoundingClientRect(), h = takai(); if (r.bottom < -200 || r.top > h + 200) { if (p < 0) { p = 0; kaku(ICHI(0)); } return; } saki = hasami((h * .84 - r.top) / (h * .62)); if (p < 0) p = saki; if (saki !== p) hataraku(ippo); } };
})();

/* ─────────── お問い合わせ：書いた言葉の重さで沈み、決めると、沈んだ分だけ跳ぶ ─────────── */
const otoiawase = {
  n: null,
  shiki() { const q = $('#q'); shiki.kaeru('=IF(佐藤健司,', '"' + (q.value || '＿＿＿＿') + '")', 'B4'); },
  omosa() { const n = this.n; if (!n) return; n.b.s = n.ne + Math.min(2, $('#q').value.length * .12); if (!yuke()) return n.shizuka(); if (n.b.jou === 'yasumi') n.b.jou = 'uke'; hataraku(n.ima); },
  hajimeru() {
    const q = $('#q'), f = $('#ask'), t = $('#toi'); if (!q) return; const hot = window.claude && window.claude.hot;
    f.addEventListener('submit', e => { e.preventDefault(); const n = this.n; if (!n || !yuke() || !q.value.trim() || !/uke|yasumi/.test(n.b.jou)) return; n.b.hanasu(n.b.s); n.tobasu = true; hataraku(n.ima); });
    q.addEventListener('input', () => { shiki.kaku('"' + (q.value || '＿＿＿＿') + '")'); this.omosa(); });
    if (window.IntersectionObserver) new IntersectionObserver(l => root.classList.toggle('toi-aru', l[l.length - 1].isIntersecting), { rootMargin: '-64px 0px -48px 0px' }).observe(t);
    // ページが差し替わっても、書きかけの一文と、読んでいた所を残す（送信も保存もしない）
    try { if (hot && hot.snapshot) hot.snapshot(() => ({ y: scrollY, q: q.value })); if (hot && hot.ready) hot.ready(s => { if (s && s.q) { q.value = s.q; this.omosa(); } if (s && s.y) scrollTo(0, s.y); }); } catch (e) { /* ふつうのブラウザには無い */ }
  },
};

/* ─────────── 始まり ─────────── */
function hajimeru() {
  window.__boot = true; if (sora && root.classList.contains('tatsu')) sora.hajimeru(); norukata(); otoiawase.hajimeru(); basho();
  const okuru = () => { sora && sora.okuru(); michi && michi.okuru(); basho(); }; addEventListener('scroll', okuru, { passive: true }); michi && michi.okuru();
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { sora && sora.hiroge(); nose.forEach(n => n.hakaru()); okuru(); }, 60); });
  d.addEventListener('ks:ugoki', () => { sora && sora.tomeru(); michi && michi.okuru(); nose.forEach(n => { n.sumi = true; n.b.jou = 'yasumi'; n.hakaru(); }); });
  addEventListener('beforeprint', () => { michi && michi.saigo(); });   // 紙には、最後まで進んだ姿で刷る
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => nose.forEach(n => n.hakaru()));
  window.__ready = true; window.__S = { sora, nose, shigoto };
}
hajimeru();
