/* 全ページの動き。頭の姿・メニューと探す・深さの目盛り・開閉・たどる穴・切り替わりの起点・彫り字の用意
   使える口は window.TADO（shita, tadoru, nukigaki, shutten, hiraku, shimeru, butai）。共通の動きは window.KS、立体は window.HORU */
(() => {
'use strict';
const d = document, root = d.documentElement, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const TOP = root.dataset.p === 'index', at = $('#at'), me = $('#me'), ugoku = () => KS.ugoki();
const HAYASA = { hayai: 128, futsu: 256, kuguru: 512, mise: 1024 }, E = 'cubic-bezier(.2,.7,.1,1)';

/* 1. 頭。黒い所では白い字、床に着いたら白い帯。くぐる間はしまう */
let bu = null, sugata = '';
function atama() {
  let s;
  if (TOP) { const b = d.body; s = b.classList.contains('onpaper') ? 'shiro' : b.dataset.tone === 'light' ? 'sumi' : b.classList.contains('onwall') ? 'kurai' : ''; }
  else {
    const y = 34, a = $('.d-atama'), r = a && a.getBoundingClientRect(), kugu = !!(bu && bu.ba && !bu.yami) && ugoku(), t = kugu ? bu.t : 0, ima = q => q.top <= y && q.bottom > y;
    root.classList.toggle('is-kuguri', kugu && t > bu.tK && t < 1);      // 題が消え終わったら、頭の帯も上へ引く。くぐる間、画面には大きな字だけ
    const owari = $$('.d-cta,.d-tsugi,.as').some(e => ima(e.getBoundingClientRect())), mada = !kugu && r && (a.classList.contains('is-heya') ? r.top + 200 : r.bottom) > y;
    s = (kugu ? t < 1 : scrollY < 40) ? '' : owari || mada || $$('[data-kurai]').some(e => ima(e.getBoundingClientRect())) ? 'kurai' : 'shiro'; at.classList.toggle('is-owari', owari);
  }
  if (s !== sugata) { sugata = s; at.classList.toggle('is-shiro', s === 'shiro'); at.classList.toggle('is-kurai', s === 'kurai'); at.classList.toggle('is-sumi', s === 'sumi'); }
}
let mat = 0; const yotei = () => { mat ||= requestAnimationFrame(() => { mat = 0; atama(); }); };
addEventListener('scroll', () => { yotei(); requestAnimationFrame(yotei); }, { passive: true }); addEventListener('resize', yotei); d.addEventListener('ks:ugoki', yotei); d.addEventListener('horu:soko', yotei);
if (TOP) new MutationObserver(yotei).observe(d.body, { attributes: true, attributeFilter: ['class', 'data-tone'] });

/* 2. いまの節の名 */
const setsuNa = $('.at-setsu'); let maeId = null;
KS.yomi(({ id, setsu }) => { if (id === maeId || !setsuNa) return; maeId = id; const h = setsu && $('.s-midashi', setsu); let t = ''; if (h) { const c = h.cloneNode(true); $$('.s-bangou,.s-en', c).forEach(x => x.remove()); t = c.textContent.trim(); } setsuNa.textContent = t; });

/* 3. メニュー。押した穴が、全体の断面まで広がる */
const men = $('.at-men'), q = $('#me-q'), kek = $('.me-kekka'); let maeFo = null, tojiru = null;
function hiraku(kara) {
  if (me.classList.contains('is-aki')) return; maeFo = d.activeElement; const r = (kara || men).getBoundingClientRect(), i = (kara || men).querySelector('i'), b = i ? i.getBoundingClientRect() : r;
  me.style.setProperty('--mx', b.left + b.width / 2 + 'px'); me.style.setProperty('--my', b.top + b.height / 2 + 'px');
  me.classList.add('is-aki'); me.setAttribute('role', 'dialog'); me.setAttribute('aria-modal', 'true'); root.classList.add('is-menyu'); men.setAttribute('aria-expanded', 'true'); me.scrollTop = 0;
  for (const e of d.body.children) if (e !== me && !/^(SCRIPT|STYLE)$/.test(e.tagName)) e.inert = true;
  if (ugoku()) { const x = b.left + b.width / 2 + 'px', y = b.top + b.height / 2 + 'px'; tojiru && tojiru.cancel(); me.animate([{ clipPath: `ellipse(6px 11px at ${x} ${y})` }, { clipPath: `ellipse(140vmax 160vmax at ${x} ${y})` }], { duration: HAYASA.kuguru, easing: 'cubic-bezier(.5,0,.2,1)' }); }
  $('.me-toji').focus({ preventScroll: true });
}
function shimeru(modosu = true) {
  if (!me.classList.contains('is-aki')) return; const owari = () => { me.classList.remove('is-aki'); me.setAttribute('role', 'region'); me.removeAttribute('aria-modal'); root.classList.remove('is-menyu'); men.setAttribute('aria-expanded', 'false'); };
  for (const e of d.body.children) e.inert = false; if (modosu) (maeFo && maeFo !== d.body && maeFo.isConnected ? maeFo : men).focus({ preventScroll: true });
  if (!ugoku()) return owari(); const x = me.style.getPropertyValue('--mx'), y = me.style.getPropertyValue('--my');
  tojiru = me.animate([{ clipPath: `ellipse(140vmax 160vmax at ${x} ${y})` }, { clipPath: `ellipse(0px 0px at ${x} ${y})` }], { duration: HAYASA.futsu, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); tojiru.onfinish = () => { owari(); tojiru.cancel(); };
}
if (men && me) {
  men.setAttribute('role', 'button'); men.setAttribute('aria-expanded', 'false'); men.setAttribute('aria-controls', 'me');
  men.addEventListener('click', e => { e.preventDefault(); hiraku(men); }); men.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); hiraku(men); } });
  $('.me-toji').addEventListener('click', () => shimeru()); me.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.pathname === location.pathname && a.hash) shimeru(false); });
  d.addEventListener('keydown', e => {
    if (!me.classList.contains('is-aki')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (q.value) { q.value = ''; sagasu(); } else shimeru(); }
    if (e.key === 'Tab') { const f = $$('a[href],button,input', me).filter(x => x.offsetParent !== null), a = f[0], z = f[f.length - 1]; if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); } }
  }, true);
}
/* 前のページから戻ったとき、メニューは閉じている */
addEventListener('pageshow', e => { if (e.persisted && me && me.classList.contains('is-aki')) { tojiru && tojiru.cancel(); shimeru(false); } });
/* 探す。当たった階だけが明るくなる */
let ban = 0; const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function iro(s, w) { const h = KS.narasu(s), gs = w.split(/[\s、。・,]+/).filter(Boolean).map(KS.narasu); let o = '', i = 0; while (i < s.length) { const g = gs.find(x => h.startsWith(x, i)); if (g) { o += `<mark>${esc(s.slice(i, i + g.length))}</mark>`; i += g.length; } else o += esc(s[i++]); } return o; }
async function sagasu() {
  const w = q.value.trim(), n = ++ban; $$('.is-atari', me).forEach(e => e.classList.remove('is-atari')); me.classList.toggle('is-sagasu', !!w); if (!w) { kek.hidden = true; kek.innerHTML = ''; return; }
  let r; try { r = await KS.sagasu(w, 40); } catch (e) { if (n === ban) { kek.hidden = false; kek.innerHTML = '<p>いまは探せません。下の一覧からお選びください。</p>'; me.classList.remove('is-sagasu'); } return; }
  if (n !== ban) return; const na = new Set(r.map(x => x.na)); for (const a of $$('.me-l a', me)) if (na.has(a.dataset.p)) { a.classList.add('is-atari'); a.closest('.me-kai').classList.add('is-atari'); }
  kek.hidden = false; kek.innerHTML = r.length ? `<p>${na.size}ページで見つかりました。</p><ol>${r.slice(0, 6).map(x => `<li><a href="${x.href}" data-p="${x.na}"><strong>${iro(x.setsu || x.dai, w)}</strong><span>${esc(x.dai)}　${iro(x.nuki || '', w)}</span></a></li>`).join('')}</ol>` : '<p>見つかりませんでした。短い言葉でお試しください。</p>'; KS.shirushi();
}
if (q) { let j = 0; q.addEventListener('input', () => { clearTimeout(j); j = setTimeout(sagasu, 110); }); q.addEventListener('focus', () => KS.data('sagasu').catch(() => {}), { once: true }); }

/* 4. 開閉。穴から下の階が開く */
d.addEventListener('toggle', e => { const x = e.target; if (x.tagName !== 'DETAILS' || !x.open || !ugoku() || !x.isConnected) return; const n = $('.t-naka', x); if (!n || !x.dataset.oshita) return; delete x.dataset.oshita; n.animate([{ clipPath: 'inset(0 calc(100% - 30px) calc(100% - 6px) 12px round 12px)' }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: HAYASA.futsu, easing: E }); }, true);
d.addEventListener('click', e => { const s = e.target.closest('summary'); if (s && s.parentElement.tagName === 'DETAILS') s.parentElement.dataset.oshita = 1; });

/* 5. たどる穴。shita(穴を付ける要素, 下の階の中身, {na 読み上げの名}) */
let ban2 = 0;
function shita(oya, naka, o = {}) {
  const id = 'shita-' + ++ban2, b = d.createElement('button'), s = d.createElement('div'); b.type = 'button'; b.className = 'ana'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id); b.setAttribute('aria-label', o.na || '根拠を見る');
  s.className = 'shita'; s.id = id; s.hidden = true; s.setAttribute('role', 'group'); s.setAttribute('aria-label', '下の階'); s.innerHTML = `<p class="shita-ue">${/^(根拠|出典)/.test(o.na || '根拠') ? '<b>その根拠は？</b>' : ''}<button type="button">上の階へ</button></p>`;
  const w = d.createElement('span'); w.className = 'ana-w'; w.append(b); oya.append(w); (o.ato || oya).after(s); const ire = x => { typeof x === 'string' ? s.insertAdjacentHTML('beforeend', x) : [].concat(x).forEach(e => s.append(e)); }; if (typeof naka !== 'function') ire(naka);
  let ugo = null, yonda = false;
  const aru = () => b.getAttribute('aria-expanded') === 'true';
  const katachi = () => { const p = s.getBoundingClientRect(), h = b.getBoundingClientRect(), x = Math.min(p.width - 12, Math.max(12, h.left + h.width / 2 - p.left)); return `inset(0px ${p.width - x - 6}px ${Math.max(0, p.height - 8)}px ${x - 6}px round 8px)`; };
  async function ake() {
    if (typeof naka === 'function' && !yonda) { yonda = true; ire(await naka()); }
    const oyaS = b.closest('.shita'); $$('.ana[aria-expanded="true"]').forEach(x => { if (x !== b && !(oyaS && x.getAttribute('aria-controls') === oyaS.id) && !x.closest('.shita')?.contains(b)) x.click(); });
    s.hidden = false; b.setAttribute('aria-expanded', 'true'); const k = b.closest('.s2'); k && k.classList.add('is-ue');
    if (ugoku()) { ugo && ugo.cancel(); ugo = s.animate([{ clipPath: katachi() }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: HAYASA.futsu, easing: E }); }
  }
  function toji(fo) {
    if (!aru()) return; $$('.ana[aria-expanded="true"]', s).forEach(x => x.click()); b.setAttribute('aria-expanded', 'false'); const owari = () => { s.hidden = true; const k = b.closest('.s2'); if (k && !$('.shita:not([hidden])', k)) k.classList.remove('is-ue'); }; if (fo) b.focus({ preventScroll: true });
    if (!ugoku()) return owari(); ugo && ugo.cancel(); ugo = s.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: katachi() }], { duration: HAYASA.hayai, easing: 'cubic-bezier(.5,0,.8,.4)' }); ugo.onfinish = owari;
  }
  b.addEventListener('click', () => aru() ? toji() : ake()); $('.shita-ue button', s).addEventListener('click', () => toji(true));
  s.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); toji(true); } }); b.addEventListener('keydown', e => { if (e.key === 'Escape' && aru()) { e.stopPropagation(); toji(true); } });
  return { ana: b, shita: s, ake, toji };
}
/* ほかのページへのリンクの、行き先の一節。文は、行き先のページのその場所から読む → {dai 題, nuki 抜き書きの行, na ページの名} */
const YOMI = {};
function peji(n) {
  if (!YOMI[n]) { YOMI[n] = fetch(n + '.html').then(r => { if (!r.ok) throw new Error(n); return r.text(); }).then(t => new DOMParser().parseFromString(t, 'text/html')); YOMI[n].catch(() => { YOMI[n] = null; }); }
  return YOMI[n];
}
/* 目に見える字だけを集める（英語の小見出し・番号・出典は数えない） */
function moji(e) {
  if (!e) return ''; let t = '';
  for (const x of e.childNodes) { if (x.nodeType === 3) t += x.data; else if (x.nodeType === 1 && !x.matches('.s-bangou,.s-en,.k-no,.vh,.b-shutten,svg,script')) t += moji(x); }
  return t.replace(/\s+/g, ' ');
}
async function nukigaki(n, h) {
  const D = await peji(n), ji = x => moji(x).trim(), KO = '.k-dai,.s-midashi,.b-h,.t-rei-dai,dt,.t-toi:not(:has(.k-dai))', NUKU = '.k,.k *,.b-kashira,.b-kumi,.b-shutten,.b-chu,.r-tip,summary *,.b-zu:not(.b-danzu) *,figcaption,.b-hito *,.t-rei-michi,.t-rei-soudan';
  const na = ji($('.at-peji', D)), kumi = x => ji($('dt', x)) + '：' + ji($('dd', x));      // 見出しと中身は、必ず組で出す（中身だけを抜くと、意味が逆に読めることがある）
  let e = h ? D.getElementById(h) : null; if (e && e.classList.contains('b-id')) e = e.nextElementSibling || e.parentElement;
  if (e && e.closest('tr')) { const [a, ...c] = $$('td,th', e.closest('tr')).filter(x => x.dataset.k !== 'No.' && ji(x)); return { dai: ji(a), nuki: c.slice(0, 3).map(x => (x.dataset.k ? x.dataset.k + '：' : '') + ji(x)), na }; }
  if (e && e.tagName === 'SUMMARY') e = e.parentElement; if (e && e.tagName === 'DETAILS' && e.parentElement.tagName === 'LI') e = e.parentElement;
  if (e && !$(KO, e) && !e.matches(KO)) e = e.closest('li:has(.k-dai),details,.b-dl>div,.s3,.s4,.s2') || e;
  const dai = e && (e.matches(KO) ? e : $(KO, e)); if (!dai) e = null; let P = [], L = e ? [e] : [];
  if (!e) P = $$('.d-lead p', D);
  else if (e.matches('.b-dl>div')) return { dai: ji(dai), nuki: [ji($('dd', e))], na };
  else {
    if (e.matches('.b-h,.s-midashi')) { L = []; for (let x = e.matches('.s-midashi') ? $('.s-naka>*', e.parentElement) : e.nextElementSibling; x && !x.matches('.b-h'); x = x.nextElementSibling) L.push(x); }
    P = L.flatMap(x => x.tagName === 'P' ? [x] : x === e ? $$('p', x) : []);
  }
  let t = ''; for (const x of P) { const m = ji(x); if (m.length > 9 && !x.matches(NUKU) && !(x.children.length === 1 && x.firstElementChild.tagName === 'A' && ji(x.firstElementChild) === m)) t += m; if (t.length > 90) break; }
  if (t.length > 170) { const k = t.lastIndexOf('。', 170); t = k > 50 ? t.slice(0, k + 1) : t.slice(0, 160) + '…'; }
  let nuki = t ? [t] : L.flatMap(x => $$('.b-dl>div', x.parentElement).filter(y => x.contains(y))).slice(0, 3).map(kumi);
  if (!nuki.length) nuki = L.flatMap(x => $$('.k-io,.k-soe', x)).slice(0, 2).map(ji); if (!nuki.length) nuki = L.flatMap(x => $$('li', x)).slice(0, 3).map(ji);
  return { dai: dai ? ji(dai) : ji($('.d-dai2', D) || $('.d-dai', D)), nuki, na };
}
/* リンクのすぐ後ろに穴を付ける。押す前（触れたとき）に読み始めるので、押すとすぐ開く */
function tadoru(a) {
  const n = a.dataset.p, h = decodeURIComponent(a.hash.slice(1)); if (!n || a.dataset.tadotta) return null; a.dataset.tadotta = 1;
  const oya = a.closest('p,li,dd,td') || a.parentElement, w = d.createElement('span'), saki = t => `<p><a href="${a.getAttribute('href')}" data-p="${n}">${esc(t)}</a></p>`; a.after(w);
  const r = shita(w, () => nukigaki(n, h).then(x => `<p class="shita-dai">${esc(x.dai)}</p>${x.nuki.map(t => `<p class="shita-nuki">${esc(t)}</p>`).join('')}${saki(x.na + 'のページへ')}`, () => saki(a.textContent.trim())), { na: '下の階で見る：' + a.textContent.trim(), ato: oya.closest('.s-naka>*') || oya });
  for (const k of ['pointerenter', 'focus']) r.ana.addEventListener(k, () => { peji(n).catch(() => {}); }, { once: true }); return r;
}
/* 段落のすぐ下の出典は、その段落の終わりの穴に */
function shutten(e0 = d) {
  for (const s of $$('.m .b-shutten', e0)) {
    if (s.closest('.shita,figcaption,.d-atama') || !s.isConnected) continue; const m = s.previousElementSibling; if (!m || m.classList.contains('b-shutten')) continue; const shu = [s]; let x = s.nextElementSibling; while (x && x.classList.contains('b-shutten')) { shu.push(x); x = x.nextElementSibling; }
    const saigo = m.tagName === 'P' ? m : /^(UL|OL)$/.test(m.tagName) && m.lastElementChild && !m.matches('.b-saki') ? m.lastElementChild : m.tagName === 'DL' ? $(':scope>div:last-child>dd', m) : null; if (!saigo) continue;
    const u = saigo.lastElementChild && saigo.lastElementChild.tagName === 'P' ? saigo.lastElementChild : saigo; shita(u, shu, { na: '出典を見る', ato: m });
  }
}
/* 本文の段落の中で、ほかのページの一節を指すリンクには、はじめから穴が付く。付けたくないリンクには data-tadorazu */
function tanraku(a) {
  const p = a.closest('p'); if (a.dataset.p === 'contact' || a.dataset.p === root.dataset.p || 'tadorazu' in a.dataset) return;
  if (p.textContent.trim().length >= a.textContent.trim().length + 8) tadoru(a);
}
if (!TOP) { shutten(); $$('.d-hon :is(.s-naka,.t-naka)>p a[data-p][href*="#"]').forEach(tanraku); $$('[data-tadoru]').forEach(e => e.tagName === 'A' ? tadoru(e) : $$('a[data-p]', e).forEach(tadoru)); }

/* お問い合わせの欄。検査・下書き・送信は KS.fomu。ここでは、書いた欄の底を明るくするだけ */
const fo = $('#askForm');
if (fo) { const miru = () => $$('.f-ran', fo).forEach(x => { const i = $('input,textarea', x); x.classList.toggle('is-kaita', !!i && !!i.value.trim()); }); KS.fomu(fo, { kawatta: miru, haitta: miru, okurenai: miru }); miru(); }

/* 6. ページの切り替わり。押した所をおぼえて、次のページの穴をそこから開く */
d.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || a.origin !== location.origin || a.pathname === location.pathname) return; const r = a.getBoundingClientRect(), x = e.clientX || r.left + Math.min(20, r.width / 2), y = e.clientY || r.top + r.height / 2; root.style.setProperty('--ax', x + 'px'); root.style.setProperty('--ay', y + 'px'); try { sessionStorage.setItem('ks02:oshita', Math.round(x) + ',' + Math.round(y)); } catch (z) { /* 真ん中から開く */ } });
addEventListener('pageswap', e => { if (e.viewTransition && !ugoku()) e.viewTransition.skipTransition(); });

/* 7. 彫り字の用意 */
if (window.HORU) {
  const e = $('.butai'); if (e) { bu = HORU.butai(e); if (bu) bu.yami = e.hasAttribute('data-yami'); }
  const io = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { io.unobserve(x.target); HORU.hori(x.target); } }, { rootMargin: '240px' }); $$('.hori').forEach(x => io.observe(x));
}
/* 大きな穴そのものも、下の階への入口 */
{ const ba = $('.d-atama'), sh = $('.d-shita'); if (ba && sh && bu && !bu.yami) {
  const hoka = e => e.target.closest('a,button,summary,input'), hanasu = () => { ba.classList.remove('is-ana'); bu.yoru(false); };
  ba.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const a = !hoka(e) && bu.atari(e.clientX, e.clientY); ba.classList.toggle('is-ana', a); bu.yoru(a); }, { passive: true }); ba.addEventListener('pointerleave', hanasu); addEventListener('scroll', hanasu, { passive: true });
  ba.addEventListener('click', e => { if (hoka(e) || String(getSelection()) || !bu.atari(e.clientX, e.clientY)) return; hanasu(); sh.click(); });
} }
$$('.d-shita').forEach(a => a.addEventListener('click', e => { if (!bu || bu.yami || !ugoku()) return; e.preventDefault(); bu.iku(); const h = $(a.hash); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }));

window.TADO = { shita, tadoru, nukigaki, shutten, hiraku, shimeru, HAYASA, get butai() { return bu; } };
atama(); yotei(); setTimeout(yotei, 60);
(d.fonts && d.fonts.ready || Promise.resolve()).then(() => requestAnimationFrame(() => { yotei(); if (!TOP) window.__ready = true; }));
})();
