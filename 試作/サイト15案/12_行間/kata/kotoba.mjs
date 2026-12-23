// 画面の大きい言葉は、ここだけに書く。替えたら
//   1) node kata/kotoba.mjs … トップの見出しと、書く欄の前の言葉（index.html の目印 kotoba のあいだ）が入れ替わる
//   2) node 共通/kakidashi.mjs 12_行間 … 全ページの head・頭・足に入る
//   3) 共有の絵 img/ogp.png を撮り直す（字は絵の中にあるので、ひとりでには変わらない）
export const KAKI = '佐藤健司がいれば、';            // 書き出し。書く欄の前にも、同じ言葉を置く
export const TSUZUKI = ['わけが、', 'わかる。'];      // 続き。大きく組む
export const DAI = TSUZUKI.join('');

const nb = x => `<span class="nb">${x.replace(/。$/, '<span class="ha-maru">。</span>')}</span>`;
export const h1 = `<h1><span class="ha-dai"><span class="ha-mae">${KAKI}</span><span class="ha-ato">${TSUZUKI.map(nb).join('')}</span></span><small class="ha-na">佐藤健司公認会計士事務所</small></h1>`;

if (/kotoba\.mjs$/.test(process.argv[1] || '')) {
  const fs = await import('node:fs'), url = await import('node:url');
  const f = url.fileURLToPath(new URL('../index.html', import.meta.url)); let t = fs.readFileSync(f, 'utf8');
  for (const [na, s] of [['h1', h1], ['kaki', KAKI]]) { const re = new RegExp(`(<!--kotoba:${na}-->)[\\s\\S]*?(<!--/kotoba:${na}-->)`); if (!re.test(t)) { console.log('目印が無い：' + na); continue; } t = t.replace(re, (m, a, b) => a + s + b); }
  fs.writeFileSync(f, t); console.log('入れた：' + KAKI + DAI);
}
