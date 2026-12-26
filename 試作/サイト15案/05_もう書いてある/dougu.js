// 小さな道具：要素を選ぶ・作る／1本のコマ送り／始まりが速く、止まり際の長いばね
export const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const bunsetsu = e => e.bun ??= $$('.nb', e).map(x => x.textContent);
export const tsukuruE = (tag, o, ...ko) => { const e = Object.assign(document.createElement(tag), o); e.append(...ko); return e; };
export const zokusei = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); return e; };
export const hasami = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const semaiKa = () => matchMedia('(max-width:699px)').matches;
export const ugoki = !matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── コマ送り。見えていて、動くものがある間だけ回る ──
const bamen = [];
let koma = 0, mae = 0;
export const susumu = dt => { let u = false; for (const b of bamen) if (b.mieru !== false && b.tick(dt)) u = true; return u; };
const mawasu = t => { koma = 0; const dt = mae ? Math.min(0.04, (t - mae) / 1000) : 1 / 60; mae = t; if (susumu(dt)) okiru(); else mae = 0; };
export function okiru() { if (!koma && !window.__manual && !document.hidden) koma = requestAnimationFrame(mawasu); }
window.__tick = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) susumu(dt); };
document.addEventListener('visibilitychange', () => { mae = 0; okiru(); });
const mihari = new IntersectionObserver(l => { for (const e of l) { e.target.bamen.mieru = e.isIntersecting; if (e.isIntersecting) okiru(); } }, { rootMargin: '80px' });
export function kuwaeru(el, b) { bamen.push(b); if (el) { el.bamen = b; mihari.observe(el); } }

// ── ばね。to へ向かう x。速く付く分（強さ w）と、ゆっくり詰める分（長さ s 秒）に分けて動かす ──
const YUKKURI = 0.2;
export const bane = (x, w = 20, s = 0.26) => ({
  to: x, x, a: x * (1 - YUKKURI), b: x * YUKKURI, v: 0,
  oku(x) { this.to = this.x = x; this.a = x * (1 - YUKKURI); this.b = x * YUKKURI; this.v = 0; },
  tick(dt, komaka = 0.0004) {
    if (this.x === this.to && !this.v) return false;
    if (!ugoki) { this.oku(this.to); return false; }
    const n = Math.max(1, Math.ceil(dt * 240 - 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += (w * w * (this.to * (1 - YUKKURI) - this.a) - 2 * w * this.v) * h; this.a += this.v * h;
      this.b += (this.to * YUKKURI - this.b) * (1 - Math.exp(-h / s));
    }
    this.x = this.a + this.b;
    if (Math.abs(this.x - this.to) < komaka && Math.abs(this.v) < komaka * 10) { this.oku(this.to); return false; }
    return true;
  },
});
