// 案13「差が、説明できる。」　読む側（代表ノートの一覧・記事10本・見本2つ・お知らせ・サイトマップ・404）
// 頭の絵は yomu-kao.mjs、小さな映し絵は yomu-e.mjs、本文の並びは yomu-kiji.mjs と yomu-kiji2.mjs、記事ではないページは yomu-hoka.mjs
import * as H0 from './yomu-dougu.mjs';
import { tsukuru } from './yomu-e.mjs';
import { kiji } from './yomu-kiji.mjs';
import { hoka } from './yomu-hoka.mjs';
const { kanren, owari } = H0;

// 全ページで使うスタイル。そのページだけで使う分は、本文のいちばん先で読む（読み終わるまで、下の本文は描かれない）
export const css = ['css/yomu.css', 'css/yomu-zu.css'], js = ['js/yomu.js'];
export const buhin = {};
const MIHON = new Set(['sample-closing', 'sample-jsox']);
const dake = na => `<link rel="stylesheet" href="css/${na}.css">\n`;
// 途中で折ると読みにくい所（数字と単位、条文の番号、日付、期）は、1つに包む
const HANARENAI = /第\d+(?:-\d+)?(?:条|項|号|四半期)(?:の\d+)*|N-\d期|\d{4}年\d{1,2}月(?:\d{1,2}日|期)?|\d{1,2}月\d{1,2}日(?:（.）)?|約?\d[\d,.]*(?:年度|年間|年|か月|月期|月|日間|日|時間|営業日|分|社|名|人|件|歳|割|％|%|段階|つ|回|枚|ページ|億円|百万円|万円|円)/g;
// 長い言葉は、切ってよい所を決める（決めないと、「キ」と「ャ」の間でも折れる）
const NAGAI = [[/連結キャッシュ・フロー計算書/g, '連結<wbr><h-n>キャッシュ・フロー</h-n><wbr>計算書'], [/有価証券報告書/g, '<h-n>有価証券</h-n><wbr>報告書'], [/いくつか/g, '<h-n>いくつか</h-n>']];
const KARA = /^(br|img|input|hr|meta|link|wbr|source|path|circle|rect|line|use)$/i;
const tsunagu = s => { const oku = []; return s.split(/(<[^>]*>)/).map((x, i) => {
  if (i % 2) {
    const m = x.match(/^<(\/?)([a-z][\w-]*)/i); if (!m || KARA.test(m[2]) || /\/>$/.test(x)) return x;
    if (m[1]) { while (oku.length && oku.pop().na !== m[2]); return x; }
    const c = ' ' + ((x.match(/\sclass="([^"]*)"/) || [])[1] || '') + ' ', oya = oku[oku.length - 1] || {};
    oku.push({ na: m[2], hon: oya.hon || / (y-hon|y-kanren) /.test(c), tome: oya.tome || / (nb|pt|y-dg|nt-ke|nt-te|dg-kekka|d-mokuji) /.test(c) || /^(script|style|textarea|option|select|title|svg|button|time)$/i.test(m[2]) }); return x;
  }
  const o = oku[oku.length - 1]; return !o || !o.hon || o.tome ? x : NAGAI.reduce((a, [r, t]) => a.replace(r, t), x.replace(HANARENAI, '<h-n>$&</h-n>'));
}).join(''); };
const kumu = (p, H) => { const E = tsukuru(H), f = kiji[p.name], g = hoka[p.name]; return f ? dake('yomu-e') + dake('yomu-k-' + p.name) + f(p, H, E) + kanren(p, H, E) + owari(p, H) : g ? dake(MIHON.has(p.name) ? 'yomu-k-' + p.name : 'yomu-hoka') + g(p, H, E) : H.main(p); };
export const page = (p, H) => tsunagu(kumu(p, H));
