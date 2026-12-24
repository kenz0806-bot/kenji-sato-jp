// ページの動き。1枚の canvas（madoakari.js）に、見えている場面の建物だけを描く。
// 建物の位置は HTML の箱を測って決めるので、文字と窓はずれない。コマ送りはここの1本だけ
import { madoakari, bane } from './madoakari.js';
import { yoko, tate, haru } from './moji.js';
import { TOOI_NAMAE, tooi, KIGA_NAMAE, kiga, KAI, kaidan, kaigishitsu, iriguchi, tsukue, michi } from './heya.js';

const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const kagiri = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const name = (a, b, v) => { v = kagiri((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const seishi = matchMedia('(prefers-reduced-motion: reduce)').matches; // 動きを減らす設定
const nezumi = matchMedia('(hover: hover) and (pointer: fine)').matches;
const machi = $('#machi'), men = $('#men');

// きょう（日本時間）。検査では window.__kyou で上書きできる
const kyou = (() => { const s = window.__kyou || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date()); const [y, m, d] = s.split('-').map(Number); return { y, m, d }; })();

let W = 0, VH = 0, hisashi = 60, oy = 0, yohaku = 0, sy = -1, ex = .5, ey = .5; // 幅・画面の高さ・canvas の上端・上下の余分・スクロール・カーソル
const bamen = []; // 場面の並び。{ tou の設定, hakaru, susumu(dt) }
const tatenaga = () => W / VH < .9; // 縦長の画面
const hako = e => { const r = e.getBoundingClientRect(), o = machi.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };

// ---------------------------------------------------------------- 最初の画面
const YOKOJI = haru(73, 25, [[yoko('よく、眠れる。', 2, { 'よく': 1, 'く、': 1, '、眠': 3, 'る。': 1 }), 4, 6]]);
const TATEJI = haru(25, 73, [[tate('よく、', 9, 2, { 'く、': 1 }), 15, 5], [tate('眠れる。', 12, 2, { 'る。': 1 }), 1, 5]]);
const MA = [0, 0, 33, 39, 46, 48, 49, 56, 56, 63, 63, 74, 77, 83, 84, 91, 94, 95, 97, 111, 118]; // 明かりの束が消えていく間（コマ）
const top = (() => {
  const sec = $('#top'), ko = $('#koushi'); let s, k, tate, t, maku = null, mae = -1; const modori = new Map();
  const kyouNoMado = () => { const n = Math.round((Date.UTC(kyou.y, kyou.m - 1, kyou.d) - Date.UTC(kyou.y - (kyou.m < 4 ? 1 : 0), 3, 1)) / 864e5) % 365, a = n % 73, b = n / 73 | 0; return tate ? a * 25 + b : b * 73 + a; };
  const naraberu = () => { t.ji(tate ? TATEJI : YOKOJI, 0, 0); if (maku) return; for (let i = 0; i < t.n; i++) t.sugu(i, !!t.M[i]); temoto(); };
  const temoto = () => { const i = kyouNoMado(); if (!t.M[i]) t.temoto(i, 1); };
  const o = {
    waku: () => [0, s.y, W, s.h], hikari: [1.06, 1.15, .9, .84], sudare: .16,
    masu: () => { const [c, r] = tate ? [25, 73] : [73, 25]; return { x: k.x, y: k.y - s.y, w: k.w / c, h: k.h / r, retsu: c, dan: r }; },
    sora: () => tate ? [k.y - s.y - 6, 70, s.h - 170, 7] : [k.y - s.y - 14, 58, k.y - s.y - 14], haji: () => tate ? [k.x - 3, k.x + k.w + 3] : null,
    heya: w => TOOI_NAMAE.map(n => tooi(n, w)), narabeta: x => { t = x; naraberu(); }
  };
  // 幕開け：近くから引きながら、端から順に束で消えていく
  const Z = () => tate ? 3.4 : 4.4;
  const kamera = e => { const z = Math.exp(Math.log(Z()) * (1 - e)), [w, h] = [t.ku[2], t.ku[3]], ty = o.sora()[0], x0 = tate ? k.x + k.w : w * .30, x1 = tate ? x0 : w * .5; const ax = tate ? x0 : x0 + (x1 - x0) * e; t.cam = { x: tate ? ax + (w / 2 - ax) / z : ax, y: ty + (h / 2 - ty) / z, w: w / z }; t.kawari = true; };
  const hajimeru = () => {
    maku = { t: 0 }; const L = []; for (let i = 0; i < t.n; i++) { t.sugu(i, true); if (!t.M[i]) { const c = i % t.m.retsu, r = i / t.m.retsu | 0; L.push([tate ? r + (t.rnd() - .5) * 17 + c * .25 : c + (t.rnd() - .5) * 17 + r * .25, i]); } }
    L.sort((a, b) => a[0] - b[0]); const n = MA.length + 1; L.forEach(([, i], j) => { const g = j * n / L.length | 0; if (!g) { if (t.rnd() < .5) t.sugu(i, false); else t.tomosu(i, false, .03 + t.rnd() * .5); } else t.tomosu(i, false, MA[g - 1] / 60 + .02 + t.rnd() * .16); });
    temoto(); kamera(0);
  };
  // さわった窓と、同じ列で等しく離れた窓が応える
  const sawaru = i => {
    if (i < 0 || i === mae || maku) return; mae = i; const { retsu: C, dan: R } = t.m, c = i % C, r = i / C | 0;
    for (let y = 0; y < 5; y++) { const j = tate ? r * C + (c % 5) + y * 5 : ((r % 5) + y * 5) * C + c, d = Math.abs(y - (tate ? c / 5 | 0 : r / 5 | 0)); if (d && t.M[j]) continue; t.tomosu(j, d ? .62 : !t.M[j], d * .05); modori.set(j, 1.5 + d * .05); }
  };
  if (!seishi) for (const n of ['pointerdown', 'pointermove']) sec.addEventListener(n, e => { if (!t || (e.pointerType !== 'mouse' && n === 'pointermove' && !e.isPrimary)) return; const p = machi.getBoundingClientRect(); sawaru(t.sasu(e.clientX - p.left, e.clientY - p.top - s.y)); okiru(); }, { passive: true });
  return { o, sec, hajimeru, get t() { return t; }, owaru() { maku = null; t.cam = t.hikiCam(); naraberu(); },
    hakaru() { s = hako(sec); k = hako(ko); tate = k.h > k.w; if (tate) s.h -= 1; },
    susumu(dt) {
      if (maku) { maku.t += dt * 60; const u = kagiri(maku.t / MA.at(-1)); kamera(1 - (1 - u) ** 3.4); if (u >= 1) { maku = null; t.cam = t.hikiCam(); t.kawari = true; } }
      for (const [i, n] of modori) { if (n <= dt) { modori.delete(i); t.tomosu(i, !!t.M[i]); if (i === mae) mae = -1; } else modori.set(i, n - dt); }
      const h = t.ku[3]; t.o.me = [0, (VH * .94 + sy * 1.0 - h / 2) / h]; return !!maku || modori.size > 0;
    } };
})();
bamen.push(top);

// ---------------------------------------------------------------- 今夜、気がかりなこと（12の窓と、壁のスイッチ）
const jikoku = () => { const d = new Date(); return d.getHours() % 12 + d.getMinutes() / 60; };
const yoru = (() => {
  const sec = $('#yoru'), kabe = $('#juni-mado'), hashira = $('#hashira'), ol = $('#juni'), L = $$('li', ol), sousa = $('#sousa'), owari = $('#owari'), koe = $('#koe'), suichi = $('#suichi'), suichiM = $('.suichi-m', suichi);
  const IRO = [.5, .3, .45, .35, .62, .4, .5, .8, .55, .35, .6, .45], kie = new Set(), te = new Float32Array(12).fill(1), teTo = new Float32Array(12).fill(1), matsu = []; // te＝手元の灯り、matsu＝あとでやること
  let s, k, h, t, ow, yo, ima = (kyou.m + 8) % 12, yotta = false, jidou = true, hori = 0;
  kabe.hidden = sousa.hidden = false; const B = L.map((li, i) => { const b = document.createElement('button'), m = document.createElement('span'); b.type = 'button'; m.innerHTML = $('h3', li).innerHTML; b.append(m); b.addEventListener('click', () => { jidou = false; hiraku(i); if (b.matches(':focus-visible')) suichi.focus({ preventScroll: true }); }); kabe.append(b); return b; });
  const ato = (n, f) => matsu.push({ n, f }), iu = s => { koe.textContent = s; };
  const nokori = () => 12 - kie.size;
  const miseru = () => { // いま選んでいる気がかりと、スイッチの向きを画面に合わせる
    L.forEach((l, i) => l.classList.toggle('ima', i === ima)); B.forEach((b, i) => { b.classList.toggle('kie', kie.has(i)); b.toggleAttribute('aria-current', i === ima); }); const off = kie.has(ima); sec.classList.toggle('kesita', off); suichiM.textContent = off ? '明かりをつける' : '明かりを消す';
    const zenbu = !nokori() && !yotta; ol.hidden = sousa.hidden = zenbu; owari.hidden = !zenbu;
  };
  const yose = () => { const hw = tatenaga() ? 1 - 2 * h.x / W : (h.x - 8 * W / 73) / W, hh = hw * W * .65, y0 = tatenaga() ? 92 : hako($('h2', sec)).y - s.y + 4; return { haba: hw, x: tatenaga() ? .5 : 4 / 73 + hw / 2, y: (y0 + hh / 2) / s.h }; };
  const hiraku = (i, sugu) => { ima = i; yotta = true; sec.classList.add('yotta'); miseru(); matsu.length = 0; if (t) { t.heyaKae(i, kiga(KIGA_NAMAE[i], t.hw, jikoku())); t.yoru(i, { ...yo, sugu: sugu || seishi }); } iu($('h3', L[i]).textContent + '。' + $('.asa', L[i]).textContent); okiru(); };
  const hiku = () => { yotta = false; const f = sec.contains(document.activeElement); sec.classList.remove('yotta'); miseru(); t?.hiku({ sugu: seishi }); if (f && !owari.hidden) $('#mou').focus({ preventScroll: true }); else if (f) B[ima].focus({ preventScroll: true }); if (tatenaga() && sec.getBoundingClientRect().top < -40) sec.scrollIntoView({ behavior: seishi ? 'auto' : 'smooth' }); okiru(); };
  const tomoru = (i, on) => { kie[on ? 'delete' : 'add'](i); if (t) seishi ? t.sugu(i, on) : t.tomosu(i, on); teTo[i] = on ? 1 : te[i]; };
  const osu = () => { // スイッチ。消すと、手元の灯りがひと呼吸だけ残り、それから引く
    jidou = false; matsu.length = 0; const on = kie.has(ima); tomoru(ima, on); miseru(); iu(on ? '明かりがつきました' : '明かりが消えました'); okiru(); if (on) return;
    const i = ima; ato(seishi ? 0 : 1.25, () => { teTo[i] = 0; }); if (!tatenaga() || !nokori()) ato(seishi ? .1 : 1.7, hiku);
  };
  const zenbuKesu = () => { jidou = false; const N = [...L.keys()].filter(i => !kie.has(i)); matsu.length = 0; hiku(); N.forEach((i, j) => ato(.9 + j * .17, () => { tomoru(i, false); teTo[i] = te[i] = 0; if (!nokori()) miseru(); B[i].classList.add('kie'); })); };
  suichi.addEventListener('click', () => { if (hori === 2) { hori = 0; return; } osu(); });
  // 押しつづけると、残りの窓も順に消える
  suichi.addEventListener('pointerdown', () => { hori = 1; const f = () => { if (hori !== 1 || kie.has(ima)) return; hori = 2; tomoru(ima, false); zenbuKesu(); }; seishi || setTimeout(f, 900); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) suichi.addEventListener(n, () => { if (hori === 1) hori = 0; });
  $('#hiki').addEventListener('click', () => { jidou = false; matsu.length = 0; if (kie.has(ima)) teTo[ima] = 0; hiku(); });
  $('#mou').addEventListener('click', () => { matsu.length = 0; L.forEach((_, i) => ato(i * .09 + .02, () => { tomoru(i, true); if (!kie.size) miseru(); B[i].classList.remove('kie'); })); okiru(); B[ima].focus({ preventScroll: true }); });
  $('#utsusu').addEventListener('click', async e => {
    const li = L[ima], b = e.currentTarget, moto = 'この一つを写す', p = $('.asa-b', li), s = `今夜、気がかりなこと：${$('h3', li).textContent}\n明日の朝、最初に確かめること：${p.textContent}\n佐藤健司公認会計士事務所 ${$('a', li).href}`;
    try { await navigator.clipboard.writeText(s); b.textContent = '写しました。'; iu('写しました。'); } catch { const r = document.createRange(); r.selectNodeContents(p); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = '選択しました。写してお使いください'; iu(b.textContent); }
    setTimeout(() => { b.textContent = moto; }, 4000);
  });
  kabe.addEventListener('keydown', e => { const i = B.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (i < 0 || !d) return; e.preventDefault(); B[(i + d + 12) % 12].focus(); });
  sec.addEventListener('keydown', e => { if (e.key === 'Escape' && yotta) { jidou = false; hiku(); } });
  // 部屋にさわると、机の灯りが応える
  sec.addEventListener('click', e => { if (!yotta || !t || e.target !== sec) return; const p = sec.getBoundingClientRect(); if (t.sasu(e.clientX - p.left, e.clientY - p.top) === ima) { teTo[ima] = teTo[ima] > .5 ? 0 : 1; okiru(); } });
  const o = {
    waku: () => [0, s.y, W, s.h], hikari: [1.12, .5, .9, .84], sudare: 0, heyaHaba: 5.2, kyori: 2.3, kyoriP: 1.42, me: [0, .03], kai: 4, dake: true,
    masu: () => { const c = k.w / 3, r = k.h / 4; ow = tatenaga() ? c * .92 : c * .57; const mp = ow / 3.6, kai = r / mp, yuka = Math.max(.2, (kai - 2.9) * .55); kabe.style.setProperty('--shita', (1 - (yuka + .28) / kai) * 100 + '%'); return { x: k.x, y: k.y - s.y, w: c, h: r, retsu: 3, dan: 4, o: { kai, yuka, ana: [(c - ow) / 2 / mp, .28, 2.62, .36] } }; },
    wariate: i => ({ heya: i, ura: false, sudare: 0, maku: 1, akarusa: 1, iro: IRO[i] }), heya: w => KIGA_NAMAE.map(n => kiga(n, w, jikoku())),
    narabeta: x => { t = x; for (let i = 0; i < 12; i++) { t.sugu(i, !kie.has(i)); te[i] = teTo[i] = kie.has(i) ? 0 : 1; t.temoto(i, te[i]); } }
  };
  miseru();
  return { o, sec, hiraku, get joutai() { return { ima, kie: [...kie] }; }, modosu(d) { if (!d) return; ima = d.ima ?? ima; (d.kie || []).forEach(i => kie.add(i)); miseru(); },
    hakaru() { s = hako(sec); k = hako(kabe); h = hako(hashira); yo = yose(); if (t?.yotta) t.yotta.o = yo; },
    susumu(dt) {
      if (jidou && !kabe.contains(document.activeElement) && (sec.getBoundingClientRect().top < VH * .42 || seishi)) { jidou = false; hiraku(ima); }
      for (let j = 0; j < matsu.length; j++) { matsu[j].n -= dt; if (matsu[j].n <= 0) { const [m] = matsu.splice(j--, 1); m.f(); } }
      let u = matsu.length > 0; for (let i = 0; i < 12; i++) if (te[i] !== teTo[i]) { te[i] += (teTo[i] - te[i]) * (1 - Math.exp(-dt / .11)); if (Math.abs(te[i] - teTo[i]) < .01) te[i] = teTo[i]; t.temoto(i, te[i]); u = true; }
      const f = kagiri(Math.log(t.ku[2] / t.cam.w) / Math.log(t.ku[2] / t.yoriCam(ima, yo).w)); t.o.me[1] = .03 * (1 - f) + (yo.y - .5) * f * .96; // 近づくほど、目の高さを窓の高さに合わせる
      if (nezumi && !seishi) { t.me[0].to = (ex - .5) * W * .16; t.me[1].to = (ey - .5) * VH * .05; } return u;
    } };
})();
bamen.push(yoru);

// ---------------------------------------------------------------- 実務支援の3つの階
// 送るぶんだけ、ひとりが歩いて帰る。通りすぎた所から片づき、明かりが消え、暗いガラスに文が出る
const kaiba = (art, C) => {
  const ba = $('.ba', art), mado = $('.mado', art), l = [1, 1, 1, 1], s = [0, 0, 0, 0], KYO = () => t.kyori / t.mp; let a, k, H, t, q = -1, mae = '', sumi = false;
  const susumi = () => kagiri((sy + hisashi - a.y) / Math.max(1, a.h - H));
  const kagu = () => { const w = t.hw, x = C.aruki(q, t, KYO(), s); C.kagu(t, w, s, x); };
  const o = { hikari: [1.12, .42, .9, .8], sudare: 0, kyori: 1.2, me: [0, .02], san: C.san ?? 3, heyaHaba: C.haba, kai: 4,
    waku: () => [0, Math.max(a.y, Math.min(sy + hisashi, a.y + a.h - H)), W, H], masu: () => C.masu(k, H),
    wariate: i => ({ heya: i, ura: false, sudare: 0, maku: 1, akarusa: 1, iro: C.iro[i] }), heya: w => C.heya(w), narabeta: x => { t = x; for (let i = 0; i < t.n; i++) t.sugu(i, true); if (!C.tate) t.kukaku = [...l]; mae = ''; } };
  return { o, sec: art,
    hakaru() { a = hako(art); const b = ba.getBoundingClientRect(), r = mado.getBoundingClientRect(); H = b.height; k = { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; },
    susumu(dt) {
      const p = seishi ? +(a.y - sy < VH * .34) : susumi(), saki = kagiri((p - .03) / .79); if (q < 0 || seishi) q = saki; const d = saki - q; // 動きを減らす設定では、入ってくる間は明るい部屋、収まったら暗いガラスと文 q += d * (1 - Math.exp(-dt / .11)); if (Math.abs(saki - q) < 2e-4) q = saki;
      const to = C.akari(q, t, KYO()); let u = q !== saki; for (let i = 0; i < 4; i++) { if (C.tate) { if (l[i] !== to[i]) { l[i] = to[i]; seishi ? t.sugu(i, !!to[i]) : t.tomosu(i, !!to[i]); } } else if (l[i] !== to[i]) { l[i] += (to[i] - l[i]) * (1 - Math.exp(-dt / (to[i] ? .10 : .055))); if (seishi || Math.abs(l[i] - to[i]) < .004) l[i] = to[i]; t.kukaku[i] = l[i]; u = true; } }
      const ima = q.toFixed(4); if (ima !== mae) { mae = ima; kagu(); u = true; }
      const c = C.me?.(t, q, seishi ? 1 : p, k, H); if (c && (c.x !== t.cam.x || c.y !== t.cam.y || c.w !== t.cam.w)) { t.cam = c; u = true; }
      const z = to.every(v => !v), y = z ? .16 : 1; if (z !== sumi) { sumi = z; art.classList.toggle('sumi', z); } if (!C.tate && t.yami !== y) { t.yami += (y - t.yami) * (1 - Math.exp(-dt / .3)); if (seishi || Math.abs(y - t.yami) < .01) t.yami = y; u = true; } // 文が出るあいだは、ガラスの奥をさらに暗くする
      if (nezumi && !seishi) { t.me[0].to = (ex - .5) * W * .10; t.me[1].to = (ey - .5) * VH * .04; } return u;
    } };
};
// 横に長い部屋の共通の計算。d＝歩く向き
const nagai = (haba, d, z) => ({
  haba, iro: [d > 0 ? .5 : .38],
  masu(k) { const mp = k.h / 2.34, kw = Math.max(k.w + (d > 0 ? 60 : 30), (d > 0 ? 8.5 : 4.15) * mp), a = .3 * mp; this.kw = kw; return { x: k.x - (d > 0 ? 30 : 0) - a, y: k.y - .78 * mp, w: kw + a * 2, h: 4.2 * mp, retsu: 1, dan: 1, o: { kai: 4.2, yuka: .8, ana: [.3, .28, 2.62, .36] } }; },
  xa(q, t) { return d * t.mp ** -1 * this.kw * (q * 1.36 - .68); }, // ガラスの上での、歩く人の位置（m）
  akari(q, t) { const x = this.xa(q, t) * d, w = this.kw / t.mp / 4; const l = [0, 1, 2, 3].map(i => x < (i - 1) * w + .22 ? 1 : 0); return d > 0 ? l : l.reverse(); },
  aruki(q, t, kyo, s) { const x = this.xa(q, t), w = this.kw / t.mp / 4; for (let i = 0; i < 4; i++) { const j = d > 0 ? i : 3 - i; s[j] = kagiri((x * d - (i - 2) * w) / w + .12, 0, 1.12); } return q <= 0 || q >= 1 ? null : { x: x * (1 + z / kyo), muki: d }; },
  me(t, q, p, k) { const hami = this.kw - k.w - (d > 0 ? 60 : 30); if (hami < 8) return null; const x = kagiri(q * 1.2 - .1); return { x: W / 2 + (d > 0 ? 30 : 0) + hami * (d > 0 ? x : 1 - x), y: t.ku[3] / 2, w: W }; }
});
const kai1 = kaiba($('#kai1'), Object.assign(nagai(13, 1, 1.05), { heya: w => [KAI.kessan(w, [0, 0, 0, 0], null, jikoku())], kagu: (t, w, s, a) => t.heyaKae(0, KAI.kessan(w, s, a, jikoku())) }));
const kai2 = kaiba($('#kai2'), Object.assign(nagai(6.6, -1, .85), { heya: w => [KAI.jsox(w, [0, 0, 0, 0], null)], kagu: (t, w, s, a) => t.heyaKae(0, KAI.jsox(w, s, a)) }));
// 縦に重なる4つの階。目が、歩く人といっしょに下りていく
const kai3 = kaiba($('#kai3'), { tate: true, haba: 5.2, san: 1, iro: [.6, .4, .5, .55],
  masu(k, H) { const mp = k.w / 4.7, h = Math.max(3.2 * mp, H / 5.6), a = .3 * mp; this.h = h; this.zen = h * 4; return { x: k.x - a, y: this.zen > H ? H * .46 - h / 2 : (H - this.zen) / 2, w: k.w + a * 2, h, retsu: 1, dan: 4, o: { kai: h / mp, yuka: (h / mp - 2.9) * .6, ana: [.3, .28, 2.62, .36] } }; },
  heya: w => [0, 1, 2, 3].map(n => KAI.ipo(w, n, 0, null)),
  akari: q => [0, 1, 2, 3].map(i => q * 4 < i + .86 ? 1 : 0),
  aruki(q, t, kyo, s) { const f = Math.min(3, Math.floor(q * 4)), u = q * 4 - f; for (let i = 0; i < 4; i++) s[i] = kagiri((q * 4 - i) * 1.25, 0, 1.12); this.f = f; this.u = u; return null; },
  kagu(t, w, s) { t.heya = [0, 1, 2, 3].map(n => { const d = n % 2 ? -1 : 1; return KAI.ipo(w, n, s[n], n === this.f && this.u > .01 && this.u < .99 ? { x: d * (this.u * 6.4 - 3.2) * 1.12, muki: d } : null); }); t.heyaTex(t.heya); t.kawari = true; },
  me(t, q, p, k, H) { const hami = this.zen - this.h; if (this.zen <= H) return null; const v = name(.0, 1, kagiri(q * 1.06)), e = name(.84, 1, p), z = Math.exp(Math.log((H - 40) / this.zen) * e), y1 = H / 2 + hami * v, x0 = k.x, w = W / z; return { x: x0 + (W / 2 - x0) / z, y: y1 + (t.m.y + this.zen / 2 - y1) * e, w }; }
});
bamen.push(kai1, kai2, kai3);

// ---------------------------------------------------------------- 残りの場面。sec＝場所、o＝棟の設定、e＝測る・動かす
const onaji = i => ({ heya: i, ura: false, sudare: 0, maku: 1, akarusa: 1, iro: .5 });
const ba = (o, e) => { const n = o.narabeta, b = { ...e, o: Object.assign({ kai: 4, kyori: 1.2, me: [0, .02], hikari: [1.12, .42, .9, .8], sudare: 0, wariate: onaji }, o, { narabeta: t => { b.t = t; n?.(t); } }) }; bamen.push(b); return b; };
const oite = (e, on, off) => { e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') { on(); okiru(); } }); e.addEventListener('focusin', () => { on(); okiru(); }); for (const n of ['pointerleave', 'focusout']) e.addEventListener(n, () => { off(); okiru(); }); };
const yoseru = (v, to, dt, k) => Math.abs(to - v) < .003 ? to : v + (to - v) * (1 - Math.exp(-dt / k)); // 目標へなめらかに寄せる
const mannaka = e => { const r = e.getBoundingClientRect(); return (r.top + r.height / 2) / VH; }; // 画面の中での高さ（0〜1）
const c1 = () => tatenaga() ? W / 25 : W / 73, hashi = () => tatenaga() ? Math.max(20, c1() * 1.3) : c1() * 4;

{ // そのほかの支援：見ている行の窓だけがつく
  const ul = $('#hoka ul'), L = $$('li', ul), NA = ['kaigi', 'shiroita', 'shoko', 'koshitsu', 'hikidashi', 'ueki', 'shitsumu', 'hako']; let s, ima = -1, sasu = -1;
  L.forEach((l, i) => oite(l, () => sasu = i, () => sasu = -1));
  const b = ba({ waku: () => [0, s.y - 120, W, s.h + 240], komaka: 1, masu: () => { const h = s.h / L.length, mp = h * .7 / 2.34; return { x: s.x, y: 120, w: tatenaga() ? 64 : c1() * 6, h, retsu: 1, dan: L.length, o: { kai: h / mp, yuka: (h / mp - 2.9) / 2, ana: [0, .28, 2.62, .3] } }; }, heya: w => NA.map(n => tooi(n, w)), narabeta: () => { ima = -1; } }, {
    hakaru() { s = hako(ul); },
    susumu() { let i = sasu; if (i < 0) { const r = ul.getBoundingClientRect(); i = kagiri(Math.floor((VH * .5 - r.top) / r.height * L.length), 0, L.length - 1); } if (i !== ima) { if (ima >= 0) { b.t.tomosu(ima, false); L[ima].classList.remove('ima'); } b.t.tomosu(ima = i, true); L[i].classList.add('ima'); } }
  });
}
{ // 成果物の例：見えたら、窓が順につく
  const HI = [0, 33, 39, 46, 48, 49, 56, 63, 74, 77, 83, 84, 91, 94, 95, 97, 111, 118], TUKI = [3, 4, 3];
  $$('#samples .mihon a').forEach((a, n) => {
    let k, x0, x1, sumi = false; const [C, R] = n ? [3, 4] : [17, 7], T = n ? TUKI.flatMap((v, m) => [...Array(v).keys()].map(j => [(3 - j) * 3 + m, m * 30 + j * 9])) : HI.map(d => [d % 7 * 17 + (d / 7 | 0), d]);
    const okuru = () => { for (const [i, d] of T) { b.t.sugu(i, seishi); if (!seishi) b.t.tomosu(i, true, d / 60 + .02); } sumi = true; };
    const b = ba({ tane: 11 + n, sudare: .1, haji: w => [n ? 0 : -1e5, n ? 1e5 : w], waku: () => [x0, k.y - 90, x1 - x0, k.h + 180], masu: () => { const h = k.h / R, w = k.w / C, mp = h / 3.3; return { x: k.x - x0, y: 90, w, h, retsu: C, dan: R, o: { kai: 3.3, yuka: .25, ana: [.16, .2, 2.62, .3] } }; }, wariate: undefined, heya: w => TOOI_NAMAE.map(n => tooi(n, w)), narabeta: t => { if (sumi) T.forEach(([i]) => t.sugu(i, true)); } }, {
      hakaru() { const h = hako(a), f = parseFloat(getComputedStyle(a, '::before').height); k = { x: h.x, y: h.y, w: Math.min(h.w, f * (n ? .98 : 34 / 12.25)), h: f }; if (tatenaga()) { x0 = 0; x1 = W; } else { x0 = n ? W * 42 / 73 : 0; x1 = n ? W : W * 42 / 73; } },
      susumu() { if (!sumi && a.getBoundingClientRect().top + k.h * .6 < VH * .9) okuru(); }
    });
    if (nezumi) a.addEventListener('pointerenter', () => { okuru(); okiru(); });
  });
}
{ // 進め方：階段を下りて帰る。人のいる階だけ明るい
  const ol = $('#flow ol'); let k, n, h, q = -9, mae = '', l = [];
  const HA = w => Math.min(3.9, w - 1.5), b = ba({ san: 1, kyori: 1.3, waku: () => [0, k.y - 110, W, k.h + 220], masu: () => { const t = tatenaga(), w = t ? 122 : c1() * 33; n = t ? Math.max(4, Math.round(k.h / 100)) : 3; h = k.h / n; return { x: W - hashi() - w, y: 110, w, h, retsu: 1, dan: n, o: { kai: 3, yuka: .12, ana: [.06, 0, 2.7, .2] } }; }, heya: w => Array.from({ length: n }, (_, i) => kaidan(w, i % 2 ? -1 : 1, HA(w), 3)), narabeta: () => { l = []; mae = ''; } }, {
    hakaru() { k = hako(ol); },
    susumu(dt) {
      const to = seishi ? 1.5 : kagiri((sy + VH * .55 - k.y) / h, -.6, n + .6); q = q < -8 ? to : yoseru(q, to, dt, .13); const t = b.t, f = Math.floor(q), ima = q.toFixed(3); if (ima === mae) return q !== to; mae = ima;
      for (let i = 0; i < n; i++) { const on = q > i - .2 && q < i + 1.14; if (on !== !!l[i]) { l[i] = on; seishi ? t.sugu(i, on) : t.tomosu(i, on); } }
      t.heya = t.heya.map((_, i) => kaidan(t.hw, i % 2 ? -1 : 1, HA(t.hw), 3, i === f ? q - f : -1)); t.heyaTex(t.heya); t.kawari = true; return true;
    }
  });
}
{ // 向かいの建物の会議室
  const sec = $('#auditor'); let s, k; const m = $('.mado', sec);
  const b = ba({ ishi: [.0086, .0712, .2347], san: 3, heyaHaba: 8.6, hikari: [1.12, .55, .9, .84], waku: () => [0, s.y, W, s.h], masu: () => { const mp = k.h / 2.34, w = Math.max(k.w, 6.1 * mp); return { x: k.x + k.w - w - .3 * mp, y: k.y - s.y - .8 * mp, w: w + .6 * mp, h: 4.24 * mp, retsu: 1, dan: 1, o: { kai: 4.24, yuka: .82, ana: [.3, .28, 2.62, .36] } }; }, heya: w => [kaigishitsu(w)], narabeta: t => t.sugu(0, true) }, {
    hakaru() { s = hako(sec); k = hako(m); }, susumu() { if (nezumi && !seishi) { b.t.me[0].to = (ex - .5) * W * .12; b.t.me[1].to = (ey - .5) * VH * .05; } }
  });
}
{ // 代表ノート：題にさわると、手元の灯りが明るくなる
  const sec = $('#notes'), m = $('.mado', sec); let s, k, sawa = 0, v = .001; $$('.noto a', sec).forEach(a => oite(a, () => sawa = 1, () => sawa = 0));
  const b = ba({ heyaHaba: 5, waku: () => [0, s.y, W, s.h], masu: () => { const mp = k.h / 2.34, a = .3; return { x: k.x - a * mp, y: k.y - s.y - .8 * mp, w: k.w + a * 2 * mp, h: 4.24 * mp, retsu: 1, dan: 1, o: { kai: 4.24, yuka: .82, ana: [a, .28, 2.62, .36] } }; }, heya: w => [tsukue(w)], narabeta: t => { t.sugu(0, false); t.temoto(0, v); } }, {
    hakaru() { s = hako(sec); k = hako(m); }, susumu(dt) { const y = mannaka(m), to = sawa || (!nezumi && y > .1 && y < .8) ? 1 : y < 1 ? .42 : 0; if (nezumi && !seishi) { b.t.me[0].to = (ex - .5) * W * .12; b.t.me[1].to = (ey - .5) * VH * .05; } if (v === to) return false; b.t.temoto(0, v = yoseru(v, to, dt, .09)); return true; }
  });
}
{ // お問い合わせ：書いた一文が、窓の明かりになる
  const ba1 = $('#mado-b'), q = $('#q'), utsu = $('#utsusu2'), kami = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); let k, C, R, M, kita = false, toki = 0, kaso = -1, tuku = false;
  const ten = s => { // 字を、窓の並びに置き換える（はみ出す分は、終わりの行から見せる）
    kami.canvas.width = C; kami.canvas.height = R; kami.font = '16px DotGothic16, monospace'; const g = Math.floor((R - 2) / 18), haba = c => Math.round(kami.measureText(c).width);
    const oru = ku => { const G = [[]]; let x = 0; for (const k of ku ? s.split(/(?<=[、。])/) : [s]) { if (ku && x && x + [...k].reduce((n, c) => n + haba(c), 0) > C - 2) { G.push([]); x = 0; } // 読点で折れるときは、そこで折る
      for (const c of k) { const w = haba(c); if (x + w > C - 2) { const l = G.at(-1), z = '、。，．」）ー'.includes(c) && l.length > 1 ? l.pop() : 0; G.push(z ? [[z[0], 0]] : []); x = z ? x - z[1] : 0; } G.at(-1).push([c, x]); x += w; } } G.x = x; return G; };
    let G = oru(true); if (G.length > g) G = oru(false); const x = G.x;
    const L = G.slice(-g), y0 = Math.round((R - L.length * 18 + 2) / 2); L.forEach((l, i) => l.forEach(([c, x]) => kami.fillText(c, x + 1, y0 + i * 18 + 14))); const d = kami.getImageData(0, 0, C, R).data; kaso = x + 3 < C ? (y0 + (L.length - 1) * 18) * C + x + 2 : -1; return Uint8Array.from({ length: C * R }, (_, i) => d[i * 4 + 3] > 110 ? 1 : 0);
  };
  const kieru = () => { if (tuku) for (let y = 0; y < 16; y++) if (!M?.[kaso + y * C]) b.t.tomosu(kaso + y * C, false); tuku = false; };
  const kaku = sugu => { if (!b.t || !k) return; kieru(); const A = ten(q.value || q.placeholder), t = b.t; for (let i = 0; i < A.length; i++) if (!M || A[i] !== M[i] || sugu) sugu || seishi ? t.sugu(i, !!A[i]) : t.tomosu(i, !!A[i], t.rnd() * .24); M = A; okiru(); };
  const yomu = () => document.fonts.load('16px DotGothic16', q.value || q.placeholder).then(() => kaku()).catch(() => {});
  const b = ba({ tane: 5, sudare: .1, kyori: 2, hikari: [1.12, .9, .9, .84], waku: () => [0, k.y - 60, W, k.h + 120], masu: () => { [C, R] = tatenaga() ? [73, 58] : [146, 40]; return { x: k.x, y: 60, w: k.w / C, h: k.h / R, retsu: C, dan: R, o: { kai: 3.3, yuka: .2 } }; }, wariate: undefined, heya: w => TOOI_NAMAE.map(n => tooi(n, w)), narabeta: () => { M = null; if (kita) kaku(true); } }, {
    hakaru() { k = hako(ba1); },
    susumu(dt) { if (!kita) { kita = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap'; l.onload = l.onerror = yomu; document.head.append(l); }
      if (kaso < 0 || seishi) return false; const on = document.activeElement === q; if (!on && !tuku) return false; toki += dt; if (toki > .56 || !on) { toki = 0; if (tuku) kieru(); else { tuku = true; for (let y = 0; y < 16; y++) b.t.tomosu(kaso + y * C, true); } } return true; }
  });
  q.addEventListener('input', () => { utsu.hidden = !q.value; kaku(); yomu(); }); q.addEventListener('focus', okiru); q.addEventListener('blur', okiru);
  $('#form-q').addEventListener('submit', e => { e.preventDefault(); q.blur(); });
  utsu.addEventListener('click', async () => { const s = $('#form-q label').textContent + q.value; try { await navigator.clipboard.writeText(s); utsu.textContent = '写しました。'; } catch { q.focus(); q.select(); utsu.textContent = '選択しました。写してお使いください'; } $('#koe').textContent = utsu.textContent; setTimeout(() => { utsu.textContent = 'この一文を写す'; }, 4000); });
  window.__q = { get atai() { return q.value; }, set atai(v) { q.value = v || ''; utsu.hidden = !v; } };
}
{ // 1階の入口：近づくと、扉が開く
  const iri = $('#iri'), to = $('#tobira'), so = $('.soudan', iri), ake = bane(0, 34, 11.2); let s, k, sawa = 0, mae = -1; oite(so, () => sawa = 1, () => sawa = 0);
  const b = ba({ heyaHaba: 4.7, waku: () => [0, s.y, W, s.h], hikari: [1.12, .5, .9, .84], masu: () => { const mp = k.h / 2.62, w = 4.5 * mp; return { x: k.x + k.w / 2 - w / 2, y: k.y - s.y - 1.1 * mp, w, h: 4.4 * mp, retsu: 1, dan: 1, o: { kai: 4.4, yuka: .68, ana: [.55, 0, 2.62, .3] } }; }, heya: w => [iriguchi(w, ake.x, jikoku())], narabeta: t => { t.sugu(0, true); mae = -1; } }, {
    hakaru() { s = hako(iri); k = hako(to); },
    susumu(dt) { const y = mannaka(to); ake.to = seishi ? .7 : sawa ? 1 : y < .74 && y > -.2 ? .62 : 0; if (seishi) ake.x = .7; const u = ake.step(dt); if (nezumi && !seishi) { b.t.me[0].to = (ex - .5) * W * .1; } if (Math.abs(ake.x - mae) > 1e-4) { mae = ake.x; b.t.heyaKae(0, iriguchi(b.t.hw, kagiri(ake.x, 0, 1.03), jikoku())); iri.style.setProperty('--ake', kagiri(ake.x).toFixed(3)); return true; } return u; }
  });
}
{ // 帰り道：歩いて帰り、家の格子に明かりがついて、消える
  const f = $('footer'); let s, mp, x = null, T = 0, toki = -1, mae = ''; const IE = w => w / 2 - 3.5;
  const b = ba({ san: -1, kyori: 3.2, tenjo: 80, me: [0, 0], hikari: [1.1, 0, 0, .84], sora: (w, h) => [-1e5, tatenaga() ? 58 : 80, h - 5.6 * mp, 0], waku: () => [0, s.y, W, s.h], masu: () => { mp = tatenaga() ? 25 : Math.max(26, W / 44); return { x: 0, y: 0, w: W, h: s.h, retsu: 1, dan: 1, o: { kai: s.h / mp, yuka: tatenaga() ? 1.5 : 1.3, ana: [0, 0, 80, 0], heyaHaba: W / mp + 30 } }; }, heya: () => [michi(W / mp, 0, null, IE(W / mp))], narabeta: t => { t.sugu(0, false); mae = ''; } }, {
    hakaru() { s = hako(f); },
    susumu(dt) {
      const v = seishi ? 1 : kagiri((sy + VH - s.y) / s.h), w = W / mp, x0 = IE(w), saki = x0 + 1.65, D = Math.min(9, w * .5), k = x0 - D - (1 - v) * w * .7; // 送るぶんだけ歩き、下まで来たら、そこから家まで歩く
      if (x === null || v < .94) { if (toki >= 0 || x === null) { x = k; toki = -1; } x = yoseru(x, k, dt, .3); } else if (toki < 0) { x += 2.3 * dt; if (x >= saki) toki = 0; } else if (toki < 9) toki += dt;
      const aru = !seishi && toki < .25 && v > .02, to = seishi ? 1 : toki > 1.1 && toki < 4.6 ? 1 : 0; T = seishi ? 1 : yoseru(T, to, dt, to ? .07 : .22); const ima = [aru && x.toFixed(2), T.toFixed(3)].join(); if (ima !== mae) { mae = ima; b.t.heya = [michi(w, T, aru ? { x, muki: 1 } : null, x0)]; b.t.heyaTex(b.t.heya); b.t.temoto(0, T * .9); return true; } return v >= .94 && toki < 9 && !seishi;
    }
  });
}

// ---------------------------------------------------------------- 描く面と、コマ送り
const bu = seishiGa() ? null : madoakari(men, { gaso: W < 700 ? 2 : 1.5, kage: innerWidth < 700 ? 1024 : 2048, ji: '#0a1426', seishi: devicePixelRatio >= 1.5 ? 1 : 2, tou: bamen.map(b => b.o), ushinatta: () => egara() });
function seishiGa() { return !!window.__egara; }
function egara() { const c = document.documentElement.classList; c.remove('js'); c.add('egara'); men.hidden = $('#juni-mado').hidden = $('#sousa').hidden = true; $('#juni').hidden = false; } // WebGL が使えないときは、作り置きの絵と、文だけの組みにする
function hakaru() {
  W = machi.clientWidth; VH = innerHeight; hisashi = $('#hisashi').offsetHeight; yohaku = Math.round(VH * .14); sy = window.scrollY; for (const b of bamen) b.hakaru();
  if (bu) { men.style.height = VH + yohaku * 2 + 'px'; bu.resize(W, VH + yohaku * 2); sy = -1; }
}
let raf = 0, mt = 0, nemu = 0;
function susumu(dt) {
  if (!bu || bu.dame || !bu.jun) return !!bu && !bu.dame; const y = window.scrollY, ugoita = y !== sy; sy = y;
  if (ugoita) { oy = Math.max(0, y - yohaku); men.style.transform = `translate3d(0,${oy}px,0) rotate(.001deg)`; }
  let u = ugoita; bamen.forEach((b, i) => { const t = bu.tou[i], w = b.o.waku(); t.ku[1] = w[1] - oy; t.mie = w[1] < y + VH + yohaku && w[1] + w[3] > y - yohaku; if (t.mie) u = b.susumu(dt) || u; });
  return bu.tick(dt, u) || u;
}
const koma = now => { const dt = Math.min(.05, (now - mt) / 1000); mt = now; raf = 0; if (susumu(dt)) nemu = 0; if (nemu++ < 3 && !document.hidden) raf = requestAnimationFrame(koma); };
function okiru() { nemu = 0; if (!raf && !window.__manual && !document.hidden) { mt = performance.now(); raf = requestAnimationFrame(koma); } }
window.__tick = (dt, n = 1) => { while (n--) susumu(dt); };

// ---------------------------------------------------------------- 上の帯
{
  const b = $('.menyu-b'), h = $('#hisashi'); b.hidden = false;
  const kae = v => { h.classList.toggle('hiraku', v); b.setAttribute('aria-expanded', v); };
  b.addEventListener('click', () => kae(!h.classList.contains('hiraku')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && h.classList.contains('hiraku')) { kae(false); b.focus(); } });
  document.addEventListener('click', e => { if (!h.contains(e.target)) kae(false); });
  // 同じ画面に「お問い合わせ」が2つ並ばないよう、本文のほうが見えている間は帯のほうを休ませる
  const so = $('nav .soudan', h), nav = $('nav', h), semai = matchMedia('(max-width: 860px)'), utsusu = () => semai.matches ? h.append(so) : nav.append(so); utsusu(); semai.addEventListener('change', utsusu);
  const mieru = new Set(), io = new IntersectionObserver(L => { for (const e of L) mieru[e.isIntersecting && e.boundingClientRect.width ? 'add' : 'delete'](e.target); h.classList.toggle('kasane', mieru.size > 0); }, { rootMargin: '-64px 0px 0px' });
  $$('main .soudan').forEach(e => io.observe(e));
}

// ---------------------------------------------------------------- はじめる
function start(moto) {
  yoru.modosu(moto?.yoru); window.__q.atai = moto?.q; hakaru(); if (!bu) egara();
  const hajime = performance.now(), matsu = () => { // シェーダーの用意ができてから
    if (!bu || bu.dame) { egara(); return owari(); } if (!bu.jun) return setTimeout(matsu, 16);
    if (!seishi && window.scrollY < VH * .5 && performance.now() - hajime < 1200) top.hajimeru(); susumu(.001); owari(); okiru();
  };
  const owari = () => { document.documentElement.classList.add('kita'); window.__ready = true; }; matsu();
  let w0 = W, h0 = innerHeight; addEventListener('resize', () => { if (machi.clientWidth === w0 && Math.abs(innerHeight - h0) < 130) return; w0 = machi.clientWidth; h0 = innerHeight; hakaru(); okiru(); });
  document.fonts?.ready.then(() => { hakaru(); okiru(); }); new ResizeObserver(() => { hakaru(); okiru(); }).observe($('#main')); // 書体が届いて行の数が変わったら、測り直す
}
window.claude?.hot?.snapshot?.(() => ({ yoru: yoru.joutai, q: window.__q.atai }));
addEventListener('pointermove', e => { ex = e.clientX / innerWidth; ey = e.clientY / innerHeight; }, { passive: true });
for (const n of ['scroll', 'pointermove', 'visibilitychange']) (n === 'visibilitychange' ? document : window).addEventListener(n, okiru, { passive: true });
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
