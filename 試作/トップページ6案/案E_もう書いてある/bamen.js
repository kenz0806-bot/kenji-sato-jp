// 下の場面：業務の3本の帯／見本の線／進め方／代表ノート／最後の1本／おわり
//   const s = shita({ utsusu });      s.resize(狭いか);      s.kaku('文');  最後の1本に、文を書き込む
import { $, $$, bunsetsu, tsukuruE, zokusei, hasami, ugoki, okiru, kuwaeru, bane } from './dougu.js';
import { hakaru, kumu, gyoWo, hameru, wakeru } from './kumi.js';
import { kakeru } from './kaku.js';

let semai = false;
// 大きな文の、1行ごとの文節の数（data-pc・data-sp）どおりに行を作る
const gyoNi = e => { const b = bunsetsu(e); let i = 0; return (semai ? e.dataset.sp : e.dataset.pc).split(' ').map(n => b.slice(i, i += +n).join('')); };

// ── 送りに合わせて進むもの。画面の上から a の高さに来たら始まり、画面 b 個分の送りで終わる ──
const okuri = [];
const okuriDe = (e, a, b, f) => okuri.push({ e, a, b, f, to: 0, x: -1, top: 0 });
const hakariOkuri = () => { for (const o of okuri) o.top = o.e.getBoundingClientRect().top + scrollY; };
function okuriWo(dt) {
  let u = false;
  const V = innerHeight, owari = scrollY + V > document.documentElement.scrollHeight - 4;
  for (const o of okuri) {
    if (o.x === 1) continue;
    o.to = Math.max(o.to, ugoki ? owari ? 1 : hasami((scrollY + V * o.a - o.top) / (V * o.b)) : 1);
    const d = o.to - o.x; if (!d) continue;
    o.x = Math.abs(d) < 0.002 || !ugoki ? o.to : Math.max(0, o.x + d * (1 - Math.exp(-dt * 8)));
    o.f(o.x); if (o.x !== o.to) u = true;
  }
  return u;
}

// ── 実務支援：3本の帯。触れた1本が、残りの2本と同じ幅まで開く ──
function mitsu(el) {
  const ko = $$('article', el).map(e => {
    const men = $('.men', e), nuri = tsukuruE('i', { className: 'nuri' });
    const tate = zokusei(tsukuruE('div', { className: 'tate' }, tsukuruE('b', { textContent: $('h3', e).textContent }), tsukuruE('span', {}, ...$$('.nb', $('dd', e)).flatMap((x, i, a) => x.textContent.endsWith('。') && i < a.length - 1 ? [x.cloneNode(true), document.createElement('br')] : [x.cloneNode(true)]))), { 'aria-hidden': 'true' });
    e.prepend(nuri, tate);
    return { e, men, nuri, tate, ooki: $('.ooki', e), n: -1 };
  });
  const C = [bane(0.5, 17), bane(0.75, 17)], osu = bane(0, 40, 0.05);
  let hi = 0, L = 0;
  const erabu = k => { if (k >= 0 && k !== hi) { hi = k; okiru(); } };
  const doko = e => { const r = el.getBoundingClientRect(), p = semai ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; return p < C[0].x ? 0 : p < C[1].x ? 1 : 2; };
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') erabu(doko(e)); });
  el.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) erabu(ko.findIndex(x => x.e.contains(e.target))); });
  el.addEventListener('click', e => { const k = e.detail ? doko(e) : hi; if (k !== hi) { e.preventDefault(); erabu(k); } }, true);      // 閉じている帯は、まず開く
  el.addEventListener('pointerdown', () => { osu.to = 1; okiru(); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (osu.to) { osu.to = 0; okiru(); } });
  const tick = (dt, sugu = !ugoki) => {
    const o = osu.x * 0.02;
    C[0].to = hi ? 0.25 + o / 2 : 0.5 - o; C[1].to = hi === 2 ? 0.5 + o : 0.75 - o / 2;
    let u = osu.tick(dt); for (const c of C) if (c.tick(dt)) u = true;
    ko.forEach((k, i) => {
      const to = i === hi ? 1 : 0, d = to - k.n;
      if (d) {                                                   // 縦書きが消え、青が塗られ、それから大きな文が出る
        k.n = sugu || Math.abs(d) < 0.01 ? to : k.n + d * (1 - Math.exp(-dt / 0.055)); if (k.n !== to) u = true;
        k.tate.style.opacity = hasami(1 - k.n * 4); k.nuri.style.opacity = hasami(k.n * 4 - 0.6); k.men.style.opacity = hasami(k.n * 2 - 0.7); k.e.classList.toggle('aki', !!to);
      }
      const x = i ? C[i - 1].x * L : 0, y = u ? x : Math.round(x);
      k.e.style.transform = semai ? `translate3d(0,${y}px,0)` : `translate3d(${y}px,0,0)`;
    });
    return u;
  };
  kuwaeru(el, { tick });
  return () => {
    L = semai ? el.clientHeight : el.clientWidth;
    for (const k of ko) {
      const gyo = gyoNi(k.ooki); k.ooki.replaceChildren();
      const c = getComputedStyle(k.men), aki = k.men.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) - [...k.men.children].reduce((s, e) => s + (e.matches('dl') ? [...e.children] : [e]).reduce((s, e) => s + e.offsetHeight + parseFloat(getComputedStyle(e).marginBottom || 0), 0), 0);
      k.ooki.replaceChildren(...hameru(k.ooki, gyo, Math.max(80, aki - (semai ? 26 : 34)), semai ? 5 : 9, bunsetsu(k.ooki))); k.n = -1;
    }
    tick(0, true);
  };
}

// 目盛りのように、1つずつ選べる絵にする（矢印キーでも動く）
function eraberu(zu, na, n, erabu) {
  let hi = 0;
  const yomi = zokusei(tsukuruE('p', { className: 'yomi' }), { 'aria-hidden': 'true' });
  zokusei(zu, { role: 'slider', tabindex: 0, 'aria-label': na, 'aria-valuemin': 1, 'aria-valuemax': n }).removeAttribute('aria-hidden');
  const eraBu = i => { hi = hasami(i, 0, n - 1); const [toki, ...ato] = erabu(hi); zokusei(zu, { 'aria-valuenow': hi + 1, 'aria-valuetext': [toki, ...ato].join(' ') }); yomi.replaceChildren(tsukuruE('b', { textContent: toki }), ...ato.map(t => tsukuruE('span', { textContent: t }))); okiru(); };
  zu.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -n, End: n }[e.key];
    if (d) { e.preventDefault(); eraBu(hi + d); }
  });
  zu.after(yomi);
  return { eraBu, yomi, get hi() { return hi; } };
}

// ── 見本1：決算の日程。選んだ作業から先、どこへ渡っていくかを、たどる ──
function nittei(zu) {
  const ten = zu.dataset.ten.split(';').map((s, i) => { const [x, toki, dare, na, t] = s.split(','); return { x: +x, y: i + 0.5, toki, dare, na, tsugi: t ? t.split('.').map(n => n - 1) : [] }; });
  const W = +zu.dataset.w, H = ten.length, NS = 'http://www.w3.org/2000/svg';
  const mae = ten.map((_, i) => Math.max(0, ...ten.filter(u => u.tsugi.includes(i)).map(u => u.x)));
  const e = zokusei(document.createElementNS(NS, 'svg'), { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', class: 'michi', 'aria-hidden': 'true' }), sen = document.createElementNS(NS, 'path');
  const hari = tsukuruE('i', { className: 'hari' }); e.append(sen); zu.append(e, hari);
  const x = bane(0, 26, 0.16); let q = 1, saki = W, w = 1;
  const k = eraberu(zu, zu.dataset.na, H, i => {
    const mita = new Set(), d = [`M${mae[i]} ${ten[i].y}H${ten[i].x}`];
    saki = ten[i].x;
    (function tadoru(k) { if (mita.has(k)) return; mita.add(k); saki = Math.max(saki, ten[k].x); for (const t of ten[k].tsugi) { d.push(`M${ten[k].x} ${ten[k].y}V${ten[t].y}H${ten[t].x}`); tadoru(t); } })(i);
    sen.setAttribute('d', d.join('')); q = 0; x.to = ten[i].x / W;
    return [ten[i].toki, ten[i].dare, ten[i].na];
  });
  const okuYomi = () => { if (!semai) k.yomi.style.transform = `translateX(${hasami(x.x * w, 0, w - k.yomi.offsetWidth)}px)`; else k.yomi.style.transform = ''; };
  const yubi = e => {                                              // いちばん近い作業を選ぶ
    const r = zu.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    let b = 0, m = 1e9; ten.forEach((t, i) => { const d = (t.x / W * r.width - px) ** 2 + (t.y / H * r.height - py) ** 2; if (d < m) { m = d; b = i; } });
    if (b !== k.hi) k.eraBu(b);
  };
  zu.addEventListener('pointermove', yubi); zu.addEventListener('pointerdown', yubi);
  const kaku = () => {                                             // 墨の線は、選んだ作業から先へ、日付の順に伸びる
    const p = mae[k.hi]; e.style.clipPath = `inset(-4px ${(1 - (p + (saki - p) * q) / W) * 100 - (q === 1 ? 1 : 0)}% -4px -4px)`;
    hari.style.transform = `translateX(${x.x * w}px)`; okuYomi();
  };
  kuwaeru(zu, { tick(dt) {
    let u = x.tick(dt);
    if (q < 1) { q = ugoki ? Math.min(1, q + (1 - q) * (1 - Math.exp(-dt * 5)) + dt * 0.06) : 1; u = true; }
    kaku(); return u;
  } });
  k.eraBu(3); x.oku(x.to);
  okuriDe(zu, 0.86, 0.5, p => zu.style.setProperty('--p', p));
  return () => { w = zu.clientWidth; kaku(); };
}
// ── 見本2：課題の番号順に並んだ線が、進める順に並びかわる ──
function koutei(zu) {
  const ko = $$('i', zu);
  const k = eraberu(zu, zu.dataset.na, ko.length, i => { ko.forEach((e, j) => e.classList.toggle('ima', i === j)); return ko[i].dataset.na.split(','); });
  const yubi = e => { const r = zu.getBoundingClientRect(), i = hasami(Math.floor((e.clientY - r.top) / r.height * ko.length), 0, ko.length - 1); if (i !== k.hi) k.eraBu(i); };
  zu.addEventListener('pointermove', yubi); zu.addEventListener('pointerdown', yubi);
  k.eraBu(0); if (ugoki) zu.classList.add('bara');
  okuriDe(zu, 0.45, 0.01, p => { if (p > 0.5) zu.classList.remove('bara'); });
}

// ── 代表ノート：文の中の2つの言葉の真下に、目盛りを立てる。触れると、縮む・重なる・たどる ──
const FUTATSU = [['届いた日', 3, '始めた日', 3], ['計上日', 1, '何と', 0], ['契約', 0.5, '入金', 0.5]];
function awase(a, i) {
  const e = zokusei(tsukuruE('span', { className: 'awase a' + i }, tsukuruE('b'), tsukuruE('i'), tsukuruE('i')), { 'aria-hidden': 'true' }), ooki = $('.ooki', a); a.append(e);
  return () => {
    const s = bunsetsu(ooki).join(''), [p, n, q, m] = FUTATSU[i], x0 = e.getBoundingClientRect().left;
    const x = (t, n) => { let j = s.indexOf(t) + Math.floor(n), w = document.createTreeWalker(ooki, NodeFilter.SHOW_TEXT), r = document.createRange(); for (let o; o = w.nextNode(); j -= o.length) if (j < o.length) { r.setStart(o, j); r.setEnd(o, j + 1); const c = r.getBoundingClientRect(); return Math.round((n % 1 ? c.right : (c.left + c.right) / 2) - x0); } };
    zokusei(e, { style: `--a:${x(p, n)}px;--b:${x(q, m)}px` });
  };
}

// ── 最後の1本：続きを書く ──
function saigo(utsusu) {
  const q = $('#q'), hyoji = zokusei(tsukuruE('div', { className: 'kakiji' }), { 'aria-hidden': 'true' }), tobira = $('.tobira'), shirase = $('.q-shirase');
  q.before(hyoji); q.form.addEventListener('submit', e => e.preventDefault());
  const utsusuB = tsukuruE('button', { type: 'button', textContent: '写す', hidden: true }); tobira.append(utsusuB);
  let i = 0;
  const kumi = () => {
    const s = q.value, W = hyoji.clientWidth, V = innerHeight, bou = V * (semai ? 0.1 : 0.15), l = q.labels[0];
    const aki = q.form.getBoundingClientRect().bottom - $('.hajime').getBoundingClientRect().bottom - l.offsetHeight - parseFloat(getComputedStyle(l).marginBottom) - (semai ? 34 : 44);      // 上の文から線までの、使ってよい高さ
    utsusuB.hidden = !s.trim(); shirase.textContent = '';
    if (!s) { hyoji.replaceChildren(zokusei(tsukuruE('span', { className: 'gyo' }, tsukuruE('i', { className: 'bou matsu' })), { style: `font-size:${bou}px;line-height:1` })); return; }
    const g = hakaru(wakeru(s)), k = kumu(g, W, { mato: aki * 0.92, jogen: aki, saidai: Math.min(W * 0.3, bou * 1.25), saisho: semai ? 24 : 44, ma: semai ? 6 : 12 });
    hyoji.replaceChildren(...gyoWo(g, k, null, i));
  };
  const r = kakeru(q, hyoji, (s, k) => { i = document.activeElement === q ? k : [...s].length; kumi(); });
  shirase.moto = () => hyoji;
  utsusuB.addEventListener('click', () => utsusu(q.value, shirase));
  $('a', tobira).addEventListener('click', () => { if (q.value.trim()) utsusu(q.value, shirase); });      // 書いた文は、写してから次のページへ
  new IntersectionObserver(l => $('.ue').classList.toggle('nakushi', l[0].isIntersecting)).observe($('a', tobira));
  return { kumi, kaku(s) { r.naru(s); r.owari(); } };
}

export function shita({ utsusu }) {
  const fu = mitsu($('.mitsu')), ni = nittei($('.zu')); koutei($('.zu2'));
  const aw = $$('#notes li a').map(awase), sai = saigo(utsusu), ooki = $$('.ooki').filter(e => !e.closest('.men')), na = $('.jimusho2'), mei = na.textContent;
  const t = $('#flow li:nth-child(2)');
  okuriDe(t, 0.8, 0.45, p => { t.style.setProperty('--p', hasami(p * 1.7)); t.style.setProperty('--q', hasami(p * 2 - 1)); });
  okuriDe(na, 0.7, 0.3, p => { na.style.setProperty('--p', hasami(p * 2)); na.style.setProperty('--q', hasami(p * 2 - 1)); });
  kuwaeru(null, { tick: okuriWo }); addEventListener('scroll', okiru, { passive: true });
  if (matchMedia('(hover: none)').matches) { const m = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' }); $$('#notes li a').forEach(a => m.observe(a)); }
  return {
    resize(s) {
      semai = s;
      for (const e of ooki) e.replaceChildren(...hameru(e, gyoNi(e), Infinity, semai ? 6 : 12));
      na.replaceChildren(...hameru(na, semai ? [mei.slice(0, 4), mei.slice(4)] : [mei], Infinity, semai ? 6 : 0));
      fu(); ni(); for (const f of aw) f(); sai.kumi(); hakariOkuri();
    },
    kaku: sai.kaku, get q() { return $('#q').value; },
  };
}
