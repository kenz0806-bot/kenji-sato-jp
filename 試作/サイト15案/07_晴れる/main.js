// main.js — 窓ガラス（mado.js）を、送る量と指に結びつける
import { mado, TOKEI } from './mado.js';

const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const html = document.documentElement, KS = window.KS, shizuka = !KS.ugoki(); if (shizuka) html.classList.add('shizuka');
// 見ている途中で「動きを止める」を押したら、さわるか送るかした間だけ描く。止めた姿から動かすときは、開き直す
let tometa = false, okiru = 0;
document.addEventListener('ks:ugoki', () => { tometa = !KS.ugoki(); if (shizuka && !tometa) location.reload(); });
for (const n of ['scroll', 'resize', 'pointermove', 'pointerdown', 'keydown', 'input']) addEventListener(n, () => { okiru = performance.now() + 1500; }, { passive: true });
const nerai = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), naka = (a, b, t) => a + (b - a) * t, nada = t => (t = nerai(t), t * t * (3 - 2 * t));
const kan = (u, a, b) => nerai((u - a) / (b - a));          // u が a から b へ進む間に、0→1
const hosoi = () => innerWidth < 768;                       // スマホの組み
const hako = e => e.getBoundingClientRect();

/* ================= 窓の台帳 ================= */
const madoguchi = [];                                       // { m, host, saigo, ugoki, sunda }
let ima = 0;                                                // この頁の時計（秒）
function haru(host, opt, hoka) {
  const m = mado(host, Object.assign({ matsu: !!window.__manual, ushinau() { html.classList.replace('glok', 'nogl'); } }, opt, window.__mado));
  if (!m) { html.classList.add('nogl'); return null; }
  html.classList.add('glok'); setTimeout(() => html.classList.add('tatta'), 2600); const w = Object.assign({ m, host, saigo: ima }, hoka); madoguchi.push(w); return w;
}

/* 手：ゆっくりなら指の線、速ければ手のひらの幅になる */
function teNi(host, toru) {
  let p = null;
  const hitotsu = (m, o, ev) => {
    const x = ev.clientX - o.left, y = ev.clientY - o.top, t = ev.timeStamp, yubi = ev.pointerType !== 'mouse', s = yubi ? 20 : 15, b = yubi ? 42 : 62;
    if (!p || t - p.t > 180) { p = { x, y, t, h: s }; m.hanasu(); if (yubi) m.nuguu(x, y, s); return; }
    const l = Math.hypot(x - p.x, y - p.y), v = l / Math.max(1, t - p.t); if (l < 1.5) return;
    p.h += (naka(s, b, nada((v - .35) / 1.5)) - p.h) * .28; m.nuguu(x, y, p.h); p.x = x; p.y = y; p.t = t;
  };
  const ugoku = ev => { const m = toru(); if (!m) return; const o = hako(host), e = ev.getCoalescedEvents?.() || []; for (const c of e.length ? e : [ev]) hitotsu(m, o, c); };
  const hanare = ev => { if (ev.type === 'pointerup' && ev.pointerType === 'mouse') return; p = null; toru()?.hanasu(); };
  host.addEventListener('pointerdown', ugoku); host.addEventListener('pointermove', ugoku);
  for (const n of ['pointerleave', 'pointerup', 'pointercancel']) host.addEventListener(n, hanare);
}

/* 指の字（線から）：SVG の線をなぞって、どこを・いつ・どの太さで通るかを出す */
function fudezukai(oya, futosa = 34) {
  const o = hako(oya.closest('.garasu')), sj = []; let L = 0;
  for (const svg of $$('svg', oya)) {
    const r = hako(svg), k = r.width / 1000; if (!k) continue;
    for (const p of $$('path', svg)) { const l = p.getTotalLength(), tl = Math.pow(l, .72) * (p.dataset.f ? 2 : 1); sj.push({ p, l, k, x: r.left - o.left, y: r.top - o.top, t0: L, tl }); L += tl + 34; }
  }
  L -= 34;
  return sj.map((s, i) => {
    const n = Math.max(8, Math.round(s.l * s.k / 2.4)), out = []; out.nuguu = !!s.p.dataset.f;   // 手のひらでぬぐった所（字ではない）
    for (let j = 0; j <= n; j++) {
      const q = j / n, a = s.p.getPointAtLength(q * s.l), e = 1 - Math.pow(1 - q, 1.25) * (1 - q * .2);     // 入りはゆっくり、止め際に力が抜ける
      const f = s.p.dataset.f ? s.p.dataset.f * s.k * (1 + .05 * Math.sin(j * .021 + 1) + .025 * Math.sin(j * .067)) : futosa * s.k * (1 + .13 * Math.exp(-q * s.l / 60) + .07 * Math.exp(-(1 - q) * s.l / 40) - .07 * Math.sin(q * Math.PI) + .05 * Math.sin(j * .11 + i * 2.1) + .03 * Math.sin(j * .31 + i));
      out.push([s.x + a.x * s.k, s.y + a.y * s.k, f, (s.t0 + s.tl * (q * .6 + e * .4)) / L]);
    }
    return out;
  });
}

/* 指の字（文章から）：頁に組んだ字の位置のまま、1字ずつ窓に書く */
const itsu = t => `rgb(255,${Math.round(255 * (1 - t))},0)`;
function nazoru(el, host, futoi = hosoi() ? .026 : .035) {
  const o = hako(host), cs = getComputedStyle(el), tate = cs.writingMode !== 'horizontal-tb', fs = parseFloat(cs.fontSize), ji = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), g = document.createRange();
  for (let n; n = w.nextNode();) for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; g.setStart(n, i); g.setEnd(n, i + 1); const r = hako(g); ji.push([n.data[i], r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]); }
  return c => ji.forEach(([t, x, y], i) => {
    if (tate && /[、。]/.test(t)) { x += fs * .55; y -= fs * .55; }
    const q = c.createLinearGradient(x - fs * .5, 0, x + fs * .5, 0); q.addColorStop(0, itsu(i / ji.length)); q.addColorStop(1, itsu((i + 1) / ji.length));
    c.font = `${fs}px "Zen Kurenaido"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round'; c.lineWidth = fs * futoi; c.fillStyle = c.strokeStyle = q; c.strokeText(t, x, y); c.fillText(t, x, y);
  });
}

/* ================= 窓A：最初の画面と、最後の画面 ================= */
const hajime = $('#top'), owari = $('#contact'), KAKU = 1.3;  // KAKU：書き終わるまでの秒
const SORA = {                                               // どこの空を見せるか
  hajime: () => Object.assign({ iro: [.44, .615, .83], kusumi: .44, hikari: .24, kime: .12, tama: 1, mura: .24, awa: 0, ato: 0, soko: null, fuka: .36, kasumi: .50, usui: 1, chi: 1, yure: .6, chiri: .56 }, hosoi() ? { mie: [.76, 2.25, 1.15], ake: [-.1, -.1, 1.1, .52], fuka: .50, kasumi: .40, yure: .4, chiri: .58 } : innerWidth < 1200 && innerHeight > innerWidth ? { mie: [.62, 2.95, 1.1], ake: [-.1, -.1, 1.1, .56] } : { mie: [.50, .50, 1], ake: [-.1, -.1, 1.1, .68] }),
  owari: () => { const o = hako(owari), d = hako(gamen); return { iro: [.42, .62, .86], kusumi: .15, hikari: .82, chiri: .18, kime: .05, tama: 0, mura: .10, awa: .5, ato: 1, soko: [d.top - o.top - 190, d.bottom - o.top], mie: hosoi() ? [.40, .34, 1.25] : [.20, .46, 1.25], ake: [-.1, -.1, 1.1, 1.1], fuka: .30, kasumi: .32, usui: .9, chi: 0, yure: hosoi() ? .3 : .6 }; }   // 青い霞が、下へ行くほど晴れる
};
let A = null, t0 = 0, tare = 0, tsubu = [];
function kakeru() {                                         // 書いた線の下の縁に、水の粒が残る
  const f = fudezukai($('.hare')); A.m.kaku(f); tsubu = [];
  for (const s of f) for (let i = 4; i < s.length - 4; i++) {
    const [x, y, r, t] = s[i], dx = s[i + 3][0] - s[i - 3][0], dy = s[i + 3][1] - s[i - 3][1], l = Math.hypot(dx, dy) || 1, nx = Math.abs(dy) / l;
    if (Math.random() < .075 * (1 - nx * nx)) tsubu.push([x - dy / l * r * Math.sign(dx) * .2, y + r * 1.03, 1.1 + Math.pow(Math.random(), 2) * Math.min(r, 16) * .20, t]);
  }
  tsubu = tsubu.filter(([x, y]) => !f.some(s => s.some(([a, b, r]) => (a - x) ** 2 + (b - y) ** 2 < r * r * .93))).sort((a, b) => a[3] - b[3]);
}
function ugokiA(dt, s = 0) {
  const m = A.m;
  if (A.host === owari) return kakuOwari(dt);
  t0 += Math.max(dt, Math.min(s, .3)); m.ji = shizuka ? 1 : nerai((t0 - .15) / KAKU); if (t0 > KAKU * .72 || shizuka) html.classList.add('tatta');   // 重い機械でも、1.5秒で書き終わる
  while (tsubu.length && tsubu[0][3] < m.ji - .02) { const [x, y, r] = tsubu.shift(); m.shizuku(x, y, r); }
  if (tare < 3 && t0 > KAKU + .2 + tare * .22 && !shizuka && !hosoi()) {   // 書き終わりのしずくが、線の下の端から垂れる（字を縦に積む狭い画面では、次の字にかかるので出さない）
    const p = [[2, .48, .93], [0, .70, .93], [3, .52, .89]][tare], r = hako($$('.hare svg')[p[0]]), o = hako(hajime);
    m.shizuku(r.left - o.left + r.width * p[1], r.top - o.top + r.height * p[2], 5.6 - tare * .6, { hashi: 1, tomari: r.top - o.top + r.height * (p[2] + .26 - tare * .05) }); tare++;
  }
}
function bashoA() {                                         // 1枚の窓を、近い方の画面へ張り替える
  const vh = innerHeight, t = hako(hajime).bottom, c = hako(owari).top, saki = A.host === hajime ? (t < -vh * .3 && c < vh * 1.5 ? owari : null) : (c > vh * 1.6 && t > -vh * .5 ? hajime : null);
  if (!saki) return; A.host = saki; A.m.utsuru(saki); A.m.set({ hare: null, ...SORA[saki === hajime ? 'hajime' : 'owari']() });
  if (saki === hajime) { kakeru(); t0 = 99; tare = 3; } else { A.m.kaku(kakuji); A.m.ji = kaita; }
}

/* ---------- お問い合わせ：確定した一文が、指の字になる ---------- */
const q = $('#q'), yubi = $('.yubi-de'), gamen = $('.deguchi');
let bun = '', kaita = 0, nami = null;                       // kaita：書いた所まで（0〜1）　nami：澄んでいく波
function kakuji(c, W, H) {
  const n = [...bun].length; if (!n) return;
  const go = bun.match(/[^ぁ-んー、。，．・！？）」』]*[ぁ-んー、。，．・！？）」』]*/g).filter(Boolean);                                  // かなの終わりを、文節の切れ目とみなす
  const oru = k => { const L = ['']; for (const g of go) for (const t of g.length > k ? [...g] : [g]) { if ([...L[L.length - 1] + t].length > k) L.push(''); L[L.length - 1] += t; } return L; };   // 文節の切れ目で折る
  const o = hako(owari), f = hako($('#contact form')), g = hako(gamen), l = f.left - o.left, w = nerai(o.width - l * 2, 200, 1240), y0 = f.bottom - o.top, h = g.top - f.bottom; let fs = nerai(w / Math.min(n, 7), 30, hosoi() ? 74 : 136), L; for (; fs > 22; fs *= .95) { L = oru(Math.max(1, Math.floor(w / fs))); if (L.length * fs * 1.26 < h * .84) break; }
  c.font = `${fs}px "Zen Kurenaido"`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = c.lineCap = 'round'; c.lineWidth = fs * (hosoi() ? .026 : .035); let i = -1;
  L.forEach((s, d) => [...s].forEach((t, k) => {
    i++; const x = l + (k + .5) * fs, y = y0 + (h - L.length * fs * 1.26) / 2 + (d + .5) * fs * 1.26, r = c.createLinearGradient(x - fs / 2, 0, x + fs / 2, 0);
    r.addColorStop(0, itsu(i / n)); r.addColorStop(1, itsu((i + 1) / n)); c.fillStyle = c.strokeStyle = r; c.strokeText(t, x, y); c.fillText(t, x, y);
  }));
}
function kakuOwari(dt) {
  const m = A.m; if (bun && kaita < 1) { kaita = shizuka ? 1 : Math.min(1, kaita + dt / nerai([...bun].length * .11, .5, 2.4)); } m.ji = bun ? kaita : 0;
  if (nami) { nami.t += dt; const e = 1 - Math.pow(1 - nerai(nami.t / 1.5), 3), R = Math.hypot(m.W, m.H) * 1.25; m.set({ hare: [nami.x, nami.y, naka(-60, R, e), 110] }); if (nami.t > 1.5) { nami = null; m.modosu(0); m.set({ hare: null }); } }
}
function kakutei() {
  const v = q.value.replace(/\s+/g, ' ').trim(); if (v === bun) return; let i = 0; const a = [...v], b = [...bun]; while (i < a.length && a[i] === b[i]) i++;
  bun = v; kaita = a.length ? Math.min(i / a.length, .999) : 0; $('.utsusu2').hidden = !v;
  if (A?.host === owari) A.m.kaku(kakuji); if (html.classList.contains('nogl')) yubi.textContent = v;
}
q.addEventListener('compositionend', kakutei); q.addEventListener('input', e => { if (!e.isComposing) kakutei(); });
$('#contact form').addEventListener('submit', e => { e.preventDefault(); q.blur(); });
function hareru(ev) {                                       // 扉に触れると、窓ぜんたいが澄む
  if (!A || A.host !== owari || nami) return; const o = hako(owari), r = hako(ev.currentTarget);
  if (shizuka) { A.m.modosu(0); return; } nami = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, t: 0 };
}
for (const b of $$('.tobira2')) for (const n of ['pointerenter', 'pointerdown', 'focus']) b.addEventListener(n, hareru);

/* ================= 窓B：見通しの点検 ================= */
const waku = $('.koshi'), shoji = $$('.koshi li'), oshi = $$('.koshi button'), gyo = $$('.ichiran li'), hikari = $$('.hikari').map(h => $$('i', h)), kage = $$('.nijimi').map(n => { const c = document.createElement('canvas'); $('.hikari', n).append(c); return { n, c, x: c.getContext('2d') }; });
let B = null, hareta = new Set(), KO = [0, 0, 1, 1, 0, 1];  // KO：升目 [x, y, 幅, 高さ, 桟, 列の数]
const shigoto = [], nuri = new Map();                       // 進行中の手の動き／手でぬぐった面積の記録
const basho = i => { const l = shoji[i]; return { x: l.offsetLeft, y: l.offsetTop, w: l.offsetWidth, h: l.offsetHeight }; };
const banme = i => { const b = basho(i); return Math.round((b.y - KO[1]) / KO[3] - .01) * KO[5] + Math.round((b.x - KO[0]) / KO[2] - .01); };
function masume() { const g = parseFloat(getComputedStyle($('.koshi ol')).columnGap) || 8, b = basho(0); KO = [-g / 2, -g / 2, b.w + g, b.h + g, g, Math.max(1, Math.round((waku.clientWidth + g) / (b.w + g)))]; }
function nokosu() { let n = 0; for (const i of hareta) n |= 1 << banme(i); B?.m.set({ koshi: KO, nokoru: n }); }
// 手のひらで、右へ左へ3度。角にはすこし拭き残す
function fuku(i, sugu) {
  const b = basho(i), R = b.h * .215, p = [[.03, .17], [.93, .15], [.97, .34], [.93, .49], [.06, .52], [.02, .70], [.06, .84], [.95, .83]].map(([x, y]) => [b.x + b.w * x, b.y + b.h * y]), L = [0];
  for (let k = 1; k < p.length; k++) L.push(L[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  const at = s => { let k = 1; while (k < p.length - 1 && L[k] < s) k++; const f = (s - L[k - 1]) / (L[k] - L[k - 1]); return [naka(p[k - 1][0], p[k][0], f), naka(p[k - 1][1], p[k][1], f)]; }, S = L[L.length - 1], tane = i * 3.7;
  const hiku = (a, c) => { const n = Math.max(1, Math.ceil((c - a) * S / 26)); let o = at(a * S); for (let k = 1; k <= n; k++) { const v = at(naka(a, c, k / n) * S); B.m.hiku(o[0], o[1], v[0], v[1], R, 1, tane); o = v; } };
  if (sugu) hiku(0, 1); else shigoto.push({ i, t: 0, d: .62, hiku });
}
function kumoru(i, sugu) {                                  // 息をかけて、くもらせる
  const b = basho(i), x = b.x + b.w * .5, y = b.y + b.h * .55, R = Math.hypot(b.w, b.h) * .5;
  if (sugu) { B.m.iki(x, y, R * 6); return; } shigoto.push({ i, t: 0, d: .7, hiku(a, c) { B.m.iki(x, y, naka(R * .3, R * 2.4, c), nerai(c * 1.3)); } });
}
function kimeru(i, hare, sugu) {
  if (hareta.has(i) === hare) return; hare ? hareta.add(i) : hareta.delete(i); nuri.delete(i); for (let k = shigoto.length; k--;) if (shigoto[k].i === i) shigoto.splice(k, 1);
  oshi[i].setAttribute('aria-pressed', hare); const kawaru = () => shoji[i].classList.toggle('hareta', hareta.has(i)); sugu || shizuka || !B ? kawaru() : setTimeout(kawaru, hare ? 190 : 260);
  if (B) { nokosu(); hare ? fuku(i, sugu || shizuka) : kumoru(i, sugu || shizuka); } kekka();
}
function kekka() {
  const n = hareta.size; $('.kekka').hidden = !n; $('.mieta').textContent = n; $('.mada').textContent = 12 - n;
  gyo.forEach((l, k) => { l.hidden = hareta.has(k); }); $('.ichiran').hidden = n === 12;
  for (const h of hikari) h.forEach((e, k) => e.classList.toggle('hareta', hareta.has(k)));      // 壁に落ちる光は、澄んだ窓の分だけ明るい
}
// 光の中に落ちる、ガラスの水の影。くもった窓ほど多い
function kageru() {
  const tsuki = Math.floor(ima / TOKEI.shitatari), s0 = ima - tsuki * TOKEI.shitatari, nagare = tsuki && s0 < 5 && !shizuka && !tometa ? s0 / 5 : -1;
  for (const { n, c, x } of kage) {
    const r = hako(n); if (r.bottom < 0 || r.top > innerHeight || !r.width) continue; const v = [...hareta].sort() + '|' + (r.width | 0) + '|' + nagare; if (c.dataset.v === v) continue; c.dataset.v = v;
    const i = $$('i', n), sw = 720 / n.clientWidth; c.width = 720; c.height = Math.round(n.clientHeight * sw); let z = 5; const ran = () => (z = z * 16807 % 2147483647) / 2147483647;
    const mizu = (a, b, r, k) => { x.fillStyle = `rgba(96,122,148,${.30 * k})`; x.beginPath(); x.ellipse(a, b, r, r * 1.12, 0, 0, 7); x.fill(); x.fillStyle = `rgba(255,255,252,${.95 * k})`; x.beginPath(); x.ellipse(a, b + r * .25, r * .46, r * .5, 0, 0, 7); x.fill(); };
    i.forEach((e, k) => { const a = e.offsetLeft * sw, b = e.offsetTop * sw, w = e.offsetWidth * sw, h = e.offsetHeight * sw, m = hareta.has(k); for (let q = 0; q < 34; q++) { const p = ran(), o = ran(), t = ran(); if (!m || q < 7) mizu(a + 4 + p * (w - 8), b + 4 + o * (h - 8), 1.2 + t * t * 4.2, m ? .5 : .8); } });
    if (nagare >= 0) { const e = i[tsuki * 5 % 12], a = (e.offsetLeft + e.offsetWidth * (.2 + .6 * (tsuki * .618034 % 1))) * sw, b = e.offsetTop * sw, h = e.offsetHeight * sw, y = b + 6 + (h - 12) * Math.pow(nagare, 1.5); x.fillStyle = 'rgba(255,255,252,.75)'; x.fillRect(a - 2, b + 4, 4, y - b - 4); mizu(a, y, 5.6, 1); }
  }
}
function ugokiB(dt) {
  for (let k = shigoto.length; k--;) { const s = shigoto[k], a = s.t / s.d; s.t += dt; const e = t => (t = nerai(t), 1 - Math.pow(1 - t, 1.9)); s.hiku(e(a), e(s.t / s.d)); if (s.t >= s.d) shigoto.splice(k, 1); }
}
function harikomuB() {
  B = haru(waku, { iro: [.85, .885, .91], kusumi: .60, hikari: .28, chiri: .745, kime: .05, tama: 0, awa: .5, mie: hosoi() ? [.40, -1, 1.5] : [.40, -.70, 1.5], ake: [-.1, -.1, 1.1, hosoi() ? .84 : .74], fuka: .04, koi: .985 }, { ugoki: ugokiB }); if (!B) return;
  B.sunda = () => { masume(); nokosu(); for (const i of hareta) fuku(i, true); }; B.sunda();
}
// 手：押したまま動かすとぬぐえる。4割ぬぐえば、残りはひと息で片づく
let te = null;
function tedeNuguu(ev) {
  if (!te || !B) return; const o = hako(waku), x = ev.clientX - o.left - waku.clientLeft, y = ev.clientY - o.top - waku.clientTop, l = Math.hypot(x - te.x, y - te.y); te.l += l; if (te.l < 9 || l < 1.5) return;
  const R = basho(0).h * .17; if (!te.hiki) { te.hiki = true; te.tane = Math.random() * 40; } B.m.hiku(te.x, te.y, x, y, R, 1, te.tane); te.x = x; te.y = y;
  const i = shoji.findIndex(s => x >= s.offsetLeft && x < s.offsetLeft + s.offsetWidth && y >= s.offsetTop && y < s.offsetTop + s.offsetHeight); if (i < 0 || hareta.has(i)) return;
  const b = basho(i), m = nuri.get(i) || nuri.set(i, new Set()).get(i);
  for (let a = 0; a < 10; a++) for (let c = 0; c < 6; c++) if (Math.hypot(b.x + (a + .5) * b.w / 10 - x, b.y + (c + .5) * b.h / 6 - y) < R) m.add(a * 6 + c);
  if (m.size > 24) kimeru(i, true);
}
waku.addEventListener('pointerdown', ev => { const o = hako(waku); te = { x: ev.clientX - o.left - waku.clientLeft, y: ev.clientY - o.top - waku.clientTop, l: 0, hiki: false }; });
waku.addEventListener('pointermove', tedeNuguu); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) waku.addEventListener(n, () => { if (te) { const h = te.hiki; te = null; if (h) { waku.dataset.hiita = 1; setTimeout(() => delete waku.dataset.hiita, 60); } } });
oshi.forEach((b, i) => b.addEventListener('click', () => { if (!waku.dataset.hiita) kimeru(i, !hareta.has(i)); }));
waku.addEventListener('keydown', ev => {
  const i = oshi.indexOf(document.activeElement), d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key]; if (i < 0) return;
  if (ev.key === 'Escape') return kimeru(i, false); if (!d) return; ev.preventDefault(); masume();
  const c = KO[5], r = 12 / c, n = banme(i), x = (n % c + d[0] + c) % c, y = (Math.floor(n / c) + d[1] + r) % r; oshi[oshi.findIndex((_, k) => banme(k) === y * c + x)]?.focus();
});

/* 文字にして持ち帰る */
let kieru = 0;
function shiraseru(t) { const s = $('.shirase'); s.textContent = t; s.classList.add('deru'); clearTimeout(kieru); kieru = setTimeout(() => s.classList.remove('deru'), 3200); }
async function utsusu(t, ato) {
  try { await navigator.clipboard.writeText(t); shiraseru('コピーしました。'); }
  catch { let a = $('.utsushi'); if (!a) { a = document.createElement('textarea'); a.className = 'utsushi'; a.readOnly = true; a.setAttribute('aria-label', 'コピーする文'); } ato.after(a); a.value = t; a.focus({ preventScroll: true }); a.select(); shiraseru('文を選びました。コピーしてお使いください。'); }
}
$('.utsusu').addEventListener('click', ev => {
  const n = [...Array(12).keys()], t = i => '・' + oshi[i].textContent, m = n.filter(i => hareta.has(i)), k = n.filter(i => !hareta.has(i));
  utsusu(`見通しの点検\n\n見えている所 ${m.length}\n${m.map(t).join('\n')}\n\nこれから見る所 ${k.length}\n${k.map(i => t(i) + '\n　' + 'https://www.kenji-sato.jp/' + $('.yukisaki a', gyo[i]).getAttribute('href')).join('\n')}\n`, ev.currentTarget);
});
$('.utsusu2').addEventListener('click', ev => utsusu('佐藤健司がいれば、' + q.value.trim(), ev.currentTarget));

/* ================= 窓C：業務の3つの澄み方と、代表の一枚窓 ================= */
const okuri = $('.okuri'), butai = $('.butai'), ichimai = $('.ichimai'), utsuri = $('.utsuri');
const ba = $$('.gyomu').map(e => ({ e, ima: $('.ima', e), dd: $('.ima dd', e), mezasu: $('.mezasu', e), soba: [$('.ninau', e), $('.t-rei', e), $(':scope>a', e)].filter(Boolean), h: $('.uri', e), koi: kasaneru($('.uri', e)) })), fuda = $('#works-h'), fudaK = kasaneru(fuda);
// くもりの上の字：同じ字を濃い色で重ねておき、水切りの線で切り分ける
function kasaneru(e) { if (shizuka) return null; const c = e.cloneNode(true); c.removeAttribute('id'); c.classList.add('koi'); c.setAttribute('aria-hidden', 'true'); e.after(c); return c; }
let C = null, us = null, bamen = -1;
// 窓についた365の粒。置き場所はいつも同じ
const tsuyu = (() => {
  let s = 90; const ran = () => (s = s * 16807 % 2147483647) / 2147483647, o = [];
  for (let i = 0; i < 340; i++) { let b = null, bd = -1; for (let k = 0; k < 7; k++) { const x = ran(), y = ran(); let d = 9; for (const p of o) d = Math.min(d, Math.hypot((p[0] - x) * 1.6, p[1] - y)); if (d > bd) { bd = d; b = [x, y]; } } o.push([...b, 2.6 + 8.6 * Math.pow(ran(), 2.6), ran()]); }
  return o;
})();
const miseru = (e, a, y = 0) => { e.style.opacity = a; e.style.visibility = a > .02 ? 'visible' : 'hidden'; if (y !== null) e.style.transform = y ? `translateY(${y}px)` : ''; };
function kiru(e, y, d, ue) {                                // 水切りの線で、字を切る（ue：線より上を見せる）
  const l = e.offsetLeft, t = e.offsetTop, w = e.offsetWidth, h = e.offsetHeight, W = butai.clientWidth, a = y + (l / W - .5) * d - t, b = y + ((l + w) / W - .5) * d - t;
  e.style.clipPath = ue ? `polygon(-9% -9%,109% -9%,109% ${b}px,-9% ${a}px)` : `polygon(-9% ${a}px,109% ${b}px,109% 120%,-9% 120%)`;
}
const oku = (x, y, r, k, o) => Object.assign({ x, y, r, k, nobi: 0, al: 1, yure: 1, sadamari: 1 }, o);
function naraberu(m, W, y, d) { for (let i = 0; i < 90; i++) { const [x, v, s, k] = tsuyu[i], r = (.9 + (s - 2.6) * .55 + v * 1.2) * (hosoi() ? .8 : 1); m.G.push(oku(x * W, y + (x - .5) * d + 4 + r * .5 + k * 4, r, k, { yure: .8 })); } }   // 水切りの前に寄った粒
function ugokiC(dt) {
  const m = C?.m; if (C && C.host === ichimai) { if (utsuri && Math.floor(ima) !== C.utsuru) { C.utsuru = Math.floor(ima); C.utsusu = true; } return; }
  const r = hako(okuri), W = butai.clientWidth, H = butai.clientHeight, vh = innerHeight, iru = kan(1 - r.top / vh, .42, .98), saki = -r.top / Math.max(1, r.height - H) * 5;
  us = us === null || Math.abs(saki - us) > 1.6 ? saki : us + (saki - us) * (1 - Math.exp(-dt * 9)); const u = us, b = u < 1.65 ? 0 : u < 3.3 ? 1 : 2;
  if (b !== bamen) { bamen = b; ba.forEach((g, i) => { g.e.style.visibility = i === b ? 'visible' : 'hidden'; for (const x of [g.h, g.koi, fuda, fudaK]) x.style.clipPath = ''; if (i !== b) [g.ima, g.mezasu, g.h, g.koi, ...g.soba].forEach(e => { e.style.visibility = 'hidden'; }); }); m?.kaku(nazoru(ba[b].dd, butai)); if (m) m.G.length = 0; }
  const ue = b < 2 ? 0 : nada(kan(u, 3.78, 4.25)), g = ba[b], deru = 1 - (b ? kan(u, 3.14, 3.27) : kan(u, 1.5, 1.62)), iri = b === 0 ? 1 : b === 1 ? kan(u, 1.78, 1.9) : kan(u, 3.42, 3.54);   // iri：くもりが濃くなって、字が出る
  m?.set({ ake: ue > .18 ? null : (hosoi() ? AKE_S : AKE)[b] });
  if (b < 2) {                                              // 決算・開示と、内部統制：上から下へ、ひと拭き
    const [a, z] = b ? [2.15, 2.75] : [.3, 1], d = W * .055, y = naka(-60 - d, H + 60 + d, kan(u, a, z)); m?.set({ na: b ? kan(u, 1.66, 1.98) : 1, sui: u > a ? [y, d] : null, ue: 0 });
    if (m) { m.ji = b ? kan(u, 1.72, 2) : iru; m.G.length = 0; if (u > a && y < H + 40) naraberu(m, W, y, d); }
    for (const [s, k] of [[g.h, g.koi], [fuda, fudaK]]) { const f = s === fuda; miseru(s, u < a ? (f ? 1 - iri : 0) : f ? 1 : deru, null); if (u < a) s.style.clipPath = ''; else kiru(s, y, d, true); miseru(k, y < H ? Math.min(iri, f ? 1 : deru) : 0, null); kiru(k, y, d, false); }
    miseru(g.ima, y < H ? iri : 0, null); kiru(g.ima, y, d, false); miseru(g.mezasu, y > 0 ? deru : 0, null); kiru(g.mezasu, y, d, true); g.soba.forEach(e => miseru(e, Math.min(kan(u, z - .02, z + .12), deru), null)); butai.style.setProperty('--h', nerai(y / H) * 100 + '%');
  } else {                                                  // IPO準備：3つの雲を抜けて、雲の上へ
    m?.set({ na: kan(u, 3.32, 3.58) * (1 - kan(ue, 0, .1)), sui: null, ue }); if (m) m.ji = kan(u, 3.34, 3.58);
    const s = kan(ue, .6, .76), k = Math.min(iri, 1 - kan(ue, 0, .06)); miseru(g.h, s, null); miseru(fuda, Math.max(s, 1 - iri), null); for (const e of [g.koi, fudaK, g.ima]) miseru(e, k, null); const a = nada(s); miseru(g.mezasu, a, (1 - a) * -H * .10); g.soba.forEach(e => miseru(e, kan(ue, .93, 1), null)); g.e.classList.toggle('ue', ue > .5); butai.style.setProperty('--h', ue * 100 + '%');
  }
}
// 記事から「ご相談の例」（#example-…）へ来たとき：その業務が澄み終わった所まで送る
document.addEventListener('ks:tobisaki', ev => {
  const e = ev.detail, i = e && e.classList?.contains('t-rei') ? ba.findIndex(g => g.e.contains(e)) : -1; if (i < 0 || shizuka) return;
  const r = hako(okuri); scrollTo({ top: scrollY + r.top + Math.max(1, r.height - butai.clientHeight) * [1.36, 2.98, 4.98][i] / 5, behavior: 'instant' });
});
function bashoC() {
  const vh = innerHeight, w = hako(okuri), a = hako(ichimai), saki = C.host === butai ? (w.bottom < -vh * .5 && a.top < vh * 1.8 ? ichimai : null) : (a.top > vh * 1.9 && w.bottom > -vh * .8 ? butai : null); if (!saki) return;
  C.host = saki; C.m.utsuru(saki); bamen = -1; us = null; if (saki === ichimai) { C.m.set({ na: 0, sui: null, ame: null, ue: 0, ...DAIHYO() }); C.m.G.length = 0; } else C.m.set({ mie: SORA_C(), ...SORA_G });
}
const DAIHYO = () => { const k = hosoi() ? .87 : .8; return { chi: 1, fuka: .20, kasumi: .56, ake: [-.1, -.1, 1.1, .60], mie: [hosoi() ? .70 : .785, (1 - (.16 + ichimai.clientHeight / innerHeight) * k) / (1 - k), 1 / k] }; }, SORA_G = { chi: 0, fuka: .25, kasumi: 1 };
const toomi = r => innerHeight * naka(.04, .24, kan(r.top, -r.height, innerHeight));   // 代表の窓の街は、送ってもゆっくり動く
const SORA_C = () => hosoi() ? [.52, -.8, 1.25] : [.28, 0, 1.25];
const AKE = [[-.1, .20, .64, .76], [.46, .05, 1.1, .86], [-.1, .20, .80, .80]], AKE_S = [[-.1, .20, 1.1, .64], [.30, .10, 1.1, .80], [-.1, .20, 1.1, .70]];   // 字の後ろの空
const GARASU_C = { umi: 'umi.webp', machi: 'img/machi.webp', iro: [.89, .925, .955], kusumi: .62, hikari: .27, chiri: .81, kime: .12, tama: 0, awa: .5, mura: .15, ...SORA_G, usui: .03, yure: hosoi() ? .3 : .6, umitaka: -.10 };
function harikomuC() { C = haru(butai, { ...GARASU_C, mie: SORA_C() }, { ugoki: ugokiC }); bamen = -1; }

/* 動きを減らす設定：3つの業務は、ぬぐいかけて止まった3枚の絵にして、上から順に並べる */
let tomatta = false;
function tomeru() {
  tomatta = true; const m = mado(ba[0].e, { ...GARASU_C, bairitsu: 2, saidai: 4e6 }); if (!m) return; m.cv.remove(); let matsu = 0;
  const egaku = () => {
    const vh = innerHeight, sp = hosoi(), ake = sp ? [-.1, .1, 1.1, .72] : [-.1, .1, .95, .72];
    [...ba.map(b => b.e), ichimai].forEach((h, i) => {
      m.utsuru(h); const W = m.W, H = m.H, d = W * .055;
      m.set({ na: +(i < 3), ue: +(i === 2), sui: i < 2 ? [vh * .72, d] : null, ake: i > 1 ? null : ake, ...SORA_G, mie: sp ? [[.585, .2, 1.25], [.35, .2, 1.25]][i % 2] : [i === 1 ? .72 : .28, 0, 1.25], ...(i === 3 ? DAIHYO() : {}) });
      m.basho(0, i === 3 ? vh * .13 : 0); m.G.length = 0; if (i < 2) naraberu(m, W, vh * .72, d);
      if (i === 2) for (let r = 0; r < 6; r++) for (let x = -60, o = null; x < W + 60; x += 36) { const p = [x, vh * (.02 + r * .145 + (r > 4 ? .02 * Math.sin(x * .0075 + 1) : 0))]; if (o) m.hiku(...o, ...p, vh * .095, 1, r * 3.7); o = p; }   // 手のひらで、上から6列
      if (i < 3) m.kaku(nazoru(ba[i].dd, h)); m.ji = +(i < 3); m.tick(0, true, 0);
      let s = $('.shizu', h); if (!s) { s = document.createElement('canvas'); s.className = 'shizu'; s.setAttribute('aria-hidden', 'true'); h.prepend(s); }
      s.width = m.cv.width; s.height = m.cv.height; m.sora(s.getContext('2d')); h.classList.add('eari');
    });
    utsuri.width = 480; utsuri.height = Math.round(480 * m.H / m.W); m.sora(utsuri.getContext('2d')); m.cv.remove();
  };
  Promise.all([m.yomi, document.fonts.ready]).then(egaku); addEventListener('resize', () => { clearTimeout(matsu); matsu = setTimeout(egaku, 240); });
}

/* ================= 壁の光 ================= */
const nijimi = $$('.nijimi');
function okutta() {                                         // 頭とメニューと窓口は、js/kihon.js が受け持つ
  const vh = innerHeight;
  if (!shizuka) for (const n of nijimi) { const r = hako(n.parentNode); if (r.top < vh && r.bottom > 0) n.style.setProperty('--p', kan(vh - r.top, 0, vh + r.height).toFixed(4)); }
}
addEventListener('scroll', okutta, { passive: true });

/* ================= 1本のコマ送り ================= */
let mae = 0, junban = 0;
function chikai() {                                         // 近づいた窓から、1枚ずつ張る
  const vh = innerHeight; if (html.classList.contains('nogl')) return;
  if (!B && (hako(waku).top < vh * 1.2 || junban > 3)) harikomuB(); else if (shizuka ? !tomatta : !C) if (hako(okuri).top < vh * 1.6 || junban > 6) shizuka ? tomeru() : harikomuC();
}
function koma(dt, egaku = true, sugita = dt) {
  ima += sugita; junban += sugita; chikai(); kageru(); if (A) bashoA(); if (C) bashoC();
  if (!C && !shizuka && !(hako(okuri).top > innerHeight) && hako(okuri).bottom > 0) ugokiC(dt);
  for (const w of madoguchi) {
    const r = hako(w.host); if (r.bottom < -30 || r.top > innerHeight + 30) continue;
    // 動きを減らす設定では、窓の時計を止める
    const s = shizuka || tometa ? 0 : ima - w.saigo; w.saigo = ima; w.ugoki?.(dt, s); w.m.basho(r.left + w.host.clientLeft, w.host === ichimai ? toomi(r) : r.top + w.host.clientTop);
    const e = w.m.tick(dt, egaku, s); if (e) w.host.classList.add('eari');
    if (e && w.utsusu) { w.utsusu = false; const c = utsuri; if (c.width !== 480) { c.width = 480; c.height = Math.round(480 * w.m.H / w.m.W); } w.m.sora(c.getContext('2d')); }
  }
}
// 重い機械では、まず画素を減らし、それでも重ければ描く回数を減らす
let kazu = 0, goukei = 0, aida = 0, tamari = 0;
function loop(t) {
  const s = Math.max(0, (t - mae) / 1000); mae = t; requestAnimationFrame(loop); if (window.__manual || tometa && t > okiru) return;
  if (s < .8) { kazu++; goukei += s; if (kazu === (aida ? 60 : 24)) { const h = goukei / kazu; kazu = goukei = 0; if (h > .11) aida = .30; else if (h > .024) for (const w of madoguchi) if (w.m.O.bairitsu > 1) { w.m.O.bairitsu = Math.max(1, w.m.O.bairitsu * .82); if (w.m.resize()) w.sunda?.(); } } }
  tamari += s; if (tamari < aida) return; koma(Math.min(aida ? .12 : .05, tamari), true, tamari); tamari = 0;
}
window.__tick = (dt = 1 / 60, n = 1) => { okutta(); for (let i = 0; i < n; i++) koma(dt, i === n - 1); };
window.__mado3 = () => ({ A: A?.m, B: B?.m, C: C?.m, hareta: [...hareta] });

/* ================= はじまり ================= */
function hajimeru(data) {
  const d = data || {}; if (d.hareta) for (const i of d.hareta) kimeru(i, true, true); if (d.q) { q.value = d.q; kakutei(); kaita = 1; } if (!hareta.size) kekka();
  A = haru(hajime, { umi: 'img/machi.webp', ...SORA.hajime() }, { ugoki: ugokiA }); if (A) { kakeru(); if (A.m.nashi) { t0 = 99; tare = 3; tsubu = []; } } okutta();
  teNi(hajime, () => A?.host === hajime ? A.m : null); teNi(owari, () => A?.host === owari ? A.m : null); teNi(butai, () => C?.host === butai ? C.m : null);
  addEventListener('resize', () => { okutta(); for (const w of madoguchi) if (w.m.resize()) { if (w === A) { const h = A.host === hajime; w.m.set(SORA[h ? 'hajime' : 'owari']()); if (h) kakeru(); } w.sunda?.(); if (w === C) bamen = -1; } });
  Promise.all([A?.m.yomi, document.fonts.ready]).then(() => { window.__ready = true; }); requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot?.(() => ({ hareta: [...hareta], q: q.value }));
window.claude?.hot?.ready ? window.claude.hot.ready(hajimeru) : hajimeru(window.claude?.hot?.data ?? {});
