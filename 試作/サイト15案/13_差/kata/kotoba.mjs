// 書き出し・続きの一文・売り方の文は、ここに1か所だけ置く。
// 直したら  node kata/kotoba-ireru.mjs  → トップの題・一文の欄・場面の頭に入る。共有の絵は、台本がここを読んで描く。
export const KOTOBA = {
  kaki: '佐藤健司がいれば、',                                  // 書き出し（題と、お問い合わせの一文の欄）
  tsuzuki: [['やっと、'], ['合う。']],                          // 続き。行ごと、文節ごと。最後の行に、もう1つの光が届く
  na: '京都　公認会計士・税理士',                               // 題の上の小さな1行
  // 場面の頭に足す、短い見出し（売り方の文）。空なら何も出ない
  uri: { works: '', samples: '', about: '', flow: '', contact: '' },
};
export const tsuzuki = KOTOBA.tsuzuki.map(g => g.join('')).join('');
