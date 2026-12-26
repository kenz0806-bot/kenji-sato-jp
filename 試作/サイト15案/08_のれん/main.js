// トップの動き。場面ごとに幕（js/maku.js）を1枚下ろし、送った分だけ上げる。幕の後ろには、本文のある明るい舞台がある
import { maku } from './js/maku.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], D = document.documentElement;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), semai = () => innerWidth < 768, gyo = () => parseFloat(getComputedStyle(D).getPropertyValue('--r')) || 32;

// ───────────────────────── 幕。すそと床の位置は、css の --y0 と --y1 から読む
const tsukuru = (e, o = {}) => ({ e, tome: $('.tome', e) || e, ji: $('.maku-ji', e), m: null, z: 0, ...o });
const KYAKU = tsukuru($('.tooku'), { hitori: true, waku: true }), OWARI = tsukuru($('.shiroi'), { hitori: true }), SHIME = tsukuru($('.yoin'), { hitori: true });
const BA = [...$$('.ba').map(e => tsukuru(e, { machi: e.id === 'top' ? .06 : .2 })), KYAKU, OWARI, SHIME];
const sun = b => { const c = getComputedStyle(b.tome), h = b.tome.clientHeight; b.y1 = h * c.getPropertyValue('--y1') / 100; b.suso = h * c.getPropertyValue('--y0') / 100; };
const nagi = b => { if (b.e.id !== 'top') return null; const y = b.tome.getBoundingClientRect().top; return [$('.soba', b.e).getBoundingClientRect().top - y, $('.doma', b.e).getBoundingClientRect().bottom - y, .62]; };      // 説明文のある高さ
const yukaIro = e => getComputedStyle(e).getPropertyValue('--yuka').match(/[\da-f]{2}/gi).map(v => (parseInt(v, 16) / 255) ** 2.2);
const hako = b => (w, h) => { sun(b); const x = b.waku, c = getComputedStyle(b.tome), haji = k => w * c.getPropertyValue(k) / 100, x0 = x ? haji('--x0') : -70, x1 = x ? haji('--x1') : w + 70; return { x0, x1, y0: x ? h * .08 : -8, y1: b.y1, aki: b.y1 - b.suso, ex: (x0 + x1) / 2, ey: b.y1 * .4, D: 1500, hi: [x0 + (x1 - x0) * .36, b.y1 * .46, (x1 - x0) * .78, b.y1 * 1.05], kabe: x ? [x0 + 5, x1 - 5] : null, tsuyosa: .62, hiki: x ? .4 : .16, yugami: 0, kieru: b.hitori ? 0 : 90, kurasa: 2.2, nagi: nagi(b), yukaIro: x ? yukaIro(b.e) : null }; };
function utsusu(b, x, cv) { // 大きな字を、幕に写す（位置と大きさは、css で組んだ字から測る）
  const c = cv.getBoundingClientRect(); if (b.ji) for (const s of $$('.utsu .nb', b.ji)) {
    const f = getComputedStyle(s), r = document.createRange(); r.selectNodeContents(s); const q = r.getBoundingClientRect(); x.font = `${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
    const k = x.measureText(s.textContent); x.fillText(s.textContent, q.left - c.left, q.top - c.top + (q.height + k.fontBoundingBoxAscent - k.fontBoundingBoxDescent) / 2);
  }
}
const suso = b => b.m?.S ? b.m.S.y1 - b.m.G.sukima * (b.m.S.y1 - b.m.S.y0) : b.suso - b.z;      // いま見えている、幕のすその高さ
const kiru = b => { // 幕の上の字は、すそが来る前に消える
  if (!b.ji || b.hitori) return; const y = suso(b), z = b.m ? b.m.G.age : b.z, k = clamp(z / 80), s = b.ji.style;
  s.clipPath = z > 1 && !b.m ? `inset(0 0 ${Math.max(0, b.tome.clientHeight - y).toFixed(1)}px)` : '';
  s.webkitMaskImage = z > 1 && b.m ? `linear-gradient(#000 ${(y - 108 * k).toFixed(1)}px, #0000 ${(y - 18 * k).toFixed(1)}px)` : '';
};
function orosu(b) { // css の幕を、布に掛けかえる
  if (b.m || b.dame) return; const cv = document.createElement('canvas'), s = semai(); cv.className = 'maku-e'; cv.setAttribute('aria-hidden', 'true'); b.tome.append(cv);
  const m = maku(cv, { N: b === KYAKU ? 11 : b === OWARI ? (s ? 9 : 29) : s ? 7 : 19, muki: 1, yuka: b === SHIME ? null : 'kuro', bai: 1.5, kaze: .017, te: s ? 70 : 120, tane: 31 + BA.indexOf(b) * 12, hako: hako(b), kaku: x => utsusu(b, x, cv), mai: () => { kiru(b); obiIro(); }, kieta: () => { b.m = null; b.dame = true; cv.remove(); b.tome.classList.remove('aru'); } });
  if (!m) { cv.remove(); b.dame = true; sun(b); return; } b.m = m; b.cv = cv; b.tome.classList.add('aru');
}

const obi = $('.kami'), toguchi = $('.toguchi'), tobira = $('.tobira');
function obiIro() { // 帯の地と字の色を、下にある物に合わせる。地が無いのは、幕が帯の下にある間だけ
  let ue = false, yoru = false; for (const b of BA) { if (b.hitori) continue; const t = b.tome.getBoundingClientRect(); if (t.top <= (b === BA[0] ? 99 : 1) && t.bottom > 34) ue = yoru = suso(b) > 72; }
  const a = $('#auditor').getBoundingClientRect(); if (a.top <= 30 && a.bottom > 34) { ue = false; yoru = true; }
  obi.classList.toggle('yoru', yoru); obi.classList.toggle('kabe-ue', !ue);
}
function okuri() { // 送った分だけ、幕を上げる
  if (!D.classList.contains('ugoku')) return; const V = innerHeight;
  for (const b of BA) {
    const r = b.e.getBoundingClientRect(), t = b.tome === b.e ? r : b.tome.getBoundingClientRect(); if (r.top > V * 1.4 || r.bottom < -V * .4) continue; const hatsu = !b.m; orosu(b);
    if (b === OWARI) b.z = !na && t.top < V * .5 ? b.suso * .6 : 0; else if (!b.hitori) b.z = clamp((-r.top / Math.max(1, r.height - t.height) - b.machi) / (.84 - b.machi)) * (b.suso + 56);
    if (b.m) { const u = clamp(b.z / b.suso); b.m.G.hiro = b.waku ? .4 : .16 + .84 * u * u; b.m.ageru(b.z, hatsu); } else kiru(b);
  }
  obiIro(); toguchi.classList.toggle('shimau', tobira.getBoundingClientRect().top < V);
}
const sawaru = (x, y) => { for (const b of BA) if (b.m) { const c = b.cv.getBoundingClientRect(); x !== null && y > c.top && y < c.bottom && x >= c.left && x <= c.right ? b.m.te(x - c.left, y - c.top) : b.m.te(null); } };

// ───────────────────────── 道具：日付から、止まった所を見分ける
const Q = $('#q'), hi = $$('.hi input', Q), gen = $$('.gen', Q), yottsu = $('.yottsu', Q), hitsuNa = gen.map(e => $('h4', e).lastChild.textContent), JUN = [3, 0, 1, 2];   // JUN＝重なったときに進める順
const kaze4 = { su: [3, 7, 2, 1], naga: 1, hiita: false };
const hizuke = s => { const [y, m, d] = s.split('-').map(Number); return y ? Date.UTC(y, m - 1, d) / 864e5 : NaN; };
function kazoeru(koe = true) { // 日付から、4つの長さを出す
  const d = hi.slice(0, 4).map(e => hizuke(e.value)), ok = d.every(Number.isFinite); if (!ok) return;
  const su = [0, 1, 2].map(i => Math.max(0, d[i + 1] - d[i])); su.push(clamp(Math.round(+hi[4].value) || 0, 0, 9));
  const mx = Math.max(...su), naga = mx ? JUN.find(i => su[i] === mx) : -1; if (naga !== kaze4.naga) kaze4.hiita = false; Object.assign(kaze4, { su, naga });
  $$('li', yottsu).forEach((e, i) => { $('.su', e).textContent = su[i] + (i < 3 ? '日' : '回'); e.classList.toggle('tomaru', i === naga); e.style.setProperty('--d', Math.min(12, su[i] * Math.min(1, 12 / Math.max(1, mx))) || .25); }); kotaeru();
}
function kotaeru() {
  const { naga, su, hiita } = kaze4, mx = su[naga]; gen.forEach((e, i) => { e.classList.toggle('on', i === naga); $('.saisho', e).hidden = !hiita; });
  const b = $('.hiku', Q); b.hidden = naga < 0; b.setAttribute('aria-expanded', hiita); $('.junban', Q).textContent = naga < 0 ? '止まった所は、ありません。' : '';
}
// 裾をつまんで、日数を変える（マウス）
let hiku = null;
const tare = $$('.tare', yottsu), tsumamu = (x, y) => tare.findIndex(e => { const b = e.getBoundingClientRect(); return x > b.left && x < b.right && Math.abs(y - b.bottom) < 22; });
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('a,button,input,label')) return; const i = tsumamu(e.clientX, e.clientY); if (i >= 0) { hiku = { i, y: e.clientY, su: kaze4.su[i], hosa: Math.min(1, 12 / Math.max(1, ...kaze4.su)) }; e.preventDefault(); } });
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return; if (!hiku) { Q.style.cursor = tsumamu(e.clientX, e.clientY) >= 0 ? 'ns-resize' : ''; return; }
  const su = clamp(Math.round(hiku.su + (e.clientY - hiku.y) / (gyo() * hiku.hosa)), 0, hiku.i < 3 ? 60 : 9), sa = su - kaze4.su[hiku.i]; if (!sa) return;
  if (hiku.i === 3) hi[4].value = su; else for (let j = hiku.i + 1; j < 4; j++) hi[j].value = new Date((Math.max(hizuke(hi[j].value), j === hiku.i + 1 ? hizuke(hi[hiku.i].value) : -1e9) + sa) * 864e5).toISOString().slice(0, 10);
  kazoeru();
});
addEventListener('pointerup', () => { hiku = null; });
Q.addEventListener('input', () => kazoeru()); $('.hizuke', Q).addEventListener('submit', e => e.preventDefault());
$('.hiku', Q).addEventListener('click', () => { kaze4.hiita = !kaze4.hiita; kotaeru(); });
$('.utsusu', Q).addEventListener('click', async e => { // 写す
  const { su, naga } = kaze4, b = e.currentTarget, g = gen[naga], t = [...hi.map((x, i) => $(`label[for="${x.id}"]`).textContent + '　' + (i < 4 ? x.value.replaceAll('-', '/') : x.value + '回')), '', ...hitsuNa.map((n, i) => n + '　' + su[i] + (i < 3 ? '日' : '回')), ...(g ? ['', '最初に変えること', $('.saisho span', g).textContent] : [])].join('\n');
  try { await navigator.clipboard.writeText(t); b.textContent = 'コピーしました'; } catch { const a = $('.kotae', Q), s = getSelection(), r = document.createRange(); r.selectNodeContents(a); s.removeAllRanges(); s.addRange(r); b.textContent = '選択しました。コピーしてお使いください'; }
  setTimeout(() => { b.textContent = 'コピー'; }, 4000);
});
// ───────────────────────── 貴社名を入れると、幕が下りて、名前が映る
const nyuryoku = $('#namae'), onsha = $('.onsha-ji'); let na = '', matsu = 0;
function someru(v) {
  na = v.replace(/\s+/g, ''); onsha.replaceChildren(); if (na) { const s = Object.assign(document.createElement('span'), { className: 'nb', textContent: na }); onsha.style.setProperty('--n', [...na].length + 1); onsha.append(s); }
  okuri(); if (na) OWARI.m?.kakinaosu();
}
const someKaeru = () => { clearTimeout(matsu); matsu = setTimeout(() => { const v = nyuryoku.value.trim(); (document.fonts?.load(`600 80px ${MIN}`, v || '佐') ?? Promise.resolve()).catch(() => {}).then(() => someru(v)); }, 500); };
nyuryoku.addEventListener('input', e => { if (!e.isComposing) someKaeru(); }); nyuryoku.addEventListener('compositionend', someKaeru); $('.onsha').addEventListener('submit', e => { e.preventDefault(); nyuryoku.blur(); });

// ───────────────────────── 押す・送る
let aruki = null;                                                                                    // 目あての場所まで送る。手で送ったら、すぐやめる
const tomaru = () => { aruki = null; }, basho = e => e.getBoundingClientRect().top + scrollY;
for (const k of ['wheel', 'touchstart', 'keydown']) addEventListener(k, tomaru, { passive: true });
function yuku(y, byou) { const a = aruki = { y0: scrollY, t: performance.now() }, f = t => { if (aruki !== a) return; const p = clamp((t - a.t) / 1000 / byou); scrollTo({ top: a.y0 + (y - a.y0) * p * p * (3 - 2 * p), behavior: 'instant' }); p < 1 ? requestAnimationFrame(f) : tomaru(); }; requestAnimationFrame(f); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || !D.classList.contains('ugoku') || e.metaKey || e.ctrlKey || a.classList.contains('skip')) return; const s = $(a.getAttribute('href')); if (!s) return; e.preventDefault();
  if (s.id === 'works') yuku(basho($('#kessan')), 2.2); else if (s.id === 'top') yuku(0, 1); else scrollTo({ top: basho(s), behavior: 'instant' }); s.tabIndex = -1; s.focus({ preventScroll: true });
});
addEventListener('focusin', e => { // キーで進んだとき、その文字が読める所まで送る
  if (!D.classList.contains('ugoku') || !e.target.matches?.(':focus-visible')) return; const b = BA.find(b => !b.hitori && b.e !== e.target && b.e.contains(e.target)); if (!b) return;
  scrollTo({ top: basho(b.e) + (e.target.closest('.butai-ji') ? .9 * (b.e.offsetHeight - b.tome.offsetHeight) : 0), behavior: 'instant' });
});

// ───────────────────────── 始める・止める（足の「動きを止める」と、端末の設定に従う）
const MIN = '"Noto Serif JP"', yoi = () => !!window.WebGL2RenderingContext && (window.KS?.ugoki ? KS.ugoki() : !matchMedia('(prefers-reduced-motion: reduce)').matches);
async function hajimeru() {
  if (!yoi()) return tomeru(); D.classList.add('ugoku'); okuri0(); const ji = $$('.utsu').map(e => e.textContent).join('');
  await Promise.race([document.fonts?.load(`600 80px ${MIN}`, ji).catch(() => {}), new Promise(r => setTimeout(r, 2500))]); if (!yoi()) return; okuri(); document.fonts?.ready.then(() => BA.forEach(b => b.m?.kakinaosu()));
}
function tomeru() { for (const b of BA) { b.m?.dispose(); b.cv?.remove(); b.m = b.cv = null; b.z = 0; b.tome.classList.remove('aru'); if (b.ji) b.ji.style.clipPath = b.ji.style.webkitMaskImage = ''; } D.classList.remove('ugoku'); obi.classList.remove('yoru', 'kabe-ue'); }
const okuri0 = () => { const t = $('#top').getBoundingClientRect(); obi.classList.toggle('yoru', t.bottom > 60 && t.top > -60); obi.classList.toggle('kabe-ue', !(t.bottom > 60)); };
document.addEventListener('ks:ugoki', e => { e.detail ? hajimeru() : tomeru(); });
let raf = 0, haba = innerWidth; addEventListener('scroll', () => { raf ||= requestAnimationFrame(() => { raf = 0; okuri(); }); }, { passive: true });
addEventListener('resize', () => { if (innerWidth === haba) return; haba = innerWidth; for (const b of BA) b.m?.resize(); okuri(); });
if (matchMedia('(hover: hover) and (pointer: fine)').matches) { addEventListener('pointermove', e => sawaru(e.clientX, e.clientY), { passive: true }); D.addEventListener('pointerleave', () => sawaru(null)); }
else { addEventListener('touchmove', e => sawaru(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); addEventListener('touchend', () => sawaru(null)); }
kazoeru(false); hajimeru();
