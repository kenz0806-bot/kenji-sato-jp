// この案の言葉は、ここ1か所。題・最初の画面・一文の欄・404・印刷・共有の絵・下層の頭は、ここから読む。
//   直したら  node kata/top.mjs  → 共通の書き出し → 共有の絵 img/ogp.png（作り方は kata/moushiokuri.md）
// 配列は、行ごと。「|」は、折ってよい所。
export const KAKI = '佐藤健司がいれば、';                       // 書き出し。一文の欄の前にも、同じ言葉を置く
export const TSUZUKI = ['経理部から、', '笑い声がする。'];       // 続きの一文。いちばん大きい字
export const DAI = TSUZUKI.join('');
export const JIMUSHO = '佐藤健司公認会計士事務所', SHIKAKU = '公認会計士・税理士';

export const hira = s => String(s).replace(/\|/g, '');                                          // 続けて読む形
export const oru = s => String(s).split('|').map(t => `<span class="nb">${t}</span>`).join('');  // 文節ごとに折る形

// 売り方の文。場面ごとに1つ。空なら、何も出ない（設計書の売り方の文が決まったら、ここへ入れる）
export const URI = {
  toki: '',                                                     // 最初の画面：その瞬間
  kessan: '', tosei: '', jojo: '',                              // 業務3つの見出し
  naze: '',                                                     // なぜこの人か
  sasoi: '',                                                    // 相談の誘い
};
