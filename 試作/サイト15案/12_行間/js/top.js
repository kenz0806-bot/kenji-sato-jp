// トップだけの動き。題を押し分けて出し、壁に手ごたえを付け、実務支援の舞台・代表ノートの3行・書く欄を、同じ「行と行間」の仕組みで動かす
import { hekimen } from './hekimen.js';
import { dai } from './dai.js';
import JI, { DAI } from './hekimen-ji.js';

const d = document, root = d.documentElement, MA = window.MA, KS = window.KS;
const $ = (s, o = d) => o.querySelector(s), $$ = (s, o = d) => [...o.querySelectorAll(s)];
const hosoi = matchMedia('(max-width:820px)'), mausu = matchMedia('(hover:hover) and (pointer:fine)');
const iro = na => getComputedStyle(root).getPropertyValue(na).trim(), px = v => v.toFixed(2) + 'px', hasami = MA.hasami;
const tsukuru = (na, cl, oya) => { const e = d.createElement(na); if (cl) e.className = cl; if (oya) oya.appendChild(e); return e; };

// ── 題 ───────────────────────────────────
// つぶれた1本の黒い行を、上下に押し分けると、2行の題になり、あいだに、そばの一文が出る。押し分け終わるまで1秒ほど
class Daimei {
  constructor(sugu) {
    this.o = $('.ha-ato'); this.p = $('.ha-soba'); this.n = $('.ha-soba-n'); this.c = d.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); this.o.prepend(this.c); this.e = dai(this.c, { ji: DAI, iro: { sumi: iro('--sumi'), ki: iro('--ki') } }); this.mieru = true; this.sugu = sugu || !MA.ugoki();
    this.o.classList.add('e'); this.p.classList.add('e'); this.hakaru(); this.utsusu();
    const ba = this.o.closest('.ha-ue'), te = e => { const r = this.c.getBoundingClientRect(), y = e.clientY - r.top; if (y < 0 || y > r.height || !this.e.hiraita || !MA.ugoki()) { this.e.fureru(0, 0); MA.okosu(); return; } const s = Math.min(Math.abs(y - this.h), Math.abs(y - (r.height - this.h))); this.e.fureru(e.clientX - r.left, 6 + 14 * hasami(1 - s / (r.height * .22), 0, 1)); MA.okosu(); }, yame = () => { this.e.fureru(0, 0); MA.okosu(); };
    ba.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) te(e); }, { passive: true }); ba.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') te(e); }, { passive: true }); for (const na of ['pointerleave', 'pointerup', 'pointercancel']) ba.addEventListener(na, e => { if (na !== 'pointerup' || e.pointerType !== 'mouse') yame(); }, { passive: true });
    new IntersectionObserver(r => { this.mieru = r[r.length - 1].isIntersecting; if (this.mieru) MA.okosu(); }).observe(this.o); addEventListener('scroll', () => this.okuru(), { passive: true });
    this.koma = MA.koma(dt => this.susumu(dt)); Promise.race([d.fonts ? d.fonts.load('400 30px "Shippori Mincho"', this.n.textContent) : 0, new Promise(f => setTimeout(f, 450))]).catch(() => 0).then(() => { this.e.hajimeru(this.sugu); MA.okosu(); });
  }
  hakaru() {
    const o = this.o, W = o.clientWidth; o.style.height = ''; this.h = parseFloat(getComputedStyle(this.p).marginTop); const T = Math.round(Math.max(o.clientHeight, 2 * this.h + this.n.offsetHeight + (hosoi.matches ? 28 : 36))); o.style.height = T + 'px'; if (W === this.W && T === this.T) return; this.W = W; this.T = T; this.e.resize(W, T, this.h); this.mada = true; MA.okosu();
  }
  // 読み終えて上へ送られたら、静かに閉じる（行が太くなって、全体の高さは同じ）。もどれば、また開く
  okuru() { if (!MA.ugoki() || !this.e.hiraita) return; const r = this.o.getBoundingClientRect(), c = (r.top + r.height / 2) / innerHeight, b = c < .13 ? true : c > .2 ? false : this.toji; if (b !== this.toji) { this.toji = b; this.e.tojiru(b); MA.okosu(); } }
  susumu(dt) { if (!this.mieru) return false; const u = this.e.tick(dt); if (u || this.mada) this.utsusu(); this.mada = u; return u; }
  utsusu() {
    const e = this.e, p = this.p.style, m = e.kata(this.W * .3), W = this.W, K = 20, q = []; p.opacity = hasami((m[2] - m[1] - 14) / 28, 0, 1).toFixed(3); if (e.shizuka()) { p.clipPath = ''; return; }
    for (let i = 0; i <= K; i++) q.push(`${(W * i / K).toFixed(1)}px ${px(e.kata(W * i / K)[1] - this.h)}`); for (let i = K; i >= 0; i--) q.push(`${(W * i / K).toFixed(1)}px ${px(e.kata(W * i / K)[2] - this.h)}`); p.clipPath = `polygon(${q.join()})`;
  }
}
const daimei = $('.ha-ato') && $('.ha-soba') ? new Daimei(location.hash && location.hash !== '#top' || scrollY > innerHeight * .5) : null;

// ── 壁 ───────────────────────────────────
// 1か所が開くと、開いた分だけほかの行が平たくなる。壁の全部の高さは、いつも同じ
const DAKE = 15;                                                                   // 触れたときに開く幅のもと
class Kabe {
  constructor(el, li, ji, hajime) {
    this.el = el; this.hajime = hajime; this.aki = -1; this.t = 0; this.dan = 0; this.mieru = true; this.sawari = -1; this.te = null; this.machi = 0; this.sasoi = 0;
    this.li = li.map(e => { const o = $('.kb-obi', e); return { e, b: $('.kb-gyo', e), o, kazu: o.textContent.replace(/\s/g, '').length, G: 0 }; });
    this.c = d.createElement('canvas'); this.c.setAttribute('aria-hidden', 'true'); el.prepend(this.c); this.waku = tsukuru('i', 'kb-waku', el); this.waku.setAttribute('aria-hidden', 'true');
    this.h = hekimen(this.c, { ji, iro: { sumi: iro('--sumi'), ki: iro('--ki') } });
    this.te_tsukeru(); this.miru = new IntersectionObserver(r => { this.mieru = r[r.length - 1].isIntersecting; if (this.mieru) MA.okosu(); }); this.miru.observe(el);
    this.koma = MA.koma(dt => this.susumu(dt));
  }
  hakaru() {
    const W = this.el.clientWidth, n = this.li.length, sp = hosoi.matches; if (!W || !this.koma) return; this.el.classList.add('e');
    let k = 0, g; const semai = sp ? 27 : Math.min(17, innerHeight * .0195), futoi = sp ? 38 : hasami(innerHeight * .053, 36, 60); for (const x of this.li) { x.o.style.height = 'auto'; k = Math.max(k, Math.max(x.o.firstElementChild.offsetHeight + 24, x.o.lastElementChild.offsetHeight + 12) / x.kazu); }
    if (sp) { const m = Math.max(...this.li.map(x => x.o.offsetHeight)) + 28; g = this.li.map(() => m); }      // 狭い画面は、いちばん長い文に合わせる
    else { this.el.style.height = ''; this.moto = this.el.clientHeight; k = Math.max(k, this.moto * .53 / Math.max(...this.li.map(x => x.kazu))); g = this.li.map(x => k * x.kazu); }
    const T = Math.round(Math.max(sp ? 0 : this.moto, (n - 1) * semai + futoi + Math.max(...g))), yoko = this.W !== W;
    if (!yoko && Math.abs(T - this.T) < 6 && this.li.every((x, i) => Math.abs(x.G - g[i]) < 6)) { this.el.style.height = this.T + 'px'; for (const x of this.li) x.o.style.height = px(x.G); return; }      // 書体が届いただけなら、動きを止めない
    this.k = k; this.W = W; this.T = T; this.el.style.height = T + 'px'; this.li.forEach((x, i) => { x.G = g[i]; x.o.style.height = px(x.G); });
    this.h.resize(W, T, futoi); if (this.aki >= 0) { this.h.hiraku(this.aki, this.li[this.aki].G, yoko ? W * .6 : undefined, yoko); if (yoko) this.h.ochitsuku(); } this.mada = true; MA.okosu();
  }
  hiraku(j, x, jidou) {
    this.aki = j; this.sawari = -1; this.sasou(); this.h.nozoku(-1, 0); this.h.hiraku(j, j < 0 ? 0 : this.li[j].G, x, !MA.ugoki()); if (!MA.ugoki()) this.h.ochitsuku();
    this.li.forEach((e, i) => e.b.setAttribute('aria-expanded', String(i === j))); if (j >= 0) this.el.dispatchEvent(new CustomEvent('ma:hiraku', { bubbles: true, detail: { li: this.li[j].e, jidou: !!jidou } })); this.mada = true; MA.okosu();
  }
  nozoku(j, hiro, x) { if (j === this.aki) j = -1; if (j < 0 && this.sawari < 0) return; this.sawari = j; this.h.nozoku(j, hiro, x); if (!MA.ugoki()) this.h.ochitsuku(); this.mada = true; MA.okosu(); }
  // いちばん近い行間。開いている帯の中なら naka
  chikai(x, y) {
    let b = { j: -1, s: 1e9 }; for (let j = 0; j < this.li.length; j++) { const k = this.h.kyou(j, x); if (y >= k.ue && y <= k.sita && k.sita - k.ue > 24) return { j, s: 0, naka: true }; const s = y < k.ue ? k.ue - y : y - k.sita; if (s < b.s) b = { j, s }; }
    return b;
  }
  te_tsukeru() {
    const ac = this.ac = new AbortController(), kiku = (e, na, f) => e.addEventListener(na, f, { signal: ac.signal });
    const el = this.el, tokoro = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    kiku(el, 'pointermove', e => {
      const [x, y] = tokoro(e), t = this.te; this.sasou();
      if (t && t.id === e.pointerId) {
        const s = e.pointerType === 'mouse' ? Math.abs(y - t.y) : Math.abs(x - t.x); if (!t.hiku && s > 6) { t.hiku = true; this.el.classList.add('hiku'); if (e.pointerType === 'mouse') try { el.setPointerCapture(e.pointerId); } catch { /* 取れなくても動く */ } }
        if (t.hiku) { t.hiro = hasami(t.a + s * (e.pointerType === 'mouse' ? 1.7 : 1.1), 6, this.li[t.j].G * 1.06); this.h.hipparu(t.j, t.hiro, e.pointerType === 'mouse' ? t.x : x); this.mada = true; MA.okosu(); } return;
      }
      if (e.pointerType !== 'mouse') return; const c = this.chikai(x, y), h = this.T / this.li.length; this.c.style.cursor = c.naka ? 'default' : '';
      this.nozoku(c.naka ? -1 : c.j, DAKE * .5 + DAKE * hasami(1 - c.s / (h * .5), 0, 1), x);
    });
    kiku(el, 'pointerleave', () => { if (!this.te) this.nozoku(-1, 0); });
    kiku(el, 'pointerdown', e => { if (e.button || e.target.closest('a')) return; const [x, y] = tokoro(e), c = this.chikai(x, y); if (c.naka || c.j < 0) return; this.te = { id: e.pointerId, j: c.j, x, y, a: DAKE }; if (e.pointerType !== 'mouse') this.nozoku(c.j, DAKE * 1.3, x); });
    const hanasu = (e, yame) => {
      const t = this.te; if (!t || t.id !== e.pointerId) return; this.te = null; this.el.classList.remove('hiku'); const [x] = tokoro(e);
      if (t.hiku) this.hiraku(t.hiro > 34 || !yame && t.hiro > 26 ? t.j : this.aki === t.j ? -1 : this.aki, t.x); else if (!yame) this.hiraku(t.j, x); else this.nozoku(-1, 0);
    };
    kiku(el, 'mousedown', e => { if (this.te) e.preventDefault(); }); kiku(el, 'pointerup', e => hanasu(e, false)); kiku(el, 'pointercancel', e => hanasu(e, true));
    this.li.forEach((x, j) => {
      kiku(x.b, 'click', () => this.hiraku(this.aki === j ? -1 : j, this.W * .5));
      kiku(x.b, 'focus', () => { if (x.b.matches(':focus-visible')) { this.shoten = j; this.nozoku(j, DAKE, this.W * .5); this.mada = true; MA.okosu(); } }); kiku(x.b, 'blur', () => { this.shoten = -1; this.nozoku(-1, 0); this.mada = true; MA.okosu(); });
      kiku(x.b, 'keydown', e => { const s = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (s) { const z = this.li[j + s]; if (z) { e.preventDefault(); z.b.focus(); } } else if (e.key === 'Escape' && this.aki >= 0) this.hiraku(-1); });
    });
  }
  // 幕開け：閉じた壁から細い明かりがもれ、押し広げるように開く
  junban(dt) {
    if (this.dan > 2 || !this.kidou) return false; this.t += dt; const j = this.hajime, x = this.W * .6;
    if (this.dan === 0) { this.dan = 1; if (!MA.ugoki() || this.isogu) { this.hiraku(j, x, true); this.dan = 3; } }
    else if (this.dan === 1 && this.t > .16 * (this.hayame || 1)) { this.dan = 2; this.h.nozoku(j, 11, x); }
    else if (this.dan === 2 && this.t > .62 * (this.hayame || 1)) { this.dan = 3; if (this.aki < 0) this.hiraku(j, x, true); }
    return this.dan < 3;
  }
  // しばらく触れられなければ、別の所が少しだけ開いて、閉じる。2回まで。待つあいだは描かない
  sasou() {
    clearTimeout(this.machi); if (this.sasoi > 1 || this.dan < 2 || !MA.ugoki()) return; const m = this.sasoi, n = this.li.length, k = n > 4 ? (this.hajime + 3 - m * 5 + n) % n : (this.hajime + 1 + m) % n, ugokasu = (j, h) => { this.h.nozoku(j, h, this.W * (.34 + .3 * m)); this.mada = true; MA.okosu(); };
    this.machi = setTimeout(() => { if (this.aki !== this.hajime || this.te || this.sawari >= 0 || !this.mieru || d.hidden) return; this.sasoi++; ugokasu(k, 12); this.machi = setTimeout(() => { ugokasu(-1, 0); this.sasou(); }, 1100); }, 4200);
  }
  susumu(dt) {
    if (!this.T || !this.mieru) return false; const j = this.junban(dt), u = this.h.tick(dt); if (u || this.mada) this.utsusu(); this.mada = u; return u || j;
  }
  // 絵の形を、文字の帯と、押す所に写す
  utsusu() {
    const h = this.h, W = this.W; this.li.forEach((x, j) => {
      const g = h.gyo(j), H = Math.max(44, g.h); x.b.style.transform = `translateY(${px(hasami(g.y + g.h / 2 - H / 2, 0, this.T - H))})`; x.b.style.height = px(H);
      if (j === this.shoten) this.waku.style.cssText = `visibility:visible;transform:translateY(${px(g.y)});height:${px(Math.max(8, g.h))}`;
      const k = h.kata(j), aku = k.a > 1.5; if (x.aku !== aku) { x.aku = aku; x.e.classList.toggle('aku', aku); } if (!aku) return;
      const y = k.y - x.G / 2, N = k.ue.length - 1, p = []; x.o.style.transform = `translateY(${px(y)})`; x.o.style.opacity = hasami((k.a - 14) / 28, 0, 1).toFixed(3);      // 明かりが先、文はあと
      if (k.taira && Math.abs(k.ue[0] - k.ue[N]) < .4) x.o.style.clipPath = `inset(${px(Math.max(0, k.ue[N >> 1] - y))} 0 ${px(Math.max(0, y + x.G - k.sita[N >> 1]))})`;
      else { for (let i = 0; i <= N; i++) p.push(`${(W * i / N).toFixed(1)}px ${px(k.ue[i] - y)}`); for (let i = N; i >= 0; i--) p.push(`${(W * i / N).toFixed(1)}px ${px(k.sita[i] - y)}`); x.o.style.clipPath = `polygon(${p.join()})`; }
    }); if (!(this.shoten >= 0)) this.waku.style.visibility = 'hidden';
  }
  dispose() { this.koma = null; clearTimeout(this.machi); this.sasoi = 9; this.ac.abort(); this.miru.disconnect(); this.h.dispose(); this.c.remove(); this.waku.remove(); this.T = 0; this.el.classList.remove('e'); this.el.style.height = ''; for (const x of this.li) { x.b.removeAttribute('style'); x.o.removeAttribute('style'); x.e.classList.remove('aku'); } }
}

const kabe9 = $('#kabe'), kumi = $$('.kb-kumi', kabe9), kabe = []; let katachi = '';
const ji = Promise.race([d.fonts ? d.fonts.ready : 0, new Promise(f => setTimeout(f, 1100))]);        // 帯の文の書体が届いてから開く。遅いときは待たない
function kabeKumu(aki) {                                                            // 広い画面は9行で1枚、狭い画面は3行ずつ3枚
  kabe.splice(0).forEach(k => k.dispose()); katachi = hosoi.matches ? 's' : 'h';
  if (hosoi.matches) kumi.forEach((el, i) => kabe.push(new Kabe(el, $$('.kb', el), JI.slice(i * 3, i * 3 + 3), 1))); else kabe.push(new Kabe(kabe9, $$('.kb', kabe9), JI, 1));
  const hima = window.requestIdleCallback || (f => setTimeout(f, 60)); let m = 16; const narasu = () => { const k = kabe[0]; if (k && !k.kidou && m-- > 0) { k.h.narasu(); hima(narasu); } }; hima(narasu);      // 開く前に、計算を慣らしておく
  kabe.forEach((k, i) => { k.hakaru(); if (aki) { k.isogu = true; } if (aki) ji.then(() => { k.kidou = true; MA.okosu(); }); else { const m = new IntersectionObserver(r => { if (r.some(e => e.isIntersecting)) { m.disconnect(); ji.then(() => { k.kidou = true; k.hayame = .45; k.t = 0; MA.okosu(); }); } }, { rootMargin: `0px 0px -${hosoi.matches ? i ? 8 : 26 : 34}% 0px` }); m.observe(k.el); } });      // 目の前に来てから開く
}

// ── 開いた行の、添える資料 ─────────────────────────
const soe = $('#soe'), soeL = $('.soe-l'), aketa = new Map();
d.addEventListener('ma:hiraku', e => {
  const li = e.detail && e.detail.li; if (!li || aketa.has(li)) return; const b = $('.kb-gyo', li).textContent.trim(), s = $('.kb-shi', li).textContent.trim(); aketa.set(li, { b, s });
  const l = tsukuru('li', '', soeL); tsukuru('b', '', l).textContent = s; tsukuru('span', '', l).textContent = b;
});
$('.soe-oshi button', soe).addEventListener('click', () => { const s = $('[role=status]', soe); KS.utsusu([...aketa.values()].map(x => `${x.s}（${x.b}）`).join('\n'), soeL).then(() => { s.textContent = '写しました。'; }, () => { s.textContent = '選んだ所を写してください。'; }); });

// ── 行と行間の並び（実務支援・代表ノート・書く欄） ──────────────────
// kumi [{ el 動かす箱, gyo 行の箱, moji 行の文, aida 行間の箱, naka その中身 }]
class Narabi {
  constructor(oya, kumi, o = {}) {
    this.oya = oya; this.o = o; this.x = kumi.map(k => ({ ...k, ji: new MA.Gyo(k.gyo, k.dan || [k.moji], k.tsuzuki) })); this.k = new MA.Kusari(kumi.length); if (o.kr) this.k.kr = o.kr; if (o.kf !== undefined) this.k.kf = o.kf; this.aki = -1; this.mieru = true;
    new IntersectionObserver(r => { this.mieru = r[r.length - 1].isIntersecting; if (this.mieru) { this.mada = true; MA.okosu(); } }, { rootMargin: '20% 0px' }).observe(oya); this.koma = MA.koma(dt => this.egaku(dt));
  }
  oku(T, h0, hm, G) { const W = this.oya.clientWidth; this.W = W; this.G = G; this.x.forEach(x => x.ji.hakaru(W)); this.k.oku(T, h0, hm); this.neru(); this.k.ochitsuku(); this.mada = true; MA.okosu(); }
  neru() { for (let i = 0; i < this.x.length; i++) this.k.G[i] = i === this.aki ? this.G[i] : 0; }
  hiraku(i) { if (i === this.aki) return; this.aki = i; this.neru(); if (!MA.ugoki()) this.k.ochitsuku(); this.mada = true; MA.okosu(); }
  egaku(dt) {
    if (!this.W || !this.mieru || !(this.k.ug || this.mada)) return false; const k = this.k; this.mada = false; let ug = MA.ugoki() ? k.susumu(dt) : false;
    this.x.forEach((x, i) => { const r = Math.max(0, k.r[i]), g = Math.max(0, k.g[i]); if (x.el) x.el.style.transform = `translateY(${px(k.y[i])})`; x.gyo.style.height = px(r); if (x.aida) { x.aida.style.height = px(g); x.aida.style.visibility = g < 1 ? 'hidden' : ''; if (x.naka) x.naka.style.transform = `translateY(${px((g - this.G[i]) / 2)})`; } if (x.ji.egaku(r, dt)) ug = true; });
    if (this.o.ato) this.o.ato(k); this.mada = ug; return ug;
  }
}

// 実務支援：画面にとどまる3行。読み進むと、開いている行間が上から下へ移る
const naosu = [];
function butai() {
  const dai = $('.wa-dai'), mado = $('.wa-mado'), kou = $$('.wa-kou'); if (!dai) return;
  const N = new Narabi(mado, kou.map(e => { const a = $('.wa-gyo a', e), o = $('.wa-aida', e), n = tsukuru('div', 'wa-oku'); while (o.firstChild) n.appendChild(o.firstChild); o.appendChild(n); return { el: e, gyo: a, moji: a.textContent.trim(), aida: o, naka: n }; }), { kr: 5200, kf: 60 });
  let ue = 0, zen = 1, T = 0;
  naosu.push(() => {
    const s = root.classList.contains('shizuka'); T = mado.clientHeight; if (s) { N.W = 0; N.x.forEach(x => { x.el.style.transform = x.aida.style.height = x.aida.style.visibility = x.naka.style.height = x.naka.style.transform = x.gyo.style.height = ''; x.ji.hakaru(mado.clientWidth); x.ji.egaku(x.gyo.clientHeight, 0); }); return; }
    const sp = hosoi.matches, iru = () => Math.max(...N.x.map(x => { x.naka.style.height = 'auto'; return x.naka.offsetHeight; })); mado.classList.remove('komaka');
    if (sp && iru() > T - 108) mado.classList.add('komaka'); const G = Math.round(sp ? hasami(iru(), T * .5, T - 90) : Math.max(iru(), T * .55)); ue = dai.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(mado).top); zen = Math.max(1, dai.offsetHeight - T);
    N.x.forEach(x => { x.naka.style.height = G + 'px'; }); N.oku(T, N.x.map(() => T / 3), N.x.map(() => T * .07), N.x.map(() => G)); mite();
  });
  const mite = () => { if (root.classList.contains('shizuka') || !T) return; const q = (scrollY - ue) / zen; N.hiraku(q < .015 ? -1 : q < .34 ? 0 : q < .67 ? 1 : 2); };
  addEventListener('scroll', mite, { passive: true });
  N.x.forEach((x, i) => x.gyo.addEventListener('focus', () => { if (x.gyo.matches(':focus-visible') && !root.classList.contains('shizuka')) { scrollTo({ top: ue + zen * [.16, .5, .85][i], behavior: 'instant' }); mite(); } }));
}

// 代表ノート：3行の壁。触れた行の下に、一文
function nooto() {
  const ul = $('.no-l'); if (!ul) return; let N = null;
  naosu.push(() => {
    const ugo = !hosoi.matches && mausu.matches && !root.classList.contains('shizuka'), li = $$('li', ul), W = ul.clientWidth;
    ul.classList.toggle('no-ugo', ugo);
    if (ugo) {
      if (!N) { N = new Narabi(ul, li.map(e => { const p = $('p', e); if (!$('span', p)) { const s = tsukuru('span'); s.textContent = p.textContent; p.textContent = ''; p.appendChild(s); } return { el: e, gyo: $('a', e), moji: $('.no-dai', e).textContent.trim(), aida: p, naka: p.firstChild }; }), { kf: 40 }); N.aki = 0; li.forEach((e, i) => { e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') N.hiraku(i); }); $('a', e).addEventListener('focus', () => N.hiraku(i)); }); }
      li.forEach(e => { const g = $('a', e)._g; if (g) g.el.forEach(z => { z.style.display = 'none'; }); }); N.x.forEach(x => { x.ji.el.forEach(z => { z.style.display = ''; }); x.ji.hakaru(W); }); const h = N.x.map(x => hasami(W / x.ji.ws[0][0] * 100 / 1.75, 54, 132)), G = Math.round(hasami(W * .062, 64, 96)), T = Math.round(h.reduce((a, b) => a + b) + G * .55); ul.style.height = T + 'px'; N.x.forEach(x => { x.naka.style.height = x.naka.style.lineHeight = G + 'px'; }); N.oku(T, h, h.map(v => Math.max(44, v * .4)), h.map(() => G));
    } else { if (N) { N.W = 0; ul.style.height = ''; N.x.forEach(x => { x.el.style.transform = x.aida.style.height = x.aida.style.visibility = x.naka.style.height = x.naka.style.transform = x.naka.style.lineHeight = ''; x.ji.el.forEach(e => { e.style.display = 'none'; }); }); } li.forEach(e => { const a = $('a', e), m = $('.no-dai', a), dan = hosoi.matches ? (m.dataset.sp || '').split('|').filter(Boolean) : []; hiraDan(a, dan.length ? dan : [m.textContent.trim()], W); }); }
  });
}
// 動かない平たい行。字の形から高さを決めて、左右いっぱいに置く
function hiraDan(a, dan, W, hi = 1.75, saidai = 132) {
  const na = dan.join('|'); if (a._na !== na) { a._na = na; if (a._g) a._g.el.forEach(e => e.remove()); a._g = new MA.Gyo(a, dan); } const g = a._g; g.el.forEach(e => { e.style.display = ''; }); g.hakaru(W); g.ws.forEach(w => w.splice(1)); const l = hasami(W / Math.max(...g.ws.map(w => w[0])) * 100 / hi, 26, saidai); a.style.height = px(l * dan.length); g.egaku(l * dan.length, 0);
}

// 書く欄：上の行と下の行のあいだに書く。書くほど広がり、上下の行がその分平たくなる
function kaku() {
  const f = $('.so-f'); if (!f) return; const ue = $('.so-ue', f), sita = $('.so-sita', f), ma = $('.so-ma', f), q = $('#q');
  if (!$('span', ue)) { const s = tsukuru('span'); s.textContent = ue.textContent; ue.textContent = ''; ue.appendChild(s); }
  const N = new Narabi(f, [{ gyo: ue, moji: ue.textContent.trim(), aida: ma }, { gyo: sita, moji: sita.textContent.trim() }], { kf: 0 });
  let m0 = 0, mx = 0;
  if (window.IntersectionObserver) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { ma.classList.add('mita'); o.disconnect(); } }, { threshold: .6 }).observe(ma);   // 見えたら、しるしの線が4回だけ点滅する
  const hiroge = () => {
    const n = q.value.length, on = d.activeElement === q; q.style.height = 'auto'; q.style.height = '0px'; const naka = q.scrollHeight; q.style.height = ''; const G = hasami(Math.max(naka + 36, m0 * (n || on ? 1.18 : 1)), m0, mx);
    q.style.paddingTop = px(Math.max(0, (G - naka) / 2)); N.G = [G, 0]; N.aki = 0; N.neru(); if (!MA.ugoki()) N.k.ochitsuku(); N.mada = true; MA.okosu();
  };
  naosu.push(() => { const W = f.clientWidth, sp = hosoi.matches; N.x.forEach(x => x.ji.hakaru(W)); m0 = sp ? 118 : 138; mx = sp ? 250 : 300; const a = W / N.x[0].ji.ws[0][0] * 100 / 1.5, b = Math.max(56, W / N.x[1].ji.ws[0][0] * 100 / 1.75), T = Math.round(a + b + m0); N.oku(T, [a * (1 + m0 / (a + b)), b * (1 + m0 / (a + b))], [Math.min(20, a * .5), Math.max(44, b * .3)], [m0, 0]); N.aki = 0; hiroge(); N.k.ochitsuku(); });
  q.addEventListener('input', () => { q.value = q.value.replace(/\n/g, ''); hiroge(); }); q.addEventListener('focus', hiroge); q.addEventListener('blur', hiroge); q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sita.focus(); } }); $('.so-f').addEventListener('submit', e => e.preventDefault());
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ q: q.value })); const hajime = s => { if (s && s.q && !q.value) { q.value = s.q; hiroge(); } }; if (hot && hot.ready) hot.ready(hajime); else hajime(hot && hot.data);
}

// ご相談の例：閉じた3行。押した行の下が開く
const REI_SP = { 'example-stock': '在庫の評価額は分かるが、|その根拠が残っていない。', 'example-control': '監査で不備を指摘された。|手順を変える必要があるか。', 'example-ipo': '上場を決める前に、|今の体制で足りるか知りたい。' };
function rei() {
  const el = $('.rei-kabe'); if (!el) return;
  $$('.t-rei', el).forEach(t => {
    const n = $('.t-rei-naka', t), q = $('.t-rei-dai', t), g = tsukuru('div', 'rei-gumi'); t.classList.add('t'); n.classList.add('t-naka'); q.classList.add('t-toi');
    while (n.firstChild) g.appendChild(n.firstChild); n.appendChild(g); q.dataset.pc = q.textContent.trim(); q.dataset.sp = REI_SP[t.id] || q.dataset.pc;
  });
  if (!$('.t', el)) return; const k = new MA.Kabe(el); MA.kabe.push(k); const saki = () => Math.max(0, $$('.t-rei', el).findIndex(t => '#' + t.id === location.hash)); k.hiraku(saki()); k.k.ochitsuku(); addEventListener('hashchange', () => { if (/^#example-/.test(location.hash)) k.hiraku(saki()); }); let j = 0; d.addEventListener('ma:ji', () => { j++; });
  naosu.push(() => { if (k.sp !== hosoi.matches) k.kumitate(); else if (k.W !== el.clientWidth || k._j !== j) { k._j = j; k.hakaru(); } });
}

// 上の「お問い合わせ」は、同じ言葉が画面に無いときだけ出す
function annai() { const m = new Set(), io = new IntersectionObserver(r => { r.forEach(e => e.isIntersecting ? m.add(e.target) : m.delete(e.target)); root.classList.toggle('deta', !m.size); }, { rootMargin: '-60px 0px 0px' }); $$('.ha-oshi,.so-f,.ashi').forEach(e => io.observe(e)); }

// 動かない小さな壁（成果物の例）。行の高さは CSS
$$('.mi-ka b').forEach(b => MA.hira(b, [b.textContent.trim()]));

// ── はじめる ─────────────────────────────────
kabeKumu(location.hash && location.hash !== '#top' || scrollY > innerHeight * .6); butai(); rei(); nooto(); kaku(); annai();
const zenbu = () => { if (katachi !== (hosoi.matches ? 's' : 'h')) kabeKumu(true); else kabe.forEach(k => { if (k.el.clientWidth !== k.W || k.jiban !== kabe.jiban || !hosoi.matches && k.vh !== innerHeight) { k.jiban = kabe.jiban; k.vh = innerHeight; k.hakaru(); } }); naosu.forEach(f => f()); };
d.addEventListener('ma:ji', () => { kabe.jiban = (kabe.jiban || 0) + 1; }); d.addEventListener('ma:naoshita', zenbu); if (daimei) naosu.push(() => { daimei.hakaru(); daimei.okuru(); }); naosu.forEach(f => f()); MA.naosu();
kabe9.removeAttribute('data-matsu'); (d.fonts ? d.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { window.__ready = true; }, 80));
window.__kabe = kabe; window.__dai = daimei;
