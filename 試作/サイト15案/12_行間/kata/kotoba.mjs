// 画面の大きい言葉は、ここだけに書く。「/」は文節の切れ目（画面には出ない）。替えたら
//   1) node kata/kotoba.mjs … トップの目印 kotoba のあいだが入れ替わる
//   2) node 共通/kakidashi.mjs 12_行間 … 全ページの head・頭・足に入る
//   3) 共有の絵 img/ogp.png を撮り直す（字は絵の中にあるので、ひとりでには変わらない）
export const KAKI = '佐藤健司がいれば、';            // 書き出し。書く欄の前にも、同じ言葉を置く
export const TSUZUKI = ['わけが、', 'わかる。'];      // 続き。大きく組む
export const DAI = TSUZUKI.join('');
export const TOKI = '答えたはずの/質問が、/また届く。';                       // 書き出しの上に、小さく
export const GYOMU = {                                                       // 実務支援の3つの行間の、主役の1文
  'closing-improvement': '数字が動いたわけを、/その場で言える。',
  'jsox-ipo': 'いま直すわけを、/現場に説明できる。',
  'ipo-preparation': '審査で聞かれるわけが、/先にわかる。',
};
export const NAZE = '監査する側に、約9年。/聞くわけを、知っています。';        // 代表の名前の上
export const SASOI = '聞かれて困ったことを、/ひと言。';                       // 書く欄の上

const nb = x => `<span class="nb">${x.replace(/、$/, '<span class="ha-ten">、</span>').replace(/。$/, '<span class="ha-maru">。</span>')}</span>`;
const bun = s => s.split('/').map(x => `<span class="nb">${x}</span>`).join('');
export const h1 = `<h1><span class="ha-dai"><span class="ha-mae">${KAKI}</span><span class="ha-ato">${TSUZUKI.map(nb).join('')}</span></span><small class="ha-na">佐藤健司公認会計士事務所</small></h1>`;

if (/kotoba\.mjs$/.test(process.argv[1] || '')) {
  const fs = await import('node:fs'), url = await import('node:url');
  const f = url.fileURLToPath(new URL('../index.html', import.meta.url)); let t = fs.readFileSync(f, 'utf8');
  const ireru = { h1, kaki: KAKI, toki: bun(TOKI), naze: bun(NAZE), sasoi: bun(SASOI), ...Object.fromEntries(Object.entries(GYOMU).map(([k, v]) => ['w-' + k, bun(v)])) };
  for (const [na, s] of Object.entries(ireru)) { const re = new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`); if (!re.test(t)) { console.log('目印が無い：' + na); continue; } t = t.replace(re, (m, a, b) => a + s + b); }
  fs.writeFileSync(f, t); console.log('入れた：' + Object.keys(ireru).join('・'));
}
