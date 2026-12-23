// トップページの絵を描いて、index.html の <!--den:名前--> のあいだに入れる。
//   node kata/top.mjs            … 絵だけ入れ直す（文は index.html を手で直す）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { denHTML, svg, dentaku, jiyuu, KATA_NA, SUMI, KAMI, KAMIK } from '../js/dentaku.js';
import { DAI, NARABI } from '../js/gassyou.js';
import { SUJI } from './suji.mjs';
void KATA_NA;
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
<noscript><picture><source media="(max-width: 859px), (max-aspect-ratio: 1/1), (max-height: 500px)" srcset="img/shugou-sp.webp" width="780" height="852"><img src="img/shugou-pc.webp" alt="" width="1400" height="510"></picture></noscript>`;

// 紙が上へ出てくる、横に長い印刷機
const insatsuKi = jiyuu(1200, 300, 'sora', (e, c, { kaku, sen, ban, naraberu, KY, maru, ji }) => {
  e.katamari(kaku(1136, 92, 40, 118, 12), '#2D2D52'); let g = ''; for (let i = -6; i <= 6; i++) { const y = 151 + 55 * Math.sin(i * 13.5 * Math.PI / 180); g += sen([1153, y], [1173.6, y]); }
  e.kasane('den-mizo').sen(g, '#6F6FA3', 3); e.kasane('waku').sen(kaku(1136, 92, 40, 118, 12), SUMI, 6);
  e.kasane('do').hako([[52, 26], [1128, 26], [1152, 252], [28, 252]], [40, 40, 44, 44], 40, c);
  e.nuri(kaku(96, 40, 988, 22, 11), SUMI);
  e.kasane('mae').nuri(kaku(98, 54, 984, 13, 6), c.kage).sen(sen([98, 55], [1082, 55]), SUMI, 3.4);
  e.mado(118, 104, 470, 84, 'kei', { waku: 15, r: 15 }); e.tsuya(66, 86, 30, c.tsuya, 6); e.sen('M50 224L56 128', c.tsuya, 6); e.tsuya(70, 272, 190, c.tsuya, 6);
  const K = naraberu(ban(640, 1100, 94, 636, 1108, 222, 7, 2, 11, 10), [['C', '%', '7', '8', '9', '/', 'x'], ['-', '+', '4', '5', '6', ['=', 2]]], KY, { a: 9, r: 11 }), T = K.find(k => k.m === '+'), z = kaku(T.x, T.y, T.w, T.h, T.r), u = kaku(T.x, T.y, T.w, T.h - T.a, T.r);
  e.kagi(K.filter(k => k !== T)); e.kasane('shiki').nuri(z, T.k).sen(z, SUMI, 3); e.kasane('den-tasu').nuri(u, T.c).sen(u, SUMI, 3).sen(ji('+', T.x + T.w / 2, T.y + (T.h - T.a) / 2, 24), SUMI, 4.3); e.kasane('ato');
  e.sen(maru(130, 226, 5) + maru(152, 226, 5) + maru(174, 226, 5), SUMI, 4); e.nuri(kaku(520, 218, 66, 16, 8), SUMI).nuri(kaku(552, 213, 26, 25, 6), KAMI).sen(kaku(552, 213, 26, 25, 6), SUMI, 3);
});
// 帯を横に張った腕時計の、文字盤
const tokeiBan = jiyuu(560, 336, 'sora', (e, c, { katachi, kaku, ban, naraberu, KY }) => {
  e.katamari(kaku(150, 2, 54, 24, 8), '#2D2D52').katamari(kaku(356, 2, 54, 24, 8), '#2D2D52').katamari(kaku(150, 306, 54, 24, 8), '#2D2D52').katamari(kaku(356, 306, 54, 24, 8), '#2D2D52');
  e.kasane('do').hako([[66, 18], [494, 18], [544, 66], [544, 248], [494, 296], [66, 296], [16, 248], [16, 66]], 14, 20, c);
  e.sen(katachi([[72, 32], [488, 32], [530, 72], [530, 242], [488, 282], [72, 282], [30, 242], [30, 72]], 10), c.kage, 3.4);
  e.mado(62, 74, 250, 116, 'eki', { waku: 15, r: 16 }); e.sen('M66 232H176M66 248H132', c.kage, 5); e.nuri(kaku(230, 226, 82, 24, 6), SUMI); for (let i = 0; i < 4; i++) e.nuri(kaku(235 + i * 18.4, 230, 16, 16, 2), '#3A2F55');
  e.kagi(naraberu(ban(346, 506, 60, 346, 506, 262, 3, 4, 11, 9), [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', ['=', 2]]], KY, { a: 7, r: 9 }));
});
// 横にすべるのでなく、縦の溝を上下する大きなつまみ
const tsumami = jiyuu(132, 88, 'momo', (e, c, { sen, katachi }) => {
  e.hako([[8, 8], [124, 8], [124, 62], [8, 62]], 14, 17, c);
  let a = '', b = ''; for (let i = 0; i < 5; i++) { const x = 47 + i * 9; a += sen([x, 21], [x, 49]); b += sen([x + 3.4, 21], [x + 3.4, 49]); }
  e.sen(a, c.kage, 4.4).sen(b, c.tsuya, 2).sen('M21 43V24', c.tsuya, 5).nuri(katachi([[103, 26], [113, 35], [103, 44]], 2), SUMI);
});
void KAMIK;

const E = {
  shugou,
  insatsu: denHTML({ e: insatsuKi, suji: '9', kotoba: '監査法人に、約9年。', yomi: '9' }),
  w1: denHTML({ kata: 'tape', iro: 'sora', suji: '5', kotoba: '担当が替わっても、|説明できる。', betsu: { naga: 150, haba: 90, muji: true } }),
  w2: denHTML({ kata: 'futaori', iro: 'sumi', suji: '6', kotoba: '記録と手順が、|翌期も社内で|使える。', betsu: { muji: true } }),
  w3: denHTML({ kata: 'temawashi', iro: 'momo', suji: 'N-3', kotoba: '正確な情報を、|適時に開示できる。' }),
  tokei: denHTML({ e: tokeiBan, suji: '60', kotoba: '初回のご相談は、|30〜60分。' }),
  tsumami: svg(tsumami, { suji: '' }),
  pen: denHTML({ kata: 'pen', iro: 'sumi', suji: SUJI['outside-auditor'].suji, kotoba: SUJI['outside-auditor'].kotoba }),
};
const f = path.join(D, 'index.html'); let s = fs.readFileSync(f, 'utf8');
for (const [k, v] of Object.entries(E)) { const a = `<!--den:${k}-->`, b = `<!--/den:${k}-->`, i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < 0) { console.log('目印がない：' + k); continue; } s = s.slice(0, i + a.length) + v + s.slice(j); }
fs.writeFileSync(f, s); console.log('index.html', Math.round(s.length / 1024) + 'KB', Object.entries(E).map(([k, v]) => k + ' ' + Math.round(v.length / 1024)).join(' / '));
