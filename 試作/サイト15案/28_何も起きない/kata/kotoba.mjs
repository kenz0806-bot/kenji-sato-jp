// この案の言葉は、ここ1か所で決める。題・404・印刷・共有の絵・下層は、ここから読む
// 替える時：ここを直す → index.html の h1 と場面の文を同じ言葉に → 書き出し
export const KAKIDASHI = '佐藤健司のおかげで、';                 // 書き出し
export const TSUZUKI = ['何も、', '起きない。'];                   // 続き。間に、水の入ったコップが立つ
export const ICHIBUN = KAKIDASHI + TSUZUKI.join('');
export const NA = '佐藤健司公認会計士事務所', SHIKAKU = '公認会計士・税理士', BASHO = '京都市';
// 数の札
export const OKITA = 'この画面で起きたこと', UGOITA = '水面が動いたこと', MOUICHIDO = 'もう一度';
// 場面の言葉
export const WAKE = '何も起きないのは、先に手を打ってあるから。';
export const HI = ['発表の日も、', '監査の日も、', '審査の日も、'], ITSUMO = 'いつもどおり。';
export const HANTAI = '監査する側から見ても、同じ高さ。';
export const TE_DAI = '起きる前に、打っておく手', TE_SOUDAN = 'この文で、相談する';
export const SOUDAN = '何も起きていないうちに、相談する';
// 起こりうること・先に打っておく手・相談の文例の名（どの文も、本人のページの文から引いた）
export const TE = [
  ['資料が、予定の日に届いていません。', '届かないと次の作業が始まらない資料から、受領日を早めます。', 'ask-close-schedule', 'close-faster'],
  ['完成した後に、何度も直している。', '期末に持ち越す判断を一覧にし、期末前に決めます。', 'ask-close-3', 'closing-improvement'],
  ['在庫の評価額は分かるが、その根拠が残っていない。', '見積りの根拠と、承認した方が確かめた点を一緒に記録します。', 'ask-close-stock', 'accounting-changes-2027'],
  ['親会社と子会社の残高が合わない。', '同じ基準日の明細を請求書番号と金額で照合します。', 'ask-group-balance', 'intercompany-balances'],
  ['監査で不備を指摘された。', '期末日から逆算し、直した後の確認まで日程に入れます。', 'ask-jsox-4', 'jsox-ipo'],
  ['業務やシステムを変えても、文書がそのままになっている。', '業務が変わったときに変更を知らせる部署と、文書を更新する担当者と時期も決めます。', 'ask-jsox-3', 'jsox-guide'],
  ['何から始めるか、決めかねている。', '上場審査から逆算し、課題を整理する。', 'ask-ipo-2', 'ipo-preparation'],
  ['ショートレビューの指摘に優先順位をつけたい。', '指摘された課題に優先順位をつけ、担当者と期限を記した工程表の案をつくります。', 'ask-ipo-1', 'ipo-audit-prep'],
];
