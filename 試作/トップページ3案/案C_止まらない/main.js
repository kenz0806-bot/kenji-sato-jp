// 案C「止まらない。」
// 決まり：朱色は「人」だけ。人がつくと字が立ち、人が消えると止まる。
import { JI, KUMI, KOTOBA } from './glyphs.js';

const HITO = '#dc1f26', KURO = '#0a0a0b', SHIRO = '#ffffff';
const root = document.documentElement;
const shizuka = root.classList.contains('shizuka');          // 動きを減らす設定
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const norm = (v, a, b) => clamp((v - a) / (b - a));
const tane = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };   // 決まった乱数
const mazeru = (a, b, t) => {                                 // 2色を混ぜる（#rrggbb）
  const f = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map(i => Math.round(lerp(f(a, i), f(b, i), t))).join(',')})`;
};

// ページ全体の状態。inai＝人がいない（長押し中）
const yo = { t: 0, inai: false, tc: -9, v: 0, y: scrollY, mx: .5, my: .5, px: -999, py: -999 };      // mx,my＝ポインタの位置（なめらかに追う）
const mausu = { x: .5, y: .5 };

/* ------------------------------------------------------------------ 見出しの文字を「人」と「それ以外」に分ける */
function jika(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ns = [];
  while (w.nextNode()) if (!w.currentNode.parentElement.closest('.ji')) ns.push(w.currentNode);
  const y = Math.round(innerHeight * 1.35 / parseFloat(getComputedStyle(el).fontSize) * 1000);      // 画面の下まで落ちる距離（升目の単位）
  let n = 0;
  for (const t of ns) {
    const f = document.createDocumentFragment();
    let buf = '';
    for (const c of t.textContent) {
      if (!JI[c]?.m) { buf += c; continue; }
      if (buf) f.append(buf); buf = '';
      const s = document.createElement('span');
      s.className = 'ji'; s.textContent = c; n++;
      s.style.cssText = `--d:${(tane(n + c.charCodeAt(0)) * .18).toFixed(2)}s;--r:${Math.round(tane(n * 3 + 1) * 160 - 80)}deg;--x:${Math.round(tane(n * 5 + 2) * 3000 - 1500)}px;--y:${y}px`;
      s.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 1000 1000" aria-hidden="true"><path d="${JI[c].r}"/><path class="m" d="${JI[c].m}"/></svg>`);
      f.append(s);
    }
    if (buf) f.append(buf);
    t.replaceWith(f);
  }
}

/* ------------------------------------------------------------------ 人（にんべん・ひとやね） */
// x・y は「字の大きさ＝1」を単位にした、収まる場所からのずれ
class Hito {
  constructor(man) {
    this.kaku = man.map(k => new Path2D(k.d));
    this.yane = man.length === 1;
    this.mode = 'soto'; this.x = this.y = this.r = 0; this.muki = 1; this.ph = 0; this.ashi = 0; this.T = 0;
  }
  kuru(kata, D, matsu = 0) { Object.assign(this, { mode: 'kuru', kata: this.yane ? 'ochi' : kata, D, T: -matsu, muki: 1, ph: 0, r: 0 }); this.ichi(0); }
  saru(ochiru) {                                              // 去る：走って戻る／落ちる
    if (this.mode === 'soto') return;
    this.mode = ochiru || this.yane ? 'ochiru' : 'saru'; this.T = 0;
    this.vx = ochiru ? (tane(this.D * 7.7) - .5) * 1.6 : 0; this.vy = ochiru || this.yane ? -2.4 : 0; this.vr = (tane(this.D * 3.3) - .5) * 7;
  }
  tsuku() { this.mode = 'iru'; this.x = this.y = this.r = this.ashi = 0; this.muki = 1; }
  ichi(e) {
    const D = this.D;
    this.x = this.y = this.r = 0; this.ashi = 1;
    if (this.kata === 'hashiri') { this.x = -D * (1 - Math.pow(e, 1.25)); this.y = -Math.abs(Math.sin(this.ph)) * .075; this.r = .13; }
    else if (this.kata === 'ochi') { this.y = -D * (1 - e * e); this.r = (1 - e) * .55; this.ashi = 0; }
    else if (this.kata === 'tobi') { this.x = -D * (1 - e); this.y = -4 * .62 * e * (1 - e) - .5 * (1 - e); this.r = -.7 * (1 - e); this.ashi = .8; }
    else if (this.kata === 'noboru') { const k = Math.min(5, Math.floor(e * 6)), f = e * 6 - k; this.y = D * (1 - (k + (1 - (1 - f) ** 3)) / 6); this.r = (k % 2 ? 1 : -1) * .1 * (1 - f); this.ashi = .7; }
    else if (this.kata === 'sotto') { const n = 7, k = Math.min(n - 1, Math.floor(e * n)), f = clamp((e * n - k) * 1.7); this.x = -D * (1 - (k + f * f * (3 - 2 * f)) / n); this.y = -Math.sin(f * Math.PI) * .035; this.r = .05; this.ph = Math.PI * (k + f); this.ashi = .75; }
  }
  nagasa() { return { hashiri: clamp(this.D * .4, .5, 1.15), ochi: .34, tobi: .62, noboru: .95, sotto: 1.75 }[this.kata]; }
  step(dt) {                                                  // 着いた瞬間だけ true を返す
    this.T += dt;
    if (this.mode === 'kuru') {
      if (this.T < 0) { this.ichi(0); return false; }
      this.ph += dt * 19;
      const e = this.T / this.nagasa();
      if (e >= 1) { this.tsuku(); return true; }
      this.ichi(e);
    } else if (this.mode === 'saru') {
      this.muki = -1; this.ph += dt * 21; this.ashi = 1; this.r = .16; this.vx -= dt * 9; this.x += this.vx * dt; this.y = -Math.abs(Math.sin(this.ph)) * .08;
      if (this.x < -this.D - 1.5) this.mode = 'soto';
    } else if (this.mode === 'ochiru') {
      this.vy += dt * 13; this.x += this.vx * dt; this.y += this.vy * dt; this.r += this.vr * dt;
      if (this.y > 5) this.mode = 'soto';
    }
    return false;
  }
  draw(cx, col) {                                             // 1000×1000 の升目の座標系で描く
    if (this.mode === 'soto' || this.T < 0 && this.mode === 'kuru') return;
    const px = this.yane ? 500 : 215, py = this.yane ? 470 : 965;
    cx.save(); cx.fillStyle = col;
    cx.translate(this.x * 1000 + px, this.y * 1000 + py); cx.rotate(this.r * this.muki); cx.scale(this.muki, 1); cx.translate(-px, -py);
    if (this.yane || this.ashi < .02) for (const k of this.kaku) cx.fill(k);
    else {
      const a = Math.sin(this.ph) * .6 * this.ashi;
      cx.save(); cx.translate(240, 300); cx.rotate(-a * .22); cx.translate(-240, -300); cx.fill(this.kaku[0]); cx.restore();
      for (const s of [1, -1]) { cx.save(); cx.translate(219, 250); cx.rotate(a * s); cx.translate(-219, -250); cx.fill(this.kaku[1]); cx.restore(); }   // 脚を2本にして走らせる
    }
    cx.restore();
  }
}

/* ------------------------------------------------------------------ 字：1画ずつばねで動く */
const KEYS = ['x', 'y', 'sx', 'sy', 'r'], KATASA = { x: 520, y: 520, sx: 480, sy: 480, r: 300 }, TOME = { x: 27, y: 27, sx: 25, sy: 25, r: 17 };
class Moji {
  constructor(key) {
    const k = KUMI[key];
    this.key = key; this.t = Math.random() * 9; this.tsuita = false; this.mayoi = 1; this.nobi = 0; this.hito = new Hito(k.man);
    this.kaku = k.kaku.map(({ d, a, b }) => {
      const w = b[2] - b[0], h = b[3] - b[1];
      const B = { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, sx: 1, sy: 1, r: 0 };
      const A = { x: (a[0] + a[2]) / 2, y: (a[1] + a[3]) / 2, sx: (a[2] - a[0]) / w, sy: (a[3] - a[1]) / h, r: 0 };
      return { p: new Path2D(d), w, h, A, B, c: { ...A }, v: { x: 0, y: 0, sx: 0, sy: 0, r: 0 }, m: { ...A } };
    });
    this.jiku = this.kaku.reduce((m, q) => q.h / q.w > m.h / m.w ? q : m);      // いちばん縦に長い画（伸の縦棒）
  }
  sugu(on) { this.tsuita = on; this.mayoi = on ? 0 : 1; this.kaku.forEach((q, i) => { this.mokuhyo(q, i); Object.assign(q.c, q.m); KEYS.forEach(k => q.v[k] = 0); }); on ? this.hito.tsuku() : this.hito.mode = 'soto'; }
  mokuhyo(q, i) {                                             // その時々の「行きたい場所」
    const s = this.tsuita ? q.B : q.A, m = q.m, t = this.t;
    m.x = s.x; m.y = s.y; m.sx = s.sx; m.sy = s.sy; m.r = 0;
    const oku = tane(i * 5 + 3) * 2 - 1;                       // 画ごとに奥行きを変え、ポインタでずれて見せる
    m.x += (yo.mx - .5) * 74 * oku; m.y += (yo.my - .5) * 46 * oku;
    if (shizuka) return;
    if (yo.inai) { m.r = (tane(i * 3 + 1) - .5) * .22; m.y += 14 + 26 * tane(i + 2); return; }          // 人がいない：くずれかける
    if (!this.tsuita) {
      if (this.key === '信') m.x += Math.sin(t * 7.3 + i * 2.4) * 30 + Math.sin(t * 12.1 + i * 5) * 13;    // 言：口々にざわつく
      if (this.key === '働') { m.x += Math.sin(t * 5.4) * 78; m.y -= Math.abs(Math.cos(t * 5.4)) * 34; m.r = Math.sin(t * 5.4) * .035; }   // 動：動いているだけ
      if (this.key === '伺' || this.key === '伸') m.y += Math.sin(t * 2 + i) * 5;
    } else {
      if (this.key === '働' && q.B.x > 660) m.y -= Math.max(0, Math.sin(t * 7)) * 22;                       // 働：力がきちんと上下する
      if (this.key === '伸' && q === this.jiku) { m.sy = 1 + this.nobi; m.y -= this.nobi * q.h / 2; }       // 伸：軸が天井を抜ける
    }
  }
  shogeki(vx, vy, chikara = 1) { this.kaku.forEach((q, i) => { const f = chikara * (1.15 - Math.abs(q.c.x - 300) / 1300); q.v.x += vx * f; q.v.y += vy * f; q.v.r += (tane(i + 9) - .5) * 5 * chikara; }); }
  step(dt) {
    this.t += dt;
    const tuku = this.hito.step(dt);
    if (tuku) { this.tsuita = true; this.hito.yane ? this.shogeki(0, 2300) : this.shogeki(2500, 0); }
    this.mayoi += ((this.tsuita ? 0 : 1) - this.mayoi) * (1 - Math.exp(-dt * (this.tsuita ? 16 : 3)));
    const n = Math.ceil(dt / .007), h = dt / n;
    this.kaku.forEach((q, i) => {
      this.mokuhyo(q, i);
      for (let j = 0; j < n; j++) for (const k of KEYS) { q.v[k] += ((q.m[k] - q.c[k]) * KATASA[k] - q.v[k] * TOME[k]) * h; q.c[k] += q.v[k] * h; }
    });
    return tuku;
  }
  kakuDraw(cx, q, dx, dy) { cx.save(); cx.translate(q.c.x + dx, q.c.y + dy); cx.rotate(q.c.r); cx.scale(q.c.sx, q.c.sy); cx.translate(-q.B.x, -q.B.y); cx.fill(q.p); cx.restore(); }
  draw(cx, x, y, size, col, hito = HITO) {
    cx.save(); cx.translate(x, y); cx.scale(size / 1000, size / 1000); cx.fillStyle = col;
    if (this.key === '何' && this.mayoi > .02 && !shizuka) {    // 可：「かもしれない」が何重にもぶれている
      for (let g = 0; g < 4; g++) {
        const a = this.t * (1.1 + g * .23) + g * 1.7, R = (60 + g * 34) * this.mayoi;
        cx.globalAlpha = .26; for (const q of this.kaku) this.kakuDraw(cx, q, Math.cos(a) * R, Math.sin(a * 1.3) * R * .7);
      }
      cx.globalAlpha = 1 - this.mayoi * .72;
    }
    for (const q of this.kaku) this.kakuDraw(cx, q, 0, 0);
    cx.globalAlpha = 1;
    this.hito.draw(cx, hito);
    cx.restore();
  }
}

/* ------------------------------------------------------------------ 字の判子（同じ字を何度も描くため、先に絵にしておく） */
const hanko = new Map(), michi = new Map(), yotei = [];
let ryo = 0;
function kata2(c, bubun) { const k = c + bubun; let p = michi.get(k); if (!p) michi.set(k, p = new Path2D(JI[c][bubun])); return p; }
function han(c, bubun, px, col) {
  px = Math.min(px, 300);
  const k = c + bubun + px + col; let v = hanko.get(k);
  if (!v) {
    v = document.createElement('canvas'); v.width = v.height = px;
    const g = v.getContext('2d'); g.scale(px / 1000, px / 1000); g.fillStyle = col; g.fill(kata2(c, bubun));
    if ((ryo += px * px) > 34e6) { hanko.clear(); ryo = px * px; }
    hanko.set(k, v);
  }
  return v;
}
function yobi(ms) { const t = performance.now(); while (yotei.length && performance.now() - t < ms) { const [c, b, px, col] = yotei.shift(); if (JI[c][b]) han(c, b, px, col); } }   // 止まって見える間に少しずつ作る
function egaku(cx, c, bubun, x, y, z, col) { cx.save(); cx.translate(x, y); cx.scale(z / 1000, z / 1000); cx.fillStyle = col; cx.fill(kata2(c, bubun)); cx.restore(); }

/* ------------------------------------------------------------------ 場面の土台 */
const bamen = [];
let shitsu = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 2);      // 画の細かさ。重ければ自動で下げる
const mieruKa = new IntersectionObserver(es => es.forEach(e => { const b = e.target.__ba; b.mieru = e.isIntersecting; if (b.mieru) b.naosu(); }), { rootMargin: '6% 0px' });
class Ba {
  constructor(sec) {
    Object.assign(this, { sec, stage: $('.stage', sec), cv: $('canvas', sec), kuroji: sec.dataset.tone === 'kuro', mieru: false, w: 0, h: 0, yure: 0, kurasa: 0, pin: sec.classList.contains('pin') });
    this.cx = this.cv.getContext('2d'); this.L = parseFloat(getComputedStyle(sec).getPropertyValue('--L')) || 0;
    this.stage.__ba = this; bamen.push(this); mieruKa.observe(this.stage);
  }
  naosu() {
    const r = this.stage.getBoundingClientRect(), W = Math.round(r.width * shitsu), H = Math.round(r.height * shitsu);
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    this.w = r.width; this.h = r.height; this.ue = $('.top').offsetHeight; this.pad = parseFloat(getComputedStyle($('.top')).paddingLeft); this.semai = r.width <= 900;
    this.narabe?.();
    if (shizuka) this.koma(0);
  }
  p() { return -this.sec.getBoundingClientRect().top / this.h; }       // 0＝画面に留まり始め。単位は画面の高さ
  oshidashi(p) { return this.pin ? clamp(p - this.L) : 0; }             // 次の場面にかぶさられている割合
  iro() { return { bg: mazeru(this.kuroji ? KURO : SHIRO, KURO, this.kurasa), ji: mazeru(this.kuroji ? SHIRO : KURO, '#66666c', this.kurasa) }; }
  frame(dt) {
    this.kurasa += ((yo.inai ? 1 : 0) - this.kurasa) * (1 - Math.exp(-dt * 16)); if (this.kurasa < .004) this.kurasa = 0;
    this.yure *= Math.exp(-dt * 9);
    this.koma(dt);
  }
  hajime(bg) {
    const c = this.cx; c.setTransform(shitsu, 0, 0, shitsu, 0, 0); c.fillStyle = bg; c.fillRect(0, 0, this.w, this.h);
    if (this.yure > .3) c.translate((Math.random() - .5) * this.yure, (Math.random() - .5) * this.yure);
    return c;
  }
}

/* ------------------------------------------------------------------ 1. 止 → 企 → 止まらない */
class Hajimari extends Ba {
  constructor(sec) {
    super(sec);
    this.obi = $('.obi', sec); this.gyo = []; this.spd = 0; this.ikioi = 0; this.big = new Moji('企');
    this.T = shizuka || scrollY > innerHeight * .3 ? 99 : 0;
    if (this.T === 99) this.hajimatta(); 
  }
  hajimatta() { root.classList.add('ochita', 'hajimatta'); this.owari = true; this.spd = shizuka ? 0 : 1; }
  narabe() {
    const s = this.stage.getBoundingClientRect(), b = this.obi.getBoundingClientRect(), top = this.ue, b0 = b.top - s.top, b1 = b.bottom - s.top;
    const want = clamp(this.w * .088, 62, 176), mae = this.gyo; this.gyo = [];
    let n = 0;
    for (const [y0, y1] of [[top, b0], [b1, this.h]]) {
      if (y1 - y0 < 30) continue;
      const k = Math.max(1, Math.round((y1 - y0) / want)), rh = (y1 - y0) / k;
      for (let i = 0; i < k; i++, n++) {
        const size = rh * .9, go = [...KOTOBA].sort((p, q) => tane(p.charCodeAt(0) * (n + 1)) - tane(q.charCodeAt(0) * (n + 1)));
        if (y0 === top && i === k - 1) { go.splice(go.indexOf('企業'), 1); go.unshift('企業'); this.fk = this.gyo.length; }
        const ji = []; let x = 0;
        for (const w of go) { for (const c of w) { ji.push({ c, x, m: !!JI[c].m, a: tane(n * 97 + x), b: tane(n * 31 + x * 1.7), d: tane(n * 13 + x * 2.3) }); x += size * .985; } x += size * .42; if (x > this.w * 1.7 + size * 6) break; }
        this.gyo.push({ y: y0 + i * rh + (rh - size) / 2, y0: y0 + i * rh, rh, size, ji, L: x, muki: n % 2 ? 1 : -1, hayasa: (112 + 96 * tane(n + 5)) * clamp(this.w / 1100, .62, 1.5), off: mae[n]?.off ?? (n === this.fk ? -this.w * .34 : tane(n + 3) * 900) });
      }
    }
    const sumi = new Set();
    for (const [bubun, col] of [['r', KURO], ['m', HITO], ['r', '#47474c']]) for (const g of this.gyo) for (const j of g.ji) { const px = Math.max(16, Math.round(g.size * shitsu)), k = j.c + bubun + px + col; if (!sumi.has(k)) { sumi.add(k); yotei.push([j.c, bubun, px, col]); } }
  }
  hitotsu(c, g, j, x, md) {                                    // 列の1字を描く
    const px = Math.max(16, Math.round(g.size * shitsu));
    if (md.tilt) { c.save(); c.translate(x + g.size / 2, g.y + g.size); c.rotate((j.a - .5) * .3 * md.tilt); c.drawImage(han(j.c, 'r', px, md.ji), -g.size / 2, -g.size, g.size, g.size); c.restore(); }
    else c.drawImage(han(j.c, 'r', px, md.ji), x, g.y, g.size, g.size);
  }
  hitobito(c, g, j, x) {                                       // 列の中の人。消えるときは跳ねて落ち、戻るときは降ってくる
    const px = Math.max(16, Math.round(g.size * shitsu)), t = yo.t - yo.tc; let dx = 0, dy = 0, r = 0;
    if (yo.inai) { const u = t - j.a * .16; if (u > 0) { dx = (j.b - .5) * 620 * u; dy = -430 * u + 2300 * u * u; r = (j.d - .5) * 11 * u; } if (g.y + dy > this.h + g.size) return; }
    else if (t < .95) { const e = clamp((t - j.a * .4) / .4); dy = -(1 - e * e) * (g.y + g.size * 2); r = (1 - e) * (j.d - .5) * 1.6; }
    if (!yo.inai && yo.py > g.y0 && yo.py < g.y0 + g.rh && Math.abs(yo.px - x - g.size / 2) < g.size * .8 && !(yo.t - j.h < .5)) j.h = yo.t;      // ポインタが触れた人は跳ねる
    const u2 = (yo.t - j.h) / .44; if (u2 >= 0 && u2 < 1) { dy -= Math.sin(u2 * Math.PI) * g.size * .5; r += Math.sin(u2 * Math.PI * 2) * .22; }
    const im = han(j.c, 'm', px, HITO);
    if (!dx && !dy) { c.drawImage(im, x, g.y, g.size, g.size); return; }
    c.save(); c.translate(x + g.size / 2 + dx, g.y + g.size / 2 + dy); c.rotate(r); c.drawImage(im, -g.size / 2, -g.size / 2, g.size, g.size); c.restore();
  }
  meguru(f) { for (const g of this.gyo) { let x = -(((g.off % g.L) + g.L) % g.L); while (x < this.w) { for (const j of g.ji) { const X = x + j.x; if (X > this.w) break; if (X > -g.size) f(g, j, X); } x += g.L; } } }
  koma(dt) {
    const c = this.cx, w = this.w, h = this.h;
    if (!this.gyo.length) return;
    this.T += dt; const T = this.T;
    // 速さ：人がいなくなると急ブレーキ。戻ると勢いがつく。スクロールでも加速
    this.ikioi *= Math.exp(-dt * 1.6);
    const aim = yo.inai ? 0 : (T < .95 ? 0 : 1);
    this.spd += (aim - this.spd) * (1 - Math.exp(-dt * (yo.inai ? 14 : 3.2)));
    const v = this.spd * (1 + this.ikioi + clamp(Math.abs(yo.v) / 420, 0, 7));
    for (const g of this.gyo) g.off -= g.muki * g.hayasa * v * dt;

    if (!this.owari) return this.makuake(c, w, h, T, dt);
    const q = clamp((yo.t - yo.tc) / .17), ima = { bg: yo.inai ? KURO : SHIRO, ji: yo.inai ? '#47474c' : KURO, tilt: yo.inai ? 1 : 0 }, mae = { bg: yo.inai ? SHIRO : KURO, ji: yo.inai ? KURO : '#47474c', tilt: yo.inai ? 0 : 1 };
    this.hajime(q < 1 ? mae.bg : ima.bg);
    if (q < 1) { this.meguru((g, j, x) => this.hitotsu(c, g, j, x, mae)); c.save(); c.beginPath(); c.rect(0, 0, w, h * q); c.clip(); c.fillStyle = ima.bg; c.fillRect(0, 0, w, h); }
    this.meguru((g, j, x) => this.hitotsu(c, g, j, x, ima));
    if (q < 1) c.restore();
    this.meguru((g, j, x) => { if (j.m) this.hitobito(c, g, j, x); });
  }
  makuake(c, w, h, T, dt) {                                    // 幕開け：止 → 人が降ってきて 企 → 引いて、動き出す
    const HIT = .84, Z0 = 1.12, Z1 = 1.86, yoko = w > h, big = Math.min(w * .96, yoko ? h * .885 : h), g = this.gyo[this.fk];
    if (T > .5 && this.big.hito.mode === 'soto' && !this.big.tsuita) this.big.hito.kuru('ochi', 1.5);
    if (this.big.step(dt)) { this.yure = 34; this.tHit = T; root.classList.add('ochita'); }
    const q = this.tHit ? clamp((T - this.tHit) / .12) : 0, z = norm(T, Z0, Z1), e = z < .5 ? 16 * z ** 5 : 1 - (-2 * z + 2) ** 5 / 2;
    if (!this.obiDeta && T > Z1 - .3) { this.obiDeta = true; root.classList.add('hajimatta'); }
    this.hajime(q >= 1 ? SHIRO : KURO);
    const s = Math.pow(big / g.size, 1 - e), hx = ((g.off % g.L) + g.L) % g.L; let kx = -hx; if (kx < -g.size) kx += g.L;       // 「企」の升の位置
    const mx = kx + g.size / 2, my = g.y + g.size / 2, X = lerp(w / 2, mx, e), Y = lerp(h * (yoko ? .466 : .5), my, e);
    if (z > 0) {                                               // 引いていくと、企はことばの列の1字だったと分かる
      c.save(); c.translate(X, Y); c.scale(s, s); c.translate(-mx, -my);
      const x0 = mx - X / s, x1 = mx + (w - X) / s, y0 = my - Y / s, y1 = my + (h - Y) / s;
      for (const r of this.gyo) {
        if (r.y0 > y1 || r.y0 + r.rh < y0) continue;
        let x = -(((r.off % r.L) + r.L) % r.L) - r.L;
        for (; x < x1; x += r.L) for (const j of r.ji) {
          const xx = x + j.x; if (xx > x1 || xx + r.size < x0 || r === g && Math.abs(xx - kx) < 1) continue;
          if (s > 1.25) { egaku(c, j.c, 'r', xx, r.y, r.size, KURO); if (j.m) egaku(c, j.c, 'm', xx, r.y, r.size, HITO); continue; }      // 大きく見えている間は形から直に描く
          const px = Math.max(16, Math.round(r.size * shitsu));
          c.drawImage(han(j.c, 'r', px, KURO), xx, r.y, r.size, r.size); if (j.m) c.drawImage(han(j.c, 'm', px, HITO), xx, r.y, r.size, r.size);
        }
      }
      c.restore();
    }
    const S = g.size * s, dx = X - S / 2, dy = Y - S / 2;
    if (q < 1) {
      this.big.draw(c, dx, dy, S, SHIRO);
      if (q > 0) { const yy = Y - S * .1; c.save(); c.beginPath(); c.rect(-80, yy * (1 - q), w + 160, lerp(0, h, q) + (q > .97 ? 80 : 0)); c.clip(); c.fillStyle = SHIRO; c.fillRect(-50, -50, w + 100, h + 100); this.big.draw(c, dx, dy, S, KURO); c.restore(); }
    } else this.big.draw(c, dx, dy, S, KURO);
    if (z >= 1) { this.owari = true; this.ikioi = 2.2; }
  }
  kawatta(inai) { if (!inai) this.ikioi = 5; else this.yure = 16; }
}

/* ------------------------------------------------------------------ 2. 会計のことばに、人が走ってくる */
const HIROI = [['借方', '企業', '会計', '信用', '価値', '貸方'], ['仕訳', '伝票', '債権', '債務', '償却', '備品'], ['合計', '倉庫', '体制', '代表', '作業', '保証'], ['金額', '個別', '検証', '任務', '使用', '件数']];
const SEMAI = [['借方', '会計', '貸方'], ['企業', '信用', '価値'], ['仕訳', '伝票', '償却'], ['合計', '倉庫', '体制'], ['債権', '債務', '備品'], ['代表', '作業', '保証']];
class Kabe extends Ba {
  narabe() {
    const s = this.stage.getBoundingClientRect(), t = $('.naka', this.sec).getBoundingClientRect().top - s.top, H = t - this.ue, tab = this.w <= 900 ? SEMAI : HIROI, n = tab[0].length;
    const masu = (this.w - this.pad * 2 + this.w * .03) / n, size = Math.min(masu / 2.3, H / 2.3), pitch = size * 1.24, gyo = Math.min(tab.length, Math.max(2, Math.floor((H - size * .2) / pitch))), y0 = this.ue + (H - gyo * pitch) / 2 + size * .1;
    const mae = this.ji; this.size = size; this.ji = []; let k = 0;
    for (let r = 0; r < gyo; r++) tab[r].forEach((w, i) => [...w].forEach((c, j) => {
      const x = this.pad + i * masu + j * size, y = y0 + r * pitch, m = JI[c].m, o = { c, x, y, m, n: k, tt: -9 };
      if (m) { const b = Object.values(KUMI); o.h = new Hito(/[会企合倉金]/.test(c) ? [{ d: m }] : KUMI['信'].man); o.hon = new Path2D(m); if (mae?.[k]?.h.mode === 'iru' || shizuka) { o.h.D = 3; o.h.tsuku(); } }
      this.ji.push(o); k++;
      const px = Math.round(size * shitsu); for (const col of m ? ['#ffffff', '#55555b'] : ['#ffffff']) yotei.push([c, 'r', px, col]); if (m) yotei.push([c, 'm', px, HITO]);
    }));
    this.toori = [...Array(this.semai ? 7 : 16)].map((_, i) => ({ h: new Hito(KUMI['信'].man), y: y0 + Math.floor(tane(i + 40) * gyo) * pitch, x: 0, v: 0, t: 0, i }));
  }
  koma(dt) {
    const p = this.p(), iku = !yo.inai && p > -.02, { bg, ji } = this.iro(), c = this.hajime(bg), z = this.size, px = Math.round(z * shitsu);
    if (iku !== this.iku) {
      this.iku = iku;
      if (iku) { this.toori.forEach(o => { o.x = -z * (1.5 + tane(o.i) * 3); o.v = (720 + 760 * tane(o.i + 7)) * clamp(this.w / 1200, .55, 1.3); o.t = -tane(o.i + 3) * 1.5; o.iku = true; }); }
      for (const o of this.ji) if (o.h) iku ? o.h.kuru('hashiri', (o.h.yane ? o.y + z * 1.3 : o.x + z * 1.2) / z, .05 + tane(o.n + 11) * 1.05) : o.h.saru(yo.inai);
    }
    for (const o of this.ji) {
      if (o.h && !shizuka) { if (o.h.step(dt)) { o.tt = yo.t; this.yure = Math.min(9, this.yure + 3); } }
      const iru = !o.h || o.h.mode === 'iru', u = yo.t - o.tt, dx = iru && u < .6 ? Math.exp(-u * 9) * Math.sin(u * 42) * z * .12 : 0;
      c.drawImage(han(o.c, 'r', px, iru && o.h ? '#ffffff' : o.h ? '#55555b' : yo.inai ? '#55555b' : '#ffffff'), o.x + (o.h?.yane ? 0 : dx), o.y + (o.h?.yane ? Math.abs(dx) : 0), z, z);
    }
    for (const o of this.ji) if (o.h) {
      if (o.h.mode === 'iru') { c.drawImage(han(o.c, 'm', px, HITO), o.x, o.y, z, z); continue; }
      c.save(); c.translate(o.x, o.y); c.scale(z / 1000, z / 1000); o.h.draw(c, HITO); c.restore();
    }
    for (const o of this.toori) {                              // 通りすぎていく人たち
      if (!o.iku) continue; o.t += dt; if (o.t < 0) continue;
      o.x += o.v * dt; if (o.x > this.w + z) { o.iku = false; continue; }
      const h = o.h; h.mode = 'kuru'; h.T = 1; h.kata = 'hashiri'; h.ph += dt * 19; h.ashi = 1; h.x = 0; h.r = .15; h.y = -Math.abs(Math.sin(h.ph)) * .08;
      c.save(); c.translate(o.x, o.y); c.scale(z / 1000, z / 1000); h.draw(c, HITO); c.restore();
    }
  }
}

/* ------------------------------------------------------------------ 3・7. 大きな1字に、人がつく */
const KATA = { 信: 'hashiri', 働: 'tobi', 伸: 'noboru', 何: 'sotto', 伺: 'hashiri' };
class KumiBa extends Ba {
  constructor(sec) { super(sec); this.m = new Moji(sec.dataset.kumi); if (shizuka) { this.m.sugu(true); sec.classList.add('tsuita'); } }
  narabe() {
    const s = this.stage.getBoundingClientRect(), f = $('.naka', this.sec).firstElementChild.getBoundingClientRect().top - s.top;
    if (this.semai) { const H = f - this.ue - 14; this.size = Math.min(this.w - this.pad * 1.2, H); this.ox = (this.w - this.size) / 2; this.oy = this.ue + 4 + (H - this.size) / 2; }
    else { this.size = Math.min(this.w * .455, (this.h - this.ue) * .86); this.ox = this.w - this.size - this.pad * .75; this.oy = this.ue + (this.h - this.ue - this.size) / 2; }
    this.m.nobi = this.m.key === '伸' ? (this.oy + this.size * .1) / this.size * 1000 / this.m.jiku.h + .35 : 0;
    if (shizuka) this.m.sugu(true);
  }
  koma(dt) {
    const p = this.p(), hiku = this.oshidashi(p), { bg, ji } = this.iro(), c = this.hajime(bg), h = this.m.hito;
    if (!shizuka) {
      const kuru = !yo.inai && (this.pin ? p > (this.m.tsuita ? .06 : .16) : p > -.45);
      if (kuru && (h.mode === 'soto' || h.mode === 'saru')) h.kuru(KATA[this.m.key], h.mode === 'soto' || true ? (KATA[this.m.key] === 'noboru' ? (this.h - this.oy) / this.size + .1 : (this.ox + this.size * .42) / this.size + .15) : 1);
      if (!kuru && (h.mode === 'iru' || h.mode === 'kuru')) { h.D ??= 3; h.saru(yo.inai); this.m.tsuita = false; this.m.shogeki(-700, 0, .8); this.sec.classList.remove('tsuita'); }
      if (this.m.step(dt)) { this.yure = 22; this.sec.classList.add('tsuita'); }
    }
    this.m.draw(c, this.ox, this.oy - hiku * this.h * .22, this.size, ji);
  }
}

/* ------------------------------------------------------------------ 4. 左藤建司 → 佐藤健司 */
class Namae extends Ba {
  constructor(sec) { super(sec); this.a = new Moji('佐'); this.b = new Moji('健'); this.fuji = new Path2D(JI['藤'].r); this.shi = new Path2D(JI['司'].r); if (shizuka) { this.a.sugu(true); this.b.sugu(true); } }
  narabe() {
    const s = this.stage.getBoundingClientRect(), t = $('.tashi', this.sec).getBoundingClientRect().top - s.top, H = t - this.ue - 24, W = this.w - this.pad * 1.6;
    const n = W / H > 1.5 ? 4 : 2, z = this.size = Math.min(W / n, H / (4 / n)), x0 = (this.w - z * n) / 2, y0 = this.ue + 8 + (H - z * 4 / n) / 2;
    this.at = [0, 1, 2, 3].map(i => [x0 + (i % n) * z, y0 + Math.floor(i / n) * z]);
  }
  koma(dt) {
    const p = this.p(), hiku = this.oshidashi(p), { bg, ji } = this.iro(), c = this.hajime(bg), z = this.size, up = hiku * this.h * .22;
    if (!shizuka) {
      const kuru = !yo.inai && p > (this.a.tsuita ? .02 : .1);
      [[this.a, 0, 'hashiri', 0], [this.b, 2, 'ochi', .42]].forEach(([m, i, kata, mt]) => {
        const h = m.hito;
        if (kuru && (h.mode === 'soto' || h.mode === 'saru')) h.kuru(kata, kata === 'ochi' ? this.at[i][1] / z + 1.1 : this.at[i][0] / z + .7, mt);
        if (!kuru && (h.mode === 'iru' || h.mode === 'kuru')) { h.D ??= 3; h.saru(yo.inai); m.tsuita = false; }
        if (m.step(dt)) this.yure = 20;
      });
    }
    const hira = (P, i) => { c.save(); c.translate(this.at[i][0], this.at[i][1] - up); c.scale(z / 1000, z / 1000); c.fillStyle = ji; c.fill(P); c.restore(); };
    hira(this.fuji, 1); hira(this.shi, 3);
    this.b.draw(c, this.at[2][0], this.at[2][1] - up, z, ji); this.a.draw(c, this.at[0][0], this.at[0][1] - up, z, ji);
  }
}

/* ------------------------------------------------------------------ 5. 伝える・作る・使い続ける：朱の人が渡り歩き、あとに貴社の人が残る */
class Nagare extends Ba {
  constructor(sec) {
    super(sec); this.li = $$('li', sec); this.m = this.li.map(l => new Moji(l.dataset.kumi)); this.aka = new Hito(KUMI['信'].man);
    this.i = -1; this.A = { x: 0, y: 0 }; this.S = { x: 0, y: 0 }; this.T = 9;
    if (shizuka) { this.m.forEach(m => m.sugu(true)); this.li.forEach(l => l.classList.add('tsuita')); }
  }
  narabe() {
    const s = this.stage.getBoundingClientRect();
    this.at = this.li.map(l => { const r = $('.masu', l).getBoundingClientRect(), z = Math.min(r.width, r.height) * (this.semai ? 1 : .98); return { x: r.left - s.left - z * .01, y: r.top - s.top + (r.height - z) * (this.semai ? .5 : 1), z }; });
    this.size = this.at[0].z; const k = this.saki(this.i); this.A = { ...k }; this.S = { ...k };
  }
  saki(i) { return i < 0 ? { x: -this.at[0].z * 1.5, y: this.at[0].y } : i > 2 ? { x: this.w + this.at[2].z, y: this.at[2].y } : { x: this.at[i].x, y: this.at[i].y }; }
  koma(dt) {
    const p = this.p(), { bg, ji } = this.iro(), c = this.hajime(bg), z = this.size;
    if (!shizuka) {
      const i = yo.inai ? -1 : p < .1 ? -1 : p < .62 ? 0 : p < 1.12 ? 1 : p < 1.6 ? 2 : 3;
      if (i !== this.i) {
        this.S = { ...this.A }; this.T = 0; this.muki = i > this.i ? 1 : -1; this.mae = this.i; this.i = i;
        this.m.forEach((m, k) => {                              // 朱の人が離れた字には、白い人（貴社の人）が入る
          const h = m.hito;
          if (k < i && (h.mode === 'soto' || h.mode === 'ochiru')) { h.kuru('hashiri', 1.1, .02); }
          if (k >= i && h.mode !== 'soto') { h.D ??= 2; h.saru(true); if (k > i || yo.inai) m.tsuita = false; }
        });
        if (this.mae >= 0 && this.mae < 3 && i < this.mae) this.m[this.mae].tsuita = false;
        this.li.forEach((l, k) => l.classList.toggle('tsuita', k <= i));
      }
      this.T += dt;
      const g = this.saki(this.i), D = .62, e = clamp(this.T / D), k = e * e * (3 - 2 * e);
      this.A.x = lerp(this.S.x, g.x, k); this.A.y = lerp(this.S.y, g.y, k) - Math.sin(e * Math.PI) * z * .34;
      const a = this.aka, ugoki = e < 1;
      a.mode = 'iru'; a.T = 1; a.ph += dt * 19; a.ashi = ugoki ? 1 : 0; a.muki = this.muki || 1; a.x = 0; a.y = 0; a.r = ugoki ? .12 : 0; if (!ugoki) a.muki = 1;
      if (e >= 1 && !this.tsuiteru && this.i >= 0 && this.i < 3) { this.m[this.i].tsuita = true; this.m[this.i].shogeki(1700, 0, .9); this.yure = 10; }
      this.tsuiteru = e >= 1;
      this.m.forEach(m => m.step(dt));
    }
    this.m.forEach((m, k) => m.draw(c, this.at[k].x, this.at[k].y, z, ji, yo.inai ? HITO : SHIRO));
    if (!shizuka && (this.i >= 0 || this.T < .7)) { c.save(); c.translate(this.A.x, this.A.y); c.scale(z / 1000, z / 1000); this.aka.draw(c, HITO); c.restore(); }
  }
}

/* ------------------------------------------------------------------ 流れる一文（お問い合わせで打った言葉がそのまま走る） */
const nagashi = { el: $('.nagashi>div'), x: 0, w: 1, v: 1, mieru: false };
function nagasu() {
  const q = $('#tsuzuki').value.trim().replace(/[。.]+$/, '') || '止まらない';
  $$('.nagashi span').forEach(s => { s.textContent = `佐藤健司公認会計士事務所がいれば、${q}。`; jika(s); });
  nagashi.w = $('.nagashi span').offsetWidth;
}

/* ------------------------------------------------------------------ 組み立て */
$$('[data-ji]').forEach(jika);
$$('.kotae b').forEach((b, i) => b.style.setProperty('--i', i));
$$('.gyo').forEach(a => a.insertAdjacentHTML('beforeend', `<svg class="hashiru" viewBox="0 0 1000 1000" aria-hidden="true">${KUMI['信'].man.map(k => `<path transform="translate(290 0)" d="${k.d}"/>`).join('')}</svg>`));
$('.sw svg').innerHTML = KUMI['信'].man.map(k => `<path transform="translate(290 0)" d="${k.d}"/>`).join('').replace(/^([\s\S]*)$/, '<g>$1</g>');
const hero = new Hajimari($('.hero')); new Kabe($('.kabe'));
$$('.kumi').forEach(s => new KumiBa(s)); new Namae($('.namae')); new Nagare($('.nagare'));
nagasu();
new IntersectionObserver(e => nagashi.mieru = e[0].isIntersecting).observe($('.nagashi'));

// 長押しのあいだ、人がいなくなる（短く押しても一瞬は消える）
let sen = 0;
function kieru(on) {
  if (on === yo.inai) return;
  if (!on && yo.t - yo.tc < .7) { clearTimeout(sen); sen = setTimeout(() => kieru(false), 350); return; }
  yo.inai = on; yo.tc = yo.t; root.classList.toggle('inai', on); iroawase();
  bamen.forEach(b => b.mieru && b.kawatta?.(on));
}
if (!shizuka) {
  let oshi = 0, x0 = 0, y0 = 0;
  const hanasu = () => { clearTimeout(oshi); kieru(false); };
  addEventListener('pointerdown', e => {
    const sw = e.target.closest('.sw'); if (!sw && (!e.target.closest('[data-oshi]') || e.target.closest('a,button,input,label'))) return;
    if (e.pointerType === 'mouse' && e.button) return;
    x0 = e.clientX; y0 = e.clientY; clearTimeout(oshi);
    if (e.pointerType !== 'mouse') { yo.px = x0; yo.py = y0; setTimeout(() => { yo.px = yo.py = -999; }, 160); }
    if (sw || e.pointerType === 'mouse') kieru(true); else oshi = setTimeout(() => kieru(true), 200);
  });
  addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 14 && !yo.inai) clearTimeout(oshi); }, { passive: true });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, hanasu);
  addEventListener('contextmenu', e => { if (e.target.closest('[data-oshi],.sw')) e.preventDefault(); });
  const sw = $('.sw');
  sw.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); kieru(true); } });
  sw.addEventListener('keyup', () => kieru(false)); sw.addEventListener('blur', () => kieru(false));
}

// 上端の色を、いま下にある場面に合わせる
const tones = $$('[data-tone]');
function iroawase() {
  const y = 36; let ima = 'shiro';
  for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) ima = s.dataset.tone; }
  root.dataset.ue = yo.inai ? 'kuro' : ima;
  $('.sw').classList.toggle('chiisai', scrollY > innerHeight * 1.1);
  const soko = innerHeight * .86; let ba = false;               // 狭い画面では、読む場所に来たら引っこむ
  for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= soko && r.bottom > soko) ba = s.classList.contains('pin'); }
  root.classList.toggle('yomu', innerWidth <= 900 && !ba);
  root.classList.toggle('toukita', $('#contact').getBoundingClientRect().top < innerHeight * .55);   // お問い合わせの場面では、下端の帯はしまう
}
addEventListener('scroll', iroawase, { passive: true }); iroawase();
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mausu.x = e.clientX / innerWidth; mausu.y = e.clientY / innerHeight; yo.px = e.clientX; yo.py = e.clientY; }, { passive: true });
$('.menu').addEventListener('click', e => { const on = root.classList.toggle('hiraku'); e.currentTarget.setAttribute('aria-expanded', on); e.currentTarget.textContent = on ? 'とじる' : 'メニュー'; });
$('#nav').addEventListener('click', () => { root.classList.remove('hiraku'); const m = $('.menu'); m.setAttribute('aria-expanded', false); m.textContent = 'メニュー'; });

// 一文の続き
const ran = $('#tsuzuki'); let mz = 0;
ran.addEventListener('input', () => { clearTimeout(mz); mz = setTimeout(nagasu, 120); });
$('.ichibun').addEventListener('submit', e => { e.preventDefault(); ran.blur(); });
window.claude?.hot?.snapshot?.(() => ({ q: ran.value }));
window.claude?.hot?.ready?.(d => { if (d?.q) { ran.value = d.q; nagasu(); } });

// 毎コマ
let mae = 0, omoi = 0, kazu = 0;
function hitokoma(dt) {
  yo.t += dt;
  if (yotei.length) yobi(hero.owari ? 3 : 7);
  const y = scrollY, v = (y - yo.y) / Math.max(dt, .001); yo.y = y; yo.v += (v - yo.v) * (1 - Math.exp(-dt * 10));
  yo.mx += (mausu.x - yo.mx) * (1 - Math.exp(-dt * 7)); yo.my += (mausu.y - yo.my) * (1 - Math.exp(-dt * 7));
  for (const b of bamen) if (b.mieru) b.frame(dt);
  if (nagashi.mieru) {
    nagashi.v += ((yo.inai ? 0 : 1) - nagashi.v) * (1 - Math.exp(-dt * 8));
    nagashi.x = (nagashi.x + nagashi.v * dt * (150 + Math.min(900, Math.abs(yo.v)))) % nagashi.w; nagashi.el.style.transform = `translateX(${-nagashi.x}px)`;
  }
}
function mawasu(ms) {
  requestAnimationFrame(mawasu);
  if (document.hidden || window.__tomaru) { mae = ms; return; }
  const d = ms - mae; mae = ms; hitokoma(Math.min(.05, d / 1000));
  if (d < 200) { omoi += d; if (++kazu === 50) { if (omoi / 50 > 24 && shitsu > 1) { shitsu = Math.max(1, shitsu - .25); hanko.clear(); ryo = 0; yotei.length = 0; bamen.forEach(b => b.mieru && b.naosu()); } omoi = kazu = 0; } }   // 重い端末では画を粗くする
}
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { bamen.forEach(b => b.naosu()); nagasu(); }, 120); });
document.fonts.ready.then(() => { bamen.forEach(b => b.naosu()); nagasu(); });
bamen.forEach(b => b.naosu());
if (!shizuka) requestAnimationFrame(ms => { mae = ms; mawasu(ms); });
window.__hitokoma = hitokoma;                                  // 検査用：時間を手で進める
window.__ready = true;
