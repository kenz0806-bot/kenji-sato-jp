/* main.js — ページの進行。模型（kabe.js）は画面の後ろに1枚だけあり、場面が進むと、同じ壁のまま組み替わる */
import { kabe, Bane } from './kabe.js';
import { machiya } from './mune.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const ne = document.documentElement, tomeru = matchMedia('(prefers-reduced-motion: reduce)'), SITE = 'https://www.kenji-sato.jp/';
let W = innerWidth, H = innerHeight, tate = W <= 900, fuchi = 20;

// ---------------------------------------------------------------- 選んだもの（読み直されても残す）
const S = { nagare: 'kau', tan: { kau: [0, 0, 0, 0], shiwake: [0, 0], okane: [0, 0] }, mado: { kau: false, shiwake: false, okane: false }, namae: ['Aさん', 'Bさん', 'Cさん', 'Dさん'], bun: '' };
const NAGARE = {
  kau: { na: '買う', shigoto: ['発注', '検収', '記帳', '支払'], moto: 'ipo-internal-control.html', dai: '上場準備の内部統制は、｜どこから始めるか', saki: 'contact.html#ask-ipo-controls',
    bun: ['発注、検収、支払、｜記帳を、｜それぞれ誰が行い、｜誰が承認しているかを｜確認します。', '組織図と｜職務権限表があれば、｜発注と検収の担当が｜記載どおりかを｜確かめます。'] },
  shiwake: { na: '仕訳', shigoto: ['起票', '承認'], moto: 'ipo-internal-control.html', dai: '上場準備の内部統制は、｜どこから始めるか', saki: 'contact.html#ask-jsox',
    bun: ['会計システムでは、｜利用者一覧で｜仕訳の起票と承認の｜両方の権限を持つ人を｜確かめます。'] },
  okane: { na: 'お金', shigoto: ['出納', '記帳'], moto: 'subsidiary-closing.html', dai: '子会社の決算と内部統制は、｜どこから確かめるか', saki: 'contact.html#ask-jsox',
    bun: ['起票と承認、｜現金預金の出納と｜記帳の2組を、｜同じ人が｜兼ねていないかを｜確認します。'] },
};
const MADO = '人数が足りず｜分けられない会社では、｜代わりの統制を置きます。｜例えば、｜預金の入出金明細と｜帳簿を、｜担当者以外の人又は｜親会社が｜毎月照合します。';
/** ｜で区切った文節を、途中で折り返さない形にする。hira は区切りを外したもの */
const nb = s => s.split('｜').map(x => `<span class="nb">${x}</span>`).join(''), hira = s => s.replaceAll('｜', '');
const KI = ['#dcc8a6', '#7d5238', '#b98d60', '#4f3b2f'];                          // 人形の木の色。担当ごとに替える

// ---------------------------------------------------------------- 模型
let k = null; try { k = kabe($('#mokei'), { tate, baisuu: bai() }); if (k.t.ng) k = null; } catch (e) { k = null; }
function bai() { return Math.min(devicePixelRatio || 1, tate ? 2 : 1.5); }
if (k) { ne.classList.add('egaku'); k.resize(); }
const ugoku = () => k && !tomeru.matches;

/** いまの分担から、町家を1軒つくる */
const bunten = () => { const t = S.tan[S.nagare], G = []; t.forEach((p, i) => { if (i && p === t[i - 1]) G[G.length - 1].push(i); else G.push([i]); }); return G; };
const madoNoHeya = () => { const g = bunten().find(g => g.length > 1); return S.mado[S.nagare] && g ? g[(g.length - 1) >> 1] : -1; };
let ie = null; const iewoTsukuru = () => ie = machiya({ n: S.tan[S.nagare].length, tan: S.tan[S.nagare], mado: madoNoHeya(), iro: KI, aki: tate ? .12 : .5 });
iewoTsukuru();

const kaku = e => () => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; };
const DAN = $$('[data-mune]').map(e => ({ na: e.dataset.mune, e: e.classList.contains('waku') ? e : $('.waku', e), kago: e.closest('article, section'), hari: $('.hari', e), s: '' }));
const OWARI = { kessan: .7, jsox: .84, ipo: .93 };                                // 出来事が済んで、文が替わる所
let ima = null, utsuru = true;
const mieru = e => { const r = e.getBoundingClientRect(); return r.bottom > -H * .15 && r.top < H * 1.15; };

function butai(dt) {
  if (!k) return;
  let d = DAN[0]; for (const x of DAN) if (x.kago.getBoundingClientRect().top < H * .58) d = x;
  if (d === ima && d.na === 'kiji' && d.mune !== kijiMune) { d.mune = kijiMune; k.kumu(kijiMune, { waku: kaku(d.e), u: 1, koma: .02 }); if (tomeru.matches) k.sugu(1); }
  if (d !== ima) {
    const mae = ima, m = d.na === 'machiya' ? ie : d.na === 'kiji' ? d.mune = kijiMune : d.na, miete = mae && mieru(mae.e); ima = d;
    if (mae && mae.hari) mae.hari.classList.add('sugita'); if (d.hari) d.hari.classList.remove('sugita');      // 模型が次の棟へ移ったら、前の棟の文は退く
    if (!mae) { k.kumu(m, { hajime: d.na === 'ma', waku: kaku(d.e), mae: .34 }); if (d.na !== 'ma' || tomeru.matches || scrollY > H * .5) k.sugu(susumi(d)); }
    else { k.kumu(m, { waku: kaku(d.e), u: susumi(d) }); if (tomeru.matches) k.sugu(susumi(d)); else if (!miete) k.sugu(susumi(d), !d.hari); }
  }
  const u = susumi(d); if (tomeru.matches) { if (k.u.x !== u) k.sugu(u); } else k.susumu(u);
  if (d.hari) { const s = tomeru.matches ? '' : u < .06 ? '0' : k.u.x > OWARI[d.na] ? '2' : '1'; if (s !== d.s) { d.s = s; d.hari.dataset.s = s; } }
  const v = mieru(d.e); if (v !== utsuru) { utsuru = v; k.t.canvas.style.visibility = v ? '' : 'hidden'; } if (v) k.tick(dt);
}
/** その場面の出来事が、どこまで進んだか */
function susumi(d) {
  if (tomeru.matches) return 1; const r = d.kago.getBoundingClientRect();
  if (d.hari) return clamp((-r.top / (r.height - H) - .1) / .68);
  if (d.na === 'kiji') return 1;
  if (d.na === 'mon') { const c = d.e.getBoundingClientRect(); return c.top + c.height * .5 < H * .66 ? 1 : 0; }
  return 0;
}
for (const d of DAN) if (d.hari) {
  d.hari.dataset.s = '0';                                                        // キーボードで案内に着いたら、出来事が済んだ所まで送る
  $('.w-saki', d.hari).addEventListener('focus', e => { if (ugoku() && d.s !== '2' && e.target.matches(':focus-visible')) scrollTo(0, d.kago.getBoundingClientRect().top + scrollY + (d.kago.offsetHeight - H) * .86); });
}

// 代表ノート：触れている記事に合わせて、そばの模型が組み替わる。縦長の画面では、画面の真ん中に来た記事
let kijiMune = 'kessan'; const KIJI = $$('.ichiran a');
KIJI.forEach(a => { for (const t of ['pointerenter', 'focus']) a.addEventListener(t, e => { if (e.pointerType !== 'touch') kijiMune = a.dataset.kiji; }); });
function kijiwoMiru() { if (!tate || !ima || ima.na !== 'kiji') return; let n = 1e9; for (const a of KIJI) { const r = a.getBoundingClientRect(), l = Math.abs(r.top + r.height / 2 - H * .6); if (l < n) { n = l; kijiMune = a.dataset.kiji; } } }

// 指とカーソル：模型を傾ける・扉に触れる
addEventListener('pointermove', e => {
  if (!ugoku()) return;
  if (e.pointerType === 'mouse') { k.katamuki((e.clientX / W - .5) * 2, (e.clientY / H - .5) * 2); if (ima && (ima.na === 'ma' || ima.na === 'mon')) ima.e.style.cursor = k.sagasu(e.clientX, e.clientY) ? 'pointer' : ''; }
}, { passive: true });
for (const d of DAN) {
  let hiku = null;
  d.e.addEventListener('pointerdown', e => { hiku = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  d.e.addEventListener('pointermove', e => { if (hiku && e.pointerType !== 'mouse' && ugoku()) k.katamuki(clamp((e.clientX - hiku.x) / 90, -2, 2), 0); }, { passive: true });
  const hanasu = e => { if (hiku && k && Math.hypot(e.clientX - hiku.x, e.clientY - hiku.y) < 9 && ima === d && e.type === 'pointerup') k.fureru(e.clientX, e.clientY); hiku = null; if (e.pointerType !== 'mouse' && k) k.katamuki(0, 0); };
  d.e.addEventListener('pointerup', hanasu); d.e.addEventListener('pointercancel', hanasu);
}

// ---------------------------------------------------------------- 道具：いまの分担を、間取りにする
const heya = $('.d-heya'), dna = $('#d-na'), dhyo = $('#d-hyo'), dmado = $('.d-mado'), dlive = $('#d-live'), dwaku = $('.d-waku'), die = $('.d-ie');
const KAZU = ['', 'ワンルーム', '二部屋', '三部屋', '四部屋'];
const namae = p => (S.namae[p] || '').trim() || 'ＡＢＣＤ'[p] + 'さん';
const yobina = () => KAZU[bunten().length] + (madoNoHeya() >= 0 ? '、窓ひとつ' : '');
function tsugi(i) { const t = S.tan[S.nagare]; if (i === t.length - 1) return '−'; if (t[i + 1] !== t[i]) return namae(t[i + 1]); const m = madoNoHeya(); return m >= 0 && bunten().some(g => g.includes(i) && g.includes(m)) ? '担当者以外の人' : '同じ人'; }

function kaeru(i, hou = 1) {                                                      // その部屋の担当を、次の人へ
  const t = S.tan[S.nagare], n = t.length, hoka = new Set(t.filter((_, j) => j !== i)), L = [...new Set([...hoka, t[i]])].sort((a, b) => a - b);
  for (let p = 0; p < n; p++) if (!L.includes(p)) { L.push(p); break; }
  t[i] = L[(L.indexOf(t[i]) + hou + L.length) % L.length]; kumikae();
}
function kumikae() { iewoTsukuru(); if (k && ima && ima.na === 'machiya') { k.kumu(ie, { waku: kaku(ima.e), koma: .06, nagasa: .92 }); if (tomeru.matches) k.sugu(0); } egaku(); }
function egaku(hajime) {                                                          // 部屋の札・呼び名・表・確かめる所
  const n = NAGARE[S.nagare], t = S.tan[S.nagare];
  if (heya.children.length !== t.length || heya.dataset.n !== S.nagare) {
    heya.dataset.n = S.nagare; heya.replaceChildren(...t.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'heya'; b.innerHTML = '<span class="shi"></span><span class="fuda"></span>'; $('.shi', b).textContent = n.shigoto[i]; b.addEventListener('click', () => kaeru(i)); return b; }));
    dhyo.replaceChildren(...t.map((_, i) => { const r = document.createElement('tr'); r.innerHTML = '<th scope="row"></th><td><input type="text" maxlength="12" autocomplete="off"></td><td></td>'; r.children[0].textContent = n.shigoto[i]; const f = $('input', r); f.addEventListener('input', () => { S.namae[S.tan[S.nagare][i]] = f.value; egaku(); }); return r; }));
    $$('.d-nagare button').forEach(b => { const s = b.dataset.n === S.nagare; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; }); basho0 = '';
  }
  [...heya.children].forEach((b, i) => { $('.fuda', b).textContent = namae(t[i]); b.setAttribute('aria-label', `${n.shigoto[i]}　${namae(t[i])}`); });
  [...dhyo.children].forEach((r, i) => { const f = $('input', r); if (document.activeElement !== f) f.value = S.namae[t[i]] ?? ''; f.setAttribute('aria-label', n.shigoto[i] + 'の担当の名前'); r.children[2].textContent = tsugi(i); });
  heimenwoKaku(); const y = yobina(); dna.innerHTML = y.replace(/(.+)、(.+)/, '<span class="nb">$1、</span><span class="nb">$2</span>'); dmado.hidden = !bunten().some(g => g.length > 1); const m = madoNoHeya() >= 0; dna.classList.toggle('nagai', m); dmado.setAttribute('aria-pressed', m); dmado.textContent = m ? '窓をはずす' : '窓をつける';
  $('#d-tashika').innerHTML = [...(m ? [MADO] : []), ...n.bun].map(b => `<p>${nb(b)}</p>`).join('') + `<a class="sen" href="${SITE}${m ? 'subsidiary-closing.html' : n.moto}" target="_blank" rel="noopener"><span>${nb(m ? NAGARE.okane.dai : n.dai)}</span></a>`;
  $('.d-soudan').href = SITE + n.saki; if (!hajime) dlive.textContent = `${y}。${t.map((p, i) => `${n.shigoto[i]}は${namae(p)}`).join('、')}。`;
}
$$('.d-nagare button').forEach((b, i, A) => {
  const erabu = () => { S.nagare = b.dataset.n; kumikae(); };
  b.addEventListener('click', erabu); b.addEventListener('keydown', e => { const v = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!v) return; e.preventDefault(); const x = A[(i + v + A.length) % A.length]; x.focus(); x.click(); });
});
heya.addEventListener('keydown', e => { const L = [...heya.children], i = L.indexOf(document.activeElement); if (i < 0) return; const v = { ArrowRight: 1, ArrowLeft: -1 }[e.key], h = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (v) { e.preventDefault(); L[(i + v + L.length) % L.length].focus(); } else if (h) { e.preventDefault(); kaeru(i, h); } });
dmado.addEventListener('click', () => { S.mado[S.nagare] = !(madoNoHeya() >= 0); kumikae(); });

/** いまの間取りの平面図。模型を描けない機械と、印刷で使う */
function heimen() {
  const f = v => v.toFixed(2), h = ie.L / 2 + 1.4, box = b => `M${f(b.x - b.w / 2)} ${f(b.y - b.d / 2)}h${f(b.w)}v${f(b.d)}h${f(-b.w)}z`, t = S.tan[S.nagare];
  const mado = ie.mado >= 0 ? ie.kabe().filter(b => b.h === .95) : [], kb = ie.kabe().filter(b => !b.q && !mado.includes(b)), to = ie.tobira.map(d => `M${f(d.x)} ${f(d.y)}h-1a1 1 0 0 1 1 -1`);
  return `<path class="z-kabe" d="${kb.map(box).join('')}"/><path class="z-ko" d="${mado.map(box).join('')}${to.join('')}"/>` + ie.X.map((x, i) => `<text x="${f(x)}" y="-.2">${NAGARE[S.nagare].shigoto[i]}</text><text class="zt" x="${f(x)}" y=".9"></text>`).join('');
}
function heimenwoKaku() {
  const e = $('.zu', dwaku), h = ie.L / 2 + 1.4; e.setAttribute('viewBox', `${-h} -3.6 ${h * 2} 7.2`); e.innerHTML = heimen(); $$('.zt', e).forEach((x, i) => { x.textContent = namae(S.tan[S.nagare][i]); });
}

/** 部屋の札を、模型の部屋に重ねる */
let basho0 = '';
function fuda() {
  if (!k) return;
  if (!ima || ima.na !== 'machiya') { if (basho0 !== 'x') { basho0 = 'x'; heya.classList.add('mada'); } return; }
  const c = k.t.kamera, B = $$('.heya', heya), o = die.getBoundingClientRect(), key = [c.a, c.e, c.s, c.px, c.py - o.top, k.cam.x > .55, ...B.map((_, i) => k.basho('tk' + i)?.x)].join(); if (key === basho0) return; basho0 = key;
  heya.classList.toggle('mada', k.cam.x <= .55);
  B.forEach((b, i) => {
    const x = k.basho('tk' + i)?.x ?? ie.X[i], [cx, cy] = k.t.gamen(x, 0, 0), rw = ie.RW * c.s, bw = tate ? 4.6 * c.s : rw * .9, bh = tate ? rw * .7 : 4 * c.s * .86, s = b.children[0], f = b.children[1];
    if (tate) {                                                                   // 縦長の画面：札は家の左に、部屋の高さにそろえて並べる
      const h = Math.max(48, rw * .8), l = Math.max(fuchi, k.t.gamen(ie.X[0], 3, 0)[0] - o.left - 128); b.style.width = (cx + 2 * c.s - o.left - l).toFixed(1) + 'px'; b.style.height = h.toFixed(1) + 'px'; b.style.transform = `translate(${l.toFixed(1)}px,${(cy - o.top - h / 2).toFixed(1)}px)`; return;
    }
    b.style.width = bw + 'px'; b.style.height = bh + 'px'; b.style.transform = `translate(${(cx - bw / 2 - o.left).toFixed(1)}px,${(cy - bh / 2 - o.top).toFixed(1)}px)`;
    const m = k.t.matrix('yuka', x, .9, 0, .0105).match(/-?[\d.]+/g).map(Number); s.style.transform = `matrix(${m.slice(0, 4).join()},${(m[4] - cx).toFixed(1)},${(m[5] - cy).toFixed(1)}) translate(-50%,-50%)`;
    const [hx, hy] = k.t.gamen(x, .05, 2.15); f.style.transform = `translate(calc(-50% + ${(hx - cx + 34).toFixed(1)}px),calc(-50% + ${(hy - cy - 18).toFixed(1)}px))`;
  });
}

// ---------------------------------------------------------------- 写す
async function utsusu(bun, shirase, dame) {
  try { await navigator.clipboard.writeText(bun); shirase.textContent = '写しました。'; } catch { dame(); shirase.textContent = '選択しました。写してお使いください'; }
}
$('.d-utsusu').addEventListener('click', () => {
  const n = NAGARE[S.nagare], t = S.tan[S.nagare], bun = [`いまの分担（${n.na}）　${yobina()}`, ...t.map((p, i) => `${n.shigoto[i]}：${namae(p)}　次に確かめる人：${tsugi(i)}`), '', ...(madoNoHeya() >= 0 ? [MADO] : []), ...n.bun, SITE + n.moto].map(hira).join('\n');
  utsusu(bun, $('.d-utsushita'), () => { const m = $('.d-moji'); m.hidden = false; m.value = bun; m.focus(); m.select(); });
});
const q = $('#q'); q.addEventListener('input', () => { S.bun = q.value; });
$('#hitokoto').addEventListener('submit', e => { e.preventDefault(); if (!q.value.trim()) return q.focus(); utsusu('佐藤健司公認会計士事務所がいれば、' + q.value.trim(), $('.q-utsushita'), () => q.select()); });

// ---------------------------------------------------------------- 上の帯：お問い合わせは、画面に1つだけ
const ue = $('.ue'), ueTo = $('.ue-to'), miete = new Set();
new IntersectionObserver(L => { for (const x of L) x.isIntersecting ? miete.add(x.target) : miete.delete(x.target); ueTo.classList.toggle('kakureru', miete.size > 0); }).observe($('#h-toi'));
new IntersectionObserver(L => { for (const x of L) x.isIntersecting ? miete.add(x.target) : miete.delete(x.target); ueTo.classList.toggle('kakureru', miete.size > 0); }).observe($('#t-toi'));
const menyu = $('.menyu'), hiraku = v => { ue.classList.toggle('hiraita', v); menyu.setAttribute('aria-expanded', v); menyu.textContent = v ? '閉じる' : 'メニュー'; };
menyu.addEventListener('click', () => hiraku(!ue.classList.contains('hiraita'))); $('#menyu').addEventListener('click', e => e.target.closest('a') && hiraku(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && ue.classList.contains('hiraita')) { hiraku(false); menyu.focus(); } });

// ---------------------------------------------------------------- 進め方：廊下を、一人が歩いていく
const rouka = $('.rouka'), hitori = document.createElement('div'), RI = $$('li', rouka), aru = new Bane(0, 30, 11); hitori.className = 'aruku'; hitori.setAttribute('aria-hidden', 'true');
if (!tomeru.matches) rouka.after(hitori);
// 図面の線は、画面に入ったときに、引く順に引かれる
const egakiIO = new IntersectionObserver(L => { for (const x of L) if (x.isIntersecting) { x.target.classList.add('mieta'); egakiIO.unobserve(x.target); } }, { threshold: .35 });
$$('.aozu, .z-e').forEach(e => egakiIO.observe(e));
let aruMae = -1;
function rouwoAruku(dt) {
  if (tomeru.matches) return; const r = rouka.getBoundingClientRect(); if (r.bottom < -40 || r.top > H + 40) return;
  aru.to(clamp((H * .86 - r.top) / (tate ? r.height + H * .16 : r.height + H * .12))); if (!aru.tick(dt) && aruMae >= 0) return; aruMae = aru.x;
  const L = tate ? r.height : r.width, p = aru.x * (L + 40) - 20; hitori.style.transform = tate ? `translateY(${p.toFixed(1)}px)` : `translateX(${p.toFixed(1)}px)`;
  for (const x of RI.slice(1)) { const s = tate ? x.offsetTop : x.offsetLeft, d = p - s; x.style.setProperty('--v', clamp(1 - Math.abs(d + 10) / 110).toFixed(3)); }
}

// ---------------------------------------------------------------- 1コマ
let zen = 0, osoi = 0; const jikan = [];
function koma(dt) { const t = performance.now(); kijiwoMiru(); butai(dt); fuda(); rouwoAruku(dt); jikan.push(performance.now() - t); if (jikan.length > 240) jikan.shift(); }
function mawaru(t) {
  requestAnimationFrame(mawaru); const dt = (t - zen) / 1000; zen = t; if (window.__manual || document.hidden) return; koma(clamp(dt, 0, .05));
  if (k && dt < .5) { osoi = dt > .027 ? osoi + 1 : Math.max(0, osoi - 2); if (osoi > 45 && k.t.bai > 1) { k.t.bai = Math.max(1, k.t.bai - .25); k.resize(); osoi = 0; } }   // 重い機械では、画素を減らす
}
window.__tick = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) koma(dt); }; window.__jikan = jikan;
const haba = () => { fuchi = parseFloat(getComputedStyle(die).paddingLeft) || 20; };
function hakaru() {
  const w = innerWidth, h = innerHeight; if (w === W && Math.abs(h - H) < 120 && tate) { H = h; return; }     // 上下の帯が出入りしただけ
  W = w; H = h; const kawaru = (W <= 900) !== tate; tate = W <= 900; haba(); k?.resize(); basho0 = '';
  if (kawaru) { k?.kamae(tate); heya.dataset.n = ''; kumikae(); }                 // 縦と横が入れ替わっても、選んだ分担は残す
}
addEventListener('resize', hakaru);

function start(data) {
  try { if (data && data.S) { Object.assign(S, data.S); q.value = S.bun || ''; } } catch { /* 前の控えが読めなければ、初めの形で */ }
  ne.classList.toggle('ugoku', !!ugoku()); $('#works').classList.toggle('ugoku', !!ugoku()); haba(); iewoTsukuru(); egaku(true); butai(0); fuda(); requestAnimationFrame(t => { zen = t; mawaru(t); }); window.__ready = true; window.__k = k;
}
window.claude?.hot?.snapshot?.(() => ({ S })); if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
