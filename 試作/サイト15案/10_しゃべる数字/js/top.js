// トップページの動き：集合写真、代表のまわり、計算できる電卓、読みものの鍵、一文
import { gassyou, DAI, NARABI } from './gassyou.js';
import { gaso, MADO } from './dentaku.js';

const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)], KS = window.KS, KH = window.KH;
const ugoki = () => KS.ugoki();

// ── 1コマずつ進める時計。動くものが無くなれば止まる
const kakari = []; let mae = 0, rid = 0, tsuzuki = false;   // tsuzuki … 前のコマから動き続けている。描くのが遅い機械でも、時間どおりに進める
function koma(t) { rid = 0; const dt = Math.min(tsuzuki ? .3 : .05, Math.max(0, (t - mae) / 1000)); mae = t; if ((tsuzuki = susumu(dt))) okosu(); }
function susumu(dt) { let on = false; for (const f of kakari) if (f(dt)) on = true; return on; }
function okosu() { if (!rid && !window.__manual && !d.hidden) { rid = requestAnimationFrame(t => { mae = mae && (tsuzuki || t - mae < 200) ? mae : t - 16; koma(t); }); } }
window.__tick = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) susumu(dt); };
d.addEventListener('visibilitychange', () => { if (!d.hidden) okosu(); });

// ── 最初の画面
const u = $('#top'), cv = $('.u-e'), ul = $('.u-ba ul'), L = $$('.u-ba a'), iki = $('.u-iki'), moji = $('.u-moji'), semai = () => innerWidth < 860, tate = () => semai() || innerWidth <= innerHeight || innerHeight <= 500;   // tate … 縦に積む並び（css の同じ条件とそろえる）
const K0 = .36; let mieru = true, hajimatta = false, mojiTakasa = 0;
const g = gassyou(cv, {
  narabi: () => tate() ? NARABI.sp : NARABI.pc,
  basho: () => {
    const a = u.getBoundingClientRect(), b = ul.getBoundingClientRect(), N = tate() ? NARABI.sp : NARABI.pc, m = moji.getBoundingClientRect().top - a.top, ue = semai() ? 68 : 84;
    return { W: a.width, H: a.height, x: b.left - a.left, y: b.top - a.top, k: b.width / N.w, ue, yoru: tate() ? [a.width * .5, (m + ue) / 2, (m - ue) * .8, a.width * .9] : [a.width * .56, (98 + a.height - 130) / 2, a.height - 228, a.width * .74] };
  },
});
// 引きはじめる前に、頭の字の下へ地の色を下ろしておく（枠や輪郭が、字の下を通らない）
function obiAwase() { if (u.classList.contains('is-yoru')) u.style.setProperty('--obi', Math.max(0, Math.min(1, 1.1 - g.hikuMade() / .16)).toFixed(3)); }
function yukaAwase() { if (!u.classList.contains('is-yoru')) return; const y = Math.max(0, Math.min(1, g.yoru())); u.classList.remove('is-mae'); u.classList.toggle('is-chikai', y < .1); u.style.setProperty('--k', tate() ? 1 : (K0 + (1 - K0) * (1 - y)).toFixed(4)); if (g.hikikitta()) { u.classList.remove('is-yoru', 'is-chikai'); u.style.removeProperty('--k'); u.style.removeProperty('--obi'); } }
let hiita = false, tame = 0;                                  // 引き終えて、順にしゃべっているあいだは、1秒30コマで足りる
kakari.push(dt => { if (!mieru || !hajimatta) return false; tame += dt; if (tame < .031 && g.hikikitta() && g.ima() < 0) return true; const on = g.tick(tame); tame = 0; obiAwase(); if (!hiita && g.yoru() < 1) hiita = true; if (hiita) yukaAwase(); ueAwase(); return on; });

// 前へ出た1台に、リンクと行き先の札をそろえる
let ue = -1;
function ueAwase() {
  const i = g.ima(); if (i !== ue) { if (ue >= 0) { L[ue].classList.remove('is-ue'); L[ue].removeAttribute('style'); } ue = i; if (i >= 0) { L[i].classList.add('is-ue'); iki.textContent = L[i].dataset.iki; iki.hidden = false; } else iki.hidden = true; }
  if (i < 0) return; const w = g.waku(i), a = u.getBoundingClientRect(), b = ul.getBoundingClientRect(), s = L[i].style; s.left = w.x + a.left - b.left + 'px'; s.top = w.y + a.top - b.top + 'px'; s.width = w.w + 'px'; s.height = w.h + 'px';
  const iw = iki.offsetWidth, x = Math.max(12, Math.min(a.width - iw - 12, w.x + w.w / 2 - iw / 2)), y0 = w.y - iki.offsetHeight - 10, yue = semai() ? 74 : 88, y = y0 > yue ? y0 : y0 > yue - 34 && w.x < a.width * .4 ? yue : Math.min(w.y + w.h + 12, a.height - 52); iki.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
}
function dasu(i) { if (i === g.ima()) return; if (!ugoki()) g.sugu(i); else g.mae(i); ueAwase(); if (!ugoki()) g.tick(0); okosu(); }
const ten = e => { const a = u.getBoundingClientRect(); return [e.clientX - a.left, e.clientY - a.top]; };
u.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || !hajimatta) return; const [x, y] = ten(e); if (ugoki()) g.miru((x / u.clientWidth - .5) * -2, (y / u.clientHeight - .5) * -2);
  if (g.yoru() < .1) { const m = e.target.closest('.u-moji'), i = m ? -1 : g.ataru(x, y); dasu(i); u.style.cursor = i >= 0 ? 'pointer' : ''; } okosu();
});
u.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; dasu(-1); if (ugoki()) g.miru(0, 0); okosu(); });
u.addEventListener('pointerdown', e => { if (e.target.closest('.u-moji')) return; const [x, y] = ten(e), i = g.ataru(x, y); if (i >= 0) { g.osu(i, true); okosu(); } });
addEventListener('pointerup', () => { g.osu(-1, false); okosu(); }); addEventListener('pointercancel', () => { g.osu(-1, false); okosu(); });
// 指では、1回目でしゃべり、2回目で行く
u.addEventListener('click', e => {
  if (e.target.closest('.u-moji')) return; const a = e.target.closest('a'); if (a && a.classList.contains('is-ue')) return; if (a && e.detail === 0) return;
  const [x, y] = ten(e), i = g.ataru(x, y); if (i < 0) { dasu(-1); return; } if (i === g.ima()) L[i].click(); else { e.preventDefault(); dasu(i); }
});
L.forEach((a, i) => { a.addEventListener('focus', () => { if (a.matches(':focus-visible')) dasu(i); }); a.addEventListener('blur', () => { if (g.ima() === i) dasu(-1); }); });

function hajimeru() {
  g.resize(); mojiTakasa = moji.offsetHeight; hajimatta = true;
  if (u.classList.contains('is-yoru') && ugoki()) { u.classList.add('is-mae'); g.hajime({ yoru: true }); } else { u.classList.remove('is-yoru', 'is-mae'); if (ugoki() && scrollY < innerHeight * .6) g.hajime({ yoru: false }); else g.seishi(); }
  g.tick(1e-6); u.classList.add('is-kaita'); window.__ready = true; okosu();
}
// 書体が届いた、字を大きくした、で文の高さが変わったら、写真も合わせ直す
if ('ResizeObserver' in window) new ResizeObserver(() => { const m = moji.offsetHeight; if (!hajimatta || !m || Math.abs(m - mojiTakasa) < 1) return; mojiTakasa = m; g.resize(); g.tick(1e-6); ue = -1; okosu(); }).observe(moji);
let rt = 0, W0 = innerWidth, H0 = innerHeight;
addEventListener('resize', () => { if (innerWidth === W0 && Math.abs(innerHeight - H0) < 120 && semai()) return; W0 = innerWidth; H0 = innerHeight; clearTimeout(rt); rt = setTimeout(() => { g.resize(); g.tick(1e-6); ue = -1; okosu(); }, 80); });
new IntersectionObserver(E => { mieru = E[0].isIntersecting; if (mieru) okosu(); }).observe(u);
d.addEventListener('ks:ugoki', e => { if (!e.detail) { u.classList.remove('is-yoru', 'is-mae'); u.style.removeProperty('--k'); u.style.removeProperty('--obi'); g.seishi(); g.tick(1e-6); } });

// ── 頭の地の色を、いまの場面にそろえる
const atama = $('[data-atama]'), IRO = { lemon: ['--lemon-a'], fuji: ['--fuji-a'], momo: ['--momo-a'], mint: ['--mint-a'], sora: ['--sora-a'], kami: ['--kami'], sumi: ['--sumi2'] }, bamen = $$('[data-ji]', $('#main'));
let iro = '';
function atamaIro() { const y = 58; let n = 'lemon'; for (const b of bamen) { const r = b.getBoundingClientRect(); if (r.top <= y && r.bottom > y) n = b.dataset.ji; } if (n === iro) return; iro = n; atama.style.setProperty('--ji', `var(${IRO[n][0]})`); atama.classList.toggle('is-yoru-ji', n === 'sumi'); }
addEventListener('scroll', atamaIro, { passive: true }); atamaIro();

// ── 代表のまわりへ、声が集まる
{
  const A = $$('.a-koe li'); const o = new IntersectionObserver(E => { let n = 0; E.forEach(x => { if (!x.isIntersecting) return; o.unobserve(x.target); if (!ugoki()) return; const li = x.target, i = A.indexOf(li), r = li.getBoundingClientRect(), hidari = r.left + r.width / 2 < innerWidth / 2; li.style.setProperty('--n', n++); li.style.setProperty('--dx', (hidari ? -1 : 1) * Math.max(0, Math.min(84, (hidari ? r.left : innerWidth - r.right) - 14)) + 'px'); li.style.setProperty('--dr', (hidari ? -1 : 1) * (3 + i % 3 * 2) + 'deg'); li.classList.add('is-kuru'); li.addEventListener('animationend', () => li.classList.remove('is-kuru'), { once: true }); }); }, { threshold: 0 });
  A.forEach(li => { if (li.getBoundingClientRect().top > innerHeight) o.observe(li); });
}

// ── 計算の紙が、下の印刷機から送られてくる
{
  const den = $('.k-ki .den'), kami = $('.k-kami'), P = $$('.k-kami p'), mizo = $('.den-mizo path', den), R = 55, KIZAMI = 13.5; let deta = -1, kage = null;
  const okuru = () => {
    const r = den.getBoundingClientRect(); if (!r.width || r.top > innerHeight + 200 || r.bottom < -200) { deta = -1; return; }
    const u = r.width / 1200, okutta = (r.top - kami.getBoundingClientRect().top) / u; if (okutta === kage) return; kage = okutta;
    // 紙が進んだ長さと同じだけ、つまみの円周が回る
    const s = (okutta / R * 180 / Math.PI % KIZAMI + KIZAMI) % KIZAMI; let g = ''; for (let i = -7; i <= 7; i++) { const k = i * KIZAMI - s; if (Math.abs(k) > 86) continue; const y = (151 + R * Math.sin(k * Math.PI / 180)).toFixed(1); g += `M1153 ${y}L1173.6 ${y}`; } mizo.setAttribute('d', g);
    // 段の終わりの印が出口を通ったら、その鍵が沈む
    const deguchi = r.top + 56 * u; let n = 0; for (const p of P) if (p.getBoundingClientRect()[p.className ? 'top' : 'bottom'] < deguchi + (p.className ? -46 * u : 64)) n++;
    if (deta >= 0 && n > deta && ugoki()) { const c = n === P.length ? 'is-oshi' : 'is-tasu'; den.classList.add(c); setTimeout(() => den.classList.remove(c), 150); } deta = n;
  };
  if (mizo) { addEventListener('scroll', okuru, { passive: true }); addEventListener('resize', () => { kage = null; okuru(); }); okuru(); }
}

// ── そのほかの支援：触れた行へ、つまみがすべる
{
  const B = $('.h-ban'), T = $('.h-tsu'), A = $$('.h-ban li'), yubi = matchMedia('(hover: none)'); let ima = 0, hiku = null;
  const y = i => A[i].offsetTop + A[i].offsetHeight / 2, oku = i => { if (i !== ima) { A[ima].classList.remove('is-ima'); A[i].classList.add('is-ima'); ima = i; } if (!hiku) B.style.setProperty('--y', y(i) + 'px'); };
  const chikai = v => A.reduce((a, li, i) => Math.abs(y(i) - v) < Math.abs(y(a) - v) ? i : a, 0);
  A.forEach((li, i) => { li.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !hiku) oku(i); }); li.addEventListener('pointerdown', () => oku(i)); li.addEventListener('focusin', () => oku(i)); });
  // つまみは、引いても動く。離すと近い目盛りに止まり、動かさずに押すとその行へ行く
  T.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); T.setPointerCapture(e.pointerId); hiku = { dy: e.clientY - B.getBoundingClientRect().top - y(ima), y0: e.clientY, ugoita: false }; });
  T.addEventListener('pointermove', e => { if (!hiku) return; if (Math.abs(e.clientY - hiku.y0) > 4) { hiku.ugoita = true; B.classList.add('is-hiku'); } if (!hiku.ugoita) return; const v = Math.max(y(0), Math.min(y(A.length - 1), e.clientY - B.getBoundingClientRect().top - hiku.dy)); B.style.setProperty('--y', v + 'px'); oku(chikai(v)); });
  const hanasu = iku => { if (!hiku) return; const h = hiku; hiku = null; B.classList.remove('is-hiku'); oku(ima); if (iku && !h.ugoita) $('a', A[ima]).click(); };
  T.addEventListener('pointerup', () => hanasu(true)); T.addEventListener('pointercancel', () => hanasu(false));
  // 指の画面では、読み進めた所の行へ止まっていく
  addEventListener('scroll', () => { if (!yubi.matches || hiku) return; const r = B.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; oku(chikai(innerHeight * .46 - r.top)); }, { passive: true });
  const awase = () => oku(ima); awase(); addEventListener('resize', awase); if (d.fonts) d.fonts.ready.then(awase);
}

// ── 計算できる電卓
dougu();
function dougu() {
  const f = $('[data-dougu]'); if (!f) return; const ki = $('.d-ki', f), kagi = $('.d-kagi', f), koto = $('.d-koto', f), suji = $('.d-suji', f), R = ['zen', 'tou', 'iki'].map(k => $('#d-' + k, f)), D = {}; $$('[data-d]', f).forEach(e => { D[e.dataset.d] = e; });
  const ka = $('#d-ka', f), gen = $('#d-gen', f), uchi = $('#d-uchi', f), kami = $('#d-kami', f); let ima = R[1], op = null, hidari = 0, atarashii = true, t = [];
  const yomu = e => { const v = parseFloat(String(e.value).normalize('NFKC').replace(/[,、\s]/g, '')); return isFinite(v) ? v : 0; }, ketasu = v => { const [a, b] = String(Math.round(v * 1e4) / 1e4).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, ',') + (b !== undefined ? '.' + b : ''); }, fugo = v => (v < 0 ? '−' : v > 0 ? '＋' : '') + ketasu(Math.abs(v));
  const nb = s => s.split('|').map(x => `<span class="nb">${x}</span>`).join('');
  const BAN = [['7'], ['8'], ['9'], ['÷', '/', 'g-ki'], ['C', 'C', 'g-c'], ['4'], ['5'], ['6'], ['×', '*', 'g-ki'], ['←', 'BS', 'g-ki', '1字消す'], ['1'], ['2'], ['3'], ['−', '-', 'g-ki'], ['＋', '+', 'g-ki'], ['0'], ['00'], ['．', '.'], ['=', '=', 'g-ik', '計算する']];
  BAN.forEach(([na, k = na, c = '', yomi]) => { const b = d.createElement('button'); b.type = 'button'; b.dataset.k = k; b.className = c; if (yomi) b.setAttribute('aria-label', yomi); if (c === 'g-ik') b.innerHTML = '<span class="ik-e" aria-hidden="true"></span>'; else b.textContent = na; kagi.appendChild(b); });
  function erabu(e) { ima = e; atarashii = true; R.forEach(x => x.parentNode.classList.toggle('is-ima', x === e)); }
  R.forEach(e => { e.addEventListener('focus', () => { erabu(e); if (matchMedia('(pointer: fine)').matches) e.select(); }); e.addEventListener('input', () => { atarashii = false; utsusu(); keisan(false); }); });
  if (matchMedia('(pointer: coarse)').matches) R.forEach(e => e.setAttribute('inputmode', 'none'));
  // 打っているあいだは、窓に数字を出す
  function utsusu() { t.forEach(clearTimeout); t = []; const s = String(yomu(ima)); if (s.length > 10) { iu('けたが、|あふれました。'); return; } const w = 700, h = 150, m = { x: 0, y: 0, w, h }, G = gaso(s.slice(0, 10), m, { takasa: .74 }), c = MADO.eki, on = G.filter(q => q.on); suji.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMaxYMid meet"><path fill="${c.kie}" d="${G.filter(q => !q.on).map(q => q.d).join('')}"/><path fill="${c.kage}" transform="translate(3 4)" d="${on.map(q => q.d).join('')}"/><path fill="${c.ten}" d="${on.map(q => q.d).join('')}"/></svg>`; ki.classList.add('is-suji'); ki.classList.remove('is-iu'); }
  function iu(bun) { koto.innerHTML = nb(bun); if (!ugoki()) { ki.classList.remove('is-suji'); return; } t.push(setTimeout(() => { ki.classList.remove('is-suji'); ki.classList.add('is-iu'); }, ki.classList.contains('is-suji') ? 260 : 60)); ki.classList.remove('is-iu'); }
  // けたが増えたら字を縮め、長い名は欄を広げる
  const chijimeru = e => { if (e.value.length > 4 || e.style.fontSize) { e.style.fontSize = e.style.letterSpacing = ''; const n = [...e.value].reduce((a, c) => a + (/[ -~]/.test(c) ? .5 : 1), 0), f = parseFloat(getComputedStyle(e).fontSize), w = e.clientWidth - 2; if (w > 0 && n * f > w) { e.style.fontSize = Math.max(16, w / n).toFixed(1) + 'px'; if (w < n * 16) e.style.letterSpacing = Math.max(-1.5, (w - n * 16) / e.value.length).toFixed(2) + 'px'; } } }, nobasu = (e, m) => { const n = [...e.value].reduce((a, c) => a + (/[ -~]/.test(c) ? .62 : 1), .8); e.style.width = n > m ? n.toFixed(2) + 'em' : ''; };
  const kaita = { gen: gen.value !== gen.defaultValue, uchi: uchi.value !== uchi.defaultValue }; for (const k in kaita) $('#d-' + k, f).addEventListener('input', () => { kaita[k] = true; });
  function keisan(hanasu) {
    const a = yomu(R[0]), b = yomu(R[1]), i = Math.abs(yomu(R[2])), v = Math.round((b - a) * 1e4) / 1e4, r = a ? v / Math.abs(a) * 100 : null, na = ka.value.trim() || '残高', ue = Math.abs(v) >= i && v !== 0;
    // 書きかえていない見本の文は、数字に合わせる
    if (!kaita.gen) gen.value = v < 0 ? '3月のA社からの大口の入金' : '3月のA社への大口の出荷'; if (!kaita.uchi && v) uchi.value = ketasu(Math.min(2800, Math.abs(v)));
    R.forEach(chijimeru); nobasu(ka, 5); nobasu(gen, 12.2);
    D.gaku.innerHTML = `${fugo(v) || '0'}<small>万円</small>`; D.ritsu.innerHTML = r === null ? '—' : `${(r < 0 ? '−' : '') + (Math.round(Math.abs(r) * 10) / 10)}<small>%</small>`; D.ga.textContent = v === 0 ? 'に' : 'が'; kami.toggleAttribute('data-nashi', !ue); D.bun.textContent = v === 0 ? '増減はない。' : `${ketasu(Math.abs(v))}万円${v > 0 ? '増えた' : '減った'}。`;
    D.hantei.innerHTML = v === 0 ? nb('増減は、|ありません。') : ue ? nb('閾値を超えています。|原因と、その金額まで|書いてあれば足ります。') : nb('閾値に届いていません。|詳しい説明までは|求めません。'); const n = Math.round((Math.abs(v) - yomu(uchi)) * 1e4) / 1e4; D.nokori.textContent = ketasu(Math.max(0, n));
    if (hanasu) { iu(v === 0 ? '増減は、|ありません。' : `${na}が|${ketasu(Math.abs(v))}万円${v > 0 ? '増えた' : '減った'}。`); if (ugoki()) { kami.classList.remove('is-insatsu'); void kami.offsetWidth; kami.classList.add('is-insatsu'); } }
  }
  let mae = '';                                                 // さっき＝を押したときの欄の中身
  const hiku = (a, b, o) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : a / b;
  const maru = v => { const n = 10 ** Math.max(0, Math.min(4, 7 - String(Math.trunc(Math.abs(v))).length)); return Math.round(v * n) / n; };   // 8けたの窓に入るように丸める
  // 割れない・あふれるときは、もとの数にもどして、窓が言う
  const toku = () => { const v = hiku(hidari, yomu(ima), op), dame = !isFinite(v) ? '0では、|割れません。' : Math.abs(v) >= 1e8 ? 'けたが、|あふれました。' : ''; ima.value = ketasu(dame ? hidari : maru(v)); if (!dame) return true; op = null; atarashii = true; utsusu(); keisan(false); iu(dame); return false; };
  function osu(k) {
    if (/^\d+$|^\.$/.test(k)) { let s = atarashii ? '' : String(ima.value).replace(/,/g, ''); if (k === '.' && s.includes('.')) return; s = (s === '0' && k !== '.' ? '' : s) + k; if (s === '.') s = '0.'; if (s.replace(/\D/g, '').length > 8) return; ima.value = /\.\d*$/.test(s) ? s : ketasu(+s); atarashii = false; utsusu(); keisan(false); }
    else if (k === 'BS') { let s = String(ima.value).replace(/,/g, '').slice(0, -1); ima.value = s && s !== '-' ? /\.\d*$/.test(s) ? s : ketasu(+s) : '0'; atarashii = false; utsusu(); keisan(false); }
    else if (k === 'C') { ima.value = '0'; op = null; atarashii = true; utsusu(); keisan(false); }
    else if (/^[+\-*/]$/.test(k)) { if (op && !atarashii && !toku()) return; hidari = yomu(ima); op = k; atarashii = true; utsusu(); keisan(false); }
    else if (k === '=') { if (op) { if (!toku()) return; op = null; atarashii = true; utsusu(); keisan(false); return; } const s = String(yomu(ima)), nakami = R.map(e => e.value).join('/') + ima.id, x = nakami === mae && [...d.querySelectorAll('.menyu a[data-suji]')].find(a => a.dataset.suji === s), kot = x ? x.dataset.koto.replace(/([、。])(?!$)/g, '$1|') : ''; mae = kot ? '' : nakami; atarashii = true; utsusu(); keisan(!kot); if (kot) iu(kot); }
  }
  kagi.addEventListener('click', e => { const b = e.target.closest('button'); if (b) osu(b.dataset.k); });
  f.addEventListener('submit', e => { e.preventDefault(); osu('='); });
  f.addEventListener('keydown', e => { if (!R.includes(e.target)) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); keisan(true); } return; } const k = { Enter: '=', '=': '=', '+': '+', '-': '-', '*': '*', '/': '/', Escape: 'C' }[e.key]; if (!k || k === '-' && atarashii && !op && !e.target.value) return; e.preventDefault(); osu(k); const b = $(`button[data-k="${CSS.escape(k)}"]`, kagi); if (b) { b.classList.add('is-oshi'); setTimeout(() => b.classList.remove('is-oshi'), 110); } });
  [ka, gen, uchi].forEach(e => e.addEventListener('input', () => keisan(false)));
  D.utsusu.addEventListener('click', () => { const bun = `${ka.value.trim() || '残高'}${D.ga.textContent}${D.bun.textContent}` + (kami.hasAttribute('data-nashi') ? '' : `原因は${gen.value.trim() || '　　　'}、そのうち${uchi.value.trim() || '　　　'}万円。`); KS.utsusu(bun, D.utsusu).then(() => { const m = D.utsusu.textContent; D.utsusu.textContent = 'コピーしました'; setTimeout(() => { D.utsusu.textContent = m; }, 1800); }, () => {}); });
  erabu(R[1]); keisan(false);
}

// ── 読みもの：触れた鍵の題が、窓に出る。幅のせまい画面には窓が無く、題は鍵に出ている
{
  const n = $('.n'), dai = $('.n-dai'), soe = $('.n-soe'), yomuTo = $('.n-yomu'), A = $$('.n li a'), l = yomuTo.appendChild(d.createElement('a')); l.id = 'n-yomu-a'; l.setAttribute('aria-labelledby', 'n-mado-dai n-yomu-a'); let ima = null, suberu = false;
  const miseru = (a, ugoku) => { if (a === ima) return; if (ima) ima.classList.remove('is-ima'); ima = a; a.classList.add('is-ima'); dai.innerHTML = $('b', a).innerHTML; soe.textContent = a.parentNode.querySelector('p').textContent; l.href = a.getAttribute('href'); l.target = a.target; l.rel = a.target ? 'noopener' : ''; l.textContent = a.closest('.nik') ? '書く' : '読む'; if (ugoku && ugoki()) { n.classList.remove('is-iu'); void n.offsetWidth; n.classList.add('is-iu'); } };
  A.forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') miseru(a, true); }); a.addEventListener('focus', () => miseru(a, true)); });
  // 見えない題と説明を、鍵の名前と説明に結ぶ。指を横にすべらせると、通った鍵の題が次々に窓へ出る
  A.forEach((a, i) => { const k = $('i', a), b = $('b', a), p = a.parentNode.querySelector('p'); if (k) k.id = 'n-kagi' + i; b.id = 'n-dai' + i; p.id = 'n-soe' + i; a.setAttribute('aria-labelledby', (k && /\d/.test(k.textContent) ? k.id + ' ' : '') + b.id); a.setAttribute('aria-describedby', p.id); });
  n.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || semai()) return; const x = d.elementFromPoint(e.clientX, e.clientY), a = x && x.closest('.n li a'), moto = e.target.closest && e.target.closest('.n li a'); if (a && moto && (a !== moto || suberu)) { suberu = true; miseru(a, true); } });
  for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, () => { suberu = false; });
  KH.kasaneru($('.n-mado'), A.map(a => { const q = d.createElement('div'), x = q.appendChild(d.createElement('p')), y = q.appendChild(d.createElement('p')); x.className = 'n-dai'; x.innerHTML = $('b', a).innerHTML; y.className = 'n-soe'; y.textContent = a.parentNode.querySelector('p').textContent; return q; }));
  dai.id = 'n-mado-dai'; miseru($('.n1 a'), false);
}

// ── 一文は、お問い合わせの欄へそのまま渡る
{ const q = $('#q'), s = $('[data-ichibun-saki]'), f = $('[data-ichibun]'); if (!q.value) q.value = KS.toki('q') || ''; q.addEventListener('input', () => KS.toki('q', q.value || null)); const okuru = () => { const v = q.value.trim(); if (v) { KS.okuru($('label[for="q"]').textContent + v); KS.toki('q', null); } }; s.addEventListener('click', okuru); f.addEventListener('submit', e => { e.preventDefault(); okuru(); s.click(); }); }

// 更新で読み直されても、書きかけを残す
const ran = () => $$('#main input').map(e => [e.id, e.value]);
if (window.claude?.hot?.snapshot) window.claude.hot.snapshot(() => ({ ran: ran() }));
const start = st => { (st?.ran || []).forEach(([id, v]) => { const e = d.getElementById(id); if (e) e.value = v; }); hajimeru(); };
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
void DAI;
