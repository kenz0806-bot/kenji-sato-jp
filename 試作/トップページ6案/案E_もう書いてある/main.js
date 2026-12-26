import { Kabe } from './kabe.js';
import { hakaru, kumu, gyoWo, hameru, wakeru } from './kumi.js';
import { tsukuru } from './sagasu.js';
import { kakeru } from './kaku.js';
import { shita } from './bamen.js';
import { $, $$, bunsetsu, tsukuruE, ugoki, semaiKa, okiru, susumu, kuwaeru } from './dougu.js';

const SHOTAI = '"Zen Kaku Gothic New", sans-serif', AO = '#0A4EA0', SUMI = '#0B0D12';
const SITE = 'https://www.kenji-sato.jp/';

// ── 最初の場面 ─────────────────────────────────────────────
const top = $('#top'), heki = $('.heki'), midashi = $('.midashi'), keireki = $('.keireki', midashi), dan = $('.dan'), retsu = $$('.bunrei > li');
const kotoba = $('#kotoba'), fuda = $('.fuda'), fudaB = $$('button', fuda), kazu = $('.kazu');
const joutai = { q: '', rui: '', i: -1, kaki: {} };               // しぼり込みの言葉・分類・開いている文・書き足した文
const na = Object.fromEntries(fudaB.map(b => [b.dataset.r, b.textContent]));
const moto = retsu.map(li => bunsetsu(li).join('')), sagasu = tsukuru(retsu.map((li, i) => ({ bun: moto[i], na: $('.na', li).textContent + ' ' + na[li.dataset.r] })));
const OKURI = 40;                                                 // 送りで開くとき、1本あたりの送り量
let kabe, semai, hajime, okuru;                                   // hajime は、はじめの一文が何番目か

const okuruKa = () => semaiKa() || matchMedia('(hover: none)').matches;
function kabeWo() {
  semai = semaiKa(); okuru = okuruKa(); hajime = semai ? 2 : 1;
  document.documentElement.classList.toggle('okuri', okuru);
  if (semai) heki.insertBefore(keireki, $('.bunrei')); else midashi.append(keireki);
  kotoba.placeholder = semai ? '在庫、子会社' : '在庫、監査法人、子会社';
  kabe = window.__kabe = new Kabe(heki, {
    obi: [
      { kata: true, el: midashi, futa: dan, hikui: 52 },
      ...(semai ? [{ el: keireki, iro: SUMI, hiraku: [SUMI, '#FFFFFF'], bun: bunsetsu(keireki) }] : []),
      ...retsu.map((li, i) => ({ el: li, iro: AO, bun: joutai.kaki[i] ? wake(i, joutai.kaki[i]) : bunsetsu(li) })),
      { kakusu: true, hiraku: [SUMI, '#FFFFFF'], bun: ['近い一文が', 'なければ、', '御社の', '言葉で。'] },
    ],
    shotai: SHOTAI, ugoki, okiru, hajimeni: midashiWo, kawatta,
  });
  hakariWo();
}
function hakariWo() {                                             // 大きさが決まったら、組む
  const p = getComputedStyle(midashi);
  kabe.fuchi = parseFloat(p.paddingLeft); kabe.soto = $('.ue').offsetHeight;
  top.style.height = okuru ? `calc(100svh - var(--ue) + ${(retsu.length + hajime - 1) * OKURI}px)` : '';
  kabe.resize(); heki.style.setProperty('--kami', 672 / kabe.uchi);                              // 紙の幅に合わせる縮み（印刷用）
  if (joutai.i >= 0 && kaku.value !== moto[joutai.i]) kakikae(kaku.value, -1);
}
function midashiWo(uchi, takasa, { semai }) {                     // 見出しを、残った白の中に組む
  const gyo = (e, o) => { const g = hakaru(bunsetsu(e)); e.replaceChildren(...gyoWo(g, kumu(g, uchi, { mato: 1, saidai: Infinity, ma: 0, ...o }))); };
  const tsu = saidai => gyo($('.tsu'), { gyosu: semai ? 2 : 1, ma: semai ? 10 : 0, saidai });
  tsu(Infinity);
  if (semai) gyo($('.kaki'), { gyosu: 1 }); else gyo(keireki, { gyosu: 1 });
  const g = $$('.tsu .gyo'), a = g[0].getBoundingClientRect().left, tarinai = midashi.offsetHeight + 24 - takasa;
  if (semai && tarinai > 0) tsu(parseFloat(g[0].style.fontSize) - tarinai / 0.93);                // 背の低い画面では、いちばん大きな行を、上端に触れない大きさにする
  if (!semai) midashi.style.setProperty('--soe', `${hidari(g[0], 6) - a}px`);                     // 添え書きの左端を、見出しの字の左端にそろえる
  kabe.obi[0].tate = midashi.offsetHeight;
}
function hidari(gyo, i) {                                         // 行の i 番目の字の、墨の左端
  const w = document.createTreeWalker(gyo, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n; n = w.nextNode(); i -= n.length) if (i < n.length) { r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect().left + parseFloat(getComputedStyle(gyo).fontSize) * 0.045; }
}

// 焦点が替わった
let imaRui = '';
function kawatta(k) {
  const li = retsu[k - hajime];
  retsu.forEach(x => { $('a', x).tabIndex = x === (li || retsu[0]) ? 0 : -1; });
  const r = li ? li.dataset.r : '';
  if (r !== imaRui) { imaRui = r; fudaB.forEach(b => b.classList.toggle('ima', b.dataset.r === r)); tape.mato(fudaB.find(b => b.dataset.r === r)); }
}
const tape = {                                                    // 分類の並び。いま開いている一文の分類が、いつも左の同じ場所に来る
  x: 0, to: 0, te: false,
  mato(b) { if (this.te || !b) return; this.to = Math.min(fuda.scrollWidth - fuda.clientWidth, b.parentNode.offsetLeft - fudaB[0].parentNode.offsetLeft); okiru(); },
  tick(dt) {
    if (this.te) { this.x = this.to = fuda.scrollLeft; return false; }
    const d = this.to - this.x;
    if (Math.abs(d) < 0.5) { if (this.x !== this.to) fuda.scrollLeft = this.x = this.to; return false; }
    fuda.scrollLeft = this.x += d * (ugoki ? 1 - Math.exp(-dt * 11) : 1); return true;
  },
};
fuda.addEventListener('pointerenter', () => { tape.te = true; }); fuda.addEventListener('pointerleave', () => { tape.te = false; });
fuda.addEventListener('focusin', () => { tape.te = true; }); fuda.addEventListener('focusout', () => { tape.te = false; });

// ── カーソル ──
let modoru = 0;
const yOf = e => e.clientY - heki.getBoundingClientRect().top;
heki.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || okuru) return; clearTimeout(modoru); kabe.yubi(yOf(e)); });
heki.addEventListener('pointerleave', e => {
  kabe.osu(false);
  if (e.pointerType === 'touch' || okuru) return;
  clearTimeout(modoru); modoru = setTimeout(kaesu, yOf(e) < 3 ? 80 : 900);          // 上へ出たら、すぐ見出しに戻る
});
function kaesu() {                                                 // 見出しに戻す。言葉を打っている間は、戻さない
  const e = document.activeElement;
  if (dan.contains(e)) { if (e === kotoba || e.matches(':focus-visible')) return; e.blur(); }
  kabe.hanasu();
}
const soto = e => e.target.closest('.dan, .kotae, .nazoru');
heki.addEventListener('pointerdown', e => { if (!e.button && !soto(e) && kabe.shoten >= hajime && joutai.i < 0) kabe.osu(true); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => kabe.osu(false));
heki.addEventListener('click', e => {
  if (e.defaultPrevented || soto(e) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a');
  if (a && !a.closest('.bunrei')) return;
  if (a) e.preventDefault();
  if (joutai.i >= 0) { if (!a) tojiru(); return; }                // 答えが開いているとき、ほかの線を押すと一覧へ
  const s = e.detail ? kabe.shitani(yOf(e)) : kabe.shoten;
  if (okuru && s !== kabe.shoten && kabe.vis.includes(s)) { kabe.iku(s, 'okuri'); okuriWo(s); return; }                    // 指では、まず触れた線を開く
  hiraku(kabe.shoten);
});

// ── 送り（指で使う画面） ──
const okuriHaba = () => top.offsetHeight - heki.offsetHeight;
const okuriP = () => (scrollY - 6) / (okuriHaba() - 6);
const okuriWo = k => scrollTo({ top: 6 + (okuriHaba() - 6) * (kabe.vis.indexOf(k) + 0.5) / kabe.vis.length, behavior: 'instant' });
let hirakiY = 0;
addEventListener('scroll', () => {
  if (!okuru) return;
  if (joutai.i >= 0) { if (document.activeElement !== kaku && Math.abs(scrollY - hirakiY) > 90) tojiru(); return; }      // 書いている間は、鍵盤で画面がずれても閉じない
  if (scrollY > top.offsetHeight) return;
  const p = Math.max(0, Math.min(1, okuriP()));
  kabe.okuri(p); nazoru.style.transform = `translateY(${p * (heki.offsetHeight - 52 - 64)}px)`; heki.classList.toggle('naka', p > 0);
}, { passive: true });
const nazoru = tsukuruE('i', { className: 'nazoru' }); nazoru.setAttribute('aria-hidden', 'true');           // 右端の、なぞる所
heki.append(nazoru);
let tsukami = null;
nazoru.addEventListener('pointerdown', e => { nazoru.setPointerCapture(e.pointerId); tsukami = { y: e.clientY, s: scrollY }; e.preventDefault(); });
nazoru.addEventListener('pointermove', e => { if (tsukami) scrollTo({ top: Math.max(8, Math.min(okuriHaba(), tsukami.s + (e.clientY - tsukami.y) * okuriHaba() / (heki.offsetHeight - 52 - 64))), behavior: 'instant' }); });
for (const t of ['pointerup', 'pointercancel']) nazoru.addEventListener(t, () => { tsukami = null; });

// ── キー ──
$('.bunrei').addEventListener('focusin', e => { const i = retsu.indexOf(e.target.closest('li')); if (i >= 0 && kabe.mato !== i + hajime && e.target.matches(':focus-visible')) iku(i + hajime); });
const iku = k => { kabe.iku(k); if (okuru) okuriWo(k); };
heki.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (e.key === 'Escape') {
    if (joutai.i >= 0) { const i = joutai.i; tojiru(); $('a', retsu[i]).focus({ preventScroll: true }); }
    else if (joutai.q || joutai.rui) shiboru('', '');
    else { kabe.iku(0, 'nashi'); if (okuru) scrollTo({ top: 0 }); }
    e.preventDefault(); return;
  }
  if (e.target === kaku || joutai.i >= 0) return;
  const d = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8, Home: -99, End: 99 }[e.key];
  if (e.target.closest('.fuda')) {
    const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return;
    const b = fudaB[(fudaB.indexOf(e.target) + s + fudaB.length) % fudaB.length]; fudaB.forEach(x => { x.tabIndex = x === b ? 0 : -1; }); b.focus(); e.preventDefault(); return;
  }
  if (e.target === kotoba && e.key === 'Enter') {
    e.preventDefault();
    if (kabe.shibori && kabe.vis.length) { const k = kabe.vis[0], hitori = kabe.vis.length === 1; iku(k); hitotsu()?.focus({ preventScroll: true }); if (hitori) hiraku(k); }
    return;
  }
  if (!d || (e.target === kotoba && !/^Arrow(Up|Down)/.test(e.key))) return;
  e.preventDefault(); kabe.kii(d); if (okuru) okuriWo(kabe.mato);
  hitotsu()?.focus({ preventScroll: true });
});
const hitotsu = () => { const li = retsu[kabe.mato - hajime]; return li && $('a', li); };
heki.addEventListener('focusout', e => { if (e.relatedTarget && !heki.contains(e.relatedTarget) && kabe.nyu === 'kii' && joutai.i < 0 && !kabe.shibori) kabe.iku(0, 'nashi'); });

// ── しぼり込み ──
function shiboru(q, rui, henkan = false) {
  let ban = null, shirushi = null;
  if (rui) ban = retsu.flatMap((li, i) => li.dataset.r === rui ? [i] : []);
  else if (q.trim()) { ({ ban, shirushi } = sagasu(q)); if (!ban.length && henkan) return; }      // かなを変換している途中の「0本」は、見せない
  if (joutai.i >= 0) tojiru();
  Object.assign(joutai, { q, rui });
  if (kotoba.value !== q) kotoba.value = q;
  retsu.forEach((li, i) => { const o = kabe.obi[i + hajime], s = shirushi?.get(i) || null; if (s || o.shirushi) { o.shirushi = joutai.kaki[i] ? null : s; o.shirushiKaeta = true; } });
  const nashi = kabe.obi.length - 2;                              // 近い一文がないときに開く線
  kabe.nokosu(ban && (ban.length ? ban.map(i => i + hajime) : [nashi]));
  fudaB.forEach(b => b.setAttribute('aria-pressed', b.dataset.r === rui));
  heki.classList.toggle('shibori', !!ban); retsu.forEach((li, i) => li.classList.toggle('nuki', !!ban && !ban.includes(i)));
  kazu.textContent = ban ? `${retsu.length}のうち ${ban.length}` : '';
  if (okuru && ban) kabe.nyu = 'nashi';
}
kotoba.addEventListener('input', e => shiboru(kotoba.value, '', e.isComposing));
kotoba.addEventListener('compositionend', () => shiboru(kotoba.value, ''));
kotoba.addEventListener('focus', () => { if (kabe.midashi && joutai.i < 0) kabe.iku(hajime, 'nashi'); });
dan.addEventListener('submit', e => e.preventDefault());
fudaB.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => shiboru('', joutai.rui === b.dataset.r ? '' : b.dataset.r)); });

// ── 答えの面 ──
const GYOMU = {                                                   // 分類ごとの、目指す状態と、業務のページ
  kessan: [['担当が替わっても、', '説明できる。'], '決算・開示支援', 'closing-improvement.html'],
  tousei: [['記録と手順が、', '翌期も社内で使える。'], '内部統制・J-SOX', 'jsox-ipo.html'],
  ipo: [['正確な情報を、', '適時に開示できる。'], 'IPO準備支援', 'ipo-preparation.html'],
  hoka: ['いまの状況を、', '正確な言葉にして', 'お返しします。'],
};
const SAKI = {
  close: GYOMU.kessan, audit: GYOMU.kessan, jsox: GYOMU.tousei, ipo: GYOMU.ipo,
  group: [GYOMU.kessan[0], '連結決算の支援', 'consolidated-closing.html'], iaudit: [GYOMU.tousei[0], '内部監査', 'internal-audit.html'],
  lease: [GYOMU.hoka, '新会計基準対応（新リース会計基準など）', 'lease-accounting.html'], cfo: [GYOMU.hoka, '社外CFO（中小企業の方も）', 'outside-cfo.html'],
  aup: [GYOMU.hoka, 'AUP業務（合意された手続）', 'aup.html'], ai: [GYOMU.hoka, 'AI・ITの活用（会計システムの導入など）', 'ai.html'], m365: [GYOMU.hoka, 'AI・ITの活用（会計システムの導入など）', 'ai.html'],
  fraud: [GYOMU.hoka, '不正調査・不正対応', 'fraud-investigation.html'], online: [GYOMU.hoka, '全国対応について', 'online.html#s1'], osaka: [GYOMU.hoka, '全国対応について', 'online.html#s1'],
  auditor: [['会計と内部統制の経験を、', '取締役会・監査役会で。'], '社外監査役について', 'auditor.html'],
};
const susumuA = tsukuruE('a', { className: 'k-susumu', target: '_blank', rel: 'noopener' }), utsusuB = tsukuruE('button', { type: 'button', className: 'k-utsusu', textContent: '写す' });
const mezasu = tsukuruE('p', { className: 'k-mezasu' }), sakiA = tsukuruE('a', { className: 'k-saki', target: '_blank', rel: 'noopener' }), modoruB = tsukuruE('button', { type: 'button', className: 'k-modoru', textContent: '一覧に戻る' });
const shirase = tsukuruE('span', { className: 'k-shirase' }); shirase.setAttribute('aria-live', 'polite');
const men = tsukuruE('div', { className: 'kotae' }, tsukuruE('p', { className: 'k-osu' }, susumuA, utsusuB, shirase), mezasu, sakiA, modoruB);
const kaku = tsukuruE('input', { type: 'text', className: 'kaku', maxLength: 140, autocomplete: 'off', disabled: true }); kaku.setAttribute('aria-label', '言葉を足す');
men.inert = true; heki.append(kaku, men);

const wake = (i, s) => { const b = bunsetsu(retsu[i]); return s.startsWith(moto[i]) ? [...b, ...wakeru(s.slice(moto[i].length))] : wakeru(s); };
function hiraku(k, sugu) {
  const i = k - hajime, li = retsu[i];
  if (k === kabe.obi.length - 2) { okuruKotoba(joutai.q); return; }
  if (!li || joutai.i === i) return;
  joutai.i = i; hirakiY = scrollY;
  const [bun, mei, url] = SAKI[li.dataset.r] || [GYOMU.hoka, 'ご依頼の流れ', 'services.html#fees'];
  sakiA.textContent = mei; sakiA.href = SITE + url; shirase.textContent = '';
  kabe.kotae(k, men); men.classList.add('de'); men.inert = false; heki.classList.add('aki');
  mezasu.replaceChildren(...hameru(mezasu, bun, kabe.menH * (semai ? 0.44 : 0.62), semai ? 6 : 12));
  kaku.disabled = false; ransha.naru(joutai.kaki[i] || moto[i]);
  if (!okuru && !sugu) susumuA.focus({ preventScroll: true });
}
function tojiru() {
  if (joutai.i < 0) return;
  joutai.i = -1; kaku.disabled = true; men.inert = true; heki.classList.remove('aki');
  const o = kabe.obi[kabe.aita]; if (o) { o.kasoru = -1; kabe.moji(kabe.aita); }
  kabe.tojiru();
}
modoruB.addEventListener('click', () => { const i = joutai.i; tojiru(); if (!okuru) $('a', retsu[i]).focus({ preventScroll: true }); });

// 言葉を足す。大きな文を押すと、そのまま続きが書ける
const ransha = kakeru(kaku, $('.bunrei'), (s, i) => { if (joutai.i >= 0) kakikae(s, i); });
function kakikae(s, i) {
  const n = joutai.i, k = n + hajime, onaji = s === moto[n] || !s.trim();
  if (onaji) delete joutai.kaki[n]; else joutai.kaki[n] = s;
  kabe.kaeru(k, s ? wake(n, s) : [' '], i);
  susumuA.textContent = onaji ? 'この文で相談する' : '写して、お問い合わせへ';
  susumuA.href = onaji ? $('a', retsu[n]).href : SITE + 'contact.html#form';
}
async function utsusu(s, tsuge) {                                 // 文を写す。できない環境では、選択した状態にする
  try { await navigator.clipboard.writeText(s); tsuge.textContent = '写しました。'; }
  catch { if (document.activeElement?.matches('input')) document.activeElement.blur(); const r = document.createRange(); r.selectNodeContents(tsuge.moto()); const x = getSelection(); x.removeAllRanges(); x.addRange(r); tsuge.textContent = '選択しました。写してお使いください'; }
}
shirase.moto = () => $('.bun', retsu[joutai.i]);
utsusuB.addEventListener('click', () => utsusu(kaku.value, shirase));
susumuA.addEventListener('click', () => { if (joutai.kaki[joutai.i]) utsusu(kaku.value, shirase); });
const okuruKotoba = s => { shitaB.kaku(s); $('#contact').scrollIntoView({ block: 'end', behavior: 'instant' }); };      // 近い一文がないときは、最後の1本に書き込む
const shitaB = shita({ utsusu });

// ── はじめる ───────────────────────────────────────────────
async function start(mae) {
  const ji = [...new Set(document.body.textContent)].join('');
  await Promise.race([Promise.all(['900 40px', '700 16px', '500 16px'].map(f => document.fonts.load(`${f} "Zen Kaku Gothic New"`, ji))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  kabeWo(); shitaB.resize(semai);
  kuwaeru(heki, { tick: dt => { const a = kabe.tick(dt), b = tape.tick(dt); return a || b; } });
  if (mae?.kaki) Object.assign(joutai.kaki, mae.kaki);
  if (mae?.q || mae?.rui) shiboru(mae.q || '', mae.rui || '');
  else if (mae?.i >= 0) { kabe.iku(mae.i + hajime, 'nashi'); hiraku(mae.i + hajime, true); }
  else if (scrollY < 10) kabe.maku();
  if (okuru && scrollY > 10) kabe.okuri(okuriP());
  document.documentElement.classList.add('yoi');
  susumu(1 / 60); okiru();
  window.__ready = true;
}
addEventListener('resize', () => { if (!kabe) return; if (semaiKa() !== semai || okuru !== okuruKa()) { tojiru(); kabe.dispose(); kabeWo(); } else hakariWo(); shitaB.resize(semai); });
// 狭い画面のメニュー
const menyu = $('.menyu'), ue = $('.ue');
const menyuWo = b => { menyu.setAttribute('aria-expanded', b); ue.classList.toggle('hiraku', b); };
menyu.addEventListener('click', () => menyuWo(menyu.getAttribute('aria-expanded') !== 'true'));
ue.addEventListener('keydown', e => { if (e.key === 'Escape') { menyuWo(false); menyu.focus(); } });
document.addEventListener('click', e => { if (!ue.contains(e.target) || e.target.closest('nav a')) menyuWo(false); });
window.claude?.hot?.snapshot?.(() => joutai);
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
