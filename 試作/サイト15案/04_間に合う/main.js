// 案内所。道具の状態を1か所に持ち、動くものは全部ここの1本のループで進める
import { hanten } from './hane.js';
import { kyou, kigen, teisha, yasumi, wa, iso, bun, YOBI } from './kigen.js';

const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const html = document.documentElement, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const herasu = matchMedia('(prefers-reduced-motion: reduce)').matches;                    // 動きを減らす設定
const sumaho = matchMedia('(max-width: 640px)'), tateNaga = matchMedia('(max-width: 1023px)'), tateKabe = matchMedia('(max-width: 640px), (max-width: 1023px) and (orientation: portrait)');

// ---------- 状態（読み直されても残す） ----------
const state = { tsuki: 3, shuppatsu: '', hitokoto: '' };
const today = kyou(window.__kyou);

// ---------- 1本のループ。動くものがなくなれば止まる ----------
const hataraki = [];                          // dt を受け取り、まだ動くなら true を返す関数
let raf = 0, mae = 0;
const susumu = dt => { let u = false; for (const f of hataraki) u = f(dt) || u; return u; };
function koma(now) {
  raf = 0; const dt = clamp((now - mae) / 1000, 0.001, 0.05); mae = now;
  if (susumu(dt) && !document.hidden) raf = requestAnimationFrame(koma);
}
function okosu() { if (!raf && !window.__manual && !document.hidden) { mae = performance.now() - 16; raf = requestAnimationFrame(koma); } }
document.addEventListener('visibilitychange', okosu);
window.__tick = (dt = 1 / 60, n = 1) => { for (let i = 0; i < n; i++) susumu(dt); };
const miru = (el, f, rootMargin = '0px') => new IntersectionObserver((e, o) => f(e[e.length - 1].isIntersecting, o), { rootMargin }).observe(el);

// ---------- 札（反転板） ----------
const bans = [];
function tateru(el, opt) {                    // 板を1枚立てる。見えている間だけ進める
  const b = hanten(el, opt); b.mieru = false; bans.push(b); el.classList.add('fuda');
  miru(el, m => { b.mieru = m; if (m) okosu(); }, '80px');
  let W = 0, H = 0;
  new ResizeObserver(() => { const r = el.getBoundingClientRect(); if (Math.abs(r.width - W) < 0.5 && Math.abs(r.height - H) < 0.5) return; W = r.width; H = r.height; b.resize(); b.tick(0); okosu(); }).observe(el);
  return b;
}
hataraki.push(dt => { let u = false; for (const b of bans) if (b.mieru) u = b.tick(dt) || u; return u; });

// 本物の文字を書き換えて、同じ字まで札を回す。e：文字の代わりに刷る絵。見えていない板と、動きを減らす設定では、回さずに替える
function fuda(ban, el, t, { e, ...opt } = {}) {
  if (el.textContent !== t) el.textContent = t;
  ban.kaeru(el, e ? [e] : t, { ...opt, sugu: opt.sugu || herasu || !ban.mieru }); if (!ban.mieru || herasu) ban.tick(0);
}

// ---------- 書体：このページで使う字だけを先に読む。足りない字が出たときは、全部の字の指定を足す ----------
const mojiL = $('#moji'), aru = new Set(new URL(mojiL.href).searchParams.get('text') || '');
let zenbuJi = null;
function jiTasu(t) {                          // 足りない字を読めたら true
  const nai = [...new Set(t)].filter(c => c > '~' && c !== '　' && !aru.has(c)).join(''); if (!nai || !aru.size) return Promise.resolve(false);
  zenbuJi ??= new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = mojiL.href.replace(/&text=[^&]*/, ''); l.onload = l.onerror = r; mojiL.before(l); });
  return zenbuJi.then(() => document.fonts.load('800 40px Murecho', nai)).then(f => f.length > 0, () => false);
}
const suriNaosu = () => { for (const b of bans) { b.suriNaosu(); b.tick(0); } okosu(); };

// ---------- 1. 札の壁：9枚×5段。左上が1枚目、右下が最後。スマホでは縦書きになり、右上が1枚目、左下が最後 ----------
const kabe = $('#kabe'), dan = $$('[data-n]', kabe), HYOJI = dan.map(e => e.textContent), MAI = dan.length * 9;
const kb = { machi: -1, tatta: 9, osu: false, kura: 0.18 };                                // machi：片づけるまでの間（秒）、kura：影の明るさ
const HIKARI = () => ({ kaku: 45, dan: tateKabe.matches ? [-0.3, -0.05, 0.6, 0.7] : [0.06, 0.2, 0.68, 0.77], kura: kb.kura });
const KABE = { ita: 'kuro', hikari: HIKARI, iro: { ji4: ['#4d5159', '#2f3137', '#212328', '#383a41'], ao4: ['#1a6fd6', '#0d59b4', '#0a4a99', '#0d57b0'] } };       // 光を受ける所が明るく見えるように、地を1段上げる
const kabeBan = tateru(kabe, KABE);
const jun = (j, i) => (tateKabe.matches ? j * 9 + 8 - i : (8 - i) * dan.length + j);            // 右の端が0番。左の端の、題の1文字目が最後
const EN = '"Inter Tight","Helvetica Neue",Arial,sans-serif', JP = 'Murecho,"Hiragino Sans","Yu Gothic",Meiryo,sans-serif';

// 暦の札。日付と曜日。見本の日程がある日は、青い札に仕事の名前を添える
function koyomi(n, shigoto, hajime) {
  const { m, d, w } = bun(n), yasu = yasumi(n) && !shigoto;
  return { na: iso(n) + (shigoto || ''), ao: !!shigoto, suru(c, W, H) {
    const p = kabeBan.d, hiroi = W > 104 * p, fs = Math.min(H * 0.45, W * 0.5), s = Math.min(14 * p, W * 0.17), x = W * 0.075;
    const g = shigoto && hiroi ? ([...shigoto].length > 8 ? shigoto.match(/^(.+?[のにを])(.+)$/).slice(1) : [shigoto]) : [];
    const ue = g.length ? H * 0.965 - s * 0.2 - (g.length - 1) * s * 1.12 - s * 1.05 : H;       // 仕事の名の上の端。低い画面では、数字をその上へ寄せる
    c.globalAlpha = yasu ? 0.3 : 1; c.textAlign = 'center'; c.font = `700 ${fs}px ${EN}`; c.fillText(d, W / 2, Math.min(H / 2 + fs * 0.363, ue));
    c.globalAlpha = yasu ? 0.3 : 0.75; c.font = `700 ${s}px ${JP}`;
    if (hiroi) { c.textAlign = 'right'; c.fillText(YOBI[w], W - x, H * 0.045 + s); }
    if (hajime || d === 1) { c.textAlign = 'left'; c.globalAlpha = 1; c.fillText(m + '月', x, H * 0.045 + s); }
    if (g.length) {
      c.textAlign = 'center'; c.globalAlpha = 1; c.font = `700 ${s * 0.93}px ${JP}`;
      g.forEach((t, i) => c.fillText(t, W / 2, H * 0.965 - s * 0.2 - (g.length - 1 - i) * s * 1.12));
    }
  } };
}
let koyomiF = [];
function koyomiKumu() {                       // 選んだ決算月の暦を、壁に並べる
  const { kimatsu, eki } = teisha(state.tsuki, today), s = new Map(eki.map(e => [e.hi, e.na]));
  koyomiF = dan.map((_, j) => Array.from({ length: 9 }, (_, i) => koyomi(kimatsu + j * 9 + i + 1, s.get(kimatsu + j * 9 + i + 1), !j && !i)));
}
const akarusa = v => { kb.kura = v; kabeBan.hikaru(); };                                   // 動いた札から順に、新しい光になる
const hirogeru = sugu => { akarusa(0.62); dan.forEach((e, j) => kabeBan.kaeru(e, koyomiF[j], { sugu, michi: [], okure: i => 0.5 * jun(j, i) / MAI })); kb.tatta = 0; };
const katazuke = () => { akarusa(0.18); dan.forEach((e, j) => kabeBan.kaeru(e, HYOJI[j], { michi: [], okure: i => 0.8 * Math.pow(jun(j, i) / MAI, 1.3) })); };     // 始まりは速く、終わりはゆっくり
hataraki.push(dt => {
  kb.tatta += dt; if (kb.machi < 0 || kb.osu) return kb.osu && kb.tatta < 1.2;
  kb.machi -= dt; if (kb.machi < 0) katazuke(); return true;
});
if (!herasu) {                                // 壁を押すと札が出そろい、離すと片づく
  let id = null, tok = 0;
  const fureru = () => { tok = 0; kb.osu = true; kb.machi = -1; hirogeru(); okosu(); };
  const owaru = () => { kb.osu = false; kb.machi = Math.max(0.15, 1.25 - kb.tatta); okosu(); };
  kabe.addEventListener('pointerdown', e => {
    if (e.button) return; const r = kabe.getBoundingClientRect(); kabeBan.osu(e.clientX - r.left, e.clientY - r.top); id = e.pointerId; okosu();
    if (e.pointerType === 'mouse') { kabe.setPointerCapture(id); fureru(); } else tok = setTimeout(fureru, 150);       // 指は、送る動きかどうかを見てから
  });
  const agaru = e => { if (e.pointerId !== id) return; id = null; kabeBan.hanasu(); if (tok) { clearTimeout(tok); if (e.type === 'pointerup') { fureru(); owaru(); } tok = 0; } else if (kb.osu) owaru(); okosu(); };
  kabe.addEventListener('pointerup', agaru); kabe.addEventListener('pointercancel', agaru);
}

// ---------- 次の期限：1行に9枚、5行 ----------
const jikoku = $('#jikoku');
let hyoBan = null;
const IKI = [['決算短信（年度）', '目安'], ['有価証券報告書', '期限'], ['半期報告書', '期限'], ['第1四半期の決算短信', '目安'], ['第3四半期の決算短信', '目安']].map(([na, shu]) => ({ na, shu }));
const ikiF = x => ({ na: x.na + x.shu + (x.kyujitsu || ''), suru(c, W, H) {                 // 行き先は1枚の札に刷る。上半分に名前、下半分に種別。継ぎ目は字の間を通る
  const p = hyoBan.d, fs = Math.min(H * 0.37, W * 0.082, 24 * p), s = Math.min(H * 0.3, Math.max(13 * p, fs * 0.68)), a = Math.min(16 * p, W * 0.045);
  c.textAlign = 'left'; c.font = `800 ${fs}px ${JP}`; c.fillText(x.na, a, H * 0.27 + fs * 0.38); c.globalAlpha = 0.78; c.font = `700 ${s}px ${JP}`; c.fillText(x.shu + (x.kyujitsu ? '　休日に当たります' : ''), a, H * 0.725 + s * 0.38);
} });
function gyouwoTsukuru() {
  jikoku.innerHTML = [0, 1, 2, 3, 4].map(i => `<tr role="row">
    <th role="rowheader" scope="row" class="c-iki"><span data-n="1" data-shu="iki"></span></th>
    <td role="cell" class="c-hi"><time><span data-n="2" data-shu="su"></span><i>月</i><span data-n="2" data-shu="su"></span><i>日</i><span data-n="1" data-shu="yobi"></span></time></td><td role="cell" class="c-bi"></td>
    <td role="cell" class="c-ato"><i>あと</i><span data-n="3" data-shu="${i ? 'su' : 'ato'}"></span><i>日</i></td></tr>`).join('');
  hyoBan = tateru($('.jikoku'), {}); $('.hassha').dataset.kyou = wa(today) + ' 現在';                     // 印刷したときの、数えはじめの日
}
function hassha(opt = {}) {                   // 決算月に合わせて、期限の行を入れ替える。下の行の、右の札から決まる
  const k = kigen(state.tsuki, today);
  $$('tr', jikoku).forEach((tr, i) => {
    const x = k[i], { m, d, w } = bun(x.hi), [iki, tsu, hi, yo, ato] = $$('[data-n]', tr), o = (4 - i) * 0.035, f = (el, t, okure, e, o2) => fuda(hyoBan, el, t, { e, okure: o + okure, dan: [4, 6], ...o2, ...opt });
    f(ato, String(x.ato), 0); f(yo, `（${YOBI[w]}）`, 0.04); f(hi, String(d), 0.07); f(tsu, String(m), 0.11); f(iki, `${x.na}（${x.shu}）`, 0.15, ikiF(x), { michi: IKI.filter(y => y.na !== x.na).slice(0, 3).map(y => [ikiF(y)]) });
    $('time', tr).dateTime = iso(x.hi);
    $('.c-bi', tr).innerHTML = x.kyujitsu ? '<span class="nb">休日に</span><span class="nb">当たります</span>' : '';
  });
  return k;
}
function kimeru(t) {                          // 決算月を決める。ページの中の決算月は全部ここで揃える
  state.tsuki = t;
  const r = $(`[name=tsuki][value="${t}"]`); if (!r.checked) r.checked = true;
  const l = r.closest('.tsuki-l'), s = r.parentElement;
  if (l.scrollWidth > l.clientWidth + 4) l.scrollTo({ left: s.offsetLeft - l.offsetLeft - (l.clientWidth - s.offsetWidth) / 2, behavior: herasu ? 'auto' : 'smooth' });
  const k = hassha(); teishaKaku(); koyomiKumu();
  if (!herasu && kabeBan.mieru) { hirogeru(); kb.machi = 8; }
  $('#oshirase').textContent = `${t}月決算。次は${k[0].na}の${k[0].shu}、${wa(k[0].hi)}、あと${k[0].ato}日です。${k[0].kyujitsu ? '休日に当たります。' : ''}`;
  okosu();
}
for (const r of $$('[name=tsuki]')) r.addEventListener('change', () => kimeru(+r.value));

// ---------- 2. 停車駅：選んだ決算月の期末に、見本の日程を当てはめる ----------
const rosen = $('#rosen'), nangatsu = $('#nangatsu');
rosen.insertAdjacentHTML('beforeend', '<li class="koko" hidden><span>いまここ</span></li>');
rosen.insertAdjacentHTML('afterbegin', '<li class="sen" aria-hidden="true"><i></i><i class="saki-s"></i></li>');
const koko = $('.koko', rosen), sen = $$('.sen i', rosen);
const eki = $$('li', rosen).filter(l => $('.eki-n', l)).map((li, i) => {
  li.classList.add('eki-i');
  $('.eki-d', li).insertAdjacentHTML('beforebegin', '<time class="himekuri"><span data-n="1" data-shu="tsuki"></span><span data-n="2" data-shu="su"></span><span class="yomi">日</span><span data-n="1" data-shu="yobi"></span></time>');
  if (i) li.insertAdjacentHTML('beforeend', '<span class="kan" aria-hidden="true"></span>');
  return { li, kan: $('.kan', li), ban: null, x: 0, v: 0, X: 0, tsuita: false };
});
const NE = eki.length - 1, sharyo = { x: 0, v: 0, susumu: false, owari: herasu };         // 線の先頭。終点から起点へ走る
let nittei = null, rosenMieru = false, nanBan = null;
function rosenHakaru() {                      // 日数の長さを、駅の間隔に写す
  if (!nittei) return;
  const tate = tateNaga.matches, L = tate ? 0 : rosen.clientWidth, goukei = nittei.eki[NE].nichi, hashi = tate ? 34 : 33;     // hashi：端の札が余白からはみ出さない分
  const a = tate ? 47 : Math.min(74, (L - hashi * 2) * 0.056), b = tate ? 2.7 : (L - hashi * 2 - a * NE) / goukei;
  const t = today - nittei.kimatsu; koko.hidden = !nittei.naka;
  if (nittei.naka) { let i = nittei.eki.findIndex(e => e.nichi > t); i = i < 0 ? NE : Math.max(1, i); const p = nittei.eki[i - 1].nichi, q = nittei.eki[i].nichi; koko.dataset.i = i; koko.dataset.q = q > p ? Math.min(1, (t - p) / (q - p)) : 1; }
  let x = hashi; eki.forEach((e, i) => { if (i) x += a + b * (nittei.eki[i].nichi - nittei.eki[i - 1].nichi) + (tate && nittei.naka && i === +koko.dataset.i ? 30 : 0); e.X = x; });      // 縦の図では、いまここの札が入る分だけ、その区間を広げる
  rosen.style.height = tate ? x + 44 + 'px' : '';
  if (sharyo.owari) sharyo.x = eki[0].X;
}
function teishaKaku({ sugu = false } = {}) {
  const m = teisha(state.tsuki, today), kawaru = nittei && nittei.kimatsu !== m.kimatsu; nittei = m;
  eki.forEach((e, i) => {
    const { hi, nichi } = m.eki[i], { m: mo, d, w } = bun(hi), [tsu, h, yo] = $$('[data-n]', e.li), k = (NE - i) * 0.055, o = { sugu, dan: [4, 6] };
    fuda(e.ban, yo, `（${YOBI[w]}）`, { ...o, okure: k }); fuda(e.ban, h, String(d), { ...o, okure: k + 0.05 }); fuda(e.ban, tsu, mo + '月', { ...o, okure: k + 0.1 });
    $('time', e.li).dateTime = iso(hi); $('.eki-d', e.li).textContent = i ? `期末から${nichi}日` : '期末日';
    if (i) e.kan.textContent = (nichi - m.eki[i - 1].nichi || '同') + '日';
  });
  fuda(nanBan, $('[data-n]', nangatsu), String(state.tsuki), { sugu });
  rosenHakaru();
  if (kawaru && !herasu) for (const e of eki) e.v += (eki[NE].x - e.x) * 3.4;             // 線がいちど終点へ縮み、日数のぶんだけ延び直す
  if (herasu) for (const e of eki) e.x = e.X;
  rosenNaraberu();
}
function rosenNaraberu() {
  const tate = tateNaga.matches, T = x => (tate ? `translate3d(0,${x.toFixed(2)}px,0)` : `translate3d(${x.toFixed(2)}px,0,0)`);
  eki.forEach((e, i) => { e.li.style.transform = T(e.x); if (i) e.kan.style.transform = T((eki[i - 1].x - e.x) / 2); });
  [[eki[0].x, eki[6].x], [eki[6].x, eki[9].x]].forEach(([a, b], i) => { sen[i].style.transform = T(a) + (tate ? ` scaleY(${Math.max(0, b - a) / 1000})` : ` scaleX(${Math.max(0, b - a) / 1000})`); });      // 線は長さ1000pxを縮めて使う（細いものを引き伸ばすと、縁がぼける）
  if (!koko.hidden) {                         // 線はきょうの位置を指す。縦の図では、札だけを駅名と重ならない高さへずらす
    const i = +koko.dataset.i, p = eki[i - 1].x, r = eki[i].x, y = p + (r - p) * koko.dataset.q; koko.style.transform = T(y);
    koko.style.setProperty('--zure', tate ? (Math.max(p + (i === 7 ? 61 : 30), Math.min(r - 30, y)) - y).toFixed(1) + 'px' : '0px');
  }
}
hataraki.push(dt => {
  if (!rosenMieru || herasu) return false;
  let u = false; const x0 = eki[0].X, x9 = eki[NE].X;
  if (!sharyo.owari) {                        // はじめて見えたとき：線が終点から走り、着いた順に駅が置かれていく
    if (!sharyo.susumu) return false;
    const nokori = sharyo.x - x0; sharyo.v += (Math.min(2.2 * (x9 - x0), nokori * 4.2) - sharyo.v) * Math.min(1, dt * 5); sharyo.x = Math.max(x0, sharyo.x - sharyo.v * dt); u = true;
    if (nokori < 0.6) { sharyo.x = x0; sharyo.owari = true; }
  }
  for (const e of eki) {
    if (!sharyo.owari && sharyo.x > e.X) { e.x = Math.min(x9, sharyo.x); e.v = -sharyo.v; continue; }
    if (!e.tsuita) { e.tsuita = true; e.li.classList.add('tsuita'); e.v = Math.max(e.v, -900) * 0.35; $$('[data-n]', e.li).forEach((t, j) => e.ban.kaeru(t, t.textContent, { okure: (2 - j) * 0.05, dan: [4, 6] })); }
    if (Math.abs(e.X - e.x) > 0.05 || Math.abs(e.v) > 0.5) { e.v += ((e.X - e.x) * 150 - e.v * 15) * dt; e.x += e.v * dt; u = true; } else { e.x = e.X; e.v = 0; }
  }
  rosenNaraberu();
  return u;
});
function teishaHajime() {
  nanBan = tateru(nangatsu); for (const e of eki) e.ban = tateru($('.himekuri', e.li), { ita: 'waku' });
  teishaKaku({ sugu: true });
  if (herasu) { for (const e of eki) { e.li.classList.add('tsuita'); } } else {
    for (const e of eki) { e.x = eki[NE].X; for (const k of e.ban.kumi) for (const f of k.fuda) f.sugu(''); } sharyo.x = eki[NE].X; rosenNaraberu();
    miru(rosen, m => { rosenMieru = m; okosu(); });
    miru(rosen, (m, o) => { if (m) { sharyo.susumu = true; o.disconnect(); okosu(); } }, '0px 0px -34% 0px');
  }
  new ResizeObserver(() => { rosenHakaru(); if (sharyo.owari) for (const e of eki) { e.x = e.X; e.v = 0; } rosenNaraberu(); okosu(); }).observe($('#teisha'));
}
for (const b of $$('[data-okuri]')) b.addEventListener('click', () => kimeru((state.tsuki - 1 + +b.dataset.okuri + 12) % 12 + 1));
$('#utsusu-nittei').addEventListener('click', () => utsusu(nittei.eki.map(e => `${wa(e.hi)}　${e.na}`).join('\n'), $('#utsushita-nittei')));

// ---------- 3. 駅名標：縦に送った量を、停車のある曲線で横の位置に写す ----------
const senro = $('#senro'), mado = $('#mado'), retsu = $('#retsu'), kanban = $$('.eki', retsu), rz = $$('.rosenzu a'), NK = kanban.length - 1;
const rs = { W: 1, G: 0, H: 1, tomaru: 0, hashiru: 1, y0: 0, x: null, v: 0, nobi: 1, nv: 0, mieru: false, i: -1, kurai: 0, sy: -1, hima: 0, muki: 1, L: null };
const kukan = () => rs.tomaru + rs.hashiru;                                               // 停車1つと、次の駅までの走り1つ
function ekiHakaru() {
  rs.W = mado.clientWidth; rs.H = mado.clientHeight; rs.G = rs.W * (sumaho.matches ? 0.8 : 0.55); rs.tomaru = rs.H * 0.46; rs.hashiru = rs.H * 0.62;
  for (const k of $$('.hashira', retsu)) k.style.width = rs.G + 'px';
  senro.style.height = rs.H + rs.tomaru * (NK + 1) + rs.hashiru * NK + 'px';
  rs.y0 = senro.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(mado).top);
}
function ichi(S) {                            // 送った量から、いま何番目の駅にいるか（走っている間は小数）
  if (S < 0) { const u = clamp(1 + S / (rs.H * 0.9), 0, 1); return -0.62 * (1 - u) ** 2; }      // 1枚目は、画面に入りながら到着する
  const k = Math.min(NK, Math.floor(S / kukan())), u = k === NK ? 0 : clamp((S - k * kukan() - rs.tomaru) / rs.hashiru, 0, 1);
  return k + (u < 0.36 ? u * u / 0.36 : 1 - (1 - u) ** 2 / 0.64);                          // 短く加速して、長く減速する
}
function ekiSusumu(dt) {
  if (!rs.mieru) return false;
  const P = rs.W + rs.G; let q = ichi(scrollY - rs.y0);
  if (scrollY !== rs.sy) { const m = Math.sign(scrollY - rs.sy) || 1; if (m !== rs.muki) rs.L = null; rs.muki = m; rs.sy = scrollY; rs.hima = 0; } else rs.hima += dt;
  const tochuu = q % 1 !== 0;
  if (!tochuu) rs.L = null; else if (rs.hima > 0.2 && rs.L === null) rs.L = q < 0 ? 0 : rs.muki > 0 ? Math.ceil(q) : Math.floor(q);      // 送るのをやめても、次の駅までは走りきる
  if (rs.L !== null) q = rs.muki > 0 ? Math.max(q, rs.L) : Math.min(q, rs.L);
  const X = q * P; if (rs.x === null) rs.x = X;
  const d = X - rs.x;
  if (rs.L !== null) {                       // 自分で走る電車。一定の強さでブレーキをかけ、ぴたりと停まる
    const a = P * 2.7, V = Math.sign(d) * Math.min(P * 2.2, Math.sqrt(2 * a * Math.abs(d))); rs.v += clamp(V - rs.v, -a * 1.6 * dt, a * 1.6 * dt);
  } else rs.v += (225 * d - 30 * rs.v) * dt;
  rs.x += rs.v * dt;
  if (Math.abs(X - rs.x) < 0.5 && Math.abs(rs.v) < (rs.L !== null ? 90 : 14)) { rs.x = X; rs.v = 0; }     // 停車。ここから1pxも動かない
  const hayasa = Math.abs(rs.v) / rs.W, N = 1 + Math.min(0.24, hayasa * 0.036);            // 速いほど横に伸び、停まると締まる
  rs.nv += ((N - rs.nobi) * 300 - rs.nv * 17) * dt; rs.nobi += rs.nv * dt;
  if (!rs.v && Math.abs(rs.nobi - 1) < 0.0004 && Math.abs(rs.nv) < 0.006) { rs.nobi = 1; rs.nv = 0; }
  const n = rs.nobi; retsu.style.transform = n === 1 ? `translate3d(${rs.x}px,0,0)` : `translate3d(${(rs.x * n + rs.W / 2 * (n - 1)).toFixed(2)}px,0,0) scaleX(${n.toFixed(4)})`;
  const kurai = Math.min(0.34, hayasa * 0.11); rs.kurai += (kurai - rs.kurai) * Math.min(1, dt * (kurai > rs.kurai ? 14 : 7)); if (rs.kurai < 0.003 && !kurai) rs.kurai = 0;
  rs.kage.style.opacity = rs.kurai.toFixed(3);                                               // 走るあいだは暗く、停まると看板の灯りがともる
  const p = clamp(rs.x / P, 0, NK), i = Math.round(p); rs.suji.style.transform = `scaleX(${(p / NK).toFixed(4)})`;
  if (i !== rs.i) { rs.i = i; rz.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); a.classList.toggle('kita', j < i); }); }
  return rs.v !== 0 || rs.nobi !== 1 || rs.kurai !== 0 || (tochuu && rs.L === null);
}
if (!herasu) {
  kanban.forEach((k, i) => { if (i) k.insertAdjacentHTML('beforebegin', `<div class="hashira" aria-hidden="true">${(sumaho.matches ? [50] : [20, 50, 80]).map(x => `<span style="left:${x}%">${$('h3', k).textContent}</span>`).join('')}</div>`); });
  $('.rosenzu ul').insertAdjacentHTML('beforeend', '<li class="suji" aria-hidden="true"></li>'); rs.suji = $('.suji');
  $('.tonneru').insertAdjacentHTML('beforeend', '<span class="kurayami" aria-hidden="true"></span>'); rs.kage = $('.kurayami');
  hataraki.push(ekiSusumu);
  miru(senro, m => { rs.mieru = m; okosu(); });
  new ResizeObserver(() => { const q = rs.x === null ? 0 : Math.round(clamp(rs.x / (rs.W + rs.G), 0, NK)), S = scrollY - rs.y0, naka = S > 0 && S < rs.tomaru * (NK + 1) + rs.hashiru * NK; ekiHakaru(); if (naka && rs.x !== null) { rs.x = q * (rs.W + rs.G); rs.v = 0; } okosu(); }).observe(mado);
  addEventListener('scroll', () => { if (rs.mieru) okosu(); }, { passive: true });
  const iku = (i, behavior) => { ekiHakaru(); scrollTo({ top: rs.y0 + i * kukan() + rs.tomaru * 0.4, behavior }); };
  rz.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); iku(i, 'smooth'); }));
  retsu.addEventListener('focusin', e => { const i = kanban.findIndex(k => k.contains(e.target)); if (i >= 0 && Math.round(ichi(scrollY - rs.y0)) !== i) iku(i, 'auto'); });
}

// そのほかの支援：本線が下から延びてきて、通りすぎた所から枝が出る
{
  const nn = $('.norikae-n'), li = $$('li', nn); nn.insertAdjacentHTML('beforeend', '<span class="honsen" aria-hidden="true"></span>');
  const s = nn.lastElementChild, h = { y: 0, v: 0, mieru: false };
  if (!herasu) {
    s.style.transform = 'scaleY(0)';
    hataraki.push(dt => {
      if (!h.mieru) return false;
      const r = nn.getBoundingClientRect(), H = innerHeight, e = clamp((H * 0.78 - r.top) / (H * 0.56), 0, 1), Y = clamp((r.bottom - (H * 1.05 + (r.top - H * 1.05) * e)) / r.height, 0, 1);
      h.v += ((Y - h.y) * 90 - h.v * 19) * dt; h.y += h.v * dt;
      if (Math.abs(Y - h.y) < 0.0008 && Math.abs(h.v) < 0.004) { h.y = Y; h.v = 0; }
      const y = clamp(h.y, 0, 1); s.style.transform = `scaleY(${y.toFixed(4)})`;
      for (const l of li) l.classList.toggle('kita', l.offsetTop + l.offsetHeight / 2 > r.height * (1 - y));
      return h.v !== 0;
    });
    miru(nn, m => { h.mieru = m; okosu(); });
    addEventListener('scroll', () => { if (h.mieru) okosu(); }, { passive: true });
  }
}

// ---------- 4. 乗換案内：困りごとを選ぶと、経路が終点から走り直す ----------
const keiro = $('#keiro'), deru = $$('.shuppatsu li'), noriba = [$('#soudan'), ...$$('#michi li')];
$('#soudan').insertAdjacentHTML('beforeend', '<span class="honsen" aria-hidden="true"></span>');
const michi = { p: 0, v: 0, muki: 0, Y: [0, 1, 2, 3], hajimeta: false, mieru: false };                    // p：終点から延びた長さ、muki：1 延びる／-1 戻る
const osae = { y: null, v: 0, Y: 0 };
if (!herasu) keiro.insertAdjacentHTML('beforeend', '<span class="hashiri" aria-hidden="true"><i></i></span>');
$('.shuppatsu ul').insertAdjacentHTML('beforeend', '<li class="osae" aria-hidden="true"></li>');
const hashiri = $('.hashiri', keiro), osaeE = $('.osae'), dore = () => deru.find(l => $('input', l).value === state.shuppatsu) || deru[0];
function keiroHakaru() {
  const t = keiro.getBoundingClientRect().top, L = dore();
  michi.Y = noriba.map(e => { const m = getComputedStyle(e, '::after'); return e.getBoundingClientRect().top - t + parseFloat(m.top) + parseFloat(m.height) / 2; });      // 駅の丸の中心
  if (hashiri) { hashiri.style.top = michi.Y[0] + 'px'; hashiri.style.height = michi.Y[3] - michi.Y[0] + 'px'; if (!michi.muki && michi.hajimeta) michi.p = michi.Y[3] - michi.Y[0]; }
  Object.assign(osaeE.style, { height: L.offsetHeight + 'px', width: L.offsetWidth + 'px', left: L.offsetLeft + 'px' }); osae.Y = L.offsetTop;
  if (herasu || sumaho.matches || osae.y === null) { osae.y = osae.Y; osae.v = 0; }
  keiroEgaku();
}
function keiroEgaku() {
  osaeE.style.transform = `translate3d(0,${osae.y.toFixed(2)}px,0)`;
  if (hashiri) hashiri.firstElementChild.style.transform = `translate3d(0,${(michi.Y[3] - michi.Y[0] - michi.p).toFixed(2)}px,0)`;
}
function keiroKaku() {                        // 相談文と行き先を、選んだものに入れ替える
  const l = dore();
  $('#soudan-b').innerHTML = $('.bunrei', l).innerHTML; $('#soudan-a').href = $('.bunrei-a', l).href; $('#utsushita-soudan').textContent = ''; $('.soudan .utsushi')?.remove();
}
function erabu(id) {
  state.shuppatsu = id; const l = dore(), i = $('input', l); if (!i.checked) i.checked = true;
  if (sumaho.matches) l.parentElement.scrollTo({ left: l.offsetLeft - (l.parentElement.clientWidth - l.offsetWidth) / 2, behavior: herasu ? 'auto' : 'smooth' });
  keiroHakaru();
  if (herasu || !michi.hajimeta) keiroKaku(); else michi.muki = -1;
  okosu();
}
for (const l of deru) $('input', l).addEventListener('change', e => erabu(e.target.value));
if (!herasu) hataraki.push(dt => {
  if (!michi.mieru) return false;
  const L = michi.Y[3] - michi.Y[0], D = michi.Y.map(y => michi.Y[3] - y); let u = false;
  if (Math.abs(osae.Y - osae.y) > 0.2 || Math.abs(osae.v) > 2) { osae.v += ((osae.Y - osae.y) * 420 - osae.v * 31) * dt; osae.y += osae.v * dt; u = true; } else { osae.y = osae.Y; osae.v = 0; }
  if (michi.muki < 0) {                      // いまの位置から、終点まで戻る
    michi.v += (-Math.max(L * 11, 2400) - michi.v) * Math.min(1, dt * 40); michi.p += michi.v * dt; u = true;
    noriba.forEach((e, i) => { if (michi.p < D[i] - 12) e.classList.remove('tsuita'); });
    if (michi.p <= 0) { Object.assign(michi, { p: 0, v: 0, muki: 1 }); keiroKaku(); }
  } else if (michi.muki > 0) {               // 終点から延び、いちばん上の駅で静かに停まる
    const d = L - michi.p, a = L * 11, V = Math.min(L * 4.6, Math.sqrt(2 * a * Math.max(0, d))); michi.v += clamp(V - michi.v, -a * 1.7 * dt, a * 3 * dt); michi.p = Math.min(L, michi.p + michi.v * dt); u = true;
    noriba.forEach((e, i) => { if (michi.p >= D[i] - 26) e.classList.add('tsuita'); });
    if (d < 0.6) Object.assign(michi, { p: L, v: 0, muki: 0 });
  }
  keiroEgaku();
  return u;
});
function keiroHajime() {
  erabu(state.shuppatsu || $('input', deru[0]).value);
  if (herasu) for (const e of noriba) e.classList.add('tsuita');
  else {
    miru($('#flow'), m => { michi.mieru = m; okosu(); });
    miru(noriba[0], (m, o) => { if (m) { o.disconnect(); michi.hajimeta = true; michi.muki = 1; okosu(); } }, '0px 0px -30% 0px');
  }
  new ResizeObserver(() => { keiroHakaru(); okosu(); }).observe(keiro);
}
$('#utsusu-soudan').addEventListener('click', () => utsusu($('#soudan-b').textContent, $('#utsushita-soudan')));

// ---------- 5. 掲示：「困りごと」の札が「助かった」に変わる ----------
function kawaruHajime() {
  const p = $('#kawaru'), e = $('[data-n]', p), ban = tateru(p), ok = { michi: [], kanarazu: true };
  if (herasu) return;
  const t = { machi: -1 }, tasukaru = () => ban.kaeru(e, '助かった', { ...ok, okure: i => (3 - i) * 0.3 });
  ban.kaeru(e, '困りごと', { sugu: true });
  hataraki.push(dt => { if (t.machi < 0 || !ban.mieru) return false; t.machi -= dt; if (t.machi < 0) tasukaru(); return true; });
  miru(p, (m, o) => { if (m) { o.disconnect(); t.machi = 1.2; okosu(); } }, '0px 0px -30% 0px');
  p.addEventListener('pointerdown', ev => { if (ev.button) return; const r = p.getBoundingClientRect(); ban.osu(ev.clientX - r.left, ev.clientY - r.top); okosu(); });      // 押すと、もう一度
  p.addEventListener('pointerup', () => { ban.hanasu(); ban.kaeru(e, '困りごと', { ...ok, okure: i => (3 - i) * 0.05 }); t.machi = 1.2; okosu(); });
  p.addEventListener('pointercancel', () => { ban.hanasu(); okosu(); });
}

// ---------- 6. 最後の壁：書いた言葉が、札で掲示される ----------
const dan2 = $$('#kabe2 [data-n]'), q = $('#q'), utsusuQ = $('#utsusu-q'), KARA = dan2.map(e => e.textContent), akari = { kura: 0.18, saki: 0.18 },
  kabeBan2 = tateru($('#kabe2'), { ...KABE, hikari: () => ({ kaku: tateKabe.matches ? -45 : 45, dan: tateKabe.matches ? [-0.3, -0.05, 0.7, 0.8] : [-0.3, -0.05, 0.79, 0.88], kura: akari.kura }) });
hataraki.push(dt => {                         // 書き始めると、壁のすみまで灯りが届く
  const d = akari.saki - akari.kura; if (!d || !kabeBan2.mieru) return false;
  akari.kura = Math.abs(d) < 0.006 ? akari.saki : akari.kura + d * Math.min(1, dt * 5); kabeBan2.hikaru(); kabeBan2.zenbu = true; return true;
});
function wakeru(t) {                          // 9枚ずつの行に割る。行の頭に句読点が来るときは、前の行の最後の札に一緒に刷る
  const a = [...t], r = [];
  while (a.length && r.length < dan2.length) { const g = a.splice(0, 9); if (g.length === 9 && /[、。，．]/.test(a[0] || '')) g[8] += a.shift(); r.push(g); }
  return r;
}
function keijiSuru(opt = {}) {                // 終わりの字から先に決まる
  const t = state.hitokoto.trim(), g = t ? wakeru(t) : KARA.map(x => [...x]);
  dan2.forEach((e, j) => { const r = (g[j] || []).map(c => (c === '　' || c === ' ' ? '' : c)); e.textContent = (g[j] || []).join(''); while (r.length < 9) r.push(''); kabeBan2.kaeru(e, r, { michi: opt.michi || [], okure: i => 0.35 * Math.pow(jun(j, i) / MAI, 1.2), ...opt, sugu: opt.sugu || herasu || !kabeBan2.mieru }); });
  if (!kabeBan2.mieru) kabeBan2.tick(0);
  utsusuQ.hidden = !t; akari.saki = t ? 0.86 : 0.18; if (herasu) { akari.kura = akari.saki; kabeBan2.hikaru(); kabeBan2.zenbu = true; kabeBan2.tick(0); } okosu();
}
function kakareta() {                         // 変換が確定した字から、札を回す
  if (state.hitokoto === q.value) return; state.hitokoto = q.value; keijiSuru();
  jiTasu(q.value).then(m => { if (m) suriNaosu(); });
}
q.addEventListener('input', e => { if (!e.isComposing) kakareta(); });
q.addEventListener('compositionend', kakareta);
$('#hitokoto').addEventListener('submit', e => { e.preventDefault(); kakareta(); keijiSuru({ kanarazu: true }); });
utsusuQ.addEventListener('click', () => utsusu(`佐藤健司がいれば、${state.hitokoto.trim()}`, $('#utsushita-q')));
$('#kabe2').addEventListener('click', () => q.focus());
if (!herasu) miru($('#kabe2'), (m, o) => { if (m) { o.disconnect(); keijiSuru({ kanarazu: false, sugu: true }); if (!state.hitokoto) { dan2.forEach(e => kabeBan2.kaeru(e, '', { sugu: true })); dan2.forEach((e, j) => kabeBan2.kaeru(e, KARA[j], { michi: [], okure: i => 1.5 * Math.pow(jun(j, i) / MAI, 1.45) })); } okosu(); } }, '0px 0px -40% 0px');

// ---------- コピー（だめなら、選んだ状態にして知らせる） ----------
async function utsusu(t, shirase) {
  shirase.parentElement.querySelector('.utsushi')?.remove();
  try { await navigator.clipboard.writeText(t); shirase.textContent = 'コピーしました。'; } catch (e) {
    const a = document.createElement('textarea'); a.className = 'utsushi'; a.readOnly = true; a.value = t; a.rows = 2; a.setAttribute('aria-label', 'コピーする文');
    shirase.after(a); a.style.height = a.scrollHeight + 4 + 'px'; a.focus({ preventScroll: true }); a.select(); shirase.textContent = '文を選びました。コピーしてお使いください。';
  }
}

// カーソルの風で、近い札がわずかに浮く
if (!herasu && matchMedia('(hover: hover)').matches) {
  let px = 0, py = 0, pt = 0;
  addEventListener('pointermove', e => {
    const n = performance.now(), v = Math.min(1, Math.hypot(e.clientX - px, e.clientY - py) / Math.max(8, n - pt) / 1.6); px = e.clientX; py = e.clientY; pt = n;
    if (v < 0.05) return;
    for (const b of bans) if (b.mieru) { const r = b.el.getBoundingClientRect(); if (e.clientY > r.top && e.clientY < r.bottom) { b.kaze(e.clientX - r.left, e.clientY - r.top, v * 1.5); okosu(); } }
  }, { passive: true });
}

// ---------- 頭（部品は kata/bubun.mjs と js/kihon.js）。最初の画面では書き出しの一文が名前を兼ね、最後の画面では大きな出口が役目を引き継ぐ ----------
miru($('#top .d1'), m => html.classList.toggle('ue', m), '-28px 0px 0px 0px');
miru($('#deguchi'), m => html.classList.toggle('shita', m));

// ---------- いちばん下の、きょうの日付 ----------
{ const t = $('#kyou'), { m, d, w } = bun(today), [a, b, c] = $$('[data-n]', t); a.textContent = m + '月'; b.textContent = d; c.textContent = YOBI[w]; t.dateTime = iso(today); t.hidden = false; }

// ---------- 幕開け ----------
async function maku() {
  gyouwoTsukuru(); hassha({ sugu: true }); teishaHajime(); koyomiKumu(); keiroHajime(); kawaruHajime();
  if (state.hitokoto) q.value = state.hitokoto; keijiSuru({ sugu: true });
  dan.forEach(e => kabeBan.kaeru(e, '', { sugu: true })); kabeBan.tick(0);
  const matsu = ms => new Promise(r => setTimeout(r, ms)), ji = $$('[data-n]').map(e => e.textContent).join('') + '目安期限月火水木金土日年度第四半期の決算短信有価証券報告書困りごと' + koyomiF.flat().map(f => f.na).join('');
  kabeBan.cv.style.opacity = 0;
  await Promise.race([Promise.all([document.fonts.load('800 20px Murecho', ji), document.fonts.load('700 20px Murecho', ji), document.fonts.load('700 20px "Inter Tight"', '0123456789')]).catch(() => 0), matsu(900)]);
  for (const b of bans) b.suriNaosu();
  kabeBan.cv.style.opacity = ''; if (!herasu) kabeBan.cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });      // 灯りがともる
  if (herasu || tateKabe.matches) { dan.forEach((e, j) => kabeBan.kaeru(e, HYOJI[j], { sugu: true })); for (const b of bans) b.tick(0); okosu(); }      // 縦に長い画面では、はじめから題だけ
  else { hirogeru(true); for (const b of bans) b.tick(0); kb.machi = 1.6; okosu(); }          // 暦で埋まった壁が、最後の札から片づいていく
  document.fonts.ready.then(suriNaosu); jiTasu(document.body.textContent).then(m => { if (m) suriNaosu(); });
}

function start(data) {
  html.classList.add('js'); if (!herasu) html.classList.add('ugoku');      // 読み込みが遅れて、先に「JSなし」の見た目へ戻っていても、ここで元へ戻す（頭の帯が白く抜けるのを防ぐ）
  window.__ready = true;
  Object.assign(state, data?.state || {});
  const r = $(`[name=tsuki][value="${state.tsuki}"]`); if (r) r.checked = true;
  maku().finally(() => { window.__ready = true; });
}
window.claude?.hot?.snapshot?.(() => ({ state }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
