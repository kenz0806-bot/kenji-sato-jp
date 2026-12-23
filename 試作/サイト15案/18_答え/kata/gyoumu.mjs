// 業務の側20ページの版面。最初の画面の絵・節の見せ方・道具を、1枚ずつ決める。
// 並び：①最初の画面の絵（ATAMA） ②道具と「会議で答える3行」（DOUGU・san） ③節の見せ方（buhin・setsu） ④ページの組み立て（page）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buhinKyotsu, setsu as setsu0, toi, kotae, dai1, seki, urushi, e, wa, mokuji, owari, maegaki, iki, shimekukuri, toikake, URUSHI_NASHI } from './bubun.mjs';
import * as KOTOBA from './kotoba.mjs';

export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
const L = x => x || [];
// 題のそばに添える1行（設計書の確定版）。kotoba.mjs に soe が入ったら、そちらを使う
const SOE = { 'closing-improvement': '答えは、3行にしておく。', 'jsox-ipo': '不備には、直し方まで答える。', 'ipo-preparation': '「足りるのか」から、話を始める。', contact: '質問になっていなくても、どうぞ。', about: '「わからない」と言える相手。', ...(KOTOBA.soe || {}) };

// ════ ① 最初の画面の絵 ════
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const moji = s => String(s ?? '').replace(/<[^>]+>/g, '');

// ── 正本の文を、頭の数文字で引く。正本が変われば、ここも変わる。見つからなければ、書き出しを止める ─────────
const SHOUHON = path.join(DIR, '..', '共通', 'naiyou', 'pages'), shouhon = {};
const zenbun = n => shouhon[n] || (shouhon[n] = (() => { const o = []; (function w(x) { if (typeof x === 'string') o.push(moji(x)); else if (x && typeof x === 'object') Object.values(x).forEach(w); })(JSON.parse(fs.readFileSync(path.join(SHOUHON, n + '.json'), 'utf8'))); return o; })());
const hiku = (n, a, z = '。') => { for (const s of zenbun(n)) { const i = s.indexOf(a), j = i < 0 ? -1 : s.indexOf(z, i + Math.max(0, a.length - z.length)); if (j >= 0) return s.slice(i, j + z.length); } throw new Error(`正本に無い：${n}「${a}…${z}」`); };
const kugiru = (s, Z) => { let o = '', i = 0; for (const z of Z) { const j = s.indexOf(z, i) + z.length; o += `<span class="nb">${s.slice(i, j)}</span>`; i = j; } return o; };      // 折れてよい所で、文節に包む

// ── 黒い物の連番の、好きな1コマ（t：0＝「？」、1＝「。」）。動きの絵と同じファイルなので、通信は増えない ─────
const oku = {}; const okisa = n => oku[n] || (oku[n] = (() => { try { const b = fs.readFileSync(path.join(DIR, 'img', `ren-${n}.avif`)), i = b.indexOf('ispe'); return { w: b.readUInt32BE(i + 8), h: b.readUInt32BE(i + 12) }; } catch { return { w: 2304, h: 1600 }; } })());
const koma = (p, t, c = '', z = '') => { const o = okisa(e(p)), X = 8, Y = Math.max(1, Math.round(o.h / 400)), n = Math.round(t * (X * Y - 1)), x = n % X, y = Math.floor(n / X); return `<i class="koma${c ? ' ' + c : ''}" aria-hidden="true" style="background-image:url(img/ren-${e(p)}.avif);background-size:${X * 100}% ${Y * 100}%;background-position:${(x / (X - 1) * 100).toFixed(3)}% ${Y > 1 ? (y / (Y - 1) * 100).toFixed(3) : 0}%${z ? ';' + z : ''}"></i>`; };
const hira = (p, c = '') => `<img class="g-hira${c ? ' ' + c : ''}" src="img/wa-${p.shurui}-s.avif" alt="" width="120" height="120" decoding="async">`;      // 小さな「。」
const maruSeki = p => `<span class="g-seki">${seki(p, true)}</span>`;
const blk = (p, f) => { for (const s of p.sections) for (const b of s.blocks) if (f(b, s)) return b; return null; };
const sen = (d, c = '', vb = '0 0 1000 1000') => `<svg class="g-sen${c ? ' ' + c : ''}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${d}</svg>`;
const f1 = x => +x.toFixed(1);

// ── 支流が合わさる線。太さの2乗の和が、合わさる前と後で変わらない ─────────────────
const gouryuu = (X, Y, Z) => {                                                                   // X：8つの源の横、Y：源の高さ、Z：合わさる高さ3段と、終わり
  let P = X.map((x, i) => ({ x, y: Y[i], w: 1.5, n: 1 })), o = '';
  for (let s = 0; s < 3; s++) {
    const Q = []; for (let i = 0; i < P.length; i += 2) { const a = P[i], b = P[i + 1], x = (a.x * a.n + b.x * b.n) / (a.n + b.n) + (s < 2 ? (i % 4 ? 14 : -14) : 0), y = Z[s] + (i % 4 ? 26 : 0); for (const c of [a, b]) { const h = (y - c.y) * .62; o += `<path style="stroke-width:${c.w.toFixed(2)}" d="M${f1(c.x)} ${f1(c.y)}C${f1(c.x)} ${f1(c.y + h)} ${f1(x)} ${f1(y - h)} ${f1(x)} ${f1(y)}"/>`; } Q.push({ x, y, w: Math.hypot(a.w, b.w), n: a.n + b.n }); }
    P = Q;
  }
  const z = P[0]; return `${o}<path style="stroke-width:${z.w.toFixed(2)}" d="M${f1(z.x)} ${f1(z.y)}C${f1(z.x)} ${f1(z.y + 60)} ${Z[4]} ${f1(Z[3] - 90)} ${Z[4]} ${Z[3]}"/>`;
};

// ── 全国の市の、ほんとうの緯度と経度。京都からの近さの順に灯る ─────────────────────
const MACHI = '43.06,141.35 41.77,140.73 43.77,142.37 45.42,141.67 42.98,144.38 42.92,143.20 44.02,144.27 43.33,145.58 42.32,140.97 43.94,141.64 43.19,141.0 44.35,143.35 40.82,140.74 40.51,141.49 41.29,141.18 41.45,140.86 40.60,140.46 39.70,141.15 39.64,141.96 38.91,141.57 38.27,140.87 39.72,140.10 40.21,140.03 38.24,140.36 38.91,139.84 37.75,140.47 37.05,140.89 37.49,139.93 36.34,140.45 36.57,139.88 36.39,139.06 35.86,139.65 35.61,140.12 35.73,140.83 34.98,139.87 35.69,139.69 35.45,139.64 37.90,139.02 38.02,138.37 37.15,138.24 36.70,137.21 36.59,136.63 37.39,136.90 36.07,136.22 35.65,136.06 35.66,138.57 36.65,138.18 36.24,137.97 35.51,137.82 36.15,137.25 35.39,136.72 34.98,138.38 34.71,137.73 34.68,138.95 35.18,136.91 34.77,137.39 34.73,136.51 34.07,136.19 33.73,135.99 33.47,135.78 35.00,135.87 35.47,135.39 35.54,134.82 34.69,135.52 34.69,135.18 34.82,134.69 34.69,135.83 34.23,135.17 33.73,135.38 35.50,134.24 35.47,133.05 35.43,133.33 34.90,132.08 34.66,133.93 34.40,132.46 34.49,133.36 34.19,131.47 33.96,130.94 34.41,131.40 34.07,134.56 34.34,134.04 33.29,134.15 33.84,132.77 33.22,132.56 33.56,133.53 32.78,132.96 33.61,130.42 33.25,130.30 34.20,129.29 32.74,129.87 33.18,129.72 32.70,128.84 32.79,130.74 33.24,131.61 32.58,131.66 31.91,131.42 31.56,130.56 31.38,130.85 30.39,130.53 28.38,129.49 26.21,127.68 26.59,127.98 24.80,125.28 24.34,124.16'.split(' ').map(s => s.split(',').map(Number));
const KYOTO = [35.012, 135.768], RK = Math.cos(35.2 * Math.PI / 180), RAD = Math.PI / 180, ANA = 74;                 // ANA：輪の穴の半径（km）
const kyori = (b, l) => 2 * 6371 * Math.asin(Math.sqrt(Math.sin((b - KYOTO[0]) * RAD / 2) ** 2 + Math.cos(b * RAD) * Math.cos(KYOTO[0] * RAD) * Math.sin((l - KYOTO[1]) * RAD / 2) ** 2));
const chizu = () => {
  const x = l => (l - 123.6) * RK * 40, y = b => (45.9 - b) * 40, W = 730, T = 872, D = MACHI.map(([b, l]) => ({ b, l, d: kyori(b, l) }));
  return { x: x(KYOTO[1]) / W * 100, y: y(KYOTO[0]) / T * 100, tx: x(139.69) / W * 100, ty: y(35.69) / T * 100, svg: `<svg class="g-machi" viewBox="0 0 ${W} ${T}" aria-hidden="true" focusable="false">${D.filter(m => m.d > 6 && !(m.d > ANA && m.d < ANA / .603)).map(m => `<circle cx="${f1(x(m.l))}" cy="${f1(y(m.b))}" r="3.4" style="--d:${Math.round(m.d / 1.7)}ms"/>`).join('')}</svg>` };
};
// 京都から大阪まで。川の流れに沿う、ほんとうの位置の線
const KAWA = [[35.0116, 135.7681], [34.962, 135.7205], [34.887, 135.678], [34.814, 135.642], [34.757, 135.568], [34.6863, 135.52]];
const kawa = () => { const P = KAWA.map(([b, l]) => [(l - 135.52) / .2481 * 1000, (35.0116 - b) / .3253 * 1000]); let d = `M${f1(P[0][0])} ${f1(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], z = P[i + 2] || c; d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (z[0] - b[0]) / 6)} ${f1(c[1] - (z[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`; } return d; };

// 残す数字と、外す数字。同じ大きさの点のならびから、3つだけが残る
const hyou = () => { const W = 18, T = 13; let o = ''; for (let j = 0; j < T; j++) for (let i = 0; i < W; i++) if (Math.hypot(i - 7, j - 8) > 2.01) o += `M${i * 44 + 22 - 5} ${j * 44 + 22}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`; return `<svg class="g-ten" viewBox="0 0 ${W * 44} ${T * 44}" aria-hidden="true" focusable="false"><path class="g-ten-koi" d="${o}"/><path class="g-ten-usui" d="${o}"/></svg>`; };

const iku = (H, ...A) => `<p class="g-iku">${A.map(([h, t, c]) => `<a href="${h}"${/\.html/.test(h) ? ` data-p="${h.replace(/\.html.*$/, '')}"` : ''}${c ? ` class="${c}"` : ''}>${t}</a>`).join('')}</p>`;

const ATAMA = {
  // 4つの困りごとから引く、1枚の表
  services: (p, H) => { const b = blk(p, x => x.type === 'compare' && x.role === 'join'); return { zu: `<ol class="g-yon">${b.items.map(i => `<li><a${H.at({ href: i.href, 'aria-label': i.label })}><strong class="k-dai">${i.title}</strong><span class="g-yon-3">${i.cols.map(c => `<span><small>${c.k}</small><span>${H.nb(c.v)}</span></span>`).join('')}</span></a></li>`).join('')}</ol>` }; },

  // 1つの集計表から、3つの書類へ。上流に元帳
  'closing-improvement': p => ({ alt: '元帳から集計表へ、集計表から、決算短信、計算書類、有価証券報告書へ。', seki: 'zu', c: 'g-ana', zu: `${sen('<path d="M0 560H500"/>', 'g-kyuu g-pc')}${sen('<path d="M500 560C610 560 590 300 730 300H1000"/><path d="M500 560H1000"/><path d="M500 560C610 560 590 820 730 820H1000"/>', 'g-eda g-pc')}${sen('<path d="M0 0" /><path d="M170 0V330"/><path d="M170 330C170 520 300 420 430 420M170 330C170 700 300 640 430 640M170 330C170 900 300 860 430 860"/>', 'g-eda g-sp')}<p class="g-f g-moto">元帳</p><p class="g-f g-shuu">集計表</p><p class="g-f g-s1">決算短信</p><p class="g-f g-s2">計算書類</p><p class="g-f g-s3">有価証券報告書</p>${maruSeki(p)}`, shita: iku(0, ['contact.html#ask-close-schedule', '決算の日程を相談する'], ['sample-closing.html', '決算スケジュール表の見本']) }),

  // 「？」が「。」になるまでの6つの姿が、そのまま6つの段階
  'jsox-ipo': (p, H) => { const b = blk(p, x => x.type === 'steps' && x.role === 'dankai'), n = b.items.length; return { seki: 'zu', u: false, zu: `<ol class="g-j6">${b.items.map((i, k) => `<li style="--n:${k}"><a href="#${i.id}"><span class="g-j-wa">${k < n - 1 ? koma(p, k / (n - 1), k ? '' : 'g-j-0') : maruSeki(p)}${k ? '' : urushi(p)}</span><strong class="g-j-na">${H.nb(i.title)}</strong><span class="g-j-toi">${H.nb(i.sub)}</span></a></li>`).join('')}</ol>`, shita: '' }; },

  // 申請する期から左へさかのぼる4つの期。1つさかのぼるごとに、√2分の1
  'ipo-preparation': p => ({ alt: 'N-3期、N-2期、N-1期、N期。監査証明が必要なのは、N-2期とN-1期です。', seki: 'zu', u: false, zu: `<ol class="g-ki">${[['N-3期', '課題と工程表'], ['N-2期', '会計処理の判断と根拠'], ['N-1期', '決めた手順で、運用する'], ['N期', '審査への回答案']].map(([a, t], k) => `<li data-k="${k}"><span class="g-ki-wa">${k === 3 ? maruSeki(p) + urushi(p) : ''}</span><strong class="g-ki-na">${a}</strong><span class="g-ki-soe">${t}</span></li>`).join('')}</ol><p class="g-ki-kukuri"><span>監査証明が必要な2期</span></p>`, shita: iku(0, ['contact.html#ask-ipo-2', 'いまの体制で何が足りないか相談する'], ['ipo-audit-prep.html', '監査を受ける前に']) }),

  // 子会社の報告が、1本に合わさる
  'consolidated-closing': p => { const X = [470, 548, 620, 690, 762, 832, 900, 962], Y = [190, 150, 225, 165, 240, 180, 215, 260]; return { alt: '子会社の報告が、同じ様式にそろい、連結の仕訳へまとまる。', seki: 'zu', c: 'g-ana', zu: `${sen(gouryuu(X, Y, [400, 520, 640, 800, 700]), 'g-kawa g-pc')}${sen(gouryuu([60, 190, 320, 440, 560, 690, 810, 940], [130, 95, 160, 110, 175, 120, 150, 185], [370, 505, 630, 820, 500]), 'g-kawa g-sp')}${X.map((x, i) => `<span class="g-minamoto g-pc" style="left:${x / 10}%;top:${Y[i] / 10}%">${hira(p)}</span>`).join('')}<p class="g-f g-ko-na">子会社の報告</p><p class="g-f g-mannaka">同じ様式</p><p class="g-f g-oya">連結の仕訳</p>${maruSeki(p)}`, shita: iku(0, ['contact.html#ask-group', '連結決算について相談する'], ['intercompany-balances.html', '残高照合の進め方']) }; },

  // 貴社のすることと、当事務所のすること。2つの弧が、1つの輪になる
  'internal-audit': p => ({ seki: 'zu', alt: '当事務所は、監査する部門・業務と時期を提案し、資料を読み、担当者に尋ね、業務を観察し、結果と根拠を報告書にまとめます。貴社は、年間の監査計画を承認し、担当部門で事実関係を確かめ、改善の方法を決め、実行します。', zu: `<svg class="g-wamoji" viewBox="0 0 640 640" aria-hidden="true" focusable="false"><defs><path id="g-ue" d="M44 332A276 276 0 0 1 596 332"/><path id="g-shita" d="M26 352A294 294 0 0 0 614 352"/></defs><g><text class="g-w-ue"><textPath href="#g-ue" startOffset="23" textLength="820" lengthAdjust="spacing">時期を提案する。担当者に尋ね、業務を観察する。報告書にまとめる。</textPath></text><text class="g-w-shita"><textPath href="#g-shita" startOffset="26" textLength="872" lengthAdjust="spacing">計画を承認する。事実関係を確かめる。改善の方法を決め、実行する。</textPath></text></g></svg><p class="g-f g-w1 g-ato-de">当事務所</p><p class="g-f g-w2 g-ato-de">貴社</p>${maruSeki(p)}`, shita: iku(0, ['contact.html#ask-iaudit-3', '社内と外部の分担を相談する'], ['jsox-ipo.html', '内部統制・J-SOX']) }),

  // 科目の名前だけでは、分からない
  'lease-accounting': p => ({ zu: `<ul class="g-kamoku">${['賃借料', '地代家賃', 'リース料'].map(t => `<li>${t}</li>`).join('')}${['業務委託費', '保管料', '運賃'].map((t, k) => `<li data-toi-aru>${t}${koma(p, 0, 'g-k-toi')}</li>`).join('')}</ul>`, aida: `<p class="g-itsu"><strong>2027年4月1日</strong><span>${hiku('lease-accounting', '以後に始まる年度から原則', '適用')}です。</span></p>`, shita: iku(0, ['contact.html#ask-lease-1', 'どの契約が当たるか相談する'], ['accounting-changes-2027.html#s6', '期首までの準備']) }),

  // ならんだ数字から、決められる数字だけが残る
  'outside-cfo': p => ({ mae: 1, alt: 'たくさんの数字から、前月との差、前年との差、予算との差とその理由を残す。', seki: 'zu', zu: `<div class="g-tenba">${hyou()}<span class="g-t1">${hira(p)}</span><span class="g-t2">${hira(p)}</span>${maruSeki(p)}<p class="g-f g-tn1">前月との差</p><p class="g-f g-tn2">前年との差</p><p class="g-f g-tn3">予算との差と、<span class="nb">その理由</span></p></div>`, shita: iku(0, ['contact.html#ask-cfo', '社外CFOについて相談する'], ['close-faster.html#s1', '決算早期化の進め方']) }),

  // 静かに、最初の3つ。閉じた輪は確かめたこと、開いた輪はまだのこと
  'fraud-investigation': (p, H) => { const t = blk(p, x => x.type === 'table'); return { zu: `<ol class="g-hajime">${t.rows.map(r => `<li><a href="#first-response"><strong>${moji(r[0].html)}</strong><span><small>避けること</small>${H.nb(moji(r[2].html).split('。')[0] + '。')}</span></a></li>`).join('')}</ol>`, aida: `<p class="g-futatsu" aria-hidden="true"><span>${[1, 2, 3].map(() => hira(p)).join('')}</span><span>${[70, 58, 64, 52].map(w => wa(w)).join('')}</span></p>`, shita: iku(0, ['contact.html#ask-fraud', '疑いの段階で相談する'], ['online.html#fraud-online', '離れた場所の会社の場合']) }; },

  // 手続と結果までが報告書。結論の輪は、報告書を利用する方のために、空けてある
  aup: (p, H) => ({ mae: 1, q: toi(p, H).replace(/<span class="vh">.<\/span>/, ''), alt: '手続と結果までが、報告書。結論は、その先に。', seki: 'zu', zu: `<svg class="g-ketsuron" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><circle cx="100" cy="100" r="99.200" pathLength="100"/></svg><span class="g-tetsu">${hira(p)}</span><p class="g-f g-a1">手続</p><p class="g-f g-a2">結果</p><p class="g-f g-a3">結論</p>${maruSeki(p)}`, shita: iku(0, ['contact.html#ask-aup', '手続について相談する'], ['internal-audit.html#audit-difference', '内部監査・J-SOXとの違い']) }),

  // 同じ形がどこまでも続く列と、人が手を止めて確かめる1つ
  ai: p => ({ mae: 1, alt: '繰り返し行う定型作業は、AIやITに任せる。資料にないことの確認や判断は、人が担う。', seki: 'zu', zu: `<div class="g-retsu"><svg width="100%" height="100%" aria-hidden="true" focusable="false"><defs><pattern id="g-onaji" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="14.500"/></pattern></defs><rect width="100%" height="44" fill="url(#g-onaji)"/></svg></div><p class="g-f g-ki1">AIやITに任せる<small>繰り返し行う定型作業</small></p><p class="g-f g-hi1">人が担う<small>資料にないことの確認や判断</small></p>${maruSeki(p)}`, shita: iku(0, ['contact.html#ask-ai-1', '任せる作業について相談する'], ['intercompany-balances.html#s2', '残高照合の進め方']) }),

  // ほんとうの緯度と経度で置いた、全国の市。京都だけが黒い輪
  online: p => { const c = chizu(); return { alt: '全国の市を点で置いた図。京都市の事務所から、近い順に灯る。', seki: 'zu', zu: `<div class="g-chizu" style="--kx:${f1(c.x)}%;--ky:${f1(c.y)}%;--tx:${f1(c.tx)}%;--ty:${f1(c.ty)}%">${c.svg}<p class="g-f g-kyoto">京都市の事務所</p><p class="g-f g-tokyo">東京</p>${maruSeki(p)}</div>`, shita: iku(0, ['contact.html#ask-online', '分け方を相談する'], ['services.html#fees', 'ご依頼の流れ']) }; },
  // 京都から大阪まで、「。」が動いて着く
  osaka: p => ({ alt: '京都市の事務所から、大阪府の会社へ。', seki: 'zu', c: 'g-ana', zu: `<div class="g-kawa2"><svg class="g-sen" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${kawa()}"/></svg><p class="g-f g-kyoto">京都市の事務所</p><p class="g-f g-osaka">大阪府の会社</p>${maruSeki(p)}</div>`, shita: iku(0, ['contact.html#ask-osaka', '大阪府内への訪問について相談する'], ['online.html', '全国の会社へのご支援']) }),

  // 写真と、2つの文
  about: (p, H) => { const i = blk(p, x => x.type === 'person').img; return { a: `<span class="bun">${kugiru(hiku('about', 'バックオフィスは、'), ['は、', '単なる', 'では', '。'])}</span> <span class="bun">${kugiru(hiku('about', '高く跳ぶための'), ['ための', '。'])}</span>`, zu: `<div class="g-shashin">${H.gazou(i)}</div>${sen('<path class="g-ami" d="M0 20H1000"/>', '', '0 0 1000 200')}`, shita: iku(H, ['office.html', '事務所案内'], ['contact.html#form', '相談する']) }; },
  // 1枚の書類
  office: (p, H) => ({ a: kotae(p, H, seki(p, true)).replace('<span class="vh">。</span>', '<span class="g-ku">。</span>'), shita: '' }),
  profile: (p, H) => { const i = H.P.about.sections.flatMap(s => s.blocks).find(b => b.type === 'person').img; return { zu: `<div class="g-shashin">${H.gazou(i)}</div>` }; },
  // 資格と経歴を、数のまま大きく
  candidate: () => ({ zu: '<dl class="g-suu"><div><dt>公認会計士 登録番号</dt><dd>40449</dd></div><div><dt>PwC Japan有限責任監査法人</dt><dd>約9年</dd></div><div><dt>現場責任者</dt><dd>統括主査</dd></div></dl>' }),
  // 縦に組んだ1文
  auditor: (p, H) => { const b = p.hero.lead.find(x => x.role === 'state'); const G = p.hensyu.shuyaku.replace(/。$/, '').split(/(?<=、)/); return { lead: '', a: G.map((g, k) => `<span class="g-gyou">${g}${k === G.length - 1 ? `<span class="vh">。</span>${seki(p, true)}` : ''}</span>`).join(''), saki: `<p class="g-tate-lead">${p.hero.lead.find(x => x.role === 'lead').html}</p>`, zu: `<p class="g-tate-soe r-state">${H.dai(b.html, b.kire)}</p>`, shita: `${iku(H, ['outside-auditor.html', '就任のご相談'], ['candidate.html', '候補者プロフィール'])}` }; },
  // 就任までの一本道。まん中の「。」までが一緒に確かめる所、その先は会社の手続
  'outside-auditor': p => ({ alt: 'ご相談、事項を確かめる、可否をお答えする、までを一緒に確かめる。選任議案への同意、株主総会の決議、就任の承諾、変更の登記は、貴社が進める。', seki: 'zu', c: 'g-ana', zu: `<ol class="g-michi">${[['ご相談'], ['事項を確かめる'], ['可否をお答えする', 1], ['選任議案への同意'], ['株主総会の決議'], ['就任の承諾'], ['変更の登記']].map(([t, s], k) => `<li data-gawa="${k < 3 ? 'issho' : 'kisha'}"${s ? ' data-s' : ''}>${s ? maruSeki(p) : wa(100)}<span>${t}</span></li>`).join('')}</ol><p class="g-f g-m1">一緒に確かめる</p><p class="g-f g-m2">貴社が進める</p>`, shita: iku(0, ['contact.html#ask-auditor', '就任について相談する'], ['candidate.html', '候補者の略歴']) }),
  contact: () => ({}),
};

// ── 図の置きかえ ───────────────────────────────
ATAMA.zu = (b, H, p) => {
  if (b.moto === 'venn') return `<figure class="b-zu g-kasanari" aria-label="${H.attr(b.alt)}"><svg viewBox="0 0 760 420" aria-hidden="true" focusable="false"><defs><clipPath id="g-hidari"><circle cx="280" cy="210" r="196"/></clipPath></defs><circle class="g-men" cx="480" cy="210" r="196" clip-path="url(#g-hidari)"/><circle class="g-wa1" cx="280" cy="210" r="196"/><circle class="g-wa1" cx="480" cy="210" r="196"/></svg><p class="g-f g-v1"><span class="nb">構造を</span><span class="nb">見つける</span></p><p class="g-f g-v2">足さない</p></figure>`;
  if (b.moto === 'basho') { const c = b.blocks[0], [K, S] = c.head.map(h => h.t); return `<figure class="b-zu g-basho" aria-label="${H.attr(b.alt)}"><p class="g-ba-ue"><span>${K}</span><span>${S}</span></p><ul>${c.items.map(i => `<li data-gawa="${i.at ? 'saki' : 'kyoto'}"><div class="g-ba-sen"><i class="g-ba-ten"></i><i class="g-ba-ten"></i><span class="g-ba-hito">${hira(p)}<small>${i.tag}</small></span></div><p><strong>${i.title}</strong><span>${i.sub}</span></p></li>`).join('')}</ul></figure>`; }
  return '';
};
ATAMA.kurabe = {
  auditor: (b, H) => b.role === 'three' ? `<ul class="g-shisei">${b.items.map((i, k) => `<li><p class="g-s-dai"><strong>${H.nb(i.title)}</strong></p><p>${i.html}</p></li>`).join('')}</ul>` : '',
};
ATAMA.hito = (b, H, p) => p.name === 'about' ? `<p class="g-nanori">${b.greet ? `<span class="g-na-ue">${b.greet}</span>` : ''}<strong>${b.name}</strong>${b.yomi ? `<span class="g-na-yomi">${b.yomi}</span>` : ''}<span>${b.title}</span>${b.extra ? `<span>${b.extra}</span>` : ''}</p>` : '';
ATAMA.hyou = () => '';

// ── ページだけの版面 ────────────────────────────
const tsuzuki = (p, H) => `${iki(H.kanren(p))}\n${iki(H.cta(p))}\n${owari(p, H)}`;
ATAMA.page = {
  // 左に題と答え、右に1枚の書類
  office: (p, H, K) => { const a = H.block(p.hero.lead.find(b => b.type === 'links')); return `<div class="g-shorui">${K.atama(p, H).replace('<div class="u"', `<div class="g-tegoto">${a}</div><div class="u"`)}<div class="g-kami d-hon" data-yomu><p class="g-kami-dai"><strong>佐藤健司公認会計士事務所</strong>${H.blocks(p.hero.lead.filter(b => b.type === 'p')).replace(/^<p[^>]*>|<\/p>$/g, '')}</p>${H.setsuZenbu(p)}</div></div>\n${mokuji(p, H)}\n${tsuzuki(p, H)}`; },
  // まん中に写真、左に日本語、右に英語
  profile: (p, H, K) => `<div class="g-ryougawa">${K.atama(p, H).replace(/(<h1[\s\S]*?<\/h1>)/, '$1')}<div class="g-en-na">${H.block(p.hero.lead[0])}</div><div class="d-hon" data-yomu>${H.setsuZenbu(p)}</div><div class="g-kuwashiku">${iki(H.block(p.hero.lead[1]))}</div></div>\n${tsuzuki(p, H)}`,
  candidate: (p, H, K) => { const s8 = p.sections.find(s => s.id === 's8'), l = H.block(s8.blocks.find(b => b.type === 'links')); return `${K.atama(p, H).replace(/<\/header>$/, `<div class="g-tegoto" id="s8">${`<h2 class="vh">${moji(H.dai(s8.title, s8.kire))}</h2>`}${l}</div></header>`)}
${K.lead(p, H)}
${mokuji(p, H)}
<div class="d-hon g-rireki" data-yomu>${p.sections.filter(s => s !== s8).map(s => H.setsu(p, s)).join('\n')}</div>
${tsuzuki(p, H)}`; },
  // 左に問いと黒い物、右に欄。最初の画面から書ける
  contact: (p, H, K) => { const f = p.sections.find(s => s.id === 'form'), n = p.hero.lead.find(b => b.type === 'note'); return `<div class="g-kaku">${K.atama(p, H).replace(' data-toi=', ' data-kaku data-toi=').replace(/<span class="a-seki"[\s\S]*?<\/picture><\/span>/, '').replace(/<span class="vh">。<\/span>((?:<\/span>)*)<\/p><\/div>/, `。$1</p><p class="g-hiyou">${H.nb(n.html)}</p><p class="g-nokori" aria-hidden="true"></p></div>`).replace(/<div class="u"[\s\S]*?<\/div>/, `<div class="g-fuwa" aria-hidden="true"><picture><source srcset="img/toi-${e(p)}.avif" type="image/avif"><img src="img/toi.webp" alt="" width="720" height="1000" decoding="async"></picture></div>`)}<div class="d-hon g-ran" data-yomu>${H.setsu(p, f)}</div></div>
${mokuji(p, H)}
<div class="d-hon g-ato">${p.sections.filter(s => s !== f).map(s => H.setsu(p, s)).join('\n')}</div>
${tsuzuki(p, H)}
<script src="js/gyoumu-kaku.js" defer></script>`; },
};

// ════ ② 道具と、会議で答える3行 ════
// ── 会議で、このまま答えられる3行。文は、そのページの本文から短くしたもの。書き換えて、写せる ─────────
const SAN = {
  'closing-improvement': ['決算と開示の作業の一部は、決算期だけでも頼めます。' + hiku('closing-improvement', '会計処理は会社が決め'), '範囲、成果物、期間、報酬の提案を受け、了承してから着手します。', '決算スケジュール表、進捗の管理表、手順書、判断と根拠の文書が、社内に残ります。', 'ask-close-2'],
  'jsox-ipo': [hiku('jsox-ipo', '評価範囲を決め、評価') + '文書化と評価作業の一部は、社外に頼めます。', '見つかった不備は、期末日に間に合う日程で直します。', '評価範囲の検討資料、3点セット、評価の記録が残ります。', 'ask-jsox-1'],
  'ipo-preparation': [hiku('ipo-preparation', 'いつまでに、何を、どの順で', 'か') + 'を、工程表の案にします。方針を決めて、準備を進めるのは会社です。', hiku('jsox-ipo', '申請期の2期前'), '課題の一覧と対応方針、工程表の案が残ります。', 'ask-ipo-2'],
  'consolidated-closing': ['連結の作業の一部は、決算期だけでも頼めます。会計処理を決めるのは会社です。', '内訳がそろう日と、親会社が照合する日から、提出日を決めます。', '報告の様式、差のある取引の一覧、根拠を仕訳ごとに残した精算表が残ります。', 'ask-group'],
  'internal-audit': ['計画案の作成から報告書の作成まで、社外に頼めます。計画の承認と、改善の判断と実行は会社が担います。', '報酬は、' + hiku('internal-audit', '範囲と成果物、見込', 'もとに') + '、着手前に提案を受けます。', '年間の監査計画、手順書、結果と根拠をまとめた報告書が残ります。', 'ask-iaudit-3'],
  'lease-accounting': ['名前に' + hiku('lease-accounting', '「リース」と付かない') + '支払の記録と契約書の両方から調べます。', hiku('lease-accounting', '2027年4月1日以後に', '期首からです。') + '3月決算なら、2028年3月期の期首です。', '契約の一覧、リースに当たるかの判断と根拠、影響額の試算表が残ります。', 'ask-lease-1'],
  'outside-cfo': ['会議の資料は、見た人が何かを決められる数字に絞ります。投資や採用を決めるのは会社です。', '費用は、' + hiku('outside-cfo', '範囲と成果物、資料'), '月次の報告書に、前月、前年、予算との差と、その理由が残ります。', 'ask-cfo-2'],
  'fraud-investigation': [hiku('fraud-investigation', '確認できた事実と、') + 'いまの段階で、不正と決めつけません。', hiku('fraud-investigation', '記録の保全と相談は'), '気づいた経緯の記録、元の資料と変更履歴を残します。', 'ask-fraud'],
  aup: ['監査ではないので、保証はありません。' + hiku('aup', '結論を出すのは、'), hiku('aup', 'どの資料のどの欄', '報告するか') + 'を、行う前に合意します。', '実施した手続と、その結果を記載した報告書が残ります。', 'ask-aup'],
  ai: ['繰り返し行う定型作業は任せ、資料にないことの確認や判断は人が担います。', '任せる前に、入力してよい項目と、出力の確かめ方を決めます。', '業務要件の整理表、運用の決まり、手順書が残ります。', 'ask-ai-1'],
  online: ['資料や記録で確かめられる作業はオンラインで、現場を見る作業は出張で進められます。', '交通費と宿泊費は実費で、見込みは事前に分かります。', '範囲、成果物、期間の提案を受け、了承してから着手します。', 'ask-online'],
  osaka: [hiku('osaka', '大阪府の会社には', '訪問して') + 'もらえます。オンラインでも進められます。', '初回の相談は、オンラインで30〜60分です。', '範囲と進め方の案を受け、了承してから着手します。', 'ask-osaka'],
};
const CHUUI = (() => { try { return JSON.parse(fs.readFileSync(path.join(DIR, '..', '共通', 'naiyou', 'pages', 'contact.json'), 'utf8')).sections[0].blocks[0].fields[0].hint[0].html; } catch { return ''; } })();
const san = (p, H) => {
  const s = SAN[p.name]; if (!s) return '';
  return `<div class="g-san" data-san><h3 class="g-san-dai"><span class="nb">会議で、</span><span class="nb">このまま</span><span class="nb">答えられる3行</span></h3>
${['結論', '金額と時期', '根拠になる資料'].map((t, i) => `<div class="g-san-gyou"><label for="san-${i + 1}">${t}</label><textarea id="san-${i + 1}" rows="2" spellcheck="false" autocomplete="off">${s[i]}</textarea></div>`).join('\n')}
<div class="g-san-soko"><p>貴社の言葉に書き換えて、写せます。${CHUUI && p.name !== 'fraud-investigation' ? `<small>${CHUUI}</small>` : ''}</p><button class="g-utsusu" type="button" data-san-utsusu hidden>3行を写す</button><a class="b-urushi" href="contact.html#${s[3]}" data-p="contact" data-san-okuru>この3行で相談する</a></div></div>`;
};

const hako = (H, na, dai, setsumei, naka, p, o = {}) => `<section class="s g-dougu" id="dougu" aria-labelledby="dg-dai" data-dougu="${na}"><div class="g-dg-kashira"><h2 class="s-midashi" id="dg-dai">${H.dai(dai[0], dai[1])}</h2><p>${setsumei}</p></div>
<div class="g-dg-naka">${naka}</div>
${o.san === false ? '' : san(p, H)}</section>${na === 'hiku' ? '' : `\n<script src="js/gyoumu-${na}.js" defer></script>`}`;
// 3行だけを置くページ
const sanDake = (p, H) => `<section class="s g-dougu g-dougu-san${p.name === 'fraud-investigation' ? ' g-shizuka' : ''}" id="dougu" aria-labelledby="san-dai">${san(p, H).replace('<h3 class="g-san-dai">', '<h2 class="g-san-dai" id="san-dai">').replace('</h3>', '</h2>')}</section>`;
const kekka = R => `<dl class="g-dg-kekka" aria-live="polite">${R.map(([k, t, v]) => `<div><dt>${t}</dt><dd data-k="${k}">${v}</dd></div>`).join('')}</dl>`;
const erabu = (na, i, t, on, o = '') => `<label class="g-dg-e"><input type="radio" name="${na}" value="${i}"${on ? ' checked' : ''}${o}>${wa(on ? 100 : 66)}<span>${t}</span></label>`;
const tsukeru = (id, t, on, soe = '') => `<label class="g-dg-e"><input type="checkbox" id="${id}"${on ? ' checked' : ''}>${wa(on ? 100 : 66)}<span>${t}${soe ? `<small>${soe}</small>` : ''}</span></label>`;

const DOUGU = {
  // どれとどれを照らすかを、2つずつ選ぶ
  'closing-improvement': (p, H) => hako(H, 'terasu', ['締めたあとに、仕訳を一つ直した。', ['締めたあとに、', '仕訳を', '一つ直した。']], '元帳だけが、直したあとの数字です。2つ選んで、照らし合わせてください。金額は架空です。',
    `<div class="g-terasu"><svg aria-hidden="true" focusable="false"><path/></svg>${[['moto', '元帳', '1,180'], ['shuu', '集計表', '1,200'], ['tan', '決算短信の案', '1,200'], ['kei', '計算書類の案', '1,200'], ['yuu', '有価証券報告書の案', '1,200']].map(([k, t, v]) => `<button type="button" data-n="${k}" aria-pressed="${k === 'tan' || k === 'yuu'}"><span>${t}</span><b>${v}</b></button>`).join('')}</div>
${kekka([['wakaru', '分かること', '2つの案は、同じ数字です。'], ['mada', 'まだ分からないこと', 'どちらも、修正前の数字かもしれません。'], ['tsugi', '照らす順番', '修正後の元帳と、集計表。<br>集計表と、書類の案を一つずつ。']])}`, p),

  // 手元の資料に印を付けると、次に決める段階が分かる
  'jsox-ipo': (p, H) => { const b = p.sections.flatMap(s => s.blocks).find(x => x.type === 'steps' && x.role === 'dankai'), i3 = b.items[2]; return hako(H, 'doko', ['いま、どこまでありますか。', ['いま、', 'どこまで', 'ありますか。']], '手元にある資料に、印を付けてください。はじめの2つは、見本です。',
    `<fieldset class="g-doko"><legend class="vh">手元にある資料</legend>${['評価範囲の検討資料', '業務記述書、フローチャート、RCM', '整備状況の評価の記録', '運用状況の評価の記録', '不備の一覧と是正計画'].map((t, k) => tsukeru('dk-' + k, t, k < 2)).join('')}${tsukeru('dk-s', '監査法人から、不備の指摘を受けている', false)}</fieldset>
<div class="g-dg-tsugi" aria-live="polite"><p class="g-dg-fuda">次に決めること</p><p class="g-dg-ookii" data-k="toi">${i3.sub}</p>${kekka([['na', '段階', i3.title], ['nokoru', '手元に残るもの', i3.io[0].v], ['kisha', '経営者', i3.io[1].v]]).replace(' aria-live="polite"', '')}<p class="g-dg-soe" data-k="soe" hidden></p><p class="g-iku"><a href="#${i3.id}" data-k="saki">この段階を読む</a></p></div>`, p); },

  // 決算月と申請する期から、4つの期の始まりの日が決まる
  'ipo-preparation': (p, H) => hako(H, 'koyomi', ['申請する期から、逆算する。', ['申請する期から、', '逆算する。']], '決算月と、上場を申請する期を選んでください。12か月ごとに決算をする会社の例です。',
    `<div class="g-dg-ran"><label>決算月<select id="ky-tsuki">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><label>申請する期<select id="ky-nen">${[2028, 2029, 2030, 2031, 2032, 2033].map(y => `<option value="${y}"${y === 2030 ? ' selected' : ''}>${y}年3月期</option>`).join('')}</select></label></div>
<ol class="g-koyomi" aria-live="polite">${[['N-3期', '2026年4月1日', '課題の一覧と対応方針、工程表の案をつくる。'], ['N-2期', '2027年4月1日', '会計処理の判断と根拠を文書にする。決算と開示の様式を整える。J-SOXの準備を始める。'], ['N-1期', '2028年4月1日', `決めた${hiku('ipo-preparation', '手順で運用しながら', '短縮')}を目指す。`], ['N期', '2029年4月1日', '審査の質問への回答の案を用意する。回答し、説明するのは貴社。']].map(([n, d, t], k) => `<li data-k="${k}"${k === 1 || k === 2 ? ' data-kansa' : ''}><i class="g-ko-wa" aria-hidden="true"></i><strong>${n}</strong><span class="g-ko-hi">${d}から</span><span class="g-ko-t">${t}</span><span class="g-ko-ato"></span></li>`).join('')}</ol>
<p class="g-dg-soe">N-2期とN-1期が、監査証明が必要な2期です。${hiku('jsox-ipo', '申請期の2期前')}</p>`, p),

  // 3つの日を動かして、提出日を決める
  'consolidated-closing': (p, H) => hako(H, 'teishutsu', ['提出日は、いつにできるか。', ['提出日は、', 'いつにできるか。']], '3つの日を動かしてください。架空のB社の、4月の日程です。',
    `<div class="g-hizuke">${[['a', '子会社で、内訳がそろう日', 13], ['b', '連結パッケージの提出日', 13], ['c', '親会社が、照合を始める日', 15]].map(([k, t, v]) => `<div class="g-hi-gyou" data-g="${k}"><label for="hi-${k}">${t}</label><input type="range" id="hi-${k}" min="1" max="30" step="1" value="${v}" style="--v:${v}"><output for="hi-${k}">4月${v}日</output></div>`).join('')}</div>
${kekka([['haba', '提出日にできる幅', '4月13日から、15日まで。'], ['matsu', '親会社で待つ日数', '2日。'], ['tanomu', '子会社への依頼文', '連結パッケージは、4月13日までにご提出ください。']])}`, p),

  // 契約を1件、3つの問いで確かめる
  'lease-accounting': (p, H) => hako(H, 'keiyaku', ['契約を1件、確かめて残す。', ['契約を1件、', '確かめて残す。']], '3つの問いに答えると、判断の記録の下書きになります。はじめは、保管料の見本です。',
    `<div class="g-kei"><label class="g-kei-na">支払の名前<input id="kei-na" type="text" value="保管料" maxlength="30" autocomplete="off"></label>
${[['使う資産が、特定されているか。', 0], [`使うことによる${hiku('lease-accounting', '経済的利益の', '得る権利')}が、自社にあるか。`, 2], ['その使用を指図する権利が、自社にあるか。', 0]].map(([t, v], k) => `<fieldset class="g-kei-toi"><legend>${t}</legend><div>${['はい', 'いいえ', '分からない'].map((x, i) => erabu('kei-' + k, i, x, i === v)).join('')}</div><label class="g-kei-konkyo"><span>根拠にした条項・資料</span><input id="kei-k${k}" type="text" maxlength="80" autocomplete="off"></label></fieldset>`).join('')}</div>
${kekka([['kiroku', '判断の記録', '保管料。1つ目は「はい」、2つ目は「分からない」、3つ目は「はい」。'], ['tsugi', '次にすること', '使っている部門へ、「ほかの会社も、同じ場所を使いますか」と尋ねる。'], ['kimeru', '決める人', 'リースに当たるかを判断し、会計処理を決めるのは会社です。']])}
<div class="g-itsukara"><label>決算月<select id="it-tsuki">${[...Array(12)].map((_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}月</option>`).join('')}</select></label><p aria-live="polite"><strong data-k="hi">2027年4月1日</strong><span data-k="ki">2028年3月期の期首から、原則適用です。</span><span data-k="ato"></span></p></div>`, p),

  // 1行ずつ、残すか外すか
  'outside-cfo': (p, H) => hako(H, 'herasu', ['会議の資料を、減らす。', ['会議の資料を、', '減らす。']], '1つでも当てはまる数字は、残します。どれにも当てはまらない数字は、外します。名前は書き換えられます。見本は、架空の会社です。',
    `<div class="g-hera" role="group" aria-label="会議の資料に載せている数字">${[['売上高と、予算との差', 1, 0, 0], ['現金及び預金の残高', 0, 1, 0], ['旅費交通費の内訳', 0, 0, 0], ['部門ごとの人件費', 0, 0, 1], ['前払費用の内訳', 0, 0, 0]].map(([t, ...v], k) => `<div class="g-hera-gyou"${v.some(Boolean) ? '' : ' data-hazusu'}><input class="g-hera-na" type="text" value="${t}" maxlength="24" aria-label="${k + 1}つ目の数字の名前" autocomplete="off">${['見た人が、決められる', '動いたら、手を打つ', '前に、手を打った'].map((q, i) => tsukeru(`hr-${k}-${i}`, q, !!v[i])).join('')}</div>`).join('')}</div>
${kekka([['kazu', '次の会議の資料', '5つの数字が、3つになりました。'], ['nokosu', '残す', '売上高と、予算との差。現金及び預金の残高。部門ごとの人件費。'], ['hazusu', '外す', '旅費交通費の内訳。前払費用の内訳。']])}`, p),

  // 「いま」の1文から、支援を引く
  services: (p, H) => {
    const b = p.sections[0].blocks.find(x => x.type === 'compare'), D = p.sections.flatMap(s => s.blocks).flatMap(x => x.type === 'faq' ? x.items : []).find(i => i.id === 'work-products').a[0].items, N = [3, 1, 2, 6], K = ['ask-close', 'ask-jsox', 'ask-ipo', 'ask-fraud'];
    return hako(H, 'hiku', ['いま、いちばん近いのは。', ['いま、', 'いちばん', '近いのは。']], '選ぶと、終わったときに手元に残る資料が分かります。',
      `<fieldset class="g-hiku"><legend class="vh">いまの状態</legend>${b.items.map((i, k) => erabu('hk', k, i.cols[0].v, !k)).join('')}</fieldset>
${b.items.map((i, k) => `<div class="g-hiku-r" data-r="${k}"><p class="g-dg-fuda">手元に残る資料</p><p class="g-dg-ookii">${D[N[k]].t}</p><dl class="g-dg-kekka"><div><dt>支援</dt><dd>${i.title}</dd></div><div><dt>当事務所が担うこと</dt><dd>${i.cols[1].v}</dd></div><div><dt>目指す状態</dt><dd>${i.cols[2].v}</dd></div></dl><p class="g-dg-iku"><a class="b-urushi" href="contact.html#${K[k]}" data-p="contact">この状態から相談する</a><a href="${i.href}">${i.title}を読む</a></p></div>`).join('')}`, p, { san: false });
  },

  // 資料を重ねるごとに、分かることが1つ増える
  aup: (p, H) => hako(H, 'kasane', ['どの資料で、どこまで分かるか。', ['どの資料で、', 'どこまで', '分かるか。']], hiku('aup', 'その人のIDで、') + '手元の資料に、印を付けてください。',
    `<fieldset class="g-kasa"><legend class="vh">手元の資料</legend>${[['利用者一覧と、在籍者名簿', '利用者一覧にだけ載っている名前。'], ['アクセス権限の設定', 'そのIDに、単価の変更が許可されているか。'], ['単価の変更履歴', '対象期間中に、そのIDが記録されているか。']].map(([a, t], k) => `<div class="g-kasa-gyou">${tsukeru('ks-' + k, a, !k)}<p><span class="g-kasa-w">分かる</span><span class="g-kasa-m">まだ分からない</span>${t}</p></div>`).join('')}</fieldset>
<p class="g-dg-soe">${hiku('aup', '権限や利用記録も')}</p>`, p),

  // 就任の前に確かめる7つ
  'outside-auditor': (p, H) => { const U = p.sections[0].blocks.find(b => b.type === 'ul').items; return hako(H, 'nanatsu', ['確かめたことに、印を付ける。', ['確かめたことに、', '印を付ける。']], 'まだの事項が、そのまま相談の文になります。はじめの2つは、見本です。',
    `<fieldset class="g-nana"><legend class="vh">就任前に確かめること</legend>${U.map((i, k) => tsukeru('nn-' + k, i.html, k < 2)).join('')}</fieldset>
<div class="g-dg-tsugi" aria-live="polite"><p class="g-dg-fuda">まだの事項</p><p class="g-dg-ookii" data-k="kazu">あと5つ。</p><p data-k="mada">${U.slice(2).map(i => i.html + '。').join('')}</p><p class="g-dg-iku"><a class="b-urushi" href="contact.html#ask-auditor" data-p="contact" data-nana-okuru>この5つを相談する</a></p></div>`, p); },

  // 同じ一覧でも、見る所がちがう
  'internal-audit': (p, H) => hako(H, 'onaji', ['同じ一覧を、3つの目で見る。', ['同じ一覧を、', '3つの目で見る。']], '目的を選ぶと、見る所が変わります。会計システムの利用者一覧の、架空の例です。',
    `<fieldset class="g-me"><legend class="vh">目的</legend>${['内部監査', 'J-SOX', '合意された手続（AUP）'].map((t, k) => erabu('me', k, t, !k)).join('')}</fieldset>
<div class="g-me-hyou"><table data-me="0" aria-label="会計システムの利用者一覧。架空の例"><thead><tr><th scope="col">利用者</th><th scope="col">いまの部署</th><th scope="col">権限</th><th scope="col">見直しの記録</th><th scope="col">在籍者名簿</th></tr></thead><tbody>${[['利用者1', '経理', '仕訳の入力', 'あり', 'あり', ''], ['利用者2', '購買（異動前は経理）', '仕訳の承認', 'なし', 'あり', '0 1'], ['利用者3', '営業', '単価の変更', 'あり', 'あり', ''], ['利用者4', '記載なし', '単価の変更', 'なし', 'なし', '1 2']].map(r => `<tr data-m="${r[5]}"><th scope="row">${r[0]}</th>${r.slice(1, 5).map((c, i) => `<td data-k="${['いまの部署', '権限', '見直しの記録', '在籍者名簿'][i]}" data-c="${[0, 0, 1, 2][i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
${kekka([['miru', '確かめること', hiku('internal-audit', '異動した人に、', 'いないか') + '。'], ['kimeru', 'そのあと決める人', hiku('internal-audit', '改善の方法を決め、')]])}`, p),

  // どの作業を、どちらで進めるか
  online: (p, H) => hako(H, 'dochira', ['この作業は、どちらで進めるか。', ['この作業は、', 'どちらで', '進めるか。']], '会社の場所と、作業を選んでください。',
    `<div class="g-dg-ran"><label>会社の場所<select id="dc-basho"><option value="kansai">京都・大阪・兵庫・滋賀・奈良</option><option value="soto" selected>そのほかの地域</option></select></label><label>作業<select id="dc-sagyou"><option value="on">評価範囲の案づくり</option><option value="on">3点セットの作成</option><option value="on">記録に基づくJ-SOXの評価</option><option value="gen" selected>業務の観察</option><option value="on">決算と開示の資料づくり</option><option value="on">IPO準備の論点整理と工程表</option><option value="sou">対面で話したい論点</option></select></label></div>
<div class="g-dg-tsugi" aria-live="polite"><p class="g-dg-fuda">進め方</p><p class="g-dg-ookii" data-k="dochira">出張で、現場を見て確かめます。</p><p data-k="hiyou">交通費と宿泊費は、${hiku('online', '実費をご請求')}${hiku('online', '金額の見込みは')}</p></div>`, p),
  'fraud-investigation': sanDake, ai: sanDake, osaka: sanDake,
};

// ════ ③④ 版面 ════

// ── 最初の画面。絵は1枚ごとに違う。「。」が収まる席は、答えの終わりか、絵の中（seki:'zu'） ─────
const kotaeN = p => { const n = [...moji(p.hensyu.shuyaku)].length; return n <= 28 ? 's' : n <= 32 ? 'm' : n <= 44 ? 'l' : 'l3'; };
const nagasa = s => { const n = [...moji(s)].length; return n <= 20 ? 's' : n <= 38 ? 'm' : 'l'; };
const atama = (p, H) => {
  const o = (ATAMA[p.name] || (() => ({})))(p, H), nashi = URUSHI_NASHI.has(p.name), h = p.hensyu;
  const q = o.q ?? toi(p, H, nashi), a = o.a ?? (nashi || o.seki === 'zu' ? kotae(p, H, '').replace(/<span class="vh">。<\/span>((?:<\/span>)*)$/, '。$1') : kotae(p, H, seki(p, true)));
  return `<header class="d-atama h1gamen g-h${o.c ? ' ' + o.c : ''}" data-h="${p.name}"${nashi ? ' data-urushi="nashi"' : ` data-toi="${e(p)}"`}${o.matsu ? ` data-matsu="${o.matsu}"` : ''} data-nagasa="${nagasa(h.saisho_no_toi)}" data-kotae="${kotaeN(p)}">
${o.zu && o.alt ? `<div class="g-e" role="img" aria-label="${o.alt}">${o.zu}</div>\n` : ''}${o.mae ? `<div class="h-shita">${o.shita}</div>` : ''}<div class="h-ue">${H.michi(p)}${dai1(p, H)}${SOE[p.name] ? `<p class="g-soe1">${H.nb(SOE[p.name])}</p>` : ''}${o.ue || ''}</div>${o.saki || ''}
<div class="qa"><p class="q">${q}</p>${o.aida || ''}<p class="a">${a}</p></div>
${o.zu && !o.alt ? `<div class="g-e">${o.zu}</div>` : ''}${o.shita && !o.mae ? `<div class="h-shita">${o.shita}</div>` : ''}${nashi || o.u === false ? '' : urushi(p)}</header>`;
};

// ── 節の見せ方。同じ部品でも、ページごとに組みかえる ──────────────────────
// nagare：3つの段（kaidan＝段が下りる・retsu＝大きな題の行・yoko＝輪が左から閉じる） / dan：支援の一覧（nokoru・futari・koyomi・toi・toki・shizuka・kasane）
const SUGATA = {
  'closing-improvement': { nagare: 'kaidan', dan: 'nokoru' }, 'jsox-ipo': { nagare: 'retsu', dan: 'futari' }, 'ipo-preparation': { nagare: 'yoko', dan: 'koyomi' }, 'consolidated-closing': { nagare: 'retsu', dan: 'toi' },
  'internal-audit': { nagare: 'yoko', dan: 'futari' }, 'lease-accounting': { nagare: 'kaidan', dan: 'nokoru' }, 'outside-cfo': { nagare: 'retsu', dan: 'toki' }, 'fraud-investigation': { nagare: 'shizuka', dan: 'shizuka' }, aup: { nagare: 'yoko', dan: 'kasane' }, ai: { nagare: 'kaidan' },
};
// だれが決めるか。本文の1文を大きく組み、このページでいちばん大きな「。」で閉じる
const KIMERU = [/^会計処理は会社が決め、開示書類は会社が作成します。監査証明は、監査人が行います。$/, /^会計処理を決め、監査法人に説明するのは会社です。$/, /^評価範囲を決め、評価の結論を出すのは経営者です。$/, /^投資や採用を決めるのは貴社です。当事務所は判断に使う資料を整えます。$/, /^資料だけでは分からない点や、まだ言葉にしにくい疑問もお聞きし、どこまで伺うかを一緒に決めます。$/, /^どこまで伺うかはご相談のうえで決めます。$/, /^着手前に、貴社と分担を決めます。$/, /^実際の見方は、金融機関によって異なります。$/].slice(0, 7);
const kimeru = (b, H) => { const [x, ...y] = b.html.split(/(?<=。)/); return `<div class="g-kimeru"${[...moji(x)].length > 34 ? ' data-nagai' : ''}><p${H.at({ id: b.id })}><span class="g-ki-omo">${H.nb(x.replace(/。$/, ''))}<span class="vh">。</span></span>${y.length ? `<span class="g-ki-soe">${y.join('')}</span>` : ''}</p><i class="maru g-ki-maru" aria-hidden="true"></i></div>`; };

const iro = i => L(i.io).map(o => `<span class="d-io${/残る|確かめること/.test(o.k) ? ' d-nokoru' : ''}"><small>${o.k}</small><span>${o.v}</span></span>`).join('');
// 支援の一覧。問い（本文の1行）を外へ出し、手元に残るものを大きく見せる。説明はたたむ
const dankai = (b, H, kata) => {
  const g = []; for (const i of b.items) { const l = g[g.length - 1]; if (l && l.g === i.group && !i.groupStart) l.i.push(i); else g.push({ g: i.group, i: [i] }); }
  const n = b.items.length; let k = 0;
  const hito = i => {
    const B = L(i.blocks), t = B[0] && B[0].role === 'toi' ? B[0] : null, naka = [i.html && `<p>${i.html}</p>`, H.blocks(t ? B.slice(1) : B)].filter(Boolean).join('\n'), w = n < 2 ? 100 : Math.round(46 + 54 * k / (n - 1)); k++;
    const kao = `${wa(w)}<span class="d-moji"><strong class="k-dai">${i.title}</strong>${t ? `<span class="d-toi">${H.nb(t.html)}</span>` : ''}${i.sub ? `<span class="${t ? 'd-toki' : 'd-toi'}">${i.sub}</span>` : ''}</span>${iro(i)}`;
    return `<li>${L(i.ids).map(x => `<span class="b-id" id="${x}"></span>`).join('')}<details${H.at({ id: i.id })}><summary>${kao}</summary><div class="t-naka">${naka}</div></details></li>`;
  };
  return `<figure${H.at({ class: 'g-dan', 'data-kata': kata, id: b.id, 'aria-label': b.alt })}>${b.head ? `<p class="g-dan-kashira">${b.head.map(h => `<span>${h.t}<small>${h.sub || ''}</small></span>`).join('')}</p>` : ''}${g.map(x => `<div class="g-dan-kumi">${x.g ? `<p class="g-dan-na">${x.g}</p>` : ''}<ol>${x.i.map(hito).join('\n')}</ol></div>`).join('\n')}</figure>`;
};
// はじめの3つの段
const nagare = (b, H, p, kata) => `<figure${H.at({ class: 'g-nagare', 'data-kata': kata, id: b.id, 'aria-label': b.alt || 'はじめの3つの段' })}><ol>${b.items.map((i, k) => `<li${H.at({ id: i.id })}>${kata === 'kaidan' ? koma(p, [.34, .66, 1][k] ?? 1) : wa([38, 70, 100][k] ?? 100)}<p class="g-na-dai"><strong class="k-dai">${H.nb(i.title)}</strong></p>${[i.html && `<p>${i.html}</p>`, H.blocks(i.blocks)].filter(Boolean).join('\n')}</li>`).join('\n')}</ol></figure>`;
// 相談の場面。問いのように並べ、触れると閉じる
const bamen = (b, H) => `<ul${H.at({ class: 'g-bamen', id: b.id })}>${b.items.map(i => `<li${H.at({ id: i.id })}><a${H.at({ href: i.href })}><span>${H.nb(i.t)}</span><i class="tsubu" aria-hidden="true"></i></a></li>`).join('')}</ul>`;

let ima = null;      // いま書いているページ（page と setsu が入れる）
export const buhin = {
  ...buhinKyotsu,
  p: (b, H, moto) => {
    const p = ima, t = moji(b.html).trim();
    if (b.role !== 'tip' && KIMERU.some(r => r.test(t))) return kimeru(b, H);
    if (p.name === 'about' && b.role === 'state') return '';                                      // 最初の画面に、同じ2文を大きく置いた
    if (p.name === 'auditor' && b.role === 'state') return '';
    if (p.name === 'about' && b.role === 'poem') return `<p${H.at({ class: 'r-poem' + (/わからない/.test(t) ? ' g-chiru' : ''), id: b.id })}>${b.html.split('<br>').map(g => `<span class="g-gyou">${H.nb(g)}</span>`).join('')}</p>`;
    if (b.role === 'sum') return `<p${H.at({ class: 'r-sum', id: b.id })}>${H.nb(b.html)}</p>`;
    return moto(b);
  },
  steps: (b, H, moto) => {
    const p = ima, s = SUGATA[p.name] || {};
    if (b.role === 'dankai') return dankai(b, H, s.dan || 'nokoru');
    if (b.role === 'flow' && s.nagare) return nagare(b, H, p, s.nagare);
    if (p.name === 'aup' && b.head) return dankai({ ...b, role: 'dankai' }, H, 'kasane');
    return buhinKyotsu.steps(b, H, moto);
  },
  links: (b, H, moto) => b.role === 'scenes' ? bamen(b, H) : moto(b),
  compare: (b, H, moto) => {
    const p = ima; if (p.name === 'services' && b.role === 'join') return '';                                     // 4つの支援は、最初の画面に置いた
    return ATAMA.kurabe && ATAMA.kurabe[p.name] && ATAMA.kurabe[p.name](b, H, p) || moto(b);
  },
  figure: (b, H, moto) => ATAMA.zu(b, H, ima) || moto(b),
  person: (b, H, moto) => ATAMA.hito(b, H, ima) || moto(b),
  dl: (b, H, moto) => ATAMA.hyou(b, H, ima) || moto(b),
};

// 節。支援の一覧がある節には、送るほど閉じる黒い物を左に置く
const okuri = p => URUSHI_NASHI.has(p.name) ? '' : `<div class="g-okuri" data-okuri aria-hidden="true"><picture><source srcset="img/wa-${p.shurui}.avif" type="image/avif"><img src="img/wa.webp" alt="" width="560" height="560" loading="lazy" decoding="async"></picture></div>`;
export const setsu = (p, s, H) => {
  ima = p; const dan = L(s.blocks).some(b => b.type === 'steps' && (b.role === 'dankai' || (p.name === 'aup' && b.head && b.role !== 'flow')) && b.items.length > 2), h = setsu0(p, s, H, { maruNashi: L(s.blocks).some(b => b.type === 'p' && KIMERU.some(r => r.test(moji(b.html).trim()))) || dan });
  const kata = L(s.blocks).some(b => b.type === 'steps' && b.role === 'flow') ? 'nagare' : dan ? 'dan' : L(s.blocks).some(b => b.type === 'links' && b.role === 'scenes') ? 'bamen' : '';
  let r = kata ? h.replace(/^<section/, `<section data-setsu-kata="${kata}"`) : h;
  if (dan) r = r.replace('<div class="s-naka">', `${okuri(p)}<div class="s-naka">`);
  return r;
};

const lead = (p, H, o = {}) => { const h = o.lead ?? iki(shimekukuri(toikake(maegaki(p, H)))), t = `${h}${H.chosha(p)}${iki(H.atamazu(p))}`; return t.trim() ? `<div class="d-lead">${t}</div>` : ''; };
// 節の並び。道具は、問いにいちばん近い所へ入れる
const JUN = { 'fraud-investigation': ['first-response'] };
const DOKO = { 'closing-improvement': 's3', 'jsox-ipo': 's3', 'ipo-preparation': 'nagare', 'consolidated-closing': 's2', 'lease-accounting': 's2', 'outside-cfo': 'support', services: 'core', aup: 'matching-records', 'outside-auditor': 's3', 'internal-audit': 'audit-scope', 'fraud-investigation': 's3', ai: 's1', online: 's1', osaka: 'houmon' };
const naraberu = (p, H) => {
  const D = DOUGU[p.name] ? DOUGU[p.name](p, H) : '', j = JUN[p.name], S = j ? [...j.map(id => p.sections.find(s => s.id === id)), ...p.sections.filter(s => !j.includes(s.id))] : p.sections;
  return S.map(s => { const h = H.setsu(p, s); return s.id === DOKO[p.name] ? `${h}\n${D}` : h; }).join('\n');
};

const junban = h => h.replace(/(<nav class="d-mokuji"[^>]*><ol>)([\s\S]*?)(<\/ol><\/nav>)/, (m, a, l, z) => { const I = l.match(/<li>[\s\S]*?<\/li>/g) || [], basho = x => { const k = /href="#([^"]+)"/.exec(x); return k ? h.indexOf(` id="${k[1]}"`) : -1; }; return I.some(x => basho(x) < 0) ? m : a + I.sort((x, y) => basho(x) - basho(y)).join('') + z; });
const atokara = (p, h) => URUSHI_NASHI.has(p.name) ? h : h.replace(/<img(?![^>]*loading=)(?=[^>]*img\/profile\.jpg)/g, '<img loading="lazy"');      // 顔写真は、近づいてから読む
export const page = (p, H) => { ima = p; return atokara(p, junban(kumu(p, H))); };
const kumu = (p, H) => {
  const T = ATAMA.page && ATAMA.page[p.name]; if (T) return T(p, H, { atama, lead, okuri });
  return `${atama(p, H)}
${p.name === 'auditor' ? '' : lead(p, H)}
${mokuji(p, H)}
<div class="d-hon" data-yomu>${naraberu(p, H)}</div>
${iki(H.kanren(p))}
${iki(H.cta(p))}
${owari(p, H)}`;
};
