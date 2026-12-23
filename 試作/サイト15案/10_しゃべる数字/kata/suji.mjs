// ページごとの、主役の数字と言葉と電卓。数字と言葉は、そのページの本文にあるものだけ。
//   suji 窓に出る数字（0〜9 - % . n だけ）、kotoba 言葉（文節を | で区切る）、yomi 読み上げと鍵に出す形（suji と違うときだけ）
//   kata 電卓の型（js/dentaku.js の KATA）、iro 電卓の色。言葉が長いページには、窓の大きい型を選ぶ
// 並びはメニューの順。となりのページと、同じ型・同じ色にしない。業務の12枚は、12の型を1つずつ
export const SUJI = {
  // 業務内容
  services: { suji: '3', kotoba: '決算・|開示支援。|内部統制・|J-SOX。|IPO準備|支援。', kata: 'takujou', iro: 'momo' },
  'closing-improvement': { suji: '5', kotoba: '決算の日程から、|開示書類の確認まで。', kata: 'tape', iro: 'sora' },
  'jsox-ipo': { suji: '6', kotoba: 'J-SOX対応の、|6段階と|分担。', kata: 'futaori', iro: 'sumi' },
  'ipo-preparation': { suji: 'n-3', yomi: 'N-3', kotoba: '上場準備は、|N-3期から。', kata: 'temawashi', iro: 'momo' },
  'consolidated-closing': { suji: '3', kotoba: '子会社との|決算日の差は、|3か月を|超えるか。', kata: 'ookagi', iro: 'fuji' },
  'internal-audit': { suji: '5', kotoba: '最初に|確認する|5項目。', kata: 'maru', iro: 'kami' },
  'lease-accounting': { suji: '2027', kotoba: '2027年4月1日|以後に始まる|年度から|原則適用です。', kata: 'yokonaga', iro: 'sora' },
  'outside-cfo': { suji: '3', kotoba: '現状を伺う。|資料を整える。|経営会議で使う。', kata: 'reji', iro: 'mint' },
  'fraud-investigation': { suji: '51', kotoba: '不正調査|ガイドライン、|研究報告|第51号。', kata: 'meishi', iro: 'kami' },
  aup: { suji: '4400', kotoba: '専門業務|実務指針|4400。', kata: 'soroban', iro: 'fuji' },
  ai: { suji: '3', kotoba: '現状を伺う。|任せる作業を決める。|手順書に残す。', kata: 'pen', iro: 'sumi' },
  online: { suji: '1', kotoba: '事務所は、|京都市の|1か所です。', kata: 'tokei', iro: 'momo' },
  osaka: { suji: '60', kotoba: '初回相談は、|30〜60分・|オンライン。', kata: 'takujou', iro: 'fuji' },
  // 代表ノート
  journal: { suji: '10', kotoba: '代表ノートは、|10本。', kata: 'pen', iro: 'sora' },
  'close-faster': { suji: '45', kotoba: '決算短信は、|期末から|45日以内が|目安。', kata: 'takujou', iro: 'lemon' },
  'closing-outsourcing': { suji: '3', kotoba: '必要な情報、|受け渡しの日、|確認する人。', kata: 'soroban', iro: 'fuji' },
  'consolidation-package': { suji: '5%', kotoba: '増減の理由を|書く基準は、|税引前利益の|5%などを|出発点に。', kata: 'yokonaga', iro: 'mint' },
  'intercompany-balances': { suji: '18', kotoba: '12万円と|6万円で、|差額の|18万円。', kata: 'futaori', iro: 'lemon' },
  'subsidiary-closing': { suji: '5', kotoba: '子会社と|確かめる|5項目。', kata: 'maru', iro: 'sora' },
  'accounting-changes-2027': { suji: '2027', kotoba: '2027年4月から、|決算と開示で変わること。', kata: 'temawashi', iro: 'mint' },
  'jsox-guide': { suji: '25', kotoba: '25件は、|監査人の手続の|例として示す|数字です。', kata: 'reji', iro: 'fuji' },
  'jsox-outsourcing': { suji: '2', kotoba: '整備状況と|運用状況の、|2つ。', kata: 'ookagi', iro: 'lemon' },
  'ipo-audit-prep': { suji: 'n-2', yomi: 'N-2', kotoba: 'N-2期の|開始日を、|まず|確かめる。', kata: 'tape', iro: 'mint' },
  'ipo-internal-control': { suji: '3', kotoba: '最初に|確認する|3つのこと。', kata: 'tokei', iro: 'fuji' },
  'sample-closing': { suji: '41', kotoba: '見本のB社は、|期末から41日で|決算短信。|前期は44日。', kata: 'tape', iro: 'momo' },
  'sample-jsox': { suji: '8', kotoba: '見本のA社で|見つけた|課題は、|8件。', kata: 'ookagi', iro: 'fuji' },
  // 事務所について
  about: { suji: '9', kotoba: 'PwC Japan|有限責任監査法人に、|約9年。', kata: 'temawashi', iro: 'momo' },
  profile: { suji: '9', kotoba: '約9年、|上場企業の|監査を|担当。', kata: 'yokonaga', iro: 'lemon' },
  office: { suji: '27', kotoba: '公認会計士法|第27条。|守秘義務を|負っています。', kata: 'reji', iro: 'mint' },
  news: { suji: '3', kotoba: 'J-SOXの|3点セットに|書き分ける。', kata: 'maru', iro: 'momo' },
  // 社外監査役
  auditor: { suji: '399', kotoba: '会社法|第399条。|報酬等に|同意する。', kata: 'takujou', iro: 'kami' },
  'outside-auditor': { suji: '10', kotoba: '就任前10年間の、|会社との関係を|確かめる。', kata: 'pen', iro: 'sumi' },
  candidate: { suji: '40449', kotoba: '公認会計士の|登録番号。', kata: 'meishi', iro: 'kami' },
  // お問い合わせ
  contact: { suji: '1', kotoba: '一文でも|構いません。', kata: 'maru', iro: 'kami' },
  sitemap: { suji: '20', kotoba: '自主点検表は、|20項目。', kata: 'futaori', iro: 'sumi' },
  404: { suji: '404', kotoba: 'ページが|見つかりません。', kata: 'takujou', iro: 'momo' },
};
export const yomi = n => SUJI[n] && (SUJI[n].yomi || SUJI[n].suji);
// 言葉を、区切りの印なしの1文にする
export const bun = n => SUJI[n] && SUJI[n].kotoba.replace(/\|/g, '');
