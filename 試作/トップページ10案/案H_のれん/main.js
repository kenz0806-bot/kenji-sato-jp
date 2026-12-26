// 画面の動き。スクロールの位置を「奥へ歩く距離」に写し、のれん（nuno.js）と文字の出入りを決める。
import { nuno } from './nuno.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], D = document.documentElement;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const nm = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };            // なめらかに 0→1
const MIN = '"Noto Serif JP"', SHIZUKA = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sosuu = v => { let n = Math.max(2, Math.ceil(v - 1e-6)); for (;; n++) { let k = 2; while (k * k <= n && n % k) k++; if (k * k > n) return n; } };
const cm = m => sosuu(m * 100) / 100;                                                               // のれんの寸法をそろえる（m を渡すと、cm の単位で返す）

let B = null, ga = {}, kaimaku = 0, kaze = 0;                                                       // のれんの舞台／画面の寸法／幕開けからの秒数／送ったときに起きる風

// ───────────────────────── 画面の寸法
function hakaru() {
  const r = parseFloat(getComputedStyle(D).getPropertyValue('--r')) || 32, W = D.clientWidth;
  const m = $('#monosashi') || D.appendChild(Object.assign(document.createElement('i'), { id: 'monosashi', style: 'position:fixed;top:0;height:100svh;width:0;visibility:hidden' }));
  const V = m.offsetHeight || innerHeight, H = Math.floor(V / r) * r; D.style.setProperty('--H', H + 'px');
  ga = { W, V, H, r, gyo: H / r, sp: W < 768, m: W < 768 ? r : W < 1100 ? 2 * r : 3 * r };
  if (D.classList.contains('ugoku')) for (const b of BA) b.e.style.height = Math.round((1 + b.naga) * ga.gyo) * r + 'px';
}

// ───────────────────────── 字の組み方（布に描く。m は 1m の px）
const fonto = (c, S) => { c.font = `900 ${S}px ${MIN}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; };
const ichiji = (c, ch, x, y, S) => { const t = '、。'.includes(ch), n = 'ー－―'.includes(ch); if (n) { c.save(); c.translate(x, y); c.rotate(Math.PI / 2); c.fillText(ch, 0, S * .378); c.restore(); } else c.fillText(ch, x + (t ? S * .62 : 0), y + S * .378 - (t ? S * .56 : 0)); };   // x, y は字の四角のまん中
function tate(c, str, x, y0, S, okuri) { fonto(c, S); [...str].forEach((ch, i) => ichiji(c, ch, x, y0 + okuri * (i + .5), S)); }
function oji(c, ch, x, y, w, h) { // 字の墨のある所を、決めた四角いっぱいに
  fonto(c, 400); const t = c.measureText(ch), bw = t.actualBoundingBoxLeft + t.actualBoundingBoxRight, bh = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent, k = Math.min(w / bw, h / bh);
  c.save(); c.translate(x, y); c.scale(k, k); c.fillText(ch, (t.actualBoundingBoxLeft - t.actualBoundingBoxRight) / 2, (t.actualBoundingBoxAscent - t.actualBoundingBoxDescent) / 2); c.restore(); return [bw * k, bh * k];
}
// 書き出しの一文。3つの列の天地をそろえ、切れ目を列の間に通す
const DAN = { T: 1.37, ue: .16, a: .075, kan: .083 }; DAN.s1 = DAN.T / 17; DAN.s2 = DAN.T / 5; DAN.s3 = DAN.T / 3.36; DAN.migi = DAN.a + DAN.s2 + DAN.kan + DAN.s1; DAN.hida = DAN.a + DAN.s3;
function kakidashi(c, K, m, b = 1) { // b＝大きさ
  const d = DAN; m *= b; K /= b; tate(c, '守れる。', (K - d.a - d.s3 * .49) * m, d.ue * m, d.s3 * 1.02 * m, d.s3 * m);
  tate(c, 'のれんを、', (K + d.a + d.s2 * .49) * m, d.ue * m, d.s2 * m, d.s2 * m);
  tate(c, '佐藤健司公認会計士事務所がいれば、', (K + d.a + d.s2 + d.kan + d.s1 * .45) * m, d.ue * m, d.s1 * .92 * m, d.s1 * m);
}

// ───────────────────────── 見る位置
const F = 1.378, takasaPx = () => B.canvas.clientHeight || ga.V;
// 竿を yp、床のはじまりを yf（どちらも画面の px）に置き、世界の x=0（くぐる切れ目）を画面の xk に置く
function kamae(n, yp, yf, xk, me = 1.35, f = F) {
  const Hc = takasaPx(), k = (yf - yp) / n.takasa; return { k, z: f * Hc / k, y: me, f, sx: xk / ga.W - .5, sy: .5 - yp / Hc - (n.takasa - me) * k / Hc };
}
const miru = K => Object.assign(B.me, { x: 0, y: K.y, z: K.z, yaw: 0, f: K.f, sx: K.sx, sy: K.sy });
const MICHI = [[0, 1], [.3, .6], [.72, .42], [.86, -.55], [1, -1.9]];                                // くぐる道すじ：進み具合 → 奥行き
function michi(u, z0) {
  const Z = MICHI.map(([a, b], i) => [a, i === 0 ? z0 : i === 1 ? Math.min(2.35, z0 * b) : b]); let j = 0; while (j < Z.length - 2 && u > Z[j + 1][0]) j++;
  const kat = i => { if (!i) return 0; const a = Z[i - 1], b = Z[Math.min(Z.length - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }, w = Z[j + 1][0] - Z[j][0], x = (u - Z[j][0]) / w;
  return (2 * x ** 3 - 3 * x * x + 1) * Z[j][1] + (x ** 3 - 2 * x * x + x) * w * kat(j) + (-2 * x ** 3 + 3 * x * x) * Z[j + 1][1] + (x ** 3 - x * x) * w * kat(j + 1);
}
let maeZ = null;
function aruku(n, K, u, dt, o = {}) { // のれん n を、u（0→1）だけくぐる
  const me = B.me, q = B.karada, z = michi(u, K.z), w = nm(0, .6, u);
  q.vz = maeZ === null ? 0 : clamp((z - maeZ) / Math.max(dt, .004), -4, 4); maeZ = u >= 1 ? null : z;
  me.z = z; me.x = 0; me.f = K.f; me.yaw = 0; me.sx = K.sx * (1 - w); me.sy = K.sy * (1 - w); me.y = K.y - (o.kagami ?? .24) * Math.exp(-(((z - .1) / .7) ** 2));
  q.on = u > 0 && u < 1 ? 1 : 0; q.x = 0; q.z = z; q.y = me.y; q.haba = o.haba || .38; q.mae = o.mae || 1.9; q.wake = { [n.na]: n.kireme };
  return z;
}

// ───────────────────────── のれんを仕立てる（要るときに、1つずつ）
const YORU = [.05, .065, .09], HIRU = [4.4, 4.1, 3.7];
const topGumi = () => { const { W, r, gyo, sp, m } = ga, yp = 3 * r, yf = (gyo - (sp ? 8 : 6)) * r, k = (yf - yp) / 1.97; return { yp, yf, k, xk: W - m - DAN.migi * k }; };
const tate2 = () => { const { W, r, gyo, sp } = ga, yp = 3 * r, yf = sp ? (gyo - 9) * r : (gyo - 2) * r, k = (yf - yp) / 2.11; return { yp, yf, k, xk: (sp ? W * .5 : W * .68) - 1.81 / 6 * k }; };
const tate3 = () => { const { W, r, gyo, sp } = ga, yp = (sp ? 6 : 4) * r, yf = (gyo - (sp ? 3 : 1)) * r, k = (yf - yp) / 1.93; return { yp, yf, k, xk: W * .5 }; };
const tate4 = () => { const { W, r, V } = ga, yp = -r, k = (V + 2 * r) / 2.23; return { yp, yf: yp + k * 2.39, k, xk: W * .5 }; };
const shitate = {
  ai() { // 藍。5枚
    const { W, sp } = ga, t = topGumi(), migi = (W - t.xk) / t.k, hidari = t.xk / t.k, pw = Math.max(migi + .1, hidari / 4 + .06), haba = cm(pw * 5);
    return { maku: 5, kireme: 4, haba, x: -haba * .3, take: 1.67, saki: .43, takasa: 1.97, iro: 'ai', koiSa: 1.15, omosa: .47, wa: sp ? 3 : 5, waHaba: .42, chi: .05, waki: -.02, someBai: sp ? 420 : 400,
      chu: [haba * .3 - .35, .45, Math.max(1.15, Math.min(1.7, W / t.k * .34)), 1.15], some: (c, w, h, m) => kakidashi(c, haba * .8, m) };
  },
  kessan() { // 生成り。3枚
    return { maku: 3, kireme: 1, haba: 1.81, x: 1.81 / 6, take: 1.93, saki: .47, takasa: 2.11, ji: 'asa', iro: 'sumi', nuki: 0, omosa: .41, wa: 3, waHaba: .4, someBai: 520,
      some: (c, w, h) => { oji(c, '決', w * .5, h * .285, w * .80, h * .41); oji(c, '算', w * .5, h * .735, w * .80, h * .41); } };
  },
  tousei() { // 苔。17枚の細い布
    const haba = cm(ga.W / tate3().k + .5); return { maku: 17, kireme: 9, haba, x: haba * (.5 - 9 / 17), take: .97, saki: .07, takasa: 1.93, iro: 'koke', omosa: .31, yutori: .05, hida: .5, wa: 1, waHaba: .42, nx: 6, ny: 19, someBai: 400,
      some: (c, w, h, m) => { const s = Math.min(h * .78, ga.W / tate3().k * m * .33); oji(c, '統', w * 9 / 17 - s * .72, h * .52, s, s); oji(c, '制', w * 9 / 17 + s * .72, h * .52, s, s); } };
  },
  joujou() { // 弁柄。2枚の大きな布
    const { W, V, r } = ga, k = tate4().k, haba = cm(W / k + .5); return { maku: 2, kireme: 1, haba, x: 0, take: 2.23, saki: .13, takasa: 2.39, iro: 'benga', omosa: .53, yutori: .13, hida: .53, wa: 7, waHaba: .4, nx: 17, someBai: 340, chu: [0, 1.0, W / k * .36, 1.15], yoruHeya: 0,
      some: (c, w, h, m) => { const s = Math.min(W * .32, V * .48) / k * m, d = W / k * m * .25, y = (V * .37 + r) / k * m; oji(c, '上', w * .5 - d, y, s, s); oji(c, '場', w * .5 + d, y, s, s); } };
  },
  kage() { return { maku: 5, haba: 5.03, suki: .037, take: .47, saki: .19, takasa: 2.63, iro: 'ai', kageDake: true, wa: 5, waHaba: .42, ny: 13, someBai: 40 }; },                              // 壁に落ちる影だけ
  toi() { // 社外監査役：遠くに、1つだけ掛かっている
    return { maku: 3, kireme: 1, haba: 1.93, x: 1.93 / 6, take: 1.03, saki: .29, takasa: 1.97, ji: 'shiro', iro: 'ai', wa: 3, waHaba: .4, someBai: 260, saoNobi: .09, waki: .02, guchi: .06 };
  },
  shiro() { // まだ染めていない布。5枚
    const g = shiroGumi(), W = ga.W / g.k, b = shiroBai(W, ga.m / g.k), migi = ga.m / g.k + DAN.migi * b, haba = cm(Math.max((migi + .06) * 5, (W - migi + .06) * 1.25)); return { maku: 5, haba, x: W / 2 - migi - haba * .3, take: 1.39, saki: .37, takasa: 1.63, ji: 'shiro', iro: 'ai', nuki: 0, wa: ga.sp ? 3 : 5, waHaba: .42, chi: .05, someBai: ga.sp ? 460 : 400, chu: [0, .8, 9, 9], some(c, w, h, m) { namae(c, w, h, m, this.x); } };
  },
};
const no = k => B.noren[k] || B.kakeru({ na: k, mieru: false, ...shitate[k]() });

// ───────────────────────── 文字の出入り
const deru = (e, p, muki) => { e.classList.toggle('shimau', p <= .001); if (p > .001) { e.classList.toggle('shimi', p < 1); e.style.setProperty('--p', p.toFixed(3)); if (muki) e.style.setProperty('--muki', muki); } };   // 読む向きに、しみ出る
const kieru = (e, p) => { e.classList.toggle('shimau', p <= .01); e.style.opacity = p >= 1 ? '' : p.toFixed(3); };
const heya = (mae, oku, a = 0, b = a) => { Object.assign(B.heya[0], { hi: mae, haku: a }); Object.assign(B.heya[1], { hi: oku, haku: b }); };

// ───────────────────────── 場面
const e1 = { doma: $('.doma'), reki: $('.keireki') }, KUGURI = 1.3;                                       // KUGURI＝布が、体のうしろへ抜けきる所
const mabushi = z => .5 * Math.exp(-(((z + .05) / .8) ** 2));                                          // くぐる瞬間の、まぶしさ
function top(q, dt) { // 1. 大きなのれん → くぐる → 白い壁に、のれんを通った光が落ちる
  const n = no('ai'), g = topGumi(), h = B.hikari; n.zure = 0; n.kageDake = q >= KUGURI;
  if (q < KUGURI) {
    const K = kamae(n, g.yp, g.yf, g.xk), u = clamp((q - .12) / 1.4), t = kaimaku; n.mieru = u < 1; K.z += .22 * (1 - nm(0, 2.4, t));
    const z = aruku(n, K, u, dt), c = nm(2.3, .7, z);
    n.kaze = .55 + 1.7 * Math.exp(-t * 1.5) * nm(0, .3, t) + .5 * (1 - Math.abs(2 * u - 1)); n.yoru = 1 - c; Object.assign(h, { nijimi: 1 + .8 * c, akari: 1 + mabushi(z), kageY: [0, 1] });
    heya(YORU, HIRU.map(v => v * mix(.30, 1, nm(0, 1.3, t))), 0, c); if (u >= 1) B.heya[0].haku = 1;
  } else {
    const p = clamp((q - KUGURI) / 1.1), Hc = takasaPx(), k = g.k * (ga.sp ? 1.02 : 1.36), yp = 2 * ga.r; n.mieru = true; n.kaze = .75; n.yoru = 0; maeZ = null;
    h.akari = 1 + mabushi(michi((KUGURI - .12) / 1.4, kamae(n, g.yp, g.yf, g.xk).z)) * (1 - nm(0, .3, q - KUGURI));
    Object.assign(B.me, { x: 0, y: 1.2, z: F * Hc / k, yaw: 0, f: F, sx: (ga.W - ga.m - (DAN.migi - .02) * k + 24 * (1 - p)) / ga.W - .5, sy: .5 - yp / Hc - (n.takasa - 1.2) * k / Hc });
    h.kage = [.10, 0, mix(.17, .02, nm(0, .55, p)), .74 * nm(0, .3, p) * nm(.5, .95, $('#works').getBoundingClientRect().top / ga.V)];
  }
}
const topMoji = q => { kieru(e1.doma, nm(.42, .2, q)); deru(e1.reki, clamp((q - 1.6) / .22)); };

function gyomu(id, tate, o) { // 2. 業務ののれん：現れる → 止まる → くぐる → 目指す状態
  const e = $('#' + id), ima = [$('.gyo-h', e), $('.ima', e)], ato = [$('.mezasu', e), $('.ninau', e), $('.kuwashiku', e)].filter(Boolean), dd = $('dd', ato[0]);
  return {
    e, naga: 2, ...o, f(q, dt) {
      const n = no(id), g = tate(), K = kamae(n, g.yp, g.yf, g.xk), u = clamp((q - .62) / .85); n.mieru = u < 1; n.zure = 0; n.kaze = .55; heya(o.hi[0], o.hi[1], 1); o.hairu(n, K, q); aruku(n, K, u, dt, o);
    },
    moji(q) {
      ima.forEach((x, i) => { if (q < .6) { const a = clamp((q - .2 - i * .05) / .16); deru(x, a); x.style.opacity = ''; } else { x.classList.remove('shimi'); kieru(x, nm(.8, .62, q)); } });
      const t = getComputedStyle(dd).writingMode === 'vertical-rl' ? '180deg' : '90deg'; ato.forEach((x, i) => deru(x, clamp((q - 1.36 - i * .12) / (i ? .14 : .3)), i ? '90deg' : t));
    },
  };
}

const eAuditor = $$('#auditor .tome > *');
function auditor(q, dt) { // 4. 白い間から、うしろ向きに外へ出る。のれんが閉じ、遠ざかる
  const n = no('toi'), h = B.hikari, u = 1 - clamp((q + .42) / .62), p = nm(.12, .95, q), Hc = takasaPx(), { r, sp, W, gyo } = ga; n.mieru = u < 1; n.kaze = .8;
  const yf = (gyo - (sp ? 4 : 6)) * r, k0 = (yf - 4 * r) / 1.97, k = k0 * mix(1, sp ? .32 : .38, p), K = kamae(n, yf - k * 1.97, yf, mix(W * .5, W * (sp ? .56 : .76), p)); K.z = F * Hc / k;
  const z = aruku(n, K, u, dt), c = nm(2.4, .5, z); n.yoru = 0; heya(YORU.map(v => v * .8), [3.6, 3.3, 2.8], 0, c); if (u >= 1) B.heya[0].haku = 1; Object.assign(h, { nijimi: 1.5, kageY: [0, 1], kiwa: .5, boke: .1, tsuya: 1.6, Loku: [.05, .52, -.85] });
}
const auditorMoji = q => eAuditor.forEach((x, i) => deru(x, clamp((q - .34 - i * .08 - (ga.sp && i > 2 ? .16 : 0)) / .2)));

function kabe(dt) { // 壁：上のほうに、のれんの影だけが落ちて、揺れる。代表の所では、風がやみ、影がまっすぐになる
  const n = no('kage'), a = $('#about').getBoundingClientRect(), d0 = (a.top + a.bottom - ga.V) / 2, d = d0 > 0 ? d0 / ((a.top + a.bottom) / 2 - $('.hoka').getBoundingClientRect().top) : d0 / ($('#notes').getBoundingClientRect().bottom - (a.top + a.bottom) / 2), katamuki = clamp(d, -1, 1), yamu = nm(ga.V * .9, ga.V * .4, a.top) * nm(-ga.V * .1, ga.V * .5, a.bottom), Hc = takasaPx(), k = Math.max(ga.W / 4.1, 210), f = F * 3;
  n.mieru = true; n.kaze = mix(.85, 0, yamu); Object.assign(B.me, { x: 0, y: 1.6, z: f * Hc / k, yaw: 0, f, sx: 0, sy: .5 - (n.takasa - 1.6) * k / Hc - ga.r / Hc }); B.hikari.kageY = [0, 1];
  let chikai = 1; const V = ga.V; for (const e of [...BA.map(b => b.e), yottsu, eShiroi]) { const t = e.getBoundingClientRect(), s = BA.some(b => b.e === e) ? V / 2 : t.top > V / 2 ? V : 0; chikai = Math.min(chikai, t.top > s ? (t.top - s) / V : t.bottom < s ? (s - t.bottom) / V : 0); }   // 次の場面が近づくと、影は消える
  B.hikari.kage = [.46 * katamuki, .05 * (1 - katamuki * katamuki), .018 + .016 * Math.abs(katamuki), .36 * nm(.02, .22, chikai)];
}

// ───────────────────────── 3. 道具：風の止まる所
const Q = $('#q'), hi = $$('.hi input', Q), gen = $$('.gen', Q), yottsu = $('.yottsu', Q), hitsuNa = gen.map(e => $('h4', e).textContent), JUN = [3, 0, 1, 2];   // JUN＝重なったときに進める順
const kaze4 = { su: [3, 7, 2, 1], naga: 1, hiita: false, L: [0, 0, 0, 0], v: [0, 0, 0, 0], k: 300, kawaru: [0, 0, 0, 0] };
const hizuke = s => { const [y, m, d] = s.split('-').map(Number); return y ? Date.UTC(y, m - 1, d) / 864e5 : NaN; };
function kazoeru(koe = true) { // 日付から、4つの長さを出す
  const d = hi.slice(0, 4).map(e => hizuke(e.value)), ok = d.every(Number.isFinite); if (!ok) return;
  const su = [0, 1, 2].map(i => Math.max(0, d[i + 1] - d[i])); su.push(clamp(Math.round(+hi[4].value) || 0, 0, 9));
  const mx = Math.max(...su), naga = mx ? JUN.find(i => su[i] === mx) : -1; if (naga !== kaze4.naga) kaze4.hiita = false; Object.assign(kaze4, { su, naga });
  $$('li', yottsu).forEach((e, i) => { $('.su', e).textContent = su[i] + (i < 3 ? '日' : '回'); e.classList.toggle('tomaru', i === naga); e.style.setProperty('--d', Math.min(12, su[i] * Math.min(1, 12 / Math.max(1, mx))) || .25); }); kotaeru(); if (B) for (let i = 0; i < 4; i++) B.noren['k' + i]?.someru();
}
function kotaeru() {
  const { naga, su, hiita } = kaze4, mx = su[naga]; gen.forEach((e, i) => { e.classList.toggle('on', i === naga); $('.saisho', e).hidden = !hiita; });
  const b = $('.hiku', Q); b.hidden = naga < 0; b.setAttribute('aria-expanded', hiita); $('.junban', Q).textContent = naga < 0 ? '止まった所は、ありません。' : '';
}
function kaze4Gumi() { const e = yottsu.getBoundingClientRect(), li = $$('li', yottsu).map(x => x.getBoundingClientRect()), k = ga.sp ? 250 : 300; return { e, li, k, yp: e.top + ga.r * (ga.sp ? 3 : 2) }; }
function dougu(dt) {
  const g = kaze4Gumi(), { r, W, sp } = ga, Hc = takasaPx(), hosa = Math.min(1.5, 10 / Math.max(1, ...kaze4.su)), me = { y: 0, f: F * 2 }; let maru = 0;
  const TK = 2.03; Object.assign(B.me, { x: 0, y: TK, z: me.f * Hc / g.k, yaw: 0, f: me.f, sx: 0, sy: .5 - g.yp / Hc });
  heya([1.35, 1.32, 1.24], [2.3, 2.2, 2.0], 1); B.hikari.kageY = [0, 1]; B.hikari.kage = [.05, .045, .035, .34];
  g.li.forEach((b, i) => {
    const w = sosuu((b.width - r * (sp ? .5 : 1)) / g.k * 100) / 100, L = r * (1.35 + hosa * kaze4.su[i]) / g.k; let n = B.noren['k' + i];
    if (n && Math.abs(n.haba - w) > .001) { B.hazusu(n); n = null; }
    if (!n) { kaze4.L[i] = L; n = B.kakeru({ na: 'k' + i, mieru: false, maku: 2, haba: w, x: 0, take: L, saki: .11, takasa: TK, iro: 'ai', wa: sp ? 2 : 3, waHaba: .4, saoNobi: i ? .2 : 4, chi: .035, ny: 17, nx: 9, hida: .24, someBai: sp ? 520 : 400, x: (b.left + r * (sp ? .25 : .5) + w * g.k / 2 - W / 2) / g.k * 1, some: (c, cw, ch) => suuji(c, cw, ch, i) }); }
    kaze4.v[i] += ((L - kaze4.L[i]) * 90 - kaze4.v[i] * 15) * dt; kaze4.L[i] = Math.max(.06, kaze4.L[i] + kaze4.v[i] * dt); const t = kaze4.L[i];
    if (Math.abs(t - n.take) > .0008) { n.take = t; n.saki = Math.min(.11, t * .3); n.someru(); }
    const omoi = i === kaze4.naga && !kaze4.hiita; n.mieru = true; n.zure = 0; n.kaze += ((omoi ? 0 : .62) + (kaze4.toppu > 0 ? kaze4.toppu * 1.9 : 0) - n.kaze) * (1 - Math.exp(-dt * 5)); n.omosa += ((omoi ? 1.1 : .33) - n.omosa) * (1 - Math.exp(-dt * 6)); n.koiSa += ((omoi ? 1.12 : .72) - n.koiSa) * (1 - Math.exp(-dt * 5));
  });
  kaze4.toppu = Math.max(0, (kaze4.toppu || 0) - dt * .9);
}
function suuji(c, w, h, i) { // 日数を、布いっぱいに染め抜く
  const s = String(kaze4.su[i]), y = h * .54, H = Math.min(h * .66, w * 1.05); if (h < 40) return; const [bw] = oji(c, s, w * .5 - (H > 60 ? H * .10 : 0), y, w * .66, H);
  if (H > 60) { const S = Math.max(H * .17, 22); fonto(c, S); c.fillText(i < 3 ? '日' : '回', w * .5 - H * .10 + bw / 2 + S * .72, y + H / 2 - S * .06); }
}
// 裾をつまんで、日数を変える（マウス）
let hiku = null;
const susoPx = i => { const g = kaze4Gumi(), n = B?.noren['k' + i]; return n ? g.yp + (n.take + .06) * g.k : -1; };
function tsumamu(x, y) { const g = kaze4Gumi(); return g.li.findIndex((b, i) => x > b.left && x < b.right && Math.abs(y - susoPx(i)) < 26); }
addEventListener('pointerdown', e => { if (!B || e.pointerType !== 'mouse' || e.target.closest('a,button,input,label')) return; const i = tsumamu(e.clientX, e.clientY); if (i >= 0) { hiku = { i, y: e.clientY, su: kaze4.su[i], hosa: Math.min(1.5, 10 / Math.max(1, ...kaze4.su)) }; e.preventDefault(); } });
addEventListener('pointermove', e => {
  if (!B || e.pointerType !== 'mouse') return; if (!hiku) { Q.style.cursor = tsumamu(e.clientX, e.clientY) >= 0 ? 'ns-resize' : ''; return; }
  const su = clamp(Math.round(hiku.su + (e.clientY - hiku.y) / (ga.r * hiku.hosa)), 0, hiku.i < 3 ? 60 : 9), sa = su - kaze4.su[hiku.i]; if (!sa) return;
  if (hiku.i === 3) hi[4].value = su; else for (let j = hiku.i + 1; j < 4; j++) hi[j].value = new Date((Math.max(hizuke(hi[j].value), j === hiku.i + 1 ? hizuke(hi[hiku.i].value) : -1e9) + sa) * 864e5).toISOString().slice(0, 10);
  kazoeru();
});
addEventListener('pointerup', () => { hiku = null; });
Q.addEventListener('input', () => kazoeru()); $('.hizuke', Q).addEventListener('submit', e => e.preventDefault());
$('.hiku', Q).addEventListener('click', () => { kaze4.hiita = !kaze4.hiita; if (kaze4.hiita) kaze4.toppu = 1; kotaeru(); });
$('.utsusu', Q).addEventListener('click', async e => { // 写す
  const { su, naga } = kaze4, b = e.currentTarget, g = gen[naga], t = [...hi.map((x, i) => $(`label[for="${x.id}"]`).textContent + '　' + (i < 4 ? x.value.replaceAll('-', '/') : x.value + '回')), '', ...hitsuNa.map((n, i) => n + '　' + su[i] + (i < 3 ? '日' : '回')), ...(g ? ['', '最初に変えること', $('.saisho span', g).textContent] : [])].join('\n');
  try { await navigator.clipboard.writeText(t); b.textContent = '写しました'; } catch { const a = $('.kotae', Q), s = getSelection(), r = document.createRange(); r.selectNodeContents(a); s.removeAllRanges(); s.addRange(r); b.textContent = '選択しました。写してお使いください'; }
  setTimeout(() => { b.textContent = '写す'; }, 4000);
});

// ───────────────────────── 5. 白いのれん。御社のお名前を染める
const eShiroi = $('.shiroi'), nyuryoku = $('#namae'); let na = '', tsugi = null, somari = 1, matsu = 0;
const shiroGumi = () => { const b = eShiroi.getBoundingClientRect(), { r, sp } = ga, yp = b.top + 3 * r, h = b.height - 4 * r; return { yp, k: h / 1.55, yf: yp + h / 1.55 * 1.63, b }; };
const shiroBai = (W, mg) => Math.min(1, (W - 2 * mg) / (DAN.migi + DAN.hida)) * .88;                 // 何も書かれていないときの一文の大きさ（W＝画面の幅、mg＝余白。どちらも m）
function namae(c, w, h, m, x = 0) { // 名前を、画面のまん中に、布いっぱいに（x＝のれんのまん中の位置）
  const g = shiroGumi(), W = ga.W / g.k * m, naka = w / 2 - x * m, mg = ga.m / g.k * m; if (!na) { const b = shiroBai(W / m, mg / m); return kakidashi(c, (naka + W / 2 - mg) / m - DAN.migi * b, m, b); }
  let s = [...na.replace(/\s+/g, '')], ka = 0; const j = s.join(''); if (j.startsWith('株式会社') && s.length > 4) { ka = -1; s = s.slice(4); } else if (j.endsWith('株式会社') && s.length > 4) { ka = 1; s = s.slice(0, -4); }   // 「株式会社」は、2字ずつ2行に小さく添える
  const N = s.length, tatekumi = ga.sp && N > 2;
  if (tatekumi) { const dan = Math.ceil(N / 6), ko = Math.ceil(N / dan), S = Math.min(h * .84 / ko, (W - mg * 2) / dan * .8); for (let d = 0; d < dan; d++) tate(c, s.slice(d * ko, d * ko + ko).join(''), naka + ((dan - 1) / 2 - d) * S * 1.16 - (ka ? S * .3 : 0), h * .08, S, S); if (ka) { const q = S * .30; tate(c, '株式会社', naka + (dan / 2) * S * 1.16 + q * .3, h * .08, q, q * 1.05); } return; }
  const S = Math.min(h * .62, (W - mg * 2) / (N + (ka ? .62 : 0))), zen = S * (N + (ka ? .56 : 0)), x1 = naka - zen / 2 + (ka < 0 ? S * .56 : 0), y = h * .52; fonto(c, S); s.forEach((ch, i) => c.fillText(ch, x1 + S * (i + .5), y + S * .378));
  if (ka) { const q = S * .25, xx = ka < 0 ? x1 - S * .32 : x1 + S * N + S * .30; fonto(c, q); [['株', -.5, -.54], ['式', .5, -.54], ['会', -.5, .54], ['社', .5, .54]].forEach(([ch, a, b]) => c.fillText(ch, xx + a * q * 1.02, y + b * q * 1.05 + q * .378)); }
}
let oriru = 0;                                                                                      // 白いのれんが下りてくるまでの秒数
function contact(dt) {
  const n = no('shiro'), g = shiroGumi(), K = kamae(n, g.yp, g.yf, ga.W / 2, 1.1), h = B.hikari; n.mieru = true; heya([1.06, 1.04, .99], [1.20, 1.16, 1.08], 1); h.kageY = [.42, .5];
  oriru += dt; n.zure = 1.9 * (1 - Math.min(1, oriru / 1.3)) ** 3; miru(K);
  if (tsugi !== null) { somari -= dt / .32; if (somari <= 0) { na = tsugi; tsugi = null; somari = 0; n.someru(); matsu = .1; kaze = Math.max(kaze, 1.6); } n.koiSa = Math.max(0, somari); n.shimi = 1; }
  else { n.koiSa = 1; matsu = Math.max(0, matsu - dt); if (!matsu && somari < 1) somari = Math.min(1, somari + dt / 1.5); n.shimi = somari < 1 ? 1 - (1 - somari) ** 1.6 : 1; }
  n.kaze = .6;
}
let tomeru = 0;
const someKaeru = () => { clearTimeout(tomeru); tomeru = setTimeout(() => { const v = nyuryoku.value.trim(); if (v !== (tsugi ?? na)) { if (B) document.fonts.load(`900 100px ${MIN}`, v || '守').catch(() => {}).then(() => { tsugi = v; }); else na = v; } }, 620); };
nyuryoku.addEventListener('input', e => { if (!e.isComposing) someKaeru(); }); nyuryoku.addEventListener('compositionend', someKaeru); $('.onsha').addEventListener('submit', e => { e.preventDefault(); nyuryoku.blur(); });

// ───────────────────────── 場面を選ぶ
const BA = [ // naga＝貼りつく長さ、yoru＝上の帯を白い字にする間、owari＝どこまで受け持つか
  { e: $('#top'), naga: 2.6, yoru: [-9, 1.1], f: top, moji: topMoji },
  gyomu('kessan', tate2, { hi: [[1.25, 1.22, 1.14], [1.7, 1.62, 1.46]], hairu(n, K, q) { n.zure = 2.3 * (1 - nm(-.2, .3, q)) ** 1.5; } }),                                          // 竿ごと、下りてくる
  gyomu('tousei', tate3, { haba: .3, kagami: .3, hi: [[1.5, 1.47, 1.38], [2.9, 2.8, 2.5]], hairu(n, K, q) { const t = nm(-.2, .42, q); K.sx += 1.15 * (1 - t) ** 2; n.kaze = mix(4.6, .13, nm(.10, .50, q)); } }),   // 風に流されてきて、風がやむと字がそろう
  gyomu('joujou', tate4, { yoru: [.12, 1.12], haba: .6, mae: 2.3, hi: [[.13, .12, .12], [3.7, 3.3, 2.9]], hairu(n, K, q) { n.zure = 2.7 * (1 - nm(-.35, .3, q)); n.yoru = .94 * nm(1.3, .8, q); } }),              // 幕が降りて、画面をおおう
  { e: $('#auditor'), naga: 1.5, yoru: [.0, 9], owari: 0, f: auditor, moji: auditorMoji },
];
let sq = null, imaBa = null, maeY = 0;
function susumeru(dt) {
  const y = scrollY, { V, H } = ga; let ba = null, q = 0;
  for (const b of BA) { const t = b.e.getBoundingClientRect(), mi = t.top < V && t.bottom > 0; if (mi || b.mi !== false) b.moji(-t.top / H); b.mi = mi; if (t.top <= V * .5 && t.bottom > V * (b.owari ?? .5)) { ba = b; q = -t.top / H; } }
  const v = Math.abs(y - maeY) / Math.max(dt, .004) / V; maeY = y; kaze = Math.max(kaze * Math.exp(-dt * 1.7), Math.min(v * .5, 1.5));
  if (ba !== imaBa) { sq = q; imaBa = ba; maeZ = null; } sq = Math.abs(q - sq) > 1.2 ? q : sq + (q - sq) * (1 - Math.exp(-dt * 11)); if (Math.abs(q - sq) < 1e-4) sq = q;
  for (const n of B.narabi) n.mieru = false; B.karada.on = 0; Object.assign(B.hikari, { akari: 1, yoru: 0, nijimi: .25, kiwa: 2.6, boke: .16, kageY: [.42, .55], kage: [0, 0, .05, 0], tsuya: 1.2, Loku: [.42, .707, -.707] }); heya([1, 1, 1], [1, 1, 1], 1);
  const c = eShiroi.getBoundingClientRect(), t = yottsu.getBoundingClientRect(), naka = r => r.top < V && r.bottom > 0;
  D.classList.toggle('oku', !ba); if (ba || !naka(c)) oriru = 0;
  if (ba) ba.f(sq, dt); else if (naka(c)) contact(dt); else if (naka(t)) dougu(dt); else kabe(dt);
  for (const n of B.narabi) n.kaze += kaze * (/^k\d/.test(n.na) ? (n.na === 'k' + kaze4.naga && !kaze4.hiita ? 0 : .12) : .8);
  const k = $('.kami'); k.classList.toggle('yoru', !!(ba?.yoru && sq > ba.yoru[0] && sq < ba.yoru[1])); k.classList.toggle('kabe-ue', !(ba && q >= -.02 && q <= ba.naga));
  $('.toguchi').classList.toggle('shimau', $('.tobira').getBoundingClientRect().top < V);
}

// ───────────────────────── 押す・送る
let aruki = null;                                                                                    // 目あての場所まで、歩く速さで送る
function yuku(y, byou) { aruki = { y0: scrollY, y1: y, t: 0, T: byou }; }
const tomaru = () => { aruki = null; };
for (const k of ['wheel', 'touchstart', 'keydown']) addEventListener(k, tomaru, { passive: true });
const basho = e => e.getBoundingClientRect().top + scrollY;
function osu(e) {
  const a = e.target.closest('a[href^="#"]'); if (!a || !B || e.metaKey || e.ctrlKey) return; const s = $(a.getAttribute('href')); if (!s || a.classList.contains('skip')) return; e.preventDefault();
  if (s.id === 'works') yuku(basho($('#kessan')) + ga.H * .5, 5.2); else if (s.id === 'top') yuku(0, 1.4); else { scrollTo({ top: basho(s), behavior: 'instant' }); }
  s.tabIndex = -1; s.focus({ preventScroll: true });
}
document.addEventListener('click', osu);
const menyu = $('.hiraku'), ichiran = $('#ichiran');
const hiraku = v => { ichiran.classList.toggle('aita', v); menyu.setAttribute('aria-expanded', v); menyu.textContent = v ? '閉じる' : 'メニュー'; $('.kami').classList.toggle('hiraita', v); };
menyu.addEventListener('click', () => hiraku(!ichiran.classList.contains('aita')));
addEventListener('keydown', e => { if (e.key === 'Escape' && ichiran.classList.contains('aita')) { hiraku(false); menyu.focus(); } if (e.key === 'Tab') D.classList.add('kagi'); });
ichiran.addEventListener('focusout', e => { if (e.relatedTarget && !$('.kami nav').contains(e.relatedTarget)) hiraku(false); });
addEventListener('focusin', e => { // キーで進んだとき、その文字が読める所まで送る
  const b = B && D.classList.contains('kagi') && BA.find(b => b.e.contains(e.target)); if (!b || e.target === b.e) return; const q = b.e.id === 'top' ? 0 : b.e.id === 'auditor' ? 1.1 : 1.9;
  if (Math.abs(-b.e.getBoundingClientRect().top / ga.H - q) > .3) scrollTo({ top: basho(b.e) + q * ga.H, behavior: 'instant' });
});

// ───────────────────────── 1本のループ
let mae = 0, oso = 0, kazu = 0, dan = 0;                                                            // 描くのが追いつかない機械では、細かさを下げる
function hakaruHayasa(ms) { if (kaimaku < 1) return; kazu++; if (ms > 30) oso++; if (ms > 140 ? kazu >= 3 : kazu >= 36) { if (oso * 2 > kazu && dan < 3) { dan = ms > 140 ? 3 : dan + 1; B.sage([1, .72, .5, .34][dan]); } oso = kazu = 0; } }
function koma(dt, kaku = true) {
  if (aruki) { const a = aruki; a.t = Math.min(a.T, a.t + dt); const p = a.t / a.T; scrollTo({ top: a.y0 + (a.y1 - a.y0) * (p * p * p * (p * (p * 6 - 15) + 10)), behavior: 'instant' }); if (p >= 1) aruki = null; }
  kaimaku += dt; susumeru(dt); B.tick(dt, kaku);
}
function mawasu(t) { requestAnimationFrame(mawasu); if (window.__manual || document.hidden || !B) { mae = t; return; } hakaruHayasa(t - mae); const dt = clamp((t - mae) / 1000, .001, .05); mae = t; koma(dt); }

// 動きを減らす設定のとき：のれんを1枚ずつ描いて、止まった絵として置く
async function tomatta() {
  const c = document.createElement('canvas'); let b = null; try { b = nuno(c, { bai: 1.5, nokosu: true }); } catch { return; } if (!b) return;
  B = b; D.classList.add('tomari'); hakaru(); const V = ga.V;
  const hako = document.createElement('div'); hako.style.cssText = `position:fixed;left:-9999px;top:0;width:${ga.W}px;height:${V}px`; c.style.cssText = 'width:100%;height:100%'; hako.append(c); document.body.append(hako); B.resize();
  const toru = (doko, mae, y0, y1, kaku) => { // 画面の y0〜y1（行）を切り取って、doko の前に置く
    for (const n of B.narabi) n.mieru = false; Object.assign(B.hikari, { akari: 1, yoru: 0, nijimi: .25, kageY: [.42, .55], kage: [0, 0, .05, 0] }); B.karada.on = 0; kaku(); for (let i = 0; i < 90; i++) B.tick(1 / 60, false); B.tick(1 / 60);
    const s = c.width / ga.W, h = (y1 - y0) * ga.r, e = Object.assign(document.createElement('canvas'), { className: 'e', width: c.width, height: Math.round(h * s) }); e.style.aspectRatio = `${ga.W} / ${h}`; e.setAttribute('aria-hidden', 'true'); e.getContext('2d').drawImage(c, 0, -y0 * ga.r * s); mae ? doko.insertBefore(e, mae) : doko.append(e);
  };
  kaimaku = 9; const G = ga.gyo; toru($('#top .tome'), $('.doma'), 0, G - (ga.sp ? 7 : 5), () => top(0, .016));
  for (const [i, y0, y1] of [[1, 1, G - (ga.sp ? 8 : 0)], [2, 2, G - 6], [3, 0, G - 9]]) toru(BA[i].e, $('.tome', BA[i].e), y0, y1, () => { BA[i].f(.5, .016); });
  toru($('#auditor'), $('#auditor .tome'), 4, G, () => auditor(1.2, .016)); const sh = eShiroi; sh.style.height = ga.r * 14 + 'px';
  const shiroE = () => { $('.e', sh)?.remove(); const b0 = sh.getBoundingClientRect(); for (const n of [...B.narabi]) if (n.na === 'shiro') B.hazusu(n); const mg = eShiroi.getBoundingClientRect; eShiroi.getBoundingClientRect = () => ({ top: 0, height: ga.r * 14, bottom: ga.r * 14 }); toru(sh, null, 1, 14, () => { somari = 1; oriru = 9; contact(.016); }); delete eShiroi.getBoundingClientRect; };
  shiroE(); nyuryoku.addEventListener('change', () => { na = nyuryoku.value.trim(); shiroE(); });
  $$('.shimau, .shimi').forEach(e => e.classList.remove('shimau', 'shimi')); $$('main [style]').forEach(e => { e.style.opacity = ''; });
}

async function start(j) {
  if (Array.isArray(j?.hi)) { hi.forEach((e, i) => { if (j.hi[i]) e.value = j.hi[i]; }); } if (j?.na) { nyuryoku.value = j.na; na = j.na; }
  hakaru(); kazoeru(false);
  addEventListener('resize', () => { const { W, V } = ga; hakaru(); if (B && (W !== ga.W || Math.abs(V - ga.V) > 1)) { B.resize(); if (W !== ga.W || Math.abs(V - ga.V) > 140) for (const n of [...B.narabi]) B.hazusu(n); } });
  if (D.classList.contains('ugoku')) {
    await document.fonts.load(`900 100px ${MIN}`, '佐藤健司公認会計士事務所がいれば、のれんを守る。決算統制上場0123456789日回').catch(() => {});
    try { B = nuno($('#nuno'), { bai: 1.5 }); } catch (e) { console.warn(e); }
    if (!B) D.classList.remove('ugoku');
    else {
      koma(1 / 60, false); for (let i = 0; i < 100; i++) B.tick(1 / 60, false); kaimaku = 0; koma(1 / 60); D.classList.add('hajimari');
      const te = (e, o) => { const t = B.canvas.getBoundingClientRect(); B.te(e.clientX - t.left, e.clientY - t.top, o); }, p = { passive: true };
      addEventListener('pointermove', e => te(e, e.buttons > 0), p); addEventListener('pointerdown', e => te(e, true), p); addEventListener('pointercancel', () => B.te(null), p); addEventListener('pointerup', e => (e.pointerType === 'mouse' ? te(e, false) : B.te(null)), p); D.addEventListener('pointerleave', () => B.te(null));
      requestAnimationFrame(t => { mae = t; requestAnimationFrame(mawasu); });
    }
  }
  else { await document.fonts.load(`900 100px ${MIN}`, '佐藤健司公認会計士事務所がいれば、のれんを守る。決算統制上場').catch(() => {}); if (SHIZUKA && window.WebGL2RenderingContext) await tomatta(); }
  window.__tick = (dt = 1 / 60, n = 1) => { if (D.classList.contains('ugoku')) for (let i = 0; i < n; i++) koma(dt, i === n - 1); }; window.__B = B; window.__ready = true;
}
window.claude?.hot?.snapshot?.(() => ({ hi: hi.map(e => e.value), na: nyuryoku.value }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
