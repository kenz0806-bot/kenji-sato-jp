// 読む側（代表ノートの一覧・記事10本・見本2つ・お知らせ・サイトマップ・404）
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
const HANARENAI = /（?(?:[ⅠⅡⅢⅣ]．\d+．(?:\(\d+\)[①-⑳]?(?:・[①-⑳])*)?|[ⅠⅡⅢⅣ]\s?冒頭の要点|第\d+(?:-\d+)?(?:条|項|号|四半期)(?:の\d+)*(?:\(\d+\))?[①-⑳]?|A\d+項|N-\d期|\d{4}年\d{1,2}月(?:\d{1,2}日|期)?|\d{1,2}月\d{1,2}日(?:（.）)?|約?\d[\d,.]*(?:〜\d[\d,.]*)?(?:年度|年間|年|か月|月期|月|日間|日|時間|営業日|分|社|名|人|件|歳|割|％|%|段階|つ|回|枚|ページ|億円|百万円|万円|円))[）」』、。]*/g;
// 長い言葉は、切ってよい所を決める（決めないと、「キ」と「ャ」の間でも折れる）
const NAGAI = [[/連結キャッシュ・フロー計算書/g, '連結<wbr><h-n>キャッシュ・フロー</h-n><wbr>計算書'], [/有価証券報告書/g, '<h-n>有価証券</h-n><wbr>報告書'], [/いくつか|手がかり|[早遅]いほう|規程どおり|部門|方法|財務諸表|計算書類|精算表|会社間|会計方針|公表|一人ずつ|食い違|といった/g, '<h-n>$&</h-n>']];
// 文節の包みの切れ目が、言葉のまん中に来た所を直す
const KIRE = '</span><span class="nb">', TSUNAGI = [['連結精' + KIRE + '算表', '連結' + KIRE + '精算表'], ['連結計' + KIRE + '算書類', '連結' + KIRE + '計算書類'], ['連結決' + KIRE + '算', '連結' + KIRE + '決算'], ['規程ど' + KIRE + 'おり', '規程どおり'], ['>た' + KIRE + 'どれる', '>たどれる'], ['>後' + KIRE + '発事象', '>後発事象'], ['全体' + KIRE + '像が', '全体像が'],
  ...[['解くような', 'ものです'], ['説明のための', 'ものです'], ['書いて', 'もらう'], ['ままに', 'して'], ['原則と', 'して'], ['証拠と', 'して'], ['題材に', 'しています'], ['お取引に', 'あたって'], ['見つかりません', 'でした'], ['確かめます', '。']].map(([a, b]) => [a + KIRE + b, a + b])];
const KARA = /^(br|img|input|hr|meta|link|wbr|source|path|circle|rect|line|use)$/i;
const tsunagu = s => { const oku = []; return s.split(/(<[^>]*>)/).map((x, i) => {
  if (i % 2) {
    const m = x.match(/^<(\/?)([a-z][\w-]*)/i); if (!m || KARA.test(m[2]) || /\/>$/.test(x)) return x;
    if (m[1]) { while (oku.length && oku.pop().na !== m[2]); return x; }
    const c = ' ' + ((x.match(/\sclass="([^"]*)"/) || [])[1] || '') + ' ', oya = oku[oku.length - 1] || {};
    oku.push({ na: m[2], shu: oya.shu || / b-shutten /.test(c), hon: oya.hon || / (y-hon|y-kanren) /.test(c), tome: oya.tome || / (nb|pt|y-dg|nt-ke|nt-te|dg-kekka|d-mokuji) /.test(c) || /^(script|style|textarea|option|select|title|svg|button|time)$/i.test(m[2]) }); return x;
  }
  const o = oku[oku.length - 1]; if (!o || !o.hon || o.tome) return x; const y = NAGAI.reduce((a, [r, t]) => a.replace(r, t), x.replace(HANARENAI, '<h-n>$&</h-n>')); return o.shu ? y.replace(/[、・」](?!<\/h-n>)|[、・」]<\/h-n>/g, '$&<wbr>').replace(/<h-n>（|（/g, '<wbr>$&') : y;
}).join(''); };
const kumu = (p, H) => { const E = tsukuru(H), f = kiji[p.name], g = hoka[p.name]; return f ? dake('yomu-e') + dake('yomu-k-' + p.name) + f(p, H, E) + kanren(p, H, E) + owari(p, H) : g ? dake(MIHON.has(p.name) ? 'yomu-k-' + p.name : 'yomu-hoka') + g(p, H, E) : H.main(p); };
// 「（72ページ PDF）」は、閉じ括弧だけが次の行へ落ちないように、まとめて包む
const KAKKO = /（(<a [^>]*>(?:<h-n>)?[^<]{1,14}(?:<\/h-n>)?<\/a>)）([、。・]?)/g;
// 短いリンクのすぐあとの「を」「で」や句点が、次の行の頭に落ちないようにする
// 「PDF」の札のすぐあとの読点や句点も、行の頭に落とさない
const FUDA = /(<a [^>]*\.pdf[^>]*>(?:<h-n>)?[^<]{1,14}(?:<\/h-n>)?<\/a>)([、。・])/g;
const JOSHI = /<a [^>]*>(?:(?!<\/a>)[\s\S]){1,160}<\/a><span class="nb">[をでがはにのと、。][^<]*<\/span>/g;
export const page = (p, H) => TSUNAGI.reduce((a, [x, y]) => a.split(x).join(y), tsunagu(kumu(p, H)).replace(KAKKO, '<wbr><h-n>（$1）$2</h-n>').replace(FUDA, '<h-n>$1$2</h-n>').replace(JOSHI, s => H.text(s).length <= 12 ? `<h-n>${s}</h-n>` : s));
