// トップページの絵を描いて、index.html の <!--den:名前--> のあいだに入れる。
//   node kata/top.mjs            … 絵と、kata/kotoba.mjs の言葉を入れ直す（ほかの文は index.html を手で直す）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { denHTML, svg, dentaku, jiyuu, SUMI, KAMI, KAMIK } from '../js/dentaku.js';
import { DAI, NARABI } from '../js/gassyou.js';
import { SUJI } from './suji.mjs';
import { KAKI, TSUZUKI, JIMUSHO, URI, oru } from './kotoba.mjs';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const n = v => Math.round(v * 100) / 100;

// 集合写真の1台ずつに重ねる、透明なリンク
const SAKI = {
  45: ['close-faster.html#s5', '決算早期化の進め方'], 41: ['sample-closing.html', '決算スケジュール表'], '5%': ['consolidation-package.html', '連結パッケージの増減分析を、どう設計するか'],
  8: ['sample-jsox.html', '現状診断の成果物（J-SOX）'], 20: ['https://www.kenji-sato.jp/closing-controls-check.pdf', '決算・内部統制の自主点検表'], 27: ['about.html#terms', 'お取引にあたって'], 3: ['ipo-preparation.html', 'IPO準備支援'],
  9: ['about.html#profile', 'プロフィール'], 40449: ['about.html#profile', 'プロフィール'], 10: ['#notes', '代表ノート'], 60: ['#flow', '進め方'], 1: ['#contact', 'お問い合わせ'],
};
const hako = (N, i) => { const p = N.o[i], d = dentaku(DAI[i]), w = d.w * p.s, h = d.h * p.s; return [(p.x - w / 2) / N.w, (p.y - h) / N.h, w / N.w, h / N.h].map(v => n(v * 100) + '%').join(' '); };
const shugou = `<ul>${DAI.map((o, i) => { const [href, dai] = SAKI[o.suji], pdf = /^http/.test(href), p = /^([\w-]+)\.html/.exec(href); const [a, b] = [NARABI.pc, NARABI.sp].map(N => N ? hako(N, i).split(' ') : ['0', '0', '0', '0']);
  return `<li style="--x:${a[0]};--y:${a[1]};--w:${a[2]};--h:${a[3]};--sx:${b[0]};--sy:${b[1]};--sw:${b[2]};--sh:${b[3]}"><a href="${href}"${pdf ? ' target="_blank" rel="noopener" data-pdf' : p ? ` data-p="${p[1]}"` : ''} data-i="${i}" data-suji="${o.suji}" data-iki="${dai}"><span class="vh">${o.suji}　${o.kotoba.replace(/\|/g, '')}</span></a></li>`; }).join('\n')}</ul>
<noscript><picture><source media="(max-width: 859px), (max-aspect-ratio: 1/1), (max-height: 500px)" srcset="img/shugou-sp.webp" width="780" height="900"><img src="img/shugou-pc.webp" alt="" width="1400" height="540"></picture></noscript>`;

// 紙が上へ出てくる、横に長い印刷機。鍵は「＋」と「＝」だけ
const insatsuKi = jiyuu(1200, 300, 'sora', (e, c, { kaku, sen, maru, ji }) => {
  e.katamari(kaku(1136, 92, 40, 118, 12), '#2D2D52'); let g = ''; for (let i = -6; i <= 6; i++) { const y = 151 + 55 * Math.sin(i * 13.5 * Math.PI / 180); g += sen([1153, y], [1173.6, y]); }
  e.kasane('den-mizo').sen(g, '#6F6FA3', 3); e.kasane('waku').sen(kaku(1136, 92, 40, 118, 12), SUMI, 6);
  e.kasane('do').hako([[52, 26], [1128, 26], [1152, 252], [28, 252]], [40, 40, 44, 44], 40, c);
  e.nuri(kaku(96, 40, 988, 22, 11), SUMI);
  e.kasane('mae').nuri(kaku(98, 54, 984, 13, 6), c.kage).sen(sen([98, 55], [1082, 55]), SUMI, 3.4);
  e.mado(118, 106, 520, 96, 'kei', { waku: 15, r: 15 }); e.tsuya(66, 86, 30, c.tsuya, 6); e.sen('M50 224L56 128', c.tsuya, 6); e.tsuya(70, 272, 190, c.tsuya, 6);
  const T = { x: 716, y: 98, w: 176, h: 124, a: 13, r: 20 }, z = kaku(T.x, T.y, T.w, T.h, T.r), u = kaku(T.x, T.y, T.w, T.h - T.a, T.r);
  e.kagi([{ x: 916, y: 98, w: 176, h: 124, a: 13, r: 20, ik: true }]); e.kasane('shiki').nuri(z, c.kage).sen(z, SUMI, 3); e.kasane('den-tasu').nuri(u, KAMI).sen(u, SUMI, 3).sen(ji('+', T.x + T.w / 2, T.y + (T.h - T.a) / 2, 58), SUMI, 9); e.kasane('ato').nuri(maru(1112, 82, 6), '#5DF3D7').sen(maru(1112, 82, 6), SUMI, 2.4);
});
// 帯を横に張った、腕の画面。輪は60分。初回のご相談の30分から60分までが、光っている
const udeGamen = jiyuu(560, 336, 'sora', (e, c, { kaku, sen, maru }) => {
  e.kasane('botan').katamari(kaku(534, 118, 22, 62, 9), '#2D2D52').sen(sen([548, 130], [548, 168]), '#6F6FA3', 3);
  e.kasane('do').hako([[14, 10], [536, 10], [536, 304], [14, 304]], 84, 18, c); e.nuri(kaku(30, 26, 490, 262, 68), '#0F1728').sen(kaku(30, 26, 490, 262, 68));
  e.sen('M22 214V92C22 52 50 20 92 18', c.tsuya, 5);
  e.mado(56, 92, 270, 128, 'kei', { waku: 0, r: 10 }); e.sen(sen([64, 72], [120, 72]), '#5DF3D7', 5).sen(sen([64, 242], [196, 242]) + sen([214, 242], [258, 242]), '#22354A', 6);
  const X = 420, Y = 157, R = 96; let a = '', b = ''; for (let i = 0; i < 60; i++) { const t = i / 60 * 2 * Math.PI, s = Math.sin(t), k = Math.cos(t), q = sen([X + s * R, Y - k * R], [X + s * (R - (i % 5 ? 9 : 16)), Y - k * (R - (i % 5 ? 9 : 16))]); if (i >= 30 || !i) b += q; else a += q; }
  e.sen(a, '#3A4A62', 3).sen(b, '#5DF3D7', 4);
  e.kagi([{ x: X - 46, y: Y - 50, w: 92, h: 100, a: 11, maru: true, r: 0, m: '', ik: true }]);
});
// 画面を2つに分けた、横いっぱいのノートパソコン。左が紙、右が窓
const futatsuGamen = jiyuu(1200, 716, 'sumi', (e, c, { kaku, sen, ban, naraberu, KY, katachi }) => {
  e.kasane('oku').katamari(kaku(62, 12, 1076, 564, 40), c.men).sen('M84 470V60C84 44 92 36 108 34', c.tsuya, 6).nuri(kaku(92, 40, 1016, 510, 18), SUMI).sen(kaku(99, 47, 1002, 496, 14), '#3C3C66', 2.4);
  e.nuri(kaku(116, 64, 452, 462, 10), KAMI).nuri(kaku(116, 64, 452, 40, 10) + kaku(116, 84, 452, 20, 0), '#FF6FAE').sen(sen([116, 104], [568, 104]), SUMI, 4).sen(sen([136, 84], [222, 84]), SUMI, 5).sen(sen([148, 484], [330, 484]) + sen([350, 484], [414, 484]), KAMIK, 7);
  e.mado(596, 64, 488, 462, 'eki', { waku: 0, r: 20 });
  e.kasane('do').katamari(kaku(270, 566, 660, 26, 6), SUMI, 0).hako([[92, 586], [1108, 586], [1176, 678], [24, 678]], [12, 12, 22, 22], 22, c);
  const Y = KY; e.kagi(naraberu(ban(130, 1070, 598, 92, 1108, 668, 14, 3, 9, 7), [[['_', 1, 1, 'sumi'], '_', '_', '_', '_', '_', '_', '_', '_', '7', '8', '9', '/', 'C'], [['_', 2, 1, 'sumi'], '_', '_', '_', '_', '_', '_', '_', '4', '5', '6', 'x', '-'], [['_', 1, 1, 'sumi'], '_', ['_', 5], '_', ['_', 1, 1, 'sumi'], '1', '2', '3', ['=', 2]]], Y, { a: 5, r: 6, ms: .6 }).map(k => k.c === c.tsuya && !k.m ? { ...k, c: KAMI, k: KAMIK } : k)); void katachi;
});
// 縦の溝を上下する、大きなつまみ
const tsumami = jiyuu(132, 88, 'momo', (e, c, { sen, katachi }) => {
  e.hako([[8, 8], [124, 8], [124, 62], [8, 62]], 14, 17, c);
  let a = '', b = ''; for (let i = 0; i < 5; i++) { const x = 47 + i * 9; a += sen([x, 21], [x, 49]); b += sen([x + 3.4, 21], [x + 3.4, 49]); }
  e.sen(a, c.kage, 4.4).sen(b, c.tsuya, 2).sen('M21 43V24', c.tsuya, 5).nuri(katachi([[103, 26], [113, 35], [103, 44]], 2), SUMI);
});

const E = {
  shugou,
  insatsu: denHTML({ e: insatsuKi, suji: '9', kotoba: '監査法人に、約9年。', yomi: '9' }),
  w1: denHTML({ kata: 'tape', iro: 'sora', suji: '5', kotoba: '担当が替わっても、|説明できる。', betsu: { naga: 150, haba: 90, muji: true } }),
  w2: denHTML({ e: futatsuGamen, suji: '6', kotoba: '記録と手順が、|翌期も社内で|使える。' }),
  w3: denHTML({ kata: 'kaisatsu', iro: 'momo', suji: 'n-3', yomi: 'N-3', kotoba: '正確な情報を、|適時に|開示できる。' }),
  tokei: denHTML({ e: udeGamen, suji: '60', kotoba: '初回のご相談は、|30〜60分。' }),
  tsumami: svg(tsumami, { suji: '' }),
  pen: denHTML({ kata: 'pen', iro: 'sumi', suji: SUJI['outside-auditor'].suji, kotoba: SUJI['outside-auditor'].kotoba }),
};
// 言葉。<!--kotoba:名前--> のあいだに入れる
const K = { h1: `<small class="u-na">${JIMUSHO}</small> <span class="u-kaki">${KAKI}</span><span class="u-tsu">${TSUZUKI.map(oru).join('')}</span>`, kaki: KAKI };
for (const [k, v] of Object.entries(URI)) K[k] = v.includes('|') ? oru(v) : v;
const f = path.join(D, 'index.html'); let s = fs.readFileSync(f, 'utf8');
for (const [mei, M] of [['den', E], ['kotoba', K]]) for (const [k, v] of Object.entries(M)) { const a = `<!--${mei}:${k}-->`, b = `<!--/${mei}:${k}-->`, i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < 0) { if (v) console.log(`目印がない：${mei}:${k}`); continue; } s = s.slice(0, i + a.length) + v + s.slice(j); }
s = s.replace(/PwC Japan(?=有限責任監査法人)/g, 'PwC&nbsp;Japan'); s = s.replace('<span class="nb">PwC&nbsp;Japan有限責任監査法人に、</span>', '<span class="nb">PwC&nbsp;Japan<wbr>有限責任監査法人に、</span>'); fs.writeFileSync(f, s); console.log('index.html', Math.round(s.length / 1024) + 'KB', Object.entries(E).map(([k, v]) => k + ' ' + Math.round(v.length / 1024)).join(' / '));
