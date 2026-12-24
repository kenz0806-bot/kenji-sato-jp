// この案の言葉。書き出し・続き・売り方の文は、ここだけに置く（設計書の確定版。一字も変えない）。
//   替えたあと：1) node kata/kotoba.mjs … トップの見出し・売り方の文・書く欄の前の言葉（index.html の目印 kotoba の間）が入れ替わる
//             2) 共有の絵 img/ogp.png を撮り直す（やり方は kata/moushiokuri.md）
//             3) 下層を書き出す … 頭に添える1行（atama）が入る
//   404 と印刷には、この言葉を出していない
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const KOTOBA = {
  kakidashi: ['佐藤健司が', 'いれば、'],
  tsuzuki: [['どこまで', '聞かれても、'], ['平気。']],     // 外側が行、内側が折れてよい所
  jimusho: '佐藤健司公認会計士事務所',                  // 題のそばの小さな1行（短い書き出しには、必ず添える）
  shikaku: '公認会計士・税理士',
  /* ここから下は、トップに上から順に置く文（骨組みの文言は全部残し、その場面の頭に足す） */
  soba: '「その根拠は？」と3回続けて聞かれると、いつも詰まる。監査で聞く側にいた公認会計士が、決算と開示の根拠を、聞かれる順に残します。',                                          // 最初の画面。題のすぐそば
  omo: [                                              // 主役の3つ。正式な業務名（na）といっしょに
    { p: 'closing-improvement', na: '決算・開示支援', dai: '3つ目の質問にも、資料がある。',
      bun: '在庫の評価額なら、出荷の記録、売れる見込み、承認した人が確かめた点まで。1つの文書でたどれる形にします。' },
    { p: 'jsox-ipo', na: '内部統制・J-SOX', dai: '「見ました」に、記録がついている。',
      bun: '評価範囲を選んだ理由、抽出の件数の決め方、だれがいつ見たか。あとで聞かれる所を、先に手順と記録の様式にします。' },
    { p: 'ipo-preparation', na: 'IPO準備支援', dai: '審査の質問に、もう答えの下書きがある。',
      bun: '売上をどの期に計上したか。その判断と、契約の条項や取引の記録を申請期の前から残し、回答の案につなげます。' }
  ],
  naze: { dai: '次に何を聞かれるか、見当がつく。',                // なぜ、この人か
    bun: '監査する側が何を根拠に判断するのかを、PwC Japan有限責任監査法人での約9年で学びました。統括主査として上場企業の監査の現場をまとめ、いまは、答える会社の側にいます。' },
  hajimari: { dai: 'どの質問で、止まりましたか。',              // どう始まるか
    bun: 'どの科目で、何と聞かれたか。それだけで十分です。金額も、根拠の資料も、はじめは要りません。', botan: 'この質問を相談する' },
  yoin: '次のご質問を、どうぞ。',                            // いちばん下
  chui: ['監査証明は行いません。', '公表前の情報、顧客・取引先の名称、関係者の氏名は書かずにお送りください。'],
  /* 下層の頭に添える1行。kata/hone.mjs が、題のすぐ上に小さく置く */
  atama: {
    'closing-improvement': 'この数字は、どこから来たか。',
    'jsox-ipo': '「やっています」の、その下まで。',
    'ipo-preparation': '聞かれる前に、書いておく。',
    'contact': 'どこで詰まったか、1つだけ。',
    'about': '数字のいちばん下には、人がいる。'
  }
};
export const kakidashi = KOTOBA.kakidashi.join(''), tsuzuki = KOTOBA.tsuzuki.flat().join('');
const w = a => a.map(t => `<span>${t}</span>`).join('');
export const h1 = `<small class="mei">${KOTOBA.jimusho}</small><span class="lead">${KOTOBA.kakidashi.join('<wbr>')}</span><span class="ans">${KOTOBA.tsuzuki.map(w).join('<br>')}</span>`;

/* トップの目印と、そこに入る中身。見た目は style.css（dai＝足す見出し、bun＝足す文） */
const futatsu = o => `<p class="dai">${o.dai}</p><p class="bun">${o.bun.replace(/PwC Japan有限責任監査法人|約9年/g, '<span class="nw">$&</span>')}</p>`;   // 法人の名と年数は、途中で折らない
export const TOP = [
  ['h1', h1], ['rest', KOTOBA.kakidashi.join('<wbr>')], ['soba', `<p class="soba bun">${KOTOBA.soba}</p>`],
  ...KOTOBA.omo.map(o => [o.p, futatsu(o)]), ['naze', futatsu(KOTOBA.naze)],
  ['hajimari', `<p class="q">${KOTOBA.hajimari.dai}</p><p class="bun">${KOTOBA.hajimari.bun}</p><a class="btn" href="contact.html#form" data-p="contact">${KOTOBA.hajimari.botan}</a>`],
  ['yoin', `<p class="hei">${KOTOBA.tsuzuki.at(-1).join('')}</p><p class="yoin">${KOTOBA.yoin}</p>`],
  ['shoumei', `<p class="chui">${KOTOBA.chui[0]}</p>`], ['kakanai', `<span class="chui bun">${KOTOBA.chui[1]}</span>`]
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const f = fileURLToPath(new URL('../index.html', import.meta.url)); let t = readFileSync(f, 'utf8'), n = 0;
  for (const [na, s] of TOP) t = t.replace(new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`), (m, a, b) => { n++; return a + s + b; });
  writeFileSync(f, t); console.log(`index.html の ${n} か所を「${kakidashi}${tsuzuki}」に入れ替えた`);
}
