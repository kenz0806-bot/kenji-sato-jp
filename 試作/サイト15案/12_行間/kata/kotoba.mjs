// 画面の大きい言葉は、ここだけに書く（確定版。1字も変えない）。「/」は文節の切れ目、「｜」は行の切れ目（どちらも画面には出ない）。替えたら
//   1) node kata/kotoba.mjs … トップの目印 kotoba のあいだが入れ替わる
//   2) 題（KAKI・TSUZUKI）を替えたときは python3 -I kata/kabe-ji.py <M PLUS 1 の可変フォント.ttf> … 題の字の輪郭が作り直される
//   3) node 共通/kakidashi.mjs 12_行間 … 全ページの head・頭・足に入る
//   4) 共有の絵 img/ogp.png を撮り直す（字は絵の中にあるので、ひとりでには変わらない）
export const KAKI = '佐藤健司がいれば、';            // 書き出し。書く欄の前にも、同じ言葉を置く
export const TSUZUKI = ['わけが、', 'わかる。'];      // 続き。上下の黒い2行になる
export const DAI = TSUZUKI.join('');
export const SOBA = '監査法人から、/答えたはずの質問が/また届く。｜その問いで/何を確かめているのか、｜決算と内部統制を/監査してきた/公認会計士が/言葉にします。';   // 題のそばの一文。2行のあいだに出る
export const GYOMU = {                               // 実務支援の3つ：主役の1文と、添え書き
  'closing-improvement': ['数字が動いたわけを、/言える。', '「売上が増えたため」で終わらない。/どの取引で/いくら増えたか、/原因と金額まで/書ける様式にします。'],
  'jsox-ipo': ['なぜ直すのかが、/現場にも伝わる。', '指摘された不備は、/手順が足りないのか、/守られなかったのか。/見分けたうえで、/直す理由と担当・期限を/計画の案に書きます。'],
  'ipo-preparation': ['聞かれるわけまで、/先にわかる。', '監査法人との協議の前に、/論点ごとに/何を問われるのかを整理し、/貴社の見解と根拠を/文章にします。'],
};
export const NAZE = ['質問する側に、/約9年いた。', 'PwC Japan有限責任監査法人で、/上場企業の/財務諸表監査と/内部統制監査を、/統括主査として担当。/いまは、/質問を受ける/会社の側に立ちます。/会計処理を決め、/説明するのは貴社です。'];      // 代表の節の頭
export const HAJIME = ['4往復目の質問を、/そのまま。', '「なぜ聞かれるのか/分からない」。/そのひと言で/始められます。/初回のご相談に、/費用はいただいておりません。', '「なぜ」から相談する'];      // 終わりの節の頭と、押す所
export const YOIN = '書ききれないことは、/こちらから伺います。';            // いちばん下
export const SHOUMEI = '監査証明は行いません。';                    // 経歴のそばに、小さく
export const CHUUI = '公表前の情報、/顧客・取引先の名称、/関係者の氏名は/書かずに/お送りください。';      // 書く欄のすぐそば
export const ATAMA = {                               // 下層の頭に添える1行（正式な題は変えない）
  'closing-improvement': '増えたわけも、減ったわけも。', 'jsox-ipo': '何のための手順か、から始める。', 'ipo-preparation': '審査の質問にも、わけがある。', contact: 'うまく言えない所を、そのまま。', about: 'わけに納得すると、考えたくなる人。',
};

const nb = x => `<span class="nb">${x}</span>`;
export const bun = s => s.split('｜').map(g => g.split('/').map(nb).join('')).join('<br>');
export const h1 = `<h1><span class="ha-mae">${KAKI}</span><span class="ha-ato">${TSUZUKI.map(nb).join('')}</span><small class="ha-na">佐藤健司公認会計士事務所</small></h1>`;

if (/kotoba\.mjs$/.test(process.argv[1] || '')) {
  const fs = await import('node:fs'), url = await import('node:url');
  const f = url.fileURLToPath(new URL('../index.html', import.meta.url)); let t = fs.readFileSync(f, 'utf8');
  const ireru = { h1, kaki: KAKI, soba: bun(SOBA), naze: bun(NAZE[0]), 'naze-bun': bun(NAZE[1]), shoumei: SHOUMEI, sasoi: bun(HAJIME[0]), 'sasoi-bun': bun(HAJIME[1]), oshi: HAJIME[2], chuui: bun(CHUUI), yoin: bun(YOIN) };
  for (const [k, v] of Object.entries(GYOMU)) { ireru['w-' + k] = bun(v[0]); ireru['s-' + k] = bun(v[1]); }
  let nai = 0; for (const [na, s] of Object.entries(ireru)) { const re = new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`); if (!re.test(t)) { console.log('目印が無い：' + na); nai++; continue; } t = t.replace(re, (m, a, b) => a + s + b); }
  fs.writeFileSync(f, t); console.log(`入れた：${Object.keys(ireru).length - nai}か所`);
}
