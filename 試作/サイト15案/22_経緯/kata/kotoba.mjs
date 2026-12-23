// この案の言葉。書き出しと続き・売り方の文は、ここ1か所で決める（題・404・共有の絵・印刷は、ここから読む）
// 替える時：ここを直す → トップの h1（index.html）を同じ言葉に → 書き出し → 共有の絵を撮り直す（node <作業場>/22/jikken/ogp.js）
export const KAKIDASHI = ['佐藤健司の', 'おかげで、'];            // 文節ごと
export const TSUZUKI = ['だれが抜けても、', 'ほどけない。'];
export const ICHIBUN = [...KAKIDASHI, ...TSUZUKI].join('');
const nb = L => L.map(t => `<span class="nb">${t}</span>`).join('<wbr>');
export const h1 = `<h1 class="t-h1"><span class="t-na">佐藤健司公認会計士事務所</span> <span class="t-ue">${nb(KAKIDASHI)}</span><span class="t-dai">${nb(TSUZUKI).replace(/<wbr>/g, '')}</span></h1>`;
// 売り方の文。見出しは文節ごと。トップは index.html に手で置いてあるので、ここを直したら、そこも同じに直す。下層の頭の1行（SHITA）は、書き出しの時にここから入る
export const SOBA = '決算を1人で知っている人から、「お話があります」。まず「ありがとう」と返せるのは、手順も根拠も、公認会計士と残してあるから。';
export const GYOUMU = {'closing-improvement': [['引き継ぎ書が、', 'もうある。'], '前回の決算を、だれが、どの資料で進めたか。作業をたどり、判断の根拠まで、次の担当の方が読める手順書にします。'], 'jsox-ipo': [['去年の記録から、', '今年の評価が始まる。'], '評価の手順と記録、範囲を決めた理由、翌期に更新する所の一覧。担当が替わっても、社内で使える形にします。'], 'ipo-preparation': [['途中から来た人も、', '話に入れる。'], 'なぜその会計処理にしたか、貴社の判断を文書に。月次決算と開示の手順書、管理表も、審査の前から整えます。']};
export const NAZE = [['あとで聞かれることを、', '先に残す人。'], '監査する側が何を根拠に判断するのかを、PwC Japan有限責任監査法人での約9年で学びました。上場企業の監査をまとめた統括主査の経験から、何をどこまで残すかを案にします。'];
export const HAJIME = [['その日の前でも、', 'あとでも。'], '手順書が無くても、担当の方がもう離れていても、始められます。いま分かることを、ひと言だけ。', '相談を1本、送る'];
export const YOIN = ['もちろん、', '佐藤健司が抜けても。'];
export const KANSA = '監査証明は行いません。';
export const SHITA = {'closing-improvement': '今年の締めが、来年の手順書になる。', 'jsox-ipo': '人は異動する。記録は、異動しない。', 'ipo-preparation': '審査が終わっても、残るものを。', 'contact': '最初の1本は、短くていい。', 'about': '残すところまでが、仕事です。'};
