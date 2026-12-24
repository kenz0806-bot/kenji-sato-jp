// 決まった言葉は、ここに1か所。題・404・下層の頭・トップの文は、ここから読む。1文に読点は1つ
export const KAKI = '佐藤健司がいれば、', TSUZUKI = 'ひと区切り、つく。', DAI = KAKI + TSUZUKI;
export const SOBA = '短信を出した翌週に、もう次の四半期の話をしている。判断も課題も公認会計士と書き出し、今期の終わりを決めます。';
export const GYOUMU = {
  'closing-improvement': { midashi: '提出の日に、判断の記録もそろっている。',
    bun: '見積りの前提と会計処理の理由を、一つの文書にまとめます。次の決算は、その続きから始められます。' },
  'jsox-ipo': { midashi: '今期の記録が、翌期の出発点になる。',
    bun: '評価の記録をそろえて、翌期に更新する所を一覧にします。直す人と時期も、期の終わりに決めておきます。' },
  'ipo-preparation': { midashi: '長い準備も、一年ずつ終わる。',
    bun: '申請の3期前から、期ごとの工程表の案をつくります。次の期までに終えることも、目安として書きます。' }
};
export const NAZE = { midashi: 'どこまでそろえば終わりかを、見てきた。',
  bun: 'PwC Japan有限責任監査法人に、約9年。製造業からIT企業まで、多様な業種の監査を経験しました。上場企業の監査では、統括主査として現場をまとめました。私がつくるのはたたき台で、決めるのは貴社です。' };
export const HAJIME = { midashi: '締めの途中でも、かまいません。',
  bun: 'いま終わっていないことを、ひと言で。どこに区切りを入れるかは、話しながら決めていけます。',
  botan: 'まず、相談する' };
export const OWARI = 'さて、次の期へ。';
export const KANSA = '監査証明は行いません。', CHUI = '公表前の情報、顧客・取引先の名称、関係者の氏名は書かずにお送りください。';
// 下層の頭に添える1行
export const ATAMA = {
  'closing-improvement': '迷いは、繰り越さない。', 'jsox-ipo': '翌期は、変わった所だけ書き直す。', 'ipo-preparation': '申請の日まで、一期ずつ。',
  contact: '文が途中でも、伝わります。', about: '区切りのあとに、余白がある。', 404: [KAKI, TSUZUKI]
};
// トップに見えているはずの文
export const TOP = [DAI, SOBA, ...Object.values(GYOUMU).flatMap(x => [x.midashi, x.bun]), NAZE.midashi, NAZE.bun, HAJIME.midashi, HAJIME.bun, HAJIME.botan, OWARI, KANSA, CHUI];
