// 業務の側：services・業務12枚・about・office・profile・candidate・auditor・outside-auditor・contact
import { jinuno, totonoe } from './hone.mjs';
import { SHITA } from './kotoba.mjs';
export const css = ['css/gyoumu.css'], js = ['js/gyoumu.js'];
export const buhin = {};
// 業務ごとの「目指す状態」。布の字になる1文。ことばは、すべて正本の文から。そのページの本文に無いもの（一覧のページの「目指す状態」）は、3つめに札を渡すと、布の下に DOM の字でも出る
const JI = {
  'closing-improvement': [['担当が替わっても、', '説明できる。'], null, '目指す状態'], 'jsox-ipo': [['記録と手順が、', '翌期も社内で使える。'], null, '目指す状態'], 'ipo-preparation': [['正確な情報を、', '適時に開示できる。'], null, '目指す状態'],
  'consolidated-closing': [['数字の根拠を', 'たどれるように']], 'internal-audit': [['誰も悪者に', 'ならない状態。']], 'lease-accounting': [['調べる契約の範囲を', '決めて、一覧にします']],
  'outside-cfo': [['見た人が何かを', '決められる数字']], 'fraud-investigation': [['事実と再発防止策を、', '説明できる。'], null, '目指す状態'], aup: [['結論を出すのは、', '報告書を利用する方']],
  ai: [['定型作業を任せ、', '判断に時間を使う']], online: [['オンラインと', '出張で対応します。']], osaka: [['京都市の事務所から', '訪問して']],
};
// 題のすぐ下に、小さく1行（kotoba.mjs の SHITA にあるページだけ）
const soeru = (t, p) => SHITA[p.name] ? t.replace(/<h1 class="d-dai"[\s\S]*?<\/h1>(?:\s*<p class="d-dai2">[\s\S]*?<\/p>)?/, m => `${m}<p class="d-en d-soe">${SHITA[p.name]}</p>`) : t;
export const page = (p, H) => {
  const t = soeru(totonoe(H.main(p)), p), j = p.shurui === 'gyoumu' && JI[p.name]; if (!j) return t;
  let n = 0; return t.replace(/<section (?:id="[^"]*" )?class="s s2/g, m => ++n === 2 ? jinuno(...j) + '\n' + m : m);      // 1つめの節のあと
};
